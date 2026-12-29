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
 *  - Post-login mutations debounce-upsert silently in the background.
 *  - If offline or if the Supabase table is not provisioned yet, degrades gracefully with zero UI errors.
 */

import { getSupabaseClient } from './supabase.mjs'

export const LESSONS_STORAGE_KEY = 'qualiadept_completed_lessons_v1'
export const ISTQB_STORAGE_KEY = 'qualiadept_istqb_simulator_v1'
export const BOOKMARKS_STORAGE_KEY = 'qualiadept_hub_bookmarks_v1'
export const CHALLENGE_CENTRAL_KEY = 'qa_python_progress'
export const CHALLENGE_CODE_PREFIX = 'qa_py_code_'
export const CHALLENGE_STATUS_PREFIX = 'qa_py_status_'
export const CLOUD_TABLE = 'user_learning_state'

let currentSyncStatus = 'guest' // 'guest' | 'idle' | 'syncing' | 'synced' | 'offline'
let lastSyncedAt = null
let debounceTimer = null
let hasHydratedUserId = null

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
    return {
      id: String(userId).trim(),
      email: parsed?.email ? String(parsed.email).trim() : null,
      name: parsed?.name ? String(parsed.name).trim() : null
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

function setSyncStatus(status) {
  currentSyncStatus = status
  if (status === 'synced') {
    lastSyncedAt = new Date().toISOString()
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', {
      detail: getSyncState()
    }))
  }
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
 * Push current authoritative local learning state to Supabase for the authenticated Kinde user
 */
export async function pushLocalStateToCloud({ user = getAuthenticatedUser(), client = getSupabaseClient(), storage } = {}) {
  if (!user?.id) {
    setSyncStatus('guest')
    return { ok: false, reason: 'guest' }
  }
  if (!client) {
    setSyncStatus('offline')
    return { ok: false, reason: 'no_client' }
  }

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
      setSyncStatus('offline')
      return { ok: false, error }
    }

    setSyncStatus('synced')
    return { ok: true, state }
  } catch (err) {
    setSyncStatus('offline')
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
 */
export async function hydrateCloudProgress(user = getAuthenticatedUser(), { client = getSupabaseClient(), storage, force = false } = {}) {
  if (!user?.id) {
    hasHydratedUserId = null
    setSyncStatus('guest')
    return { ok: false, reason: 'guest' }
  }
  if (!force && hasHydratedUserId === user.id) {
    return { ok: true, skipped: true }
  }
  if (!client) {
    setSyncStatus('offline')
    return { ok: false, reason: 'no_client' }
  }

  setSyncStatus('syncing')
  const localState = readLocalLearningState(storage)

  try {
    const { data, error } = await client
      .from(CLOUD_TABLE)
      .select('completed_lessons, istqb_stats, hub_bookmarks, challenge_progress, updated_at')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      setSyncStatus('offline')
      return { ok: false, error }
    }

    hasHydratedUserId = user.id

    if (data) {
      const cloudState = {
        completed_lessons: data.completed_lessons || {},
        istqb_stats: data.istqb_stats || { history: [], chapterLifetime: {} },
        hub_bookmarks: Array.isArray(data.hub_bookmarks) ? data.hub_bookmarks : [],
        challenge_progress: data.challenge_progress || { central: {}, codeSnippets: {} }
      }

      const merged = mergeLearningStates(localState, cloudState)
      writeLocalLearningState(merged, storage)

      // Push back only if merging local added something cloud didn't have yet
      // P2-3: keptLessons = lessons from this device now saved in the account (0 if the push failed)
      let keptLessons = 0
      if (JSON.stringify(merged) !== JSON.stringify(cloudState)) {
        const pushed = await pushLocalStateToCloud({ user, client, storage })
        if (pushed?.ok) keptLessons = countNewLessons(localState, cloudState)
      } else {
        setSyncStatus('synced')
      }
      return { ok: true, merged, fromCloud: true, keptLessons }
    }

    // First-time cloud sync for this user: upload existing local progress if present
    if (hasAnyProgress(localState)) {
      const pushed = await pushLocalStateToCloud({ user, client, storage })
      return { ...pushed, keptLessons: pushed?.ok ? countNewLessons(localState, null) : 0 }
    }

    setSyncStatus('synced')
    return { ok: true, merged: localState, fromCloud: false }
  } catch (err) {
    setSyncStatus('offline')
    return { ok: false, error: err }
  }
}

/**
 * Schedule a debounced background upsert whenever the authenticated user modifies progress.
 * Safe no-op for guests.
 */
export function scheduleCloudSync({ immediate = false, delayMs = 900 } = {}) {
  const user = getAuthenticatedUser()
  if (!user?.id) {
    currentSyncStatus = 'guest'
    return
  }

  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }

  if (immediate) {
    pushLocalStateToCloud({ user }).catch(() => {})
    return
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null
    pushLocalStateToCloud({ user }).catch(() => {})
  }, delayMs)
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
  currentSyncStatus = 'guest'
  lastSyncedAt = null
}
