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
import SecurityLab from '../../.vitepress/theme/components/SecurityLab.vue'
import LinuxTerminal from '../../.vitepress/theme/components/LinuxTerminal.vue'
import IstqbExamSimulator from '../../.vitepress/theme/components/IstqbExamSimulator.vue'
import { INTERACTIVE_CHALLENGES } from '../../.vitepress/theme/interactiveChallengesData.mjs'
import { SIGNUP_NUDGE_KEY } from '../../.vitepress/theme/signupNudge.mjs'

const LESSONS_KEY = 'qualiadept_completed_lessons_v1'
const SIMULATOR_KEY = 'qualiadept_istqb_simulator_v1'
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

  // #46 review nit (1 Jan 2027): the ISTQB moment through the simulator itself, not the card alone
  const gradeOpenExam = async (w) => {
    expect(w.find('.istqb-arena').exists()).toBe(true)
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    await w.find('.option-main-btn').trigger('click')
    await w.find('.arena-topbar .btn-finish-exam').trigger('click')
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    await w.find('.confirm-box .btn-finish-exam').trigger('click')
    await flush()
    expect(w.find('.istqb-results').exists()).toBe(true)
  }
  const gradeBlitz = async (w) => {
    const launch = w.findAll('.btn-start-alt').find((b) => b.text().includes('Blitz'))
    expect(launch, 'Blitz launch button').toBeTruthy()
    await launch.trigger('click')
    await flush()
    await gradeOpenExam(w)
  }

  it('ISTQB simulator (EN): a graded Blitz shows the card right under the verdict, once; nothing in the lobby or during the exam', async () => {
    routeState.path = '/en/sessions/masterclass-qa-manual/istqb-simulator'
    const w = mount(IstqbExamSimulator, { props: { lang: 'en' }, attachTo: document.body })
    await flush()
    expect(w.find('.istqb-lobby').exists()).toBe(true)
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    await gradeBlitz(w)
    const nudge = w.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.attributes('data-moment')).toBe('istqb_result')
    expect(nudge.attributes('role')).toBe('status')
    expect(nudge.text()).toContain('This simulation result is saved in this browser only')
    expect(nudge.find('[data-testid="signup-nudge-cta"]').attributes('href')).toBe('/en/auth.html?mode=register&src=nudge_istqb')
    expect(w.find('.verdict-banner').element.nextElementSibling).toBe(nudge.element)
    expect(nudge.element.contains(document.activeElement)).toBe(false)
    expect(Object.keys(shown())).toEqual(['istqb_result'])
    expect(JSON.parse(window.localStorage.getItem(SIMULATOR_KEY)).history).toHaveLength(1)

    await nudge.find('[data-testid="signup-nudge-later"]').trigger('click')
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    // a second graded simulation in the same visit: the moment is used up
    await w.find('.verdict-actions .btn-start-primary').trigger('click')
    await flush()
    await gradeOpenExam(w)
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(JSON.parse(window.localStorage.getItem(SIMULATOR_KEY)).history).toHaveLength(2)
    w.unmount()
  })

  it('ISTQB simulator (RO): signed-in learners get the result and no card', async () => {
    routeState.path = '/ro/sessions/masterclass-qa-manual/istqb-simulator'
    document.documentElement.classList.add('qa-signed-in')
    const w = mount(IstqbExamSimulator, { props: { lang: 'ro' }, attachTo: document.body })
    await flush()
    await gradeBlitz(w)
    expect(w.find('.verdict-banner').exists()).toBe(true)
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    w.unmount()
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

  // P2-8 follow-up (31 Dec 2026): the labs
  const linuxLab = {
    challengeId: 'p28-linux-errors',
    title: 'P2-8 lab',
    lang: 'ro',
    initialCode: 'grep ERROR /var/log/app.log > /tmp/errors.txt',
    testCases: [{ name: 'errors.txt exists', type: 'file_exists', expectedPath: '/tmp/errors.txt' }]
  }

  it('Linux lab (RO): a passed test run shows the dark lab card once; it stays on another tab; "Nu acum" closes it', async () => {
    routeState.path = '/ro/sessions/linux-for-testing/session-1'
    const w = mount(LinuxTerminal, { props: linuxLab, attachTo: document.body })
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)

    await w.find('.term-btn-test').trigger('click')
    await flush()
    expect(w.find('.terminal-solved-badge').exists()).toBe(true)
    const nudge = w.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.attributes('data-moment')).toBe('lab_passed')
    expect(nudge.attributes('data-tone')).toBe('lab')
    expect(nudge.classes()).toEqual(expect.arrayContaining(['qa-signup-nudge', 'qsn-lab', 'qsn-inset']))
    expect(nudge.text()).toContain('Laborator rezolvat')
    expect(nudge.text()).toContain('Nu acum')
    expect(nudge.find('a').attributes('href')).toBe('/ro/auth.html?mode=register&src=nudge_lab')
    expect(Object.keys(shown())).toEqual(['lab_passed'])
    expect(nudge.element.contains(document.activeElement)).toBe(false)

    // the card is outside the result tabs
    await w.findAll('.tab-btn')[0].trigger('click')
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(true)

    await w.find('[data-testid="signup-nudge-later"]').trigger('click')
    await flush()
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    w.unmount()

    // the moment is used up: another lab passed later shows nothing
    const again = mount(LinuxTerminal, { props: { ...linuxLab, challengeId: 'p28-linux-again' }, attachTo: document.body })
    await flush()
    await again.find('.term-btn-test').trigger('click')
    await flush()
    expect(again.find('.terminal-solved-badge').exists()).toBe(true)
    expect(again.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    again.unmount()
  })

  it('Linux lab: signed-in learners never see it', async () => {
    document.documentElement.classList.add('qa-signed-in')
    const w = mount(LinuxTerminal, { props: linuxLab, attachTo: document.body })
    await flush()
    await w.find('.term-btn-test').trigger('click')
    await flush()
    expect(w.find('.terminal-solved-badge').exists()).toBe(true)
    expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    w.unmount()
  })

  it('Security lab (EN): solving it shows the card at the bottom of the lab, site look; a lab solved earlier shows nothing', async () => {
    routeState.path = '/en/sessions/security-testing-owasp/session-4'
    const solve = async (w) => {
      await w.find('.sl-path-input').setValue('/api/v1/reports/2088101')
      await w.find('.sl-send-btn').trigger('click')
      await flush()
      expect(w.find('[data-testid="signup-nudge"]').exists()).toBe(false)
      await w.findAll('.sl-seg-btn')[1].trigger('click')
      await w.find('.sl-send-btn').trigger('click')
      await flush()
    }
    const w = mount(SecurityLab, { props: { id: 'sec-lab-s4-bola' }, attachTo: document.body })
    await flush()
    await solve(w)
    expect(w.find('.sl-solved-pill').exists()).toBe(true)
    const nudge = w.find('[data-testid="signup-nudge"]')
    expect(nudge.exists()).toBe(true)
    expect(nudge.attributes('data-moment')).toBe('lab_passed')
    expect(nudge.attributes('data-tone')).toBe('page')
    expect(nudge.classes()).toContain('qsn-inset')
    expect(nudge.classes()).not.toContain('qsn-lab')
    expect(nudge.text()).toContain('Lab solved')
    expect(nudge.text()).toContain('Not now')
    expect(nudge.find('a').attributes('href')).toBe('/en/auth.html?mode=register&src=nudge_lab')
    w.unmount()

    // same lab, solved earlier, solved again: no card, even with the moment not used up
    window.localStorage.removeItem(SIGNUP_NUDGE_KEY)
    const again = mount(SecurityLab, { props: { id: 'sec-lab-s4-bola' }, attachTo: document.body })
    await flush()
    expect(again.find('.sl-solved-pill').exists()).toBe(true)
    await solve(again)
    expect(again.find('[data-testid="signup-nudge"]').exists()).toBe(false)
    expect(window.localStorage.getItem(SIGNUP_NUDGE_KEY)).toBeNull()
    again.unmount()
  })
})
