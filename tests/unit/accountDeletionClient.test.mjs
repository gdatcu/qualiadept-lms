import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  DELETION_FUNCTION,
  deletionMailto,
  localRequest,
  getAccountDeletionRequest,
  sendAccountDeletionRequest
} from '../../.vitepress/theme/accountDeletionClient.mjs'

describe('accountDeletionClient (Google Play sprint item 2)', () => {
  beforeEach(() => {
    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue('kinde-token')
    global.fetch = vi.fn()
  })

  afterEach(() => {
    delete window.__qualiadeptGetAuthToken
  })

  it('builds the e-mail fallback in each language', () => {
    expect(deletionMailto('ro')).toBe('mailto:george@qualiadept.eu?subject=' + encodeURIComponent('Ștergere cont QualiAdept'))
    expect(deletionMailto('en')).toBe('mailto:george@qualiadept.eu?subject=' + encodeURIComponent('Delete QualiAdept account'))
  })

  it('local request is due 30 days later', () => {
    const r = localRequest(new Date('2026-12-23T12:00:00Z'))
    expect(r.requested_at).toBe('2026-12-23T12:00:00.000Z')
    expect(r.due_at).toBe('2027-01-22T12:00:00.000Z')
    expect(r.status).toBe('pending')
  })

  it('sends the Kinde token and only confirm + lang in the body', async () => {
    global.fetch.mockResolvedValue({ ok: true, status: 201, json: async () => ({ request: { status: 'pending' } }) })
    const res = await sendAccountDeletionRequest({ lang: 'en' })
    expect(res.request.status).toBe('pending')
    const [url, init] = global.fetch.mock.calls[0]
    expect(url.endsWith(`/functions/v1/${DELETION_FUNCTION}`)).toBe(true)
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer kinde-token')
    expect(JSON.parse(init.body)).toEqual({ confirm: true, lang: 'en' })
  })

  it('any other language is sent as ro; GET has no body', async () => {
    global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ request: null }) })
    await sendAccountDeletionRequest({ lang: 'de' })
    expect(JSON.parse(global.fetch.mock.calls[0][1].body).lang).toBe('ro')
    await getAccountDeletionRequest()
    expect(global.fetch.mock.calls[1][1].method).toBe('GET')
    expect(global.fetch.mock.calls[1][1].body).toBeUndefined()
  })

  it('refuses without a sign-in and reports server errors', async () => {
    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue(null)
    await expect(getAccountDeletionRequest()).rejects.toThrow('AUTH_REQUIRED')
    expect(global.fetch).not.toHaveBeenCalled()

    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue('kinde-token')
    global.fetch.mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: 'INVALID_AUTH_TOKEN' }) })
    await expect(getAccountDeletionRequest()).rejects.toThrow('INVALID_AUTH_TOKEN')
    global.fetch.mockResolvedValue({ ok: false, status: 502, json: async () => { throw new Error('not json') } })
    await expect(getAccountDeletionRequest()).rejects.toMatchObject({ message: 'HTTP_502', status: 502 })
  })
})
