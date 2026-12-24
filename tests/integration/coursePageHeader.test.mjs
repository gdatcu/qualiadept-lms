import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routeState } = vi.hoisted(() => ({ routeState: { path: '/ro/sessions/masterclass-qa-manual/syllabus' } }))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } })
}))

import CoursePageHeader from '../../.vitepress/theme/components/CoursePageHeader.vue'

// P1-5 (19 Dec 2026): light course page header with one main action
describe('Layer 2 — CoursePageHeader (P1-5 course pages)', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) })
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
})
