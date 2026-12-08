---
title: "Session 4: Multi-Tenant Access Control, RBAC & API Authorization (BOLA / BFLA)"
description: "Master OWASP A01 Broken Access Control for B2B SaaS & APIs: multi-tenant isolation (BOLA/IDOR), Role-Based Access Control matrices, Function-Level Authorization (BFLA), and Mass Assignment."
---

# Session 4: Multi-Tenant Access Control, RBAC & API Authorization (BOLA / BFLA)

::: info 🧠 OWASP A01 — Broken Access Control
In a multi-tenant SaaS application like **FinPulse**, two competing companies (`Org Alpha` and `Org Beta`) share the same database and API infrastructure. One missing `WHERE tenant_id = $1` clause turns a routine endpoint into a **catastrophic cross-tenant data breach**.
:::

---

## 1. Testing Multi-Tenant Isolation (BOLA / IDOR)

**BOLA (Broken Object Level Authorization)** — historically known as **IDOR** — happens when an API accepts an object identifier (`reportId`, `accountId`, `documentId`) without verifying that the authenticated user's `tenantId` and `userId` own that object.

### The 2-Tenant QA Verification Pattern
1. Authenticate as `analyst@org-alpha.com` (`token_org_alpha`) and inspect your own report: `GET /api/v1/reports/rep-a-01` → `200 OK`.
2. Authenticate in an Incognito window as `analyst@org-beta.com` and note one of their report IDs: `rep-b-09`.
3. Replay the request for `rep-b-09` using **`token_org_alpha`**:

```bash
curl -i "https://staging.finpulse.local/api/v1/reports/rep-b-09" \
  -H "Authorization: Bearer <token_org_alpha>"
```

- **🔴 Critical Breach:** Server returns `200 OK` with `org_beta`'s revenue report.
- **🟢 Secure:** Server enforces tenant + ownership scoping and returns `403 Forbidden` (or `404 Not Found` to prevent ID discovery).

::: tip 💡 UUIDs Are NOT Access Control!
Even when IDs are random UUIDs (`550e8400-e29b-41d4-a716-446655440000`) instead of sequential integers, **always run the 2-tenant swap test!** UUIDs leak via logs, shared links, Referer headers, and support tickets — the server must still enforce authorization on every single request.
:::

<InteractiveChallenge id="sec-s4-1" />

---

## 2. Mass Assignment on `PUT` / `PATCH` Endpoints

When updating a profile or workspace resource, inspect the legitimate JSON body in DevTools:
```json
// Legitimate request sent by the UI
PATCH /api/v1/profile
{ "displayName": "Ana Popescu" }
```

Now tamper the request in Postman/curl by injecting privileged fields that exist in the user model (`role`, `isAdmin`, `tenantId`, `subscriptionTier`):
```json
PATCH /api/v1/profile
{
  "displayName": "Ana Popescu",
  "role": "admin",
  "tenantId": "org_beta"
}
```

### Vulnerable vs. Secure Backend Pattern
```js
// ❌ VULNERABLE: passes raw req.body straight into the ORM
await User.update(req.body, { where: { id: req.user.id } })

// ✅ SECURE: strict server-side DTO / allowlist
const { displayName, timezone } = req.body
await User.update({ displayName, timezone }, { where: { id: req.user.id } })
```

<InteractiveChallenge id="sec-s4-2" />

---

## 3. Role-Based Access Control (RBAC) Matrix & BFLA

**BFLA (Broken Function Level Authorization)** occurs when a lower-privileged role (`viewer`, `analyst`) can invoke privileged administrative endpoints (`POST /api/v1/admin/export-all-users`, `DELETE /api/v1/tenants/:id`).

Build a compact **RBAC Test Matrix** for every new API module:

| Endpoint | `Unauthenticated` | `viewer` (Org A) | `analyst` (Org A) | `admin` (Org A) | `admin` (Org B) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `GET /api/v1/reports/rep-a-01` | `401` | `200` | `200` | `200` | `403` / `404` |
| `DELETE /api/v1/reports/rep-a-01` | `401` | `403` | `200` | `200` | `403` / `404` |
| `POST /api/v1/admin/export-all-users` | `401` | `403` | `403` | `200` | `403` |

Always verify BFLA fixes by **calling the API directly** — never accept "we hid the button in the UI" as a valid fix!

<InteractiveChallenge id="sec-s4-3" />

---

## Summary & Next Step

You now have a rock-solid **Multi-Tenant RBAC, BOLA, BFLA & Mass Assignment** testing workflow. In **Module 3 (Session 5)**, we explore **Server-Side Injections**: SQL Injection (including dynamic `ORDER BY`), NoSQL Operator Injection, and OS Command Injection.
