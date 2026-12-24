// QualiAdept — minimal SMTP sender for Edge Functions (24 Dec 2026)
// Supabase Edge Functions block outgoing ports 25 and 587, so this talks SMTPS (implicit TLS)
// on port 465 to Hostico. No third-party library: EHLO, AUTH PLAIN, MAIL, RCPT, DATA, QUIT.
//
// Secrets (Supabase -> Edge Functions -> Secrets):
//   SMTP_HOST (e.g. mail.qualiadept.eu), SMTP_USER, SMTP_PASS
//   optional: SMTP_PORT (465), SMTP_FROM (noreply@qualiadept.eu), SMTP_REPLY_TO (george@qualiadept.eu)
// Without SMTP_HOST/USER/PASS nothing is sent and smtpConfigured() is false.
// Errors carry only the SMTP step and code (e.g. SMTP_AUTH_535), never addresses or text.

export interface MailMessage {
  to: string
  subject: string
  text: string
  html: string
}

const enc = new TextEncoder()
const dec = new TextDecoder()
const TIMEOUT_MS = 15000

function env(name: string, fallback = ''): string {
  return (Deno.env.get(name) || fallback).trim()
}

export function smtpConfigured(): boolean {
  return Boolean(env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS'))
}

function b64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(s)
}

const b64Text = (s: string) => b64(enc.encode(s))
const wrap76 = (s: string) => s.replace(/.{1,76}/g, '$&\r\n')

function noBreaks(value: string, field: string): string {
  if (/[\r\n]/.test(value)) throw new Error(`SMTP_BAD_${field}`)
  return value
}

// RFC 2047 encoded word for non-ASCII subjects
function encodeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${b64Text(value)}?=`
}

export function buildMessage(msg: MailMessage, from: string, replyTo: string, now = new Date()): string {
  const to = noBreaks(msg.to.trim(), 'TO')
  const subject = noBreaks(msg.subject, 'SUBJECT')
  const boundary = `qa-${crypto.randomUUID()}`
  const domain = from.split('@')[1] || 'qualiadept.eu'
  const lines = [
    `From: QualiAdept <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${replyTo}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    'Auto-Submitted: auto-generated',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64Text(msg.text)),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64Text(msg.html)),
    `--${boundary}--`,
    ''
  ]
  return lines.join('\r\n')
}

class SmtpSession {
  private buf = ''
  constructor(private conn: Deno.Conn) {}

  async write(s: string) {
    const data = enc.encode(s)
    let off = 0
    while (off < data.length) off += await this.conn.write(data.subarray(off))
  }

  async reply(): Promise<number> {
    const chunk = new Uint8Array(4096)
    while (true) {
      const lines = this.buf.split('\r\n')
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3}(?: |$)/.test(lines[i])) {
          this.buf = lines.slice(i + 1).join('\r\n')
          return Number(lines[i].slice(0, 3))
        }
      }
      const n = await this.conn.read(chunk)
      if (n === null) throw new Error('SMTP_CLOSED')
      this.buf += dec.decode(chunk.subarray(0, n), { stream: true })
    }
  }

  async step(name: string, line: string | null, ok: number[]) {
    if (line !== null) await this.write(line + '\r\n')
    const code = await this.reply()
    if (!ok.includes(code)) throw new Error(`SMTP_${name}_${code}`)
  }
}

export async function sendMail(msg: MailMessage): Promise<void> {
  if (!smtpConfigured()) throw new Error('SMTP_NOT_CONFIGURED')
  const host = env('SMTP_HOST')
  const port = Number(env('SMTP_PORT', '465')) || 465
  const user = env('SMTP_USER')
  const pass = Deno.env.get('SMTP_PASS') || ''
  const from = noBreaks(env('SMTP_FROM', 'noreply@qualiadept.eu'), 'FROM')
  const replyTo = noBreaks(env('SMTP_REPLY_TO', 'george@qualiadept.eu'), 'REPLY_TO')
  const to = noBreaks(msg.to.trim(), 'TO')

  let conn: Deno.TlsConn
  try {
    conn = await Deno.connectTls({ hostname: host, port })
  } catch {
    // DNS or TLS errors can name the host: report only the step
    throw new Error('SMTP_CONNECTION')
  }
  const timer = setTimeout(() => { try { conn.close() } catch { /* already closed */ } }, TIMEOUT_MS)
  const s = new SmtpSession(conn)
  try {
    await s.step('GREETING', null, [220])
    await s.step('EHLO', `EHLO ${from.split('@')[1] || 'qualiadept.eu'}`, [250])
    await s.step('AUTH', `AUTH PLAIN ${b64Text(`\u0000${user}\u0000${pass}`)}`, [235])
    await s.step('MAIL', `MAIL FROM:<${from}>`, [250])
    await s.step('RCPT', `RCPT TO:<${to}>`, [250, 251])
    await s.step('DATA', 'DATA', [354])
    // Dot-stuffing (base64 lines never start with a dot, headers neither, but stay safe)
    const body = buildMessage(msg, from, replyTo).replace(/\r\n\./g, '\r\n..')
    await s.step('SEND', body + '\r\n.', [250])
    await s.write('QUIT\r\n').catch(() => {})
  } catch (err) {
    const m = err instanceof Error ? err.message : ''
    throw new Error(m.startsWith('SMTP_') ? m : 'SMTP_CONNECTION')
  } finally {
    clearTimeout(timer)
    try { conn.close() } catch { /* already closed */ }
  }
}
