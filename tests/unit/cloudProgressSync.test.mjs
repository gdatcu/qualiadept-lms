import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  LESSONS_STORAGE_KEY,
  ISTQB_STORAGE_KEY,
  BOOKMARKS_STORAGE_KEY,
  CHALLENGE_CENTRAL_KEY,
  CHALLENGE_CODE_PREFIX,
  readLocalLearningState,
  writeLocalLearningState,
  mergeLearningStates,
  hydrateCloudProgress,
  pushLocalStateToCloud,
  resetSyncMemory,
  getSyncState
} from '../../.vitepress/theme/cloudProgressSync.mjs'

function createMockSupabase({ initialRow = null, selectError = null, upsertError = null } = {}) {
  const upserts = []
  const client = {
    upserts,
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn(async () => ({ data: initialRow, error: selectError }))
        }))
      })),
      upsert: vi.fn(async (payload, opts) => {
        upserts.push({ payload, opts })
        return { data: payload, error: upsertError }
      })
    }))
  }
  return client
}

describe('cloudProgressSync — Unified Kinde + Supabase Learning State', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    resetSyncMemory()
  })

  it('merges completed lessons, ISTQB history, bookmarks, and challenges without duplicates', () => {
    const local = {
      completed_lessons: { '/sessions/masterclass-qa-manual/session-1': true },
      istqb_stats: {
        history: [
          { date: '2026-12-04T10:00:00Z', mode: 'official', score: 34, total: 40, pct: 85, passed: true, elapsedSec: 1800 },
          { date: '2026-12-03T10:00:00Z', mode: 'blitz', score: 8, total: 10, pct: 80, passed: true, elapsedSec: 200 }
        ],
        chapterLifetime: { '1': { correct: 14, total: 16 } }
      },
      hub_bookmarks: [
        { url: '/ro/sessions/masterclass-qa-manual/session-1', tipTitle: 'BVA', tipBody: 'Boundary values' }
      ],
      challenge_progress: {
        central: { chal_1: { passed: true } },
        codeSnippets: { chal_1: 'print(1)' }
      }
    }

    const cloud = {
      completed_lessons: { '/sessions/masterclass-qa-manual/session-2': true },
      istqb_stats: {
        history: [
          // Duplicate of local entry (should deduplicate cleanly)
          { date: '2026-12-03T10:00:00Z', mode: 'blitz', score: 8, total: 10, pct: 80, passed: true, elapsedSec: 200 },
          // Older cloud-only exam
          { date: '2026-12-01T10:00:00Z', mode: 'official', score: 30, total: 40, pct: 75, passed: true, elapsedSec: 2400 }
        ],
        chapterLifetime: { '1': { correct: 6, total: 8 }, '4': { correct: 9, total: 11 } }
      },
      hub_bookmarks: [
        { url: '/ro/sessions/masterclass-qa-manual/session-1', tipTitle: 'BVA', tipBody: 'Boundary values' },
        { url: '/ro/sessions/masterclass-qa-manual/session-5', tipTitle: 'EP', tipBody: 'Equivalence partitioning' }
      ],
      challenge_progress: {
        central: { chal_2: { passed: true } },
        codeSnippets: { chal_2: 'print(2)' }
      }
    }

    const merged = mergeLearningStates(local, cloud)

    expect(Object.keys(merged.completed_lessons).sort()).toEqual([
      '/sessions/masterclass-qa-manual/session-1',
      '/sessions/masterclass-qa-manual/session-2'
    ])
    expect(merged.istqb_stats.history).toHaveLength(3)
    expect(merged.istqb_stats.history[0].date).toBe('2026-12-04T10:00:00Z')
    expect(merged.istqb_stats.chapterLifetime['1']).toEqual({ correct: 14, total: 16 })
    expect(merged.istqb_stats.chapterLifetime['4']).toEqual({ correct: 9, total: 11 })
    expect(merged.hub_bookmarks).toHaveLength(2)
    expect(merged.challenge_progress.central).toHaveProperty('chal_1')
    expect(merged.challenge_progress.central).toHaveProperty('chal_2')
    expect(merged.challenge_progress.codeSnippets.chal_2).toBe('print(2)')
  })

  it('hydrates cloud state on returning login, merges with pre-login local progress, and writes back merged state', async () => {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({
      '/sessions/masterclass-qa-manual/session-1': true
    }))

    const cloudRow = {
      completed_lessons: { '/sessions/masterclass-qa-manual/session-3': true },
      istqb_stats: {
        history: [{ date: '2026-12-02T12:00:00Z', mode: 'blitz', score: 9, total: 10, pct: 90, passed: true, elapsedSec: 180 }],
        chapterLifetime: { '2': { correct: 5, total: 6 } }
      },
      hub_bookmarks: [{ url: '/ro/s2', tipTitle: 'Shift Left', tipBody: 'Test early' }],
      challenge_progress: { central: {}, codeSnippets: {} }
    }

    const mockClient = createMockSupabase({ initialRow: cloudRow })
    const user = { id: 'kp_student_42', email: 'qa@example.com', name: 'QA Student' }
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(user))

    const syncEvents = []
    window.addEventListener('qualiadept-cloud-synced', (e) => syncEvents.push(e.detail), { once: true })

    const res = await hydrateCloudProgress(user, { client: mockClient })

    expect(res.ok).toBe(true)
    expect(res.fromCloud).toBe(true)
    expect(syncEvents).toHaveLength(1)

    // LocalStorage now contains both local session-1 and cloud session-3 + cloud ISTQB history + bookmark
    const afterLocal = readLocalLearningState()
    expect(afterLocal.completed_lessons['/sessions/masterclass-qa-manual/session-1']).toBe(true)
    expect(afterLocal.completed_lessons['/sessions/masterclass-qa-manual/session-3']).toBe(true)
    expect(afterLocal.istqb_stats.history).toHaveLength(1)
    expect(afterLocal.hub_bookmarks).toHaveLength(1)

    // Since local added session-1, cloud was updated via upsert
    expect(mockClient.upserts).toHaveLength(1)
    expect(mockClient.upserts[0].payload.user_id).toBe('kp_student_42')
    expect(mockClient.upserts[0].payload.completed_lessons['/sessions/masterclass-qa-manual/session-1']).toBe(true)
    expect(getSyncState().status).toBe('synced')
  })

  it('uploads existing local progress on first-ever login when no cloud row exists yet', async () => {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify([
      { url: '/ro/s1', tipTitle: 'Defect vs Failure', tipBody: 'Error -> Defect -> Failure' }
    ]))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_1: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_1', 'x = 42')

    const mockClient = createMockSupabase({ initialRow: null })
    const user = { id: 'kp_new_user', email: 'new@example.com' }
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(user))

    const res = await hydrateCloudProgress(user, { client: mockClient })

    expect(res.ok).toBe(true)
    expect(mockClient.upserts).toHaveLength(1)
    expect(mockClient.upserts[0].payload.hub_bookmarks).toHaveLength(1)
    expect(mockClient.upserts[0].payload.challenge_progress.codeSnippets.py_1).toBe('x = 42')
  })

  // P2-3: the one-time message after sign-in says how many lessons from this device the account kept
  it('reports the lessons from this device that the account did not have (keptLessons)', async () => {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({
      '/sessions/masterclass-qa-manual/session-1': true,
      '/sessions/masterclass-qa-manual/session-2': true,
      '/sessions/masterclass-qa-manual/session-3': true
    }))
    const user = { id: 'kp_kept', email: 'kept@example.com' }
    const withRow = createMockSupabase({
      initialRow: { completed_lessons: { '/sessions/masterclass-qa-manual/session-3': true } }
    })
    expect((await hydrateCloudProgress(user, { client: withRow })).keptLessons).toBe(2)

    // the account now has all three: a second sign-in keeps nothing new
    resetSyncMemory()
    const same = createMockSupabase({ initialRow: { completed_lessons: readLocalLearningState().completed_lessons } })
    expect((await hydrateCloudProgress(user, { client: same })).keptLessons).toBe(0)

    // first sign-in ever: every local lesson is kept
    resetSyncMemory()
    expect((await hydrateCloudProgress(user, { client: createMockSupabase({ initialRow: null }) })).keptLessons).toBe(3)

    // the upload failed: nothing was kept in the account
    resetSyncMemory()
    const failing = createMockSupabase({ initialRow: null, upsertError: { message: 'down' } })
    expect((await hydrateCloudProgress(user, { client: failing })).keptLessons).toBe(0)
  })

  it('degrades gracefully to offline status if Supabase table does not exist yet', async () => {
    const mockClient = createMockSupabase({
      selectError: { code: 'PGRST205', message: 'Could not find the table public.user_learning_state' }
    })
    const user = { id: 'kp_offline_test', email: 'offline@example.com' }
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(user))

    const res = await hydrateCloudProgress(user, { client: mockClient })
    expect(res.ok).toBe(false)
    expect(getSyncState().status).toBe('offline')
  })

  it('returns guest reason and performs zero network writes for unauthenticated visitors', async () => {
    const mockClient = createMockSupabase()
    const res = await pushLocalStateToCloud({ client: mockClient })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('guest')
    expect(mockClient.upserts).toHaveLength(0)
  })
})
