/**
 * QualiAdept LMS — Unified Local-First + Cloud Progress Sync Engine
 *
 * Syncs all 4 learning domains for authenticated Kinde users via Supabase (`user_learning_state`):
 *  1. Completed lessons across all courses (`qualiadept_completed_lessons_v1`)
 *  2. ISTQB Exam Simulator history & chapter mastery (`qualiadept_istqb_simulator_v1`)
 *  3. QA Study Hub saved bookmarks (`qualiadept_hub_bookmarks_v1`)
 *  4. Interactive coding challenge completions & snippets (`qa_python_progress` / `qa_py_*`)
 *
 * Design Guarantees:
 *  - Anonymous visitors stay 100% frictionless & local-first (no prompts, zero network blocking).
 *  - On Kinde login, cloud state and pre-login local state are cleanly merged (union/dedupe) so no progress is lost.
 *  - Post-login mutations debounce-upsert silently in the background, only after the account's progress was read (P2-3 item 11).
 *  - Each device remembers whose progress it holds; sign-out saves it and removes it from the device (P2-3 item 10).
 *  - An account that signs in on a device holding another account's progress keeps only what it did itself;
 *    the other account gets its own progress back from the copy when it signs in here again (P2-3 leftovers).
 *  - If offline or if the Supabase table is not provisioned yet, degrades gracefully with zero UI errors.
 */

import { getSupabaseClient } from './supabase.mjs'
import { LAST_LESSON_KEY } from './learnerProgress.mjs'

export const LESSONS_STORAGE_KEY = 'qualiadept_completed_lessons_v1'
export const ISTQB_STORAGE_KEY = 'qualiadept_istqb_simulator_v1'
export const BOOKMARKS_STORAGE_KEY = 'qualiadept_hub_bookmarks_v1'
export const CHALLENGE_CENTRAL_KEY = 'qa_python_progress'
export const CHALLENGE_CODE_PREFIX = 'qa_py_code_'
export const CHALLENGE_STATUS_PREFIX = 'qa_py_status_'
export const CLOUD_TABLE = 'user_learning_state'
// P2-3 item 10 (30 Dec 2026): whose progress this device holds, as a short one-way tag (never the account id)
export const PROGRESS_OWNER_KEY = 'qualiadept_progress_owner_v1'
// P2-3 item 10: at sign-out, wait at most this long for the last save before Kinde's logout
export const SIGN_OUT_SAVE_TIMEOUT_MS = 4000
// P2-3 follow-up (c), 31 Dec 2026: a save or read that failed ('offline') is tried again when the browser
// is back online or after OFFLINE_RETRY_MS, at most OFFLINE_RETRY_MAX times per page load
export const OFFLINE_RETRY_MS = 60000
export const OFFLINE_RETRY_MAX = 5
// P2-3 follow-up (d), 31 Dec 2026: a copy of another account's progress, taken when this account signed in on
// a device that still held it, so what this account does here before its first read succeeds is kept when
// that progress is dropped. Holds only the two one-way tags, the progress itself and the last lesson opened
// (a lesson path; no id, no e-mail).
export const OTHER_ACCOUNT_SNAPSHOT_KEY = 'qualiadept_progress_before_signin_v1'

let currentSyncStatus = 'guest' // 'guest' | 'idle' | 'syncing' | 'synced' | 'offline'
let lastSyncedAt = null
let debounceTimer = null
let hasHydratedUserId = null
let hydrateInFlight = null // P2-3 item 11: { id, promise }, one cloud read per account at a time
let retryTimer = null
let retryOnline = null
let retryClient = null
let retryCount = 0

/**
 * Return currently authenticated Kinde user stored in sessionStorage (or null for guests)
 */
export function getAuthenticatedUser() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem('qualiadept_user')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const userId = parsed?.id || parsed?.sub || parsed?.email
    if (!userId) return null
    const firstName = typeof parsed?.given_name === 'string' ? parsed.given_name.trim() : ''
    return {
      id: String(userId).trim(),
      email: parsed?.email ? String(parsed.email).trim() : null,
      name: parsed?.name ? String(parsed.name).trim() : null,
      firstName: firstName || null
    }
  } catch {
    return null
  }
}

export function getSyncState() {
  const user = getAuthenticatedUser()
  return {
    isAuthenticated: Boolean(user),
    user,
    status: user ? (currentSyncStatus === 'guest' ? 'idle' : currentSyncStatus) : 'guest',
    lastSyncedAt
  }
}

function clearOfflineRetry() {
  if (retryTimer) {
    clearTimeout(retryTimer)
    retryTimer = null
  }
  if (retryOnline && typeof window !== 'undefined') window.removeEventListener('online', retryOnline)
  retryOnline = null
}

// P2-3 follow-up (c): one pending retry at a time; it goes through scheduleCloudSync, so it reads the
// account first when it was never read (item 11) and is a no-op once the user has signed out
function armOfflineRetry(client) {
  if (typeof window === 'undefined') return
  // #59 nit 1: signed out (e.g. a save that failed after the sign-out time limit): nothing to retry
  if (!getAuthenticatedUser()?.id) return
  if (client) retryClient = client
  if (retryTimer || retryCount >= OFFLINE_RETRY_MAX) return
  const fire = () => {
    clearOfflineRetry()
    retryCount += 1
    scheduleCloudSync(retryClient ? { immediate: true, client: retryClient } : { immediate: true })
  }
  retryOnline = fire
  window.addEventListener('online', fire)
  retryTimer = setTimeout(fire, OFFLINE_RETRY_MS)
}

function markOffline(client) {
  setSyncStatus('offline')
  armOfflineRetry(client)
}

function setSyncStatus(status) {
  currentSyncStatus = status
  if (status === 'synced') {
    lastSyncedAt = new Date().toISOString()
    clearOfflineRetry()
    retryCount = 0
    retryClient = null
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', {
      detail: getSyncState()
    }))
  }
}

function resolveStorage(storage) {
  if (storage) return storage
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

/**
 * P2-3 item 10: a short one-way tag of the account id (FNV-1a, 32 bits). It only tells apart the accounts
 * that signed in on one device; the account id itself is never written to localStorage.
 */
export function progressOwnerTag(userId) {
  const s = userId == null ? '' : String(userId).trim()
  if (!s) return null
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return 'u' + h.toString(16).padStart(8, '0')
}

export function readProgressOwner(storage) {
  const s = resolveStorage(storage)
  try {
    const v = s ? s.getItem(PROGRESS_OWNER_KEY) : null
    return typeof v === 'string' && v ? v : null
  } catch {
    return null
  }
}

function writeProgressOwner(storage, tag) {
  const s = resolveStorage(storage)
  if (!s || !tag) return
  try {
    s.setItem(PROGRESS_OWNER_KEY, tag)
  } catch {
    // storage full or blocked: the push guard below still refuses another account's data
  }
}

/**
 * P2-3 item 10 (review #58): progress made while signed in as this account, before its first cloud read
 * succeeded, has no tag yet; tag it, so another account that signs in here later never takes it in.
 */
function claimUntaggedProgress(storage, user) {
  const tag = progressOwnerTag(user?.id)
  if (!tag || readProgressOwner(storage)) return
  if (hasAnyProgress(readLocalLearningState(resolveStorage(storage)))) writeProgressOwner(storage, tag)
}

/** P2-3 item 10: the progress on this device belongs to another account that signed in here before. */
function heldByOtherAccount(storage, user) {
  const owner = readProgressOwner(storage)
  const tag = progressOwnerTag(user?.id)
  return Boolean(owner && tag && owner !== tag)
}

/**
 * P2-3 follow-up (d): this account signs in on a device that holds another account's progress. Before its
 * first read, keep a copy of that progress, once: a later read (a retry, the next page) must not take a new
 * copy, or a lesson this account finished meanwhile would count as the other account's.
 */
function rememberOtherAccountProgress(storage, user) {
  const s = resolveStorage(storage)
  if (!s || !heldByOtherAccount(s, user)) return
  const owner = readProgressOwner(s)
  const me = progressOwnerTag(user?.id)
  const kept = readOtherAccountSnapshot(s, user)
  if (kept) return
  try {
    s.setItem(OTHER_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({ owner, user: me, state: readLocalLearningState(s), lastLesson: readRawLastLesson(s) }))
  } catch {
    // storage full or blocked: the other account's progress is dropped as a whole, as before
  }
}

/** P2-3 follow-up (d): the copy, only if it was taken for this account and this device still holds that progress. */
function readOtherAccountSnapshot(storage, user) {
  const s = resolveStorage(storage)
  if (!s) return null
  try {
    const snap = safeJsonParse(s.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY), null)
    if (!snap || typeof snap !== 'object' || !snap.state || typeof snap.state !== 'object') return null
    if (snap.owner !== readProgressOwner(s) || snap.user !== progressOwnerTag(user?.id)) return null
    return snap
  } catch {
    return null
  }
}

/**
 * P2-3 leftover (31 Dec 2026): another account (B) signed in on this account's (A's) device, and signed out
 * before its first read succeeded. The device still holds A's progress plus what B did here, tagged A, and
 * the copy of A's progress taken for B. When A signs in again, A gets back exactly its own progress (the
 * copy) instead of taking in B's lessons. Returns true if the copy was restored.
 */
function restoreOwnProgressFromCopy(storage, user) {
  const s = resolveStorage(storage)
  const me = progressOwnerTag(user?.id)
  if (!s || !me || readProgressOwner(s) !== me) return false
  let snap = null
  try {
    snap = safeJsonParse(s.getItem(OTHER_ACCOUNT_SNAPSHOT_KEY), null)
  } catch {
    return false
  }
  if (!snap || typeof snap !== 'object' || !snap.state || typeof snap.state !== 'object') return false
  if (snap.owner !== me || !snap.user || snap.user === me) return false
  if (!clearLocalLearningState(s)) return false
  writeLocalLearningState(snap.state, s)
  writeRawLastLesson(s, snap.lastLesson)
  writeProgressOwner(s, me)
  return true
}

function readRawLastLesson(storage) {
  try {
    const v = storage ? storage.getItem(LAST_LESSON_KEY) : null
    return typeof v === 'string' && v ? v : null
  } catch {
    return null
  }
}

function writeRawLastLesson(storage, value) {
  if (!storage || typeof value !== 'string' || !value) return
  try {
    storage.setItem(LAST_LESSON_KEY, value)
  } catch {}
}

/**
 * P2-3 leftover (3): the last lesson opened, if it changed since the copy was taken (so this account opened
 * it). Unknown for a copy taken before this field existed: null, it is cleared with the rest as before.
 */
function lastLessonOpenedSince(snap, storage) {
  if (!snap || !Object.prototype.hasOwnProperty.call(snap, 'lastLesson')) return null
  const now = readRawLastLesson(storage)
  return now && now !== snap.lastLesson ? now : null
}

function forgetOtherAccountSnapshot(storage) {
  const s = resolveStorage(storage)
  try {
    if (s) s.removeItem(OTHER_ACCOUNT_SNAPSHOT_KEY)
  } catch {}
}

function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

/**
 * Snapshot all 4 learning domains from localStorage
 */
export function readLocalLearningState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  const empty = {
    completed_lessons: {},
    istqb_stats: { history: [], chapterLifetime: {} },
    hub_bookmarks: [],
    challenge_progress: { central: {}, codeSnippets: {} }
  }
  if (!storage) return empty

  const completed_lessons = safeJsonParse(storage.getItem(LESSONS_STORAGE_KEY), {})
  const istqbRaw = safeJsonParse(storage.getItem(ISTQB_STORAGE_KEY), {})
  const istqb_stats = {
    history: Array.isArray(istqbRaw?.history) ? istqbRaw.history : [],
    chapterLifetime: istqbRaw?.chapterLifetime && typeof istqbRaw.chapterLifetime === 'object'
      ? istqbRaw.chapterLifetime
      : {}
  }

  const bookmarksRaw = safeJsonParse(storage.getItem(BOOKMARKS_STORAGE_KEY), [])
  const hub_bookmarks = Array.isArray(bookmarksRaw) ? bookmarksRaw : []

  const central = safeJsonParse(storage.getItem(CHALLENGE_CENTRAL_KEY), {})
  const codeSnippets = {}
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key && key.startsWith(CHALLENGE_CODE_PREFIX)) {
        const id = key.slice(CHALLENGE_CODE_PREFIX.length)
        const val = storage.getItem(key)
        if (typeof val === 'string') {
          codeSnippets[id] = val.slice(0, 6000)
        }
      }
    }
  } catch {
    // ignore storage iteration restrictions
  }

  return {
    completed_lessons: completed_lessons && typeof completed_lessons === 'object' ? completed_lessons : {},
    istqb_stats,
    hub_bookmarks,
    challenge_progress: {
      central: central && typeof central === 'object' ? central : {},
      codeSnippets
    }
  }
}

/**
 * Returns true if the learning state has any meaningful progress worth uploading on first login
 */
export function hasAnyProgress(state) {
  if (!state) return false
  if (Object.keys(state.completed_lessons || {}).some((k) => state.completed_lessons[k])) return true
  if ((state.istqb_stats?.history || []).length > 0) return true
  if (Object.keys(state.istqb_stats?.chapterLifetime || {}).length > 0) return true
  if ((state.hub_bookmarks || []).length > 0) return true
  if (Object.keys(state.challenge_progress?.central || {}).length > 0) return true
  if (Object.keys(state.challenge_progress?.codeSnippets || {}).length > 0) return true
  return false
}

function examAttemptSignature(entry) {
  if (!entry || typeof entry !== 'object') return ''
  return [
    entry.date || '',
    entry.mode || '',
    entry.score ?? '',
    entry.total ?? '',
    entry.elapsedSec ?? ''
  ].join('|')
}

function bookmarkSignature(item) {
  if (!item || typeof item !== 'object') return ''
  return `${item.url || ''}::${item.tipTitle || ''}::${(item.tipBody || item.text || '').slice(0, 80)}`
}

/**
 * Conflict-free merge between local pre-login state and cloud state.
 * Preserves all progress from both devices without duplicating exam attempts or bookmarks.
 */
export function mergeLearningStates(localState, cloudState) {
  const local = localState || {}
  const cloud = cloudState || {}

  // 1. Completed lessons: union of all true entries
  const completed_lessons = {}
  for (const [k, v] of Object.entries(cloud.completed_lessons || {})) {
    if (v) completed_lessons[k] = true
  }
  for (const [k, v] of Object.entries(local.completed_lessons || {})) {
    if (v) completed_lessons[k] = true
  }

  // 2. ISTQB history: deduplicate by attempt signature, newest first, cap 30
  const historyMap = new Map()
  for (const item of [...(cloud.istqb_stats?.history || []), ...(local.istqb_stats?.history || [])]) {
    const sig = examAttemptSignature(item)
    if (sig && !historyMap.has(sig)) {
      historyMap.set(sig, item)
    }
  }
  const mergedHistory = Array.from(historyMap.values())
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .slice(0, 30)

  // Chapter lifetime: take the higher total per chapter (avoids double-counting overlapping attempts)
  const chapterLifetime = {}
  const cloudCh = cloud.istqb_stats?.chapterLifetime || {}
  const localCh = local.istqb_stats?.chapterLifetime || {}
  const chapterIds = new Set([...Object.keys(cloudCh), ...Object.keys(localCh)])
  for (const chId of chapterIds) {
    const c = cloudCh[chId] || { correct: 0, total: 0 }
    const l = localCh[chId] || { correct: 0, total: 0 }
    if ((l.total || 0) > (c.total || 0)) {
      chapterLifetime[chId] = { correct: l.correct || 0, total: l.total || 0 }
    } else if ((c.total || 0) > (l.total || 0)) {
      chapterLifetime[chId] = { correct: c.correct || 0, total: c.total || 0 }
    } else {
      chapterLifetime[chId] = {
        correct: Math.max(c.correct || 0, l.correct || 0),
        total: Math.max(c.total || 0, l.total || 0)
      }
    }
  }

  // 3. QA Study Hub bookmarks: deduplicate preserving newest order, cap 100
  const bmMap = new Map()
  for (const item of [...(local.hub_bookmarks || []), ...(cloud.hub_bookmarks || [])]) {
    const sig = bookmarkSignature(item)
    if (sig && !bmMap.has(sig)) {
      bmMap.set(sig, item)
    }
  }
  const hub_bookmarks = Array.from(bmMap.values()).slice(0, 100)

  // 4. Coding challenge progress & snippets
  const central = {
    ...(cloud.challenge_progress?.central || {}),
    ...(local.challenge_progress?.central || {})
  }
  const codeSnippets = {
    ...(cloud.challenge_progress?.codeSnippets || {}),
    ...(local.challenge_progress?.codeSnippets || {})
  }

  return {
    completed_lessons,
    istqb_stats: {
      history: mergedHistory,
      chapterLifetime
    },
    hub_bookmarks,
    challenge_progress: {
      central,
      codeSnippets
    }
  }
}

/**
 * P2-3 follow-up (d): the progress in `after` that `before` did not have yet: new lessons, exam attempts,
 * bookmarks and changed challenges, and the questions answered per chapter since `before`.
 */
export function progressSince(before, after) {
  const b = before || {}
  const a = after || {}
  const completed_lessons = {}
  for (const [k, v] of Object.entries(a.completed_lessons || {})) {
    if (v && !(b.completed_lessons || {})[k]) completed_lessons[k] = true
  }
  const seenExams = new Set((b.istqb_stats?.history || []).map(examAttemptSignature))
  const history = (a.istqb_stats?.history || []).filter((e) => !seenExams.has(examAttemptSignature(e)))
  const chapterLifetime = {}
  for (const [ch, now] of Object.entries(a.istqb_stats?.chapterLifetime || {})) {
    const was = (b.istqb_stats?.chapterLifetime || {})[ch] || {}
    const total = (now?.total || 0) - (was.total || 0)
    if (total > 0) chapterLifetime[ch] = { correct: Math.max(0, (now?.correct || 0) - (was.correct || 0)), total }
  }
  const seenBookmarks = new Set((b.hub_bookmarks || []).map(bookmarkSignature))
  const hub_bookmarks = (a.hub_bookmarks || []).filter((x) => !seenBookmarks.has(bookmarkSignature(x)))
  const central = {}
  for (const [id, v] of Object.entries(a.challenge_progress?.central || {})) {
    if (JSON.stringify(v) !== JSON.stringify((b.challenge_progress?.central || {})[id])) central[id] = v
  }
  const codeSnippets = {}
  for (const [id, code] of Object.entries(a.challenge_progress?.codeSnippets || {})) {
    if (code !== (b.challenge_progress?.codeSnippets || {})[id]) codeSnippets[id] = code
  }
  return {
    completed_lessons,
    istqb_stats: { history, chapterLifetime },
    hub_bookmarks,
    challenge_progress: { central, codeSnippets }
  }
}

/**
 * Persist merged learning state into localStorage and notify all active Vue components
 */
export function writeLocalLearningState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage || !state) return
  try {
    storage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(state.completed_lessons || {}))
    storage.setItem(ISTQB_STORAGE_KEY, JSON.stringify({
      history: state.istqb_stats?.history || [],
      chapterLifetime: state.istqb_stats?.chapterLifetime || {}
    }))
    storage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(state.hub_bookmarks || []))

    const central = state.challenge_progress?.central || {}
    if (Object.keys(central).length > 0) {
      storage.setItem(CHALLENGE_CENTRAL_KEY, JSON.stringify(central))
      for (const [id, payload] of Object.entries(central)) {
        storage.setItem(CHALLENGE_STATUS_PREFIX + id, JSON.stringify(payload))
      }
    }
    const snippets = state.challenge_progress?.codeSnippets || {}
    for (const [id, code] of Object.entries(snippets)) {
      if (typeof code === 'string') {
        storage.setItem(CHALLENGE_CODE_PREFIX + id, code)
      }
    }
  } catch (err) {
    console.warn('[CloudSync] Failed to persist merged state to localStorage:', err)
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-cloud-synced', { detail: state }))
    window.dispatchEvent(new CustomEvent('qualiadept-progress-updated', { detail: { synced: true } }))
  }
}

/**
 * P2-3 item 10: removes the learning progress from this device: the 4 synced domains, the challenge
 * code/status keys, the last lesson opened and the owner tag. Returns false if storage failed.
 */
export function clearLocalLearningState(storage) {
  const s = resolveStorage(storage)
  if (!s) return false
  try {
    const keys = [LESSONS_STORAGE_KEY, ISTQB_STORAGE_KEY, BOOKMARKS_STORAGE_KEY, CHALLENGE_CENTRAL_KEY, LAST_LESSON_KEY, PROGRESS_OWNER_KEY, OTHER_ACCOUNT_SNAPSHOT_KEY]
    for (let i = 0; i < s.length; i++) {
      const key = s.key(i)
      if (key && (key.startsWith(CHALLENGE_CODE_PREFIX) || key.startsWith(CHALLENGE_STATUS_PREFIX))) keys.push(key)
    }
    for (const key of keys) s.removeItem(key)
  } catch {
    return false
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-progress-updated', { detail: { cleared: true } }))
  }
  return true
}

/**
 * Push current authoritative local learning state to Supabase for the authenticated Kinde user.
 * P2-3 item 11: only after this device has read the account's progress (hydrateCloudProgress): the
 * upsert replaces the whole row, so a device that never loaded it would overwrite the account's lessons.
 * P2-3 item 10: never uploads progress that belongs to another account.
 */
export async function pushLocalStateToCloud({ user = getAuthenticatedUser(), client = getSupabaseClient(), storage } = {}) {
  if (!user?.id) {
    setSyncStatus('guest')
    return { ok: false, reason: 'guest' }
  }
  if (!client) {
    markOffline(client)
    return { ok: false, reason: 'no_client' }
  }
  if (hasHydratedUserId !== user.id) return { ok: false, reason: 'not_loaded' }
  if (heldByOtherAccount(storage, user)) return { ok: false, reason: 'other_account' }

  setSyncStatus('syncing')
  const state = readLocalLearningState(storage)

  try {
    const { error } = await client
      .from(CLOUD_TABLE)
      .upsert(
        {
          user_id: user.id,
          user_email: user.email || null,
          completed_lessons: state.completed_lessons,
          istqb_stats: state.istqb_stats,
          hub_bookmarks: state.hub_bookmarks,
          challenge_progress: state.challenge_progress,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id' }
      )

    if (error) {
      markOffline(client)
      return { ok: false, error }
    }

    setSyncStatus('synced')
    return { ok: true, state }
  } catch (err) {
    markOffline(client)
    return { ok: false, error: err }
  }
}

/** P2-3: lessons done on this device that the account did not have yet. */
function countNewLessons(localState, cloudState) {
  const local = localState?.completed_lessons || {}
  const cloud = cloudState?.completed_lessons || {}
  return Object.keys(local).filter((k) => local[k] && !cloud[k]).length
}

/**
 * Called once after Kinde authenticates a user.
 * Pulls cloud progress, merges with local pre-login progress, hydrates localStorage,
 * and pushes back if local had newer/un-synced progress.
 * P2-3 item 11: a second call for the same account while the first is still reading gets the same answer.
 */
export function hydrateCloudProgress(user = getAuthenticatedUser(), options = {}) {
  if (user?.id && !options?.force && hydrateInFlight && hydrateInFlight.id === user.id) return hydrateInFlight.promise
  const promise = loadAccountProgress(user, options)
  if (user?.id) {
    const entry = { id: user.id, promise }
    hydrateInFlight = entry
    promise.finally(() => {
      if (hydrateInFlight === entry) hydrateInFlight = null
    }).catch(() => {})
  }
  return promise
}

async function loadAccountProgress(user, { client = getSupabaseClient(), storage, force = false } = {}) {
  if (!user?.id) {
    hasHydratedUserId = null
    setSyncStatus('guest')
    return { ok: false, reason: 'guest' }
  }
  if (!force && hasHydratedUserId === user.id) {
    return { ok: true, skipped: true }
  }
  if (!client) {
    markOffline(client)
    return { ok: false, reason: 'no_client' }
  }

  setSyncStatus('syncing')
  const store = resolveStorage(storage)
  // P2-3 leftover (2): before anything else, so a lesson this account finishes before its read is kept
  restoreOwnProgressFromCopy(store, user)
  rememberOtherAccountProgress(store, user)

  try {
    const { data, error } = await client
      .from(CLOUD_TABLE)
      .select('completed_lessons, istqb_stats, hub_bookmarks, challenge_progress, updated_at')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      markOffline(client)
      return { ok: false, error }
    }

    hasHydratedUserId = user.id

    // P2-3 item 10: progress left here by another account (its sign-out could not save and remove it)
    // is dropped, never merged into this account
    const replacedOtherAccount = heldByOtherAccount(store, user)
    let localState = null
    if (replacedOtherAccount) {
      // P2-3 follow-up (d): keep what this account did here since it signed in (e.g. offline, before this read)
      const before = readOtherAccountSnapshot(store, user)
      const own = before ? progressSince(before.state, readLocalLearningState(store)) : null
      // P2-3 leftover (3): and the last lesson it opened here
      const lastLesson = lastLessonOpenedSince(before, store)
      clearLocalLearningState(store)
      writeRawLastLesson(store, lastLesson)
      if (own && hasAnyProgress(own)) {
        // review #60 nit 1: own progress goes into the merge below as it is; written here only when there is
        // no cloud row, so the sync events fire once, for the merged state
        localState = own
        if (!data) writeLocalLearningState(own, store)
      }
    }
    forgetOtherAccountSnapshot(store)
    writeProgressOwner(store, progressOwnerTag(user.id))
    // read after the cloud answered, so a lesson finished on this page meanwhile is kept
    if (!localState) localState = readLocalLearningState(store)

    if (data) {
      const cloudState = {
        completed_lessons: data.completed_lessons || {},
        istqb_stats: data.istqb_stats || { history: [], chapterLifetime: {} },
        hub_bookmarks: Array.isArray(data.hub_bookmarks) ? data.hub_bookmarks : [],
        challenge_progress: data.challenge_progress || { central: {}, codeSnippets: {} }
      }

      const merged = mergeLearningStates(localState, cloudState)
      writeLocalLearningState(merged, store)

      // Push back only if merging local added something cloud didn't have yet
      // P2-3: keptLessons = lessons from this device now saved in the account (0 if the push failed)
      let keptLessons = 0
      if (JSON.stringify(merged) !== JSON.stringify(cloudState)) {
        const pushed = await pushLocalStateToCloud({ user, client, storage: store })
        if (pushed?.ok) keptLessons = countNewLessons(localState, cloudState)
      } else {
        setSyncStatus('synced')
      }
      return { ok: true, merged, fromCloud: true, keptLessons, replacedOtherAccount }
    }

    // First-time cloud sync for this user: upload existing local progress if present
    if (hasAnyProgress(localState)) {
      const pushed = await pushLocalStateToCloud({ user, client, storage: store })
      return { ...pushed, keptLessons: pushed?.ok ? countNewLessons(localState, null) : 0, replacedOtherAccount }
    }

    setSyncStatus('synced')
    return { ok: true, merged: localState, fromCloud: false, replacedOtherAccount }
  } catch (err) {
    markOffline(client)
    return { ok: false, error: err }
  }
}

/**
 * Schedule a debounced background upsert whenever the authenticated user modifies progress.
 * Safe no-op for guests.
 */
export function scheduleCloudSync({ immediate = false, delayMs = 900, client } = {}) {
  const user = getAuthenticatedUser()
  if (!user?.id) {
    currentSyncStatus = 'guest'
    return
  }

  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  // #59 nit 2: this save (or read) replaces a pending offline retry, so the two never overlap; if it fails
  // too, it arms the retry again
  clearOfflineRetry()
  claimUntaggedProgress(null, user)

  // P2-3 item 11: until this device has read the account's progress (the first read failed or is still
  // running), read and merge first; the merge is then uploaded, never this device's lessons alone
  const opts = client ? { user, client } : { user }
  const run = () => {
    const job = hasHydratedUserId === user.id
      ? pushLocalStateToCloud(opts)
      : hydrateCloudProgress(user, client ? { client } : {})
    return Promise.resolve(job).catch(() => {})
  }

  if (immediate) {
    run()
    return
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null
    run()
  }, delayMs)
}

/**
 * P2-3 item 10 (sign-out, e.g. on a shared lab PC): saves the latest progress to the account, then removes
 * it from this device, so the next person (a guest or another account) starts clean. If the save fails or
 * takes longer than SIGN_OUT_SAVE_TIMEOUT_MS, the progress stays here, tagged with its account: nothing is
 * lost, and another account that signs in here never takes it in (hydrateCloudProgress drops it).
 */
export async function prepareSignOut({ user = getAuthenticatedUser(), client = getSupabaseClient(), storage, timeoutMs = SIGN_OUT_SAVE_TIMEOUT_MS } = {}) {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  const store = resolveStorage(storage)
  let saved = false
  if (user?.id) {
    let timer = null
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ ok: false, reason: 'timeout' }), timeoutMs)
    })
    try {
      const res = await Promise.race([pushLocalStateToCloud({ user, client, storage: store }), timeout])
      saved = Boolean(res?.ok)
    } catch {
      saved = false
    } finally {
      clearTimeout(timer)
    }
  }
  // not saved (offline, or the first read never succeeded): the progress stays, tagged with this account
  if (!saved && user?.id) claimUntaggedProgress(store, user)
  // signed out from here on: a late progress event can no longer upload anything
  try {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem('qualiadept_user')
  } catch {}
  resetSyncMemory()
  const cleared = saved ? clearLocalLearningState(store) : false
  return { saved, cleared }
}

/**
 * Reset internal sync flags (used in tests or on logout)
 */
export function resetSyncMemory() {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  hasHydratedUserId = null
  hydrateInFlight = null
  currentSyncStatus = 'guest'
  lastSyncedAt = null
  clearOfflineRetry()
  retryCount = 0
  retryClient = null
}
