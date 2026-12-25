import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { COURSES_CATALOG } from '../../.vitepress/theme/coursesCatalog.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

// 25 Dec 2026: the home page counts courses from the catalog, but the meta descriptions,
// the Android app page and the share image had their own numbers (8 of 10, 9, 9) and drifted.
// These checks fail when a course is added and a hardcoded count is not updated.
const n = COURSES_CATALOG.length
const free = COURSES_CATALOG.filter((c) => !c.isPro && !c.freemium).length

describe('Layer 1 — Course counts match the catalog everywhere', () => {
  it('home meta descriptions (RO, EN and the root redirect page) use the catalog counts', () => {
    expect(read('ro/index.md')).toContain(`${free} din ${n} cursuri sunt complet gratuite`)
    expect(read('en/index.md')).toContain(`${free} of the ${n} courses are completely free`)
    expect(read('index.md')).toContain(`${free} din ${n} cursuri sunt complet gratuite`)
  })

  it('the root page has the same calm title as the RO home, without emoji', () => {
    const root = read('index.md')
    expect(root).toContain('title: "QualiAdept — Cursuri de QA: ISTQB, testare manuală, API, SQL și automatizare"')
    expect(root).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  it('the Android app pages give the catalog count in RO and EN', () => {
    const ro = read('ro/android-app.md')
    const en = read('en/android-app.md')
    expect(ro).toContain(`toate cele ${n} cursuri QA`)
    expect(ro).toContain(`Toate cele ${n} cursuri într-un singur loc`)
    expect(en).toContain(`all ${n} QA courses`)
    expect(en).toContain(`All ${n} Courses in Your Pocket`)
  })

  it('the default share image has no course number and exists', () => {
    const config = read('.vitepress/config.mjs')
    expect(config).toContain('const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-preview-v3.jpg`')
    expect(fs.existsSync(path.join(ROOT, 'public/images/og-preview-v3.jpg'))).toBe(true)
  })

  it('the footer links the LinkedIn page in both languages', () => {
    const config = read('.vitepress/config.mjs')
    const link = '<a href="https://www.linkedin.com/company/qualiadept/" target="_blank" rel="noopener">LinkedIn</a>'
    expect(config.split(link).length - 1).toBe(2)
  })
})
