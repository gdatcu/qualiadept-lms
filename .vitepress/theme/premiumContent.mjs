// Faza 1 — client for the premium-content server function.
// The paid part of a premium lesson is never shipped with the site: it is fetched here,
// after the server has verified the Kinde token and the user's entitlement.
import { SUPABASE_CONFIG } from './supabase.mjs'

export const PREMIUM_FUNCTION_PATH = '/functions/v1/premium-content'
const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/
const PDF_FILE = /^[a-z0-9][a-z0-9._-]{0,120}\.pdf$/
const PDF_HREF = /\/pdfs\/sessions\/premium\/([a-z0-9][a-z0-9-]{0,80})\/([a-z0-9][a-z0-9._-]{0,120}\.pdf)(?:[?#].*)?$/i

function baseUrl(base = SUPABASE_CONFIG.url) {
  return String(base || '').replace(/\/+$/, '')
}

export function premiumFunctionUrl(base) {
  return `${baseUrl(base)}${PREMIUM_FUNCTION_PATH}`
}

/** "/pdfs/sessions/premium/<course>/<file>.pdf" (relative or absolute) -> { course, file } */
export function premiumPdfFromHref(href) {
  if (typeof href !== 'string' || !href.trim()) return null
  const m = href.trim().match(PDF_HREF)
  return m ? { course: m[1].toLowerCase(), file: m[2].toLowerCase() } : null
}

/** Waits until the Kinde client is ready, then returns the ID token (or null for guests). */
export async function waitForAuthToken({
  timeoutMs = 8000,
  intervalMs = 150,
  win = typeof window !== 'undefined' ? window : undefined
} = {}) {
  if (!win) return null
  const started = Date.now()
  while (typeof win.__qualiadeptGetAuthToken !== 'function') {
    if (Date.now() - started >= timeoutMs) return null
    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }
  try {
    return (await win.__qualiadeptGetAuthToken()) || null
  } catch {
    return null
  }
}

async function callPremium(payload, token, fetchImpl) {
  const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null)
  if (!doFetch || !token) return { ok: false, status: 401, data: null }
  let res
  try {
    res = await doFetch(premiumFunctionUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })
  } catch {
    return { ok: false, status: 0, data: null }
  }
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  return { ok: Boolean(res.ok), status: res.status, data }
}

/** -> { ok: true, html } | { ok: false, status } (401 login, 403 not bought, 404 missing, 0 offline) */
export async function fetchPremiumLesson({ course, lang, lesson, token, fetchImpl } = {}) {
  if (!SLUG.test(course || '') || !SLUG.test(lesson || '')) return { ok: false, status: 400 }
  const r = await callPremium({ course, lang: lang === 'en' ? 'en' : 'ro', lesson }, token, fetchImpl)
  if (r.ok && typeof r.data?.html === 'string') return { ok: true, status: 200, html: r.data.html }
  return { ok: false, status: r.ok ? 502 : r.status }
}

/** -> { ok: true, url } (signed, short-lived) | { ok: false, status } */
export async function fetchPremiumFileUrl({ course, file, token, fetchImpl } = {}) {
  if (!SLUG.test(course || '') || !PDF_FILE.test(file || '')) return { ok: false, status: 400 }
  const r = await callPremium({ course, file }, token, fetchImpl)
  const url = r.data?.url
  if (r.ok && typeof url === 'string' && /^https:\/\//.test(url) && url.includes('/storage/v1/object/sign/')) {
    return { ok: true, status: 200, url }
  }
  return { ok: false, status: r.ok ? 502 : r.status }
}
