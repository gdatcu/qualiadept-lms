import { describe, it, expect } from 'vitest'
import { getPostAuthRedirect } from '../../.vitepress/theme/utils.mjs'

const SITE = 'https://qualiadept.eu'

describe('getPostAuthRedirect — P1-3 return to the same page after sign-in', () => {
    it('returns the lesson page the visitor started from, keeping its query and hash', () => {
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/en/sessions/masterclass-qa-manual/session-2.html?tab=lab#ex-3` }, SITE))
            .toBe('/en/sessions/masterclass-qa-manual/session-2.html?tab=lab#ex-3')
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/ro/certificates.html` }, SITE)).toBe('/ro/certificates.html')
    })

    it('keeps the language when sign-up started on an auth page', () => {
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/en/auth.html?mode=register&src=direct` }, SITE)).toBe('/en/')
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/ro/auth?mode=register` }, SITE)).toBe('/ro/')
    })

    it('removes OAuth and sign-up parameters from the target', () => {
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/ro/articles/?code=abc&state=xyz&mode=register&page=2` }, SITE))
            .toBe('/ro/articles/?page=2')
    })

    it('falls back to /ro/ for other sites, non-language paths and missing or broken values', () => {
        expect(getPostAuthRedirect({ kindeOriginUrl: 'https://evil.example/ro/' }, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/` }, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/admin` }, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect({ kindeOriginUrl: 'http://[bad' }, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect({}, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect(null, SITE)).toBe('/ro/')
        expect(getPostAuthRedirect({ kindeOriginUrl: `${SITE}/en/` }, 'not a url')).toBe('/ro/')
    })

    it('works inside the Android app, whose origin is https://localhost', () => {
        expect(getPostAuthRedirect({ kindeOriginUrl: 'https://localhost/en/verify.html' }, 'https://localhost')).toBe('/en/verify.html')
    })
})
