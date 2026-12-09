# Session 6: Client-Side Security — XSS, CSRF, Clickjacking and File Upload

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In Session 5 you followed data that reaches an interpreter on the **server**: the SQL engine, the MongoDB filter, the shell. Session 6 turns to the other end of the connection: **the user's browser**. The browser is itself an interpreter, perhaps the most complex one you will ever test: it parses HTML, builds the DOM, runs JavaScript, sends cookies automatically, loads pages in hidden frames and opens files you considered to be "just images". Each of these useful behaviours can be turned against the user if the application does not control it.

The good news for a QA engineer is that client-side vulnerabilities are visible: an `alert` that pops up, a transfer made from another page, a button hidden under a game, an SVG file that runs code. You can demonstrate them with DevTools, with `curl` and, above all, with **Playwright**, which runs a real browser and can check automatically that a payload did **not** execute. In this session you learn to test four families of problems on the FinPulse lab and to verify the fixes down to the HTTP header and the line of code.

**By the end of this session you will be able to:**

- explain why XSS is also an **injection** (A03:2021 / A05:2025, CWE-79), only the interpreter is the browser, and recognise its three forms: **stored**, **reflected** and **DOM-based**;
- identify the **output context** of a value (HTML body, an attribute, a JavaScript string, a URL, CSS) and choose the right probe and encoding;
- find the dangerous JavaScript **sinks** (`innerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `location`) and tell them apart from the safe ones (`textContent`, `setAttribute` on non-executable attributes);
- evaluate the fixes: contextual encoding, allowlist sanitising (DOMPurify), the frameworks' automatic escaping and their "escape hatches", a nonce-based **Content-Security-Policy**, `HttpOnly` cookies;
- test **CSRF** on a cookie-authenticated form and verify the defences: `SameSite`, an anti-CSRF token, `Origin` checks;
- test **clickjacking** and verify `frame-ancestors` / `X-Frame-Options`;
- test a **file upload** for SVG with script, spoofed type, *magic bytes*, size, names with `../` and the way the file is served back;
- write vulnerability reports with CVSS 4.0 vectors and a Playwright matrix that checks, in the browser, that no payload executes in any context.

::: danger ⚖️ Authorised environments only
The payloads in this session run in **your browser**, on the lab's pages. The rules from Session 5 remain, with a few specific additions:

- All requests go **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure) or to OWASP Juice Shop running locally.
- XSS payloads are **proof**, not attacks: `alert(document.domain)` or a `window.__xss = 1` variable that the test reads. You never write code that sends cookies, tokens or keystrokes to a server, not even "to localhost, as an example".
- The "attacker" pages (`/__lab/evil/csrf.html`, `/__lab/evil/clickjack.html`) are served by the lab and target **only** the lab. You never publish a page of this kind on the internet, not even for an internal demo.
- The upload test files are built by you and are harmless (an SVG with `alert`, an HTML file renamed `.png`, an 8-byte PNG). You never upload real malware, nor "EICAR samples" to systems you do not own.
- Use a **separate browser profile** for the lab (or Playwright's private window): do not test XSS in the browser in which you are logged in to the company's real applications.
:::

> 💡 Did you know? The term "Cross-Site Scripting" comes from Microsoft, which used it in the early 2000s for attacks in which one site loaded script into another. The abbreviation became **XSS**, not CSS, so as not to be confused with style sheets. The blocks marked with the `qa@finpulse-lab:~$` prompt come from the lab's `examples/s6/` scripts; every output is a **real transcript** from the GitHub Actions `transcripts` run (https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303). Values that change on every run (JWTs, anti-CSRF tokens, CSP nonces, UUIDs, dates) are masked by the scripts (`<JWT>`, `<48 hex>`, `<random>`, `<uuid>`, `<date>`); everything else is exactly what the lab answered. The English handout shows the output of the English variants of the scripts (in the session ZIP): only the scripts' own messages are translated; the lab's interface texts stay in Romanian, as the lab returns them, with the translation below each block.

## Chapter 1: The Browser as an Interpreter 🌐

::: info 🧠 Perspective
In Session 2 you read the security headers (CSP, `X-Frame-Options`, `nosniff`) as a list to check. Now you will see **why** each one exists: CSP limits which scripts run after an injection, `frame-ancestors` stops clickjacking, `nosniff` prevents the browser from "guessing" a dangerous file type. In Session 3 you checked the attributes of the session cookie; `HttpOnly` and `SameSite` are in fact client-side defences. This session ties everything together.
:::

### 1.1 Same origin, same rights

The browser isolates sites by **origin**: scheme + host + port (`http://localhost:3000` and `http://localhost:3001` are different origins, as you saw in Session 2). The basic rule, the *Same-Origin Policy*, says that a script can read and modify only the pages and responses of its own origin. That is where the power of XSS comes from: if an attacker manages to make **your page** execute **their script**, that script runs with your origin. It can read everything the user sees, send authenticated requests on their behalf and rewrite the page. The browser has no way of telling the programmer's script from the injected one: both came from the same server.

![Fig. 1 — The anatomy of an XSS: the server sends data, the browser interprets it as code](/images/sessions/security-testing-owasp/sec_s6_en/fig01_xss_anatomy.png)
<span class="image-caption">**Fig. 1** — The anatomy of an XSS: the server sends data, the browser interprets it as code:</span>

- **(1)** The attacker sends a value that contains HTML markup: `<img src=x onerror=alert(document.domain)>`.
- **(2)** The server stores or reflects it **without encoding**, pasted into the page's HTML.
- **(3)** The victim's browser parses the response: for it, `<img>` is a real element and `onerror` a real event handler.
- **(4)** Image `x` does not load, the handler runs in the **application's origin**, with access to the DOM, to cookies that are not `HttpOnly` and to every API the user can call.
- **The takeaway:** the mechanism is identical to SQL Injection: data pasted into a text interpreted by someone else. Only the interpreter differs, and therefore the probes and the fix.

### 1.2 The three forms of XSS

![Fig. 2 — Stored, reflected and DOM-based XSS: where the payload comes from and where it becomes code](/images/sessions/security-testing-owasp/sec_s6_en/fig02_xss_types.png)
<span class="image-caption">**Fig. 2** — Stored, reflected and DOM-based XSS: where the payload comes from and where it becomes code:</span>

- **Stored (persistent):** the payload is saved on the server (a comment, a display name, a profile field) and served to **every** user who opens the page. The most serious: the victim does not have to do anything unusual. In FinPulse: report comments and `displayName`.
- **Reflected:** the payload comes in the request (usually in the URL) and is returned immediately in the response. The victim has to open a prepared link. In FinPulse: the search `/search?q=`.
- **DOM-based:** the server never sees the payload. The page's JavaScript reads an attacker-controlled **source** (`location.hash`, `location.search`, `postMessage`, `localStorage`) and writes it into a **sink** that interprets HTML. In FinPulse: `/dashboard#welcome=`.
- **The takeaway:** for the tester, the form decides **where** you look and **how** you prove it: stored and reflected are visible in the HTTP response (`curl`), DOM XSS is visible only in a browser that runs the page's JavaScript (DevTools, Playwright).

### 1.3 The output context decides everything

The same value can end up in very different places in a page, and each place has different dangerous characters. A value that is safe in one place can be dangerous in another.

![Fig. 3 — The output contexts of an HTML page and the encoding each one requires](/images/sessions/security-testing-owasp/sec_s6_en/fig03_output_contexts.png)
<span class="image-caption">**Fig. 3** — The output contexts of an HTML page and the encoding each one requires:</span>

- **HTML body** (`<h2>Rezultate pentru: VALUE</h2>`, "Results for: VALUE"): the dangerous characters are `<` and `&`. HTML encoding: `<` → `&lt;`, `>` → `&gt;`, `&` → `&amp;`.
- **Quoted attribute** (`<input value="VALUE">`): the dangerous characters are the quotes that close the attribute. Attribute encoding: `"` → `&quot;`, `'` → `&#39;`, plus the above. An **unquoted** attribute (`value=VALUE`) breaks even on a simple space.
- **Executable attribute** (`href`, `src`, `on*`, `style`): encoding is not enough. `href="javascript:…"` is perfectly valid text; here the **scheme** must be validated (only `https:`), and `on*` handlers never receive data.
- **JavaScript string** (`var name = 'VALUE';`): the dangerous characters are `'`, `\`, newline and, above all, `</script>`, which closes the block regardless of quotes. The solution: data reaches JavaScript as JSON in a `data-*` attribute or from a `fetch`, not pasted into the script.
- **URL** (`/reports?q=VALUE`): percent-encoding (`encodeURIComponent`) for components.
- **The takeaway:** "we escaped the data" is not a complete answer. The right question is "with which encoding, for which context?". It is also the first thing you check in code review.

| Context | Detection probe | Sign of vulnerability | Safe response |
|---|---|---|---|
| HTML body | `<b>qa</b>`, then `<img src=x onerror=alert(document.domain)>` | the text appears **bold**, then `alert` | `&lt;b&gt;qa&lt;/b&gt;` visible as text |
| Quoted attribute | `"><b>qa</b>` | the attribute closes, `<b>` becomes an element | `&quot;&gt;&lt;b&gt;…` in the source |
| Unquoted attribute | `qa onmouseover=alert(1)` | a new attribute on the element | the value quoted + encoded |
| `href` / `src` | `javascript:alert(document.domain)` | the link runs code on click | link refused or `#` |
| JavaScript string | `';alert(1);//`, `</script><b>qa</b>` | script broken, new code | data in JSON / `data-*` |
| DOM (hash) | `#welcome=<img src=x onerror=…>` | code runs without any request to the server | text shown literally |

> 💡 Did you know? The `<b>qa</b>` probe is the most "polite" XSS detection possible: it runs nothing, but immediately shows you whether your markup became HTML (the text appears bold). Many testers use it as a first step, before any `alert`, especially on shared environments where an `alert` would bother colleagues.

![Photo 1 — A stencil painting on a wall, signed by the artist Tona](/images/sessions/security-testing-owasp/photos/sec_s6_stencil.jpg)
<span class="image-caption">**Photo 1** — A stencil painting on a wall in Vang Vieng (Laos), signed by the German artist Tona. A stored XSS is like a message painted on a public wall: whoever passes by sees it without having asked for it. The difference is that in the browser the "drawing" can also act on the passer-by's behalf. Source: Basile Morin (fotografie; lucrare de Tona), Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Street_art_stencil_painting_of_a_boy_popping_out_from_behind_a_wall,_by_German_artist_Tona,_in_Vang_Vieng,_Laos.jpg).</span>

### 1.4 What an XSS can actually do

An XSS report without concrete impact is easy to postpone ("it's just an alert"). As a tester you must be able to explain what an injected script could do **in this application**, without doing it:

- **Actions on the user's behalf:** any request the user can make, the script can make too, with the same cookies (`fetch('/api/v1/…', {credentials: 'same-origin'})`). In FinPulse: a transfer, changing the profile, inviting a user. Anti-CSRF tokens do not help: the script runs in the page and can read them.
- **Session theft:** if the session cookie has no `HttpOnly`, `document.cookie` contains it. In vulnerable FinPulse, `fp_session` is exactly like that (Session 3).
- **Reading the displayed data:** everything the user sees (reports, amounts, IBANs) is in the DOM.
- **In-page phishing:** a fake "log in again" form shown on the real domain, with the real certificate.
- **Propagation:** a stored XSS that in turn writes the payload into the victim's profile spreads by itself. That is exactly the mechanism of the 2005 Samy worm (Bonus).

::: warning 🕵️ Tester's Eye: Look for outputs, not just inputs
In Session 5 you started from the inputs. For XSS it is more efficient to start from the **outputs**: every place in the interface where text entered by a user appears (names, comments, report titles, file names, error messages that repeat the input, notifications, HTML e-mails, PDF exports). Make a list of "display places" and, for each, note the context (body, attribute, script, URL) and **who** sees it: only the author (self-XSS, small impact) or other users too, maybe an administrator (large impact).
:::

## Chapter 2: Lab — Stored, Reflected and Attribute XSS 🧪

::: info 🧠 Perspective
You test three FinPulse pages with the `tenantA_user` account (Alice). For each one you do the same as in Session 5: baseline, probe, vulnerable/secure contrast, minimal proof. XSS proof, however, has two levels: **in the HTTP response** (the markup reaches the HTML unchanged, visible with `curl`) and **in the browser** (the payload actually executes, visible with DevTools or Playwright). The report needs both.
:::

### 2.1 Stored XSS in a report's comments

The page `/reports/1043401` shows the report's comments. The comments come from `GET /api/v1/reports/1043401/comments`, and the page's JavaScript puts them into the DOM with `div.innerHTML = c.body`. Comments may contain legitimate formatting: the first comment in the seed has `<b>septembrie</b>`. The test question is therefore: **"is the allowed formatting filtered, or is any HTML accepted?"**.

::: info 🧪 FinPulse Lab: stored XSS in comments, vulnerable mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"Checked <img src=x onerror=alert(document.domain)> <b>ok</b>"}' | jq \
  '{id, authorName, body}'
{
  "id": 4,
  "authorName": "Alice Popescu",
  "body": "Checked <img src=x onerror=alert(document.domain)> <b>ok</b>"
}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -r \
  '.items[] | "\(.id) \(.authorName): \(.body)"'
1 Alice Popescu: Am verificat soldurile pe <b>septembrie</b> – OK.
2 Andrei Ionescu (Admin): Mulțumesc! Trimit raportul la board.
4 Alice Popescu: Checked <img src=x onerror=alert(document.domain)> <b>ok</b>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/reports/1043401" | grep -o \
  'div.innerHTML = c.body;.*\*/'
div.innerHTML = c.body; /* VULNERABLE: raw HTML from the database */
```

*Lab UI strings, shown in Romanian exactly as the lab returns them: „Am verificat soldurile pe <b>septembrie</b> – OK.” ("I checked the balances for <b>September</b> – OK."); „Mulțumesc! Trimit raportul la board.” ("Thank you! I'm sending the report to the board.").*

- `POST` with `Checked <img src=x onerror=alert(document.domain)> <b>ok</b>` returns `201` and a body **identical** to what you sent. The server filtered nothing.
- The comment list contains comment 4 with `<img … onerror=…>` intact, alongside `<b>septembrie</b>` from the seed. The API serves raw HTML to anyone who opens the report.
- The last command shows the page's sink: `div.innerHTML = c.body; /* VULNERABLE: raw HTML from the database */`. Raw HTML + `innerHTML` = code executed on every display. If an administrator opens the report, the script runs with their rights.

For the browser proof, open `http://localhost:3000/reports/1043401` (logged in as Alice): the `alert` dialog appears with the text `localhost`. That is where you stop.
:::

::: info 🧪 FinPulse Lab: stored XSS in comments, secure mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"Checked <img src=x onerror=alert(document.domain)> <b>ok</b>"}' | jq \
  '{id, authorName, body}'
{
  "id": 4,
  "authorName": "Alice Popescu",
  "body": "Checked &lt;img src=x onerror=alert(document.domain)&gt; <b>ok</b>"
}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -r \
  '.items[] | "\(.id) \(.authorName): \(.body)"'
1 Alice Popescu: Am verificat soldurile pe <b>septembrie</b> – OK.
2 Andrei Ionescu (Admin): Mulțumesc! Trimit raportul la board.
4 Alice Popescu: Checked &lt;img src=x onerror=alert(document.domain)&gt; <b>ok</b>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/reports/1043401" | grep -o \
  'div.innerHTML = c.body;.*\*/'
div.innerHTML = c.body; /* body already sanitised server-side (allowlist) + CSP with non
ce */
```

- The comment is **stored as typed** (the lab code: `body: text // stored as typed`), but **on output** the API passes the body through an allowlist sanitiser (`b i em strong p br ul ol li a[href http/https]`). The result: `&lt;img src=x onerror=alert(document.domain)&gt;` (shown as text) and `<b>ok</b>` (formatting kept).
- `<b>septembrie</b>` from the seed stays bold: the fix did not break legitimate functionality.
- The page still uses `innerHTML`, but with an already sanitised body and under a nonce-based CSP: even if an inline handler escaped the sanitiser, the browser would refuse to execute it (Chapter 4).
:::

> 💡 Did you know? The choice "store raw, clean on display" has a practical reason: if the sanitising rules change (for example, `<u>` is added to the allowlist), old data is displayed correctly with the new rules, without a migration. The downside: **every** output path must apply the sanitising (API, CSV export, e-mail, PDF). At retest you check all the paths, not just the page.

### 2.2 Reflected XSS in search and XSS in an attribute context

The help-centre search repeats the search term in the results title: `<h2>Rezultate pentru: …</h2>` ("Results for: …"). The profile shows the name in a form field: `<input id="displayName" value="…">`. Two different contexts, two different probes.

::: info 🧪 FinPulse Lab: reflected and attribute XSS, vulnerable mode
```console
qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=export' | grep -A1 'Rezultate pentru'
<h2>Rezultate pentru: export</h2>
<ul><li>Cum export rapoartele cash-flow</li></ul>

qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=<script>alert(document.domain)</script>' | grep 'Rezultate pentru'
<h2>Rezultate pentru: <script>alert(document.domain)</script></h2>

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X PATCH "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"displayName":"\"><img src=x onerror=alert(document.domain)>"}' | jq -r \
  '.displayName'
"><img src=x onerror=alert(document.domain)>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/profile" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'Nume afișat.*</label>'
Nume afișat <input id="displayName" name="displayName" value=""><img src=x onerror=alert
(document.domain)>"></label>
```

*Lab UI strings, shown in Romanian exactly as the lab returns them: „Rezultate pentru” ("Results for"); „Cum export rapoartele cash-flow” ("How to export the cash-flow reports"); „Nume afișat” ("Display name").*

- **Baseline:** `q=export` produces the title `Rezultate pentru: export` ("Results for: export") and one result. Legitimate functionality works.
- **Reflected:** `q=<script>alert(document.domain)</script>` reaches the `<h2>` **unchanged**. Any link of the form `http://localhost:3000/search?q=%3Cscript%3E…` sent to a victim runs the script in the FinPulse page.
- **Attribute:** `PATCH /api/v1/profile` accepts `displayName` = `"><img src=x onerror=alert(document.domain)>` (it is a valid string). The `/profile` page produces `value=""><img src=x onerror=alert(document.domain)>">`: the quote you sent closes the `value` attribute, `>` closes the `<input>` element and `<img>` becomes a new element. It is stored XSS in an attribute context: Alice triggers it on every visit to the profile, and her name also appears on other pages.
:::

::: info 🧪 FinPulse Lab: reflected and attribute XSS, secure mode
```console
qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=export' | grep -A1 'Rezultate pentru'
<h2>Rezultate pentru: export</h2>
<ul><li>Cum export rapoartele cash-flow</li></ul>

qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=<script>alert(document.domain)</script>' | grep 'Rezultate pentru'
<h2>Rezultate pentru: &lt;script&gt;alert(document.domain)&lt;/script&gt;</h2>

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X PATCH "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"displayName":"\"><img src=x onerror=alert(document.domain)>"}' | jq -r \
  '.displayName'
"><img src=x onerror=alert(document.domain)>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/profile" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'Nume afișat.*</label>'
Nume afișat <input id="displayName" name="displayName" value="&quot;&gt;&lt;img src=x on
error=alert(document.domain)&gt;"></label>
```

- The search shows `&lt;script&gt;alert(document.domain)&lt;/script&gt;`: the user sees exactly the text they searched for, but the browser no longer sees a `<script>` element.
- In the profile, the value is encoded for an attribute context: `value="&quot;&gt;&lt;img …&gt;"`. The browser decodes the entities **inside** the attribute, so the field shows exactly the name sent, while the page's structure stays unchanged.
- Notice that the server **accepted** the name in both modes. The fix is not to forbid quotes in a name (`O'Brien` is legitimate), but to encode them on display.
:::

![Fig. 4 — Stored XSS step by step: from Alice's comment to the administrator's session](/images/sessions/security-testing-owasp/sec_s6_en/fig04_stored_xss_flow.png)
<span class="image-caption">**Fig. 4** — Stored XSS step by step: from Alice's comment to the administrator's session:</span>

- **(1)** A user with the right to comment saves a comment with a payload.
- **(2)** The API stores it and serves it unsanitised.
- **(3)** An administrator opens the report; the page puts the comment into the DOM with `innerHTML`.
- **(4)** The script runs in the administrator's session: it can call any admin route, and `fp_session` without `HttpOnly` can be read.
- **(5)** In secure mode the chain breaks twice: the sanitiser turns the payload into text, and the nonce CSP would block the inline handler anyway.
- **The takeaway:** the severity of a stored XSS depends on **who** sees the data. A comment visible only to its author is a minor bug; one visible to administrators is a privilege escalation.

### 2.3 Browser proof, automated

`curl` shows that the markup reaches the HTML; it does not show whether the browser executes it (a CSP could block it). For the proof you use Playwright, which opens the page in a real Chromium and reads a variable set by the payload. The test from the lab's suite, exactly as it is in `security-tests/tests/s6/client-side.spec.ts`:

```typescript
test('stored XSS: payload does not execute in the report page', async ({ lab, request, page, baseURL, labMode }) => {
  knownVulnerability(labMode, 'A03 stored XSS (browser)');
  const token = await lab.login(USERS.alice);
  await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: { Authorization: `Bearer ${token}` }, data: { body: XSS } });
  await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
  await page.goto(`/reports/${IDS.reportAlpha}`);
  await expect(page.locator('.comment')).toHaveCount(3);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});
```

The payload used in the tests opens no dialog: it sets `window.__xss = 1`, and the test checks `toBeUndefined()`. It is **proof without side effects**, perfect for CI. If the test fails in vulnerable mode and passes in secure mode, you have both the proof and the regression test.

### 2.4 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-601 – Stored XSS in report comments (`POST /api/v1/reports/:id/comments`, displayed on `/reports/:id`) and in `displayName` (attribute context on `/profile`); reflected XSS in `GET /search?q=`**

| Field | Value |
|---|---|
| Classification | OWASP A03:2021 / A05:2025 Injection · CWE-79 Improper Neutralization of Input During Web Page Generation · CWE-80 (basic HTML), CWE-83 (attributes) · WSTG-INPV-02 Stored XSS, WSTG-INPV-01 Reflected XSS · additionally: missing CSP (Session 2), cookie without `HttpOnly` (Session 3) |
| Severity | **6.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:P/VC:L/VI:L/VA:N/SC:H/SI:H/SA:N` |
| Proposed priority | P1 – comments are seen by the organisation's administrators; propagation possible |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; Chromium (Playwright 1.4x), curl 8.x, jq 1.7 |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Steps to reproduce:**

1. Log in as Alice; `POST /api/v1/reports/1043401/comments` with `{"body":"Checked <img src=x onerror=alert(document.domain)> <b>ok</b>"}` → `201`, the body returned identical.
2. `GET /api/v1/reports/1043401/comments`: comment 4 contains `<img … onerror=…>` unchanged.
3. Open `http://localhost:3000/reports/1043401` in the browser: the `alert` dialog shows `localhost` (sink: `div.innerHTML = c.body`).
4. `GET /search?q=<script>alert(document.domain)</script>` (URL-encoded): `<h2>Rezultate pentru: <script>…</script></h2>` ("Results for: …"); in the browser, `alert` runs.
5. `PATCH /api/v1/profile` with `{"displayName":"\"><img src=x onerror=alert(document.domain)>"}`, then `GET /profile`: `value=""><img …>">`; in the browser, `alert` runs.

**Expected result:** HTML entered by the user is shown as text, except for the allowlisted formatting; values are encoded for their context (HTML body, attribute); the pages have a CSP that forbids inline scripts without a nonce.

**Actual result:** comments are served and rendered as raw HTML; the search term and `displayName` are pasted into the page without encoding; there is no CSP; the payloads execute in the application's origin.

**Impact:** any user allowed to comment can execute code in the browser of any other user of the organisation who opens the report, administrators included: actions on their behalf (transfers, profile changes, admin routes), reading the displayed data and the `fp_session` cookie (no `HttpOnly`). Reflected XSS allows the same through a link. The test was limited to `alert(document.domain)` and `window.__xss`.

**Remediation recommendation:**
1. Contextual output encoding for every displayed value (HTML, attribute); `textContent` instead of `innerHTML` where no formatting is needed.
2. For formatted text: allowlist sanitising (DOMPurify or a server-side equivalent), applied on **every** output path (API, page, exports).
3. A Content-Security-Policy with `script-src 'self' 'nonce-…'`, without `'unsafe-inline'`, as defence in depth; ideally Trusted Types as well.
4. The session cookie with `HttpOnly; Secure; SameSite=Lax`.
5. Browser regression tests (Playwright) for every output context.

**Retest:** in `FINPULSE_MODE=secure`, the comment is returned as `Checked &lt;img…&gt; <b>ok</b>`, search and profile show the encoded values, the nonce CSP is present and the XSS tests in `client-side.spec.ts` pass in the `secure` project (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, Playwright vs SECURE 239/239) → **fixed (verified)**.
:::

> 💡 Did you know? The CVSS 4.0 score of an XSS often comes out "only" Medium, because the main impact is on the **subsequent system** (the victim's browser: `SC`/`SI`), and the attacker needs an account and a victim who opens the page (`PR:L`, `UI:P`). Priority, however, also depends on context: a stored XSS on a page seen by administrators deserves P1 even with a 6.3 score. Explain in the report why the priority differs from the score.

## Chapter 3: DOM XSS — the Vulnerability the Server Never Sees 🧬

::: info 🧠 Perspective
In modern applications (React, Angular, Vue, or plain JavaScript as in FinPulse), a large part of the HTML is built **in the browser**. That moves part of the XSS risk from server code to client code. For the tester this raises a practical problem: a scanner that reads only HTTP responses, or a `curl`, never sees DOM XSS, because the payload does not pass through the server. You need a browser that runs the page's JavaScript.
:::

### 3.1 Sources and sinks in the browser

The idea from Session 5 (sources → sinks) applies identically, except that both ends are in the browser.

![Fig. 5 — DOM XSS: the attacker-controlled sources and the sinks that interpret HTML or code](/images/sessions/security-testing-owasp/sec_s6_en/fig05_dom_sources_sinks.png)
<span class="image-caption">**Fig. 5** — DOM XSS: the attacker-controlled sources and the sinks that interpret HTML or code:</span>

- **Sources:** `location.hash` (never reaches the server), `location.search`, `document.referrer`, `window.name`, `postMessage` messages, `localStorage`/`sessionStorage` written by another page, JSON responses with data entered by other users.
- **HTML sinks:** `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `$(…).html()` in jQuery, `dangerouslySetInnerHTML` in React, `v-html` in Vue, `[innerHTML]` in Angular.
- **Code sinks:** `eval`, `new Function`, `setTimeout("text")`, `setInterval("text")`, `on*` attributes set from text.
- **Navigation sinks:** `location = …`, `location.href`, `window.open`, `a.href`, `iframe.src` with values that may start with `javascript:`.
- **Safe sinks:** `textContent`, `innerText`, `setAttribute` on non-executable attributes (`title`, `alt`, `data-*`), `createElement` + `appendChild`.
- **The takeaway:** in code review, look for the sinks in the red column and trace back where the value comes from. If you can reach a source in the left column without sanitising, you have found a DOM XSS.

### 3.2 Lab: the welcome message on `/dashboard`

The `/dashboard` page shows "Bun venit, …!" with a name taken from the URL fragment: `/dashboard#welcome=Alice`. The code is written directly in the page, so you can read it with `curl` even though execution happens only in the browser.

::: info 🧪 FinPulse Lab: the DOM sink and the CSP, vulnerable vs. secure
```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/dashboard" | grep -o \
  "document.getElementById('welcome')[^;]*;"
document.getElementById('welcome').innerHTML = decodeURIComponent(location.hash.split('=
')[1]);

qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/dashboard" | grep -i \
  '^content-security-policy'); echo "${H:-(no Content-Security-Policy)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
(no Content-Security-Policy)
```

- The sink is `innerHTML`, fed from the decoded `location.hash`: any markup in the fragment becomes HTML.
- There is no `Content-Security-Policy`, so nothing stops an injected inline handler.

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/dashboard" | grep -o \
  "document.getElementById('welcome')[^;]*;"
document.getElementById('welcome').textContent = decodeURIComponent(location.hash.split(
'=')[1] || '');

qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/dashboard" | grep -i \
  '^content-security-policy'); echo "${H:-(no Content-Security-Policy)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<random>'; object-
src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

- The same code reads the same source, but writes it with `textContent`: the browser shows the characters and creates no elements. Notice the `|| ''` too: when the fragment is missing, the page does not show the text `undefined`, a small functional bug fixed along with the security one.
- The CSP allows only the application's own scripts and inline scripts carrying the **nonce** generated for each response (`<random>` in the transcript): an injected `onerror` has no nonce, so it does not run.

For the proof, open in the browser (vulnerable mode):

```text
http://localhost:3000/dashboard#welcome=%3Cimg%20src%3Dx%20onerror%3Dalert(document.domain)%3E
```

The dialog appears, even though in DevTools' **Network** tab you will not find the payload in any request: the fragment after `#` is not sent to the server. The same URL on port `3001` shows the text `<img src=x onerror=alert(document.domain)>` literally, and the console shows no error.
:::

> 💡 Did you know? Because the fragment never reaches the server, neither the server logs nor a WAF can see a DOM XSS delivered through `#`. It is a good argument for automated browser tests in the CI pipeline: they are the only layer that "sees" this category.

### 3.3 The automated browser test

The test from the suite, exactly as it is in `client-side.spec.ts`:

```typescript
test('DOM XSS: #welcome= is rendered as text', async ({ page, labMode }) => {
  knownVulnerability(labMode, 'A03 DOM XSS (location.hash → innerHTML)');
  await page.goto(`/dashboard#welcome=${encodeURIComponent(XSS)}`);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  await expect(page.locator('#welcome')).toHaveText(XSS);
});
```

The test makes two checks, and both matter: the payload did not execute (`__xss` undefined) **and** the displayed text is exactly the payload (`toHaveText(XSS)`). The second assertion catches a wrong "fix" that, instead of showing the text, deletes or truncates it: it would pass the first check but break the functionality.

::: warning 🕵️ Tester's Eye: DevTools is your DOM XSS scanner
In Chrome/Edge DevTools you have three tools that shorten the search a lot: (1) **Sources → Search** (`Ctrl+Shift+F`) across all scripts for `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`; (2) **Elements → Break on → subtree modifications** on the element where your text appears, to see exactly the line that writes it; (3) the console, where a message `Refused to execute inline event handler because it violates the following Content Security Policy directive` tells you that the injection exists but the CSP blocked it. That message does not mean "not vulnerable": it means "vulnerable, but with a safety net". You report it anyway, with a lower severity.
:::

## Chapter 4: Fixing XSS — Encoding, Sanitising, CSP 🛡️

::: info 🧠 Perspective
As with SQL Injection, the tester does not write the fix but must be able to evaluate it. The difference is that for XSS there are **several** legitimate layers that complement each other: encoding and sanitising remove the cause, CSP limits the effect, `HttpOnly` protects the session. A good report recommends the layers in the right order and explains why none of them replaces the others.
:::

![Fig. 6 — The defence layers against XSS](/images/sessions/security-testing-owasp/sec_s6_en/fig06_xss_defense_layers.png)
<span class="image-caption">**Fig. 6** — The defence layers against XSS:</span>

- **Contextual output encoding** (green): each value is encoded for the place where it lands (Fig. 3). It is the basic fix.
- **Allowlist sanitising** (green): only where the user is allowed to send formatting; keeps `<b>`, removes `<img onerror>`.
- **Safe client APIs** (green): `textContent`, the frameworks' default bindings, no HTML concatenation.
- **Nonce CSP + Trusted Types** (blue): if a payload slips through, the browser refuses to execute it.
- **`HttpOnly` cookie** (blue): even if a script runs, it cannot read the session cookie (it can still act on the user's behalf).
- **Input validation** (grey): useful for data with a fixed format (an IBAN, an e-mail), but it cannot be the fix for free text.
- **Keyword blocklists and "anti-XSS filters"** (red): `replace('<script>', '')` is bypassed by `<img onerror>`, by `<ScRiPt>`, by `<scr<script>ipt>`.
- **The takeaway:** the cause is removed at **output**, in the right context; the other layers reduce the impact when an output was forgotten.

### 4.1 Contextual encoding and safe APIs

The lab's secure code uses a single function, `escapeHtml`, which covers the HTML body and **quoted** attributes:

```javascript
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
// pages.js, secure mode
const shown = SECURE ? escapeHtml(q) : q;                         // /search
const value = SECURE ? escapeHtml(u.displayName) : u.displayName;  // /profile, value="…"
```

The order matters: `&` is replaced **first**, otherwise `&lt;` would become `&amp;lt;`. And the context matters: `escapeHtml` does not protect an **unquoted** attribute, an `href` with `javascript:` or a string inside a `<script>`. In code review you check, for each output, that the attribute is quoted and that the encoding function matches the context.

In frameworks, encoding is the default, and the risk moves to the "escape hatches" developers open deliberately:

| Framework | Safe by default | Escape hatch to look for in review | What you check |
|---|---|---|---|
| React | `{value}` in JSX | `dangerouslySetInnerHTML={{__html: …}}`, `href={value}` | the value's source, sanitising, URL scheme |
| Angular | `{{ value }}`, `[textContent]` | `[innerHTML]` (partly sanitised), `bypassSecurityTrustHtml()` | the `bypassSecurityTrust*` calls |
| Vue | `{{ value }}`, `v-text` | `v-html` | the value's source, sanitising |
| jQuery | `.text()` | `.html()`, `$(value)`, `.append(text)` | values from the URL or from the API |
| Server templates (Jinja2, Handlebars, EJS) | `{{ value }}`, `<%= %>` | `\|safe`, `{{{ value }}}`, `<%- %>` | every use of the "raw" variant |

> 💡 Did you know? React treats an `href` only as text, so `<a href={user.website}>` with the value `javascript:alert(1)` was, until recently, a classic XSS in an application "protected by React". Newer versions show a warning and block such URLs, but the test rule stays: for any link built from user data you try `javascript:`.

### 4.2 Allowlist sanitising for formatted text

When the user is allowed to send formatting, full encoding would break the functionality. The solution is a sanitiser that keeps only the tags and attributes from a closed list. Real applications use **DOMPurify** (in the browser, or on the server with jsdom). The lab has a minimal equivalent in `lab/src/sanitize.js`:

```javascript
// Allowed: b i em strong p br ul ol li, a[href] with http/https only. Everything else is HTML-encoded.
const ALLOWED = new Set(['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'a']);
// …for <a>: only an href with http:// or https://, plus rel="noopener noreferrer nofollow"
out += /^https?:\/\//i.test(href.trim())
  ? `<a href="${escapeHtml(href.trim())}" rel="noopener noreferrer nofollow">`
  : '<a rel="noopener noreferrer nofollow">';
```

What you check, as a tester, in a sanitiser:

- the allowed tags remain (`<b>`, `<a href="https://…">`), the rest appear as text;
- the **attributes** of allowed tags are filtered: `<b onclick=…>` becomes `<b>`, `<a href="javascript:…">` loses its `href`;
- spelling variants: upper case (`<IMG`), unquoted attributes, entities (`&#106;avascript:`), nested and unclosed tags;
- elements with special behaviour: `<svg>`, `<math>`, `<template>`, `<noscript>`, `<style>`, where the HTML parser changes the rules (the classic source of bypasses known as *mutation XSS*). A hand-written sanitiser is almost always weaker than DOMPurify; the recommendation in the report is the library, not a better regex.

![Photo 2 — A museum glass display case with blue glassware](/images/sessions/security-testing-owasp/photos/sec_s6_glasscase.jpg)
<span class="image-caption">**Photo 2** — A display case at the Heisey Glass Museum (Ohio). Encoding works like a display case: the visitor sees the object exactly as it is but cannot touch or use it. Encoded text appears on the page identical to what the user wrote, without being able to act any more. Source: James St. John, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Heisey_Glass_Museum_-_exhibit_case_(%22Cobalt%22)_3.jpg).</span>

### 4.3 Nonce-based Content-Security-Policy: the safety net

The policy in secure mode (seen in Session 2):

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

![Fig. 7 — How a nonce CSP stops an injected script](/images/sessions/security-testing-owasp/sec_s6_en/fig07_csp_nonce.png)
<span class="image-caption">**Fig. 7** — How a nonce CSP stops an injected script:</span>

- The server generates a **new nonce** for each response and puts it both in the header and on the legitimate scripts: `<script nonce="r4nd0m…">`.
- The script injected by the attacker (`<script>…</script>`) does not have the right nonce, because the attacker cannot guess it: the browser refuses it.
- Inline handlers (`onerror=`, `onclick=`) cannot carry a nonce, so they are all refused; that is why the secure code uses `addEventListener`.
- `object-src 'none'` and `base-uri 'self'` close two classic bypasses (plugins, and changing the base URL for relative scripts).
- **The takeaway:** CSP does not fix the injection (the attacker's HTML still reaches the page and can, for example, draw a fake form), but it stops code execution. It is the second layer, not the first.

At retest you check three things about the CSP: the nonce **changes** on every response (if it is constant, it can be copied), the policy contains no `'unsafe-inline'` or `'unsafe-eval'` in `script-src`, and there are no overly broad sources (`*`, `https:`, `data:` or public CDN domains that host any library). For large applications, modern browsers also offer **Trusted Types** (`require-trusted-types-for 'script'`), which forbid assigning plain strings to sinks such as `innerHTML` altogether: a CSP rule that turns the hunt for DOM XSS into a runtime error.

### 4.4 "Fixes" that are not fixes

| Proposed "fix" | Why it is not enough | How you demonstrate it as a tester |
|---|---|---|
| `body.replace(/<script>/gi, '')` | XSS without `<script>`: `<img onerror>`, `<svg onload>`, `<details ontoggle>` | the `<img src=x onerror=…>` probe |
| Removing `<` and `>` on input | Attribute and JavaScript contexts do not need them; it breaks legitimate data | `" autofocus onfocus=…` in an attribute |
| Front-end-only validation (`maxlength`, regex in the form) | The client controls the request | the same request with `curl` or from Postman |
| `X-XSS-Protection: 1; mode=block` | Deprecated header, ignored by modern browsers (Session 2) | the test in a current Chromium/Firefox |
| CSP with `'unsafe-inline'` | Allows exactly the injected inline scripts | the payload executes with the CSP present |
| "We use React, so we have no XSS" | The escape hatches (`dangerouslySetInnerHTML`, `href`) remain | searching the code for them + the `javascript:` probe |
| `HttpOnly` on the cookie as an "XSS fix" | It protects only the cookie; the script can make any request on the user's behalf | a `fetch` with `credentials` run from the console |

::: warning 🕵️ Tester's Eye: The XSS retest covers every output
If your report was about the comments on the report page, the retest also includes: the comments API (`GET …/comments`), the report export (PDF/CSV), the e-mail notification ("Alice commented…"), the activity list on the dashboard and every other place where the same text appears. XSS fixes are almost always **local** (the developer fixes the page in the ticket), and the same data reaches another context, unfixed. The matrix in Chapter 8 helps you not to forget anything.
:::

## Chapter 5: CSRF — the Request You Did Not Send 🎭

::: info 🧠 Perspective
In Session 3 you checked **who** the user is (authentication). CSRF (*Cross-Site Request Forgery*) attacks a subtler assumption: that any request that comes **with** the session cookie was **intended** by the user. The browser automatically attaches a site's cookies to requests to that site, whatever page started the request. A foreign page can therefore submit a form to FinPulse, and FinPulse will receive it "authenticated".
:::

### 5.1 The mechanism

![Fig. 8 — CSRF step by step: a foreign page submits a form with the victim's cookie](/images/sessions/security-testing-owasp/sec_s6_en/fig08_csrf_flow.png)
<span class="image-caption">**Fig. 8** — CSRF step by step: a foreign page submits a form with the victim's cookie:</span>

- **(1)** Alice is logged in to FinPulse; the browser holds the `fp_session` cookie.
- **(2)** Alice opens an attacker's page ("You've won a prize!"), on another site.
- **(3)** The page contains a hidden `POST /transfers` form with `amount=999` and the attacker's IBAN, and submits it automatically with JavaScript.
- **(4)** The browser attaches `fp_session` to the request (if the `SameSite` policy allows it). The server sees an authenticated user and executes the transfer.
- **(5)** The attacker does **not** see the response (the Same-Origin Policy stops them), but does not need to: the effect has happened.
- **The takeaway:** CSRF affects **actions** (transfers, changing the e-mail, deletions), not reading data. That is why you test it on every route that changes state and accepts cookie authentication.

There are three conditions, and it is enough for **one** to be missing for the attack to fail: (a) authentication relies on something the browser sends automatically (a cookie, HTTP Basic authentication, a client certificate); (b) the request can be built entirely by the attacker (no secret values they do not know); (c) the browser sends the cookie on a request started from another site. An API that requires **only** `Authorization: Bearer …` is not vulnerable to classic CSRF: an HTML form cannot set that header.

### 5.2 `SameSite`: what the browser does with the cookie

![Fig. 9 — The SameSite attribute: when the browser sends the cookie on a cross-site request](/images/sessions/security-testing-owasp/sec_s6_en/fig09_samesite_matrix.png)
<span class="image-caption">**Fig. 9** — The SameSite attribute: when the browser sends the cookie on a cross-site request:</span>

- **`SameSite=Strict`:** the cookie never leaves on requests started from another site, not even when the user clicks a link to the application (they will appear logged out on the first load).
- **`SameSite=Lax`:** the cookie leaves on top-level navigations with "safe" methods (a link click, `GET`), but **not** on cross-site `POST`s, `iframe`s or `fetch`. It is the usual balance for the session cookie.
- **`SameSite=None; Secure`:** the cookie leaves on every cross-site request. Needed only for embedded integrations (widgets, SSO in an `iframe`), and then with a mandatory anti-CSRF token.
- **No attribute:** Chrome and Edge treat it as `Lax` since 2020 (with a two-minute exception for freshly set cookies on top-level `POST`s); Firefox and Safari have other defaults. The result depends on the browser, so it is **not** a defence to rely on.
- **Beware of "site" versus "origin":** `localhost:3000` and `localhost:3001` are different origins but **the same site** (Session 2). `SameSite` does not protect between subdomains or ports of the same site; an XSS on `blog.example.com` can perform CSRF on `app.example.com`.
- **The takeaway:** `SameSite=Lax` reduces CSRF dramatically, but the complete fix remains a **token** the attacker cannot know, verified on the server.

### 5.3 Lab: the transfer from the "attacker" page

The `/transfers` form uses cookie authentication (the web page, not the API). The script simulates exactly what the browser would send for the form on the attacker's page: the session cookie, a foreign `Origin` and the form body.

::: info 🧪 FinPulse Lab: CSRF on `/transfers`, vulnerable mode
```console
qa@finpulse-lab:~$ curl -s -o /dev/null -D - -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | sed -E \
  's/fp_session=[^;]+/fp_session=<JWT>/; s/Expires=[^;]+/Expires=<data>/'
Set-Cookie: fp_session=<JWT>; Path=/

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN" -H "Origin: http://127.0.0.1:9999" --data \
  'amount=999&toIban=RO66EVIL0000000000000666' -w '\nHTTP %{http_code}\n' | grep \
  -oE 'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7001: 999 EUR către RO66EVIL0000000000000666 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/transfers" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{total, items: [.items[] | {id, amount, toIban, origin}]}'
{"total":1,"items":[{"id":7001,"amount":999,"toIban":"RO66EVIL0000000000000666","origin"
:"http://127.0.0.1:9999"}]}

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/transfers" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(missing – the form has no token)}" | \
  sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: (missing – the form has no token)

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" --data \
  "amount=10&toIban=RO49AAAA1B31007593840000&csrf_token=$CSRF" -w \
  '\nHTTP %{http_code}\n' | grep -oE \
  'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7002: 10 EUR către RO49AAAA1B31007593840000 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/csrf.html" | grep -oE \
  '<form[^>]*>|<input[^>]*>'
<form id="f" action="http://localhost:3000/transfers" method="POST">
<input type="hidden" name="amount" value="999">
<input type="hidden" name="toIban" value="RO66EVIL0000000000000666">
```

*Lab UI strings, shown in Romanian exactly as the lab returns them: "Transferul N: X EUR către IBAN a fost trimis." = "Transfer N: X EUR to IBAN has been sent.".*

- **The cookie:** `fp_session=<JWT>; Path=/`, without `HttpOnly`, `Secure` or `SameSite`. The behaviour depends entirely on the victim's browser.
- **The cross-site request** (`Origin: http://127.0.0.1:9999`, no token at all) is accepted: `Transferul 7001: 999 EUR către RO66EVIL0000000000000666` ("Transfer 7001: 999 EUR to RO66EVIL…"), `HTTP 200`. The server checked neither the origin nor any token.
- **The history** confirms the transfer, with the foreign `origin` recorded. For the report, this line is the proof of impact.
- **The real form** has no token at all (`csrf_token: (missing – the form has no token)`), so there would be nothing to check. The second transfer (`7002`) shows the application accepts anything.
- **The attacker page** (`/__lab/evil/csrf.html`) contains exactly the form in Fig. 8: an `action` to `/transfers`, hidden fields with the amount and the IBAN. Opened as `http://127.0.0.1:3000/__lab/evil/csrf.html`, it is a **different site** from `localhost` and submits the form automatically.
:::

::: info 🧪 FinPulse Lab: CSRF on `/transfers`, secure mode
```console
qa@finpulse-lab:~$ curl -s -o /dev/null -D - -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | sed -E \
  's/fp_session=[^;]+/fp_session=<JWT>/; s/Expires=[^;]+/Expires=<data>/'
Set-Cookie: fp_session=<JWT>; Max-Age=900; Path=/; Expires=<data>; HttpOnly; Secure; Sam
eSite=Lax

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN" -H "Origin: http://127.0.0.1:9999" --data \
  'amount=999&toIban=RO66EVIL0000000000000666' -w '\nHTTP %{http_code}\n' | grep \
  -oE 'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/transfers" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{total, items: [.items[] | {id, amount, toIban, origin}]}'
{"total":0,"items":[]}

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/transfers" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(missing – the form has no token)}" | \
  sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" --data \
  "amount=10&toIban=RO49AAAA1B31007593840000&csrf_token=$CSRF" -w \
  '\nHTTP %{http_code}\n' | grep -oE \
  'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7001: 10 EUR către RO49AAAA1B31007593840000 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/csrf.html" | grep -oE \
  '<form[^>]*>|<input[^>]*>'
<form id="f" action="http://localhost:3000/transfers" method="POST">
<input type="hidden" name="amount" value="999">
<input type="hidden" name="toIban" value="RO66EVIL0000000000000666">
```

- The session cookie now looks like this (in the exact order of the response): `fp_session=<JWT>; Max-Age=900; Path=/; Expires=<date>; HttpOnly; Secure; SameSite=Lax`, i.e. it expires after 15 minutes, cannot be read from JavaScript, travels only over HTTPS and does not accompany cross-site `POST`s.
- The cross-site request receives `403 {"error":"csrf","message":"Invalid CSRF token"}`. The check happens **before** authentication, so the response does not even confirm whether the session was valid.
- The real form contains a random 48-hex-character `csrf_token`, and the server sets the same token in the `fp_csrf` cookie (`HttpOnly; Secure; SameSite=Strict`). It is the **double-submit** technique: the server compares the form value with the cookie value (constant-time comparison, `timingSafeEqual`).
- With the right token, the legitimate transfer succeeds (`Transferul 7001: 10 EUR …`, "Transfer 7001: 10 EUR …"): the fix did not break the normal flow.

The check, exactly as it is in `lab/src/csrf.js` (used by `POST /transfers` and by every cookie-authenticated `/api/v1` route): the token comes from the `X-CSRF-Token` header or, for a form sent without JavaScript, from the `csrf_token` field, and is compared in constant time with the `fp_csrf` cookie.

```javascript
function sentToken(req) {
  const h = req.get(HEADER);
  if (typeof h === 'string' && h !== '') return h;
  const b = req.body && typeof req.body === 'object' ? req.body[FIELD] : undefined;
  return typeof b === 'string' ? b : undefined;
}

function valid(req) {
  if (!SECURE) return true;
  const sent = sentToken(req);
  const cookie = req.cookies && req.cookies[COOKIE];
  return typeof sent === 'string' && typeof cookie === 'string' && sent.length === cookie.length
    && crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(cookie));
}
```
:::

> 💡 Did you know? Plain double-submit has a known weakness: if the attacker can **set** a cookie for your site (for example from a compromised subdomain), they can also choose the token's value. That is why OWASP recommends the **signed** variant (the token cryptographically bound to the session, with an HMAC) or a synchroniser token stored on the server. The lab uses the plain variant so you can see the mechanism (the token is not bound to the session, and an existing `fp_csrf` is reused across tabs); in a real project's report you mention the difference.

::: info 🧪 FinPulse Lab: the token on every form and on the API behind them
`/transfers` is not the only form. Login, comments, the profile and the upload also send data with the session cookie, through JavaScript, to the JSON API. The ZAP baseline (rule **10202 "Absence of Anti-CSRF Tokens"**) flagged them in secure mode. In an early version of the lab the alert had been marked as an "accepted risk" (`SameSite=Lax` cookie); in the final version it was **fixed**: the same double-submit token is on all five forms and is also checked on the `/api/v1` routes behind them whenever the request is authenticated by the cookie. The `s6_07_csrf_api.sh` script checks exactly that.

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(no fp_csrf cookie)'
(no fp_csrf cookie)

qa@finpulse-lab:~$ for p in /login /reports/1043401 /upload /profile /transfers; \
  do printf '%-18s ' "$p"; curl -s "http://localhost:3000$p" -H \
  "Authorization: Bearer $TOKEN" | tr -d '\n' | grep -oE \
  '<form[^>]*method="(post|POST)"[^>]*>(<input type="hidden"[^>]*>)?' | head -n 1 \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'; done
/login             <form id="login-form" method="post" action="/api/v1/auth/login">
/reports/1043401   <form id="comment-form" method="post" action="/api/v1/reports/1043401
/comments">
/upload            <form id="upload-form" method="post" enctype="multipart/form-data" ac
tion="/api/v1/upload/avatar">
/profile           <form id="profile-form" method="post">
/transfers         <form method="POST" action="/transfers">

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/reports/1043401" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(missing – the form has no token)}" | \
  sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: (missing – the form has no token)

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"CSRF-cookie-only","phone":
"+40 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":
5000}
HTTP 200

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"written by the attacker page"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"written by the attacker page","create
dAt":"<data>","authorName":"CSRF-cookie-only"}
HTTP 201

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'form-encoded login without token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
form-encoded login without token -> HTTP 200

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d \
  '{"body":"sent from the form, with a token"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":5,"reportId":1043401,"authorId":1001,"body":"sent from the form, with a token","cr
eatedAt":"<data>","authorName":"CSRF-cookie-only"}
HTTP 201

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"Alice (Bearer)"}' | sed -E \
  's/,"isVerified".*/,…}/'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice (Bearer)","phone":"+
40 700 000 101","role":"analyst","tenantId":"t-alpha",…}
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -c '{total, bodies: [.items[].body]}'
{"total":4,"bodies":["Am verificat soldurile pe <b>septembrie</b> – OK.","Mulțumesc! Tri
mit raportul la board.","written by the attacker page","sent from the form, with a token
"]}
```

*Lab UI strings, shown in Romanian exactly as the lab returns them: „Am verificat soldurile pe <b>septembrie</b> – OK.” ("I checked the balances for <b>September</b> – OK."); „Mulțumesc! Trimit raportul la board.” ("Thank you! I'm sending the report to the board.").*

The same requests against secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(no fp_csrf cookie)'
Set-Cookie: fp_csrf=<48 hex>; Path=/; HttpOnly; Secure; SameSite=Strict

qa@finpulse-lab:~$ for p in /login /reports/1043401 /upload /profile /transfers; \
  do printf '%-18s ' "$p"; curl -s "http://localhost:3000$p" -H \
  "Authorization: Bearer $TOKEN" | tr -d '\n' | grep -oE \
  '<form[^>]*method="(post|POST)"[^>]*>(<input type="hidden"[^>]*>)?' | head -n 1 \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'; done
/login             <form id="login-form" method="post" action="/api/v1/auth/login"><inpu
t type="hidden" name="csrf_token" value="<48 hex>">
/reports/1043401   <form id="comment-form" method="post" action="/api/v1/reports/1043401
/comments"><input type="hidden" name="csrf_token" value="<48 hex>">
/upload            <form id="upload-form" method="post" enctype="multipart/form-data" ac
tion="/api/v1/upload/avatar"><input type="hidden" name="csrf_token" value="<48 hex>">
/profile           <form id="profile-form" method="post"><input type="hidden" name="csrf
_token" value="<48 hex>">
/transfers         <form method="POST" action="/transfers"><input type="hidden" name="cs
rf_token" value="<48 hex>">

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/reports/1043401" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(missing – the form has no token)}" | \
  sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"written by the attacker page"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'form-encoded login without token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
form-encoded login without token -> HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d \
  '{"body":"sent from the form, with a token"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"sent from the form, with a token","cr
eatedAt":"<data>","authorName":"Alice Popescu"}
HTTP 201

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"Alice (Bearer)"}' | sed -E \
  's/,"isVerified".*/,…}/'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice (Bearer)","phone":"+
40 700 000 101","role":"analyst","tenantId":"t-alpha",…}
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -c '{total, bodies: [.items[].body]}'
{"total":3,"bodies":["Am verificat soldurile pe <b>septembrie</b> – OK.","Mulțumesc! Tri
mit raportul la board.","sent from the form, with a token"]}
```

- **The `fp_csrf` cookie:** missing in vulnerable mode; in secure mode every page with a `POST` form sets it: `fp_csrf=<48 hex>; Path=/; HttpOnly; Secure; SameSite=Strict`. The real value differs on every run (the script masks it).
- **The forms:** all five have `method="post"` in both modes. In secure mode each one starts with `<input type="hidden" name="csrf_token" value="<48 hex>">`, and the page script sends the same value in the `X-CSRF-Token` header.
- **Cookie-only JSON calls** (exactly what the attacker page would send): in vulnerable mode `PATCH /api/v1/profile` → `200` (the name becomes `CSRF-cookie-only`) and the comment → `201`, with the author already renamed. In secure mode both get `403 {"error":"csrf","message":"Invalid CSRF token"}`. The check runs **before** the route, so nothing changes: the final list has 3 comments, not 4, and the author is still `Alice Popescu`.
- **Login CSRF:** an `application/x-www-form-urlencoded` login without a token (what a form on another site can send) gets `200` in vulnerable mode and `403` in secure mode. A JSON client (curl, the mobile app) can still log in without a token: an `application/json` request sent cross-origin triggers a CORS preflight, which the allowlist refuses.
- **With the token** (the `fp_csrf` cookie + an `X-CSRF-Token` header with the same value), the comment goes through (`201`) in both modes: the fix did not break the legitimate flow.
- **The call with `Authorization: Bearer`** goes through (`200`) in both modes, without a token. That is correct: CSRF relies on the credentials the browser attaches **by itself** (cookies, HTTP Basic authentication, client certificates). The `Authorization` header (and `X-API-Key`) is never attached automatically; a foreign page could add it only through a cross-origin `fetch`, which triggers a CORS preflight refused by the allowlist, and it would need to know the token already, i.e. exactly the secret a CSRF attacker does not have. If a Bearer token can be stolen (XSS, logs), the problem is the XSS or the secret leak, not CSRF.
- **ZAP:** in the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, rule 10202 is now `PASS` against secure mode (`FAIL-NEW: 0 … WARN-NEW: 0 … PASS: 65`), while in the `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 it is still reported (3 instances). That is the full cycle: **found → fixed → retest passed**, not "accepted risk".

The complete rules are in `lab/src/csrf.js`, in the function mounted on `/api/v1` before every route:

```javascript
function protectApi(req, res, next) {
  if (!SECURE || !UNSAFE.has(req.method)) return next();
  if (PRE_AUTH.has(req.path)) {
    if (sentToken(req) === undefined && !formLike(req)) return next();
    if (!valid(req)) return reject(res);
    strip(req);
    return next();
  }
  const bearer = /^Bearer\s+\S/i.test(req.headers.authorization || '');
  if (bearer || req.headers['x-api-key']) return next(); // not an ambient credential → exempt (see above)
  if (!(req.cookies && req.cookies.fp_session)) return next(); // no credentials at all → the route answers 401
  if (req.is('multipart/form-data') && !req.get(HEADER)) {
    req.csrfPending = true; // body not parsed yet – routes/api.js checks after multer
    return next();
  }
  if (!valid(req)) return reject(res);
  strip(req);
  return next();
}
```
:::

### 5.4 How to test CSRF on any application

1. **Inventory:** every request that changes state (`POST`, `PUT`, `PATCH`, `DELETE`, but also `GET`s that modify something, such as `/logout` or `/unsubscribe?id=…`).
2. **The type of authentication:** cookie only (candidate), `Authorization` header only (classic CSRF impossible), both (you test with the cookie).
3. **The cookie:** the `SameSite` attribute (DevTools → Application → Cookies).
4. **The token:** does it exist? Remove it, replace it with a random value, take it from another session (Bob's), move it from the body into the URL. Every variant must receive `403`.
5. **`Content-Type`:** a JSON API that also accepts `application/x-www-form-urlencoded` or `text/plain` can be attacked from a simple form.
6. **`Origin` / `Referer`:** does the server check them? What does it do when they are missing?
7. **Browser proof:** a page on another site (in the lab, `127.0.0.1` versus `localhost`) that submits the form; you check in the history that the action did **not** happen.

![Photo 3 — A date stamp](/images/sessions/security-testing-owasp/photos/sec_s6_stamp.jpg)
<span class="image-caption">**Photo 3** — A date stamp. The session cookie is like a stamp left on the desk: anyone who manages to slide a sheet of paper under it gets an "approved" document. The anti-CSRF token is the signature that only the holder can add. Source: RandomKatze, Wikimedia Commons, licence CC0 (public domain dedication) (https://commons.wikimedia.org/wiki/File:Date_ink_stamp.jpg).</span>

### 5.5 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-602 – Cross-Site Request Forgery on `POST /transfers`: a page on another site initiates transfers on behalf of the logged-in user**

| Field | Value |
|---|---|
| Classification | OWASP A01:2021 / A01:2025 Broken Access Control · CWE-352 Cross-Site Request Forgery · WSTG-SESS-05 Testing for Cross Site Request Forgery · additionally CWE-1275 (sensitive cookie without `SameSite`) |
| Severity | **6.9 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – a money transfer initiated without the user's consent |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; attacker page `http://127.0.0.1:3000/__lab/evil/csrf.html`; curl 8.x, Chromium |
| Account used | `tenantA_user` (alice@alpha.finpulse.test) as the victim; the attacker has no account |

**Steps to reproduce:**

1. Log in as Alice: `Set-Cookie: fp_session=…; Path=/` (no `SameSite`, `HttpOnly`, `Secure`).
2. `POST /transfers` with `Cookie: fp_session=…`, `Origin: http://127.0.0.1:9999`, body `amount=999&toIban=RO66EVIL0000000000000666`, no token → `200`, "Transferul 7001: 999 EUR către RO66EVIL…" ("Transfer 7001: 999 EUR to RO66EVIL…").
3. `GET /api/v1/transfers`: transfer 7001 appears with `origin: http://127.0.0.1:9999`.
4. `GET /transfers`: the form contains no `csrf_token` field.
5. In the browser: logged in as Alice on `http://localhost:3000`, open `http://127.0.0.1:3000/__lab/evil/csrf.html`; the form submits automatically (the browser result depends on the default `SameSite` policy; the main proof is step 2).

**Expected result:** every state-changing request requires an anti-CSRF token bound to the session; requests without a valid token receive `403`; the session cookie has `SameSite=Lax` (or `Strict`), `HttpOnly` and `Secure`.

**Actual result:** the transfer is executed on the basis of the cookie, without a token, without checking the origin. The same gap exists on the other forms and on the API behind them: cookie-only `PATCH /api/v1/profile` and `POST …/comments` → `200`/`201`, form-encoded login without a token → `200` (transcript `s6_07_csrf_api`).

**Impact:** any site visited by a logged-in FinPulse user can initiate transfers (or other form actions) on their behalf. The attacker needs no account and does not see the response, but the financial effect happens.

**Remediation recommendation:**
1. An anti-CSRF token on every form and state-changing route (a server-side synchroniser token or a **signed** double-submit), checked before processing.
2. The session cookie with `SameSite=Lax` (or `Strict` for applications without entry from external links), `HttpOnly`, `Secure`.
3. Checking `Origin` (and, if absent, `Referer`) on state-changing requests, as an additional layer.
4. For financial actions: additional confirmation (re-authentication or an OTP code) above a threshold.

**Retest:** in `FINPULSE_MODE=secure`, the cross-site request receives `403 Invalid CSRF token`, the history stays empty, the real form (with token) works; all five forms carry a token, cookie calls without a token get `403`, Bearer calls are unaffected (transcripts `s6_04_csrf` and `s6_07_csrf_api`); the CSRF tests in `client-side.spec.ts`, `csrf-tokens.spec.ts` and `mission-client-side.spec.ts` pass in the `secure` project and ZAP 10202 is `PASS` (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **fixed (verified)**.
:::

## Chapter 6: Clickjacking — the Click You Did Not Want 🪤

::: info 🧠 Perspective
CSRF sends a request in the user's place. Clickjacking is subtler: it makes **the user** send the request, with their own click, thinking they are pressing something else. The attacker's page loads the real application in a transparent `iframe` and places a decoy button on top. The user sees "WIN", but the click lands on the "Delete account" button of the real page, which has all the valid cookies and anti-CSRF tokens. That is why the anti-CSRF token does not help here: the request is genuinely sent by the application's page.
:::

### 6.1 The mechanism and the defence

![Fig. 10 — Clickjacking: the real page, transparent, under a decoy button](/images/sessions/security-testing-owasp/sec_s6_en/fig10_clickjacking_layers.png)
<span class="image-caption">**Fig. 10** — Clickjacking: the real page, transparent, under a decoy button:</span>

- **The bottom (visible) layer:** the attacker's page, with a game and a green "WIN" button.
- **The top (almost invisible) layer, `opacity: 0.3` in the lab, `0` in a real attack:** the `iframe` with `/settings/delete-account`, positioned so that the "Delete account permanently" button falls exactly over the decoy.
- **The click:** reaches the element on top, i.e. the real button, in the user's real session.
- **The defence:** the application tells the browser it does not accept being framed: `Content-Security-Policy: frame-ancestors 'none'` (or `'self'`) and, for old browsers, `X-Frame-Options: DENY`. The browser refuses to render the page in the `iframe`, and the attack has nothing to overlay.
- **The takeaway:** clickjacking is tested with a simple question: "can my page be loaded in an `iframe` from another site?". If yes, every important button in it is a risk.

### 6.2 Lab: the delete-account page

::: info 🧪 FinPulse Lab: clickjacking, vulnerable vs. secure
```console
qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/settings/delete-account" | \
  grep -iE '^(x-frame-options|content-security-policy)'); echo \
  "${H:-(no anti-framing header: the page can be framed)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
(no anti-framing header: the page can be framed)

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -oE '<div id="decoy">[^<]*</div>|<iframe[^>]*>'
<div id="decoy">CÂȘTIGĂ</div>
<iframe id="victim" src="http://localhost:3000/settings/delete-account">

qa@finpulse-lab:~$ curl -sI "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -ciE '^(x-frame-options|content-security-policy)'
0
```

*Lab UI strings, shown in Romanian exactly as the lab returns them: „CÂȘTIGĂ” ("WIN").*

- The `/settings/delete-account` page sends no anti-framing header, so any site can frame it.
- The attacker page contains the decoy (`<div id="decoy">CÂȘTIGĂ</div>`, "WIN") and the `iframe` with the real page.
- The last command confirms that the `/__lab/evil/` pages do **not** receive FinPulse's headers (`0`): they simulate another site and must stay frameable and "insecure".

```console
qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/settings/delete-account" | \
  grep -iE '^(x-frame-options|content-security-policy)'); echo \
  "${H:-(no anti-framing header: the page can be framed)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<random>'; object-
src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
X-Frame-Options: DENY

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -oE '<div id="decoy">[^<]*</div>|<iframe[^>]*>'
<div id="decoy">CÂȘTIGĂ</div>
<iframe id="victim" src="http://localhost:3000/settings/delete-account">

qa@finpulse-lab:~$ curl -sI "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -ciE '^(x-frame-options|content-security-policy)'
0
```

- Secure mode sends both headers: `frame-ancestors 'none'` in the CSP and `X-Frame-Options: DENY`. Open `http://127.0.0.1:3001/__lab/evil/clickjack.html`: instead of the real page, the `iframe` stays empty, and the console shows `Refused to display 'http://localhost:3001/' in a frame because it set 'X-Frame-Options' to 'deny'` (or the equivalent message for `frame-ancestors`).

The test in the suite checks the headers directly, without a browser:

```typescript
test('clickjacking: sensitive page cannot be framed', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'Clickjacking (no frame-ancestors / XFO)');
  const r = await request.get('/settings/delete-account');
  expect(r.headers()['x-frame-options']).toBe('DENY');
  expect(r.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
});
```
:::

![Photo 4 — A classic mousetrap with bait](/images/sessions/security-testing-owasp/photos/sec_s6_mousetrap.jpg)
<span class="image-caption">**Photo 4** — A mousetrap with cheese bait. Clickjacking works the same way: the bait is visible and attractive, the mechanism is hidden, and the victim's action triggers exactly what the attacker prepared. Source: Evan-Amos, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Victor-Mousetrap.jpg).</span>

> 💡 Did you know? The term "clickjacking" was introduced in 2008 by Jeremiah Grossman and Robert Hansen. The first defences were *frame-busting* scripts (`if (top !== self) top.location = self.location`), easily bypassed with the `iframe`'s `sandbox` attribute. The `X-Frame-Options` header appeared in Internet Explorer 8 in 2009, and CSP's `frame-ancestors` is today's standard. This session's Bonus tells the Twitter incident that made the problem famous.

### 6.3 The report (short)

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-604 – Clickjacking: FinPulse pages (including `/settings/delete-account` and `/transfers`) can be framed by any site**

| Field | Value |
|---|---|
| Classification | OWASP A05:2021 / A02:2025 Security Misconfiguration (missing header) · CWE-1021 Improper Restriction of Rendered UI Layers or Frames · WSTG-CLNT-09 Testing for Clickjacking |
| Severity | **5.1 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N` |
| Evidence | `curl -sI /settings/delete-account`: no `X-Frame-Options` and no `frame-ancestors`; the page `http://127.0.0.1:3000/__lab/evil/clickjack.html` shows the real page under the "WIN" button |
| Recommendation | `Content-Security-Policy: frame-ancestors 'none'` (or `'self'` if the application frames itself) on **all** HTML responses + `X-Frame-Options: DENY`; explicit confirmation for irreversible actions |
| Retest | secure mode: both headers present, empty `iframe` in the browser, the `clickjacking` test passes in `secure` (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) |
:::

## Chapter 7: File Upload — "It's Just an Image" 📎

::: info 🧠 Perspective
An upload field is one of the richest attack surfaces in an application, because a single file touches many components: the multipart parser, the file system (path and name), any processing (resizing, conversion, metadata extraction, antivirus), storage and, finally, **serving** the file back to other users' browsers. Each component may assume something wrong about the file. Upload links this session to the previous one: the same file name that in Session 5 ended up in a shell command here ends up in a **path** (path traversal), and the content ends up in the **browser** (XSS via SVG).
:::

### 7.1 What can go wrong

| Risk | Example | What you check | CWE · WSTG |
|---|---|---|---|
| Dangerous file type | SVG with `<script>`, HTML, `.php`/`.jsp` executed by the server | the accepted types, how the file is served | CWE-434 · WSTG-BUSL-09 |
| Spoofed type | HTML sent as `avatar.png` with `Content-Type: image/png` | whether the server checks the **content** (magic bytes) | CWE-434, CWE-646 |
| Name with a path | `../escaped.png`, `..\\x.png`, `/etc/x.png` | whether the client's name decides the path | CWE-22 · WSTG-ATHZ-01 |
| File too large | 2 GB, archive "bombs" | the size limit and the number of files | CWE-400, CWE-409 · WSTG-BUSL-08 |
| Inline serving | SVG served as `image/svg+xml` from the same origin | `Content-Disposition`, `nosniff`, a separate domain | CWE-79 |
| Dangerous processing | ImageMagick, XML/Office parsers, EXIF metadata | which libraries process the file and with what policy | CWE-20, CWE-611 |
| Overwriting | two uploads with the same name | whether the server-generated name is unique | CWE-73 |

![Photo 5 — The Trojan Horse replica on the Çanakkale waterfront](/images/sessions/security-testing-owasp/photos/sec_s6_trojan.jpg)
<span class="image-caption">**Photo 5** — The Trojan Horse replica on the Çanakkale waterfront (Turkey). An uploaded file is let inside the walls according to how it looks from outside (extension, `Content-Type`); the real content shows only when someone opens it. That is why the check is done on the content, not on the label. Source: Adam Jones from Kelowna, BC, Canada, Wikimedia Commons, licence CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Replica_of_Trojan_Horse_-_Canakkale_Waterfront_-_Dardanelles_-_Turkey_(5747677790).jpg).</span>

### 7.2 Lab: the avatar

::: info 🧪 FinPulse Lab: avatar upload, vulnerable mode
The script prepares four test files (an SVG with `alert`, an HTML file named `fake.png`, a minimal 8-byte PNG and a PNG of more than 1 MB), prints their first four bytes (*magic bytes*) and uploads them one by one. The `jq` filter in `J` replaces the server's absolute path with `…/lab/` and the UUIDs with `<uuid>`, so that the transcript is stable.

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ printf \
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>' \
  > /tmp/avatar.svg; printf '<html><script>alert(1)</script></html>' > \
  /tmp/fake.png; printf '\x89PNG\r\n\x1a\n' > /tmp/ok.png; { printf \
  '\x89PNG\r\n\x1a\n'; head -c 1100000 /dev/zero; } > /tmp/big.png

qa@finpulse-lab:~$ for f in /tmp/avatar.svg /tmp/fake.png /tmp/ok.png \
  /tmp/big.png; do echo \
  "$f: $(stat -c %s "$f") bytes, first 4 bytes:$(head -c 4 "$f" | od -An -tx1 | tr -s ' ')"; \
  done
/tmp/avatar.svg: 85 bytes, first 4 bytes: 3c 73 76 67
/tmp/fake.png: 38 bytes, first 4 bytes: 3c 68 74 6d
/tmp/ok.png: 8 bytes, first 4 bytes: 89 50 4e 47
/tmp/big.png: 1100008 bytes, first 4 bytes: 89 50 4e 47

qa@finpulse-lab:~$ J='if .resolvedPath then .resolvedPath |= sub("^.*/lab/"; "…/lab/") else . end | walk(if type == "string" then sub("[0-9a-f]{8}-[0-9a-f-]{27}"; "<uuid>") else . end)'

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/avatar.svg;type=image/svg+xml"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/avatar.svg",
  "resolvedPath": "…/lab/data/uploads/avatar.svg",
  "url": "/uploads/avatar.svg",
  "contentType": "image/svg+xml",
  "size": 85
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/fake.png;type=image/png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/fake.png",
  "resolvedPath": "…/lab/data/uploads/fake.png",
  "url": "/uploads/fake.png",
  "contentType": "image/png",
  "size": 38
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../escaped.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/escaped.png",
  "resolvedPath": "…/lab/data/escaped.png",
  "url": null,
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../../src/evil.png"
HTTP 400

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "bad_request",
  "message": "Upload rejected",
  "resolvedPath": "…/lab/src/evil.png",
  "labGuard": "blocked path outside lab/data"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/big.png;type=image/png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/big.png",
  "resolvedPath": "…/lab/data/uploads/big.png",
  "url": "/uploads/big.png",
  "contentType": "image/png",
  "size": 1100008
}

qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code} %{content_type}\n" \
  "http://localhost:3000/uploads/avatar.svg"
HTTP 200 image/svg+xml

qa@finpulse-lab:~$ URL=$(curl -s -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=avatar.png" | jq -r '.url'); echo \
  "$URL" | sed -E 's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
/uploads/avatar.png

qa@finpulse-lab:~$ curl -sI "http://localhost:3000$URL" | grep -iE \
  '^(content-type|content-disposition|x-content-type-options)' | sed -E \
  's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
Content-Type: image/png
```

- **Magic bytes:** the SVG starts with `3c 73 76 67` (`<svg`), the fake "PNG" with `3c 68 74 6d` (`<htm`), the real PNGs with `89 50 4e 47` (`\x89PNG`). The extension and the `Content-Type` say "image"; the first bytes tell the truth.
- **SVG with script:** accepted (`201`), stored as `data/uploads/avatar.svg` and served back as `image/svg+xml`. An SVG opened directly in the browser is a document allowed to run script **in the FinPulse origin**: a stored XSS delivered as an "image".
- **HTML as PNG:** accepted; the server believed the client's extension and header.
- **`../escaped.png`:** stored in `data/escaped.png`, i.e. **outside** the uploads folder (`url: null`). Path traversal confirmed. The lab has a "guard" that stops any path outside `lab/data`, so `../../src/evil.png` receives `400` with `labGuard: blocked path outside lab/data` and a `resolvedPath` showing where the file **would** have gone: into the application's source code. On a real server, without the guard, this would overwrite one of the application's files.
- **Size:** 1,100,008 bytes accepted without any limit.
- **Serving:** `GET /uploads/avatar.svg` → `200 image/svg+xml`, and the legitimate PNG is served without `nosniff` and without `Content-Disposition`.
:::

::: info 🧪 FinPulse Lab: avatar upload, secure mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ printf \
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>' \
  > /tmp/avatar.svg; printf '<html><script>alert(1)</script></html>' > \
  /tmp/fake.png; printf '\x89PNG\r\n\x1a\n' > /tmp/ok.png; { printf \
  '\x89PNG\r\n\x1a\n'; head -c 1100000 /dev/zero; } > /tmp/big.png

qa@finpulse-lab:~$ for f in /tmp/avatar.svg /tmp/fake.png /tmp/ok.png \
  /tmp/big.png; do echo \
  "$f: $(stat -c %s "$f") bytes, first 4 bytes:$(head -c 4 "$f" | od -An -tx1 | tr -s ' ')"; \
  done
/tmp/avatar.svg: 85 bytes, first 4 bytes: 3c 73 76 67
/tmp/fake.png: 38 bytes, first 4 bytes: 3c 68 74 6d
/tmp/ok.png: 8 bytes, first 4 bytes: 89 50 4e 47
/tmp/big.png: 1100008 bytes, first 4 bytes: 89 50 4e 47

qa@finpulse-lab:~$ J='if .resolvedPath then .resolvedPath |= sub("^.*/lab/"; "…/lab/") else . end | walk(if type == "string" then sub("[0-9a-f]{8}-[0-9a-f-]{27}"; "<uuid>") else . end)'

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/avatar.svg;type=image/svg+xml"
HTTP 415

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "unsupported_media_type",
  "message": "Only PNG, JPEG or GIF images are allowed"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/fake.png;type=image/png"
HTTP 415

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "unsupported_media_type",
  "message": "Only PNG, JPEG or GIF images are allowed"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../escaped.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/<uuid>.png",
  "url": "/uploads/<uuid>.png",
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../../src/evil.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/<uuid>.png",
  "url": "/uploads/<uuid>.png",
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/big.png;type=image/png"
HTTP 413

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "payload_too_large",
  "message": "File exceeds 1 MB"
}

qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code} %{content_type}\n" \
  "http://localhost:3000/uploads/avatar.svg"
HTTP 404 application/json; charset=utf-8

qa@finpulse-lab:~$ URL=$(curl -s -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=avatar.png" | jq -r '.url'); echo \
  "$URL" | sed -E 's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
/uploads/<uuid>.png

qa@finpulse-lab:~$ curl -sI "http://localhost:3000$URL" | grep -iE \
  '^(content-type|content-disposition|x-content-type-options)' | sed -E \
  's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
X-Content-Type-Options: nosniff
Content-Disposition: attachment; filename="<uuid>.png"
Content-Type: image/png
```

- The SVG and the HTML "PNG" receive `415 Only PNG, JPEG or GIF images are allowed`: the server read the **first bytes**, not the extension.
- The PNGs with hostile names (`../escaped.png`, `../../src/evil.png`) are accepted, but stored as `data/uploads/<uuid>.png`: the client's name no longer matters at all, and the response no longer contains the absolute path.
- The large file receives `413 File exceeds 1 MB`.
- `/uploads/avatar.svg` does not exist (`404`), and the legitimate file is served with `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff` and the type detected by the server, plus the global CSP: even if a file contained HTML, the browser downloads it instead of rendering it.
:::

![Fig. 11 — The safe pipeline for a file upload](/images/sessions/security-testing-owasp/sec_s6_en/fig11_upload_pipeline.png)
<span class="image-caption">**Fig. 11** — The safe pipeline for a file upload:</span>

- **(1) Input limits:** maximum size, a single file, before the file is read in full.
- **(2) Type from content:** magic bytes (`89 50 4E 47` PNG, `FF D8 FF` JPEG, `47 49 46 38` GIF), with an allowlist of types; SVG, HTML and any executable type refused.
- **(3) Server-generated name:** a UUID + the extension matching the detected type; the client's name only as metadata, encoded on display.
- **(4) Isolated storage:** outside the application directory and the web root, ideally in separate object storage.
- **(5) Safe serving:** `Content-Disposition: attachment` (or inline only for safe types), `nosniff`, the correct type, ideally from a separate domain without cookies (`usercontent.example.com`).
- **(6) Optional:** re-encoding the image (removes hidden content and metadata) and antivirus scanning; processing with up-to-date libraries and restrictive policies (see ImageTragick, in the Bonus).
- **The takeaway:** no step relies on what the client declares. The extension, the `Content-Type` and the file name are **input data**, as untrusted as a form field.

![Fig. 12 — Upload path traversal: how the server resolves a name with ../](/images/sessions/security-testing-owasp/sec_s6_en/fig12_path_traversal.png)
<span class="image-caption">**Fig. 12** — Upload path traversal: how the server resolves a name with `../`:</span>

- The upload directory is `lab/data/uploads/`; the vulnerable code does `path.resolve(UPLOAD_DIR, clientName)`.
- `avatar.png` → `lab/data/uploads/avatar.png` (correct).
- `../escaped.png` → `lab/data/escaped.png`: one level up, outside the uploads folder.
- `../../src/evil.png` → `lab/src/evil.png`: into the application's code (stopped in the lab by the guard).
- In secure mode the client's name does not enter the path: `lab/data/uploads/<uuid>.png`, whatever name is sent.
- **The takeaway:** at retest you also try variants: `..\\`, `%2e%2e%2f`, absolute paths, names with `\0` or `;`, very long names. The correct fix (a server-generated name) makes them all irrelevant; a filter that removes `../` almost always misses one.

### 7.3 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-603 – Unrestricted upload on `POST /api/v1/upload/avatar`: SVG with script served inline (stored XSS), type checked only by extension, file name that controls the path (path traversal), no size limit**

| Field | Value |
|---|---|
| Classification | OWASP A04:2021 / A06:2025 Insecure Design · CWE-434 Unrestricted Upload of File with Dangerous Type · CWE-22 Path Traversal · CWE-79 (SVG served inline) · CWE-400 (no limit) · WSTG-BUSL-09 Test Upload of Malicious Files, WSTG-BUSL-08 Test Upload of Unexpected File Types |
| Severity | **6.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:P/VC:N/VI:L/VA:N/SC:H/SI:H/SA:N` |
| Proposed priority | P1 – persistent XSS behind an "image" link + writing outside the uploads folder |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7, Chromium |
| Account used | `tenantA_user` (alice@alpha.finpulse.test) |

**Steps to reproduce:**

1. Upload `avatar.svg` (`<svg …><script>alert(document.domain)</script></svg>`, `type=image/svg+xml`) → `201`, `url: /uploads/avatar.svg`.
2. `GET /uploads/avatar.svg` → `200`, `Content-Type: image/svg+xml`; opened in the browser, `alert` shows `localhost`.
3. Upload `fake.png` (HTML content, `type=image/png`) → `201` (the type is not checked by content).
4. Upload a valid PNG with `filename=../escaped.png` → `201`, `storedAs: data/escaped.png` (outside `data/uploads/`); with `../../src/evil.png`, the lab guard answers `400` and discloses `resolvedPath: …/lab/src/evil.png`.
5. Upload a 1,100,008-byte file → `201` (no limit).

**Expected result:** only PNG/JPEG/GIF detected by magic bytes, at most 1 MB, a server-generated name, files served with `Content-Disposition: attachment` and `nosniff`; the response contains no absolute paths.

**Actual result:** the type and the name come from the client; the SVG is served inline from the application's origin; the `../` name writes outside the folder; there is no size limit; the response exposes the server's absolute path.

**Impact:** any logged-in user can publish an "avatar" that executes code in the browser of anyone who opens it (administrators included), can write files outside the uploads folder (on a server without the guard: overwriting the application's files) and can consume unlimited space.

**Remediation recommendation:** the pipeline in Fig. 11: a size limit, an allowlist on magic bytes (no SVG/HTML), a server-generated UUID name, storage outside the application, serving as `attachment` with `nosniff` (ideally from a separate domain), responses without internal paths.

**Retest:** in `FINPULSE_MODE=secure`: SVG and HTML → `415`, large file → `413`, hostile names → `data/uploads/<uuid>.png`, files served with `attachment` + `nosniff`; the upload tests in `client-side.spec.ts` and `mission-client-side.spec.ts` pass in `secure` (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **fixed (verified)**.
:::

::: warning 🕵️ Tester's Eye: Test files are test code too
Keep the upload test files in a versioned folder (`security-tests/fixtures/uploads/`), with a README saying what each one tests: `svg-script.svg`, `html-as.png`, `png-8-bytes.png`, `gif-polyglot.gif` (starts with `GIF89a` and contains JavaScript text; it must pass the magic-byte check and still be served as a download), `big-1mb-plus.png`, `exif-heavy.jpg`. The files are small, harmless and reproducible, and a retest becomes a suite run, not a search through `Downloads`.
:::

## Chapter 8: The Test Matrix, Automation and the AI Co-pilot ⚙️

### 8.1 The browser controls on a single page

![Fig. 13 — The map of client-side controls: what each header or attribute stops](/images/sessions/security-testing-owasp/sec_s6_en/fig13_browser_controls_map.png)
<span class="image-caption">**Fig. 13** — The map of client-side controls: what each header or attribute stops:</span>

- **The rows:** the controls you check in responses: encoding/sanitising, nonce CSP, `HttpOnly` cookie, `SameSite` cookie, anti-CSRF token, `frame-ancestors`/`X-Frame-Options`, `nosniff`, `Content-Disposition: attachment`, magic bytes + server-generated name.
- **The columns:** the session's attacks: stored/reflected XSS, DOM XSS, CSRF, clickjacking, SVG/HTML upload, path traversal.
- **Green** = the control removes the attack; **blue** = it limits the impact; **empty** = unrelated.
- **The takeaway:** no header "solves client-side security". Each attack has a primary control (usually in the code) and one or two backups (in headers). In the report you recommend both.

### 8.2 The session's test matrix (WSTG)

| ID | What you check | How | WSTG | Expected result (secure) |
|---|---|---|---|---|
| CS-01 | User text in the HTML body is encoded | `<b>qa</b>`, `<img src=x onerror=…>` in comments, search | WSTG-INPV-01, WSTG-INPV-02 | literal text; allowlisted formatting kept |
| CS-02 | Values in attributes are encoded and quoted | `"><b>qa</b>` in `displayName` | WSTG-INPV-02 | `value="&quot;&gt;…"` |
| CS-03 | Links built from data accept only `http(s):` | `javascript:alert(document.domain)` | WSTG-CLNT-04 | link refused / no `href` |
| CS-04 | DOM sources do not reach HTML sinks | `#welcome=<img…>`, `?q=` read by JS | WSTG-CLNT-01 | text shown literally, `__xss` undefined |
| CS-05 | CSP with a fresh nonce, no `'unsafe-inline'` | `curl -sI` twice, compare | WSTG-CONF-12 | different nonce, `script-src 'self' 'nonce-…'` |
| CS-06 | The session cookie has `HttpOnly; Secure; SameSite` | `Set-Cookie` at login, DevTools | WSTG-SESS-02 | `HttpOnly; Secure; SameSite=Lax` |
| CS-07 | State-changing routes require an anti-CSRF token | `POST` without a token, wrong token, token from another session | WSTG-SESS-05 | `403 Invalid CSRF token` |
| CS-08 | The legitimate flow with a token works | the real form | — (functional) | `200 Transfer executat` ("Transfer executed") |
| CS-09 | HTML pages cannot be framed | `curl -sI` on every page, the "attacker" page | WSTG-CLNT-09 | `frame-ancestors 'none'` + `X-Frame-Options: DENY` |
| CS-10 | Upload: the type is detected from the content | SVG, HTML as `.png`, double extension | WSTG-BUSL-08, WSTG-BUSL-09 | `415` |
| CS-11 | Upload: size limit | file > 1 MB | WSTG-BUSL-08 | `413` |
| CS-12 | Upload: the client's name does not control the path | `../x.png`, `..\\x.png`, `%2e%2e/` | WSTG-ATHZ-01 | `data/uploads/<uuid>.png`, no `resolvedPath` |
| CS-13 | Upload: files are served safely | `curl -sI /uploads/<name>` | WSTG-BUSL-09 | `attachment`, `nosniff`, correct type |
| CS-14 | "Old" pages and exports follow the same rules | e-mail, PDF, CSV with test texts | WSTG-INPV-02 | the same results as CS-01…CS-02 |

### 8.3 The session's Playwright suite

The `security-tests/tests/s6/client-side.spec.ts` file covers CS-01…CS-13 with browser tests (stored, reflected, DOM and attribute XSS) and HTTP tests (upload, CSRF, headers). Two of them, exactly as they are in the suite:

```typescript
test('upload: SVG (with script) is refused – 415', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'Unrestricted upload (SVG)');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>';
  const r = await request.post('/api/v1/upload/avatar', {
    headers: await lab.as(USERS.alice),
    multipart: { file: { name: 'avatar.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) } },
  });
  expect(r.status()).toBe(415);
  expect(await r.json()).toEqual({ error: 'unsupported_media_type', message: 'Only PNG, JPEG or GIF images are allowed' });
});
```

```typescript
test('CSRF: cookie-authenticated form POST without token → 403', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'CSRF on POST /transfers');
  const token = await lab.login(USERS.alice);
  const r = await request.post('/transfers', {
    headers: { Cookie: `fp_session=${token}`, Origin: 'http://127.0.0.1:9999' },
    form: { amount: '999', toIban: 'RO66EVIL0000000000000666' },
    maxRedirects: 0,
  });
  expect(r.status()).toBe(403);
  expect(await r.json()).toEqual({ error: 'csrf', message: 'Invalid CSRF token' });
});
```

Notice that the CSRF test sends the cookie **and** a foreign `Origin`, i.e. exactly what the browser would send for the form on the attacker's page, but without depending on the default `SameSite` behaviour of a particular browser. The browser test of the `/__lab/evil/csrf.html` page is also in the suite, but runs only in the `secure` project (the vulnerable result differs between browsers, precisely because of the default `SameSite`).

The second file, `security-tests/tests/s6/csrf-tokens.spec.ts` (6 tests), checks the token on **every** form: the hidden field equal to the `fp_csrf` cookie on the five pages, `403` for cookie-only API calls (profile, comment, wrong token, multipart upload, logout), the form-encoded login without a token, the flow with a token (header and form field), the Bearer exemption and the real forms in the browser. Two of them:

```typescript
test('login CSRF: a form-encoded (cross-site style) login without token → 403', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'FP-SEC-602 login CSRF (form-encoded login accepted without token)');
  const r = await request.post('/api/v1/auth/login', { form: { email: USERS.alice.email, password: USERS.alice.password } });
  expect(r.status()).toBe(403);
  expect(setCookies(r).find((c) => c.startsWith('fp_session='))).toBeUndefined();
});

test('Bearer-token API calls are exempt (no ambient credential → no CSRF)', async ({ lab, request }) => {
  const h = await lab.as(USERS.alice);
  expect((await request.patch('/api/v1/profile', { headers: h, data: { displayName: 'Alice Bearer' } })).status()).toBe(200);
  expect((await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: h, data: { body: 'bearer' } })).status()).toBe(201);
});
```

Running it:

```bash
cd security-tests
npx playwright test tests/s6 --project=secure        # all green
npx playwright test tests/s6 --project=vulnerable    # findings show as "expected to fail"
```

![Fig. 14 — The mission matrix: payloads × output contexts, vulnerable vs. secure](/images/sessions/security-testing-owasp/sec_s6_en/fig14_mission_matrix.png)
<span class="image-caption">**Fig. 14** — The mission matrix: payloads × output contexts, vulnerable vs. secure:</span>

- **The rows:** four harmless payloads that set `window.__xss` (`<img onerror>`, `<svg><animate onbegin>`, `<details ontoggle>`, `"><img onerror>` for attributes).
- **The columns:** four FinPulse contexts (comments, search, DOM fragment, profile attribute).
- **In vulnerable:** every context has at least one red cell (payload executed). The attribute payload (`"><img…>`) executes in all four contexts, because in the HTML body `">` is just text; The three HTML-body payloads contain quotes (`onerror="…"`): in the attribute, the first quote **closes** `value="…"` too early and the rest becomes harmless attributes. The field's structure breaks, but nothing executes, so the cells stay orange. The `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 confirms exactly that: in the mission's attribute test `window.__xss` stayed undefined while the field showed only `<img src=x onerror=` (the test failed on `toHaveValue`). The mission tests stop at the first failing payload, so CI confirms the first cell of each column (red for comments, search and fragment, orange for the attribute); the other cells follow the same HTML parsing rules.
- **In secure:** all cells are green (shown as text, nothing executed).
- **The takeaway:** a payload × context matrix finds in one run what a manual tester would find in a few hours, and stays in the suite as a regression test. The full code is the mission's solution, in the Appendix.

> 💡 Did you know? OWASP ZAP has an add-on called **DOM XSS Active Scan Rule** that drives a real browser (through Selenium) to find exactly the category HTTP scanners miss. For a tester it is useful as a second opinion; your Playwright tests stay more precise, though, because they know which page, which context and which oracle matter.

### 8.4 The AI co-pilot for client-side testing

::: info 🤖 AI Co-pilot – prompt + guardrails
AI is good at reading a long JavaScript file and showing you all the sinks, at explaining a CSP and at generating test variants for different contexts. It is dangerous when it gives you payloads that exfiltrate data "as a realistic example" or when it declares a CSP "safe" without knowing which scripts the page uses.

**Prompt template:**

```text
You are a QA engineer specialised in web application security (XSS, CSRF, clickjacking, upload).
Here is the code of a page from a TEST application (no secrets) and the response headers:
<paste the page's HTML / script and the `curl -sI` output here>
Task:
1. List every place where user-controlled data reaches the page: the source
   (server, URL, hash, storage, postMessage), the context (HTML body, attribute, href, script, CSS)
   and the sink (innerHTML, textContent, document.write, setAttribute…).
2. For each, propose a harmless DETECTION probe (only <b>qa</b> or window.__xss=1,
   no exfiltration, no cookie access) and the fix that fits the context.
3. Evaluate the headers: CSP (nonce, unsafe-inline, broad sources), frame-ancestors / X-Frame-Options,
   nosniff, the Set-Cookie attributes (HttpOnly, Secure, SameSite).
4. Write a Playwright test that checks, for each context, that the payload does NOT execute
   and that the displayed text is identical to the one sent.
5. Mark with [TO VERIFY] any claim about the behaviour of a specific browser.
```

**Guardrails – what you do NOT take on trust:**

- **Payloads with exfiltration** (`fetch('https://…?c=' + document.cookie)`, keyloggers, `new Image().src = …`): remove them. You do not need them for detection, and such a payload left in a comment on a shared environment is an incident.
- **"Production-ready CSP":** it almost certainly breaks something (existing inline scripts, analytics, fonts). It is introduced with `Content-Security-Policy-Report-Only` and adjusted from the reports.
- **Claims about default `SameSite`**, about which browser blocks what or about "recommended" headers (`X-XSS-Protection`): check MDN and your own browser test.
- **"Escape the input when storing it and you're protected":** the encoding depends on the **output** context; the same value can end up in HTML, in JSON and in a PDF.
- **Generated test files:** check what they contain before uploading them, even to the lab.
:::

### 8.5 Recap sheet

| Topic | Remember | Tool / check |
|---|---|---|
| XSS – mechanism | data pasted into HTML/JS interpreted by the browser, in the application's origin | `curl` for the HTML, Playwright for execution |
| Types | stored (saved, seen by others), reflected (in a link), DOM (source → sink in JS) | comments, `?q=`, `#welcome=` |
| Contexts | HTML body, attribute, `href`/`src`, script, URL: different encodings | the `<b>qa</b>`, `"><b>qa</b>`, `javascript:` probes |
| XSS fix | contextual encoding, allowlist sanitising (DOMPurify), `textContent`, nonce CSP, `HttpOnly` | review of sinks, `client-side.spec.ts` |
| CSRF | cookie sent automatically + predictable request; `SameSite=Lax` + a token on **every** form and on the cookie-authenticated API + `Origin` check; Bearer / `X-API-Key` calls need no token | `curl` with a cookie and a foreign `Origin`, the "attacker" page |
| Clickjacking | the real page in a transparent `iframe`; `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `curl -sI`, `clickjack.html` |
| Upload | magic bytes, allowlist, size limit, UUID name, isolated storage, `attachment` + `nosniff` | versioned test files, `curl -F` |
| Path traversal | the client's name never enters the path | `../`, `..\\`, `%2e%2e/` |
| OWASP | XSS: A03:2021 → **A05:2025** (CWE-79); CSRF: A01 (CWE-352); clickjacking: A05:2021 → **A02:2025** (CWE-1021); upload: A04:2021 → **A06:2025** (CWE-434, CWE-22) | dual classification in reports |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Compare raw vs. HTML-escaped comment output in a strictly isolated `sandbox=""` preview and verify Clickjacking/CSP headers across **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes.
:::

<SecurityLab id="sec-lab-s6-xss-encoding" />

<SecurityLab id="sec-lab-s6-clickjacking" />

## Chapter 9: Interactive Challenges and the Practical Mission 🎮

::: info 🧠 Perspective
The chapter has **15 challenges**: exactly the ones on the Session 6 page of the QualiAdept LMS (the `<InteractiveChallenge>` component), in progressive order, from ★☆☆ Easy to ★★☆ Medium and ★★★ Advanced. Each one lists its type, its OWASP tag and the handout chapter it refers to. In the LMS you choose the answer, press **Check** and get the explanation; your progress is saved by the challenge **ID**. The answers and explanations are in the Appendix: try each challenge before you read them.
:::

> 💡 Did you know? Most challenges have a plausible distractor, built from the mistakes testers make most often when they start. If you got it wrong, go back to the chapter indicated before trying again: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 Spot the Vulnerable XSS DOM Sink in a Notification Banner

<InteractiveChallenge id="sec-s6-1" />

### 9.2 The Source the Server Never Sees

<InteractiveChallenge id="sec-s6-10" />

### 9.3 What Does `<` Become After Encoding?

<InteractiveChallenge id="sec-s6-8" />

### 9.4 What Is CSRF and How Does QA Test It?

<InteractiveChallenge id="sec-s6-2" />

### 9.5 Security Abuse Cases for a File Upload Endpoint

<InteractiveChallenge id="sec-s6-3" />

### 9.6 XSS in an Attribute Context: `displayName`

<InteractiveChallenge id="sec-s6-4" />

### 9.7 Which DOM APIs Are Safe for User Text?

<InteractiveChallenge id="sec-s6-11" />

### 9.8 Why Does the DOM XSS Test Have a Second Assertion?

<InteractiveChallenge id="sec-s6-9" />

### 9.9 Which Cookie Makes CSRF on `/transfers` Possible?

<InteractiveChallenge id="sec-s6-5" />

### 9.10 The CSRF Test on Any Application, in Order

<InteractiveChallenge id="sec-s6-13" />

### 9.11 The Delete-Account Page Can Be Framed

<InteractiveChallenge id="sec-s6-6" />

### 9.12 The Safe Pipeline for `POST /upload/avatar`

<InteractiveChallenge id="sec-s6-7" />

### 9.13 The Sanitiser That Lets `javascript:` Through

<InteractiveChallenge id="sec-s6-14" />

### 9.14 Which "Fixes" Do NOT Fix the Stored XSS in Comments?

<InteractiveChallenge id="sec-s6-12" />

### 9.15 The SameSite Value That Never Leaves Cross-Site

<InteractiveChallenge id="sec-s6-15" />

### 9.16 The practical mission: "The client-side matrix" for the FinPulse release

The FinPulse team has applied the fixes for XSS, CSRF, clickjacking and upload and asks you for an automated safety net, run on every pull request. You work on the lab, in both modes.

**Deliverables:**

1. **The inventory of outputs:** every place in FinPulse where text entered by a user appears, with its context (body, attribute, `href`, script, URL) and who sees the data (start from the Tester's Eye in 1.4).
2. **A new Playwright file**, `security-tests/tests/s6/mission-client-side.spec.ts`, with:
   - a matrix of at least four harmless payloads × four contexts (comments, search, DOM fragment, attribute), with the oracle `window.__xss` undefined **and** the displayed text identical;
   - an upload test with at least five hostile files (type, double extension, size) and one with at least five hostile names (traversal, backslash, odd extensions);
   - a CSRF test with at least three invalid-token variants;
   - a check of the anti-framing headers on **all** HTML pages and of the session cookie's attributes.
3. **The run** in both projects: all green in `secure`, "expected to fail" in `vulnerable`; attach the summary.
4. **A vulnerability report** for a finding the existing suite did not cover (ideas: `GET /uploads` lists the directory in vulnerable mode; the client's file name is shown unencoded somewhere; an `href` built from data).
5. **Bonus:** add a check that the CSP nonce **changes** between two responses and that the policy contains no `'unsafe-inline'`.

**Acceptance criteria of the mission:**

- no payload exfiltrates data, reads cookies or opens dialogs in CI (only `window.__xss`);
- every test with `knownVulnerability` fails in `vulnerable` and passes in `secure`;
- the tests do not depend on the default `SameSite` behaviour of a particular browser;
- the report has the OWASP 2021 **and** 2025 classification, CWE, WSTG, a CVSS 4.0 vector calculated in the FIRST calculator and a concrete recommendation;
- no request was sent outside the local lab.

## Bonus Chapter: Three Real Client-Side Incidents 📰

### B.1 The Samy worm (MySpace, 2005): a million friends in less than a day

On 4 October 2005, Samy Kamkar, then 19, published on his MySpace profile a piece of code that exploited a **stored XSS**. MySpace allowed HTML in profiles and filtered words such as `<script>` or `javascript`, but the filters could be bypassed: the code was hidden in a style attribute, the word `javascript` was split by a newline character (which some browsers ignored), and forbidden strings were assembled from pieces at run time. Anyone who visited the profile executed the script, which, using `XMLHttpRequest` calls in the visitor's session, added Samy as a friend, wrote "but most of all, samy is my hero" into the visitor's profile and **copied the script** there. Every victim became a new source.

In about 20 hours more than **one million** users had automatically sent friend requests, and MySpace had to take the site down temporarily to clean up the profiles. Samy Kamkar pleaded guilty in 2007 and received a probation sentence with community service. The worm remained the textbook example of two ideas: a blocklist filter is always bypassed, and a stored XSS on a page seen by everyone can spread by itself.

![Photo 6 — Samy Kamkar presenting at a security conference](/images/sessions/security-testing-owasp/photos/sec_s6_samy.jpg)
<span class="image-caption">**Photo 6** — Samy Kamkar, years later, presenting at a security conference. His 2005 worm stole no data, but it demonstrated at scale what a single stored XSS can do. Source: vissago / Dan Tentler, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Samy_Kamkar.jpg).</span>

**The lesson for QA:** test the filters, not just the fields. If an application allows "safe" HTML, try spelling variants (upper case, control characters, entities, style attributes) and ask for an allowlist sanitiser instead of a list of forbidden words.

### B.2 ImageTragick (2016): an image that runs commands

In May 2016 a set of vulnerabilities was published in **ImageMagick**, the image processing library used by countless web applications to resize avatars and photos uploaded by users. The most serious, **CVE-2016-3714**, allowed command execution on the server: ImageMagick delegated certain formats to external programs through a command line built from data in the file, without sufficient filtering. A specially crafted file (for example in the MVG vector format or as SVG), uploaded with a `.jpg` extension, was recognised by ImageMagick by its **content**, not its name, and reached the vulnerable path. The vulnerability got its own name and website ("ImageTragick"), and exploitation was observed soon after publication.

The mitigations recommended immediately by the researchers and the ImageMagick team are exactly the steps in Fig. 11: checking the **magic bytes** before passing the file to ImageMagick (accepting only the expected formats) and a `policy.xml` file that disables the dangerous formats and "coders" (MVG, MSL, URL, HTTPS, EPHEMERAL).

![Photo 7 — The ImageMagick interface](/images/sessions/security-testing-owasp/photos/sec_s6_imagemagick.jpg)
<span class="image-caption">**Photo 7** — The ImageMagick graphical interface. The library is excellent and ubiquitous; the 2016 problem arose because applications handed it any uploaded file without checking what it contained. Source: M. W. Toews, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:ImageMagick_screenshot.png).</span>

**The lesson for QA:** upload testing does not stop at the `201` response. Ask what happens **next**: who processes the file, with which library, in which version and with which policy. It is a supply chain question (Session 8) and a design question (A04:2021 / A06:2025), not just a validation one.

### B.3 Twitter "Don't Click" (2009): the clickjacking that spread by itself

On 12 February 2009, thousands of Twitter users posted, without meaning to, the same message: "Don't Click" followed by a link. The linked page contained a single "Don't Click" button. Invisibly on top of it sat an `iframe` with Twitter's status-update page, pre-filled through the URL with the text "Don't Click" and the same link. A logged-in user clicked the button, the click landed on the "Update" button in the `iframe`, and the message went out from their account to all their followers. Every victim became new bait.

The attack stole no data, but it made famous a term introduced a few months earlier by Jeremiah Grossman and Robert Hansen. Twitter reacted by adding *frame-busting* code to its pages. Around the same time Microsoft introduced the `X-Frame-Options` header in Internet Explorer 8, later adopted by the other browsers; today the standard is CSP's `frame-ancestors`.

**The lesson for QA:** every page that performs an action with a single click (posting, deleting, approving, transferring) must be checked for framing. The test is cheap (a `curl -sI`), and a missing header shows immediately.

::: info 🧪 Reflection exercise
The three incidents have one thing in common: each one **spread by itself**, using the victim's session to create new victims. Think about the application you work on: is there an action that, executed on a user's behalf, would make content visible to other users (a comment, a message, an invitation, a shared file)? What would the test look like that proves the action cannot be triggered through XSS, CSRF or clickjacking?
:::

## Appendix: Solutions and Hints

### Solutions to the interactive challenges (Chapter 9)

The answers follow the order of Chapter 9. Read them only after you have tried the challenge in the LMS.

#### 9.1 Spot the Vulnerable XSS DOM Sink in a Notification Banner (`sec-s6-1`)

**Correct answer:** Line 3: `bannerEl.insertAdjacentHTML("beforeend", "<strong>" + ticketTitle + "</strong>");`

**Explanation:** Line 3: `insertAdjacentHTML()` parses the string as HTML, so a ticket title `<img src=x onerror=alert(document.domain)>` runs in the victim's page (DOM XSS, CWE-79, WSTG-CLNT-01). Lines 1 and 2 only read data and create an empty element. Line 4 uses `.textContent`, which inserts literal text and is safe. Fix: `strong.textContent = ticketTitle`, and if rich HTML is needed, `DOMPurify.sanitize()` plus a strict CSP as a second line of defence.

#### 9.2 The Source the Server Never Sees (`sec-s6-10`)

**Accepted answers:** `location.hash`, `window.location.hash`, `document.location.hash`

**Explanation:** `location.hash` – the fragment (`#…`) is not sent to the server, so it doesn't appear in logs, in a WAF or in a `curl` response. DOM XSS is proven only in a browser (DevTools, Playwright). The sink is `innerHTML` and the fix is `textContent`. `location.search` (`?…`) does reach the server, `document.referrer` is another source, and `innerHTML`/`textContent` are sinks, not sources. Other sources from 3.1: `window.name`, `postMessage`, `localStorage`.

#### 9.3 What Does `<` Become After Encoding? (`sec-s6-8`)

**Accepted answers:** `&lt;`, `&#60;`, `&#x3c;`

**Explanation:** `&lt;` – `escapeHtml` does `&` → `&amp;` (FIRST), `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#39;`. The order matters: if `&` weren't replaced first, `&lt;` would become `&amp;lt;` (double encoding, broken text). `&gt;` is for `>`. `%3C` is URL (percent) encoding, for the URL context, not the HTML body. In the secure page source you see `&lt;b&gt;qa&lt;/b&gt;`. Note: `escapeHtml` protects the HTML body and QUOTED attributes, not an `href="javascript:…"` or a string inside a `<script>`.

#### 9.4 What Is CSRF and How Does QA Test It? (`sec-s6-2`)

**Correct answer:** B) A server-validated anti-CSRF token (plus a `SameSite` cookie).

**Explanation:** B – correct: CSRF relies on the browser attaching the cookie automatically. An unpredictable, session-bound token checked by the server, plus `SameSite=Lax`/`Strict`, stops the forced request (CWE-352, WSTG-SESS-05). A – wrong: HTTPS protects the transport, and the forged request also travels over HTTPS. C – wrong: the victim is already logged in, so a login CAPTCHA doesn't help. D – wrong: a valid amount says nothing about who initiated the request.

#### 9.5 Security Abuse Cases for a File Upload Endpoint (`sec-s6-3`)

**Correct answer:** A + B + D

**Explanation:** A, B, D – correct. An SVG can contain `<script>`/`onload=` and, served inline, runs in the application's origin (stored XSS). Extension and `Content-Type` are client-controlled, so the server checks magic bytes. A filename with `../` can write outside the upload directory (CWE-22), so the server generates the name. C – wrong: a valid functional test, but not a security abuse case. Also add: size limit (`413`) and `X-Content-Type-Options: nosniff` when serving.

#### 9.6 XSS in an Attribute Context: `displayName` (`sec-s6-4`)

**Correct answer:** A) Attribute-context encoding, with the attribute always quoted.

**Explanation:** A – correct: every context has its own encoding (HTML body, attribute, JavaScript, URL). In an attribute, encoded quotes (`&quot;`) can no longer close the value, so the payload stays text (CWE-79, WSTG-INPV-02). B – wrong: the payload uses no `<script>`, so a tag filter misses it. C – wrong: a strict CSP blocks inline handlers and is an excellent second line of defence, but the markup injection remains (other attributes, other techniques), so it does not replace encoding. D – wrong: the client-side limit is bypassed with a direct `PATCH`, and short payloads exist anyway.

#### 9.7 Which DOM APIs Are Safe for User Text? (`sec-s6-11`)

**Correct answer:** A + C + D

**Explanation:** A, C, D – correct: `textContent`, `innerText` and `createElement` + `appendChild` create text nodes, and `setAttribute` on a non-executable attribute (`title`, `alt`, `data-*`) doesn't interpret HTML. B – wrong: `innerHTML` parses HTML, so `<img src=x onerror=…>` runs. E – wrong: `insertAdjacentHTML` is also an HTML sink (exactly the defect in `sec-s6-1`). Note: `setAttribute('href', name)` or `setAttribute('onclick', name)` are NOT safe, because they are executable attributes (`javascript:`). In code review you look for the sinks in the red column and trace back where the value comes from.

#### 9.8 Why Does the DOM XSS Test Have a Second Assertion? (`sec-s6-9`)

**Correct answer:** C) To catch a "fix" that deletes or truncates the text instead of showing it.

**Explanation:** C – correct: a good fix (`textContent` instead of `innerHTML`) shows the payload EXACTLY, as text. The first assertion (`__xss` undefined) shows nothing executed, and the second (`toHaveText(XSS)`) shows the feature still works. A – wrong: the test checks the opposite, that the payload did NOT execute (`__xss` stays undefined, a proof without side effects). B – wrong: a fix that empties the element would pass only the first assertion. D – wrong: the `#…` fragment never reaches the server, which is why DOM XSS is visible only in a browser. E – wrong: there is no such limitation.

#### 9.9 Which Cookie Makes CSRF on `/transfers` Possible? (`sec-s6-5`)

**Correct answer:** Line 3: `Set-Cookie: fp_session=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…; Path=/`

**Explanation:** Line 3: `fp_session` authenticates requests but has no `SameSite`, `HttpOnly` or `Secure`. Without `SameSite` the behaviour depends on the browser (Chrome defaults to `Lax`, other browsers don't), so you can't rely on it. Without `HttpOnly`, an XSS can read the session. FinPulse SECURE fix: `HttpOnly; Secure; SameSite=Lax; Max-Age=900` plus the hidden `csrf_token` field (double-submit). Without a valid token the response is `403` "Invalid CSRF token". An important lab detail: SameSite compares the site (scheme + domain), not the port. `localhost:8081` would be the same site as `localhost:3000`, which is why the attacker page is opened as `http://127.0.0.1:3000/__lab/evil/csrf.html`, a different site. Line 2 is a preference cookie with no session. Line 4 is the double-submit cookie `fp_csrf`, with the same attributes as in FinPulse SECURE (`HttpOnly; Secure; SameSite=Strict`): the same value is rendered into the page as the hidden `csrf_token` field, from where the app's JavaScript copies it into the `X-CSRF-Token` header.

#### 9.10 The CSRF Test on Any Application, in Order (`sec-s6-13`)

**Correct answer:**

1. Inventory of state-changing requests (`POST`/`PUT`/`PATCH`/`DELETE`, but also `GET`s that modify something)
2. The authentication type: cookie only (candidate), `Authorization` header only (classic CSRF impossible) or both
3. The session cookie's `SameSite` attribute (DevTools → Application → Cookies)
4. The anti-CSRF token: remove it, replace it with a random value, take it from Bob's session – every variant must get `403`
5. Browser proof: the page on another site (`http://127.0.0.1:3000/__lab/evil/csrf.html`) submits the form, then you check in `GET /api/v1/transfers` that the transfer does NOT appear

**Explanation:** The order from 5.4: inventory → authentication type → `SameSite` → token → browser proof (the method also covers `Content-Type`, i.e. a JSON API that also accepts `form-urlencoded`, and `Origin`/`Referer`). In vulnerable mode the 999 transfer to `RO66EVIL0000000000000666` appears in the history. In secure mode you get `403 {"error":"csrf","message":"Invalid CSRF token"}` (checked before authentication), the `fp_session` cookie has `SameSite=Lax` and `fp_csrf` has `SameSite=Strict`. `127.0.0.1` and `localhost` are different sites, which is why the lab uses that pair.

#### 9.11 The Delete-Account Page Can Be Framed (`sec-s6-6`)

**Correct answer:** A) CSP `frame-ancestors 'none'` + `X-Frame-Options: DENY`.

**Explanation:** A – correct: `frame-ancestors` (CSP level 2+) controls who may frame the page, and `X-Frame-Options: DENY` covers legacy browsers (CWE-1021, WSTG-CLNT-09). As QA, verify with a local test page containing `<iframe src="http://localhost:3000/settings/delete-account">`: the page must not load. B – wrong: CORS governs reading responses via `fetch`/XHR, not framing. C – wrong: an obsolete header, ignored by modern browsers and unrelated to framing. D – wrong: frame-busting can be bypassed, e.g. with `sandbox` on the `iframe`. Keep it only as an extra layer.

#### 9.12 The Safe Pipeline for `POST /upload/avatar` (`sec-s6-7`)

**Correct answer:**

1. Reject oversized files early: a limit enforced while uploading (FinPulse: 1 MB → `413` "File exceeds 1 MB")
2. Detect the real type from magic bytes (`89 50 4E 47` = PNG, `FF D8 FF` = JPEG, `47 49 46 38` = GIF) and accept only the allowlist; SVG/HTML → `415`
3. Ignore the client-supplied name: generate a random server-side name (`<uuid>.png`) and write only into `lab/data/uploads/`
4. Serve the file with the detected `Content-Type`, `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment`

**Explanation:** The size limit comes first, so the server doesn't read 5 GB before refusing (DoS). The type is decided by content, not by extension or `Content-Type`, which the client controls. A server-generated name removes path traversal (`../../`) and collisions. Serving with the correct type and `nosniff` stops the browser from treating the file as HTML/script. As QA, test each stage separately: a 2 MB file, a `payload.png` that is really text, an SVG with `<script>`, `filename="../../x.png"`.

#### 9.13 The Sanitiser That Lets `javascript:` Through (`sec-s6-14`)

**Correct answer:** Line 4: `const okHref = /https?:\/\//i.test(href);`

**Explanation:** Line 4: the regular expression isn't anchored, so it accepts any `href` that CONTAINS `https://`, including `javascript:alert('https://x')`. Correct, as in the lab: `/^https?:\/\//i` (scheme at the START). Line 1 is the right allowlist, line 2 encodes any disallowed tag, line 3 drops every attribute except `href` (so `<b onclick=…>` becomes `<b>`), line 5 adds `rel` and encodes the value, line 6 emits the tag without attributes. Tests for a sanitiser: upper-case variants, entities (`&#106;avascript:`), `<svg>`/`<math>` (mutation XSS). The report's recommendation stays DOMPurify, not a better regex.

#### 9.14 Which "Fixes" Do NOT Fix the Stored XSS in Comments? (`sec-s6-12`)

**Correct answer:** A + C + D

**Explanation:** A, C, D – do NOT fix it. A: XSS doesn't need `<script>` (`<img onerror>`, `<svg onload>`, `<details ontoggle>`). C: the header is deprecated and ignored by modern browsers. D: `HttpOnly` protects only the cookie, and the injected script can still make any request on the user's behalf (`fetch` with `credentials`). B – fixes it: it is exactly what secure FinPulse does (output sanitising, the seed's `<b>septembrie</b>` stays bold, the rest shows as text). E – fixes it: encoding removes the cause, and the nonce CSP limits the impact if something slips through. The retest covers EVERY output of the same text: the comments API, exports, notifications.

#### 9.15 The SameSite Value That Never Leaves Cross-Site (`sec-s6-15`)

**Accepted answers:** `Strict`, `SameSite=Strict`, `SameSite = Strict`

**Explanation:** `Strict` – the cookie leaves on no cross-site request, and the user appears logged out on the first load coming from an external link. `Lax` (used for `fp_session`) leaves on top-level navigations with "safe" methods (link click, `GET`), but not on cross-site `POST`s, `iframe`s or `fetch`. That is why a state-changing `GET` (`/logout`, `/unsubscribe?id=`) stays attackable even with `Lax`. `None` (requires `Secure`) leaves everywhere and needs an anti-CSRF token. `SameSite` compares SITES, not origins (`localhost:3000` and `localhost:3001` are the same site), so it is not a complete defence: the complete fix remains the token verified on the server.

### The reflection exercises – hints

**Bonus Chapter (propagation):** in FinPulse, the actions with a "viral" effect are report comments (visible to the whole organisation), `displayName` (shown in comments and in the navigation bar) and the avatar. The complete test has three parts: (1) the XSS matrix on every output of that data (CS-01…CS-04, CS-14); (2) CSRF on the routes that create it (`POST …/comments`, `PATCH /profile`, upload): the API with `Authorization: Bearer` is not vulnerable, but any cookie-based variant must require a token; (3) the anti-framing headers on the pages that trigger them with a click.

### The practical mission – reference solution for the client-side matrix

The instructor's reference solution, run in CI: all 9 tests pass against SECURE (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) and fail "as expected" against VULNERABLE (the `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363). The SVG payload is 78 characters long: the same list is also used for `displayName`, limited to 1–80 characters in secure mode. Below is the English copy from the session ZIP (comments and test names translated; the repository file has them in Romanian):

```typescript
import { test, expect, USERS, IDS, PNG_1PX, knownVulnerability, setCookies } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Session 6 – the reference solution of the practical mission (EN copy: comments and test names translated)
// Client-side DETECTION matrix: the same set of harmless payloads (they only set window.__xss) in every output context,
// uploads with hostile names and types, CSRF without a valid token, anti-framing headers on every HTML page, the session cookie attributes.
// The oracle describes the SECURE behaviour. ⚖️ Only against the local FinPulse lab.

const PAYLOADS = [
  '<img src=x onerror="window.__xss=1">',
  // ≤ 80 characters: the same list is also used for displayName (secure-mode DTO limit = 1–80)
  '<svg><animate onbegin="window.__xss=1" attributeName=x dur=1s></animate></svg>',
  '<details open ontoggle="window.__xss=1">x</details>',
  '"><img src=x onerror=window.__xss=1>',
];
const fired = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __xss?: number }).__xss);

test.describe('S6 · mission: the client-side matrix', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('stored XSS: no comment payload executes in the report page', async ({ lab, request, page, baseURL, labMode }) => {
    knownVulnerability(labMode, 'A03 stored XSS (comments)');
    const token = await lab.login(USERS.alice);
    for (const body of PAYLOADS) {
      const r = await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: { Authorization: `Bearer ${token}` }, data: { body } });
      expect(r.status()).toBe(201);
    }
    await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    await page.goto(`/reports/${IDS.reportAlpha}`);
    await expect(page.locator('.comment')).toHaveCount(2 + PAYLOADS.length);
    await page.waitForTimeout(1200);
    expect(await fired(page)).toBeUndefined();
  });

  test('reflected XSS: /search executes no payload', async ({ page, labMode }) => {
    knownVulnerability(labMode, 'A03 reflected XSS (/search)');
    for (const q of PAYLOADS) {
      await page.goto(`/search?q=${encodeURIComponent(q)}`);
      await page.waitForTimeout(300);
      expect(await fired(page), q).toBeUndefined();
    }
  });

  test('DOM XSS: #welcome= is shown as text for every payload', async ({ page, labMode }) => {
    knownVulnerability(labMode, 'A03 DOM XSS (/dashboard)');
    for (const p of PAYLOADS) {
      await page.goto('about:blank');
      await page.goto(`/dashboard#welcome=${encodeURIComponent(p)}`);
      await page.waitForTimeout(300);
      expect(await fired(page), p).toBeUndefined();
      await expect(page.locator('#welcome')).toHaveText(p);
    }
  });

  test('attribute XSS: displayName does not break out of value="" on /profile', async ({ lab, request, page, baseURL, labMode }) => {
    knownVulnerability(labMode, 'A03 XSS in attribute context (/profile)');
    const token = await lab.login(USERS.alice);
    await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    for (const displayName of PAYLOADS) {
      const r = await request.patch('/api/v1/profile', { headers: { Authorization: `Bearer ${token}` }, data: { displayName } });
      expect(r.status()).toBe(200);
      await page.goto('/profile');
      await page.waitForTimeout(300);
      expect(await fired(page), displayName).toBeUndefined();
      await expect(page.locator('#displayName')).toHaveValue(displayName);
    }
  });

  test('upload: dangerous types and oversized files are rejected', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'Unrestricted upload (type / size)');
    const headers = await lab.as(USERS.alice);
    const cases: Array<[string, string, Buffer, number]> = [
      ['avatar.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 415],
      ['avatar.png', 'image/png', Buffer.from('<html><script>alert(1)</script></html>'), 415],
      ['avatar.html', 'text/html', Buffer.from('<script>alert(1)</script>'), 415],
      ['avatar.png.svg', 'image/png', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 415],
      ['big.png', 'image/png', Buffer.concat([PNG_1PX, Buffer.alloc(1024 * 1024 + 10, 0)]), 413],
    ];
    for (const [name, mimeType, buffer, status] of cases) {
      const r = await request.post('/api/v1/upload/avatar', { headers, multipart: { file: { name, mimeType, buffer } } });
      expect(r.status(), name).toBe(status);
    }
  });

  test('upload: client-supplied names do not decide the path (traversal, backslash, double extensions)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'Upload keeps client filename (path traversal)');
    const headers = await lab.as(USERS.alice);
    for (const name of ['../escaped.png', '..\\escaped.png', '../../src/app.png', 'avatar.png;.html', '.htaccess.png']) {
      const r = await request.post('/api/v1/upload/avatar', { headers, multipart: { file: { name, mimeType: 'image/png', buffer: PNG_1PX } } });
      expect(r.status(), name).toBe(201);
      const body = await r.json();
      expect(body.storedAs, name).toMatch(/^data\/uploads\/[0-9a-f-]{36}\.png$/);
      expect(JSON.stringify(body), name).not.toContain('resolvedPath');
    }
  });

  test('CSRF: any POST /transfers without a valid token + cookie pair gets 403', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'CSRF on POST /transfers');
    const token = await lab.login(USERS.alice);
    const form = { amount: '999', toIban: 'RO66EVIL0000000000000666' };
    const attempts: Array<[string, Record<string, string>]> = [
      ['no token', { Cookie: `fp_session=${token}` }],
      ['wrong token', { Cookie: `fp_session=${token}; fp_csrf=${'a'.repeat(48)}` }],
      ['token only in the cookie', { Cookie: `fp_session=${token}; fp_csrf=${'b'.repeat(48)}` }],
    ];
    for (const [label, headers] of attempts) {
      const data = label === 'wrong token' ? { ...form, csrf_token: 'c'.repeat(48) } : form;
      const r = await request.post('/transfers', { headers: { ...headers, Origin: 'http://127.0.0.1:9999' }, form: data, maxRedirects: 0 });
      expect(r.status(), label).toBe(403);
    }
    const { total } = await (await request.get('/api/v1/transfers', { headers: { Authorization: `Bearer ${token}` } })).json();
    expect(total).toBe(0);
  });

  test('clickjacking: every HTML page refuses framing', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'Clickjacking (no frame-ancestors / XFO)');
    for (const path of ['/', '/login', '/dashboard', `/reports/${IDS.reportAlpha}`, '/search?q=x', '/upload', '/settings/delete-account']) {
      const r = await request.get(path, { maxRedirects: 0 });
      expect(r.headers()['x-frame-options'], path).toBe('DENY');
      expect(r.headers()['content-security-policy'], path).toContain("frame-ancestors 'none'");
    }
  });

  test('the session cookie: HttpOnly, Secure and SameSite', async ({ lab, labMode }) => {
    knownVulnerability(labMode, 'Session cookie without HttpOnly / Secure / SameSite');
    const r = await lab.loginResponse(USERS.alice.email, USERS.alice.password);
    const cookie = setCookies(r).find((c) => c.startsWith('fp_session='))!;
    expect(cookie).toMatch(/;\s*HttpOnly/i);
    expect(cookie).toMatch(/;\s*Secure/i);
    expect(cookie).toMatch(/;\s*SameSite=(Lax|Strict)/i);
  });
});
```

Points to discuss when marking:

- **The attribute payload** (`"><img…>`) is the only one that **executes** after breaking out of `value="…"`; the HTML-body payloads break the attribute (the displayed value is truncated, as in CI: `<img src=x onerror=`) but execute nothing. Without it, the attribute context would look "safe" in vulnerable mode, and without `toHaveValue` the broken structure would go unnoticed: the matrix needs both kinds and both oracles.
- **`about:blank` between loads** in the DOM test: a navigation that changes only the fragment (`#…`) does not reload the page, so the script would not run again.
- **`toHaveValue` / `toHaveText`** catch "fixes" that delete or truncate the text instead of displaying it.
- **The CSRF test** does not depend on the browser: it sends exactly the cookie and the `Origin` the attacker page would send.
- **The name `..\\escaped.png`:** on Linux the backslash is a valid name character, so the vulnerable variant does not leave the folder with it; on a Windows server it would. The test includes it because the correct fix (a UUID name) must be independent of the operating system.

### The session's scripts

| Script (`examples/s6/`) | What it demonstrates | Chapter |
|---|---|---|
| `s6_01_xss_stored.sh` | the comment with a payload, the comment list, the page's sink | 2.1 |
| `s6_02_xss_reflected_attr.sh` | the reflected search and `displayName` in an attribute | 2.2 |
| `s6_03_dom_xss.sh` | the `innerHTML` / `textContent` sink in `/dashboard` and the CSP | 3.2 |
| `s6_04_csrf.sh` | the cookie, the cross-site transfer, the history, the token, the attacker page | 5.3 |
| `s6_07_csrf_api.sh` | the token on all five forms, cookie-only API calls, login CSRF, the Bearer exemption | 5.3 |
| `s6_05_clickjacking.sh` | the anti-framing headers and the clickjacking page | 6.2 |
| `s6_06_upload.sh` | SVG, spoofed type, `../`, size, serving | 7.2 |

Each script is run with `bash examples/s6/<script>.sh` against vulnerable mode and with `BASE=http://localhost:3001 bash examples/s6/<script>.sh` against secure mode. The browser proofs (the `alert` dialog, the `iframe`, the SVG opened directly) you do manually in Chromium, with a separate profile, or leave to the Playwright tests.
