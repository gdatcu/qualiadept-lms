import { test, expect } from '@playwright/test'

// Faza 1: the paid body of a premium lesson comes from the premium-content function.
const LESSON = '/ro/sessions/premium/typescript-playwright/session-3'
const FN = '**/functions/v1/premium-content'
const SIGNED = 'https://uibnmpubdszfpuydefkg.supabase.co/storage/v1/object/sign/premium-lessons/typescript-playwright/pdf/session-3.pdf?token=e2e'

async function signedIn(page) {
  await page.addInitScript(() => {
    localStorage.setItem('e2e_mock_auth', 'true')
    Object.defineProperty(window, '__qualiadeptGetAuthToken', {
      configurable: true,
      get: () => async () => 'e2e_mock_jwt_token',
      set: () => {}
    })
  })
}

test.describe('Premium lesson served by the server (Faza 1)', () => {
  test('guest is sent to free sign-up (P1-7 guard) and never receives the lesson body', async ({ page }) => {
    let lessonCalls = 0
    await page.route(FN, (route) => {
      lessonCalls++
      return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"LOGIN_REQUIRED"}' })
    })
    await page.goto(LESSON)
    // The route guard redirects guests opening a premium lesson to Kinde sign-up before the page renders.
    await page.waitForURL(/qualiadeptlms\.kinde\.com/, { timeout: 20000 })
    await expect(page.locator('[data-testid="premium-lesson-body"]')).toHaveCount(0)
    expect(lessonCalls).toBe(0)
  })

  test('signed-in user without the course sees the buy panel', async ({ page }) => {
    await signedIn(page)
    await page.route(FN, (route) => route.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"NOT_ENTITLED"}' }))
    await page.goto(LESSON)
    const panel = page.locator('[data-testid="premium-lesson-locked"]')
    await expect(panel).toBeVisible({ timeout: 20000 })
    await expect(panel.locator('a')).toHaveAttribute('href', '/ro/sessions/premium/typescript-playwright/syllabus')
    await expect(page.locator('[data-testid="premium-lesson-body"]')).toHaveCount(0)
  })

  test('buyer gets the lesson body from the server and the PDF through a signed link', async ({ page, context }) => {
    await signedIn(page)
    const calls = []
    await page.route(FN, async (route) => {
      const body = route.request().postDataJSON()
      calls.push({ body, auth: route.request().headers()['authorization'] })
      if (body.file) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: SIGNED, expiresIn: 120 }) })
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ html: '<div class="qa-premium-rendered"><h2 id="capitol-e2e">Capitol E2E</h2><p>Conținut premium servit de server.</p><h2 id="al-doilea">Al doilea</h2></div>' })
      })
    })
    await context.route('https://uibnmpubdszfpuydefkg.supabase.co/storage/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/pdf', body: '%PDF-1.4\n%%EOF\n' })
    )

    await page.goto(LESSON)
    await expect(page.locator('[data-testid="premium-lesson-body"] h2#capitol-e2e')).toHaveText('Capitol E2E', { timeout: 20000 })
    expect(calls[0].body).toEqual({ course: 'typescript-playwright', lang: 'ro', lesson: 'session-3' })
    expect(calls[0].auth).toBe('Bearer e2e_mock_jwt_token')

    const popupPromise = context.waitForEvent('page')
    await page.locator('a.download-btn[href$="/session-3.pdf"]').first().click()
    const popup = await popupPromise
    await expect.poll(() => calls.some((c) => c.body.file === 'session-3.pdf')).toBe(true)
    await popup.close()
  })
})
