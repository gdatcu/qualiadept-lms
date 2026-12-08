---
title: "Session 6: Client-Side Security — XSS, CSRF, Clickjacking & File Upload Abuse"
description: "Test client-side and upload defenses in QA: context-aware XSS (HTML, attributes, DOM sinks, SVG), CSRF tokens & SameSite, Clickjacking frame-ancestors, and file upload abuse (MIME spoofing & Path Traversal)."
---

# Session 6: Client-Side Security — XSS, CSRF, Clickjacking & File Upload Abuse

::: info 🧠 Module 3 · Client-Side & File Security
A rock-solid backend can still be compromised through the **user's browser** or an **unsafe file upload handler**. In this session, we cover the four client-facing attack vectors every QA engineer should test before release.
:::

---

## 1. Context-Aware Cross-Site Scripting (XSS)

XSS occurs whenever untrusted text is rendered as executable HTML/JS inside another user's browser (Stored, Reflected, or DOM-based).

### Safe QA Canary Probes by Context
1. **HTML Body Context** (ticket titles, comments, bios):
   `<img src=x onerror=console.log('QA_XSS_BODY')>`
2. **HTML Attribute Context** (`<input value="USER_INPUT">`):
   `" autofocus onfocus="console.log('QA_XSS_ATTR')`
3. **DOM Sinks in JS:** Watch for `insertAdjacentHTML()`, `document.write()`, React's `dangerouslySetInnerHTML`, or Vue's `v-html` receiving unsanitized API data.

```js
// ❌ VULNERABLE DOM SINK
bannerEl.insertAdjacentHTML('beforeend', '<strong>' + ticketTitle + '</strong>')

// ✅ SAFE LITERAL TEXT
const strong = document.createElement('strong')
strong.textContent = ticketTitle
bannerEl.appendChild(strong)
```

Verify all three layers on a fix: **contextual output encoding** (or **DOMPurify** for rich HTML), **`Content-Security-Policy`**, and **`HttpOnly` session cookies**.

<InteractiveChallenge id="sec-s6-1" />

---

## 2. CSRF & Clickjacking Verification

### A. Cross-Site Request Forgery (CSRF)
If your portal authenticates state-changing requests (`POST /api/v1/transfer`, `POST /api/v1/invite-admin`) using **cookies**, verify that a malicious site cannot forge a request on the user's behalf:
- **Test 1:** Remove or tamper the `X-CSRF-Token` header/field in Postman and replay the request → server **must** reject with `403 Forbidden`.
- **Test 2:** Check that the session cookie carries `SameSite=Lax` or `SameSite=Strict`.

### B. Clickjacking (UI Redressing)
Can an attacker embed your sensitive settings or payment screen inside an invisible `<iframe>` to trick users into clicking buttons?
- Verify response headers contain **`X-Frame-Options: DENY`** and/or **`Content-Security-Policy: frame-ancestors 'none'`**.

<InteractiveChallenge id="sec-s6-2" />

---

## 3. File Upload Abuse Cases (`POST /api/v1/upload`)

File uploads (avatars, PDF invoices, CSV imports) are one of the richest sources of high-severity QA bugs. Always run these **4 abuse cases**:

1. **Stored XSS via SVG:** Upload a `.svg` file containing `<svg xmlns="http://www.w3.org/2000/svg" onload="console.log('SVG_XSS')"/>`. If served inline with `Content-Type: image/svg+xml` on your main domain, it executes JS in the victim's origin!
2. **MIME & Extension Spoofing:** Rename a text/HTML script to `avatar.png` and send `Content-Type: image/png`. Verify the backend inspects **magic bytes** (actual file header bytes like `89 50 4E 47` for PNG), not just the filename extension.
3. **Path Traversal in Filename:** Intercept the multipart upload and set `filename="../../etc/test.txt"`. The backend must strip directory segments and generate a random UUID filename on disk/S3.
4. **Size & Resource Limits:** Attempt uploading an oversized file (e.g., 50 MB when the limit is 5 MB) and confirm the server rejects with `413 Payload Too Large`.

<InteractiveChallenge id="sec-s6-3" />

---

## Summary & Next Step

You now know how to test **XSS, CSRF, Clickjacking, and File Upload abuse** systematically. In **Module 4 (Session 7)**, we audit **Cryptography in Practice, PII Privacy, Business-Logic Race Conditions (TOCTOU), and SSRF (OWASP A02, A04, A10)**.
