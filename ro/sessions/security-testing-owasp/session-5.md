---
title: "Sesiunea 5: Injecții Server-Side — SQLi, NoSQLi și Command Injection"
description: "Stăpânește testarea OWASP A03 pentru QA: SQL Injection în filtre și clauze ORDER BY dinamice, NoSQL operator injection în MongoDB, OS Command Injection în servicii de export și verificarea fix-urilor."
---

# Sesiunea 5: Injecții Server-Side — SQLi, NoSQLi și Command Injection

::: info 🧠 Modulul 3 · Validarea Datelor & Injecții (OWASP A03)
Toate injecțiile server-side au aceeași cauză rădăcină: **input-ul utilizatorului este concatenat în comanda unui interpretor** (motor SQL, obiect de interogare MongoDB sau shell Linux) în loc să fie separat strict ca date.
:::

---

## 1. SQL Injection în Filtre, Paginare și Interogări de Registru

Presupunem că FinPulse expune `GET /api/v1/ledger?status=ACTIVE`. Dacă ruta interpolează `status` direct în SQL:

```js
// ❌ VULNERABIL: interpolare directă în șirul SQL
const statusFilter = req.query.status || 'ACTIVE'
const tenantId = req.user.tenantId
const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = '${statusFilter}'`
const result = await pool.query(query)
```

### Sonde Sigure de Detecție pentru QA (Doar Staging)
- **Sondă de sintaxă:** `?status=ACTIVE'` → dacă API-ul returnează `500` sau o eroare SQL, injecția este extrem de probabilă!
- **Contrast boolean (Blind SQLi):** Compară `?status=ACTIVE' AND '1'='1` (returnează rânduri) vs. `?status=ACTIVE' AND '1'='2` (0 rânduri). Dacă rezultatele diferă, ai confirmat Blind SQLi chiar dacă erorile sunt ascunse!

### Fix-ul Real: Interogări Parametrizate
```js
// ✅ SIGUR: parametrii legați separă sintaxa SQL de valorile utilizatorului
const result = await pool.query(
  'SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2',
  [tenantId, statusFilter]
)
```

<InteractiveChallenge id="sec-s5-1" />

---

## 2. NoSQL Operator Injection (MongoDB & API-uri JSON)

Backend-urile moderne cu MongoDB nu sunt imune la injecție! Deoarece JSON permite obiecte acolo unde aplicația se așteaptă la string-uri:

```js
// ❌ VULNERABIL: presupune că req.body.password este un string
const user = await db.users.findOne({
  email: req.body.email,
  password: req.body.password
})
```

Dacă QA trimite un obiect JSON cu un operator MongoDB (`$ne` = *not equal*, `$gt` = *greater than*):

```bash
curl -X POST "https://staging.finpulse.local/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@org-alpha.com", "password": {"$ne": null}}'
```

Fără validare strictă de schemă (Zod / Joi / Pydantic care verifică `typeof password === 'string'`), MongoDB evaluează *„parola nu este null”* → **ocolire instantanee a login-ului!**

<InteractiveChallenge id="sec-s5-2" />

---

## 3. Capcana `ORDER BY` Dinamic & OS Command Injection

### A. Capcana `ORDER BY`
Placeholder-ele parametrizate (`$1`, `?`) **nu pot** lega nume de coloane SQL sau direcții `ASC`/`DESC`. Developerii recurg adesea la concatenare pentru `?sort=amount&dir=desc`!

- **Cum testează QA:** Trimite `?sort=amount;SELECT+1` sau `?sort=(CASE WHEN 1=1 THEN amount ELSE id END)`.
- **Singurul fix sigur:** Un **allowlist strict** pe server:

```js
const ALLOWED_SORTS = { amount: 'amount', date: 'created_at', status: 'status' }
const sortCol = ALLOWED_SORTS[req.query.sort]
if (!sortCol) return res.status(400).json({ error: 'Invalid sort field' })
```

### B. OS Command Injection în Exporturi & Convertoare
Ori de câte ori un feature apelează un utilitar de sistem (`wkhtmltopdf`, `ffmpeg`, `ImageMagick`, `zip`) cu un nume de fișier dat de utilizator, testează separatori de comenzi în staging (`;`, `|`, `&&`, `$(...)`). Fix-ul corect este `execFile(cmd, [arg1, arg2])` fără invocarea unui shell (`shell: false`).

<InteractiveChallenge id="sec-s5-3" />

---

## Rezumat & Pasul Următor

Acum poți testa sistematic **SQLi, Blind SQLi, `ORDER BY` dinamic, NoSQL operator injection și OS Command Injection** — și să validezi fix-urile cu parametri și allowlist. În **Sesiunea 6**, ne mutăm pe stratul de browser și fișiere: **XSS, CSRF, Clickjacking și Securitatea Upload-ului de Fișiere**.
