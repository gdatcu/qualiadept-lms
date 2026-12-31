import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  LESSONS_STORAGE_KEY,
  ISTQB_STORAGE_KEY,
  BOOKMARKS_STORAGE_KEY,
  CHALLENGE_CENTRAL_KEY,
  CHALLENGE_CODE_PREFIX,
  CHALLENGE_STATUS_PREFIX,
  PROGRESS_OWNER_KEY,
  SIGN_OUT_SAVE_TIMEOUT_MS,
  OFFLINE_RETRY_MS,
  OFFLINE_RETRY_MAX,
  OTHER_ACCOUNT_SNAPSHOT_KEY,
  progressSince,
  getAuthenticatedUser,
  progressOwnerTag,
  readProgressOwner,
  prepareSignOut,
  scheduleCloudSync,
  readLocalLearningState,
  writeLocalLearningState,
  mergeLearningStates,
  hydrateCloudProgress,
  pushLocalStateToCloud,
  resetSyncMemory,
  getSyncState
} from '../../.vitepress/theme/cloudProgressSync.mjs'
import { LAST_LESSON_KEY } from '../../.vitepress/theme/learnerProgress.mjs'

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

// P2-3 items 10 + 11 (30 Dec 2026): a shared device never mixes two accounts' progress, and a device that
// has not read the account's progress yet never overwrites it
describe('cloudProgressSync — whose progress this device holds (P2-3 items 10, 11)', () => {
  const A = { id: 'kp_account_a', email: 'a@example.com' }
  const B = { id: 'kp_account_b', email: 'b@example.com' }
  const L1 = '/sessions/masterclass-qa-manual/session-1'
  const L2 = '/sessions/masterclass-qa-manual/session-2'
  const L5 = '/sessions/python-for-testing/session-5'
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    resetSyncMemory()
  })

  it('tags the device with a short one-way tag, never the account id or e-mail', async () => {
    expect(progressOwnerTag('kp_account_a')).toMatch(/^u[0-9a-f]{8}$/)
    expect(progressOwnerTag('kp_account_a')).toBe(progressOwnerTag(' kp_account_a '))
    expect(progressOwnerTag('kp_account_a')).not.toBe(progressOwnerTag('kp_account_b'))
    expect(progressOwnerTag('')).toBeNull()
    expect(progressOwnerTag(null)).toBeNull()

    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: null }) })
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))
    for (let i = 0; i < window.localStorage.length; i++) {
      const value = window.localStorage.getItem(window.localStorage.key(i))
      expect(value).not.toContain(A.id)
      expect(value).not.toContain(A.email)
    }
  })

  it('still keeps guest progress in the account that signs in (item 6 unchanged)', async () => {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    const client = createMockSupabase({ initialRow: { completed_lessons: { [L2]: true } } })
    const res = await hydrateCloudProgress(A, { client })
    expect(res.keptLessons).toBe(1)
    expect(res.replacedOtherAccount).toBe(false)
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L1]: true, [L2]: true })
  })

  it("another account signing in never takes in the previous account's progress", async () => {
    // account A's progress was left on this device (its sign-out could not save it)
    window.localStorage.setItem(PROGRESS_OWNER_KEY, progressOwnerTag(A.id))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true }))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_a: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_a', 'print("a")')
    window.localStorage.setItem(CHALLENGE_STATUS_PREFIX + 'py_a', '{"passed":true}')
    window.localStorage.setItem(LAST_LESSON_KEY, L5)

    const client = createMockSupabase({ initialRow: { completed_lessons: { [L2]: true } } })
    const res = await hydrateCloudProgress(B, { client })

    expect(res.ok).toBe(true)
    expect(res.replacedOtherAccount).toBe(true)
    expect(res.keptLessons).toBe(0)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L2]: true })
    expect(window.localStorage.getItem(CHALLENGE_CODE_PREFIX + 'py_a')).toBeNull()
    expect(window.localStorage.getItem(CHALLENGE_STATUS_PREFIX + 'py_a')).toBeNull()
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBeNull()
    expect(readProgressOwner()).toBe(progressOwnerTag(B.id))
    for (const u of client.upserts) {
      expect(u.payload.completed_lessons[L1]).toBeUndefined()
      expect(u.payload.completed_lessons[L5]).toBeUndefined()
    }
  })

  it("never uploads another account's progress", async () => {
    await hydrateCloudProgress(B, { client: createMockSupabase({ initialRow: null }) })
    window.localStorage.setItem(PROGRESS_OWNER_KEY, progressOwnerTag(A.id))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    const client = createMockSupabase()
    expect(await pushLocalStateToCloud({ user: B, client })).toMatchObject({ ok: false, reason: 'other_account' })
    expect(client.upserts).toHaveLength(0)
  })

  it("never uploads before the account's progress was read (a failed first read cannot overwrite it)", async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L5]: true }))
    const failing = createMockSupabase({ selectError: { message: 'Failed to fetch' } })
    expect((await hydrateCloudProgress(A, { client: failing })).ok).toBe(false)

    const client = createMockSupabase({ initialRow: { completed_lessons: { [L1]: true, [L2]: true } } })
    expect(await pushLocalStateToCloud({ user: A, client })).toMatchObject({ ok: false, reason: 'not_loaded' })
    expect(client.upserts).toHaveLength(0)
  })

  it('a later progress change reads and merges first, then uploads the merge', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    await hydrateCloudProgress(A, { client: createMockSupabase({ selectError: { message: 'Failed to fetch' } }) })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L5]: true }))

    const client = createMockSupabase({ initialRow: { completed_lessons: { [L1]: true, [L2]: true } } })
    scheduleCloudSync({ immediate: true, client })
    for (let i = 0; i < 5; i++) await flush()

    expect(client.upserts).toHaveLength(1)
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L1]: true, [L2]: true, [L5]: true })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L2]: true, [L5]: true })
  })

  it('reads the account once when two reads start together', async () => {
    const client = createMockSupabase({ initialRow: { completed_lessons: { [L1]: true } } })
    const [r1, r2] = await Promise.all([hydrateCloudProgress(A, { client }), hydrateCloudProgress(A, { client })])
    expect(r1).toBe(r2)
    expect(client.from).toHaveBeenCalledTimes(1)
  })

  it('sign-out saves the progress to the account, then removes it from this device', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    const client = createMockSupabase({ initialRow: { completed_lessons: { [L2]: true } } })
    await hydrateCloudProgress(A, { client })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L2]: true, [L5]: true }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_1', 'x = 1')
    window.localStorage.setItem(LAST_LESSON_KEY, L5)
    window.localStorage.setItem('qa_post_logout_path', '/ro/')

    expect(await prepareSignOut({ client })).toEqual({ saved: true, cleared: true })
    const last = client.upserts[client.upserts.length - 1].payload
    expect(last.completed_lessons).toEqual({ [L1]: true, [L2]: true, [L5]: true })
    expect(last.challenge_progress.codeSnippets.py_1).toBe('x = 1')
    for (const k of [LESSONS_STORAGE_KEY, ISTQB_STORAGE_KEY, BOOKMARKS_STORAGE_KEY, CHALLENGE_CENTRAL_KEY, CHALLENGE_CODE_PREFIX + 'py_1', LAST_LESSON_KEY, PROGRESS_OWNER_KEY]) {
      expect(window.localStorage.getItem(k)).toBeNull()
    }
    // other site settings stay (the page to return to after Kinde's logout)
    expect(window.localStorage.getItem('qa_post_logout_path')).toBe('/ro/')
    expect(window.sessionStorage.getItem('qualiadept_user')).toBeNull()
    expect(getSyncState().isAuthenticated).toBe(false)
  })

  it('sign-out keeps the progress here when the save fails, and another account still never takes it', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: { completed_lessons: { [L1]: true } } }) })
    expect(await prepareSignOut({ client: createMockSupabase({ upsertError: { message: 'down' } }) })).toEqual({ saved: false, cleared: false })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true })
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))

    const client = createMockSupabase({ initialRow: null })
    const resB = await hydrateCloudProgress(B, { client })
    expect(resB.replacedOtherAccount).toBe(true)
    expect(client.upserts).toHaveLength(0)
    expect(readLocalLearningState().completed_lessons).toEqual({})
  })

  it('sign-out waits at most the time limit for the save', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: { completed_lessons: { [L1]: true } } }) })
    const hanging = { from: () => ({ upsert: () => new Promise(() => {}) }) }
    expect(await prepareSignOut({ client: hanging, timeoutMs: 20 })).toEqual({ saved: false, cleared: false })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true })
    expect(SIGN_OUT_SAVE_TIMEOUT_MS).toBeLessThanOrEqual(5000)
  })

  // review #58 should-fix: the first read failed, so the progress was never tagged
  it('sign-out after a failed first read tags the progress, so another account never takes it', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    await hydrateCloudProgress(A, { client: createMockSupabase({ selectError: { message: 'Failed to fetch' } }) })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true }))
    expect(readProgressOwner()).toBeNull()

    expect(await prepareSignOut({ client: createMockSupabase() })).toEqual({ saved: false, cleared: false })
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L5]: true })

    const client = createMockSupabase({ initialRow: null })
    expect((await hydrateCloudProgress(B, { client })).replacedOtherAccount).toBe(true)
    expect(client.upserts).toHaveLength(0)
    expect(readLocalLearningState().completed_lessons).toEqual({})
  })

  it('a progress change while signed in tags untagged progress even if the read keeps failing', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    const failing = createMockSupabase({ selectError: { message: 'Failed to fetch' } })
    await hydrateCloudProgress(A, { client: failing })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L5]: true }))
    scheduleCloudSync({ immediate: true, client: failing })
    for (let i = 0; i < 5; i++) await flush()
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))
    expect(failing.upserts).toHaveLength(0)
  })

  // review #58 nit: the local copy is read after the cloud answers
  it('keeps a lesson finished while the cloud read is still running', async () => {
    let answer
    const pending = new Promise((resolve) => { answer = resolve })
    const upserts = []
    const client = {
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: () => pending }) }),
        upsert: async (payload) => { upserts.push(payload); return { error: null } }
      })
    }
    const running = hydrateCloudProgress(A, { client })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L5]: true }))
    answer({ data: { completed_lessons: { [L1]: true } }, error: null })
    await running
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L5]: true })
    expect(upserts[0].completed_lessons).toEqual({ [L1]: true, [L5]: true })
  })

  it('a guest has nothing to save and keeps the progress on this device', async () => {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    const client = createMockSupabase()
    expect(await prepareSignOut({ client })).toEqual({ saved: false, cleared: false })
    expect(client.upserts).toHaveLength(0)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true })
  })
})

// P2-3 follow-ups (a) and (c), 31 Dec 2026
describe('cloudProgressSync — first name, and a retry after a failed save', () => {
  const A = { id: 'kp_retry_a', email: 'a@example.com' }
  const L1 = '/sessions/masterclass-qa-manual/session-1'
  const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve() }

  // a client that fails (offline) until state.failing is set to false
  function switchableClient() {
    const state = { failing: true, selects: 0, upserts: [] }
    const failure = { message: 'Failed to fetch' }
    const client = {
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => {
          state.selects += 1
          return state.failing ? { data: null, error: failure } : { data: null, error: null }
        } }) }),
        upsert: async (payload) => {
          if (state.failing) return { data: null, error: failure }
          state.upserts.push(payload)
          return { data: payload, error: null }
        }
      })
    }
    return { state, client }
  }

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    resetSyncMemory()
  })

  afterEach(() => {
    resetSyncMemory()
    vi.useRealTimers()
  })

  it('returns the Kinde first name, trimmed, or null', () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify({ id: 'kp_1', email: 'ana@exemplu.ro', name: 'Ana Pop', given_name: ' Ana ' }))
    expect(getAuthenticatedUser().firstName).toBe('Ana')
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify({ id: 'kp_1', email: 'ana@exemplu.ro', name: 'Ana Pop', given_name: '   ' }))
    expect(getAuthenticatedUser().firstName).toBeNull()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify({ id: 'kp_1', email: 'ana@exemplu.ro', name: 'Ana Pop' }))
    expect(getAuthenticatedUser().firstName).toBeNull()
  })

  it('reads the account again and saves when the browser is back online', async () => {
    vi.useFakeTimers()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    const { state, client } = switchableClient()
    expect((await hydrateCloudProgress(A, { client })).ok).toBe(false)
    expect(getSyncState().status).toBe('offline')

    state.failing = false
    window.dispatchEvent(new Event('online'))
    await settle()
    expect(state.selects).toBe(2)
    expect(state.upserts).toHaveLength(1)
    expect(state.upserts[0].completed_lessons).toEqual({ [L1]: true })
    expect(getSyncState().status).toBe('synced')

    // synced: nothing is pending any more
    await vi.advanceTimersByTimeAsync(OFFLINE_RETRY_MS * 3)
    expect(state.selects).toBe(2)
  })

  it('without an online event it retries after OFFLINE_RETRY_MS, at most OFFLINE_RETRY_MAX times per page load', async () => {
    vi.useFakeTimers()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    const { state, client } = switchableClient()
    await hydrateCloudProgress(A, { client })
    expect(state.selects).toBe(1)
    await vi.advanceTimersByTimeAsync(OFFLINE_RETRY_MS - 1)
    expect(state.selects).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(state.selects).toBe(2)
    for (let i = 0; i < OFFLINE_RETRY_MAX + 2; i++) await vi.advanceTimersByTimeAsync(OFFLINE_RETRY_MS)
    expect(state.selects).toBe(1 + OFFLINE_RETRY_MAX)
    expect(getSyncState().status).toBe('offline')
  })

  it('does not retry after sign-out', async () => {
    vi.useFakeTimers()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    const { state, client } = switchableClient()
    await hydrateCloudProgress(A, { client })
    await prepareSignOut({ user: A, client })
    state.failing = false
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(OFFLINE_RETRY_MS * 2)
    expect(state.selects).toBe(1)
    expect(state.upserts).toHaveLength(0)
  })
})

// P2-3 follow-up (d) + #59 nits, 31 Dec 2026
describe('cloudProgressSync — offline sign-in on another account\'s device (follow-up d)', () => {
  const A = { id: 'kp_device_a', email: 'a@example.com' }
  const B = { id: 'kp_device_b', email: 'b@example.com' }
  const L1 = '/sessions/masterclass-qa-manual/session-1'
  const L2 = '/sessions/masterclass-qa-manual/session-2'
  const L3 = '/sessions/masterclass-qa-manual/session-3'
  const L5 = '/sessions/python-for-testing/session-5'
  const offline = () => createMockSupabase({ selectError: { message: 'Failed to fetch' } })
  const examA = { date: '2026-12-20T10:00:00Z', mode: 'blitz', score: 7, total: 10, elapsedSec: 300 }
  const examB = { date: '2026-12-31T09:00:00Z', mode: 'blitz', score: 9, total: 10, elapsedSec: 250 }

  // account A's progress, left on this device (its sign-out could not save it)
  function leaveAccountAProgress() {
    window.localStorage.setItem(PROGRESS_OWNER_KEY, progressOwnerTag(A.id))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true }))
    window.localStorage.setItem(ISTQB_STORAGE_KEY, JSON.stringify({ history: [examA], chapterLifetime: { '1': { correct: 7, total: 10 } } }))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_a: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_a', 'print("a")')
  }

  // B finishes a lesson, an exam and a challenge while still offline
  function accountBWorksOffline() {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true, [L2]: true }))
    window.localStorage.setItem(ISTQB_STORAGE_KEY, JSON.stringify({ history: [examB, examA], chapterLifetime: { '1': { correct: 16, total: 20 } } }))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_a: { passed: true }, py_b: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_b', 'print("b")')
  }

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    resetSyncMemory()
  })

  afterEach(() => {
    resetSyncMemory()
    vi.useRealTimers()
  })

  it('keeps what B did here before its first read succeeded, and drops only A\'s progress', async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    expect((await hydrateCloudProgress(B, { client: offline() })).ok).toBe(false)
    accountBWorksOffline()

    const client = createMockSupabase({ initialRow: { completed_lessons: { [L3]: true } } })
    const res = await hydrateCloudProgress(B, { client })

    expect(res.ok).toBe(true)
    expect(res.replacedOtherAccount).toBe(true)
    expect(res.keptLessons).toBe(1)
    const local = readLocalLearningState()
    expect(local.completed_lessons).toEqual({ [L2]: true, [L3]: true })
    expect(local.istqb_stats.history).toEqual([examB])
    expect(local.istqb_stats.chapterLifetime).toEqual({ '1': { correct: 9, total: 10 } })
    expect(local.challenge_progress.central).toEqual({ py_b: { passed: true } })
    expect(window.localStorage.getItem(CHALLENGE_CODE_PREFIX + 'py_a')).toBeNull()
    expect(window.localStorage.getItem(CHALLENGE_CODE_PREFIX + 'py_b')).toBe('print("b")')
    expect(readProgressOwner()).toBe(progressOwnerTag(B.id))
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()
    expect(client.upserts).toHaveLength(1)
    const saved = client.upserts[0].payload
    expect(saved.completed_lessons).toEqual({ [L2]: true, [L3]: true })
    expect(saved.challenge_progress.codeSnippets).toEqual({ py_b: 'print("b")' })
  })

  it('a reload while still offline does not take a new copy (B\'s lesson stays B\'s)', async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    accountBWorksOffline()

    resetSyncMemory() // the next page load: storage stays, the module starts again
    await hydrateCloudProgress(B, { client: offline() })
    const snap = JSON.parse(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY))
    expect(snap.state.completed_lessons).toEqual({ [L1]: true, [L5]: true })
    expect(JSON.stringify(snap)).not.toContain(A.id)
    expect(JSON.stringify(snap)).not.toContain(B.id)

    resetSyncMemory()
    const client = createMockSupabase({ initialRow: null })
    const res = await hydrateCloudProgress(B, { client })
    expect(res.keptLessons).toBe(1)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L2]: true })
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L2]: true })
  })

  it('a copy taken for another account, or of progress no longer here, is not used', async () => {
    leaveAccountAProgress()
    // a copy taken for account C on this device: B must not use it
    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
      owner: progressOwnerTag(A.id), user: progressOwnerTag('kp_device_c'), state: { completed_lessons: {} }
    }))
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    const client = createMockSupabase({ initialRow: null })
    const res = await hydrateCloudProgress(B, { client })
    expect(res.replacedOtherAccount).toBe(true)
    expect(readLocalLearningState().completed_lessons).toEqual({})
    expect(client.upserts).toHaveLength(0)
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()

    // review #60 nit: a copy for B, but taken of an account (A) whose progress is no longer here (C's is):
    // were it used, C's lesson would count as B's
    resetSyncMemory()
    window.localStorage.clear()
    window.localStorage.setItem(PROGRESS_OWNER_KEY, progressOwnerTag('kp_device_c'))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
      owner: progressOwnerTag(A.id), user: progressOwnerTag(B.id), state: { completed_lessons: {} }
    }))
    const client2 = createMockSupabase({ initialRow: null })
    expect((await hydrateCloudProgress(B, { client: client2 })).replacedOtherAccount).toBe(true)
    expect(readLocalLearningState().completed_lessons).toEqual({})
    expect(client2.upserts).toHaveLength(0)
  })

  // review #60 nit: the copy can't be written (storage full): A's progress is dropped as a whole, as before #60
  it('if the copy cannot be written, the other account\'s progress is still dropped as a whole', async () => {
    leaveAccountAProgress()
    const ls = window.localStorage
    const blocked = {
      get length() { return ls.length },
      key: (i) => ls.key(i),
      getItem: (k) => ls.getItem(k),
      removeItem: (k) => ls.removeItem(k),
      clear: () => ls.clear(),
      setItem: (k, v) => {
        if (k === OTHER_ACCOUNT_SNAPSHOT_KEY) throw new Error('QuotaExceededError')
        ls.setItem(k, v)
      }
    }
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    expect((await hydrateCloudProgress(B, { client: offline(), storage: blocked })).ok).toBe(false)
    expect(ls.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()
    accountBWorksOffline()

    const client = createMockSupabase({ initialRow: { completed_lessons: { [L3]: true } } })
    const res = await hydrateCloudProgress(B, { client, storage: blocked })
    expect(res.ok).toBe(true)
    expect(res.replacedOtherAccount).toBe(true)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L3]: true })
    expect(client.upserts).toHaveLength(0)
  })

  it('A signing in again on its own device forgets the copy; sign-out removes it too', async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).not.toBeNull()

    resetSyncMemory()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    const res = await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: { completed_lessons: { [L1]: true } } }) })
    expect(res.replacedOtherAccount).toBe(false)
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L5]: true })

    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, '{}')
    expect(await prepareSignOut({ client: createMockSupabase() })).toEqual({ saved: true, cleared: true })
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()
  })

  it('progressSince keeps only what is new in every domain', () => {
    const bm = { url: '/ro/s1', tipTitle: 'BVA', tipBody: 'Boundary values' }
    const bm2 = { url: '/ro/s2', tipTitle: 'EP', tipBody: 'Partitions' }
    const before = {
      completed_lessons: { [L1]: true },
      istqb_stats: { history: [examA], chapterLifetime: { '1': { correct: 7, total: 10 }, '2': { correct: 3, total: 4 } } },
      hub_bookmarks: [bm],
      challenge_progress: { central: { py_a: { passed: false } }, codeSnippets: { py_a: 'x = 1' } }
    }
    const after = {
      completed_lessons: { [L1]: true, [L2]: true, [L3]: false },
      istqb_stats: { history: [examB, examA], chapterLifetime: { '1': { correct: 15, total: 20 }, '2': { correct: 3, total: 4 }, '3': { correct: 2, total: 2 } } },
      hub_bookmarks: [bm2, bm],
      challenge_progress: { central: { py_a: { passed: true }, py_c: { passed: true } }, codeSnippets: { py_a: 'x = 1', py_c: 'y = 2' } }
    }
    expect(progressSince(before, after)).toEqual({
      completed_lessons: { [L2]: true },
      istqb_stats: { history: [examB], chapterLifetime: { '1': { correct: 8, total: 10 }, '3': { correct: 2, total: 2 } } },
      hub_bookmarks: [bm2],
      challenge_progress: { central: { py_a: { passed: true }, py_c: { passed: true } }, codeSnippets: { py_c: 'y = 2' } }
    })
    expect(progressSince(after, after).completed_lessons).toEqual({})
    expect(progressSince(null, { completed_lessons: { [L2]: true } }).completed_lessons).toEqual({ [L2]: true })
  })

  // #59 nit 1
  it('a save that fails after sign-out arms no retry', async () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: { completed_lessons: {} } }) })
    const failing = createMockSupabase({ upsertError: { message: 'Failed to fetch' } })
    const listen = vi.spyOn(window, 'addEventListener')
    const onlineListeners = () => listen.mock.calls.filter(([type]) => type === 'online').length

    window.sessionStorage.removeItem('qualiadept_user')
    expect((await pushLocalStateToCloud({ user: A, client: failing })).ok).toBe(false)
    expect(onlineListeners()).toBe(0)

    // still signed in: the same failure does arm the retry
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    expect((await pushLocalStateToCloud({ user: A, client: failing })).ok).toBe(false)
    expect(onlineListeners()).toBe(1)
    listen.mockRestore()
  })

  // #59 nit 2
  it('a progress change replaces a pending retry, so they never both run', async () => {
    vi.useFakeTimers()
    const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve() }
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    let failing = true
    let selects = 0
    const upserts = []
    const client = {
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => {
          selects += 1
          return failing ? { data: null, error: { message: 'Failed to fetch' } } : { data: null, error: null }
        } }) }),
        upsert: async (payload) => { upserts.push(payload); return { data: payload, error: null } }
      })
    }
    await hydrateCloudProgress(A, { client }) // fails: a retry is pending
    expect(selects).toBe(1)

    failing = false
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true }))
    scheduleCloudSync({ client }) // the user's own save, debounced
    window.dispatchEvent(new Event('online')) // would have fired the pending retry at once
    await settle()
    expect(selects).toBe(1)

    await vi.advanceTimersByTimeAsync(900)
    expect(selects).toBe(2)
    expect(upserts).toHaveLength(1)
    expect(getSyncState().status).toBe('synced')
    await vi.advanceTimersByTimeAsync(OFFLINE_RETRY_MS * 2)
    expect(selects).toBe(2)
    expect(upserts).toHaveLength(1)
  })
})

// P2-3 leftovers, 31 Dec 2026: review #60 nit 1, the B-signs-out-before-any-read edge, B's last lesson
describe('cloudProgressSync — P2-3 leftovers (#60 nit 1, sign-out before any read, last lesson)', () => {
  const A = { id: 'kp_left_a', email: 'a@example.com' }
  const B = { id: 'kp_left_b', email: 'b@example.com' }
  const L1 = '/sessions/masterclass-qa-manual/session-1'
  const L2 = '/sessions/masterclass-qa-manual/session-2'
  const L3 = '/sessions/masterclass-qa-manual/session-3'
  const L5 = '/sessions/python-for-testing/session-5'
  const offline = () => createMockSupabase({ selectError: { message: 'Failed to fetch' } })
  const examA = { date: '2026-12-20T10:00:00Z', mode: 'blitz', score: 7, total: 10, elapsedSec: 300 }
  const examB = { date: '2026-12-31T09:00:00Z', mode: 'blitz', score: 9, total: 10, elapsedSec: 250 }

  // account A's progress, left on this device (its sign-out could not save it), last lesson opened L5
  function leaveAccountAProgress() {
    window.localStorage.setItem(PROGRESS_OWNER_KEY, progressOwnerTag(A.id))
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true }))
    window.localStorage.setItem(ISTQB_STORAGE_KEY, JSON.stringify({ history: [examA], chapterLifetime: { '1': { correct: 7, total: 10 } } }))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_a: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_a', 'print("a")')
    window.localStorage.setItem(LAST_LESSON_KEY, L5)
  }

  // B finishes a lesson, an exam and a challenge while still offline, and opens lesson 2
  function accountBWorksOffline() {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true, [L2]: true }))
    window.localStorage.setItem(ISTQB_STORAGE_KEY, JSON.stringify({ history: [examB, examA], chapterLifetime: { '1': { correct: 16, total: 20 } } }))
    window.localStorage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify({ py_a: { passed: true }, py_b: { passed: true } }))
    window.localStorage.setItem(CHALLENGE_CODE_PREFIX + 'py_b', 'print("b")')
    window.localStorage.setItem(LAST_LESSON_KEY, L2)
  }

  // #63 nit: both events, always dispatched together by writeLocalLearningState (progress-updated also by a clear)
  function countSyncEvents() {
    const events = []
    const updates = []
    const on = (e) => events.push(e.detail)
    const onUpdate = (e) => updates.push(e.detail)
    window.addEventListener('qualiadept-cloud-synced', on)
    window.addEventListener('qualiadept-progress-updated', onUpdate)
    return {
      events,
      updates,
      stop: () => {
        window.removeEventListener('qualiadept-cloud-synced', on)
        window.removeEventListener('qualiadept-progress-updated', onUpdate)
      }
    }
  }

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    resetSyncMemory()
  })

  afterEach(() => {
    resetSyncMemory()
  })

  // review #60 nit 1
  it("replacing A's progress with a cloud row writes the merged state once (one sync event)", async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    accountBWorksOffline()

    const sync = countSyncEvents()
    const client = createMockSupabase({ initialRow: { completed_lessons: { [L3]: true } } })
    const res = await hydrateCloudProgress(B, { client })
    sync.stop()

    expect(res.ok).toBe(true)
    expect(res.replacedOtherAccount).toBe(true)
    expect(res.keptLessons).toBe(1)
    expect(sync.events).toHaveLength(1)
    expect(sync.updates).toEqual([{ cleared: true }, { synced: true }])
    expect(sync.events[0].completed_lessons).toEqual({ [L2]: true, [L3]: true })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L2]: true, [L3]: true })
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L2]: true, [L3]: true })
  })

  it("replacing A's progress with no cloud row writes B's own progress once and uploads it", async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    accountBWorksOffline()

    const sync = countSyncEvents()
    const client = createMockSupabase({ initialRow: null })
    const res = await hydrateCloudProgress(B, { client })
    sync.stop()

    expect(res.ok).toBe(true)
    expect(res.keptLessons).toBe(1)
    expect(sync.events).toHaveLength(1)
    expect(sync.updates).toEqual([{ cleared: true }, { synced: true }])
    expect(readLocalLearningState().completed_lessons).toEqual({ [L2]: true })
    expect(readLocalLearningState().istqb_stats.history).toEqual([examB])
    expect(client.upserts).toHaveLength(1)
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L2]: true })
    expect(client.upserts[0].payload.challenge_progress.codeSnippets).toEqual({ py_b: 'print("b")' })
  })

  // the B-signs-out-before-any-read edge (kept from #58)
  it("B signs out before any read: A gets back exactly its own progress, never B's lessons", async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    expect((await hydrateCloudProgress(B, { client: offline() })).ok).toBe(false)
    accountBWorksOffline()
    expect(await prepareSignOut({ client: offline() })).toEqual({ saved: false, cleared: false })
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))

    resetSyncMemory()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    const client = createMockSupabase({ initialRow: { completed_lessons: { [L1]: true } } })
    const res = await hydrateCloudProgress(A, { client })

    expect(res.ok).toBe(true)
    expect(res.replacedOtherAccount).toBe(false)
    const local = readLocalLearningState()
    expect(local.completed_lessons).toEqual({ [L1]: true, [L5]: true })
    expect(local.istqb_stats.history).toEqual([examA])
    expect(local.istqb_stats.chapterLifetime).toEqual({ '1': { correct: 7, total: 10 } })
    expect(local.challenge_progress.central).toEqual({ py_a: { passed: true } })
    expect(window.localStorage.getItem(CHALLENGE_CODE_PREFIX + 'py_b')).toBeNull()
    expect(window.localStorage.getItem(CHALLENGE_CODE_PREFIX + 'py_a')).toBe('print("a")')
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBe(L5)
    expect(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).toBeNull()
    expect(readProgressOwner()).toBe(progressOwnerTag(A.id))
    for (const u of client.upserts) {
      expect(u.payload.completed_lessons[L2]).toBeUndefined()
      expect(u.payload.challenge_progress.codeSnippets.py_b).toBeUndefined()
    }
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L1]: true, [L5]: true })
  })

  it('A gets its copy back at once, so a lesson A finishes before its own read succeeds is kept', async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    accountBWorksOffline()
    await prepareSignOut({ client: offline() })

    resetSyncMemory()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    expect((await hydrateCloudProgress(A, { client: offline() })).ok).toBe(false)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L5]: true })
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true, [L3]: true }))

    const client = createMockSupabase({ initialRow: null })
    const res = await hydrateCloudProgress(A, { client })
    expect(res.ok).toBe(true)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L3]: true, [L5]: true })
    expect(client.upserts[0].payload.completed_lessons).toEqual({ [L1]: true, [L3]: true, [L5]: true })
  })

  it('B signing in again before A still keeps what B did here (the copy is not restored for B)', async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    accountBWorksOffline()
    await prepareSignOut({ client: offline() })

    resetSyncMemory()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    const client = createMockSupabase({ initialRow: null })
    const res = await hydrateCloudProgress(B, { client })
    expect(res.replacedOtherAccount).toBe(true)
    expect(res.keptLessons).toBe(1)
    expect(readLocalLearningState().completed_lessons).toEqual({ [L2]: true })
    expect(readProgressOwner()).toBe(progressOwnerTag(B.id))
  })

  it('a copy whose owner is not A, or that was taken for A itself, is never restored for A', async () => {
    leaveAccountAProgress()
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify({ [L1]: true, [L5]: true, [L2]: true }))
    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
      owner: progressOwnerTag('kp_left_c'), user: progressOwnerTag(B.id), state: { completed_lessons: {} }, lastLesson: null
    }))
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(A))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: null }) })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L2]: true, [L5]: true })

    resetSyncMemory()
    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
      owner: progressOwnerTag(A.id), user: progressOwnerTag(A.id), state: { completed_lessons: {} }, lastLesson: null
    }))
    await hydrateCloudProgress(A, { client: createMockSupabase({ initialRow: null }) })
    expect(readLocalLearningState().completed_lessons).toEqual({ [L1]: true, [L2]: true, [L5]: true })
  })

  // B's "last lesson opened" when A's progress is dropped
  it("keeps the last lesson B opened here when A's progress is dropped, and clears A's", async () => {
    leaveAccountAProgress()
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify(B))
    await hydrateCloudProgress(B, { client: offline() })
    expect(JSON.parse(window.localStorage.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY)).lastLesson).toBe(L5)
    accountBWorksOffline()
    await hydrateCloudProgress(B, { client: createMockSupabase({ initialRow: null }) })
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBe(L2)

    // B opened nothing since signing in: the last lesson is A's and is cleared, as before
    resetSyncMemory()
    window.localStorage.clear()
    leaveAccountAProgress()
    await hydrateCloudProgress(B, { client: offline() })
    await hydrateCloudProgress(B, { client: createMockSupabase({ initialRow: null }) })
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBeNull()

    // a copy from before this change (no lastLesson field): cleared, as before
    resetSyncMemory()
    window.localStorage.clear()
    leaveAccountAProgress()
    window.localStorage.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
      owner: progressOwnerTag(A.id), user: progressOwnerTag(B.id), state: readLocalLearningState()
    }))
    window.localStorage.setItem(LAST_LESSON_KEY, L2)
    await hydrateCloudProgress(B, { client: createMockSupabase({ initialRow: null }) })
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBeNull()
  })
})
