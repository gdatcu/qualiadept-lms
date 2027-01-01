import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routeState, themeState } = vi.hoisted(() => ({
  routeState: { path: '/ro/sessions/masterclass-qa-manual/syllabus' },
  themeState: { sidebar: null }
}))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false }, theme: { value: themeState } })
}))

import CoursePageHeader from '../../.vitepress/theme/components/CoursePageHeader.vue'

// P1-5 (19 Dec 2026): light course page header with one main action
describe('Layer 2 — CoursePageHeader (P1-5 course pages)', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) })
    window.localStorage.clear()
    themeState.sidebar = null
  })

  it('Romanian Masterclass page: one title, free tag, start button and ISTQB simulator', () => {
    routeState.path = '/ro/sessions/masterclass-qa-manual/syllabus'
    const w = mount(CoursePageHeader)
    expect(w.find('[data-testid="course-head"]').exists()).toBe(true)
    expect(w.findAll('h1').length).toBe(1)
    expect(w.find('h1').text()).toBe('Masterclass QA Manual')
    expect(w.find('.ch-tag-free').text()).toBe('Gratuit')
    const start = w.find('[data-testid="course-start"]')
    expect(start.text()).toBe('Începe Sesiunea 1')
    expect(start.attributes('href')).toBe('/ro/sessions/masterclass-qa-manual/session-1')
    expect(w.find('a[href="/ro/sessions/masterclass-qa-manual/istqb-simulator"]').exists()).toBe(true)
    expect(w.find('.ch-by').text()).toContain('George Datcu')
    expect(w.find('.ch-cert').exists()).toBe(false)
  })

  it('PRO course page leads to buying access, with a sign-in link for buyers', () => {
    routeState.path = '/ro/sessions/premium/typescript-playwright/syllabus'
    const w = mount(CoursePageHeader)
    expect(w.find('.ch-tag-pro').text()).toBe('PRO')
    const buy = w.find('[data-testid="course-buy"]')
    expect(buy.text()).toBe('Cumpără acces PRO')
    expect(buy.attributes('href')).toContain('buymeacoffee.com')
    expect(w.find('[data-testid="course-start"]').exists()).toBe(false)
    expect(w.find('.ch-link').attributes('href')).toBe('/ro/sessions/premium/typescript-playwright/session-1')
  })

  it('PRO course page: in the Google Play build only sign-in for buyers (Play sprint item 3)', () => {
    routeState.path = '/en/sessions/premium/typescript-playwright/syllabus'
    const w = mount(CoursePageHeader)
    // purchase actions carry qa-play-hide (hidden by custom.css under html.qa-play)
    expect(w.find('[data-testid="course-buy"]').classes()).toContain('qa-play-hide')
    expect(w.find('.ch-link').classes()).toContain('qa-play-hide')
    const playSignIn = w.find('[data-testid="course-play-signin"]')
    expect(playSignIn.classes()).toContain('qa-play-only')
    expect(playSignIn.text()).toBe('I already have PRO access · Sign in')
    expect(playSignIn.attributes('href')).toBe('/en/sessions/premium/typescript-playwright/session-1')
    expect(w.find('[data-testid="course-play-note"]').text()).toBe('Sessions open for accounts with PRO access.')
  })

  it('OWASP course page shows the certification exam (EN)', () => {
    routeState.path = '/en/sessions/security-testing-owasp/syllabus'
    const w = mount(CoursePageHeader)
    expect(w.find('h1').text()).toContain('OWASP Top 10')
    const cert = w.find('.ch-cert')
    expect(cert.exists()).toBe(true)
    expect(cert.find('a').attributes('href')).toBe('/en/sessions/security-testing-owasp/certification')
  })

  it('lesson pages keep the lesson bar, not the course header', () => {
    routeState.path = '/ro/sessions/masterclass-qa-manual/session-1'
    const w = mount(CoursePageHeader)
    expect(w.find('[data-testid="course-head"]').exists()).toBe(false)
    expect(w.find('.lesson-context-bar').exists()).toBe(true)
  })

  // L-21 (1 Jan 2027): the syllabus button continues THIS course from the saved progress
  const LESSONS = 'qualiadept_completed_lessons_v1'
  const LAST = 'qualiadept_last_lesson_v1'
  const hilSidebar = (lang) => ({
    [`/${lang}/sessions/embedded-hil/`]: [
      { text: 'Intro', items: [{ link: `/${lang}/sessions/embedded-hil/syllabus` }] },
      { text: 'M0-M5', items: Array.from({ length: 32 }, (_, i) => ({ link: `/${lang}/sessions/embedded-hil/session-${i + 1}` })) }
    ]
  })
  const doneUpTo = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`/sessions/embedded-hil/session-${i + 1}`, true]))

  it('Embedded & HIL with 8 lessons done (synced, no last lesson): "Continuă cursul" opens session 9', async () => {
    routeState.path = '/ro/sessions/embedded-hil/syllabus'
    themeState.sidebar = hilSidebar('ro')
    window.localStorage.setItem(LESSONS, JSON.stringify(doneUpTo(8)))
    const w = mount(CoursePageHeader)
    await w.vm.$nextTick()
    const start = w.find('[data-testid="course-start"]')
    expect(start.text()).toBe('Continuă cursul')
    expect(start.attributes('href')).toBe('/ro/sessions/embedded-hil/session-9')
  })

  it('English: the last lesson opened and not done comes first', async () => {
    routeState.path = '/en/sessions/embedded-hil/syllabus'
    themeState.sidebar = hilSidebar('en')
    window.localStorage.setItem(LESSONS, JSON.stringify(doneUpTo(8)))
    window.localStorage.setItem(LAST, '/sessions/embedded-hil/session-12')
    const w = mount(CoursePageHeader)
    await w.vm.$nextTick()
    const start = w.find('[data-testid="course-start"]')
    expect(start.text()).toBe('Continue the course')
    expect(start.attributes('href')).toBe('/en/sessions/embedded-hil/session-12')
  })

  it('progress in another course leaves this one at "Începe Sesiunea 1"', async () => {
    routeState.path = '/ro/sessions/embedded-hil/syllabus'
    themeState.sidebar = hilSidebar('ro')
    window.localStorage.setItem(LESSONS, JSON.stringify({ '/sessions/masterclass-qa-manual/session-1': true }))
    window.localStorage.setItem(LAST, '/sessions/masterclass-qa-manual/session-2')
    const w = mount(CoursePageHeader)
    await w.vm.$nextTick()
    const start = w.find('[data-testid="course-start"]')
    expect(start.text()).toBe('Începe Sesiunea 1')
    expect(start.attributes('href')).toBe('/ro/sessions/embedded-hil/session-1')
  })

  it('the Kit: "Continuă kit-ul" opens the next kit lesson (session-3-lite)', async () => {
    routeState.path = '/ro/sessions/agentic-product-engineering/syllabus'
    themeState.sidebar = {
      '/ro/sessions/agentic-product-engineering/': [{ text: 'M1-M3', items: [
        { link: '/ro/sessions/agentic-product-engineering/session-1' },
        { link: '/ro/sessions/agentic-product-engineering/session-2' },
        { link: '/ro/sessions/agentic-product-engineering/session-3-lite' },
        { link: '/ro/sessions/premium/agentic-product-engineering/session-3' }
      ] }]
    }
    window.localStorage.setItem(LESSONS, JSON.stringify({ '/sessions/agentic-product-engineering/session-1': true, '/sessions/agentic-product-engineering/session-2': true }))
    const w = mount(CoursePageHeader)
    await w.vm.$nextTick()
    const start = w.find('[data-testid="course-start"]')
    expect(start.text()).toBe('Continuă kit-ul')
    expect(start.attributes('href')).toBe('/ro/sessions/agentic-product-engineering/session-3-lite')
  })
})
