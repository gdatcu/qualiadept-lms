import { test, expect } from '@playwright/test'

// P2-8 (30 Dec 2026): free-account suggestion for guests at the right moment.
// Once per moment, can be closed, inline in the page (never an overlay).
const KEY = 'qualiadept_signup_nudges_v1'

test.describe('P2-8 sign-up suggestion for guests', () => {
  test('first lesson marked done: shown once under the button, closes, does not come back', async ({ page }) => {
    await page.goto('/ro/sessions/it-made-easy/session-1')
    const done = page.getByTestId('lesson-end-done')
    await done.scrollIntoViewIfNeeded()
    await expect(page.getByTestId('signup-nudge')).toHaveCount(0)

    await done.click()
    const nudge = page.getByTestId('signup-nudge')
    await expect(nudge).toBeVisible()
    await expect(nudge).toHaveAttribute('data-moment', 'lesson_done')
    await expect(nudge).toContainText('Lecția e marcată ca finalizată')
    await expect(nudge.getByTestId('signup-nudge-cta')).toHaveAttribute('href', '/ro/auth.html?mode=register&src=nudge_lesson')

    // inline, not an overlay: in the page flow and inside the screen width
    expect(await nudge.evaluate((el) => getComputedStyle(el).position)).toBe('static')
    const box = await nudge.boundingBox()
    const width = page.viewportSize().width
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)

    await nudge.getByTestId('signup-nudge-later').click()
    await expect(page.getByTestId('signup-nudge')).toHaveCount(0)

    // unmark and mark again: not offered a second time; the lesson button keeps working
    await done.click()
    await done.click()
    await expect(done).toHaveText('✓ Lecție finalizată')
    await expect(page.getByTestId('signup-nudge')).toHaveCount(0)

    await page.reload()
    await expect(page.getByTestId('lesson-end-done')).toHaveText('✓ Lecție finalizată')
    await expect(page.getByTestId('signup-nudge')).toHaveCount(0)
    const saved = await page.evaluate((k) => JSON.parse(window.localStorage.getItem(k)), KEY)
    expect(Object.keys(saved)).toEqual(['lesson_done'])
  })

  test('English lesson: the suggestion is in English and links to the English sign-up', async ({ page }) => {
    await page.goto('/en/sessions/it-made-easy/session-1')
    const done = page.getByTestId('lesson-end-done')
    await done.scrollIntoViewIfNeeded()
    await done.click()
    const nudge = page.getByTestId('signup-nudge')
    await expect(nudge).toContainText('Lesson marked as completed')
    await expect(nudge.getByTestId('signup-nudge-later')).toHaveText('Not now')
    await expect(nudge.getByTestId('signup-nudge-cta')).toHaveAttribute('href', '/en/auth.html?mode=register&src=nudge_lesson')
  })

  test('a moment already shown in this browser is not offered again', async ({ page }) => {
    await page.addInitScript((k) => {
      window.localStorage.setItem(k, JSON.stringify({ lesson_done: '2026-12-30' }))
    }, KEY)
    await page.goto('/ro/sessions/it-made-easy/session-2')
    const done = page.getByTestId('lesson-end-done')
    await done.scrollIntoViewIfNeeded()
    await done.click()
    await expect(done).toHaveText('✓ Lecție finalizată')
    await expect(page.getByTestId('signup-nudge')).toHaveCount(0)
  })
})
