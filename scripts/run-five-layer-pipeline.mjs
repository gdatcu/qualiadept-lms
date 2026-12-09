#!/usr/bin/env node
/**
 * QualiAdept LMS — Five-Layer Test Pipeline Runner
 *
 * Executes all 5 local quality gates in order:
 *   Layer 1: Static Analysis, Markdown & Asset Link Audit
 *   Layer 2: Unit & Data Integrity Tests
 *   Layer 3: Integration Tests & Coverage Gate
 *   Layer 4: Secret Scan, Static Security Suite, Dependency Audit & Production Build Gate
 *   Layer 5: Playwright E2E, Offline, Accessibility & Security Browser Suite
 */

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const LAYERS = [
  { id: 'Layer 1', name: 'Static Analysis & Content Audit', cmd: 'node scripts/layer1-static-audit.mjs' },
  { id: 'Layer 2', name: 'Unit & Data Integrity Tests', cmd: 'npx vitest run tests/unit' },
  { id: 'Layer 3', name: 'Integration Tests & Coverage Gate', cmd: 'npx vitest run --coverage' },
  { id: 'Layer 4', name: 'Security, Audit & Production Build Gate', cmd: 'node scripts/layer4-security-audit.mjs' },
  { id: 'Layer 5', name: 'Playwright E2E, Offline, A11y & Security Suite', cmd: 'npx playwright test --workers=4' }
]

const results = []
let failed = false
const pipelineStart = Date.now()

for (const layer of LAYERS) {
  console.log(`\n${'='.repeat(64)}`)
  console.log(`▶ ${layer.id}: ${layer.name}`)
  console.log(`  $ ${layer.cmd}`)
  console.log('='.repeat(64))

  const start = Date.now()
  const res = spawnSync(layer.cmd, {
    cwd: ROOT,
    shell: true,
    stdio: 'inherit'
  })
  const elapsedSec = ((Date.now() - start) / 1000).toFixed(2)
  const ok = res.status === 0

  results.push({ ...layer, ok, elapsedSec })
  if (!ok) {
    failed = true
    console.error(`\n✖ ${layer.id} FAILED in ${elapsedSec}s (exit code ${res.status ?? 1}). Stopping pipeline.`)
    break
  }
  console.log(`\n✔ ${layer.id} PASSED in ${elapsedSec}s`)
}

const totalSec = ((Date.now() - pipelineStart) / 1000).toFixed(2)
console.log(`\n${'='.repeat(64)}`)
console.log('FIVE-LAYER TEST PIPELINE SUMMARY')
console.log('='.repeat(64))
for (const r of results) {
  const badge = r.ok ? 'PASS' : 'FAIL'
  console.log(`  [${badge}] ${r.id} — ${r.name} (${r.elapsedSec}s)`)
}
console.log(`  Total time: ${totalSec}s`)
console.log('='.repeat(64))

process.exit(failed ? 1 : 0)
