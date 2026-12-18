import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const { route, routerGo } = vi.hoisted(() => ({ route: { path: '/ro/' }, routerGo: vi.fn() }))

vi.mock('vitepress', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGo })
}))

// Guest visitor: no signed-in user, so neither page calls the certification backend
vi.mock('../../.vitepress/theme/cloudProgressSync.mjs', () => ({
  getAuthenticatedUser: () => null
}))

vi.mock('../../.vitepress/theme/certificationClient.mjs', () => ({
  buildLinkedInCertUrl: vi.fn(() => ''),
  buildVerifyUrl: vi.fn(() => ''),
  checkCertificationEligibility: vi.fn(),
  startCertificationExam: vi.fn(),
  submitCertificationExam: vi.fn(),
  updateCertificateVisibility: vi.fn(),
  validateHonorCodeInput: vi.fn(() => ({ ok: true })),
  listMyCertificates: vi.fn()
}))

vi.mock('../../.vitepress/theme/certificatePdf.mjs', () => ({
  openPrintableCertificate: vi.fn()
}))

import CertificationExam from '../../.vitepress/theme/components/CertificationExam.vue'
import MyCertificates from '../../.vitepress/theme/components/MyCertificates.vue'

describe('Layer 2 — certificate pages offer a free sign-up to guests (P1-6)', () => {
  beforeEach(() => {
    routerGo.mockClear()
    window.__qualiadeptKindeLogin = vi.fn()
  })

  it('exam page (RO): "Creează cont gratuit" first, starts sign-up with src=certificate_page; "Am deja cont" logs in', async () => {
    route.path = '/ro/sessions/security-testing-owasp/certification'
    const wrapper = mount(CertificationExam, { props: { courseSlug: 'security-testing-owasp' } })
    await flushPromises()

    const buttons = wrapper.findAll('.cert-auth-actions button')
    expect(buttons.length).toBe(2)
    expect(buttons[0].classes()).toContain('cert-signup-btn')
    expect(buttons[0].text()).toContain('Creează cont gratuit')
    expect(buttons[1].text()).toContain('Am deja cont')

    await buttons[0].trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=certificate_page')

    await buttons[1].trigger('click')
    expect(window.__qualiadeptKindeLogin).toHaveBeenCalledTimes(1)
  })

  it('exam page (EN): sign-up stays in English', async () => {
    route.path = '/en/sessions/security-testing-owasp/certification'
    const wrapper = mount(CertificationExam, { props: { courseSlug: 'security-testing-owasp' } })
    await flushPromises()

    const signup = wrapper.find('.cert-signup-btn')
    expect(signup.text()).toContain('Create free account')
    await signup.trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/en/auth?mode=register&src=certificate_page')
  })

  it('My Certificates (RO): sign-up first with src=my_certificates, login second', async () => {
    route.path = '/ro/certificates.html'
    const wrapper = mount(MyCertificates)
    await flushPromises()

    const signup = wrapper.find('.my-certs-signup-btn')
    expect(signup.text()).toContain('Creează cont gratuit')
    await signup.trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=my_certificates')

    await wrapper.find('.my-certs-login-btn').trigger('click')
    expect(window.__qualiadeptKindeLogin).toHaveBeenCalledTimes(1)
  })
})
