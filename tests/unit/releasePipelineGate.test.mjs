// @vitest-environment node
// CI speed-up (29 Dec 2026): the release pipeline got faster (sparse checkout in the jobs that
// use the built site, caches for tools only), but no quality layer may go. This test fails if a
// test step, the deploy gate, the FTP excludes, the Build job's full checkout, the deploy
// image/PDF guard or the "tools only" rule for caches disappear. Part 2: the parallel FTP
// upload must stay first, with the 3 FTP-Deploy-Action attempts as its fallback.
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
    const uploads = DEPLOY.split('\n').filter((l) => l.startsWith('      - name: Deploy Web/PWA files to Hostico'))
    // the parallel upload + the 3 FTP-Deploy-Action fallback attempts
    expect(uploads.length).toBeGreaterThanOrEqual(4)
    for (const line of uploads) {
      const s = step(DEPLOY, line.slice('      - name: '.length))
      for (const pattern of ['**/.git*', '**/.git*/**', '**/node_modules/**', 'downloads/app/**']) {
        expect(s.split('\n').map((l) => l.trim()), `${line.trim()}: ${pattern}`).toContain(pattern)
      }
    }
  })
})

// CI speed-up part 2 (29 Dec 2026): the parallel uploader goes first; the old action stays,
// unchanged, as the fallback, and the PR-only dry run can never write to the server.
describe('release pipeline: parallel FTP upload, old action as the fallback', () => {
  const FAST = step(DEPLOY, 'Deploy Web/PWA files to Hostico (parallel FTP, changed files only)')
  const FALLBACK_1 = step(DEPLOY, 'Deploy Web/PWA files to Hostico (FTP-Deploy-Action fallback, attempt 1/3)')

  it('tries the parallel upload first, after the image/PDF guard, and never lets it fail the job', () => {
    expect(FAST).toContain('id: ftp_fast')
    expect(FAST).toContain('run: node scripts/ftp-parallel-deploy.mjs --local-dir .vitepress/dist/')
    expect(FAST).not.toContain('--dry-run')
    expect(FAST).toContain('continue-on-error: true')
    expect(FAST).toMatch(/timeout-minutes: \d+/)
    expect(FAST).not.toMatch(/\n\s+if:/)
    const firstUpload = DEPLOY.search(/- name: Deploy Web\/PWA files to Hostico/)
    expect(firstUpload).toBe(DEPLOY.indexOf('- name: Deploy Web/PWA files to Hostico (parallel FTP'))
    expect(firstUpload).toBeGreaterThan(DEPLOY.indexOf('- name: Check the site to deploy has every image and PDF'))
  })

  it('keeps all 3 FTP-Deploy-Action attempts, run only when the parallel upload failed', () => {
    const fallbacks = DEPLOY.split('uses: SamKirkland/FTP-Deploy-Action@v4.3.4').length - 1
    expect(fallbacks).toBe(3)
    expect(FALLBACK_1).toContain("if: steps.ftp_fast.outcome == 'failure'")
    expect(FALLBACK_1).toContain('id: ftp_try1')
    for (const s of DEPLOY.split(/\n(?= {6}- name: )/).filter((b) => b.includes('uses: SamKirkland/FTP-Deploy-Action@'))) {
      expect(s).toMatch(/if: steps\.ftp_(fast|try1)\.outcome == 'failure'/)
      expect(s).toContain('local-dir: .vitepress/dist/')
      expect(s).toContain('server-dir: /')
    }
  })

  it('writes the sync state only after every upload and delete, through a temp file, over FTPS only', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'scripts/ftp-parallel-deploy.mjs'), 'utf8')
    const at = (s, from = 0) => {
      const i = src.indexOf(s, from)
      expect(i, s).toBeGreaterThan(0)
      return i
    }
    const exec = at('export async function executePlan(')
    const phases = at('for (const phase of plan.phases)', exec)
    const deletes = at('await parallel(workers, plan.deleteFiles', exec)
    const folders = at('for (const folder of plan.deleteFolders)', exec)
    const state = at("'write the sync state file'", exec)
    expect(deletes).toBeGreaterThan(phases)
    expect(folders).toBeGreaterThan(deletes)
    expect(state).toBeGreaterThan(folders)
    expect(src.indexOf('c.rename(remote(STATE_TMP), remote(STATE_NAME))', state)).toBeGreaterThan(state)
    expect(src).toContain('const size = await c.size(remote(rec.name))')
    // main returns on --dry-run before anything is written
    const main = at('async function main()')
    expect(at('await executePlan(', main)).toBeGreaterThan(at('if (opts.dryRun) {', main))
    // never plain FTP: the password only travels over TLS
    expect(src).toContain('secure: true')
    expect(src).not.toMatch(/secure:\s*false/)
  })

  it('the PR dry run only reads from the server', () => {
    const dry = fs.readFileSync(path.join(process.cwd(), '.github/workflows/ftp-deploy-dry-run.yml'), 'utf8')
    expect(dry).not.toMatch(/^\s+push:/m)
    expect(dry).toMatch(/^permissions:\n  contents: read\n/m)
    expect(dry).toContain('pull_request:')
    expect(dry).toContain("github.event.pull_request.head.repo.full_name == github.repository")
    const nodeRuns = dry.split('\n').filter((l) => l.includes('node scripts/ftp-parallel-deploy.mjs'))
    expect(nodeRuns.length).toBe(2)
    for (const l of nodeRuns) expect(l).toMatch(/--dry-run|--probe/)
    const actionSteps = dry.split('uses: SamKirkland/FTP-Deploy-Action@').length - 1
    expect(actionSteps).toBe(1)
    expect(dry).toContain('dry-run: true')
    for (const pattern of ['**/.git*', '**/.git*/**', '**/node_modules/**', 'downloads/app/**']) {
      expect(dry.split('\n').filter((l) => l.trim() === pattern).length, pattern).toBe(3)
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
