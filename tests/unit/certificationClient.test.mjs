import { describe, it, expect } from 'vitest'
import {
  validateHonorCodeInput,
  buildVerifyUrl,
  buildLinkedInCertUrl,
  startCertificationExam
} from '../../.vitepress/theme/certificationClient.mjs'
import { buildCertificatePrintHtml } from '../../.vitepress/theme/certificatePdf.mjs'

describe('Certification Client & Printable Certificate Generator', () => {
  it('validates Honor Code name and mandatory honesty checkbox', () => {
    expect(validateHonorCodeInput({ fullName: 'Elena Popescu', agreedHonesty: true })).toEqual({
      valid: true,
      cleanName: 'Elena Popescu'
    })
    expect(validateHonorCodeInput({ fullName: '  Al  ', agreedHonesty: true }).valid).toBe(false)
    expect(validateHonorCodeInput({ fullName: 'Elena Popescu', agreedHonesty: false })).toEqual({
      valid: false,
      error: 'HONOR_CODE_REQUIRED'
    })
  })

  it('rejects startCertificationExam locally when Honor Code is not accepted', async () => {
    await expect(
      startCertificationExam({
        courseSlug: 'security-testing-owasp',
        lang: 'ro',
        fullName: 'Elena Popescu',
        agreedHonesty: false
      })
    ).rejects.toThrow('HONOR_CODE_REQUIRED')
  })

  it('builds canonical bilingual verification URLs and LinkedIn credential URLs', () => {
    expect(buildVerifyUrl('qa-2026-sec-7k3m9p', 'ro')).toBe(
      'https://qualiadept.eu/ro/verify.html?id=QA-2026-SEC-7K3M9P'
    )
    expect(buildVerifyUrl('QA-2026-SEC-7K3M9P', 'en')).toBe(
      'https://qualiadept.eu/en/verify.html?id=QA-2026-SEC-7K3M9P'
    )

    const linkedInUrl = buildLinkedInCertUrl(
      {
        certificate_code: 'QA-2026-SEC-7K3M9P',
        course_title_ro: 'Testare de Securitate (OWASP Top 10)',
        course_title_en: 'Applied Security Testing (OWASP Top 10)',
        issued_at: '2026-12-11T10:00:00Z'
      },
      'en'
    )

    expect(linkedInUrl).toContain('https://www.linkedin.com/profile/add?')
    expect(linkedInUrl).toContain('organizationName=QualiAdept&')
    expect(linkedInUrl).toContain('organizationId=106321763')
    expect(linkedInUrl).toContain('certId=QA-2026-SEC-7K3M9P')
    expect(linkedInUrl).toContain('issueYear=2026')
    expect(linkedInUrl).toContain('issueMonth=12')
  })

  it('generates XSS-safe printable HTML certificate with hours, score, skills and verify URL', () => {
    const html = buildCertificatePrintHtml(
      {
        certificate_code: 'QA-2026-SEC-7K3M9P',
        holder_name: 'Elena <script>alert(1)</script> Popescu',
        course_title_ro: 'Testare de Securitate (OWASP Top 10)',
        course_title_en: 'Applied Security Testing (OWASP Top 10)',
        tier: 'standard',
        hours_invested: 24,
        labs_completed: 12,
        practical_passed_count: 3,
        practical_total_count: 3,
        exam_score_pct: 93,
        skills_ro: ['OWASP Top 10', 'SQLi & XSS'],
        skills_en: ['OWASP Top 10', 'SQLi & XSS'],
        disclaimer_ro: 'Emis de QualiAdept.',
        disclaimer_en: 'Issued by QualiAdept.',
        issued_at: '2026-12-11T10:00:00Z'
      },
      'en'
    )

    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('QA-2026-SEC-7K3M9P')
    expect(html).toContain('24 h')
    expect(html).toContain('93%')
    expect(html).toContain('3 of 3')
    expect(html).toContain('CUI 53430793')
    expect(html).toContain('Founder & Lead QA Architect')
    expect(html).toContain('aria-label="QR Verification Code"')
    expect(html).toContain('<svg')
    expect(html).toContain('https://qualiadept.eu/en/verify.html?id=QA-2026-SEC-7K3M9P')
    expect(html).toContain('Issued by QualiAdept.')
  })
})
