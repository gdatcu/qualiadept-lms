# **Applied Security Testing for QA Engineers (OWASP Top 10)** <Badge type="tip" text="Free" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/syllabus-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of the syllabus</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Lab on GitHub</a>
</div>

::: tip 🎁 100% Free Course
All 8 sessions, **120 in-platform interactive challenges** (15 per session), complete PDF handbooks, and the open-source **FinPulse** lab (vulnerable ↔ secure modes + Playwright security suite + GitHub Actions gates) are **completely free**.
:::

- 🛡️ **Format:** 8 Complete Sessions (4 Modules) · **120 Interactive Challenges** · FinPulse Lab (Node.js / Docker)
- 🎯 **Level:** Intermediate / Advanced (Manual QA, QA Automation, SDET, DevSecOps Starter)
- 📋 **Standards:** OWASP Top 10 (2021 ↔ 2025), OWASP API Security Top 10 (2023), ASVS 5.0, WSTG, CVSS 4.0
- 🧪 **Lab & CI:** [github.com/gdatcu/qualiadept-security-testing-owasp](https://github.com/gdatcu/qualiadept-security-testing-owasp)

<CourseProgress :total="120" lang="en" />

::: danger ⚖️ Authorised Environments Only
Every technique and payload in this course is **non-destructive detection** meant to be executed **exclusively** against your local **FinPulse** lab (`http://127.0.0.1:3000`) or a local OWASP Juice Shop instance. Never test third-party systems without written authorization.
:::

---

## **📅 Curriculum Structure (Syllabus)**

### **Module 1: Foundations, Attack Surface & Configuration (Sessions 1–2)**

> * **[Session 1: Threat Modeling and Attack Surface Mapping](/en/sessions/security-testing-owasp/session-1)** <SessionBadge :challenges="['sec-s1-1','sec-s1-2','sec-s1-3','sec-s1-4','sec-s1-5','sec-s1-6','sec-s1-7','sec-s1-8','sec-s1-9','sec-s1-10','sec-s1-11','sec-s1-12','sec-s1-13','sec-s1-14','sec-s1-15']" lang="en" />
>   * Why 100% green functional tests do not guarantee a secure release; CWE, CVE, and CVSS 4.0 vocabulary.
>   * OWASP Top 10 (2021 ↔ 2025), API Security Top 10, ASVS 5.0, and WSTG.
>   * FinPulse lab setup, Data Flow Diagrams (DFD), Trust Boundaries, STRIDE-lite, and Attack Surface Matrices.
>   * *15 interactive challenges in-platform* (`sec-s1-1` … `sec-s1-15`).
>
> * **[Session 2: HTTP Forensics, Security Headers and Environment Configuration](/en/sessions/security-testing-owasp/session-2)** <SessionBadge :challenges="['sec-s2-1','sec-s2-2','sec-s2-3','sec-s2-4','sec-s2-5','sec-s2-6','sec-s2-7','sec-s2-8','sec-s2-9','sec-s2-10','sec-s2-11','sec-s2-12','sec-s2-13','sec-s2-14','sec-s2-15']" lang="en" />
>   * OWASP A05:2021 (A02:2025) — Security Misconfiguration.
>   * Auditing HTTP security headers (CSP, HSTS, X-Frame-Options, `nosniff`, Referrer-Policy, Permissions-Policy).
>   * CORS policies, stack traces, exposed endpoints (`/.env`, `/metrics`, `/actuator/*`), GraphQL introspection, and HTTP methods (`TRACE`).
>   * *15 interactive challenges in-platform* (`sec-s2-1` … `sec-s2-15`).

---

### **Module 2: Identity, Sessions & Access Control (Sessions 3–4)**

> * **[Session 3: Authentication Resilience, Session Lifecycle and JWT Verification](/en/sessions/security-testing-owasp/session-3)** <SessionBadge :challenges="['sec-s3-1','sec-s3-2','sec-s3-3','sec-s3-4','sec-s3-5','sec-s3-6','sec-s3-7','sec-s3-8','sec-s3-9','sec-s3-10','sec-s3-11','sec-s3-12','sec-s3-13','sec-s3-14','sec-s3-15']" lang="en" />
>   * OWASP A07 — Identification and Authentication Failures.
>   * User enumeration, rate limiting (`429`), password policy, reset tokens, and true server-side session revocation on logout.
>   * Cookie flags (`HttpOnly`, `Secure`, `SameSite`), JWT tampering (`alg: none`, weak secret, RS256→HS256 confusion, `ver`/`jti`), and OAuth redirects.
>   * *15 interactive challenges in-platform* (`sec-s3-1` … `sec-s3-15`).
>
> * **[Session 4: Multi-Tenant Access Control, RBAC and API Authorization (BOLA / BFLA)](/en/sessions/security-testing-owasp/session-4)** <SessionBadge :challenges="['sec-s4-1','sec-s4-2','sec-s4-3','sec-s4-4','sec-s4-5','sec-s4-6','sec-s4-7','sec-s4-8','sec-s4-9','sec-s4-10','sec-s4-11','sec-s4-12','sec-s4-13','sec-s4-14','sec-s4-15']" lang="en" />
>   * OWASP A01 — Broken Access Control · API1 (BOLA/IDOR), API3 (Mass Assignment), API5 (BFLA).
>   * Multi-tenant authorization matrix (Org Alpha vs. Org Beta × admin / analyst / viewer).
>   * Testing tenant isolation on reports, invoices, and orders, plus privilege escalation on `/api/v1/profile` and `/admin/*` endpoints.
>   * *15 interactive challenges in-platform* (`sec-s4-1` … `sec-s4-15`).

---

### **Module 3: Server-Side Injections & Client-Side Security (Sessions 5–6)**

> * **[Session 5: Server-Side Injection — SQLi, NoSQLi and Command Injection](/en/sessions/security-testing-owasp/session-5)** <SessionBadge :challenges="['sec-s5-1','sec-s5-2','sec-s5-3','sec-s5-4','sec-s5-5','sec-s5-6','sec-s5-7','sec-s5-8','sec-s5-9','sec-s5-10','sec-s5-11','sec-s5-12','sec-s5-13','sec-s5-14','sec-s5-15']" lang="en" />
>   * OWASP A03:2021 (A05:2025) — Injection.
>   * SQL Injection (`WHERE`, `ORDER BY`, `LIMIT`), parameterized queries vs. allowlists, non-destructive detection, and controlled `sqlmap`.
>   * NoSQL operator injection (`$ne`, `$regex`), OS Command Injection, and time-based proof without coincidences.
>   * *15 interactive challenges in-platform* (`sec-s5-1` … `sec-s5-15`).
>
> * **[Session 6: Client-Side Security — XSS, CSRF, Clickjacking and File Upload](/en/sessions/security-testing-owasp/session-6)** <SessionBadge :challenges="['sec-s6-1','sec-s6-2','sec-s6-3','sec-s6-4','sec-s6-5','sec-s6-6','sec-s6-7','sec-s6-8','sec-s6-9','sec-s6-10','sec-s6-11','sec-s6-12','sec-s6-13','sec-s6-14','sec-s6-15']" lang="en" />
>   * Stored, Reflected, Attribute, and DOM XSS; dangerous sinks (`innerHTML`) vs. safe DOM APIs (`textContent`), encoding, and sanitization.
>   * Cross-Site Request Forgery (CSRF), anti-CSRF tokens, `SameSite`, and Clickjacking (`frame-ancestors`).
>   * Secure File Upload pipelines (SVG, magic bytes, file size, path traversal).
>   * *15 interactive challenges in-platform* (`sec-s6-1` … `sec-s6-15`).

---

### **Module 4: Cryptography, Business Logic, SSRF & CI/CD Automation (Sessions 7–8)**

> * **[Session 7: Practical Cryptography, Data Protection (PII), Business Logic and SSRF](/en/sessions/security-testing-owasp/session-7)** <SessionBadge :challenges="['sec-s7-1','sec-s7-2','sec-s7-3','sec-s7-4','sec-s7-5','sec-s7-6','sec-s7-7','sec-s7-8','sec-s7-9','sec-s7-10','sec-s7-11','sec-s7-12','sec-s7-13','sec-s7-14','sec-s7-15']" lang="en" />
>   * OWASP A02 (A04:2025), A04 (A06:2025), A10 (→A01:2025).
>   * Password hashing (MD5 vs. Argon2id), PII over-fetching, secrets in URLs and logs.
>   * Order state machines, Race Conditions / TOCTOU (double-spend), and SSRF against internal metadata services.
>   * *15 interactive challenges in-platform* (`sec-s7-1` … `sec-s7-15`).
>
> * **[Session 8: Automating Security Testing in QA — SCA, Playwright Gates, AI Co-Pilot and Playbook](/en/sessions/security-testing-owasp/session-8)** <SessionBadge :challenges="['sec-s8-1','sec-s8-2','sec-s8-3','sec-s8-4','sec-s8-5','sec-s8-6','sec-s8-7','sec-s8-8','sec-s8-9','sec-s8-10','sec-s8-11','sec-s8-12','sec-s8-13','sec-s8-14','sec-s8-15']" lang="en" />
>   * OWASP A06 (A03:2025), A08, A09 — Supply Chain, Software Integrity & Security Logging.
>   * SCA (`npm audit`, Trivy, SBOM, Dependabot), OWASP ZAP baseline, Playwright Security Gates in GitHub Actions, and SHA-pinned actions.
>   * Responsible AI Co-pilot guardrails, CVSS 4.0 reporting, and the QualiAdept Security Sign-Off.
>   * *15 interactive challenges in-platform* (`sec-s8-1` … `sec-s8-15`).

---

## **🛠️ Quick Start — The FinPulse Lab**

```bash
git clone https://github.com/gdatcu/qualiadept-security-testing-owasp.git
cd qualiadept-security-testing-owasp/lab
npm ci
npm start                                  # http://127.0.0.1:3000 (VULNERABLE mode)
# SECURE mode on port 3001:
# Linux/macOS: FINPULSE_MODE=secure PORT=3001 npm start
# PowerShell:  $env:FINPULSE_MODE="secure"; $env:PORT="3001"; npm start
```

FinPulse test accounts: `alice@alpha.finpulse.test` / `Alpha#2026` · `admin@alpha.finpulse.test` / `Admin#2026` · `vera@alpha.finpulse.test` / `Viewer#2026` · `bob@beta.finpulse.test` / `Beta#2026`.

## Resources

* [Download the PDF version of the Syllabus](/pdfs/sessions/security-testing-owasp/syllabus-en.pdf)
* [FinPulse Lab & Playwright Security Suite on GitHub](https://github.com/gdatcu/qualiadept-security-testing-owasp)
