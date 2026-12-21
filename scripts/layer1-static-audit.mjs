#!/usr/bin/env node
/**
 * Layer 1: Static Analysis & Content Integrity Audit
 *
 * Checks:
 *   1. JS/MJS syntax check (`node --check`) across .vitepress/, scripts/, tests/
 *   2. Balanced Markdown code fences & VitePress `:::` containers across ro/ and en/
 *   3. Local `/images/...` and `/pdfs/...` asset links verified against `public/`
 */

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT, 'public')

const errors = []
const warnings = []
const stats = {
  jsFilesChecked: 0,
  mdFilesAudited: 0,
  assetLinksChecked: 0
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

// 1. JS/MJS syntax validation
const jsFiles = [
  ...walkFiles(path.join(ROOT, '.vitepress'), ['.mjs', '.js']),
  ...walkFiles(path.join(ROOT, 'scripts'), ['.mjs', '.js']),
  ...walkFiles(path.join(ROOT, 'tests'), ['.mjs', '.js'])
]

for (const file of jsFiles) {
  stats.jsFilesChecked++
  const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
  if (res.status !== 0) {
    errors.push(`[JS Syntax] ${path.relative(ROOT, file)}: ${(res.stderr || '').trim()}`)
  }
}

// 2 & 3. Markdown container/fence balance + public asset link verification
const mdFiles = [
  ...walkFiles(path.join(ROOT, 'ro'), ['.md']),
  ...walkFiles(path.join(ROOT, 'en'), ['.md'])
]

const CONTAINER_OPEN_RE = /^:::\s*(info|tip|warning|danger|details|raw|code-group|note|caution|important)\b/
const CONTAINER_CLOSE_RE = /^:::\s*$/
const ASSET_REF_RE = /(?:src|href)=["'](\/(?:images|pdfs)\/[^"'#?]+)["']|\]\((\/(?:images|pdfs)\/[^)#?\s]+)\)/g

for (const file of mdFiles) {
  stats.mdFilesAudited++
  const rel = path.relative(ROOT, file)
  const content = fs.readFileSync(file, 'utf8')
  const lines = content.split(/\r?\n/)

  let inFence = false
  let fenceChar = ''
  let fenceLen = 0
  let containerDepth = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (!inFence) {
        inFence = true
        fenceChar = marker[0]
        fenceLen = marker.length
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && trimmed === marker) {
        inFence = false
        fenceChar = ''
        fenceLen = 0
      }
      continue
    }

    if (inFence) continue

    if (CONTAINER_OPEN_RE.test(trimmed)) {
      containerDepth++
    } else if (CONTAINER_CLOSE_RE.test(trimmed)) {
      if (containerDepth === 0) {
        errors.push(`[Markdown Container] ${rel}:${i + 1}: unmatched closing :::`)
      } else {
        containerDepth--
      }
    }
  }

  if (inFence) {
    errors.push(`[Markdown Fence] ${rel}: unclosed code fence`)
  }
  if (containerDepth > 0) {
    errors.push(`[Markdown Container] ${rel}: ${containerDepth} unclosed ::: container(s)`)
  }

  // Strip fenced code blocks before scanning asset links
  const withoutCode = content.replace(/```[\s\S]*?```/g, '')
  let m
  while ((m = ASSET_REF_RE.exec(withoutCode)) !== null) {
    const assetPath = decodeURIComponent(m[1] || m[2])
    stats.assetLinksChecked++
    const diskPath = path.join(PUBLIC_DIR, assetPath.replace(/^\/+/, ''))
    // Faza 1: premium PDFs are served by the premium-content function, not from public/
    if (assetPath.startsWith('/pdfs/sessions/premium/')) continue
    if (!fs.existsSync(diskPath)) {
      errors.push(`[Missing Asset] ${rel}: referenced "${assetPath}" not found in public/`)
    }
  }
}

console.log('Layer 1 Static Audit Summary:')
console.log(`  - JS/MJS syntax checked: ${stats.jsFilesChecked} files`)
console.log(`  - Markdown files audited: ${stats.mdFilesAudited} files`)
console.log(`  - Public asset references verified: ${stats.assetLinksChecked}`)
console.log(`  - Warnings: ${warnings.length}, Errors: ${errors.length}`)

if (warnings.length > 0) {
  console.warn('\nWarnings:')
  for (const w of warnings) console.warn('  - ' + w)
}

if (errors.length > 0) {
  console.error('\nErrors:')
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}

console.log('✓ Layer 1 PASSED')
