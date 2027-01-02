import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  COPYRIGHT_START_YEAR,
  formatCopyrightYears,
  formatFooterCopyright,
  syncFooterCopyright
} from '../../.vitepress/theme/footerCopyright.mjs'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

describe('Footer copyright year and legal notice', () => {
  it('formats the copyright year range from 2024 without going backwards', () => {
    expect(COPYRIGHT_START_YEAR).toBe(2024)
    expect(formatCopyrightYears(2024)).toBe('2024')
    expect(formatCopyrightYears(2020)).toBe('2024')
    expect(formatCopyrightYears(2027)).toBe('2024–2027')
    expect(formatCopyrightYears(2028)).toBe('2024–2028')
  })

  it('formats RO and EN footer notices with PFA name and without CUI', () => {
    const ro = formatFooterCopyright('ro', 2027)
    const en = formatFooterCopyright('en', 2027)

    expect(ro).toBe('© 2024–2027 QualiAdept · DATCU GEORGE-CRISTIAN PFA. Toate drepturile rezervate.')
    expect(en).toBe('© 2024–2027 QualiAdept · DATCU GEORGE-CRISTIAN PFA. All rights reserved.')
    expect(ro).not.toContain('CUI')
    expect(en).not.toContain('CUI')
    expect(ro).not.toContain('53430793')
    expect(en).not.toContain('53430793')
  })

  it('advances the footer copyright year on the client when a new year starts', () => {
    document.body.innerHTML = `<footer class="VPFooter"><p class="copyright">${formatFooterCopyright('ro', 2027)}</p></footer>`
    const el = document.querySelector('.VPFooter .copyright')

    expect(syncFooterCopyright(document, 2027)).toBe(false)
    expect(el.textContent).toBe('© 2024–2027 QualiAdept · DATCU GEORGE-CRISTIAN PFA. Toate drepturile rezervate.')

    // A device clock set in the past must not downgrade the rendered year.
    expect(syncFooterCopyright(document, 2025)).toBe(false)
    expect(el.textContent).toBe('© 2024–2027 QualiAdept · DATCU GEORGE-CRISTIAN PFA. Toate drepturile rezervate.')

    // A newer year rolls forward automatically without requiring a rebuild.
    expect(syncFooterCopyright(document, 2028)).toBe(true)
    expect(el.textContent).toBe('© 2024–2028 QualiAdept · DATCU GEORGE-CRISTIAN PFA. Toate drepturile rezervate.')
  })

  it('handles missing footer element safely', () => {
    document.body.innerHTML = ''
    expect(syncFooterCopyright(document, 2028)).toBe(false)
    expect(syncFooterCopyright(null, 2028)).toBe(false)
  })

  it('uses formatFooterCopyright in VitePress config for both locales and keeps CUI out of the global footer', () => {
    const config = read('.vitepress/config.mjs')
    const roStart = config.indexOf('root: {')
    const enStart = config.indexOf('\n    en: {')
    const ro = config.slice(roStart, enStart)
    const en = config.slice(enStart, config.indexOf('\n  themeConfig: {'))

    expect(ro).toContain("copyright: formatFooterCopyright('ro')")
    expect(en).toContain("copyright: formatFooterCopyright('en')")
    expect(config).not.toContain('CUI 53430793')
  })

  it('keeps CUI and full legal identification on legal pages and certificates', () => {
    for (const file of [
      'ro/terms.md',
      'en/terms.md',
      'ro/privacy.md',
      'en/privacy.md',
      '.vitepress/theme/certificatePdf.mjs',
      '.vitepress/theme/components/CertificateVerify.vue'
    ]) {
      expect(read(file), file).toContain('53430793')
    }
  })
})
