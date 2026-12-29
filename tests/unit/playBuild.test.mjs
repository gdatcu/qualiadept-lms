// @vitest-environment node
// Play sprint item 3 (24 Dec 2026): the Google Play build shows no Buy Me a Coffee, Shop or PRO
// purchase links (Google Play Payments policy). The website and the APK from qualiadept.eu keep them.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { EARLY_PAGE_CLASS_SCRIPT } from '../../.vitepress/buildHelpers.mjs'
import { isPlayBuild, PLAY_BUILD_CLASS } from '../../.vitepress/theme/distribution.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

const NATIVE = { isNativePlatform: () => true, getPlatform: () => 'android' }
const UPDATER = { getInstalledBuildNumber: () => 1, downloadAndInstallApk: () => {} }

function earlyClasses(win, pathname = '/ro/', store = {}) {
  const classes = new Set()
  const classList = {
    add: (...c) => c.forEach((x) => classes.add(x)),
    remove: (...c) => c.forEach((x) => classes.delete(x))
  }
  const storage = { getItem: (k) => (k in store ? store[k] : null) }
  vm.runInNewContext(EARLY_PAGE_CLASS_SCRIPT, {
    location: { pathname },
    document: { documentElement: { classList } },
    window: { localStorage: storage, ...win },
    localStorage: storage,
    setTimeout: () => {}
  })
  return classes
}

describe('Play sprint item 3: which build is running', () => {
  it('the website in a browser is not the Play build', () => {
    expect(isPlayBuild({})).toBe(false)
    expect(isPlayBuild({ Capacitor: { isNativePlatform: () => false } })).toBe(false)
  })

  it('the APK from qualiadept.eu (with the in-app updater) is not the Play build', () => {
    expect(isPlayBuild({ Capacitor: NATIVE, QualiAdeptUpdater: UPDATER })).toBe(false)
  })

  it('the native app without the updater is the Google Play build', () => {
    expect(isPlayBuild({ Capacitor: NATIVE })).toBe(true)
  })

  it('a missing window or a broken bridge never throws', () => {
    expect(isPlayBuild(undefined)).toBe(false)
    expect(isPlayBuild({ Capacitor: { isNativePlatform: () => { throw new Error('bridge') } } })).toBe(false)
  })

  it('the early head script applies the same rule before the first paint', () => {
    expect(PLAY_BUILD_CLASS).toBe('qa-play')
    expect(earlyClasses({}).has('qa-play')).toBe(false)
    expect(earlyClasses({ Capacitor: NATIVE, QualiAdeptUpdater: UPDATER }).has('qa-play')).toBe(false)
    expect(earlyClasses({ Capacitor: NATIVE }).has('qa-play')).toBe(true)
  })

  it('a broken bridge in the early script adds no qa-play and still sets the other classes', () => {
    const broken = { isNativePlatform: () => { throw new Error('bridge') } }
    const store = { qualiadept_sidebar_collapsed: 'true', qa_signed_in: '1' }
    const classes = earlyClasses({ Capacitor: broken }, '/ro/sessions/security-testing-owasp/session-1.html', store)
    expect(classes.has('qa-play')).toBe(false)
    for (const c of ['qa-lesson', 'sidebar-collapsed', 'qa-signed-in', 'qa-auth-pending']) expect(classes.has(c), c).toBe(true)
  })

  it('index.mjs sets the same class through the helper', () => {
    const index = read('.vitepress/theme/index.mjs')
    expect(index).toContain("from './distribution.mjs'")
    expect(index).toContain('if (isPlayBuild(window)) document.documentElement.classList.add(PLAY_BUILD_CLASS)')
  })
})

describe('Play sprint item 3: custom.css', () => {
  const css = read('.vitepress/theme/custom.css')

  it('hides purchase links and shows the neutral texts only in the Play build', () => {
    expect(css).toContain('html:not(.qa-play) .qa-play-only')
    expect(css).toContain('html.qa-play .qa-play-hide')
    expect(css).toContain('html.qa-play a[href*="buymeacoffee.com"]')
  })

  it('hides the whole Susține / Support menu group, on desktop and in the mobile menu', () => {
    expect(css).toContain('html.qa-play .VPNavBarMenuGroup:has(a[href*="buymeacoffee.com"])')
    expect(css).toContain('html.qa-play .VPNavScreenMenuGroup:has(a[href*="buymeacoffee.com"])')
    expect(css).toContain('html.qa-play .vp-doc p:has(a[href*="buymeacoffee.com"])')
  })

  it('keeps :has() out of the plain rule (one unknown selector would drop the whole rule)', () => {
    const start = css.indexOf('html.qa-play .qa-play-hide')
    const plainRule = css.slice(start, css.indexOf('{', start))
    expect(plainRule).not.toContain(':has(')
  })
})

// Every purchase link in a component template must sit inside an element with class qa-play-hide.
const COMPONENTS_DIR = '.vitepress/theme/components'
const PURCHASE_HREF = /:href="(BUY_ME_A_COFFEE_URL|BUY_ME_A_COFFEE_SHOP_URL|coffeeUrl|course\.shopUrl)"|href="https:\/\/(www\.)?buymeacoffee\.com/
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const TAG = /<(\/?)([A-Za-z][\w.-]*)((?:\s+[^\s=>/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g

function templateOf(sfc) {
  const start = sfc.indexOf('<template>')
  if (start < 0) return ''
  const rest = sfc.slice(start)
  const cuts = [rest.indexOf('\n<script'), rest.indexOf('\n<style')].filter((i) => i > 0)
  const tpl = cuts.length ? rest.slice(0, Math.min(...cuts)) : rest
  return tpl.replace(/<!--[\s\S]*?-->/g, '')
}

function purchaseLinks(tpl) {
  const stack = []
  const found = []
  for (const m of tpl.matchAll(TAG)) {
    const [, closing, name, attrs, selfClose] = m
    if (closing) {
      const i = stack.map((e) => e.name).lastIndexOf(name)
      if (i >= 0) stack.length = i
      continue
    }
    const guarded = /\bqa-play-hide\b/.test(attrs) || stack.some((e) => e.guarded)
    if (name === 'a' && PURCHASE_HREF.test(attrs)) found.push({ guarded, attrs: attrs.trim().slice(0, 90) })
    if (!selfClose && !VOID.has(name.toLowerCase())) stack.push({ name, guarded })
  }
  return found
}

describe('Play sprint item 3: components', () => {
  const files = fs.readdirSync(path.join(ROOT, COMPONENTS_DIR)).filter((f) => f.endsWith('.vue'))
  const all = files.flatMap((f) => purchaseLinks(templateOf(read(`${COMPONENTS_DIR}/${f}`))).map((l) => ({ ...l, file: f })))

  it('finds the purchase links (the check is not looking at nothing)', () => {
    expect(all.length).toBeGreaterThanOrEqual(12)
  })

  it('every Buy Me a Coffee, Shop and PRO purchase link is inside a qa-play-hide element', () => {
    expect(all.filter((l) => !l.guarded).map((l) => `${l.file}: ${l.attrs}`)).toEqual([])
  })

  it('the PRO-only course header has a sign-in button for buyers in the Play build', () => {
    const header = read(`${COMPONENTS_DIR}/CoursePageHeader.vue`)
    expect(header).toContain('data-testid="course-play-signin"')
    expect(header).toContain("'Am deja acces PRO · Autentificare'")
    expect(header).toContain("'I already have PRO access · Sign in'")
  })

  it('the locked PRO lesson has neutral texts in both languages', () => {
    const lesson = read(`${COMPONENTS_DIR}/PremiumLesson.vue`)
    for (const key of ['playLoginBody', 'playLockedBody', 'playSyllabus']) {
      expect(lesson.match(new RegExp(`\\b${key}:`, 'g'))).toHaveLength(2)
      expect(lesson).toContain(`{{ t.${key} }}`)
    }
    expect(lesson).not.toMatch(/play(LoginBody|LockedBody|Syllabus): '[^']*(cump|buy|purchase|plat|pay)/i)
  })
})

describe('Play sprint item 3: Markdown pages', () => {
  const SYLLABI = [
    'ro/sessions/premium/typescript-playwright/syllabus.md',
    'en/sessions/premium/typescript-playwright/syllabus.md',
    'ro/sessions/agentic-product-engineering/syllabus.md',
    'en/sessions/agentic-product-engineering/syllabus.md'
  ]

  // lines inside <div class="qa-play-hide"> ... </div>
  function hiddenLines(md) {
    const hidden = new Set()
    let depth = 0
    md.split('\n').forEach((line, i) => {
      if (/^<div class="qa-play-hide">\s*$/.test(line)) depth++
      else if (depth && /^<\/div>\s*$/.test(line)) depth--
      else if (depth) hidden.add(i)
    })
    return hidden
  }

  it('the syllabus purchase blocks are hidden in Play and replaced by a neutral note', () => {
    for (const page of SYLLABI) {
      const md = read(page)
      const hidden = hiddenLines(md)
      md.split('\n').forEach((line, i) => {
        if (/buymeacoffee\.com|Buy Me a Coffee/.test(line)) expect(hidden.has(i), `${page}:${i + 1}`).toBe(true)
      })
      expect(md, page).toContain('<div class="qa-play-only">')
    }
  })

  it('any other shop link in a page is a paragraph or list item, which custom.css hides', () => {
    const pages = ['ro', 'en'].flatMap((lang) =>
      fs.readdirSync(path.join(ROOT, lang), { recursive: true }).filter((f) => String(f).endsWith('.md')).map((f) => `${lang}/${f}`.replace(/\\/g, '/'))
    )
    const bad = []
    for (const page of pages) {
      const md = read(page)
      const hidden = hiddenLines(md)
      md.split('\n').forEach((line, i) => {
        if (!/\]\(https:\/\/(www\.)?buymeacoffee\.com/.test(line) || hidden.has(i)) return
        if (/^\s*(#|\||>|:::)/.test(line)) bad.push(`${page}:${i + 1}`)
      })
    }
    expect(bad).toEqual([])
  })
})

// Play (27 Dec 2026): article comments are public, need no account and have no report button, so the
// Google Play build shows and loads none (Play User Generated Content policy). Reactions stay.
function guardedTags(tpl, match) {
  const stack = []
  const found = []
  for (const m of tpl.matchAll(TAG)) {
    const [, closing, name, attrs, selfClose] = m
    if (closing) {
      const i = stack.map((e) => e.name).lastIndexOf(name)
      if (i >= 0) stack.length = i
      continue
    }
    const guarded = /\bqa-play-hide\b/.test(attrs) || stack.some((e) => e.guarded)
    if (match(name, attrs)) found.push({ name, guarded })
    if (!selfClose && !VOID.has(name.toLowerCase())) stack.push({ name, guarded })
  }
  return found
}

describe('Play: article comments', () => {
  const sfc = read(`${COMPONENTS_DIR}/ArticleInteractions.vue`)
  const tpl = templateOf(sfc)

  it('the comment form, its fields and the comments list sit inside a qa-play-hide element', () => {
    const parts = guardedTags(tpl, (name, attrs) =>
      ['form', 'textarea', 'input'].includes(name) || /class="comments-list"/.test(attrs))
    expect(parts.map((p) => p.name).sort()).toEqual(['div', 'form', 'input', 'textarea'])
    expect(parts.filter((p) => !p.guarded)).toEqual([])
  })

  it('the reactions stay outside it', () => {
    const reactions = guardedTags(tpl, (name, attrs) => /class="reactions-wrapper"/.test(attrs))
    expect(reactions).toEqual([{ name: 'div', guarded: false }])
  })

  it('the comments block is not rendered in the Play build, and comments are not loaded there', () => {
    expect(sfc).toContain("import { isPlayBuild } from '../distribution.mjs'")
    expect(sfc).toContain('const commentsEnabled = !isPlayBuild()')
    expect(tpl).toContain('<div v-if="commentsEnabled" class="comments-wrapper qa-play-hide" data-testid="article-comments">')
    expect(sfc).toContain('if (!commentsEnabled) return')
    expect(sfc).toContain('{ comments: commentsEnabled }')
  })

  it('the live updates listen to comments only when asked to (and never to reactions)', () => {
    const supabase = read('.vitepress/theme/supabase.mjs')
    expect(supabase).toContain('export function subscribeToRealtime(articleId, onUpdate, { comments = true } = {})')
    // 28 Dec 2026: reactions are no longer live, so without comments there is nothing to open
    const start = supabase.indexOf('if (!comments) return null')
    expect(start).toBeGreaterThan(0)
    expect(supabase.indexOf("table: 'article_comments'")).toBeGreaterThan(start)
    expect(supabase).not.toContain("table: 'article_reactions'")
  })
})
