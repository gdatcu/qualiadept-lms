import { describe, it, expect, beforeEach } from 'vitest'
import { updateAuthUI, accountLinks } from '../../.vitepress/theme/utils.mjs'

describe('updateAuthUI Integration Test', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <div class="VPNavBarMenu"></div>
            <a href="/ro/auth" class="auth-link">Autentificare</a>
            <a href="/ro/sessions/premium/typescript-playwright/syllabus" class="premium-link">TS Premium</a>
            <a href="/ro/sessions/premium/typescript-playwright/syllabus" class="syllabus-link">Syllabus</a>
            <a href="/ro/sessions/premium/typescript-playwright/session-1" class="session-link">Session 1</a>
        `
    })

    it('handles null document safely', () => {
        expect(() => updateAuthUI({ isAuth: false, doc: null })).not.toThrow()
    })

    it('updates auth link text for Romanian unauthenticated user', () => {
        updateAuthUI({ isAuth: false, pathname: '/ro/', doc: document })
        const link = document.querySelector('a[href*="/auth"]')
        expect(link.innerText).toBe('Autentificare')
    })

    it('updates auth link text for Romanian authenticated user', () => {
        updateAuthUI({ isAuth: true, pathname: '/ro/', doc: document })
        const link = document.querySelector('a[href*="/auth"]')
        expect(link.innerText).toBe('Deconectare')
    })

    it('updates auth link text for English unauthenticated user', () => {
        updateAuthUI({ isAuth: false, pathname: '/en/', doc: document })
        const link = document.querySelector('a[href*="/auth"]')
        expect(link.innerText).toBe('Login')
    })

    it('updates auth link text for English authenticated user', () => {
        updateAuthUI({ isAuth: true, pathname: '/en/', doc: document })
        const link = document.querySelector('a[href*="/auth"]')
        expect(link.innerText).toBe('Logout')
    })

    it('hides sign-up/register links when authenticated and shows them when logged out', () => {
        const regLink = document.createElement('a')
        regLink.setAttribute('href', '/ro/auth?mode=register')
        regLink.innerText = 'Cont gratuit'
        document.body.appendChild(regLink)

        updateAuthUI({ isAuth: false, pathname: '/ro/', doc: document })
        expect(regLink.style.display).toBe('')
        expect(regLink.innerText).toBe('Cont gratuit')

        updateAuthUI({ isAuth: true, pathname: '/ro/', doc: document })
        expect(regLink.style.display).toBe('none')
    })

    it('injects user badge element when authenticated', () => {
        updateAuthUI({ isAuth: true, user: { email: 'alex@qualiadept.ro' }, doc: document })
        const badge = document.getElementById('user-badge')
        expect(badge).not.toBeNull()
        expect(badge.innerText).toBe('alex@qualiadept.ro')
    })

    it('uses fallback text "Student" if user has no email', () => {
        updateAuthUI({ isAuth: true, user: null, doc: document })
        const badge = document.getElementById('user-badge')
        expect(badge).not.toBeNull()
        expect(badge.innerText).toBe('Student')
    })

    it('styles premium course links correctly based on user permissions', () => {
        updateAuthUI({ isAuth: true, cursuriPermise: 'ts', doc: document })
        const premiumLink = document.querySelector('.premium-link')
        const syllabusLink = document.querySelector('.syllabus-link')
        const sessionLink = document.querySelector('.session-link')
        expect(premiumLink.style.opacity).toBe('1')
        expect(premiumLink.style.fontWeight).toBe('bold')
        expect(syllabusLink.style.opacity).toBe('1')
        expect(syllabusLink.style.fontWeight).toBe('bold')
        expect(sessionLink.style.opacity).toBe('1')
        expect(sessionLink.style.fontWeight).toBe('bold')
    })

    it('keeps public syllabus links full opacity and dims locked lesson links for users without premium permissions', () => {
        updateAuthUI({ isAuth: true, cursuriPermise: 'qa', doc: document })
        const premiumLink = document.querySelector('.premium-link')
        const syllabusLink = document.querySelector('.syllabus-link')
        const sessionLink = document.querySelector('.session-link')
        expect(premiumLink.style.opacity).toBe('1')
        expect(syllabusLink.style.opacity).toBe('1')
        expect(sessionLink.style.opacity).toBe('0.5')
    })
})

// Google Play sprint item 2 (23 Dec 2026): the e-mail badge opens the account menu
describe('updateAuthUI account menu (desktop)', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <div class="VPNavBarMenu"><a href="/ro/">Acasă</a></div>
            <p id="outside">outside</p>
        `
    })

    const menu = () => document.getElementById('qa-account-menu')
    const badge = () => document.getElementById('user-badge')

    it('builds the badge as a closed menu button with the three Romanian links', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        expect(badge().tagName).toBe('BUTTON')
        expect(badge().getAttribute('aria-expanded')).toBe('false')
        expect(badge().getAttribute('aria-controls')).toBe('qa-account-menu')
        expect(menu().tagName).toBe('NAV')
        expect(menu().getAttribute('aria-label')).toBe('Contul tău')
        expect(menu().hidden).toBe(true)
        const items = [...menu().querySelectorAll('a')]
        expect(items.map((a) => a.getAttribute('href'))).toEqual(['/ro/certificates.html', '/ro/delete-account.html', '/ro/auth'])
        expect(items.map((a) => a.innerText)).toEqual(['Certificatele mele', 'Ștergerea contului', 'Deconectare'])
        expect(document.querySelector('.VPNavBarMenu').firstChild.id).toBe('qa-account')
    })

    // P2-3: the first name from Kinde on the badge, the e-mail as the menu's first line
    it('shows the first name on the badge and the e-mail inside the menu', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro', given_name: ' Ana ' }, pathname: '/ro/', doc: document })
        expect(badge().innerText).toBe('Ana')
        const line = menu().querySelector('.qa-account-email')
        expect(line.hidden).toBe(false)
        expect(line.innerText).toBe('ana@exemplu.ro')
        expect(menu().firstElementChild).toBe(line)
        expect([...menu().querySelectorAll('a')]).toHaveLength(3)
    })

    it('keeps the e-mail on the badge (and no extra line) without a first name', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro', given_name: '' }, pathname: '/ro/', doc: document })
        expect(badge().innerText).toBe('ana@exemplu.ro')
        expect(menu().querySelector('.qa-account-email').hidden).toBe(true)
    })

    it('uses English labels and links on English pages, and updates them on a language switch', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/en/', doc: document })
        expect(document.querySelectorAll('#qa-account').length).toBe(1)
        const items = [...menu().querySelectorAll('a')]
        expect(items.map((a) => a.getAttribute('href'))).toEqual(['/en/certificates.html', '/en/delete-account.html', '/en/auth'])
        expect(items.map((a) => a.innerText)).toEqual(['My certificates', 'Delete account', 'Logout'])
        expect(badge().getAttribute('title')).toBe('Your account')
        expect(menu().getAttribute('aria-label')).toBe('Your account')
    })

    it('opens and closes on badge click, closes on a link, outside click and Escape', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        badge().click()
        expect(menu().hidden).toBe(false)
        expect(badge().getAttribute('aria-expanded')).toBe('true')
        badge().click()
        expect(menu().hidden).toBe(true)

        // jsdom does not navigate; stop the link's default action so the test only sees the menu
        const noNavigation = (e) => e.preventDefault()
        document.addEventListener('click', noNavigation)
        badge().click()
        menu().querySelector('a[href="/ro/delete-account.html"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        expect(menu().hidden).toBe(true)
        document.removeEventListener('click', noNavigation)

        badge().click()
        menu().querySelector('.qa-account-sep').dispatchEvent(new MouseEvent('click', { bubbles: true }))
        expect(menu().hidden).toBe(false)
        document.getElementById('outside').dispatchEvent(new MouseEvent('click', { bubbles: true }))
        expect(menu().hidden).toBe(true)

        badge().click()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
        expect(menu().hidden).toBe(false)
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        expect(menu().hidden).toBe(true)
        expect(document.activeElement).toBe(badge())
        expect(badge().getAttribute('aria-expanded')).toBe('false')
    })

    it('removes the account menu after sign-out and builds nothing for guests', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        expect(document.getElementById('qa-account')).not.toBeNull()
        updateAuthUI({ isAuth: false, pathname: '/ro/', doc: document })
        expect(document.getElementById('qa-account')).toBeNull()
        expect(document.getElementById('user-badge')).toBeNull()
    })

    it('stops listening to the page once the menu is removed at sign-out', () => {
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        const oldMenu = menu()
        badge().click()
        expect(oldMenu.hidden).toBe(false)
        updateAuthUI({ isAuth: false, pathname: '/ro/', doc: document })
        // A leaked listener would close the detached menu on these events
        document.getElementById('outside').dispatchEvent(new MouseEvent('click', { bubbles: true }))
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        expect(oldMenu.hidden).toBe(false)
    })

    it('does nothing for a signed-in user when the desktop nav is not on the page', () => {
        document.body.innerHTML = '<p>no nav</p>'
        updateAuthUI({ isAuth: true, user: { email: 'ana@exemplu.ro' }, pathname: '/ro/', doc: document })
        expect(document.getElementById('qa-account')).toBeNull()
    })
})

describe('accountLinks', () => {
    it('returns the links in each language', () => {
        expect(accountLinks(false).delete).toBe('/ro/delete-account.html')
        expect(accountLinks(true).delete).toBe('/en/delete-account.html')
        expect(accountLinks(true).labels.title).toBe('Your account')
        expect(accountLinks(false).labels.title).toBe('Contul tău')
    })
})
