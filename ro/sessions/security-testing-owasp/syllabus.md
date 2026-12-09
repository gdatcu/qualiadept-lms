# **Security Testing Aplicat pentru Ingineri QA (OWASP Top 10)** <Badge type="tip" text="Gratuit" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/syllabus.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează versiunea PDF a programei</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

::: tip 🎁 Curs 100% Gratuit
Toate cele 8 sesiuni, **120 de provocări interactive direct în platformă** (15 pe sesiune), PDF-urile complete și laboratorul open-source **FinPulse** (mod vulnerabil ↔ mod securizat + teste Playwright + porți GitHub Actions) sunt **complet gratuite**.
:::

- 🛡️ **Format:** 8 Sesiuni Complete (4 Module) · **120 Provocări Interactive în Platformă** · Laborator FinPulse (Node.js / Docker)
- 🎯 **Nivel:** Intermediar / Avansat (QA Manual, QA Automation, SDET, DevSecOps Starter)
- 📋 **Standarde:** OWASP Top 10 (2021 ↔ 2025), OWASP API Security Top 10 (2023), ASVS 5.0, WSTG, CVSS 4.0
- 🧪 **Laborator & CI:** [github.com/gdatcu/qualiadept-security-testing-owasp](https://github.com/gdatcu/qualiadept-security-testing-owasp)

<CourseProgress :total="120" lang="ro" />

::: danger ⚖️ Doar pe medii autorizate
Toate tehnicile și payload-urile din acest curs sunt de **detecție**, nedistructive, și se rulează **exclusiv** pe laboratorul local **FinPulse** (`http://127.0.0.1:3000`) sau pe OWASP Juice Shop pornit local. Nu testa niciodată aplicații fără acord scris.
:::

---

## **📅 Structura Curriculei (Syllabus)**

### **Modulul 1: Fundamente, Suprafața de Atac & Configurare (Sesiunile 1–2)**

> * **[Sesiunea 1: Threat Modeling și Cartografierea Suprafeței de Atac](/ro/sessions/security-testing-owasp/session-1)** <SessionBadge :challenges="['sec-s1-1','sec-s1-2','sec-s1-3','sec-s1-4','sec-s1-5','sec-s1-6','sec-s1-7','sec-s1-8','sec-s1-9','sec-s1-10','sec-s1-11','sec-s1-12','sec-s1-13','sec-s1-14','sec-s1-15']" lang="ro" />
>   * De ce testele funcționale 100% verzi nu garantează un release sigur; vocabular CWE, CVE, CVSS 4.0.
>   * OWASP Top 10 (2021 ↔ 2025), API Security Top 10, ASVS 5.0 și WSTG.
>   * Instalarea laboratorului FinPulse, Diagrame DFD, Trust Boundaries, STRIDE-lite și Attack Surface Matrix.
>   * *15 provocări interactive în platformă* (`sec-s1-1` … `sec-s1-15`).
>
> * **[Sesiunea 2: HTTP Forensics, Header-e de Securitate și Configurarea Mediilor](/ro/sessions/security-testing-owasp/session-2)** <SessionBadge :challenges="['sec-s2-1','sec-s2-2','sec-s2-3','sec-s2-4','sec-s2-5','sec-s2-6','sec-s2-7','sec-s2-8','sec-s2-9','sec-s2-10','sec-s2-11','sec-s2-12','sec-s2-13','sec-s2-14','sec-s2-15']" lang="ro" />
>   * OWASP A05:2021 (A02:2025) — Security Misconfiguration.
>   * Auditul header-elor de securitate (CSP, HSTS, X-Frame-Options, `nosniff`, Referrer-Policy, Permissions-Policy).
>   * CORS, stack traces, fișiere expuse (`/.env`, `/metrics`, `/actuator/*`), GraphQL introspection, metode HTTP (`TRACE`).
>   * *15 provocări interactive în platformă* (`sec-s2-1` … `sec-s2-15`).

---

### **Modulul 2: Identitate, Sesiuni & Controlul Accesului (Sesiunile 3–4)**

> * **[Sesiunea 3: Reziliența Autentificării, Ciclul Sesiunii și Verificarea JWT](/ro/sessions/security-testing-owasp/session-3)** <SessionBadge :challenges="['sec-s3-1','sec-s3-2','sec-s3-3','sec-s3-4','sec-s3-5','sec-s3-6','sec-s3-7','sec-s3-8','sec-s3-9','sec-s3-10','sec-s3-11','sec-s3-12','sec-s3-13','sec-s3-14','sec-s3-15']" lang="ro" />
>   * OWASP A07 — Identification and Authentication Failures.
>   * Enumerare de utilizatori, rate limiting (`429`), politica de parole, link-uri de resetare și revocare reală la logout.
>   * Flag-uri cookie (`HttpOnly`, `Secure`, `SameSite`), manipulare JWT (`alg: none`, secret slab, confuzie RS256→HS256, `ver`/`jti`) și OAuth redirect.
>   * *15 provocări interactive în platformă* (`sec-s3-1` … `sec-s3-15`).
>
> * **[Sesiunea 4: Controlul Accesului Multi-Tenant, RBAC și Autorizare API (BOLA / BFLA)](/ro/sessions/security-testing-owasp/session-4)** <SessionBadge :challenges="['sec-s4-1','sec-s4-2','sec-s4-3','sec-s4-4','sec-s4-5','sec-s4-6','sec-s4-7','sec-s4-8','sec-s4-9','sec-s4-10','sec-s4-11','sec-s4-12','sec-s4-13','sec-s4-14','sec-s4-15']" lang="ro" />
>   * OWASP A01 — Broken Access Control · API1 (BOLA/IDOR), API3 (Mass Assignment), API5 (BFLA).
>   * Matricea de autorizare multi-tenant (Org Alpha vs. Org Beta × admin / analyst / viewer).
>   * Testarea izolării pe rapoarte, facturi, comenzi, escaladarea privilegiilor pe `/api/v1/profile` și rute `/admin/*`.
>   * *15 provocări interactive în platformă* (`sec-s4-1` … `sec-s4-15`).

---

### **Modulul 3: Injecții Server-Side & Securitate Client-Side (Sesiunile 5–6)**

> * **[Sesiunea 5: Injecții Server-Side — SQLi, NoSQLi și Command Injection](/ro/sessions/security-testing-owasp/session-5)** <SessionBadge :challenges="['sec-s5-1','sec-s5-2','sec-s5-3','sec-s5-4','sec-s5-5','sec-s5-6','sec-s5-7','sec-s5-8','sec-s5-9','sec-s5-10','sec-s5-11','sec-s5-12','sec-s5-13','sec-s5-14','sec-s5-15']" lang="ro" />
>   * OWASP A03:2021 (A05:2025) — Injection.
>   * SQL Injection (`WHERE`, `ORDER BY`, `LIMIT`), interogări parametrizate vs. allowlist, detecție nedistructivă și `sqlmap` controlat.
>   * NoSQL operator injection (`$ne`, `$regex`), OS Command Injection și dovadă time-based fără coincidențe.
>   * *15 provocări interactive în platformă* (`sec-s5-1` … `sec-s5-15`).
>
> * **[Sesiunea 6: Securitate Client-Side — XSS, CSRF, Clickjacking și Upload](/ro/sessions/security-testing-owasp/session-6)** <SessionBadge :challenges="['sec-s6-1','sec-s6-2','sec-s6-3','sec-s6-4','sec-s6-5','sec-s6-6','sec-s6-7','sec-s6-8','sec-s6-9','sec-s6-10','sec-s6-11','sec-s6-12','sec-s6-13','sec-s6-14','sec-s6-15']" lang="ro" />
>   * Stored, Reflected, Attribute și DOM XSS; sink-uri periculoase (`innerHTML`) vs. API-uri sigure (`textContent`), encodare și sanitizare.
>   * Cross-Site Request Forgery (CSRF), token-uri anti-CSRF, `SameSite`, Clickjacking (`frame-ancestors`).
>   * Pipeline sigur de File Upload (SVG, magic bytes, dimensiune, path traversal).
>   * *15 provocări interactive în platformă* (`sec-s6-1` … `sec-s6-15`).

---

### **Modulul 4: Criptografie, Business Logic, SSRF & Automatizare CI/CD (Sesiunile 7–8)**

> * **[Sesiunea 7: Criptografie Practică, Protecția Datelor PII, Business Logic și SSRF](/ro/sessions/security-testing-owasp/session-7)** <SessionBadge :challenges="['sec-s7-1','sec-s7-2','sec-s7-3','sec-s7-4','sec-s7-5','sec-s7-6','sec-s7-7','sec-s7-8','sec-s7-9','sec-s7-10','sec-s7-11','sec-s7-12','sec-s7-13','sec-s7-14','sec-s7-15']" lang="ro" />
>   * OWASP A02 (A04:2025), A04 (A06:2025), A10 (→A01:2025).
>   * Hashing parole (MD5 vs. Argon2id), over-fetching PII, secrete în URL și log-uri.
>   * Mașini de stare pe comenzi, Race Conditions / TOCTOU (double-spend) și SSRF către servicii interne / metadate.
>   * *15 provocări interactive în platformă* (`sec-s7-1` … `sec-s7-15`).
>
> * **[Sesiunea 8: Automatizarea Security Testing în QA — SCA, Playwright Gates, Co-Pilot AI & Playbook](/ro/sessions/security-testing-owasp/session-8)** <SessionBadge :challenges="['sec-s8-1','sec-s8-2','sec-s8-3','sec-s8-4','sec-s8-5','sec-s8-6','sec-s8-7','sec-s8-8','sec-s8-9','sec-s8-10','sec-s8-11','sec-s8-12','sec-s8-13','sec-s8-14','sec-s8-15']" lang="ro" />
>   * OWASP A06 (A03:2025), A08, A09 — Supply Chain, Software Integrity & Security Logging.
>   * SCA (`npm audit`, Trivy, SBOM, Dependabot), OWASP ZAP baseline, Playwright Security Gates în GitHub Actions și fixarea acțiunilor la SHA.
>   * Utilizarea responsabilă a Co-pilotului AI, raportarea CVSS 4.0 și Security Sign-Off QualiAdept.
>   * *15 provocări interactive în platformă* (`sec-s8-1` … `sec-s8-15`).

---

## **🛠️ Pornire rapidă — Laboratorul FinPulse**

```bash
git clone https://github.com/gdatcu/qualiadept-security-testing-owasp.git
cd qualiadept-security-testing-owasp/lab
npm ci
npm start                                  # http://127.0.0.1:3000 (mod VULNERABLE)
# Mod SECURE pe portul 3001:
# Linux/macOS: FINPULSE_MODE=secure PORT=3001 npm start
# PowerShell:  $env:FINPULSE_MODE="secure"; $env:PORT="3001"; npm start
```

Conturi de test FinPulse: `alice@alpha.finpulse.test` / `Alpha#2026` · `admin@alpha.finpulse.test` / `Admin#2026` · `vera@alpha.finpulse.test` / `Viewer#2026` · `bob@beta.finpulse.test` / `Beta#2026`.

## Resurse

* [Descarcă varianta PDF a programei](/pdfs/sessions/security-testing-owasp/syllabus.pdf)
* [Repository GitHub FinPulse Lab & Playwright Security Suite](https://github.com/gdatcu/qualiadept-security-testing-owasp)
