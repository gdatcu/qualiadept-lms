---
title: "Session 3: Authentication Resilience, Session Lifecycle & JWT Verification"
description: "Test OWASP A07 Authentication & Session Lifecycle in FinPulse: true server-side Sign Out revocation, session cookie flags, brute-force rate limiting (429), account enumeration, and JWT claim tampering."
---

# Session 3: Authentication Resilience, Session Lifecycle & JWT Verification

::: info 🧠 Module 2 · Identity & Sessions (OWASP A07)
Authentication proves **who** is calling your API; session management controls **how long** and **how safely** that proof remains valid. A single gap in token revocation, cookie flags, or rate limiting can turn one stolen credential into persistent account takeover.
:::

---

## 1. Auditing the Full Session Lifecycle

A mature QA pass tests the entire lifecycle — not just "login works":

1. **Session Creation:** Does the session ID rotate on login (preventing Session Fixation)?
2. **Active Window:** Does an idle session expire cleanly after the configured timeout?
3. **Password Change / MFA Reset:** Are **all other active sessions** on other browsers/devices revoked when the user changes their password?
4. **Sign Out Revocation:** If you capture `Authorization: Bearer <token>` (or `Cookie: sid=...`) **before** clicking Sign Out, and replay `GET /api/v1/workspace` **after** Sign Out:

```bash
curl -i "https://staging.finpulse.local/api/v1/workspace" \
  -H "Authorization: Bearer <CAPTURED_PRE_SIGNOUT_TOKEN>"
```

- **Expected:** `401 Unauthorized` (session deleted from Redis/DB or token blocklisted).
- **Defect:** `200 OK` (frontend only cleared `localStorage` without telling the server to revoke the session!).

<InteractiveChallenge id="sec-s3-1" />

---

## 2. Hardening Session Cookies

Inspect **DevTools → Application → Cookies** (or `Set-Cookie` in the Network tab) for every auth/session cookie:

- **`HttpOnly`:** Mandatory — blocks JavaScript (`document.cookie`) from exfiltrating the cookie if an XSS occurs.
- **`Secure`:** Mandatory — ensures the cookie travels exclusively over encrypted HTTPS.
- **`SameSite=Lax` (or `Strict`):** Mandatory — blocks cross-site form/AJAX requests from silently attaching your cookie (**CSRF defense**).
- **Bounded Lifetime:** Avoid multi-year `Max-Age` values on privileged portals; pair short-lived access tokens with rotating refresh tokens.

<InteractiveChallenge id="sec-s3-2" />

---

## 3. Brute-Force Protection, Enumeration & JWT Checks

### A. Anti Brute-Force & Rate Limiting
Send 20–25 rapid failed login requests to `POST /api/v1/auth/login` against a dedicated staging test user:
- **Secure behavior:** The API throttles requests and returns **`429 Too Many Requests`** (ideally with `Retry-After`) or engages progressive backoff / account lockout.
- **Account Enumeration check:** Compare the error message and response time for an existing email (`wrong password`) vs. a nonexistent email (`ghost@example.com`). Both must return the **exact same generic message** (`"Invalid credentials"`).

### B. Password-Reset Flow Checks
- Confirm reset tokens are **single-use** (replaying the link a second time must fail) and **short-lived** (15–30 min).
- Check that requesting a reset for `victim@org.com` does not leak the reset token in the API response or via a tampered `Host` header.

### C. JWT Signature & Claim Tampering
1. Decode a staging JWT locally and verify no secrets/passwords live inside the payload.
2. Modify `"role": "analyst"` → `"role": "admin"` (or change `"alg": "none"`), keep the original signature, and send the token to `GET /api/v1/admin/audit-logs`.
3. The server **must** reject the tampered JWT with `401 Unauthorized`.

<InteractiveChallenge id="sec-s3-3" />

---

## Summary & Next Step

Now that you know how to verify **who** a user is and whether their session is genuinely revoked, **Session 4** tackles **what they are allowed to access**: **Multi-Tenant RBAC, BOLA/IDOR, BFLA, and Mass Assignment (OWASP A01)**.
