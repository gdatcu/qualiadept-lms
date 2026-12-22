import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const { routerGo } = vi.hoisted(() => ({ routerGo: vi.fn() }))

vi.mock('vitepress', () => ({
  useRouter: () => ({ go: routerGo }),
  useRoute: () => ({ path: '/ro/' }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } })
}))

import AcademyHome from '../../.vitepress/theme/components/AcademyHome.vue'

// P1-4 (19 Dec 2026): new home page, direction "A · Instructorul"
describe('Layer 2 — AcademyHome (P1-4 home page)', () => {
  beforeEach(() => {
    delete window.Capacitor
    routerGo.mockClear()
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) })
  })

  it('Romanian hero speaks in George\'s voice and has one main action', () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'ro' } })
    expect(wrapper.find('[data-testid="home-hero-title"]').text()).toBe('Știu ce se cere la un interviu de QA. Aici te învăț exact asta.')
    expect(wrapper.find('.hero-lead').text()).toContain('Sunt George Datcu')
    const row = wrapper.find('.hero-cta-row')
    expect(row.element.firstElementChild.classList.contains('btn-start-free')).toBe(true)
    expect(row.findAll('.btn-primary').length).toBe(1)
    expect(wrapper.find('.hero-photo img').attributes('alt')).toBe('George Datcu')
  })

  it('guests start sign-up from the hero with src=home_hero_cta (RO and EN)', async () => {
    const ro = mount(AcademyHome, { props: { lang: 'ro' } })
    expect(ro.find('.btn-start-free').text()).toBe('Începe gratuit')
    await ro.find('.btn-start-free').trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=home_hero_cta')

    const en = mount(AcademyHome, { props: { lang: 'en' } })
    expect(en.find('.btn-start-free').text()).toBe('Start free')
    await en.find('.btn-start-free').trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/en/auth?mode=register&src=home_hero_cta')
  })

  it('lists all 11 courses with links to their syllabus pages', () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'ro' } })
    const cards = wrapper.findAll('#catalog .course-card')
    expect(cards.length).toBe(11)
    expect(cards.map((c) => c.attributes('href'))).toContain('/ro/sessions/embedded-hil/syllabus')
    const freemium = cards.filter((c) => c.find('.tag-freemium').exists())
    expect(freemium.length).toBe(1)
    expect(freemium[0].attributes('href')).toBe('/ro/sessions/agentic-product-engineering/syllabus')
    expect(cards[0].find('.course-title').text()).toBe('Masterclass QA Manual')
    expect(cards[0].attributes('href')).toBe('/ro/sessions/masterclass-qa-manual/syllabus')
    const pro = cards.filter((c) => c.find('.tag-pro').exists())
    expect(pro.length).toBe(1)
    expect(pro[0].attributes('href')).toBe('/ro/sessions/premium/typescript-playwright/syllabus')
    const cert = cards.filter((c) => c.find('.tag-cert').exists())
    expect(cert.map((c) => c.attributes('data-course'))).toEqual(['security-testing-owasp'])
  })

  it('every course count on the home page matches the cards (RO and EN)', () => {
    for (const lang of ['ro', 'en']) {
      const wrapper = mount(AcademyHome, { props: { lang } })
      const cards = wrapper.findAll('#catalog .course-card')
      const n = String(cards.length)
      const free = String(cards.filter((c) => !c.find('.tag-pro').exists() && !c.find('.tag-freemium').exists()).length)
      const facts = wrapper.findAll('.facts dt').map((d) => d.text())
      expect(facts[facts.length - 1], lang + ' stat strip').toBe(n)
      expect(wrapper.find('.hero-cta-row .txt-link').text(), lang + ' hero link').toContain(n)
      expect(wrapper.find('#catalog h2').text(), lang + ' section title').toContain(n)
      expect(wrapper.find('.hero-note').text(), lang + ' guest note').toContain(lang === 'ro' ? free + ' din ' + n : free + ' of the ' + n)
      expect(wrapper.html()).not.toMatch(/\{(n|free)\}/)
    }
  })

  it('English course cards link to the English syllabus pages', () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'en' } })
    const hrefs = wrapper.findAll('#catalog .course-card').map((c) => c.attributes('href'))
    expect(hrefs.length).toBe(11)
    expect(hrefs).toContain('/en/sessions/embedded-hil/syllabus')
    expect(hrefs.every((h) => h.startsWith('/en/'))).toBe(true)
  })

  it('certificate block leads to a free account (src=home_account_section) and to verification', async () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'ro' } })
    const sec = wrapper.find('.cert-section')
    expect(sec.text()).toContain('Un certificat pe care oricine îl poate verifica')
    expect(sec.find('.cert-exam-link').attributes('href')).toBe('/ro/sessions/security-testing-owasp/certification')
    expect(sec.find('a[href="/ro/verify"]').exists()).toBe(true)
    await sec.find('.btn-free-account').trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=home_account_section')
  })

  it('the ISTQB sample question gives feedback (EN correct, RO wrong)', async () => {
    const en = mount(AcademyHome, { props: { lang: 'en' } })
    const options = en.findAll('.q-option')
    expect(options.length).toBe(4)
    await options[1].trigger('click')
    expect(en.find('.q-feedback').classes()).toContain('fb-ok')
    expect(en.find('.q-feedback').text()).toContain('Correct')

    const ro = mount(AcademyHome, { props: { lang: 'ro' } })
    await ro.findAll('.q-option')[0].trigger('click')
    expect(ro.find('.q-feedback').classes()).toContain('fb-bad')
    expect(ro.find('.q-feedback').text()).toContain('17, 18, 65, 66')
  })

  it('instructor section shows George, his certifications and experience', () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'ro' } })
    const t = wrapper.find('#instructor').text()
    expect(t).toContain('George Datcu')
    expect(t).toContain('ISTQB Foundation')
    expect(t).toContain('SAFe 6.0 Agilist')
    expect(t).toContain('Luxoft Training')
  })

  it('shows the Android APK download on the web', () => {
    const wrapper = mount(AcademyHome, { props: { lang: 'en' } })
    expect(wrapper.find('[data-testid="android-apk-card"]').exists()).toBe(true)
    const btn = wrapper.find('[data-testid="android-apk-download-btn"]')
    expect(btn.attributes('href')).toBe('/downloads/app/qualiadept-lms-latest.apk')
    expect(btn.attributes('download')).toBe('qualiadept-lms-latest.apk')
  })

  it('hides the APK download inside the Android app', async () => {
    window.Capacitor = { isNativePlatform: () => true }
    const wrapper = mount(AcademyHome, { props: { lang: 'ro' } })
    await new Promise((r) => setTimeout(r, 0))
    expect(wrapper.find('[data-testid="android-apk-card"]').exists()).toBe(false)
  })
})
