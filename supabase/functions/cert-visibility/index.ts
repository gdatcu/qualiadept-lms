import {
  CORS_HEADERS,
  createServiceSupabase,
  jsonResponse,
  verifyKindeBearer
} from '../_shared/kindeAuth.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const user = await verifyKindeBearer(req)
    const db = createServiceSupabase()

    if (req.method === 'GET') {
      const { data, error } = await db
        .from('issued_certificates')
        .select('certificate_code, holder_name, course_slug, course_title_ro, course_title_en, tier, hours_invested, lessons_completed, labs_completed, practical_passed_count, practical_total_count, exam_score_pct, skills_ro, skills_en, disclaimer_ro, disclaimer_en, is_public, status, issued_at')
        .eq('user_id', user.userId)
        .order('issued_at', { ascending: false })

      if (error) return jsonResponse({ error: 'FAILED_TO_LIST' }, 500)
      return jsonResponse({ certificates: data || [] })
    }

    const { certificate_code, is_public } = await req.json().catch(() => ({}))
    if (!certificate_code || typeof is_public !== 'boolean') {
      return jsonResponse({ error: 'certificate_code and boolean is_public are required' }, 400)
    }

    const { data, error } = await db
      .from('issued_certificates')
      .update({ is_public })
      .eq('certificate_code', certificate_code)
      .eq('user_id', user.userId)
      .select('certificate_code, is_public')
      .maybeSingle()

    if (error || !data) {
      return jsonResponse({ error: 'CERTIFICATE_NOT_FOUND' }, 404)
    }

    return jsonResponse({ updated: data })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED'
    const status = msg.includes('TOKEN') || msg.includes('JWT') || msg.includes('UNAUTHORIZED') ? 401 : 500
    return jsonResponse({ error: msg }, status)
  }
})
