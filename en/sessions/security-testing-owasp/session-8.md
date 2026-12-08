---
title: "Session 8: Automating Security Checks in QA — SCA, Playwright Gates, AI Co-Pilot & Playbook"
description: "Turn manual security checks into automated CI/CD gates: SCA (npm audit, Trivy, Dependabot), Playwright security regression tests, OWASP ZAP baseline scans, AI threat prompts, and the QualiAdept Sign-Off Standard."
---

# Session 8: Automating Security Checks in QA — SCA, Playwright Gates, AI Co-Pilot & Playbook

::: info 🧠 Module 4 · Continuous Security in CI/CD (OWASP A06, A08, A09)
Manual security testing finds the bug once. **Automated Security Gates in CI/CD** guarantee that the exact same vulnerability **never regresses into production again**.
:::

---

## 1. Supply Chain Security & SCA Gates (OWASP A06 & A08)

Modern applications rely heavily on third-party packages. **Software Composition Analysis (SCA)** scans your lockfiles (`package-lock.json`, `requirements.txt`, `pom.xml`) against CVE/GHSA databases and blocks releases containing unpatched High/Critical vulnerabilities:

```yaml
# .github/workflows/security-gate.yml
- name: Dependency Audit (SCA)
  run: npm audit --omit=dev --audit-level=high

- name: Container & Filesystem Vulnerability Scan (Trivy)
  uses: aquasecurity/trivy-action@master
  with:
    scan-type: 'fs'
    severity: 'HIGH,CRITICAL'
    exit-code: '1'
```

Also verify **A08 (Integrity)** by using deterministic installs (`npm ci`) and **A09 (Logging & Monitoring)** by confirming failed logins, `403` denials, and admin actions are logged with `correlationId` and `userId` (never raw secrets).

<InteractiveChallenge id="sec-s8-1" />

---

## 2. Writing Automated Security Regression Tests in Playwright

If your team already uses **Playwright** (or Postman/Newman), you can add a lightweight `tests/e2e/security.spec.mjs` suite that runs on every Pull Request:

```js
import { test, expect } from '@playwright/test'

test('enforces required HTTP security headers on homepage', async ({ request }) => {
  const res = await request.get('/')
  expect(res.headers()['x-content-type-options']).toBe('nosniff')
  expect(res.headers()['x-frame-options']).toMatch(/DENY|SAMEORIGIN/i)
  expect(res.headers()['content-security-policy']).toBeTruthy()
})

test('blocks cross-tenant BOLA access with 403 Forbidden', async ({ request }) => {
  const res = await request.get('/api/v1/reports/rep-b-09', {
    headers: { Authorization: `Bearer ${process.env.TENANT_A_TOKEN}` }
  })
  expect([403, 404]).toContain(res.status())
})
```

You can also pair this with an **OWASP ZAP Baseline Scan** against your staging URL in GitHub Actions to catch missing headers, insecure cookies, and common misconfigurations automatically.

<InteractiveChallenge id="sec-s8-2" />

---

## 3. Using an AI Co-Pilot Responsibly for Threat Brainstorming

Never paste production secrets or real customer PII into external LLMs. Instead, feed **sanitized API schemas or user stories** to accelerate your STRIDE-lite & OWASP test design:

```text
Act as a Principal QA Security Engineer.
Given this staging endpoint:
  PATCH /api/v1/workspaces/:id/members (roles: viewer, analyst, admin; multi-tenant)
List:
1. Top 5 OWASP Top 10 / API Top 10 abuse cases (BOLA, BFLA, Mass Assignment, injection, race condition)
2. Concrete Playwright/curl assertions to verify each defense in CI
3. Exact HTTP status codes expected for secure behavior.
```

---

## 4. QualiAdept Security Sign-Off & Bug Report Standard

### Pre-Release 10-Point QA Security Gate
- [ ] **Attack Surface Mapped:** New routes, inputs, uploads, and webhooks reviewed with STRIDE-lite.
- [ ] **A05 Hardening:** Security headers (`CSP`, `HSTS`, `X-Frame-Options`, `nosniff`) present; no stack traces or `/debug`/`/.env` exposed; CORS restricted.
- [ ] **A07 Sessions & Auth:** Sign Out revokes tokens server-side (`401`); cookies set `HttpOnly`, `Secure`, `SameSite`; login enforces `429` rate limiting.
- [ ] **A01 Multi-Tenant RBAC:** 2-tenant BOLA/IDOR swap returns `403`/`404`; BFLA admin routes blocked; Mass Assignment ignored.
- [ ] **A03 Server Injections:** Parameterized SQL, allowlisted `ORDER BY`, schema-typed NoSQL inputs, shell-free OS exec.
- [ ] **Client & Uploads:** XSS canaries encoded, CSRF tokens validated, SVG/MIME/Path-Traversal uploads blocked.
- [ ] **A02 Crypto & PII:** `Argon2id`/`bcrypt` salted hashes; no secrets in URLs/logs/over-fetched JSON.
- [ ] **A04 Business Logic:** Parallel race-condition double-spend prevented; server-side pricing/workflow checks enforced.
- [ ] **A10 SSRF:** Webhook/URL fetchers reject `127.0.0.1`, private ranges, and `169.254.169.254`.
- [ ] **A06 SCA & CI Gates:** `npm audit` / Trivy green and regression assertions added to Playwright/Postman CI.

### Standard Security Bug Report Format
```markdown
### Title
[OWASP A01 - BOLA] [Critical] Tenant A analyst can read Tenant B financial report via GET /api/v1/reports/:id

### Environment & Preconditions
- Staging URL: https://staging.finpulse.local
- Account A: analyst@org-alpha.com (tenant: org_alpha)
- Account B: analyst@org-beta.com (tenant: org_beta, owns rep-b-09)

### Steps to Reproduce
1. Authenticate as Account A and copy the Bearer token.
2. Execute:
   curl -i "https://staging.finpulse.local/api/v1/reports/rep-b-09" \
     -H "Authorization: Bearer <TOKEN_ORG_ALPHA>"

### Actual vs. Expected Result
- Actual: `200 OK` with Org Beta's revenue report JSON.
- Expected: `403 Forbidden` (or `404 Not Found`), scoping query by server-verified `req.user.tenantId`.

### Business Impact & Retest Criteria
Cross-tenant PII/financial disclosure across all B2B customers. Retest by replaying the exact curl command and adding a Playwright API regression test.
```

<InteractiveChallenge id="sec-s8-3" />

---

## 🎉 Course Complete!

Congratulations on completing **Applied Security Testing for QA Engineers (OWASP Top 10)** on **QualiAdept LMS**! You now have an end-to-end, SDLC-native security testing methodology — from STRIDE-lite threat modeling to automated Playwright & SCA security gates in CI/CD.
