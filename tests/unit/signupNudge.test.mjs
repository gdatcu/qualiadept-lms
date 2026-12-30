import { describe, it, expect, beforeEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  SIGNUP_NUDGE_KEY,
  NUDGE_MOMENTS,
  NUDGE_SOURCES,
  shouldOfferNudge,
  readShownMoments,
  markNudgeShown,
  claimSignupNudge,
  nudgeCopy,
  nudgeLabels,
  nudgeSignupHref
} from '../../.vitepress/theme/signupNudge.mjs'
import { normalizeSource } from '../../.vitepress/theme/analytics.mjs'
import { compileStyle } from 'vue/compiler-sfc'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const COMPONENTS = '.vitepress/theme/components'

function allTexts(isEn) {
  const parts = []
  for (const m of NUDGE_MOMENTS) {
    const c = nudgeCopy(m, isEn)
    parts.push(c.title, c.text)
  }
  const l = nudgeLabels(isEn)
  parts.push(l.region, l.cta, l.later, l.note)
  return parts
}

// P2-8 (30 Dec 2026): sign-up suggestion for guests at the right moment
describe('Layer 2 — P2-8 sign-up suggestion rules', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    document.documentElement.className = ''
  })

  it('has three moments, each with its own sign-up source', () => {
    expect(NUDGE_MOMENTS).toEqual(['lesson_done', 'istqb_result', 'challenge_passed'])
    expect(NUDGE_SOURCES).toEqual({ lesson_done: 'nudge_lesson', istqb_result: 'nudge_istqb', challenge_passed: 'nudge_challenge' })
    for (const src of Object.values(NUDGE_SOURCES)) expect(normalizeSource(src)).toBe(src)
  })

  it('offers each moment to a guest once, then never again in this browser', () => {
    expect(claimSignupNudge('lesson_done')).toBe(true)
    expect(claimSignupNudge('lesson_done')).toBe(false)
    expect(claimSignupNudge('istqb_result')).toBe(true)
    expect(claimSignupNudge('challenge_passed')).toBe(true)
    expect(claimSignupNudge('challenge_passed')).toBe(false)
  })

  it('keeps only which moments were shown and the day, in this browser', () => {
    claimSignupNudge('lesson_done')
    const keys = Object.keys(window.localStorage)
    expect(keys).toEqual([SIGNUP_NUDGE_KEY])
    const saved = JSON.parse(window.localStorage.getItem(SIGNUP_NUDGE_KEY))
    expect(Object.keys(saved)).toEqual(['lesson_done'])
    expect(saved.lesson_done).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('drops unknown entries when it saves', () => {
    window.localStorage.setItem(SIGNUP_NUDGE_KEY, JSON.stringify({ lesson_done: '2026-12-30', other: { a: 1 } }))
    expect(markNudgeShown('istqb_result', window.localStorage, Date.UTC(2026, 11, 31))).toBe(true)
    expect(JSON.parse(window.localStorage.getItem(SIGNUP_NUDGE_KEY))).toEqual({ lesson_done: '2026-12-30', istqb_result: '2026-12-31' })
  })

  it('shows nothing to signed-in learners (Kinde user in this tab, or the early signed-in class)', () => {
    window.sessionStorage.setItem('qualiadept_user', JSON.stringify({ id: 'kp_test', email: 'a@example.com' }))
    expect(claimSignupNudge('lesson_done')).toBe(false)
    window.sessionStorage.clear()
    document.documentElement.classList.add('qa-signed-in')
    expect(claimSignupNudge('lesson_done')).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
  })

  it('waits while sign-in is still being checked, without using up the moment', () => {
    document.documentElement.classList.add('qa-auth-pending')
    expect(claimSignupNudge('istqb_result')).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    document.documentElement.classList.remove('qa-auth-pending')
    expect(claimSignupNudge('istqb_result')).toBe(true)
  })

  it('stays quiet when the browser storage cannot be read or written (it could not keep "once")', () => {
    const broken = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
    expect(readShownMoments(broken)).toBeNull()
    expect(shouldOfferNudge('lesson_done', { shown: readShownMoments(broken) })).toBe(false)
    const readOnly = { getItem: () => null, setItem: () => { throw new Error('quota') } }
    expect(markNudgeShown('lesson_done', readOnly)).toBe(false)
    expect(claimSignupNudge('lesson_done', { localStorage: readOnly, document })).toBe(false)
    expect(claimSignupNudge('lesson_done', null)).toBe(false)
  })

  it('a corrupt saved value counts as nothing shown', () => {
    window.localStorage.setItem(SIGNUP_NUDGE_KEY, '{oops')
    expect(readShownMoments(window.localStorage)).toEqual({})
    window.localStorage.setItem(SIGNUP_NUDGE_KEY, '[1,2]')
    expect(readShownMoments(window.localStorage)).toEqual({})
  })

  it('ignores unknown moments', () => {
    expect(shouldOfferNudge('exam_started', { shown: {} })).toBe(false)
    expect(markNudgeShown('exam_started', window.localStorage)).toBe(false)
    expect(claimSignupNudge('exam_started')).toBe(false)
    expect(nudgeCopy('exam_started', false)).toBeNull()
    expect(nudgeSignupHref('exam_started', true)).toBeNull()
  })

  it('links to the same free sign-up as the header button, with the moment as the source', () => {
    expect(nudgeSignupHref('lesson_done', false)).toBe('/ro/auth.html?mode=register&src=nudge_lesson')
    expect(nudgeSignupHref('istqb_result', true)).toBe('/en/auth.html?mode=register&src=nudge_istqb')
    expect(nudgeSignupHref('challenge_passed', false)).toBe('/ro/auth.html?mode=register&src=nudge_challenge')
  })

  it('texts exist in RO and EN, use comma-below diacritics, no emoji and no buying wording (Play build)', () => {
    const ro = allTexts(false)
    const en = allTexts(true)
    for (const s of [...ro, ...en]) expect(typeof s === 'string' && s.length > 3).toBe(true)
    const roAll = ro.join(' ')
    expect(roAll).not.toMatch(/[şţŞŢ]/)
    expect(roAll).toMatch(/[șț]/)
    const all = [...ro, ...en].join(' ')
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u)
    expect(all).not.toMatch(/\bPRO\b|cumpăr|plăt|preț|buy|purchase|price|pay|coffee|cafea|€|\$/i)
    expect(all).not.toMatch(/100%|GRATUIT/)
    expect(nudgeLabels(false).cta).toBe('Creează cont gratuit')
    expect(nudgeLabels(true).cta).toBe('Create free account')
  })
})

describe('Layer 2 — P2-8 wiring and "never blocking"', () => {
  it('sits in the three moments: lesson end, ISTQB result, interactive challenge', () => {
    const lessonEnd = read(`${COMPONENTS}/LessonEnd.vue`)
    expect(lessonEnd).toContain('<SignupNudge moment="lesson_done" :when="justDone"')
    expect(lessonEnd).toContain('justDone.value = done && !isDone.value')

    const sim = read(`${COMPONENTS}/IstqbExamSimulator.vue`)
    const results = sim.slice(sim.indexOf("view === 'results'"), sim.indexOf('<!-- Analytics Grid'))
    expect(results).toContain('<SignupNudge moment="istqb_result" :when="true"')

    const challenge = read(`${COMPONENTS}/InteractiveChallenge.vue`)
    expect(challenge).toContain('<SignupNudge moment="challenge_passed" :when="justSolved"')
    const check = challenge.slice(challenge.indexOf('function checkAnswer'), challenge.indexOf('function resetChallenge'))
    expect(check).toMatch(/if \(ok\) \{\s+isSolved\.value = true\s+justSolved\.value = true/)
  })

  it('is an inline card: no dialog, backdrop, fixed position or focus change; hidden when signed in and in print', () => {
    const vue = read(`${COMPONENTS}/SignupNudge.vue`)
    expect(vue).toContain('role="status"')
    expect(vue).not.toMatch(/aria-modal|role="dialog"|backdrop|position:\s*fixed|teleport|\.focus\(/i)
    expect(vue).toContain(':global(html.qa-signed-in .qa-signup-nudge)')
    expect(vue).toContain('@media print')
    expect(vue).toContain('data-testid="signup-nudge-later"')
  })

  it('the compiled CSS hides only the card for signed-in learners, never the page', () => {
    const vue = read(`${COMPONENTS}/SignupNudge.vue`)
    const source = vue.slice(vue.indexOf('<style scoped>') + '<style scoped>'.length, vue.indexOf('</style>'))
    const { code, errors } = compileStyle({ source, id: 'data-v-test', scoped: true, filename: 'SignupNudge.vue' })
    expect(errors).toEqual([])
    expect(code).toMatch(/html\.qa-signed-in \.qa-signup-nudge\s*\{\s*display: none !important;/)
    // every rule that mentions qa-signed-in must target the card, not the page
    for (const sel of code.match(/[^{}]*qa-signed-in[^{}]*(?=\{)/g) || []) {
      expect(sel).toContain('.qa-signup-nudge')
    }
  })

  it('privacy §2 still holds: guest settings stay only in the browser', () => {
    expect(read('ro/privacy.md')).toMatch(/Folosești site-ul fără cont \| [^\n]*setările[^\n]*\*\*doar în browserul tău\*\*/)
    expect(read('en/privacy.md')).toMatch(/You use the site without an account \| [^\n]*settings[^\n]*\*\*only in your browser\*\*/i)
  })
})
