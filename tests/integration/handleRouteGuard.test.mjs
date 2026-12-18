import { describe, it, expect, vi } from 'vitest'
import { handleRouteGuard, getAuthLang, kindeAuthOptions } from '../../.vitepress/theme/utils.mjs'

describe('handleRouteGuard Integration Test', () => {
    it('redirects unauthenticated user to login when accessing auth route', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        const result = await handleRouteGuard({
            to: '/ro/auth',
            isAuth: false,
            kindeClient: mockKinde
        })
        expect(result).toBe(false)
        expect(mockKinde.login).toHaveBeenCalled()
        expect(mockKinde.register).not.toHaveBeenCalled()
    })

    it('redirects unauthenticated user directly to register when accessing auth route with mode=register', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        const result = await handleRouteGuard({
            to: '/ro/auth?mode=register',
            isAuth: false,
            kindeClient: mockKinde
        })
        expect(result).toBe(false)
        expect(mockKinde.register).toHaveBeenCalled()
        expect(mockKinde.login).not.toHaveBeenCalled()
    })

    it('triggers logout for authenticated user when accessing auth route', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        const result = await handleRouteGuard({
            to: '/ro/auth',
            isAuth: true,
            kindeClient: mockKinde
        })
        expect(result).toBe(false)
        expect(mockKinde.logout).toHaveBeenCalled()
    })

    it('never disconnects authenticated user when accessing register route and shows confirmation toast', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        const mockToast = vi.fn()
        const result = await handleRouteGuard({
            to: '/ro/auth?mode=register',
            isAuth: true,
            pathname: '/ro/',
            kindeClient: mockKinde,
            showToastFn: mockToast
        })
        expect(result).toBe(false)
        expect(mockKinde.logout).not.toHaveBeenCalled()
        expect(mockToast).toHaveBeenCalledWith(expect.stringContaining('autentificat'), 'success')
    })

    it('allows unauthenticated users to preview premium syllabus in RO and EN without redirecting to login', async () => {
        const mockKinde = { login: vi.fn() }
        const resRo = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/syllabus',
            isAuth: false,
            kindeClient: mockKinde
        })
        const resEn = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/syllabus',
            isAuth: false,
            kindeClient: mockKinde
        })
        expect(resRo).toBe(true)
        expect(resEn).toBe(true)
        expect(mockKinde.login).not.toHaveBeenCalled()
    })

    it('P1-7: sends unauthenticated user opening a premium lesson to free sign-up (src=premium_gate), not login', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn() }
        const result = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/session-1',
            isAuth: false,
            pathname: '/ro/sessions/premium/typescript-playwright/syllabus',
            kindeClient: mockKinde
        })
        expect(result).toBe(false)
        expect(mockKinde.register).toHaveBeenCalledWith({
            authUrlParams: { lang: 'ro' },
            app_state: { qa_signup_source: 'premium_gate' }
        })
        expect(mockKinde.login).not.toHaveBeenCalled()
    })

    it('P1-7: falls back to login for premium lessons if the client has no register()', async () => {
        const mockKinde = { login: vi.fn() }
        const result = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/session-1',
            isAuth: false,
            kindeClient: mockKinde
        })
        expect(result).toBe(false)
        expect(mockKinde.login).toHaveBeenCalledWith({ authUrlParams: { lang: 'ro' } })
    })

    it('P1-7: the syllabus of any premium course stays public for guests and signed-in non-buyers', async () => {
        const mockKinde = { login: vi.fn(), register: vi.fn() }
        const mockToast = vi.fn()
        const syllabi = [
            '/ro/sessions/premium/future-course/syllabus',
            '/en/sessions/premium/future-course/syllabus.html',
            '/ro/sessions/premium/future-course/syllabus?src=catalog'
        ]
        for (const to of syllabi) {
            expect(await handleRouteGuard({ to, isAuth: false, pathname: '/ro/', kindeClient: mockKinde })).toBe(true)
            expect(await handleRouteGuard({ to, isAuth: true, cursuriPermise: 'qa_manual', pathname: '/ro/', kindeClient: mockKinde, showToastFn: mockToast })).toBe(true)
        }
        expect(mockKinde.register).not.toHaveBeenCalled()
        expect(mockKinde.login).not.toHaveBeenCalled()
        expect(mockToast).not.toHaveBeenCalled()
    })

    it('allows authenticated users without ts permission to view premium syllabus in RO and EN', async () => {
        const mockToast = vi.fn()
        const resRo = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/syllabus',
            isAuth: true,
            cursuriPermise: 'qa_manual',
            pathname: '/ro/',
            showToastFn: mockToast
        })
        const resEn = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/syllabus',
            isAuth: true,
            cursuriPermise: 'qa_manual',
            pathname: '/en/',
            showToastFn: mockToast
        })
        expect(resRo).toBe(true)
        expect(resEn).toBe(true)
        expect(mockToast).not.toHaveBeenCalled()
    })

    it('blocks access to other premium files like session-1 if user has no permission', async () => {
        const mockToast = vi.fn()
        const result = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/session-1',
            isAuth: true,
            cursuriPermise: 'qa_manual',
            pathname: '/ro/',
            showToastFn: mockToast
        })
        expect(result).toBe(false)
        expect(mockToast).toHaveBeenCalledWith('Acces Interzis! Nu ai achiziționat acest modul.', 'error')
    })

    it('blocks access and displays English error toast when accessing paid lesson under /en/ route', async () => {
        const mockToast = vi.fn()
        const result = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/session-2',
            isAuth: true,
            cursuriPermise: 'qa_manual',
            pathname: '/en/',
            showToastFn: mockToast
        })
        expect(result).toBe(false)
        expect(mockToast).toHaveBeenCalledWith('Access Denied! Module not purchased.', 'error')
    })

    it('blocks access to English premium session-1 if user has no permission', async () => {
        const mockToast = vi.fn()
        const result = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/session-1',
            isAuth: true,
            cursuriPermise: 'qa_manual',
            pathname: '/en/',
            showToastFn: mockToast
        })
        expect(result).toBe(false)
        expect(mockToast).toHaveBeenCalledWith('Access Denied! Module not purchased.', 'error')
    })

    it('allows access to premium route if user has ts permission', async () => {
        const result = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/syllabus',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/ro/'
        })
        expect(result).toBe(true)
    })

    it('allows access to other premium pages (syllabus, session-1, session-2, session-3) if user has ts permission', async () => {
        const resultSyllabus = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/syllabus',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/ro/'
        })
        const resultSession1 = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/session-1',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/en/'
        })
        const resultSession2 = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/session-2',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/ro/'
        })
        const resultSession2En = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/session-2',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/en/'
        })
        const resultSession3 = await handleRouteGuard({
            to: '/ro/sessions/premium/typescript-playwright/session-3',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/ro/'
        })
        const resultSession3En = await handleRouteGuard({
            to: '/en/sessions/premium/typescript-playwright/session-3',
            isAuth: true,
            cursuriPermise: 'ts,qa_manual',
            pathname: '/en/'
        })
        expect(resultSyllabus).toBe(true)
        expect(resultSession1).toBe(true)
        expect(resultSession2).toBe(true)
        expect(resultSession2En).toBe(true)
        expect(resultSession3).toBe(true)
        expect(resultSession3En).toBe(true)
    })

    it('allows access to standard non-restricted routes', async () => {
        const result = await handleRouteGuard({
            to: '/ro/sessions/it-made-easy/session-1',
            isAuth: false,
            pathname: '/ro/'
        })
        expect(result).toBe(true)
    })

    it('redirects from Romanian article to translated English article on language switch', async () => {
        const mockRouter = { go: vi.fn() }
        const result = await handleRouteGuard({
            to: '/en/articles/ghid-testare-qa-llm-ai.html',
            isAuth: false,
            pathname: '/ro/articles/ghid-testare-qa-llm-ai.html',
            router: mockRouter
        })
        expect(result).toBe(false)
        expect(mockRouter.go).toHaveBeenCalledWith('/en/articles/qa-testing-for-llms-and-ai.html')
    })

    it('allows normal navigation to valid English and Romanian article routes', async () => {
        const mockRouter = { go: vi.fn() }
        const resultEn = await handleRouteGuard({
            to: '/en/articles/qa-testing-for-llms-and-ai',
            isAuth: false,
            pathname: '/ro/articles/ghid-testare-qa-llm-ai',
            router: mockRouter
        })
        expect(resultEn).toBe(true)
        expect(mockRouter.go).not.toHaveBeenCalled()

        const resultRo = await handleRouteGuard({
            to: '/ro/articles/ghid-testare-qa-llm-ai',
            isAuth: false,
            pathname: '/en/articles/qa-testing-for-llms-and-ai',
            router: mockRouter
        })
        expect(resultRo).toBe(true)
        expect(mockRouter.go).not.toHaveBeenCalled()
    })

    it('passes the page language to Kinde register (RO and EN)', async () => {
        const ro = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        await handleRouteGuard({ to: '/ro/auth?mode=register', isAuth: false, kindeClient: ro })
        expect(ro.register).toHaveBeenCalledWith({ authUrlParams: { lang: 'ro' }, app_state: { qa_signup_source: 'direct' } })

        const en = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        await handleRouteGuard({ to: '/en/auth.html?mode=register', isAuth: false, kindeClient: en })
        expect(en.register).toHaveBeenCalledWith({ authUrlParams: { lang: 'en' }, app_state: { qa_signup_source: 'direct' } })
    })

    it('passes the page language to Kinde login and to the premium lesson sign-up', async () => {
        const k = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        await handleRouteGuard({ to: '/en/auth', isAuth: false, kindeClient: k })
        expect(k.login).toHaveBeenCalledWith({ authUrlParams: { lang: 'en' } })

        const p = { login: vi.fn(), register: vi.fn() }
        await handleRouteGuard({ to: '/en/sessions/premium/typescript-playwright/session-1', isAuth: false, kindeClient: p })
        expect(p.register).toHaveBeenCalledWith({ authUrlParams: { lang: 'en' }, app_state: { qa_signup_source: 'premium_gate' } })
        expect(p.login).not.toHaveBeenCalled()
    })

    it('getAuthLang prefers the target route, then the current page, then Romanian', () => {
        expect(getAuthLang('/en/auth', '/ro/')).toBe('en')
        expect(getAuthLang('', '/en/certificates.html')).toBe('en')
        expect(getAuthLang('/auth', '/')).toBe('ro')
        expect(kindeAuthOptions('', '/ro/verify.html')).toEqual({ authUrlParams: { lang: 'ro' } })
    })

    it('counts the sign-up click and sends the button name to Kinde in app_state', async () => {
        const k = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
        await handleRouteGuard({ to: '/ro/auth?mode=register&src=header', isAuth: false, pathname: '/ro/', kindeClient: k })
        expect(k.register).toHaveBeenCalledWith({
            authUrlParams: { lang: 'ro' },
            app_state: { qa_signup_source: 'header' }
        })
        expect(k.login).not.toHaveBeenCalled()
    })
})
