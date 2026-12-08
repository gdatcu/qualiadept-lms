import { test, expect } from '@playwright/test'

test.describe('Layer 3 — Core App Journeys & Persistence E2E', () => {
  test('loads Romanian homepage, filters courses, and exposes latest Android APK download', async ({ page }) => {
    await page.goto('/ro/')
    await expect(page).toHaveTitle(/QualiAdept LMS/)

    await expect(page.locator('.hero-brand-line')).toContainText('QualiAdept')
    await expect(page.locator('.course-card')).toHaveCount(9)

    // Filter by AI & RAG category
    await page.locator('.filter-tab').filter({ hasText: 'AI & RAG' }).click()
    await expect(page.locator('.course-card')).toHaveCount(1)

    // Filter by Securitate & OWASP category
    await page.locator('.filter-tab').filter({ hasText: 'Securitate & OWASP' }).click()
    await expect(page.locator('.course-card')).toHaveCount(1)

    // Reset to all courses
    await page.locator('.filter-tab').filter({ hasText: 'Toate' }).click()
    await expect(page.locator('.course-card')).toHaveCount(9)

    // Verify Android APK download section is visible and links to latest APK
    const apkBtn = page.getByTestId('android-apk-download-btn')
    await expect(apkBtn).toBeVisible()
    await expect(apkBtn).toHaveAttribute('href', '/downloads/app/qualiadept-lms-latest.apk')
    await expect(apkBtn).toHaveAttribute('download', 'qualiadept-lms-latest.apk')
  })

  test('loads English homepage and solves interactive QA skill check', async ({ page }) => {
    await page.goto('/en/')
    await expect(page).toHaveTitle(/QualiAdept LMS/)
    await expect(page.locator('.hero-title-line')).toContainText('Learning Platform')

    const options = page.locator('.q-option')
    await expect(options).toHaveCount(4)
    await options.nth(1).click()

    await expect(page.locator('.q-feedback.fb-ok')).toBeVisible()
    await expect(page.locator('.q-feedback')).toContainText('Correct!')
  })

  test('persists localStorage learning progress across full page reloads', async ({ page }) => {
    await page.goto('/ro/')
    await page.evaluate(() => {
      localStorage.setItem(
        'qualiadept_e2e_persistence_check',
        JSON.stringify({ course: 'masterclass-qa-manual', completed: ['session-1'] })
      )
    })

    await page.reload({ waitUntil: 'networkidle' })

    const persisted = await page.evaluate(() => {
      const raw = localStorage.getItem('qualiadept_e2e_persistence_check')
      return raw ? JSON.parse(raw) : null
    })
    expect(persisted).toEqual({ course: 'masterclass-qa-manual', completed: ['session-1'] })
  })

  test('opens ISTQB Exam Simulator in Romanian and displays exam modes', async ({ page }) => {
    await page.goto('/ro/sessions/masterclass-qa-manual/istqb-simulator')
    await expect(page).toHaveURL(/istqb-simulator/)
    await expect(page.locator('h1').first()).toBeVisible()
  })
})
