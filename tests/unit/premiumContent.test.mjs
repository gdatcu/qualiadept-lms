import { describe, it, expect, vi } from 'vitest'
import {
  premiumPdfFromHref,
  premiumFunctionUrl,
  fetchPremiumLesson,
  fetchPremiumFileUrl,
  waitForAuthToken
} from '../../.vitepress/theme/premiumContent.mjs'

function fakeFetch(status, body) {
  return vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json: async () => body }))
}

describe('Faza 1 — premiumContent client', () => {
  it('recognises premium PDF links (relative, absolute, with query) and nothing else', () => {
    expect(premiumPdfFromHref('/pdfs/sessions/premium/typescript-playwright/session-3.pdf'))
      .toEqual({ course: 'typescript-playwright', file: 'session-3.pdf' })
    expect(premiumPdfFromHref('https://qualiadept.eu/pdfs/sessions/premium/typescript-playwright/Session-12-PPT-en.pdf?x=1'))
      .toEqual({ course: 'typescript-playwright', file: 'session-12-ppt-en.pdf' })
    expect(premiumPdfFromHref('/pdfs/sessions/it-made-easy/session-1.pdf')).toBeNull()
    expect(premiumPdfFromHref('/pdfs/sessions/premium/../secret.pdf')).toBeNull()
    expect(premiumPdfFromHref('')).toBeNull()
    expect(premiumPdfFromHref(null)).toBeNull()
  })

  it('calls the premium-content function with the Bearer token and the lesson address', async () => {
    const f = fakeFetch(200, { html: '<h2 id="a">A</h2>' })
    const r = await fetchPremiumLesson({ course: 'typescript-playwright', lang: 'en', lesson: 'session-3', token: 'tok', fetchImpl: f })
    expect(r).toEqual({ ok: true, status: 200, html: '<h2 id="a">A</h2>' })
    const [url, init] = f.mock.calls[0]
    expect(url).toBe(premiumFunctionUrl())
    expect(url.endsWith('/functions/v1/premium-content')).toBe(true)
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer tok')
    expect(JSON.parse(init.body)).toEqual({ course: 'typescript-playwright', lang: 'en', lesson: 'session-3' })
  })

  it('maps server answers to states and never calls the server without a token', async () => {
    expect((await fetchPremiumLesson({ course: 'c', lang: 'ro', lesson: 's', token: 't', fetchImpl: fakeFetch(403, { error: 'NOT_ENTITLED' }) })).status).toBe(403)
    expect((await fetchPremiumLesson({ course: 'c', lang: 'ro', lesson: 's', token: 't', fetchImpl: fakeFetch(404, {}) })).status).toBe(404)
    expect((await fetchPremiumLesson({ course: 'c', lang: 'ro', lesson: 's', token: 't', fetchImpl: fakeFetch(200, {}) })).status).toBe(502)
    const offline = vi.fn(async () => { throw new Error('offline') })
    expect((await fetchPremiumLesson({ course: 'c', lang: 'ro', lesson: 's', token: 't', fetchImpl: offline })).status).toBe(0)
    const never = fakeFetch(200, { html: 'x' })
    expect((await fetchPremiumLesson({ course: 'c', lang: 'ro', lesson: 's', token: null, fetchImpl: never })).status).toBe(401)
    expect(never).not.toHaveBeenCalled()
    expect((await fetchPremiumLesson({ course: '../x', lang: 'ro', lesson: 's', token: 't', fetchImpl: never })).status).toBe(400)
  })

  it('only accepts signed storage links for PDFs', async () => {
    const good = 'https://uibnmpubdszfpuydefkg.supabase.co/storage/v1/object/sign/premium-lessons/typescript-playwright/pdf/session-3.pdf?token=abc'
    expect(await fetchPremiumFileUrl({ course: 'typescript-playwright', file: 'session-3.pdf', token: 't', fetchImpl: fakeFetch(200, { url: good }) }))
      .toEqual({ ok: true, status: 200, url: good })
    expect((await fetchPremiumFileUrl({ course: 'typescript-playwright', file: 'session-3.pdf', token: 't', fetchImpl: fakeFetch(200, { url: 'javascript:alert(1)' }) })).ok).toBe(false)
    expect((await fetchPremiumFileUrl({ course: 'typescript-playwright', file: 'x.exe', token: 't', fetchImpl: fakeFetch(200, { url: good }) })).status).toBe(400)
  })

  it('waits for the Kinde client and returns its token, or null for guests / no client', async () => {
    const win = {}
    setTimeout(() => { win.__qualiadeptGetAuthToken = async () => 'id-token' }, 20)
    expect(await waitForAuthToken({ win, intervalMs: 5, timeoutMs: 1000 })).toBe('id-token')
    expect(await waitForAuthToken({ win: { __qualiadeptGetAuthToken: async () => null } })).toBeNull()
    expect(await waitForAuthToken({ win: { __qualiadeptGetAuthToken: async () => { throw new Error('x') } } })).toBeNull()
    expect(await waitForAuthToken({ win: {}, intervalMs: 5, timeoutMs: 30 })).toBeNull()
  })
})
