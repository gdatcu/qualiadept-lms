---
title: "Session 5: Server-Side Injection — SQLi, NoSQLi & Command Injection"
description: "Master OWASP A03 server-side injection testing for QA: SQL Injection in filters and dynamic ORDER BY clauses, MongoDB NoSQL operator injection, OS command injection in exporters, and verifying real fixes."
---

# Session 5: Server-Side Injection — SQLi, NoSQLi & Command Injection

::: info 🧠 Module 3 · Input Validation & Injection (OWASP A03)
Every server-side injection shares one root cause: **untrusted input is concatenated into an interpreter's command string** (SQL engine, MongoDB query object, or Linux shell) instead of being strictly separated as data.
:::

---

## 1. SQL Injection in Filters, Pagination & Ledger Queries

Suppose FinPulse exposes `GET /api/v1/ledger?status=ACTIVE`. If the route interpolates `status` directly into SQL:

```js
// ❌ VULNERABLE: template literal interpolation into SQL
const statusFilter = req.query.status || 'ACTIVE'
const tenantId = req.user.tenantId
const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = '${statusFilter}'`
const result = await pool.query(query)
```

### Safe QA Detection Probes (Staging Only)
- **Syntax probe:** `?status=ACTIVE'` → if the API throws `500` or returns a Postgres/MySQL syntax error, injection is likely!
- **Boolean contrast (Blind SQLi):** Compare `?status=ACTIVE' AND '1'='1` (returns rows) vs. `?status=ACTIVE' AND '1'='2` (returns 0 rows). If the counts diverge, you have confirmed Blind SQL Injection even when error messages are hidden!

### The True Fix: Parameterized Queries
```js
// ✅ SECURE: bound parameters separate SQL syntax from user values
const result = await pool.query(
  'SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2',
  [tenantId, statusFilter]
)
```

<InteractiveChallenge id="sec-s5-1" />

---

## 2. NoSQL Operator Injection (MongoDB & JSON APIs)

Modern Node.js/Python backends using MongoDB or document databases aren't immune to injection! Because JSON allows objects where strings are expected:

```js
// ❌ VULNERABLE: trusts that req.body.password is a string
const user = await db.users.findOne({
  email: req.body.email,
  password: req.body.password
})
```

If QA sends a JSON object containing a MongoDB query operator (`$ne` = *not equal*, `$gt` = *greater than*):

```bash
curl -X POST "https://staging.finpulse.local/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@org-alpha.com", "password": {"$ne": null}}'
```

Without strict schema validation (Zod / Joi / Pydantic verifying `typeof password === 'string'`), MongoDB evaluates *"password is not null"* → **instant login bypass!**

<InteractiveChallenge id="sec-s5-2" />

---

## 3. Dynamic `ORDER BY` & OS Command Injection

### A. The `ORDER BY` Trap
Parameterized placeholders (`$1`, `?`) **cannot** bind SQL column names or `ASC`/`DESC` keywords. Developers often fall back to string interpolation for `?sort=amount&dir=desc`!

- **How QA tests it:** Send `?sort=amount;SELECT+1` or `?sort=(CASE WHEN 1=1 THEN amount ELSE id END)`.
- **The only safe fix:** A strict server-side **allowlist map**:

```js
const ALLOWED_SORTS = { amount: 'amount', date: 'created_at', status: 'status' }
const sortCol = ALLOWED_SORTS[req.query.sort]
if (!sortCol) return res.status(400).json({ error: 'Invalid sort field' })
```

### B. OS Command Injection in Exporters & Converters
Whenever a feature invokes a shell tool (`wkhtmltopdf`, `ffmpeg`, `ImageMagick`, `ping`, `zip`) with a user-supplied filename or parameter, test safe command separators in staging (`;`, `|`, `&&`, `$(...)`). The fix is passing arguments via `execFile(cmd, [arg1, arg2])` without invoking a shell (`shell: false`).

<InteractiveChallenge id="sec-s5-3" />

---

## Summary & Next Step

You can now systematically probe **SQLi, Blind SQLi, dynamic `ORDER BY`, NoSQL operator injection, and OS Command Injection** — and verify real parameterized/allowlist fixes. In **Session 6**, we switch to the browser and file layer: **XSS, CSRF, Clickjacking, and File Upload Security**.
