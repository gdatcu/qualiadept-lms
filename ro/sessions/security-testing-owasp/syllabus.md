---
title: "Security Testing Aplicat pentru Ingineri QA (OWASP Top 10)"
description: "Program original și gratuit QualiAdept de Security Testing pentru QA: 4 module, 8 sesiuni și 24 de provocări interactive — STRIDE-lite, HTTP forensics, RBAC/BOLA multi-tenant, SQLi/NoSQLi, XSS/CSRF/File Uploads, Race Conditions, SSRF și Playwright Security Gates în CI/CD."
---

# **Security Testing Aplicat pentru Ingineri QA (OWASP Top 10)** <Badge type="tip" text="Gratuit" />

::: tip 🎁 Curs 100% Gratuit QualiAdept
Toate cele 4 module, 8 sesiuni și 24 de provocări interactive de securitate sunt **complet gratuite** — construite exact pe fluxul real al inginerilor QA și SDET care testează aplicații web, API-uri și pipeline-uri CI/CD.
:::

- 🛡️ **Format:** Laboratoare Practice aliniate SDLC, Scenarii SaaS Reale & 24 Provocări Interactive
- 🎯 **Nivel:** Esențial pentru Orice Inginer QA (QA Manual, QA Automation, SDET, QA Lead)
- ⏱️ **Durată:** 4 Module · 8 Sesiuni Complete
- ⚙️ **Stack & Standarde:** OWASP Top 10, OWASP API Top 10, STRIDE-lite, DevTools, Postman, `curl`, Playwright & GitHub Actions

---

## **🎯 De ce am construit această programă la QualiAdept**

În era AI, echipele livrează cod mai rapid ca oricând — iar suitele funcționale clasice verifică doar că *happy path-ul* merge. **Security Testing Aplicat** face puntea dintre QA funcțional și Application Security fără să fie nevoie să devii pentester full-time.

În loc să tratăm vulnerabilitățile ca o listă izolată de trucuri, programa urmărește **ordinea exactă în care un inginer QA auditează o aplicație SaaS multi-tenant modernă**:
1. Cartografierea **suprafeței de atac și a granițelor de încredere** înainte de execuția testelor.
2. Analiza **HTTP forensics, header-elor de securitate și configurării mediilor**.
3. Testarea **identității, sesiunilor, JWT-urilor și autorizării multi-tenant (RBAC, BOLA/BFLA)**.
4. Validarea **injecțiilor server-side (SQLi, NoSQLi, OS)** și a **apărărilor client-side (XSS, CSRF, Clickjacking, File Uploads)**.
5. Auditul **criptografiei, PII, race conditions, SSRF** și blocarea regresiilor prin **teste automate Playwright, SCA și Security Gates în CI/CD**.

::: warning ⚖️ Exclusiv pe Medii Autorizate
Execută payload-uri de securitate **doar** pe medii proprii (laboratoare Docker locale precum OWASP Juice Shop sau propriul tău server local) ori pe medii de staging unde ai acord explicit în scris.
:::

---

## **📅 Programa Cursului (4 Module · 8 Sesiuni)**

### **Modulul 1: Fundamente de Securitate & Cartografierea Suprafeței de Atac**

*2 Sesiuni | Threat Modeling STRIDE-Lite, Granițe de Încredere, HTTP Forensics & Hardening OWASP A05*

> * **[Sesiunea 1: Threat Modeling și Cartografierea Suprafeței de Atac pentru QA](/ro/sessions/security-testing-owasp/session-1)** <SessionBadge :challenges="['sec-s1-1', 'sec-s1-2', 'sec-s1-3']" lang="ro" />  
>   * De ce livrarea accelerată de AI mărește distanța dintre „teste funcționale verzi” și „release sigur”.  
>   * STRIDE-lite pentru QA: transformarea user story-urilor în Abuse Cases concrete încă din refinement.  
>   * Identificarea granițelor de încredere și construirea unei **Matrici a Suprafeței de Atac** (rute, roluri, upload-uri, webhook-uri).  
>   * *Provocări Interactive:* 3 exerciții (trust boundaries, suprafața de atac, flux STRIDE-lite în sprint).
>
> * **[Sesiunea 2: HTTP Forensics, Header-e de Securitate și Configurarea Mediilor](/ro/sessions/security-testing-owasp/session-2)** <SessionBadge :challenges="['sec-s2-1', 'sec-s2-2', 'sec-s2-3']" lang="ro" />  
>   * OWASP A05 (Security Misconfiguration): auditarea header-elor HTTP (`CSP`, `HSTS`, `X-Frame-Options`, `nosniff`).  
>   * Depistarea politicilor CORS permisive (`Access-Control-Allow-Credentials: true`), fingerprinting-ului de server și stack trace-urilor expuse.  
>   * Verificarea endpoint-urilor operaționale uitate deschise (`/.env`, `/metrics`, `/actuator`, GraphQL introspection).  
>   * *Provocări Interactive:* 3 exerciții (scurgere erori API, audit header-e, risc CORS).

---

### **Modulul 2: Identitate, Sesiuni & Autorizare Multi-Tenant**

*2 Sesiuni | OWASP A07 Ciclul Sesiunii & JWT și OWASP A01 Multi-Tenant RBAC (BOLA / BFLA)*

> * **[Sesiunea 3: Reziliența Autentificării, Ciclul Sesiunii și Verificarea JWT](/ro/sessions/security-testing-owasp/session-3)** <SessionBadge :challenges="['sec-s3-1', 'sec-s3-2', 'sec-s3-3']" lang="ro" />  
>   * OWASP A07: Verificarea revocării reale a sesiunii pe server la Sign Out și la schimbarea parolei.  
>   * Securizarea cookie-urilor de sesiune (`HttpOnly`, `Secure`, `SameSite`) și testarea rate limiting-ului anti brute-force (`429`).  
>   * Verificări anti user-enumeration, ciclul token-urilor de resetare și manipularea semnăturii/claim-urilor JWT.  
>   * *Provocări Interactive:* 3 exerciții (pașii revocării sesiunii, flag-uri cookie, cod HTTP rate-limiting).
>
> * **[Sesiunea 4: Controlul Accesului Multi-Tenant, RBAC și Autorizare API (BOLA / BFLA)](/ro/sessions/security-testing-owasp/session-4)** <SessionBadge :challenges="['sec-s4-1', 'sec-s4-2', 'sec-s4-3']" lang="ro" />  
>   * OWASP A01: Testarea izolării între clienți (`Org A` vs. `Org B`) cu o Matrice Rol–Permisiuni.  
>   * Autorizare la nivel de obiect (BOLA/IDOR) pe ID-uri secvențiale și UUID-uri, plus Autorizare la nivel de funcție (BFLA).  
>   * Atacuri Mass Assignment pe `PUT`/`PATCH` (`role`, `tenantId`, `isVerified`) și verificarea fix-urilor pe server.  
>   * *Provocări Interactive:* 3 exerciții (breșă BOLA multi-tenant, apărare Mass Assignment, verificare fix BFLA).

---

### **Modulul 3: Validarea Datelor, Injecții & Securitate Client-Side**

*2 Sesiuni | OWASP A03 Injecții Server-Side (SQLi, NoSQLi, OS) & Securitate Client-Side (XSS, CSRF, Clickjacking, File Uploads)*

> * **[Sesiunea 5: Injecții Server-Side — SQLi, NoSQLi și Command Injection](/ro/sessions/security-testing-owasp/session-5)** <SessionBadge :challenges="['sec-s5-1', 'sec-s5-2', 'sec-s5-3']" lang="ro" />  
>   * OWASP A03: Sondare sigură SQL Injection pe filtre, paginare și sortare dinamică `ORDER BY`.  
>   * Testarea NoSQL operator injection (`{"$ne": null}`) în API-uri JSON și OS Command Injection în servicii de export/conversie.  
>   * Verificarea remedierilor reale: interogări parametrizate, allowlist-uri stricte pentru coloane și validare de tip.  
>   * *Provocări Interactive:* 3 exerciții (depistare SQLi în cod, NoSQL operator injection, securizare `ORDER BY`).
>
> * **[Sesiunea 6: Securitate Client-Side — XSS, CSRF, Clickjacking și Upload de Fișiere](/ro/sessions/security-testing-owasp/session-6)** <SessionBadge :challenges="['sec-s6-1', 'sec-s6-2', 'sec-s6-3']" lang="ro" />  
>   * Testare XSS contextuală (corp HTML, atribute, DOM sinks, upload SVG) și validarea encoding + DOMPurify + CSP.  
>   * Verificarea protecției anti-CSRF și Clickjacking (`SameSite`, token-uri CSRF, `frame-ancestors`).  
>   * **Securitatea Upload-ului de Fișiere:** spoofing MIME/extensie, validare magic bytes, limite de mărime și Path Traversal (`../../`).  
>   * *Provocări Interactive:* 3 exerciții (DOM XSS sink, protecție CSRF, abuse cases pentru file upload).

---

### **Modulul 4: Protecția Datelor, Business Logic & Automatizare Security în CI/CD**

*2 Sesiuni | OWASP A02 Criptografie/PII, A04 Business Logic & Race Conditions, A10 SSRF, A06 SCA & Playwright Security Gates*

> * **[Sesiunea 7: Criptografie Practică, Protecția Datelor (PII), Business Logic & SSRF](/ro/sessions/security-testing-owasp/session-7)** <SessionBadge :challenges="['sec-s7-1', 'sec-s7-2', 'sec-s7-3']" lang="ro" />  
>   * OWASP A02: Auditul hashing-ului adaptiv cu salt (`Argon2id`/`bcrypt`), over-fetching PII și scurgeri de secrete în URL/log-uri.  
>   * OWASP A04: Ocolirea mașinii de stări, câmpuri financiare controlate din client și **Race Conditions (TOCTOU)** (teste paralele de double-spend).  
>   * OWASP A10: Testarea Server-Side Request Forgery (SSRF) pe webhook-uri și preview-uri URL (`127.0.0.1`, `169.254.169.254`).  
>   * *Provocări Interactive:* 3 exerciții (audit parole DB, race conditions TOCTOU, payload țintă SSRF).
>
> * **[Sesiunea 8: Automatizarea Security Testing în QA — SCA, Playwright Gates, Co-Pilot AI & Playbook](/ro/sessions/security-testing-owasp/session-8)** <SessionBadge :challenges="['sec-s8-1', 'sec-s8-2', 'sec-s8-3']" lang="ro" />  
>   * OWASP A06/A08/A09: Integrarea SCA (`npm audit`, `pip-audit`, Trivy, Dependabot) și a scanărilor OWASP ZAP în GitHub Actions.  
>   * Scrierea de **teste automate de regresie de securitate în Playwright** (header-e HTTP, aserțiuni RBAC 401/403, sanitizare XSS).  
>   * Șabloane de prompt-uri AI pentru threat brainstorming + **Standardul QualiAdept de Sign-Off & Raportare Vulnerabilități**.  
>   * *Provocări Interactive:* 3 exerciții (comanda CLI SCA, Playwright security gates, standard raportare QualiAdept).
