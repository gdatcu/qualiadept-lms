---
title: "Session 1: Threat Modeling & Attack Surface Mapping for QA"
description: "Learn STRIDE-lite threat modeling for QA engineers, trust boundary analysis, building an Attack Surface Matrix for modern SaaS apps, and why AI-accelerated delivery demands continuous QA security checks."
---

# Session 1: Threat Modeling & Attack Surface Mapping for QA

::: info 🧠 Module 1 · Security Foundations
Before firing a single test request, senior QA engineers map **where trust ends and untrusted input begins**. That single habit separates random payload guessing from disciplined **Applied Security Testing**.
:::

---

## 1. Why Green Functional Tests No Longer Equal a Safe Release

With AI coding assistants generating endpoints, ORM queries, and frontend components in minutes, teams ship more code per sprint than ever before. Yet functional test suites — even with 95% pass rates — only verify **intended behavior**:

- Does `POST /api/v1/reports` create a report for `Org Alpha`? **PASS.**
- Does `GET /api/v1/reports/:id` load the PDF? **PASS.**
- Does **any functional test** verify that a user from `Org Beta` cannot read `Org Alpha`'s report, or that an uploaded `.svg` avatar doesn't run JavaScript? **Usually not.**

Security testing in QA is not about replacing annual penetration tests; it is about **catching high-impact OWASP Top 10 defects during normal sprint delivery** while they cost minutes to fix instead of weeks after a breach.

---

## 2. Trust Boundaries: Where Security Bugs Are Born

Throughout this course, we will use **FinPulse** — a realistic multi-tenant B2B SaaS analytics & ledger portal (`Browser → API Gateway → Node/Java Service → PostgreSQL/MongoDB`) — as our mental model.

Every time data crosses a **Trust Boundary** (from an untrusted zone into a trusted zone), your backend **must** re-authenticate, re-authorize, and re-validate:

```text
[ Untrusted Client: Browser / Mobile / curl / Webhook ]
                        │
        ════════ TRUST BOUNDARY ════════
                        ▼
[ API Gateway & Backend Services ] ──► [ Database / Cloud Metadata / Storage ]
```

Anything coming across that boundary — URL params, JSON bodies, HTTP headers, cookies, uploaded files, or JWT payloads — can be modified by a user with DevTools in 5 seconds.

<InteractiveChallenge id="sec-s1-1" />

---

## 3. STRIDE-Lite for QA Refinement

During sprint refinement, spend 10 minutes applying **STRIDE-lite** to a new user story to generate **Abuse Cases** right alongside your acceptance criteria:

| Letter | Threat Category | Practical QA Question |
| :--- | :--- | :--- |
| **S** | **Spoofing** | Can I impersonate another user or replay an old token after Sign Out? |
| **T** | **Tampering** | Can I alter hidden JSON fields (`role`, `tenantId`, `amount`) or inject SQL/JS? |
| **R** | **Repudiation** | Are critical admin actions and failed logins recorded in audit logs? |
| **I** | **Information Disclosure** | Do error responses leak stack traces, PII, or another tenant's records? |
| **D** | **Denial of Service** | Can I brute-force login endlessly or upload a 5 GB file without limits? |
| **E** | **Elevation of Privilege** | Can a `viewer` call an `admin` API directly via `curl`/Postman? |

---

## 4. Building an Attack Surface Matrix

Before testing a release candidate, list every **entry point** in a compact **Attack Surface Matrix**:

| Entry Point | Input Channel | Auth Required? | Priority OWASP Checks |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/login` | JSON body | No | Brute-force (`429`), User Enumeration, NoSQLi/SQLi |
| `GET /api/v1/reports/:id` | Path param + JWT | Yes (`analyst`) | Cross-tenant BOLA (A01), `401` after Sign Out (A07) |
| `PATCH /api/v1/profile` | JSON body | Yes (`member`) | Mass Assignment (`role`, `tenantId`), Stored XSS |
| `POST /api/v1/upload` | `multipart/form-data` | Yes | SVG XSS, MIME spoofing, Path Traversal (`../../`) |
| `POST /api/v1/webhooks/test` | JSON `url` field | Yes (`admin`) | SSRF to `127.0.0.1` / `169.254.169.254` (A10) |

<InteractiveChallenge id="sec-s1-2" />

---

## 5. Rules of Engagement & Safe Local Lab

- **Rule 1:** Only test environments you own or have explicit written authorization to test (local Docker, dedicated QA/staging).
- **Rule 2:** Use non-destructive detection payloads (never `DROP TABLE`, never real DoS floods against shared staging).
- **Rule 3:** Keep **3 test accounts** ready (`tenantA_user`, `tenantB_user`, `admin_user`) — you will reuse them across the entire course.

<InteractiveChallenge id="sec-s1-3" />

---

## Summary & Next Step

You now have a repeatable way to turn any user story into a structured **Attack Surface Matrix** and **STRIDE-lite Abuse Cases**. In **Session 2**, we open Browser DevTools and `curl` to perform **HTTP Forensics, Security Header Audits, and Environment Hardening checks (OWASP A05)**.
