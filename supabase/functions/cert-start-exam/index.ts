import {
  CORS_HEADERS,
  computeCourseProgress,
  createServiceSupabase,
  jsonResponse,
  sha256Hex,
  verifyKindeBearer
} from '../_shared/kindeAuth.ts'

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const randBytes = new Uint32Array(1)
    crypto.getRandomValues(randBytes)
    const j = randBytes[0] % (i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const user = await verifyKindeBearer(req)
    const body = await req.json().catch(() => ({}))
    const {
      course_slug,
      lang = 'ro',
      full_name_locked,
      agreed_honesty,
      agreed_public_verification = true,
      honor_code_version = 'v1.0'
    } = body

    if (!course_slug || typeof course_slug !== 'string') {
      return jsonResponse({ error: 'course_slug is required' }, 400)
    }
    if (agreed_honesty !== true) {
      return jsonResponse({ error: 'HONOR_CODE_REQUIRED' }, 400)
    }
    const cleanName = typeof full_name_locked === 'string' ? full_name_locked.trim() : ''
    if (cleanName.length < 3 || cleanName.length > 100) {
      return jsonResponse({ error: 'INVALID_FULL_NAME' }, 400)
    }

    const db = createServiceSupabase()

    const { data: course } = await db
      .from('certification_courses')
      .select('*')
      .eq('course_slug', course_slug)
      .maybeSingle()

    if (!course || !course.is_active) {
      return jsonResponse({ error: 'CERTIFICATION_NOT_ACTIVE' }, 404)
    }

    // Prevent issuing duplicate certificates
    const { data: existingCert } = await db
      .from('issued_certificates')
      .select('certificate_code')
      .eq('user_id', user.userId)
      .eq('course_slug', course_slug)
      .maybeSingle()

    if (existingCert) {
      return jsonResponse({ error: 'ALREADY_CERTIFIED', certificate_code: existingCert.certificate_code }, 409)
    }

    // Enforce prerequisites
    const { data: learningState } = await db
      .from('user_learning_state')
      .select('completed_lessons, challenge_progress')
      .eq('user_id', user.userId)
      .maybeSingle()

    const progress = computeCourseProgress(learningState, course_slug, course.total_sessions)
    const minLabSessions = course.min_lab_sessions || 0
    if (
      progress.lessonsPct < course.min_lessons_pct ||
      progress.labsCompleted < course.min_labs_count ||
      progress.labSessionsCount < minLabSessions
    ) {
      return jsonResponse({ error: 'PREREQUISITES_NOT_MET', progress }, 403)
    }

    // Enforce retake cooldown
    const { data: lastAttempt } = await db
      .from('certification_exam_attempts')
      .select('passed, submitted_at')
      .eq('user_id', user.userId)
      .eq('course_slug', course_slug)
      .in('status', ['submitted', 'expired'])
      .order('started_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (lastAttempt && !lastAttempt.passed && lastAttempt.submitted_at) {
      const unlockTs =
        new Date(lastAttempt.submitted_at).getTime() +
        course.retake_cooldown_hours * 60 * 60 * 1000
      if (unlockTs > Date.now()) {
        return jsonResponse({ error: 'COOLDOWN_ACTIVE', cooldownUntil: new Date(unlockTs).toISOString() }, 429)
      }
    }

    // Record Honor Code & GDPR consent
    const uaHash = await sha256Hex(req.headers.get('user-agent') || 'unknown')
    const { data: honorRecord, error: honorErr } = await db
      .from('honor_code_acceptances')
      .insert({
        user_id: user.userId,
        user_email: user.email,
        full_name_locked: cleanName,
        course_slug,
        honor_code_version,
        agreed_honesty: true,
        agreed_public_verification: Boolean(agreed_public_verification),
        user_agent_hash: uaHash
      })
      .select('id')
      .single()

    if (honorErr || !honorRecord) {
      return jsonResponse({ error: 'FAILED_TO_RECORD_HONOR_CODE' }, 500)
    }

    // Fetch private question bank (service_role only) and sample randomly
    const { data: allQuestions, error: qErr } = await db
      .from('certification_questions')
      .select('id, module_tag, question_ro, question_en, options_ro, options_en, correct_option_index')
      .eq('course_slug', course_slug)
      .eq('is_active', true)

    if (qErr || !allQuestions || allQuestions.length === 0) {
      return jsonResponse({ error: 'QUESTION_BANK_EMPTY' }, 500)
    }

    const picked = shuffleArray(allQuestions).slice(
      0,
      Math.min(course.exam_question_count, allQuestions.length)
    )

    const useEn = lang === 'en'
    const questionsSnapshot: Array<{
      id: string
      module_tag: string
      option_order: number[]
      correct_shuffled_index: number
    }> = []

    const clientQuestions = picked.map((q) => {
      const rawOptions: string[] = useEn ? q.options_en : q.options_ro
      const indices = rawOptions.map((_, idx) => idx)
      const shuffledIndices = shuffleArray(indices)
      const correctShuffledIndex = shuffledIndices.indexOf(q.correct_option_index)

      questionsSnapshot.push({
        id: q.id,
        module_tag: q.module_tag,
        option_order: shuffledIndices,
        correct_shuffled_index: correctShuffledIndex
      })

      return {
        id: q.id,
        module_tag: q.module_tag,
        text: useEn ? q.question_en : q.question_ro,
        options: shuffledIndices.map((origIdx) => rawOptions[origIdx])
      }
    })

    // Fetch private practical challenges (service_role only) and sample randomly
    const { data: allPractical } = await db
      .from('certification_practical_challenges')
      .select('id, module_tag, challenge_type, title_ro, title_en, prompt_ro, prompt_en, context_snippet, starter_input, validator_rules')
      .eq('course_slug', course_slug)
      .eq('is_active', true)

    const practicalCount = Math.min(course.practical_challenge_count || 0, (allPractical || []).length)
    const pickedPractical = practicalCount > 0 ? shuffleArray(allPractical || []).slice(0, practicalCount) : []

    const practicalSnapshot = pickedPractical.map((p) => ({
      id: p.id,
      module_tag: p.module_tag,
      challenge_type: p.challenge_type,
      validator_rules: p.validator_rules
    }))

    const clientPractical = pickedPractical.map((p) => ({
      id: p.id,
      module_tag: p.module_tag,
      challenge_type: p.challenge_type,
      title: useEn ? p.title_en : p.title_ro,
      prompt: useEn ? p.prompt_en : p.prompt_ro,
      context_snippet: p.context_snippet,
      starter_input: p.starter_input
    }))

    const expiresAt = new Date(Date.now() + course.time_limit_minutes * 60 * 1000).toISOString()

    const { data: attempt, error: attemptErr } = await db
      .from('certification_exam_attempts')
      .insert({
        user_id: user.userId,
        course_slug,
        honor_code_id: honorRecord.id,
        lang: useEn ? 'en' : 'ro',
        questions_snapshot: questionsSnapshot,
        practical_snapshot: practicalSnapshot,
        practical_total_count: clientPractical.length,
        expires_at: expiresAt,
        total_count: clientQuestions.length,
        status: 'in_progress'
      })
      .select('id, started_at, expires_at')
      .single()

    if (attemptErr || !attempt) {
      return jsonResponse({ error: 'FAILED_TO_CREATE_ATTEMPT' }, 500)
    }

    return jsonResponse({
      attempt_id: attempt.id,
      started_at: attempt.started_at,
      expires_at: attempt.expires_at,
      time_limit_minutes: course.time_limit_minutes,
      pass_threshold_pct: course.pass_threshold_pct,
      min_practical_passed: course.min_practical_passed || 0,
      questions: clientQuestions,
      practical_challenges: clientPractical
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED'
    const status = msg.includes('TOKEN') || msg.includes('JWT') || msg.includes('UNAUTHORIZED') ? 401 : 500
    return jsonResponse({ error: msg }, status)
  }
})
