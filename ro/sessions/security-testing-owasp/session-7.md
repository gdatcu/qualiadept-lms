---
title: "Sesiunea 7: Criptografie Practică, Protecția Datelor (PII), Business Logic & SSRF"
description: "Auditează OWASP A02 criptografie & minimizare PII, OWASP A04 defecte de business logic (ocolire fluxuri & race conditions TOCTOU) și OWASP A10 Server-Side Request Forgery (SSRF) pe webhook-uri."
---

# Sesiunea 7: Criptografie Practică, Protecția Datelor (PII), Business Logic & SSRF

::: info 🧠 Modulul 4 · Protecția Datelor & Logică Complexă (OWASP A02, A04, A10)
Unele dintre cele mai costisitoare incidente apar **fără niciun SQLi și fără niciun XSS** — când parolele sunt stocate slab, datele PII se scurg în răspunsuri API, cererile paralele sparg regulile financiare sau un webhook accesează rețeaua internă cloud.
:::

---

## 1. Auditul Criptografiei & Minimizarea PII (OWASP A02)

### A. Auditul Credențialelor în Baza de Date
Creează două conturi de test pe staging cu exact aceeași parolă (`QaAudit!2026`) și inspectează tabela `users`:
- **🔴 Critic:** Plaintext, Base64 (encoding ≠ criptare!) sau hash-uri MD5/SHA-1 identice fără salt.
- **🟢 Sigur:** Două hash-uri **complet diferite** generate cu algoritm adaptiv + salt unic (`$argon2id$...` sau `$2b$12$...`).

### B. Minimizarea PII & Igiena Transportului
- **Over-Fetching API:** Inspectează `GET /api/v1/team/members` în DevTools. Expune din greșeală `password_hash`, `mfa_secret`, `cnp` sau emailuri private către roluri fără drepturi?
- **Fără secrete în Query String:** Parolele, cheile API și token-urile de resetare nu trebuie trimise niciodată în URL-uri `GET` (ajung în log-uri de proxy, istoric și `Referer`).
- **Control Cache:** Endpoint-urile autentificate cu date sensibile ar trebui să includă `Cache-Control: no-store`.

<InteractiveChallenge id="sec-s7-1" />

---

## 2. Abuz de Business Logic & Race Conditions (OWASP A04)

Scannerele automate nu cunosc regulile tale de business. Inginerii QA prind defectele A04 atacând **invarianții și fluxurile**:

### A. Ocolirea Mașinii de Stări
- Sari direct de la pasul 1 (`/onboarding/start`) la pasul 4 (`/onboarding/activate`) fără a finaliza verificarea KYC.
- Testează cantități negative (`qty: -5`, `amount: -100`) sau prețuri modificate pentru a confirma că toate calculele financiare se fac exclusiv pe server.

### B. Race Conditions — TOCTOU (Testare Double-Spend)
Presupunem că un portofel FinPulse are sold **100 EUR**. Ce se întâmplă dacă trimiți **5 cereri concurente** `POST /api/v1/withdraw {"amount": 100}` în paralel?

```bash
# Test rapid de race condition în Bash (doar pe staging!)
for i in {1..5}; do
  curl -s -X POST "https://staging.finpulse.local/api/v1/withdraw" \
    -H "Authorization: Bearer <TOKEN>" \
    -H "Content-Type: application/json" \
    -d '{"amount": 100}' &
done
wait
```

- **🔴 Race Condition Critic (TOCTOU):** 2 sau mai multe cereri citesc `balance = 100` înainte ca prima să scrie `0`, permițând retrageri multiple (sau reutilizarea unui voucher unic).
- **🟢 Sigur:** Exact **1** cerere răspunde `200 OK`, iar celelalte 4 eșuează (`409 Conflict` / `400 Fonduri insuficiente`) datorită tranzacțiilor atomice (`SELECT ... FOR UPDATE`) sau cheilor de idempotență.

<InteractiveChallenge id="sec-s7-2" />

---

## 3. Server-Side Request Forgery — SSRF (OWASP A10)

Ori de câte ori o funcționalitate primește un URL de la utilizator și îl accesează **de pe server** (testare webhook, preview link, avatar din URL, export HTML-to-PDF), verifică dacă backend-ul blochează țintele interne:

```json
// Payload-uri de test pentru POST /api/v1/webhooks/test (doar pe staging!)
{"url": "http://127.0.0.1:8080/admin"}
{"url": "http://localhost:6379/"}
{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}
```

Un server securizat trebuie să rezolve DNS-ul, să blocheze loopback (`127.0.0.0/8`), rețelele private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) și IP-ul de metadata cloud (`169.254.169.254`), și să nu urmeze redirect-uri spre IP-uri interne.

<InteractiveChallenge id="sec-s7-3" />

---

## Rezumat & Pasul Următor

Acum știi să auditezi **criptografia parolelor, scurgerile PII, race conditions TOCTOU și SSRF**. În **Sesiunea 8 (ultima sesiune)**, legăm totul într-un sistem repetabil: **Security Gates automate în CI/CD (SCA, Playwright, OWASP ZAP)**, **prompt-uri AI de threat brainstorming** și **Standardul QualiAdept de Sign-Off & Raportare**.
