import { describe, it, expect, vi } from 'vitest'
import { parseAllowedCourses, getPremiumSlug, getCourseAccessCodes, hasPremiumAccess } from '../../.vitepress/theme/courseAccess.mjs'
import { handleRouteGuard } from '../../.vitepress/theme/utils.mjs'

const TS_LESSON = '/ro/sessions/premium/typescript-playwright/session-1'
const TS_SYLLABUS = '/ro/sessions/premium/typescript-playwright/syllabus'

describe('parseAllowedCourses', () => {
    it('splits on comma, space, semicolon and pipe, lowercases, drops empties', () => {
        expect(parseAllowedCourses(' TS, qa_manual;agentic | x  ')).toEqual(['ts', 'qa_manual', 'agentic', 'x'])
    })
    it('handles empty / null / arrays', () => {
        expect(parseAllowedCourses('')).toEqual([])
        expect(parseAllowedCourses(null)).toEqual([])
        expect(parseAllowedCourses(['TS', 'Agentic'])).toEqual(['ts', 'agentic'])
    })
})

describe('getPremiumSlug', () => {
    it('extracts the course slug from premium routes (with or without .html)', () => {
        expect(getPremiumSlug(TS_LESSON)).toBe('typescript-playwright')
        expect(getPremiumSlug('/en/sessions/premium/typescript-playwright.html')).toBe('typescript-playwright')
    })
    it('returns null for non-premium routes', () => {
        expect(getPremiumSlug('/ro/sessions/python-for-testing/session-1')).toBeNull()
    })
})

describe('hasPremiumAccess — exact match per course', () => {
    it('grants TS & Playwright for its legacy codes', () => {
        expect(hasPremiumAccess('ts', TS_LESSON)).toBe(true)
        expect(hasPremiumAccess('ts,qa_manual', TS_LESSON)).toBe(true)
        expect(hasPremiumAccess('TS_PREMIUM', TS_LESSON)).toBe(true)
    })
    it('REGRESSION: codes that merely contain "ts" no longer unlock TS & Playwright', () => {
        for (const code of ['agents', 'agentic-kit', 'tests', 'pts', 'ts-old']) {
            expect(hasPremiumAccess(code, TS_LESSON)).toBe(false)
        }
    })
    it('fails closed for unknown premium courses, even for TS owners', () => {
        expect(hasPremiumAccess('ts', '/ro/sessions/premium/curs-nou/session-1')).toBe(false)
    })
    it('fails closed for courses without accessCodes', () => {
        const catalog = [{ slug: 'fara-coduri', isPro: true }]
        expect(getCourseAccessCodes('fara-coduri', catalog)).toEqual([])
        expect(hasPremiumAccess('ts', '/ro/sessions/premium/fara-coduri/session-1', catalog)).toBe(false)
    })
    it('uses each course\'s own codes', () => {
        const catalog = [{ slug: 'agentic-product-engineering', isPro: true, accessCodes: ['agentic'] }]
        const path = '/ro/sessions/premium/agentic-product-engineering/m4'
        expect(hasPremiumAccess('agentic', path, catalog)).toBe(true)
        expect(hasPremiumAccess('ts', path, catalog)).toBe(false)
    })
})

describe('handleRouteGuard uses exact per-course access', () => {
    it('Faza 1: does not block client-side on a near-miss code; the server checks access exactly', async () => {
        // hasPremiumAccess('agents', TS_LESSON) stays false (exact match, tested above), but the lesson body
        // is only served by premium-content after its own exact check, so the guard lets signed-in users through.
        expect(hasPremiumAccess('agents', TS_LESSON)).toBe(false)
        const toast = vi.fn()
        const result = await handleRouteGuard({ to: TS_LESSON, isAuth: true, cursuriPermise: 'agents', pathname: '/ro/', showToastFn: toast })
        expect(result).toBe(true)
        expect(toast).not.toHaveBeenCalled()
    })
    it('allows the premium lesson for a real TS owner', async () => {
        expect(await handleRouteGuard({ to: TS_LESSON, isAuth: true, cursuriPermise: 'ts', pathname: '/ro/' })).toBe(true)
    })
    it('keeps the premium syllabus public', async () => {
        expect(await handleRouteGuard({ to: TS_SYLLABUS, isAuth: true, cursuriPermise: '', pathname: '/ro/' })).toBe(true)
    })
})
