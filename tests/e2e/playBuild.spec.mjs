import { test, expect } from '@playwright/test'

// Play sprint item 3 (24 Dec 2026): the Google Play app shows no Buy Me a Coffee, Shop or PRO purchase
// links (Google Play Payments policy). The website and the APK from qualiadept.eu keep them.
// The Play build is the Capacitor app without the in-app updater (window.QualiAdeptUpdater).
const BMC = 'a[href*="buymeacoffee.com"]'
const VISIBLE_BMC = `${BMC}:visible`
const PLAY_CLASS = /(^|\s)qa-play(\s|$)/
const PRO_LESSON = '/ro/sessions/premium/typescript-playwright/session-3'
const FN = '**/functions/v1/premium-content'

async function asNativeApp(page, { updater }) {
  await page.addInitScript((withUpdater) => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android' }
    if (withUpdater) {
      window.QualiAdeptUpdater = { getInstalledBuildNumber: () => 999999999, downloadAndInstallApk: () => {} }
    }
  }, updater)
}

test.describe('Google Play build: no purchase links', () => {
  test.beforeEach(async ({ page }) => {
    await asNativeApp(page, { updater: false })
  })

  test('home: no support box and no Susține menu group', async ({ page }, testInfo) => {
    await page.goto('/ro/')
    await expect(page.locator('html')).toHaveClass(PLAY_CLASS)
    await expect(page.locator('#catalog .course-card')).toHaveCount(11)
    await expect(page.locator('#android-app')).toBeHidden()
    await expect(page.locator(BMC).first()).toBeAttached()
    await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)

    if (testInfo.project.name === 'mobile-android') {
      await page.locator('.VPNavBarHamburger').click()
      await expect(page.locator('.VPNavScreenMenuGroup').filter({ hasText: 'Cursuri' })).toBeVisible()
      await expect(page.locator('.VPNavScreenMenuGroup').filter({ hasText: 'Susține' })).toBeHidden()
    } else {
      await expect(page.locator('.VPNavBarMenuGroup').filter({ hasText: 'Cursuri' })).toBeVisible()
      await expect(page.locator('.VPNavBarMenuGroup').filter({ hasText: 'Susține' })).toBeHidden()
    }
    await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)
  })

  test('free lesson: no coffee line at the end', async ({ page }) => {
    await page.goto('/ro/sessions/python-for-testing/session-1')
    await expect(page.locator('[data-testid="lesson-extras"]')).toBeAttached({ timeout: 20000 })
    await expect(page.locator('[data-testid="lesson-extras"]')).toBeHidden()
    await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)
  })

  test('ISTQB simulator: the simulator stays, the workbook and coffee block go', async ({ page }) => {
    await page.goto('/ro/sessions/masterclass-qa-manual/istqb-simulator')
    await expect(page.locator('.modes-grid')).toBeVisible({ timeout: 20000 })
    await expect(page.locator('.lobby-resource-strip')).toBeAttached()
    await expect(page.locator('.lobby-resource-strip')).toBeHidden()
    await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)
  })

  for (const lang of ['ro', 'en']) {
    test(`TypeScript & Playwright syllabus (${lang}): sign-in for buyers, no buy link`, async ({ page }) => {
      await page.goto(`/${lang}/sessions/premium/typescript-playwright/syllabus`)
      const signIn = page.getByTestId('course-play-signin')
      await expect(signIn).toBeVisible({ timeout: 20000 })
      await expect(signIn).toHaveText(lang === 'en' ? 'I already have PRO access · Sign in' : 'Am deja acces PRO · Autentificare')
      await expect(signIn).toHaveAttribute('href', `/${lang}/sessions/premium/typescript-playwright/session-1`)
      await expect(page.getByTestId('course-buy')).toBeHidden()
      await expect(page.locator('.vp-doc div.qa-play-only')).toBeVisible()
      await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)
    })
  }

  test('Agentic Kit syllabus (en): free start stays, no PRO buy button or shop steps', async ({ page }) => {
    await page.goto('/en/sessions/agentic-product-engineering/syllabus')
    await expect(page.getByTestId('course-start')).toBeVisible({ timeout: 20000 })
    await expect(page.getByTestId('course-buy')).toBeHidden()
    await expect(page.getByText('Buy the kit from the QualiAdept shop on Buy Me a Coffee.')).toBeHidden()
    await expect(page.locator('.vp-doc div.qa-play-only')).toContainText('PRO sessions open for accounts with PRO access.')
    await expect(page.locator(VISIBLE_BMC)).toHaveCount(0)
  })

  test('locked PRO lesson: neutral text, no wording about buying', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('e2e_mock_auth', 'true')
      Object.defineProperty(window, '__qualiadeptGetAuthToken', {
        configurable: true,
        get: () => async () => 'e2e_mock_jwt_token',
        set: () => {}
      })
    })
    await page.route(FN, (route) => route.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"NOT_ENTITLED"}' }))
    await page.goto(PRO_LESSON)
    const panel = page.locator('[data-testid="premium-lesson-locked"]')
    await expect(panel).toBeVisible({ timeout: 20000 })
    await expect(panel.getByText('Vezi programa cursului')).toBeVisible()
    await expect(panel.getByText('Vezi programa și cumpără cursul')).toBeHidden()
    await expect(panel.getByText(/După cumpărare/)).toBeHidden()
    await expect(panel.getByText(/Dacă ai deja acces/)).toBeVisible()
  })
})

test.describe('Website and website APK: purchase links unchanged', () => {
  test('the APK from qualiadept.eu keeps the PRO buy button', async ({ page }) => {
    await asNativeApp(page, { updater: true })
    await page.goto('/ro/sessions/premium/typescript-playwright/syllabus')
    await expect(page.getByTestId('course-buy')).toBeVisible({ timeout: 20000 })
    await expect(page.locator('html')).not.toHaveClass(PLAY_CLASS)
    await expect(page.getByTestId('course-play-signin')).toBeHidden()
    await expect(page.locator('.vp-doc div.qa-play-only')).toBeHidden()
    await expect(page.locator(VISIBLE_BMC).first()).toBeVisible()
  })

  test('the website keeps the support box on the home page', async ({ page }) => {
    await page.goto('/ro/')
    await expect(page.locator('#catalog .course-card')).toHaveCount(11)
    await expect(page.locator('html')).not.toHaveClass(PLAY_CLASS)
    await expect(page.locator('#android-app .support-box')).toBeVisible()
    await expect(page.locator(`#android-app ${BMC}`).first()).toBeVisible()
  })
})
