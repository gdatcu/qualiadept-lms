import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

describe('Layer 4 — Privacy: legal pages and self-hosted fonts (P2-2)', () => {
  it('loads no Google Fonts: no @import, @font-face points to local files that exist', () => {
    const css = read('.vitepress/theme/custom.css')
    expect(css).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/)
    const urls = [...css.matchAll(/url\('\.\/fonts\/([^']+\.woff2)'\)/g)].map((m) => m[1])
    expect(urls.length).toBe(6)
    for (const f of urls) {
      const file = path.join(ROOT, '.vitepress', 'theme', 'fonts', f)
      expect(fs.existsSync(file), f).toBe(true)
      expect(fs.readFileSync(file).subarray(0, 4).toString('latin1'), f).toBe('wOF2')
    }
    for (const family of ['Bricolage Grotesque', 'Plus Jakarta Sans', 'JetBrains Mono']) {
      expect(css).toContain(`font-family: '${family}';`)
    }
  })

  it('CSP no longer allows Google Fonts hosts', () => {
    const htaccess = read('public/.htaccess')
    expect(htaccess).not.toContain('fonts.googleapis.com')
    expect(htaccess).not.toContain('fonts.gstatic.com')
    expect(htaccess).toContain("font-src 'self' data:;")
  })

  it('privacy and terms pages exist in RO and EN with the operator details', () => {
    for (const p of ['ro/privacy.md', 'en/privacy.md', 'ro/terms.md', 'en/terms.md']) {
      const md = read(p)
      expect(md, p).toContain('DATCU GEORGE-CRISTIAN PERSOANĂ FIZICĂ AUTORIZATĂ')
      expect(md, p).toContain('53430793')
      expect(md, p).toContain('F2026003426005')
      expect(md, p).toContain('george@qualiadept.eu')
    }
    expect(read('ro/privacy.md')).toContain('ANSPDCP')
    expect(read('ro/terms.md')).toContain('Neplătitor de TVA')
  })

  it('privacy lists Hostico (automatic emails) and GitHub (deletion job, backups) as processors in RO and EN', () => {
    const ro = read('ro/privacy.md')
    const en = read('en/privacy.md')
    expect(ro).toContain('trimiterea emailurilor automate de la noreply@qualiadept.eu')
    expect(ro).toContain('| GitHub (github.com) | Rularea zilnică a ștergerii automate a conturilor')
    expect(en).toContain('sending the automatic emails from noreply@qualiadept.eu')
    expect(en).toContain('| GitHub (github.com) | Running the daily automatic account deletion')
  })

  it('privacy lists article comments (public, not in the Google Play app) in RO and EN', () => {
    const ro = read('ro/privacy.md')
    const en = read('en/privacy.md')
    expect(ro).toContain('| Comentezi la un articol (pe site) |')
    expect(ro).toContain('**Comentariile la articole sunt publice**')
    expect(ro).toContain('Nu sunt disponibile în aplicația din Google Play.')
    expect(en).toContain('| You comment on an article (on the website) |')
    expect(en).toContain('**Comments on articles are public**')
    expect(en).toContain('They are not available in the Google Play app.')
  })

  it('privacy lists article reactions (random identifier, website and app) with a retention line in RO and EN', () => {
    const ro = read('ro/privacy.md')
    const en = read('en/privacy.md')
    expect(ro).toContain('| Reacționezi la un articol (pe site și în aplicație) |')
    expect(ro).toContain('un identificator aleatoriu creat de browser sau de aplicație')
    expect(ro).toContain('- **Reacțiile la articole:**')
    expect(en).toContain('| You react to an article (on the website and in the app) |')
    expect(en).toContain('a random identifier created by your browser or the app')
    expect(en).toContain('- **Reactions to articles:**')
  })

  it('privacy names Google and GitHub sign-in (P2-7): account data row and the feature list, in RO and EN', () => {
    const ro = read('ro/privacy.md')
    const en = read('en/privacy.md')
    expect(ro).toContain('dacă alegi „Continuă cu Google” sau „Continuă cu GitHub”, și numele, emailul și poza de profil')
    expect(ro).toContain('- **Google (accounts.google.com) și GitHub (github.com)** — când alegi „Continuă cu Google”')
    expect(ro).toContain('autentificarea cu cod pe email merge și fără ea;')
    expect(en).toContain('if you choose "Continue with Google" or "Continue with GitHub", also the name, email and profile picture')
    expect(en).toContain('- **Google (accounts.google.com) and GitHub (github.com)** — when you choose "Continue with Google"')
    expect(en).toContain('signing in with an email code works without it;')
    // review PR #47: no promise about the Android app until it has its own Kinde client (KINDE_APP_CLIENT_ID)
    expect(ro).not.toContain('în aplicația Android este singura')
    expect(en).not.toContain('in the Android app it is the only way')
    // RO diacritics with a comma below only
    expect(ro).not.toMatch(/[şţŞŢ]/)
  })

  it('footer links to the legal pages in both languages', () => {
    const config = read('.vitepress/config.mjs')
    for (const href of ['/ro/privacy.html', '/ro/terms.html', '/en/privacy.html', '/en/terms.html']) {
      expect(config).toContain(`href="${href}"`)
    }
  })
})
