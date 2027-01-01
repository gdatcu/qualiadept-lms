// @vitest-environment node
// P1-8 (21 Dec 2026): quality gate fixes from the Lighthouse audit.
// - images get width/height at build time, early page classes stop the lesson/course layout shift,
//   the body font is preloaded, extensionless URLs are served without a redirect,
//   lesson widgets load on demand.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { sniffImageSize, publicImageSize, EARLY_PAGE_CLASS_SCRIPT, PRELOAD_FONTS, readingStatsFromMarkdown, lessonReadingStats } from '../../.vitepress/buildHelpers.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

function runEarlyScript(pathname, storedCollapsed = null) {
  const classes = new Set()
  const document = { documentElement: { classList: { add: (c) => classes.add(c) } } }
  const localStorage = { getItem: (k) => (k === 'qualiadept_sidebar_collapsed' ? storedCollapsed : null) }
  const window = { localStorage }
  // eslint-disable-next-line no-new-func
  new Function('location', 'document', 'window', 'localStorage', EARLY_PAGE_CLASS_SCRIPT)({ pathname }, document, window, localStorage)
  return [...classes].sort()
}

describe('P1-8 image sizes', () => {
  it('reads width and height from PNG, GIF, JPEG and WebP headers', () => {
    const png = Buffer.alloc(33)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png, 0)
    png.write('IHDR', 12, 'ascii')
    png.writeUInt32BE(640, 16)
    png.writeUInt32BE(360, 20)
    expect(sniffImageSize(png)).toEqual({ w: 640, h: 360 })

    const gif = Buffer.alloc(24)
    gif.write('GIF89a', 0, 'ascii')
    gif.writeUInt16LE(120, 6)
    gif.writeUInt16LE(80, 8)
    expect(sniffImageSize(gif)).toEqual({ w: 120, h: 80 })

    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x2c, 0x01, 0x90, 0x03, ...Array(12).fill(0)])
    expect(sniffImageSize(jpg)).toEqual({ w: 400, h: 300 })

    const webp = Buffer.alloc(40)
    webp.write('RIFF', 0, 'ascii')
    webp.write('WEBP', 8, 'ascii')
    webp.write('VP8X', 12, 'ascii')
    webp.writeUIntLE(799, 24, 3)
    webp.writeUIntLE(532, 27, 3)
    expect(sniffImageSize(webp)).toEqual({ w: 800, h: 533 })

    expect(sniffImageSize(Buffer.alloc(30))).toBeNull()
    expect(sniffImageSize(null)).toBeNull()
  })

  it('finds the size of every image in the audited OWASP lesson and refuses paths outside public/', () => {
    const md = read('ro/sessions/security-testing-owasp/session-1.md')
    const srcs = [...md.matchAll(/!\[[^\]]*\]\((\/images\/[^)\s]+)\)/g)].map((m) => m[1])
    expect(srcs.length).toBeGreaterThan(5)
    for (const src of srcs) {
      const size = publicImageSize(src)
      expect(size, src).not.toBeNull()
      expect(size.w).toBeGreaterThan(0)
      expect(size.h).toBeGreaterThan(0)
    }
    expect(publicImageSize('https://example.com/a.png')).toBeNull()
    expect(publicImageSize('/../package.json')).toBeNull()
    expect(publicImageSize('/images/does-not-exist.png')).toBeNull()
  })
})

describe('P1-8 early page classes (no layout shift)', () => {
  it('marks lessons, course pages and the saved collapsed sidebar before the first paint', () => {
    expect(runEarlyScript('/ro/sessions/security-testing-owasp/session-1.html')).toEqual(['qa-lesson'])
    expect(runEarlyScript('/EN/sessions/security-testing-owasp/Session-2')).toEqual(['qa-lesson'])
    expect(runEarlyScript('/ro/sessions/security-testing-owasp/syllabus')).toEqual(['qa-syllabus'])
    expect(runEarlyScript('/ro/sessions/security-testing-owasp/certification')).toEqual([])
    expect(runEarlyScript('/ro/sessions/security-testing-owasp/certification.html')).toEqual([])
    expect(runEarlyScript('/ro/sessions/masterclass-qa-manual/istqb-simulator.html')).toEqual([])
    expect(runEarlyScript('/ro/')).toEqual([])
    expect(runEarlyScript('/ro/verify.html', 'true')).toEqual(['sidebar-collapsed'])
    expect(runEarlyScript('/ro/sessions/security-testing-owasp/session-1', 'false')).toEqual(['qa-lesson'])
  })

  it('is injected in the <head> of every page', () => {
    const config = read('.vitepress/config.mjs')
    expect(config).toContain("['script', {}, EARLY_PAGE_CLASS_SCRIPT]")
  })
})

describe('P1-8 fonts, redirects and lazy widgets', () => {
  it('preloads only the body font files', () => {
    expect(PRELOAD_FONTS.test('/assets/plus-jakarta-sans-latin.eXO_dkmS.woff2')).toBe(true)
    expect(PRELOAD_FONTS.test('/assets/plus-jakarta-sans-latin-ext.DmpS2jIq.woff2')).toBe(true)
    expect(PRELOAD_FONTS.test('/assets/bricolage-grotesque-latin.X4zQ_P2z.woff2')).toBe(false)
    expect(PRELOAD_FONTS.test('/assets/jetbrains-mono-latin.6fWv1k7M.woff2')).toBe(false)
    const config = read('.vitepress/config.mjs')
    expect(config).toContain("rel: 'preload'")
    expect(config).toContain("as: 'font'")
  })

  it('serves extensionless page URLs without a 301 redirect', () => {
    const htaccess = read('public/.htaccess')
    expect(htaccess).toContain('RewriteRule ^(.+)$ /$1.html [L,QSA]')
    expect(htaccess).not.toContain('RewriteRule ^(.+)$ /$1.html [R=301,L,QSA]')
  })

  it('loads the heavy lesson widgets on demand', () => {
    const theme = read('.vitepress/theme/index.mjs')
    for (const name of ['SecurityLab', 'InteractiveChallenge', 'IstqbExamSimulator', 'JavaKotlinCompiler', 'LinuxTerminal', 'CertificationExam']) {
      expect(theme).toContain(`const ${name} = defineAsyncComponent(() => import('./components/${name}.vue'))`)
      expect(theme).not.toContain(`import ${name} from './components/${name}.vue'`)
    }
  })

  // P2-4 TBT (1 Jan 2027): the Python lab hydrates near the screen instead of at load
  it('loads the Python lab on demand and hydrates it only near the screen', () => {
    const theme = read('.vitepress/theme/index.mjs')
    expect(theme).toMatch(/^import \{[^}]*\bdefineAsyncComponent\b[^}]*\bhydrateOnVisible\b[^}]*\} from 'vue'$/m)
    // #69 review nit (1 Jan 2027): whitespace-tolerant, so reformatting the block keeps the pin
    expect(theme).toMatch(
      /const\s+PythonCompiler\s*=\s*defineAsyncComponent\(\s*\{\s*loader\s*:\s*\(\s*\)\s*=>\s*import\(\s*(['"])\.\/components\/PythonCompiler\.vue\1\s*\)\s*,\s*hydrate\s*:\s*hydrateOnVisible\(\s*\{\s*rootMargin\s*:\s*(['"])600px 0px\2\s*,?\s*\}\s*\)\s*,?\s*\}\s*\)/
    )
    expect(theme.match(/const PythonCompiler = /g)).toHaveLength(1)
    expect(theme).not.toContain("import PythonCompiler from './components/PythonCompiler.vue'")
    expect(theme).toContain("app.component('PythonCompiler', PythonCompiler)")
  })
})

describe('P1-8 wrap-up: reading time at build time, footer without emoji', () => {
  it('counts words and level-2 chapters from markdown, ignoring front matter, HTML and image links', () => {
    const md = ['---', 'title: Test lesson with many words in it', '---', '', '# Title', '', '## One', 'alpha beta gamma', '', '<div class="x">delta</div>', '', '![Fig. 1](/images/a.png)', '', '## Two', '```js', 'const x = 1', '```', '### Sub'].join('\n')
    expect(readingStatsFromMarkdown(md)).toEqual({ words: 11, chapters: 2 })
    expect(readingStatsFromMarkdown(null)).toBeNull()
  })

  it('gives the audited OWASP lesson a reading time of several minutes and several chapters', () => {
    const stats = lessonReadingStats(process.cwd(), 'ro/sessions/security-testing-owasp/session-1.md')
    expect(stats.words).toBeGreaterThan(2000)
    expect(stats.chapters).toBeGreaterThan(1)
    expect(lessonReadingStats(process.cwd(), 'ro/does-not-exist.md')).toBeNull()
  })

  it('wires the build-time count into the page data and the lesson bar', () => {
    expect(read('.vitepress/config.mjs')).toContain('pageData.qaReading = stats')
    expect(read('.vitepress/theme/components/CoursePageHeader.vue')).toContain('vpData?.page?.value?.qaReading')
  })

  it('shows the certificate links in the footer as plain text', () => {
    const config = read('.vitepress/config.mjs')
    expect(config).toContain('>Certificatele mele</a>')
    expect(config).toContain('>Verify a certificate</a>')
    expect(config).not.toContain('🎓 Certificatele Mele')
    expect(config).not.toContain('🛡️ Verify Certificate')
  })
})

describe('P1-8 wrap-up: no unused Inter font, a11y leftovers from audit #3', () => {
  it('uses the VitePress theme without its bundled Inter font (the site never shows Inter)', () => {
    const theme = read('.vitepress/theme/index.mjs')
    expect(theme).toContain("from 'vitepress/theme-without-fonts'")
    expect(theme).toContain("import ArticlesHub from './components/ArticlesHub.vue'")
    expect(theme).not.toMatch(/from 'vitepress\/theme'\s*$/m)
    expect(read('.vitepress/theme/components/SidebarToggle.vue')).toContain("from 'vitepress/theme-without-fonts'")
    const css = read('.vitepress/theme/custom.css')
    expect(css).toMatch(/--vp-font-family-base:\s*'Plus Jakarta Sans'/)
  })

  it('names the Study Hub button by its visible text and keeps the progress title out of the heading outline', () => {
    const hub = read('.vitepress/theme/components/CharacterCompanion.vue')
    expect(hub).not.toContain(":aria-label=\"isOpen ? (isEn ? 'Close Hub")
    expect(hub).not.toMatch(/class="qa-hub-fab"[\s\S]{0,200}:aria-label=/)
    const progress = read('.vitepress/theme/components/CourseProgress.vue')
    expect(progress).not.toMatch(/qa-progress-title" role="heading"/)
  })
})

describe('P1-8 leftovers from PageSpeed (22 Dec 2026)', () => {
  it('links in the OWASP lesson 1 say where they go, not just the raw address', () => {
    for (const lang of ['ro', 'en']) {
      const md = read(`${lang}/sessions/security-testing-owasp/session-1.md`)
      expect(md).not.toMatch(/(^|[^\]])\(https:\/\/commons\.wikimedia\.org/)
      expect(md).not.toMatch(/(rularea|run) https:\/\/github\.com\/gdatcu\/qualiadept-security-testing-owasp\/actions\/runs\//)
      expect(md).toMatch(/\]\(https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    }
  })

  it('variables in light code blocks use an AA orange', () => {
    expect(read('.vitepress/theme/custom.css')).toContain("span[style*='--shiki-light:#E36209'] {\n  color: #B34D00 !important;")
  })

  it('the home page has a main landmark', () => {
    expect(read('.vitepress/theme/components/AcademyHome.vue')).toContain('<div class="home" role="main"')
  })
})
