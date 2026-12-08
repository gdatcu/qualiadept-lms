import { test, expect } from '@playwright/test'

test.describe('Navigation and UI E2E Tests', () => {
  test('loads Romanian homepage correctly', async ({ page }) => {
    await page.goto('/ro/')
    await expect(page).toHaveTitle(/QualiAdept LMS/)

    const heroName = page.locator('.VPHero .name')
    await expect(heroName).toContainText('QualiAdept')

    const features = page.locator('.VPFeature')
    await expect(features).toHaveCount(9)
  })

  test('loads English homepage correctly', async ({ page }) => {
    await page.goto('/en/')
    await expect(page).toHaveTitle(/QualiAdept LMS/)

    const heroText = page.locator('.VPHero .text')
    await expect(heroText).toContainText('Learning Platform')
  })

  test('navigates to IT Made Easy syllabus page', async ({ page }) => {
    await page.goto('/ro/')
    await page.locator('.VPFeature').filter({ hasText: 'IT-ul' }).click()
    await expect(page).toHaveURL(/\/ro\/sessions\/it-made-easy\/syllabus/)

    const heading = page.locator('h1')
    await expect(heading).toContainText('IT Masterclass')
  })

  test('navigates to Masterclass QA Manual syllabus page', async ({ page }) => {
    await page.goto('/en/')
    await page.locator('.VPFeature').filter({ hasText: 'Masterclass Manual QA' }).click()
    await expect(page).toHaveURL(/\/en\/sessions\/masterclass-qa-manual\/syllabus/)

    const heading = page.locator('h1')
    await expect(heading).toContainText('Masterclass QA Manual')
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
