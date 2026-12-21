// QualiAdept LMS — Faza 1 · bmc-webhook
// Buy Me a Coffee -> automatic course access.
// Verifies x-signature-sha256 (HMAC-SHA256 of the raw body, hex) BEFORE reading the payload.
//
// Deploy with "Verify JWT" OFF. Secret: BMC_WEBHOOK_SECRET (from the BMC webhook page).
// Events handled: extra_purchase.created (grant), extra_purchase.refunded (revoke). Others: logged only.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const enc = new TextEncoder()

async function hmacHex(secret: string, raw: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(raw)))
  return Array.from(sig).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const ok = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method !== 'POST') return ok({ error: 'METHOD_NOT_ALLOWED' }, 405)

  const secret = Deno.env.get('BMC_WEBHOOK_SECRET') || ''
  const raw = await req.text()
  const given = (req.headers.get('x-signature-sha256') || '').trim().toLowerCase()
  if (!secret || !given || !safeEqual(await hmacHex(secret, raw), given)) {
    return ok({ error: 'INVALID_SIGNATURE' }, 401)
  }

  let evt: Record<string, any>
  try { evt = JSON.parse(raw) } catch { return ok({ error: 'BAD_JSON' }, 400) }

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  const type = String(evt.type || '')
  const data = (evt.data || {}) as Record<string, any>
  const email = String(data.supporter_email || '').trim().toLowerCase()
  const tx = String(data.transaction_id || data.id || '')
  const extraIds: number[] = Array.isArray(data.extras) ? data.extras.map((x: any) => Number(x?.id)).filter(Number.isFinite) : []

  const log = (outcome: string) => db.from('bmc_webhook_events').insert({
    event_type: type, transaction_id: tx || null, live_mode: evt.live_mode ?? null,
    supporter_email: email || null, extra_ids: extraIds, outcome, payload: evt
  })

  // Test events from the BMC dashboard: log, never grant.
  if (evt.live_mode === false) { await log('test_event_ignored'); return ok({ ok: true, ignored: 'test' }) }
  if (!type.startsWith('extra_purchase.')) { await log('ignored_type'); return ok({ ok: true, ignored: type }) }
  if (!email || !extraIds.length) { await log('missing_email_or_extras'); return ok({ ok: true, ignored: 'incomplete' }) }

  const { data: products } = await db.from('premium_products').select('bmc_extra_id, course_slug').in('bmc_extra_id', extraIds)
  const courses = [...new Set((products || []).map((p) => p.course_slug))]
  if (!courses.length) { await log('no_premium_product'); return ok({ ok: true, ignored: 'not_premium' }) }

  const refunded = type === 'extra_purchase.refunded' || data.status === 'refunded' || data.refunded === 'true'
  if (refunded) {
    await db.from('entitlements').update({ revoked_at: new Date().toISOString() })
      .eq('email', email).eq('source', 'bmc').eq('source_ref', tx).in('course_slug', courses).is('revoked_at', null)
    await log('revoked')
    return ok({ ok: true, revoked: courses })
  }

  if (type === 'extra_purchase.created' && data.status !== 'refunded') {
    const rows = courses.map((c) => ({ email, course_slug: c, source: 'bmc', source_ref: tx, revoked_at: null }))
    const { error } = await db.from('entitlements').upsert(rows, { onConflict: 'course_slug,email,source,source_ref' })
    if (error) { await log('db_error'); return ok({ error: 'DB_ERROR' }, 500) }   // BMC retries
    await log('granted')
    return ok({ ok: true, granted: courses })
  }

  await log('no_action')
  return ok({ ok: true })
})
