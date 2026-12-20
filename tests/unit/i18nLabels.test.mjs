import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

// P3-3: Romanian pages must not show the VitePress defaults in English.
describe('Layer 1 — i18n: VitePress labels in Romanian (P3-3)', () => {
  const config = read('.vitepress/config.mjs')
  const roStart = config.indexOf('root: {')
  const enStart = config.indexOf('\n    en: {')
  const ro = config.slice(roStart, enStart)
  const en = config.slice(enStart, config.indexOf('\n  themeConfig: {'))

  it('Romanian locale has Romanian theme labels and 404 page', () => {
    expect(roStart).toBeGreaterThan(-1)
    expect(enStart).toBeGreaterThan(roStart)
    for (const label of [
      "sidebarMenuLabel: 'Meniu'",
      "returnToTopLabel: 'Înapoi sus'",
      "langMenuLabel: 'Schimbă limba'",
      "darkModeSwitchLabel: 'Aspect'",
      "skipToContentLabel: 'Sari la conținut'",
      "title: 'PAGINA NU A FOST GĂSITĂ'",
      "linkText: 'Înapoi la pagina principală'"
    ]) {
      expect(ro, label).toContain(label)
    }
  })

  it('English locale keeps English labels', () => {
    for (const label of ["sidebarMenuLabel: 'Menu'", "returnToTopLabel: 'Back to top'", "title: 'PAGE NOT FOUND'"]) {
      expect(en, label).toContain(label)
    }
  })

  it('local search box is translated for the Romanian pages', () => {
    expect(config).toContain("provider: 'local'")
    for (const label of ["buttonText: 'Caută'", "noResultsText: 'Niciun rezultat pentru'", "backButtonTitle: 'Închide căutarea'", "closeText: 'închide'"]) {
      expect(config, label).toContain(label)
    }
  })

  it('labels VitePress hard-codes in English are replaced on Romanian pages', () => {
    const theme = read('.vitepress/theme/index.mjs')
    expect(theme).toContain("'mobile navigation', 'Meniu de navigare'")
    expect(theme).toContain("'Main Navigation', 'Navigare principală'")
    expect(theme).toContain("'Copy Code', 'Copiază codul'")
    const css = read('.vitepress/theme/custom.css')
    expect(css).toContain("--vp-code-copy-copied-text-content: 'Copiat'")
  })

  it('sidebar toggle aria-label follows the page language', () => {
    const toggle = read('.vitepress/theme/components/SidebarToggle.vue')
    expect(toggle).not.toContain(":aria-label=\"isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'\"")
    expect(toggle).toContain("'Afișează bara laterală'")
    expect(toggle).toContain("'Restrânge bara laterală'")
  })
})
