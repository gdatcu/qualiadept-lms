import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45 * 1000,
  expect: {
    timeout: 10 * 1000
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'mobile-android',
      testIgnore: /syllabus\.spec\.mjs/,
      use: { ...devices['Pixel 5'] }
    }
  ],
  webServer: {
    command: 'npx vitepress preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/ro/',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000
  }
})
