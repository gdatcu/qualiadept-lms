import { test, expect } from '@playwright/test'

const ALLOWED_HOSTS = new Set([
  '127.0.0.1',
  'localhost',
  'qualiadept.eu',
  'qualiadeptlms.kinde.com',
  'uibnmpubdszfpuydefkg.supabase.co',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
])

test.describe('Layer 4 — Runtime Security, Privacy & Resilience E2E', () => {
  test('makes zero requests to unauthorized external hosts during page load', async ({ page }) => {
    const unauthorizedRequests = []

    page.on('request', (req) => {
      const urlStr = req.url()
      if (urlStr.startsWith('data:') || urlStr.startsWith('blob:')) return
      try {
        const parsed = new URL(urlStr)
        if (!ALLOWED_HOSTS.has(parsed.hostname)) {
          unauthorizedRequests.push(urlStr)
        }
      } catch {
        // ignore non-standard schemes
      }
    })

    await page.goto('/ro/', { waitUntil: 'networkidle' })
    expect(unauthorizedRequests).toEqual([])
  })

  test('safely neutralizes XSS payloads entered into search input without script execution', async ({ page }) => {
    await page.goto('/en/articles/', { waitUntil: 'networkidle' })

    const xssPayload = '<img src=x onerror="window.__xssTriggered=true">'
    const searchInput = page.locator('.hub-search-input')
    await expect(searchInput).toBeVisible()
    await searchInput.fill(xssPayload)
    await page.waitForTimeout(250)

    const triggered = await page.evaluate(() => Boolean(window.__xssTriggered))
    expect(triggered).toBe(false)
  })

  test('recovers cleanly with zero uncaught page errors when localStorage contains corrupted JSON', async ({ page }) => {
    const pageErrors = []
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.addInitScript(() => {
      localStorage.setItem('qualiadept_challenge_progress_v1', '{corrupted_json')
      localStorage.setItem('qualiadept_completed_lessons', '[[[bad')
      localStorage.setItem('qualiadept_istqb_history_v1', '{broken')
      localStorage.setItem('qualiadept_study_bookmarks_v1', 'not-json')
    })

    await page.goto('/ro/', { waitUntil: 'networkidle' })
    await expect(page.locator('.hero-brand-line')).toContainText('QualiAdept')
    expect(pageErrors).toEqual([])
  })
})
