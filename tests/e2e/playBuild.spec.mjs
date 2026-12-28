import { test, expect } from '@playwright/test'

// Play sprint item 3 (24 Dec 2026): the Google Play app shows no Buy Me a Coffee, Shop or PRO purchase
// links (Google Play Payments policy). The website and the APK from qualiadept.eu keep them.
// The Play build is the Capacitor app without the in-app updater (window.QualiAdeptUpdater).
const BMC = 'a[href*="buymeacoffee.com"]'
const VISIBLE_BMC = `${BMC}:visible`
const PLAY_CLASS = /(^|\s)qa-play(\s|$)/
const PRO_LESSON = '/ro/sessions/premium/typescript-playwright/session-3'
const FN = '**/functions/v1/premium-content'
const COMMENTS_API = '**/rest/v1/article_comments**'
// 28 Dec 2026: reactions are read and toggled only through RPCs (no visitor identifiers in the public API)
const REACTIONS_API = '**/rest/v1/rpc/get_article_reactions**'
const TOGGLE_API = '**/rest/v1/rpc/toggle_article_reaction**'
const REACTIONS_TABLE = '**/rest/v1/article_reactions**'
const ARTICLE = { ro: '/ro/articles/ghid-testare-qa-llm-ai', en: '/en/articles/qa-testing-for-llms-and-ai' }

// answers every call to that endpoint (an empty list by default) and counts the calls (nothing reaches Supabase)
async function countCalls(page, pattern, body = '[]') {
  const calls = []
  await page.route(pattern, (route) => {
    calls.push(route.request().url())
    return route.fulfill({ status: 200, contentType: 'application/json', body })
  })
  return calls
}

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

  for (const lang of ['ro', 'en']) {
    test(`article (${lang}): reactions stay, no comments and no comment request`, async ({ page }) => {
      const comments = await countCalls(page, COMMENTS_API)
      const reactions = await countCalls(page, REACTIONS_API)
      await page.goto(ARTICLE[lang])
      await expect(page.locator('.reactions-bar')).toBeVisible({ timeout: 20000 })
      await expect(page.locator('.reaction-btn')).toHaveCount(5)
      // the component reads comments right after reactions: once reactions were read, give it a moment
      await expect.poll(() => reactions.length).toBeGreaterThan(0)
      await page.waitForTimeout(1000)
      await expect(page.locator('[data-testid="article-comments"]')).toHaveCount(0)
      await expect(page.locator('form.comment-form')).toHaveCount(0)
      expect(comments).toEqual([])
    })
  }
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

  test('the website keeps the article comments (and the request check above sees them)', async ({ page }) => {
    const calls = await countCalls(page, COMMENTS_API)
    await countCalls(page, REACTIONS_API)
    await page.goto(ARTICLE.ro)
    await expect(page.locator('form.comment-form')).toBeVisible({ timeout: 20000 })
    await expect(page.locator('[data-testid="article-comments"]')).toBeVisible()
    await expect.poll(() => calls.length).toBeGreaterThan(0)
  })

  test('the website reads and toggles reactions only through the RPCs, never the table', async ({ page }) => {
    const table = await countCalls(page, REACTIONS_TABLE)
    const reads = await countCalls(page, REACTIONS_API,
      JSON.stringify({ counts: { like: 2, heart: 0, rocket: 0, bulb: 0, fire: 0 }, mine: [] }))
    const toggles = []
    await page.route(TOGGLE_API, (route) => {
      toggles.push(route.request().postDataJSON())
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"active":true}' })
    })
    await countCalls(page, COMMENTS_API)
    await page.goto(ARTICLE.ro)
    const like = page.locator('.reaction-btn[aria-label="Apreciez"]')
    await expect(like.locator('.count')).toHaveText('2', { timeout: 20000 })
    expect(reads.length).toBeGreaterThan(0)
    await like.click()
    await expect(like.locator('.count')).toHaveText('3')
    await expect.poll(() => toggles.length).toBe(1)
    expect(toggles[0]).toMatchObject({ p_reaction_id: 'like', p_article_id: expect.any(String), p_visitor_id: expect.stringMatching(/^v_/) })
    expect(table).toEqual([])
  })

  test('the website keeps the support box on the home page', async ({ page }) => {
    await page.goto('/ro/')
    await expect(page.locator('#catalog .course-card')).toHaveCount(11)
    await expect(page.locator('html')).not.toHaveClass(PLAY_CLASS)
    await expect(page.locator('#android-app .support-box')).toBeVisible()
    await expect(page.locator(`#android-app ${BMC}`).first()).toBeVisible()
  })
})
