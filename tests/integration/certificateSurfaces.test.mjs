import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const { route, verifyMock, eligibilityMock } = vi.hoisted(() => ({
  route: { path: '/ro/verify.html' },
  verifyMock: vi.fn(),
  eligibilityMock: vi.fn()
}))

vi.mock('vitepress', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: vi.fn() })
}))

vi.mock('../../.vitepress/theme/cloudProgressSync.mjs', () => ({
  getAuthenticatedUser: () => ({ name: 'Elena Popescu', email: 'elena@qualiadept.eu' })
}))

vi.mock('../../.vitepress/theme/certificationClient.mjs', () => ({
  verifyCertificateById: verifyMock,
  checkCertificationEligibility: eligibilityMock,
  buildVerifyUrl: (code, lang) => `https://qualiadept.eu/${lang}/verify.html?id=${code}`,
  buildLinkedInCertUrl: () => 'https://www.linkedin.com/profile/add',
  startCertificationExam: vi.fn(),
  submitCertificationExam: vi.fn(),
  updateCertificateVisibility: vi.fn(),
  validateHonorCodeInput: vi.fn(() => ({ valid: true, cleanName: 'Elena Popescu' })),
  listMyCertificates: vi.fn()
}))

vi.mock('../../.vitepress/theme/certificatePdf.mjs', () => ({ openPrintableCertificate: vi.fn() }))

import CertificateVerify from '../../.vitepress/theme/components/CertificateVerify.vue'
import CertificationExam from '../../.vitepress/theme/components/CertificationExam.vue'
import CloudAuthModal from '../../.vitepress/theme/components/CloudAuthModal.vue'

const CERT = {
  certificate_code: 'QA-2026-SEC-7K3M9P',
  holder_name: 'Elena Popescu',
  course_slug: 'security-testing-owasp',
  course_title_ro: 'Security Testing Aplicat pentru QA (OWASP Top 10)',
  course_title_en: 'Applied Security Testing for QA (OWASP Top 10)',
  hours_invested: 24,
  exam_score_pct: 95,
  practical_passed_count: 3,
  practical_total_count: 3,
  labs_completed: 12,
  skills_ro: ['Detectare SQL Injection și XSS'],
  skills_en: ['SQL Injection and XSS detection'],
  disclaimer_ro: 'Nu reprezintă o diplomă acreditată universitar.',
  status: 'valid',
  issued_at: '2026-12-11T12:00:00Z'
}

// P1-7 (21 Dec 2026): account and certificate surfaces in the new design
describe('Layer 2 — Certificate pages, new design (P1-7)', () => {
  beforeEach(() => {
    verifyMock.mockReset()
    eligibilityMock.mockReset()
    window.history.replaceState({}, '', '/ro/verify.html?id=QA-2026-SEC-7K3M9P')
  })

  it('verify page answers first, then shows course link, issuer and no emoji', async () => {
    route.path = '/ro/verify.html'
    verifyMock.mockResolvedValue({ status: 'valid', certificate: CERT })
    const w = mount(CertificateVerify)
    await flushPromises()

    expect(verifyMock).toHaveBeenCalledWith('QA-2026-SEC-7K3M9P')
    expect(w.find('.verify-status').text()).toContain('Certificat valid')
    expect(w.find('.verify-name').text()).toBe('Elena Popescu')
    expect(w.find('a.verify-course').attributes('href')).toBe('/ro/sessions/security-testing-owasp/syllabus')
    expect(w.find('.verify-metrics').text()).toContain('3 din 3')
    expect(w.find('.verify-issuer').text()).toContain('DATCU GEORGE-CRISTIAN PFA')
    expect(w.text()).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2705}\u{274C}\u{26D4}]/u)
  })

  it('verify page: unknown ID gets a clear "not found" message with the ID', async () => {
    route.path = '/en/verify.html'
    window.history.replaceState({}, '', '/en/verify.html?id=QA-2026-SEC-000000')
    verifyMock.mockResolvedValue({ status: 'not_found' })
    const w = mount(CertificateVerify)
    await flushPromises()
    expect(w.find('.verify-pill-bad').text()).toContain('No certificate found with the ID QA-2026-SEC-000000')
  })

  it('exam overview shows the four steps, with "Agreement" as the current one', async () => {
    route.path = '/ro/sessions/security-testing-owasp/certification'
    eligibilityMock.mockResolvedValue({
      eligible: true,
      course: { exam_question_count: 20, practical_challenge_count: 3, time_limit_minutes: 25, pass_threshold_pct: 80 },
      progress: { lessonsCompleted: 8, totalSessions: 8, minLessonsPct: 70, meetsLessons: true, labsCompleted: 12, minLabsCount: 5, meetsLabs: true },
      cooldownUntil: null,
      existingCertificate: null,
      user: { name: 'Elena Popescu' }
    })
    const w = mount(CertificationExam, { props: { courseSlug: 'security-testing-owasp' } })
    await flushPromises()

    const steps = w.findAll('.cert-steps li')
    expect(steps.length).toBe(4)
    ;['Condiții', 'Acord', 'Examen', 'Rezultat'].forEach((label, i) => expect(steps[i].text()).toContain(label))
    expect(steps[0].classes()).toContain('done')
    expect(steps[1].classes()).toContain('now')
    expect(w.find('.cert-examinfo').text()).toContain('25 min')
    expect(w.find('.cert-warn').text()).toContain('nu se mai poate schimba')
    expect(w.find('.cert-honor-box .cert-btn-primary').text()).toBe('Încep examenul')
  })

  it('account window lists the benefits on three lines and has no gradient button', async () => {
    route.path = '/ro/'
    const w = mount(CloudAuthModal, { attachTo: document.body, global: { stubs: { teleport: true } } })
    window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'header' } }))
    await flushPromises()
    expect(w.findAll('.qam-list li').length).toBe(3)
    expect(w.find('.qam-btn-primary').text()).toBe('Creează cont gratuit')
    w.unmount()
  })
})
