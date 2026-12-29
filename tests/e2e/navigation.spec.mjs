import { test, expect } from '@playwright/test'

test.describe('Navigation and UI E2E Tests', () => {
  test('loads Romanian homepage correctly', async ({ page }) => {
    await page.goto('/ro/')
    await expect(page).toHaveTitle(/QualiAdept/)

    await expect(page.getByTestId('home-hero-title')).toContainText('interviu de QA')
    await expect(page.locator('#catalog .course-card')).toHaveCount(11)
  })

  // P2-3: progress kept in the browser shows on the started course's card (guests too)
  test('home course card shows the lessons done on this device', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('qualiadept_completed_lessons_v1', JSON.stringify({
        '/sessions/it-made-easy/session-1': true,
        '/sessions/it-made-easy/session-2': true
      }))
    })
    await page.goto('/ro/')
    await expect(page.getByTestId('course-progress-it-made-easy')).toHaveText('2 din 8 lecții terminate')
    await expect(page.locator('#catalog .course-progress')).toHaveCount(1)
  })

  test('loads English homepage correctly', async ({ page }) => {
    await page.goto('/en/')
    await expect(page).toHaveTitle(/QualiAdept/)

    await expect(page.getByTestId('home-hero-title')).toContainText('QA interviews')
  })

  test('navigates to IT Made Easy syllabus page', async ({ page }) => {
    await page.goto('/ro/')
    await page.locator('#catalog .course-card').filter({ hasText: 'IT-ul' }).click()
    await expect(page).toHaveURL(/\/ro\/sessions\/it-made-easy\/syllabus/)

    const heading = page.locator('h1')
    await expect(heading).toContainText('IT-ul pe Înțelesul Tuturor')
  })

  test('navigates to Masterclass QA Manual syllabus page', async ({ page }) => {
    await page.goto('/en/')
    await page.locator('#catalog .course-card').filter({ hasText: 'Masterclass Manual QA' }).click()
    await expect(page).toHaveURL(/\/en\/sessions\/masterclass-qa-manual\/syllabus/)

    const heading = page.locator('h1')
    await expect(heading).toContainText('Masterclass Manual QA')
  })

  test('navigates to Romanian Articles hub and opens an article with interactions', async ({ page }) => {
    await page.goto('/ro/articles/')
    await expect(page).toHaveURL(/\/ro\/articles\//)

    const heading = page.locator('h1')
    await expect(heading).toContainText('Articole & Ghiduri Tehnice')

    const cards = page.locator('.article-card')
    const count = await cards.count()
    expect(count).toBeGreaterThanOrEqual(3)

    const llmCard = page.locator('.article-card[href*="ghid-testare-qa-llm-ai"]').first()
    await llmCard.click()
    await expect(page).toHaveURL(/\/ro\/articles\/ghid-testare-qa-llm-ai/)

    await expect(page.locator('.reactions-bar')).toBeVisible()
    await expect(page.locator('form.comment-form')).toBeVisible()
  })

  test('navigates to English Articles hub and tests search and filtering', async ({ page }) => {
    await page.goto('/en/articles/')
    await expect(page).toHaveURL(/\/en\/articles\//)

    const heading = page.locator('h1')
    await expect(heading).toContainText('Articles & Technical Guides')

    const cards = page.locator('.article-card')
    const initialCount = await cards.count()
    expect(initialCount).toBeGreaterThanOrEqual(3)

    const searchInput = page.locator('.hub-search-input')
    await searchInput.fill('Playwright')
    const filteredCount = await page.locator('.article-card').count()
    expect(filteredCount).toBeGreaterThanOrEqual(1)
    expect(filteredCount).toBeLessThan(initialCount)

    await page.locator('.clear-search-btn').click()
    await expect(page.locator('.article-card')).toHaveCount(initialCount)

    await page.locator('.tag-chip').filter({ hasText: 'AI & LLM' }).click()
    const llmCount = await page.locator('.article-card').count()
    expect(llmCount).toBeGreaterThanOrEqual(1)

    await page.locator('.article-card').filter({ hasText: 'QA Testing for LLMs and AI' }).first().click()
    await expect(page).toHaveURL(/\/en\/articles\/qa-testing-for-llms-and-ai/)
    await expect(page.locator('.reactions-bar')).toBeVisible()
  })

  test('switches language correctly from Romanian article to English article', async ({ page }) => {
    await page.goto('/ro/articles/ghid-testare-qa-llm-ai')
    await expect(page).toHaveURL(/\/ro\/articles\/ghid-testare-qa-llm-ai/)

    await page.goto('/en/articles/ghid-testare-qa-llm-ai')
    await expect(page).toHaveURL(/\/en\/articles\/qa-testing-for-llms-and-ai/)

    const h1 = page.locator('h1').first()
    await h1.waitFor({ state: 'visible' })
    await expect(h1).toContainText('QA Testing for LLMs and AI')
  })
})
