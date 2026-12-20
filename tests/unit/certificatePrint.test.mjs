import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { openPrintableCertificate } from '../../.vitepress/theme/certificatePdf.mjs'

const cert = {
  certificate_code: 'QA-2026-SEC-7K3M9P',
  holder_name: 'Elena Popescu',
  course_title_ro: 'Testare de Securitate (OWASP Top 10)',
  course_title_en: 'Applied Security Testing (OWASP Top 10)',
  hours_invested: 24,
  exam_score_pct: 93,
  skills_ro: ['OWASP Top 10'],
  skills_en: ['OWASP Top 10'],
  issued_at: '2026-12-11T10:00:00Z'
}

// P1-7 (20 Dec 2026): "Print / Save PDF" used window.open(..., 'noopener'), which returns null,
// so the certificate was never printed. It now prints from a hidden frame on the same page.
describe('Layer 2 — Certificate print button (P1-7)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = ''
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('prints from a hidden frame on the page, without opening a pop-up', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    expect(openPrintableCertificate(cert, 'ro')).toBe(true)
    expect(open).not.toHaveBeenCalled()

    const frames = document.querySelectorAll('iframe[data-qa-print-frame]')
    expect(frames.length).toBe(1)
    const frame = frames[0]
    expect(frame.getAttribute('aria-hidden')).toBe('true')
    expect(frame.getAttribute('srcdoc')).toContain('QA-2026-SEC-7K3M9P')
    expect(frame.getAttribute('srcdoc')).toContain('Elena Popescu')

    const print = vi.fn()
    frame.contentWindow.print = print
    frame.dispatchEvent(new Event('load'))
    vi.advanceTimersByTime(300)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('a second click replaces the old frame instead of adding another one', () => {
    openPrintableCertificate(cert, 'ro')
    openPrintableCertificate(cert, 'en')
    const frames = document.querySelectorAll('iframe[data-qa-print-frame]')
    expect(frames.length).toBe(1)
    expect(frames[0].getAttribute('srcdoc')).toContain('Applied Security Testing')
  })

  it('does nothing without a certificate', () => {
    expect(openPrintableCertificate(null, 'ro')).toBe(false)
    expect(document.querySelectorAll('iframe[data-qa-print-frame]').length).toBe(0)
  })
})
