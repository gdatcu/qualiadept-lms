// @vitest-environment node
// P2-4 (29 Dec 2026): phone/tablet audit of lesson pages + Lighthouse.
// - lesson videos and slides load only after a click (YouTube ~2.8 MB, Google Slides ~12 MB per page open before)
// - the phone menu button keeps a usable size, wide tables no longer push tablet pages sideways
// - the dark code labs keep their own light text and their buttons wrap on phones
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { embedInfo } from '../../.vitepress/theme/lessonEmbed.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, out)
    else if (e.name.endsWith('.md')) out.push(full)
  }
  return out
}

describe('P2-4 — lesson embeds load on click', () => {
  it('turns a YouTube embed into a privacy-enhanced player that starts on the click', () => {
    const info = embedInfo('https://www.youtube.com/embed/-VAbQMv1V24', 'ro')
    expect(info.kind).toBe('youtube')
    expect(info.playSrc).toBe('https://www.youtube-nocookie.com/embed/-VAbQMv1V24?autoplay=1')
    expect(info.button).toBe('Pornește înregistrarea')
    expect(info.note).toContain('doar când apeși')
    expect(embedInfo('https://www.youtube.com/embed/q62vUtvjbzs', 'en').button).toBe('Play the recording')
  })

  it('keeps a YouTube start time and adds autoplay after it', () => {
    expect(embedInfo('https://www.youtube.com/embed/-VAbQMv1V24?start=90', 'ro').playSrc).toBe('https://www.youtube-nocookie.com/embed/-VAbQMv1V24?start=90&autoplay=1')
    expect(embedInfo('https://www.youtube.com/embed/-VAbQMv1V24?', 'ro').playSrc).toBe('https://www.youtube-nocookie.com/embed/-VAbQMv1V24?autoplay=1')
  })

  it('keeps a Google Slides embed as it is, behind an open button', () => {
    const src = 'https://docs.google.com/presentation/d/e/2PACX-1vQs6yeq_vR_d_4QiQ6uiDM7MzC57bN9P68IO1XHz5HjhS3tDtRM7XqFdgf4cy0EN92FJTprlvR5J_V9/pubembed?start=false&loop=false&delayms=3000'
    const info = embedInfo(src, 'en')
    expect(info.kind).toBe('slides')
    expect(info.playSrc).toBe(src)
    expect(info.button).toBe('Open the presentation')
    expect(embedInfo(src, 'ro').button).toBe('Deschide prezentarea')
  })

  it('shows nothing for any other address', () => {
    for (const src of ['', 'https://example.com/embed/x', 'http://www.youtube.com/embed/-VAbQMv1V24', 'https://www.youtube.com/watch?v=-VAbQMv1V24', 'javascript:alert(1)']) {
      expect(embedInfo(src, 'ro'), src).toBeNull()
    }
  })

  it('only uses hosts the CSP frame-src allows', () => {
    const csp = read('public/.htaccess').match(/frame-src ([^;]+);/)[1]
    expect(csp).toContain('https://www.youtube-nocookie.com')
    expect(csp).toContain('https://docs.google.com')
  })

  it('no lesson page embeds YouTube or Google Slides directly any more', () => {
    const pages = ['ro', 'en'].flatMap((lang) => walk(path.join(ROOT, lang, 'sessions')))
    let embeds = 0
    for (const f of pages) {
      const src = fs.readFileSync(f, 'utf8')
      expect(src, path.relative(ROOT, f)).not.toMatch(/<iframe[^>]*(youtube\.com|docs\.google\.com)/)
      for (const m of src.matchAll(/<LessonEmbed src="([^"]+)"/g)) {
        expect(embedInfo(m[1]), `${path.relative(ROOT, f)}: ${m[1]}`).not.toBeNull()
        embeds++
      }
    }
    expect(embeds).toBe(40)
  })

  it('is registered for markdown pages', () => {
    const theme = read('.vitepress/theme/index.mjs')
    expect(theme).toContain("import LessonEmbed from './components/LessonEmbed.vue'")
    expect(theme).toContain("app.component('LessonEmbed', LessonEmbed)")
  })
})

describe('P2-4 — phones and tablets', () => {
  const css = read('.vitepress/theme/custom.css')

  it('the phone menu button no longer shrinks below a usable size', () => {
    expect(css).toContain('.VPNavBarHamburger { flex-shrink: 0 !important; width: 40px !important; }')
    expect(css).toContain('.VPNavBarHamburger { width: 30px !important; }')
  })

  it('long inline code in a table cell wraps from tablet width up', () => {
    expect(css).toMatch(/@media \(min-width: 768px\) \{\s*\.vp-doc td code,\s*\.vp-doc th code \{\s*overflow-wrap: anywhere;/)
  })

  it('the lesson text colour leaves the dark code labs alone', () => {
    const labs = '.py-compiler-container, .linux-terminal-container, .jvm-compiler-container'
    expect(css).toContain(`html.qa-lesson .vp-doc p:not(:is(${labs}) *)`)
    expect(css).toContain(`html.qa-lesson .vp-doc li:not(:is(${labs}) *)`)
    expect(css).not.toMatch(/html\.qa-lesson \.vp-doc p,\s*html\.qa-lesson \.vp-doc li \{/)
  })

  it('the lab buttons wrap on phones instead of running off the screen', () => {
    expect(read('.vitepress/theme/components/PythonCompiler.vue')).toMatch(/\.py-actions \{\s*display: flex;\s*align-items: center;\s*flex-wrap: wrap;/)
    const term = read('.vitepress/theme/components/LinuxTerminal.vue')
    expect(term).toMatch(/\.terminal-header \{[^}]*flex-wrap: wrap;/)
    expect(term).toMatch(/\.terminal-actions \{[^}]*flex-wrap: wrap;/)
  })

  it('the Python lab GitHub button has light text on the dark header in both themes', () => {
    const py = read('.vitepress/theme/components/PythonCompiler.vue')
    expect(py).toMatch(/\n\.py-btn-gh \{\s*background: rgba\(255, 255, 255, 0\.08\);\s*border-color: rgba\(255, 255, 255, 0\.15\);\s*color: #d4d4d8;/)
    expect(py).not.toMatch(/\n\.py-btn-gh \{[^}]*var\(--vp-c-text-1\)/)
  })
})

describe('P2-4 leftovers — 320 px progress line and readable challenge labels', () => {
  it('the lesson progress text stays on one line at 320 px: the bar shrinks instead', () => {
    const header = read('.vitepress/theme/components/CoursePageHeader.vue')
    expect(header).toMatch(/\.lesson-progress \{[^}]*min-width: 0;/)
    expect(header).toMatch(/\.lesson-track \{\s*width: 140px;\s*min-width: 48px;/)
    expect(header).toMatch(/\.lesson-progress-pill \{[^}]*white-space: nowrap;/)
  })

  it('no label or code text in the interactive challenge card is smaller than 12 px', () => {
    // the only exception: the decorative file name in the code window's title bar (11 px, unchanged)
    const style = read('.vitepress/theme/components/InteractiveChallenge.vue').split('<style')[1]
    const rest = style.replace(/\.spot-filename \{[^}]*\}/, '')
    const sizes = [...rest.matchAll(/font-size:\s*([\d.]+)px/g)].map((m) => Number(m[1]))
    expect(sizes.length).toBeGreaterThan(20)
    expect(sizes.filter((s) => s < 12)).toEqual([])
    for (const sel of ['ic-mode-badge', 'ic-tag', 'ic-solved-pill', 'chip-num', 'choice-key', 'line-num']) {
      expect(style, sel).toMatch(new RegExp('\\.' + sel + ' \\{[^}]*font-size: 12px;'))
    }
  })
})
