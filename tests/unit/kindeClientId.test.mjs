import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { kindeClientId, KINDE_WEB_CLIENT_ID, KINDE_APP_CLIENT_ID } from '../../.vitepress/theme/utils.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

// P2-7: Google and GitHub sign-in are switched on only for the website's Kinde application.
// The Android app (WebView) must use its own application, or Kinde would show buttons that fail there.
describe('Kinde application per platform (P2-7)', () => {
  it('the website always uses the website application', () => {
    expect(KINDE_WEB_CLIENT_ID).toBe('c101f3ba9cc843a9b65b250e146b995e')
    expect(kindeClientId(false)).toBe(KINDE_WEB_CLIENT_ID)
    expect(kindeClientId()).toBe(KINDE_WEB_CLIENT_ID)
  })

  it('the Android app uses its own application when set, else the website one', () => {
    const expected = KINDE_APP_CLIENT_ID || KINDE_WEB_CLIENT_ID
    expect(kindeClientId(true)).toBe(expected)
  })

  it('the Android application ID, when set, is a Kinde client ID different from the website one', () => {
    if (!KINDE_APP_CLIENT_ID) return
    expect(KINDE_APP_CLIENT_ID).toMatch(/^[0-9a-f]{32}$/)
    expect(KINDE_APP_CLIENT_ID).not.toBe(KINDE_WEB_CLIENT_ID)
  })

  it('index.mjs takes the client ID from kindeClientId(isNativeApp), with no hard-coded ID', () => {
    const index = read('.vitepress/theme/index.mjs')
    expect(index).toContain('client_id: kindeClientId(isNativeApp),')
    expect(index).not.toMatch(/client_id:\s*'/)
    expect(index).toContain('const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.())')
  })

  it('the app WebView allows only Kinde hosts, so a Google or GitHub button could never work in it', () => {
    const cfg = JSON.parse(read('capacitor.config.json'))
    const hosts = cfg.server.allowNavigation
    expect(hosts.every((h) => /(^|\.)kinde\.com$/.test(h))).toBe(true)
  })
})
