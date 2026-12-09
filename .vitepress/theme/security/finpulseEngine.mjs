/**
 * QualiAdept LMS — In-Browser FinPulse Security Lab Engine
 *
 * Deterministic, zero-dependency client-side HTTP/API simulator mirroring the
 * FinPulse OWASP Top 10 course lab (vulnerable vs. secure modes, 4 test accounts,
 * JWT tampering, BOLA/BFLA, header/CORS forensics, injection/XSS/SSRF/audit labs).
 *
 * Safety guarantees:
 * - No dynamic code evaluation or direct DOM mutation.
 * - Live local target mode is strictly restricted to http://localhost:3000 and :3001.
 */

export const FINPULSE_ACCOUNTS = [
  {
    key: 'anon',
    label: 'Anonymous',
    email: null,
    password: null,
    id: null,
    role: 'anonymous',
    org: null,
    orgId: null
  },
  {
    key: 'alice',
    label: 'Alice (Alpha · Analyst)',
    email: 'alice@alpha.finpulse.test',
    password: 'Alpha#2026',
    id: 1001,
    role: 'analyst',
    org: 'alpha',
    orgId: 1,
    cnp: '2920415400123',
    iban: 'RO49AAAA1B31007593840000',
    weakHash: 'e10adc3949ba59abbe56e057f20f883e',
    strongHash: '$argon2id$v=19$m=65536,t=3,p=1$alphaSalt$9xK3...masked'
  },
  {
    key: 'vera',
    label: 'Vera (Alpha · Viewer)',
    email: 'vera@alpha.finpulse.test',
    password: 'Viewer#2026',
    id: 1002,
    role: 'viewer',
    org: 'alpha',
    orgId: 1,
    cnp: '2950821400456',
    iban: 'RO12AAAA1B31007593841111',
    weakHash: '5f4dcc3b5aa765d61d8327deb882cf99',
    strongHash: '$argon2id$v=19$m=65536,t=3,p=1$veraSalt$7mP2...masked'
  },
  {
    key: 'admin',
    label: 'Admin (Alpha · Admin)',
    email: 'admin@alpha.finpulse.test',
    password: 'Admin#2026',
    id: 1003,
    role: 'admin',
    org: 'alpha',
    orgId: 1,
    cnp: '1880102400789',
    iban: 'RO88AAAA1B31007593849999',
    weakHash: '21232f297a57a5a743894a0e4a801fc3',
    strongHash: '$argon2id$v=19$m=65536,t=3,p=1$adminSalt$4qR8...masked'
  },
  {
    key: 'bob',
    label: 'Bob (Beta · Analyst)',
    email: 'bob@beta.finpulse.test',
    password: 'Beta#2026',
    id: 2001,
    role: 'analyst',
    org: 'beta',
    orgId: 2,
    cnp: '1900511400321',
    iban: 'RO77BBBB1B31007593842222',
    weakHash: '098f6bcd4621d373cade4e832627b4f6',
    strongHash: '$argon2id$v=19$m=65536,t=3,p=1$betaSalt$2wZ9...masked'
  }
]

const DEMO_JWT_SECRET = 'finpulse-lab-dev-secret-2026'
const ALLOWED_LOCAL_ORIGINS = new Set(['http://localhost:3000', 'http://localhost:3001'])

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(b64) {
  const normalized = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

/**
 * Deterministic lightweight HMAC-like lab signature (not for production crypto,
 * purely for deterministic offline educational JWT verification in FinPulse lab).
 */
function computeLabSignature(signingInput, secret = DEMO_JWT_SECRET) {
  let h1 = 0x811c9dc5
  let h2 = 0x1000193
  const input = `${signingInput}.${secret}`
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0
  }
  return toBase64Url(`fp_sig_${h1.toString(16)}_${h2.toString(16)}`)
}

export function signDemoJwt(account, overrides = {}) {
  const header = { alg: overrides.alg || 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    sub: String(account.id),
    email: account.email,
    role: account.role,
    org: account.org,
    orgId: account.orgId,
    iat: now,
    exp: now + 3600,
    jti: `fp-${account.key}-${now % 100000}`,
    ...overrides.payload
  }
  const encHeader = toBase64Url(JSON.stringify(header))
  const encPayload = toBase64Url(JSON.stringify(payload))
  const sig = header.alg === 'none' ? '' : computeLabSignature(`${encHeader}.${encPayload}`)
  return `${encHeader}.${encPayload}.${sig}`
}

export function decodeDemoJwt(token) {
  if (!token || typeof token !== 'string') {
    return { validFormat: false, error: 'Missing token' }
  }
  const clean = token.replace(/^Bearer\s+/i, '').trim()
  const parts = clean.split('.')
  if (parts.length !== 3) {
    return { validFormat: false, error: 'JWT must have 3 dot-separated segments' }
  }
  try {
    const header = JSON.parse(fromBase64Url(parts[0]))
    const payload = JSON.parse(fromBase64Url(parts[1]))
    const expectedSig = computeLabSignature(`${parts[0]}.${parts[1]}`)
    const signatureValid = header.alg === 'HS256' && parts[2] === expectedSig
    return {
      validFormat: true,
      raw: clean,
      header,
      payload,
      signature: parts[2],
      signatureValid
    }
  } catch (e) {
    return { validFormat: false, error: 'Invalid Base64URL or JSON in JWT' }
  }
}

export function buildTamperedJwt(headerObj, payloadObj, { preserveSignature = '' } = {}) {
  const encHeader = toBase64Url(JSON.stringify(headerObj))
  const encPayload = toBase64Url(JSON.stringify(payloadObj))
  const sig = headerObj?.alg === 'none' ? '' : preserveSignature
  return `${encHeader}.${encPayload}.${sig}`
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function maskPii(value, visibleEnd = 4) {
  const str = String(value || '')
  if (str.length <= visibleEnd) return '****'
  return '*'.repeat(str.length - visibleEnd) + str.slice(-visibleEnd)
}

function normalizeHeaders(headers = {}) {
  const out = {}
  for (const [k, v] of Object.entries(headers || {})) {
    if (k && v !== undefined && v !== null && String(v).trim() !== '') {
      out[k.toLowerCase()] = String(v).trim()
    }
  }
  return out
}

function parseUrlPathAndQuery(rawPath = '/') {
  let clean = String(rawPath || '/').trim()
  if (/^https?:\/\//i.test(clean)) {
    try {
      const u = new URL(clean)
      clean = `${u.pathname}${u.search}`
    } catch (_) {
      clean = '/'
    }
  }
  if (!clean.startsWith('/')) clean = '/' + clean
  const [pathname, queryString = ''] = clean.split('?')
  const params = new URLSearchParams(queryString)
  return { pathname, queryString, params, fullPath: clean }
}

/**
 * Parses a curl command (matching course handout examples) into a structured request.
 */
export function parseCurlCommand(cmd = '') {
  const trimmed = String(cmd || '').trim().replace(/^qa@finpulse-lab:~\$\s*/, '')
  if (!trimmed) {
    return { error: 'Empty command' }
  }

  // Tokenize respecting single and double quotes
  const tokens = []
  let current = ''
  let quote = null
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < trimmed.length) {
        current += trimmed[++i]
      } else if (ch === quote) {
        quote = null
      } else {
        current += ch
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current)
        current = ''
      }
    } else if (ch === '\\' && trimmed[i + 1] === '\n') {
      i++
    } else {
      current += ch
    }
  }
  if (current) tokens.push(current)

  if (tokens[0] !== 'curl') {
    return { error: 'Command must start with "curl" (e.g. curl -s http://localhost:3000/__lab/info)' }
  }

  let method = null
  const headers = {}
  let body = ''
  let url = ''
  const queryExtras = []

  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i]
    if (t === '-X' || t === '--request') {
      method = (tokens[++i] || 'GET').toUpperCase()
    } else if (t === '-I' || t === '--head') {
      method = 'HEAD'
    } else if (t === '-H' || t === '--header') {
      const h = tokens[++i] || ''
      const idx = h.indexOf(':')
      if (idx > 0) {
        headers[h.slice(0, idx).trim()] = h.slice(idx + 1).trim()
      }
    } else if (t === '-d' || t === '--data' || t === '--data-raw') {
      body = tokens[++i] || ''
      if (!method) method = 'POST'
    } else if (t === '--data-urlencode') {
      const pair = tokens[++i] || ''
      queryExtras.push(pair)
    } else if (t === '-s' || t === '-i' || t === '-v' || t === '-sI' || t === '-si' || t === '-G') {
      if (t.includes('I')) method = 'HEAD'
    } else if (t === '-w' || t === '-o') {
      i++ // skip format/output arg
    } else if (!t.startsWith('-') && !url) {
      url = t
    }
  }

  if (!url) {
    return { error: 'Missing target URL in curl command' }
  }

  let modeFromPort = null
  if (/localhost:3001/i.test(url)) modeFromPort = 'secure'
  else if (/localhost:3000/i.test(url)) modeFromPort = 'vulnerable'

  let finalPath = url
  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url)
      finalPath = `${parsed.pathname}${parsed.search}`
    } catch (_) {
      return { error: `Invalid URL: ${url}` }
    }
  }

  if (queryExtras.length > 0) {
    const sep = finalPath.includes('?') ? '&' : '?'
    const encoded = queryExtras
      .map((p) => {
        const eq = p.indexOf('=')
        if (eq === -1) return encodeURIComponent(p)
        return `${encodeURIComponent(p.slice(0, eq))}=${encodeURIComponent(p.slice(eq + 1))}`
      })
      .join('&')
    finalPath += sep + encoded
  }

  return {
    method: method || 'GET',
    path: finalPath || '/',
    headers,
    body,
    modeFromPort
  }
}

/**
 * Formats a structured request as a copyable curl command.
 */
export function formatCurlCommand({ method = 'GET', path = '/', headers = {}, body = '', mode = 'vulnerable' }) {
  const port = mode === 'secure' ? 3001 : 3000
  const cleanPath = path.startsWith('/') ? path : '/' + path
  const parts = ['curl -s -i']
  if (method && method.toUpperCase() !== 'GET') {
    parts.push(`-X ${method.toUpperCase()}`)
  }
  for (const [k, v] of Object.entries(headers || {})) {
    if (k && v) {
      parts.push(`-H "${k}: ${v}"`)
    }
  }
  if (body && String(body).trim()) {
    parts.push(`-d '${String(body).replace(/'/g, "'\\''")}'`)
  }
  parts.push(`"http://localhost:${port}${cleanPath}"`)
  return parts.join(' ')
}

function buildInitialState() {
  return {
    failedLoginsByEmail: {},
    balances: {
      1001: 1500,
      1002: 500,
      1003: 9000,
      2001: 2400
    },
    reports: [
      {
        id: 1043401,
        orgId: 1,
        org: 'alpha',
        ownerId: 1001,
        title: 'Q4 Alpha Revenue Reconciliation',
        status: 'approved',
        totalEur: 482150,
        confidentialNote: 'Alpha internal audit: margin 24.3%'
      },
      {
        id: 1043499,
        orgId: 1,
        org: 'alpha',
        ownerId: 1003,
        title: 'Alpha Executive Board Forecast (Restricted)',
        status: 'restricted',
        totalEur: 1290000,
        confidentialNote: 'M&A target valuation: Project Orion'
      },
      {
        id: 2088101,
        orgId: 2,
        org: 'beta',
        ownerId: 2001,
        title: 'Beta Corp Payroll & Tax Export',
        status: 'confidential',
        totalEur: 815400,
        confidentialNote: 'BETA-SECRET-FLAG{cross-tenant-bola-confirmed}'
      }
    ],
    transactions: [
      { id: 1, orgId: 1, merchant: 'Stripe EU', status: 'completed', amount: 1250, secretMemo: 'Normal invoice #101' },
      { id: 2, orgId: 1, merchant: 'AWS EMEA', status: 'completed', amount: 3420, secretMemo: 'Cloud cluster prod' },
      { id: 3, orgId: 1, merchant: 'Cloudflare', status: 'pending', amount: 420, secretMemo: 'WAF enterprise' },
      { id: 4, orgId: 2, merchant: 'Beta Payroll', status: 'completed', amount: 19500, secretMemo: 'SQLI-FLAG{beta-tenant-row-leaked}' },
      { id: 5, orgId: 2, merchant: 'Beta Treasury', status: 'internal', amount: 75000, secretMemo: 'SQLI-FLAG{union-extraction-verified}' }
    ],
    comments: {
      1043401: [
        { id: 1, author: 'alice@alpha.finpulse.test', text: 'Verified Q4 totals against ledger.' }
      ]
    },
    auditLogs: [
      {
        ts: '2026-12-09T09:00:00Z',
        event: 'LAB_BOOT',
        severity: 'INFO',
        message: 'FinPulse in-browser simulator ready'
      }
    ]
  }
}

/**
 * Creates an isolated in-browser FinPulse lab session.
 */
export function createFinPulseSession() {
  let state = buildInitialState()
  const history = []

  function reset() {
    state = buildInitialState()
    history.length = 0
  }

  function addAuditLog(entry) {
    state.auditLogs.push({
      ts: new Date().toISOString(),
      ...entry
    })
    if (state.auditLogs.length > 50) {
      state.auditLogs.shift()
    }
  }

  function authenticate(normHeaders, mode) {
    const authHeader = normHeaders['authorization'] || ''
    if (!authHeader) return { authenticated: false, user: null, error: null }
    const decoded = decodeDemoJwt(authHeader)
    if (!decoded.validFormat) {
      return { authenticated: false, user: null, error: 'Malformed JWT' }
    }

    if (mode === 'secure') {
      if (decoded.header.alg !== 'HS256' || !decoded.signatureValid) {
        return { authenticated: false, user: null, error: 'Invalid JWT signature or disallowed alg' }
      }
      if (decoded.payload.exp && decoded.payload.exp < Math.floor(Date.now() / 1000)) {
        return { authenticated: false, user: null, error: 'Token expired' }
      }
    } else {
      // Vulnerable mode accepts alg: "none" OR unverified payload tampering
      if (decoded.header.alg !== 'none' && !decoded.signatureValid) {
        // Still allow tampered payload if user explicitly forged alg:none or kept HS256 in weak lab
        const allowWeak = decoded.header.alg === 'none' || decoded.signature === ''
        if (!allowWeak) {
          return { authenticated: false, user: null, error: 'Invalid signature (hint: try alg: "none" in vulnerable mode)' }
        }
      }
    }

    return {
      authenticated: true,
      user: {
        id: Number(decoded.payload.sub),
        email: decoded.payload.email,
        role: decoded.payload.role,
        org: decoded.payload.org,
        orgId: Number(decoded.payload.orgId)
      },
      decoded,
      error: null
    }
  }

  function baseHeaders(mode, reqHeaders) {
    const headers = {
      'content-type': 'application/json; charset=utf-8',
      'x-finpulse-mode': mode
    }
    const origin = reqHeaders['origin']

    if (mode === 'secure') {
      headers['content-security-policy'] = "default-src 'self'; script-src 'self' 'nonce-fp2026'; frame-ancestors 'none'"
      headers['strict-transport-security'] = 'max-age=31536000; includeSubDomains'
      headers['x-frame-options'] = 'DENY'
      headers['x-content-type-options'] = 'nosniff'
      headers['referrer-policy'] = 'no-referrer'
      if (origin && origin === 'http://localhost:3001') {
        headers['access-control-allow-origin'] = origin
      }
    } else {
      headers['x-powered-by'] = 'Express 4.17.1 (FinPulse-Dev)'
      if (origin) {
        // Vulnerable CORS: reflects arbitrary Origin with credentials
        headers['access-control-allow-origin'] = origin
        headers['access-control-allow-credentials'] = 'true'
      }
    }
    return headers
  }

  function sendRequest({ method = 'GET', path = '/', headers = {}, body = '', mode = 'vulnerable' } = {}) {
    const start = performance.now ? performance.now() : Date.now()
    const upperMethod = String(method || 'GET').toUpperCase()
    const safeMode = mode === 'secure' ? 'secure' : 'vulnerable'
    const normHeaders = normalizeHeaders(headers)
    const { pathname, params, fullPath } = parseUrlPathAndQuery(path)
    const resHeaders = baseHeaders(safeMode, normHeaders)
    const auth = authenticate(normHeaders, safeMode)

    let parsedBody = null
    if (body && typeof body === 'string' && body.trim()) {
      try {
        parsedBody = JSON.parse(body)
      } catch (_) {
        parsedBody = body
      }
    } else if (body && typeof body === 'object') {
      parsedBody = body
    }

    let status = 404
    let resBody = { error: 'Route not found', path: pathname }

    // --- ROUTE 1: /__lab/info (S1 Recon) ---
    if (pathname === '/__lab/info' && (upperMethod === 'GET' || upperMethod === 'HEAD')) {
      status = 200
      resBody =
        safeMode === 'vulnerable'
          ? {
              app: 'FinPulse',
              mode: 'vulnerable',
              version: '1.4.2-debug',
              debugEndpoints: ['/.env', '/actuator/env', '/api/v1/admin/password-audit'],
              orgs: ['alpha', 'beta']
            }
          : {
              app: 'FinPulse',
              mode: 'secure',
              status: 'ok'
            }
    }

    // --- ROUTE 2: / or /login (S1/S2 Headers) ---
    else if ((pathname === '/' || pathname === '/login') && (upperMethod === 'GET' || upperMethod === 'HEAD')) {
      status = 200
      resHeaders['content-type'] = 'text/html; charset=utf-8'
      resBody =
        safeMode === 'vulnerable'
          ? '<!doctype html><html><head><title>FinPulse Portal (Dev)</title></head><body><h1>FinPulse</h1><p>Mode: vulnerable</p></body></html>'
          : '<!doctype html><html><head><title>FinPulse Portal</title></head><body><h1>FinPulse</h1></body></html>'
    }

    // --- ROUTE 3: /.env and /actuator/env (S2 Misconfiguration) ---
    else if ((pathname === '/.env' || pathname === '/actuator/env') && upperMethod === 'GET') {
      if (safeMode === 'vulnerable') {
        status = 200
        if (pathname === '/.env') {
          resHeaders['content-type'] = 'text/plain; charset=utf-8'
          resBody =
            'FINPULSE_MODE=vulnerable\nJWT_SECRET=finpulse-lab-dev-secret-2026\nDB_URL=postgres://finpulse:fake_lab_pass@db:5432/finpulse\nSTRIPE_KEY=sk_test_FAKE_LAB_KEY_999'
        } else {
          resBody = {
            activeProfiles: ['dev-vulnerable'],
            propertySources: [
              { name: 'env', properties: { JWT_SECRET: 'finpulse-lab-dev-secret-2026', DEBUG: 'true' } }
            ]
          }
        }
      } else {
        status = 404
        resBody = { error: 'Not Found' }
      }
    }

    // --- ROUTE 4: POST /api/v1/auth/login (S3 Auth, Rate Limit, Cookies, JWT) ---
    else if (pathname === '/api/v1/auth/login' && upperMethod === 'POST') {
      const email = String(parsedBody?.email || '').toLowerCase().trim()
      const password = String(parsedBody?.password || '')
      const account = FINPULSE_ACCOUNTS.find((a) => a.email === email)

      const attempts = (state.failedLoginsByEmail[email] || 0)
      if (safeMode === 'secure' && attempts >= 3) {
        status = 429
        resHeaders['retry-after'] = '60'
        resBody = { error: 'Too many failed login attempts. Try again in 60 seconds.' }
        addAuditLog({ event: 'AUTH_RATE_LIMITED', severity: 'WARN', email: maskPii(email, 12) })
      } else if (!account || account.password !== password) {
        state.failedLoginsByEmail[email] = attempts + 1
        status = 401
        resBody =
          safeMode === 'vulnerable'
            ? {
                error: account ? 'Invalid password for existing account' : 'No account found with that email',
                attempts: state.failedLoginsByEmail[email]
              }
            : { error: 'Invalid credentials' }
        addAuditLog(
          safeMode === 'vulnerable'
            ? { event: 'AUTH_FAIL', severity: 'INFO', email, rawPassword: password }
            : { event: 'AUTH_FAIL', severity: 'WARN', actor: maskPii(email, 12), attempts: state.failedLoginsByEmail[email] }
        )
      } else {
        state.failedLoginsByEmail[email] = 0
        const token = signDemoJwt(account)
        status = 200
        resHeaders['set-cookie'] =
          safeMode === 'secure'
            ? `fp_session=sess_${account.key}_ok; Path=/; HttpOnly; Secure; SameSite=Strict`
            : `fp_session=sess_${account.key}_weak; Path=/`
        resBody = {
          token,
          user: { id: account.id, email: account.email, role: account.role, org: account.org }
        }
        addAuditLog({ event: 'AUTH_SUCCESS', severity: 'INFO', userId: account.id, role: account.role })
      }
    }

    // --- ROUTE 5: /api/v1/profile (S4 Profile & Mass Assignment) ---
    else if (pathname === '/api/v1/profile') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else if (upperMethod === 'GET') {
        status = 200
        resBody = { user: auth.user }
      } else if (upperMethod === 'PATCH' || upperMethod === 'PUT') {
        if (safeMode === 'vulnerable') {
          status = 200
          const updated = { ...auth.user, ...(typeof parsedBody === 'object' ? parsedBody : {}) }
          resBody = { updated: true, user: updated, warning: 'Mass assignment accepted role/orgId directly from body' }
        } else {
          status = 200
          const allowed = { displayName: parsedBody?.displayName || auth.user.email }
          resBody = { updated: true, user: { ...auth.user, ...allowed }, ignoredRestrictedFields: ['role', 'orgId', 'org'] }
        }
      }
    }

    // --- ROUTE 6: /api/v1/reports & /api/v1/reports/:id (S4 BOLA / Multi-Tenant) ---
    else if (pathname === '/api/v1/reports' && upperMethod === 'GET') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        status = 200
        resBody = {
          org: auth.user.org,
          reports: state.reports.filter((r) => r.orgId === auth.user.orgId)
        }
      }
    } else if (/^\/api\/v1\/reports\/(\d+)$/.test(pathname) && upperMethod === 'GET') {
      const reportId = Number(pathname.match(/^\/api\/v1\/reports\/(\d+)$/)[1])
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        const report = state.reports.find((r) => r.id === reportId)
        if (!report) {
          status = 404
          resBody = { error: 'Report not found' }
        } else if (safeMode === 'secure' && report.orgId !== auth.user.orgId) {
          status = 403
          resBody = { error: 'Forbidden: report belongs to another tenant' }
          addAuditLog({ event: 'BOLA_BLOCKED', severity: 'HIGH', userId: auth.user.id, targetReportId: reportId })
        } else {
          status = 200
          resBody = report
          if (report.orgId !== auth.user.orgId) {
            addAuditLog({ event: 'BOLA_CROSS_TENANT_READ', severity: 'CRITICAL', userId: auth.user.id, targetReportId: reportId })
          }
        }
      }
    }

    // --- ROUTE 7: /api/v1/reports/:id/comments (S6 Stored XSS) ---
    else if (/^\/api\/v1\/reports\/(\d+)\/comments$/.test(pathname)) {
      const reportId = Number(pathname.match(/^\/api\/v1\/reports\/(\d+)\/comments$/)[1])
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else if (upperMethod === 'GET') {
        status = 200
        resBody = { reportId, comments: state.comments[reportId] || [] }
      } else if (upperMethod === 'POST') {
        const rawText = String(parsedBody?.text || parsedBody?.comment || '')
        const storedText = safeMode === 'secure' ? escapeHtml(rawText) : rawText
        if (!state.comments[reportId]) state.comments[reportId] = []
        const comment = {
          id: state.comments[reportId].length + 1,
          author: auth.user.email,
          text: storedText,
          xssSanitized: safeMode === 'secure'
        }
        state.comments[reportId].push(comment)
        status = 201
        resBody = { created: true, comment }
      }
    }

    // --- ROUTE 8: /api/v1/transactions (S5 SQLi) ---
    else if (pathname === '/api/v1/transactions' && upperMethod === 'GET') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        const search = params.get('search') || ''
        const statusFilter = params.get('status') || ''

        if (safeMode === 'vulnerable') {
          const sqliErrorPattern = /(^'|[^']'[^']*$)/
          const sqliTautology = /'\s*or\s+['"]?1['"]?\s*=\s*['"]?1|union\s+select/i

          if (sqliTautology.test(search) || sqliTautology.test(statusFilter)) {
            status = 200
            resBody = {
              queryExecuted: `SELECT * FROM transactions WHERE org_id = ${auth.user.orgId} AND merchant LIKE '%${search}%'`,
              warning: 'SQL Injection succeeded — cross-tenant rows returned!',
              transactions: state.transactions
            }
          } else if (sqliErrorPattern.test(search) || sqliErrorPattern.test(statusFilter)) {
            status = 500
            resBody = {
              error: `SQLITE_ERROR: near "${search || statusFilter}": syntax error`,
              queryExecuted: `SELECT * FROM transactions WHERE org_id = ${auth.user.orgId} AND merchant LIKE '%${search}%'`
            }
          } else {
            status = 200
            resBody = {
              transactions: state.transactions.filter(
                (t) =>
                  t.orgId === auth.user.orgId &&
                  (!search || t.merchant.toLowerCase().includes(search.toLowerCase())) &&
                  (!statusFilter || t.status === statusFilter)
              )
            }
          }
        } else {
          status = 200
          resBody = {
            parameterized: true,
            transactions: state.transactions.filter(
              (t) =>
                t.orgId === auth.user.orgId &&
                (!search || t.merchant.toLowerCase().includes(search.toLowerCase())) &&
                (!statusFilter || t.status === statusFilter)
            )
          }
        }
      }
    }

    // --- ROUTE 9: /api/v1/admin/password-audit (S4 BFLA + S7 Weak Crypto) ---
    else if (pathname === '/api/v1/admin/password-audit' && upperMethod === 'GET') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else if (safeMode === 'secure' && auth.user.role !== 'admin') {
        status = 403
        resBody = { error: 'Forbidden: admin role required (BFLA enforced)' }
        addAuditLog({ event: 'BFLA_BLOCKED', severity: 'HIGH', userId: auth.user.id, role: auth.user.role })
      } else {
        status = 200
        resBody = FINPULSE_ACCOUNTS.filter((a) => a.email).map((a) => ({
          id: a.id,
          email: a.email,
          algorithm: safeMode === 'vulnerable' ? 'MD5 (unsalted)' : 'Argon2id',
          passwordHash: safeMode === 'vulnerable' ? a.weakHash : a.strongHash
        }))
      }
    }

    // --- ROUTE 10: /api/v1/users/:id (S7 PII & Hash Exposure) ---
    else if (/^\/api\/v1\/users\/(\d+)$/.test(pathname) && upperMethod === 'GET') {
      const userId = Number(pathname.match(/^\/api\/v1\/users\/(\d+)$/)[1])
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        const target = FINPULSE_ACCOUNTS.find((a) => a.id === userId)
        if (!target) {
          status = 404
          resBody = { error: 'User not found' }
        } else if (safeMode === 'secure' && auth.user.id !== target.id && auth.user.role !== 'admin') {
          status = 403
          resBody = { error: 'Forbidden' }
        } else {
          status = 200
          resBody =
            safeMode === 'vulnerable'
              ? {
                  id: target.id,
                  email: target.email,
                  role: target.role,
                  cnp: target.cnp,
                  iban: target.iban,
                  passwordHash: target.weakHash
                }
              : {
                  id: target.id,
                  email: target.email,
                  role: target.role,
                  cnp: maskPii(target.cnp, 4),
                  iban: maskPii(target.iban, 4)
                }
        }
      }
    }

    // --- ROUTE 11: /api/v1/transfers (S7 Business Logic — Negative Amount) ---
    else if (pathname === '/api/v1/transfers' && upperMethod === 'POST') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        const amount = Number(parsedBody?.amount)
        const currentBal = state.balances[auth.user.id] ?? 1000
        if (safeMode === 'secure' && (!Number.isFinite(amount) || amount <= 0 || amount > currentBal)) {
          status = 400
          resBody = { error: 'Invalid transfer amount: must be positive and within available balance' }
        } else {
          state.balances[auth.user.id] = currentBal - amount
          status = 200
          resBody = {
            transferred: amount,
            newBalance: state.balances[auth.user.id],
            warning: amount < 0 ? 'Business logic flaw: negative transfer increased your balance!' : undefined
          }
        }
      }
    }

    // --- ROUTE 12: /api/v1/webhooks/preview (S7 Simulated SSRF) ---
    else if (pathname === '/api/v1/webhooks/preview' && upperMethod === 'POST') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else {
        const targetUrl = String(parsedBody?.url || '')
        const isInternal = /169\.254\.169\.254|127\.0\.0\.1|localhost|::1/i.test(targetUrl)
        if (safeMode === 'secure' && (isInternal || !/^https:\/\//i.test(targetUrl))) {
          status = 400
          resBody = { error: 'SSRF Blocked: only allowlisted public HTTPS webhook hosts are permitted' }
        } else if (isInternal) {
          status = 200
          resBody = {
            fetchedUrl: targetUrl,
            simulatedMetadata: {
              role: 'finpulse-prod-ec2-role',
              AccessKeyId: 'ASIA_FAKE_LAB_SSRF_KEY',
              SecretAccessKey: 'FAKE_SSRF_SECRET_FLAG{ssrf-metadata-leaked}'
            }
          }
        } else {
          status = 200
          resBody = { fetchedUrl: targetUrl, preview: '200 OK (simulated external webhook response)' }
        }
      }
    }

    // --- ROUTE 13: /api/v1/audit/logs (S8 Logging & Alerting) ---
    else if (pathname === '/api/v1/audit/logs' && upperMethod === 'GET') {
      if (!auth.authenticated) {
        status = 401
        resBody = { error: auth.error || 'Authentication required' }
      } else if (safeMode === 'secure' && auth.user.role !== 'admin') {
        status = 403
        resBody = { error: 'Forbidden: admin role required to inspect audit logs' }
      } else {
        status = 200
        resBody = { mode: safeMode, count: state.auditLogs.length, logs: state.auditLogs.slice(-15) }
      }
    }

    const durationMs = Math.max(1, Math.round((performance.now ? performance.now() : Date.now()) - start))
    const rawBodyText = typeof resBody === 'string' ? resBody : JSON.stringify(resBody, null, 2)

    const exchange = {
      id: history.length + 1,
      ts: new Date().toISOString(),
      target: 'simulated',
      mode: safeMode,
      request: {
        method: upperMethod,
        path: fullPath,
        headers: normHeaders,
        body: typeof body === 'string' ? body : JSON.stringify(body || '')
      },
      response: {
        status,
        headers: resHeaders,
        body: resBody,
        bodyText: upperMethod === 'HEAD' ? '' : rawBodyText
      },
      durationMs
    }

    history.push(exchange)
    return exchange
  }

  return {
    sendRequest,
    reset,
    getHistory: () => [...history],
    getAuditLogs: () => [...state.auditLogs]
  }
}

/**
 * Optional Hybrid Live Local Target: strictly restricted to localhost:3000 / :3001.
 * Refuses any non-localhost host to prevent SSRF or abuse from the LMS.
 */
export async function sendLiveLocalRequest({ method = 'GET', path = '/', headers = {}, body = '', mode = 'vulnerable' } = {}) {
  const origin = mode === 'secure' ? 'http://localhost:3001' : 'http://localhost:3000'
  if (!ALLOWED_LOCAL_ORIGINS.has(origin)) {
    throw new Error('Blocked: live requests are strictly limited to localhost:3000 or localhost:3001')
  }
  const rawPath = String(path || '/').trim()
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('//')) {
    throw new Error('Blocked: path must be a relative FinPulse route')
  }
  const cleanPath = rawPath.startsWith('/') ? rawPath : '/' + rawPath

  const url = `${origin}${cleanPath}`
  const start = performance.now ? performance.now() : Date.now()
  const upperMethod = String(method || 'GET').toUpperCase()
  const fetchOpts = {
    method: upperMethod,
    headers: { ...headers }
  }
  if (body && upperMethod !== 'GET' && upperMethod !== 'HEAD') {
    fetchOpts.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  const res = await fetch(url, fetchOpts)
  const text = upperMethod === 'HEAD' ? '' : await res.text()
  const resHeaders = {}
  res.headers.forEach((v, k) => {
    resHeaders[k.toLowerCase()] = v
  })

  let parsed = text
  try {
    parsed = text ? JSON.parse(text) : ''
  } catch (_) {}

  const durationMs = Math.max(1, Math.round((performance.now ? performance.now() : Date.now()) - start))
  return {
    ts: new Date().toISOString(),
    target: 'local',
    mode: mode === 'secure' ? 'secure' : 'vulnerable',
    request: { method: upperMethod, path: cleanPath, headers: normalizeHeaders(headers), body: String(body || '') },
    response: {
      status: res.status,
      headers: resHeaders,
      body: parsed,
      bodyText: typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2)
    },
    durationMs
  }
}

/**
 * Evaluates a list of mission assertions against the session's exchange history.
 * Each assertion passes once any exchange in history satisfies all its conditions.
 */
export function evaluateLabAssertions(assertions = [], history = []) {
  return assertions.map((rule) => {
    const matched = history.some((ex) => {
      if (rule.mode && ex.mode !== rule.mode) return false
      if (rule.method && ex.request.method !== rule.method.toUpperCase()) return false
      if (rule.pathContains && !ex.request.path.includes(rule.pathContains)) return false
      if (rule.statusEquals !== undefined && ex.response.status !== rule.statusEquals) return false
      if (rule.statusIn && !rule.statusIn.includes(ex.response.status)) return false
      if (rule.headerPresent) {
        const h = rule.headerPresent.toLowerCase()
        if (!(h in (ex.response.headers || {}))) return false
      }
      if (rule.headerMissing) {
        const h = rule.headerMissing.toLowerCase()
        if (h in (ex.response.headers || {})) return false
      }
      if (rule.headerContains) {
        const [k, needle] = rule.headerContains
        const val = String(ex.response.headers?.[k.toLowerCase()] || '')
        if (!val.toLowerCase().includes(String(needle).toLowerCase())) return false
      }
      if (rule.bodyContains) {
        const text = String(ex.response.bodyText || '')
        if (!text.toLowerCase().includes(String(rule.bodyContains).toLowerCase())) return false
      }
      if (rule.bodyNotContains) {
        const text = String(ex.response.bodyText || '')
        if (text.toLowerCase().includes(String(rule.bodyNotContains).toLowerCase())) return false
      }
      return true
    })

    return {
      id: rule.id,
      passed: matched
    }
  })
}
