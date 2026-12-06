#!/usr/bin/env node
/**
 * Prepares a lean mobile web bundle in .vitepress/mobile-dist/ from .vitepress/dist/
 * for Capacitor Android APK packaging.
 *
 * Excludes bulky static downloads (388MB PDFs & 390MB session photos) from the APK
 * and rewrites their URLs to stream on-demand from https://qualiadept.eu, keeping
 * the native APK fast, lightweight (~15-25 MB), and fully functional offline for all
 * course text, ISTQB simulator, interactive labs, and local progress.
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, '.vitepress', 'dist')
const DEST_DIR = path.join(ROOT, '.vitepress', 'mobile-dist')
const SITE_ORIGIN = 'https://qualiadept.eu'

const EXCLUDED_REL_PREFIXES = [
  'pdfs',
  path.join('images', 'sessions'),
  path.join('downloads', 'app')
]

function isExcluded(relPath) {
  const normalized = relPath.replace(/\\/g, '/')
  return EXCLUDED_REL_PREFIXES.some((prefix) => {
    const p = prefix.replace(/\\/g, '/')
    return normalized === p || normalized.startsWith(`${p}/`)
  })
}

function copyFiltered(src, dest, relBase = '') {
  fs.mkdirSync(dest, { recursive: true })
  const entries = fs.readdirSync(src, { withFileTypes: true })

  for (const entry of entries) {
    const relPath = relBase ? path.join(relBase, entry.name) : entry.name
    if (isExcluded(relPath)) continue

    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)

    if (entry.isDirectory()) {
      copyFiltered(srcPath, destPath, relPath)
    } else if (entry.isFile()) {
      if (entry.name === '.htaccess') continue
      if (entry.name.endsWith('.html') || entry.name.endsWith('.js')) {
        let content = fs.readFileSync(srcPath, 'utf8')
        content = content
          .replace(/(["'`])\/pdfs\//g, `$1${SITE_ORIGIN}/pdfs/`)
          .replace(/(["'`])\/images\/sessions\//g, `$1${SITE_ORIGIN}/images/sessions/`)
        fs.writeFileSync(destPath, content, 'utf8')
      } else {
        fs.copyFileSync(srcPath, destPath)
      }
    }
  }
}

if (!fs.existsSync(SRC_DIR)) {
  console.error(`[mobile-dist] Source directory not found: ${SRC_DIR}. Run "npm run docs:build" first.`)
  process.exit(1)
}

fs.rmSync(DEST_DIR, { recursive: true, force: true })
copyFiltered(SRC_DIR, DEST_DIR)

// Compute resulting size
function dirSize(dir) {
  let total = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    total += entry.isDirectory() ? dirSize(full) : fs.statSync(full).size
  }
  return total
}

const totalMB = (dirSize(DEST_DIR) / (1024 * 1024)).toFixed(2)
console.log(`[mobile-dist] Prepared lean Capacitor webDir at ${DEST_DIR} (${totalMB} MB)`)
