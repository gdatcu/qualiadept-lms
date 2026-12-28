import { describe, it, expect, beforeEach, vi } from 'vitest'

// 28 Dec 2026: article reactions go through two RPCs. The public API returns only counts per emoji
// and the caller's own reactions; it never sends other visitors' identifiers, and nobody can delete
// someone else's reaction. Reactions are no longer live (Realtime listens to comments only).
const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(() => { throw new Error('the article_reactions table must not be used directly') }),
  channel: null
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: mocks.rpc,
    from: mocks.from,
    channel: () => mocks.channel
  })
}))

import {
  fetchReactions,
  toggleReactionDb,
  subscribeToRealtime,
  REACTION_IDS
} from '../../.vitepress/theme/supabase.mjs'

const fakeChannel = () => {
  const ch = { listeners: [], on: vi.fn(), subscribe: vi.fn() }
  ch.on.mockImplementation((_type, filter) => { ch.listeners.push(filter.table); return ch })
  return ch
}

describe('article reactions through RPCs (no visitor identifiers in the public API)', () => {
  beforeEach(() => {
    mocks.rpc.mockReset()
    mocks.from.mockClear()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('reads counts and own reactions through get_article_reactions, never the table', async () => {
    mocks.rpc.mockResolvedValue({
      data: { counts: { like: 3, heart: 0, rocket: 2, bulb: 1, fire: 0 }, mine: ['rocket'] },
      error: null
    })
    const result = await fetchReactions('/ro/articles/a', 'v_1_abc')
    expect(mocks.rpc).toHaveBeenCalledWith('get_article_reactions', {
      p_article_id: '/ro/articles/a',
      p_visitor_id: 'v_1_abc'
    })
    expect(mocks.from).not.toHaveBeenCalled()
    expect(result).toEqual({
      counts: { like: 3, heart: 0, rocket: 2, bulb: 1, fire: 0 },
      userReactions: ['rocket']
    })
  })

  it('keeps only the 5 known reactions and sane counts from the answer', async () => {
    mocks.rpc.mockResolvedValue({
      data: { counts: { like: '4', heart: -2, rocket: 'x', evil: 9 }, mine: ['like', 'evil', 'like'] },
      error: null
    })
    const { counts, userReactions } = await fetchReactions('a', 'v_1')
    expect(Object.keys(counts)).toEqual(REACTION_IDS)
    expect(counts).toEqual({ like: 4, heart: 0, rocket: 0, bulb: 0, fire: 0 })
    expect(userReactions).toEqual(['like'])
  })

  it('an RPC error leaves the bar usable (empty counts, no own reactions)', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'boom' } })
    expect(await fetchReactions('a', 'v_1')).toEqual({ counts: {}, userReactions: [] })
  })

  it('toggles through toggle_article_reaction and returns the new state', async () => {
    mocks.rpc.mockResolvedValue({ data: { active: true }, error: null })
    expect(await toggleReactionDb('a', 'fire', 'v_1')).toEqual({ active: true })
    expect(mocks.rpc).toHaveBeenCalledWith('toggle_article_reaction', {
      p_article_id: 'a',
      p_reaction_id: 'fire',
      p_visitor_id: 'v_1'
    })
    mocks.rpc.mockResolvedValue({ data: { active: false }, error: null })
    expect(await toggleReactionDb('a', 'fire', 'v_1')).toEqual({ active: false })
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('a failed toggle returns null', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'invalid reaction input' } })
    expect(await toggleReactionDb('a', 'like', 'v_1')).toBeNull()
  })

  it('Realtime listens to comments only, and opens no channel when comments are off (Play build)', () => {
    mocks.channel = fakeChannel()
    expect(subscribeToRealtime('a', () => {})).toBe(mocks.channel)
    expect(mocks.channel.listeners).toEqual(['article_comments'])
    expect(mocks.channel.subscribe).toHaveBeenCalledTimes(1)

    mocks.channel = fakeChannel()
    expect(subscribeToRealtime('a', () => {}, { comments: false })).toBeNull()
    expect(mocks.channel.on).not.toHaveBeenCalled()
    expect(mocks.channel.subscribe).not.toHaveBeenCalled()
  })
})
