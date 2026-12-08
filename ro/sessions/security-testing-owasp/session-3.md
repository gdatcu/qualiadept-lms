---
title: "Sesiunea 3: Reziliența Autentificării, Ciclul Sesiunii și Verificarea JWT"
description: "Testează OWASP A07 Autentificare și Ciclul Sesiunii în FinPulse: revocarea reală pe server la Sign Out, flag-uri cookie, rate limiting anti brute-force (429), user enumeration și manipularea JWT."
---

# Sesiunea 3: Reziliența Autentificării, Ciclul Sesiunii și Verificarea JWT

::: info 🧠 Modulul 2 · Identitate și Sesiuni (OWASP A07)
Autentificarea dovedește **cine** apelează API-ul; managementul sesiunii controlează **cât timp** și **cât de sigur** rămâne valabilă acea dovadă. O singură scăpare în revocarea token-ului, flag-urile cookie sau rate limiting poate transforma un credențial furat în compromitere persistentă.
:::

---

## 1. Auditarea Întregului Ciclu de Viață al Sesiunii

Un audit QA matur testează întregul ciclu — nu doar „merge login-ul”:

1. **Crearea Sesiunii:** Se rotește ID-ul de sesiune la autentificare (prevenind Session Fixation)?
2. **Fereastra Activă:** Expiră sesiunea inactivă după timeout-ul configurat?
3. **Schimbare Parolă / Reset MFA:** Se revocă **toate celelalte sesiuni active** de pe alte dispozitive atunci când utilizatorul își schimbă parola?
4. **Revocarea la Sign Out:** Capturează `Authorization: Bearer <token>` (sau `Cookie: sid=...`) **înainte** de Sign Out și retrimite `GET /api/v1/workspace` **după** Sign Out:

```bash
curl -i "https://staging.finpulse.local/api/v1/workspace" \
  -H "Authorization: Bearer <TOKEN_CAPTURAT_INAINTE_DE_SIGNOUT>"
```

- **Așteptat:** `401 Unauthorized` (sesiune ștearsă din Redis/DB sau token revocat).
- **Bug:** `200 OK` (frontend-ul a golit doar `localStorage` fără să revoce sesiunea pe server!).

<InteractiveChallenge id="sec-s3-1" />

---

## 2. Securizarea Cookie-urilor de Sesiune

Verifică în **DevTools → Application → Cookies** (sau header-ul `Set-Cookie` din Network) fiecare cookie de autentificare:

- **`HttpOnly`:** Obligatoriu — împiedică JavaScript (`document.cookie`) să fure cookie-ul în cazul unui XSS.
- **`Secure`:** Obligatoriu — transmite cookie-ul exclusiv prin HTTPS criptat.
- **`SameSite=Lax` (sau `Strict`):** Obligatoriu — blochează atașarea automată a cookie-ului în cereri cross-site (**apărare CSRF**).
- **Durată controlată:** Evită `Max-Age` de ani de zile pe portaluri privilegiate; folosește access token-uri scurte + refresh token-uri cu rotație.

<InteractiveChallenge id="sec-s3-2" />

---

## 3. Protecția Anti Brute-Force, User Enumeration & Verificări JWT

### A. Anti Brute-Force & Rate Limiting
Trimite 20–25 de încercări rapide eșuate pe `POST /api/v1/auth/login` pentru un cont dedicat de staging:
- **Comportament sigur:** API-ul limitează rata și răspunde cu **`429 Too Many Requests`** (ideal cu header `Retry-After`) sau aplică backoff progresiv / blocare temporară.
- **Verificare User Enumeration:** Compară mesajul de eroare pentru un email existent (`parolă greșită`) vs. un email inexistent (`inexistent@example.com`). Ambele trebuie să returneze **exact același mesaj generic** (`"Credențiale invalide"`).

### B. Fluxul de Resetare Parolă
- Confirmă că token-ul de resetare este **de unică folosință** (reutilizarea link-ului eșuează) și are **expirare scurtă** (15–30 min).
- Verifică să nu fie expus token-ul de resetare în răspunsul API.

### C. Manipularea Semnăturii și a Claim-urilor JWT
1. Decodează local un JWT din staging și asigură-te că nu conține parole sau secrete în payload.
2. Modifică `"role": "analyst"` → `"role": "admin"` (sau `"alg": "none"`), păstrează semnătura originală și trimite token-ul către `GET /api/v1/admin/audit-logs`.
3. Serverul **trebuie** să respingă token-ul modificat cu `401 Unauthorized`.

<InteractiveChallenge id="sec-s3-3" />

---

## Rezumat & Pasul Următor

Acum știi să validezi **cine** este utilizatorul și dacă sesiunea este revocată real. În **Sesiunea 4**, testăm **ce are voie să acceseze**: **Multi-Tenant RBAC, BOLA/IDOR, BFLA și Mass Assignment (OWASP A01)**.
