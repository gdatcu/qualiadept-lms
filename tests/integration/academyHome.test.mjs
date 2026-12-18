import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routerGo } = vi.hoisted(() => ({ routerGo: vi.fn() }))

vi.mock('vitepress', () => ({
  useRouter: () => ({ go: routerGo }),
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

  it('renders Romanian homepage with all 9 courses and filters by category', async () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'ro' }
    })

    expect(wrapper.find('.hero-brand-line').text()).toContain('QualiAdept')
    const allCards = wrapper.findAll('.course-card')
    expect(allCards.length).toBe(9)

    // Click 'AI & RAG' filter tab
    const aiTab = wrapper.findAll('.filter-tab').find((b) => b.text().includes('AI & RAG'))
    expect(aiTab).toBeTruthy()
    await aiTab.trigger('click')

    const filtered = wrapper.findAll('.course-card')
    expect(filtered.length).toBe(1)
    expect(filtered[0].text()).toContain('n8n')

    // Click 'Securitate & OWASP' filter tab
    const secTab = wrapper.findAll('.filter-tab').find((b) => b.text().includes('Securitate & OWASP'))
    expect(secTab).toBeTruthy()
    await secTab.trigger('click')

    const secFiltered = wrapper.findAll('.course-card')
    expect(secFiltered.length).toBe(1)
    expect(secFiltered[0].text()).toContain('OWASP Top 10')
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

  it('P1-4: guests see "Începe gratuit" first in the hero and it starts sign-up with src=home_hero_cta', async () => {
    routerGo.mockClear()
    const wrapper = mount(AcademyHome, {
      props: { lang: 'ro' }
    })

    const row = wrapper.find('.hero-cta-row')
    const first = row.element.firstElementChild
    expect(first.classList.contains('btn-start-free')).toBe(true)
    expect(first.textContent).toContain('Începe gratuit')
    // Only one blue primary action in the hero
    expect(row.findAll('.btn-primary').length).toBe(1)

    await wrapper.find('.btn-start-free').trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=home_hero_cta')
  })

  it('P1-5: Romanian account pitch leads with the verifiable certificate and no longer says "fără cont"', () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'ro' }
    })

    expect(wrapper.find('.hc-guest-btn').text()).toContain('LinkedIn')

    const band = wrapper.find('.free-account-section')
    expect(band.text()).toContain('certificat verificabil')
    expect(band.text()).not.toContain('fără cont')
    expect(band.text()).not.toContain('Opțional')

    const certPerk = band.find('.fa-perk-cert')
    expect(certPerk.exists()).toBe(true)
    expect(band.findAll('.fa-perk')[0].classes()).toContain('fa-perk-cert')
    expect(certPerk.find('a').attributes('href')).toBe('/ro/sessions/security-testing-owasp/certification')
  })

  it('P1-5: English account pitch leads with the certificate and drops "without login"', () => {
    const wrapper = mount(AcademyHome, {
      props: { lang: 'en' }
    })

    const band = wrapper.find('.free-account-section')
    expect(band.text()).toContain('verifiable certificate')
    expect(band.text()).not.toContain('without login')
    expect(band.text()).not.toContain('Optional')
    expect(band.find('.fa-perk-cert a').attributes('href')).toBe('/en/sessions/security-testing-owasp/certification')
  })

  it('P1-4: English hero shows "Start free" and keeps the English sign-up', async () => {
    routerGo.mockClear()
    const wrapper = mount(AcademyHome, {
      props: { lang: 'en' }
    })

    const btn = wrapper.find('.btn-start-free')
    expect(btn.text()).toContain('Start free')
    await btn.trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/en/auth?mode=register&src=home_hero_cta')
  })
})
