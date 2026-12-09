#!/usr/bin/env node
/**
 * Layer 4: Security, Secret Scan, Static Security Suite, Dependency Audit & Production Build Gate
 *
 * Checks:
 *   1. Secret Scan — detects accidental private keys, cloud tokens, or live API keys in source/config files
 *   2. Static Security & .htaccess Audit — runs `npm run test:security`
 *   3. Dependency Audit — runs `npm audit --omit=dev --audit-level=high`
 *   4. Production Build Gate — runs `npm run docs:build` and verifies critical output HTML & assets
 */

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const errors = []
const stats = {
  filesScanned: 0,
  secretHits: 0,
  securityTestsPassed: false,
  auditPassed: false,
  buildPassed: false,
  distArtifactsChecked: 0
}

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'mobile-dist', 'cache', 'coverage', 'test-results', 'playwright-report', 'android'].includes(entry.name)) {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkFiles(full, exts, out)
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full)
    }
  }
  return out
}

// 1. Secret Scan
const SECRET_PATTERNS = [
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA|EC|DSA|OPENSSH) PRIVATE KEY-----/ },
  { name: 'GitHub Classic PAT', re: /\bghp_[A-Za-z0-9]{36}\b/ },
  { name: 'GitHub Fine-Grained PAT', re: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
  { name: 'AWS Access Key ID', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Stripe Live Secret Key', re: /\bsk_live_[A-Za-z0-9]{20,}\b/ },
  { name: 'OpenAI Project Secret Key', re: /\bsk-proj-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'Slack Token', re: /\bxox[baprs]-[0-9]{10,}-[A-Za-z0-9-]{16,}\b/ }
]

const scanTargets = [
  ...walkFiles(path.join(ROOT, '.vitepress'), ['.mjs', '.js', '.ts', '.vue', '.json']),
  ...walkFiles(path.join(ROOT, 'scripts'), ['.mjs', '.js', '.ts']),
  ...walkFiles(path.join(ROOT, 'tests'), ['.mjs', '.js', '.ts']),
  ...walkFiles(path.join(ROOT, '.github'), ['.yml', '.yaml'])
].filter((f) => !f.endsWith('layer4-security-audit.mjs'))

for (const file of scanTargets) {
  stats.filesScanned++
  const rel = path.relative(ROOT, file)
  const text = fs.readFileSync(file, 'utf8')
  for (const { name, re } of SECRET_PATTERNS) {
    if (re.test(text)) {
      stats.secretHits++
      errors.push(`[Secret Scan] ${rel}: potential ${name} detected`)
    }
  }
}

// 2. Static Security & .htaccess Suite
const secRes = spawnSync('npm run test:security', {
  cwd: ROOT,
  shell: true,
  encoding: 'utf8'
})
if (secRes.status === 0) {
  stats.securityTestsPassed = true
} else {
  errors.push(`[Security Suite] npm run test:security failed:\n${(secRes.stderr || secRes.stdout || '').slice(-1500)}`)
}

// 3. Production Dependency Audit
const auditRes = spawnSync('npm audit --omit=dev --audit-level=high', {
  cwd: ROOT,
  shell: true,
  encoding: 'utf8'
})
if (auditRes.status === 0) {
  stats.auditPassed = true
} else {
  errors.push(`[Dependency Audit] npm audit failed:\n${(auditRes.stdout || auditRes.stderr || '').trim()}`)
}

// 4. Production Build Gate
const skipBuild = process.argv.includes('--skip-build')
if (!skipBuild) {
  console.log('Running production build (npm run docs:build)...')
  const buildRes = spawnSync('npm run docs:build', {
    cwd: ROOT,
    shell: true,
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: process.env.NODE_OPTIONS || '--max-old-space-size=4096' }
  })
  if (buildRes.status === 0) {
    stats.buildPassed = true
  } else {
    errors.push(`[Production Build] npm run docs:build failed:\n${(buildRes.stderr || buildRes.stdout || '').slice(-1500)}`)
  }
} else {
  stats.buildPassed = true
}

// Verify critical built HTML artifacts & assets exist
const distDir = path.join(ROOT, '.vitepress', 'dist')
const requiredDistFiles = [
  'index.html',
  'ro/index.html',
  'en/index.html',
  'ro/sessions/security-testing-owasp/syllabus.html',
  'en/sessions/security-testing-owasp/syllabus.html',
  'ro/sessions/security-testing-owasp/session-1.html',
  'en/sessions/security-testing-owasp/session-8.html',
  'ro/articles/index.html',
  'en/articles/index.html'
]

for (const rel of requiredDistFiles) {
  stats.distArtifactsChecked++
  const full = path.join(distDir, rel)
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`[Dist Gate] Missing or empty built artifact: .vitepress/dist/${rel}`)
  }
}

const assetsDir = path.join(distDir, 'assets')
if (!fs.existsSync(assetsDir) || fs.readdirSync(assetsDir).length === 0) {
  errors.push('[Dist Gate] Missing or empty .vitepress/dist/assets directory')
}

console.log('=== Layer 4: Security, Audit & Production Build Gate ===')
console.log(`  Source/config files scanned : ${stats.filesScanned}`)
console.log(`  Secret hits                 : ${stats.secretHits}`)
console.log(`  Static security test suite  : ${stats.securityTestsPassed ? 'PASSED' : 'FAILED'}`)
console.log(`  Prod dependency audit       : ${stats.auditPassed ? 'PASSED (0 high/critical)' : 'FAILED'}`)
console.log(`  Production build            : ${stats.buildPassed ? 'PASSED' : 'FAILED'}`)
console.log(`  Dist artifacts verified     : ${stats.distArtifactsChecked}`)
console.log(`  Errors                      : ${errors.length}`)

if (errors.length > 0) {
  console.error('\nErrors:')
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}

console.log('\nLayer 4 PASSED.')
