import assert from 'node:assert/strict'

const APP_ID = 'eu.qualiadept.lms'
const WEBVIEW_PREFIX = `WEBVIEW_${APP_ID}`

// Appium app state "running in the foreground"
const APP_STATE_FOREGROUND = 4
// At most this many restarts of the app while waiting for its WebView (see switchToWebView)
const MAX_APP_RESTARTS = 2

async function appState() {
  try {
    return await browser.queryAppState(APP_ID)
  } catch {
    try {
      return await browser.execute('mobile: queryAppState', { appId: APP_ID })
    } catch {
      return null
    }
  }
}

// CI flake, runs #300 (25 Dec 2026) and #305 (27 Dec): right after a cold emulator boot the
// WebView context was listed, but switching to it failed with "Failed to get PID for
// eu.qualiadept.lms" and then "No such context found": the app process had died during its first
// launch, so from then on only NATIVE_APP was listed and waiting for the context alone could never
// succeed. Now the whole switch (find the context, switch, a first call inside the WebView) is
// tried again until it works, and if the app is not in the foreground it is started again, at most
// MAX_APP_RESTARTS times, each one logged. An app that cannot open its WebView still fails here,
// and no assertion of the tests below is ever retried.
async function switchToWebView({ timeout = 60000 } = {}) {
  const deadline = Date.now() + timeout
  let restarts = 0
  let lastError = 'no WEBVIEW context listed'
  while (Date.now() < deadline) {
    try {
      const contexts = (await browser.getContexts()).map((ctx) => (typeof ctx === 'string' ? ctx : ctx.id))
      const webviewContext =
        contexts.find((ctx) => ctx.includes(WEBVIEW_PREFIX)) || contexts.find((ctx) => ctx.startsWith('WEBVIEW_'))
      if (webviewContext) {
        await browser.switchContext(webviewContext)
        // The first call inside the WebView proves the switch reached a live page
        await browser.getUrl()
        return webviewContext
      }
      lastError = `no WEBVIEW context listed (contexts: ${contexts.join(', ')})`
    } catch (err) {
      lastError = String((err && err.message) || err).split('\n')[0]
      await browser.switchContext('NATIVE_APP').catch(() => {})
    }
    const state = await appState()
    if (state !== null && state !== APP_STATE_FOREGROUND && restarts < MAX_APP_RESTARTS) {
      restarts++
      console.warn(
        `[Layer 5] ${APP_ID} is not in the foreground (app state ${state}; ${lastError}): ` +
          `starting it again (${restarts}/${MAX_APP_RESTARTS})`
      )
      await browser.activateApp(APP_ID)
    }
    await browser.pause(1000)
  }
  throw new Error(
    `Expected WebView context (${WEBVIEW_PREFIX}) to become available within ${timeout / 1000} s; ` +
      `last error: ${lastError}; app restarted ${restarts} time(s)`
  )
}

async function waitForHomeReady() {
  await browser.waitUntil(
    async () => {
      try {
        const url = await browser.getUrl()
        return url.includes('/ro/') || url.includes('/en/')
      } catch {
        return false
      }
    },
    { timeout: 25000, interval: 500, timeoutMsg: 'Expected WebView URL to reach /ro/ or /en/' }
  )

  // P1-4: visible home page title inside <body> (not <title> inside <head>)
  const brand = await $('//h1[@data-testid="home-hero-title"]')
  await brand.waitForDisplayed({ timeout: 25000 })
  return brand
}

describe('Layer 5 — Native Android App E2E (Capacitor + Appium)', () => {
  it('launches QualiAdept in WebView, renders courses, and hides web-only APK download banner', async () => {
    await switchToWebView()
    await waitForHomeReady()

    // Verify course cards are rendered in the visible DOM
    const firstCourse = await $('//h3[contains(@class, "course-title") and contains(text(), "Masterclass QA Manual")]')
    await firstCourse.waitForExist({ timeout: 15000 })

    // Verify the web-only APK download card is automatically hidden inside the native Android app
    const apkCardExists = await $('[data-testid="android-apk-card"]').isExisting()
    assert.equal(apkCardExists, false, 'APK download banner should be hidden inside the native Android app')
  })

  it('persists local learning progress across full native app terminateApp + activateApp lifecycle', async () => {
    await switchToWebView()
    await waitForHomeReady()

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
    await waitForHomeReady()

    const restored = await browser.execute(() => {
      const raw = localStorage.getItem('qualiadept_appium_e2e_state')
      return raw ? JSON.parse(raw) : null
    })

    assert.deepEqual(restored, { verified: true, course: 'masterclass-qa-manual' })
  })
})
