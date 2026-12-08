---
title: "Sesiunea 4: Controlul Accesului Multi-Tenant, RBAC și Autorizare API (BOLA / BFLA)"
description: "Stăpânește OWASP A01 Broken Access Control pentru SaaS B2B și API-uri: izolare multi-tenant (BOLA/IDOR), matrice RBAC, autorizare la nivel de funcție (BFLA) și Mass Assignment."
---

# Sesiunea 4: Controlul Accesului Multi-Tenant, RBAC și Autorizare API (BOLA / BFLA)

::: info 🧠 OWASP A01 — Broken Access Control
Într-o aplicație SaaS multi-tenant precum **FinPulse**, două companii concurente (`Org Alpha` și `Org Beta`) împart aceeași bază de date și același API. O singură clauză `WHERE tenant_id = $1` uitată transformă un endpoint obișnuit într-o **breșă catastrofală între clienți**.
:::

---

## 1. Testarea Izolării Multi-Tenant (BOLA / IDOR)

**BOLA (Broken Object Level Authorization)** — cunoscut clasic și ca **IDOR** — apare când un API acceptă un identificator de obiect (`reportId`, `accountId`, `documentId`) fără să verifice că `tenantId`-ul și `userId`-ul utilizatorului autentificat dețin acel obiect.

### Modelul QA de Verificare cu 2 Tenanți
1. Autentifică-te ca `analyst@org-alpha.com` (`token_org_alpha`) și accesează propriul raport: `GET /api/v1/reports/rep-a-01` → `200 OK`.
2. Autentifică-te într-o fereastră Incognito ca `analyst@org-beta.com` și notează ID-ul unui raport al lor: `rep-b-09`.
3. Retrimite cererea pentru `rep-b-09` folosind **`token_org_alpha`**:

```bash
curl -i "https://staging.finpulse.local/api/v1/reports/rep-b-09" \
  -H "Authorization: Bearer <token_org_alpha>"
```

- **🔴 Breșă Critică:** Serverul returnează `200 OK` cu raportul financiar al `org_beta`.
- **🟢 Sigur:** Serverul impune izolarea pe tenant + proprietar și returnează `403 Forbidden` (sau `404 Not Found` pentru a preveni enumerarea ID-urilor).

::: tip 💡 UUID-urile NU Înseamnă Control de Acces!
Chiar dacă ID-urile sunt UUID-uri aleatorii în loc de numere secvențiale, **rulează întotdeauna testul cu 2 tenanți!** UUID-urile pot ajunge în log-uri, link-uri partajate sau tichete de suport — serverul trebuie să verifice autorizarea la fiecare cerere.
:::

<InteractiveChallenge id="sec-s4-1" />

---

## 2. Mass Assignment pe Endpoint-uri `PUT` / `PATCH`

Când actualizezi un profil sau un workspace, inspectează corpul JSON legitim în DevTools:
```json
// Cerere legitimă trimisă de UI
PATCH /api/v1/profile
{ "displayName": "Ana Popescu" }
```

Modifică cererea în Postman/curl adăugând câmpuri privilegiate din modelul de utilizator (`role`, `isAdmin`, `tenantId`, `subscriptionTier`):
```json
PATCH /api/v1/profile
{
  "displayName": "Ana Popescu",
  "role": "admin",
  "tenantId": "org_beta"
}
```

### Cod Backend Vulnerabil vs. Securizat
```js
// ❌ VULNERABIL: pasează req.body brut direct către ORM
await User.update(req.body, { where: { id: req.user.id } })

// ✅ SIGUR: DTO / allowlist strict pe server
const { displayName, timezone } = req.body
await User.update({ displayName, timezone }, { where: { id: req.user.id } })
```

<InteractiveChallenge id="sec-s4-2" />

---

## 3. Matricea RBAC & BFLA (Broken Function Level Authorization)

**BFLA** apare când un rol inferior (`viewer`, `analyst`) poate apela funcții administrative (`POST /api/v1/admin/export-all-users`, `DELETE /api/v1/tenants/:id`).

Construiește o **Matrice RBAC** compactă pentru fiecare modul API nou:

| Endpoint | `Neautentificat` | `viewer` (Org A) | `analyst` (Org A) | `admin` (Org A) | `admin` (Org B) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `GET /api/v1/reports/rep-a-01` | `401` | `200` | `200` | `200` | `403` / `404` |
| `DELETE /api/v1/reports/rep-a-01` | `401` | `403` | `200` | `200` | `403` / `404` |
| `POST /api/v1/admin/export-all-users` | `401` | `403` | `403` | `200` | `403` |

Verifică mereu remedierea BFLA prin **apel direct la API** — nu accepta niciodată „am ascuns butonul din UI” ca fix valid!

<InteractiveChallenge id="sec-s4-3" />

---

## Rezumat & Pasul Următor

Acum stăpânești testarea **Multi-Tenant RBAC, BOLA, BFLA și Mass Assignment**. În **Modulul 3 (Sesiunea 5)**, intrăm în **Injecțiile Server-Side**: SQL Injection (inclusiv `ORDER BY` dinamic), NoSQL Operator Injection și OS Command Injection.
