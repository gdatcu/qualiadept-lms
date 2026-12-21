// QualiAdept LMS — Faza 1 · premium-publish
// Write-only door into the private 'premium-lessons' bucket, used ONLY by the CI of the
// private repo gdatcu/qualiadept-premium-content. Authenticated by a dedicated token
// (secret PREMIUM_PUBLISH_TOKEN), so CI never holds the Supabase service-role key.
//
// Deploy with "Verify JWT" OFF.
//   POST   ?path=<course>/<ro|en>/<lesson>.html   body = HTML      -> upsert
//   POST   ?path=<course>/pdf/<file>.pdf           body = PDF       -> upsert
//   DELETE ?path=...                                                 -> remove
//   GET    ?prefix=<course>                                          -> list (name, size)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const BUCKET = 'premium-lessons'
const MAX_BYTES = 50 * 1024 * 1024
const SLUG = '[a-z0-9][a-z0-9-]{0,80}'
const PATH_RE = new RegExp(`^${SLUG}/(ro|en)/${SLUG}\\.html$|^${SLUG}/pdf/[a-z0-9][a-z0-9._-]{0,120}\\.pdf$`)
const PREFIX_RE = new RegExp(`^${SLUG}$`)

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

Deno.serve(async (req) => {
  const expected = Deno.env.get('PREMIUM_PUBLISH_TOKEN') || ''
  const given = req.headers.get('x-publish-token') || ''
  if (expected.length < 32 || !safeEqual(given, expected)) return json({ error: 'UNAUTHORIZED' }, 401)

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false }
  })
  const url = new URL(req.url)

  if (req.method === 'GET') {
    const prefix = url.searchParams.get('prefix') || ''
    if (!PREFIX_RE.test(prefix)) return json({ error: 'BAD_PREFIX' }, 400)
    const out: { name: string; size: number }[] = []
    for (const sub of ['ro', 'en', 'pdf']) {
      const { data, error } = await db.storage.from(BUCKET).list(`${prefix}/${sub}`, { limit: 1000 })
      if (error) return json({ error: 'LIST_FAILED' }, 500)
      for (const f of data || []) out.push({ name: `${prefix}/${sub}/${f.name}`, size: Number(f.metadata?.size || 0) })
    }
    return json({ ok: true, files: out })
  }

  const path = url.searchParams.get('path') || ''
  if (!PATH_RE.test(path)) return json({ error: 'BAD_PATH' }, 400)

  if (req.method === 'DELETE') {
    const { error } = await db.storage.from(BUCKET).remove([path])
    return error ? json({ error: 'DELETE_FAILED' }, 500) : json({ ok: true, deleted: path })
  }
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)

  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.length) return json({ error: 'EMPTY_BODY' }, 400)
  if (bytes.length > MAX_BYTES) return json({ error: 'TOO_LARGE' }, 413)

  const isPdf = path.endsWith('.pdf')
  if (isPdf && !(bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)) {
    return json({ error: 'NOT_A_PDF' }, 400)
  }
  const { error } = await db.storage.from(BUCKET).upload(path, bytes, {
    contentType: isPdf ? 'application/pdf' : 'text/html; charset=utf-8',
    cacheControl: '60',
    upsert: true
  })
  if (error) return json({ error: 'UPLOAD_FAILED', detail: error.message }, 500)
  return json({ ok: true, path, bytes: bytes.length })
})
