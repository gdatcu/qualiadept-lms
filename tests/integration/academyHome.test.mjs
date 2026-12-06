import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('vitepress', () => ({
  useRouter: () => ({ go: vi.fn() }),
  useRoute: () => ({ path: '/ro/' }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: true } })
}))

import AcademyHome from '../../.vitepress/theme/components/AcademyHome.vue'

describe('Layer 2 — AcademyHome Component Integration', () => {
  beforeEach(() => {
    delete window.Capacitor
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({})
    })
  })

  it('renders Romanian homepage with all 8 courses and filters by category', async () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'ro' }
    })

    expect(wrapper.find('.hero-brand-line').text()).toContain('QualiAdept')
    const allCards = wrapper.findAll('.course-card')
    expect(allCards.length).toBe(8)

    // Click 'AI & RAG' filter tab
    const aiTab = wrapper.findAll('.filter-tab').find((b) => b.text().includes('AI & RAG'))
    expect(aiTab).toBeTruthy()
    await aiTab.trigger('click')

    const filtered = wrapper.findAll('.course-card')
    expect(filtered.length).toBe(1)
    expect(filtered[0].text()).toContain('n8n')
  })

  it('renders English homepage and interactive 30-second QA skill check', async () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'en' }
    })

    expect(wrapper.find('.hero-title-line').text()).toContain('Learning Platform')

    // Select correct option (index 1: "17, 18, 65, 66") for question 1 (BVA)
    const options = wrapper.findAll('.q-option')
    expect(options.length).toBe(4)
    await options[1].trigger('click')

    const feedback = wrapper.find('.q-feedback')
    expect(feedback.exists()).toBe(true)
    expect(feedback.classes()).toContain('fb-ok')
    expect(feedback.text()).toContain('Correct!')
  })

  it('displays Android APK download card with latest APK link on web', () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'en' }
    })

    const apkCard = wrapper.find('[data-testid="android-apk-card"]')
    expect(apkCard.exists()).toBe(true)

    const downloadBtn = wrapper.find('[data-testid="android-apk-download-btn"]')
    expect(downloadBtn.attributes('href')).toBe('/downloads/app/qualiadept-lms-latest.apk')
    expect(downloadBtn.attributes('download')).toBe('qualiadept-lms-latest.apk')
  })
})
