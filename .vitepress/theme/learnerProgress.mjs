/**
 * QualiAdept LMS — what a returning learner sees on the home page (P2-3, 29 Dec 2026).
 *
 * Reads the lesson progress already kept in the browser (qualiadept_completed_lessons_v1, synced to the
 * account by cloudProgressSync.mjs) and one more browser-only value: the last lesson page opened.
 *  - courseLessonCount(): the same count as the lesson bar (CoursePageHeader.vue).
 *  - pickContinueTarget(): where "Continuă să înveți / Continue learning" leads.
 *  - afterLoginMessage(): the one-time message after Kinde sends the visitor back.
 * No personal data: lesson paths only, never sent anywhere by this file.
 */
import { COURSES_CATALOG, findCourseByRoute } from './coursesCatalog.mjs'

export const LESSONS_KEY = 'qualiadept_completed_lessons_v1'
export const LAST_LESSON_KEY = 'qualiadept_last_lesson_v1'

const SESSION_RE = /\/session-(\d+)$/

function getStorage(storage) {
  if (storage) return storage
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

/** '/ro/sessions/x/session-4.html' -> '/sessions/x/session-4' (same key as the lesson bar). */
export function lessonKeyFromPath(path = '') {
  return String(path || '')
    .replace(/^\/(ro|en)\//, '/')
    .replace(/\.html$/i, '')
    .replace(/\/$/, '')
}

export function readCompletedLessons(storage) {
  const s = getStorage(storage)
  if (!s) return {}
  try {
    const parsed = JSON.parse(s.getItem(LESSONS_KEY) || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function readLastLesson(storage) {
  const s = getStorage(storage)
  if (!s) return null
  try {
    const key = s.getItem(LAST_LESSON_KEY)
    return typeof key === 'string' && SESSION_RE.test(key) && findCourseByRoute(key) ? key : null
  } catch {
    return null
  }
}

/** Remembers a numbered lesson page (…/session-N) of a known course; anything else is ignored. */
export function rememberLastLesson(path, storage) {
  const key = lessonKeyFromPath(path)
  if (!key.startsWith('/sessions/') || !SESSION_RE.test(key) || !findCourseByRoute(key)) return false
  const s = getStorage(storage)
  if (!s) return false
  try {
    s.setItem(LAST_LESSON_KEY, key)
    return true
  } catch {
    return false
  }
}

/** Lessons marked done in a course; same rule as CoursePageHeader.vue, capped at the course size. */
export function courseLessonCount(completed = {}, course) {
  if (!course) return 0
  const slug = `/${course.slug}/`
  const done = Object.keys(completed || {}).filter(
    (k) => completed[k] && k.includes('/sessions/') && k.includes(slug)
  ).length
  return course.sessionsCount ? Math.min(done, course.sessionsCount) : done
}

/** '/sessions/<slug>/' or '/sessions/premium/<slug>/' for courses whose lessons are …/session-N. */
function lessonPrefix(course) {
  const first = lessonKeyFromPath(course?.firstLessonRo || '')
  return /\/session-1$/.test(first) ? first.replace(/session-1$/, '') : null
}

function sessionNumber(key) {
  const m = String(key || '').match(SESSION_RE)
  return m ? Number(m[1]) : null
}

/**
 * First unfinished numbered lesson up to the furthest one the learner reached (done or opened).
 * Lessons after that are not offered: some courses publish fewer pages than their sessionsCount.
 */
export function nextLessonKey(course, completed = {}, lastKey = null) {
  const prefix = lessonPrefix(course)
  if (!prefix) return null
  let furthest = 0
  for (const k of [...Object.keys(completed || {}).filter((x) => completed[x]), lastKey]) {
    if (!k || !k.startsWith(prefix)) continue
    const n = sessionNumber(k)
    if (n && n > furthest) furthest = n
  }
  for (let n = 1; n <= furthest; n++) {
    const key = `${prefix}session-${n}`
    if (!completed[key]) return key
  }
  return null
}

/** Romanian counts from 20 up take "de": "3 lecții", "20 de lecții", "101 lecții". */
export function roCount(n, noun) {
  const r = n % 100
  return r >= 20 || (n >= 100 && r === 0) ? `${n} de ${noun}` : `${n} ${noun}`
}

export function courseProgressText(done, total, isEn) {
  if (isEn) return total === 1 ? 'Lesson done' : `${done} of ${total} lessons done`
  return total === 1 ? 'Lecție terminată' : `${done} din ${roCount(total, 'lecții')} terminate`
}

function courseTitle(course, isEn) {
  return isEn ? course.titleEn : course.titleRo
}

function lessonTarget(course, key, isEn) {
  const lang = isEn ? 'en' : 'ro'
  const n = sessionNumber(key)
  return {
    type: 'lesson',
    course: course.slug,
    href: `/${lang}${key}`,
    label: isEn ? `Continue: ${courseTitle(course, true)}, Session ${n}` : `Continuă: ${courseTitle(course, false)}, Sesiunea ${n}`
  }
}

/**
 * Where the home "Continue learning" button leads, or null to keep today's button (#catalog).
 * 1. The last lesson opened, if not done yet.
 * 2. Else, in that course (or the course with most lessons done): the first unfinished lesson.
 * 3. Every lesson of the course done: "course finished, pick your next one" (#catalog).
 * 4. Otherwise the course syllabus.
 */
export function pickContinueTarget({ completed = {}, lastKey = null, isEn = false, catalog = COURSES_CATALOG } = {}) {
  const lang = isEn ? 'en' : 'ro'
  const lastCourse = lastKey ? catalog.find((c) => lastKey.includes(`/${c.slug}/`)) || null : null
  if (lastCourse && !completed[lastKey]) return lessonTarget(lastCourse, lastKey, isEn)

  let course = lastCourse
  if (!course) {
    let best = 0
    for (const c of catalog) {
      const n = courseLessonCount(completed, c)
      if (n > best) { best = n; course = c }
    }
  }
  if (!course) return null

  if (course.sessionsCount && courseLessonCount(completed, course) >= course.sessionsCount) {
    return {
      type: 'finished',
      course: course.slug,
      href: '#catalog',
      label: isEn ? 'Course finished: pick your next one' : 'Ai terminat cursul: alege următorul'
    }
  }
  const next = nextLessonKey(course, completed, lastKey)
  if (next) return lessonTarget(course, next, isEn)
  return {
    type: 'course',
    course: course.slug,
    href: isEn ? course.syllabusEn : course.syllabusRo,
    label: isEn ? `Continue: ${courseTitle(course, true)}` : `Continuă: ${courseTitle(course, false)}`
  }
}

function keptPhrase(n, isEn) {
  if (isEn) return n === 1 ? 'the lesson' : `the ${n} lessons`
  return n === 1 ? 'lecția terminată' : `cele ${roCount(n, 'lecții')} terminate`
}

/**
 * The one-time message after Kinde sends the visitor back, or null for none.
 * isNewAccount: Kinde came back from a sign-up. keptLessons: lessons done on this device before
 * signing in that the account did not have yet (cloudProgressSync.hydrateCloudProgress).
 */
export function afterLoginMessage({ isEn = false, firstName = '', isNewAccount = false, keptLessons = 0 } = {}) {
  const name = typeof firstName === 'string' ? firstName.trim() : ''
  const kept = Number.isFinite(keptLessons) && keptLessons > 0 ? Math.floor(keptLessons) : 0
  const hello = isEn ? `Welcome${name ? `, ${name}` : ''}!` : `Bun venit${name ? `, ${name}` : ''}!`
  if (isNewAccount && kept) {
    return isEn
      ? `${hello} Your account is ready, and we kept ${keptPhrase(kept, true)} you finished before.`
      : `${hello} Contul tău e gata și am păstrat ${keptPhrase(kept, false)} înainte.`
  }
  if (isNewAccount) {
    return isEn
      ? `${hello} Your account is ready: your progress is now saved on your phone and laptop.`
      : `${hello} Contul tău e gata: progresul se salvează acum pe telefon și pe laptop.`
  }
  if (kept) {
    return isEn
      ? `We kept ${keptPhrase(kept, true)} you finished on this device in your account.`
      : `Am păstrat în cont ${keptPhrase(kept, false)} pe acest dispozitiv.`
  }
  return null
}
