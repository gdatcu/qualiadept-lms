import { test, expect } from '@playwright/test'

test.describe('Layer 3 — PWA Offline Resilience E2E', () => {
  test('registers Service Worker and serves core homepage when completely offline', async ({ page, context }) => {
    await page.goto('/ro/', { waitUntil: 'networkidle' })

    // Wait for the Service Worker to install and become ready
    const swReady = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false
      const reg = await navigator.serviceWorker.ready
      return Boolean(reg && reg.active)
    })
    expect(swReady).toBe(true)

    // Reload once while online so the active Service Worker controls the page and caches assets
    await page.reload({ waitUntil: 'networkidle' })

    const isControlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller))
    expect(isControlled).toBe(true)

    // Switch browser context completely offline
    await context.setOffline(true)

    try {
      await page.reload({ waitUntil: 'domcontentloaded' })
      await expect(page.locator('.hero-brand-line')).toContainText('QualiAdept')
      await expect(page.locator('.course-card').first()).toBeVisible()
    } finally {
      await context.setOffline(false)
    }
  })
})
