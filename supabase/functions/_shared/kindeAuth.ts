import { createRemoteJWKSet, jwtVerify } from 'https://deno.land/x/jose@v5.9.6/index.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

export const KINDE_ISSUER = Deno.env.get('KINDE_ISSUER') || 'https://qualiadeptlms.kinde.com'
const JWKS = createRemoteJWKSet(new URL(`${KINDE_ISSUER}/.well-known/jwks.json`))

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8'
    }
  })
}

export interface VerifiedKindeUser {
  userId: string
  email: string | null
  name: string | null
}

/**
 * Cryptographically verify the Kinde JWT (Access Token or ID Token) against Kinde's JWKS.
 * Never trusts any user_id supplied in request bodies.
 */
export async function verifyKindeBearer(req: Request): Promise<VerifiedKindeUser> {
  const authHeader = req.headers.get('authorization') || req.headers.get('Authorization') || ''
  const match = authHeader.match(/^Bearer\s+(.+)$/i)
  if (!match) {
    throw new Error('MISSING_AUTH_TOKEN')
  }

  const token = match[1].trim()
  let payload: Record<string, unknown>
  try {
    const verified = await jwtVerify(token, JWKS, {
      issuer: KINDE_ISSUER
    })
    payload = verified.payload as Record<string, unknown>
  } catch {
    throw new Error('INVALID_AUTH_TOKEN')
  }

  const sub = typeof payload.sub === 'string' ? payload.sub.trim() : ''
  if (!sub) {
    throw new Error('INVALID_TOKEN_SUBJECT')
  }

  const email = typeof payload.email === 'string' ? payload.email.trim() : null
  const given = typeof payload.given_name === 'string' ? payload.given_name.trim() : ''
  const family = typeof payload.family_name === 'string' ? payload.family_name.trim() : ''
  const fullName =
    (typeof payload.name === 'string' && payload.name.trim()) ||
    [given, family].filter(Boolean).join(' ') ||
    null

  return { userId: sub, email, name: fullName }
}

export function createServiceSupabase() {
  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !serviceKey) {
    throw new Error('MISSING_SUPABASE_SERVICE_ENV')
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Count completed lessons & labs for a given course from user_learning_state.
 */
export function computeCourseProgress(
  learningState: {
    completed_lessons?: Record<string, boolean>
    challenge_progress?: { central?: Record<string, unknown> }
  } | null,
  courseSlug: string,
  totalSessions: number
) {
  const completedLessonsMap = learningState?.completed_lessons || {}
  const lessonKeys = Object.keys(completedLessonsMap).filter(
    (k) => completedLessonsMap[k] === true && k.includes(`/sessions/`) && k.includes(`/${courseSlug}/`)
  )
  // Deduplicate RO/EN paths for the same session slug
  const uniqueSessions = new Set(
    lessonKeys.map((k) => k.replace(/^\/(ro|en)\//, '/').replace(/\.html$/, ''))
  )
  const lessonsCompleted = Math.min(uniqueSessions.size, totalSessions)
  const lessonsPct = totalSessions > 0 ? Math.round((lessonsCompleted / totalSessions) * 100) : 100

  const central = learningState?.challenge_progress?.central || {}
  let labsCompleted = 0
  const labSessionsSet = new Set<number>()
  for (const [key, val] of Object.entries(central)) {
    if (val === true || (typeof val === 'object' && val !== null && (val as { passed?: boolean }).passed === true)) {
      const lower = key.toLowerCase()
      let matched = false
      if (courseSlug === 'security-testing-owasp' && lower.includes('sec')) {
        matched = true
      } else if (courseSlug === 'python-for-testing' && lower.includes('py')) {
        matched = true
      } else if (courseSlug === 'linux-for-testing' && lower.includes('linux')) {
        matched = true
      } else if (courseSlug === 'java-kotlin-for-testing' && (lower.includes('java') || lower.includes('kotlin'))) {
        matched = true
      }
      if (matched) {
        labsCompleted++
        const sessMatch = lower.match(/(?:^|[-_])s(\d+)(?:[-_]|$)/)
        if (sessMatch) {
          labSessionsSet.add(Number(sessMatch[1]))
        }
      }
    }
  }

  const labSessionsCovered = Array.from(labSessionsSet).sort((a, b) => a - b)
  return {
    lessonsCompleted,
    lessonsPct,
    labsCompleted,
    labSessionsCovered,
    labSessionsCount: labSessionsCovered.length
  }
}
