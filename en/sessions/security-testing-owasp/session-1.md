# Session 1: Threat Modeling and Attack Surface Mapping for QA

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

A functional test tells you whether the application does what it **should**. A security test tells you whether the application also does what it **should not**: whether a user from another organisation can read your reports, whether a hidden form field can be changed, whether a link forgotten in production gives access to the server configuration. The difference between the two is not about tools; it is about **how you look at the application**. Before sending the first test request, a senior QA engineer draws a map: what data comes in, where it comes in, who is allowed to send it and what could break. In this first session we build that map together for **FinPulse**, the lab application you will use throughout the course.

**By the end of this session you will be able to:**

- explain why a 100% green functional test suite does **not** guarantee a secure release, and what QA's role in security is (and what it is **not**: it does not replace the pentest);
- use the right vocabulary: **threat, vulnerability, risk, exploit, control**, plus the **CWE** and **CVE** identifiers and the **CVSS 4.0** score;
- find your way around the OWASP standards we will use: the **OWASP Top 10** (the 2021 edition the course is built on, and its mapping to the **2025** edition), the **OWASP API Security Top 10 2023**, **ASVS 5.0** and the **WSTG** testing guide;
- install and start the **FinPulse** lab (Node.js or Docker), switch between **vulnerable** and **secure** mode and log in with the **4 test accounts**;
- apply the course **ethics rules**: you test only what you are allowed to, only with non-destructive payloads, and you report responsibly;
- draw a **data flow diagram (DFD)** with **trust boundaries** and say which data crosses them;
- run **STRIDE-lite** on a user story in 10 minutes and derive **abuse cases** and security acceptance criteria;
- build an **Attack Surface Matrix** and prioritise it by risk;
- write your first **vulnerability report** in the QualiAdept standard and your first **Playwright** security test.

::: danger ⚖️ Authorised environments only
Everything you do in this course runs **exclusively** against the local FinPulse lab (`http://localhost:3000`) or against OWASP Juice Shop started by you in Docker. You do **not** send any payload to real websites, to your employer's application without written consent, or to third-party services "just to see what happens". You use only **detection** payloads that are non-destructive: nothing that deletes data, nothing that tries to bring a service down. The full rules are in Chapter 4 and apply from day one.
:::

> 💡 Did you know? All HTTP requests and responses marked with the `qa@finpulse-lab:~$` prompt in this handout were **run against the real FinPulse lab**, in both modes (vulnerable and secure), in a GitHub Actions pipeline of the course. The outputs are copied from the transcripts of those runs; long bodies are shortened with `…`. The Playwright tests in the text are part of the lab's `security-tests/tests/s1` suite and pass in CI.

## Chapter 1: Why Green Functional Tests Don't Guarantee a Secure Release 🛡️

::: info 🧠 Perspective
In the Manual Testing course you learned to write test cases from requirements: for each acceptance criterion, a positive scenario and a few negative ones. In the automation courses (Python, Java/Kotlin) you turned those scenarios into code, and in the Linux course you ran them in a CI pipeline. All of that work checks **intended behaviour**. Security starts where the written requirement ends: in what happens when someone uses the application differently from what the Product Owner imagined.
:::

### 1.1 What a functional test checks and what it doesn't

Take a simple FinPulse feature: an analyst downloads a financial report of their organisation. The regression suite has three tests, all green:

- `POST /api/v1/reports` creates a report for Org Alpha → **PASS**;
- `GET /api/v1/reports/1043401` returns the report with the correct title → **PASS**;
- the list `GET /api/v1/reports` shows the organisation's reports, paginated → **PASS**.

None of these tests asks the questions that matter for security:

- What happens if **Bob**, an analyst in **Org Beta**, requests `GET /api/v1/reports/1043401`, which belongs to Org Alpha?
- What happens if the request comes **without a token**, with an **expired** token, or with a token obtained **before logout**?
- What happens if the id is not a number but `abc`? Do we get a generic message, or a **stack trace** with the file paths on the server?
- What happens if a user with the **viewer** role calls `POST /api/v1/admin/export` directly, even though the button doesn't appear in their interface?

All of these scenarios are **unintended behaviour**. Nobody wrote them in the user story, so nobody tested them. That is exactly where vulnerabilities live.

![Photo 1 — Bletchley Park, home of the British codebreakers](/images/sessions/security-testing-owasp/photos/sec_s1_bletchley.jpg)
<span class="image-caption">**Photo 1** — The mansion at Bletchley Park, headquarters of the British codebreakers in the Second World War. It is where the idea behind security testing was proven at scale: a system is judged by thinking like the adversary, not like its designer. Source: DeFacto, Wikimedia Commons, licence CC BY-SA 4.0 ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bletchley_Park_Mansion.jpg)).</span>

![Fig. 1 — What functional tests cover and what stays uncovered](/images/sessions/security-testing-owasp/sec_s1_en/fig01_functional_vs_security.png)
<span class="image-caption">**Fig. 1** — What functional tests cover and what stays uncovered:</span>

- The left circle is the **specified behaviour**: what the user story and the acceptance criteria say. Functional tests live almost entirely here.
- The right circle is the application's **actual behaviour**, as it was implemented, including everything the framework does "by default".
- The overlap is what works as required. The right-hand area, outside the specification, is behaviour **nobody asked for**: a debug endpoint left on, an extra JSON field accepted, an error that shows too much.
- **Takeaway:** security testing means exploring the right-hand area systematically. Threat modeling tells you **where** to look, so you don't search at random.

### 1.2 Why now: more code, faster

AI assistants generate endpoints, ORM queries and UI components in minutes. Teams ship more code per sprint than ever, and a good part of it was not written line by line by a person asking "what if…?". Generated code looks right and passes functional tests, because the functional tests were written for the same intended behaviour. But an AI model completes patterns: if the examples it learned from did not check the tenant on every query, the generated code won't check it either.

For QA this means two things:

- The **volume** of new code per sprint grows, and so does the number of places where a security problem can slip in;
- **Repair speed** matters: an authorisation defect caught in the sprint is fixed in minutes (a `WHERE tenant_id = ?` condition); the same defect found after a production incident costs an investigation, customer notifications, perhaps GDPR fines.

### 1.3 QA's role in security: what it is and what it isn't

Security testing done by QA does **not replace** the annual penetration test (*pentest*) done by specialists, nor the *bug bounty* programme. It has a different role: to catch high-impact defects from the OWASP Top 10 categories **early**, **systematically** and **repeatably**, in the same sprint in which they were introduced.

| Aspect | Security testing in QA (this course) | Pentest / Red Team |
|---|---|---|
| When | Every sprint, on every user story | Once a year or before major launches |
| Who | The QA engineer, supported by a Security Champion | External specialists or a dedicated team |
| What it looks for | High-impact OWASP Top 10 defects: access, configuration, authentication, injection | Complex attack chains, bypassing defences, social engineering |
| How | Test matrices, curl/Postman requests, Playwright tests in CI | Advanced tools, manual exploitation, creativity |
| Output | Bugs in the backlog, fixed in the sprint, automated regression tests | A pentest report, a remediation plan |

A **Security Champion** is a team member (developer or tester) with extra interest and training in security, who acts as the link to the company's security team. Many QA engineers who complete a course like this one become Security Champions in their teams.

::: tip 💡 QualiAdept Analogy: "The building inspector, not the fire brigade"
The pentester is like the fire brigade running a full drill once a year: they simulate a real fire, check the evacuation, test the building's limits. The QA engineer with security reflexes is like the inspector who walks through the building **every week**: they notice the fire door blocked by a box, the hydrant without pressure, the exposed cable in the basement. They don't run the full drill, but they catch the simple problems **before** they become fires. You need both.
:::

### 1.4 The basic vocabulary: threat, vulnerability, risk

In reports and in discussions with the security team you will use a few terms with a precise meaning. It pays to use them correctly from day one:

- **Asset**: what we want to protect. In FinPulse: customers' financial reports, users' personal data, the money in the wallet, the API keys.
- **Threat**: something bad that **could** happen to an asset. Example: "a user from Org Beta reads Org Alpha's reports".
- **Threat actor**: who could do it: a curious user, a former employee, a competitor, an automated bot.
- **Vulnerability**: the concrete weakness that makes the threat possible. Example: "the `GET /reports/:id` endpoint doesn't check the user's tenant".
- **Exploit**: the concrete method by which the vulnerability is used. Example: "Bob changes the id in the URL to 1043401".
- **Impact**: what is lost if it happens: data confidentiality, integrity, service availability, reputation, money.
- **Risk**: the combination of **likelihood** (how easy and how probable it is) and **impact** (how bad it is). We prioritise by risk, not by how "spectacular" a bug sounds.
- **Control** (*countermeasure*): the measure that reduces the risk: checking the tenant, limiting the number of requests, a security header.

![Photo 2 — An Enigma machine](/images/sessions/security-testing-owasp/photos/sec_s1_enigma.jpg)
<span class="image-caption">**Photo 2** — An Enigma cipher machine. One design detail (a letter was never encrypted as itself) was a **vulnerability**; the methods of the cryptanalysts who used it were the **exploit**. The difference between the two terms matters in your reports too. Source: Robert-brook, Wikimedia Commons, licence CC0 (public domain dedication) ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:An_Enigma_machine.jpg)).</span>

![Fig. 2 — The threat → vulnerability → impact chain and where the control sits](/images/sessions/security-testing-owasp/sec_s1_en/fig02_risk_chain.png)
<span class="image-caption">**Fig. 2** — The threat → vulnerability → impact chain and where the control sits:</span>

- An **actor** with some motivation creates a **threat** against an **asset**.
- The threat becomes reality only if there is a **vulnerability** the actor can exploit.
- The result is an **impact** on confidentiality (C), integrity (I) or availability (A) – the **CIA** triad.
- The **control** goes on the chain, as early as possible: a good control makes the exploit impossible, not just harder.
- **Takeaway:** when you write a report, name every link explicitly. "Bob can read Alice's report" is stronger than "the API has an authorisation problem".

### 1.5 CWE, CVE, CVSS: three acronyms in every report

- **CWE** (*Common Weakness Enumeration*, maintained by MITRE) is the catalogue of weakness **types**. Examples: `CWE-639` (Authorization Bypass Through User-Controlled Key, i.e. IDOR/BOLA), `CWE-209` (Generation of Error Message Containing Sensitive Information), `CWE-79` (Cross-site Scripting). A CWE describes a **class** of problems, not a specific product.
- **CVE** (*Common Vulnerabilities and Exposures*) identifies a **concrete** vulnerability in a specific product, with an id like `CVE-2021-44228`. Bugs found in your company's application do **not** get a CVE (unless the product is publicly distributed); they get an internal Jira id.
- **CVSS** (*Common Vulnerability Scoring System*, published by FIRST) gives a **severity score** between 0.0 and 10.0. The current version is **CVSS 4.0** (published by FIRST in November 2023). The score is calculated from a **vector** of metrics, for example `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`.

![Fig. 3 — Anatomy of a CVSS 4.0 vector (base metrics)](/images/sessions/security-testing-owasp/sec_s1_en/fig03_cvss_vector.png)
<span class="image-caption">**Fig. 3** — Anatomy of a CVSS 4.0 vector (base metrics):</span>

- **Exploitability**: `AV` (attack vector: N = network, A = adjacent, L = local, P = physical), `AC` (complexity: L = low, H = high), `AT` (attack requirements: N = none, P = present), `PR` (privileges required: N = none, L = regular user, H = administrator), `UI` (user interaction: N = none, P = passive, A = active).
- **Impact on the vulnerable system**: `VC`, `VI`, `VA` (confidentiality, integrity, availability; H / L / N).
- **Impact on subsequent systems**: `SC`, `SI`, `SA`, for example other services affected down the chain.
- The vector in the figure describes a bug of the type "any authenticated user can read another organisation's confidential data, over the network, effortlessly": the calculated score is **7.1 (High)**.
- **Takeaway:** don't guess the severity. Choose the metrics, compute the score with the official FIRST calculator (`https://www.first.org/cvss/calculator/4.0`) and put the **vector** in the report, so anyone can redo the calculation.

> 💡 Did you know? The CVSS scores in this course were calculated with the **official code** of the CVSS 4.0 calculator published by FIRST on GitHub (`FIRSTdotorg/cvss-v4-calculator`), run locally on the vectors in the reports. For example, the reference vector `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` gives exactly **9.3 (Critical)**, as in the calculator on the website.

::: warning 🕵️ Tester's Eye: Severity is not priority
CVSS measures the **technical severity** of a vulnerability, not how quickly it must be fixed in your product. A CVSS 6.9 bug in a public endpoint that exposes all customers' email addresses can be more urgent than an 8.x in an internal module used by three administrators. In the QualiAdept report you fill in both fields: **Severity** (from CVSS, objective) and **Proposed priority** (from the business context, argued). The team makes the final priority decision, not the calculator.
:::

::: info 🧪 Reflection exercise
Think of the last application you tested. Write three scenarios of **unintended behaviour** nobody tested: one about access (who can see what), one about unexpected input and one about what happens when something fails (error, timeout, unavailable service). For each, name the asset, the actor and the impact.
:::

## Chapter 2: The Map of Standards – OWASP Top 10 (2021 ↔ 2025), API Top 10, ASVS, WSTG 🗺️

::: info 🧠 Perspective
In functional testing you learned to link every test case to a requirement (the traceability matrix from the Manual Testing course). In security we do the same, except that the requirements come from public standards recognised by the whole industry. When a report says "A01 / CWE-639 / WSTG-ATHZ-04", any developer, auditor or customer immediately understands what it is about. Traceability is QA's superpower in security too.
:::

### 2.1 OWASP and the Top 10: an awareness document, not a checklist

**OWASP** (*Open Worldwide Application Security Project*, formerly *Open Web Application Security Project*) is a non-profit foundation that publishes free standards, guides and tools for application security: the OWASP Top 10, ASVS, WSTG, ZAP, Juice Shop, the Cheat Sheet Series and many more.

The **OWASP Top 10** is the best known of them: a list of the **10 most critical risk categories** for web applications, built from data about tested applications and from a community survey. Two things matter for a QA engineer:

- The Top 10 is an **awareness document**, not a complete standard. An application that "has nothing from the Top 10" is not automatically secure. For a complete list of verifiable requirements there is ASVS (section 2.4).
- Each category groups **several CWEs**. For example, Broken Access Control includes IDOR, missing role checks, misconfigured CORS, path traversal and others.

![Photo 3 — A talk at the OWASP AppSec Denver conference](/images/sessions/security-testing-owasp/photos/sec_s1_owasp.jpg)
<span class="image-caption">**Photo 3** — A talk at the OWASP AppSec conference in Denver. OWASP is an open community: the standards we use in the course are written and reviewed by volunteers from all over the world, and the AppSec conferences are where new techniques are discussed. Source: Nan Palmero from San Antonio, TX, USA, Wikimedia Commons, licence CC BY 2.0 ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:John_Dickson_at_OWASP_AppSec_Denver_%2815289106595%29.jpg)).</span>

### 2.2 The 2021 and 2025 editions: the mapping used in the course

The course (and the syllabus on the platform) uses the **OWASP Top 10 2021 numbering**, the one most teams, tools and contracts still work with. In the meantime, OWASP has published **OWASP Top 10:2025**. We checked the final list on owasp.org: it has **two new categories** and **one consolidation**:

- **SSRF** (formerly A10:2021) has been **rolled into** **A01:2025 Broken Access Control**;
- **A03:2025 Software Supply Chain Failures** extends the former A06:2021 (vulnerable components) to the whole supply chain: dependencies, build systems, distribution;
- **A10:2025 Mishandling of Exceptional Conditions** is **new**: improper error handling, logic that "fails open", abnormal conditions.
- **Security Misconfiguration** moved up from 5th to **2nd** place.

The course rule: **we keep the 2021 numbering as the structure** (you see it on the platform and in the session titles) and **add the 2025 note** wherever a category moved. In your reports you can write both, for example `A05:2021 / A02:2025 Security Misconfiguration`.

| OWASP Top 10 2021 (course structure) | OWASP Top 10 2025 | What changed | Course session |
|---|---|---|---|
| A01 Broken Access Control | A01 Broken Access Control | Stays #1; **now also includes SSRF** | S4 (+ SSRF in S7) |
| A02 Cryptographic Failures | A04 Cryptographic Failures | Down two places | S7 |
| A03 Injection (including XSS) | A05 Injection | Down two places; XSS stays here | S5, S6 |
| A04 Insecure Design | A06 Insecure Design | Down two places | S1, S7 |
| A05 Security Misconfiguration | **A02** Security Misconfiguration | **Up from 5 to 2** | S2 |
| A06 Vulnerable and Outdated Components | **A03 Software Supply Chain Failures** | **Extended** to the whole supply chain | S8 |
| A07 Identification and Authentication Failures | A07 Authentication Failures | Same place, shorter name | S3 |
| A08 Software and Data Integrity Failures | A08 Software or Data Integrity Failures | Same place | S8 |
| A09 Security Logging and Monitoring Failures | A09 Security Logging and **Alerting** Failures | Same place; emphasis on alerting | S8 |
| A10 Server-Side Request Forgery (SSRF) | *(rolled into A01:2025)* | Consolidated into Broken Access Control | S7 |
| – | **A10 Mishandling of Exceptional Conditions** | **New category** | S2 (errors), S7 |

![Fig. 4 — OWASP Top 10 mapping: 2021 → 2025](/images/sessions/security-testing-owasp/sec_s1_en/fig04_owasp_2021_2025.png)
<span class="image-caption">**Fig. 4** — OWASP Top 10 mapping: 2021 → 2025:</span>

- Each line links a 2021 category (left) to its place in 2025 (right).
- The **orange** lines mark the big changes: Misconfiguration moves to 2nd place, Vulnerable Components becomes Software Supply Chain Failures, SSRF moves into A01.
- The green box at the bottom right is the only category without a 2021 counterpart: **A10:2025 Mishandling of Exceptional Conditions**.
- **Takeaway:** the content of the categories changed little; their order and the boundaries between them changed. What you learn on the 2021 structure stays valid for 2025.

> 💡 Did you know? The 2025 edition analysed data on more than 2.8 million applications and 589 CWEs, compared with almost 400 in 2021. Eight categories were chosen from the data and two were promoted by the community through a survey, because data always looks into the past: a new problem shows up in the data only after tools learn to detect it automatically.

### 2.3 OWASP API Security Top 10 2023

FinPulse, like most modern applications, is mostly an **API**: the web interface just calls JSON endpoints. For APIs, OWASP publishes a separate list, the **OWASP API Security Top 10**, current edition **2023**. You will meet it often, especially in the sessions on access (S4) and business logic (S7):

| ID | Category (API Top 10 2023) | In short, for QA | Session |
|---|---|---|---|
| API1 | Broken Object Level Authorization (BOLA) | You change an object's id and get someone else's object | S4 |
| API2 | Broken Authentication | Weak login, tokens, password reset | S3 |
| API3 | Broken Object Property Level Authorization | You see or change **fields** you have no right to (over-fetching, mass assignment) | S4, S7 |
| API4 | Unrestricted Resource Consumption | No limits on requests, size, cost | S3, S6 |
| API5 | Broken Function Level Authorization (BFLA) | A low role calls an admin **function** | S4 |
| API6 | Unrestricted Access to Sensitive Business Flows | A business flow abused automatically (coupons, bookings) | S7 |
| API7 | Server Side Request Forgery | The server makes requests to addresses chosen by the attacker | S7 |
| API8 | Security Misconfiguration | Headers, CORS, errors, debug routes | S2 |
| API9 | Improper Inventory Management | Old API versions and forgotten endpoints | S1, S2 |
| API10 | Unsafe Consumption of APIs | Blind trust in third-party API responses | S7 |

API9 is directly linked to this session: **you can't test an endpoint you don't know exists**. The Attack Surface Matrix in Chapter 8 is also an API inventory.

### 2.4 ASVS 5.0: the verifiable requirements

**ASVS** (*Application Security Verification Standard*) is the complete list of **verifiable security requirements** for an application. The current version is **ASVS 5.0.0**, published by OWASP in May 2025 (it replaces 4.0.3). For QA, ASVS is the closest thing to a security specification: every requirement can become a test case.

- ASVS has **three levels**: **L1** (the minimum for any application), **L2** (applications handling sensitive data, recommended for most business applications, so also for FinPulse) and **L3** (critical applications: banks, healthcare, infrastructure).
- Requirements are grouped in **chapters** (in 5.0, for example *Authentication*, *Session Management*, *Authorization*, *Web Frontend Security*, *API and Web Service*, *Configuration*, *Security Logging and Error Handling*, *File Handling*, *Cryptography*).
- In the course I cite ASVS at **chapter** level. When you write test cases for your real project, go down to the exact requirement (its id has the form `V<chapter>.<section>.<requirement>`) in the official document at `asvs.owasp.org`.

### 2.5 WSTG: how to test, step by step

**WSTG** (*Web Security Testing Guide*) answers the question "**how** do I test this?". Each test has a stable id of the form `WSTG-<CATEGORY>-<NN>`, which we put in every test matrix of the course. The stable version is **WSTG v4.2**. The categories you will meet:

| WSTG prefix | Category | Examples of tests in the course |
|---|---|---|
| `WSTG-INFO` | Information Gathering | INFO-06 identify entry points, INFO-10 map the architecture (S1), INFO-02 fingerprinting (S2) |
| `WSTG-CONF` | Configuration and Deployment Management | CONF-05 admin interfaces, CONF-07 HSTS, CONF-12 CSP (S2) |
| `WSTG-IDNT` / `WSTG-ATHN` | Identity / Authentication | user enumeration, account lockout (S3) |
| `WSTG-ATHZ` | Authorization | ATHZ-02 bypassing the authorisation schema, ATHZ-04 IDOR (S4) |
| `WSTG-SESS` | Session Management | cookie attributes, logout, CSRF (S3, S6) |
| `WSTG-INPV` | Input Validation | XSS, SQLi, NoSQLi, command injection, SSRF (S5–S7) |
| `WSTG-ERRH` | Error Handling | ERRH-01 error handling, ERRH-02 stack traces (S2) |
| `WSTG-BUSL` | Business Logic | flow manipulation, race conditions, upload (S6, S7) |
| `WSTG-CLNT` | Client-side | DOM XSS, CORS (CLNT-07), clickjacking (CLNT-09) (S2, S6) |

![Fig. 5 — Security traceability: from risk to test to report](/images/sessions/security-testing-owasp/sec_s1_en/fig05_traceability.png)
<span class="image-caption">**Fig. 5** — Security traceability: from risk to test to report:</span>

- **OWASP Top 10 / API Top 10** tell you **which risks** matter (the category).
- **CWE** names the exact **weakness** within the category.
- **ASVS** gives you the **requirement** the application must meet (what "correct" means).
- **WSTG** gives you the **test procedure** (how you verify).
- **CVSS 4.0** gives the **severity** of the bug found, and the QualiAdept report ties everything into a single document.
- **Takeaway:** a good security test case always has at least one OWASP category, one CWE and one WSTG id. You will find them in every matrix of the course.

::: warning 🕵️ Tester's Eye: Traceability wins the discussion
When you report "I found a security problem", you often hear "is it really a problem, or just theoretical?". A report with `A01:2021 / API1:2023 / CWE-639 / WSTG-ATHZ-04 / CVSS 4.0 7.1 High`, with the exact request and response, leaves no room for interpretation: the category is recognised by the industry, the test procedure is public, and the score can be recomputed by anyone. Use traceability to move the discussion from "whether" to "when do we fix it".
:::

::: info 🧪 Reflection exercise
Pick three real bugs you reported (or saw in the team's backlog). For each, try to find the OWASP Top 10 category (2021 and 2025), a fitting CWE and a WSTG id. Which one was the hardest, and why?
:::

## Chapter 3: FinPulse – Your Security Lab 🏦

::: info 🧠 Perspective
In the Python course you tested the hapifyMe API, and in the Java/Kotlin course you automated OrangeHRM. There you were not allowed to "break" anything: those were public demo applications used by thousands of people. For security we need something else: an application that is **yours**, that runs on your laptop, has **deliberate** vulnerabilities and can be fixed with a single switch. That is FinPulse.
:::

### 3.1 The story: a multi-tenant B2B SaaS for financial analytics

**FinPulse** is an imaginary SaaS (*Software as a Service*) portal used by several client companies for financial reports, invoices, transactions, orders and an internal wallet. Each client company is a **tenant**: its data lives in the same application and the same database as everyone else's, separated only **logically**, by a `tenantId` field. This architecture, called **multi-tenant**, is very widespread (CRMs, ERPs, invoicing platforms) and has a specific risk: if a single query forgets the tenant filter, one company sees another's data.

The lab has two tenants:

- **Org Alpha SRL** (`t-alpha`): the main client, with three users (an analyst, an administrator and a viewer);
- **Org Beta SA** (`t-beta`): a second client, with one analyst. Its role in the course is simple: **Bob may not see anything from Org Alpha**, and Alice may not see anything from Org Beta.

The roles are hierarchical: **viewer** (read only) < **analyst** (creates reports, comments, exports) < **admin** (manages the organisation's users).

### 3.2 The 4 test accounts

Throughout the course you use the same four accounts. Keep the table handy: almost every security test needs **at least two** accounts (for example, one that owns an object and one that tries to access it).

| Course alias | Id | Email | Password | Tenant | Role |
|---|---|---|---|---|---|
| `tenantA_user` | 1001 | `alice@alpha.finpulse.test` | `Alpha#2026` | `t-alpha` (Org Alpha SRL) | analyst |
| `admin_user` | 1002 | `admin@alpha.finpulse.test` | `Admin#2026` | `t-alpha` | admin |
| `viewer_user` | 1003 | `vera@alpha.finpulse.test` | `Viewer#2026` | `t-alpha` | viewer |
| `tenantB_user` | 2001 | `bob@beta.finpulse.test` | `Beta#2026` | `t-beta` (Org Beta SA) | analyst |

A few seed facts you will meet again: reports have **sequential** ids starting at `1043401` (1043401, 1043403 and 1043405 belong to Org Alpha, 1043402, 1043404 and 1043406 to Org Beta; 1043402, 1043404 and 1043405 are confidential), invoices have **UUID** ids, and every user has **100.00 EUR** in the wallet.

> 💡 Did you know? The `.test` domain in the email addresses is **reserved** by RFC 2606 for testing and documentation: nobody can register it, so an email sent "by mistake" to `alice@alpha.finpulse.test` never reaches a real person. Use reserved domains (`.test`, `.example`, `example.com`) in the test data of your own projects too.

### 3.3 The architecture: what runs where

On a real company's architecture slides, FinPulse would look like the left side of the figure below: browser, API gateway, several microservices, PostgreSQL and MongoDB, file storage, external services. In the lab everything is compressed into **a single Node.js (Express) application** running locally, with the same routes and the same kinds of data, so you can start everything with one command.

![Fig. 6 — The FinPulse architecture: the "production" model and the local lab](/images/sessions/security-testing-owasp/sec_s1_en/fig06_finpulse_architecture.png)
<span class="image-caption">**Fig. 6** — The FinPulse architecture: the "production" model and the local lab:</span>

- The **clients** (the browser with the web UI, Postman, curl, Playwright scripts) talk to the API over HTTP, at `http://localhost:3000`.
- The **API** has the base path `/api/v1` and separate modules: authentication (`/auth`), reports, invoices, orders, transactions, customers, profile, upload, wallet, coupons, webhooks, administration.
- The **data** lives in memory and is rebuilt at every start from `lab/seed/seed.json`: an SQL database (sql.js, SQLite-compatible) for transactions and a MongoDB-style collection (mingo) for customers.
- The **operational routes** (`/metrics`, `/actuator/*`, `/graphql`, `/.env`) exist on purpose, so you can audit them in Session 2.
- The **lab routes** (`/__lab/*`) exist only for the course: mode information, data reset, a fake mailbox, a fake cloud metadata service for SSRF. They don't exist in any real application.
- **Takeaway:** the architecture is simplified, but the **trust boundaries** are the same as in production. That is what matters for threat modeling.

### 3.4 Two modes: vulnerable and secure

Every vulnerability in the course is implemented **twice**, behind the same route: once wrong (the way it often appears in real applications) and once right (the fix we learn). The switch is the `FINPULSE_MODE` environment variable:

- `FINPULSE_MODE=vulnerable` (default): the mode in which you **find** the bugs;
- `FINPULSE_MODE=secure`: the mode in which you **verify the fix** (*retest*) and in which the regression tests must pass.

Every HTTP response carries the header `X-FinPulse-Mode: vulnerable` or `secure`, and the web UI shows a **red "VULNERABLE"** or **green "SECURE"** banner. Before any test, check the mode: a screenshot or a report made "in the wrong mode" is the most common mix-up in the first sessions.

![Fig. 7 — Same route, two behaviours: vulnerable mode and secure mode](/images/sessions/security-testing-owasp/sec_s1_en/fig07_modes.png)
<span class="image-caption">**Fig. 7** — Same route, two behaviours: vulnerable mode and secure mode:</span>

- The request is **identical** in both modes: same method, same route, same body.
- In **vulnerable** mode the server makes the typical mistake (for example, it doesn't check the role and returns `200` with the data).
- In **secure** mode the same request gets the correct response (for example, `403 Insufficient permissions`).
- This lets you write a test **once** and run it in both modes: in vulnerable mode it must "find" the bug, in secure mode it must pass.
- **Takeaway:** in every lab of the course you will see three steps: the request, the response in vulnerable mode, the same response in secure mode, plus the explanation of the fix.

### 3.5 Installing and starting the lab

You need **Node.js 22 LTS** (from `nodejs.org`) or **Docker Desktop** (or Docker Engine on Linux), plus `curl` (included in Windows 10/11, macOS and Linux) and, optionally, `jq` to display JSON. The lab uses only pure JavaScript dependencies, so `npm ci` works on Windows, macOS and Linux **without** native build tools.

**Option A: Node.js.** Unzip `QA_SEC_Laborator_FinPulse.zip` (or clone the course repository) and run from the `lab/` folder:

```bash
cd qualiadept-security-testing-owasp/lab
npm ci                          # installs exactly the versions in package-lock.json
npm start                       # http://localhost:3000, vulnerable mode (default)
```

On start-up, the server tells you which address it listens on and which mode it runs in (the real CI output, [run 48085329303 on GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303)):

```text
FinPulse 1.0.0 listening on http://127.0.0.1:3000 (bind 127.0.0.1) – mode:
VULNERABLE
WARNING: deliberately vulnerable – run only on localhost / in an isolated lab.
```

`bind 127.0.0.1` means the server accepts connections **only from your own laptop**, not from the local network. This is the default; you can change it only explicitly (the `HOST` variable or the `--host` option), which you must not do in this course.

For secure mode, stop the server (`Ctrl+C`) and start it with the environment variable set:

```bash
FINPULSE_MODE=secure npm start              # Linux / macOS (bash, zsh)
$env:FINPULSE_MODE="secure"; npm start      # Windows PowerShell
npm run reset                               # restores the data to the seed state
```

For retesting it is even handier to run **both modes in parallel**, in two terminals: `npm run start:vuln` starts vulnerable mode on port `3000` and `npm run start:secure` starts secure mode on port `3001`.

**Option B: Docker Compose.** From the `lab/` folder, a single command starts both modes side by side, with the ports bound to `127.0.0.1` only:

```bash
cd qualiadept-security-testing-owasp/lab
docker compose up               # finpulse-vuln on :3000 and finpulse-secure on :3001
```

Whichever option you choose, the course convention is the same: **port `3000` = vulnerable**, **port `3001` = secure** (or port `3000` after restarting with `FINPULSE_MODE=secure`). The requests in the course are written for `http://localhost:3000`. To retest, just change the port.

> 💡 Did you know? `npm ci` (*clean install*) is the right choice for labs and CI: it deletes `node_modules`, installs **exactly** what `package-lock.json` says and fails if the files don't match. `npm install` may update the lockfile, so two colleagues could run different versions of the same dependencies. In Session 8 you will see why this also matters for security (the supply chain, A06:2021 / A03:2025).

::: info 🧪 FinPulse Lab: first contact with the application
**Step 1 – check what is running and in which mode.** The lab route `/__lab/info` tells you the version and the mode, and the `X-FinPulse-Mode` header appears on every response:

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/info"
{"app":"FinPulse","version":"1.0.0","mode":"vulnerable"}
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -i "x-finpulse-mode"
X-FinPulse-Mode: vulnerable
```

The same script, run with `FINPULSE_MODE=secure`:

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/info"
{"app":"FinPulse","version":"1.0.0","mode":"secure"}
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -i "x-finpulse-mode"
X-FinPulse-Mode: secure
```

**Step 2 – log in with all 4 accounts.** The login route takes an email and password in JSON and returns a **JWT** (*JSON Web Token*) plus the user's data. The `jq '.user'` command shows only the `user` object, and the loop shortens each response to the fields we care about:

```console
qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | jq '.user'
{
  "id": 1001,
  "email": "alice@alpha.finpulse.test",
  "role": "analyst",
  "tenantId": "t-alpha",
  "displayName": "Alice Popescu"
}

qa@finpulse-lab:~$ for acc in 'alice@alpha.finpulse.test:Alpha#2026' \
  'admin@alpha.finpulse.test:Admin#2026' 'vera@alpha.finpulse.test:Viewer#2026' \
  'bob@beta.finpulse.test:Beta#2026'; do curl -s -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"${acc%%:*}\",\"password\":\"${acc#*:}\"}" | jq -c \
  '.user | {id, email, role, tenantId}'; done
{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst",
"tenantId":"t-alpha"}
{"id":1002,"email":"admin@alpha.finpulse.test","role":"admin",
"tenantId":"t-alpha"}
{"id":1003,"email":"vera@alpha.finpulse.test","role":"viewer",
"tenantId":"t-alpha"}
{"id":2001,"email":"bob@beta.finpulse.test","role":"analyst","tenantId":"t-beta"}
```

- The token (the `token` field, filtered out here) is then sent with every API request in the `Authorization: Bearer <token>` header. The web UI uses the `fp_session` cookie instead, set at login.
- The token expires after **15 minutes**. If a test "works, then stops working", first check whether you have an expired token.
- In Session 3 we will take the token apart (header, claims, signature) and see why vulnerable mode trusts it more than it should.

**Step 3 – try the API without a token, then with a token.** The first security test of any API is the simplest: a request without credentials must be rejected with `401`. Then the same request, with Alice's token, returns only Org Alpha's reports:

```console
qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports" | sed -n \
  "1p;/^[Xx]-[Ff]in[Pp]ulse-[Mm]ode/p;\$p"
HTTP/1.1 401 Unauthorized
X-FinPulse-Mode: vulnerable
{"error":"unauthorized","message":"Authentication required"}
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '[(.items? // .)[] | {id, title, tenantId}] | .[:3]'
[{"id":1043401,"title":"Cash-flow Q3 2026 – Org Alpha","tenantId":"t-alpha"},
{"id":1043403,"title":"Furnizori restanți – noiembrie 2026","tenantId":"t-alpha"},
{"id":1043405,"title":"Board pack Org Alpha – confidențial","tenantId":"t-alpha"}]
```

The report titles are Romanian seed data: "Cash-flow Q3 2026 – Org Alpha", "Furnizori restanți – noiembrie 2026" [Overdue suppliers – November 2026], "Board pack Org Alpha – confidențial" [Org Alpha board pack – confidential].

- `401 Unauthorized` means "I don't know who you are" (authentication is missing). `403 Forbidden` means "I know who you are, but you're not allowed". Mixing them up is common in reports; use them correctly.
- The list returns only objects with `tenantId: t-alpha`: for Alice (analyst), the list is correct in both modes and also includes the confidential report `1043405`, which her role is allowed to see.
- The access problems appear on the **individual object** (`/reports/:id`, Session 4) and, for the viewer role, even on the list: in vulnerable mode, Vera sees the title and amount of the confidential report `1043405` in the list, although its detail answers her with `403`. This is bug **FP-SEC-408** from Session 4, found, reported and fixed in secure mode (retest passed in CI).
:::

::: danger ⚖️ Authorised environments only
In both options, the lab listens on `127.0.0.1` only: `npm start` binds the server to this address by default (`bind 127.0.0.1` in the start-up message), and Docker Compose also publishes the container ports on `127.0.0.1` only. Don't change this setting (`HOST=0.0.0.0` or `--host`) to open the lab from your phone or a colleague's laptop: from that moment on, anyone on the same network (café, hotel, conference) could use a deliberately vulnerable application.

The routes that in vulnerable mode would "go out" to the network (webhooks, link previews) are wired to an **internal resolver** that never makes a real request outside the laptop, and the "shell" in the command injection exercises is **simulated**: it doesn't execute any real command. Don't port-forward and don't expose the lab to the network: a deliberately vulnerable application has no business outside your laptop.
:::

::: warning 🕵️ Tester's Eye: Prepare your "kit" in Postman and in the terminal
Before Session 2, create in Postman (the free plan is enough) a **FinPulse collection** with an **environment** `finpulse-local` that has the variables `baseUrl = http://localhost:3000`, `tokenAlice`, `tokenBob`, `tokenVera`, `tokenAdmin`. Add a login request for each account, with a small script in the *Scripts → Post-response* tab that saves the token: `pm.environment.set("tokenAlice", pm.response.json().token);`. In the terminal, keep the `login` helper from `examples/_lib.sh`. You will save dozens of minutes in every session.
:::

### 3.6 OWASP Juice Shop: a second training ground

Besides FinPulse, you can practise at any time on **OWASP Juice Shop**, the best-known deliberately vulnerable application (a modern online shop with more than 100 challenges). It starts locally in a container:

```bash
docker run --rm -p 127.0.0.1:3002:3000 bkimminich/juice-shop
```

The command binds the container to `127.0.0.1` only (not to all interfaces) and exposes it on port `3002`, so it doesn't clash with FinPulse. Juice Shop is good for free practice. All the examples and tests in the course, however, use FinPulse, because there we control the data and can compare the two modes.

## Chapter 4: Ethics and the Rules of Engagement ⚖️

::: info 🧠 Perspective
The techniques in this course are the same ones real attackers use. The difference between a security engineer and an attacker is not in the tools but in **authorisation**: the tester has the system owner's written consent, works within an agreed scope and reports what they find. Without consent, even an "innocent check" can be a crime. This chapter is not a formality: it is the first thing you check in every project.
:::

### 4.1 The 6 course rules

1. **You test only systems you own or for which you have explicit written consent.** In the course: local FinPulse and local Juice Shop. At work: only the environments included in the testing agreement (usually the dedicated staging), never production without separate approval.
2. **You use detection payloads that are non-destructive.** An apostrophe `'` that produces an SQL error demonstrates injection just as well as a `DROP TABLE`, without destroying anything. You don't run DoS floods, you don't delete data, you don't modify other users' data except in the lab.
3. **You work with test accounts, not real accounts.** The 4 FinPulse accounts cover all the scenarios in the course. At work, ask for dedicated test accounts for each role and for at least two tenants.
4. **The data you find stays confidential.** If a test exposes data (even fake, as in the lab), you don't copy it outside the test environment, you don't put it in public screenshots, and you mask it in reports (`DB_PASSWORD=***`).
5. **You stop and report immediately** when you find something serious (access to real data, production credentials), instead of "going further to see how deep it goes".
6. **You report responsibly.** Through the agreed channel (Jira, the security team, the *bug bounty* programme or the *Vulnerability Disclosure Program*), with the reproduction steps, and you publish nothing before the fix.

### 4.2 Rules of Engagement at work

When you test security in a real project, ask for (or write together with the security team) a short **Rules of Engagement** document. A minimal template:

| Field | What it says | FinPulse example |
|---|---|---|
| Scope | Which applications, domains, APIs and environments are included | `staging.finpulse.example`, `/api/v1/**`, the web UI |
| Out of scope | What you may **not** touch | production, third-party payment systems, the corporate SSO |
| Time windows | When you may test | Mon–Fri, 09:00–17:00, not during demos |
| Allowed test types | Manual, automated scanners, intensity | ZAP baseline yes, ZAP active scan only on staging, no DoS |
| Accounts | Which test accounts you use | 2 tenants × 3 roles, created for the purpose |
| Data | How you handle the data you find | synthetic only; any real data → stop and report |
| Contacts | Whom you notify and how | Security Champion, the `#sec-incidents` channel |
| Approval | Who signed and when | Engineering Manager + CISO, date |

![Fig. 8 — Before any payload: the rules-of-engagement decision tree](/images/sessions/security-testing-owasp/sec_s1_en/fig08_rules_of_engagement.png)
<span class="image-caption">**Fig. 8** — Before any payload: the rules-of-engagement decision tree:</span>

- **Question 1:** is the system within the scope of the written agreement? If not, you stop. There is no such thing as "just a quick check".
- **Question 2:** is the payload non-destructive? If it could delete or modify other people's data or bring the service down, you replace it with a detection payload.
- **Question 3:** are you using test accounts? If you need real data, ask for approval.
- **Question 4:** did you find something serious? You stop, document and report through the agreed channel.
- **Takeaway:** four questions, ten seconds, before every test. After a few weeks they become a reflex.

### 4.3 The legal framework, in brief

Unauthorised access to a computer system is a crime in almost every country. In **Romania**, the Criminal Code (art. 360) criminalises illegal access to a computer system, and in the **European Union** Directive 2013/40/EU on attacks against information systems requires member states to punish illegal access, illegal system or data interference and illegal interception. Other well-known examples: the *Computer Misuse Act 1990* in the United Kingdom and the *Computer Fraud and Abuse Act* (CFAA) in the US.

What this means in practice for QA:

- "I didn't break anything" is **not** a defence. Unauthorised access in itself can be a criminal offence, even without damage.
- "It was an obvious vulnerability" is **not** an authorisation. An unlocked door doesn't give you the right to walk in.
- The consent must be **written** and given by someone entitled to give it (the system owner, not a colleague from another team).

> 💡 Did you know? Many companies publish a `/.well-known/security.txt` file (standardised by **RFC 9116**, 2022) that tells you how to report a vulnerability to them: contact address, disclosure policy, accepted languages. If you accidentally notice something suspicious on a real website, that is the right channel, **without** trying to confirm the problem. This chapter is not legal advice; for concrete situations, ask your company's legal department or security team.

### 4.4 Responsible disclosure and bug bounty programmes

**Responsible disclosure** (*coordinated disclosure*) means you notify the system owner privately, give them a reasonable time to fix (the industry often uses a 90-day horizon) and publish details only after the fix or by mutual agreement. **Bug bounty programmes** (HackerOne, Bugcrowd, Intigriti and others) are public rules of engagement: the company says exactly what you may test and pays for valid vulnerabilities. Even there, leaving the scope or accessing other users' data beyond the minimum needed can void the legal protection.

::: tip 💡 QualiAdept Analogy: "The locksmith with an authorisation"
A locksmith can open almost any door. When you call him, to your own door, with your ID in hand, he is a professional helping you. The same locksmith, with the same tools, at your neighbour's door, without being called, is a burglar. The difference is not in the keys in his kit but in **who called him** and **to which door**. In security, "who called you" is the written consent, and "the door" is the scope.
:::

![Photo 4 — A set of lock-picking tools](/images/sessions/security-testing-owasp/photos/sec_s1_lockpick.jpg)
<span class="image-caption">**Photo 4** — A set of lock picks. The tools are the same for the professional and for the burglar; what sets them apart is the authorisation. Source: Sohc4, Wikimedia Commons, licence public domain ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lockpicking_Pickset.jpg)).</span>

::: info 🧪 Reflection exercise
A colleague tells you: "I noticed that a supplier's application we use has sequential ids in the URL. Let's try two or three ids to see if it works, so we can tell them exactly what to fix." What do you answer? Which concrete steps do you propose instead, so the problem still reaches the supplier?
:::

## Chapter 5: Trust Boundaries and Data Flow Diagrams (DFD) 🧱

::: info 🧠 Perspective
In the Manual Testing course you drew state diagrams and process flows to find test cases. The data flow diagram (DFD) is a close relative: it doesn't show which **steps** the user takes, but where the **data flows** and, above all, where it passes from a zone we trust into one we don't. Almost all the vulnerabilities in this course appear exactly on those lines.
:::

### 5.1 What a trust boundary is

A **trust boundary** is the place where data or commands pass from a zone with one level of trust into a zone with another. The most important one is the boundary between **client** and **server**: everything that comes from the browser, the mobile app, Postman, curl or an external webhook is controlled by someone outside the server and can be modified in any way.

The golden rule of trust boundaries: **at every crossing, the receiving side re-authenticates, re-authorises and re-validates**.

- **Re-authenticate:** who is sending the request? Is the token valid, not revoked, not expired, correctly signed?
- **Re-authorise:** is this user, with this role, in this tenant, allowed to perform **this** action on **this** object?
- **Re-validate:** does the data have the allowed type, format, length and values? Are extra fields rejected?

![Photo 5 — The walls of the Carcassonne citadel](/images/sessions/security-testing-owasp/photos/sec_s1_carcassonne.jpg)
<span class="image-caption">**Photo 5** — The walls of the Carcassonne citadel (France). Every gate in a wall is a trust boundary: whoever passes is checked again, even if they have already passed the outer wall. It is the idea of *defence in depth* that you also apply to APIs. Source: Krzysztof Golik, Wikimedia Commons, licence CC BY-SA 4.0 ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ramparts_of_the_historic_fortified_city_of_Carcassone_05.jpg)).</span>

![Fig. 9 — The main trust boundary and what crosses it](/images/sessions/security-testing-owasp/sec_s1_en/fig09_trust_boundary.png)
<span class="image-caption">**Fig. 9** — The main trust boundary and what crosses it:</span>

- On the left, the **uncontrolled zone**: the browser, the mobile app, curl, Postman, a script, an external service sending webhooks.
- The dotted red line is the **trust boundary**. Everything that crosses it (URL parameters, the query string, the JSON body, headers, cookies, uploaded files, the JWT) can be modified by the client.
- On the right, the **controlled zone**: the API, the backend services, the database, the file storage.
- Validation in the web UI (required fields, hidden buttons, drop-down lists) is **convenience for the user**, not security: it can be bypassed in seconds.
- **Takeaway:** when you test, send requests directly to the API (curl, Postman, Playwright `request`), not only through the UI. The UI is just one of the clients.

### 5.2 "Five seconds in DevTools": why UI validation doesn't count

Do this exercise once and you will never again trust validation done only in the browser:

1. Open `http://localhost:3000`, log in as Vera (viewer) and open DevTools (`F12`) → the **Network** tab.
2. Do any action in the UI, for example open the list of reports.
3. Right-click the `reports` request → **Copy → Copy as cURL (bash)** (in Chrome/Edge; Firefox has the same option).
4. Paste the command into the terminal, change the URL to `/api/v1/admin/users` and run it.

Vera's interface has no button for the user list, but the API doesn't know that: it only sees an HTTP request with a valid token. What it answers depends exclusively on the server-side checks. In Firefox you can do the same directly in the browser with **Edit and Resend**; in Chrome/Edge, from the DevTools console, with `fetch()`. The real result of this test is in Chapter 8.

### 5.3 The elements of a DFD

A threat-modeling DFD uses only five symbols. It pays to stick to them, so any colleague can read your diagram:

| Symbol | Element | FinPulse examples | The security question |
|---|---|---|---|
| Rectangle | **External entity** | the user in the browser, the payment processor, the server receiving webhooks | Who is it? How do we authenticate it? |
| Circle / rounded rectangle | **Process** | the Node API, the export module, the report worker | What does it validate? Which privileges does it have? |
| Two parallel lines | **Data store** | the SQL database, the customer collection, the upload folder, the logs | Who reads and who writes? Which sensitive data does it hold? |
| Arrow | **Data flow** | the HTTPS login request, the SQL query, the webhook request | Which data flows? Is it encrypted? Can it be modified? |
| Dotted line | **Trust boundary** | Internet ↔ API, API ↔ database, tenant A ↔ tenant B | What do we check at the crossing? |

### 5.4 The FinPulse DFD with its trust boundaries

![Fig. 10 — FinPulse DFD (level 1) with numbered trust boundaries](/images/sessions/security-testing-owasp/sec_s1_en/fig10_dfd_finpulse.png)
<span class="image-caption">**Fig. 10** — FinPulse DFD (level 1) with numbered trust boundaries:</span>

- **TB1 – Internet ↔ API.** The main boundary: every request from the browser, mobile, Postman or curl. Authentication, authorisation and validation are checked here. Sessions 2–6.
- **TB2 – API ↔ data stores.** Data that goes from the request into SQL queries, Mongo filters or file paths must already be validated and **parameterised**. The injections in Session 5 pass exactly here.
- **TB3 – API ↔ external services (outbound).** Webhooks and link previews make requests **from the server** to addresses that, in vulnerable mode, the user chooses. This is where SSRF appears (Session 7).
- **TB4 – Third-party inputs (incoming webhooks).** The payment processor's notifications are external input too: their signature is checked and replays are prevented.
- **TB5 – Tenant Alpha ↔ Tenant Beta.** A **logical** boundary, inside the same database: every query must be filtered by `tenantId`. It doesn't show on any network diagram, but it is the most frequently violated boundary in SaaS applications (Session 4).
- **TB6 – Regular role ↔ admin role.** Also a logical boundary: administration functions must be protected on the server, not just hidden in the UI.
- **Takeaway:** a good DFD has few boxes and **all** the boundaries. If you can't say what is checked at a boundary, you have found your first test case.

### 5.5 What crosses the boundaries: the inventory of inputs

For every flow that crosses a boundary, write down **all** the channels through which the client can send data. Most testers look only at the form fields and miss the rest:

![Fig. 11 — The input channels of an HTTP request](/images/sessions/security-testing-owasp/sec_s1_en/fig11_input_channels.png)
<span class="image-caption">**Fig. 11** — The input channels of an HTTP request:</span>

- **The request line:** the method (`GET`, `POST`, `PATCH`, `DELETE`, but also `OPTIONS`, `TRACE`), the path (`/reports/1043401`) and the query string (`?sort=amount&order=desc`).
- **The headers:** `Authorization`, `Cookie`, `Origin`, `Content-Type`, `X-Forwarded-For`, `Host`, the application's own headers. All of them can be forged by the client.
- **The body:** JSON (including fields the UI never sends, like `role` or `tenantId`), forms, `multipart/form-data` with files, XML, GraphQL.
- **The tokens:** the JWT and the cookies are **client data** until the signature is checked, and the claims inside them must not be taken at face value.
- **Indirect channels:** imported files (CSV), URLs the server fetches, data received from third-party APIs.
- **Takeaway:** in the Attack Surface Matrix (Chapter 8), the "Input channel" column must cover all of them.

::: warning 🕵️ Tester's Eye: Headers are input too
A classic bug: the application uses the `X-Forwarded-For` header to find the client's IP for login rate limiting. If the server is not behind a trusted proxy that rewrites this header, anyone can send `X-Forwarded-For: 1.2.3.4`, then `1.2.3.5` and so on, bypassing the limit. When you see a security rule based on a header, ask: "who sets this header, and can the client change it?". You will test exactly this scenario in Session 3.
:::

::: info 🧪 Reflection exercise
Draw on paper the DFD of a feature you are testing now at work (at most six boxes). Mark the trust boundaries with dotted lines. For each boundary, write one sentence: "at the crossing we check …". At which boundary could you not complete the sentence?
:::

## Chapter 6: STRIDE-lite in Refinement Sessions 🎯

::: info 🧠 Perspective
You have a DFD and you know where the boundaries are. The next question is "what can go wrong?". Without a method, the answers depend on each person's experience and imagination. **STRIDE** is a simple six-letter checklist that forces you to look at every element from six angles. The "lite" variant we use in the course fits into 10 minutes of refinement.
:::

### 6.1 Where STRIDE comes from

STRIDE was proposed in 1999 at Microsoft by **Loren Kohnfelder** and **Praerit Garg**, as a way to enumerate threats for the company's products. It became widely known through the book *Threat Modeling: Designing for Security* (2014) by **Adam Shostack**, who also popularised the **four questions** of threat modeling, used today in almost every team:

1. **What are we working on?** (the DFD, the user story)
2. **What can go wrong?** (STRIDE, abuse cases)
3. **What are we going to do about it?** (controls, acceptance criteria, tests)
4. **Did we do a good enough job?** (retest, automated regression, retrospective)

> 💡 Did you know? In 2020, a group of practitioners (Adam Shostack among them) published the **Threat Modeling Manifesto**, with a central idea that fits QA perfectly: threat modeling is not a document produced once, but a **repeated activity**, done by the team, as early as possible and whenever the design changes.

Another old and useful technique comes from the cryptographer **Bruce Schneier**, who popularised **attack trees** in 1999: the attacker's goal is the root ("I read another tenant's reports") and the branches are the alternative paths to reach it (I change the id, I reuse an old token, I exploit an export). An attack tree and STRIDE complement each other: STRIDE finds the threats, the tree shows the paths.

![Photo 6 — Bruce Schneier](/images/sessions/security-testing-owasp/photos/sec_s1_schneier.jpg)
<span class="image-caption">**Photo 6** — Bruce Schneier, cryptographer and author, at the linux.conf.au 2008 conference. His attack trees (1999) are still a basic threat-modeling technique today. Source: Daniel, Wikimedia Commons, licence CC BY-SA 2.0 ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bruce_Schneier,_LCA_2008.jpg)).</span>

### 6.2 The six letters, from QA's point of view

Each letter corresponds to a violated security property. For QA, the most useful form is a **practical question** you can test:

| Letter | Threat | Property violated | QA's practical question | OWASP Top 10 2021 (2025) |
|---|---|---|---|---|
| **S** | Spoofing | Authenticity | Can I pose as another user or reuse a token after logout? | A07 (A07) |
| **T** | Tampering | Integrity | Can I change JSON fields (`role`, `tenantId`, `amount`) or inject SQL/JS? | A03, A08 (A05, A08) |
| **R** | Repudiation | Non-repudiation | Are critical admin actions and failed login attempts logged? | A09 (A09) |
| **I** | Information Disclosure | Confidentiality | Do errors expose stack traces, personal data or another tenant's resources? | A01, A02, A05 (A01, A04, A02) |
| **D** | Denial of Service | Availability | Can I send hundreds of login requests without a limit, or a 5 GB file? | A04, A05 (A06, A02) |
| **E** | Elevation of Privilege | Authorisation | Can a viewer call an admin endpoint directly from curl/Postman? | A01 (A01) |

![Fig. 12 — The STRIDE wheel: threats, properties and typical controls](/images/sessions/security-testing-owasp/sec_s1_en/fig12_stride_wheel.png)
<span class="image-caption">**Fig. 12** — The STRIDE wheel: threats, properties and typical controls:</span>

- The inner circle holds the six **threats**, the middle circle the **property** each one violates, and the outer circle the name; the boxes on the right show the typical **control** that prevents it.
- **S ↔ authentication** (strong passwords, MFA, token revocation); **T ↔ validation and integrity** (parameterisation, signatures); **R ↔ audit log**; **I ↔ authorisation and minimisation** (tenant scoping, generic errors); **D ↔ limits** (rate limiting, maximum sizes); **E ↔ server-side authorisation** (role check on every request).
- **Takeaway:** if you know the threat, you know which control to verify. Every abuse case thus becomes a test with a clear expected result.

### 6.3 STRIDE per DFD element

Not all letters apply equally often to every element type. The table below, used in Microsoft practice, helps you not waste time:

| DFD element | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| External entity | ✔ | | ✔ | | | |
| Process | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Data store | | ✔ | ✔ (logs) | ✔ | ✔ | |
| Data flow | | ✔ | | ✔ | ✔ | |

Processes (the API, the services) are exposed to all six threats, which is why you start with them.

### 6.4 The 10-minute ritual in refinement

You don't need a separate threat-modeling meeting for every user story. A short ritual in refinement works for any story that touches one of the trust boundaries:

1. **Minutes 0–2: Where does the data come in?** Identify the endpoints and the boundaries the story touches (use the existing DFD; don't redraw it).
2. **Minutes 2–7: Quick STRIDE.** Ask the six practical questions out loud. Write down only the plausible threats, not every theoretical possibility.
3. **Minutes 7–9: Abuse cases.** Turn every retained threat into a short abuse case (Chapter 7).
4. **Minutes 9–10: Acceptance criteria.** Add 2–4 testable security criteria to the story and label it (for example `security-review`).

::: tip 💡 QualiAdept Analogy: "The pilot's checklist"
Pilots with tens of thousands of flight hours still use a checklist before take-off. Not because they don't know how to fly a plane, but because a short list, gone through every time, catches exactly those trivial things that get forgotten when you are in a hurry or tired. STRIDE is the tester's checklist: six questions, the same order, every time.
:::

::: warning 🕵️ Tester's Eye: Don't look for every threat, look for the plausible ones
The typical mistake at the start is writing 30 theoretical threats for a small story ("but what if the attacker has physical access to the data centre?"). The team gets bored and the list ends up in an unread document. For each letter, ask yourself: "could an ordinary user, with a valid account and DevTools, do this in five minutes?". If yes, write it down. If it takes a nation-state attacker, leave the threat for the pentest.
:::

## Chapter 7: Abuse Cases from FinPulse User Stories 😈

::: info 🧠 Perspective
A *use case* describes what a legitimate user does to reach their goal. An **abuse case** (or *misuse case*) describes what someone does to get something they **shouldn't**: someone else's data, extra privileges, free money, a service that stops. Abuse cases are the bridge between threat modeling and testing: each becomes a negative test case with a precise expected result.
:::

### 7.1 From user story to abuse case to acceptance criterion

![Fig. 13 — From user story to abuse case to testable acceptance criterion](/images/sessions/security-testing-owasp/sec_s1_en/fig13_story_to_abuse.png)
<span class="image-caption">**Fig. 13** — From user story to abuse case to testable acceptance criterion:</span>

- You start from the **user story** ("As an analyst I want to download my organisation's reports").
- **STRIDE** gives you the plausible threats (here E and I: access to another tenant's reports).
- Each threat becomes an **abuse case** phrased as the attacker's story ("As an analyst in Org Beta, I change the id in the URL to read Org Alpha's report").
- The abuse case becomes a testable **acceptance criterion** with the exact expected result (`404 not_found`, no data).
- The criterion becomes an automated **regression test** that runs on every build.
- **Takeaway:** a good abuse case always has a concrete actor, a concrete action and an expected result that can be verified automatically.

### 7.2 Six FinPulse user stories, analysed with STRIDE-lite

Below are FinPulse's main stories, as you would receive them in refinement, with the abuse cases derived from them. The last column shows the course session in which you test them in practice.

| User story | STRIDE letter | Abuse case | Expected result (secure) | Session |
|---|---|---|---|---|
| **US-1** As an analyst, I want to view a report by id | E, I | Bob (Org Beta) requests `GET /reports/1043401` (Org Alpha) | `404 not_found`, no data (we don't confirm existence) | S4 |
| | I | Vera (viewer) requests the confidential report `1043405` in her own tenant | `403 forbidden` | S4 |
| | I | Request with the invalid id `abc` | `400 Invalid report id`, no stack trace | S2 |
| **US-2** As a user, I want to log in and log out | S | I reuse the token after logout | `401 Token revoked` | S3 |
| | I | I try different emails and compare the error messages | the same generic message for a wrong email and a wrong password | S3 |
| | D, S | 50 password attempts per minute for the same account | `429` + `Retry-After` after 5 attempts | S3 |
| **US-3** As a user, I want to update my profile | T, E | I add `"role":"admin"` to the `PATCH /profile` body | `400 Field not allowed: role`, the role stays unchanged | S4 |
| | T | I put `<img src=x onerror=alert(1)>` in `displayName` | the text is displayed literally, not executed | S6 |
| **US-4** As an admin, I want to export the user list | E | Vera (viewer) calls `POST /admin/export` directly | `403 forbidden` | S1, S4 |
| | R | The admin exports the data, then denies it | the event appears in the audit log with actor, target, time, IP | S8 |
| **US-5** As an admin, I want to test a webhook to our URL | T, I | I send `url: http://169.254.169.254/latest/meta-data/` | `400 ssrf_blocked` | S7 |
| **US-6** As a user, I want to withdraw money from the wallet | T | I send 5 withdrawals of 80 EUR in parallel with a balance of 100 | exactly one request succeeds, the others `409 insufficient_funds` | S7 |
| | T | I send `amount: -50` | `400`, balance unchanged | S7 |

Notice that six stories, each with 2–3 functional criteria, produced **13 concrete abuse cases**, each with an exact expected result. That is the security test plan for the whole course.

### 7.3 Acceptance criteria in Gherkin

If your team uses BDD (as you saw in the automation courses), abuse cases are written naturally in Gherkin. Example for US-1 and US-4:

```gherkin
Feature: Report isolation between tenants
  Background:
    Given the FinPulse lab runs in "secure" mode

  Scenario: An analyst from another tenant cannot read the report
    Given I am logged in as "bob@beta.finpulse.test"
    When I request GET /api/v1/reports/1043401
    Then the response status is 404
    And the response body has "error" equal to "not_found"
    And the response body does not contain "Org Alpha"

  Scenario: A viewer cannot export the users
    Given I am logged in as "vera@alpha.finpulse.test"
    When I send POST /api/v1/admin/export
    Then the response status is 403
```

### 7.4 Prioritisation: likelihood × impact

Not all abuse cases weigh the same. For planning, a simple 3 × 3 matrix is enough: **likelihood** (how easy it is, how many users might try) and **impact** (what is lost).

![Fig. 14 — The risk matrix: likelihood × impact for the FinPulse abuse cases](/images/sessions/security-testing-owasp/sec_s1_en/fig14_risk_matrix.png)
<span class="image-caption">**Fig. 14** — The risk matrix: likelihood × impact for the FinPulse abuse cases:</span>

- On the horizontal axis, **likelihood**: low (needs special knowledge), medium, high (anyone with an account and DevTools).
- On the vertical axis, **impact**: low (minor information), medium (one user's data), high (all customers' data, money, admin account takeover).
- Cross-tenant BOLA, BFLA on the export and the wallet race condition end up in the **red** corner: easy to do, high impact. You test them first.
- The stack trace and fingerprinting are **yellow/orange**: easy to find, lower direct impact, but they help the attacker prepare the next step.
- **Takeaway:** the matrix doesn't replace the CVSS score of a found bug; it helps you decide **what to test first** when sprint time is limited.

::: warning 🕵️ Tester's Eye: Business abuse cases, not just technical ones
The most expensive security bugs are not always technical. "I apply the same welcome coupon ten times", "I pay for an order that wasn't approved", "I cancel the subscription but keep access to the paid features" are **business-logic** abuse cases that no scanner finds, because the scanner doesn't know what the product **promises**. For every promise made to the customer ("your data is deleted permanently", "one coupon per account"), write an abuse case that checks whether the promise is kept. You will see in the Bonus chapter how much one such unchecked promise cost.
:::

::: info 🧪 Reflection exercise
Pick a user story from your current sprint. Apply the 10-minute ritual from section 6.4 and write at least three abuse cases, each with the STRIDE letter, the exact expected result and the OWASP category. Which of them would have landed in the red corner of the risk matrix?
:::

## Chapter 8: The Attack Surface Matrix 🗺️

::: info 🧠 Perspective
In Manual Testing you used the traceability matrix to make sure every requirement has at least one test. The **Attack Surface Matrix** does the same for security: it lists **every entry point** of the application, who can use it, what data it receives and which OWASP risks must be checked there. Before testing a release candidate, a complete matrix tells you exactly where to spend your time.
:::

### 8.1 What belongs to the attack surface

The **attack surface** is the sum of all the points through which an actor outside the system can send data or trigger code execution: API routes, web pages, forms, uploads, imports, incoming webhooks, operational routes (`/metrics`, `/actuator`), but also human processes (customer support resetting passwords over the phone, see the Bonus chapter). The larger the surface, the more places there are to check, which is why one of the best fixes is to **reduce** it: debug routes deleted, old API versions switched off, unused features disabled.

### 8.2 Where to find the entry points

A real application doesn't come with a complete list of its routes. You collect them from several sources and compare them:

| Source | What you find | Tool |
|---|---|---|
| The web UI | The routes the pages use, in the normal order of use | DevTools → Network (`Fetch/XHR` filter), ZAP or Burp as a proxy |
| The JavaScript bundle | Routes the UI **can** call, including for other roles | DevTools → Sources, search for `/api/` |
| The API documentation | The OpenAPI/Swagger specification, Postman collections | `/api-docs`, `/swagger.json`, the team's repository |
| Code and configuration | Route definitions (e.g. `router.get(...)`), gateway files | Repository access, review with the developers |
| Operational and forgotten routes | `/metrics`, `/actuator/*`, `/graphql`, `/.env`, `/uploads/` | The Session 2 checklist, ZAP |
| Processes and integrations | Incoming and outgoing webhooks, CSV imports, emails | The DFD, discussions with the Product Owner |

The differences between the sources are the most interesting part: a route that exists in the JavaScript bundle but not in the documentation, or a route from old documentation (`/api/v0/...`) that still answers, is exactly what **API9:2023 Improper Inventory Management** describes.

### 8.3 The Attack Surface Matrix template

Each row is an entry point. The minimum columns are listed below. The full version, as an Excel file with drop-down lists, risk formulas and conditional formatting, is in the session's code archive: `templates/QA_SEC_Attack_Surface_Matrix.xlsx`.

| Column | What you fill in | Example |
|---|---|---|
| ID | A stable identifier, so you can cite it in bugs | `ASM-07` |
| Entry point | The method and route (or page) | `POST /api/v1/admin/export` |
| Input channel | Where the data comes from (path, query, JSON body, header, cookie, file) | empty body, JWT in header |
| Authentication / roles | Who is allowed, according to the specification | `admin` only, own tenant |
| Data and assets | Which sensitive data it touches | emails and roles of all users |
| Boundary (TB) | Which DFD boundary it crosses | TB1, TB5, TB6 |
| STRIDE | The plausible letters | E, I, R |
| Priority OWASP checks | What you test, with the category | BFLA (A01, API5), audit log (A09) |
| WSTG | The test procedure | `WSTG-ATHZ-02` |
| Risk (L × I) | Likelihood × impact, 1–3 each (score 1–9) | 3 × 3 = 9 |
| Session / test | Where it is covered (manual, Playwright) | S1, S4 · `admin-functions.spec.ts` |
| Status | Not tested / in progress / OK / bug | bug `FP-SEC-101` |

### 8.4 The FinPulse matrix (extract)

The lab's full matrix has more than 40 rows. The extract below holds the high-risk rows that we will test one by one in the course:

| ID | Entry point | Channel | Auth | Priority OWASP checks | Risk |
|---|---|---|---|---|---|
| ASM-01 | `POST /api/v1/auth/login` | JSON body | No | Brute force (429), user enumeration, SQLi/NoSQLi (A07, A03) | 3×3 = 9 |
| ASM-02 | `GET /api/v1/reports/:id` | path param + JWT | Yes (viewer+) | Cross-tenant BOLA (A01, API1), 401 after logout (A07), errors without stack traces (A05) | 3×3 = 9 |
| ASM-03 | `PATCH /api/v1/profile` | JSON body | Yes | Mass assignment `role`/`tenantId` (A01, API3), stored XSS in `displayName` (A03) | 3×3 = 9 |
| ASM-04 | `POST /api/v1/upload/avatar` | multipart | Yes | SVG with script, MIME spoofing, maximum size, path traversal (A03, A04) | 2×3 = 6 |
| ASM-05 | `POST /api/v1/webhooks/test` | JSON `{url}` | Yes (admin) | SSRF to `127.0.0.1` and `169.254.169.254` (A10 → A01:2025, API7) | 2×3 = 6 |
| ASM-06 | `GET /api/v1/admin/users` | JWT | Yes (admin) | BFLA: a role other than admin (A01, API5) | 3×3 = 9 |
| ASM-07 | `POST /api/v1/admin/export` | JWT | Yes (admin) | BFLA (A01, API5), cross-tenant export, audit log (A09) | 3×3 = 9 |
| ASM-08 | `GET /api/v1/transactions?search&sort` | query | Yes | SQLi in filters and in `ORDER BY` (A03) | 2×3 = 6 |
| ASM-09 | `POST /api/v1/wallet/withdraw` | JSON body | Yes | Race condition (double spend), negative amounts (A04, API6) | 2×3 = 6 |
| ASM-10 | `GET /.env`, `/metrics`, `/actuator/*`, `/graphql` | – | No (!) | Exposed operational routes, secrets, introspection (A05) | 3×2 = 6 |

![Fig. 15 — The FinPulse attack surface map, by channel and by risk](/images/sessions/security-testing-owasp/sec_s1_en/fig15_attack_surface_map.png)
<span class="image-caption">**Fig. 15** — The FinPulse attack surface map, by channel and by risk:</span>

- The application is in the centre; around it, the entry points grouped by **channel**: authentication, business objects (reports, invoices, orders), profile data, files, outbound calls to other servers, administration and operational routes.
- The colour of each group shows the **risk** from the matrix: red (7–9), orange (4–6), yellow (1–3).
- The operational routes appear **outside** the "authenticated" circle: in vulnerable mode they answer anyone.
- **Takeaway:** the map shows at a glance where the risk accumulates (here: business objects and administration). That's where you start testing.

### 8.5 Lab: the quick inventory and the first vulnerability

::: info 🧪 FinPulse Lab: what the application answers without authentication
A useful first step when you get a new application is a **status-code inventory** of the known routes, without any token. The script sends one simple (non-destructive) request to each route and prints only the HTTP code:

```console
qa@finpulse-lab:~$ for p in /api/v1/reports /api/v1/reports/1043401 \
  /api/v1/admin/users /api/v1/profile /api/v1/wallet /graphql /metrics \
  /actuator/health /.env /uploads/; do printf '%-26s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/api/v1/reports            401
/api/v1/reports/1043401    401
/api/v1/admin/users        401
/api/v1/profile            401
/api/v1/wallet             401
/graphql                   404
/metrics                   200
/actuator/health           200
/.env                      200
/uploads/                  200
```

The same inventory, in secure mode:

```console
qa@finpulse-lab:~$ for p in /api/v1/reports /api/v1/reports/1043401 \
  /api/v1/admin/users /api/v1/profile /api/v1/wallet /graphql /metrics \
  /actuator/health /.env /uploads/; do printf '%-26s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/api/v1/reports            401
/api/v1/reports/1043401    401
/api/v1/admin/users        401
/api/v1/profile            401
/api/v1/wallet             401
/graphql                   404
/metrics                   404
/actuator/health           200
/.env                      404
/uploads/                  404
```

- The business routes (`/api/v1/...`) answer `401` in both modes: authentication is required correctly.
- In vulnerable mode, three operational routes answer `200` **without authentication** and should not exist in production: `/metrics` (internal metrics, including the wallet balances), `/.env` (the configuration file with secrets) and `/uploads/` (the directory listing). Each becomes a row in the matrix and a test case in Session 2.
- In secure mode, the same three routes disappear (`404`).
- `/actuator/health` answers `200` in **both** modes, with just `{"status":"UP"}`. A minimal public health check is acceptable (the load balancer and monitoring use it) and is not a finding. The risk lies in its sibling routes, such as `/actuator/env`, which this inventory didn't try; you check them in Session 2.
- `/graphql` answers `404` in **both** modes: the GraphQL endpoint only accepts `POST`, and the inventory sends `GET`. A `404` to a `GET` doesn't mean the route doesn't exist; that is why in Session 2 you check it with an introspection `POST`. It is a useful lesson about the limits of any automated inventory.
:::

::: info 🧪 FinPulse Lab: the admin functions seen by a viewer
Rows ASM-06 and ASM-07 call for a simple check: a **viewer** user (Vera) tries the administration routes her interface doesn't show. First in vulnerable mode:

```console
qa@finpulse-lab:~$ VIEWER=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "GET  /api/v1/admin/users  -> %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VIEWER"
GET  /api/v1/admin/users  -> 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $VIEWER" | sed -n \
  "1p;/^[Cc]ontent-[Tt]ype/p;/^\r\?$/,\$p" | head -n 8
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8

id,email,role,tenantId,displayName
1001,alice@alpha.finpulse.test,analyst,t-alpha,"Alice Popescu"
1002,admin@alpha.finpulse.test,admin,t-alpha,"Andrei Ionescu (Admin)"
1003,vera@alpha.finpulse.test,viewer,t-alpha,"Vera Stan"
2001,bob@beta.finpulse.test,analyst,t-beta,"Bob Marinescu"
```

Then exactly the same commands, with the lab started in secure mode:

```console
qa@finpulse-lab:~$ VIEWER=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "GET  /api/v1/admin/users  -> %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VIEWER"
GET  /api/v1/admin/users  -> 403

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $VIEWER" | sed -n \
  "1p;/^[Cc]ontent-[Tt]ype/p;/^\r\?$/,\$p" | head -n 8
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"error":"forbidden","message":"Insufficient permissions"}
```

- In **vulnerable** mode, Vera gets the user list and a CSV file with the users of **all** tenants, including Org Beta's. The route was hidden only in the UI: the server didn't check the role.
- In **secure** mode, both requests get `403 Insufficient permissions`: the role is checked on the server, on every request.
- **The fix** is a server-side authorisation control (a `requireRole('admin')`-style *middleware* on all `/admin/*` routes, plus tenant filtering in the export). Hiding the button in the UI remains a convenience, not a security measure.
:::

::: danger ⚖️ Authorised environments only
The inventory above sends a single `GET` request to each route, with no payloads. Even so, on a system that isn't yours it can be considered unauthorised scanning. Run it only on `localhost` or on the environments in your rules of engagement.
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-101 – A user with the viewer role can export the users of all tenants via `POST /api/v1/admin/export`**

| Field | Value |
|---|---|
| Classification | OWASP A01:2021 / A01:2025 Broken Access Control · API5:2023 BFLA · CWE-862 Missing Authorization · WSTG-ATHZ-02 |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – personal data of all customers, exploitable by any account |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Account used | `viewer_user` (vera@alpha.finpulse.test, tenant `t-alpha`, viewer role) |
| Preconditions | User logged in with the viewer role; the UI has no export button |

**Steps to reproduce:**

1. Log in as Vera: `POST /api/v1/auth/login` with `vera@alpha.finpulse.test` / `Viewer#2026` and keep the token.
2. Send `POST /api/v1/admin/export` with the header `Authorization: Bearer <token>`, no body.
3. Observe the response.

**Expected result:** `403 forbidden` ("Insufficient permissions"), no data.

**Actual result:** `200 OK`, `Content-Type: text/csv`, with the emails, roles and tenants of **all** users, including Org Beta's (evidence: the transcript in section 8.5). The same problem exists on `GET /api/v1/admin/users`.

**Impact:** any account with the lowest role can extract the complete user list of all customers (personal data, the structure of the organisations), which enables targeted phishing attacks and is a breach of cross-tenant confidentiality, with possible GDPR notification obligations.

**Fix recommendation:** server-side role checks for all `/api/v1/admin/*` routes (for example a shared `requireRole('admin')` middleware), filtering the export by the authenticated user's `tenantId`, and an audit event for every export. Add an automated regression test (see Chapter 9).

**Retest:** in `FINPULSE_MODE=secure`, both requests get `403` for the viewer → **fixed (verified)**. The Playwright test `viewer primește 403 pe rutele /api/v1/admin/*` [viewer gets 403 on the /api/v1/admin/* routes] passes in secure mode ([run 48085329083 on GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083)).
:::

> 💡 Did you know? The score above was calculated with the official code of the FIRST calculator: `PR:L` (any authenticated user), `VC:H` (complete loss of confidentiality for the exposed data), `VI:N` and `VA:N` (the export modifies and blocks nothing). If the export also allowed deleting users (`DELETE /admin/users/:id`), `VI` would become `H` and the score would rise. Experiment in the calculator: that's how you learn what matters for severity.

## Chapter 9: Security in the Sprint – the STRIDE-lite Flow, the First Automated Test and the AI Co-pilot 🔁

::: info 🧠 Perspective
A good report fixes a bug. An **automated regression test** makes sure the bug doesn't come back. In the automation courses you built functional test suites that run in CI; in this course we build, session by session, a suite of Playwright **security tests** that runs next to them. In Session 8 we will turn it into a security gate in GitHub Actions.
:::

### 9.1 The complete flow in a sprint

![Fig. 16 — The STRIDE-lite flow in an Agile sprint](/images/sessions/security-testing-owasp/sec_s1_en/fig16_sprint_flow.png)
<span class="image-caption">**Fig. 16** — The STRIDE-lite flow in an Agile sprint:</span>

- **Refinement:** you map the feature's architecture, mark the entry points and roles, apply STRIDE-lite and write abuse cases and acceptance criteria.
- **Planning:** you update the Attack Surface Matrix and choose what to test first, by risk.
- **Implementation and testing:** you run the safe checks on staging or locally (DevTools, Postman, curl, ZAP), in both roles and on two tenants.
- **Reporting:** you document the vulnerabilities reproducibly, with the exact request and response, classification and CVSS.
- **Retest and regression:** you verify the fix **on the server** (not just in the UI) and add the automated test to the security suite.
- **Takeaway:** the loop closes only when the automated test runs in CI. Otherwise the same problem can reappear two sprints later, at the next refactoring.

### 9.2 A "Definition of Done" with security

A few short criteria added to the team's Definition of Done make the flow above mandatory without extra meetings:

- Stories that touch a trust boundary have **at least one abuse case** with an expected result;
- Every new endpoint appears in the **Attack Surface Matrix**;
- Every new endpoint has **401 without a token** and **403/404 with another role or tenant** tested;
- No error returns a **stack trace** to the client;
- Closed security bugs have an **automated regression test**.

### 9.3 The first security test in Playwright

Playwright is not only for UI tests. The `request` fixture sends HTTP requests directly to the API, with the same configuration (baseURL, reporting, retries) as UI tests. The lab's suite, `security-tests/`, has two Playwright **projects** that run the same tests: `vulnerable` (default `http://localhost:3000`) and `secure` (default `http://localhost:3001`). The shared file `lib/fixtures.ts` provides the test accounts (`USERS`), a `lab` helper that resets the data and logs in, and the `knownVulnerability()` function.

The suite already has a baseline file for S1, `tests/s1/attack-surface.spec.ts`, which checks the lab mode, the 4 accounts and the `401` response on 11 protected routes. We add a second file, for rows ASM-06 and ASM-07 of the matrix:

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Session 1, chapters 8–9
// English copy for the EN handout: same logic as the repository file, whose test
// titles are in Romanian.
// Rows ASM-06 and ASM-07 of the Attack Surface Matrix: the admin functions seen by
// other roles (BFLA, A01 / API5).
// The assertions describe the SECURE behaviour; in the "vulnerable" project the
// tests are marked as expected failures.
test.describe('S1 · admin functions (ASM-06, ASM-07)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('viewer gets 403 on the /api/v1/admin/* routes', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-101 BFLA: /api/v1/admin/* hidden only in the UI');
    const headers = await lab.as(USERS.vera);
    const list = await request.get('/api/v1/admin/users', { headers });
    expect(list.status(), 'GET /api/v1/admin/users').toBe(403);
    const exp = await request.post('/api/v1/admin/export', { headers });
    expect(exp.status(), 'POST /api/v1/admin/export').toBe(403);
    expect(await exp.json()).toMatchObject({ error: 'forbidden' });
  });

  test('the analyst (a non-admin role) also gets 403', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-101 BFLA for the analyst role');
    const headers = await lab.as(USERS.alice);
    expect((await request.post('/api/v1/admin/export', { headers })).status()).toBe(403);
  });

  test('the admin exports only the users of their own tenant', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'cross-tenant export in /api/v1/admin/export');
    const headers = await lab.as(USERS.admin);
    const r = await request.post('/api/v1/admin/export', { headers });
    expect(r.status()).toBe(200);
    const csv = await r.text();
    expect(csv).toContain(USERS.alice.email);
    expect(csv).not.toContain(USERS.bob.email);
  });
});
```

This is the English copy from the EN source ZIP. In the repository, the same file has Romanian test titles, which is what you will see in the CI reports: "viewer primește 403 pe rutele /api/v1/admin/*" [viewer gets 403 on the /api/v1/admin/* routes], "analistul (alt rol decât admin) primește tot 403" [the analyst (a non-admin role) also gets 403], "adminul exportă doar utilizatorii propriului tenant" [the admin exports only the users of their own tenant]. The logic is identical.

- The assertions **always describe the secure behaviour** (`403`, export of the own tenant only).
- `knownVulnerability(labMode, …)` calls `test.fail()` only in the `vulnerable` project: there the bug must exist, so the test must **fail**; if it passed, Playwright would report it as a problem. In the `secure` project the test must pass normally. The same suite documents the bug and verifies the fix.
- `lab.reset()` in `beforeEach` restores the seed data before every test, so the tests are independent of each other.
- Every `expect` has a message (`'GET /api/v1/admin/users'`), so a failure says immediately **which** route failed.

Running locally, from the `security-tests/` folder, with the lab started in both modes (`docker compose up` or `npm run start:vuln` + `npm run start:secure`):

```bash
npm ci
npx playwright install chromium
npx playwright test tests/s1 --project=secure      # SECURE_URL, default :3001
npx playwright test tests/s1 --project=vulnerable  # VULN_URL, default :3000
```

> 💡 Did you know? In the course pipeline, the 3 tests in this file **pass** against the secure lab ([run 48085329083 on GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083), 239/239 tests green for the whole suite) and show as **expected failures** against the vulnerable lab ([run 48085329363 on GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363), 180 expected failures, 0 unexpected). The 13 tests in `attack-surface.spec.ts` pass in both modes, because authentication and the 4 accounts work the same way in both.

::: warning 🕵️ Tester's Eye: Test roles as a matrix, not as a list
Instead of writing a separate test for every "role × endpoint" combination, build a data table (`[{role:'viewer', route:'/admin/users', expected:403}, …]`) and generate the tests in a loop (`for (const c of CASES) test(...)`). When a new endpoint appears, you add a row, not a file. You will use this technique a lot in Session 4, for the RBAC matrix.
:::

### 9.4 The session's test matrix (WSTG)

| ID | What you check | How (tool) | WSTG | Expected result (secure) |
|---|---|---|---|---|
| TM-01 | All entry points are inventoried | DevTools Network, JS bundle, OpenAPI, the curl inventory | WSTG-INFO-06 | Complete matrix, no "surprise" routes |
| TM-02 | The feature's execution paths are understood | DFD, discussion with developers | WSTG-INFO-07 | Every flow has its boundaries marked |
| TM-03 | The architecture and components are known | Level-1 DFD, headers, documentation | WSTG-INFO-10 | Diagram updated in the wiki |
| TM-04 | Business routes require authentication | curl / Playwright without a token | WSTG-ATHN-04 | `401 unauthorized` |
| TM-05 | Admin functions are protected on the server | curl / Playwright with the viewer role | WSTG-ATHZ-02 | `403 forbidden` |
| TM-06 | Admin interfaces are not publicly exposed | The curl inventory of operational routes | WSTG-CONF-05 | `404` or authentication |
| TM-07 | Public content doesn't leak information | Page source, comments, JS bundle | WSTG-INFO-05 | No internal routes, keys, debug comments |
| TM-08 | Every story with a boundary has abuse cases | Review in refinement | – (ASVS: Secure Coding and Architecture) | Security criteria in the story |

### 9.5 The AI co-pilot in threat modeling

::: info 🤖 AI Co-pilot – prompt + guardrails
An AI assistant is very good at **brainstorming**: it quickly suggests threats you might not have thought of. It is weak at **truth**: it doesn't know how your application is implemented, it can invent routes, headers or CVEs, and it takes anything you tell it as fact. Use it like an enthusiastic colleague, not like an auditor.

**Prompt template (copy it and fill in the fields between `< >`):**

```text
You are a senior QA engineer specialising in web application security.
Context: the application <FinPulse>, a multi-tenant B2B SaaS (tenants separated logically by tenantId),
roles <viewer < analyst < admin>, REST API /api/v1, JWT Bearer authentication + session cookie.
User story: "<As an analyst, I want to export my organisation's reports to CSV>".
Endpoints touched: <POST /api/v1/exports {format, filename}>, <GET /api/v1/reports/:id>.
Task:
1. Apply STRIDE to this story. For each letter, at most 2 PLAUSIBLE threats for an
   authenticated user with DevTools/curl (no physical or nation-state attacks).
2. For each threat: an abuse case (actor, action, result), the OWASP Top 10 2021
   and 2025 category, a CWE, a WSTG id and the exact expected result in a secure system (HTTP code + message).
3. Proposed payloads must be NON-DESTRUCTIVE (detection), for a local lab.
4. Explicitly mark with [TO VERIFY] any statement about the application's behaviour
   that you cannot deduce from the context above.
Answer as a Markdown table.
```

**Guardrails – what you do NOT take at face value:**

- **Routes and parameters** you didn't give it: check them in DevTools, in the OpenAPI spec or in the code. An invented endpoint is not a bug.
- **CWE, WSTG and CVE ids:** check them on `cwe.mitre.org`, in the WSTG and in the NVD. AI often mixes up the numbers.
- **CVSS scores:** never accept them "off the top of its head". Compute them yourself in the FIRST calculator, on the vector you chose.
- **Destructive payloads** (`DROP`, `rm -rf`, floods): reject them, even if they are "just examples".
- **Real data:** don't paste tokens, passwords, customer data or proprietary code into the prompt without the company's consent. For the lab, FinPulse data is synthetic and can be used.
- **"The application is secure" conclusions:** a model that hasn't seen the application can't guarantee anything. Only your tests can.
:::

### 9.6 Recap sheet

| Concept | In short | Where you use it |
|---|---|---|
| Unintended behaviour | Everything the application does without being asked to in the specification | Every session |
| Threat / vulnerability / risk | What could happen / the weakness / likelihood × impact | Reports, prioritisation |
| CWE / CVE / CVSS 4.0 | Weakness type / concrete vulnerability / severity score with vector | The QualiAdept report |
| OWASP Top 10 2021 ↔ 2025 | The course structure (2021) and the new order (2025) | Dual classification in reports |
| API Top 10 2023, ASVS 5.0, WSTG | API risks / verifiable requirements / test procedures | Test matrices |
| FinPulse | 2 tenants, 4 accounts, `vulnerable` / `secure` modes, `X-FinPulse-Mode` header | All labs |
| Trust boundary | Re-authenticate, re-authorise, re-validate at every crossing | DFD, direct API testing |
| STRIDE-lite | 6 questions in 10 minutes of refinement | Abuse cases |
| Abuse case | Actor + forbidden action + exact expected result | Acceptance criteria, tests |
| Attack Surface Matrix | All entry points, with channel, roles, risks, WSTG, status | Test planning |
| Rules of engagement | Scope, permissions, data, contacts, written approval | Before any test |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Run the FinPulse HTTP & `curl` labs directly in your browser using the **Vulnerable (`:3000`) ↔ Secure (`:3001`)** toggle below — or switch to **🐳 Localhost** if you are running the FinPulse lab locally.
:::

<SecurityLab id="sec-lab-s1-recon" />

<SecurityLab id="sec-lab-s1-boundary" />

## Chapter 10: Interactive Challenges and the Practical Mission 🎮

::: info 🧠 Perspective
The **15 challenges** below are the ones on the Session 1 page of the QualiAdept (the interactive challenge component): you choose the answer, press **Check** and get the explanation right away. Your progress is saved by the challenge **ID**. The order is progressive: first the **Easy** challenges, then **Medium**, then **Advanced** (7 easy, 5 medium, 3 advanced); each one names the handout section it practises. Try each challenge before reading the solution in the Appendix: most of them have a plausible distractor, built from the mistakes testers make most often when they start.

| Level | Challenges | What it asks of you |
|---|---|---|
| Easy | 10.1–10.7 | recognise the chapter's concept, applied to FinPulse |
| Medium | 10.8–10.12 | combine two ideas or read a real lab output |
| Advanced | 10.13–10.15 | find the subtle defect in an artefact (vector, scenario, test code) |
:::

> 💡 Did you know? The LMS component shows the explanation and the correct option even after a wrong answer. Read the explanation to the end; don't stop at the green colour: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 10.1 Threat, Vulnerability or Exploit?

<InteractiveChallenge id="sec-s1-13" />

### 10.2 The Retest That "Found" the Fixed Bug

<InteractiveChallenge id="sec-s1-8" />

### 10.3 You Noticed a Possible Vulnerability on a Real Website

<InteractiveChallenge id="sec-s1-7" />

### 10.4 Identifying a Trust Boundary

<InteractiveChallenge id="sec-s1-1" />

### 10.5 The 10-Minute Refinement Ritual, in Order

<InteractiveChallenge id="sec-s1-12" />

### 10.6 Mapping the Attack Surface

<InteractiveChallenge id="sec-s1-2" />

### 10.7 STRIDE-Lite Workflow in an Agile QA Sprint

<InteractiveChallenge id="sec-s1-3" />

### 10.8 What Changed from OWASP Top 10 2021 to 2025?

<InteractiveChallenge id="sec-s1-10" />

### 10.9 Which WSTG Id Goes in the IDOR Test Row?

<InteractiveChallenge id="sec-s1-9" />

### 10.10 Which Data Crosses a Trust Boundary in FinPulse?

<InteractiveChallenge id="sec-s1-5" />

### 10.11 Which STRIDE Letter Fits This Abuse Case?

<InteractiveChallenge id="sec-s1-4" />

### 10.12 Find the Matrix Row That Misses the Main Risk

<InteractiveChallenge id="sec-s1-6" />

### 10.13 Which CVSS 4.0 Metric Do You Change?

<InteractiveChallenge id="sec-s1-15" />

### 10.14 The Gherkin Scenario That Cannot Prove Isolation

<InteractiveChallenge id="sec-s1-11" />

### 10.15 The BFLA Test That Doesn't Test the Viewer

<InteractiveChallenge id="sec-s1-14" />

### 10.16 Practical mission: the threat model of the "Comments and Transfers" module

For the next sprint you received two FinPulse user stories:

- **US-7:** "As an analyst, I want to add comments to a report, with simple formatting (bold, italic, lists), to discuss the figures with my colleagues." (`GET/POST /api/v1/reports/:id/comments`, the `/reports/:id` page)
- **US-8:** "As a user, I want to transfer money from the wallet to an IBAN, from a form in the web UI." (`POST /transfers`, a form with a session cookie)

**Deliverables:**

1. A **DFD** (level 1) for the two features, with all the trust boundaries numbered (a photographed hand drawing, draw.io or Excalidraw).
2. **STRIDE-lite** for each story: a table with the plausible letters and at least **4 abuse cases** per story, each with the exact expected result and the OWASP 2021/2025 category.
3. The new rows in the **Attack Surface Matrix** (use the `.xlsx` template from the archive), with the risk computed and the WSTG id.
4. A **Gherkin acceptance criterion** for the highest-risk abuse case of each story.
5. **Bonus:** a real check on the lab (for example: can Bob read or add comments on Org Alpha's report `1043401`?), with the request and the response in both modes and, if you find a bug, the report in the QualiAdept format.

**Acceptance criteria of the mission:**

- the DFD has at least 3 trust boundaries, including the logical boundary between tenants;
- every abuse case has an actor, an action, a verifiable expected result (HTTP code + message or page behaviour) and an OWASP category;
- US-7 contains at least one stored-XSS abuse case and one BOLA abuse case; US-8 at least one CSRF abuse case and one business-logic abuse case (negative amount or more than the balance);
- the matrix has all columns filled in and the risk score computed;
- all practical checks were done **only** on the local lab.

## Bonus Chapter: Three Real Incidents about Trust Boundaries and Promises 📰

::: info 🧠 Perspective
The three stories below are not about sophisticated exploits. They are about places where someone assumed "the other side checks", about an API that did exactly what it was asked, too often, and about a business promise nobody tested. All three could have been caught with the tools of this session: a DFD with the right boundaries, an abuse case and an awkward question in refinement.
:::

### B.1 Mat Honan (2012): the chain of trust between Amazon and Apple

In August 2012, journalist Mat Honan (then at Wired, formerly at Gizmodo) lost, in less than an hour, his Google account, his Twitter account and the data on his iPhone, iPad and MacBook, wiped remotely. The attackers didn't crack a single password. As Honan himself reconstructed it in his Wired article, they chained the **customer support** processes of two companies:

- Honan's billing address could be found publicly (through his domain's registration data);
- at **Amazon**, over the phone, they added a new card to the account (the name, email and address were enough), then, in a second call, used that card as "proof" to add a new email and take over the account; inside the account they saw the **last four digits** of Honan's real card;
- at **Apple**, support accepted precisely the billing address and the **last four digits of the card** as proof of identity to reset the iCloud password;
- from iCloud came the reset of the Gmail account, the takeover of the Twitter account (the real target was the short username) and the remote wipe of the devices.

![Photo 7 — Kevin Mitnick at Campus Party México 2010](/images/sessions/security-testing-owasp/photos/sec_s1_mitnick.jpg)
<span class="image-caption">**Photo 7** — Kevin Mitnick, one of the best-known practitioners of social engineering, at Campus Party México 2010. The attack on Mat Honan used exactly this kind of technique: not code, but convincing a support operator. Source: Eneas De Troya from Mexico City, México, Wikimedia Commons, licence CC BY 2.0 ([photo page on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kevin_Mitnick_%284892570820%29.jpg)).</span>

After the incident, both companies changed their support procedures. **The lesson for QA:** the attack surface also includes **human processes** (phone support, manual resets), and a piece of information considered "public" in one system (the last digits of the card, shown on screen) was treated as an authentication **secret** in another. On a DFD, this is a trust boundary between two organisations that nobody drew. Abuse case: "as an attacker, I use the data shown by system A as proof of identity in system B".

### B.2 Snapchat "Find Friends" (2013–2014): the API that answered anyone, any number of times

Snapchat's **Find Friends** feature let the app send the list of phone numbers in the user's address book and receive back the associated Snapchat accounts. In August 2013 and again in December 2013, the Australian group **Gibson Security** published documentation of Snapchat's private API and warned that the endpoint could be called automatically, with very large lists of generated numbers, without effective rate limiting. Snapchat replied that the risk was theoretical. A few days later, at the end of December 2013 and the beginning of January 2014, a site called SnapchatDB published about **4.6 million** usernames together with their associated phone numbers (with the last two digits masked). The company then introduced limits and an option not to be found by number.

**The lesson for QA:** every individual request was "correct" (an authenticated user looking for their friends). The problem was the **volume** and the **absence of limits**: exactly what **API4:2023 Unrestricted Resource Consumption** and **API6:2023 Unrestricted Access to Sensitive Business Flows** describe today. A simple STRIDE-lite abuse case (D and I: "as an authenticated user, I send 10,000 generated numbers per minute and collect the number–user pairs") would have produced the missing acceptance criterion: a per-account and per-IP limit, plus detection of generated lists.

### B.3 Ashley Madison (2015): the "Full Delete" promise that was never tested

In July 2015, a group calling itself the **Impact Team** announced it had compromised Ashley Madison, a dating site for married people, and later published the data of tens of millions of accounts. One of the group's arguments was the paid **"Full Delete"** service (around 19 USD), presented to users as the complete deletion of their profile and their traces: the attackers claimed that the data of those who had paid was not, in fact, completely deleted. The joint investigation by the data protection authorities of Canada and Australia (published in 2016) criticised, among other things, the retention practices for deactivated and deleted accounts and the misleading nature of some promises, and in December 2016 the company reached a settlement with the US FTC and several US states.

**The lesson for QA:** "Your data is deleted permanently" is a **functional requirement with security stakes**, and it can and must be tested: after deletion, does the user still appear in the main database, in search, in exports, in logs, in backups, in the analytics systems? Abuse case: "as a user who paid for deletion, I verify that no route and no export returns my data any more". It is an example of **A04:2021 Insecure Design** (A06:2025): the defect was not a line of code, but a promise without a design and a test to back it.

::: info 🧪 Reflection exercise
Pick one of the three stories and draw the minimal DFD of the system involved (at most five boxes). Mark the trust boundary that gave way and write the abuse case and the acceptance criterion that would have caught the problem in refinement.
:::

## Appendix: Solutions and Hints

### Solutions to the interactive challenges (Chapter 10)

#### 10.1 – Threat, Vulnerability or Exploit? (`sec-s1-13`, Easy)

**Correct answer:** B) Vulnerability – the concrete weakness that makes the threat possible.

**Explanation:** B – correct: the missing tenant check is the vulnerability (CWE-639). A – wrong: the threat is sentence (1), something bad that could happen to an asset (customers' reports). C – wrong: the exploit is sentence (3), the concrete method. D – wrong: the risk would be "high likelihood (anyone with an account and DevTools) × high impact (confidential financial data)", which puts it in the red corner of the matrix in 7.4. E – wrong: the control would be the server-side check `report.tenantId === user.tenantId`. Takeaway: a good report names every link of the chain explicitly.

#### 10.2 – The Retest That "Found" the Fixed Bug (`sec-s1-8`, Easy)

**Correct answer:** C) The `X-FinPulse-Mode` header (or the UI banner): did you test the `secure` instance?

**Explanation:** C – correct: the lab has two modes, same route, different behaviour. Every response carries `X-FinPulse-Mode: vulnerable|secure` and the UI shows the VULNERABLE (red) or SECURE (green) banner. A report or screenshot taken "in the wrong mode" is the most common mix-up in the first sessions. A – wrong: an expired token gives `401`, it does not bypass the check. B – wrong: this is an API call with `Authorization`, and a cache does not explain a `200` from the server. D – wrong: if the report did not exist you would get `404`, not `200` with data. E – wrong: first confirm you tested the fixed version; otherwise you reopen the ticket on invalid evidence.

#### 10.3 – You Noticed a Possible Vulnerability on a Real Website (`sec-s1-7`, Easy)

**Correct answer:** D) Test nothing there: practise on FinPulse or Juice Shop and notify them only via the official channel (`security.txt` / VDP).

**Explanation:** D – correct: without written authorisation any attempt on other customers' data can be unauthorised access (e.g. EU Directive 2013/40/EU, national computer-misuse laws). Practise the technique on the local lab and report an observation only through the official disclosure channel, without exploiting it. A – wrong: even one foreign ID is unauthorised access to someone else's data. B – wrong: scanning without consent is unauthorised testing and can disrupt the service. C – wrong: publishing before a fix exposes the shop's customers (responsible disclosure gives time to remediate).

#### 10.4 – Identifying a Trust Boundary (`sec-s1-1`, Easy)

**Correct answer:** C) Where client data (browser, mobile app, external API) enters the backend server.

**Explanation:** C – correct: anything coming from a browser, Postman, the mobile app or an external webhook is attacker-controlled, so the backend must re-authenticate, re-authorise and re-validate every request. A – two functions in one process share the same trust level, so there is no boundary between them. B – static CDN assets are not a data entry point. D – tables used by the same service sit in the same trust zone (tenant isolation, covered in S4, still matters).

#### 10.5 – The 10-Minute Refinement Ritual, in Order (`sec-s1-12`, Easy)

**Correct answer:**

1. Minutes 0–2: where does the data come in? The endpoints and boundaries touched, taken from the existing DFD
2. Minutes 2–7: quick STRIDE – the six questions, write down only the plausible threats
3. Minutes 7–9: turn every retained threat into a short abuse case
4. Minutes 9–10: add 2–4 testable security acceptance criteria and the `security-review` label

**Explanation:** The order from 6.4: (1) entry points and boundaries (without redrawing the DFD), (2) quick STRIDE, only threats an ordinary user with an account and DevTools could carry out in five minutes, (3) abuse cases (actor, action, result), (4) testable acceptance criteria + label. Swap steps 2 and 3 and you write abuse cases without a systematic list of threats. Skip step 4 and nothing from the discussion reaches the Definition of Done.

#### 10.6 – Mapping the Attack Surface (`sec-s1-2`, Easy)

**Correct answer:** A + B + D

**Explanation:** A, B, D – correct: URL/query parameters, headers, JSON/GraphQL bodies, uploads, CSV imports, webhooks, admin/export routes and authentication flows are all channels an external actor can use to send data or trigger code. Each gets its own abuse cases in the matrix. C – wrong: Confluence comments are internal documentation, not an entry point into the running application (a source of ideas, but not a matrix row).

#### 10.7 – STRIDE-Lite Workflow in an Agile QA Sprint (`sec-s1-3`, Easy)

**Correct answer:**

1. Review the feature architecture and map entry points & user roles
2. Derive Abuse Cases using STRIDE & OWASP Top 10
3. Execute safe verification checks in staging/local (DevTools, Postman, curl)
4. Report reproducible findings, verify the server-side fix, and add automated regression checks

**Explanation:** The cycle is: Map → Abuse Cases → Safe execution → Report & automated regression. Without the entry-point map you don't know what to abuse. Without abuse cases execution becomes guesswork. And a vulnerability without an automated regression test can come back next sprint.

#### 10.8 – What Changed from OWASP Top 10 2021 to 2025? (`sec-s1-10`, Medium)

**Correct answer:** A + B + C

**Explanation:** A, B, C – correct (table in 2.2): SSRF moves into A01:2025 Broken Access Control; Security Misconfiguration becomes A02:2025 (hence `A05:2021 / A02:2025` in reports); Cryptographic Failures becomes A04:2025. D – wrong: XSS stays in Injection (A03:2021 → A05:2025), which is why S5–S6 use the same tag. E – wrong: A10:2025 is the new category Mishandling of Exceptional Conditions; Insecure Design becomes A06:2025. Also remember: A06:2021 becomes A03:2025 Software Supply Chain Failures (S8).

#### 10.9 – Which WSTG Id Goes in the IDOR Test Row? (`sec-s1-9`, Medium)

**Accepted answers:** `WSTG-ATHZ-04`, `ATHZ-04`, `WSTG-ATHZ-4`, `WSTG ATHZ 04`, `WSTG-ATHZ-004`

**Explanation:** WSTG-ATHZ-04 – Testing for Insecure Direct Object References. The full traceability chain in the report: `A01:2021 / A01:2025 · API1:2023 · CWE-639 · WSTG-ATHZ-04 · CVSS 4.0`. Close but wrong here: `WSTG-ATHZ-02` = bypassing the authorisation schema (admin functions, BFLA, S4), `WSTG-INFO-06` = identifying entry points (S1), `WSTG-ATHN-04` = bypassing authentication (routes without a token). `CWE-639` is the weakness (CWE), not the test procedure (WSTG).

#### 10.10 – Which Data Crosses a Trust Boundary in FinPulse? (`sec-s1-5`, Medium)

**Correct answer:** A + B + C

**Explanation:** A – correct: the token comes from the client, so the server verifies signature, `alg`, `exp`, `iss` and `aud` (see S3). B – correct: file content, type and size are user-controlled (S6). C – correct: an external webhook is third-party input: verify its HMAC signature, timestamp and idempotency. D – wrong: a constant in the code is controlled by the team, not the attacker. E – wrong: a call inside the same process crosses no boundary, although its arguments must already have been validated at the entry point.

#### 10.11 – Which STRIDE Letter Fits This Abuse Case? (`sec-s1-4`, Medium)

**Accepted answers:** `R`, `Repudiation`, `R - Repudiation`, `R – Repudiation`, `R (Repudiation)`, `R = Repudiation`, `R: Repudiation`, `Repudiere`, `R - Repudiere`, `R – Repudiere`, `R (Repudiere)`

**Explanation:** R – Repudiation: without a tamper-resistant audit log (who, what, when, from where, with a correlationId) a critical action can be denied. Derived abuse case: "as admin I delete a user, then I check the log contains the event with actor and target". OWASP: A09 Security Logging and Monitoring Failures (2021) / A09 Security Logging and Alerting Failures (2025). Wrong letters: S = Spoofing (pretending to be someone else), E = Elevation of Privilege (gaining a role you don't have) – here the admin is already allowed to delete.

#### 10.12 – Find the Matrix Row That Misses the Main Risk (`sec-s1-6`, Medium)

**Correct answer:** Line 2: `GET  /api/v1/reports/:id    | path param + JWT | Auth: Yes      | only: the PDF downloads in < 2 s`

**Explanation:** Line 2: for `GET /reports/:id` (sequential IDs, two tenants) the main risk is BOLA/IDOR, i.e. `tenantB_user` requesting an Org Alpha report (A01:2021, API1:2023, WSTG-ATHZ-04). A performance check does not cover that. Correct row: "cross-tenant BOLA with 2 accounts, 401 without token, 404/403 on a foreign ID". The other rows already target their main risk: brute force/enumeration on login, mass assignment on profile, SSRF on webhook, upload abuse on avatar.

#### 10.13 – Which CVSS 4.0 Metric Do You Change? (`sec-s1-15`, Advanced)

**Accepted answers:** `PR:N`, `PR: N`, `PR=N`, `PR:None`, `PR: None`

**Explanation:** PR:N – Privileges Required becomes None: no account is needed any more. The new vector is `…/AT:N/PR:N/UI:N/VC:H/…` and the score goes up. Recompute it in the official FIRST calculator (`https://www.first.org/cvss/calculator/4.0`) instead of guessing. Typical mistakes: `PR:H` (H means administrator), `AV:N` (already Network), `UI:N` (user interaction hasn't changed), `AT:N` (attack requirements, already None). Also remember: CVSS gives severity, not priority. You argue the proposed priority separately, from the business context.

#### 10.14 – The Gherkin Scenario That Cannot Prove Isolation (`sec-s1-11`, Advanced)

**Correct answer:** Line 3: `And I am logged in as "alice@alpha.finpulse.test"`

**Explanation:** Line 3: the actor must be the analyst from ANOTHER tenant, `bob@beta.finpulse.test`. Alice belongs to Org Alpha and owns report 1043401, so she is allowed to read it: in secure mode she correctly gets `200`. The scenario would fail without any bug, or, "fixed" to expect `200`, it would no longer test isolation. Lines 5–7 are right for Bob: `404` (don't confirm another tenant's object exists), `error = not_found` and no leak of the name "Org Alpha". Line 2 pins the mode and line 4 uses the real seed id.

#### 10.15 – The BFLA Test That Doesn't Test the Viewer (`sec-s1-14`, Advanced)

**Correct answer:** Line 3: `const headers = await lab.as(USERS.admin);`

**Explanation:** Line 3: `lab.as(USERS.admin)` logs in as the admin, and the admin is allowed to call `GET /api/v1/admin/users`. On `secure` it correctly gets `200`, so the `403` assertion fails. Correct: `lab.as(USERS.vera)` (viewer). Line 2 is right: `knownVulnerability()` calls `test.fail()` only in the `vulnerable` project, where the bug must exist. Line 5 describes the secure behaviour and carries a message naming the failing route. An authorisation test has three parts: identity, target and expected result. If any one of them is wrong, the test proves nothing.

### Reflection exercises – hints

- **Chapter 1:** good examples of unintended behaviour: a user sees another customer's data by changing an id; a numeric field accepts text and the response contains a stack trace; an unavailable external service makes the application "fail open" and let the request through without a check (exactly the new category **A10:2025 Mishandling of Exceptional Conditions**).
- **Chapter 2:** the hardest to classify are usually business-logic bugs (A04:2021 / A06:2025) and configuration bugs that affect several categories. Choose the category of the **cause** (why it happened), not of the symptom.
- **Chapter 4:** the right answer is "no": not even two or three ids. You propose that the supplier be notified through the official channel (the contract, the account manager, `security.txt` or the VDP), with your observation (sequential URLs visible in your own account), without any attempt on other people's data.
- **Chapter 5:** the boundary most often left "incomplete" is the logical one between tenants, or the one between the application and an external service. If you can't say what is checked, add an abuse case.
- **Chapter 7:** the red corner usually holds the access abuse cases (BOLA, BFLA) and those that touch money or all customers' data.

### Practical mission – sample abuse cases

| Story | STRIDE | Abuse case | Expected result (secure) | OWASP 2021 / 2025 |
|---|---|---|---|---|
| US-7 | T | Alice saves the comment `<img src=x onerror=alert(document.domain)>` | The text appears literally or the dangerous tag is removed; nothing executes | A03 / A05 |
| US-7 | E, I | Bob reads `GET /api/v1/reports/1043401/comments` | `404 not_found` | A01 / A01 |
| US-7 | T, E | Bob adds a comment to report `1043401` | `404 not_found`, the comment is not saved | A01 / A01 |
| US-7 | D | A 5 MB comment | `413` (the JSON body exceeds the 1 MB limit) or `400` (the comment exceeds 2000 characters); nothing saved | A04 / A06 |
| US-8 | T | A page on another site auto-submits the transfer form with the victim's cookie (CSRF) | `403 Invalid CSRF token` | A01 / A01 |
| US-8 | T | `amount=-50` or an amount above the balance | `400`, balance unchanged | A04 / A06 |
| US-8 | T | 5 simultaneous transfers that together exceed the balance | Exactly one succeeds, the others `409` | A04 / A06 |
| US-8 | R | The user denies the transfer | The event appears in the audit log (actor, amount, masked IBAN, time, IP) | A09 / A09 |

For the bonus check: the comments route uses exactly the same access decision as `GET /reports/:id`. In vulnerable mode, Bob reads (and adds) comments on Org Alpha's report `1043401`, because the tenant is not checked; in secure mode he gets `404 not_found`, just like for the report itself. You will do the full test in Session 4 (BOLA) and Session 6 (stored XSS in comments).
