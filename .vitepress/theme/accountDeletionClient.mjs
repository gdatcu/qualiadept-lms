// Google Play sprint item 2 (23 Dec 2026): the signed-in user's account deletion request.
// Server side: supabase/functions/account-deletion-request (checks the Kinde token itself).
// The data is deleted by the owner with public.delete_account_data(sub), see
// scripts/migrations/2026-12-23_account_deletion_requests.sql.
import { SUPABASE_CONFIG } from './supabase.mjs'
import { getFunctionsBaseUrl, getKindeBearerToken } from './certificationClient.mjs'

export const DELETION_EMAIL = 'george@qualiadept.eu'
export const DELETION_FUNCTION = 'account-deletion-request'
export const DELETION_DAYS = 30

export function deletionMailto(lang = 'ro') {
  const subject = lang === 'en' ? 'Delete QualiAdept account' : 'Ștergere cont QualiAdept'
  return `mailto:${DELETION_EMAIL}?subject=${encodeURIComponent(subject)}`
}

// Shown when the server confirms the request without returning its dates
export function localRequest(now = new Date()) {
  const due = new Date(now.getTime() + DELETION_DAYS * 24 * 60 * 60 * 1000)
  return { requested_at: now.toISOString(), due_at: due.toISOString(), status: 'pending' }
}

async function callDeletionFunction(method, body = null) {
  const token = await getKindeBearerToken()
  if (!token) throw new Error('AUTH_REQUIRED')

  const res = await fetch(`${getFunctionsBaseUrl()}/${DELETION_FUNCTION}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${token}`
    },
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

// { request: { requested_at, due_at, status, lang } | null }
export function getAccountDeletionRequest() {
  return callDeletionFunction('GET')
}

export function sendAccountDeletionRequest({ lang = 'ro' } = {}) {
  return callDeletionFunction('POST', { confirm: true, lang: lang === 'en' ? 'en' : 'ro' })
}
