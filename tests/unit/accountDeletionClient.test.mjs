import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  DELETION_FUNCTION,
  deletionMailto,
  localRequest,
  deletionDueAt,
  readCancelToken,
  getAccountDeletionRequest,
  sendAccountDeletionRequest,
  cancelAccountDeletionRequest,
  peekDeletionByToken,
  cancelDeletionByToken
} from '../../.vitepress/theme/accountDeletionClient.mjs'

describe('accountDeletionClient (Google Play sprint item 2, automatic deletion)', () => {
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

  it('local request is due at the start of the day 7 days later (Bucharest) and promises no e-mail', () => {
    const r = localRequest(new Date('2026-12-23T12:00:00Z'))
    expect(r.requested_at).toBe('2026-12-23T12:00:00.000Z')
    expect(r.due_at).toBe('2026-12-29T22:00:00.000Z')
    expect(r.status).toBe('pending')
    expect(r.held).toBe(false)
    expect(r.confirmation_sent).toBe(false)
  })

  it('the due date follows Romanian days and summer time, like the SQL', () => {
    // 23:30 in Bucharest on 24 Dec is still 24 Dec there (21:30 UTC)
    expect(deletionDueAt(new Date('2026-12-24T21:30:00Z')).toISOString()).toBe('2026-12-30T22:00:00.000Z')
    // 00:30 in Bucharest on 25 Dec (22:30 UTC on 24 Dec) is already 25 Dec there
    expect(deletionDueAt(new Date('2026-12-24T22:30:00Z')).toISOString()).toBe('2026-12-31T22:00:00.000Z')
    // Summer time (UTC+3)
    expect(deletionDueAt(new Date('2027-06-10T09:00:00Z')).toISOString()).toBe('2027-06-16T21:00:00.000Z')
    // Across the end of summer time (31 Oct 2027): due at midnight UTC+2
    expect(deletionDueAt(new Date('2027-10-28T09:00:00Z')).toISOString()).toBe('2027-11-03T22:00:00.000Z')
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

  it('cancel while signed in sends the Kinde token and only the action', async () => {
    global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ request: null, cancelled: true }) })
    const res = await cancelAccountDeletionRequest()
    expect(res.cancelled).toBe(true)
    const [, init] = global.fetch.mock.calls[0]
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer kinde-token')
    expect(JSON.parse(init.body)).toEqual({ action: 'cancel' })
  })

  it('the cancel link needs no sign-in: POST with the token, no Kinde token at all', async () => {
    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue(null)
    global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ request: { status: 'pending' }, email: 'a•••••a@x.ro' }) })
    await peekDeletionByToken('tok')
    await cancelDeletionByToken('tok')
    expect(window.__qualiadeptGetAuthToken).not.toHaveBeenCalled()
    const [peek, cancel] = global.fetch.mock.calls.map((c) => c[1])
    for (const init of [peek, cancel]) {
      expect(init.method).toBe('POST')
      expect(init.headers.Authorization).toBeUndefined()
      expect(init.headers.apikey).toBeTruthy()
    }
    expect(JSON.parse(peek.body)).toEqual({ action: 'peek', token: 'tok' })
    expect(JSON.parse(cancel.body)).toEqual({ action: 'cancel', token: 'tok' })
  })

  it('a used link reports 404 with its status', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 404, json: async () => ({ error: 'TOKEN_NOT_VALID' }) })
    await expect(peekDeletionByToken('tok')).rejects.toMatchObject({ message: 'TOKEN_NOT_VALID', status: 404 })
  })

  it('reads the token from ?anuleaza= once and takes it out of the address bar', () => {
    window.history.replaceState(null, '', '/ro/delete-account.html?x=1&anuleaza=abc_DEF-123#top')
    expect(readCancelToken()).toBe('abc_DEF-123')
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/ro/delete-account.html?x=1#top')
    expect(readCancelToken()).toBeNull()
    window.history.replaceState(null, '', '/ro/delete-account.html')
    expect(readCancelToken()).toBeNull()
    expect(window.location.search).toBe('')
    expect(readCancelToken(null)).toBeNull()
  })

  it('refuses without a sign-in and reports server errors', async () => {
    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue(null)
    await expect(getAccountDeletionRequest()).rejects.toThrow('AUTH_REQUIRED')
    await expect(cancelAccountDeletionRequest()).rejects.toThrow('AUTH_REQUIRED')
    expect(global.fetch).not.toHaveBeenCalled()

    window.__qualiadeptGetAuthToken = vi.fn().mockResolvedValue('kinde-token')
    global.fetch.mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: 'INVALID_AUTH_TOKEN' }) })
    await expect(getAccountDeletionRequest()).rejects.toThrow('INVALID_AUTH_TOKEN')
    global.fetch.mockResolvedValue({ ok: false, status: 502, json: async () => { throw new Error('not json') } })
    await expect(getAccountDeletionRequest()).rejects.toMatchObject({ message: 'HTTP_502', status: 502 })
  })
})
