// QualiAdept — account-deletion-request (Google Play sprint item 2, 23 Dec 2026)
// GET:  the signed-in user's open deletion request, or null.
// POST: { confirm: true, lang } records a request (one open request per account).
// The account comes only from the verified Kinde token, never from the request body.
// The data is deleted by the owner with public.delete_account_data(sub), see
// scripts/migrations/2026-12-23_account_deletion_requests.sql.
//
// Deploy with "Verify JWT" OFF (the gateway cannot verify Kinde tokens; this function does):
//   supabase functions deploy account-deletion-request --no-verify-jwt
// Env (automatic): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Optional: KINDE_ISSUER.
import { createServiceSupabase, verifyKindeBearer } from '../_shared/kindeAuth.ts'

const ALLOWED_ORIGINS = new Set([
  'https://qualiadept.eu',
  'https://www.qualiadept.eu',
  'https://localhost',          // Capacitor Android (androidScheme: https)
  'capacitor://localhost',
  'http://localhost:5173',      // vitepress dev
  'http://localhost:4173'       // vitepress preview / e2e
])

const PUBLIC_FIELDS = 'requested_at, due_at, status, lang'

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors(req) })
  }
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405)
  }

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
      .select(PUBLIC_FIELDS)
      .eq('user_sub', user.userId)
      .eq('status', 'pending')
      .maybeSingle()

    const { data: open, error: readError } = await readOpen()
    if (readError) return json(req, { error: 'FAILED_TO_READ' }, 500)
    if (req.method === 'GET') return json(req, { request: open || null })

    const body = await req.json().catch(() => ({}))
    if (!body || body.confirm !== true) {
      return json(req, { error: 'CONFIRMATION_REQUIRED' }, 400)
    }
    if (open) return json(req, { request: open, already: true })

    const { data, error } = await db
      .from('account_deletion_requests')
      .insert({
        user_sub: user.userId,
        email: user.email ? user.email.toLowerCase() : null,
        lang: body.lang === 'en' ? 'en' : 'ro'
      })
      .select(PUBLIC_FIELDS)
      .single()

    if (error) {
      // 23505: two clicks at once; the other one saved the request
      if (error.code === '23505') {
        const { data: again } = await readOpen()
        if (again) return json(req, { request: again, already: true })
      }
      return json(req, { error: 'FAILED_TO_SAVE' }, 500)
    }
    return json(req, { request: data }, 201)
  } catch {
    return json(req, { error: 'SERVER_ERROR' }, 500)
  }
})
