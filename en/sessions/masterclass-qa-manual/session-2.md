# Session 2: Test Planning (Test Plan)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What is a Test Plan and why is it vital? 🗺️

::: info 🧠 Perspective
In Session 1 we learned to think like detectives: curious, sceptical, attentive to detail. In Session 1.2 we found out that we can't test everything and that risk must guide our choices. Now we take the natural next step: we learn to be "heads of operations". A good detective without an investigation plan chases every rumour; a test team without a plan tests the login page three times and completely forgets about payments. The Test Plan is not a bureaucratic formality but the map that stops us getting lost in the complexity of software and overrunning budgets or deadlines.
:::

### 1.1 Definition of the Test Plan

**Definition (ISTQB):** A Test Plan is documentation describing the test objectives to be achieved and the means and the schedule for achieving them, organised to coordinate testing activities.

Put simply, the plan answers the questions **what** we test, **why**, **how**, **who**, **with what**, **when** and **when we stop**.

- **The document's role:** It works as a "contract" between the test team and the rest of the project: developers, managers, the Product Owner, the customer.
- **Who writes it:** Usually the Test Manager, the Test Lead or a senior QA, but the whole team contributes technical details, estimates and risks.
- **When it is written:** In the planning phase, as soon as the business requirements are clear enough. In Agile teams, the plan is updated for every release or sprint.
- **Who approves it:** The key stakeholders, for example the project manager and the Product Owner, and in projects with an external customer, the customer themselves.

### 1.2 Why do we need a plan?

Without a plan, testing becomes subjective and inefficient. Here is what we gain with a good plan:

- **A clear scope:** We know exactly what we test and, just as importantly, what we **don't** test. For example, we test the web version but not the mobile app.
- **Resources:** We know how many people we need, which devices and licences must be obtained, which database access and which test accounts we need.
- **Risks:** We anticipate problems ("If the test environment goes down, how do we recover the time?") and decide where to focus effort.
- **Time control:** We set clear milestones: when we start, when we finish test design, when we deliver the final verdict.
- **Communication and transparency:** Anyone on the project can open the plan and understand the approach, the status and the success criteria.
- **Protection for the team:** An approved plan shows that the limitations were discussed and accepted in advance.

### 1.3 The plan in the ISTQB test process

The plan doesn't stand alone. The CTFL v4.0 syllabus describes the test process as a set of activity groups which, in practice, overlap and repeat:

- **Test planning:** defining the objectives and the approach.
- **Test monitoring and control:** comparing progress with the plan and taking corrective action.
- **Test analysis:** "what to test?": we analyse the test basis and identify test conditions.
- **Test design:** "how to test?": we turn conditions into test cases and identify the data needed.
- **Test implementation:** we prepare the environment, data, scripts and execution suites.
- **Test execution:** we run the tests, compare results and report defects.
- **Test completion:** we archive, draw conclusions and hold a lessons-learned session.

![Fig. 1 — The ISTQB test process: planning as the starting point](/images/sessions/masterclass-qa-manual/qa_s2_en/fig01_test_process.png)
<span class="image-caption">**Fig. 1** — The ISTQB test process: planning as the starting point:</span>

- **The first box (dark blue):** Planning sets the rules of the game.
- **The band above:** Monitoring and control run throughout the process.
- **The central flow:** Analysis → design → implementation → execution → completion.
- **The return arrow:** What we learn during execution can change the plan; the plan is a living document.

### 1.4 Test Strategy vs. Test Plan

This is a classic trick question in interviews:

| Criterion | Test strategy / policy | Test plan |
|---|---|---|
| Level | Organisation or programme | Project, release, test level or sprint |
| The question | "How do we test, in general, in our company?" | "How do we test OrangeHRM in this release?" |
| Example | "All projects use Jira, and new code has at least 80% unit test coverage." | "We test the PIM and Leave modules on Chrome and Firefox, from 3 to 14 March." |
| Lifetime | Stable, rarely revised | Dynamic, updated along the way |

> 💡 **Did you know?** The test plan is a "living document". If a new feature that wasn't in the original plan appears during the project, the document must be updated. A plan that isn't kept up to date becomes a useless piece of paper describing a project that no longer exists.

::: tip 💡 QualiAdept Analogy: "The Everest expedition"
You want to climb Everest. The chaotic approach: you grab your backpack and go. Maybe you forget the oxygen, maybe you don't have enough people for the tents, maybe the storm catches you without shelter. The approach with a plan: the scope is to reach the summit and come back safely; the resources are five Sherpas, twenty oxygen cylinders and food for thirty days; the risks are avalanches and frostbite, with the fallback plan "if the weather turns, we wait at Camp 2"; the entry criterion says we don't start the climb until we have a favourable forecast, and the exit criterion says that at 2 p.m. we turn back, however close we are to the summit. The plan doesn't climb the mountain for you, but it makes sure that, once you're up there, you have everything you need not to fail.
:::

![Photo 1 — Mount Everest seen from Kala Patthar](/images/sessions/masterclass-qa-manual/photos/qa_s2_everest.jpg)
<span class="image-caption">**Photo 1** — Mount Everest: no serious expedition sets off without a detailed plan of resources, risks and turnaround criteria. Source: Pavel Novak, Wikimedia Commons, license CC BY-SA 2.5</span>

::: warning 🕵️ The Tester's Eye: the project without a map and "what we DON'T test"
- **Scenario A – No plan:** A team of five testers receives a new application. The manager says: "Find bugs, don't waste time on documents." After two weeks, three testers have checked the same login page, nobody has tested payments, and the test environment has been wiped by a developer who didn't know QA was using it. A plan would have divided the areas between testers and "reserved" the test environment.
- **Scenario B – Life-saving out-of-scope:** The plan clearly states: "Security testing (penetration testing) is not within the scope of this project; it will be contracted separately." At the end, the customer asks why no hacking tests were done. The signed plan shows that the limitation was discussed and accepted, and the team isn't put in the position of being blamed for something it wasn't asked to do.
:::

::: info 🧪 Reflection Exercise
Think about OrangeHRM's "Leave" module:

1. What is the biggest product risk you can see?
2. Which technical resources do you need? (Hint: accounts with different roles, database access, test data for balances.)
3. What would you explicitly put out of scope to protect the team?
:::

---

## Chapter 2: Anatomy of a Test Plan – section by section 🧬

::: info 🧠 Perspective
We've established why we need a plan. Now we take it apart into its "organs". A professional plan follows a logical structure, historically inspired by the IEEE 829 standard and, today, by ISO/IEC/IEEE 29119-3, which describes test documentation. You don't have to copy a standard line by line; you have to understand what problem each section solves, so you can write the right plan for your project.
:::

![Fig. 2 — Anatomy of a Test Plan](/images/sessions/masterclass-qa-manual/qa_s2_en/fig02_test_plan_anatomy.png)
<span class="image-caption">**Fig. 2** — Anatomy of a Test Plan:</span>

- **The "Context" block (blue):** Introduction, scope and what we don't test.
- **The "Approach" block (green):** Strategy, test levels and types, techniques.
- **The "Organisation" block (orange):** Roles, schedule, environment, tools.
- **The "Control" block (red):** Entry, exit, suspension and resumption criteria, risks.
- **The "Outputs" block (purple):** Deliverables and approvals.

### 2.1 Identification and context

- **ID and version:** for example "TP-OHRM-2.0, version 1.3, 12 March". The plan has a version history, like any living document.
- **Introduction and objectives:** which application, which release, which quality objectives. For example: "Functional verification of the PIM and Leave modules in OrangeHRM 5.x before go-live at customer ACME."
- **References and the test basis:** the documents from which we derive tests: user stories, specifications, mock-ups, standards.

### 2.2 Scope

This is the boundary of your project. Without a well-defined scope, the team risks testing too much or too little.

- **In scope:** the features, platforms and test types included.
  - OrangeHRM example: "Admin module – user management; PIM module – adding and editing employees; Leave module – requesting, approving and balances; login and password reset."
- **Out of scope:** what we don't test, with the reason.
  - OrangeHRM example: "Performance testing above 1,000 concurrent users (planned for the next release); browsers no longer supported by their vendor; the Recruitment module (not yet delivered)."

### 2.3 Test approach

Here you describe **how** you test: the test levels (system, system integration, acceptance), the test types (functional, regression, usability), the techniques (equivalence partitioning, boundary values, decision tables, exploratory testing), the split between manual and automated testing and how test data will be managed.

### 2.4 Roles and responsibilities

Clear roles prevent "I thought my colleague was doing it" situations.

| Role | Responsibilities in the OrangeHRM project |
|---|---|
| Test Manager / Test Lead | Writes and updates the plan, monitors progress and risks, reports to stakeholders, signs off the final report |
| QA Engineer (Tester) | Analyses requirements, writes and executes test cases, reports and re-tests defects |
| Developer | Fixes defects, writes unit tests, delivers builds with release notes |
| Product Owner | Clarifies requirements, prioritises defects, takes part in acceptance testing |
| DevOps / Administrator | Prepares and maintains test environments, performs deployments |

### 2.5 Schedule and milestones

Testing can't go on forever. The plan contains clear dates and dependencies.

![Fig. 3 — Example test schedule for an OrangeHRM release (Gantt chart)](/images/sessions/masterclass-qa-manual/qa_s2_en/fig03_gantt.png)
<span class="image-caption">**Fig. 3** — Example test schedule for an OrangeHRM release (Gantt chart):</span>

- **The blue bars:** Preparation activities: the plan, analysis, test design.
- **The orange bars:** Execution in two cycles, plus regression.
- **The green diamonds:** The milestones (M1–M4): plan approved, tests ready, execution complete, final report.
- **The dotted line:** The dependency between the developers delivering the build and the start of execution.

The Gantt chart is named after the American engineer Henry Gantt, who popularised it in the early 20th century for production planning. More than a hundred years later, you'll see it in almost every project management tool.

![Photo 2 — Henry Laurence Gantt, engineer and management consultant](/images/sessions/masterclass-qa-manual/photos/qa_s2_gantt.jpg)
<span class="image-caption">**Photo 2** — Henry L. Gantt, whose name is carried by the planning charts still used in software projects today. Source: John R. Dunlap (ed.), Wikimedia Commons, license Public domain</span>

### 2.6 Test environment and tools

- **The environment:** servers, URLs, databases, browser and operating system versions, mobile devices.
- **Test data:** accounts for each role (Admin, ESS – employee, Supervisor), fictitious employees with known balances, anonymised data. Never real customers' personal data.
- **Tools:** Jira for defects, TestRail or Zephyr Scale for test cases (Session 4), Postman for APIs (Module 3), an SQL client for database checks (Module 4).

### 2.7 Entry and exit criteria

These are the "customs checkpoints" of the test process. In Agile terminology, entry criteria are close to the **Definition of Ready**, and exit criteria to the **Definition of Done**.

- **Entry criteria:** what must be ready before we start.
  - The test plan approved.
  - The test environment available and checked with a smoke test.
  - The build delivered, installed and accompanied by release notes.
  - Test data and accounts prepared.
- **Exit criteria:** when we consider ourselves done.
  - 100% of planned tests executed.
  - At least 95% of tests passed; the rest analysed, with a documented decision.
  - Zero open critical or major defects.
  - Open minor defects explicitly accepted by the Product Owner.
  - All in-scope requirements covered by at least one test (100% traceability).

![Fig. 4 — Entry and exit criteria: the checkpoints of the test process](/images/sessions/masterclass-qa-manual/qa_s2_en/fig04_entry_exit.png)
<span class="image-caption">**Fig. 4** — Entry and exit criteria: the checkpoints of the test process:</span>

- **The left gate:** We don't enter execution until the entry conditions are ticked off.
- **The central area:** Execution, with the possibility of suspension and resumption.
- **The right gate:** We don't declare testing complete until the exit conditions are met.
- **The exit at the bottom:** If an exit criterion isn't met, the release decision becomes a documented management decision, with the risks explicitly accepted.

### 2.8 Suspension and resumption criteria

What do we do if "the film snaps"?

- **Suspension criteria:** we stop testing when a major blocker makes continuing pointless. For example: the application crashes right after login; more than 30% of smoke tests fail; the test environment is unavailable for more than 4 hours.
- **Resumption criteria:** we restart when the developers deliver a documented fix for the problem that caused the suspension and the smoke test passes again.

### 2.9 Risks, deliverables and approvals

- **Risks:** the list of product and project risks from Session 1, with the estimated level and mitigation measures.
- **Test deliverables:** the plan, test cases, progress reports, defect reports, the final test completion report.
- **Approvals (sign-off):** who approves the plan and who signs off the final report.

> 💡 **Did you know?** In Agile projects the plan is usually much shorter and may focus on a single release or sprint. We no longer write 50-page documents but "lean" plans of 2–5 pages, often directly in Confluence or in the description of a Jira Epic. The logical structure stays the same, though.

::: tip 💡 QualiAdept Analogy: "Organising a wedding"
You're organising a wedding (QA Lead), and your test plan is the running order of the event. In scope are the ceremony, the meal and the music; transporting guests from the airport is out of scope, because someone else handles it. The cooks (developers) cook, the waiters (testers) taste and check that the food is hot, and the groom (Product Owner) decides the order of the songs. Entry criterion: we don't start the meal until the guests have arrived and the caterer's food is here. Suspension criterion: if the power goes out, the party stops until the electrician arrives. Exit criterion: the wedding ends when the cake has been cut and the guests have received their favours. Without a running order, the main course might arrive before the starter.
:::

::: warning 🕵️ The Tester's Eye: the "unplanned" bug and the pressure of launch
- **Scenario A:** A tester spends four hours investigating a slow page. The manager asks why. In the plan, performance testing is out of scope. The right move would have been: a short note in Jira with the observation, flagging the risk to the Test Lead and returning to the planned priorities. The plan doesn't forbid you from noticing things; it helps you stay focused.
- **Scenario B:** The customer wants to go live on Friday. There are 10 open defects, 2 of them critical. The exit criteria say clearly: zero open critical defects. The tester doesn't say "I don't want us to launch", but "the agreed exit criteria haven't been met; here are the concrete risks". The decision belongs to management, but now it is an informed one.
:::

::: info 🧪 Reflection Exercise
Define the exit criteria for testing OrangeHRM's Recruitment module:

1. What minimum percentage of passed tests do you accept? Why not 100%?
2. What do you do with cosmetic defects (for example typos)? Do they block the release or not?
3. What traceability condition do you set?
4. Write a realistic suspension criterion for this module.
:::

---


<InteractiveChallenge id="qa-s2-1" />

## Chapter 3: Requirements analysis, test conditions and traceability 🔎

::: info 🧠 Perspective
An elite tester doesn't wait for the application to start working. They start the moment they receive the documentation. We saw in Session 1.2 that early testing saves money; now we learn the concrete technique. Requirements analysis is a form of static testing (which we explore in Session 3), in which we "hunt" logical defects before they are programmed. If the requirement is ambiguous, the code will be wrong and your test will be confused.
:::

### 3.1 The test basis: where requirements come from

The test basis is everything we use as a source for test analysis and design:

- **User stories (in Agile):** "As an employee, I want to request leave from the application, so that I no longer fill in paper forms." Together with their **acceptance criteria**.
- **Software requirements specifications (SRS):** detailed documents with rules, diagrams and use cases.
- **Mock-ups and wireframes:** the visual design of the screens.
- **Regulations and standards:** for example GDPR for employees' personal data.
- **The existing system:** when we replace an old application, its behaviour is also a source of requirements.

### 3.2 What we look for in a requirement

A bad requirement is the root of many production defects. We look for:

- **Ambiguity:** words such as "fast", "easy", "sometimes", "approximately", "etc.". "The page must load quickly" – does quickly mean 1 second or 10?
- **Incompleteness:** the error behaviour is missing. The requirement says how you log in, but not what happens after five wrong passwords.
- **Inconsistency:** two requirements that contradict each other. Screen A says inactive employees appear in the list, screen B says they don't.
- **Untestability:** requirements that can't be verified objectively. "Users must be satisfied" isn't testable; "90% of test users complete a leave request in under 2 minutes" is.
- **Missing business rules:** who approves, what limits exist, what happens at boundary values.

### 3.3 Test conditions: the answer to "WHAT do we test?"

A **test condition** is a testable aspect of a component or system identified as a basis for testing.

- **The requirement:** "The user must be able to log in to OrangeHRM with a valid username and password."
- **The derived test conditions:**
  - Login with valid credentials.
  - Behaviour with a non-existent username.
  - Behaviour with a wrong password.
  - Case sensitivity for username and password.
  - Behaviour with empty fields.
  - Account lockout after a number of failed attempts (if the requirement exists; if not, it becomes a question for the Product Owner).
  - Error messages don't reveal whether the username exists (a security aspect).

![Fig. 5 — From the test basis to test cases](/images/sessions/masterclass-qa-manual/qa_s2_en/fig05_basis_to_cases.png)
<span class="image-caption">**Fig. 5** — From the test basis to test cases:</span>

- **Level 1 (Test basis):** user stories, specifications, mock-ups.
- **Level 2 (Test conditions):** "what we test", the result of analysis.
- **Level 3 (Test cases):** "how we test", the result of design.
- **Level 4 (Procedures and suites):** the order of execution, the result of implementation.
- **The double arrows:** traceability works in both directions.

### 3.4 Traceability

Every test condition and every test case must be linked to a requirement, and every requirement must be covered by at least one test.

- **A test without a requirement:** may be useless, or may signal an undocumented requirement.
- **A requirement without a test:** is untested functionality, and therefore a risk.
- **The practical value:** when a requirement changes, you immediately know which tests must be updated; when a test fails, you know which requirement is affected.

| Requirement | Description | Test cases | Status |
|---|---|---|---|
| REQ-AUTH-01 | Login with valid credentials | OHRM_LOGIN_001 | Passed |
| REQ-AUTH-02 | Message for invalid credentials | OHRM_LOGIN_002, 003, 004 | 1 failed |
| REQ-AUTH-03 | Password reset by e-mail | OHRM_AUTH_005, 006 | Not run |
| REQ-LEAVE-01 | Leave request by the employee | OHRM_LEAVE_001–008 | In progress |
| REQ-LEAVE-02 | Approval by the supervisor | – | **Not covered: risk!** |

::: tip 💡 QualiAdept Analogy: "A good, hot soup"
A customer tells the cook: "I want a good, hot soup." If the cook takes the requirement as it is, they might make a fish soup at 40 degrees, even though the customer hates fish and wanted it piping hot. The tester, like a food critic who reaches the customer first, asks: what does "good" mean, chicken or vegetable, spicy or not? What does "hot" mean, what exact temperature? Are there allergies? Only once the requirement becomes "chicken noodle soup, served at 75 degrees, without parsley" can the cook cook and the tester check the result objectively.
:::

::: warning 🕵️ The Tester's Eye: the "lazy" requirement in the Leave module
The requirement: "The Leave module must allow employees to request days off." For a tester, it's an almost untestable requirement. The questions you take to the refinement meeting:

- What leave types exist: annual, sick, unpaid, study?
- Who approves the request: the direct supervisor, HR or both?
- Can fractions of a day (hours, half days) be requested?
- What happens if the employee has no days left?
- Can two requests overlap in the same period?
- How are weekends and public holidays handled?
- Can an employee cancel a request that has already been approved?

Each answer becomes a business rule, and each rule becomes one or more test conditions.
:::

::: info 🧪 Reflection Exercise
Analyse the user story: "As an administrator, I want to be able to delete users from the system with a single click, to clean up the database."

1. Identify at least three ambiguities or missing pieces of information.
2. Write three questions for the Product Owner.
3. Write five test conditions that follow once you get reasonable answers.
:::

---

## Chapter 4: Designing test cases – the anatomy of a good test ✍️

::: info 🧠 Perspective
If the test plan is the campaign strategy, the test case is the concrete mission order. In Chapter 3 we answered "what do we test?" through test conditions. Now we answer "how do we test?": we turn each condition into a sequence of reproducible steps, with precise data and a clear expected result. In the QualiAdept model, a good test case is atomic, independent, reproducible and traceable.
:::

### 4.1 What is a test case?

**Definition (ISTQB):** A test case is a set of preconditions, inputs, actions (where applicable), expected results and postconditions, developed based on test conditions.

**The QualiAdept golden rule:** A test case must be executable by anyone on the team, without having to ask the author anything.

### 4.2 Anatomy of a test case

![Fig. 6 — Anatomy of a test case](/images/sessions/masterclass-qa-manual/qa_s2_en/fig06_test_case_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomy of a test case:</span>

- **The header:** ID, title, priority, link to the requirement.
- **The setup:** preconditions and test data.
- **The body:** numbered steps, each with its own expected result.
- **The wrap-up:** postconditions, actual result and status (Passed / Failed / Blocked).

**A. The ID (Test case ID).** A unique code for traceability. Recommended format: `[Project]_[Module]_[Number]`, for example `OHRM_LOGIN_001`.

**B. The title (Summary).** Short and clear, with "what" and "under which conditions".

- Wrong: "Login test".
- Right: "Successful login with valid Administrator credentials".

**C. Preconditions.** The state of the system before the first step: "The application is open on the login page", "The user 'Admin' exists and is active".

**D. Test data.** The exact values: Username `Admin`, Password `admin123` (the public credentials of the OrangeHRM demo; in real projects, sensitive data is not written in clear text in test cases).

**E. Test steps.** Short instructions in the imperative: Enter, Click, Select, Navigate.

**F. Expected result.** The most important field: the correct behaviour according to the requirement, described in an observable, verifiable way.

**G. Actual result.** Filled in during execution. If it differs from the expected result, we have a failure to investigate and, probably, a defect to report.

**H. Postconditions.** The state after the test or the clean-up actions: "The user logs out", "The test employee created is deleted".

**Useful extra fields:** priority, test type (positive / negative), requirement covered, author, date of last update.

### 4.3 A complete test case, QualiAdept style

| Field | Value |
|---|---|
| ID | OHRM_LOGIN_001 |
| Title | Successful login with valid Administrator credentials |
| Requirement | REQ-AUTH-01 |
| Priority | High |
| Preconditions | The OrangeHRM login page is open; the Admin user exists and is active |
| Test data | Username: Admin; Password: admin123 |
| Step 1 | Enter "Admin" in the Username field → the text appears in the field |
| Step 2 | Enter "admin123" in the Password field → the characters are masked |
| Step 3 | Click the "Login" button → the Dashboard page opens; the account name appears in the user menu |
| Postconditions | Log out from the user menu |
| Actual result / Status | Filled in during execution |

### 4.4 Properties of a quality test case

- **Atomic:** it checks one thing. Don't combine login with changing the password: if the test fails, you won't know which part is to blame.
- **Independent:** it doesn't depend on another test's result. If it needs an existing employee, it creates one in the preconditions or uses prepared data.
- **Reproducible:** anyone who runs it, on any valid environment, gets the same result.
- **Traceable:** it is linked to a requirement or a user story.
- **Easy to maintain:** concise steps, without details that change often (for example "the big orange button").
- **With an observable expected result:** "The system works correctly" isn't an expected result; "The message 'Invalid credentials' appears below the form" is.

::: tip 💡 QualiAdept Analogy: "The furniture assembly manual"
A test case is like a page from a furniture assembly manual. The preconditions say you've taken all the pieces out of the box and have a screwdriver. The steps are clear drawings showing exactly which screw goes into which hole. The test data is the 5 mm screw, not the 10 mm one. The expected result is: the two panels are joined at a 90-degree angle. If the manual just said "put the boards together", the wardrobe would come out crooked. A professional tester writes perfect assembly manuals, so the software doesn't collapse the first time it's used.
:::

::: warning 🕵️ The Tester's Eye: the "lazy" test and the "prose" test
- **The lazy test:** "1. Log in. 2. Check the Dashboard." Which username? What does "check" mean? What should you see? Three testers will interpret it three ways.
- **The prose test:** "You go to the site, look for where it says username and type admin there, then put in the password you were given and press the big orange button." Too much text, fragile details, no clear check.
- **Step overkill:** "1. Open the browser. 2. Type the address. 3. Press Enter. 4. Wait for it to load." These steps belong in the preconditions; the test should start where the functionality being tested starts.
:::

::: info 🧪 Reflection Exercise
The requirement: "The system must allow the password to be reset by sending a link by e-mail." Complete the test case:

- **ID:** OHRM_AUTH_005
- **Title:** Receiving the password reset e-mail for an existing user
- **Preconditions:** ____________________
- **Test data:** ____________________
- **Steps and expected results:** ____________________
- **Bonus:** Also write the negative case OHRM_AUTH_006, for an e-mail address that doesn't exist in the system. What message should the user see, for security reasons?
:::

---

## Chapter 5: Test levels, test types and the Testing Pyramid 🔺

::: info 🧠 Perspective
Testing isn't a uniform activity. To be efficient, we check the application at several "altitudes": from the smallest piece of code to the complete system used by the real customer. In this chapter we look at test levels, the main test types, the strategic concept of the Testing Pyramid and the distinction that comes up in almost every interview: confirmation testing versus regression testing.
:::

### 5.1 Test levels

The CTFL v4.0 syllabus describes five test levels:

- **Component (unit) testing:** the smallest testable parts (functions, classes), in isolation. Usually done by developers, often automated.
- **Component integration testing:** the interfaces and interactions between components.
- **System testing:** the behaviour of the complete system, including non-functional requirements. This is where QA testers work most often, including with end-to-end scenarios.
- **System integration testing:** the interfaces with other systems and external services (for example a payroll or e-mail service).
- **Acceptance testing:** validation and readiness for release, for example user acceptance testing (UAT), operational, contractual or alpha/beta testing.

![Fig. 7 — Test levels in the V-model](/images/sessions/masterclass-qa-manual/qa_s2_en/fig07_v_model.png)
<span class="image-caption">**Fig. 7** — Test levels in the V-model:</span>

- **The left arm:** The specification activities, from business requirements to design and code.
- **The right arm:** The corresponding test levels, from component to acceptance.
- **The horizontal lines:** Each document on the left is the test basis for the level to its right.
- **The message:** Tests for each level can be designed as soon as the corresponding document exists, not only at the end.

### 5.2 Test types

Levels tell us **where** we test; types tell us **which characteristic** we check:

- **Functional testing:** what the system does (calculations, flows, business rules).
- **Non-functional testing:** how well it does it (performance, usability, security, compatibility, reliability), following the ISO/IEC 25010 quality model.
- **Black-box testing:** based on specifications, without looking at the code (Session 5).
- **White-box testing:** based on internal structure, for example statement and decision coverage (Session 6).

### 5.3 The Testing Pyramid

The Testing Pyramid, popularised by Mike Cohn in his book "Succeeding with Agile" (2009), shows us how to distribute testing effort for the best cost–benefit ratio:

- **The base – unit tests:** very many, fast, cheap, automated. They give feedback in seconds.
- **The middle – service, API and integration tests:** they check business logic without the graphical interface. Slower than unit tests, much faster than UI tests (Module 3, Postman).
- **The top – UI and end-to-end tests:** few, slow, expensive to maintain, but essential for the user experience. Much manual testing also sits here.

![Fig. 8 — The Testing Pyramid and the "ice-cream cone" anti-pattern](/images/sessions/masterclass-qa-manual/qa_s2_en/fig08_pyramid.png)
<span class="image-caption">**Fig. 8** — The Testing Pyramid and the "ice-cream cone" anti-pattern:</span>

- **Left (the healthy pyramid):** Many unit tests, fewer API tests, few UI tests.
- **Right (the ice-cream cone):** Lots of manual and UI tests at the end, very few unit tests.
- **The side arrows:** Towards the top, the cost, duration and fragility of tests increase.
- **The lesson:** Inverting the pyramid leads to slow feedback, high costs and delayed releases.

### 5.4 Confirmation testing vs. regression testing

| Characteristic | Confirmation testing (re-testing) | Regression testing |
|---|---|---|
| Definition | Checks whether a reported defect has been fixed | Checks that a change hasn't introduced new defects in areas that used to work |
| Goal | Confirming the fix | Protecting the integrity of the system |
| What we run | The exact steps that triggered the failure (and possibly variations) | A selected suite of tests from the affected areas or the whole system |
| When | Right after the defect is marked "Fixed" | After any change: fixes, new features, environment updates |
| Automation | Rarely automated (it's one-off) | An ideal candidate for automation (repetitive) |

![Fig. 9 — Confirmation vs. regression: where we look after a fix](/images/sessions/masterclass-qa-manual/qa_s2_en/fig09_retest_regression.png)
<span class="image-caption">**Fig. 9** — Confirmation vs. regression: where we look after a fix:</span>

- **The orange target:** Confirmation testing looks exactly at the fixed defect.
- **The blue circle:** Regression testing looks at neighbouring modules and at the flows that pass through the changed area.
- **The example:** Fixing the "Save" button in PIM may affect the user session, so we also check login and logout.

**Smoke and sanity, briefly.** In practice you'll also hear two related terms. **Smoke testing** is a short set of checks of vital functions, run on every new build to decide whether it's worth testing further ("does the app start, does login work, do the main modules open?"). **Sanity testing** is a quick, targeted check, after a specific change, that the affected area behaves reasonably. Definitions vary from company to company; what matters is to define them in the test plan.

::: tip 💡 QualiAdept Analogy: "The phone factory"
You're head of quality at a phone factory. At component testing, engineers check every part: does the screen light up, does the speaker make sound, does the battery charge on the bench? At integration, you connect the screen to the motherboard: do they work together or does the board "fry" the screen? At system testing, the phone is fully assembled: can you make a call, does Wi-Fi work, does the camera take sharp photos? At acceptance, a group of ordinary users says "it's pretty, but it's too heavy". If you skipped the battery test and only find out at system level that it overheats, you've lost cases and screens. Testing in levels means savings and safety.
:::

::: warning 🕵️ The Tester's Eye: test levels in OrangeHRM
- **Component:** A developer checks the function that calculates the leave balance: 21 allocated days minus 5 used gives 16.
- **Component integration:** Approving a request in the Leave module updates the Dashboard widget.
- **System:** The tester runs a complete flow: add an employee in PIM → allocate leave days → the employee requests leave → the supervisor approves → the balance updates.
- **System integration:** On approval, the e-mail service sends the notification to the employee.
- **Acceptance:** The customer's HR managers use the application for a week, with scenarios from their real work.
:::

::: info 🧪 Reflection Exercise
Only the company logo in the header of the OrangeHRM pages has changed.

1. What do you do as confirmation testing?
2. What do you check in regression? (Hint: does the header appear on every page? Does it cover the menu on small screens? Does the login page load just as fast?)
3. Would a full smoke test be appropriate here? Why?
:::

---


<InteractiveChallenge id="qa-s2-2" />

## Chapter 6: Scripted testing and exploratory testing 🧭

::: info 🧠 Perspective
So far we've learned to plan everything and write detailed test cases. Still, many of the most spectacular defects are found outside the documents. In this chapter we explore the two faces of testing: scripted testing, the formal process, and exploratory testing, the art of discovery. A mature QA uses both, in the proportion that suits the context (principle 6 from Session 1.2).
:::

### 6.1 Scripted testing

This is what we've practised so far: test cases written in advance, based on requirements, with steps and expected results.

- **Advantages:** clearly demonstrates coverage of requirements (traceability), is easy to delegate and report, is the basis for automation and regression.
- **Disadvantages:** the "tunnel" effect: the tester follows the steps and may miss an obvious defect a centimetre from their click; it takes time to document and maintain.

### 6.2 Exploratory testing

**Definition:** A style of testing in which learning, test design and execution happen at the same time. The tester has no written steps but a **charter**: a clear objective, limited in time.

- **Advantages:** finds defects that no requirement anticipated; needs no prior documentation; makes the most of the tester's experience and intuition; is very useful when requirements are incomplete or time is short.
- **Disadvantages:** depends heavily on the tester's experience; coverage is harder to demonstrate unless it is documented with discipline.

**Session-Based Test Management (SBTM).** The professional variant: you choose a charter, set a time box (for example 60–90 minutes), explore, write down everything you do and observe, and at the end hold a short debrief with the Test Lead.

| Charter element | OrangeHRM example |
|---|---|
| Mission | Explore profile photo upload in PIM to discover file validation problems |
| Resources | The test ESS account, files from 1 KB to 20 MB, JPG, PNG, GIF, PDF formats, a renamed EXE |
| Duration | 60 minutes |
| Notes | The steps taken, observations, open questions |
| Results | 2 defects reported in Jira, 1 question for the Product Owner, 3 ideas for new tests |

![Fig. 10 — The spectrum between scripted and exploratory testing](/images/sessions/masterclass-qa-manual/qa_s2_en/fig10_scripted_exploratory.png)
<span class="image-caption">**Fig. 10** — The spectrum between scripted and exploratory testing:</span>

- **The left end:** Fully scripted testing: exact steps, predefined results.
- **The right end:** Free exploratory testing: only the tester's intuition.
- **The middle zone:** Session-based exploratory testing, with charters and reporting, the most used in practice.
- **The recommendation:** Combine scripted suites for regression with exploratory sessions for new features and high-risk areas.

| Situation | Scripted testing | Exploratory testing |
|---|---|---|
| Objective | Checking conformance ("does it work as required?") | Discovering the unknown ("where can it break?") |
| Documentation | Detailed test cases | Charters, notes, screenshots, recordings |
| Best moment | Regression, formal system testing, audit | New features, incomplete requirements, after scripted tests have passed |
| Skills | Rigour, attention to detail | Intuition, experience, lateral thinking |

::: tip 💡 QualiAdept Analogy: "The tourist and the explorer"
You're visiting a new city. The tourist has a guidebook and a list: the tower, the museum, the cathedral. They see exactly what's in the book and, at the end, can say: "I visited the city according to plan." The explorer sees the main sights too, but then takes a side street because something caught their eye and discovers a hidden bakery that no guidebook mentions. As a QA, you need to be both: the tourist makes sure we've seen the application's "headline attractions" (the requirements), and the explorer finds the hidden problems where nobody thought to look.
:::

![Photo 3 — Rue de l'Abreuvoir, a side street in Montmartre, Paris, photographed in 1932](/images/sessions/masterclass-qa-manual/photos/qa_s2_paris_street.jpg)
<span class="image-caption">**Photo 3** — The side streets that guidebooks don't mention: the explorer's favourite place. Source: R. Auvillain (Paris Musées), Wikimedia Commons, license CC0</span>

::: warning 🕵️ The Tester's Eye: scripted vs. exploratory in the PIM module
- **Scripted:** "Enter the name 'Smith', click Save, check it was saved." The test passes.
- **Exploratory:** The tester wonders: what happens if I put an emoji in the name, a 255-character name, an apostrophe ("O'Brien") or click Save five times quickly? They discover that the apostrophe produces an Internal Server Error, and the double click creates two identical employees.
- **The QualiAdept conclusion:** The scripted test confirmed the feature works. The exploratory test showed how it breaks.
:::

::: info 🧪 Reflection Exercise
You have a scripted test case: "Profile photo upload: 1. Click Browse. 2. Select photo.jpg. 3. Click Upload." Write a 30-minute exploratory testing charter for this feature and list at least eight "side streets" you would explore (for example a very large file, an EXE file renamed to JPG, ten consecutive clicks on Upload).
:::

---

## Chapter 7: Recap, conclusions and the OrangeHRM project 🚀

::: info 🧠 Perspective
If Session 1 showed you why we test, Session 2 showed you how we organise ourselves to be efficient. A tester without a plan is like a traveller without a compass: they might reach their destination, but they waste a lot of time and energy on the way. This chapter ties everything together and launches the first deliverable of your portfolio project.
:::

### 7.1 Recap

- **The test plan:** the project's strategic map: scope, approach, roles, schedule, environment, entry/exit criteria, suspension/resumption, risks, deliverables.
- **Requirements analysis:** we hunt ambiguities, incompleteness and inconsistencies and turn vague requirements into clear test conditions.
- **Traceability:** every requirement has tests, every test has a requirement.
- **Test case design:** ID, title, preconditions, data, steps, expected result, postconditions; atomic, independent, reproducible tests.
- **Levels and the Testing Pyramid:** from component to acceptance; many fast tests at the base, few UI tests at the top.
- **Confirmation vs. regression:** confirmation checks the fix, regression checks nothing else broke.
- **Scripted vs. exploratory:** the rigour of written steps plus the intuition of disciplined discovery.

### 7.2 The QA strategist's laws

1. **The scope is your protection.** What isn't written in the plan can't be assumed.
2. **Ambiguous requirements breed certain defects.** Clarify before the first line of code is written.
3. **A test case without an expected result is just a suggestion.**
4. **Regression isn't optional.** Software is an interconnected organism.
5. **The best plan isn't the longest, but the most useful.**

### 7.3 A "lean" test plan template (for your project)

| Section | What you fill in |
|---|---|
| 1. Identification | Plan ID, version, author, date |
| 2. Objectives | Which application, which release, what we want to demonstrate |
| 3. Scope | In scope / out of scope, with reasons |
| 4. Approach | Levels, types, techniques, manual vs. automated, test data |
| 5. Roles | Who does what |
| 6. Schedule | Activities, milestones, dependencies |
| 7. Environment and tools | URL, browsers, accounts, Jira, TestRail/Zephyr |
| 8. Criteria | Entry, exit, suspension, resumption |
| 9. Risks | Product and project, level, mitigation |
| 10. Deliverables and approval | Which documents result and who signs off |

### 7.4 Homework: "The OrangeHRM project – planning and design phase"

Use the public OrangeHRM demo or a local installation.

**Task 1 – A plan fragment for the PIM module.**

- In scope: at least three features.
- Out of scope: at least two items, with the reason for each.
- Exit criteria: at least three measurable conditions.
- One suspension criterion and one resumption criterion.

**Task 2 – Analysing the "Add employee" requirement.** The customer's requirement: "The system must allow a new employee to be added by entering the name and a unique ID."

- Identify at least two ambiguities.
- Write at least two questions for the Product Owner.
- Write at least five test conditions.

**Task 3 – Test cases for login.** Write three complete test cases (ID, title, preconditions, data, steps, expected result, postconditions):

1. Happy path: successful login.
2. Negative: wrong password.
3. Validation: empty fields.

**Task 4 – Regression strategy.** Only the colour of the "Login" button has changed. What do you do for confirmation? Choose one other module you would include in regression and justify your choice.

**Task 5 – Exploratory session.** Write a 30-minute charter for the "Directory" module and execute it. Note your observations and at least one idea for a new test.

> 💡 **Did you know?** Don't try to write the longest test plan. Write the most useful one. See you in Session 3, where we learn to find defects without running the application: static testing, reviews and inspections.

---

## Bonus Chapter: Three projects that paid dearly for the lack of a realistic plan 🧯

::: info 🧠 Perspective
The three stories below have something in common: they didn't lack technology but realistic test planning: enough time, exit criteria that were respected and the courage to postpone a launch. For each, think about which section of the test plan would have changed the outcome.
:::

### B.1 HealthCare.gov (2013): the launch that didn't survive its first day

On 1 October 2013, the US government launched HealthCare.gov, the portal through which millions of people were to buy health insurance. The site failed almost immediately: frozen pages, accounts that couldn't be created, errors in the data sent to insurers. Documents published later showed that on the first day only a handful of people managed to enrol completely. Investigations revealed that end-to-end testing of the integrated system was done only shortly before launch, that requirements changed until the final weeks, and that warnings about risks didn't lead to the launch being postponed. The repair mobilised an emergency team for months, and the total cost of the project exceeded, according to later official reports, a billion dollars.

![Photo 4 — President Barack Obama speaking about the HealthCare.gov problems, 21 October 2013](/images/sessions/masterclass-qa-manual/photos/qa_s2_hcgov.jpg)
<span class="image-caption">**Photo 4** — The Rose Garden speech, three weeks after launch, in which the president publicly acknowledged the site's problems. Source: The White House (Pete Souza), Wikimedia Commons, license Public domain</span>

- **The missing plan section:** a realistic schedule and exit criteria. Integration and performance testing didn't have time, and the exit criteria weren't respected.
- **The lesson:** The launch date is not an exit criterion.

### B.2 TSB bank's IT migration (2018): a weekend that lasted months

In April 2018, the British bank TSB moved the data of about five million customers from its former parent bank's platform to a new one. After the migration weekend, almost two million customers had serious problems: they couldn't access their accounts, saw other customers' balances or couldn't make payments. The problems continued for weeks. The independent report of 2019 concluded that the platform wasn't ready for launch and that testing, including performance testing on the real production environment, had been insufficient. Total costs were estimated at hundreds of millions of pounds, the chief executive resigned, and regulators later fined the bank.

![Photo 5 — A TSB branch in the United Kingdom](/images/sessions/masterclass-qa-manual/photos/qa_s2_tsb.jpg)
<span class="image-caption">**Photo 5** — A TSB bank branch. Source: Gnesener1900, Wikimedia Commons, license CC BY-SA 3.0</span>

- **The missing plan section:** product risks (real volume, real data) and exit criteria for performance and resilience tests.
- **The lesson:** In a migration, the test environment must resemble production as closely as possible, and a tested rollback plan is mandatory.

### B.3 Denver airport's baggage system (1995): automation that was too ambitious

Denver's new international airport (USA) was to have the most advanced automated baggage system in the world: thousands of remote-controlled carts on dozens of kilometres of track. At the public tests in 1994, the system crushed suitcases, scattered clothes and sent bags to the wrong gates. The airport's opening was postponed by about 16 months, and the extra costs were estimated at hundreds of millions of dollars. The system later worked only partially and was finally abandoned in 2005 in favour of conventional conveyor belts.

![Photo 6 — The terminal of Denver International Airport](/images/sessions/masterclass-qa-manual/photos/qa_s2_denver.jpg)
<span class="image-caption">**Photo 6** — The terminal of Denver International Airport, with its roof inspired by the Rocky Mountains. Source: imtn, Wikimedia Commons, license CC BY-SA 2.5</span>

- **The missing plan section:** a realistic schedule and an incremental approach. Complexity was underestimated, and the time for integration and testing was squeezed by a fixed opening date.
- **The lesson:** The more complex the system, the more time the plan must allow for integration, testing and defect fixing.

::: info 🧪 Reflection Exercise
Pick one of the three projects. Write three exit criteria and two risks (one product, one project) which, had they been included in the test plan and respected, could have prevented or reduced the disaster.
:::


<InteractiveChallenge id="qa-s2-3" />
