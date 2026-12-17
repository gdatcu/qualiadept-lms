import { describe, it, expect, vi } from 'vitest'
import {
    FUNNEL_EVENTS,
    KINDE_SOURCE_KEY,
    buildEventPayload,
    getSignupSource,
    isTrackingAllowed,
    langFromPath,
    normalizeSource,
    sanitizePage,
    trackEvent,
    withSignupSource
} from '../../.vitepress/theme/analytics.mjs'

const makeWin = (overrides = {}) => ({
    location: { hostname: 'qualiadept.eu', pathname: '/ro/sessions/masterclass-qa-manual/session-1.html' },
    navigator: {},
    ...overrides
})

describe('analytics — P1-2 sign-up funnel', () => {
    it('sends one insert-only POST to signup_events with no personal data', () => {
        const fetchImpl = vi.fn(() => Promise.resolve({ ok: true }))
        const sent = trackEvent('signup_click', { source: 'header' }, { win: makeWin(), fetchImpl })

        expect(sent).toBe(true)
        expect(fetchImpl).toHaveBeenCalledTimes(1)
        const [url, init] = fetchImpl.mock.calls[0]
        expect(url).toMatch(/\/rest\/v1\/signup_events$/)
        expect(init.method).toBe('POST')
        expect(init.keepalive).toBe(true)
        expect(init.headers.Prefer).toBe('return=minimal')
        expect(JSON.parse(init.body)).toEqual({
            event: 'signup_click',
            source: 'header',
            page: '/ro/sessions/masterclass-qa-manual/session-1.html',
            lang: 'ro',
            platform: 'web'
        })
    })

    it('skips localhost, automated browsers, Do Not Track and Global Privacy Control', () => {
        expect(isTrackingAllowed(makeWin({ location: { hostname: 'localhost', pathname: '/ro/' } }))).toBe(false)
        expect(isTrackingAllowed(makeWin({ location: { hostname: '127.0.0.1', pathname: '/ro/' } }))).toBe(false)
        expect(isTrackingAllowed(makeWin({ navigator: { webdriver: true } }))).toBe(false)
        expect(isTrackingAllowed(makeWin({ navigator: { doNotTrack: '1' } }))).toBe(false)
        expect(isTrackingAllowed(makeWin({ navigator: { globalPrivacyControl: true } }))).toBe(false)
        expect(isTrackingAllowed(null)).toBe(false)
        expect(isTrackingAllowed(makeWin())).toBe(true)

        const fetchImpl = vi.fn()
        expect(trackEvent('signup_click', {}, { win: makeWin({ navigator: { webdriver: true } }), fetchImpl })).toBe(false)
        expect(fetchImpl).not.toHaveBeenCalled()
    })

    it('tracks inside the Android app, whose WebView is served from localhost', () => {
        const win = makeWin({
            location: { hostname: 'localhost', pathname: '/en/' },
            Capacitor: { isNativePlatform: () => true }
        })
        expect(isTrackingAllowed(win)).toBe(true)
        expect(buildEventPayload('exam_started', {}, win)).toEqual({
            event: 'exam_started',
            source: null,
            page: '/en/',
            lang: 'en',
            platform: 'android'
        })
    })

    it('rejects unknown events and never throws, even when the network fails', async () => {
        const failing = vi.fn(() => Promise.reject(new Error('offline')))
        expect(trackEvent('hack', {}, { win: makeWin(), fetchImpl: failing })).toBe(false)
        expect(failing).not.toHaveBeenCalled()

        expect(trackEvent('signup_completed', { source: 'header' }, { win: makeWin(), fetchImpl: failing })).toBe(true)
        await Promise.resolve()

        const throwing = vi.fn(() => { throw new Error('boom') })
        expect(trackEvent('signup_click', {}, { win: makeWin(), fetchImpl: throwing })).toBe(false)
    })

    it('keeps only safe page paths and button names', () => {
        expect(sanitizePage('https://qualiadept.eu/en/certificates.html?x=1#top')).toBe('/en/certificates.html')
        expect(sanitizePage('/ro/')).toBe('/ro/')
        expect(sanitizePage('/admin')).toBeNull()
        expect(sanitizePage('https://evil.example/steal')).toBeNull()
        expect(sanitizePage('')).toBeNull()
        expect(sanitizePage('/ro/' + 'a'.repeat(300)).length).toBe(200)

        expect(normalizeSource('Lesson-Header')).toBe('lesson_header')
        expect(normalizeSource('<script>')).toBeNull()
        expect(normalizeSource('')).toBeNull()
        expect(normalizeSource(undefined)).toBeNull()

        expect(langFromPath('/en/verify.html')).toBe('en')
        expect(langFromPath('/ro/')).toBe('ro')
        expect(langFromPath('/other')).toBe('ro')

        expect(buildEventPayload('signup_click', { page: '/admin', lang: 'xx' }, makeWin())).toMatchObject({ page: null, lang: 'ro' })
    })

    it('reads and appends the src parameter of auth routes', () => {
        expect(getSignupSource('/ro/auth?mode=register&src=header')).toBe('header')
        expect(getSignupSource('/en/auth.html?src=istqb-simulator&mode=register')).toBe('istqb_simulator')
        expect(getSignupSource('/ro/auth?mode=register')).toBe('direct')
        expect(getSignupSource('/ro/auth?mode=register&src=%E0%A4%A')).toBe('direct')
        expect(getSignupSource('/ro/auth?mode=register&src=../../x')).toBe('direct')

        expect(withSignupSource('/ro/auth?mode=register', 'home_hero')).toBe('/ro/auth?mode=register&src=home_hero')
        expect(withSignupSource('/en/auth', 'header')).toBe('/en/auth?src=header')
        expect(withSignupSource('/en/auth', '!!')).toBe('/en/auth')
    })

    it('exposes the four funnel events and the Kinde app_state key', () => {
        expect(FUNNEL_EVENTS).toEqual(['signup_click', 'signup_completed', 'first_lesson_completed', 'exam_started'])
        expect(KINDE_SOURCE_KEY).toBe('qa_signup_source')
    })
})
