import assert from 'node:assert/strict'

const APP_ID = 'eu.qualiadept.lms'
const WEBVIEW_PREFIX = `WEBVIEW_${APP_ID}`

async function switchToWebView() {
  let webviewContext = null
  await browser.waitUntil(
    async () => {
      const contexts = await browser.getContexts()
      webviewContext = contexts.find((ctx) => ctx.includes(WEBVIEW_PREFIX) || ctx.startsWith('WEBVIEW_'))
      return Boolean(webviewContext)
    },
    {
      timeout: 30000,
      interval: 500,
      timeoutMsg: `Expected WebView context (${WEBVIEW_PREFIX}) to become available`
    }
  )
  await browser.switchContext(webviewContext)
  return webviewContext
}

describe('Layer 5 — Native Android App E2E (Capacitor + Appium)', () => {
  it('launches QualiAdept LMS in WebView, renders courses, and hides web-only APK download banner', async () => {
    await switchToWebView()

    // Wait for VitePress redirect from / to /ro/ and hero brand rendering
    const brand = await $('//*[contains(text(), "QualiAdept")]')
    await brand.waitForDisplayed({ timeout: 25000 })

    // Verify course cards are rendered
    const firstCourse = await $('//*[contains(text(), "Masterclass QA Manual")]')
    await firstCourse.waitForDisplayed({ timeout: 15000 })

    // Verify the web-only APK download card is automatically hidden inside the native Android app
    const apkCardExists = await $('[data-testid="android-apk-card"]').isExisting()
    assert.equal(apkCardExists, false, 'APK download banner should be hidden inside the native Android app')
  })

  it('persists local learning progress across full native app terminateApp + activateApp lifecycle', async () => {
    await switchToWebView()

    // Persist a test learning progress entry in WebView localStorage
    await browser.execute(() => {
      localStorage.setItem(
        'qualiadept_appium_e2e_state',
        JSON.stringify({ verified: true, course: 'masterclass-qa-manual' })
      )
    })

    // Pause 1000ms so Android WebView flushes localStorage to disk before termination
    await browser.pause(1000)

    // Switch back to NATIVE_APP before terminating & relaunching
    await browser.switchContext('NATIVE_APP')
    await browser.terminateApp(APP_ID)
    await browser.pause(1000)
    await browser.activateApp(APP_ID)

    // Allow Android Activity & initial VitePress / -> /ro/ redirect to settle before attaching Chromedriver
    await browser.pause(4000)

    // Switch back into WebView and verify UI & persisted state survived restart
    await switchToWebView()

    await browser.waitUntil(
      async () => {
        try {
          const url = await browser.getUrl()
          return url.includes('/ro/')
        } catch {
          return false
        }
      },
      { timeout: 25000, interval: 500, timeoutMsg: 'Expected WebView URL to reach /ro/ after relaunch' }
    )

    const brandAfterRestart = await $('//*[contains(text(), "QualiAdept")]')
    await brandAfterRestart.waitForDisplayed({ timeout: 25000 })

    const restored = await browser.execute(() => {
      const raw = localStorage.getItem('qualiadept_appium_e2e_state')
      return raw ? JSON.parse(raw) : null
    })

    assert.deepEqual(restored, { verified: true, course: 'masterclass-qa-manual' })
  })
})
