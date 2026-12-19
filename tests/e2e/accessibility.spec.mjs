import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Layer 3 — WCAG 2.1 AA Accessibility & Mobile Ergonomics', () => {
  test('passes axe-core WCAG 2.1 A/AA checks in both Dark and Light themes with zero critical/serious violations', async ({ page }) => {
    // P1-2: the theme follows the device setting (appearance: true), light for most visitors.
    // 1. A device in dark mode gets the dark theme
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/ro/', { waitUntil: 'networkidle' })

    const isDarkInitially = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(isDarkInitially).toBe(true)

    const darkResults = await new AxeBuilder({ page })
      .exclude('a[style*="opacity: 0.5"]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze()

    const darkSevere = darkResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    )
    expect(
      darkSevere,
      `Dark theme severe a11y violations: ${JSON.stringify(darkSevere.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.html) })), null, 2)}`
    ).toEqual([])

    // 2. Toggle to Light theme (works on both desktop and mobile)
    const themeToggle = page.locator('button.VPSwitchAppearance').first()
    if (await themeToggle.isVisible()) {
      await themeToggle.click()
    } else {
      await page.evaluate(() => {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('vitepress-theme-appearance', 'light')
      })
    }

    await expect.poll(async () =>
      page.evaluate(() => document.documentElement.classList.contains('dark'))
    ).toBe(false)

    // Allow CSS color transitions to settle before axe-core measures contrast
    await page.waitForTimeout(350)

    const lightResults = await new AxeBuilder({ page })
      .exclude('a[style*="opacity: 0.5"]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze()

    const lightSevere = lightResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    )
    expect(
      lightSevere,
      `Light theme severe a11y violations: ${JSON.stringify(lightSevere.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.html) })), null, 2)}`
    ).toEqual([])
  })

  test('P1-2: a device in light mode gets the light theme by default', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/ro/', { waitUntil: 'networkidle' })
    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(isDark).toBe(false)
  })

  test('viewport meta allows user pinch-zoom and primary CTAs meet 44x44px touch target minimum', async ({ page }) => {
    await page.goto('/ro/', { waitUntil: 'networkidle' })

    const viewportContent = await page.locator('meta[name="viewport"]').getAttribute('content')
    expect(viewportContent).toBeTruthy()
    expect(viewportContent).not.toMatch(/user-scalable\s*=\s*no/i)
    expect(viewportContent).not.toMatch(/maximum-scale\s*=\s*1(\.0)?(\D|$)/i)

    // Verify key primary CTAs meet >= 44px height for touch ergonomics
    const primaryCta = page.locator('.btn-start-free').first()
    await expect(primaryCta).toBeVisible()
    const ctaBox = await primaryCta.boundingBox()
    expect(ctaBox).not.toBeNull()
    expect(ctaBox.height).toBeGreaterThanOrEqual(44)
    expect(ctaBox.width).toBeGreaterThanOrEqual(44)

    const apkBtn = page.getByTestId('android-apk-download-btn')
    await expect(apkBtn).toBeVisible()
    const apkBox = await apkBtn.boundingBox()
    expect(apkBox).not.toBeNull()
    expect(apkBox.height).toBeGreaterThanOrEqual(44)
    expect(apkBox.width).toBeGreaterThanOrEqual(44)
  })
})
