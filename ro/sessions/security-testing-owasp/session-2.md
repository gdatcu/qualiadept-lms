---
title: "Sesiunea 2: HTTP Forensics, Header-e de Securitate și Configurarea Mediilor"
description: "Auditează OWASP A05 Security Misconfiguration cu DevTools și curl: header-e HTTP de securitate (CSP, HSTS, X-Frame-Options, nosniff), reflecție CORS periculoasă, erori detaliate și rute operaționale expuse."
---

# Sesiunea 2: HTTP Forensics, Header-e de Securitate și Configurarea Mediilor

::: info 🧠 OWASP A05 — Security Misconfiguration
Înainte de a testa autentificarea sau logica de business, auditează **perimetrul** aplicației. Header-ele lipsă, stack trace-urile expuse, CORS-ul permisiv și rutele operaționale uitate deschise sunt printre cele mai rapide bug-uri de securitate pe care un QA le poate prinde.
:::

---

## 1. Forensics pe Răspunsurile de Eroare (Information Disclosure)

Pe staging sau pre-producție, provoacă intenționat o eroare de input (trimite text în loc de UUID/număr, JSON malformat `{broken` sau o metodă HTTP nesuportată):

```bash
curl -i -X POST "https://staging.finpulse.local/api/v1/ledger/export" \
  -H "Content-Type: application/json" \
  -d '{invalid_json'
```

Compară un **răspuns vulnerabil** cu unul **securizat**:

```json
// ❌ VULNERABIL (A05 Information Disclosure)
{
  "error": "Database failure",
  "trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"
}

// ✅ SECURIZAT
{
  "error": "Invalid request payload",
  "correlationId": "corr-79a2c1"
}
```

Stack trace-urile aparțin exclusiv sistemelor interne de observabilitate (Sentry, Datadog, ELK) — niciodată răspunsurilor HTTP trimise către client.

<InteractiveChallenge id="sec-s2-1" />

---

## 2. Auditul Header-elor HTTP de Securitate în 30 de Secunde

Rulează `curl -I https://staging.finpulse.local` (sau verifică **DevTools → Network → Document → Response Headers**) față de acest baseline:

| Header | Valoare Recomandată | Protecție Oferită |
| :--- | :--- | :--- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Forțează browserul să folosească exclusiv HTTPS |
| `X-Content-Type-Options` | `nosniff` | Previne interpretarea fișierelor text/imagini ca scripturi executabile |
| `X-Frame-Options` | `DENY` (sau CSP `frame-ancestors 'none'`) | Blochează Clickjacking (încadrarea aplicației într-un `<iframe>` ascuns) |
| `Content-Security-Policy` | `default-src 'self'; ...` | Restrânge originile permise pentru scripturi și resurse (apărare cheie XSS) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` / `no-referrer` | Previne scurgerea căilor URL către site-uri externe |

**Header-e care ar trebui ELIMINATE (Anti-Fingerprinting):**
- `X-Powered-By: Express 4.17.1`
- `Server: nginx/1.18.0 (Ubuntu)` (versiunea exactă ajută la maparea CVE-urilor cunoscute!)

<InteractiveChallenge id="sec-s2-2" />

---

## 3. Testarea Politicilor CORS Greșit Configurate

**CORS** controlează ce site-uri externe au voie să citească răspunsurile API-ului tău din browser. Testează dacă backend-ul acceptă orbește orice `Origin`:

```bash
curl -i "https://staging.finpulse.local/api/v1/workspace" \
  -H "Origin: https://evil-attacker.example" \
  -H "Cookie: sid=active_session_cookie"
```

- **🔴 Bug Critic:** Răspunsul conține simultan `Access-Control-Allow-Origin: https://evil-attacker.example` ȘI `Access-Control-Allow-Credentials: true`. Orice site extern poate citi datele private ale utilizatorilor logați!
- **🟢 Sigur:** Originile necunoscute nu primesc `Access-Control-Allow-Origin` (doar domeniile dintr-un allowlist explicit sunt permise).

<InteractiveChallenge id="sec-s2-3" />

---

## 4. Checklist pentru Rute Operaționale & de Diagnostic

Înainte de sign-off pe release, verifică dacă nu au rămas expuse public rute de administrare sau dezvoltare:

- `/.env`, `/.git/HEAD`, `/config.json` → trebuie să returneze `404` sau `403`
- `/actuator/env`, `/actuator/heapdump`, `/metrics`, `/pprof` → blocate pe rețele publice
- `/swagger-ui`, `/api-docs`, `/graphql` (introspection) → dezactivate sau protejate prin VPN/auth în producție

---

## Rezumat & Pasul Următor

Acum poți executa un audit complet de **HTTP Forensics & Hardening** în sub 5 minute. În **Modulul 2 (Sesiunea 3)**, trecem la **Identitate și Sesiuni**: reziliența autentificării, revocarea reală la Sign Out, flag-urile cookie-urilor, rate limiting și verificarea JWT.
