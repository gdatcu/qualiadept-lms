// @vitest-environment node
// CI speed-up (29 Dec 2026): the release pipeline got faster (sparse checkout in the jobs that
// use the built site, caches for tools only), but no quality layer may go. This test fails if a
// test step, the deploy gate, the FTP excludes, the Build job's full checkout, the deploy
// image/PDF guard or the "tools only" rule for caches disappear. Part 2: the parallel FTP
// upload must stay first, with the 3 FTP-Deploy-Action attempts as its fallback. Hardening
// (30 Dec 2026): every job and slow step keeps a time limit, and only plumbing is retried.
// Faster PR run (CI fast plan 2/3, 30 Dec 2026): Playwright runs the same suite in 2 parallel
// shards, and the signed release APK + Play bundle + bundle policy check run in their own job,
// in parallel with the Appium job. Deploy needs every one of these jobs.
// Deploy the tested build (CI fast plan 3/3, 30 Dec 2026): on a push to main, Deploy may ship the
// PR run's own tested artifacts instead of building and testing the same tree again, but only
// when every test job of that source run passed; otherwise every test job of this run must pass.
// Faster Build job (CI fast plan 4, 30 Dec 2026): the Layer 1, 2 & 4 tests run in their own job, in
// parallel with the Build job (the same four steps, unchanged, each once); Deploy and the reuse
// rules need both jobs, and the Playwright and Android jobs wait only for the Build job.
// Deploy reads the PR artifacts (CI fast plan 4a, 30 Dec 2026): on a reused build, Deploy downloads the
// PR run's site and APK itself (actions: read on Deploy, approved by George 21:04) and checks the APK
// again before any upload; the reuse job only decides and checks the APK, it re-uploads nothing.
// Bind the reused APK to the deployed tree (CI fast plan 5, 30 Dec 2026): the release job writes the
// tree it built from into apk-info.json, and both APK checks require it to be the merge commit's tree.
// Every PR reports the required checks (L-1, 1 Jan 2027): no path filter on pull_request; the `changes`
// job skips the test layers only when every file is AGENTS.md or under .agents/ (fail-closed), and one
// job stands for every Playwright shard, because a skipped matrix job never reports the shard names.
// One Appium retry (L-2, 2 Jan 2027): the Appium suite, and only it, runs a second and last time when
// its first attempt failed on a known emulator/driver error and no test failed; both attempts fit the step.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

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

const BUILD = job('build')
const UNIT = job('unit-integration-security')
const E2E = job('playwright-e2e-offline-a11y-security')
const ANDROID = job('android-apk-and-appium-e2e')
const RELEASE = job('android-release-and-play-bundle')
const DEPLOY = job('deploy')
const REUSE = job('reuse-tested-build')
const CHANGES = job('changes')
const SHARDS_OK = job('playwright-all-shards')

describe('release pipeline: every quality layer still runs', () => {
  it('finds the nine jobs', () => {
    for (const b of [CHANGES, REUSE, BUILD, UNIT, E2E, SHARDS_OK, ANDROID, RELEASE, DEPLOY]) expect(b.length).toBeGreaterThan(100)
  })

  it('keeps every test command, unconditionally', () => {
    const checks = [
      [UNIT, 'Layer 1 — Static Syntax', 'npm run test:layer1'],
      [UNIT, 'Layer 1 & 2 — Unit', 'npm run test:coverage'],
      [UNIT, 'Layer 4 — Static Security', 'npm run test:security'],
      [UNIT, 'Layer 4 — Production Dependency', 'npm audit --omit=dev --audit-level=high'],
      [BUILD, 'Build production VitePress site', 'npm run docs:build'],
      [E2E, 'Run Playwright E2E', 'npm run test:e2e'],
      [ANDROID, 'Build Debug APK', './gradlew assembleDebug'],
      [RELEASE, 'Build Signed Release APK', './gradlew assembleRelease'],
      [RELEASE, 'Build Google Play bundle', './gradlew bundlePlay'],
      [RELEASE, 'Check the Google Play bundle has no in-app updater', 'REQUEST_INSTALL_PACKAGES'],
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
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- build\n/)
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- unit-integration-security\n/)
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- android-release-and-play-bundle\n/)
    expect(DEPLOY).toMatch(/needs:\n(\s+- [a-z0-9-]+\n)*\s+- reuse-tested-build\n/)
    // CI fast plan 3/3: only on main, and either the PR run's tested build (proved by the reuse job)
    // or this run's own build after EVERY one of its test jobs passed
    const cond = DEPLOY.match(/\n {4}if: >-\n((?: {6}.+\n)+)/)
    expect(cond, 'deploy if').not.toBeNull()
    expect(cond[1].replace(/\s+/g, ' ').trim()).toBe(
      "${{ !cancelled() && github.ref == 'refs/heads/main' && github.event_name != 'pull_request' && " +
        "((needs.reuse-tested-build.result == 'success' && needs.reuse-tested-build.outputs.reuse == 'true') || " +
        "(needs.build.result == 'success' && " +
        "needs.unit-integration-security.result == 'success' && " +
        "needs.playwright-e2e-offline-a11y-security.result == 'success' && " +
        "needs.android-apk-and-appium-e2e.result == 'success' && " +
        "needs.android-release-and-play-bundle.result == 'success')) }}"
    )
    for (const block of [E2E, ANDROID, RELEASE]) {
      expect(block).toContain('needs: build')
      expect(block).toContain("if: ${{ !cancelled() && needs.build.result == 'success' }}")
      // CI fast plan 4: they need only the Build job's artifacts, never wait for the Layer 1, 2 & 4 job
      expect(block).not.toContain('unit-integration-security')
    }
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
    // CI fast plan 4: the Layer 1 audit checks every /images/ and /pdfs/ link against public/
    const unitCheckout = step(UNIT, 'Checkout repository')
    expect(unitCheckout).toContain('uses: actions/checkout@')
    expect(unitCheckout).not.toContain('sparse-checkout')
    expect(unitCheckout).not.toContain('filter:')
  })

  it('leaves out only public/images and public/pdfs in the other jobs', () => {
    for (const block of [E2E, ANDROID, RELEASE, DEPLOY]) {
      const checkout = step(block, 'Checkout repository')
      expect(checkout).toContain('sparse-checkout-cone-mode: false')
      const patterns = checkout.split('\n').map((l) => l.trim()).filter((l) => /^!?\//.test(l))
      expect(patterns).toEqual(['/*', '!/public/images/', '!/public/pdfs/'])
    }
  })

  it('checks the site has every image and PDF before the first FTP upload', () => {
    const guard = step(DEPLOY, 'Check the site to deploy has every image and PDF')
    for (const kind of ['images', 'pdfs']) {
      expect(guard).toContain(
        `PUBLIC_${kind.toUpperCase()}: \${{ needs.reuse-tested-build.outputs.reuse == 'true' && ` +
          `needs.reuse-tested-build.outputs.public_${kind} || needs.build.outputs.public_${kind} }}`
      )
    }
    expect(guard).toContain('find ".vitepress/dist/$kind" -type f')
    expect(guard).toContain('exit $fail')
    expect(guard).not.toMatch(/\n\s+if:/)
    expect(guard).not.toContain('continue-on-error')
    const guardAt = DEPLOY.indexOf('- name: Check the site to deploy has every image and PDF')
    const firstUpload = DEPLOY.search(/- name: Deploy Web\/PWA files to Hostico/)
    // CI fast plan 4a: the reused build and this run's build each have their own download step
    for (const name of ["Download the PR run's tested web dist (reused build)", "Download this run's verified web dist (full pipeline)"]) {
      const distAt = DEPLOY.indexOf(`- name: ${name}`)
      expect(distAt, name).toBeGreaterThan(0)
      expect(guardAt, name).toBeGreaterThan(distAt)
    }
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

// CI hardening (30 Dec 2026): run #317 hung 47 min at "Checkout repository" (no time limit; GitHub's
// default is 360 min) and runs #300, #305 and #322 failed on Appium plumbing. Every job and slow step
// now has a time limit, and only network/plumbing steps are retried: the checkout (a second try only
// when the first one failed or hung) and the Appium + driver install. A test is never retried,
// never allowed to fail and never skipped.
describe('release pipeline: time limits, and retries only for plumbing', () => {
  // every job that checks out the repository; the one check for every Playwright shard reads no files
  const JOBS = { CHANGES, REUSE, BUILD, UNIT, E2E, ANDROID, RELEASE, DEPLOY }
  const ALL_JOBS = { ...JOBS, SHARDS_OK }
  const steps = (block) => block.split(/\n(?= {6}- name: )/).slice(1)
  const stepName = (s) => s.match(/^ {6}- name: (.+)$/m)[1].trim()
  const stepLimit = (s) => {
    const m = s.match(/^ {8}timeout-minutes: (\d+)\s*$/m)
    return m ? Number(m[1]) : null
  }
  const jobLimit = (block) => {
    const m = block.match(/^ {4}timeout-minutes: (\d+)\s*$/m)
    return m ? Number(m[1]) : null
  }
  const TEST_STEPS = [
    [UNIT, 'Layer 1 — Static Syntax'],
    [UNIT, 'Layer 1 & 2 — Unit'],
    [UNIT, 'Layer 4 — Static Security'],
    [UNIT, 'Layer 4 — Production Dependency'],
    [E2E, 'Run Playwright E2E'],
    [RELEASE, 'Check the Google Play bundle has no in-app updater'],
    [ANDROID, 'Run Layer 5 Native Android Appium E2E on Emulator']
  ]

  it('has exactly the nine jobs, each with a time limit of at most 60 minutes', () => {
    const ids = yml
      .slice(yml.indexOf('\njobs:\n'))
      .split('\n')
      .filter((l) => /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l))
      .map((l) => l.trim().slice(0, -1))
    expect(ids).toEqual([
      'changes',
      'reuse-tested-build',
      'build',
      'unit-integration-security',
      'playwright-e2e-offline-a11y-security',
      'playwright-all-shards',
      'android-apk-and-appium-e2e',
      'android-release-and-play-bundle',
      'deploy'
    ])
    for (const [name, block] of Object.entries(ALL_JOBS)) {
      const limit = jobLimit(block)
      expect(limit, name).not.toBeNull()
      expect(limit, name).toBeGreaterThanOrEqual(10)
      expect(limit, name).toBeLessThanOrEqual(60)
    }
  })

  it('gives every test, build, install and upload step its own time limit, below the job limit', () => {
    const limited = [
      ...TEST_STEPS,
      [BUILD, 'Install dependencies'],
      [UNIT, 'Install dependencies'],
      [BUILD, 'Build production VitePress site'],
      [E2E, 'Install dependencies'],
      [E2E, 'Install Playwright Chromium'],
      [ANDROID, 'Install dependencies'],
      [ANDROID, 'Build Debug APK'],
      [ANDROID, 'Install Appium & UiAutomator2 driver'],
      [ANDROID, 'Create a clean emulator snapshot'],
      [RELEASE, 'Install dependencies'],
      [RELEASE, 'Build Signed Release APK'],
      [RELEASE, 'Build Google Play bundle'],
      [RELEASE, 'Upload verified Android Release APK artifact'],
      [DEPLOY, 'Install dependencies'],
      [DEPLOY, 'Upload latest APK'],
      [REUSE, 'Decide'],
      [REUSE, 'Download the tested release APK'],
      [DEPLOY, "Download the PR run's tested web dist"],
      [DEPLOY, "Download the PR run's tested release APK"],
      [DEPLOY, "Download this run's verified web dist"],
      [DEPLOY, "Download this run's verified release APK"],
      [CHANGES, 'Code or docs only'],
      [SHARDS_OK, 'Check every Playwright shard passed']
    ]
    for (const [block, name] of limited) {
      const limit = stepLimit(step(block, name))
      expect(limit, name).not.toBeNull()
      expect(limit, name).toBeLessThan(jobLimit(block))
    }
    // PR #49 review nit: the FTP upload steps too stay below the Deploy job's own limit
    const uploads = steps(DEPLOY).filter((x) => stepName(x).startsWith('Deploy Web/PWA files to Hostico'))
    expect(uploads.length).toBeGreaterThanOrEqual(4)
    for (const s of uploads) {
      expect(stepLimit(s), stepName(s)).not.toBeNull()
      expect(stepLimit(s), stepName(s)).toBeLessThan(jobLimit(DEPLOY))
    }
  })

  it('retries the checkout once, only when the first try failed or hung, with the same settings', () => {
    const settings = (s) => s.split('\n').filter((l) => /^ {8}(uses|with):| {10}\S/.test(l)).join('\n')
    for (const [name, block] of Object.entries(JOBS)) {
      const all = steps(block)
      const at = all.map(stepName).map((n, i) => (n.startsWith('Checkout repository') ? i : -1)).filter((i) => i >= 0)
      expect(at.length, name).toBe(2)
      expect(at[1], name).toBe(at[0] + 1)
      const [first, retry] = [all[at[0]], all[at[1]]]
      expect(stepName(first), name).toBe('Checkout repository')
      expect(first, name).toMatch(/^ {8}id: checkout\s*$/m)
      expect(first, name).toContain('continue-on-error: true')
      expect(stepLimit(first), name).toBeLessThanOrEqual(10)
      expect(retry, name).toContain("if: steps.checkout.outcome == 'failure'")
      expect(retry, name).not.toContain('continue-on-error')
      expect(stepLimit(retry), name).toBeLessThanOrEqual(10)
      expect(settings(retry), name).toBe(settings(first))
      expect(settings(first), name).toContain('uses: actions/checkout@')
    }
  })

  it('lets only plumbing steps fail without failing the job', () => {
    const allowed = new Set([
      'Checkout repository',
      'Deploy Web/PWA files to Hostico (parallel FTP, changed files only)',
      'Deploy Web/PWA files to Hostico (FTP-Deploy-Action fallback, attempt 1/3)',
      'Deploy Web/PWA files to Hostico (FTP-Deploy-Action fallback, attempt 2/3)',
      // CI fast plan 3/3: the reuse path's plumbing; a failure there only means "full pipeline"
      'Download the tested release APK from the PR run',
      "Check the downloaded APK is the PR run's build"
    ])
    for (const block of Object.values(ALL_JOBS)) {
      for (const s of steps(block).filter((x) => /^ {8}continue-on-error:/m.test(x))) {
        expect(allowed.has(stepName(s)), stepName(s)).toBe(true)
      }
    }
  })

  // L-2 (2 Jan 2027, approved by George 1 Jan 18:12): the Appium suite is the one exception, on
  // purpose. The emulator flakes of runs #300 and #305 ("WebView context not found" after the app
  // process died) and #389 each cost a manual re-run of the job. scripts/run-appium-ci.sh runs the
  // whole suite once more, once, only when scripts/appium-retry-decision.mjs finds a known
  // emulator/driver error and no failed test (tests/unit/appiumRetryDecision.test.mjs pins those
  // rules). Every other test step, wdio and the spec still never retry, and a test is still never
  // allowed to fail or skipped.
  it('never retries a test; the Appium suite gets one second attempt, only on a known emulator/driver error', () => {
    for (const [block, name] of TEST_STEPS) {
      // comment lines are left out: the comment above the next step belongs to this chunk
      const code = step(block, name).split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')
      expect(code, name).not.toMatch(/for attempt|while |until |retry|retries/i)
    }
    const script = fs.readFileSync(path.join(process.cwd(), 'scripts/run-appium-ci.sh'), 'utf8')
    // The suite command is written once, inside run_suite(), under its own time limit
    const runs = script.split('\n').filter((l) => l.includes('npm run test:appium'))
    expect(runs).toEqual(['  timeout --kill-after=30 "${ATTEMPT_LIMIT_S}" npm run test:appium 2>&1 | tee "${log}"'])
    const fnAt = script.indexOf('\nrun_suite() {\n')
    expect(fnAt).toBeGreaterThan(0)
    expect(script.indexOf('npm run test:appium')).toBeGreaterThan(fnAt)
    expect(script.indexOf('npm run test:appium')).toBeLessThan(script.indexOf('\n}\n', fnAt))
    // run_suite runs exactly twice at most: attempt 1, then attempt 2 only when the decision said "retry"
    const calls = script.split('\n').filter((l) => /\brun_suite [0-9]/.test(l)).map((l) => l.trim())
    expect(calls).toEqual(['run_suite 1 || TEST_EXIT=$?', 'run_suite 2 || TEST_EXIT=$?'])
    expect(script).toContain('MAX_ATTEMPTS=2')
    const first = script.indexOf('run_suite 1 || TEST_EXIT=$?')
    const decide = script.indexOf('if REASON="$(node scripts/appium-retry-decision.mjs --attempt 1 --exit-code "${TEST_EXIT}"')
    const second = script.indexOf('run_suite 2 || TEST_EXIT=$?')
    const noRetry = script.indexOf('echo "[Appium CI] No second attempt: ')
    expect(decide).toBeGreaterThan(first)
    expect(second).toBeGreaterThan(decide)
    expect(noRetry).toBeGreaterThan(second)
    // both calls are at the top level of the script, not inside a loop
    for (const l of script.split('\n').filter((x) => /\brun_suite [0-9]/.test(x))) expect(l).toMatch(/^( {0,4})run_suite /)
    const loops = script.split('\n').filter((l) => /^\s*(for|while|until)\b/.test(l))
    for (const l of loops) expect(l.startsWith('  ')).toBe(true) // every loop is inside a function
    // the job ends with the LAST attempt's result, and a retry is always visible
    expect(script.trimEnd().endsWith('exit "${TEST_EXIT}"')).toBe(true)
    expect(script).toContain('echo "::warning::Appium E2E attempt 1/${MAX_ATTEMPTS} failed: ${REASON}.')
    expect(script).toContain('summary "passed on attempt 2/${MAX_ATTEMPTS}; attempt 1 failed on ${REASON}"')
    const wdio = fs.readFileSync(path.join(process.cwd(), 'tests/appium/wdio.conf.mjs'), 'utf8')
    expect(wdio).not.toMatch(/specFileRetries|retries/)
    const spec = fs.readFileSync(path.join(process.cwd(), 'tests/appium/app.e2e.mjs'), 'utf8')
    expect(spec).not.toMatch(/this\.retries\(|retries:/)
  })

  it('fits both Appium attempts inside the step limit, and the step inside the job limit (L-2)', () => {
    const script = fs.readFileSync(path.join(process.cwd(), 'scripts/run-appium-ci.sh'), 'utf8')
    const m = script.match(/^ATTEMPT_LIMIT_S=(\d+)$/m)
    expect(m).not.toBeNull()
    const attempt = Number(m[1])
    expect(attempt).toBeGreaterThanOrEqual(120) // a normal attempt takes ~1 min
    expect(attempt).toBeLessThanOrEqual(300)
    const stepMin = stepLimit(step(ANDROID, 'Run Layer 5 Native Android Appium E2E on Emulator'))
    // two attempts with their 30 s kill grace, plus 6 min for the boot wait, Appium (re)starts,
    // the recovery between the attempts and the emulator shutdown
    expect(2 * (attempt + 30) + 360).toBeLessThanOrEqual(stepMin * 60)
    expect(stepMin).toBeLessThan(jobLimit(ANDROID))
  })

  it('shuts the emulator down with a bounded wait after the tests, keeping their exit code (L-2, run #389)', () => {
    const script = fs.readFileSync(path.join(process.cwd(), 'scripts/run-appium-ci.sh'), 'utf8')
    const fn = (name) => {
      const at = script.indexOf(`\n${name}() {\n`)
      expect(at, name).toBeGreaterThan(0)
      return script.slice(at, script.indexOf('\n}\n', at))
    }
    const stop = fn('stop_emulator')
    expect(stop).toContain('timeout 15 "${ADB}" emu kill')
    expect(stop).toContain('for i in $(seq 1 30); do')
    expect(stop.indexOf('pkill -9 -f "${SDK}/emulator/"')).toBeGreaterThan(stop.indexOf('for i in $(seq 1 30); do'))
    const cleanup = fn('cleanup')
    expect(cleanup).toContain('local rc=$?')
    expect(cleanup).toContain('stop_emulator')
    expect(cleanup.trimEnd().endsWith('exit "${rc}"')).toBe(true)
    expect(script).toContain('\ntrap cleanup EXIT\n')
  })

  it('retries the Appium + driver install, up to 3 attempts, then fails', () => {
    const s = step(ANDROID, 'Install Appium & UiAutomator2 driver')
    expect(s).toContain('for attempt in 1 2 3; do')
    expect(s).toContain('npm install -g appium')
    expect(s).toContain('appium driver install uiautomator2')
    // PR #49 review nit: a retry asks for fresh registry metadata in every npm call, including the
    // one inside "appium driver install", so it is an exported env variable, set only on a retry
    const retry = s.slice(s.indexOf('if [ "$attempt" -gt 1 ]; then'), s.indexOf('if npm install -g appium'))
    expect(retry).toContain('export npm_config_prefer_online=true')
    expect(s.indexOf('export npm_config_prefer_online=true')).toBeGreaterThan(s.indexOf('if [ "$attempt" -gt 1 ]; then'))
    expect(s).toContain('echo "::error::Appium install failed after 3 attempts"')
    expect(s.trimEnd().endsWith('exit 1')).toBe(true)
    expect(s).not.toContain('continue-on-error')
    expect(ANDROID.indexOf('- name: Install Appium & UiAutomator2 driver')).toBeLessThan(
      ANDROID.indexOf('- name: Run Layer 5 Native Android Appium E2E on Emulator')
    )
  })

  it('waits for a live WebView with a bounded number of app restarts, and keeps assertions out of the wait', () => {
    const spec = fs.readFileSync(path.join(process.cwd(), 'tests/appium/app.e2e.mjs'), 'utf8')
    const start = spec.indexOf('async function switchToWebView(')
    const end = spec.indexOf('\nasync function ', start + 1)
    expect(start).toBeGreaterThan(0)
    const fn = spec.slice(start, end)
    expect(fn).toContain('await browser.switchContext(webviewContext)')
    expect(fn).toContain('await browser.getUrl()')
    expect(fn).toContain('restarts < MAX_APP_RESTARTS')
    expect(fn).toContain('throw new Error(')
    expect(fn).not.toContain('assert.')
    const max = spec.match(/const MAX_APP_RESTARTS = (\d+)/)
    expect(max).not.toBeNull()
    expect(Number(max[1])).toBeLessThanOrEqual(2)
    // both tests still switch through it and still assert
    expect(spec.split('await switchToWebView()').length - 1).toBe(3)
    expect(spec).toContain("assert.equal(apkCardExists, false")
    expect(spec).toContain("assert.deepEqual(restored, { verified: true, course: 'masterclass-qa-manual' })")
  })
})

// CI fast plan 2/3 (30 Dec 2026): a faster PR run (~8 min) with the same tests and the same gate.
// Playwright runs the whole suite split into shards that run in parallel; the release APK, the Play
// bundle and its policy check run beside the Appium job instead of before it. Nothing is dropped:
// every shard, the Appium job and the release job must pass before Deploy runs.
describe('release pipeline: faster PR run, same tests', () => {
  const steps = (block) => block.split(/\n(?= {6}- name: )/).slice(1)
  const stepName = (s) => s.match(/^ {6}- name: (.+)$/m)[1].trim()
  const names = (block) => steps(block).map(stepName)

  it('runs every Playwright test in exactly one of the shards, all of them in parallel', () => {
    const m = E2E.match(/\n {4}strategy:\n {6}fail-fast: false\n {6}matrix:\n {8}shard: \[([0-9, ]+)\]\n/)
    expect(m, 'strategy.matrix.shard').not.toBeNull()
    const shards = m[1].split(',').map((x) => Number(x.trim()))
    const total = shards.length
    expect(total).toBeGreaterThanOrEqual(2)
    expect(shards).toEqual(Array.from({ length: total }, (_, i) => i + 1))
    const run = step(E2E, 'Run Playwright E2E')
    const cmd = run.split('\n').filter((l) => l.includes('npm run test:e2e'))
    expect(cmd).toEqual([`        run: npm run test:e2e -- --shard=\${{ matrix.shard }}/${total}`])
    expect(E2E).toContain(`(shard \${{ matrix.shard }}/${total})`)
    // no other filter can leave tests out of a shard
    expect(run).not.toMatch(/--grep|--project|--last-failed|--only-changed|--pass-with-no-tests/)
    expect(E2E).not.toMatch(/\n {4}continue-on-error:/)
    // one report per shard, so two failing shards don't overwrite each other's report
    expect(step(E2E, 'Upload Playwright report on failure')).toContain('name: playwright-report-shard-${{ matrix.shard }}')
  })

  it('keeps the Playwright config from hiding tests in CI', () => {
    const cfg = fs.readFileSync(path.join(process.cwd(), 'playwright.config.mjs'), 'utf8')
    expect(cfg).toContain('forbidOnly: !!process.env.CI')
    expect(cfg).toContain('fullyParallel: true')
    expect(cfg).not.toMatch(/\bshard\s*:/)
  })

  it('builds only the debug APK in the Appium job, and the release builds in their own job', () => {
    expect(ANDROID).toContain('./gradlew assembleDebug')
    for (const s of ['assembleRelease', 'bundlePlay', 'ANDROID_KEYSTORE', 'upload-artifact', 'android-release-apk']) {
      expect(ANDROID, s).not.toContain(s)
    }
    expect(RELEASE).not.toContain('assembleDebug')
    expect(RELEASE).not.toContain('run-appium-ci')
    expect(names(RELEASE).slice(-6)).toEqual([
      'Build Signed Release APK (for Hostico distribution)',
      'Build Google Play bundle (.aab, no in-app updater)',
      'Check the Google Play bundle has no in-app updater',
      'Stage verified Release APK and generate apk-info.json',
      'Upload verified Android Release APK artifact',
      'Upload Google Play bundle artifact (signed with the upload key)'
    ])
    // the policy check reads both outputs, the website APK keeps its updater
    const check = step(RELEASE, 'Check the Google Play bundle has no in-app updater')
    for (const s of ['bundle/play/app-play.aab', 'apk/release/app-release.apk', 'QualiAdeptUpdater', 'exit 1']) {
      expect(check, s).toContain(s)
    }
    // the release builds get the same Gradle retry settings as before
    expect(RELEASE).toContain('GRADLE_RETRY_ARGS: -Dorg.gradle.internal.repository.max.retries=5')
    expect(step(RELEASE, 'Upload verified Android Release APK artifact')).toContain('name: android-release-apk')
    expect(step(RELEASE, 'Upload Google Play bundle artifact')).toContain("if: steps.play_bundle.outputs.signed == 'true'")
  })

  it('deploys the release APK from the job that built and checked it', () => {
    // uploaded once by the release job; downloaded from the PR run by the reuse job (to check it) and
    // by Deploy on a reused build, or from this run by Deploy on the full pipeline (CI fast plan 4a)
    expect(yml.split('name: android-release-apk\n').length - 1).toBe(4)
    expect(step(RELEASE, 'Upload verified Android Release APK artifact')).toContain('name: android-release-apk\n')
    expect(step(REUSE, 'Download the tested release APK from the PR run')).toContain('name: android-release-apk\n')
    for (const name of ["Download the PR run's tested release APK (reused build)", "Download this run's verified release APK (full pipeline)"]) {
      expect(step(DEPLOY, name), name).toContain('name: android-release-apk\n')
      expect(step(DEPLOY, name), name).toContain('path: artifacts/apk')
    }
  })

  it('hands the built site over whole, hidden files (.htaccess) included', () => {
    const up = step(BUILD, 'Upload production web dist artifact')
    expect(up).toContain('name: web-dist')
    expect(up).toContain('path: .vitepress/dist')
    expect(up).toContain('include-hidden-files: true')
    expect(steps(E2E).find((s) => s.includes('name: web-dist'))).toContain('path: .vitepress/dist')
    for (const name of ["Download the PR run's tested web dist (reused build)", "Download this run's verified web dist (full pipeline)"]) {
      const down = step(DEPLOY, name)
      expect(down, name).toContain('name: web-dist\n')
      expect(down, name).toContain('path: .vitepress/dist')
    }
    // CI fast plan 3/3: default compression again (level 0 made every download slower)
    expect(up).not.toMatch(/compression-level/)
  })
})

// CI fast plan 3/3 (30 Dec 2026): "test once, ship what was tested". On a push to main the reuse job
// may hand Deploy the PR run's own artifacts, but only when every test job of that source run
// passed, the tree is identical and the build number goes up (scripts/ci-reuse-decision.mjs, pinned
// by tests/unit/ciReuseDecision.test.mjs). Otherwise Build and every test job run as before.
describe('release pipeline: no deploy unless every test job of the source run passed', () => {
  const steps = (block) => block.split(/\n(?= {6}- name: )/).slice(1)
  const stepName = (s) => s.match(/^ {6}- name: (.+)$/m)[1].trim()
  const jobName = (block) => block.match(/^ {4}name: (.+)$/m)[1].trim()

  it('lists exactly the workflow\'s test jobs as the jobs the source run must have passed', async () => {
    const mod = await import('../../scripts/ci-reuse-decision.mjs')
    const shards = E2E.match(/\n {8}shard: \[([0-9, ]+)\]\n/)[1].split(',').map((x) => x.trim())
    const e2e = shards.map((n) => jobName(E2E).replace('${{ matrix.shard }}', n))
    expect([...mod.REQUIRED_TEST_JOBS].sort()).toEqual([jobName(BUILD), jobName(UNIT), ...e2e, jobName(ANDROID), jobName(RELEASE)].sort())
    expect([...mod.NOT_RUN_ON_PRS].sort()).toEqual([jobName(REUSE), jobName(DEPLOY)].sort())
    // L-1: the two PR-only jobs must have passed in the source run too
    expect([...mod.PR_ONLY_JOBS].sort()).toEqual([jobName(CHANGES), jobName(SHARDS_OK)].sort())
    expect(mod.WORKFLOW_PATH).toBe('.github/workflows/release-pipeline.yml')
    // the reused artifacts are exactly the ones the test jobs' run uploads
    for (const a of mod.REQUIRED_ARTIFACTS) expect(yml, a).toContain(`name: ${a}\n`)
  })

  it('runs the reuse job only on a push to main, with read-only access and no secrets', () => {
    expect(REUSE).toContain("if: github.event_name == 'push' && github.ref == 'refs/heads/main'")
    expect(REUSE).toMatch(/\n {4}permissions:\n {6}actions: read\n {6}contents: read\n {4}outputs:/)
    expect(REUSE).not.toContain('secrets.')
    expect(REUSE).not.toMatch(/: write\b/)
    // no workflow-level block; exactly two job-level blocks (CI fast plan 4a), on the reuse job and
    // Deploy only, both exactly "actions: read" + "contents: read"; nothing anywhere asks for write
    expect(yml).not.toMatch(/^permissions:/m)
    const blocks = [...yml.matchAll(/\n( +)permissions:\n((?:\1 {2}\S.*\n)+)/g)]
    expect(blocks.length).toBe(2)
    expect(yml.split(/\npermissions:|\n +permissions:/).length - 1).toBe(2)
    for (const b of blocks) {
      expect(b[1]).toBe('    ')
      expect(b[2]).toBe('      actions: read\n      contents: read\n')
    }
    expect(DEPLOY).toMatch(/\n {4}permissions:\n {6}actions: read\n {6}contents: read\n {4}steps:/)
    for (const [name, block] of Object.entries({ CHANGES, BUILD, UNIT, E2E, SHARDS_OK, ANDROID, RELEASE })) {
      expect(block, name).not.toMatch(/\n +permissions:/)
    }
    expect(yml).not.toMatch(/:\s*write\b|write-all|read-all/)
    expect(step(REUSE, 'Decide')).toContain('run: node scripts/ci-reuse-decision.mjs')
    expect(step(REUSE, 'Decide')).not.toContain('continue-on-error')
  })

  it('checks the PR run\'s APK, and says reuse only when every step passed', () => {
    const get = step(REUSE, 'Download the tested release APK from the PR run')
    expect(get).toContain('name: android-release-apk\n')
    expect(get).toContain('run-id: ${{ steps.decide.outputs.source_run_id }}')
    expect(get).toContain("if: steps.decide.outputs.reuse == 'true'")
    const check = step(REUSE, "Check the downloaded APK is the PR run's build")
    expect(check).toContain("if: steps.get_apk.outcome == 'success'")
    expect(check).toContain("'.buildNumber == $n and .commit == $c and .tree == $t' tested/apk/apk-info.json")
    expect(check).toContain('sha256sum -c -')
    const confirm = step(REUSE, 'Confirm')
    expect(confirm).toContain('DECIDED: ${{ steps.decide.outputs.reuse }}')
    expect(confirm).toContain('APK_CHECKED: ${{ steps.check_apk.outcome }}')
    expect(confirm).toContain('if [ "$DECIDED" = "true" ] && [ "$APK_CHECKED" = "success" ]; then')
    expect(confirm.split('reuse=true').length - 1).toBe(1)
    expect(confirm).not.toMatch(/\n\s+if:/)
    expect(stepName(steps(REUSE).at(-1))).toBe('Confirm - reuse only if every step above passed')
    expect(REUSE).toContain('reuse: ${{ steps.confirm.outputs.reuse }}')
    // Deploy reads these to download from the PR run and to check the APK again
    for (const o of ['source_run_id', 'source_run_number', 'source_head_sha', 'merge_tree', 'public_images', 'public_pdfs']) {
      expect(REUSE, o).toContain(`      ${o}: \${{ steps.decide.outputs.${o} }}\n`)
    }
    // CI fast plan 4a: the reuse job only decides and checks; it downloads no site and uploads nothing
    expect(REUSE).not.toContain('actions/upload-artifact')
    expect(REUSE).not.toContain('name: web-dist')
    expect(steps(REUSE).filter((s) => s.includes('actions/download-artifact')).length).toBe(1)
    // the reuse job never deploys anything itself
    expect(REUSE).not.toMatch(/FTP|ftp-|deploy-apk/)
  })

  it('lets Deploy download a reused build only from the checked PR run, and check its APK before any upload', () => {
    const all = steps(DEPLOY)
    const names = all.map(stepName)
    const at = (n) => names.findIndex((x) => x.startsWith(n))
    const REUSED = "needs.reuse-tested-build.outputs.reuse == 'true'"
    const OWN = "needs.reuse-tested-build.outputs.reuse != 'true'"
    for (const name of ["Download the PR run's tested web dist (reused build)", "Download the PR run's tested release APK (reused build)"]) {
      const s = step(DEPLOY, name)
      expect(s, name).toContain(`if: ${REUSED}\n`)
      expect(s, name).toContain('run-id: ${{ needs.reuse-tested-build.outputs.source_run_id }}\n')
      expect(s, name).toContain('github-token: ${{ github.token }}\n')
      expect(s, name).not.toContain('continue-on-error')
    }
    // comment lines are left out: step() also returns the comment above the next step (PR #55 nit)
    const code = (s) => s.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')
    for (const name of ["Download this run's verified web dist (full pipeline)", "Download this run's verified release APK (full pipeline)"]) {
      const s = step(DEPLOY, name)
      expect(s, name).toContain(`if: ${OWN}\n`)
      expect(code(s), name).not.toMatch(/run-id|github-token/)
    }
    // exactly these four downloads, no other artifact source
    expect(all.filter((s) => s.includes('actions/download-artifact')).length).toBe(4)
    expect(DEPLOY.split('run-id:').length - 1).toBe(2)
    const check = step(DEPLOY, "Check the reused APK is the PR run's build")
    expect(check).toContain(`if: ${REUSED}\n`)
    expect(check).not.toContain('continue-on-error')
    expect(check).toContain('SOURCE_RUN_NUMBER: ${{ needs.reuse-tested-build.outputs.source_run_number }}')
    expect(check).toContain('SOURCE_HEAD_SHA: ${{ needs.reuse-tested-build.outputs.source_head_sha }}')
    expect(check).toContain('[[ "$SOURCE_RUN_NUMBER" =~ ^[0-9]+$ ]]')
    expect(check).toContain('[[ "$SOURCE_HEAD_SHA" =~ ^[0-9a-f]{40}$ ]]')
    expect(check).toContain('test -f artifacts/apk/qualiadept-lms-latest.apk')
    expect(check).toContain("'.buildNumber == $n and .commit == $c and .tree == $t' artifacts/apk/apk-info.json")
    expect(check).toContain('artifacts/apk/qualiadept-lms-latest.apk" | sha256sum -c -')
    // order: both downloads, then the APK check, then the image/PDF guard, then every upload
    const checkAt = at("Check the reused APK is the PR run's build")
    const guardAt = at('Check the site to deploy has every image and PDF')
    for (const n of ["Download the PR run's tested", "Download this run's verified"]) {
      for (const i of names.map((x, i) => (x.startsWith(n) ? i : -1)).filter((i) => i >= 0)) expect(i).toBeLessThan(checkAt)
    }
    expect(checkAt).toBeLessThan(guardAt)
    const firstUpload = names.findIndex((x) => x.startsWith('Deploy Web/PWA files to Hostico') || x.startsWith('Upload latest APK'))
    expect(firstUpload).toBeGreaterThan(guardAt)
    // PR #55 nit: no step up to and including the image/PDF guard may use an FTP secret, whatever its name
    for (const s of all.slice(0, guardAt + 1)) expect(s, stepName(s)).not.toMatch(/secrets\.FTP_/)
  })

  it('skips the Build (and so every test job) only on a confirmed reuse or a docs-only PR', () => {
    // CI fast plan 4: the Layer 1, 2 & 4 job likewise. L-1: or when the changes job said code=false
    for (const [name, block] of Object.entries({ BUILD, UNIT })) {
      expect(block, name).toContain('    needs:\n      - reuse-tested-build\n      - changes\n    if: ')
      expect(block, name).toContain(
        "    if: ${{ !cancelled() && needs.reuse-tested-build.outputs.reuse != 'true' && needs.changes.outputs.code != 'false' }}\n"
      )
      expect(block.split('\n').filter((l) => /^ {4}if: /.test(l)), name).toHaveLength(1)
    }
    // CI fast plan 4a: no re-uploaded copies any more; a reused build is read from the PR run itself
    expect(yml).not.toMatch(/tested-web-dist|tested-android-release-apk/)
  })

  it('records the commit an APK was built from, so the reuse job can check it', () => {
    const stage = step(RELEASE, 'Stage verified Release APK and generate apk-info.json')
    expect(stage).toContain('APK_COMMIT: ${{ github.event.pull_request.head.sha || github.sha }}')
    const gen = fs.readFileSync(path.join(process.cwd(), 'scripts/generate-apk-metadata.mjs'), 'utf8')
    expect(gen).toContain("commit: process.env.APK_COMMIT || process.env.GITHUB_SHA || 'local'")
  })

  // CI fast plan 5 (30 Dec 2026): a reused APK is shipped only if it was built from the tree being
  // deployed. The release job records the tree of its checkout (github.sha: the test merge on a PR run,
  // the tree every test job tested); both APK checks require it to equal the merge commit's tree, from
  // the decide step and from the job's own checkout. An apk-info.json without a tree is never reused.
  it('binds every reused APK to the deployed tree, in both APK checks', () => {
    const code = (s) => s.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')
    const stage = code(step(RELEASE, 'Stage verified Release APK and generate apk-info.json'))
    const lines = stage.split('\n').map((l) => l.trim())
    // assigned, checked, then exported (an "export X=$(cmd)" would hide a failing git command)
    const assign = lines.indexOf(`APK_TREE="$(git rev-parse --verify 'HEAD^{tree}')"`)
    const valid = lines.findIndex((l) => l.startsWith('[[ "$APK_TREE" =~ ^[0-9a-f]{40}$ ]] || {') && l.includes('exit 1'))
    const exp = lines.indexOf('export APK_TREE')
    const gen = lines.indexOf('node scripts/generate-apk-metadata.mjs')
    const written = lines.indexOf(`jq -e --arg t "$APK_TREE" '.tree == $t' artifacts/apk/apk-info.json`)
    expect([assign, valid, exp, gen, written].every((i) => i >= 0), JSON.stringify([assign, valid, exp, gen, written])).toBe(true)
    expect(assign < valid && valid < exp && exp < gen && gen < written).toBe(true)
    expect(stage).not.toMatch(/export APK_TREE=/)
    expect(stage).not.toContain('continue-on-error')
    // the release job's checkout is github.sha (no ref:), so HEAD is the tree this run built and tested
    const checkouts = steps(RELEASE).filter((s) => s.includes('uses: actions/checkout@'))
    expect(checkouts.length).toBe(2)
    for (const s of checkouts) expect(code(s), stepName(s)).not.toMatch(/\n\s+(ref|repository):/)
    const gen2 = fs.readFileSync(path.join(process.cwd(), 'scripts/generate-apk-metadata.mjs'), 'utf8')
    expect(gen2).toContain('tree: process.env.APK_TREE || null')
    const utils = fs.readFileSync(path.join(process.cwd(), 'scripts/apkCleanupUtils.mjs'), 'utf8')
    expect(utils).toContain("tree: typeof tree === 'string' && /^[0-9a-f]{40}$/.test(tree) ? tree : null")

    // the decide step's merge commit tree goes to both checks
    expect(REUSE).toContain('      merge_tree: ${{ steps.decide.outputs.merge_tree }}\n')
    const checks = [
      [step(REUSE, "Check the downloaded APK is the PR run's build"), 'MERGE_TREE: ${{ steps.decide.outputs.merge_tree }}', 'tested/apk/apk-info.json'],
      [step(DEPLOY, "Check the reused APK is the PR run's build"), 'MERGE_TREE: ${{ needs.reuse-tested-build.outputs.merge_tree }}', 'artifacts/apk/apk-info.json']
    ]
    for (const [s, env, info] of checks) {
      const c = code(s)
      expect(c).toContain(env)
      expect(c).toMatch(/\n {10}\[\[ "\$MERGE_TREE" =~ \^\[0-9a-f\]\{40\}\$ \]\]/)
      expect(c).toMatch(/\n {10}test "\$\(git rev-parse --verify 'HEAD\^\{tree\}'\)" = "\$MERGE_TREE"/)
      expect(c).toContain('--arg t "$MERGE_TREE"')
      expect(c).toContain(`'.buildNumber == $n and .commit == $c and .tree == $t' ${info}`)
      // exactly one jq rule over apk-info.json, and it is the one with the tree
      expect(c.split('apk-info.json').length - 1).toBe(c.includes('sha256sum') ? 2 : 1)
      expect(c).not.toMatch(/\|\|\s*true/)
    }
    // the reuse job's check can still only turn reuse off: it is the confirm step's APK_CHECKED
    expect(step(REUSE, "Check the downloaded APK is the PR run's build")).toContain('id: check_apk')
    expect(step(REUSE, 'Confirm')).toContain('APK_CHECKED: ${{ steps.check_apk.outcome }}')
  })
})

// CI fast plan 4 (30 Dec 2026): the Layer 1, 2 & 4 tests left the Build job for a job of their own
// that runs beside it. Nothing is dropped and nothing runs twice: each test command is in the
// workflow once, in that job, and the Build job only builds and hands over the site and bundle.
describe('release pipeline: the Layer 1, 2 & 4 tests run beside the Build job, once', () => {
  const steps = (block) => block.split(/\n(?= {6}- name: )/).slice(1)
  const stepName = (s) => s.match(/^ {6}- name: (.+)$/m)[1].trim()

  it('runs each of the four test commands exactly once in the workflow, in the Layer 1, 2 & 4 job', () => {
    for (const cmd of ['npm run test:layer1', 'npm run test:coverage', 'npm run test:security', 'npm audit --omit=dev --audit-level=high']) {
      expect(yml.split(cmd).length - 1, cmd).toBe(1)
      expect(UNIT, cmd).toContain(cmd)
      expect(BUILD, cmd).not.toContain(cmd)
    }
  })

  it('keeps the Build job to building and handing over the site and the mobile bundle', () => {
    expect(steps(BUILD).map(stepName)).toEqual([
      'Checkout repository',
      'Checkout repository (second try, only if the first failed or hung)',
      'Count the images and PDFs in public/ (for the deploy guard)',
      'Setup Node.js 22',
      'Install dependencies',
      'Build production VitePress site',
      'Prepare lean Capacitor mobile web bundle',
      'Upload production web dist artifact',
      'Upload lean mobile dist artifact'
    ])
    // the test job hands nothing over: no artifact of the run comes from it
    expect(UNIT).not.toContain('upload-artifact')
  })
})

// L-1 (1 Jan 2027): main's ruleset requires the test checks, so EVERY pull request must report them.
// A workflow skipped by a path filter never reports its checks, so pull_request has no filter (the
// push to main keeps it). The changes job skips the test layers only when every changed file is
// AGENTS.md or under .agents/, and fails closed: any other file, an empty list or a git error runs
// every layer. GitHub reports a skipped matrix job under its unexpanded name, so the shard names can't
// be required; one job stands for every Playwright shard instead, and passes only when they all passed
// or a docs-only PR skipped them on purpose.
describe('release pipeline: every pull request reports the required checks', () => {
  const steps = (block) => block.split(/\n(?= {6}- name: )/).slice(1)
  const stepName = (s) => s.match(/^ {6}- name: (.+)$/m)[1].trim()
  const jobName = (block) => block.match(/^ {4}name: (.+)$/m)[1].trim()
  const needsOf = (block) => {
    const m = block.match(/\n {4}needs:\n((?: {6}- .+\n)+)/)
    return m ? m[1].split('\n').filter(Boolean).map((l) => l.trim().slice(2)) : null
  }
  // the shell script of a `run: |` step, without the YAML indentation
  const script = (s) => {
    const lines = s.split('\n')
    const at = lines.findIndex((l) => l === '        run: |')
    expect(at, 'run: |').toBeGreaterThan(0)
    const body = []
    for (const l of lines.slice(at + 1)) {
      if (l.trim() === '') { body.push(''); continue }
      if (!l.startsWith('          ')) break
      body.push(l.slice(10))
    }
    return body.join('\n').trimEnd() + '\n'
  }
  const bash = (code, env) => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qw-l1-')), 'github_output')
    fs.writeFileSync(out, '')
    let status = 0
    try {
      execFileSync('bash', ['-c', code], { env: { ...process.env, GITHUB_OUTPUT: out, ...env }, stdio: 'pipe' })
    } catch (e) {
      status = e.status ?? 1
    }
    return { status, output: fs.readFileSync(out, 'utf8') }
  }
  const unix = process.platform !== 'win32'
  const itUnix = unix ? it : it.skip

  const on = yml.slice(0, yml.indexOf('\nconcurrency:'))
  const PUSH = on.slice(on.indexOf('\n  push:\n'), on.indexOf('\n  pull_request:\n'))
  const PR = on.slice(on.indexOf('\n  pull_request:\n'), on.indexOf('\n  workflow_dispatch:'))

  it('runs on every pull request to main (no path filter); pushes to main keep the filter', () => {
    expect(PR).toBe('\n  pull_request:\n    branches:\n      - main')
    expect(PUSH).toContain('\n    paths-ignore:\n      - "AGENTS.md"\n      - ".agents/**"\n')
    expect(PUSH.split('\n').filter((l) => /^ {6}- /.test(l)).map((l) => l.trim())).toEqual(['- main', '- "AGENTS.md"', '- ".agents/**"'])
    expect(yml.split('paths-ignore:').length - 1).toBe(1)
    expect(yml).not.toMatch(/^\s+paths:/m)
  })

  it('has a changes job on pull requests only, with a read-only default token and no secrets', () => {
    expect(jobName(CHANGES)).toBe('Changed files (code or docs only)')
    expect(CHANGES).toContain("\n    if: github.event_name == 'pull_request'\n")
    expect(CHANGES).toContain('\n    outputs:\n      code: ${{ steps.files.outputs.code }}\n    steps:\n')
    expect(CHANGES).not.toMatch(/\n {4}needs:/)
    expect(CHANGES).not.toContain('secrets.')
    for (const s of steps(CHANGES).filter((x) => x.includes('uses: actions/checkout@'))) {
      expect(s, stepName(s)).toContain('fetch-depth: 2\n')
      expect(s, stepName(s)).not.toMatch(/\n\s+ref:/)
    }
    expect(steps(CHANGES).map(stepName)).toEqual([
      'Checkout repository',
      'Checkout repository (second try, only if the first failed or hung)',
      'Code or docs only'
    ])
    const files = step(CHANGES, 'Code or docs only')
    expect(files).toContain('        id: files\n')
    expect(files).not.toMatch(/\n\s+if:/)
    expect(files).not.toContain('continue-on-error')
  })

  it('lists exactly what the PR changes, renames as a delete + an add, and fails on a git error', () => {
    const code = script(step(CHANGES, 'Code or docs only'))
    expect(code.split('\n')[0]).toBe('set -euo pipefail')
    expect(code).toContain('files="$(git diff --name-only --no-renames HEAD^1 HEAD)"\n')
    expect(code.split('>> "$GITHUB_OUTPUT"').length - 1).toBe(1)
    expect(code).toContain('echo "code=$code" >> "$GITHUB_OUTPUT"\n')
    // the docs list is the push filter's list, nothing more
    const cases = code.split('\n').map((l) => l.trim()).filter((l) => /\) ;;$|\) code=/.test(l))
    expect(cases).toEqual(['AGENTS.md|.agents/*) ;;', '*) code=true ;;'])
  })

  itUnix('says code=false only when every changed file is AGENTS.md or under .agents/ (fail-closed)', () => {
    const code = script(step(CHANGES, 'Code or docs only'))
    const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-l1-git-'))
    const argsFile = path.join(bin, 'args')
    fs.writeFileSync(
      path.join(bin, 'git'),
      '#!/usr/bin/env bash\nprintf \'%s \' "$@" > "$FAKE_GIT_ARGS"\nif [ -n "${FAKE_GIT_FAIL:-}" ]; then exit 128; fi\nprintf \'%s\' "$FAKE_FILES"\n',
      { mode: 0o755 }
    )
    const answer = (files, extra = {}) =>
      bash(code, { PATH: bin + path.delimiter + process.env.PATH, FAKE_GIT_ARGS: argsFile, FAKE_FILES: files.join('\n'), ...extra })
    const docsOnly = [['AGENTS.md'], ['.agents/environment.json'], ['AGENTS.md', '.agents/rules/review.md']]
    for (const files of docsOnly) {
      expect(answer(files), files.join(',')).toEqual({ status: 0, output: 'code=false\n' })
    }
    expect(fs.readFileSync(argsFile, 'utf8').trim()).toBe('diff --name-only --no-renames HEAD^1 HEAD')
    const code_ = [
      ['AGENTS.md', 'README.md'],
      ['ro/index.md'], // lessons are Markdown: they are the site, so they are code here
      ['docs/AGENTS.md'], // only the root AGENTS.md is in the push filter
      ['.agentsx/a.json'],
      ['AGENTS.md.bak'],
      ['"\\303\\251.md"'], // git quotes non-ASCII names: fail closed
      ['.github/workflows/release-pipeline.yml'],
      []
    ]
    for (const files of code_) {
      expect(answer(files), JSON.stringify(files)).toEqual({ status: 0, output: 'code=true\n' })
    }
    // a git error fails the job and writes no answer, so every layer runs (and the check is red)
    const failed = answer(['AGENTS.md'], { FAKE_GIT_FAIL: '1' })
    expect(failed.status).not.toBe(0)
    expect(failed.output).toBe('')
  })

  it('skips only the Build and Layer 1, 2 & 4 jobs on a docs-only PR; the rest follow the Build', () => {
    const SKIP = "needs.changes.outputs.code != 'false'"
    for (const [name, block] of Object.entries({ BUILD, UNIT })) {
      expect(needsOf(block), name).toEqual(['reuse-tested-build', 'changes'])
      expect(block, name).toContain(SKIP)
    }
    expect(yml.split(SKIP).length - 1).toBe(2)
    // everything else that tests or ships waits for the Build's success, never for the changes job
    for (const [name, block] of Object.entries({ E2E, ANDROID, RELEASE, DEPLOY, REUSE })) {
      expect(block, name).not.toContain('needs.changes')
      expect(needsOf(block) || [], name).not.toContain('changes')
    }
    expect(E2E).toContain('needs: build\n')
  })

  it('stands for every Playwright shard with one PR-only job that fails unless they all passed', () => {
    expect(jobName(SHARDS_OK)).toBe('Layers 3 & 4 — Playwright E2E, every shard passed')
    expect(needsOf(SHARDS_OK)).toEqual(['changes', 'build', 'playwright-e2e-offline-a11y-security'])
    // always(), never !cancelled() (PR #75 review): a cancelled run must fail this check, not skip it
    expect(SHARDS_OK).toContain("\n    if: ${{ always() && github.event_name == 'pull_request' }}\n")
    expect(SHARDS_OK.split('\n').filter((l) => /^ {4}if: /.test(l))).toHaveLength(1)
    expect(SHARDS_OK).not.toContain('!cancelled()')
    expect(SHARDS_OK).not.toMatch(/strategy:|uses:|secrets\.|continue-on-error/)
    expect(steps(SHARDS_OK).map(stepName)).toEqual(['Check every Playwright shard passed (or a docs-only PR skipped them)'])
    const s = steps(SHARDS_OK)[0]
    expect(s).toContain('          CODE: ${{ needs.changes.outputs.code }}\n')
    expect(s).toContain('          BUILD: ${{ needs.build.result }}\n')
    expect(s).toContain('          SHARDS: ${{ needs.playwright-e2e-offline-a11y-security.result }}\n')
    expect(s).not.toMatch(/\n {8}if:/)
    // Deploy still needs the shard job itself, not this PR-only check
    expect(needsOf(DEPLOY)).toContain('playwright-e2e-offline-a11y-security')
    expect(needsOf(DEPLOY)).not.toContain('playwright-all-shards')
  })

  itUnix('passes the shard check only when every shard passed, or a docs-only PR skipped the Build', () => {
    const code = script(steps(SHARDS_OK)[0])
    const verdict = (SHARDS, CODE, BUILD) => bash(code, { SHARDS, CODE, BUILD }).status
    expect(verdict('success', 'true', 'success')).toBe(0)
    expect(verdict('success', '', 'success')).toBe(0)
    expect(verdict('skipped', 'false', 'skipped')).toBe(0)
    for (const [SHARDS, CODE, BUILD] of [
      ['failure', 'true', 'success'],
      ['cancelled', 'true', 'success'],
      ['skipped', 'true', 'skipped'], // code changed but nothing ran
      ['skipped', '', 'skipped'], // the changes job failed: no answer means code
      ['skipped', 'false', 'failure'],
      ['skipped', 'false', 'success'],
      ['failure', 'false', 'skipped'],
      ['', '', '']
    ]) {
      expect(verdict(SHARDS, CODE, BUILD), JSON.stringify([SHARDS, CODE, BUILD])).toBe(1)
    }
  })
})
