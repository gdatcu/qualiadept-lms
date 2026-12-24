// QualiAdept — texts of the account deletion confirmation e-mail (24 Dec 2026)
// Pure functions (no Deno APIs), so Vitest tests them too: tests/unit/accountDeletionEmail.test.mjs.
// The "account deleted" e-mail is sent by the daily job in gdatcu/qualiadept-reports.

export const SITE = 'https://qualiadept.eu'
export const CANCEL_PARAM = 'anuleaza'
const TZ = 'Europe/Bucharest'

export type Lang = 'ro' | 'en'

export function formatDay(iso: string | Date, lang: Lang): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ro-RO', { timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric' })
}

// due_at is the start of the deletion day, so the last day to cancel is the day before
export function lastCancelDay(dueIso: string, lang: Lang): string {
  return formatDay(new Date(Date.parse(dueIso) - 1), lang)
}

export function cancelUrl(lang: Lang, token: string): string {
  return `${SITE}/${lang}/delete-account.html?${CANCEL_PARAM}=${encodeURIComponent(token)}`
}

// s•••••t@example.com: enough to recognise the account, not enough to read the address
export function maskEmail(email: string | null | undefined): string | null {
  if (!email || !email.includes('@')) return null
  const [local, domain] = [email.slice(0, email.lastIndexOf('@')), email.slice(email.lastIndexOf('@') + 1)]
  if (!local || !domain) return null
  const shown = local.length <= 2 ? local[0] : `${local[0]}${'•'.repeat(5)}${local[local.length - 1]}`
  return `${shown}${local.length <= 2 ? '•'.repeat(5) : ''}@${domain}`
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))
}

const TEXT = {
  ro: {
    subject: 'Am primit cererea de ștergere a contului',
    hello: 'Bună,',
    received: (req: string, due: string) => `Am primit pe ${req} cererea de ștergere a contului QualiAdept legat de această adresă. Ștergem contul și datele lui pe ${due}. Până atunci contul funcționează normal.`,
    cancelIntro: (last: string) => `Nu mai vrei ștergerea, sau nu ai cerut-o tu? Anulează cererea până pe ${last}, inclusiv:`,
    cancel: 'Anulează cererea',
    certs: 'Înainte de ștergere, descarcă-ți certificatele ca PDF din',
    certsLink: 'Certificatele mele',
    foot: 'Ai primit acest email pentru că cineva autentificat cu contul tău a cerut ștergerea lui pe qualiadept.eu. Întrebări: răspunde la acest email sau scrie la george@qualiadept.eu.'
  },
  en: {
    subject: 'We received your account deletion request',
    hello: 'Hello,',
    received: (req: string, due: string) => `On ${req} we received a request to delete the QualiAdept account linked to this address. We’ll delete the account and its data on ${due}. Until then your account works as usual.`,
    cancelIntro: (last: string) => `Don’t want it deleted any more, or didn’t ask for this? Cancel the request until ${last}, inclusive:`,
    cancel: 'Cancel the request',
    certs: 'Before the deletion, download your certificates as PDF from',
    certsLink: 'My certificates',
    foot: 'You got this email because someone signed in with your account asked to delete it on qualiadept.eu. Questions: reply to this email or write to george@qualiadept.eu.'
  }
}

const OPERATOR = 'DATCU GEORGE-CRISTIAN PFA, CUI 53430793'

export function confirmationEmail(opts: { lang: Lang; requestedAt: string; dueAt: string; token: string }) {
  const lang: Lang = opts.lang === 'en' ? 'en' : 'ro'
  const t = TEXT[lang]
  const req = formatDay(opts.requestedAt, lang)
  const due = formatDay(opts.dueAt, lang)
  const last = lastCancelDay(opts.dueAt, lang)
  const link = cancelUrl(lang, opts.token)
  const certs = `${SITE}/${lang}/certificates.html`

  const text = [
    t.hello, '',
    t.received(req, due), '',
    t.cancelIntro(last),
    link, '',
    `${t.certs} ${t.certsLink}: ${certs}`, '',
    '--',
    t.foot,
    OPERATOR, ''
  ].join('\n')

  const p = 'margin:0 0 14px;font-size:15px;line-height:1.6;color:#14213D'
  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(t.subject)}</title></head>
<body style="margin:0;padding:24px 12px;background:#F5F7FB;font-family:'Segoe UI',Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E3E8F0;border-radius:12px;padding:24px">
<p style="margin:0 0 18px;font-size:19px;font-weight:600;color:#14213D"><span style="color:#1262DC">Q</span>uali<span style="color:#1262DC">A</span>dept</p>
<p style="${p}">${esc(t.hello)}</p>
<p style="${p}">${esc(t.received(req, due)).replace(esc(due), `<strong>${esc(due)}</strong>`)}</p>
<p style="${p}">${esc(t.cancelIntro(last))}</p>
<p style="margin:0 0 18px"><a href="${esc(link)}" style="display:inline-block;padding:11px 18px;border-radius:10px;background:#14213D;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px">${esc(t.cancel)}</a></p>
<p style="${p}">${esc(t.certs)} <a href="${esc(certs)}" style="color:#1262DC">${esc(t.certsLink)}</a>.</p>
<p style="margin:18px 0 0;padding-top:12px;border-top:1px solid #E3E8F0;font-size:12.5px;line-height:1.6;color:#5B6676">${esc(t.foot)}<br>${esc(OPERATOR)}</p>
</div>
</body></html>`

  return { subject: t.subject, text, html }
}
