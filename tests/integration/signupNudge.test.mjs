import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

const { routeState } = vi.hoisted(() => ({ routeState: { path: '/ro/sessions/masterclass-qa-manual/session-5' } }))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } })
}))

import SignupNudge from '../../.vitepress/theme/components/SignupNudge.vue'
import LessonEnd from '../../.vitepress/theme/components/LessonEnd.vue'
import CoursePageHeader from '../../.vitepress/theme/components/CoursePageHeader.vue'
import InteractiveChallenge from '../../.vitepress/theme/components/InteractiveChallenge.vue'
import { INTERACTIVE_CHALLENGES } from '../../.vitepress/theme/interactiveChallengesData.mjs'
import { SIGNUP_NUDGE_KEY } from '../../.vitepress/theme/signupNudge.mjs'

const LESSONS_KEY = 'qualiadept_completed_lessons_v1'
const shown = () => JSON.parse(window.localStorage.getItem(SIGNUP_NUDGE_KEY) || '{}')

async function flush() {
  await nextTick()
  await nextTick()
}

// P2-8 (30 Dec 2026): free-account suggestion at the right moment, for guests, once, never blocking
describe('Layer 2 — P2-8 sign-up suggestion in the page', () => {
  beforeEach(() => {
    delete window.Capacitor
    window.localStorage.clear()
    window.sessionStorage.clear()
    document.documentElement.className = ''
    routeState.path = '/ro/sessions/masterclass-qa-manual/session-5'
  })

  it('a guest who marks a lesson done sees it once under the button; "Nu acum" closes it for good', async () => {
    const header = mount(CoursePageHeader, { attachTo: document.body })
    const end = mount(LessonEnd, { props: { part: 'finish' }, attachTo: document.body })
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await flush()
    const nudge = end.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.attributes('data-moment')).toBe('lesson_done')
    expect(nudge.attributes('role')).toBe('status')
    expect(nudge.text()).toContain('Lecția e marcată ca finalizată')
    expect(nudge.find('[data-testid="signup-nudge-cta"]').attributes('href')).toBe('/ro/auth.html?mode=register&src=nudge_lesson')
    expect(Object.keys(shown())).toEqual(['lesson_done'])
    // never blocking: no focus move into the card
    expect(nudge.element.contains(document.activeElement)).toBe(false)

    await nudge.find('[data-testid="signup-nudge-later"]').trigger('click')
    await flush()
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    // unmark + mark again: not offered a second time
    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await flush()
    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await flush()
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(JSON.parse(window.localStorage.getItem(LESSONS_KEY))['/sessions/masterclass-qa-manual/session-5']).toBe(true)
    header.unmount()
    end.unmount()
  })

  it('opening a lesson that is already done shows nothing; unmarking it shows nothing', async () => {
    window.localStorage.setItem(LESSONS_KEY, JSON.stringify({ '/sessions/masterclass-qa-manual/session-5': true }))
    const header = mount(CoursePageHeader, { attachTo: document.body })
    const end = mount(LessonEnd, { props: { part: 'finish' }, attachTo: document.body })
    await flush()
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await flush()
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    header.unmount()
    end.unmount()
  })

  it('signed-in learners never see it (early signed-in class, P2-3)', async () => {
    document.documentElement.classList.add('qa-signed-in')
    const header = mount(CoursePageHeader, { attachTo: document.body })
    const end = mount(LessonEnd, { props: { part: 'finish' }, attachTo: document.body })
    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await flush()
    expect(end.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    header.unmount()
    end.unmount()
  })

  it('ISTQB result (EN): shown with the result, once; closes when the learner signs in', async () => {
    routeState.path = '/en/sessions/istqb-foundation/istqb-simulator'
    const first = mount(SignupNudge, { props: { moment: 'istqb_result', when: true, lang: 'en' }, attachTo: document.body })
    await flush()
    const nudge = first.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.text()).toContain('This simulation result is saved in this browser only')
    expect(nudge.text()).toContain('Not now')
    expect(nudge.find('a').attributes('href')).toBe('/en/auth.html?mode=register&src=nudge_istqb')

    window.sessionStorage.setItem('qualiadept_user', JSON.stringify({ id: 'kp_test' }))
    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', { detail: { isAuthenticated: true } }))
    await flush()
    expect(first.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    first.unmount()

    window.sessionStorage.clear()
    const second = mount(SignupNudge, { props: { moment: 'istqb_result', when: true, lang: 'en' }, attachTo: document.body })
    await flush()
    expect(second.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    second.unmount()
  })

  it('a challenge solved by this answer shows it; a challenge solved earlier does not', async () => {
    routeState.path = '/ro/sessions/masterclass-qa-manual/session-2'
    const [id, c] = Object.entries(INTERACTIVE_CHALLENGES).find(([, ch]) => ch.mode === 'choice')
    const w = mount(InteractiveChallenge, { props: { id, lang: 'ro' }, attachTo: document.body })
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    const wrong = c.answer === 0 ? 1 : 0
    await w.findAll('.ic-choice-btn')[wrong].trigger('click')
    await w.find('.ic-verify-btn').trigger('click')
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    await w.findAll('.ic-choice-btn')[c.answer].trigger('click')
    await w.find('.ic-verify-btn').trigger('click')
    await flush()
    const nudge = w.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.attributes('data-moment')).toBe('challenge_passed')
    expect(nudge.text()).toContain('Provocare rezolvată')
    expect(nudge.find('a').attributes('href')).toBe('/ro/auth.html?mode=register&src=nudge_challenge')
    w.unmount()

    // same challenge, already solved, opened again: no suggestion
    const again = mount(InteractiveChallenge, { props: { id, lang: 'ro' }, attachTo: document.body })
    await flush()
    expect(again.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    again.unmount()
  })
})
