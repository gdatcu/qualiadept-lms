import { describe, it, expect, beforeEach } from 'vitest'
import { COURSES_CATALOG } from '../../.vitepress/theme/coursesCatalog.mjs'
import { ISTQB_CHAPTERS, CURATED_QUESTIONS } from '../../.vitepress/theme/istqb/istqbBank.mjs'
import {
  getStoredProgressStats,
  isChallengeCompleted,
  importProgressData
} from '../../.vitepress/theme/challengeProgress.mjs'
import {
  LATEST_APK_FILENAME,
  selectOldApkFiles,
  selectAllApkFiles,
  buildApkMetadata
} from '../../scripts/apkCleanupUtils.mjs'

const VALID_CATEGORIES = new Set(['manual', 'automation', 'labs', 'ai', 'security'])

describe('Layer 1 — Data Integrity & Corrupted Storage Recovery', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('COURSES_CATALOG integrity', () => {
    it('contains all 9 courses with required bilingual fields and valid categories', () => {
      expect(Array.isArray(COURSES_CATALOG)).toBe(true)
      expect(COURSES_CATALOG.length).toBeGreaterThanOrEqual(9)

      const seenIds = new Set()
      for (const course of COURSES_CATALOG) {
        expect(course.id).toBeTruthy()
        expect(seenIds.has(course.id)).toBe(false)
        seenIds.add(course.id)

        expect(VALID_CATEGORIES.has(course.category)).toBe(true)
        expect(typeof course.titleRo).toBe('string')
        expect(course.titleRo.length).toBeGreaterThan(3)
        expect(typeof course.titleEn).toBe('string')
        expect(course.titleEn.length).toBeGreaterThan(3)
        expect(course.syllabusRo).toMatch(/^\/ro\/sessions\//)
        expect(course.syllabusEn).toMatch(/^\/en\/sessions\//)
        expect(Array.isArray(course.tags)).toBe(true)
        expect(course.tags.length).toBeGreaterThan(0)
      }
    })

    it('preserves proper UTF-8 Romanian diacritics without mojibake', () => {
      const serialized = JSON.stringify(COURSES_CATALOG)
      expect(serialized).toMatch(/[ăâîșțĂÂÎȘȚ]/)
      expect(serialized).not.toMatch(/Ã|Å|Â[a-z]/)
    })
  })

  describe('ISTQB CTFL v4.0 Bank integrity', () => {
    it('defines all 6 official syllabus chapters with 40 total exam questions', () => {
      expect(Array.isArray(ISTQB_CHAPTERS)).toBe(true)
      expect(ISTQB_CHAPTERS.length).toBe(6)
      const totalQuota = ISTQB_CHAPTERS.reduce((sum, ch) => sum + (ch.quota || 0), 0)
      expect(totalQuota).toBe(40)
    })

    it('has valid chapters (1-6), K-levels (K1-K3), and non-empty bilingual prompts & options', () => {
      expect(Array.isArray(CURATED_QUESTIONS)).toBe(true)
      expect(CURATED_QUESTIONS.length).toBeGreaterThan(40)

      const validK = new Set(['K1', 'K2', 'K3'])
      const seenIds = new Set()

      for (const q of CURATED_QUESTIONS) {
        expect(q.id).toBeTruthy()
        expect(seenIds.has(q.id)).toBe(false)
        seenIds.add(q.id)

        expect(q.chapter).toBeGreaterThanOrEqual(1)
        expect(q.chapter).toBeLessThanOrEqual(6)
        expect(validK.has(q.kLevel)).toBe(true)
        expect(typeof q.ro?.prompt).toBe('string')
        expect(q.ro.prompt.length).toBeGreaterThan(5)
        expect(typeof q.en?.prompt).toBe('string')
        expect(q.en.prompt.length).toBeGreaterThan(5)
        expect(Array.isArray(q.ro?.options)).toBe(true)
        expect(q.ro.options.length).toBeGreaterThanOrEqual(4)
        expect(Array.isArray(q.en?.options)).toBe(true)
        expect(q.en.options.length).toBe(q.ro.options.length)
        expect(Array.isArray(q.ro?.correct)).toBe(true)
        expect(q.ro.correct.length).toBeGreaterThan(0)
      }
    })
  })

  describe('Corrupted localStorage recovery', () => {
    it('gracefully recovers from corrupted challenge progress JSON', () => {
      localStorage.setItem('qualiadept_completed_challenges', '{not-valid-json!!!')
      expect(() => isChallengeCompleted('py-1')).not.toThrow()
      expect(isChallengeCompleted('py-1')).toBe(false)
      expect(() => getStoredProgressStats(10)).not.toThrow()
      const stats = getStoredProgressStats(10)
      expect(stats.completed).toBe(0)

      const importResult = importProgressData('{broken-json')
      expect(importResult).toBe(false)
    })
  })

  describe('Hostico APK retention policy (latest only, remove old ones)', () => {
    it('selects only stale/old .apk files and never removes non-apk files or the latest APK', () => {
      const remoteFiles = [
        'qualiadept-lms-latest.apk',
        'qualiadept-lms-v1.0.0.apk',
        'qualiadept-lms-2026-01-01.APK',
        'apk-info.json',
        '.htaccess'
      ]
      expect(selectOldApkFiles(remoteFiles)).toEqual([
        'qualiadept-lms-v1.0.0.apk',
        'qualiadept-lms-2026-01-01.APK'
      ])
    })

    it('selectAllApkFiles returns all .apk files regardless of casing and ignores non-apks', () => {
      const remoteFiles = ['qualiadept-lms-latest.apk', 'old-release.APK', 'apk-info.json', 'README.txt']
      expect(selectAllApkFiles(remoteFiles)).toEqual(['qualiadept-lms-latest.apk', 'old-release.APK'])
      expect(selectAllApkFiles(null)).toEqual([])
      expect(selectOldApkFiles(null)).toEqual([])
    })

    it('buildApkMetadata produces valid metadata with sizeMB and default filename', () => {
      const meta = buildApkMetadata({
        version: '1.2.3',
        buildNumber: 42,
        commit: 'abcdef1234567890',
        sizeBytes: 15 * 1024 * 1024,
        sha256: 'deadbeef'
      })
      expect(meta.version).toBe('1.2.3')
      expect(meta.buildNumber).toBe(42)
      expect(meta.commit).toBe('abcdef123456')
      expect(meta.fileName).toBe(LATEST_APK_FILENAME)
      expect(meta.downloadUrl).toBe(`/downloads/app/${LATEST_APK_FILENAME}`)
      expect(meta.sizeMB).toBe('15.00')
      expect(meta.sha256).toBe('deadbeef')
    })
  })
})
