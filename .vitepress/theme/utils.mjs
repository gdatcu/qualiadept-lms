import { trackEvent, getSignupSource, KINDE_SOURCE_KEY } from './analytics.mjs';
import { hasPremiumAccess } from './courseAccess.mjs';

/**
 * JWT Token Parser
 * Decodes base64 payload from JWT string safely.
 */
export function parseJwt(token) {
    if (!token || typeof token !== 'string') return null;
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const base64Url = parts[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

/**
 * Extract allowed courses string from decoded JWT
 */
export function extractAllowedCourses(decoded) {
    if (!decoded || !decoded.user_properties) return '';
    const prop = decoded.user_properties.cursuri_accesibile;
    if (prop?.v) return String(prop.v).toLowerCase();
    if (typeof prop === 'string') return String(prop).toLowerCase();
    return '';
}

/**
 * Toast Notification Utility
 */
export function showToast(message, type = 'success', timeout = 3000, targetDocument = typeof document !== 'undefined' ? document : null) {
    if (!targetDocument) return null;
    const toast = targetDocument.createElement('div');
    toast.className = 'custom-lms-toast';
    toast.innerText = message;
    const bgColor = type === 'success' ? '#10b981' : (type === 'error' ? '#ef4444' : '#6b7280');
    toast.style.cssText = `position:fixed; bottom:30px; right:30px; background-color:${bgColor}; color:white; padding:12px 24px; border-radius:8px; font-weight:600; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); z-index:9999; transition: opacity 0.5s ease;`;
    targetDocument.body.appendChild(toast);
    
    if (timeout > 0) {
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 500);
        }, timeout);
    }
    return toast;
}

/**
 * Language for Kinde-hosted sign-in / sign-up pages ('ro' | 'en').
 * Uses the target route first (e.g. /en/auth?mode=register), then the current page.
 * Kinde otherwise picks the visitor's browser language, which can differ from the site language.
 */
export function getAuthLang(to = '', pathname = '') {
    for (const p of [to, pathname]) {
        const s = String(p || '');
        if (s.startsWith('/en/') || s === '/en') return 'en';
        if (s.startsWith('/ro/') || s === '/ro') return 'ro';
    }
    return 'ro';
}

/**
 * P2-7: Kinde application per platform. Kinde's hosted page shows every social connection that is
 * switched on for the application, on every device, and Google refuses sign-in inside an Android
 * WebView (the app also opens hosts outside capacitor.config allowNavigation in the system browser,
 * where the Kinde callback to https://localhost can't land). So Google and GitHub are switched on
 * only for the website's application, and the Android app uses its own Kinde application with the
 * email code only (Kinde app "QualiAdept Android", callback/logout https://localhost, same ID-token
 * property cursuri_accesibile as the website app). Client IDs are public (PKCE, no secret).
 */
export const KINDE_WEB_CLIENT_ID = 'c101f3ba9cc843a9b65b250e146b995e';
export const KINDE_APP_CLIENT_ID = '0fe8cd07d6684c99ad06f2d349d975be'; // Kinde app "QualiAdept Android" (30 Dec 2026)

/** Kinde client ID for this platform: the Android app's own application when set, else the website's. */
export function kindeClientId(isNativeApp = false) {
    return isNativeApp && KINDE_APP_CLIENT_ID ? KINDE_APP_CLIENT_ID : KINDE_WEB_CLIENT_ID;
}

/** Options for kinde.login() / kinde.register() that pass the page language in the auth URL (?lang=). */
export function kindeAuthOptions(to = '', pathname = '') {
    return { authUrlParams: { lang: getAuthLang(to, pathname) } };
}

/**
 * Page to open after Kinde sends the visitor back to the site root (P1-3).
 * Uses the page the visitor was on when sign-in/sign-up started (Kinde app_state.kindeOriginUrl).
 * Only same-site /ro/ or /en/ pages are used; auth pages and anything else fall back to that language's home.
 */
export function getPostAuthRedirect(appState, siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://qualiadept.eu') {
    const fallback = '/ro/';
    const origin = appState && appState.kindeOriginUrl;
    if (!origin || typeof origin !== 'string') return fallback;
    let url;
    let site;
    try {
        site = new URL(siteOrigin);
        url = new URL(origin, site);
    } catch (e) {
        return fallback;
    }
    if (url.origin !== site.origin) return fallback;
    const path = url.pathname;
    const m = path.match(/^\/(ro|en)(\/|$)/);
    if (!m) return fallback;
    if (/\/auth(\.html)?$/.test(path)) return `/${m[1]}/`;
    ['code', 'state', 'error', 'error_description', 'mode'].forEach((k) => url.searchParams.delete(k));
    return path + url.search + url.hash;
}

export function isPublicPremiumSyllabus(url = '') {
    return /\/premium\/[^/]+\/syllabus(?:\.html)?(?:[?#]|$)/.test(String(url || ''));
}

/** P2-3: "signed in" flag (no personal data) read by the early head script, and the page to return to after signing out. */
export const SIGNED_IN_FLAG = 'qa_signed_in'
export const POST_LOGOUT_KEY = 'qa_post_logout_path'

/** P2-3: same-site /ro or /en page to go back to once Kinde's logout lands on "/", else null. */
export function getPostLogoutRedirect(stored) {
    if (typeof stored !== 'string') return null
    const path = stored.split(/[?#]/)[0]
    if (!/^\/(ro|en)(\/[\w\-./]*)?$/.test(path) || path.includes('..') || /\/auth(\.html)?$/.test(path)) return null
    return path
}

const ACCOUNT_LABELS = {
    ro: { title: 'Contul tău', certificates: 'Certificatele mele', delete: 'Ștergerea contului', logout: 'Deconectare' },
    en: { title: 'Your account', certificates: 'My certificates', delete: 'Delete account', logout: 'Logout' }
};

/**
 * Links of the account menu (desktop badge menu and mobile/app menu), in the page's language.
 */
export function accountLinks(isEn) {
    const lang = isEn ? 'en' : 'ro';
    return {
        labels: ACCOUNT_LABELS[lang],
        certificates: `/${lang}/certificates.html`,
        delete: `/${lang}/delete-account.html`,
        logout: `/${lang}/auth`
    };
}

function buildAccountMenu(doc) {
    const wrap = doc.createElement('div');
    wrap.id = 'qa-account';
    wrap.className = 'qa-account';

    const badge = doc.createElement('button');
    badge.type = 'button';
    badge.id = 'user-badge';
    badge.className = 'qa-account-badge';
    badge.setAttribute('aria-expanded', 'false');
    badge.setAttribute('aria-controls', 'qa-account-menu');

    // A labelled landmark, so screen readers announce "Your account" (review PR #26)
    const menu = doc.createElement('nav');
    menu.id = 'qa-account-menu';
    menu.className = 'qa-account-menu';
    menu.hidden = true;
    // P2-3: the badge shows the first name; the e-mail stays visible as the menu's first line
    const emailLine = doc.createElement('p');
    emailLine.className = 'qa-account-email';
    emailLine.hidden = true;
    menu.appendChild(emailLine);
    for (const key of ['certificates', 'delete', 'logout']) {
        if (key === 'logout') {
            const sep = doc.createElement('div');
            sep.className = 'qa-account-sep';
            sep.setAttribute('aria-hidden', 'true');
            menu.appendChild(sep);
        }
        const item = doc.createElement('a');
        item.className = 'qa-account-item';
        item.setAttribute('data-item', key);
        menu.appendChild(item);
    }

    const setOpen = (open) => {
        menu.hidden = !open;
        badge.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    badge.addEventListener('click', (e) => {
        e.preventDefault();
        setOpen(menu.hidden);
    });
    // A link was chosen: close (VitePress navigates, the route guard handles Logout)
    menu.addEventListener('click', (e) => {
        if (e.target.closest('a')) setOpen(false);
    });
    // The document listeners go away with the menu (sign-out), see removeAccountMenu
    const listeners = new AbortController();
    wrap.qaRemoveListeners = () => listeners.abort();
    doc.addEventListener('click', (e) => {
        if (!menu.hidden && !wrap.contains(e.target)) setOpen(false);
    }, { signal: listeners.signal });
    doc.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden) {
            setOpen(false);
            badge.focus();
        }
    }, { signal: listeners.signal });

    wrap.appendChild(badge);
    wrap.appendChild(menu);
    return wrap;
}

function removeAccountMenu(wrap) {
    if (typeof wrap.qaRemoveListeners === 'function') wrap.qaRemoveListeners();
    wrap.remove();
}

function refreshAccountMenu(wrap, { isEn, email, name }) {
    const links = accountLinks(isEn);
    const badge = wrap.querySelector('.qa-account-badge');
    const firstName = typeof name === 'string' ? name.trim() : '';
    badge.innerText = firstName || email || 'Student';
    const emailLine = wrap.querySelector('.qa-account-email');
    if (emailLine) {
        emailLine.innerText = firstName && email ? email : '';
        emailLine.hidden = !(firstName && email);
    }
    badge.setAttribute('title', links.labels.title);
    wrap.querySelector('.qa-account-menu').setAttribute('aria-label', links.labels.title);
    wrap.querySelectorAll('[data-item]').forEach((item) => {
        const key = item.getAttribute('data-item');
        item.setAttribute('href', links[key]);
        item.innerText = links.labels[key];
    });
}

/**
 * Update UI Auth Elements, Navigation Badges, and Premium Link Styling
 */
export function updateAuthUI({ isAuth, user, cursuriPermise = '', pathname = '/', doc = typeof document !== 'undefined' ? document : null }) {
    if (!doc) return;
    const isEn = pathname.startsWith('/en/');

    // Bilingual Auth Links (separate sign-up links from login/logout links)
    const authLinks = doc.querySelectorAll('a[href*="/auth"]');
    authLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (href.includes('register')) {
            link.style.display = isAuth ? 'none' : '';
            link.innerText = isEn ? 'Sign up' : 'Cont gratuit';
            return;
        }
        link.innerText = isAuth ?
            (isEn ? 'Logout' : 'Deconectare') :
            (isEn ? 'Login' : 'Autentificare');
    });

    // Desktop nav: the e-mail badge opens the account menu (Google Play sprint item 2, 23 Dec 2026:
    // account deletion must be easy to find from the account). The mobile and app menu has the
    // same links (components/AccountScreenMenu.vue).
    const desktopNav = doc.querySelector('.VPNavBarMenu');
    let account = doc.getElementById('qa-account');
    if (!isAuth) {
        if (account) removeAccountMenu(account);
    } else {
        if (desktopNav && !account) {
            account = buildAccountMenu(doc);
            desktopNav.insertBefore(account, desktopNav.firstChild);
        }
        if (account) refreshAccountMenu(account, { isEn, email: user?.email, name: user?.given_name });
    }

    // Premium Links Access Styling (syllabus pages remain publicly accessible and full opacity)
    const premiumLinks = doc.querySelectorAll('a[href*="/premium/"]');
    premiumLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (hasPremiumAccess(cursuriPermise, href)) {
            link.style.opacity = '1';
            link.style.color = 'var(--vp-c-brand-1)';
            link.style.fontWeight = 'bold';
        } else if (isPublicPremiumSyllabus(href)) {
            link.style.opacity = '1';
        } else {
            link.style.opacity = '0.5';
        }
    });
}

/**
 * Article Cross-Language Route Mapping
 */
export const ARTICLE_LOCALE_MAP = {
    // Romanian -> English
    '/ro/articles/anul-nou-in-productie-testare-qa': '/en/articles/new-year-in-production-qa-testing',
    '/ro/articles/virtual-threads-java-interviu': '/en/articles/java-virtual-threads-interview',
    '/ro/articles/mos-craciun-in-productie-testare-qa': '/en/articles/santa-in-production-qa-testing',
    '/ro/articles/career-radar-01-piata-qa-java-ai': '/en/articles/career-radar-01-qa-java-ai-market',
    '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior': '/en/articles/10-real-world-qa-interview-scenarios',
    '/ro/articles/plan-studiu-istqb-ctfl-30-zile': '/en/articles/istqb-ctfl-30-day-study-plan',
    '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare': '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger',
    '/ro/articles/interviu-qa-automation-era-agentilor-ai': '/en/articles/qa-automation-interview-ai-agents',
    '/ro/articles/qa-automation-2029-viitor': '/en/articles/qa-automation-in-2029',
    '/ro/articles/ghid-testare-qa-llm-ai': '/en/articles/qa-testing-for-llms-and-ai',
    '/ro/articles/cnp-din-perspectiva-qa': '/en/articles/romanian-cnp-qa-perspective',
    '/ro/articles/ghid-selectoare-playwright': '/en/articles/playwright-selector-guide',

    // English -> Romanian
    '/en/articles/new-year-in-production-qa-testing': '/ro/articles/anul-nou-in-productie-testare-qa',
    '/en/articles/java-virtual-threads-interview': '/ro/articles/virtual-threads-java-interviu',
    '/en/articles/santa-in-production-qa-testing': '/ro/articles/mos-craciun-in-productie-testare-qa',
    '/en/articles/career-radar-01-qa-java-ai-market': '/ro/articles/career-radar-01-piata-qa-java-ai',
    '/en/articles/10-real-world-qa-interview-scenarios': '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior',
    '/en/articles/istqb-ctfl-30-day-study-plan': '/ro/articles/plan-studiu-istqb-ctfl-30-zile',
    '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger': '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare',
    '/en/articles/qa-automation-interview-ai-agents': '/ro/articles/interviu-qa-automation-era-agentilor-ai',
    '/en/articles/qa-automation-in-2029': '/ro/articles/qa-automation-2029-viitor',
    '/en/articles/qa-testing-for-llms-and-ai': '/ro/articles/ghid-testare-qa-llm-ai',
    '/en/articles/romanian-cnp-qa-perspective': '/ro/articles/cnp-din-perspectiva-qa',
    '/en/articles/playwright-selector-guide': '/ro/articles/ghid-selectoare-playwright'
};

export const NAIVE_SWITCH_MAP = {
    '/en/articles/anul-nou-in-productie-testare-qa': '/en/articles/new-year-in-production-qa-testing',
    '/ro/articles/new-year-in-production-qa-testing': '/ro/articles/anul-nou-in-productie-testare-qa',
    '/en/articles/virtual-threads-java-interviu': '/en/articles/java-virtual-threads-interview',
    '/ro/articles/java-virtual-threads-interview': '/ro/articles/virtual-threads-java-interviu',
    '/en/articles/mos-craciun-in-productie-testare-qa': '/en/articles/santa-in-production-qa-testing',
    '/ro/articles/santa-in-production-qa-testing': '/ro/articles/mos-craciun-in-productie-testare-qa',
    '/en/articles/career-radar-01-piata-qa-java-ai': '/en/articles/career-radar-01-qa-java-ai-market',
    '/ro/articles/career-radar-01-qa-java-ai-market': '/ro/articles/career-radar-01-piata-qa-java-ai',
    '/en/articles/10-scenarii-interviu-qa-raspunsuri-senior': '/en/articles/10-real-world-qa-interview-scenarios',
    '/en/articles/plan-studiu-istqb-ctfl-30-zile': '/en/articles/istqb-ctfl-30-day-study-plan',
    '/en/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare': '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger',
    '/en/articles/interviu-qa-automation-era-agentilor-ai': '/en/articles/qa-automation-interview-ai-agents',
    '/en/articles/qa-automation-2029-viitor': '/en/articles/qa-automation-in-2029',
    '/en/articles/ghid-testare-qa-llm-ai': '/en/articles/qa-testing-for-llms-and-ai',
    '/en/articles/cnp-din-perspectiva-qa': '/en/articles/romanian-cnp-qa-perspective',
    '/en/articles/ghid-selectoare-playwright': '/en/articles/playwright-selector-guide',
    '/ro/articles/10-real-world-qa-interview-scenarios': '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior',
    '/ro/articles/istqb-ctfl-30-day-study-plan': '/ro/articles/plan-studiu-istqb-ctfl-30-zile',
    '/ro/articles/ai-didnt-shrink-qa-it-made-it-bigger': '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare',
    '/ro/articles/qa-automation-interview-ai-agents': '/ro/articles/interviu-qa-automation-era-agentilor-ai',
    '/ro/articles/qa-automation-in-2029': '/ro/articles/qa-automation-2029-viitor',
    '/ro/articles/qa-testing-for-llms-and-ai': '/ro/articles/ghid-testare-qa-llm-ai',
    '/ro/articles/romanian-cnp-qa-perspective': '/ro/articles/cnp-din-perspectiva-qa',
    '/ro/articles/playwright-selector-guide': '/ro/articles/ghid-selectoare-playwright'
};

/**
 * Turns a clean route (/en/articles/slug) into the real page URL the static
 * Apache host serves (/en/articles/slug.html). Paths that already end in .html
 * or a slash (directory index) are returned unchanged; query and hash are kept.
 */
export function toPageUrl(path) {
    if (!path || typeof path !== 'string') return path;
    const cut = path.search(/[?#]/);
    const base = cut === -1 ? path : path.slice(0, cut);
    const tail = cut === -1 ? '' : path.slice(cut);
    if (!base || base.endsWith('/') || /\.html$/.test(base)) return path;
    return base + '.html' + tail;
}

/**
 * Normalizes a URL path by removing search, hash, trailing slashes, and .html extension.
 */
export function normalizePath(path) {
    if (!path || typeof path !== 'string') return '';
    return path.split('?')[0].split('#')[0].replace(/\.html$/, '').replace(/\/$/, '');
}

/**
 * Determines the correct destination URL when switching languages or following naive article links.
 */
export function getCorrectLanguageSwitchRoute(currentPath, targetPath) {
    const cleanTarget = normalizePath(targetPath);
    const cleanCurrent = normalizePath(currentPath);

    if (NAIVE_SWITCH_MAP[cleanTarget]) {
        return toPageUrl(NAIVE_SWITCH_MAP[cleanTarget]);
    }

    // If target is already the correct mapped destination, no rewrite needed
    if (ARTICLE_LOCALE_MAP[cleanCurrent] && normalizePath(ARTICLE_LOCALE_MAP[cleanCurrent]) === cleanTarget) {
        return null;
    }

    const isLangSwitch = (cleanCurrent.startsWith('/ro/') && cleanTarget.startsWith('/en/')) ||
                         (cleanCurrent.startsWith('/en/') && cleanTarget.startsWith('/ro/'));

    if (isLangSwitch && ARTICLE_LOCALE_MAP[cleanCurrent]) {
        return toPageUrl(ARTICLE_LOCALE_MAP[cleanCurrent]);
    }

    return null;
}

/**
 * Returns the mapped target route if an article URL is a broken naive translation link.
 */
export function getMappedArticleRoute(path) {
    const clean = normalizePath(path);
    return NAIVE_SWITCH_MAP[clean] ? toPageUrl(NAIVE_SWITCH_MAP[clean]) : null;
}

/**
 * Updates DOM translation switcher links to point to the exact mapped translated article.
 */
export function updateTranslationLinks({ pathname = '/', doc = typeof document !== 'undefined' ? document : null }) {
    if (!doc) return;
    const cleanPath = normalizePath(pathname);
    const targetPath = toPageUrl(ARTICLE_LOCALE_MAP[cleanPath]);
    if (!targetPath) return;

    const links = doc.querySelectorAll('a');
    links.forEach((link) => {
        const href = link.getAttribute('href');
        if (!href) return;

        if (cleanPath.startsWith('/ro/') && (href.startsWith('/en/') || href.includes('/en/articles/'))) {
            link.setAttribute('href', targetPath);
        } else if (cleanPath.startsWith('/en/') && (href.startsWith('/ro/') || href.includes('/ro/articles/'))) {
            link.setAttribute('href', targetPath);
        }
    });
}

/**
 * Handle Route Guard Logic
 */
export async function handleRouteGuard({ to, isAuth, cursuriPermise = '', pathname = '/', kindeClient, showToastFn = showToast, router, beforeSignOut }) {
    const cleanTo = normalizePath(to);

    // Only intercept if `to` is a broken naive route that needs rewriting
    if (NAIVE_SWITCH_MAP[cleanTo]) {
        const target = toPageUrl(NAIVE_SWITCH_MAP[cleanTo]);
        if (router?.go) {
            router.go(target);
        } else if (typeof window !== 'undefined') {
            window.location.href = target;
        }
        return false;
    }

    if (to.includes('/auth')) {
        if (isAuth) {
            if (to.includes('register')) {
                const isEn = pathname.startsWith('/en/');
                showToastFn(
                    isEn
                        ? 'You are already signed in! Your progress is tracked automatically.'
                        : 'Ești deja autentificat! Progresul tău este urmărit și salvat automat.',
                    'success'
                );
                return false;
            }
            // P2-3: forget the signed-in flag and remember this page, so Kinde's logout brings the visitor back here
            try {
                if (typeof window !== 'undefined' && window.localStorage) {
                    window.localStorage.removeItem(SIGNED_IN_FLAG)
                    window.localStorage.setItem(POST_LOGOUT_KEY, pathname)
                }
                if (typeof document !== 'undefined') document.documentElement.classList.remove('qa-signed-in')
            } catch {}
            // P2-3 item 10: save the progress to the account and remove it from this device (prepareSignOut)
            if (typeof beforeSignOut === 'function') {
                try {
                    await beforeSignOut();
                } catch {}
            }
            if (kindeClient?.logout) await kindeClient.logout();
        } else {
            const authOptions = kindeAuthOptions(to, pathname);
            if (to.includes('register') && kindeClient?.register) {
                // P1-2: count the click and remember which button started the sign-up (returned by Kinde in app_state)
                const source = getSignupSource(to);
                trackEvent('signup_click', { source, page: pathname, lang: authOptions.authUrlParams.lang });
                await kindeClient.register({ ...authOptions, app_state: { [KINDE_SOURCE_KEY]: source } });
            } else if (kindeClient?.login) {
                await kindeClient.login(authOptions);
            }
        }
        return false;
    }

    if (to.includes('/premium/') && !isPublicPremiumSyllabus(to)) {
        if (!isAuth) {
            // P1-7: guests opening a premium lesson get the free sign-up (src=premium_gate) instead of login.
            // Kinde's sign-up page links to "Sign in" for people who already have an account.
            const authOptions = kindeAuthOptions(to, pathname);
            if (kindeClient?.register) {
                trackEvent('signup_click', { source: 'premium_gate', page: pathname, lang: authOptions.authUrlParams.lang });
                await kindeClient.register({ ...authOptions, app_state: { [KINDE_SOURCE_KEY]: 'premium_gate' } });
            } else if (kindeClient?.login) {
                await kindeClient.login(authOptions);
            }
            return false;
        }

        // Faza 1: signed-in users always reach the lesson page. Its paid body comes from the
        // premium-content server function, which checks BOTH the Kinde course code and Buy Me a Coffee
        // purchases (entitlements table). Users without access get the PRO panel from <PremiumLesson>.
        // The Kinde code alone cannot decide here: buyers via Buy Me a Coffee do not have it.
    }

    return true;
}

