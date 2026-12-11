import {
  CORS_HEADERS,
  computeCourseProgress,
  createServiceSupabase,
  jsonResponse,
  verifyKindeBearer
} from '../_shared/kindeAuth.ts'
import { evaluatePracticalSubmission, type PracticalValidatorRules } from '../_shared/practicalValidator.ts'

const GRACE_WINDOW_MS = 30_000

function generateCertificateCode(courseSlug: string): string {
  const year = new Date().getFullYear()
  const prefixMap: Record<string, string> = {
    'security-testing-owasp': 'SEC',
    'masterclass-qa-manual': 'QAM',
    'typescript-playwright': 'PW',
    'python-for-testing': 'PY',
    'linux-for-testing': 'LNX',
    'java-kotlin-for-testing': 'JK',
    'it-made-easy': 'IT',
    'n8n-openai-rag': 'AI'
  }
  const tag = prefixMap[courseSlug] || 'QA'
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  const rand = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
  return `QA-${year}-${tag}-${rand}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const user = await verifyKindeBearer(req)
    const { attempt_id, answers, practical_submissions = {} } = await req.json().catch(() => ({}))

    if (!attempt_id || typeof attempt_id !== 'string' || !answers || typeof answers !== 'object') {
      return jsonResponse({ error: 'attempt_id and answers object are required' }, 400)
    }

    const db = createServiceSupabase()

    const { data: attempt, error: aErr } = await db
      .from('certification_exam_attempts')
      .select('*')
      .eq('id', attempt_id)
      .eq('user_id', user.userId)
      .maybeSingle()

    if (aErr || !attempt) {
      return jsonResponse({ error: 'ATTEMPT_NOT_FOUND' }, 404)
    }
    if (attempt.status !== 'in_progress') {
      return jsonResponse({ error: 'ATTEMPT_ALREADY_FINALIZED' }, 409)
    }

    const nowMs = Date.now()
    const expiresMs = new Date(attempt.expires_at).getTime()
    const isExpired = nowMs > expiresMs + GRACE_WINDOW_MS

    const { data: course } = await db
      .from('certification_courses')
      .select('*')
      .eq('course_slug', attempt.course_slug)
      .single()

    const snapshot: Array<{
      id: string
      module_tag: string
      correct_shuffled_index: number
    }> = attempt.questions_snapshot || []

    let correctCount = 0
    const breakdown: Record<string, { correct: number; total: number }> = {}

    for (const q of snapshot) {
      if (!breakdown[q.module_tag]) {
        breakdown[q.module_tag] = { correct: 0, total: 0 }
      }
      breakdown[q.module_tag].total++

      const submittedIdx = Number((answers as Record<string, unknown>)[q.id])
      if (!isExpired && Number.isInteger(submittedIdx) && submittedIdx === q.correct_shuffled_index) {
        correctCount++
        breakdown[q.module_tag].correct++
      }
    }

    const totalCount = snapshot.length || 1
    const mcqScorePct = isExpired ? 0 : Math.round((correctCount / totalCount) * 100)

    // Grade Part B: Practical In-Browser Challenges strictly on server
    const practicalSnapshot: Array<{
      id: string
      module_tag: string
      challenge_type: string
      validator_rules: PracticalValidatorRules
    }> = Array.isArray(attempt.practical_snapshot) ? attempt.practical_snapshot : []

    let practicalPassedCount = 0
    const practicalResults: Record<string, { passed: boolean; reason: string }> = {}
    const safePracticalSubs =
      practical_submissions && typeof practical_submissions === 'object'
        ? (practical_submissions as Record<string, unknown>)
        : {}

    for (const p of practicalSnapshot) {
      const evalRes = isExpired
        ? { passed: false, reason: 'EXPIRED' }
        : evaluatePracticalSubmission(safePracticalSubs[p.id], p.validator_rules)
      practicalResults[p.id] = evalRes
      if (evalRes.passed) practicalPassedCount++
    }

    const practicalTotalCount = practicalSnapshot.length
    const practicalWeight = practicalTotalCount > 0 ? (course.practical_weight_pct || 30) : 0
    const practicalScorePct =
      practicalTotalCount > 0 ? Math.round((practicalPassedCount / practicalTotalCount) * 100) : 100

    const scorePct = isExpired
      ? 0
      : Math.round((mcqScorePct * (100 - practicalWeight) + practicalScorePct * practicalWeight) / 100)

    const minPracticalRequired = practicalTotalCount > 0 ? Math.min(course.min_practical_passed || 0, practicalTotalCount) : 0
    const passed = !isExpired && scorePct >= course.pass_threshold_pct && practicalPassedCount >= minPracticalRequired
    const submittedAt = new Date(nowMs).toISOString()

    await db
      .from('certification_exam_attempts')
      .update({
        answers_submitted: answers,
        practical_submissions: safePracticalSubs,
        practical_passed_count: isExpired ? 0 : practicalPassedCount,
        practical_total_count: practicalTotalCount,
        submitted_at: submittedAt,
        score_pct: scorePct,
        correct_count: isExpired ? 0 : correctCount,
        total_count: totalCount,
        passed,
        topic_breakdown: breakdown,
        status: isExpired ? 'expired' : 'submitted'
      })
      .eq('id', attempt.id)

    let issuedCertificate = null

    if (passed) {
      const { data: honor } = await db
        .from('honor_code_acceptances')
        .select('id, full_name_locked, agreed_public_verification')
        .eq('id', attempt.honor_code_id)
        .single()

      const { data: learningState } = await db
        .from('user_learning_state')
        .select('completed_lessons, challenge_progress')
        .eq('user_id', user.userId)
        .maybeSingle()

      const progress = computeCourseProgress(learningState, course.course_slug, course.total_sessions)
      const certCode = generateCertificateCode(course.course_slug)

      const { data: insertedCert, error: certErr } = await db
        .from('issued_certificates')
        .insert({
          certificate_code: certCode,
          user_id: user.userId,
          user_email: user.email,
          holder_name: honor?.full_name_locked || user.name || 'Student',
          course_slug: course.course_slug,
          course_title_ro: course.title_ro,
          course_title_en: course.title_en,
          tier: course.tier,
          hours_invested: course.estimated_hours,
          lessons_completed: progress.lessonsCompleted,
          labs_completed: progress.labsCompleted,
          practical_passed_count: practicalPassedCount,
          practical_total_count: practicalTotalCount,
          exam_score_pct: scorePct,
          skills_ro: course.skills_ro,
          skills_en: course.skills_en,
          disclaimer_ro: course.disclaimer_ro,
          disclaimer_en: course.disclaimer_en,
          honor_code_acceptance_id: honor?.id || null,
          attempt_id: attempt.id,
          is_public: honor?.agreed_public_verification !== false,
          status: 'valid'
        })
        .select('certificate_code, holder_name, course_slug, course_title_ro, course_title_en, tier, hours_invested, lessons_completed, labs_completed, practical_passed_count, practical_total_count, exam_score_pct, skills_ro, skills_en, disclaimer_ro, disclaimer_en, is_public, status, issued_at')
        .single()

      if (!certErr) {
        issuedCertificate = insertedCert
      }
    }

    const nextRetakeAt = !passed
      ? new Date(nowMs + course.retake_cooldown_hours * 60 * 60 * 1000).toISOString()
      : null

    return jsonResponse({
      passed,
      expired: isExpired,
      score_pct: scorePct,
      mcq_score_pct: mcqScorePct,
      correct_count: isExpired ? 0 : correctCount,
      total_count: totalCount,
      practical_passed_count: isExpired ? 0 : practicalPassedCount,
      practical_total_count: practicalTotalCount,
      min_practical_required: minPracticalRequired,
      practical_results: practicalResults,
      pass_threshold_pct: course.pass_threshold_pct,
      topic_breakdown: breakdown,
      next_retake_at: nextRetakeAt,
      certificate: issuedCertificate
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED'
    const status = msg.includes('TOKEN') || msg.includes('JWT') || msg.includes('UNAUTHORIZED') ? 401 : 500
    return jsonResponse({ error: msg }, status)
  }
})
