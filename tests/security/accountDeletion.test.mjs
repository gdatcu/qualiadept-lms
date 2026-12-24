import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

// Google Play sprint item 2 (23 Dec 2026): Play requires a web link where users can request
// account deletion (naming the app and the developer) and a path inside the app.
describe('Layer 4 — Account deletion (Google Play)', () => {
  it('RO and EN pages name the app and the operator, hold the request box and link the privacy policy', () => {
    for (const [p, lang] of [['ro/delete-account.md', 'ro'], ['en/delete-account.md', 'en']]) {
      const md = read(p)
      expect(md, p).toContain('QualiAdept')
      expect(md, p).toContain('DATCU GEORGE-CRISTIAN PFA')
      expect(md, p).toContain('<AccountDeletion />')
      expect(md, p).toContain(`(/${lang}/privacy.html)`)
      expect(md, p).toContain('30')
    }
  })

  it('the neutral link for the Play listing names the app and the operator and links both languages', () => {
    const md = read('delete-account.md')
    expect(md).toContain('QualiAdept')
    expect(md).toContain('DATCU GEORGE-CRISTIAN PFA')
    expect(md).toContain('(/ro/delete-account.html)')
    expect(md).toContain('(/en/delete-account.html)')
    expect(md).toContain('window.location.replace')
  })

  it('footer, privacy policy and My certificates link to the page in both languages', () => {
    const config = read('.vitepress/config.mjs')
    expect(config).toContain('href="/ro/delete-account.html"')
    expect(config).toContain('href="/en/delete-account.html"')
    expect(read('ro/privacy.md')).toContain('(/ro/delete-account.html)')
    expect(read('en/privacy.md')).toContain('(/en/delete-account.html)')
    expect(read('ro/certificates.md')).toContain('(/ro/delete-account.html)')
    expect(read('en/certificates.md')).toContain('(/en/delete-account.html)')
  })

  it('the theme registers the request box and the mobile/app account menu', () => {
    const theme = read('.vitepress/theme/index.mjs')
    expect(theme).toContain("app.component('AccountDeletion', AccountDeletion)")
    expect(theme).toContain("'nav-screen-content-after': () => h(AccountScreenMenu)")
  })

  it('the requests table is closed to the public and the delete function cannot be called from the site', () => {
    const sql = read('scripts/migrations/2026-12-23_account_deletion_requests.sql')
    expect(sql).toContain('ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;')
    expect(sql).toContain('REVOKE ALL ON public.account_deletion_requests FROM anon, authenticated;')
    expect(sql).toContain('REVOKE ALL ON FUNCTION public.delete_account_data(text, text) FROM PUBLIC, anon, authenticated;')
    expect(sql).not.toMatch(/CREATE POLICY/i)
    expect(sql).not.toMatch(/SECURITY DEFINER/i)
    for (const table of ['issued_certificates', 'certification_exam_attempts', 'honor_code_acceptances', 'user_learning_state', 'challenge_progress', 'article_comments', 'entitlements']) {
      expect(sql, table).toContain(`DELETE FROM ${table}`)
    }
  })

  it('the server function takes the account only from the verified Kinde token, with a strict origin list', () => {
    const fn = read('supabase/functions/account-deletion-request/index.ts')
    expect(fn).toContain('verifyKindeBearer(req)')
    expect(fn).toContain('user_sub: user.userId')
    expect(fn).not.toMatch(/body\.(user|sub|user_sub|email)\b/)
    expect(fn).not.toContain("'Access-Control-Allow-Origin': '*'")
    expect(fn).toContain("body.confirm !== true")
  })
})
