// P1-8 (21 Dec 2026): build-time helpers for the quality gate, used by .vitepress/config.mjs.
// Kept in their own file so they can be unit-tested without loading VitePress.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { COURSES_CATALOG } from './theme/coursesCatalog.mjs'

// 1. Lesson images get width/height at build time, so the page keeps their place while they load (no layout shift).
// import.meta.url is not a file: URL under some test environments (jsdom); fall back to the repo root.
function resolvePublicDir() {
  try {
    const url = new URL('../public/', import.meta.url)
    if (url.protocol === 'file:') return fileURLToPath(url)
  } catch {
    // fall through
  }
  return path.resolve(process.cwd(), 'public') + path.sep
}
const PUBLIC_DIR = resolvePublicDir()
const imageSizeCache = new Map()

export function sniffImageSize(b) {
  if (!b || b.length < 24) return null
  // PNG: IHDR width/height
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
  // GIF
  if (b.toString('ascii', 0, 3) === 'GIF') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) }
  // WebP
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16)
    if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
    if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21)
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 }
    }
    return null
  }
  // JPEG: first SOF marker
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i += 1; continue }
      const marker = b[i + 1]
      if (marker === 0xff) { i += 1; continue }
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) { i += 2; continue }
      const len = b.readUInt16BE(i + 2)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }
      }
      i += 2 + len
    }
  }
  return null
}

export function publicImageSize(src) {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return null
  let clean
  try { clean = decodeURI(src.split(/[?#]/)[0]) } catch { return null }
  if (imageSizeCache.has(clean)) return imageSizeCache.get(clean)
  let size = null
  try {
    const file = path.join(PUBLIC_DIR, clean)
    if (file.startsWith(PUBLIC_DIR)) size = sniffImageSize(fs.readFileSync(file))
  } catch {
    size = null
  }
  if (size && !(size.w > 0 && size.h > 0)) size = null
  imageSizeCache.set(clean, size)
  return size
}

// 2. Page-type classes before the first paint. CoursePageHeader and SidebarToggle set the
//    same classes after hydration; adding them here first stops the whole page from shifting
//    (lesson column 688 -> 760 px, collapsed sidebar). Mirrors CoursePageHeader.vue.
// P2-3: html.qa-signed-in / qa-auth-pending from a signed-in flag (no personal data) that index.mjs
//    keeps up to date, so guest-only buttons stay hidden before Kinde answers (custom.css).
// Play sprint item 3: html.qa-play in the Google Play build (native app without the in-app updater),
//    so purchase links never flash. Same rule as isPlayBuild() in theme/distribution.mjs. It has its own
//    try/catch, so a broken Capacitor bridge can't stop the other classes (PR #28 review).
const COURSE_SLUGS = COURSES_CATALOG.map((c) => c.slug)
export const EARLY_PAGE_CLASS_SCRIPT = `;(function(){try{var p=location.pathname.toLowerCase(),d=document.documentElement,s=${JSON.stringify(COURSE_SLUGS)};try{var C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform()&&!window.QualiAdeptUpdater)d.classList.add('qa-play')}catch(e){}var syl=p.indexOf('/syllabus')>-1;if(syl)d.classList.add('qa-syllabus');var c=s.some(function(x){return p.indexOf('/'+x+'/')>-1});if(c&&!syl&&p.indexOf('/istqb-simulator')<0&&!/\\/certification(\\.html)?\\/?$/.test(p))d.classList.add('qa-lesson');if(window.localStorage&&localStorage.getItem('qualiadept_sidebar_collapsed')==='true')d.classList.add('sidebar-collapsed');if(window.localStorage&&localStorage.getItem('qa_signed_in')==='1'){d.classList.add('qa-signed-in','qa-auth-pending');setTimeout(function(){d.classList.remove('qa-auth-pending')},6000)}}catch(e){}})();`

// 3. Preload the body font (Latin + Romanian diacritics), so text doesn't reflow when it arrives.
export const PRELOAD_FONTS = /\/plus-jakarta-sans-latin(-ext)?\.[\w-]+\.woff2$/

// 4. Reading time for lesson pages, counted at build time so the lesson bar has its text in the
//    first HTML (it used to appear ~2 s after load and nudge the bar). Same rule as the old
//    in-browser count: words of the page text (code included), chapters = level-2 headings.
const readingCache = new Map()

export function readingStatsFromMarkdown(md) {
  if (typeof md !== 'string') return null
  let text = md.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  // chapters = real ## headings only (not the ## lines inside fenced code blocks / templates)
  const chapters = (text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '').match(/^##[ \t]+\S/gm) || []).length
  text = text
    .replace(/^(```|~~~)[^\n]*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  return { words, chapters }
}

export function lessonReadingStats(srcDir, relativePath) {
  if (!srcDir || !relativePath || !/\.md$/.test(relativePath)) return null
  const key = path.join(srcDir, relativePath)
  if (readingCache.has(key)) return readingCache.get(key)
  let stats = null
  try {
    stats = readingStatsFromMarkdown(fs.readFileSync(key, 'utf8'))
  } catch {
    stats = null
  }
  readingCache.set(key, stats)
  return stats
}
