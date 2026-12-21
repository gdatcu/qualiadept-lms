/**
 * QualiAdept LMS — Per-course premium access (Faza 0)
 *
 * Replaces the old substring check `cursuriPermise.includes('ts')`, which:
 *  - unlocked TypeScript & Playwright for ANY code containing the letters "ts" (e.g. "agents");
 *  - unlocked EVERY premium course for anyone who owned TypeScript & Playwright.
 *
 * Rules:
 *  - `cursuri_accesibile` is split into exact codes (comma / space / semicolon / pipe separated).
 *  - A premium route /premium/<slug>/... needs one of the course's `accessCodes` (coursesCatalog.mjs).
 *  - Unknown premium slug or a course without accessCodes => DENY (fail closed).
 *  - Public premium syllabus pages stay open (handled by isPublicPremiumSyllabus in utils.mjs).
 *
 * NOTE: this is still a client-side check (UX only). Real protection comes in Faza 1
 * (content served by a Supabase Edge Function after verifying the Kinde token).
 */
import { COURSES_CATALOG } from './coursesCatalog.mjs'

export function parseAllowedCourses(raw = '') {
  const value = Array.isArray(raw) ? raw.join(',') : String(raw ?? '')
  return value
    .toLowerCase()
    .split(/[\s,;|]+/)
    .map((code) => code.trim())
    .filter(Boolean)
}

export function getPremiumSlug(path = '') {
  const match = String(path || '').toLowerCase().match(/\/premium\/([^/?#]+)/)
  if (!match) return null
  return match[1].replace(/\.html$/, '')
}

export function getCourseAccessCodes(slug, catalog = COURSES_CATALOG) {
  if (!slug) return []
  const course = catalog.find((c) => c.slug === slug)
  if (!course || !Array.isArray(course.accessCodes)) return []
  return course.accessCodes.map((code) => String(code).toLowerCase().trim()).filter(Boolean)
}

/** true if the user owns the premium course behind `path`; false for unknown/locked courses. */
export function hasPremiumAccess(cursuriPermise = '', path = '', catalog = COURSES_CATALOG) {
  const required = getCourseAccessCodes(getPremiumSlug(path), catalog)
  if (!required.length) return false
  const owned = new Set(parseAllowedCourses(cursuriPermise))
  return required.some((code) => owned.has(code))
}
