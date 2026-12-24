import { test, expect } from '@playwright/test'

// Google Play sprint item 2 (23 Dec 2026) + automatic deletion (24 Dec 2026): delete-account pages.
// Backend calls are mocked. Due at the start of 31 Dec in Bucharest.
const REQUEST = { requested_at: '2026-12-24T11:00:00Z', due_at: '2026-12-30T22:00:00Z', status: 'pending', lang: 'ro', held: false, confirmation_sent: true }
const TOKEN = 'Q'.repeat(43)
const FN = '**/functions/v1/account-deletion-request'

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
    await expect(page.locator('.qa-del-done')).toContainText('24 decembrie 2026')
    await expect(page.locator('.qa-del-done')).toContainText('31 decembrie 2026')
    await expect(page.locator('.qa-del-done')).toContainText('30 decembrie 2026, inclusiv')
    expect(posted).toEqual({ confirm: true, lang: 'ro' })
  })

  test('signed-in student with an open request cancels it with the button', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('e2e_mock_auth', 'true')
    })
    let posted = null
    await page.route(FN, async (route) => {
      const request = route.request()
      if (request.method() === 'POST') {
        posted = request.postDataJSON()
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ request: null, cancelled: true }) })
        return
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ request: REQUEST }) })
    })

    await page.goto('/ro/delete-account.html')
    await page.locator('.qa-del-cancel').click()
    await expect(page.locator('.qa-del-cancelled')).toContainText('Cererea de ștergere a fost anulată.')
    expect(posted).toEqual({ action: 'cancel' })
  })

  test('English page', async ({ page }) => {
    await page.goto('/en/delete-account.html')
    await expect(page.locator('h1')).toContainText('Delete your QualiAdept account')
    await expect(page.locator('.qa-del-login')).toHaveText('Log in')
  })
})

test.describe('Cancel link from the e-mail', () => {
  test('opening the link changes nothing; "Da, anulează" cancels; the token leaves the address bar', async ({ page }) => {
    const bodies = []
    await page.route(FN, async (route) => {
      const request = route.request()
      if (request.method() !== 'POST') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
        return
      }
      const body = request.postDataJSON()
      bodies.push({ ...body, auth: Boolean(request.headers().authorization) })
      const reply = body.action === 'peek'
        ? { request: REQUEST, email: 's•••••t@example.com' }
        : { cancelled: true }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reply) })
    })

    await page.goto(`/ro/delete-account.html?anuleaza=${TOKEN}`)
    await expect(page.locator('.qa-del-h')).toHaveText('Anulezi cererea de ștergere?')
    await expect(page.locator('.qa-del-link-confirm')).toContainText('s•••••t@example.com')
    await expect(page.locator('.qa-del-link-confirm')).toContainText('31 decembrie 2026')
    expect(page.url()).not.toContain('anuleaza')
    expect(page.url()).not.toContain(TOKEN)
    expect(bodies).toEqual([{ action: 'peek', token: TOKEN, auth: false }])

    await page.locator('.qa-del-link-yes').click()
    await expect(page.locator('.qa-del-h')).toHaveText('Cererea a fost anulată')
    expect(bodies[bodies.length - 1]).toEqual({ action: 'cancel', token: TOKEN, auth: false })
  })

  test('a used link says it is no longer valid', async ({ page }) => {
    await page.route(FN, (route) => route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'TOKEN_NOT_VALID' }) }))
    await page.goto(`/en/delete-account.html?anuleaza=${TOKEN}`)
    await expect(page.locator('.qa-del-h')).toHaveText('This link is no longer valid')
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
