// P2-3 (29 Dec 2026): what a returning learner sees on the home page and right after signing in.
import { describe, it, expect, beforeEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { COURSES_CATALOG } from '../../.vitepress/theme/coursesCatalog.mjs'
import {
  LESSONS_KEY,
  LAST_LESSON_KEY,
  lessonKeyFromPath,
  readCompletedLessons,
  readLastLesson,
  rememberLastLesson,
  courseLessonCount,
  nextLessonKey,
  roCount,
  courseProgressText,
  pickContinueTarget,
  afterLoginMessage
} from '../../.vitepress/theme/learnerProgress.mjs'

const course = (slug) => COURSES_CATALOG.find((c) => c.slug === slug)
const MQ = '/sessions/masterclass-qa-manual/'
const done = (...nums) => Object.fromEntries(nums.map((n) => [`${MQ}session-${n}`, true]))

describe('P2-3 learner progress: stored values', () => {
  beforeEach(() => window.localStorage.clear())

  it('uses the same lesson key as the lesson bar', () => {
    expect(lessonKeyFromPath('/ro/sessions/masterclass-qa-manual/session-4.html')).toBe('/sessions/masterclass-qa-manual/session-4')
    expect(lessonKeyFromPath('/en/sessions/premium/typescript-playwright/session-2/')).toBe('/sessions/premium/typescript-playwright/session-2')
  })

  it('remembers only numbered lesson pages of known courses', () => {
    expect(rememberLastLesson('/ro/sessions/it-made-easy/session-3.html')).toBe(true)
    expect(window.localStorage.getItem(LAST_LESSON_KEY)).toBe('/sessions/it-made-easy/session-3')
    for (const p of ['/ro/sessions/it-made-easy/syllabus', '/ro/', '/ro/sessions/unknown-course/session-1', '/ro/sessions/masterclass-qa-manual/final-project']) {
      expect(rememberLastLesson(p), p).toBe(false)
    }
    expect(readLastLesson()).toBe('/sessions/it-made-easy/session-3')
    window.localStorage.setItem(LAST_LESSON_KEY, 'javascript:alert(1)')
    expect(readLastLesson()).toBeNull()
  })

  it('reads completed lessons and survives bad storage values', () => {
    window.localStorage.setItem(LESSONS_KEY, JSON.stringify(done(1, 2)))
    expect(Object.keys(readCompletedLessons())).toHaveLength(2)
    window.localStorage.setItem(LESSONS_KEY, '{broken')
    expect(readCompletedLessons()).toEqual({})
    window.localStorage.setItem(LESSONS_KEY, '[1,2]')
    expect(readCompletedLessons()).toEqual({})
  })
})

describe('P2-3 learner progress: counts and texts', () => {
  it('counts a course like the lesson bar and never above its size', () => {
    const c = course('masterclass-qa-manual')
    expect(courseLessonCount(done(1, 2, 3), c)).toBe(3)
    expect(courseLessonCount({ ...done(1), '/sessions/it-made-easy/session-1': true, [`${MQ}session-9`]: false }, c)).toBe(1)
    const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${MQ}session-${i + 1}`, true]))
    expect(courseLessonCount(many, c)).toBe(c.sessionsCount)
  })

  it('writes Romanian counts with "de" from 20 up', () => {
    expect(roCount(3, 'lecții')).toBe('3 lecții')
    expect(roCount(19, 'lecții')).toBe('19 lecții')
    expect(roCount(20, 'lecții')).toBe('20 de lecții')
    expect(roCount(41, 'lecții')).toBe('41 de lecții')
    expect(roCount(101, 'lecții')).toBe('101 lecții')
    expect(roCount(100, 'lecții')).toBe('100 de lecții')
  })

  it('card text in Romanian and English', () => {
    expect(courseProgressText(3, 16, false)).toBe('3 din 16 lecții terminate')
    expect(courseProgressText(3, 41, false)).toBe('3 din 41 de lecții terminate')
    expect(courseProgressText(3, 16, true)).toBe('3 of 16 lessons done')
    expect(courseProgressText(1, 1, false)).toBe('Lecție terminată')
    expect(courseProgressText(1, 1, true)).toBe('Lesson done')
  })
})

describe('P2-3 learner progress: where "Continue learning" leads', () => {
  it('nothing started: keep today\'s button', () => {
    expect(pickContinueTarget({ completed: {}, lastKey: null })).toBeNull()
  })

  it('the last lesson opened, while it is not done', () => {
    const t = pickContinueTarget({ completed: done(1, 2, 3), lastKey: `${MQ}session-4` })
    expect(t).toMatchObject({ type: 'lesson', href: '/ro/sessions/masterclass-qa-manual/session-4', label: 'Continuă: Masterclass QA Manual, Sesiunea 4' })
    const en = pickContinueTarget({ completed: done(1, 2, 3), lastKey: `${MQ}session-4`, isEn: true })
    expect(en).toMatchObject({ href: '/en/sessions/masterclass-qa-manual/session-4', label: 'Continue: Masterclass Manual QA, Session 4' })
  })

  it('last lesson done: the first unfinished lesson up to the furthest one reached', () => {
    expect(pickContinueTarget({ completed: done(1, 3, 4), lastKey: `${MQ}session-4` }).href).toBe('/ro/sessions/masterclass-qa-manual/session-2')
  })

  it('everything reached is done: the course syllabus, never a page that may not exist', () => {
    const t = pickContinueTarget({ completed: done(1, 2), lastKey: `${MQ}session-2` })
    expect(t).toMatchObject({ type: 'course', href: '/ro/sessions/masterclass-qa-manual/syllabus', label: 'Continuă: Masterclass QA Manual' })
  })

  it('no last lesson (another device): the course with most lessons done', () => {
    const completed = { '/sessions/it-made-easy/session-1': true, ...done(1, 2, 4) }
    expect(pickContinueTarget({ completed }).href).toBe('/ro/sessions/masterclass-qa-manual/session-3')
  })

  it('a finished course invites the learner to pick the next one', () => {
    const c = course('linux-for-testing')
    const completed = Object.fromEntries(Array.from({ length: c.sessionsCount }, (_, i) => [`/sessions/linux-for-testing/session-${i + 1}`, true]))
    const t = pickContinueTarget({ completed, lastKey: '/sessions/linux-for-testing/session-6' })
    expect(t).toMatchObject({ type: 'finished', href: '#catalog', label: 'Ai terminat cursul: alege următorul' })
    expect(pickContinueTarget({ completed, isEn: true }).label).toBe('Course finished: pick your next one')
  })

  it('premium lessons keep their /premium/ path', () => {
    const t = pickContinueTarget({ completed: {}, lastKey: '/sessions/premium/typescript-playwright/session-2' })
    expect(t.href).toBe('/ro/sessions/premium/typescript-playwright/session-2')
  })

  it('courses without numbered lessons (the seminar) fall back to their syllabus', () => {
    const c = course('seminar-selenium-webdriver-vs-selenide')
    expect(nextLessonKey(c, {}, null)).toBeNull()
  })

  it('every lesson the button can offer exists, in Romanian and English', () => {
    // nextLessonKey only offers session-1..N up to the furthest lesson reached, so session-1 must exist
    for (const c of COURSES_CATALOG) {
      if (!/\/session-1$/.test(c.firstLessonRo)) continue
      for (const first of [c.firstLessonRo, c.firstLessonEn]) {
        expect(fs.existsSync(path.join(process.cwd(), `${first.slice(1)}.md`)), first).toBe(true)
      }
    }
  })
})

describe('P2-3 message after Kinde sends the visitor back', () => {
  it('welcome after a sign-up (RO and EN, with and without a first name)', () => {
    expect(afterLoginMessage({ isNewAccount: true, firstName: 'Ana' })).toBe('Bun venit, Ana! Contul tău e gata: progresul se salvează acum pe telefon și pe laptop.')
    expect(afterLoginMessage({ isEn: true, isNewAccount: true, firstName: ' Ana ' })).toBe('Welcome, Ana! Your account is ready: your progress is now saved on your phone and laptop.')
    expect(afterLoginMessage({ isNewAccount: true })).toBe('Bun venit! Contul tău e gata: progresul se salvează acum pe telefon și pe laptop.')
  })

  it('welcome plus the lessons kept from this device', () => {
    expect(afterLoginMessage({ isNewAccount: true, firstName: 'Ana', keptLessons: 3 })).toBe('Bun venit, Ana! Contul tău e gata și am păstrat cele 3 lecții terminate înainte.')
    expect(afterLoginMessage({ isNewAccount: true, firstName: 'Ana', keptLessons: 1 })).toBe('Bun venit, Ana! Contul tău e gata și am păstrat lecția terminată înainte.')
    expect(afterLoginMessage({ isEn: true, isNewAccount: true, firstName: 'Ana', keptLessons: 3 })).toBe('Welcome, Ana! Your account is ready, and we kept the 3 lessons you finished before.')
  })

  it('a normal sign-in only mentions kept lessons, and says nothing otherwise', () => {
    expect(afterLoginMessage({ keptLessons: 3 })).toBe('Am păstrat în cont cele 3 lecții terminate pe acest dispozitiv.')
    expect(afterLoginMessage({ keptLessons: 25 })).toBe('Am păstrat în cont cele 25 de lecții terminate pe acest dispozitiv.')
    expect(afterLoginMessage({ isEn: true, keptLessons: 1 })).toBe('We kept the lesson you finished on this device in your account.')
    expect(afterLoginMessage({ keptLessons: 0 })).toBeNull()
    expect(afterLoginMessage({})).toBeNull()
  })
})
