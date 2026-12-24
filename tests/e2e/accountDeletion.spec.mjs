import { test, expect } from '@playwright/test'

// Google Play sprint item 2 (23 Dec 2026): delete-account pages. Backend calls are mocked.
const REQUEST = { requested_at: '2026-12-23T12:00:00Z', due_at: '2027-01-22T12:00:00Z', status: 'pending', lang: 'ro' }

test.describe('Account deletion page', () => {
  test('guest sees how to sign in and the e-mail way', async ({ page }) => {
    await page.goto('/ro/delete-account.html')
    await expect(page.locator('h1')).toContainText('Ștergerea contului QualiAdept')
    await expect(page.locator('.qa-del-login')).toBeVisible()
    await expect(page.locator('.qa-del a[href^="mailto:george@qualiadept.eu"]')).toBeVisible()
    await expect(page.locator('.qa-del-send')).toHaveCount(0)
  })

  test('signed-in student confirms, sends the request and sees the dates', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('e2e_mock_auth', 'true')
    })
    let posted = null
    await page.route('**/functions/v1/account-deletion-request', async (route) => {
      const request = route.request()
      if (request.method() === 'POST') {
        posted = request.postDataJSON()
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ request: REQUEST }) })
        return
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ request: null }) })
    })

    await page.goto('/ro/delete-account.html')
    const send = page.locator('.qa-del-send')
    await expect(send).toBeDisabled()
    await page.locator('.qa-del-confirm').check()
    await expect(send).toBeEnabled()
    await send.click()
    await expect(page.locator('.qa-del-done')).toContainText('23 decembrie 2026')
    await expect(page.locator('.qa-del-done')).toContainText('22 ianuarie 2027')
    expect(posted).toEqual({ confirm: true, lang: 'ro' })
  })

  test('English page', async ({ page }) => {
    await page.goto('/en/delete-account.html')
    await expect(page.locator('h1')).toContainText('Delete your QualiAdept account')
    await expect(page.locator('.qa-del-login')).toHaveText('Log in')
  })
})

test.describe('Play listing link, Romanian browser', () => {
  test.use({ locale: 'ro-RO' })
  test('opens the Romanian page', async ({ page }) => {
    await page.goto('/delete-account.html')
    await expect(page).toHaveURL(/\/ro\/delete-account/)
  })
})

test.describe('Play listing link, other languages', () => {
  test.use({ locale: 'de-DE' })
  test('opens the English page', async ({ page }) => {
    await page.goto('/delete-account.html')
    await expect(page).toHaveURL(/\/en\/delete-account/)
  })
})
