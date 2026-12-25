import { SUPABASE_CONFIG } from './supabase.mjs'
import { LINKEDIN_ORGANIZATION_ID } from './supportConfig.mjs'

export const SITE_ORIGIN = 'https://qualiadept.eu'
export const HONOR_CODE_VERSION = 'v1.0'

export function getFunctionsBaseUrl() {
  const base = (SUPABASE_CONFIG.url || '').replace(/\/+$/, '')
  return `${base}/functions/v1`
}

export async function getKindeBearerToken() {
  if (typeof window === 'undefined') return null
  if (typeof window.__qualiadeptGetAuthToken === 'function') {
    try {
      return await window.__qualiadeptGetAuthToken()
    } catch {
      return null
    }
  }
  return null
}

export function validateHonorCodeInput({ fullName, agreedHonesty }) {
  const cleanName = typeof fullName === 'string' ? fullName.trim() : ''
  if (cleanName.length < 3) {
    return { valid: false, error: 'INVALID_FULL_NAME' }
  }
  if (cleanName.length > 100) {
    return { valid: false, error: 'INVALID_FULL_NAME' }
  }
  if (agreedHonesty !== true) {
    return { valid: false, error: 'HONOR_CODE_REQUIRED' }
  }
  return { valid: true, cleanName }
}

export function buildVerifyUrl(certificateCode, lang = 'ro', origin = SITE_ORIGIN) {
  const locale = lang === 'en' ? 'en' : 'ro'
  const cleanCode = encodeURIComponent(String(certificateCode || '').trim().toUpperCase())
  return `${origin.replace(/\/+$/, '')}/${locale}/verify.html?id=${cleanCode}`
}

export function buildLinkedInCertUrl(cert, lang = 'ro') {
  if (!cert || !cert.certificate_code) return ''
  const issuedDate = cert.issued_at ? new Date(cert.issued_at) : new Date()
  const title = lang === 'en' ? (cert.course_title_en || cert.course_title_ro) : (cert.course_title_ro || cert.course_title_en)
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: title,
    organizationName: 'QualiAdept',
    // The company page id makes LinkedIn show the QualiAdept logo and link the page on the profile
    organizationId: LINKEDIN_ORGANIZATION_ID,
    issueYear: String(issuedDate.getUTCFullYear()),
    issueMonth: String(issuedDate.getUTCMonth() + 1),
    certId: cert.certificate_code,
    certUrl: buildVerifyUrl(cert.certificate_code, lang)
  })
  return `https://www.linkedin.com/profile/add?${params.toString()}`
}

async function invokeCertFunction(fnName, { method = 'POST', body = null, requireAuth = true, query = '' } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_CONFIG.anonKey
  }

  if (requireAuth) {
    const token = await getKindeBearerToken()
    if (!token) {
      throw new Error('AUTH_REQUIRED')
    }
    headers.Authorization = `Bearer ${token}`
  }

  const url = `${getFunctionsBaseUrl()}/${fnName}${query}`
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `HTTP_${res.status}`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export function checkCertificationEligibility(courseSlug) {
  return invokeCertFunction('cert-eligibility', {
    method: 'POST',
    body: { course_slug: courseSlug },
    requireAuth: true
  })
}

export function startCertificationExam({
  courseSlug,
  lang = 'ro',
  fullName,
  agreedHonesty,
  agreedPublicVerification = true
}) {
  const check = validateHonorCodeInput({ fullName, agreedHonesty })
  if (!check.valid) {
    return Promise.reject(new Error(check.error))
  }
  return invokeCertFunction('cert-start-exam', {
    method: 'POST',
    body: {
      course_slug: courseSlug,
      lang,
      full_name_locked: check.cleanName,
      agreed_honesty: true,
      agreed_public_verification: Boolean(agreedPublicVerification),
      honor_code_version: HONOR_CODE_VERSION
    },
    requireAuth: true
  })
}

export function submitCertificationExam({ attemptId, answers, practicalSubmissions = {} }) {
  return invokeCertFunction('cert-submit-exam', {
    method: 'POST',
    body: {
      attempt_id: attemptId,
      answers,
      practical_submissions: practicalSubmissions
    },
    requireAuth: true
  })
}

export function verifyCertificateById(certificateCode) {
  const clean = encodeURIComponent(String(certificateCode || '').trim().toUpperCase())
  return invokeCertFunction('cert-verify', {
    method: 'GET',
    query: `?id=${clean}`,
    requireAuth: false
  })
}

export function updateCertificateVisibility({ certificateCode, isPublic }) {
  return invokeCertFunction('cert-visibility', {
    method: 'POST',
    body: {
      certificate_code: certificateCode,
      is_public: Boolean(isPublic)
    },
    requireAuth: true
  })
}

export function listMyCertificates() {
  return invokeCertFunction('cert-visibility', {
    method: 'GET',
    requireAuth: true
  })
}
