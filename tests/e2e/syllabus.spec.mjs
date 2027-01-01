import { test, expect } from '@playwright/test'

// P2-4: lesson videos and slides load only after a click. Retry the click until the frame shows,
// in case it lands before the page has hydrated.
async function openEmbed(page, kind) {
    const frame = page.locator(`.qa-embed--${kind} iframe`)
    await expect(async () => {
        if ((await frame.count()) === 0) await page.locator(`.qa-embed--${kind} .qa-embed-start`).click({ timeout: 2000 })
        await expect(frame).toBeVisible({ timeout: 2000 })
    }).toPass({ timeout: 20000 })
}

async function ensureSidebarVisible(page) {
    const sidebar = page.locator('.VPSidebar')
    if (!(await sidebar.isVisible())) {
        const menuBtn = page.locator('.VPLocalNav button.menu').first()
        if (await menuBtn.isVisible()) {
            await menuBtn.click()
        }
    }
    return sidebar
}

test.describe('Course Syllabus & PDF Link E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
            localStorage.setItem('e2e_mock_auth', 'true');
        });
    });

    test('verifies PDF download button on IT Masterclass syllabus page', async ({ page }) => {
        await page.goto('/ro/sessions/it-made-easy/syllabus')
        
        const downloadBtn = page.locator('a.download-btn')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/it-made-easy/syllabus.pdf')
    })

    test('verifies session 1 rendering and PDF link for IT Masterclass', async ({ page }) => {
        await page.goto('/ro/sessions/it-made-easy/session-1')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 1: Procesorul (CPU)')

        const downloadBtn = page.locator('a.download-btn')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/it-made-easy/session-1.pdf')
    })

    test('verifies sidebar module navigation for IT Masterclass', async ({ page }) => {
        await page.goto('/ro/sessions/it-made-easy/syllabus')
        
        const sidebar = await ensureSidebarVisible(page)
        await expect(sidebar).toBeVisible()
        await expect(sidebar).toContainText('Modulul 1: Hardware')
        await expect(sidebar).toContainText('Modulul 2: Logică Digitală')
        await expect(sidebar).toContainText('Modulul 3: De la Cod la Imagine')
        await expect(sidebar).toContainText('Modulul 4: Lumea Interconectată')
    })

    test('verifies session 1.2 rendering and PDF link for QA Masterclass', async ({ page }) => {
        await page.goto('/ro/sessions/masterclass-qa-manual/session-1-2')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 1.2: Cele 7 Principii ale Testării')

        const downloadBtn = page.locator('a.download-btn')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/masterclass-qa-manual/session-1-2.pdf')
    })

    test('verifies session 3 rendering and PDF link for QA Masterclass', async ({ page }) => {
        await page.goto('/ro/sessions/masterclass-qa-manual/session-3')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 3: Testarea Statică')

        const downloadBtn = page.locator('a.download-btn')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/masterclass-qa-manual/session-3.pdf')
    })

    test('verifies session 2 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/ro/sessions/premium/typescript-playwright/session-2')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 2: CSS modern și selectoare DOM')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-2.pdf')
    })

    test('verifies English session 2 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/en/sessions/premium/typescript-playwright/session-2')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Session 2: Modern CSS and DOM Selectors')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-2-en.pdf')
    })

    test('verifies session 3 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/ro/sessions/premium/typescript-playwright/session-3')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 3: JavaScript pentru QA Automation')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-3.pdf')
    })

    test('verifies English session 3 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/en/sessions/premium/typescript-playwright/session-3')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Session 3: JavaScript for QA Automation')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-3-en.pdf')
    })

    test('verifies session 4 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/ro/sessions/premium/typescript-playwright/session-4')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 4: Manipularea DOM-ului')

        const downloadBtn = page.locator('a.download-btn[href*="session-4.pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-4.pdf')

        const extraDownloadBtn = page.locator('a.download-btn[href*="session-4-extra.pdf"]').first()
        await expect(extraDownloadBtn).toBeVisible()
        await expect(extraDownloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-4-extra.pdf')

        const youtubeLink = page.locator('a.download-btn[href*="youtube.com"]')
        await expect(youtubeLink).toBeVisible()
        await expect(youtubeLink).toHaveAttribute('href', 'https://youtube.com/live/-VAbQMv1V24')

        // P2-4: no YouTube request on page open; the recording loads after a click
        await expect(page.locator('iframe[src*="youtube"], iframe[src*="docs.google"]')).toHaveCount(0)
        await openEmbed(page, 'youtube')
        const youtubeIframe = page.locator('iframe[src*="youtube-nocookie.com/embed/-VAbQMv1V24"]')
        await expect(youtubeIframe).toBeVisible()
    })

    test('verifies English session 4 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/en/sessions/premium/typescript-playwright/session-4')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Session 4: DOM Manipulation with JavaScript')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-4-en.pdf')

        const youtubeLink = page.locator('a.download-btn[href*="youtube.com"]')
        await expect(youtubeLink).toBeVisible()
        await expect(youtubeLink).toHaveAttribute('href', 'https://youtube.com/live/-VAbQMv1V24')

        await expect(page.locator('iframe[src*="youtube"], iframe[src*="docs.google"]')).toHaveCount(0)
        await openEmbed(page, 'youtube')
        const youtubeIframe = page.locator('iframe[src*="youtube-nocookie.com/embed/-VAbQMv1V24"]')
        await expect(youtubeIframe).toBeVisible()
    })

    test('verifies session 5 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/ro/sessions/premium/typescript-playwright/session-5')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 5: JavaScript Asincron')

        const downloadBtn = page.locator('a.download-btn[href*="session-5.pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-5.pdf')

        const youtubeLink = page.locator('a.download-btn[href*="youtube.com/live/vY5RGbZ0E7o"]')
        await expect(youtubeLink).toBeVisible()

        // P2-4: nothing third-party loads until the learner asks for it
        await expect(page.locator('iframe[src*="youtube"], iframe[src*="docs.google"]')).toHaveCount(0)
        await expect(page.locator('.qa-embed-start')).toHaveCount(2)
        await expect(page.locator('.qa-embed--youtube .qa-embed-start')).toContainText('Pornește înregistrarea')
        await openEmbed(page, 'youtube')
        const youtubeIframe = page.locator('iframe[src*="youtube-nocookie.com/embed/vY5RGbZ0E7o"]')
        await expect(youtubeIframe).toBeVisible()

        await openEmbed(page, 'slides')
        const iframe = page.locator('iframe[src*="docs.google.com/presentation"]')
        await expect(iframe).toBeVisible()
    })

    test('verifies English session 5 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/en/sessions/premium/typescript-playwright/session-5')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Session 5: Asynchronous JavaScript')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-5-en.pdf')
    })

    test('verifies session 6 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/ro/sessions/premium/typescript-playwright/session-6')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Sesiunea 6: Workshop Practic')

        const downloadBtn = page.locator('a.download-btn[href*="session-6.pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-6.pdf')
    })

    test('verifies English session 6 rendering and PDF link for TypeScript & Playwright', async ({ page }) => {
        await page.goto('/en/sessions/premium/typescript-playwright/session-6')
        
        const h1 = page.locator('h1')
        await expect(h1).toContainText('Session 6: Practical Workshop')

        const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/premium/typescript-playwright/session-6-en.pdf')
    })

    const itMadeEasySessions = [
        { n: 1, ro: 'Sesiunea 1: Procesorul (CPU)', en: 'Session 1: The Processor (CPU)' },
        { n: 2, ro: 'Sesiunea 2: Ierarhia Memoriei și Magistralele', en: 'Session 2: Memory Hierarchy and Buses' },
        { n: 3, ro: 'Sesiunea 3: Universul Binar și Porțile Logice', en: 'Session 3: The Binary Universe and Logic Gates' },
        { n: 4, ro: 'Sesiunea 4: Sistemul de Operare', en: 'Session 4: The Operating System' },
        { n: 5, ro: 'Sesiunea 5: Limbaje de Programare, Compilare și Execuție', en: 'Session 5: Programming Languages, Compilation and Execution' },
        { n: 6, ro: 'Sesiunea 6: Grafică, Periferice și Interfață', en: 'Session 6: Graphics, Peripherals and Interface' },
        { n: 7, ro: 'Sesiunea 7: Rețele, Internet și Protocoale', en: 'Session 7: Networks, Internet and Protocols' },
        { n: 8, ro: 'Sesiunea 8: Cloud, Criptografie și Inteligență Artificială', en: 'Session 8: Cloud, Cryptography and Artificial Intelligence' }
    ]

    test('verifies English syllabus page and PDF link for IT Made Easy', async ({ page }) => {
        await page.goto('/en/sessions/it-made-easy/syllabus')

        const downloadBtn = page.locator('a.download-btn')
        await expect(downloadBtn).toBeVisible()
        await expect(downloadBtn).toHaveAttribute('href', '/pdfs/sessions/it-made-easy/syllabus-en.pdf')
    })

    for (const s of itMadeEasySessions) {
        test(`verifies session ${s.n} rendering, images, and PDF link for IT Made Easy (RO)`, async ({ page }) => {
            await page.goto(`/ro/sessions/it-made-easy/session-${s.n}`)

            const h1 = page.locator('h1')
            await expect(h1).toContainText(s.ro)

            const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
            await expect(downloadBtn).toBeVisible()
            await expect(downloadBtn).toHaveAttribute('href', `/pdfs/sessions/it-made-easy/session-${s.n}.pdf`)

            await expect(page.locator('.vp-doc img').first()).toBeVisible()
            await expect(page.locator('.vp-doc .custom-block').first()).toBeVisible()
        })

        test(`verifies session ${s.n} rendering, images, and PDF link for IT Made Easy (EN)`, async ({ page }) => {
            await page.goto(`/en/sessions/it-made-easy/session-${s.n}`)

            const h1 = page.locator('h1')
            await expect(h1).toContainText(s.en)

            const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
            await expect(downloadBtn).toBeVisible()
            await expect(downloadBtn).toHaveAttribute('href', `/pdfs/sessions/it-made-easy/session-${s.n}-en.pdf`)

            await expect(page.locator('.vp-doc img').first()).toBeVisible()
            await expect(page.locator('.vp-doc .custom-block').first()).toBeVisible()
        })
    }

    const qaManualSessions = [
        { slug: 'session-1', ro: 'Sesiunea 1: Concepte de Bază și Psihologia Testării', en: 'Session 1: Core Concepts and the Psychology of Testing', sql: false },
        { slug: 'session-1-2', ro: 'Sesiunea 1.2: Cele 7 Principii ale Testării', en: 'Session 1.2: The 7 Principles of Testing', sql: false },
        { slug: 'session-2', ro: 'Sesiunea 2: Planificarea Testării (Test Plan)', en: 'Session 2: Test Planning (Test Plan)', sql: false },
        { slug: 'session-3', ro: 'Sesiunea 3: Testarea Statică', en: 'Session 3: Static Testing', sql: false },
        { slug: 'session-4', ro: 'Sesiunea 4: Introducere în Jira & Test Management', en: 'Session 4: Introduction to Jira & Test Management', sql: false },
        { slug: 'session-5', ro: 'Sesiunea 5: Tehnici Blackbox (Design-ul Testelor)', en: 'Session 5: Black-box Techniques (Test Design)', sql: false },
        { slug: 'session-6', ro: 'Sesiunea 6: Introducere în Whitebox Testing', en: 'Session 6: Introduction to White-box Testing', sql: false },
        { slug: 'session-7', ro: 'Sesiunea 7: GUI Testing', en: 'Session 7: GUI Testing', sql: false },
        { slug: 'session-8', ro: 'Sesiunea 8: Bazele API Testing și Postman', en: 'Session 8: API Testing Fundamentals and Postman', sql: false },
        { slug: 'session-9', ro: 'Sesiunea 9: Testare Avansată în Postman', en: 'Session 9: Advanced Testing in Postman', sql: false },
        { slug: 'session-10', ro: 'Sesiunea 10: Rulare Colecții cu Newman', en: 'Session 10: Running Collections with Newman', sql: false },
        { slug: 'session-11', ro: 'Sesiunea 11: Teoria Bazelor de Date Relaționale', en: 'Session 11: Relational Database Theory', sql: true },
        { slug: 'session-12', ro: 'Sesiunea 12: Practică DDL', en: 'Session 12: DDL Practice', sql: true },
        { slug: 'session-13', ro: 'Sesiunea 13: Practică DML', en: 'Session 13: DML Practice', sql: true },
        { slug: 'session-14', ro: 'Sesiunea 14: Practică DQL', en: 'Session 14: DQL in Practice', sql: true },
        { slug: 'session-15', ro: 'Sesiunea 15: Pregătire ISTQB Foundation Level', en: 'Session 15: ISTQB Foundation Level Preparation', sql: false },
        { slug: 'final-project', ro: 'Proiectul Final: Testarea cap-la-cap a unei aplicații reale', en: 'Final Project: End-to-End Testing of a Real Application', sql: true }
    ]

    test('verifies Romanian syllabus page, sidebar modules, PDF and SQL links for QA Manual Masterclass', async ({ page }) => {
        await page.goto('/ro/sessions/masterclass-qa-manual/syllabus')

        await expect(page.locator('h1')).toContainText('Masterclass QA Manual')

        const pdfBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(pdfBtn).toBeVisible()
        await expect(pdfBtn).toHaveAttribute('href', '/pdfs/sessions/masterclass-qa-manual/syllabus.pdf')

        const sqlBtn = page.locator('a.download-btn[href*="SAMPLE_DB.sql"]')
        await expect(sqlBtn).toBeVisible()
        await expect(sqlBtn).toHaveAttribute('href', '/sql/masterclass-qa-manual/SAMPLE_DB.sql')

        const sidebar = await ensureSidebarVisible(page)
        await expect(sidebar).toBeVisible()
        await expect(sidebar).toContainText('Modulul 1: Fundamentele')
        await expect(sidebar).toContainText('Modulul 2: Tehnici de Design')
        await expect(sidebar).toContainText('Modulul 3: Testare Web și API')
        await expect(sidebar).toContainText('Modulul 4: Testarea Bazelor de Date')
        await expect(sidebar).toContainText('Modulul 5: Pregătire Carieră')
    })

    test('verifies English syllabus page, sidebar modules, PDF and SQL links for QA Manual Masterclass', async ({ page }) => {
        await page.goto('/en/sessions/masterclass-qa-manual/syllabus')

        await expect(page.locator('h1')).toContainText('Masterclass Manual QA')

        const pdfBtn = page.locator('a.download-btn[href*=".pdf"]')
        await expect(pdfBtn).toBeVisible()
        await expect(pdfBtn).toHaveAttribute('href', '/pdfs/sessions/masterclass-qa-manual/syllabus-en.pdf')

        const sqlBtn = page.locator('a.download-btn[href*="SAMPLE_DB.sql"]')
        await expect(sqlBtn).toBeVisible()
        await expect(sqlBtn).toHaveAttribute('href', '/sql/masterclass-qa-manual/SAMPLE_DB.sql')

        const sidebar = await ensureSidebarVisible(page)
        await expect(sidebar).toBeVisible()
        await expect(sidebar).toContainText('Module 1: Fundamentals')
        await expect(sidebar).toContainText('Module 2: Test Design')
        await expect(sidebar).toContainText('Module 3: Web and API Testing')
        await expect(sidebar).toContainText('Module 4: Database Testing')
        await expect(sidebar).toContainText('Module 5: Career Preparation')
    })

    for (const s of qaManualSessions) {
        test(`verifies ${s.slug} rendering, images, and PDF link for QA Manual Masterclass (RO)`, async ({ page }) => {
            await page.goto(`/ro/sessions/masterclass-qa-manual/${s.slug}`)

            await expect(page.locator('h1')).toContainText(s.ro)

            const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
            await expect(downloadBtn).toBeVisible()
            await expect(downloadBtn).toHaveAttribute('href', `/pdfs/sessions/masterclass-qa-manual/${s.slug}.pdf`)

            if (s.sql) {
                const sqlBtn = page.locator('a.download-btn[href*="SAMPLE_DB.sql"]')
                await expect(sqlBtn).toBeVisible()
            }

            await expect(page.locator('.vp-doc img').first()).toBeVisible()
            await expect(page.locator('.vp-doc .custom-block').first()).toBeVisible()
        })

        test(`verifies ${s.slug} rendering, images, and PDF link for QA Manual Masterclass (EN)`, async ({ page }) => {
            await page.goto(`/en/sessions/masterclass-qa-manual/${s.slug}`)

            await expect(page.locator('h1')).toContainText(s.en)

            const downloadBtn = page.locator('a.download-btn[href*=".pdf"]')
            await expect(downloadBtn).toBeVisible()
            await expect(downloadBtn).toHaveAttribute('href', `/pdfs/sessions/masterclass-qa-manual/${s.slug}-en.pdf`)

            if (s.sql) {
                const sqlBtn = page.locator('a.download-btn[href*="SAMPLE_DB.sql"]')
                await expect(sqlBtn).toBeVisible()
            }

            await expect(page.locator('.vp-doc img').first()).toBeVisible()
            await expect(page.locator('.vp-doc .custom-block').first()).toBeVisible()
        })
    }

    test('verifies Security Testing OWASP syllabus, PDFs, images, and 15 interactive challenges (RO & EN)', async ({ page }) => {
        await page.goto('/ro/sessions/security-testing-owasp/syllabus')
        await expect(page.locator('h1')).toContainText('Security Testing')
        await expect(page.locator('a[href="/pdfs/sessions/security-testing-owasp/syllabus.pdf"]').first()).toBeVisible()

        await page.goto('/en/sessions/security-testing-owasp/syllabus')
        await expect(page.locator('h1')).toContainText('Security Testing')
        await expect(page.locator('a[href="/pdfs/sessions/security-testing-owasp/syllabus-en.pdf"]').first()).toBeVisible()

        for (const [lang, suffix] of [['ro', ''], ['en', '-en']]) {
            await page.goto(`/${lang}/sessions/security-testing-owasp/session-1`)
            await expect(page.locator('.qa-ic-card')).toHaveCount(15)
            await expect(page.locator('.vp-doc img').first()).toBeVisible()
            await expect(page.locator(`a[href="/pdfs/sessions/security-testing-owasp/session-1${suffix}.pdf"]`).first()).toBeVisible()
        }
    })
})

// L-21 (1 Jan 2027, live bug): with 8 of 41 Embedded & HIL lessons done, "Continuă cursul" opened session 1.
// The button must follow the progress saved in this browser (the same keys cloud sync writes) for THIS course.
test.describe('Syllabus course-start button follows saved progress (L-21)', () => {
    const LESSONS = 'qualiadept_completed_lessons_v1'
    const LAST = 'qualiadept_last_lesson_v1'
    const hilDone = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`/sessions/embedded-hil/session-${i + 1}`, true]))

    async function seed(page, completed, last = null) {
        await page.addInitScript(([lessonsKey, lastKey, c, l]) => {
            localStorage.setItem(lessonsKey, JSON.stringify(c))
            if (l) localStorage.setItem(lastKey, l)
        }, [LESSONS, LAST, completed, last])
    }

    async function openSyllabus(page, url) {
        await page.goto(url)
        // mounted: the header adds html.qa-syllabus on mount, then the link follows the saved progress
        await expect(page.locator('html.qa-syllabus')).toHaveCount(1, { timeout: 20000 })
        return page.getByTestId('course-start')
    }

    test('guest with nothing saved: "Începe Sesiunea 1" opens session 1', async ({ page }) => {
        const start = await openSyllabus(page, '/ro/sessions/embedded-hil/syllabus')
        await expect(start).toHaveText('Începe Sesiunea 1')
        await expect(start).toHaveAttribute('href', '/ro/sessions/embedded-hil/session-1')
    })

    test('8 lessons done, no last lesson (synced from another device): opens session 9', async ({ page }) => {
        await seed(page, hilDone(8))
        const start = await openSyllabus(page, '/ro/sessions/embedded-hil/syllabus')
        await expect(start).toHaveText('Continuă cursul')
        await expect(start).toHaveAttribute('href', '/ro/sessions/embedded-hil/session-9')
        await start.click()
        await expect(page).toHaveURL(/\/ro\/sessions\/embedded-hil\/session-9(\.html)?$/)
    })

    test('English: the last lesson opened and not done comes first', async ({ page }) => {
        await seed(page, hilDone(8), '/sessions/embedded-hil/session-12')
        const start = await openSyllabus(page, '/en/sessions/embedded-hil/syllabus')
        await expect(start).toHaveText('Continue the course')
        await expect(start).toHaveAttribute('href', '/en/sessions/embedded-hil/session-12')
    })

    test('every published lesson done: the last published one, never a session not written yet', async ({ page }) => {
        await seed(page, hilDone(32))
        const start = await openSyllabus(page, '/ro/sessions/embedded-hil/syllabus')
        await expect(start).toHaveAttribute('href', '/ro/sessions/embedded-hil/session-32')
    })

    test('Agentic Kit: "Continuă kit-ul" opens the next kit lesson', async ({ page }) => {
        await seed(page, { '/sessions/agentic-product-engineering/session-1': true, '/sessions/agentic-product-engineering/session-2': true })
        const start = await openSyllabus(page, '/ro/sessions/agentic-product-engineering/syllabus')
        await expect(start).toHaveText('Continuă kit-ul')
        await expect(start).toHaveAttribute('href', '/ro/sessions/agentic-product-engineering/session-3-lite')
    })
})
