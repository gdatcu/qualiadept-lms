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

  it('automatic deletion: the new SQL stays closed to the site and re-checks the request in the same transaction', () => {
    const sql = read('scripts/migrations/2026-12-24_account_deletion_auto.sql')
    expect(sql).not.toMatch(/CREATE POLICY/i)
    expect(sql).not.toMatch(/SECURITY DEFINER/i)
    expect(sql).not.toMatch(/GRANT[^;]*\b(anon|authenticated|PUBLIC)\b/)
    for (const fn of [
      'account_deletion_due(timestamptz)',
      'delete_account_rows(text, text)',
      'delete_account_data(text, text)',
      'process_account_deletion(uuid, boolean)',
      'complete_account_deletion(uuid, jsonb)',
      'record_account_deletion_failure(uuid, text)',
      'release_account_deletion(uuid)'
    ]) {
      expect(sql, fn).toContain(`REVOKE ALL ON FUNCTION public.${fn} FROM PUBLIC, anon, authenticated;`)
    }
    expect(sql).not.toContain('GRANT EXECUTE ON FUNCTION public.release_account_deletion')
    // Locked and re-checked before anything is deleted; a cancel waits for the lock
    expect(sql).toContain('WHERE id = p_id FOR UPDATE;')
    expect(sql).toContain("IF NOT FOUND OR r.status <> 'pending' THEN")
    expect(sql).toContain('IF r.due_at > now() THEN')
    // 7 days in Romanian time; PRO bought in the last 14 days is held, at most until day 30
    expect(sql).toContain("interval '7 days') AT TIME ZONE 'Europe/Bucharest'")
    expect(sql).toContain("e.granted_at > now() - interval '14 days'")
    expect(sql).toContain("r.requested_at + interval '30 days'")
    // A finished or cancelled request forgets the e-mail and the cancel hash
    expect(sql).toMatch(/SET status = 'done'[^;]*email = NULL, cancel_token_hash = NULL/)
    for (const table of ['issued_certificates', 'certification_exam_attempts', 'honor_code_acceptances', 'user_learning_state', 'challenge_progress', 'article_comments', 'entitlements']) {
      expect(sql, table).toContain(`DELETE FROM ${table}`)
    }
  })

  it('cancel link: only the hash is stored, cancelling needs a POST, and logs carry no token or address', () => {
    const fn = read('supabase/functions/account-deletion-request/index.ts')
    expect(fn).toContain("req.method === 'POST' && typeof body.token === 'string'")
    expect(fn).toContain('cancel_token_hash: await sha256Hex(token)')
    expect(fn).toContain(".eq('cancel_token_hash', hash)")
    expect(fn).not.toMatch(/\bcancel_token\s*:/)
    expect(fn).toContain('crypto.getRandomValues(new Uint8Array(32))')
    for (const line of fn.split('\n').filter((l) => /console\./.test(l))) {
      expect(line).not.toMatch(/token|email\b|userId|user_sub|row\./)
    }
    // The page never gets the id, the e-mail or the Kinde sub of a request
    const pub = fn.slice(fn.indexOf('function publicRequest'), fn.indexOf('function newCancelToken'))
    expect(pub).not.toMatch(/row\.(id|email|user_sub)\b/)
    expect(fn).toContain('email: maskEmail(row.email)')

    const client = read('.vitepress/theme/accountDeletionClient.mjs')
    expect(client).toContain('win.history.replaceState')
    expect(client).toMatch(/peekDeletionByToken[\s\S]*?callDeletionFunction\('POST'/)
  })

  it('the e-mail goes over SMTPS 465 with no third-party library and no header injection', () => {
    const smtp = read('supabase/functions/_shared/smtp.ts')
    expect(smtp).toContain('Deno.connectTls')
    expect(smtp).toContain("env('SMTP_PORT', '465')")
    expect(smtp).not.toMatch(/^import /m)
    expect(smtp).toContain("noBreaks(msg.to.trim(), 'TO')")
    expect(smtp).toContain("noBreaks(msg.subject, 'SUBJECT')")
    expect(smtp).not.toMatch(/console\./)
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
