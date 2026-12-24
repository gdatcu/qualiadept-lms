// QualiAdept — account-deletion-request (Google Play sprint item 2, 23 Dec 2026; automatic, 24 Dec)
// Signed in (Kinde token):
//   GET                          the open deletion request, or null
//   POST { confirm: true, lang } records a request (one open request per account), creates the
//                                one-time cancel link and e-mails the confirmation (SMTPS 465)
//   POST { action: 'cancel' }    cancels the open request
// Cancel link from the e-mail (no sign-in; only the SHA-256 of the token is stored):
//   POST { action: 'peek', token }    masked e-mail and dates, changes nothing
//   POST { action: 'cancel', token }  cancels; single use, invalid once the deletion started
// A GET never cancels: mail scanners open links, so cancelling needs the button (POST).
// The account comes only from the verified Kinde token, never from the request body.
// The daily job in gdatcu/qualiadept-reports deletes due requests, see
// scripts/migrations/2026-12-24_account_deletion_auto.sql.
//
// Deploy with "Verify JWT" OFF (the gateway cannot verify Kinde tokens; this function does):
//   supabase functions deploy account-deletion-request --no-verify-jwt
// Files: index.ts, email.ts, ../_shared/kindeAuth.ts, ../_shared/smtp.ts
// Env (automatic): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Optional: KINDE_ISSUER.
// Secrets for the e-mail: SMTP_HOST, SMTP_USER, SMTP_PASS (see _shared/smtp.ts). Without them
// the request is still saved and the page says nothing about an e-mail.
import { createServiceSupabase, sha256Hex, verifyKindeBearer } from '../_shared/kindeAuth.ts'
import { sendMail, smtpConfigured } from '../_shared/smtp.ts'
import { confirmationEmail, maskEmail } from './email.ts'

const ALLOWED_ORIGINS = new Set([
  'https://qualiadept.eu',
  'https://www.qualiadept.eu',
  'https://localhost',          // Capacitor Android (androidScheme: https)
  'capacitor://localhost',
  'http://localhost:5173',      // vitepress dev
  'http://localhost:4173'       // vitepress preview / e2e
])

const ROW_FIELDS = 'id, email, requested_at, due_at, status, lang, held_reason, confirmation_sent_at, deletion_started_at'
const MAX_REQUESTS_PER_DAY = 3
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/

type Row = {
  id: string
  email: string | null
  requested_at: string
  due_at: string
  status: string
  lang: string
  held_reason: string | null
  confirmation_sent_at: string | null
  deletion_started_at: string | null
}

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || ''
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://qualiadept.eu',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin'
  }
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  })
}

// What the page may see: no id, no e-mail, no Kinde sub
function publicRequest(row: Row | null) {
  if (!row) return null
  return {
    requested_at: row.requested_at,
    due_at: row.due_at,
    status: row.status,
    lang: row.lang,
    held: row.held_reason === 'pro_refund_check',
    confirmation_sent: Boolean(row.confirmation_sent_at)
  }
}

function newCancelToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

type Db = ReturnType<typeof createServiceSupabase>

// The cancel link: find the open request by the hash of the token
async function handleToken(req: Request, db: Db, action: unknown, token: string): Promise<Response> {
  if (action !== 'peek' && action !== 'cancel') return json(req, { error: 'UNKNOWN_ACTION' }, 400)
  if (!TOKEN_RE.test(token)) return json(req, { error: 'TOKEN_NOT_VALID' }, 404)

  const hash = await sha256Hex(token)
  const { data: row, error } = await db
    .from('account_deletion_requests')
    .select(ROW_FIELDS)
    .eq('cancel_token_hash', hash)
    .eq('status', 'pending')
    .maybeSingle()
  if (error) return json(req, { error: 'FAILED_TO_READ' }, 500)
  if (!row || row.deletion_started_at) return json(req, { error: 'TOKEN_NOT_VALID' }, 404)

  if (action === 'peek') {
    return json(req, { request: publicRequest(row as Row), email: maskEmail(row.email) })
  }

  const { data: done, error: cancelError } = await db
    .from('account_deletion_requests')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString(), email: null, cancel_token_hash: null })
    .eq('id', row.id)
    .eq('status', 'pending')
    .is('deletion_started_at', null)
    .select('id')
  if (cancelError) return json(req, { error: 'FAILED_TO_SAVE' }, 500)
  if (!done || done.length === 0) return json(req, { error: 'TOKEN_NOT_VALID' }, 404)
  return json(req, { cancelled: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors(req) })
  }
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405)
  }

  // Anything but a JSON object (null, an array, a string) counts as an empty body
  const parsed = req.method === 'POST' ? await req.json().catch(() => null) : null
  const body = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}

  try {
    // 1. Cancel link (no sign-in): only through POST, never through GET
    if (req.method === 'POST' && typeof body.token === 'string') {
      return await handleToken(req, createServiceSupabase(), body.action, body.token)
    }
  } catch {
    return json(req, { error: 'SERVER_ERROR' }, 500)
  }

  // 2. Signed in
  let user
  try {
    user = await verifyKindeBearer(req)
  } catch (err) {
    return json(req, { error: err instanceof Error ? err.message : 'UNAUTHORIZED' }, 401)
  }

  try {
    const db = createServiceSupabase()
    const readOpen = () => db
      .from('account_deletion_requests')
      .select(ROW_FIELDS)
      .eq('user_sub', user.userId)
      .eq('status', 'pending')
      .maybeSingle()

    const { data: open, error: readError } = await readOpen()
    if (readError) return json(req, { error: 'FAILED_TO_READ' }, 500)
    if (req.method === 'GET') return json(req, { request: publicRequest(open as Row | null) })

    if (body && body.action === 'cancel') {
      if (!open) return json(req, { request: null, cancelled: false })
      if (open.deletion_started_at) return json(req, { error: 'TOO_LATE' }, 409)
      const { data: done, error: cancelError } = await db
        .from('account_deletion_requests')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString(), email: null, cancel_token_hash: null })
        .eq('id', open.id)
        .eq('status', 'pending')
        .is('deletion_started_at', null)
        .select('id')
      if (cancelError) return json(req, { error: 'FAILED_TO_SAVE' }, 500)
      if (!done || done.length === 0) return json(req, { error: 'TOO_LATE' }, 409)
      return json(req, { request: null, cancelled: true })
    }

    if (!body || body.confirm !== true) {
      return json(req, { error: 'CONFIRMATION_REQUIRED' }, 400)
    }
    if (open) return json(req, { request: publicRequest(open as Row), already: true })

    // Request, cancel, request again... at most 3 a day per account (each one sends an e-mail)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count, error: countError } = await db
      .from('account_deletion_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_sub', user.userId)
      .gte('requested_at', since)
    if (countError) return json(req, { error: 'FAILED_TO_READ' }, 500)
    if ((count || 0) >= MAX_REQUESTS_PER_DAY) return json(req, { error: 'TOO_MANY_REQUESTS' }, 429)

    const lang = body.lang === 'en' ? 'en' : 'ro'
    const token = newCancelToken()
    const { data, error } = await db
      .from('account_deletion_requests')
      .insert({
        user_sub: user.userId,
        email: user.email ? user.email.toLowerCase() : null,
        lang,
        cancel_token_hash: await sha256Hex(token)
      })
      .select(ROW_FIELDS)
      .single()

    if (error) {
      // 23505: two clicks at once; the other one saved the request
      if (error.code === '23505') {
        const { data: again } = await readOpen()
        if (again) return json(req, { request: publicRequest(again as Row), already: true })
      }
      return json(req, { error: 'FAILED_TO_SAVE' }, 500)
    }

    const row = data as Row
    if (row.email && smtpConfigured()) {
      try {
        const mail = confirmationEmail({ lang, requestedAt: row.requested_at, dueAt: row.due_at, token })
        await sendMail({ to: row.email, ...mail })
        const sentAt = new Date().toISOString()
        await db.from('account_deletion_requests').update({ confirmation_sent_at: sentAt }).eq('id', row.id)
        row.confirmation_sent_at = sentAt
      } catch (err) {
        // The request stays saved; the page offers the cancel button. No address in the log.
        console.error('confirmation e-mail not sent:', err instanceof Error ? err.message : 'ERROR')
      }
    }
    return json(req, { request: publicRequest(row) }, 201)
  } catch {
    return json(req, { error: 'SERVER_ERROR' }, 500)
  }
})
