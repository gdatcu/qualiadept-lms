import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routeState } = vi.hoisted(() => ({ routeState: { path: '/ro/sessions/masterclass-qa-manual/session-5' } }))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } })
}))

import LessonEnd from '../../.vitepress/theme/components/LessonEnd.vue'
import CoursePageHeader from '../../.vitepress/theme/components/CoursePageHeader.vue'

const KEY = 'qualiadept_completed_lessons_v1'

// P1-6 (20 Dec 2026): end-of-lesson box + mark complete at the top and at the end, kept in sync
describe('Layer 2 — Lesson page (P1-6)', () => {
  beforeEach(() => {
    delete window.Capacitor
    window.localStorage.clear()
    routeState.path = '/ro/sessions/masterclass-qa-manual/session-5'
  })

  it('shows the finish box on a lesson, not on a course page', () => {
    const w = mount(LessonEnd, { props: { part: 'finish' } })
    expect(w.find('[data-testid="lesson-end"]').exists()).toBe(true)
    expect(w.text()).toContain('Ai terminat lecția?')
    expect(w.find('[data-testid="lesson-end-done"]').text()).toBe('Marchează lecția ca finalizată')

    routeState.path = '/ro/sessions/masterclass-qa-manual/syllabus'
    const s = mount(LessonEnd, { props: { part: 'finish' } })
    expect(s.find('[data-testid="lesson-end"]').exists()).toBe(false)
  })

  it('the end button marks the lesson done through the top bar, and both show it', async () => {
    const header = mount(CoursePageHeader, { attachTo: document.body })
    const end = mount(LessonEnd, { props: { part: 'finish' }, attachTo: document.body })
    expect(header.find('.lesson-complete-btn').classes()).not.toContain('is-done')

    await end.find('[data-testid="lesson-end-done"]').trigger('click')
    await header.vm.$nextTick()
    await end.vm.$nextTick()

    const saved = JSON.parse(window.localStorage.getItem(KEY))
    expect(saved['/sessions/masterclass-qa-manual/session-5']).toBe(true)
    expect(header.find('.lesson-complete-btn').classes()).toContain('is-done')
    expect(end.find('[data-testid="lesson-end-done"]').text()).toBe('✓ Lecție finalizată')

    await header.find('.lesson-complete-btn').trigger('click')
    await end.vm.$nextTick()
    expect(end.find('[data-testid="lesson-end-done"]').text()).toBe('Marchează lecția ca finalizată')
    header.unmount()
    end.unmount()
  })

  it('extras: one discreet support line and the Android app line (EN), no app line inside the app', async () => {
    routeState.path = '/en/sessions/python-for-testing/session-3'
    const w = mount(LessonEnd, { props: { part: 'extras' } })
    expect(w.text()).toContain('you can buy a coffee')
    expect(w.find('a[href="/en/android-app"]').exists()).toBe(true)

    window.Capacitor = { isNativePlatform: () => true }
    const app = mount(LessonEnd, { props: { part: 'extras' } })
    await app.vm.$nextTick()
    expect(app.find('a[href="/en/android-app"]').exists()).toBe(false)
  })

  it('premium lessons show no coffee line', () => {
    routeState.path = '/ro/sessions/premium/typescript-playwright/session-2'
    const w = mount(LessonEnd, { props: { part: 'extras' } })
    expect(w.text()).not.toContain('cafea')
  })
})
