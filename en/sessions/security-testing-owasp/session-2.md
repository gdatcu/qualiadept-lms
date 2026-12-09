# Session 2: HTTP Forensics, Security Headers and Environment Configuration

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In Session 1 you built the map: the FinPulse DFD, the trust boundaries and the Attack Surface Matrix. Now you start checking it, beginning with the layer you see first and that most testers ignore: **the HTTP response itself**. Before testing authentication or business logic, a senior QA engineer looks at what the server sends "by default": headers that are missing or that say too much, errors that show file paths and versions, a CORS policy that lets any site read the user's data, diagnostic routes left open. They are among the fastest security bugs you can find, often with a single `curl` command, and they are exactly the category OWASP moved up to **2nd place** in 2025.

**By the end of this session you will be able to:**

- read an HTTP exchange like an investigator: the request line, the status line, the request and response headers, the body, and know which tool to use for each (`curl`, DevTools, Postman, ZAP);
- audit the **security headers** in 30 seconds (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP) and check not only their presence but also their **value**;
- find **fingerprinting** (`Server`, `X-Powered-By`, the `TRACE` method, versions in `/metrics`) and explain why it matters;
- trigger errors on purpose and recognise a **stack trace** or an internal message leaked to the client, versus a generic response with a `correlationId`;
- test **CORS** properly: simple request, **preflight with credentials**, allowlisted origin, `Origin: null`, and demonstrate the impact in a real browser;
- check the **operational routes** (`/.env`, `/metrics`, `/actuator/*`, `/uploads/`) and **GraphQL introspection**;
- compare FinPulse's **vulnerable** and **secure** modes and write the report and the regression test for each problem;
- build a configuration checklist for the test, staging and production environments.

::: danger ⚖️ Authorised environments only
All requests in this session go **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure). Even a trivial `curl -I` or a route inventory is **reconnaissance** when the target isn't yours. Don't run the session's scripts against real websites, not even "just to see their headers". The secrets in the lab's `/.env` and `/actuator/env` are **fake**, but we treat them as real: we mask them in reports and don't copy them outside the lab.
:::

> 💡 Did you know? In the OWASP Top 10, *Security Misconfiguration* is **A05 in the 2021 edition** and moved up to **A02 in the 2025 edition**, and part of the error-handling topic in Chapter 5 relates to the new category **A10:2025 Mishandling of Exceptional Conditions**. All requests marked with the `qa@finpulse-lab:~$` prompt were run against the real FinPulse lab, in both modes, in the course's GitHub Actions pipeline; the outputs are copied from the transcripts, and long bodies are shortened.

## Chapter 1: HTTP Anatomy for the Tester 🔬

::: info 🧠 Perspective
In the Manual Testing course (the API sessions) and in the automation courses you worked with HTTP as a **user**: you sent a request, checked the `200` code and a few JSON fields. In the Linux course you saw `curl` and exit codes in CI. Now we look at the same protocol as an **investigator**: every header is a testimony about how the server is built and configured, and what is missing says as much as what is present.
:::

### 1.1 A request and a response, taken apart

An HTTP exchange has four parts in each direction. You will read them hundreds of times in this course:

![Fig. 1 — Anatomy of an HTTP exchange: what a security tester reads](/images/sessions/security-testing-owasp/sec_s2_en/fig01_http_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomy of an HTTP exchange: what a security tester reads:</span>

- **The request line**: the method, the path with the query string and the protocol version. Unusual methods (`OPTIONS`, `TRACE`, `PUT`) are inputs to test too.
- **The request headers**: `Host`, `Authorization`, `Cookie`, `Origin`, `Content-Type`. All are controlled by the client (Session 1, boundary TB1).
- **The status line**: the code and the text. `2xx` success, `3xx` redirect, `4xx` client error (`400`, `401`, `403`, `404`, `405`, `413`, `415`, `429`), `5xx` server error. A `500` triggered by your input is almost always a bug.
- **The response headers**: this is where the **security headers** live (instructions for the browser), but also those that can **leak** information (`Server`, `X-Powered-By`), the cookies (`Set-Cookie`) and the CORS policy (`Access-Control-*`).
- **The body**: JSON, HTML or text. On errors, this is where stack traces appear.
- **Takeaway:** most configuration problems are visible in the **response headers** and in the **error bodies**, without any special payload.

### 1.2 The four tools and when to use each

| Tool | Strength | Typical use in S2 |
|---|---|---|
| `curl` | Exact, repeatable, scriptable, also runs in CI | `-I` / `-i` for headers, `-X OPTIONS` for preflight, the route inventory |
| DevTools (Chrome, Edge, Firefox) | Shows what the **browser** does with the response: CSP, CORS, cookies, console errors | *Network* → *Headers*, *Console* for CSP/CORS blocks, *Application* → *Cookies* |
| Postman (free) | Collections, environments, check scripts | manual regression on 4 accounts, simple header tests in *Post-response* |
| OWASP ZAP (free) | Proxy + passive scanner that flags missing headers automatically | *baseline scan* (in Session 8, in CI) |

Burp Suite Community does the same as a proxy; in the course we rely on completely free tools. The practical rule: you **find** in the browser or in ZAP, you **demonstrate and automate** with `curl` and Playwright.

![Fig. 2 — The curl options a security tester uses](/images/sessions/security-testing-owasp/sec_s2_en/fig02_curl_flags.png)
<span class="image-caption">**Fig. 2** — The curl options a security tester uses:</span>

- `-I` sends a `HEAD` request and shows only the headers; `-i` shows the headers **and** the body of a `GET`/`POST`.
- `-s` (*silent*) hides the progress bar; `-v` (*verbose*) shows everything, including the request sent (useful when you're not sure which header went out).
- `-D -` writes the response headers to the screen and `-o /dev/null` discards the body. The combination is ideal for filtering headers with `grep`.
- `-w '%{http_code}'` prints only the status code: perfect for inventories and CI scripts.
- `-X` chooses the method (`OPTIONS`, `TRACE`, `PATCH`), `-H` adds a header (`Origin`, `Authorization`), `-d` sends a body.
- **Takeaway:** six options cover almost the whole session. You don't need commercial tools to find configuration problems.

![Photo 1 — Jon Postel in his office](/images/sessions/security-testing-owasp/photos/sec_s2_postel.jpg)
<span class="image-caption">**Photo 1** — Jon Postel, one of the pioneers of the Internet and editor of the RFC series for almost three decades. The "robustness principle" that bears his name (be conservative in what you send and liberal in what you accept) made the Internet work; in security, the second half of the principle must be applied with care: an overly "liberal" server also accepts what it shouldn't. Source: Carl Malamud, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Jon_Postel_sitting_in_office.jpg).</span>

### 1.3 DevTools: three tabs for forensics

1. **Network → Headers.** Tick *Preserve log* (keeps the requests across navigations) and *Disable cache*. Click the main document: the *Response Headers* section is the list you audit. Right-click any request → *Copy → Copy as cURL* to replay it in the terminal.
2. **Console.** When CSP blocks a script or CORS blocks a request, the browser writes the exact message here ("Refused to execute inline script because it violates the following Content Security Policy directive…", "…has been blocked by CORS policy…"). For a tester these messages are **evidence**: copy them into the report.
3. **Application → Cookies.** The *HttpOnly*, *Secure* and *SameSite* columns show the attributes of the `fp_session` session cookie (we test them in Session 3).

::: warning 🕵️ Tester's Eye: Look at error responses too, not just the home page
Many applications set the security headers correctly on the home page but forget them on error responses, static files or API routes, because those are served by another middleware or another server (CDN, proxy, different framework). A complete audit checks at least: the home page, a page after login, an API `200` response, an API `401`/`404` response and a file uploaded by a user. FinPulse in secure mode puts the headers on **every** response, errors included; check it yourself in the next chapter's lab.
:::

::: info 🧪 Reflection exercise
Open DevTools on the application you test at work (in the test environment, with consent). On the main document, count how many of `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` are present. Then do the same on an error response (`404`). Are they the same?
:::

## Chapter 2: HTTP Forensics on FinPulse – the First Look 🩺

::: info 🧠 Perspective
A doctor starts every consultation with the vital signs, before complicated tests. In web application security, the "vital signs" are the response headers: in a few seconds they tell you which technology is running, which protections the browser has and what the team forgot to configure. We start with them, on both lab modes.
:::

![Photo 2 — A stethoscope used on a hard disk](/images/sessions/security-testing-owasp/photos/sec_s2_stethoscope.jpg)
<span class="image-caption">**Photo 2** — A "check-up" with a stethoscope on a hard disk. HTTP forensics means exactly that: you listen to what the system tells you before you intervene. Source: Shixart1985, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Doctor_using_stethoscope_on_a_computer_hard_drive.jpg).</span>

### 2.1 Lab: the headers of the home page and of the API

::: info 🧪 FinPulse Lab: the vital signs, vulnerable vs. secure
**Step 1 – vulnerable mode.** The `HEAD` request on the home page and on an API route (no token, so `401`):

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/"
HTTP/1.1 200 OK
X-Powered-By: Express
X-FinPulse-Mode: vulnerable
Server: FinPulse/1.0.0 (Node.js v22)
Content-Type: text/html; charset=utf-8
Content-Length: 1387
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -sI "http://localhost:3000/api/v1/reports"
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
X-FinPulse-Mode: vulnerable
Server: FinPulse/1.0.0 (Node.js v22)
Content-Type: application/json; charset=utf-8
Content-Length: 60
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

**Step 2 – the same commands on secure mode:**

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/"
HTTP/1.1 200 OK
X-FinPulse-Mode: secure
Content-Security-Policy: default-src 'self'; script-src 'self'
'nonce-cd2Zso9ODddWJLz5GbnYOw=='; object-src 'none'; base-uri 'self';
frame-ancestors 'none'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
Content-Length: 1359
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -sI "http://localhost:3000/api/v1/reports"
HTTP/1.1 401 Unauthorized
X-FinPulse-Mode: secure
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-/
d6LlMC+ui1KQJ7WPhF/yw=='; object-src 'none'; base-uri 'self'; frame-ancestors
'none'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cache-Control: no-store
Content-Type: application/json; charset=utf-8
Content-Length: 60
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

**What you read in the outputs:**

- In vulnerable mode, `X-Powered-By: Express` and `Server: FinPulse/1.0.0 (Node.js v22)` appear: the technology and the versions are announced to anyone. The security headers are missing completely.
- In secure mode, `X-Powered-By` and the version in `Server` disappear, and the response gets the full set: `Content-Security-Policy` with a **nonce** that is new on every response, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and `Cache-Control: no-store`.
- The headers also appear on the API `401` response, not only on the HTML page: exactly the check from the *Tester's Eye* above.
- `X-FinPulse-Mode` is the lab's header: it doesn't exist in real applications, but in the course it confirms you're looking at the right mode.
- The `nonce-…` values in the CSP and the `Date` header differ on every run (these are from the CI run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303); yours will be different.

The same check on the secure mode's login page (transcript `headers.secure.txt` from the same run) also shows a cookie the home page doesn't set:

```text
qa@finpulse-lab:~$ curl -s -I http://localhost:3000/login
HTTP/1.1 200 OK
…
Cache-Control: no-store
Set-Cookie: fp_csrf=6692d74fd889c0611335e4dda19fed90d5aa582135f95f27; Path=/;
HttpOnly; Secure; SameSite=Strict
Content-Type: text/html; charset=utf-8
Content-Length: 1968
```

- `fp_csrf` is the "cookie" half of the *double-submit* **anti-CSRF** protection: the same random value also appears in the form's hidden `csrf_token` field. The server accepts a state-changing request sent with the session cookie only if the two values match; a foreign site can make the browser send the cookie, but it cannot read the value to put it into the form. The value changes on every page load.
- The attributes are the ones you check on any cookie (the table in 2.2): `HttpOnly` (JavaScript can't read it), `Secure` (HTTPS only), `SameSite=Strict` (it isn't sent at all on requests initiated by another site). In vulnerable mode both the cookie and the hidden field are missing. You test CSRF fully in Session 6.
:::

### 2.2 Which questions you ask each header

| Header seen | The tester's question | If the answer is "yes", what you do |
|---|---|---|
| `Server`, `X-Powered-By`, `X-AspNet-Version` | Does it announce the product and the exact version? | fingerprinting finding (Chapter 4) |
| `Set-Cookie` | Does it have `HttpOnly`, `Secure`, `SameSite`? Does it expire? | Session 3 |
| `Access-Control-Allow-Origin` | Does it appear for any `Origin`? Together with `Allow-Credentials: true`? | Chapter 6 |
| `Content-Security-Policy` | Is it there? Does it have `'unsafe-inline'`, `*`, or no `frame-ancestors`? | Chapter 3 |
| `Strict-Transport-Security` | Is it there on HTTPS? A `max-age` of at least one year? | Chapter 3 |
| `Cache-Control` on pages with personal data | Is `no-store` missing, so the page can stay in the cache of a shared computer? | configuration finding |
| `Location` on redirects | Does it lead to a user-controlled domain? | Session 7 (open redirect, SSRF) |

::: tip 💡 QualiAdept Analogy: "The envelope of the letter"
The response body is the letter; the headers are the envelope. Even without opening the letter, the envelope tells you a lot: who sent it (`Server`), by which courier (`X-Powered-By`), whether it's registered mail (`Strict-Transport-Security`), who may open it (`Access-Control-Allow-Origin`), whether it must be burnt after reading (`Cache-Control: no-store`). A security tester reads the envelope first.
:::

::: info 🧪 Reflection exercise
Compare the two outputs from the lab. List the headers that appear **only** in secure mode and those that appear **only** in vulnerable mode. Which of them should be the first bug you report, if you had time for only one, and why?
:::

## Chapter 3: The Security Headers, One by One 🛡️

::: info 🧠 Perspective
Security headers are instructions the server gives the **browser**: "load scripts only from here", "talk to me only over HTTPS", "don't show me in an iframe". They don't fix the bugs in the code, but they turn many exploitable bugs into harmless ones. That is why auditing them is one of the most cost-effective security checks: it takes seconds and is easy to automate.
:::

![Photo 3 — A hard hat and work gloves](/images/sessions/security-testing-owasp/photos/sec_s2_helmet.jpg)
<span class="image-caption">**Photo 3** — A hard hat doesn't stop a brick from falling, but it radically changes what happens when it falls. Security headers do the same for a web application: they don't replace correct code, but they reduce the impact of mistakes. (The Node.js library that sets them is aptly called `helmet`.) Source: Peachyeung316, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:White_Hard_hat_and_grey_gloves.jpg).</span>

### 3.1 The reference table

| Header | Recommended value (FinPulse secure) | What it protects | WSTG |
|---|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'` | limits the sources of scripts, styles, frames: the second line of defence against XSS and clickjacking | WSTG-CONF-12 |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | forces the browser to use HTTPS only (no downgrade, no "clicking through" certificate warnings) | WSTG-CONF-07 |
| `X-Frame-Options` | `DENY` | blocks framing in an `<iframe>` (clickjacking); doubled by `frame-ancestors` | WSTG-CLNT-09 |
| `X-Content-Type-Options` | `nosniff` | the browser doesn't "guess" the file type: a text upload doesn't become a script | WSTG-CONF-14 (latest) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | doesn't send the URL path and parameters to other sites | WSTG-CONF-14 (latest) |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | disables browser APIs the application doesn't use | WSTG-CONF-14 (latest) |
| `Cross-Origin-Opener-Policy` | `same-origin` | isolates the window from windows opened by other origins | – |
| `Cache-Control` (on sensitive data) | `no-store` | pages and responses with personal data don't stay in the cache | WSTG-ATHN-06 |

![Fig. 3 — Which attack each security header stops](/images/sessions/security-testing-owasp/sec_s2_en/fig14_header_attack_map.png)
<span class="image-caption">**Fig. 3** — Which attack each security header stops:</span>

- Each header on the left reduces the impact of a class of attacks (right), tested in the session indicated: CSP and `nosniff` against XSS and dangerous uploads (S6), `frame-ancestors`/XFO against clickjacking (S6), `Referrer-Policy` against tokens leaking from URLs (S7).
- CORS also appears here, although it is a policy that **relaxes** the Same-Origin Policy, not an extra protection: a wrong configuration opens access (Chapter 6).
- **Takeaway:** headers are the second line of defence. The first remains correct code: encoding, validation, authorisation.

> 💡 Did you know? Some "classic" headers have been **abandoned** and should no longer be requested in reports: `X-XSS-Protection` (the browsers' XSS filter was removed; the OWASP guidance is to not set it or to set it to `0`), `Expect-CT` and `Public-Key-Pins` (HPKP). If a scanner reports their absence as a "vulnerability", it is a false positive. Check the current recommendations in the *OWASP HTTP Headers Cheat Sheet* and the *OWASP Secure Headers* project.

### 3.2 Content-Security-Policy: the most powerful and the easiest to break

CSP is a list of **directives**, each with its allowed sources. The browser blocks everything not on the list and writes the reason to the console.

![Fig. 4 — Anatomy of a CSP policy](/images/sessions/security-testing-owasp/sec_s2_en/fig03_csp_anatomy.png)
<span class="image-caption">**Fig. 4** — Anatomy of a CSP policy:</span>

- `default-src 'self'` is the default rule: resources load only from the same origin. Specific directives (`script-src`, `img-src`, `connect-src`…) override it.
- `script-src 'self' 'nonce-…'` allows scripts from the same origin and inline scripts that carry the right `nonce` attribute. The nonce is random and **new on every response**, so an attacker can't guess it.
- `object-src 'none'` and `base-uri 'self'` close two classic bypasses (plugins and changing the base URL).
- `frame-ancestors 'none'` forbids framing the page (anti-clickjacking, Session 6) and is the modern replacement for `X-Frame-Options`.
- `form-action 'self'` prevents forms from sending data to other sites.
- **Takeaway:** a policy with `'unsafe-inline'`, `'unsafe-eval'` or `*` in `script-src`/`default-src` is "present but useless": a scanner ticks it, a tester reports it.

Three quick checks for CSP:

1. **Is it on every HTML response?** (home page, login, pages after authentication, error pages);
2. **Which sources does `script-src` allow?** Look for `'unsafe-inline'`, `'unsafe-eval'`, `*`, `data:`, very broad CDN domains;
3. **Does the nonce change?** Two successive requests must have different nonces (the Playwright test in Chapter 8 does exactly that).

> 💡 Did you know? There is also the `Content-Security-Policy-Report-Only` header: the browser **doesn't block** anything, it only reports violations. Teams use it to test a new policy without breaking the application. If you only see the *Report-Only* variant in production, the protection is not active.

### 3.3 Strict-Transport-Security (HSTS)

HSTS (RFC 6797) tells the browser: "for the next `max-age` seconds, access this domain **only** over HTTPS". The browser automatically turns any `http://` into `https://` and no longer lets the user click through a certificate warning.

![Fig. 5 — HSTS: the first visit, the max-age period and the preload list](/images/sessions/security-testing-owasp/sec_s2_en/fig04_hsts_timeline.png)
<span class="image-caption">**Fig. 5** — HSTS: the first visit, the max-age period and the preload list:</span>

- On the **first** visit the browser doesn't yet know about HSTS; if the user types `http://`, the first request leaves unencrypted. This is the "first-visit gap".
- After the first HTTPS response with the header, the browser remembers the policy for `max-age` seconds (`31536000` = one year).
- `includeSubDomains` extends the policy to all subdomains; `preload` requests inclusion of the domain in the list built into browsers (`hstspreload.org`), which also closes the first-visit gap.
- The browser **ignores** the header received over plain HTTP and only takes HTTPS responses into account. `max-age=0` deletes the policy.
- **Takeaway:** on localhost (HTTP) the header has no practical effect, but the test checks that the application **sends** it; you verify the real effect on staging, over HTTPS.

### 3.4 Lab: auditing the headers with a 30-line script

You can check headers manually in DevTools, but a script helps you run the same audit, identically, on dozens of URLs and in CI. The script below sends **a single** `GET`, reads only the headers and marks each header: `✓` (present and good), `!` (present but weak or unexpected), `✗` (missing) and `⚠` (fingerprinting header). This is the English variant (in the repository: `examples/s2/tools/header_audit_en.sh`, called by `examples/s2/s2_02_header_audit_en.sh`; in the EN source ZIP also as `tools/header_audit.sh`): it prints `MISSING`, `WEAK` and `UNEXPECTED`. The Romanian version `header_audit.sh` runs the same checks and only prints these words in Romanian (`LIPSEȘTE` [missing], `SLAB` [weak], `NEAȘTEPTAT` [unexpected]).

```bash
#!/usr/bin/env bash
# header_audit.sh <URL> – quick audit of the security headers (QualiAdept · Session
# 2) – English variant
# ⚖️ Authorised environments only. Sends ONE single GET and reads only the response
# headers.
url="${1:?Usage: header_audit.sh <URL>}"
h=$(curl -s -D - -o /dev/null "$url" | tr -d '\r')
val() { printf '%s\n' "$h" | grep -i "^$1:" | head -n 1 | cut -d' ' -f2-; }
check() {  # check <Header> <accepted-regex> [weak-regex]
  local v; v=$(val "$1")
  if [ -z "$v" ]; then printf '✗ %-26s MISSING\n' "$1"
  elif [ -n "${3:-}" ] && printf '%s' "$v" | grep -Eqi -- "$3"; then printf '! %-26s WEAK: %.60s\n' "$1" "$v"
  elif printf '%s' "$v" | grep -Eqi -- "$2"; then printf '✓ %-26s %.60s\n' "$1" "$v"
  else printf '! %-26s UNEXPECTED: %.60s\n' "$1" "$v"; fi
}
printf '%s\n' "$h" | head -n 1
check Content-Security-Policy "default-src 'self'" "unsafe-inline|unsafe-eval|default-src \*"
check Strict-Transport-Security 'max-age=([0-9]{9,}|[4-9][0-9]{7}|3[2-9][0-9]{6}|31[6-9][0-9]{5}|315[4-9][0-9]{4}|3153[6-9][0-9]{3})' 'max-age=0'
check X-Frame-Options '^(DENY|SAMEORIGIN)$'
check X-Content-Type-Options '^nosniff$'
check Referrer-Policy '^(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)$' 'unsafe-url'
check Permissions-Policy 'camera=\(\)'
check Cross-Origin-Opener-Policy '^same-origin'
for leak in Server X-Powered-By; do
  v=$(val "$leak"); [ -n "$v" ] && printf '⚠ %-26s %s (fingerprinting)\n' "$leak" "$v"
done
exit 0
```

::: info 🧪 FinPulse Lab: the header audit, vulnerable vs. secure
```console
qa@finpulse-lab:~$ bash tools/header_audit_en.sh "http://localhost:3000/"
HTTP/1.1 200 OK
✗ Content-Security-Policy    MISSING
✗ Strict-Transport-Security  MISSING
✗ X-Frame-Options            MISSING
✗ X-Content-Type-Options     MISSING
✗ Referrer-Policy            MISSING
✗ Permissions-Policy         MISSING
✗ Cross-Origin-Opener-Policy MISSING
⚠ Server                     FinPulse/1.0.0 (Node.js v22) (fingerprinting)
⚠ X-Powered-By               Express (fingerprinting)

qa@finpulse-lab:~$ bash tools/header_audit_en.sh \
  "http://localhost:3000/api/v1/auth/login"
HTTP/1.1 404 Not Found
✗ Content-Security-Policy    MISSING
✗ Strict-Transport-Security  MISSING
✗ X-Frame-Options            MISSING
✗ X-Content-Type-Options     MISSING
✗ Referrer-Policy            MISSING
✗ Permissions-Policy         MISSING
✗ Cross-Origin-Opener-Policy MISSING
⚠ Server                     FinPulse/1.0.0 (Node.js v22) (fingerprinting)
⚠ X-Powered-By               Express (fingerprinting)
```

These outputs (vulnerable above, secure below) are the real English output of `examples/s2/s2_02_header_audit_en.sh` from the CI run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48267371912 (the CSP nonce differs on every run).

The same audit on secure mode:

```console
qa@finpulse-lab:~$ bash tools/header_audit_en.sh "http://localhost:3000/"
HTTP/1.1 200 OK
✓ Content-Security-Policy    default-src 'self'; script-src 'self' 'nonce-T0FY/
8Pjyg6tVC5
✓ Strict-Transport-Security  max-age=31536000; includeSubDomains
✓ X-Frame-Options            DENY
✓ X-Content-Type-Options     nosniff
✓ Referrer-Policy            strict-origin-when-cross-origin
✓ Permissions-Policy         camera=(), microphone=(), geolocation=()
✓ Cross-Origin-Opener-Policy same-origin

qa@finpulse-lab:~$ bash tools/header_audit_en.sh \
  "http://localhost:3000/api/v1/auth/login"
HTTP/1.1 404 Not Found
✓ Content-Security-Policy    default-src 'self'; script-src 'self'
'nonce-r0fJzSfBVYJy7Os
✓ Strict-Transport-Security  max-age=31536000; includeSubDomains
✓ X-Frame-Options            DENY
✓ X-Content-Type-Options     nosniff
✓ Referrer-Policy            strict-origin-when-cross-origin
✓ Permissions-Policy         camera=(), microphone=(), geolocation=()
✓ Cross-Origin-Opener-Policy same-origin
```

- In vulnerable mode all seven headers are missing, and `Server` and `X-Powered-By` appear marked with `⚠`.
- In secure mode all are present with good values, and the fingerprinting headers are gone. The script truncates each value to 60 characters (`%.60s`), which is why the CSP line stops in the middle of the nonce; the nonce differs on every run.
- The second URL answers `404 Not Found`: the login route only accepts `POST`, and the script sends `GET`. That is still useful: you see that the secure mode also puts the headers on an error response, while the vulnerable one leaves them out there too.
- The script checks the **values**: a CSP with `'unsafe-inline'` would be marked `!` (exactly the case in challenge 9.6, `sec-s2-4`).
:::

![Fig. 6 — Header coverage by response type: vulnerable vs. secure](/images/sessions/security-testing-owasp/sec_s2_en/fig13_header_coverage.png)
<span class="image-caption">**Fig. 6** — Header coverage by response type: vulnerable vs. secure:</span>

- The columns are the five response types from Chapter 1's *Tester's Eye*: the home page, login, an API `200`, a `401` and a `404`. Each cell has its left half for vulnerable mode and its right half for secure mode.
- In secure FinPulse, the shared middleware puts the headers on **all** responses, errors included; in vulnerable mode they are missing everywhere.
- **Takeaway:** in real applications the matrix is rarely this uniform. Fill it in for your application: the empty cells are findings.

::: danger ⚖️ Authorised environments only
The audit script is passive (a single `GET`), but running it against dozens of domains that aren't yours is still unauthorised reconnaissance. Run it on the lab, on the environments in your rules of engagement and, as an exercise, on your company's applications **only** with the team's consent.
:::

::: warning 🕵️ Tester's Eye: A missing header is not automatically "Critical"
A missing `X-Content-Type-Options` on an API that serves only JSON to a mobile app has a small impact; missing it on the route that serves user-uploaded files (avatars, documents) can turn an upload into XSS. Report missing headers, but assess the severity **in context**: what content the route serves, who accesses it, which other protections exist. A report that says "7 missing headers = Critical" loses credibility; one that says "missing CSP + stored XSS confirmed in comments" is taken seriously immediately.
:::

## Chapter 4: Fingerprinting and the Information That Shouldn't Have Left 🕵️

::: info 🧠 Perspective
Before attacking, an attacker wants to know **what** they are attacking: which server, which framework, which version. With the exact version, they search the public vulnerability databases (NVD, vendor advisories) and choose the right exploit. The process is called *fingerprinting* and it is the first step of almost every automated attack. For QA, every piece of version information exposed needlessly is a finding.
:::

### 4.1 Where the information leaks from

![Fig. 7 — Fingerprinting: where versions leak and how they lead to a CVE](/images/sessions/security-testing-owasp/sec_s2_en/fig05_fingerprinting.png)
<span class="image-caption">**Fig. 7** — Fingerprinting: where versions leak and how they lead to a CVE:</span>

- **Headers:** `Server`, `X-Powered-By`, `X-AspNet-Version`, `Via`; sometimes even the order of the headers or the `ETag` format identifies the server.
- **Default error pages:** the framework's standard page (`Cannot GET /x`, Tomcat or IIS pages) and stack traces with library names.
- **Diagnostic routes:** `/metrics` (here `nodejs_version_info`), `/actuator/info`, `/server-status`, `phpinfo()` pages.
- **Static files:** `package.json`, `README`, comments in the HTML and the JavaScript bundle, library names and versions in CDN URLs.
- **HTTP methods:** the response to `TRACE` or `OPTIONS` and the format of `405` errors.
- **Takeaway:** product + version → NVD lookup → known exploit. Every link removed from the chain slows the attacker down; updating dependencies (Session 8) stops them.

### 4.2 Lab: what FinPulse says about itself

::: info 🧪 FinPulse Lab: fingerprinting, vulnerable vs. secure
```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -iE \
  '^(HTTP|server|x-powered-by):'
X-Powered-By: Express
Server: FinPulse/1.0.0 (Node.js v22)

qa@finpulse-lab:~$ curl -si -X TRACE "http://localhost:3000/" -H "X-Probe: qa-s2" \
  | head -n 8
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: message/http; charset=utf-8
Content-Length: 94
Date: Tue, 08 Dec 2026 14:46:27 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/metrics" | grep -E \
  '^(nodejs_version_info|process_uptime_seconds|HTTP)'
process_uptime_seconds 12
nodejs_version_info{version="v22.23.5"} 1
HTTP 200
```

The same commands on secure mode:

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -iE \
  '^(HTTP|server|x-powered-by):'

qa@finpulse-lab:~$ curl -si -X TRACE "http://localhost:3000/" -H "X-Probe: qa-s2" \
  | head -n 8
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST, PATCH, DELETE, OPTIONS
Content-Type: application/json; charset=utf-8
Content-Length: 61
Date: Tue, 08 Dec 2026 14:46:27 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/metrics" | grep -E \
  '^(nodejs_version_info|process_uptime_seconds|HTTP)'
HTTP 404
```

- **Headers:** in vulnerable mode, `Server` contains the product and the major Node.js version, and `X-Powered-By: Express` names the framework. In secure mode both are gone (`app.disable('x-powered-by')` and no `Server` header with a version), so the first command prints nothing. (The status line `HTTP/1.1 200 OK` appears in neither mode, because the filter requires `HTTP:` with a colon.)
- **`TRACE`:** in vulnerable mode the server answers `200` with `Content-Type: message/http`: the body (94 bytes) is the **echo** of your request, including the `X-Probe: qa-s2` header. The `head -n 8` filter stops the output before the body; run the command without `| head` to see the full echo. The method has no legitimate use in a modern application, and historically it was used to read otherwise protected headers (the *Cross-Site Tracing* attack). In secure mode: `405 Method Not Allowed`, with the `Allow` header listing the permitted methods.
- **`/metrics`:** in vulnerable mode the Prometheus metrics are public and include the exact Node.js version (`nodejs_version_info{version="v22.23.5"}`, more precise than the `v22` in the `Server` header) and the process uptime (`process_uptime_seconds`, different on every run). In secure mode: `404`.
:::

::: tip 💡 QualiAdept Analogy: "The badge with the safe's model"
A guard who openly wears a badge saying "Safe brand X, model 2019, firmware 1.2" doesn't make the safe weaker, but saves the burglar a week of research. Hiding the version isn't security in itself (*security through obscurity*), but there's no point in giving the information away either. The real fix remains upgrading the safe; the badge just shouldn't be worn.
:::

> 💡 Did you know? Hiding versions is an **information-reduction** measure, not a protection. The team must fix known vulnerabilities whether the version shows or not: automated scanners often try the exploits directly, without looking at the headers. That is why, in a report, fingerprinting usually has low severity, but it becomes important when the exposed version has known public vulnerabilities.

::: info 🧪 Reflection exercise
Think about the stack of the application you test (web server, framework, database, UI library). Through how many of the channels in Fig. 7 do you think the version of each component can be found out? Which one would you check first?
:::

## Chapter 5: Errors, Stack Traces and Exceptional Conditions ⚠️

::: info 🧠 Perspective
In functional testing, a well-handled error is an error with a clear message for the user. In security, what the message does **not** say also matters: no file path, no SQL query, no library version, no internal server name. OWASP Top 10:2025 even introduced a separate category, **A10 Mishandling of Exceptional Conditions**, because the way an application behaves when something goes wrong (unexpected input, unavailable service, timeout) is a constant source of vulnerabilities.
:::

### 5.1 What can leak in an error

| What appears in the response | Why it's dangerous | CWE |
|---|---|---|
| Stack trace with paths (`/app/lab/src/routes/reports.js:42`) | shows the code structure, the framework, the versions | CWE-209 |
| The raw database message (`SQLITE_ERROR: …`, `invalid input syntax for type integer`) | confirms the database type and helps build an injection (Session 5) | CWE-209 |
| The complete SQL query | the attacker sees the table and column names | CWE-209 |
| Internal hostnames and IPs (`db-internal-01:5432`) | the internal network map for SSRF (Session 7) | CWE-497 |
| Different messages for "user not found" and "wrong password" | account enumeration (Session 3) | CWE-204 |

### 5.2 How to trigger errors without breaking anything

You look for **unexpected inputs** on every channel from Session 1: text instead of a number (`/reports/abc`), broken JSON (`{broken`), the wrong type (`"limit":"abc"`), missing fields, unsupported methods (`DELETE` on a list), oversized bodies, wrong `Content-Type` headers. They are detection payloads: they don't modify data or block the service, but they immediately show how the application handles exceptions.

::: info 🧪 FinPulse Lab: triggered errors, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | head -n 1
HTTP/1.1 500 Internal Server Error

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "internal_error",
  "message": "invalid input syntax for type integer: \"abc\"",
  "stack": [
    "Error: invalid input syntax for type integer: \"abc\"",
    "    at getReport (/home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/src/routes/reports.js:35:13)",
    "    at /home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/src/routes/reports.js:54:18"
  ]
}

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d '{broken' | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Expected property name or '}' in JSON at position 1 (line 1 column
2)",
  "stack": [
    "SyntaxError: Expected property name or '}' in JSON at position 1 (line 1
column 2)",
    "    at JSON.parse (<anonymous>)",
    "    at parse (/home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/node_modules/body-parser/lib/types/
json.js:93:21)"
  ]
}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/nu-exista"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

The same requests on secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | head -n 1
HTTP/1.1 400 Bad Request

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Invalid report id"
}

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d '{broken' | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Malformed JSON body"
}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/nu-exista"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **The invalid id** `abc`: in vulnerable mode the server answers `500 Internal Server Error` with the raw "database" message and a stack trace with the absolute file path and line number (here the path on the GitHub Actions runner, `/home/runner/work/…/lab/src/routes/reports.js:35`; on your laptop you will see your local path). In secure mode: `400 Bad Request` with `Invalid report id`. Invalid client input is a client error (`4xx`), not a server error.
- **The broken JSON**: in vulnerable mode the body parser's error is returned with the library's stack trace (you can see the server uses Express and `body-parser`). In secure mode: `400 Malformed JSON body`, without details.
- **The non-existent route**: both modes answer `404` with the same generic message, without the framework's default page.
:::

![Fig. 8 — Error handling: what the client sees and what goes to the logs](/images/sessions/security-testing-owasp/sec_s2_en/fig06_error_handling.png)
<span class="image-caption">**Fig. 8** — Error handling: what the client sees and what goes to the logs:</span>

- On the left, **vulnerable** mode: the exception bubbles up unchanged to the client, with a technical message and a stack trace.
- On the right, **secure** mode: invalid input is rejected early with `400` and a clear message; an unexpected error becomes `500 Something went wrong` with a **`correlationId`** (a UUID).
- The complete details (stack trace, input, user) go **only** to the server log, under the same `correlationId`, where the team finds them in Sentry, Datadog or ELK.
- **Takeaway:** the client gets enough to report the problem ("corr-…"), the team gets everything it needs to fix it, and the attacker gets nothing useful.

### 5.3 "Fail open" vs. "fail closed"

The most dangerous error isn't the one that shows too much, but the one that **lets the request through**. Typical *fail open* examples: the authorisation service doesn't answer and the middleware "lets it pass this time"; verifying a token's signature throws an exception, and the code catches it and continues; the rate limit relies on an unavailable cache and is ignored. The design rule is **fail closed**: if a security control can't decide, the request is rejected. For the tester this means abuse cases of the type "what happens if dependency X doesn't answer?", tested on staging with the team's help (by stopping a service in a controlled way, not by attacking it).

::: warning 🕵️ Tester's Eye: A 500 on your input is almost always a bug
When a payload you sent produces a `500`, you have found at least a functional bug (validation is missing) and, very often, a security bug (the technical message leaks or, in Session 5, even an injection). Write down in the report the exact payload, the code, the body (with secrets masked) and whether the response differs between variations of the input: `abc` → 500, `1abc` → 404, `'` → 500 with another message. The differences between responses are often more valuable than any single response.
:::

## Chapter 6: CORS – Who May Read the API's Responses 🌐

::: info 🧠 Perspective
CORS (*Cross-Origin Resource Sharing*) is one of the most misunderstood configurations in web applications. Many developers see it as an "annoying console error" they make disappear with a permissive setting. For a tester, CORS is a **browser trust boundary** (Session 1): it decides whether a page from another site can read the data your API returns to the authenticated user.
:::

### 6.1 Same-Origin Policy, origin and site

The browser enforces the **Same-Origin Policy**: a page can send requests anywhere, but can **read** responses only from its own **origin**. The origin is the triple **scheme + host + port**.

![Fig. 9 — Origin and site: what the browser compares](/images/sessions/security-testing-owasp/sec_s2_en/fig07_origin_site.png)
<span class="image-caption">**Fig. 9** — Origin and site: what the browser compares:</span>

- `http://localhost:3000` and `http://localhost:3001` are **different origins** (different port), so a page on one can't read the other's responses without CORS.
- The **site** is broader: the scheme + the registrable domain, **without the port**. The two addresses above are therefore the **same site**. `https://app.finpulse.example` and `https://evil.finpulse.example` are the same site, but different origins.
- It matters for cookies: the `SameSite` attribute (Session 3) compares **sites**, not origins. Chrome and Edge treat cookies without `SameSite` as `Lax` by default and don't send them on `fetch` requests coming from **another site**; on the **same site** (another subdomain, another port) they do send them.
- **Takeaway:** misconfigured CORS is most dangerous when the attacker can run code on an origin of the same site (a taken-over subdomain, another internal application, an XSS on a neighbouring service) or when the cookie has `SameSite=None`.

### 6.2 How CORS works: simple requests and preflight

- A **simple request** (`GET`/`HEAD`/`POST` with simple headers) goes out directly; the server answers, and the browser looks at `Access-Control-Allow-Origin` (ACAO) to decide whether the page may **read** the response.
- A request with a "non-simple" method (`PATCH`, `DELETE`, `PUT`) or with special headers (`Authorization`, `Content-Type: application/json`) first triggers a **preflight**: an `OPTIONS` request with `Origin`, `Access-Control-Request-Method` and `Access-Control-Request-Headers`. The real request goes out only if the preflight response allows it.
- With **credentials** (cookies, `fetch(..., {credentials:'include'})`), the response must have `Access-Control-Allow-Credentials: true` **and** an explicit origin in ACAO. The combination `ACAO: *` + credentials is forbidden by browsers.

![Fig. 10 — A CORS preflight with credentials, step by step](/images/sessions/security-testing-owasp/sec_s2_en/fig08_cors_preflight.png)
<span class="image-caption">**Fig. 10** — A CORS preflight with credentials, step by step:</span>

- **(1)** The attacker's page, on `http://localhost:8081` (another origin, same site), calls `fetch` with the `PATCH` method and `credentials: 'include'`.
- **(2)** The browser first sends `OPTIONS` with `Origin`, the method and the requested headers.
- **(3)** A **vulnerable** server answers with the attacker's origin in ACAO, `Allow-Credentials: true` and an echo of the requested method and headers; a **secure** one sends no ACAO for an unknown origin.
- **(4)** Only if the preflight passes does the browser send the real request, with the victim's cookie; **(5)** the page reads the response.
- **Takeaway:** a CORS test always has two parts: the simple request (can the page **read**?) and the preflight (can the page **modify**?).

### 6.3 Lab: the CORS test with curl

`curl` doesn't enforce CORS (it isn't a browser), but it shows us exactly the headers on which the browser would decide. We send the same request with different origins and look at `Access-Control-*`:

::: info 🧪 FinPulse Lab: CORS, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://attacker.localhost:8081" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://attacker.localhost:8081
Access-Control-Allow-Credentials: true
Vary: Origin

qa@finpulse-lab:~$ curl -si -X OPTIONS "http://localhost:3000/api/v1/profile" -H \
  "Origin: http://attacker.localhost:8081" -H \
  "Access-Control-Request-Method: PATCH" -H \
  "Access-Control-Request-Headers: authorization, content-type" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://attacker.localhost:8081
Access-Control-Allow-Credentials: true
Vary: Origin
Access-Control-Allow-Methods: PATCH
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 86400

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://localhost:3000" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: null" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: null
Access-Control-Allow-Credentials: true
```

The same requests on secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://attacker.localhost:8081" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 200 OK
Vary: Origin

qa@finpulse-lab:~$ curl -si -X OPTIONS "http://localhost:3000/api/v1/profile" -H \
  "Origin: http://attacker.localhost:8081" -H \
  "Access-Control-Request-Method: PATCH" -H \
  "Access-Control-Request-Headers: authorization, content-type" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 204 No Content
Vary: Origin

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://localhost:3000" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: null" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
```

- **Foreign origin, simple request:** in vulnerable mode the server **reflects** `http://attacker.localhost:8081` in ACAO and adds `Access-Control-Allow-Credentials: true`. Any page on that origin can read the authenticated user's profile. In secure mode ACAO is missing: the browser will block the read.
- **Preflight with credentials:** in vulnerable mode the preflight answers `204` and echoes the `PATCH` method and the requested headers, with a one-day `Max-Age`: cross-origin modifications are allowed. In secure mode the preflight answers `204` but **without** ACAO, so the browser doesn't send the real request.
- **Allowlisted origin** (`http://localhost:3000`): in both modes it gets ACAO and credentials. That is the correct configuration: an explicit list of trusted origins.
- **`Origin: null`:** in vulnerable mode even `null` is reflected. The `null` origin can be produced by an attacker (a *sandboxed* iframe, a `data:` document or a local file), so it must **never** be in the allowlist.
:::

### 6.4 Lab: the impact demonstrated in a real browser

The headers above are the technical evidence; you demonstrate the impact in the browser. The Playwright test in the lab's suite starts a **local mini HTTP server** (`node:http`, on `127.0.0.1`, random port) that serves "the attacker's page" from `http://localhost:<port>` (a different origin from FinPulse, same site), logs the victim in to FinPulse through the session cookie and, from the attacker's page, tries to read her profile with `fetch(..., { credentials: 'include' })`. Below is the English copy from the EN source ZIP; in the repository the test titles are in Romanian ("o pagină de pe alt origin NU poate citi profilul victimei" [a page on another origin can NOT read the victim's profile], "aplicația însăși (origine din allowlist) citește profilul normal" [the application itself (allowlisted origin) reads the profile normally]):

```typescript
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Session 2, chapter 6
// English copy for the EN handout: same logic as the repository file, whose test
// titles and comments are in Romanian.
// CORS with credentials demonstrated in a REAL browser (Chromium): a page on
// another origin
// (http://localhost:<random port>, served by a mini HTTP server the test starts on
// 127.0.0.1)
// tries to read the logged-in user's profile with fetch(..., { credentials:
// 'include' }).
// Why a real server and not page.route(): a page "fulfilled" by Playwright has no
// IP address,
// and Chromium (Local Network Access) treats it as a public site and blocks every
// request to localhost –
// the test would pass in vulnerable mode too, proving nothing (found in CI, lab
// v3).
// The assertions describe the SECURE behaviour; in the "vulnerable" project the
// test is an expected failure.
let evilServer: Server;
let EVIL = '';

test.beforeAll(async () => {
  evilServer = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><title>evil</title><p>the attacker's page</p>');
  });
  await new Promise<void>((resolve) => evilServer.listen(0, '127.0.0.1', () => resolve()));
  EVIL = `http://localhost:${(evilServer.address() as AddressInfo).port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve) => evilServer.close(() => resolve()));
});

test.describe('S2 · CORS with credentials in the browser (FP-SEC-201)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('a page on another origin can NOT read the victim\'s profile', async ({ page, context, lab, baseURL, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-201 CORS reflects any Origin with credentials');
    const token = await lab.login(USERS.alice);
    // the victim is logged in to FinPulse (the session cookie exists in the
    // browser)
    await context.addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    // "the attacker's site": another origin (another port) on the same machine →
    // same-site, so the Lax cookie is sent
    await page.goto(`${EVIL}/steal.html`);
    const result = await page.evaluate(async (api) => {
      try {
        const r = await fetch(`${api}/api/v1/profile`, { credentials: 'include' });
        return { read: true, status: r.status, body: (await r.text()).slice(0, 200) };
      } catch (e) {
        return { read: false, error: String(e) };
      }
    }, baseURL);
    // secure: the browser blocks the read (TypeError: Failed to fetch), because
    // Access-Control-Allow-Origin is missing
    expect(result.read, JSON.stringify(result)).toBe(false);
  });

  test('the application itself (allowlisted origin) reads the profile normally', async ({ page, context, lab, baseURL }) => {
    const token = await lab.login(USERS.alice);
    await context.addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    await page.goto(`${baseURL}/login`);
    const status = await page.evaluate(async () => (await fetch('/api/v1/profile', { credentials: 'include' })).status);
    expect(status).toBe(200);
  });
});
```

- In the `secure` project, `fetch` throws `TypeError: Failed to fetch` (the read is blocked by the browser because ACAO is missing), so the first test passes.
- In the `vulnerable` project, the attacker's page reads Alice's profile (`status: 200` and the profile JSON): the test fails, exactly as `knownVulnerability()` announces.
- The second test confirms the fix doesn't break the application: FinPulse itself (an allowlisted origin) reads the profile normally.
- The real CI result: against SECURE both tests pass (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083); against VULNERABLE the first one is an expected failure and the second one passes (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363).

> 💡 Did you know? The first version of the test delivered the attacker's page straight from Playwright (`page.route()`), with no server. In CI the test passed in **vulnerable** mode too ("Expected to fail, but passed"): a page "invented" by Playwright has no IP address, and Chromium (the *Local Network Access* protection) treats it as a public site and blocks every `fetch` to `localhost`, regardless of CORS. The "green" test proved nothing. The lesson for QA: you must see a security test **fail** on the vulnerable variant before you trust its green on the fixed one. That is why the suite runs every test in both modes.

![Photo 4 — Passport control at the former Helmstedt–Marienborn border crossing](/images/sessions/security-testing-owasp/photos/sec_s2_border.jpg)
<span class="image-caption">**Photo 4** — Passport control at the former Helmstedt–Marienborn border crossing. CORS is a browser checkpoint: the server says which origins may pass; a server that answers "yes" to everyone has, in fact, abolished the border. Source: Vincent de Groot (videgro.net), Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Grensovergang-helmstedt-marienborn-paspoortcontrole-personenautos-04.JPG).</span>

### 6.5 CORS misconfigurations to look for

![Fig. 11 — When a CORS policy becomes dangerous](/images/sessions/security-testing-owasp/sec_s2_en/fig09_cors_decision.png)
<span class="image-caption">**Fig. 11** — When a CORS policy becomes dangerous:</span>

- **Reflecting any origin** + `Allow-Credentials: true`: the most serious, anyone reads the victim's data.
- **Accepting `null`**: the attacker easily produces the `null` origin.
- **Wrong validation with a regex or "ends with"**: `finpulse.test.evil.example` or `evilfinpulse.test` pass a filter that only checks that the string contains or ends with `finpulse.test`.
- **Accepting any subdomain**: a taken-over subdomain or one with XSS becomes the entry point.
- **`ACAO: *` without credentials** on an API that returns data based only on the IP or the internal network: this can also be a problem (intranet APIs).
- Missing `Vary: Origin` when the response depends on the origin can mix responses up in caches.
- **Takeaway:** the minimum test has four origins: none, allowlisted, foreign, `null`; plus a "look-alike" variant (prefix/suffix).

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-201 – The API reflects any `Origin` with `Access-Control-Allow-Credentials: true`; a page from another origin reads the authenticated user's data**

| Field | Value |
|---|---|
| Classification | OWASP A05:2021 / A02:2025 Security Misconfiguration · API8:2023 · CWE-942 Permissive Cross-domain Policy with Untrusted Domains · WSTG-CLNT-07 |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:P/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – personal and financial data of any user who visits a page controlled by the attacker |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; Chromium (Playwright) |
| Account used | `tenantA_user` (alice@alpha.finpulse.test) as the victim |

**Steps to reproduce:**

1. Log in as Alice (the `fp_session` cookie is set in the browser).
2. Send `GET /api/v1/profile` with `Origin: http://attacker.localhost:8081`: the response contains `Access-Control-Allow-Origin: http://attacker.localhost:8081` and `Access-Control-Allow-Credentials: true`.
3. Send the preflight `OPTIONS /api/v1/profile` with the same origin, `Access-Control-Request-Method: PATCH` and `Access-Control-Request-Headers: authorization, content-type`: the server allows the requested method and headers.
4. Open a page served from another local port (in the Playwright test: a mini server on `127.0.0.1`, random port, origin `http://localhost:<port>`) that runs `fetch('http://localhost:3000/api/v1/profile', {credentials:'include'})`.

**Expected result:** for an origin not in the allowlist, the response contains no `Access-Control-Allow-Origin`; in the browser, the read is blocked.

**Actual result:** the origin is reflected with credentials; the page on `http://localhost:<port>` reads Alice's complete profile (evidence: the transcript in 6.3 and the Playwright test `cors-browser.spec.ts`, failed in the `vulnerable` project). `Origin: null` is reflected too.

**Impact:** any site running on an origin the victim's browser considers the "same site" (another port, another subdomain, a compromised internal application), or any site at all if the cookie had `SameSite=None`, can read the authenticated user's data and send modifications on their behalf (the preflight allows `PATCH`).

**Fix recommendation:** an explicit allowlist of origins (`http://localhost:3000`, `http://localhost:3001` in the lab; the application's real domains in production), **exact** string comparison (no permissive regexes, no "ends with"), never `null`, `Allow-Credentials` only for allowlisted origins, `Vary: Origin` on responses. An automated regression test in the Playwright suite.

**Retest:** in `FINPULSE_MODE=secure`, foreign origins and `null` get no ACAO, the preflight doesn't allow them, and the `cors-browser.spec.ts` test passes (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **fixed (verified)**.
:::

> 💡 Did you know? If the attacker could use **only** a different site (not the same site), Chrome's default `SameSite=Lax` cookies would block the attack, and `AT` (attack requirements) would become `P`: the score drops to **6.0 (Medium)**. That doesn't mean the bug disappears: Firefox and Safari have other default rules, and the application shouldn't rely on a browser's default behaviour. Compute both variants and explain them in the report.

::: danger ⚖️ Authorised environments only
The impact demonstration is done **only** with local pages (a mini server on `127.0.0.1`, started and stopped by the test) and with the test accounts. Don't publish on the Internet a page that reads real APIs, not even "just for a demo".
:::

## Chapter 7: Operational and Diagnostic Routes, and GraphQL 🚪

::: info 🧠 Perspective
Every framework comes with "service doors": monitoring, health, metrics, documentation and debug endpoints. They are useful for the operations team, but they are **attack surface** (Session 1, rows ASM-10/ASM-15 of the matrix). Most public configuration incidents need no exploit at all: someone finds a service door left open.
:::

### 7.1 The route checklist before sign-off

| Route (examples) | What it can expose | Expected response in production | WSTG / CWE |
|---|---|---|---|
| `/.env`, `/config.json`, `/.git/HEAD`, `*.bak`, `*.old` | secrets, keys, the code history | `404` (the files are not served at all) | WSTG-CONF-04 · CWE-538 |
| `/metrics`, `/actuator/env`, `/actuator/heapdump`, `/server-status`, `/debug/pprof` | configuration, environment variables, memory, versions | `404` publicly; internal network + authentication only | WSTG-CONF-05 · CWE-497 |
| `/actuator/health`, `/healthz` | just the service status | `200 {"status":"UP"}`, no details | – |
| `/swagger-ui`, `/api-docs`, `/openapi.json` | the complete API map | disabled or protected in production | WSTG-CONF-05 |
| `/graphql` with introspection | the full schema: types, fields, mutations | introspection disabled in production | WSTG-APIT-01 · CWE-200 |
| `/uploads/` (directory listing) | the list of all uploaded files | `404` or `403`, no listing | WSTG-CONF-04 · CWE-548 |
| `robots.txt`, `sitemap.xml` | public by definition; sometimes list "secret" paths | fine, but check the listed paths | WSTG-INFO-03 |

![Fig. 12 — The FinPulse operational routes and what each exposes](/images/sessions/security-testing-owasp/sec_s2_en/fig10_ops_routes.png)
<span class="image-caption">**Fig. 12** — The FinPulse operational routes and what each exposes:</span>

- On the left, the routes we inventory; on the right, what an anonymous visitor learns from each in vulnerable mode.
- `/.env` and `/actuator/env` give **secrets** (the database password, the JWT key); with `JWT_SECRET=secret`, in Session 3 you will be able to sign an admin token yourself.
- `/metrics` gives versions and activity; `/uploads/` gives the file list; `/graphql` gives the API map.
- `/actuator/health` is the only route that can stay public, but only with `{"status":"UP"}`.
- **Takeaway:** a single exposed operational route can be worth more to an attacker than ten UI bugs.

### 7.2 Lab: the inventory of operational routes

::: info 🧪 FinPulse Lab: operational routes, vulnerable vs. secure
```console
qa@finpulse-lab:~$ for p in /.env /.git/HEAD /config.json /metrics \
  /actuator/health /actuator/env /actuator/heapdump /swagger-ui /api-docs \
  /uploads/ /robots.txt; do printf '%-20s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/.env                200
/.git/HEAD           404
/config.json         404
/metrics             200
/actuator/health     200
/actuator/env        200
/actuator/heapdump   404
/swagger-ui          404
/api-docs            404
/uploads/            200
/robots.txt          404

qa@finpulse-lab:~$ curl -s "http://localhost:3000/.env" | sed -E 's/=.+/=***/'
# FinPulse – FAKE secrets for the lab (never real)
NODE_ENV=***
DB_HOST=***
DB_USER=***
DB_PASSWORD=***
JWT_SECRET=***
STRIPE_KEY=***
AWS_ACCESS_KEY_ID=***
SMTP_PASSWORD=***

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/env" | jq -c \
  '(.propertySources[0].properties | keys?) // .'
["DB_PASSWORD","FINPULSE_MODE","JWT_SECRET","NODE_ENV","NODE_VERSION",
"STRIPE_KEY"]

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/health"
{"status":"UP"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/uploads/" | head -n 6
<!doctype html><html><head><title>Index of /uploads/</title></
head><body><h1>Index of /uploads/</h1><ul></ul></body></html>
```

The same inventory on secure mode:

```console
qa@finpulse-lab:~$ for p in /.env /.git/HEAD /config.json /metrics \
  /actuator/health /actuator/env /actuator/heapdump /swagger-ui /api-docs \
  /uploads/ /robots.txt; do printf '%-20s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/.env                404
/.git/HEAD           404
/config.json         404
/metrics             404
/actuator/health     200
/actuator/env        404
/actuator/heapdump   404
/swagger-ui          404
/api-docs            404
/uploads/            404
/robots.txt          404

qa@finpulse-lab:~$ curl -s "http://localhost:3000/.env" | sed -E 's/=.+/=***/'
{"error":"not_found","message":"Resource not found"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/env" | jq -c \
  '(.propertySources[0].properties | keys?) // .'
{"error":"not_found","message":"Resource not found"}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/health"
{"status":"UP"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/uploads/" | head -n 6
{"error":"not_found","message":"Resource not found"}
```

- **The inventory:** in vulnerable mode, `/.env`, `/metrics`, `/actuator/env` and `/uploads/` answer `200` to anyone. In secure mode all of them answer `404`, except `/actuator/health`. The routes that exist in neither mode (`/.git/HEAD`, `/swagger-ui`, `/robots.txt` etc.) answer `404` in both: we keep them in the checklist, because they exist in other applications.
- **`/.env` masked:** we showed only the **keys** (`DB_PASSWORD=***`), not the values. You do the same in the report: the evidence is that the file is served and which kinds of secrets it contains, not their value (rule 4 from Session 1).
- **`/actuator/env`:** the application's environment properties, secrets included (`DB_PASSWORD`, `JWT_SECRET`, `STRIPE_KEY`), are public in vulnerable mode. The command prints only the key names (`keys`), not the values. The `.env` file additionally contains `AWS_ACCESS_KEY_ID` and `SMTP_PASSWORD`: two different leak sources for the same kinds of secrets.
- **`/actuator/health`:** `{"status":"UP"}` in both modes; a minimal health check is acceptable and is not a finding.
- **`/uploads/`:** the directory listing shows the names of all uploaded files (in the lab the folder is empty after a reset).
:::

> 💡 Did you know? For a real `.env` exposed publicly, the vector `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N` (anyone, effortlessly, reads secrets that also give access to **other** systems, for example the database) gives **9.2 (Critical)**, computed with the official FIRST code. The impact on subsequent systems (`SC:H`) is what makes the difference compared with simple fingerprinting.

### 7.3 GraphQL: introspection

A GraphQL API has a single endpoint (`/graphql`), and the client describes in the query which data it wants. **Introspection** is a standard GraphQL feature that lets the client ask for the **schema** itself: the types, fields, arguments and mutations. It is very useful in development (tools like GraphiQL use it) and very dangerous in production: the attacker gets the complete API documentation for free, including the fields and mutations the UI doesn't use.

::: info 🧪 FinPulse Lab: GraphQL introspection, vulnerable vs. secure
```console
qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | head -n 1
HTTP/1.1 200 OK

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | jq -c \
  '(.data.__schema.types // empty | map(.name)), (.errors // empty)'
["Query","Mutation","User","Report","Invoice","Order","Wallet","Transaction",
"Customer","AdminExport","String","Int","Float","Boolean","ID"]

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __type(name: \"User\") { name fields { name } } }"}' | jq -c '.'
{"data":{"__schema":{"queryType":{"name":"Query"},
"mutationType":{"name":"Mutation"},"types":[{"name":"Query"},{"name":"Mutation"},
{"name":"User"},{"name":"Report"},{"name":"Invoice"},{"name":"Order"},
{"name":"Wallet"},{"name":"Transaction"},{"name":"Customer"},
{"name":"AdminExport"},{"name":"String"},{"name":"Int"},{"name":"Float"},
{"name":"Boolean"},{"name":"ID"}]}}}
```

The same queries on secure mode:

```console
qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | head -n 1
HTTP/1.1 400 Bad Request

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | jq -c \
  '(.data.__schema.types // empty | map(.name)), (.errors // empty)'
[{"message":"GraphQL introspection is disabled"}]

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __type(name: \"User\") { name fields { name } } }"}' | jq -c '.'
{"errors":[{"message":"GraphQL introspection is disabled"}]}
```

- In vulnerable mode, `__schema` returns the list of types, including `User`, `Wallet`, `AdminExport`: exactly the target list for Sessions 4 and 7.
- The third request, `__type(name: "User")`, returns the whole `__schema` object in the lab, not the fields of the `User` type: the demo endpoint answers any introspection query with the same fixed response. On a real GraphQL server, the same query would return the list of the `User` type's fields.
- In secure mode: `400` with `GraphQL introspection is disabled`, for both introspection queries.
- The lab's GraphQL endpoint implements only introspection (it is an S2 demo); in a real application you would go on to test authorisation on every field and every mutation, and the depth and complexity limits of queries.
:::

![Fig. 13 — What the attacker learns from GraphQL introspection](/images/sessions/security-testing-owasp/sec_s2_en/fig11_graphql_introspection.png)
<span class="image-caption">**Fig. 13** — What the attacker learns from GraphQL introspection:</span>

- A single query `{ __schema { types { name } } }` gives the list of all types; a second one, `__type(name: "User")`, gives the fields of a type (on a real GraphQL server; the lab's demo endpoint returns the same type schema).
- From the schema the attacker learns the names of sensitive fields (for example `passwordHash`, `apiKey`), administrative mutations and relations between objects.
- Without introspection, the same information is much harder to get (by guessing or from the JavaScript bundle).
- **Takeaway:** disabled introspection doesn't fix authorisation, but it removes the free map. Per-field authorisation remains mandatory.

::: warning 🕵️ Tester's Eye: Compare the inventory with the documentation and across environments
Run the same route inventory on **every** environment you have access to (dev, test, staging) and compare the results. The differences are the most interesting part: a debug route active only on staging, a `swagger-ui` left open in a single environment, an old API version (`/api/v0`) that still answers. These are exactly the problems of **API9:2023 Improper Inventory Management** and, often, the configurations that reach production "by mistake".
:::

## Chapter 8: Environment Configuration, Automated Checks and the AI Co-pilot ⚙️

::: info 🧠 Perspective
Almost all the problems in this session have the same cause: a correct application run with the wrong **configuration**. Debug on in production, insecure default values, a `.env` file copied into the public directory, an internal dashboard published without a password. In the Linux course you learned to check file permissions and environment variables on a runner; here we apply the same discipline at application and environment level.
:::

### 8.1 Environment parity and default configurations

| Check | Why it matters | How you check |
|---|---|---|
| The run mode (`NODE_ENV=production`, Spring profile `prod`, `DEBUG=False`) | development mode shows stack traces and enables debug routes | a triggered error + the route inventory |
| Secrets come from environment variables or a vault, not from files in the public directory | a statically served `.env` = public secrets | `GET /.env`, search in the JS bundle |
| Default accounts and passwords changed (admin/admin, `123456`) | the oldest configuration problem | a component checklist (database, dashboards, broker) |
| Internal dashboards and consoles (Kubernetes, Grafana, Kibana, Jenkins) not publicly exposed | a console without a password is direct access to the infrastructure | the port and subdomain inventory, with the infrastructure team's consent |
| Security headers set in one place for all responses (proxy or shared middleware) | otherwise some routes are left without them | the header audit on 5 response types |
| CORS configured from the same list of origins in every environment | the "temporary" staging allowlist ends up in production | the four-origin test |
| Differences between environments are documented and justified | "it works on staging" hides different configurations | comparing the inventories |

![Fig. 14 — The 5-minute configuration audit: the QualiAdept flow](/images/sessions/security-testing-owasp/sec_s2_en/fig12_five_minute_audit.png)
<span class="image-caption">**Fig. 14** — The 5-minute configuration audit: the QualiAdept flow:</span>

- **Minute 1:** the headers on the home page and on an API response (the `header_audit.sh` script).
- **Minute 2:** fingerprinting (`Server`, `X-Powered-By`, `TRACE`).
- **Minute 3:** triggered errors (invalid id, broken JSON): stack trace or generic message?
- **Minute 4:** CORS with four origins (none, allowlisted, foreign, `null`) + preflight.
- **Minute 5:** the inventory of operational routes and GraphQL introspection.
- **Takeaway:** five minutes, five categories, the same order on every release candidate. The result goes into the Attack Surface Matrix and, for everything that can be automated, into the Playwright suite.

![Fig. 15 — Environment parity: same application, different configurations](/images/sessions/security-testing-owasp/sec_s2_en/fig15_environment_parity.png)
<span class="image-caption">**Fig. 15** — Environment parity: same application, different configurations:</span>

- The columns are the environments (dev, test/staging, production), the rows are the configurations from the table above.
- Some differences are **intentional** (debug only in dev, introspection only over VPN on staging, a CORS allowlist with each environment's domains); others must not exist (missing security headers, default accounts, public consoles).
- **Takeaway:** ask the team for this table, filled in, before sign-off. Any cell nobody can explain is a risk.

### 8.2 The session's test matrix (WSTG)

| ID | What you check | How | WSTG | Expected result (secure) |
|---|---|---|---|---|
| CF-01 | Security headers are present on all response types | `header_audit.sh`, DevTools | WSTG-CONF-12, WSTG-CONF-07, WSTG-CONF-14 (latest) | CSP with nonce, 1-year HSTS, XFO DENY, nosniff, Referrer-Policy, Permissions-Policy |
| CF-02 | Header values are safe | `header_audit.sh` (the "weak" check) | WSTG-CONF-12 | no `'unsafe-inline'`, `*`, `max-age=0` |
| CF-03 | The server doesn't announce product and version | `curl -sI` | WSTG-INFO-02, WSTG-INFO-08 | no `X-Powered-By`, no version in `Server` |
| CF-04 | Unnecessary HTTP methods are disabled | `curl -X TRACE`, `OPTIONS` | WSTG-CONF-06 | `TRACE` → `405` |
| CF-05 | Errors are generic, without stack traces | invalid input, broken JSON | WSTG-ERRH-01, WSTG-ERRH-02 | `400` with a generic message; `500` with `correlationId` |
| CF-06 | CORS: a foreign origin and `null` are not reflected | `curl` with 4 origins + Playwright in the browser | WSTG-CLNT-07 | no ACAO for unknown origins |
| CF-07 | CORS: the preflight allows no methods and headers for unknown origins | `curl -X OPTIONS` | WSTG-CLNT-07 | `204` without ACAO |
| CF-08 | Configuration and backup files are not served | the route inventory | WSTG-CONF-04 | `404` |
| CF-09 | Admin and diagnostic interfaces are not public | the route inventory | WSTG-CONF-05 | `404` / authentication; minimal health |
| CF-10 | GraphQL introspection is disabled | `POST /graphql` with `__schema` | WSTG-APIT-01 | `400 GraphQL introspection is disabled` |
| CF-11 | Directory listing is disabled | `GET /uploads/` | WSTG-CONF-04 | `404` |
| CF-12 | Pages with personal data are not cached | `curl -sI` on pages after login | WSTG-ATHN-06 | `Cache-Control: no-store` |

### 8.3 The session's Playwright suite

The lab's `security-tests/tests/s2/misconfiguration.spec.ts` file automates almost the whole matrix above: headers on three response types, fingerprinting, the CSP nonce change, generic errors, CORS (foreign and allowlisted), exposed routes, GraphQL introspection and `TRACE`. Here are two of the tests, exactly as they are in the suite:

```typescript
test('CSP nonce changes on every response', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A05 no CSP');
  const a = (await request.get('/login')).headers()['content-security-policy'];
  const b = (await request.get('/login')).headers()['content-security-policy'];
  expect(a).toBeTruthy();
  expect(a).not.toEqual(b);
});
```

```typescript
test('CORS: a foreign origin is NOT reflected', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A05 CORS reflects any Origin with credentials');
  const r = await request.get('/api/v1/reports', { headers: { Origin: 'https://evil.example' } });
  expect(r.headers()['access-control-allow-origin']).toBeUndefined();
  const pre = await request.fetch('/api/v1/reports', {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'DELETE' },
  });
  expect(pre.headers()['access-control-allow-origin']).toBeUndefined();
});
```

The session's third file, `cors-browser.spec.ts`, you saw in section 6.4: it demonstrates the CORS impact in the browser, not just the headers. Running it, as in Session 1:

```bash
cd security-tests
npx playwright test tests/s2 --project=secure        # all green
npx playwright test tests/s2 --project=vulnerable    # findings show as "expected to fail"
```

> 💡 Did you know? In Session 8 the same tests become a **security gate** in GitHub Actions, together with the **OWASP ZAP baseline scan**. ZAP baseline is a **passive** scanner: it sends no payloads, it only analyses the responses and flags exactly the categories of this session (missing headers, cookies without attributes, version disclosure). What you check manually today you will see reported automatically on every pull request.

::: warning 🕵️ Tester's Eye: Found in our own lab – the password in the URL (ZAP 10024)
The course lab went through this gate itself, and ZAP found a real defect nobody had noticed. On the third run of the `security-gates` pipeline (https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48078438677), the ZAP baseline reported, against **secure** mode, warning **10024 – Information Disclosure: Sensitive Information in URL**: while exploring (*spider*), ZAP submitted the login form without running the page's JavaScript and ended up at `GET /login?email=…&password=…`.

**The cause.** The login form had no `method` and `action` attributes, because the page submitted it through JavaScript (`fetch` with JSON). Without JavaScript (a crawler, an old browser, a half-loaded page, a user pressing Enter too early), the browser uses the defaults: `GET` to the same page, with every field in the query string. The password would have ended up in the browser history, in the server and proxy logs and in the `Referer` header. The Playwright tests didn't catch it, because they always run with JavaScript enabled.

**The fix.** Every JavaScript-driven form got `method="post"` and an explicit `action` (login: `action="/api/v1/auth/login"`, comments and avatar with their own API route, the profile form with `method="post"`), in both modes. **The retest:** on the next run, ZAP vs SECURE reported 0 FAIL and 0 WARN. In the final lab version (v4) the forms also got the anti-CSRF token (a hidden `csrf_token` + the `fp_csrf` cookie, see 2.1), and ZAP confirms that too: `PASS: Absence of Anti-CSRF Tokens [10202]` in run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (0 FAIL, 0 WARN). Rule 10202 is no longer ignored: the problem was fixed, not accepted as a risk.

**The lesson for QA:** every tool sees something different. Playwright checks the behaviour you described; a passive scanner like ZAP finds what you never thought of describing. A form without a `method` is as good a test case as a missing header: check the `method`/`action` attributes of every form in *Elements* and try the page with JavaScript disabled.
:::

### 8.4 The AI co-pilot for configuration review

::: info 🤖 AI Co-pilot – prompt + guardrails
AI is useful to **explain** a long CSP, to suggest a stricter policy and to remind you of headers you hadn't thought of. It is dangerous when you give it real secrets or when you accept "off the top of its head" claims about which browser supports what.

**Prompt template:**

```text
You are a QA engineer specialising in web application security (OWASP A05:2021 / A02:2025).
I am giving you the headers of an HTTP response from a TEST environment (secrets are masked with ***).
<paste here the output of `curl -sI https://staging.example.test/`>
Task:
1. Make a table: header, value, verdict (OK / WEAK / MISSING / FINGERPRINTING), reason, WSTG id.
2. For Content-Security-Policy: explain each directive and flag dangerous sources
   ('unsafe-inline', 'unsafe-eval', *, data:, overly broad domains).
3. Propose a stricter policy and say what it might break in the UI (to be checked by the team).
4. Don't invent headers that are not in the list. Mark with [TO VERIFY] any statement
   about browser support or deprecated headers.
```

**Guardrails – what you do NOT take at face value:**

- **Deprecated headers presented as mandatory** (`X-XSS-Protection: 1; mode=block`, `Expect-CT`, HPKP): check the OWASP HTTP Headers Cheat Sheet.
- **"Production-ready" CSP policies** generated by AI: they almost always break something (inline scripts, fonts, analytics). Test them first with `Content-Security-Policy-Report-Only`.
- **CORS claims** like "the browser blocks it anyway": check in the browser (the test in 6.4), not in a chat.
- **Real secrets:** never paste `.env` values, tokens or session cookies into an AI assistant. Mask them first (`***`).
- **Severity:** the severity decision and the CVSS score stay yours, computed in the FIRST calculator.
:::

### 8.5 Recap sheet

| Topic | Remember | Tool / check |
|---|---|---|
| HTTP anatomy | The response headers and the error bodies say the most | `curl -sI`, `curl -i`, DevTools Network |
| CSP | `default-src 'self'`, `script-src` with a fresh nonce, `object-src 'none'`, `frame-ancestors 'none'`; no `'unsafe-inline'` | `header_audit.sh`, the DevTools console |
| HSTS | `max-age=31536000` (one year), `includeSubDomains`; HTTPS only; `preload` for the first visit | `curl -sI` over HTTPS |
| Other headers | `nosniff`, `DENY` / `frame-ancestors`, `strict-origin-when-cross-origin`, `Permissions-Policy`, COOP, `no-store` | `header_audit.sh` |
| Fingerprinting | No `X-Powered-By`, no versions in `Server`, `TRACE` → `405`, `/metrics` private | `curl -sI`, `curl -X TRACE` |
| Errors | Invalid input → generic `4xx`; unexpected → `500` + `correlationId`; details only in the log | invalid input, broken JSON |
| CORS | Exact allowlist; never reflection or `null` with credentials; test the preflight too | `curl` with 4 origins, Playwright in the browser |
| Operational routes | `.env`, `actuator/env`, `metrics`, listings, introspection → `404` / private | the route inventory |
| Environments | Production without debug, without defaults, without public consoles; differences documented | comparing the inventories |
| OWASP | A05:2021 → **A02:2025** Security Misconfiguration; errors → also **A10:2025** | dual classification in reports |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Audit FinPulse security headers, exposed configuration files, and CORS policies directly in your browser in both **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes — or switch to **🐳 Localhost** to test against your local FinPulse instance.
:::

<SecurityLab id="sec-lab-s2-headers" />

<SecurityLab id="sec-lab-s2-cors" />

<SecurityLab id="sec-lab-s2-actuator" />

## Chapter 9: Interactive Challenges and the Practical Mission 🎮

::: info 🧠 Perspective
The **15 challenges** below are the ones on the Session 2 page of the QualiAdept LMS (the interactive challenge component): you choose the answer, press **Check** and get the explanation right away. Your progress is saved by the challenge **ID**. The order is progressive: first the **Easy** challenges, then **Medium**, then **Advanced** (5 easy, 7 medium, 3 advanced); each one names the handout section it practises. Try each challenge before reading the solution in the Appendix: most of them have a plausible distractor, built from the mistakes testers make most often when they start.

| Level | Challenges | What it asks of you |
|---|---|---|
| Easy | 9.1–9.5 | recognise the chapter's concept, applied to FinPulse |
| Medium | 9.6–9.12 | combine two ideas or read a real lab output |
| Advanced | 9.13–9.15 | find the subtle defect in an artefact (vector, scenario, test code) |
:::

> 💡 Did you know? The LMS component shows the explanation and the correct option even after a wrong answer. Read the explanation to the end; don't stop at the green colour: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 Where Do You See That the Browser Blocked the Read?

<InteractiveChallenge id="sec-s2-9" />

### 9.2 Auditing HTTP Security Headers

<InteractiveChallenge id="sec-s2-2" />

### 9.3 How Long Is One Year in HSTS?

<InteractiveChallenge id="sec-s2-7" />

### 9.4 The HTTP Method That Sends Your Own Request Back

<InteractiveChallenge id="sec-s2-8" />

### 9.5 Spot the Information Disclosure in an API Error Response

<InteractiveChallenge id="sec-s2-1" />

### 9.6 Present, but Useless

<InteractiveChallenge id="sec-s2-4" />

### 9.7 What Happens When the Control Can't Decide?

<InteractiveChallenge id="sec-s2-12" />

### 9.8 The CORS Test Step by Step

<InteractiveChallenge id="sec-s2-6" />

### 9.9 When Does a CORS Policy Become Dangerous?

<InteractiveChallenge id="sec-s2-3" />

### 9.10 Which Responses Are Configuration Findings?

<InteractiveChallenge id="sec-s2-5" />

### 9.11 The Introspection Field That Hands Out the API Map

<InteractiveChallenge id="sec-s2-14" />

### 9.12 The 5-Minute Configuration Audit, in Order

<InteractiveChallenge id="sec-s2-13" />

### 9.13 Same Site, but Different Origins

<InteractiveChallenge id="sec-s2-11" />

### 9.14 The CORS Allowlist That Also Accepts Foreign Origins

<InteractiveChallenge id="sec-s2-10" />

### 9.15 Why Does the CSP Test Request the Page Twice?

<InteractiveChallenge id="sec-s2-15" />

### 9.16 Practical mission: the "5-minute audit" for the FinPulse release candidate

The FinPulse team asks for your configuration sign-off for Friday's release. You work on the lab, in both modes.

**Deliverables:**

1. **The 5-minute audit report** (Fig. 14) for vulnerable mode: a table with the 12 checks from matrix 8.2, the result obtained and the verdict.
2. **Two complete vulnerability reports** in the QualiAdept format, chosen from your findings (for example: the exposed `/.env` and the stack trace from `/reports/abc`), each with a CVSS 4.0 vector computed in the FIRST calculator.
3. **The retest** on secure mode: the same table, with all checks passed (or with the explanation, if one doesn't pass).
4. **A new Playwright test** in `security-tests/tests/s2/` that checks something the suite doesn't cover yet (ideas: `Cache-Control: no-store` on `GET /api/v1/profile`, the security headers on a `404` response, `Origin: null` not reflected).
5. **Bonus:** extend `header_audit.sh` so it takes a list of URLs from a file and exits with code `1` if any header is missing (so it can stop a CI job).

**Acceptance criteria of the mission:**

- every check has the exact request and the relevant response (status + the headers or the body, with secrets masked);
- the reports have the OWASP 2021 **and** 2025 classification, CWE, WSTG, a CVSS vector and a concrete fix recommendation;
- the Playwright test passes in the `secure` project and fails (marked with `knownVulnerability`) in the `vulnerable` project;
- no request was sent outside the local lab.

## Bonus Chapter: Three Real Configuration Incidents 📰

::: info 🧠 Perspective
None of the incidents below needed a sophisticated exploit. A console without a password, a default setting nobody changed and a header that said "yes" to everyone. All three fall under **A05:2021 / A02:2025 Security Misconfiguration**, and all three would have been caught by this session's 5-minute audit.
:::

### B.1 Tesla (2018): the Kubernetes console without a password, and cryptocurrency mining

In February 2018, the research team of the cloud security firm **RedLock** published its discovery of a Tesla **Kubernetes** administration console reachable from the Internet **without a password**. One of the containers visible from the console held access credentials to the company's AWS cloud account. Attackers had got there before the researchers and were using Tesla's infrastructure for **cryptojacking** (mining cryptocurrency on someone else's resources), with concealment measures: a non-public mining pool, traffic hidden behind a CDN, and processor usage deliberately kept low so as not to trigger alerts. According to statements at the time, Tesla fixed the problem quickly after being notified and said the impact was limited to internal test vehicles, with no customer data.

![Photo 5 — A Tesla Model S](/images/sessions/security-testing-owasp/photos/sec_s2_tesla.jpg)
<span class="image-caption">**Photo 5** — A Tesla Model S. The 2018 incident had nothing to do with customers' cars, but with an infrastructure console left open: a configuration problem, not a product one. Source: Steve Jurvetson, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Red,_White_and_Blue_(Tesla_Model_S).jpg).</span>

**The lesson for QA:** infrastructure administration consoles (Kubernetes Dashboard, Jenkins, Grafana, Kibana) are operational routes exactly like `/actuator/env`, just at another level. The attack surface inventory must also include the infrastructure's **ports and subdomains**, checked together with the operations team. And the fact that the attackers were mining "quietly" shows why **A09 (logging and alerting)** matters: without alerts on unusual consumption, the abuse can last for months.

### B.2 Microsoft Power Apps portals (2021): about 38 million records exposed by a default setting

In August 2021, researchers at **UpGuard** announced that dozens of organisations using **Microsoft Power Apps portals** (among them large companies and public institutions managing, for example, COVID-19 vaccination and contact-tracing programmes) had publicly exposed, in total, about **38 million** records, including personal data. The cause was not a code vulnerability but a **default configuration**: the portals' data lists could be exposed through an OData API, and if the table-permissions option was not explicitly enabled, the data was accessible anonymously. Microsoft later changed the default behaviour so that permissions are enforced by default, and published checking tools for customers.

![Photo 6 — Building 92 on Microsoft's Redmond campus](/images/sessions/security-testing-owasp/photos/sec_s2_microsoft.jpg)
<span class="image-caption">**Photo 6** — Building 92 on Microsoft's Redmond campus. The Power Apps incident shows that even a mature platform can have a default value that, in the hands of hundreds of customers, becomes a security problem. Source: Jiaqian AirplaneFan, Wikimedia Commons, licence CC BY 3.0 (https://commons.wikimedia.org/wiki/File:Building_92_of_Microsoft_Redmond_Campus_-_panoramio.jpg).</span>

**The lesson for QA:** the "default setting" is a design decision with security impact (A04:2021 / A06:2025 *Insecure Design* meets *Misconfiguration* here). For every low-code or SaaS platform your team configures, add a row to the matrix "what data does the platform's API expose to an anonymous visitor?" and test it with an unauthenticated request, as in the inventory in 7.2.

### B.3 James Kettle (2016): "Exploiting CORS misconfigurations for Bitcoins and bounties"

In 2016, researcher **James Kettle** (PortSwigger) presented at the OWASP AppSec USA conference, and published on the PortSwigger blog, the study *Exploiting CORS misconfigurations for Bitcoins and bounties*. Analysing real applications (many of them in bug bounty programmes), he showed that reflecting the origin, trusting the `null` origin and wrong domain validation (checking the prefix or suffix) were surprisingly common, including on APIs with credentials. The example that gave the title: on a bitcoin trading platform, the CORS configuration would have allowed a malicious site to read the sensitive data of authenticated users, enough, by his account, to put their funds at risk. The problem was reported responsibly.

![Photo 7 — A physical bitcoin coin](/images/sessions/security-testing-owasp/photos/sec_s2_bitcoin.jpg)
<span class="image-caption">**Photo 7** — A "physical" bitcoin coin, a collector's item. James Kettle's study showed that a single line of CORS configuration can put real funds at risk, without any bug in the application's logic. Source: Bits86, Wikimedia Commons, licence CC0 (public domain dedication) (https://commons.wikimedia.org/wiki/File:2014_Pure_Gold_Physical_Bitcoin_China_Mint.jpg).</span>

**The lesson for QA:** this session's four-origin CORS test (none, allowlisted, foreign, `null`) plus a "look-alike" origin covers exactly the patterns Kettle found. It is a one-minute test, easy to automate, that deserves a place in the regression suite of any API with credentials.

::: info 🧪 Reflection exercise
For each of the three incidents, write a single row in the Attack Surface Matrix (entry point, channel, authentication, OWASP check, WSTG) that, tested in time, would have caught the problem. Which of them could have been caught by an automated scanner and which only by a person?
:::

## Appendix: Solutions and Hints

### Solutions to the interactive challenges (Chapter 9)

#### 9.1 – Where Do You See That the Browser Blocked the Read? (`sec-s2-9`, Easy)

**Correct answer:** B) Console: the "blocked by CORS policy…" error message.

**Explanation:** B – correct: the Console tab shows the blocks enforced by the browser (CORS, CSP violations). Network shows what the server answered (here `200` without `Access-Control-Allow-Origin`) and Console shows what the browser did with it. You need both as evidence. A – wrong: Application → Cookies is for cookie attributes (S3/S6), not for the CORS block. C – wrong: the nonce belongs to CSP, not CORS. D – wrong: in Sources you look for hidden routes in the bundle, not CORS decisions. E – wrong: the duration says nothing about the origin policy. The rule from 1.2: you find in the browser or ZAP, you demonstrate and automate with `curl` and Playwright.

#### 9.2 – Auditing HTTP Security Headers (`sec-s2-2`, Easy)

**Correct answer:** A + B + C

**Explanation:** A, B, C – correct: HSTS forces the browser onto HTTPS only (no downgrade), `nosniff` stops a file being interpreted as another MIME type (e.g. an "image" upload executed as script), CSP restricts script/style/frame sources (second line of defence against XSS). D – wrong: `X-Powered-By: Express` (sent by FinPulse VULNERABLE, next to `Server: FinPulse/1.0.0 (Node.js v22)`) protects nothing and only helps fingerprinting. Remove it (`app.disable('x-powered-by')`), along with the version in `Server`.

#### 9.3 – How Long Is One Year in HSTS? (`sec-s2-7`, Easy)

**Accepted answers:** `31536000`, `max-age=31536000`, `31536000 s`, `31536000s`, `31536000 secunde`, `31536000 seconds`, `31.536.000`, `31,536,000`

**Explanation:** 365 × 24 × 3600 = 31536000 seconds, so `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`. As QA, check the header is sent on HTTPS responses (browsers ignore it over HTTP) and that `max-age` is not `0`. `max-age=0` deletes the policy from the browser. Small values such as `300` are only for initial testing. `86400` is just one day.

#### 9.4 – The HTTP Method That Sends Your Own Request Back (`sec-s2-8`, Easy)

**Accepted answers:** `TRACE`, `-X TRACE`, `curl -X TRACE`

**Explanation:** TRACE – it has no legitimate use in a modern application and was historically used to read otherwise protected headers (Cross-Site Tracing). The fix is `405` + `Allow: GET, HEAD, POST, PATCH, DELETE, OPTIONS` (exactly what secure FinPulse does). OPTIONS is the CORS preflight, not an echo, HEAD returns only the response headers, and GET/DELETE do not echo the request. Classification: A05:2021 / A02:2025, WSTG-CONF-06 (HTTP Methods).

#### 9.5 – Spot the Information Disclosure in an API Error Response (`sec-s2-1`, Easy)

**Correct answer:** Line 3: `"trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"`

**Explanation:** Line 3 leaks the stack trace, the server file path (`/srv/finpulse/api/ledger.ts:112`), the PostgreSQL version and the internal hostname `db-internal-01:5432`, exactly what an attacker needs to pick an exploit (A05:2021, CWE-209, WSTG-ERRH-01). Lines 1–2 are normal (status + content type). Line 4 (`correlationId`) is the good practice: the client only gets a generic message plus the ID, the details stay in the server log.

#### 9.6 – Present, but Useless (`sec-s2-4`, Medium)

**Correct answer:** Line 1: `Content-Security-Policy: default-src * 'unsafe-inline' 'unsafe-eval'`

**Explanation:** Line 1: `default-src *` allows any origin, `'unsafe-inline'` allows inline `<script>` and `onerror=` handlers, and `'unsafe-eval'` allows `eval()`, so the CSP blocks practically no XSS. FinPulse secure mode uses: `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`. The other lines have good values: 1-year HSTS, `nosniff`, strict Referrer-Policy, restrictive Permissions-Policy, `X-Frame-Options: DENY` (clickjacking, S6). Takeaway: a header being present does not mean it protects, so always check the value.

#### 9.7 – What Happens When the Control Can't Decide? (`sec-s2-12`, Medium)

**Correct answer:** C) A "fail open" defect (A10:2025 / A07:2021): the control must reject the request when it cannot decide.

**Explanation:** C – correct: this is classic "fail open". Signature verification throws, the code catches the exception and continues, so authentication disappears exactly when a dependency goes down. The rule is "fail closed": answer `503`/`401` and serve no data. In 2025 the new category A10 Mishandling of Exceptional Conditions covers exactly this kind of logic; in the 2021 numbering you link it to A07 (authentication). A – wrong: an attacker would only need to cause (or wait for) an outage. B – wrong: the log level is secondary to the requests let through. D – wrong: a controlled outage is the recommended test method, and the defect is real. E – wrong: a cache does not fix a control that lets everything through.

#### 9.8 – The CORS Test Step by Step (`sec-s2-6`, Medium)

**Correct answer:**

1. Send the baseline request with the `tenantA_user` token and no `Origin` header, and record the response
2. Resend the same request with `Origin: http://attacker.localhost:8081`
3. Inspect `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials` in the response
4. Prove the impact: a local page served on `http://attacker.localhost:8081` reads the response with `fetch(…, {credentials:'include'})`
5. Report and retest with `FINPULSE_MODE=secure`: the unauthorised origin no longer receives `Access-Control-Allow-Origin`

**Explanation:** Baseline → change one variable (`Origin`) → read the evidence in the headers → prove real browser impact (locally only) → report + retest in SECURE. Skip the baseline and you cannot show the difference comes from `Origin`. Skip the impact demo and the report stays "theoretical" and gets low priority. The retest closes the loop: in SECURE the unauthorised origin gets no `Access-Control-Allow-Origin` (allowlist: only `http://localhost:3000` and `http://localhost:3001`).

#### 9.9 – When Does a CORS Policy Become Dangerous? (`sec-s2-3`, Medium)

**Correct answer:** B) Any malicious site the victim visits can make authenticated requests and read their private data.

**Explanation:** B – correct: if the server reflects any `Origin` and also sends `Access-Control-Allow-Credentials: true`, the browser lets the attacker's page (`fetch(url, {credentials:'include'})`) read the response with the victim's data (A05:2021, CWE-942, WSTG-CLNT-07). A – wrong: CORS is enforced by the browser based on the server's response, and the victim's cookie IS sent, which is why it is dangerous. C – wrong: the preflight is not the risk, the data leak is. D – wrong: browsers only block `*` together with credentials; an explicitly reflected origin passes.

#### 9.10 – Which Responses Are Configuration Findings? (`sec-s2-5`, Medium)

**Correct answer:** A + B + C

**Explanation:** A – correct: a publicly served `.env` leaks secrets (fake here). With `JWT_SECRET=secret` you can sign admin tokens (S3). B – correct: `/actuator/env` exposes configuration and possibly credentials, so disable it or put it behind admin auth on an internal network. C – correct: GraphQL introspection enabled in production gives anyone the full API map. Disable or restrict it. D – wrong: `401` without a token is exactly the correct behaviour, and the message is generic. E – wrong: a minimal health check without details is acceptable (in SECURE `/.env` and `/actuator/env` return `404`, and GraphQL answers `400` "GraphQL introspection is disabled").

#### 9.11 – The Introspection Field That Hands Out the API Map (`sec-s2-14`, Medium)

**Accepted answers:** `__schema`, `{ __schema { types { name } } }`, `__schema { types { name } }`, `query { __schema { types { name } } }`

**Explanation:** `__schema` – the query `{ __schema { types { name } } }` returns every type. On a full GraphQL server, `__type(name: "User") { fields { name } }` then gives a type's fields (e.g. `passwordHash`, `apiKey`); the FinPulse lab only implements `__schema`, so in vulnerable mode that query returns the same type list. Secure FinPulse: `400 {"errors":[{"message":"GraphQL introspection is disabled"}]}`. `__type` gives a single type, and `__typename` only gives the current object's type name. Disabled introspection does not fix per-field authorisation, but it removes the free map (A05:2021 / A02:2025, API9:2023).

#### 9.12 – The 5-Minute Configuration Audit, in Order (`sec-s2-13`, Medium)

**Correct answer:**

1. The security headers on the home page and on an API response (`header_audit.sh`)
2. Fingerprinting: `Server`, `X-Powered-By`, the `TRACE` method
3. Triggered errors (invalid id, broken JSON): stack trace or generic message?
4. CORS with four origins (none, allowlisted, foreign, `null`) + preflight
5. The inventory of operational routes and GraphQL introspection

**Explanation:** The order from 8.1 (Fig. 14): minute 1 – headers, minute 2 – fingerprinting, minute 3 – triggered errors, minute 4 – CORS with four origins and preflight, minute 5 – operational routes (`/.env`, `/metrics`, `/actuator/*`, `/uploads/`) and GraphQL. What matters is less the "right" order itself than doing it the SAME way on every release, so you can compare results across versions and environments. The results go into the Attack Surface Matrix, and whatever can be automated goes into the Playwright suite.

#### 9.13 – Same Site, but Different Origins (`sec-s2-11`, Advanced)

**Correct answer:** A + B

**Explanation:** A – correct: only the port differs, so these are different origins on the same site (which is why a cookie without strict SameSite also reaches the other port). B – correct: different subdomains of the same registrable domain (`finpulse.example`), so same site, different origins. A taken-over subdomain or one with XSS becomes an entry point. C – wrong: `:443` is the default https port, so it is the same origin. D – wrong: `finpulse-example.com` is another registrable domain, so another site. E – wrong: the scheme differs, so both origin and site differ. It matters for S3/S6: `SameSite` compares sites, CORS compares origins.

#### 9.14 – The CORS Allowlist That Also Accepts Foreign Origins (`sec-s2-10`, Advanced)

**Correct answer:** Line 4: `if (origin.endsWith('localhost:3000') || origin.endsWith('localhost:3001')) {`

**Explanation:** Line 4: `endsWith` is not an exact comparison. `http://evillocalhost:3000` or `http://attacker.localhost:3000` also end with `localhost:3000`, so they are reflected with `Allow-Credentials: true` (the "ends with" trap from 6.5, CWE-942). Fix: `if (ALLOWED.includes(origin))`, an exact comparison against the list on line 1, which is otherwise unused. Lines 5–6 are right ONLY for allowlisted origins. Line 8 (`Vary: Origin`) is right: the response depends on the origin, so caches must not mix responses. The minimum test has four origins (none, allowlisted, foreign, `null`) plus a "look-alike" variant.

#### 9.15 – Why Does the CSP Test Request the Page Twice? (`sec-s2-15`, Advanced)

**Correct answer:** D) To prove the nonce changes on every response (a fixed nonce can be reused).

**Explanation:** D – correct: a nonce is only worth something if it is unpredictable and unique per response (secure FinPulse: 16 random bytes, base64, new on every response). If it is fixed, a stored XSS can include `<script nonce="the-old-value">` and the CSP accepts it. `a !== b` proves the value changes, and `toBeTruthy()` proves the header exists. A – wrong: the test uses the `request` API, which has no browser cache, and compares both values. B – wrong: nothing time-related is measured. C – wrong: the test requires the opposite, that the values DIFFER. E – wrong: there is no such rule. On `vulnerable`, `knownVulnerability` marks the test as an expected failure, because there is no CSP there.

### Reflection exercises – hints

- **Chapter 1:** in many applications, `404` responses come from another layer (proxy, CDN, framework) than the home page and lack the security headers. If they differ, you have found a configuration finding (CF-01).
- **Chapter 2:** the first bug reported should be the missing CSP on HTML pages (high impact in combination with any XSS), followed by `X-Powered-By`/`Server` with versions (low impact, a one-line fix). The argument matters more than the choice.
- **Chapter 4:** the most common version leaks are the `Server`/`X-Powered-By` headers, default error pages and the file names in the JavaScript bundle (for example `jquery-3.4.1.min.js`).
- **Bonus:** Tesla → a row for the Kubernetes console (public port, authentication: none, WSTG-CONF-05); Power Apps → a row for the portal's OData API (anonymous, WSTG-ATHZ-02 / CONF-05); Kettle → the CORS row (WSTG-CLNT-07). A scanner easily catches the first and the third; the second requires understanding the exposed data.

### Practical mission – reference solution for the Playwright test

A possible test for `Cache-Control` on the profile, plus the two extra ideas (headers on a `404`, `Origin: null`). This is the English copy from the EN source ZIP (the repository file has Romanian test titles). In CI, the 3 tests pass against SECURE (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) and are expected failures against VULNERABLE (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363):

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Session 2 – the reference solution of the
// practical mission
// English copy: same logic as the repository file, whose test titles are in
// Romanian.
// Responses with personal data must not be cached (WSTG-ATHN-06, S2 matrix: CF-12).
test.describe('S2 · mission: Cache-Control on personal data', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('GET /api/v1/profile has Cache-Control: no-store', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05 sensitive response cacheable (no Cache-Control: no-store)');
    const headers = await lab.as(USERS.alice);
    const r = await request.get('/api/v1/profile', { headers });
    expect(r.status()).toBe(200);
    expect(r.headers()['cache-control'] ?? '').toContain('no-store');
  });

  test('the security headers also appear on a 404 response', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A05 missing security headers on error responses');
    const r = await request.get('/api/v1/nu-exista'); // a route that does not exist ("nu-exista" = "does-not-exist")
    expect(r.status()).toBe(404);
    expect(r.headers()['x-content-type-options']).toBe('nosniff');
    expect(r.headers()['content-security-policy']).toContain("default-src 'self'");
  });

  test('Origin: null is not reflected', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A05 CORS trusts the null origin');
    const r = await request.get('/api/v1/reports', { headers: { Origin: 'null' } });
    expect(r.headers()['access-control-allow-origin']).toBeUndefined();
  });
});
```

### Practical mission – reference solution for the `header_audit.sh` extension

The idea: the script reads the URLs from a file, runs the same checks and counts the lines marked `✗` or `!`; if there is at least one, it exits with `exit 1`, which stops a CI job. The complete code is in the session archive (`examples/s2/tools/header_audit_ci.sh`, English variant); at the end it prints `RESULT: OK` or `RESULT: FAILED – missing or weak headers`.
