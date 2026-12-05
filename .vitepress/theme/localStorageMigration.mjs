/**
 * QualiAdept LMS — Zero-Loss Anonymous localStorage Migration Receiver
 *
 * Receives progress & preferences handed off from https://lms.qualiadept.eu
 * via URL hash (`#qa_migrate=<base64url-json>`), merges them conflict-free
 * into localStorage on https://qualiadept.eu, and immediately cleans the URL hash.
 */

import {
  readLocalLearningState,
  mergeLearningStates,
  writeLocalLearningState,
  hasAnyProgress
} from './cloudProgressSync.mjs'

export const MIGRATE_HASH_PREFIX = '#qa_migrate='
const ALLOWED_EXTRA_KEYS = new Set([
  'qualiadept_visitor_id',
  'qualiadept_sidebar_collapsed',
  'vitepress-theme-appearance'
])

/**
 * Decode UTF-8 safe base64url string into parsed JSON object
 */
export function decodeMigrationPayload(encoded) {
  if (!encoded || typeof encoded !== 'string') return null
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4 !== 0) {
      base64 += '='
    }
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const jsonStr = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(jsonStr)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Encode a migration payload object into UTF-8 safe base64url string (used in tests & tooling)
 */
export function encodeMigrationPayload(payload) {
  const jsonStr = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(jsonStr)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * Parse `#qa_migrate=...` from the current URL hash, merge learning state & preferences
 * into localStorage without overwriting existing progress, and strip the hash from history.
 *
 * @returns {{ migrated: boolean, hadLearningProgress: boolean, restoredHash: string }}
 */
export function consumeMigratedLocalStorage({
  win = typeof window !== 'undefined' ? window : null,
  storage = typeof window !== 'undefined' ? window.localStorage : null
} = {}) {
  if (!win || !storage) {
    return { migrated: false, hadLearningProgress: false, restoredHash: '' }
  }

  const rawHash = win.location?.hash || ''
  if (!rawHash.startsWith(MIGRATE_HASH_PREFIX)) {
    return { migrated: false, hadLearningProgress: false, restoredHash: '' }
  }

  const encoded = rawHash.slice(MIGRATE_HASH_PREFIX.length)
  const payload = decodeMigrationPayload(encoded)

  // Always clean the migration hash from the URL, restoring any original anchor if present
  const originalHash = typeof payload?.h === 'string' && payload.h.startsWith('#') ? payload.h : ''
  try {
    const cleanUrl = (win.location.pathname || '/') + (win.location.search || '') + originalHash
    if (win.history?.replaceState) {
      win.history.replaceState(null, '', cleanUrl)
    }
  } catch {
    // ignore history API restrictions
  }

  if (!payload || payload.v !== 1) {
    return { migrated: false, hadLearningProgress: false, restoredHash: originalHash }
  }

  let hadLearningProgress = false

  // 1. Merge the 4 core learning domains conflict-free
  if (payload.learning && typeof payload.learning === 'object') {
    const incoming = {
      completed_lessons: payload.learning.completed_lessons && typeof payload.learning.completed_lessons === 'object'
        ? payload.learning.completed_lessons
        : {},
      istqb_stats: {
        history: Array.isArray(payload.learning.istqb_stats?.history) ? payload.learning.istqb_stats.history : [],
        chapterLifetime: payload.learning.istqb_stats?.chapterLifetime && typeof payload.learning.istqb_stats.chapterLifetime === 'object'
          ? payload.learning.istqb_stats.chapterLifetime
          : {}
      },
      hub_bookmarks: Array.isArray(payload.learning.hub_bookmarks) ? payload.learning.hub_bookmarks : [],
      challenge_progress: {
        central: payload.learning.challenge_progress?.central && typeof payload.learning.challenge_progress.central === 'object'
          ? payload.learning.challenge_progress.central
          : {},
        codeSnippets: payload.learning.challenge_progress?.codeSnippets && typeof payload.learning.challenge_progress.codeSnippets === 'object'
          ? payload.learning.challenge_progress.codeSnippets
          : {}
      }
    }

    if (hasAnyProgress(incoming)) {
      hadLearningProgress = true
      const currentLocal = readLocalLearningState(storage)
      const merged = mergeLearningStates(currentLocal, incoming)
      writeLocalLearningState(merged, storage)
    }
  }

  // 2. Restore safe auxiliary preferences (only whitelisted keys, never overwrite existing values)
  if (payload.prefs && typeof payload.prefs === 'object') {
    for (const [key, val] of Object.entries(payload.prefs)) {
      if (!ALLOWED_EXTRA_KEYS.has(key) || typeof val !== 'string' || val.length > 256) continue
      try {
        if (!storage.getItem(key)) {
          storage.setItem(key, val)
        }
      } catch {
        // ignore storage quota errors
      }
    }
  }

  return {
    migrated: true,
    hadLearningProgress,
    restoredHash: originalHash
  }
}
