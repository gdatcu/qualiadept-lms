import { SUPABASE_CONFIG } from './supabase.mjs'

/**
 * P1-2 — anonymous sign-up funnel measurement.
 *
 * Writes one row per event to the insert-only Supabase table `public.signup_events`.
 * Privacy: no user id, email, IP or device identifier is sent, and nothing is stored in the browser.
 * The button that started a sign-up travels through Kinde's own `app_state` round-trip.
 * Skipped on localhost, in automated browsers (E2E tests) and when Do Not Track / GPC is on.
 * Never throws and never blocks navigation.
 */

export const FUNNEL_EVENTS = Object.freeze([
    'signup_click',
    'signup_completed',
    'first_lesson_completed',
    'exam_started'
])

/** Query parameter carrying the sign-up button name, e.g. /ro/auth?mode=register&src=header */
export const SIGNUP_SOURCE_PARAM = 'src'

/** Key used inside Kinde `app_state` to remember which button started the sign-up. */
export const KINDE_SOURCE_KEY = 'qa_signup_source'

const SOURCE_RE = /^[a-z0-9_]{1,40}$/
const PAGE_RE = /^\/(ro|en)(\/|$)/

/** Lowercase, hyphens to underscores; returns null for anything outside [a-z0-9_]{1,40}. */
export function normalizeSource(source) {
    if (source === null || source === undefined) return null
    const s = String(source).trim().toLowerCase().replace(/-/g, '_')
    return SOURCE_RE.test(s) ? s : null
}

/** Path only (no query, hash or host), must start with /ro or /en, max 200 chars. */
export function sanitizePage(path) {
    if (!path) return null
    let p = String(path)
    if (/^https?:\/\//i.test(p)) {
        try {
            p = new URL(p).pathname
        } catch {
            return null
        }
    }
    p = p.split(/[?#]/)[0]
    if (!PAGE_RE.test(p)) return null
    return p.slice(0, 200)
}

export function langFromPath(path) {
    const p = sanitizePage(path) || ''
    return p === '/en' || p.startsWith('/en/') ? 'en' : 'ro'
}

/** Reads the sign-up button name from a route like /ro/auth?mode=register&src=header; 'direct' if absent. */
export function getSignupSource(to = '') {
    const m = String(to || '').match(/[?&]src=([^&#]*)/)
    if (!m) return 'direct'
    let raw = m[1]
    try {
        raw = decodeURIComponent(raw)
    } catch {
        return 'direct'
    }
    return normalizeSource(raw) || 'direct'
}

/** Appends &src=<source> (or ?src=) to an auth route. */
export function withSignupSource(target, source) {
    const s = normalizeSource(source)
    if (!s) return target
    const sep = String(target).includes('?') ? '&' : '?'
    return `${target}${sep}${SIGNUP_SOURCE_PARAM}=${s}`
}

function isNativeApp(win) {
    try {
        return Boolean(win?.Capacitor?.isNativePlatform?.())
    } catch {
        return false
    }
}

export function isTrackingAllowed(win = typeof window !== 'undefined' ? window : undefined) {
    if (!win || !win.location) return false
    const nav = win.navigator || {}
    if (nav.webdriver) return false
    if (nav.globalPrivacyControl === true) return false
    const dnt = nav.doNotTrack || win.doNotTrack || nav.msDoNotTrack
    if (dnt === '1' || dnt === 'yes') return false
    if (isNativeApp(win)) return true // the Android WebView is served from https://localhost
    const host = String(win.location.hostname || '')
    if (!host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.local')) return false
    return true
}

/** Builds the exact row sent to Supabase, or null when the event name is unknown. */
export function buildEventPayload(event, details = {}, win = typeof window !== 'undefined' ? window : undefined) {
    if (!FUNNEL_EVENTS.includes(event)) return null
    const page = sanitizePage(details.page || win?.location?.pathname)
    const lang = details.lang === 'en' || details.lang === 'ro' ? details.lang : langFromPath(page)
    return {
        event,
        source: normalizeSource(details.source),
        page,
        lang,
        platform: isNativeApp(win) ? 'android' : 'web'
    }
}

/**
 * Records a funnel event. Returns true when a request was sent.
 * @param {string} event one of FUNNEL_EVENTS
 * @param {{source?: string, page?: string, lang?: 'ro'|'en'}} details
 * @param {{win?: object, fetchImpl?: Function}} deps injectable for tests
 */
export function trackEvent(event, details = {}, { win = typeof window !== 'undefined' ? window : undefined, fetchImpl } = {}) {
    try {
        if (!isTrackingAllowed(win)) return false
        const payload = buildEventPayload(event, details, win)
        if (!payload) return false
        const doFetch = fetchImpl || (typeof win.fetch === 'function' ? win.fetch.bind(win) : null)
        if (!doFetch || !SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return false
        const request = doFetch(`${SUPABASE_CONFIG.url}/rest/v1/signup_events`, {
            method: 'POST',
            keepalive: true,
            headers: {
                apikey: SUPABASE_CONFIG.anonKey,
                Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
                'Content-Type': 'application/json',
                Prefer: 'return=minimal'
            },
            body: JSON.stringify(payload)
        })
        if (request && typeof request.catch === 'function') request.catch(() => {})
        return true
    } catch {
        return false
    }
}
