---
title: "Sesiunea 6: Securitate Client-Side — XSS, CSRF, Clickjacking și Upload de Fișiere"
description: "Testează apărările client-side și de upload în QA: XSS contextual (HTML, atribute, DOM sinks, SVG), token-uri CSRF & SameSite, Clickjacking frame-ancestors și abuz la upload (spoofing MIME & Path Traversal)."
---

# Sesiunea 6: Securitate Client-Side — XSS, CSRF, Clickjacking și Upload de Fișiere

::: info 🧠 Modulul 3 · Securitate Client-Side & Fișiere
Un backend solid poate fi totuși compromis prin **browserul utilizatorului** sau printr-un **endpoint de upload nesecurizat**. În această sesiune acoperim cei patru vectori client-facing pe care orice QA trebuie să îi verifice înainte de release.
:::

---

## 1. Cross-Site Scripting (XSS) Contextual

XSS apare ori de câte ori textul necontrolat este randat ca HTML/JS executabil în browserul altui utilizator (Stored, Reflected sau DOM-based).

### Sonde Canary Sigure pentru QA după Context
1. **Context HTML Body** (titluri tichete, comentarii, bio):
   `<img src=x onerror=console.log('QA_XSS_BODY')>`
2. **Context Atribut HTML** (`<input value="USER_INPUT">`):
   `" autofocus onfocus="console.log('QA_XSS_ATTR')`
3. **DOM Sinks în JS:** Urmărește `insertAdjacentHTML()`, `document.write()`, `dangerouslySetInnerHTML` (React) sau `v-html` (Vue) alimentate cu date nesanitizate.

```js
// ❌ DOM SINK VULNERABIL
bannerEl.insertAdjacentHTML('beforeend', '<strong>' + ticketTitle + '</strong>')

// ✅ TEXT LITERAL SIGUR
const strong = document.createElement('strong')
strong.textContent = ticketTitle
bannerEl.appendChild(strong)
```

Validează toate cele 3 straturi la retestare: **output encoding contextual** (sau **DOMPurify** pentru HTML rich), **`Content-Security-Policy`** și **cookie-uri `HttpOnly`**.

<InteractiveChallenge id="sec-s6-1" />

---

## 2. Verificarea CSRF & Clickjacking

### A. Cross-Site Request Forgery (CSRF)
Dacă portalul autentifică cereri de modificare (`POST /api/v1/transfer`, `POST /api/v1/invite-admin`) prin **cookie-uri**, verifică faptul că un site extern nu poate forța acțiuni în numele utilizatorului:
- **Test 1:** Elimină sau modifică header-ul/câmpul `X-CSRF-Token` în Postman și retrimite cererea → serverul **trebuie** să răspundă `403 Forbidden`.
- **Test 2:** Verifică flag-ul `SameSite=Lax` sau `SameSite=Strict` pe cookie-ul de sesiune.

### B. Clickjacking (UI Redressing)
Poate un atacator să încadreze pagina de setări sau plăți într-un `<iframe>` invizibil?
- Confirmă prezența header-elor **`X-Frame-Options: DENY`** și/sau **`Content-Security-Policy: frame-ancestors 'none'`**.

<InteractiveChallenge id="sec-s6-2" />

---

## 3. Scenarii de Abuz pe Upload de Fișiere (`POST /api/v1/upload`)

Endpoint-urile de upload (avataruri, facturi PDF, importuri CSV) ascund frecvent bug-uri critice. Rulează mereu aceste **4 teste de abuz**:

1. **Stored XSS prin SVG:** Încarcă un fișier `.svg` ce conține `<svg xmlns="http://www.w3.org/2000/svg" onload="console.log('SVG_XSS')"/>`. Dacă este servit inline cu `image/svg+xml` pe domeniul principal, execută JavaScript în originea victimei!
2. **Spoofing MIME & Extensie:** Redenumește un script HTML în `avatar.png` cu `Content-Type: image/png`. Verifică dacă backend-ul inspectează **magic bytes** (primii octeți reali ai fișierului, ex: `89 50 4E 47` pentru PNG), nu doar extensia.
3. **Path Traversal în Numele Fișierului:** Interceptează upload-ul și setează `filename="../../etc/test.txt"`. Backend-ul trebuie să elimine segmentele de cale și să genereze un nume aleatoriu UUID pe disk/S3.
4. **Limite de Mărime:** Încearcă un fișier peste limita admisă și confirmă respingerea cu `413 Payload Too Large`.

<InteractiveChallenge id="sec-s6-3" />

---

## Rezumat & Pasul Următor

Acum știi să testezi sistematic **XSS, CSRF, Clickjacking și abuzurile de File Upload**. În **Modulul 4 (Sesiunea 7)**, audităm **Criptografia Practică, Protecția Datelor (PII), Race Conditions (TOCTOU) și SSRF (OWASP A02, A04, A10)**.
