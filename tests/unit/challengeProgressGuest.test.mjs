import { describe, it, expect, beforeEach, vi } from 'vitest'

// 28 Dec 2026: challenge progress (status, time, code) reaches Supabase only for signed-in users.
// Guests keep it in the browser (privacy §2, Google Play Data safety).
const mocks = vi.hoisted(() => ({
  rpc: vi.fn(async () => ({ data: null, error: null })),
  token: null
}))

vi.mock('../../.vitepress/theme/supabase.mjs', () => ({
  getVisitorIdentifier: () => 'v_test_visitor',
  getSupabaseClient: () => ({ rpc: mocks.rpc }),
  getSupabaseAccessToken: async () => mocks.token
}))

vi.mock('../../.vitepress/theme/cloudProgressSync.mjs', () => ({
  scheduleCloudSync: vi.fn()
}))

import {
  syncProgressToSupabase,
  markChallengeCompleted,
  isChallengeCompleted
} from '../../.vitepress/theme/challengeProgress.mjs'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('challenge progress cloud sync: signed-in users only', () => {
  beforeEach(() => {
    localStorage.clear()
    mocks.rpc.mockClear()
    mocks.token = null
  })

  it('a guest sends nothing to Supabase', async () => {
    await syncProgressToSupabase({ challengeId: 'py-s1-c1', passed: true, code: 'print(1)', title: 'T', durationMs: 5 })
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it('a guest completing a challenge keeps it locally and makes no request', async () => {
    markChallengeCompleted('py-s1-c2', { code: 'x = 1', durationMs: 7, title: 'Vars' })
    await flush()
    expect(isChallengeCompleted('py-s1-c2')).toBe(true)
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it('a signed-in user syncs through the record_challenge_progress RPC', async () => {
    mocks.token = 'kinde-access-token'
    await syncProgressToSupabase({ challengeId: 'py-s1-c3', passed: true, code: 'y = 2', title: 'Ops', durationMs: 9 })
    expect(mocks.rpc).toHaveBeenCalledTimes(1)
    expect(mocks.rpc).toHaveBeenCalledWith('record_challenge_progress', {
      p_challenge_id: 'py-s1-c3',
      p_visitor_id: 'v_test_visitor',
      p_status: 'completed',
      p_code: 'y = 2',
      p_title: 'Ops',
      p_duration_ms: 9
    })
  })
})
