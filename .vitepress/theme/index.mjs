// P1-8: without the bundled Inter font. The site uses its own fonts (custom.css); Inter was still
// preloaded on every page (66 KB at high priority) and slowed the first paint on phones.
import DefaultTheme from 'vitepress/theme-without-fonts'
import { inBrowser, useRoute } from 'vitepress'
import createKindeClient from '@kinde-oss/kinde-auth-pkce-js'
import { h, onMounted, watch, nextTick, defineAsyncComponent, hydrateOnVisible } from 'vue'
import mediumZoom from 'medium-zoom'
import { parseJwt, extractAllowedCourses, showToast, updateAuthUI, handleRouteGuard, updateTranslationLinks, getMappedArticleRoute, getCorrectLanguageSwitchRoute, normalizePath, ARTICLE_LOCALE_MAP, kindeAuthOptions, getPostAuthRedirect, kindeClientId } from './utils.mjs'
import { SIGNED_IN_FLAG, POST_LOGOUT_KEY, getPostLogoutRedirect } from './utils.mjs'
import { trackEvent, KINDE_SOURCE_KEY } from './analytics.mjs'
import ArticleInteractions from './components/ArticleInteractions.vue'
import SidebarToggle from './components/SidebarToggle.vue'
import MobileLanguageSwitcher from './components/MobileLanguageSwitcher.vue'
import MobileSignupLink from './components/MobileSignupLink.vue'
import CourseProgress from './components/CourseProgress.vue'
import SessionBadge from './components/SessionBadge.vue'
import AcademyHome from './components/AcademyHome.vue'
import CourseCoverArt from './components/CourseCoverArt.vue'
import CoursePageHeader from './components/CoursePageHeader.vue'
import LessonEnd from './components/LessonEnd.vue'
import CharacterCompanion from './components/CharacterCompanion.vue'
import BuyMeACoffeeCard from './components/BuyMeACoffeeCard.vue'
import CloudAuthModal from './components/CloudAuthModal.vue'
import AndroidAppDownloadCard from './components/AndroidAppDownloadCard.vue'
import AndroidAutoUpdateBanner from './components/AndroidAutoUpdateBanner.vue'
import AccountScreenMenu from './components/AccountScreenMenu.vue'
import { getSyncState, hydrateCloudProgress, resetSyncMemory, prepareSignOut } from './cloudProgressSync.mjs'
import { afterLoginMessage } from './learnerProgress.mjs'
import { consumeMigratedLocalStorage } from './localStorageMigration.mjs'
import { setSupabaseAccessTokenProvider } from './supabase.mjs'
// P1-8: the Articles hub stays in the main bundle: its search must work as soon as the page shows
import ArticlesHub from './components/ArticlesHub.vue'
import { isPlayBuild, PLAY_BUILD_CLASS } from './distribution.mjs'
import { syncFooterCopyright } from './footerCopyright.mjs'
import './custom.css'

// P1-8: heavy, page-specific widgets load in their own files, only on the pages that use them
// P2-4 TBT (1 Jan 2027): a Python lab is hydrated only when it comes within 600 px of the screen.
// Until then the page keeps the lab's server HTML (same height, no layout shift). Its code is still
// downloaded at page load (Vue runs the loader when hydration starts), so the offline cache and the
// Android app have it. Opened by in-site navigation, the lab mounts at once, as before.
const PythonCompiler = defineAsyncComponent({
  loader: () => import('./components/PythonCompiler.vue'),
  hydrate: hydrateOnVisible({ rootMargin: '600px 0px' })
})
const LinuxTerminal = defineAsyncComponent(() => import('./components/LinuxTerminal.vue'))
const JavaKotlinCompiler = defineAsyncComponent(() => import('./components/JavaKotlinCompiler.vue'))
const GitHubSyncModal = defineAsyncComponent(() => import('./components/GitHubSyncModal.vue'))
const IstqbExamSimulator = defineAsyncComponent(() => import('./components/IstqbExamSimulator.vue'))
const InteractiveChallenge = defineAsyncComponent(() => import('./components/InteractiveChallenge.vue'))
const SecurityLab = defineAsyncComponent(() => import('./components/SecurityLab.vue'))
const CertificationExam = defineAsyncComponent(() => import('./components/CertificationExam.vue'))
const CertificateVerify = defineAsyncComponent(() => import('./components/CertificateVerify.vue'))
const MyCertificates = defineAsyncComponent(() => import('./components/MyCertificates.vue'))
// Google Play sprint item 2: request account deletion (delete-account pages only)
const AccountDeletion = defineAsyncComponent(() => import('./components/AccountDeletion.vue'))
// Faza 1: paid lesson body, loaded from the premium-content server function
const PremiumLesson = defineAsyncComponent(() => import('./components/PremiumLesson.vue'))
// P2-4: lesson videos and slides that load only after a click (small, so not lazy: no layout shift)
import LessonEmbed from './components/LessonEmbed.vue'

export { parseJwt, extractAllowedCourses, showToast, updateAuthUI, handleRouteGuard, updateTranslationLinks, getMappedArticleRoute, getCorrectLanguageSwitchRoute, normalizePath, ARTICLE_LOCALE_MAP }


export default {
    extends: DefaultTheme,
    Layout() {
        return h(DefaultTheme.Layout, null, {
            'nav-bar-content-before': () => h(SidebarToggle),
            'nav-bar-content-after': () => h(MobileSignupLink),
            'nav-screen-content-before': () => h(MobileLanguageSwitcher),
            // Google Play sprint item 2: account links in the mobile and app menu
            'nav-screen-content-after': () => h(AccountScreenMenu),
            'doc-before': () => h(CoursePageHeader),
            // P1-6: end-of-lesson box before the prev/next pager; discreet support + app lines after it
            'doc-footer-before': () => h(LessonEnd, { part: 'finish' }),
            'doc-after': () => [h(LessonEnd, { part: 'extras' }), h(AndroidAppDownloadCard, { variant: 'compact' }), h(BuyMeACoffeeCard, { variant: 'doc' })],
            'aside-top': () => h(BuyMeACoffeeCard, { variant: 'aside' }),
            'layout-bottom': () => [h(CharacterCompanion), h(CloudAuthModal), h(AndroidAutoUpdateBanner)]
        })
    },

    setup() {
        const route = useRoute()
        const initZoom = () => {
            mediumZoom('.vp-doc img:not(.medium-zoom-image)', { background: 'var(--vp-c-bg)' })
        }
        const ensureAccessibleThemeToggle = () => {
            if (!inBrowser) return
            const isEn = window.location.pathname.startsWith('/en/')
            const label = isEn ? 'Toggle color theme' : 'Comută tema de culoare'
            document.querySelectorAll('button.VPSwitchAppearance').forEach((btn) => {
                if (!btn.getAttribute('aria-label')) {
                    btn.setAttribute('aria-label', label)
                }
            })
            document.querySelectorAll('.VPNavBarTitle a.title').forEach((link) => {
                if (!link.getAttribute('aria-label')) {
                    link.setAttribute('aria-label', 'QualiAdept')
                }
            })
            // P3-3: labels VitePress hard-codes in English (screen readers, tooltips).
            // Set both ways so switching RO <-> EN without a reload stays correct.
            const labels = [
                ['button.VPNavBarHamburger', 'aria-label', 'mobile navigation', 'Meniu de navigare'],
                ['.VPNavBarExtra button.button', 'aria-label', 'extra navigation', 'Mai multe opțiuni'],
                ['#main-nav-aria-label', 'text', 'Main Navigation', 'Navigare principală'],
                ['#sidebar-aria-label', 'text', 'Sidebar Navigation', 'Navigare laterală'],
                ['#doc-footer-aria-label', 'text', 'Pager', 'Pagina anterioară și următoare'],
                ['.vp-doc button.copy', 'title', 'Copy Code', 'Copiază codul']
            ]
            for (const [selector, attr, en, ro] of labels) {
                const value = isEn ? en : ro
                document.querySelectorAll(selector).forEach((el) => {
                    if (attr === 'text') {
                        if (el.textContent !== value) el.textContent = value
                    } else if (el.getAttribute(attr) !== value) {
                        el.setAttribute(attr, value)
                    }
                })
            }
        }
        onMounted(() => {
            initZoom()
            if (inBrowser) {
                const mapped = getMappedArticleRoute(window.location.pathname)
                if (mapped && normalizePath(window.location.pathname) !== normalizePath(mapped)) {
                    window.location.replace(mapped)
                }
                updateTranslationLinks({ pathname: window.location.pathname, doc: document })
                ensureAccessibleThemeToggle()
                syncFooterCopyright(document)
            }
        })
        watch(
            () => route.path,
            () => nextTick(() => {
                initZoom()
                if (inBrowser) {
                    updateTranslationLinks({ pathname: window.location.pathname, doc: document })
                    ensureAccessibleThemeToggle()
                    syncFooterCopyright(document)
                }
            })
        )
    },

    async enhanceApp({ app, router }) {
        app.component('ArticleInteractions', ArticleInteractions)
        app.component('ArticlesHub', ArticlesHub)
        app.component('PythonCompiler', PythonCompiler)
        app.component('LinuxTerminal', LinuxTerminal)
        app.component('JavaKotlinCompiler', JavaKotlinCompiler)
        app.component('SidebarToggle', SidebarToggle)
        app.component('CourseProgress', CourseProgress)
        app.component('SessionBadge', SessionBadge)
        app.component('GitHubSyncModal', GitHubSyncModal)
        app.component('AcademyHome', AcademyHome)
        app.component('CourseCoverArt', CourseCoverArt)
        app.component('CoursePageHeader', CoursePageHeader)
        app.component('IstqbExamSimulator', IstqbExamSimulator)
        app.component('BuyMeACoffeeCard', BuyMeACoffeeCard)
        app.component('InteractiveChallenge', InteractiveChallenge)
        app.component('SecurityLab', SecurityLab)
        app.component('AndroidAppDownloadCard', AndroidAppDownloadCard)
        app.component('CertificationExam', CertificationExam)
        app.component('CertificateVerify', CertificateVerify)
        app.component('MyCertificates', MyCertificates)
        app.component('AccountDeletion', AccountDeletion)
        app.component('PremiumLesson', PremiumLesson)
        app.component('LessonEmbed', LessonEmbed)

        if (inBrowser) {
            if (window.Capacitor?.isNativePlatform?.()) {
                document.documentElement.classList.add('is-native-app')
                // Play sprint item 3: no purchase links in the Google Play build (the early head script sets it too)
                if (isPlayBuild(window)) document.documentElement.classList.add(PLAY_BUILD_CLASS)
            }

            // Register PWA Service Worker for offline resilience (web/PWA only, skip inside native Capacitor WebView)
            if ('serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
                window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js').catch(() => {})
                })
            }

            // Seamlessly import anonymous localStorage progress handed off from lms.qualiadept.eu
            const migrationResult = consumeMigratedLocalStorage()
            if (migrationResult.hadLearningProgress) {
                const isEn = window.location.pathname.startsWith('/en/')
                setTimeout(() => {
                    showToast(
                        isEn
                            ? 'Your local progress has been automatically transferred to qualiadept.eu!'
                            : 'Progresul tău local a fost transferat automat pe qualiadept.eu!',
                        'success',
                        5000
                    )
                }, 400)
            }

            // Intercept clicks on translation switcher in capture phase for instant, smooth mapping
            document.addEventListener('click', (e) => {
                const link = e.target.closest('a')
                if (!link) return
                const href = link.getAttribute('href')
                if (!href) return

                const mapped = getCorrectLanguageSwitchRoute(window.location.pathname, href)
                if (mapped) {
                    e.preventDefault()
                    e.stopPropagation()
                    if (router?.go) {
                        router.go(mapped)
                    } else {
                        window.location.href = mapped
                    }
                }
            }, true)

            try {
                const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.())
                // P1-3: page to return to after Kinde, set by on_redirect_callback (runs before createKindeClient resolves)
                let postAuthTarget = null
                // P2-3: Kinde has just sent the visitor back (one-time message), and whether it was a sign-up
                let justReturnedFromKinde = false
                let isNewAccount = false
                const kinde = await createKindeClient({
                    // P2-7: the Android app gets its own Kinde application (email code only), see kindeClientId
                    client_id: kindeClientId(isNativeApp),
                    domain: 'https://qualiadeptlms.kinde.com',
                    redirect_uri: window.location.origin,
                    logout_uri: window.location.origin,
                    // P1-2: count completed sign-ups per button (the button name comes back in Kinde app_state)
                    on_redirect_callback: (_user, appState) => {
                        postAuthTarget = getPostAuthRedirect(appState, window.location.origin)
                        justReturnedFromKinde = true
                        const source = appState && appState[KINDE_SOURCE_KEY]
                        if (source) {
                            // only sign-up buttons send a source (see handleRouteGuard), so this is a new account
                            isNewAccount = true
                            trackEvent('signup_completed', { source, page: appState.kindeOriginUrl })
                        }
                    },
                    is_dangerously_use_local_storage: isNativeApp
                })

                // Faza 0B: Supabase requests carry the signed-in user's Kinde ACCESS token.
                // Supabase verifies it (Third-Party Auth, issuer https://qualiadeptlms.kinde.com);
                // RLS on user_learning_state checks the verified iss + sub claims.
                setSupabaseAccessTokenProvider(async () => {
                    if (window.localStorage.getItem('e2e_mock_auth')) return null
                    if (!(await kinde.isAuthenticated())) return null
                    return typeof kinde.getToken === 'function' ? await kinde.getToken() : null
                })

                window.__qualiadeptKindeLogin = () => kinde.login(kindeAuthOptions('', window.location.pathname))
                window.__qualiadeptGetAuthToken = async () => {
                    try {
                        if (typeof kinde.getIdToken === 'function') {
                            const idTok = await kinde.getIdToken()
                            if (idTok) return idTok
                        }
                        if (typeof kinde.getToken === 'function') {
                            const accTok = await kinde.getToken()
                            if (accTok) return accTok
                        }
                        if (window.localStorage.getItem('e2e_mock_auth')) {
                            return 'e2e_mock_jwt_token'
                        }
                    } catch {}
                    return null
                }

                let isAuth = await kinde.isAuthenticated()
                let user = null
                let cursuriPermise = ''
                let decoded = null

                if (isAuth) {
                    try {
                        const rawIdToken = await kinde.getIdToken()
                        decoded = parseJwt(rawIdToken)
                        cursuriPermise = extractAllowedCourses(decoded)
                    } catch (e) {
                        console.error("Eroare la citire proprietăți:", e)
                    }

                    try {
                        user = (typeof kinde.getUser === 'function' ? await kinde.getUser() : null) || null
                    } catch {}

                    if (!user && typeof kinde.getUserProfile === 'function') {
                        try {
                            user = (await kinde.getUserProfile()) || null
                        } catch {}
                    }

                    if (!user && decoded) {
                        user = {
                            id: decoded.sub,
                            email: decoded.email || null,
                            given_name: decoded.given_name || null,
                            family_name: decoded.family_name || null,
                            name: decoded.name || [decoded.given_name, decoded.family_name].filter(Boolean).join(' ') || decoded.email || 'Student',
                            picture: decoded.picture || null
                        }
                    }

                    if (!user) {
                        user = { id: decoded?.sub || 'kinde_authenticated', name: 'Student', email: null }
                    }
                } else if (typeof window !== 'undefined' && window.localStorage.getItem('e2e_mock_auth')) {
                    isAuth = true
                    user = { id: 'e2e_mock_student', name: 'Test Student', email: 'student@qualiadept.ro' }
                    cursuriPermise = 'ts,qa_manual'
                }

                if (isAuth && user) {
                    const authUser = {
                        id: user.id || decoded?.sub || user.email || 'kinde_authenticated',
                        name: user.name || [user.given_name, user.family_name].filter(Boolean).join(' ') || user.email || 'Student',
                        email: user.email || decoded?.email || null,
                        // P2-3 follow-up (a): the first name, for the mobile/app account menu (same as the desktop badge)
                        given_name: user.given_name || decoded?.given_name || null,
                        picture: user.picture || decoded?.picture || null
                    }
                    sessionStorage.setItem('qualiadept_user', JSON.stringify(authUser))
                    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', { detail: getSyncState() }))
                    hydrateCloudProgress(authUser)
                        .then((result) => {
                            // P2-3: welcome after a sign-up, and how many lessons from this device the account kept
                            if (!justReturnedFromKinde) return
                            const landing = postAuthTarget || window.location.pathname
                            const message = afterLoginMessage({
                                isEn: landing.startsWith('/en/'),
                                firstName: user.given_name || decoded?.given_name || '',
                                isNewAccount,
                                keptLessons: result?.keptLessons || 0
                            })
                            if (message) showToast(message, 'success', 8000)
                        })
                        .catch(() => {})
                } else {
                    sessionStorage.removeItem('qualiadept_user')
                    resetSyncMemory()
                    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', { detail: getSyncState() }))
                }

                // P2-3: keep the signed-in flag (no personal data) in step with Kinde, for the early head script
                try {
                    if (isAuth) window.localStorage.setItem(SIGNED_IN_FLAG, '1')
                    else window.localStorage.removeItem(SIGNED_IN_FLAG)
                } catch {}
                document.documentElement.classList.toggle('qa-signed-in', Boolean(isAuth))

                // After OAuth callback on root (/), go back to the page and language the visitor started from (P1-3), else /ro/
                if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
                    // P2-3: after signing out, back to the page the visitor signed out from
                    let afterLogout = null
                    try {
                        afterLogout = isAuth ? null : getPostLogoutRedirect(window.localStorage.getItem(POST_LOGOUT_KEY))
                        window.localStorage.removeItem(POST_LOGOUT_KEY)
                    } catch {}
                    const target = postAuthTarget || afterLogout || '/ro/'
                    if (router?.go) {
                        router.go(target)
                    } else {
                        window.location.replace(target)
                    }
                }

                const applyUI = () => {
                    updateAuthUI({
                        isAuth,
                        user,
                        cursuriPermise,
                        pathname: window.location.pathname,
                        doc: document
                    })
                    updateTranslationLinks({
                        pathname: window.location.pathname,
                        doc: document
                    })
                    window.dispatchEvent(new CustomEvent('qualiadept-sync-status', { detail: getSyncState() }))
                    document.documentElement.classList.remove('qa-auth-pending')
                }

                setTimeout(applyUI, 100)
                router.onAfterRouteChanged = () => setTimeout(applyUI, 100)

                // Re-apply auth UI whenever the mobile hamburger menu is toggled open
                document.addEventListener('click', (e) => {
                    if (e.target.closest('.VPNavBarHamburger')) {
                        setTimeout(applyUI, 80)
                    }
                })

                router.onBeforeRouteChange = async (to) => {
                    return await handleRouteGuard({
                        to,
                        isAuth,
                        cursuriPermise,
                        pathname: window.location.pathname,
                        kindeClient: kinde,
                        showToastFn: showToast,
                        router,
                        // P2-3 item 10: sign-out saves the progress to the account, then removes it from this device
                        beforeSignOut: () => prepareSignOut()
                    })
                }
            } catch (error) {
                console.error("Eroare la paznicul Kinde:", error)
                document.documentElement.classList.remove('qa-auth-pending')
            }
        }
    }
}
