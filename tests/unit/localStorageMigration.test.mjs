import { describe, it, expect, vi } from 'vitest'
import {
  encodeMigrationPayload,
  decodeMigrationPayload,
  consumeMigratedLocalStorage,
  MIGRATE_HASH_PREFIX
} from '../../.vitepress/theme/localStorageMigration.mjs'
import {
  LESSONS_STORAGE_KEY,
  ISTQB_STORAGE_KEY,
  BOOKMARKS_STORAGE_KEY,
  CHALLENGE_CENTRAL_KEY,
  CHALLENGE_CODE_PREFIX
} from '../../.vitepress/theme/cloudProgressSync.mjs'

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  return {
    get length() { return store.size },
    key: (i) => Array.from(store.keys())[i] ?? null,
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)) },
    removeItem: (k) => { store.delete(k) },
    clear: () => { store.clear() }
  }
}

describe('localStorageMigration', () => {
  it('encodes and decodes UTF-8 payloads (including Romanian diacritics) losslessly', () => {
    const payload = {
      v: 1,
      h: '#secțiunea-2',
      learning: {
        completed_lessons: { '/ro/sessions/it-made-easy/session-1': true },
        istqb_stats: { history: [], chapterLifetime: {} },
        hub_bookmarks: [{ url: '/ro/test', tipTitle: 'Știați că…', tipBody: 'Întrebări frecvente' }],
        challenge_progress: { central: {}, codeSnippets: { py1: 'print("Bună!")' } }
      },
      prefs: { qualiadept_visitor_id: 'v_123' }
    }
    const encoded = encodeMigrationPayload(payload)
    expect(encoded).not.toMatch(/[+/=]/)
    expect(decodeMigrationPayload(encoded)).toEqual(payload)
  })

  it('returns migrated=false when hash has no migration prefix', () => {
    const storage = createMemoryStorage()
    const replaceState = vi.fn()
    const win = {
      location: { pathname: '/ro/', search: '', hash: '#normal-anchor' },
      history: { replaceState }
    }
    const result = consumeMigratedLocalStorage({ win, storage })
    expect(result).toEqual({ migrated: false, hadLearningProgress: false, restoredHash: '' })
    expect(replaceState).not.toHaveBeenCalled()
  })

  it('merges incoming learning progress with existing localStorage without losing either side', () => {
    const storage = createMemoryStorage({
      [LESSONS_STORAGE_KEY]: JSON.stringify({ '/ro/sessions/existing': true }),
      qualiadept_visitor_id: 'v_existing_new_domain'
    })

    const payload = {
      v: 1,
      h: '#target-section',
      learning: {
        completed_lessons: { '/ro/sessions/migrated-lesson': true },
        istqb_stats: {
          history: [{ date: '2026-12-01T10:00:00Z', mode: 'exam', score: 34, total: 40, elapsedSec: 1800 }],
          chapterLifetime: { ch1: { correct: 8, total: 10 } }
        },
        hub_bookmarks: [{ url: '/ro/a', tipTitle: 'Tip 1', tipBody: 'Body 1' }],
        challenge_progress: {
          central: { py_1: { passed: true } },
          codeSnippets: { py_1: 'def solve(): return 42' }
        }
      },
      prefs: {
        qualiadept_visitor_id: 'v_old_domain',
        qualiadept_sidebar_collapsed: 'true',
        malicious_key: 'should_be_ignored'
      }
    }

    const replaceState = vi.fn()
    const win = {
      location: {
        pathname: '/ro/sessions/masterclass-qa-manual/istqb-simulator',
        search: '?tab=stats',
        hash: MIGRATE_HASH_PREFIX + encodeMigrationPayload(payload)
      },
      history: { replaceState }
    }

    const result = consumeMigratedLocalStorage({ win, storage })
    expect(result).toEqual({
      migrated: true,
      hadLearningProgress: true,
      restoredHash: '#target-section'
    })

    // URL hash cleaned & original anchor restored
    expect(replaceState).toHaveBeenCalledWith(
      null,
      '',
      '/ro/sessions/masterclass-qa-manual/istqb-simulator?tab=stats#target-section'
    )

    // Both existing and migrated lessons preserved
    const lessons = JSON.parse(storage.getItem(LESSONS_STORAGE_KEY))
    expect(lessons['/ro/sessions/existing']).toBe(true)
    expect(lessons['/ro/sessions/migrated-lesson']).toBe(true)

    // ISTQB, bookmarks, and coding snippets migrated
    const istqb = JSON.parse(storage.getItem(ISTQB_STORAGE_KEY))
    expect(istqb.history).toHaveLength(1)
    expect(istqb.chapterLifetime.ch1).toEqual({ correct: 8, total: 10 })
    expect(JSON.parse(storage.getItem(BOOKMARKS_STORAGE_KEY))).toHaveLength(1)
    expect(JSON.parse(storage.getItem(CHALLENGE_CENTRAL_KEY))).toEqual({ py_1: { passed: true } })
    expect(storage.getItem(CHALLENGE_CODE_PREFIX + 'py_1')).toBe('def solve(): return 42')

    // Prefs: existing visitor_id preserved, missing allowed pref restored, unknown key ignored
    expect(storage.getItem('qualiadept_visitor_id')).toBe('v_existing_new_domain')
    expect(storage.getItem('qualiadept_sidebar_collapsed')).toBe('true')
    expect(storage.getItem('malicious_key')).toBeNull()
  })

  it('handles malformed payload gracefully and still cleans the hash', () => {
    const storage = createMemoryStorage()
    const replaceState = vi.fn()
    const win = {
      location: { pathname: '/ro/', search: '', hash: MIGRATE_HASH_PREFIX + '!!!invalid!!!' },
      history: { replaceState }
    }

    const result = consumeMigratedLocalStorage({ win, storage })
    expect(result.migrated).toBe(false)
    expect(replaceState).toHaveBeenCalledWith(null, '', '/ro/')
  })
})
