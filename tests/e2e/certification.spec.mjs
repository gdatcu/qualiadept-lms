import { test, expect } from '@playwright/test'

const MOCK_CERT = {
  certificate_code: 'QA-2026-SEC-7K3M9P',
  holder_name: 'Elena Popescu',
  course_slug: 'security-testing-owasp',
  course_title_ro: 'Security Testing Aplicat pentru QA (OWASP Top 10)',
  course_title_en: 'Applied Security Testing for QA (OWASP Top 10)',
  tier: 'standard',
  hours_invested: 24,
  lessons_completed: 8,
  labs_completed: 10,
  practical_passed_count: 3,
  practical_total_count: 3,
  exam_score_pct: 95,
  skills_ro: ['OWASP Top 10:2021 & Threat Modeling', 'Detectare SQL Injection & XSS'],
  skills_en: ['OWASP Top 10:2021 & Threat Modeling', 'SQL Injection & XSS Detection'],
  disclaimer_ro: 'Certificat de absolvire emis de QualiAdept.',
  disclaimer_en: 'Certificate of Completion issued by QualiAdept.',
  is_public: true,
  status: 'valid',
  issued_at: '2026-12-11T12:00:00Z'
}

test.describe('Certification Exam, Public Verify & My Certificates E2E', () => {
  test('public /ro/verify renders an authentic certificate from ?id= query param', async ({ page }) => {
    await page.route('**/functions/v1/cert-verify*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'valid', certificate: MOCK_CERT })
      })
    })

    await page.goto('/ro/verify?id=QA-2026-SEC-7K3M9P')

    await expect(page.locator('.verify-pill-ok')).toContainText('Certificat valid')
    await expect(page.locator('.verify-card h2')).toHaveText('Elena Popescu')
    await expect(page.locator('.verify-metrics')).toContainText('24 h')
    await expect(page.locator('.verify-metrics')).toContainText('95%')
    await expect(page.locator('.verify-metrics')).toContainText('3 din 3')
    await expect(page.locator('.verify-issuer')).toContainText('CUI 53430793')
  })

  test('public /en/verify renders NOT FOUND for unknown certificate ID', async ({ page }) => {
    await page.route('**/functions/v1/cert-verify*', async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'not_found' })
      })
    })

    await page.goto('/en/verify?id=QA-2026-SEC-000000')
    await expect(page.locator('.verify-pill-bad')).toContainText('No certificate found')
  })

  test('authenticated student completes Honor Code + Hybrid Exam (Part A & Part B) and earns certificate', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('e2e_mock_auth', 'true')
    })

    await page.route('**/functions/v1/cert-eligibility', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          eligible: true,
          course: {
            course_slug: 'security-testing-owasp',
            title_ro: MOCK_CERT.course_title_ro,
            title_en: MOCK_CERT.course_title_en,
            estimated_hours: 24,
            exam_question_count: 1,
            practical_challenge_count: 1,
            time_limit_minutes: 25,
            pass_threshold_pct: 80,
            skills_ro: MOCK_CERT.skills_ro,
            skills_en: MOCK_CERT.skills_en
          },
          progress: {
            lessonsCompleted: 8,
            totalSessions: 8,
            lessonsPct: 100,
            labsCompleted: 10,
            minLessonsPct: 70,
            minLabsCount: 5,
            meetsLessons: true,
            meetsLabs: true
          },
          cooldownUntil: null,
          existingCertificate: null,
          user: { name: 'Elena Popescu', email: 'elena@qualiadept.eu' }
        })
      })
    })

    await page.route('**/functions/v1/cert-start-exam', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          attempt_id: 'attempt-e2e-1',
          expires_at: new Date(Date.now() + 25 * 60 * 1000).toISOString(),
          time_limit_minutes: 25,
          pass_threshold_pct: 80,
          questions: [
            {
              id: 'sec-q01',
              module_tag: 'A01-AccessControl',
              text: 'Ce vulnerabilitate permite citirea facturii altui utilizator schimbând ID-ul din URL?',
              options: ['IDOR / BOLA', 'CSRF', 'SSRF', 'XSS']
            }
          ],
          practical_challenges: [
            {
              id: 'sec-p01',
              module_tag: 'A01-AccessControl',
              challenge_type: 'http_request',
              title: 'Demonstrație IDOR / BOLA',
              prompt: 'Modifică cererea pentru contul #1043.',
              context_snippet: 'GET /api/v1/accounts/{id}/statement',
              starter_input: 'GET /api/v1/accounts/1042/statement HTTP/1.1'
            }
          ]
        })
      })
    })

    await page.route('**/functions/v1/cert-submit-exam', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          passed: true,
          expired: false,
          score_pct: 95,
          correct_count: 1,
          total_count: 1,
          practical_passed_count: 3,
          practical_total_count: 3,
          pass_threshold_pct: 80,
          certificate: MOCK_CERT
        })
      })
    })

    await page.goto('/ro/sessions/security-testing-owasp/certification')

    // Sign Honor Code & start exam
    const honorCheckboxes = page.locator('.cert-honor-box input[type="checkbox"]')
    await honorCheckboxes.nth(0).check()
    await page.getByRole('button', { name: /Încep examenul/i }).click()

    // Answer Part A MCQ
    await page.locator('.cert-option').first().click()
    await page.getByRole('button', { name: /Mergi la partea B/i }).click()

    // Solve Part B practical challenge
    await page.locator('.cert-code-textarea').fill('GET /api/v1/accounts/1043/statement HTTP/1.1\nAuthorization: Bearer tok')
    await page.getByRole('button', { name: /Trimite examenul complet/i }).click()

    // Certificate issued screen
    await expect(page.locator('.cert-status-valid')).toContainText('Certificat emis')
    await expect(page.locator('.cert-code-chip')).toHaveText('QA-2026-SEC-7K3M9P')
    await expect(page.locator('.cert-btn-linkedin')).toBeVisible()
  })

  test('/ro/certificates lists earned certificates and toggles GDPR visibility', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('e2e_mock_auth', 'true')
    })

    await page.route('**/functions/v1/cert-visibility', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ certificates: [MOCK_CERT] })
        })
      } else {
        const payload = route.request().postDataJSON()
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            updated: { certificate_code: payload.certificate_code, is_public: payload.is_public }
          })
        })
      }
    })

    await page.goto('/ro/certificates')

    await expect(page.locator('.my-certs-code')).toHaveText('QA-2026-SEC-7K3M9P')
    const toggle = page.locator('.my-certs-toggle input[type="checkbox"]')
    await expect(toggle).toBeChecked()
    await toggle.uncheck()
    await expect(toggle).not.toBeChecked()
  })
})
