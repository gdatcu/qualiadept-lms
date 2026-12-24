// Google Play sprint item 2 (23 Dec 2026), automatic deletion (24 Dec): the account deletion request.
// Server side: supabase/functions/account-deletion-request (checks the Kinde token itself).
// Due requests are deleted by the daily job in gdatcu/qualiadept-reports, see
// scripts/migrations/2026-12-24_account_deletion_auto.sql.
import { SUPABASE_CONFIG } from './supabase.mjs'
import { getFunctionsBaseUrl, getKindeBearerToken } from './certificationClient.mjs'

export const DELETION_EMAIL = 'george@qualiadept.eu'
export const DELETION_FUNCTION = 'account-deletion-request'
export const DELETION_DAYS = 7
export const CANCEL_PARAM = 'anuleaza'

export function deletionMailto(lang = 'ro') {
  const subject = lang === 'en' ? 'Delete QualiAdept account' : 'Ștergere cont QualiAdept'
  return `mailto:${DELETION_EMAIL}?subject=${encodeURIComponent(subject)}`
}

const TZ = 'Europe/Bucharest'

// Start of the day `days` after `now`, in Romanian time, like account_deletion_due() in the SQL
export function deletionDueAt(now = new Date(), days = DELETION_DAYS) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  )
  const utcMidnight = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + days)
  // Bucharest is 2 or 3 hours ahead: at UTC midnight it shows 02 or 03
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(utcMidnight))
  return new Date(utcMidnight - hour * 60 * 60 * 1000)
}

// Shown when the server confirms the request without returning its dates
export function localRequest(now = new Date()) {
  const due = deletionDueAt(now)
  return { requested_at: now.toISOString(), due_at: due.toISOString(), status: 'pending', held: false, confirmation_sent: false }
}

// The cancel link from the e-mail: read ?anuleaza=<token> once and take it out of the address
// bar at once (history, bookmarks, screenshots). Returns the token or null.
export function readCancelToken(win = typeof window !== 'undefined' ? window : null) {
  if (!win || !win.location) return null
  const url = new URL(win.location.href)
  const token = url.searchParams.get(CANCEL_PARAM)
  if (token === null) return null
  url.searchParams.delete(CANCEL_PARAM)
  try {
    win.history.replaceState(win.history.state, '', url.pathname + url.search + url.hash)
  } catch {
    // An address bar we cannot change is not a reason to lose the request
  }
  return token.trim()
}

async function callDeletionFunction(method, body = null, { signedIn = true } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_CONFIG.anonKey
  }
  if (signedIn) {
    const token = await getKindeBearerToken()
    if (!token) throw new Error('AUTH_REQUIRED')
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${getFunctionsBaseUrl()}/${DELETION_FUNCTION}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `HTTP_${res.status}`)
    err.status = res.status
    throw err
  }
  return data
}

// { request: { requested_at, due_at, status, lang, held, confirmation_sent } | null }
export function getAccountDeletionRequest() {
  return callDeletionFunction('GET')
}

export function sendAccountDeletionRequest({ lang = 'ro' } = {}) {
  return callDeletionFunction('POST', { confirm: true, lang: lang === 'en' ? 'en' : 'ro' })
}

export function cancelAccountDeletionRequest() {
  return callDeletionFunction('POST', { action: 'cancel' })
}

// The cancel link works without signing in: the token is the proof. Both are POST, so opening
// the link (or a mail scanner opening it) never cancels anything.
export function peekDeletionByToken(token) {
  return callDeletionFunction('POST', { action: 'peek', token: String(token || '') }, { signedIn: false })
}

export function cancelDeletionByToken(token) {
  return callDeletionFunction('POST', { action: 'cancel', token: String(token || '') }, { signedIn: false })
}
