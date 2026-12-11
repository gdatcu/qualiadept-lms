import {
  CORS_HEADERS,
  createServiceSupabase,
  jsonResponse
} from '../_shared/kindeAuth.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const url = new URL(req.url)
    const certId = (url.searchParams.get('id') || '').trim().toUpperCase()
    if (!certId || !/^QA-\d{4}-[A-Z]{2,4}-[A-Z0-9]{6}$/.test(certId)) {
      return jsonResponse({ status: 'not_found' }, 404)
    }

    const db = createServiceSupabase()
    const { data: cert, error } = await db
      .from('issued_certificates')
      .select('certificate_code, holder_name, course_slug, course_title_ro, course_title_en, tier, hours_invested, lessons_completed, labs_completed, practical_passed_count, practical_total_count, exam_score_pct, skills_ro, skills_en, disclaimer_ro, disclaimer_en, is_public, status, revoked_reason, issued_at')
      .eq('certificate_code', certId)
      .maybeSingle()

    if (error || !cert) {
      return jsonResponse({ status: 'not_found' }, 404)
    }

    if (cert.status === 'revoked') {
      return jsonResponse({
        status: 'revoked',
        certificate_code: cert.certificate_code,
        revoked_reason: cert.revoked_reason || 'Revoked by issuer'
      })
    }

    if (!cert.is_public) {
      return jsonResponse({
        status: 'private',
        certificate_code: cert.certificate_code
      })
    }

    return jsonResponse({
      status: 'valid',
      certificate: {
        certificate_code: cert.certificate_code,
        holder_name: cert.holder_name,
        course_slug: cert.course_slug,
        course_title_ro: cert.course_title_ro,
        course_title_en: cert.course_title_en,
        tier: cert.tier,
        hours_invested: cert.hours_invested,
        lessons_completed: cert.lessons_completed,
        labs_completed: cert.labs_completed,
        practical_passed_count: cert.practical_passed_count,
        practical_total_count: cert.practical_total_count,
        exam_score_pct: cert.exam_score_pct,
        skills_ro: cert.skills_ro,
        skills_en: cert.skills_en,
        disclaimer_ro: cert.disclaimer_ro,
        disclaimer_en: cert.disclaimer_en,
        issued_at: cert.issued_at
      }
    })
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'SERVER_ERROR' }, 500)
  }
})
