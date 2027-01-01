#!/usr/bin/env node
// Faza 1 — runs right after `npm run docs:build` (npm "postdocs:build").
// Fails the build if paid lesson content or premium PDFs end up in the published site.
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, '.vitepress', 'dist')
const MAX_SHELL_CHUNK = 30 * 1024
const errors = []

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

if (!fs.existsSync(DIST)) {
  console.log('premium-leak-check: no .vitepress/dist yet, skipped')
  process.exit(0)
}

for (const f of walk(path.join(DIST, 'pdfs', 'sessions', 'premium'))) {
  if (f.endsWith('.pdf')) errors.push(`premium PDF published: ${path.relative(DIST, f)}`)
}

let chunks = 0
for (const f of walk(path.join(DIST, 'assets'))) {
  const name = path.basename(f)
  if (!/sessions_premium_.+_session-\d+(?:-\d+)?\.md\..+\.js$/.test(name)) continue
  chunks++
  const size = fs.statSync(f).size
  if (size > MAX_SHELL_CHUNK) errors.push(`premium lesson page chunk too big (${size} B, paid body leaked?): ${name}`)
  if (fs.readFileSync(f, 'utf8').includes('qa-premium-rendered')) errors.push(`rendered premium body inside ${name}`)
}

for (const f of walk(DIST)) {
  if (!/sessions[\\/]premium[\\/].+[\\/]session-\d+(?:-\d+)?\.html$/.test(f)) continue
  if (fs.readFileSync(f, 'utf8').includes('qa-premium-rendered')) errors.push(`rendered premium body inside ${path.relative(DIST, f)}`)
}

console.log(`premium-leak-check: ${chunks} premium lesson chunks checked`)
if (errors.length) {
  console.error('premium-leak-check FAILED:\n - ' + errors.join('\n - '))
  process.exit(1)
}
console.log('premium-leak-check: OK (no paid lesson body or premium PDF in dist/)')
