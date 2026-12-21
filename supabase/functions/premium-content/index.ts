// QualiAdept LMS — Faza 1 · premium-content
// Returns a premium lesson (pre-rendered HTML) or a short-lived signed PDF link,
// ONLY after verifying the Kinde token and the user's entitlement on the server.
//
// Deploy with "Verify JWT" OFF (the gateway cannot verify Kinde tokens; this function does).
// Env (automatic): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Optional: KINDE_ISSUER.
import { createRemoteJWKSet, jwtVerify } from 'https://deno.land/x/jose@v5.9.6/index.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const KINDE_ISSUER = Deno.env.get('KINDE_ISSUER') || 'https://qualiadeptlms.kinde.com'
const JWKS = createRemoteJWKSet(new URL(`${KINDE_ISSUER}/.well-known/jwks.json`))
const BUCKET = 'premium-lessons'
const SIGNED_URL_SECONDS = 120

const ALLOWED_ORIGINS = new Set([
  'https://qualiadept.eu',
  'https://www.qualiadept.eu',
  'https://localhost',          // Capacitor Android (androidScheme: https)
  'capacitor://localhost',
  'http://localhost:5173',      // vitepress dev
  'http://localhost:4173'       // vitepress preview / e2e
])

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || ''
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://qualiadept.eu',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin'
  }
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  })
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/
const FILE = /^[a-z0-9][a-z0-9._-]{0,120}\.pdf$/

export function parseCodes(raw: unknown): string[] {
  const v = raw && typeof raw === 'object' && 'v' in (raw as Record<string, unknown>)
    ? (raw as Record<string, unknown>).v
    : raw
  return String(v ?? '').toLowerCase().split(/[\s,;|]+/).map((c) => c.trim()).filter(Boolean)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) })
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405)

  // 1. Who is asking? (signature, issuer, expiry verified against Kinde JWKS)
  const m = (req.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i)
  if (!m) return json(req, { error: 'LOGIN_REQUIRED' }, 401)
  let claims: Record<string, unknown>
  try {
    claims = (await jwtVerify(m[1].trim(), JWKS, { issuer: KINDE_ISSUER })).payload as Record<string, unknown>
  } catch {
    return json(req, { error: 'LOGIN_REQUIRED' }, 401)
  }
  const sub = typeof claims.sub === 'string' ? claims.sub : ''
  const email = typeof claims.email === 'string' && claims.email_verified !== false ? claims.email.toLowerCase() : ''
  if (!sub) return json(req, { error: 'LOGIN_REQUIRED' }, 401)

  // 2. What do they want?
  const body = await req.json().catch(() => ({})) as Record<string, unknown>
  const course = String(body.course || '')
  const lang = body.lang === 'en' ? 'en' : 'ro'
  const lesson = body.lesson ? String(body.lesson) : ''
  const file = body.file ? String(body.file).toLowerCase() : ''
  if (!SLUG.test(course) || (!lesson && !file) || (lesson && !SLUG.test(lesson)) || (file && !FILE.test(file))) {
    return json(req, { error: 'BAD_REQUEST' }, 400)
  }

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  // 3. Are they entitled? (exact Kinde code, or an active entitlement by sub / verified e-mail)
  const { data: courseRow } = await db.from('premium_courses').select('slug, access_codes').eq('slug', course).maybeSingle()
  if (!courseRow) return json(req, { error: 'NOT_FOUND' }, 404)

  const owned = new Set(parseCodes((claims.user_properties as Record<string, unknown> | undefined)?.cursuri_accesibile))
  let allowed = (courseRow.access_codes || []).some((c: string) => owned.has(String(c).toLowerCase()))

  if (!allowed) {
    const filters = [`kinde_sub.eq.${sub}`]
    if (email) filters.push(`email.eq.${email}`)
    const { data: ent } = await db
      .from('entitlements')
      .select('id, kinde_sub')
      .eq('course_slug', course)
      .is('revoked_at', null)
      .or(filters.join(','))
      .limit(1)
    if (ent && ent.length) {
      allowed = true
      if (!ent[0].kinde_sub) await db.from('entitlements').update({ kinde_sub: sub }).eq('id', ent[0].id)
    }
  }
  if (!allowed) return json(req, { error: 'NOT_ENTITLED' }, 403)

  // 4. Serve
  if (file) {
    const { data, error } = await db.storage.from(BUCKET).createSignedUrl(`${course}/pdf/${file}`, SIGNED_URL_SECONDS)
    if (error || !data?.signedUrl) return json(req, { error: 'NOT_FOUND' }, 404)
    return json(req, { url: data.signedUrl, expiresIn: SIGNED_URL_SECONDS })
  }

  const { data: blob, error } = await db.storage.from(BUCKET).download(`${course}/${lang}/${lesson}.html`)
  if (error || !blob) return json(req, { error: 'NOT_FOUND' }, 404)
  return json(req, { html: await blob.text() })
})
