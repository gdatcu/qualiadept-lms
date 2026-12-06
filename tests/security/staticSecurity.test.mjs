import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const THEME_DIR = path.join(ROOT, '.vitepress', 'theme')
const HTACCESS_PATH = path.join(ROOT, 'public', '.htaccess')

function walkSourceFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(fullPath))
    } else if (/\.(js|mjs|ts|tsx|vue)$/.test(entry.name) && !entry.name.includes('.test.')) {
      results.push(fullPath)
    }
  }
  return results
}

// Audited sandboxed code runners where dynamic code evaluation is intentionally used
// for educational browser IDEs (Python string inside Pyodide & JVM transpiler sandbox).
const EVAL_ALLOWLIST = new Set([
  path.join('.vitepress', 'theme', 'jvmRunner.mjs'),
  path.join('.vitepress', 'theme', 'pyodide.mjs')
])

describe('Layer 4 — Static Security & Privacy Audit', () => {
  const sourceFiles = walkSourceFiles(THEME_DIR)

  it('contains zero dangerous DOM sinks (dangerouslySetInnerHTML, .innerHTML =, document.write)', () => {
    const violations = []
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8')
      const rel = path.relative(ROOT, file)
      if (/dangerouslySetInnerHTML/.test(content)) violations.push(`${rel}: dangerouslySetInnerHTML`)
      if (/\.innerHTML\s*=/.test(content)) violations.push(`${rel}: .innerHTML =`)
      if (/document\.write\s*\(/.test(content)) violations.push(`${rel}: document.write(`)
    }
    expect(violations).toEqual([])
  })

  it('contains zero un-audited eval() or new Function() calls', () => {
    const violations = []
    for (const file of sourceFiles) {
      const rel = path.relative(ROOT, file)
      if (EVAL_ALLOWLIST.has(rel)) continue
      const content = fs.readFileSync(file, 'utf8')
      if (/\beval\s*\(/.test(content)) violations.push(`${rel}: eval(`)
      if (/new\s+Function\s*\(/.test(content)) violations.push(`${rel}: new Function(`)
    }
    expect(violations).toEqual([])
  })

  it('contains zero unauthorized third-party analytics or ad tracking SDKs', () => {
    const forbiddenTrackers = [
      'google-analytics.com',
      'googletagmanager.com',
      'connect.facebook.net',
      'static.hotjar.com',
      'cdn.mxpnl.com',
      'cdn.segment.com'
    ]
    const violations = []
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8')
      const rel = path.relative(ROOT, file)
      for (const tracker of forbiddenTrackers) {
        if (content.includes(tracker)) {
          violations.push(`${rel}: ${tracker}`)
        }
      }
    }
    expect(violations).toEqual([])
  })

  it('enforces strict security headers and APK MIME type in public/.htaccess', () => {
    expect(fs.existsSync(HTACCESS_PATH)).toBe(true)
    const htaccess = fs.readFileSync(HTACCESS_PATH, 'utf8')

    expect(htaccess).toContain('X-Content-Type-Options "nosniff"')
    expect(htaccess).toContain('X-Frame-Options "DENY"')
    expect(htaccess).toContain('Referrer-Policy "no-referrer"')
    expect(htaccess).toContain('Permissions-Policy')
    expect(htaccess).toContain('Content-Security-Policy')
    expect(htaccess).toContain("default-src 'self'")
    expect(htaccess).toContain("frame-ancestors 'none'")
    expect(htaccess).toContain('AddType application/vnd.android.package-archive .apk')
  })
})
