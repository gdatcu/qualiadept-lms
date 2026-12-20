import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routeState } = vi.hoisted(() => ({ routeState: { path: '/ro/sessions/security-testing-owasp/certification' } }))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } })
}))

import CoursePageHeader from '../../.vitepress/theme/components/CoursePageHeader.vue'

// P1-7 (20 Dec 2026): the certification exam is not a lesson. It used to show reading time,
// lesson progress and "Mark complete", and marking it counted the exam as a completed session.
describe('Layer 2 — Certification page is not a lesson (P1-7)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('qa-lesson', 'qa-syllabus')
  })

  for (const path of ['/ro/sessions/security-testing-owasp/certification', '/en/sessions/security-testing-owasp/certification.html']) {
    it(`no lesson bar and no "mark complete" on ${path}`, async () => {
      routeState.path = path
      const w = mount(CoursePageHeader, { attachTo: document.body })
      await w.vm.$nextTick()
      expect(w.find('[data-testid="lesson-bar"]').exists()).toBe(false)
      expect(w.find('.lesson-complete-btn').exists()).toBe(false)
      expect(document.documentElement.classList.contains('qa-lesson')).toBe(false)
      w.unmount()
    })
  }

  it('a lesson of the same course still has the lesson bar', async () => {
    routeState.path = '/ro/sessions/security-testing-owasp/session-8'
    const w = mount(CoursePageHeader, { attachTo: document.body })
    await w.vm.$nextTick()
    expect(w.find('[data-testid="lesson-bar"]').exists()).toBe(true)
    expect(w.find('.lesson-complete-btn').exists()).toBe(true)
    w.unmount()
  })
})
