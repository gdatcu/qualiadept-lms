---
title: "Sesiunea 8: Automatizarea Security Testing în QA — SCA, Playwright Gates, Co-Pilot AI & Playbook"
description: "Transformă verificările manuale de securitate în gate-uri automate CI/CD: SCA (npm audit, Trivy, Dependabot), teste automate Playwright de securitate, OWASP ZAP, Co-Pilot AI și Standardul QualiAdept."
---

# Sesiunea 8: Automatizarea Security Testing în QA — SCA, Playwright Gates, Co-Pilot AI & Playbook

::: info 🧠 Modulul 4 · Securitate Continuă în CI/CD (OWASP A06, A08, A09)
Testarea manuală de securitate prinde bug-ul o singură dată. **Gate-urile Automate de Securitate în CI/CD** garantează că exact aceeași vulnerabilitate **nu se mai întoarce niciodată în producție**.
:::

---

## 1. Securitatea Supply Chain & Gate-uri SCA (OWASP A06 & A08)

Aplicațiile moderne depind masiv de pachete terțe. **Software Composition Analysis (SCA)** scanează lockfile-urile (`package-lock.json`, `requirements.txt`, `pom.xml`) față de bazele CVE/GHSA și blochează release-urile cu vulnerabilități High/Critical nepatch-uite:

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

Verifică și **A08 (Integritate)** prin instalări deterministe (`npm ci`) și **A09 (Logging & Monitoring)** confirmând că login-urile eșuate, refuzurile `403` și acțiunile de admin sunt logate cu `correlationId` și `userId` (fără parole/token-uri în clar).

<InteractiveChallenge id="sec-s8-1" />

---

## 2. Teste Automate de Regresie de Securitate în Playwright

Dacă echipa folosește deja **Playwright** (sau Postman/Newman), poți adăuga rapid o suită `tests/e2e/security.spec.mjs` rulată la fiecare Pull Request:

```js
import { test, expect } from '@playwright/test'

test('impune header-ele HTTP obligatorii de securitate', async ({ request }) => {
  const res = await request.get('/')
  expect(res.headers()['x-content-type-options']).toBe('nosniff')
  expect(res.headers()['x-frame-options']).toMatch(/DENY|SAMEORIGIN/i)
  expect(res.headers()['content-security-policy']).toBeTruthy()
})

test('blochează accesul BOLA cross-tenant cu 403 Forbidden', async ({ request }) => {
  const res = await request.get('/api/v1/reports/rep-b-09', {
    headers: { Authorization: `Bearer ${process.env.TENANT_A_TOKEN}` }
  })
  expect([403, 404]).toContain(res.status())
})
```

Poți completa suita cu un **OWASP ZAP Baseline Scan** în GitHub Actions pe mediul de staging pentru a prinde automat header-e lipsă, cookie-uri nesigure și misconfigurări frecvente.

<InteractiveChallenge id="sec-s8-2" />

---

## 3. Folosirea Responsabilă a unui Co-Pilot AI pentru Threat Brainstorming

Nu lipi niciodată secrete de producție sau date personale reale în LLM-uri externe. Oferă în schimb **scheme API sanitizate sau user story-uri** pentru a accelera design-ul de teste STRIDE-lite & OWASP:

```text
Acționează ca un Principal QA Security Engineer.
Pentru acest endpoint de staging:
  PATCH /api/v1/workspaces/:id/members (roluri: viewer, analyst, admin; multi-tenant)
Listează:
1. Top 5 abuse cases OWASP Top 10 / API Top 10 (BOLA, BFLA, Mass Assignment, injecții, race condition)
2. Aserțiuni concrete Playwright/curl pentru verificarea fiecărei apărări în CI
3. Codurile HTTP exacte așteptate pentru comportamentul securizat.
```

---

## 4. Standardul QualiAdept de Sign-Off & Raportare Vulnerabilități

### Gate Pre-Release QA în 10 Puncte
- [ ] **Suprafața de Atac:** Rutele, input-urile, upload-urile și webhook-urile noi analizate cu STRIDE-lite.
- [ ] **A05 Hardening:** Header-e (`CSP`, `HSTS`, `X-Frame-Options`, `nosniff`) prezente; fără stack trace-uri sau `/debug`/`/.env`; CORS restrâns.
- [ ] **A07 Sesiuni & Auth:** Sign Out revocă token-ul pe server (`401`); cookie-uri cu `HttpOnly`, `Secure`, `SameSite`; rate limiting `429` pe login.
- [ ] **A01 Multi-Tenant RBAC:** Swap BOLA/IDOR cu 2 tenanți → `403`/`404`; rute admin BFLA blocate; Mass Assignment ignorat.
- [ ] **A03 Injecții Server:** SQL parametrizat, `ORDER BY` cu allowlist, validare tip pentru NoSQL, `execFile` fără shell.
- [ ] **Client & Upload-uri:** Canary XSS escapat, token-uri CSRF validate, upload-uri SVG/MIME/Path-Traversal blocate.
- [ ] **A02 Criptografie & PII:** Hash-uri cu salt (`Argon2id`/`bcrypt`); fără secrete în URL/log-uri/JSON.
- [ ] **A04 Business Logic:** Race conditions (double-spend) blocate; calcule financiare exclusiv pe server.
- [ ] **A10 SSRF:** Webhook/URL fetcher respinge `127.0.0.1`, rețele private și `169.254.169.254`.
- [ ] **A06 SCA & CI Gates:** `npm audit` / Trivy verde și teste automate de regresie în Playwright/Postman CI.

### Șablon Standard de Raportare Bug de Securitate
```markdown
### Titlu
[OWASP A01 - BOLA] [Critical] Analistul din Tenant A poate citi raportul financiar al Tenant B prin GET /api/v1/reports/:id

### Mediu & Precondiții
- Staging URL: https://staging.finpulse.local
- Cont A: analyst@org-alpha.com (tenant: org_alpha)
- Cont B: analyst@org-beta.com (tenant: org_beta, deține rep-b-09)

### Pași de Reproducere
1. Autentifică-te cu Contul A și copiază token-ul Bearer.
2. Execută:
   curl -i "https://staging.finpulse.local/api/v1/reports/rep-b-09" \
     -H "Authorization: Bearer <TOKEN_ORG_ALPHA>"

### Rezultat Actual vs. Așteptat
- Actual: `200 OK` cu raportul financiar JSON al Org Beta.
- Așteptat: `403 Forbidden` (sau `404 Not Found`), filtrând interogarea după `req.user.tenantId` verificat pe server.

### Impact de Business & Criteriu de Retestare
Scurgere de date financiare/PII între clienții B2B. Retestează cu comanda curl de mai sus și adaugă un test automat Playwright API.
```

<InteractiveChallenge id="sec-s8-3" />

---

## 🎉 Curs Finalizat!

Felicitări pentru absolvirea cursului **Security Testing Aplicat pentru Ingineri QA (OWASP Top 10)** pe **QualiAdept LMS**! Acum deții o metodologie completă, integrată în SDLC — de la threat modeling STRIDE-lite până la gate-uri automate de securitate cu Playwright și SCA în CI/CD.
