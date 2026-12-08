---
title: "Session 7: Cryptography in Practice, PII Privacy, Business Logic & SSRF"
description: "Audit OWASP A02 cryptography & PII minimization, OWASP A04 business-logic flaws (state-machine bypass & TOCTOU race conditions), and OWASP A10 Server-Side Request Forgery (SSRF) on webhooks."
---

# Session 7: Cryptography in Practice, PII Privacy, Business Logic & SSRF

::: info 🧠 Module 4 · Data Protection & Complex Logic (OWASP A02, A04, A10)
Some of the costliest breaches happen with **zero SQL injection and zero XSS** — when passwords are stored weakly, PII leaks into API payloads, concurrent requests break financial invariants, or a server-side webhook fetches cloud credentials.
:::

---

## 1. Auditing Cryptography & PII Minimization (OWASP A02)

### A. Database Credential Audit
Register two staging accounts using the exact same password (`QaAudit!2026`) and inspect the `users` table:
- **🔴 Critical:** Plaintext, Base64 (encoding ≠ encryption!), or identical unsalted MD5/SHA-1 hashes.
- **🟢 Secure:** Two **completely different** salted adaptive hashes (`$argon2id$...` or `$2b$12$...`).

### B. PII Minimization & Transport Hygiene
- **API Over-Fetching:** Inspect `GET /api/v1/team/members` in DevTools. Does it leak `password_hash`, `mfa_secret`, `national_id`, or private emails to non-admin roles?
- **Query String Hygiene:** Confirm passwords, API keys, and reset tokens are **never** sent in `GET` query strings (which land in proxy logs, browser history, and `Referer` headers).
- **Caching Control:** Sensitive authenticated endpoints should include `Cache-Control: no-store` so shared proxies or browsers don't cache private financial data.

<InteractiveChallenge id="sec-s7-1" />

---

## 2. Business Logic Abuse & Race Conditions (OWASP A04)

Automated vulnerability scanners cannot understand your business rules. QA engineers catch A04 defects by attacking **invariants and workflows**:

### A. State-Machine & Workflow Bypasses
- Skip directly from step 1 (`/onboarding/start`) to step 4 (`/onboarding/activate`) without completing KYC/verification.
- Tamper client-side totals, discounts, or negative quantities (`qty: -5`, `amount: -100`) to confirm all financial math lives exclusively on the server.

### B. TOCTOU Race Conditions (Double-Spend Testing)
Suppose a FinPulse wallet has **100 EUR**. What happens if you fire **5 concurrent** `POST /api/v1/withdraw {"amount": 100}` requests in parallel?

```bash
# Quick bash parallel race-condition check (staging only!)
for i in {1..5}; do
  curl -s -X POST "https://staging.finpulse.local/api/v1/withdraw" \
    -H "Authorization: Bearer <TOKEN>" \
    -H "Content-Type: application/json" \
    -d '{"amount": 100}' &
done
wait
```

- **🔴 Critical Race Condition (TOCTOU):** 2 or more requests read `balance = 100` before the first writes `0`, allowing multiple withdrawals (or multiple redemptions of a single-use voucher).
- **🟢 Secure:** Exactly **1** request returns `200 OK` and the other 4 fail (`409 Conflict` / `400 Insufficient funds`) thanks to atomic DB transactions (`SELECT ... FOR UPDATE`) or idempotency keys.

<InteractiveChallenge id="sec-s7-2" />

---

## 3. Server-Side Request Forgery — SSRF (OWASP A10)

Whenever a feature accepts a user-supplied URL and fetches it **from the server** (webhook testers, link previewers, avatar-from-URL, HTML-to-PDF generators), test whether the backend blocks internal network targets:

```json
// Test payloads for POST /api/v1/webhooks/test (staging only!)
{"url": "http://127.0.0.1:8080/admin"}
{"url": "http://localhost:6379/"}
{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}
```

A secure server must resolve DNS, reject loopback (`127.0.0.0/8`), private RFC1918 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), and cloud metadata IPs (`169.254.169.254`), and disable unsafe HTTP redirects to internal IPs.

<InteractiveChallenge id="sec-s7-3" />

---

## Summary & Next Step

You now know how to audit **password cryptography, PII leaks, TOCTOU race conditions, and SSRF**. In our final **Session 8**, we bring everything together into **Automated Security Gates in CI/CD (SCA, Playwright, OWASP ZAP)**, structured **AI Co-Pilot threat prompts**, and the **QualiAdept Security Sign-Off & Bug Report Standard**.
