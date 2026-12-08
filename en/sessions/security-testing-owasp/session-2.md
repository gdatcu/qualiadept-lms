---
title: "Session 2: HTTP Forensics, Security Headers & Environment Hardening"
description: "Audit OWASP A05 Security Misconfiguration with DevTools and curl: HTTP security headers (CSP, HSTS, X-Frame-Options, nosniff), dangerous CORS reflection, verbose error envelopes, and exposed operational routes."
---

# Session 2: HTTP Forensics, Security Headers & Environment Hardening

::: info 🧠 OWASP A05 — Security Misconfiguration
Before attacking authentication or business logic, inspect the **perimeter** of the application. Misconfigured headers, leaked error traces, permissive CORS, and exposed operational endpoints are among the fastest, highest-ROI security bugs a QA engineer can catch.
:::

---

## 1. Error Envelope Forensics (Preventing Information Disclosure)

In staging or pre-production, intentionally trigger an unexpected input error (send a string where a UUID/integer is expected, send malformed JSON `{broken`, or send an unsupported HTTP method):

```bash
curl -i -X POST "https://staging.finpulse.local/api/v1/ledger/export" \
  -H "Content-Type: application/json" \
  -d '{invalid_json'
```

Compare a **leaky response** vs. a **hardened response**:

```json
// ❌ VULNERABLE (A05 Information Disclosure)
{
  "error": "Database failure",
  "trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"
}

// ✅ HARDENED
{
  "error": "Invalid request payload",
  "correlationId": "corr-79a2c1"
}
```

Stack traces belong strictly in internal observability tools (Datadog, Sentry, ELK) — never in HTTP responses returned to external clients.

<InteractiveChallenge id="sec-s2-1" />

---

## 2. Auditing HTTP Security Headers in 30 Seconds

Run `curl -I https://staging.finpulse.local` (or inspect **DevTools → Network → Main Document → Response Headers**) and verify this baseline:

| Header | Recommended Value | Protection Provided |
| :--- | :--- | :--- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Forces browsers to use HTTPS exclusively (blocks downgrade attacks) |
| `X-Content-Type-Options` | `nosniff` | Prevents browsers from MIME-sniffing text/images as executable scripts |
| `X-Frame-Options` | `DENY` (or CSP `frame-ancestors 'none'`) | Stops Clickjacking (embedding your app inside a hidden `<iframe>`) |
| `Content-Security-Policy` | `default-src 'self'; ...` | Restricts allowed script, style, and connect origins (key XSS mitigation) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` or `no-referrer` | Prevents leaking sensitive URL paths/tokens to external sites |

**Headers that should be REMOVED (Anti-Fingerprinting):**
- `X-Powered-By: Express 4.17.1`
- `Server: nginx/1.18.0 (Ubuntu)` (exact patch version leaks known CVEs!)

<InteractiveChallenge id="sec-s2-2" />

---

## 3. Testing CORS Misconfigurations

Cross-Origin Resource Sharing (**CORS**) tells browsers which external origins may read responses from your API. Test whether your backend blindly trusts arbitrary origins:

```bash
curl -i "https://staging.finpulse.local/api/v1/workspace" \
  -H "Origin: https://evil-attacker.example" \
  -H "Cookie: sid=active_session_cookie"
```

- **🔴 Critical Bug:** Response includes BOTH `Access-Control-Allow-Origin: https://evil-attacker.example` AND `Access-Control-Allow-Credentials: true`. Any malicious site can read private data from logged-in users!
- **🟢 Secure:** Unknown origins receive no `Access-Control-Allow-Origin` header (only explicitly allowlisted domains are permitted).

<InteractiveChallenge id="sec-s2-3" />

---

## 4. Operational & Diagnostic Endpoints Checklist

Before signing off a release, probe whether internal or developer routes were accidentally exposed on the public ingress:

- `/.env`, `/.git/HEAD`, `/config.json` → must return `404` or `403`
- `/actuator/env`, `/actuator/heapdump`, `/metrics`, `/pprof` → must be blocked from public networks
- `/swagger-ui`, `/api-docs`, `/graphql` (introspection) → disable or restrict behind VPN/auth in production

---

## Summary & Next Step

You can now run a complete **HTTP Forensics & Hardening audit** in under 5 minutes using DevTools and `curl`. In **Module 2 (Session 3)**, we move into **Identity & Sessions**: testing authentication resilience, true server-side Sign Out revocation, cookie flags, rate limiting, and JWT verification.
