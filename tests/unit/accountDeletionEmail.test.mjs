import { describe, it, expect } from 'vitest'
import {
  confirmationEmail,
  cancelUrl,
  formatDay,
  lastCancelDay,
  maskEmail
} from '../../supabase/functions/account-deletion-request/email.ts'

// Automatic account deletion (24 Dec 2026): the confirmation e-mail sent by the function
const REQUESTED = '2026-12-24T11:00:00Z'
const DUE = '2026-12-30T22:00:00Z' // start of 31 Dec in Bucharest
const TOKEN = 'abc_DEF-123abc_DEF-123abc_DEF-123abc_DEF-1'

describe('account deletion e-mail', () => {
  it('dates are Romanian days: the deletion day, and the day before as the last day to cancel', () => {
    expect(formatDay(DUE, 'ro')).toBe('31 decembrie 2026')
    expect(lastCancelDay(DUE, 'ro')).toBe('30 decembrie 2026')
    expect(formatDay(DUE, 'en')).toBe('31 December 2026')
    expect(lastCancelDay(DUE, 'en')).toBe('30 December 2026')
  })

  it('the cancel link opens the page in the language of the request', () => {
    expect(cancelUrl('ro', TOKEN)).toBe(`https://qualiadept.eu/ro/delete-account.html?anuleaza=${TOKEN}`)
    expect(cancelUrl('en', 'a b')).toBe('https://qualiadept.eu/en/delete-account.html?anuleaza=a%20b')
  })

  it('Romanian e-mail: subject, dates, cancel link, operator; text and HTML say the same', () => {
    const m = confirmationEmail({ lang: 'ro', requestedAt: REQUESTED, dueAt: DUE, token: TOKEN })
    expect(m.subject).toBe('Am primit cererea de ștergere a contului')
    for (const part of [m.text, m.html]) {
      expect(part).toContain('24 decembrie 2026')
      expect(part).toContain('31 decembrie 2026')
      expect(part).toContain('30 decembrie 2026, inclusiv')
      expect(part).toContain(`https://qualiadept.eu/ro/delete-account.html?anuleaza=${TOKEN}`)
      expect(part).toContain('https://qualiadept.eu/ro/certificates.html')
      expect(part).toContain('DATCU GEORGE-CRISTIAN PFA, CUI 53430793')
    }
    expect(m.html).toContain('>Anulează cererea</a>')
    expect(m.html).toContain('<html lang="ro">')
    expect(m.html).not.toMatch(/<img|<script|https?:\/\/(?!qualiadept\.eu)/)
  })

  it('English e-mail, and any other language falls back to Romanian', () => {
    const m = confirmationEmail({ lang: 'en', requestedAt: REQUESTED, dueAt: DUE, token: TOKEN })
    expect(m.subject).toBe('We received your account deletion request')
    expect(m.text).toContain('On 24 December 2026 we received')
    expect(m.text).toContain('until 30 December 2026, inclusive')
    expect(m.html).toContain('>Cancel the request</a>')
    expect(confirmationEmail({ lang: 'de', requestedAt: REQUESTED, dueAt: DUE, token: TOKEN }).subject)
      .toBe('Am primit cererea de ștergere a contului')
  })

  it('escapes what goes into the HTML', () => {
    const m = confirmationEmail({ lang: 'ro', requestedAt: REQUESTED, dueAt: DUE, token: '"><x' })
    expect(m.html).not.toContain('"><x')
    expect(m.html).toContain('anuleaza=%22%3E%3Cx')
  })

  it('masks the e-mail shown on the cancel-link page', () => {
    expect(maskEmail('student@example.com')).toBe('s•••••t@example.com')
    expect(maskEmail('ab@x.ro')).toBe('a•••••@x.ro')
    expect(maskEmail('a@x.ro')).toBe('a•••••@x.ro')
    expect(maskEmail(null)).toBeNull()
    expect(maskEmail('no-at-sign')).toBeNull()
    expect(maskEmail('@x.ro')).toBeNull()
  })
})
