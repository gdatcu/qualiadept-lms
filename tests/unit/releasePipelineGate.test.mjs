// @vitest-environment node
// CI speed-up (29 Dec 2026): the release pipeline got faster (sparse checkout in the jobs that
// use the built site, caches for tools only), but no quality layer may go. This test fails if a
// test step, the deploy gate, the FTP excludes, the Build job's full checkout, the deploy
// image/PDF guard or the "tools only" rule for caches disappear.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const yml = fs.readFileSync(path.join(process.cwd(), '.github/workflows/release-pipeline.yml'), 'utf8')

function job(id) {
  const lines = yml.split('\n')
  const start = lines.indexOf(`  ${id}:`)
  if (start < 0) return ''
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    if (/^ {2}[A-Za-z0-9_-]+:\s*$/.test(lines[i])) { end = i; break }
  }
  return lines.slice(start, end).join('\n')
}

// One step of a job: from its "- name:" line to the next step
function step(block, name) {
  const i = block.indexOf(`      - name: ${name}`)
  if (i < 0) return ''
  const next = block.slice(i + 1).search(/\n {6}- name: /)
  return next < 0 ? block.slice(i) : block.slice(i, i + 1 + next)
}

const BUILD = job('unit-integration-security')
const E2E = job('playwright-e2e-offline-a11y-security')
const ANDROID = job('android-apk-and-appium-e2e')
const DEPLOY = job('deploy')

describe('release pipeline: every quality layer still runs', () => {
  it('finds the four jobs', () => {
    for (const b of [BUILD, E2E, ANDROID, DEPLOY]) expect(b.length).toBeGreaterThan(100)
  })

  it('keeps every test command, unconditionally', () => {
    const checks = [
      [BUILD, 'Layer 1 — Static Syntax', 'npm run test:layer1'],
      [BUILD, 'Layer 1 & 2 — Unit', 'npm run test:coverage'],
      [BUILD, 'Layer 4 — Static Security', 'npm run test:security'],
      [BUILD, 'Layer 4 — Production Dependency', 'npm audit --omit=dev --audit-level=high'],
      [BUILD, 'Build production VitePress site', 'npm run docs:build'],
      [E2E, 'Run Playwright E2E', 'npm run test:e2e'],
      [ANDROID, 'Build Debug APK', './gradlew assembleDebug'],
      [ANDROID, 'Build Signed Release APK', './gradlew assembleRelease'],
      [ANDROID, 'Build Google Play bundle', './gradlew bundlePlay'],
      [ANDROID, 'Check the Google Play bundle has no in-app updater', 'REQUEST_INSTALL_PACKAGES'],
      [ANDROID, 'Run Layer 5 Native Android Appium E2E on Emulator', 'script: bash scripts/run-appium-ci.sh']
    ]
    for (const [block, name, command] of checks) {
      const s = step(block, name)
      expect(s, name).toContain(command)
      expect(s, name).not.toMatch(/\n\s+if:/)
      expect(s, name).not.toContain('continue-on-error')
    }
    expect(step(E2E, 'Install Playwright Chromium')).toContain('npx playwright install --with-deps chromium')
    expect(step(E2E, 'Install Playwright Chromium')).not.toMatch(/\n\s+if:/)
  })

  it('deploys only on main, only after every test job passed', () => {
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- playwright-e2e-offline-a11y-security\n/)
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- android-apk-and-appium-e2e\n/)
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- unit-integration-security\n/)
    expect(DEPLOY).toContain("if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'")
    expect(E2E).toContain('needs: unit-integration-security')
    expect(ANDROID).toContain('needs: unit-integration-security')
  })

  it('keeps the FTP excludes on every upload attempt', () => {
    const uploads = DEPLOY.split('uses: SamKirkland/FTP-Deploy-Action@').length - 1
    expect(uploads).toBeGreaterThanOrEqual(1)
    for (const pattern of ['**/.git*', '**/.git*/**', '**/node_modules/**', 'downloads/app/**']) {
      expect(DEPLOY.split(pattern).length - 1, pattern).toBeGreaterThanOrEqual(uploads)
    }
  })
})

describe('release pipeline: sparse checkout cannot lose site files', () => {
  it('builds the site from a full checkout', () => {
    const checkout = step(BUILD, 'Checkout repository')
    expect(checkout).toContain('uses: actions/checkout@')
    expect(checkout).not.toContain('sparse-checkout')
    expect(checkout).not.toContain('filter:')
    expect(BUILD).toContain('IMAGES=$(find public/images -type f | wc -l)')
    expect(BUILD).toContain('PDFS=$(find public/pdfs -type f | wc -l)')
    expect(BUILD).toContain('public_images: ${{ steps.public_counts.outputs.images }}')
    expect(BUILD).toContain('public_pdfs: ${{ steps.public_counts.outputs.pdfs }}')
    expect(BUILD).toContain('path: .vitepress/dist')
  })

  it('leaves out only public/images and public/pdfs in the other jobs', () => {
    for (const block of [E2E, ANDROID, DEPLOY]) {
      const checkout = step(block, 'Checkout repository')
      expect(checkout).toContain('sparse-checkout-cone-mode: false')
      const patterns = checkout.split('\n').map((l) => l.trim()).filter((l) => /^!?\//.test(l))
      expect(patterns).toEqual(['/*', '!/public/images/', '!/public/pdfs/'])
    }
  })

  it('checks the site has every image and PDF before the first FTP upload', () => {
    const guard = step(DEPLOY, 'Check the site to deploy has every image and PDF')
    expect(guard).toContain('needs.unit-integration-security.outputs.public_images')
    expect(guard).toContain('needs.unit-integration-security.outputs.public_pdfs')
    expect(guard).toContain('find ".vitepress/dist/$kind" -type f')
    expect(guard).toContain('exit $fail')
    expect(guard).not.toMatch(/\n\s+if:/)
    expect(guard).not.toContain('continue-on-error')
    const guardAt = DEPLOY.indexOf('- name: Check the site to deploy has every image and PDF')
    const distAt = DEPLOY.indexOf('- name: Download verified production web dist')
    const firstUpload = DEPLOY.search(/- name: Deploy Web\/PWA files to Hostico/)
    expect(distAt).toBeGreaterThan(0)
    expect(guardAt).toBeGreaterThan(distAt)
    expect(firstUpload).toBeGreaterThan(guardAt)
  })
})

describe('release pipeline: caches hold tools only', () => {
  it('caches only browser binaries and the emulator, never build output or test results', () => {
    const allowed = new Set([
      '~/.cache/ms-playwright',
      '~/.android/avd/*',
      '~/.android/adb*',
      '/usr/local/lib/android/sdk/system-images/android-34/google_apis/x86_64'
    ])
    const blocks = yml.split(/\n(?= {6}- name: )/).filter((b) => /uses: actions\/cache@/.test(b))
    expect(blocks.length).toBe(2)
    for (const b of blocks) {
      const m = b.match(/path: (\|\n((?: {12}.+\n?)+)|(.+))/)
      expect(m, b).not.toBeNull()
      const paths = (m[2] || m[3]).split('\n').map((l) => l.trim()).filter(Boolean)
      for (const p of paths) expect(allowed.has(p), p).toBe(true)
      expect(b).toMatch(/key: (playwright|avd)-/)
    }
  })

  it('keys the browser cache by the exact Playwright version', () => {
    expect(E2E).toContain("require('@playwright/test/package.json').version")
    expect(E2E).toContain('key: playwright-${{ steps.pw_meta.outputs.image }}-${{ steps.pw_meta.outputs.version }}-chromium')
  })

  it('never lets a test run change the cached emulator snapshot', () => {
    const tests = step(ANDROID, 'Run Layer 5 Native Android Appium E2E on Emulator')
    expect(tests).toContain('-no-snapshot-save')
    expect(tests).toContain('force-avd-creation: false')
    const snap = step(ANDROID, 'Create a clean emulator snapshot for the cache')
    expect(snap).toContain("if: steps.avd_cache.outputs.cache-hit != 'true'")
    expect(snap).toContain('script: echo')
    expect(snap).not.toContain('run-appium-ci')
    for (const s of [tests, snap]) {
      for (const v of ['api-level: 34', 'target: google_apis', 'arch: x86_64', 'profile: pixel_6']) expect(s, v).toContain(v)
    }
    expect(ANDROID.indexOf('Create a clean emulator snapshot')).toBeLessThan(ANDROID.indexOf('Run Layer 5 Native Android Appium E2E'))
  })
})
