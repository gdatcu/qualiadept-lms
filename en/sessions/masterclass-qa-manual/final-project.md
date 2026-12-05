# Final Project: End-to-End Testing of a Real Application

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/final-project-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Download SQL Database (SAMPLE_DB.sql)</a>
</div>

Congratulations, you have reached the last step of the QA Manual Masterclass! Over 15 sessions you have learned, one by one, every tool in a tester's kit: planning, reviews, test design, Jira, interface testing, Postman, Newman and SQL. In the Final Project you use **all of them, together**, exactly as in a real project. There is no longer a chapter telling you "now we do BVA". You decide which technique fits, which risks matter and what evidence you bring.

The project is also **your portfolio**. In an interview for a QA position, a test plan written by you, well-documented bugs, a Postman collection that runs in CI and SQL queries that prove data integrity say more than any CV. That is why this document is written as a **project brief**: it tells you what must be delivered and how it is graded, and it gives you templates and examples for every stage.

---

## Chapter 1: The Mission, the Systems Under Test and the Project Rules 🎯

::: info 🧠 Perspective
In Session 1 we said that the tester is a detective. In the Final Project you are the lead detective on a complete case: you receive an application, incomplete documentation and a deadline. At the end you must present a file of evidence, that is, the plan, the test cases, the bugs, the automated API tests and the SQL queries, and a reasoned conclusion: is the application ready for release or not?
:::

### 1.1 The mission

You are the tester of a team preparing the launch of a human resources portal (based on **OrangeHRM**) and of a book-ordering service (**Simple Books API**), both to be used by the same company. The project manager asks you, within three weeks, for:

1. An approved **test plan**, with scope, approach, risks and exit criteria.
2. **Test cases** designed with the techniques from the course, traced back to the requirements.
3. The **execution** of the tests and the **reporting of defects** in Jira.
4. A **Postman collection** with automated tests, run with **Newman**, including in a CI pipeline.
5. A set of **SQL checks** on the data layer (the qualiadept_hr practice database).
6. A **final test report** and a 10-minute **presentation**, with the release recommendation.

![Fig. 1 — The Final Project at a glance](/images/sessions/masterclass-qa-manual/qa_final_en/fig01_overview.png)
<span class="image-caption">**Fig. 1** — The Final Project at a glance:</span>

- **The three systems:** the OrangeHRM web interface (the presentation layer), Simple Books API (the communication layer) and the qualiadept_hr database (the data layer, as a lab mirror of the PIM and Leave modules).
- **The six deliverables:** plan, test cases, bugs, Postman/Newman collection, SQL checks, final report.
- **The common thread:** every deliverable connects to the others. A risk in the plan leads to test cases, the test cases find bugs, the bugs have evidence (screenshots, requests, queries), and the final report brings them all together.

### 1.2 The systems under test

| System | Where to find it | What you test | Reference sessions |
|---|---|---|---|
| OrangeHRM (public demo) | `https://opensource-demo.orangehrmlive.com` (the test username and password are shown on the login page) | the Login, PIM (employees), Leave and Admin (users) modules – functional and GUI | S2, S5, S7 |
| Simple Books API | `https://simple-books-api.click` | the `/status`, `/books`, `/books/:bookId`, `/api-clients`, `/orders`, `/orders/:orderId` endpoints | S8, S9, S10 |
| qualiadept_hr | the lab script `SAMPLE_DB.sql` (MySQL 8) | integrity and business-rule checks on the data | S11–S14 |

**Why a separate database?** Public demo applications do not give you access to their database. In real projects, the tester usually gets a read-only user on the test environment's database. In our project, qualiadept_hr plays that role: it is a simplified mirror of the PIM and Leave modules. For each UI scenario, you will write the query that **would check** the effect in the database and run it on qualiadept_hr, after simulating the effect with an `INSERT` or `UPDATE` (Session 13).

### 1.3 The project rules

- **Format:** individual or in pairs. In a pair, each member must have visible contributions in every deliverable (for example, the author of each bug and each test is named explicitly).
- **Duration:** three weeks, with three checkpoints (see Chapter 8).
- **Tools:** Jira (free account), Postman, Node.js + Newman, a MySQL client (Workbench or DBeaver), a Git repository (GitHub or GitLab, free).
- **Ethics on public environments:** OrangeHRM demo and Simple Books API are used by thousands of learners. You do **not** run load or performance tests with hundreds of requests, you do **not** attempt security attacks, you do **not** enter real personal data and you do **not** delete other people's data. The demo data is reset periodically, so do not rely on your data still being there the next day.
- **Originality:** the templates in this document are starting points. The content (risks, test cases, bugs) must be your own.

::: tip 💡 QualiAdept Analogy: "The pilot's practical exam"
A pilot does not get a licence just for passing the theory test. At the end comes a complete flight, with an examiner in the right-hand seat: flight preparation, pre-flight checks, take-off, navigation, the unexpected, landing and the post-flight debrief. The examiner does not only check whether the plane landed, but **how** the pilot made the decisions. Likewise, in the Final Project what matters is not only how many bugs you found, but how well you justified your choices: why you tested this and not something else, why you gave that severity, why you recommend (or do not recommend) the release.
:::

![Photo 1 — A whiteboard from a project retrospective (Wikimedia's Media Viewer team, 2014). Planning, risks and lessons learned are discussed visually, with the whole team.](/images/sessions/masterclass-qa-manual/photos/qa_final_whiteboard.jpg)
<span class="image-caption">**Photo 1** — A whiteboard from a project retrospective (Wikimedia's Media Viewer team, 2014). Planning, risks and lessons learned are discussed visually, with the whole team. Source: Fabrice Florin, Aaron Arcos, Wikimedia Commons, license CC BY-SA 3.0</span>

::: info 🧪 Reflection Exercise
Before you start, write down in three sentences what you think the biggest risk of this project is: technical (for example, the demo environment is unstable), time or knowledge. You will compare this note with the retrospective at the end.
:::

---

## Chapter 2: Stage 1 – The Test Plan 📋

::: info 🧠 Perspective
In Session 2 we built a test plan for OrangeHRM step by step. Now you write one on your own, from scratch, for a project with two systems and a data layer. The plan is not a formality: it is the agreement between you and the team about what you test, what you do not test and when you say "done".
:::

### 2.1 The mandatory structure of the plan

Your plan must contain at least the sections below (the structure is inspired by ISO/IEC/IEEE 29119-3 and the ISTQB syllabus, simplified for the project):

| # | Section | What you write | Example for our project |
|---|---|---|---|
| 1 | Context and objectives | why we test, which decision testing will support | the Go/No-Go recommendation for launching the HR portal and the ordering service |
| 2 | Scope (in scope) | the features tested | Login, PIM (add, search, edit employee), Leave (request, approve, reject), Books & Orders API |
| 3 | Out of scope | what you do not test and why | performance and advanced security (public environment), the Recruitment and Performance modules |
| 4 | Test basis | the documents you derive the tests from | the requirements in Annex A of this document, the API documentation, observed behaviour |
| 5 | Approach | levels, types, techniques, the manual/automated split | system testing; functional + GUI; EP, BVA, decision tables, state transitions, exploratory; API automated with Postman |
| 6 | Environment and test data | browsers, accounts, data | Chrome and Firefox, latest versions; demo admin account; own API client; local qualiadept_hr |
| 7 | Roles and responsibilities | who does what | Tester: design, execution, reporting; "Product Owner" (the trainer): clarifications, prioritization |
| 8 | Risks | product and project, with level and measures | see the matrix in section 2.2 |
| 9 | Entry criteria | when you can start execution | environment reachable, test cases reviewed, accounts working |
| 10 | Exit criteria | when you say "done" | 100% of high-priority cases executed; 0 open critical defects; ≥ 90% of API tests passing |
| 11 | Schedule and deliverables | what you hand in and when | see Chapter 8 |
| 12 | Metrics and reporting | what you measure | cases executed / passed / failed, defects by severity, requirements coverage |

### 2.2 Risk analysis

Risk is assessed as **likelihood × impact** (Session 1). Identify at least **6 product risks** and **3 project risks**, place them in the matrix and link each product risk to the test cases that cover it.

![Fig. 2 — The risk matrix for the final project (example)](/images/sessions/masterclass-qa-manual/qa_final_en/fig02_risk_matrix.png)
<span class="image-caption">**Fig. 2** — The risk matrix for the final project (example):</span>

- **The red zone (high likelihood and impact):** for example "leave days calculated incorrectly" or "API order created without authentication". These get the most tests and are tested first.
- **The yellow zone:** for example "PIM search does not find employees by partial name". These get medium-priority tests.
- **The green zone:** for example "label alignment on the profile screen". These are covered by the GUI checklist and exploratory testing.
- **Project risks** (for example "the demo environment is unavailable or reset") are not tested. They are managed with measures: screenshots as evidence, repeated runs, test data recreated by scripts.

| ID | Risk | Type | Likel. (1–3) | Impact (1–3) | Level | Measure |
|---|---|---|---|---|---|---|
| R1 | Leave days calculated incorrectly (weekends, public holidays) | product | 2 | 3 | 6 | BVA on intervals, decision table, SQL check |
| R2 | Order created without a valid token | product | 2 | 3 | 6 | negative API tests (401) |
| R3 | Employee saved twice on double-clicking Save | product | 2 | 2 | 4 | UI test + duplicates query |
| R4 | Leave request approved by a user without the right | product | 1 | 3 | 3 | decision table on roles |
| R5 | Unclear error messages on validation | product | 3 | 1 | 3 | GUI checklist, EP on fields |
| R6 | Demo environment reset during execution | project | 3 | 2 | 6 | immediate evidence, recreated data, execution in short blocks |

::: warning 🕵️ The Tester's Eye: measurable exit criteria
"We test until the application works well" is not an exit criterion. A good criterion is **measurable** and **verifiable by someone else**: "all P1 test cases executed; zero open defects of Critical severity; at most two open Major defects, each with a documented workaround; a pass rate of the Newman collection of at least 90% on three consecutive runs". At the end, your report will state explicitly, for each criterion, whether it was met or not.
:::

::: info 🧪 Reflection Exercise
Take risk R1 and write three test cases that cover it, using three different techniques. Which technique is most likely to find a defect of the kind "the public holiday is counted as a leave day"?
:::

---

## Chapter 3: Stage 2 – Test Conditions, Test Cases and Traceability 🧠

::: info 🧠 Perspective
In Sessions 5 and 6 we practised the design techniques on isolated examples: an age field, an ATM, a supermarket loyalty scheme. Now you apply them to the same application and combine them. The difference between a junior and an experienced tester is not that the second knows more techniques, but that they know **which** technique fits each requirement.
:::

### 3.1 Minimum design requirements

Your test set must contain **at least 30 test cases** for the UI and **must** use the following techniques, each at least once, on the requirements in Annex A:

| Technique | Where to apply it (suggestion) | Minimum |
|---|---|---|
| Equivalence partitioning (EP) | the fields of the Add Employee form (name, employee ID) | 6 cases |
| Boundary value analysis (BVA) | the duration of a leave request; the length of the name | 6 cases |
| Decision table | the approval rules for a leave request (role, balance, overlap) | 1 table + the derived cases |
| State transitions | the lifecycle of a leave request | 1 diagram + coverage of all valid transitions |
| Exploratory testing | 2 sessions of 45 minutes each, with a charter and notes | 2 session reports |
| GUI checklist | the Login, Employee List, Add Employee and Leave List screens | 1 checklist of at least 15 items |

### 3.2 Example: the lifecycle of a leave request

In OrangeHRM, a leave request goes through several states. For the project we use the simplified model below, which also matches the `leave_requests.status` column in the qualiadept_hr database.

![Fig. 3 — State transition diagram for a leave request](/images/sessions/masterclass-qa-manual/qa_final_en/fig03_leave_states.png)
<span class="image-caption">**Fig. 3** — State transition diagram for a leave request:</span>

- **PENDING:** the initial state, after the employee submits the request.
- **APPROVED / REJECTED:** final states, after the decision of the supervisor or administrator.
- **CANCELLED:** the request is cancelled by the employee (from PENDING) or by the administrator (from APPROVED, before the start date).
- **The valid transitions:** 5 (submit, approve, reject, cancel from PENDING, cancel from APPROVED). Each must be covered by at least one test case.
- **Invalid transitions to test:** for example approving a request that has already been rejected, or cancelling a request that is already finalized. The application must block them.

### 3.3 Example: the decision table for approving a request

Requirement A-07 (Annex A) says: *"An annual leave request may be approved only by the employee's supervisor or by an administrator, only if the available balance covers the number of days requested, and only if it does not overlap with another approved request of the same employee."*

| Condition / Action | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| The approver is the supervisor or an admin | N | Y | Y | Y | Y |
| The balance covers the requested days | – | N | Y | Y | N |
| It overlaps with an approved request | – | – | Y | N | Y |
| Outcome | approval forbidden | "insufficient balance" error | "overlap" error | request approved | "insufficient balance" error |

Look at rule R5: when the balance is insufficient **and** there is an overlap, which message is shown? The requirement does not say. This is exactly the kind of question a tester raises in a review (Session 3) **before** execution. Note it in the plan as an open question and ask the "Product Owner" for clarification.

### 3.4 The test case template

| Field | Example |
|---|---|
| ID | TC-LV-012 |
| Title | A 1-day leave request (the lower boundary) is accepted |
| Requirement / risk | A-05 / R1 |
| Technique | BVA (2-value) |
| Priority | P1 |
| Preconditions | ESS user logged in; annual leave balance ≥ 1 day |
| Test data | Leave Type: Annual; From: 2026-03-02 (Monday); To: 2026-03-02 |
| Steps | 1. Leave → Apply. 2. Fill in the data. 3. Click Apply. |
| Expected result | The request appears in My Leave with the status "Pending Approval" and a duration of 1 day; the available balance decreases by 1. |
| Data check | `SELECT status, days FROM leave_requests WHERE emp_id = ? ORDER BY created_at DESC LIMIT 1;` → PENDING, 1 |

### 3.5 The traceability matrix

The matrix links each requirement to the test cases that cover it and to the defects found. At the end, it answers the manager's question: *"Which requirements did we test, and with what result?"*

![Fig. 4 — The traceability matrix requirements → tests → defects](/images/sessions/masterclass-qa-manual/qa_final_en/fig04_traceability.png)
<span class="image-caption">**Fig. 4** — The traceability matrix requirements → tests → defects:</span>

- **The rows:** the requirements in Annex A (A-01 … A-12) and the risks in the plan.
- **The columns:** the test cases, grouped by module.
- **The cells:** mark which case covers which requirement; the colour shows the result (passed, failed, blocked).
- **The defects column:** the link to the Jira tickets. A requirement without any test case is a **coverage gap** and must be justified in the report.

::: warning 🕵️ The Tester's Eye: exploratory testing with a charter
An exploratory session does not mean "clicking at random". It has a **charter** (mission), a fixed duration and notes. Example: *"Explore the Add Employee form with boundary data and unusual characters (diacritics, emoji, apostrophes, very long names), to discover validation and display problems. Duration: 45 minutes."* In the notes you record what you tried, what you observed, the questions that came up and the bugs found. The most interesting bugs in final projects usually come from these sessions.
:::

::: info 🧪 Reflection Exercise
For the requirement "the employee's name has between 1 and 30 characters", write the partitions (EP) and the boundary values (2-value BVA). How many test cases do you get? Which other values would you add from experience (error guessing), for example a name made only of spaces?
:::

---


<InteractiveChallenge id="qa-fp-1" />

## Chapter 4: Stage 3 – Execution and Defect Reporting in Jira 🐞

::: info 🧠 Perspective
In Session 4 you built a Jira lab and wrote your first bug. Now Jira becomes the centre of your project: every defect, every open question and every decision must leave a trace there. An evaluator who opens your Jira project must understand, without asking you anything, what you tested, what you found and what remains open.
:::

### 4.1 Setting up the Jira project

- **Project:** Scrum or Kanban type, key `QAF` (QualiAdept Final).
- **Issue types:** Epic (one per module: Login, PIM, Leave, API, Data), Story (the requirements in Annex A), Bug, Task (test activities).
- **Mandatory fields for a Bug:** Summary, Environment, Steps to Reproduce, Expected Result, Actual Result, Severity, Priority, Attachments, Linked Story.
- **Labels:** `ui`, `api`, `data`, `gui`, `exploratory`, so you can filter when reporting.
- **Dashboard:** one widget with defects by severity, one with defects by module and one with the tickets created in the last week (JQL from Session 4).

![Fig. 5 — The lifecycle of a defect in the Jira project](/images/sessions/masterclass-qa-manual/qa_final_en/fig05_bug_lifecycle.png)
<span class="image-caption">**Fig. 5** — The lifecycle of a defect in the Jira project:</span>

- **New → Open:** the defect is reported and accepted for analysis.
- **Open → In Progress → Resolved:** the developer fixes it. In our project, the developer role is simulated: you mark "Won't Fix" or "Known Issue" for demo applications you cannot fix.
- **Resolved → Verified / Reopened:** the tester performs confirmation testing and, if the fix is not good, reopens the defect.
- **Alternative states:** Rejected (not a defect), Duplicate, Deferred (postponed to another release).

### 4.2 Severity vs. priority

**Severity** describes the technical impact on the system. **Priority** describes how quickly the defect must be fixed, from the business point of view. The two do not always coincide.

![Fig. 6 — Severity vs. priority, with examples from the project](/images/sessions/masterclass-qa-manual/qa_final_en/fig06_severity_priority.png)
<span class="image-caption">**Fig. 6** — Severity vs. priority, with examples from the project:</span>

- **High severity, high priority:** the API allows an order to be created without a token. It is fixed immediately.
- **High severity, low priority:** the application crashes when you export a report with more than 10,000 rows, a feature used once a year. It is scheduled.
- **Low severity, high priority:** the company name is misspelt on the login page. It does not affect how the application works, but it affects the brand image, so it is fixed quickly.
- **Low severity, low priority:** a label misaligned by 2 pixels on a rarely used screen.

### 4.3 The bug report template

| Field | Example |
|---|---|
| Summary | [Leave] The request duration includes the 1 January public holiday |
| Environment | OrangeHRM demo, Chrome 131, Windows 11, 2026-01-12 |
| Linked Story / Risk | A-05 / R1 |
| Preconditions | Admin user logged in; the holiday calendar contains 01.01.2026 |
| Steps to Reproduce | 1. Leave → Assign Leave. 2. Employee: a test employee; type: Annual. 3. From 2025-12-29, To 2026-01-02. 4. Look at the Duration field. |
| Expected Result | Duration = 3 days (29, 30, 31 December; 1 and 2 January are days off) |
| Actual Result | Duration = 4 days |
| Severity / Priority | Major / P2 |
| Attachments | screenshot of the form; the SQL check query on qualiadept_hr |
| Notes | The behaviour must be confirmed against the holiday configuration of the demo environment |

> 💡 **Did you know?** The example above is deliberately built on the same case you found in Session 14 in the lab data (Ana Marin's request 12). In real projects, an anomaly found in the data very often leads to an interface bug, and vice versa. The tester who links the two layers gives the developer half of the diagnosis.

### 4.4 The minimum reporting requirements

- At least **8 Bug tickets** (or documented observations, if the demo application works correctly at a given point), of which at least 2 from exploratory testing and at least 2 from the API.
- Every bug has **evidence**: a screenshot or video recording for the UI, the request and response for the API, the query and result for the data.
- Every bug is **linked** to a requirement or a risk.
- An **execution report** (an export or screenshot from Zephyr Scale, TestRail or a table), with the status of each test case: Passed, Failed, Blocked, Not Run.

::: warning 🕵️ The Tester's Eye: bug, observation or question?
Not every unexpected behaviour is a bug. If the application does something different from what you expected, but the requirement says nothing about that case, you have a **question** (or a requirements defect), not a code defect. If the public demo application has a known limitation (for example, the data is reset overnight), you have an **environment observation**. Classifying correctly shows maturity: a report with 8 real bugs and 3 well-phrased questions is worth more than one with 20 "bugs", half of which are misunderstandings.
:::

::: info 🧪 Reflection Exercise
Take the first bug you found in the project and read it as if you were the developer receiving it on Monday morning, with no context. Can you reproduce it from what is written alone? What information would you be missing?
:::

---

## Chapter 5: Stage 4 – Automated API Tests with Postman and Newman 🔌

::: info 🧠 Perspective
In Sessions 8, 9 and 10 you built a collection for Simple Books API step by step: manual requests, then `pm.test` tests, variables and chaining, then running from the terminal with Newman and integrating into CI. In the project, the collection becomes a stand-alone deliverable: it must run cleanly, from scratch, on the evaluator's computer.
:::

### 5.1 The mandatory structure of the collection

The `QAF-Simple-Books` collection must be organized in folders, in execution order:

| Folder | Requests | What you check (minimum) |
|---|---|---|
| 01 Health | `GET /status` | 200, `status` = "OK", response time below a reasonable threshold |
| 02 Books | `GET /books`, `GET /books?type=fiction`, `GET /books?limit=…`, `GET /books/:bookId` | 200, the JSON structure, filtering by type, the boundaries of the `limit` parameter (1 and 20 valid; 0 and 21 invalid), 404 for a non-existent book |
| 03 Auth | `POST /api-clients` | 201 and a token; 409 for an email already registered; 400 for missing data |
| 04 Orders – CRUD | `POST /orders`, `GET /orders`, `GET /orders/:orderId`, `PATCH /orders/:orderId`, `DELETE /orders/:orderId` | 201 on creation, ID saved in a variable; 200 on reading; 204 on update and delete; 404 after deletion |
| 05 Negative | requests without a token, with an invalid token, with a non-existent `bookId`, with an invalid body | 401, 400 or 404, as appropriate; the error message makes sense |

Technical requirements:

- **At least 25 tests** (`pm.test`) in total, including schema or structure checks on the main responses.
- **No hard-coded values in the requests:** the base URL, the token and the IDs come from environment or collection variables.
- **Unique data on every run:** the API client's email is generated dynamically (for example with `{{$randomEmail}}` or a timestamp), so you do not get 409 on the second run.
- **Clean-up:** the orders created are deleted at the end of the collection.

```javascript
// Tests – POST /orders
pm.test("201 Created", () => pm.response.to.have.status(201));

const body = pm.response.json();
pm.test("The response contains created = true and an orderId", () => {
    pm.expect(body.created).to.eql(true);
    pm.expect(body.orderId).to.be.a("string").and.not.empty;
});

// save the ID for the following requests (GET, PATCH, DELETE)
pm.collectionVariables.set("orderId", body.orderId);
```

```javascript
// Pre-request Script – POST /api-clients: a unique email on every run
const stamp = Date.now();
pm.collectionVariables.set("clientEmail", `qaf.${stamp}@example.com`);
```

### 5.2 Running with Newman and the HTML report

Export the collection and the environment into the `api/` folder of your repository and run:

```bash
npm install -g newman newman-reporter-htmlextra

newman run api/QAF-Simple-Books.postman_collection.json \
  -e api/QAF-test.postman_environment.json \
  -r cli,htmlextra \
  --reporter-htmlextra-export reports/qaf-api-report.html
```

The generated HTML report is handed in together with the project. Run the collection **three times in a row** and note the pass rate of each run: if a test passes only sometimes, you have an unstable (*flaky*) test, which must be investigated and explained in the report.

### 5.3 CI integration (optional, with bonus points)

A minimal GitHub Actions workflow that runs the collection on every `push` and keeps the report as an artifact:

```yaml
name: QAF API tests
on: [push, workflow_dispatch]
jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install -g newman newman-reporter-htmlextra
      - run: >
          newman run api/QAF-Simple-Books.postman_collection.json
          -e api/QAF-test.postman_environment.json
          -r cli,htmlextra --reporter-htmlextra-export reports/qaf-api-report.html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: qaf-api-report
          path: reports/
```

![Fig. 7 — The flow of the API collection and the CI pipeline](/images/sessions/masterclass-qa-manual/qa_final_en/fig07_api_pipeline.png)
<span class="image-caption">**Fig. 7** — The flow of the API collection and the CI pipeline:</span>

- **Top:** the order of the folders in the collection. Health → Books → Auth → Orders CRUD → Negative, with the variables (`accessToken`, `orderId`) passed from one request to the next.
- **Bottom:** the CI pipeline. A `push` to the repository starts the workflow, Newman runs the collection, and the HTML report is saved as an artifact, even if some tests fail (`if: always()`).
- **What it means for the project:** the evaluator sees the latest run and its result without installing anything.

::: warning 🕵️ The Tester's Eye: the token in the public repository
The most frequent mistake in final projects is an access token saved in the exported environment file and pushed to a **public** repository. Even if the Simple Books API token does not protect real data, the habit is dangerous: in real projects, a token leaked on GitHub can be used by anyone within minutes. Before exporting, clear the secret values (`accessToken`) from the environment and let the collection generate them at run time. In CI, real secrets are kept in *GitHub Secrets*, not in the code.
:::

::: info 🧪 Reflection Exercise
Run the collection twice in a row, without any change. Do all the tests pass the second time too? If not, what is the cause (fixed data, the order of the requests, the state of the server)? How would you make the collection **idempotent**, that is, produce the same result on every run?
:::

---

## Chapter 6: Stage 5 – SQL Checks on the Data Layer 🗄️

::: info 🧠 Perspective
In Session 14 you built a library of QA checks: duplicates, orphans, business rules, reconciliation. In the project you use it on the lab data to show that you can go down from a UI scenario all the way to the rows in the table. The evaluator is not looking for complicated queries, but for the **correct link** between scenario, query and conclusion.
:::

### 6.1 How to link a UI scenario to an SQL check

For each important UI scenario you write a pair: the **simulated effect** (what the application would have done in the database, written as an `INSERT` or `UPDATE` in a transaction) and the **check** (the query that proves the effect is correct and complete). At the end you `ROLLBACK`, so the lab data stays clean for the next check (Session 13).

![Fig. 8 — Tracing a scenario: UI → API → DB](/images/sessions/masterclass-qa-manual/qa_final_en/fig08_trace.png)
<span class="image-caption">**Fig. 8** — Tracing a scenario: UI → API → DB:</span>

- **Step 1 (UI):** the user's action, for example Elena Ionescu approving leave request 5.
- **Step 2 (API / back end):** the request that should be sent, for example a `PATCH` with the new status.
- **Step 3 (DB):** the expected effect in `leave_requests`: `status = 'APPROVED'`, `approved_by = 2`.
- **Step 4 (check):** the query that confirms the effect **and** the absence of side effects (no other row changed, no overlapping request approved).

```sql
START TRANSACTION;

-- the simulated effect: supervisor Elena Ionescu (emp_id 2) approves request 5 of George Tudor
UPDATE leave_requests
SET status = 'APPROVED', approved_by = 2
WHERE leave_id = 5 AND status = 'PENDING';

-- check 1: the row was changed correctly
SELECT leave_id, emp_id, status, approved_by
FROM leave_requests
WHERE leave_id = 5;                               -- APPROVED, 2

-- check 2: the approver is indeed the employee's manager
SELECT l.leave_id, e.manager_id, l.approved_by,
       (e.manager_id = l.approved_by) AS correct_approver
FROM leave_requests l
JOIN employees e ON e.emp_id = l.emp_id
WHERE l.leave_id = 5;                             -- correct_approver = 1

-- check 3: no other request of the same employee has changed
SELECT COUNT(*) AS george_approved_requests
FROM leave_requests
WHERE emp_id = 9 AND status = 'APPROVED';         -- 1 (only request 5)

ROLLBACK;                                         -- the lab data stays unchanged
```

### 6.2 The 10 mandatory checks

The file `05_sql/qaf_data_checks.sql` must contain at least the following checks, each with a comment explaining the rule, the expected result and the result obtained on qualiadept_hr:

| # | Check | Rule tested | Reference result on qualiadept_hr |
|---|---|---|---|
| 1 | Number of rows per table | the test environment is the expected one | 5 / 15 / 14 / 4 / 17 / 12 |
| 2 | New employee: insert + uniqueness | an email appears only once | after the `INSERT`: 1 occurrence; a second `INSERT` with the same email is rejected (error 1062) |
| 3 | Approving a request (the scenario above) | status, approver, no side effects | APPROVED, approver = manager |
| 4 | Employees without a department | business integrity | Radu Stan |
| 5 | Incomplete 1:1 relationship | every employee has details | Simona Pavel |
| 6 | Total allocation > 100% | a rule across several rows | Cristian Stoica, 120% |
| 7 | Status vs. approver | approved or rejected requests have an approver | 0 rows |
| 8 | Days vs. interval | the days do not exceed the calendar interval | 0 rows; request 12 flagged as a business question |
| 9 | Reconciliation with the dashboard | "Pending requests" = the number in the DB | 3 |
| 10 | Finished projects with active members | missing rule or data defect | Mobile Banking QA, E-commerce Checkout |

### 6.3 The data-quality report

As a final step, combine the checks that return problems into a single report, with `UNION ALL`. Such a report can be run daily on a test environment and can even be added to a CI pipeline.

```sql
SELECT 'employee_without_department' AS check_name, 'employees' AS entity, e.emp_id AS id,
       CONCAT(e.first_name, ' ', e.last_name) AS details
FROM employees e
WHERE e.dept_id IS NULL
UNION ALL
SELECT 'empty_department', 'departments', d.dept_id, d.name
FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id)
UNION ALL
SELECT 'missing_details', 'employees', e.emp_id, CONCAT(e.first_name, ' ', e.last_name)
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employee_details ed WHERE ed.emp_id = e.emp_id)
UNION ALL
SELECT 'allocation_over_100', 'employees', ep.emp_id, CONCAT(SUM(ep.allocation_pct), '%')
FROM employee_projects ep
GROUP BY ep.emp_id
HAVING SUM(ep.allocation_pct) > 100
UNION ALL
SELECT 'finished_project_with_members', 'projects', p.project_id, p.name
FROM projects p
WHERE p.end_date < '2026-01-01'
  AND EXISTS (SELECT 1 FROM employee_projects ep WHERE ep.project_id = p.project_id)
ORDER BY check_name, id;
-- reference result: 6 rows (Radu Stan, Research, Simona Pavel,
-- Cristian Stoica 120%, Mobile Banking QA, E-commerce Checkout)
```

::: warning 🕵️ The Tester's Eye: the conclusion, not just the query
A query without a conclusion is just a syntax exercise. For each row in the data-quality report, write in the deliverable **what it means** for the business and **what you recommend**: "Radu Stan has no department: if he is a new employee, the application should require the department on save (missing requirement); if it is a migration error, the data must be corrected before release." This is the difference between a tester who runs SQL and a tester who **uses** it.
:::

::: info 🧪 Reflection Exercise
Choose a business rule from Annex A that **cannot** be checked from the interface alone (for example, that a deleted request leaves no orphan rows). Write the query that checks it. Which side effect of a UI action would you only discover this way?
:::

---

## Chapter 7: Stage 6 – The Final Test Report and the Presentation 🎤

::: info 🧠 Perspective
In Session 2 we said that the test plan ends with exit criteria. The final report is the answer to those criteria: what you promised, what you did, what you found and what you recommend. It is the document the manager actually reads, sometimes only the first page. That is why the first page must contain the conclusion.
:::

### 7.1 The structure of the final report (Test Summary Report)

| # | Section | Content |
|---|---|---|
| 1 | Executive summary | 5–7 lines: what was tested, the overall result, the recommendation (Go / No-Go / Go with conditions) |
| 2 | Scope covered | which modules and requirements were tested; what remained untested and why |
| 3 | Execution metrics | cases planned / executed / passed / failed / blocked; API tests passed on each run |
| 4 | Defects | number by severity and by module; top 5 defects, with impact and status |
| 5 | Exit criteria | each criterion from the plan: met or not, with the evidence |
| 6 | Residual risks | the risks from the plan that remain open and the proposed measures |
| 7 | Data quality | the result of the SQL report and its interpretation |
| 8 | Lessons learned | what you would do differently; what worked well |

| Metric (example) | Value |
|---|---|
| UI test cases planned / executed | 34 / 32 |
| Passed / failed / blocked | 25 / 7 / 2 |
| API tests (pm.test) passed, over three runs | 27/28 · 27/28 · 28/28 |
| Defects reported (Critical / Major / Minor / Trivial) | 0 / 3 / 5 / 2 |
| Requirements covered by at least one test | 12 / 12 |
| Recommendation | Go with conditions: fix the 3 Major defects before release |

### 7.2 The presentation (10 minutes)

1. **Minutes 1–2:** the context and the conclusion. You start with the recommendation, not with the story.
2. **Minutes 3–5:** the 2–3 most important defects, demonstrated live or with a recording, and their impact.
3. **Minutes 6–7:** the Newman run (live or in CI) and the HTML report.
4. **Minute 8:** the data-quality report and what it means.
5. **Minutes 9–10:** residual risks, lessons learned, questions.

::: tip 💡 QualiAdept Analogy: "The doctor giving you your test results"
A good doctor does not hand you a stack of pages full of numbers. They first tell you the conclusion ("you are healthy, but you need to keep an eye on your cholesterol"), then show you the two or three values that matter and tell you what to do. The rest of the results are an appendix, for anyone who wants the details. Your final report works the same way: the conclusion and the recommendation on the first page, the evidence in the appendices.
:::

::: info 🧪 Reflection Exercise
Write the executive summary of your report in at most 7 lines. Give it to someone who does not work in IT. Do they understand whether the application is ready for release, and why?
:::

---


<InteractiveChallenge id="qa-fp-2" />

## Chapter 8: The Grading Rubric, the Schedule and the Submission Checklist ✅

::: info 🧠 Perspective
In Session 15 we said that the ISTQB exam is approached like a testing project, with clear exit criteria. The Final Project also has exit criteria: the rubric below. You receive it from the start, so you know exactly what you will be graded on. It is, in fact, the specification of your deliverable.
:::

### 8.1 The grading rubric (100 points + 5 bonus)

| Deliverable | Points | What the evaluator looks for |
|---|---|---|
| The test plan | 15 | all 12 sections; relevant risks, with level and measures; measurable exit criteria |
| Test design | 20 | at least 30 cases; all mandatory techniques, applied correctly; complete traceability; 2 documented exploratory sessions |
| Execution and Jira | 20 | at least 8 reproducible bugs, with evidence; justified severity and priority; a tidy Jira project, with a dashboard |
| Postman collection and Newman | 20 | folder structure; at least 25 tests; variables, chaining, dynamic data; htmlextra report; three documented runs |
| SQL checks | 10 | the 10 checks, with result and conclusion; the data-quality report |
| Final report and presentation | 15 | a clear conclusion on the first page; correct metrics; the exit criteria evaluated; the presentation on time |
| **Bonus:** a working CI pipeline | +5 | a workflow that runs the collection on `push` and keeps the report as an artifact |

**Thresholds:** pass from 60 points, distinction from 85 points.

![Fig. 9 — The weight of each deliverable in the final grade](/images/sessions/masterclass-qa-manual/qa_final_en/fig09_rubric.png)
<span class="image-caption">**Fig. 9** — The weight of each deliverable in the final grade:</span>

- **Design, execution and API (60 points):** the heart of the project, that is, the hands-on testing activities.
- **The plan and the report (30 points):** the big-picture thinking: what you test, why and what conclusion you draw.
- **SQL (10 points):** the proof that you can check the data layer.
- **The CI bonus (+5):** for those who also want to show skills in automating the run.

### 8.2 The three-week schedule

![Fig. 10 — The project schedule and the checkpoints](/images/sessions/masterclass-qa-manual/qa_final_en/fig10_timeline.png)
<span class="image-caption">**Fig. 10** — The project schedule and the checkpoints:</span>

- **Week 1:** the test plan, risk analysis and test design. **Checkpoint 1** (end of the week): the plan and the first 15 test cases, sent for feedback.
- **Week 2:** UI test execution, the exploratory sessions, reporting bugs in Jira and building the Postman collection. **Checkpoint 2:** the Jira project and a first version of the collection.
- **Week 3:** the SQL checks, the Newman runs (and CI, optional), the final report and the presentation. **Final delivery** at the end of the week.

![Photo 2 — A simple Kanban board, with To Do, In Progress and Done columns. Your Jira project follows the same logic, in digital form.](/images/sessions/masterclass-qa-manual/photos/qa_final_kanban.jpg)
<span class="image-caption">**Photo 2** — A simple Kanban board, with To Do, In Progress and Done columns. Your Jira project follows the same logic, in digital form. Source: Jeff.lasovski, Wikimedia Commons, license CC BY-SA 3.0</span>

### 8.3 The structure of the submission repository

```
qaf-<first-last-name>/
├── README.md                     ← how to run everything, Jira link, summary
├── 01_plan/Test_Plan.pdf
├── 02_design/
│   ├── test_cases.xlsx           ← or a Zephyr / TestRail export
│   ├── traceability_matrix.xlsx
│   ├── leave_state_diagram.png
│   └── exploratory_sessions.md
├── 03_execution/
│   ├── execution_report.pdf
│   └── evidence/                 ← screenshots, recordings
├── 04_api/
│   ├── QAF-Simple-Books.postman_collection.json
│   ├── QAF-test.postman_environment.json   ← no saved tokens!
│   └── reports/qaf-api-report.html
├── 05_sql/
│   ├── qaf_data_checks.sql
│   └── results.md
├── 06_report/
│   ├── Test_Summary_Report.pdf
│   └── slides.pdf
└── .github/workflows/api-tests.yml       ← bonus
```

### 8.4 The pre-submission checklist

| Check | Done |
|---|---|
| The README explains, step by step, how the evaluator runs the collection and the queries | ☐ |
| The plan contains measurable exit criteria, and the report evaluates each of them | ☐ |
| Every test case has an ID, requirement, technique, steps and expected result | ☐ |
| Every bug has reproducible steps, expected and actual results, evidence and a justified severity | ☐ |
| The collection runs from scratch, three times in a row, without manual changes | ☐ |
| The exported environment file contains no tokens or passwords | ☐ |
| The SQL queries run on a clean database created with `SAMPLE_DB.sql` | ☐ |
| There is no real personal data anywhere in the project | ☐ |
| The presentation fits into 10 minutes (timed) | ☐ |

### 8.5 Frequently asked questions

- **The demo application does not work exactly as described in the requirements in Annex A. What do I do?** Exactly what a tester would do in a real project: document the difference. Some requirements in Annex A are written by QualiAdept for the project and may differ from the behaviour of the demo application. The difference is either a defect or a question for the Product Owner. Both are valuable, if well argued.
- **My data has disappeared from OrangeHRM demo.** The environment is reset periodically. Take evidence immediately after each test and build your test data so you can recreate it quickly.
- **Simple Books API answers with 429 or is slow.** It is a public, shared environment. Run again later and document the observation; do not increase the number of requests to "force" the result.
- **Do I absolutely have to find 8 real bugs?** You must document at least 8 findings: bugs, requirements defects or observations. Quality and reasoning matter more than the number.

---

## Annex A: The Business Requirements (the Test Basis)

The requirements below are the test basis of the project. Some describe the behaviour of the demo application, others are **business rules set by QualiAdept for the project**. They may differ from the real behaviour of the application, and the differences must be reported.

| ID | Module | Requirement |
|---|---|---|
| A-01 | Login | A user with valid credentials reaches the Dashboard; invalid credentials show "Invalid credentials", without indicating which field is wrong. |
| A-02 | Login | The Username and Password fields are mandatory; an empty field shows the message "Required" below the field. |
| A-03 | PIM | When adding an employee, First Name and Last Name are mandatory and have at most 30 characters each. |
| A-04 | PIM | The Employee Id is unique; the system proposes an ID automatically, and an ID that already exists is rejected with an error message. |
| A-05 | Leave | The duration of a request is calculated in working days, excluding weekends and the configured holidays. |
| A-06 | Leave | (Project rule) An annual leave request has between 1 and 30 working days. |
| A-07 | Leave | A request may be approved only by the employee's supervisor or by an administrator, only if the balance covers the requested days and only if it does not overlap with an approved request. |
| A-08 | Leave | The states of a request are: Pending, Approved, Rejected, Cancelled; the allowed transitions are those in Fig. 3. |
| A-09 | PIM | Searching employees by name also works for partial names, regardless of capitalization. |
| A-10 | API | Operations on orders (`/orders`) require a valid Bearer token; without a token, the response is 401. |
| A-11 | API | The `limit` parameter of `GET /books` accepts values between 1 and 20; `type` accepts `fiction` or `non-fiction`. |
| A-12 | API | An order can be created, read, updated (the customer's name) and deleted; after deletion, reading it returns 404. |

---

## Bonus Chapter: Launches That Failed the Reality Test 🕰️

::: info 🧠 Perspective
The Final Project simulates the last step before a release: the Go / No-Go decision. The three stories below show what happens when that decision is taken without enough evidence: a payroll system launched too early, an infrastructure upgrade that was not properly tested, and a record sales day for which capacity had not been validated.
:::

### B.1 Queensland Health: the payroll system that did not pay correctly (2010)

In March 2010, the health department of the Australian state of Queensland launched a new payroll system for about 78,000 employees, implemented by IBM on the basis of SAP products. In the following weeks, tens of thousands of employees were paid incorrectly: some too little, some not at all, some too much. The payroll rules were extremely complex (tens of thousands of combinations of shifts, allowances and contracts), and the system was launched even though testing had not shown that it handled them correctly.

A government commission of inquiry in 2013 described the project as one of the greatest failures of public administration in Australia. The total cost of the system and its remediation was estimated at more than one billion Australian dollars, and the state government temporarily barred IBM from new public contracts. IBM disputed some of the findings.

**The lesson for the Final Project:** exit criteria exist to be respected. If the tests have not shown that the complex rules (in your case, the leave-day calculation or the approval rules) work, the right recommendation is "No-Go" or "Go with clear conditions", even when the deadline is pressing.

### B.2 RBS and NatWest: the upgrade that froze millions of accounts (June 2012)

In June 2012, an upgrade of the CA-7 software, which scheduled the overnight batch processing of the Royal Bank of Scotland group, failed. The attempt to roll back to the previous version broke the order of the jobs, and payments and balances were no longer updated. About 6.5 million customers of RBS, NatWest and Ulster Bank were affected: salaries not received, payments blocked, wrong balances. For Ulster Bank customers, the problems lasted for weeks.

In 2014, the British regulators (the FCA and the PRA) fined the group a total of 56 million pounds, and the investigations highlighted the lack of sufficiently robust testing and rollback procedures.

**The lesson for the Final Project:** maintenance testing (Session 15, question 14) is not optional just because "the functionality does not change". An infrastructure upgrade needs regression tests and a **tested** rollback procedure, not just a written one.

![Photo 3 — The Royal Bank of Scotland headquarters at Gogarburn, near Edinburgh. In June 2012, a failed upgrade of the overnight batch-processing system affected millions of the group's customers.](/images/sessions/masterclass-qa-manual/photos/qa_final_rbs.jpg)
<span class="image-caption">**Photo 3** — The Royal Bank of Scotland headquarters at Gogarburn, near Edinburgh. In June 2012, a failed upgrade of the overnight batch-processing system affected millions of the group's customers. Source: Graeme Yuill (geograph.org.uk), Wikimedia Commons, license CC BY-SA 2.0</span>

### B.3 Amazon Prime Day: the home page down at the start (July 2018)

On 16 July 2018, at the start of the annual Prime Day sales event, many users of the Amazon website saw error pages, with the famous dog pictures, instead of the deals. According to internal documents later quoted by the press, the systems failed to scale up their capacity automatically in time, and the engineers had to add servers manually and temporarily turn away part of the traffic. The problem was resolved within a few hours, but press estimates of the lost sales reached tens of millions of dollars.

**The lesson for the Final Project:** there are risks you cannot test on a public environment (in our project, load testing is forbidden), but which you must **name** in the plan and in the final report, as residual risks. A good tester does not only say what they tested, but also what they could not test and what should be done before a day of record traffic.

![Photo 4 — An Amazon fulfillment center in Troutdale, Oregon. Behind record sales days there are not only warehouses, but also an IT infrastructure that must scale up its capacity quickly.](/images/sessions/masterclass-qa-manual/photos/qa_final_amazon.jpg)
<span class="image-caption">**Photo 4** — An Amazon fulfillment center in Troutdale, Oregon. Behind record sales days there are not only warehouses, but also an IT infrastructure that must scale up its capacity quickly. Source: Tedder, Wikimedia Commons, license CC BY-SA 4.0</span>

::: info 🧪 Reflection Exercise
For each of the three stories, phrase the exit criterion that, had it been respected, would have stopped or postponed the release. Then check: does your test plan have a similar criterion?
:::

---

**Good luck with the Final Project!** You now have everything you need to see it through: the mindset, the techniques, the tools and a clear grading rubric. And when you finish it, you will have more than a submitted project. You will have the first piece of your portfolio as a professional tester.


<InteractiveChallenge id="qa-fp-3" />
