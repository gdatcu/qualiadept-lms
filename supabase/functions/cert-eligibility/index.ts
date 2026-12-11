import {
  CORS_HEADERS,
  computeCourseProgress,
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
    const { course_slug } = await req.json().catch(() => ({}))
    if (!course_slug || typeof course_slug !== 'string') {
      return jsonResponse({ error: 'course_slug is required' }, 400)
    }

    const db = createServiceSupabase()

    const { data: course, error: courseErr } = await db
      .from('certification_courses')
      .select('*')
      .eq('course_slug', course_slug)
      .maybeSingle()

    if (courseErr || !course) {
      return jsonResponse({ error: 'Course certification not found' }, 404)
    }

    // Check existing issued certificate
    const { data: existingCert } = await db
      .from('issued_certificates')
      .select('certificate_code, holder_name, course_slug, course_title_ro, course_title_en, tier, hours_invested, lessons_completed, labs_completed, practical_passed_count, practical_total_count, exam_score_pct, skills_ro, skills_en, disclaimer_ro, disclaimer_en, is_public, status, issued_at')
      .eq('user_id', user.userId)
      .eq('course_slug', course_slug)
      .maybeSingle()

    // Read cloud progress from user_learning_state
    const { data: learningState } = await db
      .from('user_learning_state')
      .select('completed_lessons, challenge_progress')
      .eq('user_id', user.userId)
      .maybeSingle()

    const progress = computeCourseProgress(learningState, course_slug, course.total_sessions)

    // Check cooldown from most recent failed submitted attempt
    const { data: lastAttempt } = await db
      .from('certification_exam_attempts')
      .select('id, passed, submitted_at, score_pct, status')
      .eq('user_id', user.userId)
      .eq('course_slug', course_slug)
      .in('status', ['submitted', 'expired'])
      .order('started_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    let cooldownUntil: string | null = null
    if (lastAttempt && !lastAttempt.passed && lastAttempt.submitted_at) {
      const unlockTs =
        new Date(lastAttempt.submitted_at).getTime() +
        course.retake_cooldown_hours * 60 * 60 * 1000
      if (unlockTs > Date.now()) {
        cooldownUntil = new Date(unlockTs).toISOString()
      }
    }

    const meetsLessons = progress.lessonsPct >= course.min_lessons_pct
    const meetsLabs = progress.labsCompleted >= course.min_labs_count
    const minLabSessions = course.min_lab_sessions || 0
    const meetsLabSessions = progress.labSessionsCount >= minLabSessions
    const eligible = Boolean(
      course.is_active && !existingCert && meetsLessons && meetsLabs && meetsLabSessions && !cooldownUntil
    )

    return jsonResponse({
      eligible,
      course,
      progress: {
        ...progress,
        totalSessions: course.total_sessions,
        minLessonsPct: course.min_lessons_pct,
        minLabsCount: course.min_labs_count,
        minLabSessions,
        meetsLessons,
        meetsLabs,
        meetsLabSessions
      },
      cooldownUntil,
      existingCertificate: existingCert || null,
      user: {
        name: user.name,
        email: user.email
      }
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED'
    const status = msg.includes('TOKEN') || msg.includes('JWT') || msg.includes('UNAUTHORIZED') ? 401 : 500
    return jsonResponse({ error: msg }, status)
  }
})
