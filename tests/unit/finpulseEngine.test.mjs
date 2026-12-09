import { describe, it, expect, beforeEach } from 'vitest'
import {
  FINPULSE_ACCOUNTS,
  createFinPulseSession,
  signDemoJwt,
  decodeDemoJwt,
  buildTamperedJwt,
  parseCurlCommand,
  formatCurlCommand,
  evaluateLabAssertions,
  sendLiveLocalRequest
} from '../../.vitepress/theme/security/finpulseEngine.mjs'
import { SECURITY_LABS, getSecurityLabById } from '../../.vitepress/theme/security/securityLabsData.mjs'

describe('FinPulse In-Browser Security Lab Engine', () => {
  let session
  const alice = FINPULSE_ACCOUNTS.find((a) => a.key === 'alice')
  const vera = FINPULSE_ACCOUNTS.find((a) => a.key === 'vera')
  const admin = FINPULSE_ACCOUNTS.find((a) => a.key === 'admin')

  beforeEach(() => {
    session = createFinPulseSession()
  })

  it('S1: fingerprints debugEndpoints in vulnerable mode and hides them in secure mode', () => {
    const vuln = session.sendRequest({ method: 'GET', path: '/__lab/info', mode: 'vulnerable' })
    expect(vuln.response.status).toBe(200)
    expect(vuln.response.headers['x-finpulse-mode']).toBe('vulnerable')
    expect(vuln.response.bodyText).toContain('debugEndpoints')

    const sec = session.sendRequest({ method: 'GET', path: '/__lab/info', mode: 'secure' })
    expect(sec.response.status).toBe(200)
    expect(sec.response.headers['x-finpulse-mode']).toBe('secure')
    expect(sec.response.bodyText).not.toContain('debugEndpoints')
  })

  it('S2: exposes /.env and reflects arbitrary CORS Origin in vulnerable mode, blocks in secure mode', () => {
    const vulnEnv = session.sendRequest({
      method: 'GET',
      path: '/.env',
      headers: { Origin: 'https://evil.test' },
      mode: 'vulnerable'
    })
    expect(vulnEnv.response.status).toBe(200)
    expect(vulnEnv.response.bodyText).toContain('JWT_SECRET')
    expect(vulnEnv.response.headers['access-control-allow-origin']).toBe('https://evil.test')
    expect(vulnEnv.response.headers['content-security-policy']).toBeUndefined()

    const secEnv = session.sendRequest({
      method: 'GET',
      path: '/.env',
      headers: { Origin: 'https://evil.test' },
      mode: 'secure'
    })
    expect(secEnv.response.status).toBe(404)
    expect(secEnv.response.headers['content-security-policy']).toContain("default-src 'self'")
    expect(secEnv.response.headers['x-frame-options']).toBe('DENY')
    expect(secEnv.response.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('S3: enforces login rate limiting & secure cookie flags, and rejects alg:none JWTs in secure mode', () => {
    // 3 failed logins -> 4th is rate-limited in secure mode
    for (let i = 0; i < 3; i++) {
      const r = session.sendRequest({
        method: 'POST',
        path: '/api/v1/auth/login',
        body: JSON.stringify({ email: alice.email, password: 'wrong' }),
        mode: 'secure'
      })
      expect(r.response.status).toBe(401)
    }
    const blocked = session.sendRequest({
      method: 'POST',
      path: '/api/v1/auth/login',
      body: JSON.stringify({ email: alice.email, password: 'wrong' }),
      mode: 'secure'
    })
    expect(blocked.response.status).toBe(429)

    // Valid login cookie flags
    session.reset()
    const okSec = session.sendRequest({
      method: 'POST',
      path: '/api/v1/auth/login',
      body: JSON.stringify({ email: alice.email, password: alice.password }),
      mode: 'secure'
    })
    expect(okSec.response.status).toBe(200)
    expect(okSec.response.headers['set-cookie']).toContain('HttpOnly')
    expect(okSec.response.headers['set-cookie']).toContain('SameSite=Strict')

    // JWT alg:none tampering
    const validJwt = signDemoJwt(alice)
    const decoded = decodeDemoJwt(validJwt)
    expect(decoded.validFormat).toBe(true)
    expect(decoded.signatureValid).toBe(true)

    const forged = buildTamperedJwt(
      { ...decoded.header, alg: 'none' },
      { ...decoded.payload, role: 'admin' }
    )
    const vulnRes = session.sendRequest({
      method: 'GET',
      path: '/api/v1/profile',
      headers: { Authorization: `Bearer ${forged}` },
      mode: 'vulnerable'
    })
    expect(vulnRes.response.status).toBe(200)
    expect(vulnRes.response.body.user.role).toBe('admin')

    const secRes = session.sendRequest({
      method: 'GET',
      path: '/api/v1/profile',
      headers: { Authorization: `Bearer ${forged}` },
      mode: 'secure'
    })
    expect(secRes.response.status).toBe(401)
  })

  it('S4: reproduces cross-tenant BOLA & vertical BFLA in vulnerable mode and blocks in secure mode', () => {
    const aliceToken = signDemoJwt(alice)
    const veraToken = signDemoJwt(vera)

    // BOLA: Alice reads Bob's report 2088101
    const bolaVuln = session.sendRequest({
      method: 'GET',
      path: '/api/v1/reports/2088101',
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'vulnerable'
    })
    expect(bolaVuln.response.status).toBe(200)
    expect(bolaVuln.response.bodyText).toContain('BETA-SECRET-FLAG')

    const bolaSec = session.sendRequest({
      method: 'GET',
      path: '/api/v1/reports/2088101',
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'secure'
    })
    expect(bolaSec.response.status).toBe(403)

    // BFLA: Vera (viewer) calls admin password audit
    const bflaVuln = session.sendRequest({
      method: 'GET',
      path: '/api/v1/admin/password-audit',
      headers: { Authorization: `Bearer ${veraToken}` },
      mode: 'vulnerable'
    })
    expect(bflaVuln.response.status).toBe(200)

    const bflaSec = session.sendRequest({
      method: 'GET',
      path: '/api/v1/admin/password-audit',
      headers: { Authorization: `Bearer ${veraToken}` },
      mode: 'secure'
    })
    expect(bflaSec.response.status).toBe(403)
  })

  it('S5–S8: handles SQLi, Stored XSS sanitization, Business Logic, SSRF, and Audit Logs', () => {
    const aliceToken = signDemoJwt(alice)
    const adminToken = signDemoJwt(admin)

    // S5 SQLi
    const sqli = session.sendRequest({
      method: 'GET',
      path: "/api/v1/transactions?search=' OR '1'='1",
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'vulnerable'
    })
    expect(sqli.response.status).toBe(200)
    expect(sqli.response.bodyText).toContain('SQLI-FLAG')

    const sqliSec = session.sendRequest({
      method: 'GET',
      path: "/api/v1/transactions?search=' OR '1'='1",
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'secure'
    })
    expect(sqliSec.response.status).toBe(200)
    expect(sqliSec.response.bodyText).not.toContain('SQLI-FLAG')

    // S6 Stored XSS escaping
    const xssSec = session.sendRequest({
      method: 'POST',
      path: '/api/v1/reports/1043401/comments',
      headers: { Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ text: '<img src=x onerror=alert(1)>' }),
      mode: 'secure'
    })
    expect(xssSec.response.status).toBe(201)
    expect(xssSec.response.body.comment.text).toContain('&lt;img')

    // S7 Negative transfer & SSRF
    const negSec = session.sendRequest({
      method: 'POST',
      path: '/api/v1/transfers',
      headers: { Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ amount: -500 }),
      mode: 'secure'
    })
    expect(negSec.response.status).toBe(400)

    const ssrfVuln = session.sendRequest({
      method: 'POST',
      path: '/api/v1/webhooks/preview',
      headers: { Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
      mode: 'vulnerable'
    })
    expect(ssrfVuln.response.bodyText).toContain('FAKE_SSRF_SECRET_FLAG')

    const ssrfSec = session.sendRequest({
      method: 'POST',
      path: '/api/v1/webhooks/preview',
      headers: { Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
      mode: 'secure'
    })
    expect(ssrfSec.response.status).toBe(400)

    // S8 Audit logs
    const logs = session.sendRequest({
      method: 'GET',
      path: '/api/v1/audit/logs',
      headers: { Authorization: `Bearer ${adminToken}` },
      mode: 'secure'
    })
    expect(logs.response.status).toBe(200)
    expect(Array.isArray(logs.response.body.logs)).toBe(true)
  })

  it('parses and formats curl commands including port-based mode detection', () => {
    const parsed = parseCurlCommand(
      'qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3001/api/v1/transfers" -H "Authorization: Bearer abc" -d \'{"amount":10}\''
    )
    expect(parsed.error).toBeUndefined()
    expect(parsed.method).toBe('POST')
    expect(parsed.path).toBe('/api/v1/transfers')
    expect(parsed.modeFromPort).toBe('secure')
    expect(parsed.headers.Authorization).toBe('Bearer abc')
    expect(parsed.body).toBe('{"amount":10}')

    const formatted = formatCurlCommand({
      method: 'GET',
      path: '/__lab/info',
      mode: 'vulnerable'
    })
    expect(formatted).toContain('http://localhost:3000/__lab/info')
  })

  it('evaluates multi-step mission assertions across history', () => {
    const lab = getSecurityLabById('sec-lab-s4-bola')
    expect(lab).toBeTruthy()
    const aliceToken = signDemoJwt(alice)

    session.sendRequest({
      method: 'GET',
      path: '/api/v1/reports/2088101',
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'vulnerable'
    })
    let res = evaluateLabAssertions(lab.assertions, session.getHistory())
    expect(res.find((r) => r.id === 'bola-read').passed).toBe(true)
    expect(res.find((r) => r.id === 'bola-blocked').passed).toBe(false)

    session.sendRequest({
      method: 'GET',
      path: '/api/v1/reports/2088101',
      headers: { Authorization: `Bearer ${aliceToken}` },
      mode: 'secure'
    })
    res = evaluateLabAssertions(lab.assertions, session.getHistory())
    expect(res.every((r) => r.passed)).toBe(true)
  })

  it('strictly blocks non-relative / external URLs in sendLiveLocalRequest', async () => {
    await expect(
      sendLiveLocalRequest({ method: 'GET', path: 'https://evil.example.com/steal', mode: 'vulnerable' })
    ).rejects.toThrow(/Blocked/)

    await expect(
      sendLiveLocalRequest({ method: 'GET', path: '//evil.example.com/steal', mode: 'secure' })
    ).rejects.toThrow(/Blocked/)
  })

  it('validates bilingual RO/EN integrity for all registered security labs', () => {
    const ids = Object.keys(SECURITY_LABS)
    expect(ids.length).toBeGreaterThanOrEqual(4)
    for (const id of ids) {
      const lab = SECURITY_LABS[id]
      expect(lab.en?.title).toBeTruthy()
      expect(lab.ro?.title).toBeTruthy()
      expect(lab.en.objectives.length).toBe(lab.assertions.length)
      expect(lab.ro.objectives.length).toBe(lab.assertions.length)
    }
  })
})
