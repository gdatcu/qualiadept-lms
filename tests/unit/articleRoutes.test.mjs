import { describe, it, expect } from 'vitest'
import { normalizePath, toPageUrl, getMappedArticleRoute, getCorrectLanguageSwitchRoute, updateTranslationLinks, ARTICLE_LOCALE_MAP } from '../../.vitepress/theme/utils.mjs'

describe('Article Route Mapping & Translation Switcher Utilities', () => {
    it('normalizes paths properly', () => {
        expect(normalizePath('/ro/articles/ghid-testare-qa-llm-ai.html')).toBe('/ro/articles/ghid-testare-qa-llm-ai')
        expect(normalizePath('/en/articles/qa-testing-for-llms-and-ai/')).toBe('/en/articles/qa-testing-for-llms-and-ai')
        expect(normalizePath('/ro/articles/cnp-din-perspectiva-qa.html?tab=1#sec')).toBe('/ro/articles/cnp-din-perspectiva-qa')
        expect(normalizePath('')).toBe('')
        expect(normalizePath(null)).toBe('')
    })

    it('returns proper mapped article routes in both directions via ARTICLE_LOCALE_MAP', () => {
        expect(ARTICLE_LOCALE_MAP['/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior']).toBe('/en/articles/10-real-world-qa-interview-scenarios')
        expect(ARTICLE_LOCALE_MAP['/en/articles/10-real-world-qa-interview-scenarios']).toBe('/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/plan-studiu-istqb-ctfl-30-zile']).toBe('/en/articles/istqb-ctfl-30-day-study-plan')
        expect(ARTICLE_LOCALE_MAP['/en/articles/istqb-ctfl-30-day-study-plan']).toBe('/ro/articles/plan-studiu-istqb-ctfl-30-zile')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare']).toBe('/en/articles/ai-didnt-shrink-qa-it-made-it-bigger')
        expect(ARTICLE_LOCALE_MAP['/en/articles/ai-didnt-shrink-qa-it-made-it-bigger']).toBe('/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/interviu-qa-automation-era-agentilor-ai']).toBe('/en/articles/qa-automation-interview-ai-agents')
        expect(ARTICLE_LOCALE_MAP['/en/articles/qa-automation-interview-ai-agents']).toBe('/ro/articles/interviu-qa-automation-era-agentilor-ai')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/qa-automation-2029-viitor']).toBe('/en/articles/qa-automation-in-2029')
        expect(ARTICLE_LOCALE_MAP['/en/articles/qa-automation-in-2029']).toBe('/ro/articles/qa-automation-2029-viitor')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/ghid-testare-qa-llm-ai']).toBe('/en/articles/qa-testing-for-llms-and-ai')
        expect(ARTICLE_LOCALE_MAP['/en/articles/qa-testing-for-llms-and-ai']).toBe('/ro/articles/ghid-testare-qa-llm-ai')
        
        expect(ARTICLE_LOCALE_MAP['/ro/articles/cnp-din-perspectiva-qa']).toBe('/en/articles/romanian-cnp-qa-perspective')
        expect(ARTICLE_LOCALE_MAP['/en/articles/romanian-cnp-qa-perspective']).toBe('/ro/articles/cnp-din-perspectiva-qa')

        expect(ARTICLE_LOCALE_MAP['/ro/articles/ghid-selectoare-playwright']).toBe('/en/articles/playwright-selector-guide')
        expect(ARTICLE_LOCALE_MAP['/en/articles/playwright-selector-guide']).toBe('/ro/articles/ghid-selectoare-playwright')
    })

    it('handles naive language switch paths and language switching', () => {
        // When switcher blindly changes /ro/ to /en/
        expect(getMappedArticleRoute('/en/articles/ghid-testare-qa-llm-ai')).toBe('/en/articles/qa-testing-for-llms-and-ai.html')
        expect(getMappedArticleRoute('/ro/articles/qa-testing-for-llms-and-ai')).toBe('/ro/articles/ghid-testare-qa-llm-ai.html')

        // Valid routes return null from getMappedArticleRoute (no redirect needed)
        expect(getMappedArticleRoute('/ro/articles/ghid-testare-qa-llm-ai')).toBeNull()
        expect(getMappedArticleRoute('/en/articles/qa-testing-for-llms-and-ai')).toBeNull()
    })

    it('updates translation switcher DOM links correctly', () => {
        document.body.innerHTML = `
            <div class="VPNavBarTranslations">
                <a href="/en/articles/ghid-testare-qa-llm-ai.html">English</a>
            </div>
        `
        updateTranslationLinks({
            pathname: '/ro/articles/ghid-testare-qa-llm-ai.html',
            doc: document
        })

        const link = document.querySelector('.VPNavBarTranslations a')
        expect(link.getAttribute('href')).toBe('/en/articles/qa-testing-for-llms-and-ai.html')
    })

    it('builds real .html page URLs that the static host can serve', () => {
        expect(toPageUrl('/en/articles/qa-testing-for-llms-and-ai')).toBe('/en/articles/qa-testing-for-llms-and-ai.html')
        expect(toPageUrl('/ro/articles/cnp-din-perspectiva-qa.html')).toBe('/ro/articles/cnp-din-perspectiva-qa.html')
        expect(toPageUrl('/ro/articles/cnp-din-perspectiva-qa?tab=1#sec')).toBe('/ro/articles/cnp-din-perspectiva-qa.html?tab=1#sec')
        expect(toPageUrl('/en/articles/')).toBe('/en/articles/')
        expect(toPageUrl(undefined)).toBe(undefined)
    })

    it('maps Career Radar #01 in both directions and always lands on an .html page', () => {
        expect(ARTICLE_LOCALE_MAP['/ro/articles/career-radar-01-piata-qa-java-ai']).toBe('/en/articles/career-radar-01-qa-java-ai-market')
        expect(ARTICLE_LOCALE_MAP['/en/articles/career-radar-01-qa-java-ai-market']).toBe('/ro/articles/career-radar-01-piata-qa-java-ai')
        // Naive switch (same slug, other locale) from the RO page
        expect(getCorrectLanguageSwitchRoute('/ro/articles/career-radar-01-piata-qa-java-ai.html', '/en/articles/career-radar-01-piata-qa-java-ai.html'))
            .toBe('/en/articles/career-radar-01-qa-java-ai-market.html')
        expect(getCorrectLanguageSwitchRoute('/en/articles/career-radar-01-qa-java-ai-market.html', '/ro/articles/career-radar-01-qa-java-ai-market.html'))
            .toBe('/ro/articles/career-radar-01-piata-qa-java-ai.html')
    })

    it('maps the virtual threads article (29 Dec 2026) in both directions, including the naive switch', () => {
        expect(ARTICLE_LOCALE_MAP['/ro/articles/virtual-threads-java-interviu']).toBe('/en/articles/java-virtual-threads-interview')
        expect(ARTICLE_LOCALE_MAP['/en/articles/java-virtual-threads-interview']).toBe('/ro/articles/virtual-threads-java-interviu')
        expect(getCorrectLanguageSwitchRoute('/ro/articles/virtual-threads-java-interviu.html', '/en/articles/virtual-threads-java-interviu.html'))
            .toBe('/en/articles/java-virtual-threads-interview.html')
        expect(getCorrectLanguageSwitchRoute('/en/articles/java-virtual-threads-interview.html', '/ro/articles/java-virtual-threads-interview.html'))
            .toBe('/ro/articles/virtual-threads-java-interviu.html')
    })

    it('maps the New Year article (31 Dec 2026) in both directions, including the naive switch', () => {
        expect(ARTICLE_LOCALE_MAP['/ro/articles/anul-nou-in-productie-testare-qa']).toBe('/en/articles/new-year-in-production-qa-testing')
        expect(ARTICLE_LOCALE_MAP['/en/articles/new-year-in-production-qa-testing']).toBe('/ro/articles/anul-nou-in-productie-testare-qa')
        expect(getCorrectLanguageSwitchRoute('/ro/articles/anul-nou-in-productie-testare-qa.html', '/en/articles/anul-nou-in-productie-testare-qa.html'))
            .toBe('/en/articles/new-year-in-production-qa-testing.html')
        expect(getCorrectLanguageSwitchRoute('/en/articles/new-year-in-production-qa-testing.html', '/ro/articles/new-year-in-production-qa-testing.html'))
            .toBe('/ro/articles/anul-nou-in-productie-testare-qa.html')
    })

    it('never returns an extensionless article URL from any locale mapping', () => {
        for (const [from, to] of Object.entries(ARTICLE_LOCALE_MAP)) {
            const naive = from.startsWith('/ro/') ? from.replace('/ro/', '/en/') : from.replace('/en/', '/ro/')
            const mapped = getCorrectLanguageSwitchRoute(from + '.html', naive + '.html')
            expect(mapped).toBe(to + '.html')
        }
    })
})
