# Session 4: Introduction to Jira & Test Management

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

Welcome to Module 2! In the first three sessions we learned to think like QA professionals: we understood why we test, how to write a Test Plan and how to find defects in documents through Static Testing. Now comes the question every junior asks on their first day at work: "Fine, but where do I write all of this?". In a company with dozens of teams and hundreds of people, a plan kept in a Word file on your desktop is practically invisible. You need a centralised system in which every requirement, every test and every bug has an address, an owner and a history. In most IT companies around the world, that system is called **Jira**.

In this session we move from "what we test" to "how we organise our work": we will learn the language of Agile, the issue hierarchy and the life cycle of a bug, we will build our own free Jira lab, and we will write, link and execute our first test case with a Test Management tool (Zephyr Scale), comparing it with the classic alternative, TestRail.

---

## Chapter 1: Jira and the Agile Methodology (The Language of Corporations) 🏢

::: info 🧠 Perspective
In Session 2 we learned that the Test Plan answers the questions "what, how, who and when do we test". Agile changes the rhythm of those answers: instead of one huge plan written once a year, the team re-plans every two weeks. Jira is where this continuous re-planning becomes visible to everyone.
:::

### 1.1 What is Jira?

Jira is a product developed by the Australian company **Atlassian** and launched in 2002. The name comes from "Gojira", the Japanese name of Godzilla, as an internal joke: the team had previously used another bug tracker, Bugzilla, and the new tool had to be "bigger and stronger". At first, Jira was exactly that: a bug tracking system. Today it is a complete ecosystem in which teams plan their work, split tasks, track progress and report on product quality.

For a tester, Jira is three things at the same time:

- **The source of truth for requirements**: this is where you find the User Stories and Acceptance Criteria you must verify.
- **The place where you report defects**: every Bug Report you write becomes an issue tracked until it is resolved.
- **The mirror of your work**: through filters, dashboards and reports, management sees how much has been tested, what failed and which risks remain.

![Photo 1 — Mike Cannon-Brookes, co-founder (with Scott Farquhar) of the Australian company Atlassian, which launched Jira in 2002](/images/sessions/masterclass-qa-manual/photos/qa_s4_cannonbrookes.jpg)
<span class="image-caption">**Photo 1** — Mike Cannon-Brookes, co-founder (with Scott Farquhar) of the Australian company Atlassian, which launched Jira in 2002. Source: Atlassian, Wikimedia Commons, CC0 (public domain)</span>

> 💡 **Did you know?** Jira is not the only tool of this kind. In projects you will also meet Azure DevOps (Microsoft), YouTrack (JetBrains), Linear, GitLab Issues or ClickUp. The concepts in this session (Epic, Story, Bug, workflow, board, sprint) are almost identical everywhere; only the buttons differ.

### 1.2 From Waterfall to Agile

To understand why Jira looks the way it does, you need to understand how software used to be built. In the classic model, called **Waterfall**, the project flowed through strictly sequential stages: months of requirements analysis, then design, then a year of programming and, at the end, a few months of testing. The problem was obvious: the tester saw the product only at the end, when every defect found was expensive to fix, and the customer saw the software only after a year or two, when their needs had already changed.

![Fig. 1 — Waterfall vs. Agile](/images/sessions/masterclass-qa-manual/qa_s4_en/fig01_waterfall_vs_agile.png)
<span class="image-caption">**Fig. 1** — Waterfall vs. Agile: the same product, two completely different delivery rhythms:</span>

- **Waterfall (top)**: the stages happen only once; testing appears near the end, and value reaches the customer in one big, late delivery.
- **Agile (bottom)**: the product is built in short cycles (Sprints); each cycle contains analysis, development and testing and ends with a piece of working software.
- **The message for QA**: in Agile, testing is not a phase but a continuous activity, present in every Sprint.

In 2001, seventeen software practitioners met at a ski resort in Utah and wrote the **Agile Manifesto**. The document has only four values, but it changed the industry:

1. **Individuals and interactions** over processes and tools.
2. **Working software** over comprehensive documentation.
3. **Customer collaboration** over contract negotiation.
4. **Responding to change** over following a plan.

![Photo 2 — Ward Cunningham, one of the 17 signatories of the Agile Manifesto (2001) and inventor of the first wiki (WikiWikiWeb, 1995)](/images/sessions/masterclass-qa-manual/photos/qa_s4_cunningham.jpg)
<span class="image-caption">**Photo 2** — Ward Cunningham, one of the 17 signatories of the Agile Manifesto (2001) and inventor of the first wiki (WikiWikiWeb, 1995). Source: Carrigg Photography for the Wikimedia Foundation, Wikimedia Commons, licence CC BY-SA 3.0</span>

Notice the wording: the items on the right (processes, documentation, contracts, plans) are not eliminated, only given lower priority. This is an important nuance for QA: Agile does not mean "no test documentation", but documentation that is sufficient, alive and useful.

### 1.3 Scrum: the framework you will meet most often

Agile is a philosophy. **Scrum** is the most popular framework that puts this philosophy into practice. If you work in a product team, chances are high that you will work in Scrum or in an adapted version of it.

![Fig. 2 — The Scrum cycle](/images/sessions/masterclass-qa-manual/qa_s4_en/fig02_scrum_cycle.png)
<span class="image-caption">**Fig. 2** — The Scrum cycle, with its roles, events and artifacts:</span>

- **Product Backlog**: the ordered list of everything that might go into the product, maintained by the Product Owner.
- **Sprint Planning**: the team selects from the backlog what it can deliver in the Sprint and forms the Sprint Backlog.
- **Sprint (1–4 weeks, usually 2)**: the time in which the team builds and tests; the Daily Scrum (15 minutes) takes place every day.
- **Sprint Review and Retrospective**: the team shows what it delivered (the Increment) and discusses how it can improve the way it works.

Scrum defines three responsibilities (the official 2020 guide calls them "accountabilities"):

| Role | What they do | How they interact with QA |
|---|---|---|
| **Product Owner (PO)** | Decides what gets built and in what order; owns the Product Backlog. | Clarifies requirements and Acceptance Criteria; decides bug priority. |
| **Scrum Master (SM)** | Facilitates the process, removes impediments, protects the team. | Helps you when you are blocked (test environment down, missing access, unclear requirements). |
| **Developers** | Everyone who builds the Increment: programmers, testers, designers, DevOps. | The tester is part of the team, not a "separate department". |

![Photo 3 — Jeff Sutherland, who created Scrum together with Ken Schwaber in the early 1990s and is co-author of the Scrum Guide](/images/sessions/masterclass-qa-manual/photos/qa_s4_sutherland.jpg)
<span class="image-caption">**Photo 3** — Jeff Sutherland, who created Scrum together with Ken Schwaber in the early 1990s and is co-author of the Scrum Guide. Source: Anders Wegge Keller, Wikimedia Commons, licence CC BY-SA 3.0</span>

> 💡 **Did you know?** The Scrum Guide does not contain the word "tester". For Scrum, the tester is one of the "Developers", a full member of the team that builds the product. This is a change of mindset compared with Waterfall, where QA was often a separate team "at the end of the conveyor belt".

The five Scrum events, from a tester's perspective:

- **Sprint Planning**: you estimate the testing effort for each Story and flag untestable requirements early.
- **Daily Scrum**: you briefly say what you tested yesterday, what you are testing today and what is blocking you (for example, a critical bug that prevents the remaining tests).
- **Backlog Refinement** (an ongoing activity, not an official event): you help clarify upcoming Stories; this is where the Static Testing from Session 3 applies directly.
- **Sprint Review**: together with the team, you demonstrate the tested features and present the state of quality.
- **Sprint Retrospective**: you suggest process improvements ("bugs reach us on Thursday evening, let's deploy to the test environments more often").

### 1.4 Definition of Ready and Definition of Done

Two Agile concepts are essential for QA, because they are essentially the Agile version of the entry and exit criteria we discussed in the Test Plan (Session 2):

- **Definition of Ready (DoR)**: the list of conditions a Story must meet before it enters a Sprint. Example: it has clear Acceptance Criteria, the design is attached, dependencies are known, it is estimated.
- **Definition of Done (DoD)**: the list of conditions a Story must meet to be considered finished. Example: the code is reviewed, unit tests pass, test cases are written and executed, there are no open critical or major bugs, documentation is updated.

::: tip 💡 QualiAdept Analogy: "The restaurant kitchen"
Think of a professional kitchen. The Definition of Ready is the moment when the head chef checks that all the ingredients are on the counter before starting an order: no tomatoes, no salad. The Definition of Done is the check at the pass before the plate goes out to the dining room: it is hot, it is plated, it has the right side dish, the sauce is not missing. The tester is the person standing at the pass with the right to say "this plate is not leaving". Without that right, the DoD becomes just a sheet of paper taped to the wall.
:::

### 1.5 Kanban: the alternative without Sprints

Not all teams work in Sprints. Support, maintenance or operations teams often use **Kanban**, a method inspired by the Toyota Production System. In Kanban there are no fixed iterations: work flows continuously across a board with columns, and the golden rule is **limiting work in progress** (the WIP limit).

![Fig. 3 — A typical Kanban board in a software team](/images/sessions/masterclass-qa-manual/qa_s4_en/fig03_kanban_board.png)
<span class="image-caption">**Fig. 3** — A typical Kanban board in a software team:</span>

- **The columns** represent the statuses work goes through: To Do, In Progress, Code Review, In QA, Done.
- **The WIP limits** (the numbers in the header) say how many issues can sit in a column at the same time; when the "In QA" column is full, developers stop sending new issues to testing and help the testers empty it.
- **The cards** are Jira issues: each has a type, a key, a title and an owner.
- **The visible blocker**: a card flagged in red immediately shows where the flow has stopped.

![Photo 4 — A physical Scrum board](/images/sessions/masterclass-qa-manual/photos/qa_s4_taskboard.jpg)
<span class="image-caption">**Photo 4** — A physical task board with sticky notes, used by an Agile team before the era of digital tools. Jira is, in essence, the digital version of this board. Source: Logan Ingalls, Wikimedia Commons, licence CC BY 2.0</span>

::: warning 🕵️ The Tester's Eye: the "In QA" column
On any Jira board, the "In QA" column (or "Testing", "Ready for QA") is your area of responsibility. A good tester checks it several times a day and watches for three warning signs:

- **The column fills up** (for example 7 issues in a column with a limit of 4): testing has become the bottleneck; say so at the Daily and ask for help or re-prioritisation.
- **An issue sits there for several days**: it is probably blocked by an unavailable test environment or a dependency; mark it explicitly as "Blocked" and write the reason in a comment.
- **Issues that skip QA**: if you see a Story moved straight from "Code Review" to "Done", ask why. Sometimes it is a mis-click, sometimes it is a real quality risk.
:::

::: info 🧪 Reflection Exercise
Think of the last project (not necessarily IT) you worked on with other people: a house move, organising a wedding, a university project. Would it have worked better Waterfall-style (a complete plan from the start) or Agile-style (short cycles with feedback)? What would the "Definition of Done" have been for that project?
:::

---

## Chapter 2: The Jira Hierarchy (Epic, Story, Task, Bug) 🧱

::: info 🧠 Perspective
In Session 2 we derived test conditions from business requirements, and in Session 3 we learned to find defects in those requirements before any code exists. In Jira, requirements no longer live in a 200-page specification document; they are split into issues of different sizes, linked together in a hierarchy. If you understand the hierarchy, you understand where to look for what needs testing.
:::

### 2.1 The issue: the basic unit

Every item in Jira is an **Issue** (in the newer interface sometimes called a "work item"). Each issue has a **unique key** made of the project prefix and a number (for example `OHRM-142`), a **type** (Epic, Story, Task, Bug, Sub-task), a **status** (To Do, In Progress, Done and so on) and a set of fields: title (Summary), description, Assignee, Reporter, priority, Labels, component, Fix Version, Sprint, estimate.

![Fig. 4 — The Jira issue hierarchy](/images/sessions/masterclass-qa-manual/qa_s4_en/fig04_jira_hierarchy.png)
<span class="image-caption">**Fig. 4** — The Jira issue hierarchy, using the OrangeHRM application as an example:</span>

- **Epic**: a large piece of work spanning several Sprints (for example "Recruitment module").
- **Story / Task / Bug**: the standard level at which the Sprint is planned; all three can be "children" of an Epic.
- **Sub-task**: the small steps needed to close the parent issue (for example "Writing the test cases for CV upload").
- **Links** between issues, such as "is blocked by" or "relates to", are separate from the hierarchy and can connect any two issues.

### 2.2 The Epic (the big project)

- **Definition**: a massive piece of work that cannot be finished in a single Sprint. It is a collection of smaller requirements with a common goal.
- **Example (OrangeHRM)**: `OHRM-1 · EPIC: Recruitment module`.
- **Who creates it**: usually the Product Owner or the Project Manager.
- **Why it matters for QA**: the Epic gives you the big picture. When you test a small Story, read the parent Epic as well, to understand the context and the integration risks.

### 2.3 The User Story (the business requirement)

The User Story is the unit you will run into most often as a tester. It is a requirement written from the end user's perspective, in a well-known format:

```
As a [type of user / role],
I want to [action / feature],
so that [benefit / added value].
```

Examples:

- **OrangeHRM**: As a Recruitment Manager, I want to upload a candidate's CV in PDF format, so that the whole interview panel can consult it in the application.
- **Online shop**: As a frequent shopper, I want to save products to a wish list, so that I can buy them faster next time.
- **Operations**: As a system administrator, I want to receive an email alert when the server reaches 90% of its capacity, so that I can prevent the application from freezing.

A good Story follows the **INVEST** criteria, an acronym proposed by Bill Wake in 2003:

| Letter | Criterion | The question the tester asks |
|---|---|---|
| **I** | Independent | Can I test this Story without waiting for another Story? |
| **N** | Negotiable | Can the details be discussed with the PO, or are they set in stone? |
| **V** | Valuable | What concrete value does the user receive? That is what I verify. |
| **E** | Estimable | Do I understand enough to estimate the testing effort? |
| **S** | Small | Does it fit, including testing, into a single Sprint? |
| **T** | Testable | Are there clear Pass/Fail criteria? If not, it is not ready. |

> 💡 **Did you know?** The "T" in INVEST is practically the tester's mandate in Backlog Refinement. A Story saying "The page must load quickly" is not testable. One saying "The Dashboard page loads in at most 2 seconds for 95% of requests, with 100 concurrent users" is.

### 2.4 Acceptance Criteria and the Given-When-Then format

A Story without **Acceptance Criteria** (AC) is a wish, not a requirement. Acceptance Criteria are the concrete conditions the feature must meet for the PO to accept it. They are often written in the **Gherkin** format, typical of BDD (Behaviour-Driven Development):

![Fig. 5 — Anatomy of a complete User Story](/images/sessions/masterclass-qa-manual/qa_s4_en/fig05_user_story_anatomy.png)
<span class="image-caption">**Fig. 5** — Anatomy of a complete User Story, as it looks in Jira:</span>

- **The title (Summary)**: short and descriptive, easy to find through search.
- **The description**: the "As a… I want… so that…" format.
- **The Acceptance Criteria**: each Given–When–Then scenario becomes, almost directly, a test case.
- **The side fields**: parent Epic, Sprint, Story Points, assignee, labels.

Here is a complete example for the OrangeHRM login feature:

```
Story: OHRM-142  Log in with valid credentials

As a registered user,
I want to log in with my username and password,
so that I can access my Dashboard.

Acceptance criteria:
Scenario 1: Successful login
  Given  the user is on the Login page
  When   they enter the username "Admin" and the correct password
  And    they click the "Login" button
  Then   they are redirected to the Dashboard page
  And    their name appears in the top-right corner

Scenario 2: Wrong password
  Given  the user is on the Login page
  When   they enter the username "Admin" and a wrong password
  Then   they stay on the Login page
  And    they see the message "Invalid credentials"

Scenario 3: The password is masked
  When   the user types in the Password field
  Then   the characters are displayed as dots
```

::: warning 🕵️ The Tester's Eye: what is missing from the Acceptance Criteria?
Read the scenarios above again with the eyes of a tester doing Static Testing (Session 3). Within a few minutes you should find at least five unanswered questions: What happens after 3 or 5 consecutive failed attempts (account lockout)? Is the username case-sensitive (`admin` vs `Admin`)? What message appears if the fields are left empty? Does the session expire after a period of inactivity? What happens if the user has been deactivated by an administrator? Each question is a potential bug prevented before it is written. Put them in a comment on the Story, tagging the Product Owner.
:::

### 2.5 The Task (the technical job)

- **Definition**: a piece of work that is necessary but brings no value directly visible to the end user.
- **Examples**: `OHRM-150 · Task: Upgrade the database from version 1.4 to 1.5`; `OHRM-151 · Task: Set up the new test environment (Staging)`; `OHRM-152 · Task: Document the candidates API`.
- **Why it matters for QA**: many technical Tasks (library upgrades, data migrations, configuration changes) have no Acceptance Criteria but do carry regression risk. An attentive QA asks: "Which features could be affected by this upgrade?" and proposes a regression test suite.

### 2.6 The Bug (the defect)

- **Definition**: the report created when the software does not behave according to the requirement (the actual result differs from the expected result).
- **Example**: `OHRM-163 · Bug: Error 500 when uploading a PDF CV larger than 2 MB`.
- **The link with Session 1**: this is where the Error → Defect → Failure chain becomes concrete. You observe the failure and report the defect as a bug; the developer finds the human error in the code.

We will detail the anatomy of a Bug Report and its life cycle in Chapter 3.

### 2.7 The Sub-task

- **Definition**: the "child" of a Story, Task or Bug. It represents the small steps needed to close the parent issue. A Sub-task cannot exist on its own.
- **Example**, for the CV upload Story:
  - Sub-task 1 (Dev): Implement the Upload button in the UI.
  - Sub-task 2 (Dev): Server-side validation of file type and size.
  - Sub-task 3 (QA): Write the test cases for CV upload.
  - Sub-task 4 (QA): Execute the tests and report the results.

> 💡 **Did you know?** Many teams automatically create a "QA" Sub-task for every new Story, through a Jira Automation rule. This makes the testing work visible and estimated, rather than "hidden" in the developer's estimate.

::: tip 💡 QualiAdept Analogy: "Building a residential neighbourhood"
Imagine Jira as the control panel of a construction company. The Epic is building Block A: it will take a year and involves dozens of jobs. The User Story is flat 12 on the third floor: we build it so that a family can move in, so it needs a working living room, bathroom and kitchen. The Task is digging the foundation or bringing in the crane: the tenant never sees them, but without them the flat cannot exist. The Sub-task is tiling the bathroom of flat 12. The Bug is the moment when the quality inspector (QA) turns on the tap in flat 12 and finds that the pipe is leaking under the sink: it must be fixed before the tenant gets the keys.
:::

### 2.8 Issue Links

Besides the parent–child hierarchy, Jira allows links between any two issues. The ones testers use most are:

| Link type | Example | When you use it |
|---|---|---|
| **blocks / is blocked by** | `OHRM-163` blocks `OHRM-142` | A critical bug prevents a Story from being tested. |
| **relates to** | `OHRM-163` relates to `OHRM-170` | Two bugs seem to have the same cause. |
| **duplicates / is duplicated by** | `OHRM-171` duplicates `OHRM-163` | You discovered that your bug had already been reported. |
| **is tested by / tests** | `OHRM-142` is tested by `OHRM-T12` | The link between requirement and test case (traceability). |
| **clones / is cloned by** | `OHRM-180` clones `OHRM-163` | The same bug appears in another version or on another environment. |

::: info 🧪 Reflection Exercise: "Classify the issue"
Read the following descriptions and decide whether they are an Epic, Story, Task, Sub-task or Bug. Then justify each choice in one sentence.

1. The complete payment processing module (card, bank transfer, crypto).
2. The "Log in" button is visible, but nothing happens when I click it.
3. As an unregistered user, I want to browse the product catalogue, so that I can decide what to buy.
4. Installing the new test server for the QA team.
5. Writing the test cases for filtering the catalogue by price.
6. As an employee, I want to request leave from the mobile app, so that I no longer fill in paper forms.

*Answers: 1 Epic, 2 Bug, 3 Story, 4 Task, 5 Sub-task (of the filtering Story), 6 Story.*
:::

---


<InteractiveChallenge id="qa-s4-1" />

## Chapter 3: The Workflow and the Life Cycle of a Bug 🐞

::: info 🧠 Perspective
In Session 1 we learned that the tester's role is not to "break" the application but to provide information about its quality. The Bug Report is the main channel through which you deliver that information. A well-written bug gets fixed quickly; a vague one stays in the backlog for months or gets closed as "Cannot Reproduce". In this chapter we learn how a bug travels through Jira and how to write it so that it cannot be ignored.
:::

### 3.1 What is a Workflow?

In Jira, each issue type follows a **workflow**: a set of statuses and the transitions allowed between them. The workflow is configured by the project administrator and can differ from company to company, but the basic logic is almost universal. For a Story, a simple workflow looks like this: `To Do → In Progress → Code Review → In QA → Done`. For a Bug, the workflow is usually richer, because it must also capture the situations in which the bug is rejected, postponed or reopened.

![Fig. 6 — The bug life cycle](/images/sessions/masterclass-qa-manual/qa_s4_en/fig06_bug_lifecycle.png)
<span class="image-caption">**Fig. 6** — The bug life cycle (Defect Life Cycle) in a typical Jira workflow:</span>

- **New / Open**: the tester has created the bug; triage follows, in which the PO and the technical lead decide its priority.
- **In Progress → Resolved / Fixed**: the developer analyses and fixes it; the bug gets a resolution and goes back to QA.
- **Retest → Closed** or **Reopened**: the tester verifies the fix; if the problem persists, the bug is reopened and the cycle starts again.
- **The side branches**: Rejected (not a bug), Duplicate, Cannot Reproduce, Deferred (postponed to a future version).

### 3.2 The statuses in plain language

| Status | Set by | What it means for you |
|---|---|---|
| **New / Open** | QA | You reported the bug; check that it has all the necessary information. |
| **Triaged / Accepted** | PO / Tech Lead | The bug has been acknowledged and prioritised. |
| **In Progress** | Developer | Someone is actually working on the fix. |
| **Resolved / Fixed** | Developer | The developer considers the problem fixed; retesting comes next. |
| **Retest / In QA** | QA | Your turn: verify the fix on the indicated build. |
| **Reopened** | QA | The fix does not work; explain exactly what you observed. |
| **Closed / Done** | QA | You confirmed the fix; also do a short regression test around it. |
| **Rejected / Won't Fix** | PO / Dev | The behaviour is intended or not worth fixing; ask for the justification in writing. |
| **Duplicate** | Anyone | A bug already exists for the same problem; link them. |
| **Cannot Reproduce** | Developer | The developer cannot reproduce it; add steps, data, logs, video. |
| **Deferred** | PO | The bug will be fixed in a later version. |

> 💡 **Did you know?** The difference between "Resolved" and "Closed" is a classic source of confusion. In many Jira workflows, "Resolved" means the developer has finished, and "Closed" means the tester has confirmed. A "Resolved" bug that has not been retested is not really resolved.

### 3.3 Anatomy of a professional Bug Report

A good Bug Report has a single mission: to allow anyone on the team to **reproduce the problem without asking you anything**. Here are the essential fields and how to fill them in.

![Fig. 7 — Anatomy of a Bug Report](/images/sessions/masterclass-qa-manual/qa_s4_en/fig07_bug_report_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomy of a Bug Report in Jira:</span>

- **Summary**: the "What + Where + When" formula (for example "Error 500 when uploading a PDF CV > 2 MB in Recruitment").
- **Environment**: build/version, browser, operating system, test environment (QA, Staging).
- **Steps to reproduce**: numbered, atomic, with concrete test data.
- **Expected vs. actual result**: the heart of the report; the difference must be clear.
- **Attachments**: screenshots, video, logs from the browser console or the server.

Here is a complete example, written as in a real project:

| Field | Value |
|---|---|
| **Key / Type** | `OHRM-163` · Bug |
| **Summary** | Error 500 when uploading a PDF CV larger than 2 MB (Recruitment > Add Candidate) |
| **Environment** | QA env, build 5.7.0-rc2, Chrome 131 / Windows 11 |
| **Severity / Priority** | Major / High |
| **Preconditions** | Admin user logged in; test file `cv_2_5MB.pdf` (2.5 MB) |
| **Steps** | 1. Go to Recruitment > Candidates. 2. Click "+ Add". 3. Fill in the mandatory fields. 4. Under "Resume" choose `cv_2_5MB.pdf`. 5. Click "Save". |
| **Expected result** | The candidate is saved and the CV appears in the profile. If there is a size limit, a clear message is shown, for example "The file exceeds 1 MB". |
| **Actual result** | The "500 Internal Server Error" page appears; the candidate is not saved; the entered data is lost. |
| **Frequency** | 5/5 attempts; it works with a 900 KB file. |
| **Attachments** | `screenshot_500.png`, `console_log.txt`, `recording.mp4` |
| **Links** | is blocked by: – · relates to: `OHRM-142` · tested by: `OHRM-T21` |

::: warning 🕵️ The Tester's Eye: the 7 sins of a Bug Report
These are the mistakes you will see (and, at first, make) most often:

- **A vague summary**: "Upload doesn't work". Which upload? Where? Under what conditions?
- **Missing or compressed steps**: "I add a candidate and it errors". The developer does not know which file you used.
- **No expected result**: without it, it is not clear why you consider the behaviour wrong.
- **Several bugs in one**: "Upload errors and the Save button is too small". These are two issues with different priorities.
- **An accusatory tone**: "You broke the upload again!". The bug describes the product, not the person (remember the psychology of testing from Session 1).
- **No environment and version**: the bug cannot be reproduced on the wrong build.
- **No evidence**: a screenshot or a 20-second video saves an hour of discussion.
:::

### 3.4 Severity vs. Priority

Two fields of the Bug Report are often confused, even by experienced people:

- **Severity** describes the **technical impact** of the defect on the system. It is usually set by the tester. Common values: Blocker / Critical, Major, Minor, Trivial.
- **Priority** describes the **business urgency** of the fix. It is decided by the Product Owner (possibly on the tester's proposal). In Jira, the default values are Highest, High, Medium, Low, Lowest.

![Fig. 8 — The Severity × Priority matrix](/images/sessions/masterclass-qa-manual/qa_s4_en/fig08_severity_priority.png)
<span class="image-caption">**Fig. 8** — The Severity × Priority matrix, with one example in each quadrant:</span>

- **High severity, high priority**: the application crashes at checkout for every user; fix immediately (hotfix).
- **High severity, low priority**: the application crashes in a yearly report used once a year by two people; schedule it.
- **Low severity, high priority**: the company name or logo is wrong on the home page; technically trivial, but embarrassing for the brand.
- **Low severity, low priority**: an extra space in a rarely accessed help message.

> 💡 **Did you know?** ISTQB uses the terms "severity" (the degree of impact a defect has on a component or system) and "priority" (the level of business importance assigned to an item, for example a defect). In the CTFL exam you will often meet questions that test exactly the difference between them.

### 3.5 Triage: who decides what gets fixed?

New bugs do not automatically enter the Sprint. They go through a short, regular **triage** meeting (Bug Triage), usually attended by the PO, the technical lead and a QA representative. For each new bug, four things are decided: is it really a bug? what priority does it have? who fixes it? in which Sprint or version? Your role in triage is to defend the user: explain the impact clearly and bring data ("it affects 30% of the candidates who have scanned CVs").

::: tip 💡 QualiAdept Analogy: "The hospital emergency room"
Bug triage works exactly like triage in an emergency department. The patient with a heart attack (Blocker bug, Highest priority) goes in immediately, even if they arrived last. The one with a sprained ankle (Major, Medium) waits, but is treated today. The one who wants a medical certificate (Trivial, Low) gets an appointment for another day. The triage nurse treats nobody; she only quickly assesses the severity. You, as a tester, are the triage nurse: if you describe the symptoms well, the doctor (the developer) goes exactly where needed.
:::

::: info 🧪 Reflection Exercise
Classify the following defects by severity and priority: (a) the "Pay" button does not work on Safari, which accounts for 18% of the traffic; (b) on the "About us" page, the company's founding year is wrong; (c) the Excel export of an internal report truncates the last column; (d) the application shows another user's personal data after a quick logout and login. For which of them would you ask for a hotfix outside the Sprint?
:::

---

## Chapter 4: Practical Guide – Build Your Own Jira Lab 🛠️

::: info 🧠 Perspective
The theory in the first three chapters becomes useful only when you apply it. At a company you will get a ready-made Jira account, but for your portfolio and for practice you need your own workspace, where you can make mistakes without consequences. We will now build a Scrum project called "OrangeHRM QA", which we will also use in the following sessions.
:::

> 💡 **Did you know?** Atlassian offers a free Jira Cloud plan for teams of up to 10 users, with no time limit and no credit card. The free plan has limits (for example 2 GB of storage and a small number of automation runs), but it is more than enough for a personal lab. Atlassian's interface changes often, so button names in this guide may differ slightly; the logic of the steps stays the same.

### 4.1 Step 1: Register the free account

1. Go to `https://www.atlassian.com/software/jira` and click **Get it free**.
2. Enter your email address and click **Sign up** (or choose to sign in with a Google or Microsoft account).
3. Choose the name of your site, for example `portfolio-yourname.atlassian.net`. Pick a professional name: you can put it in your CV.
4. Wait for the confirmation (the green tick) and click **Continue**.

### 4.2 Step 2: The setup wizard and your first space

Atlassian guides you through a wizard that asks a few questions. Answer as follows to get a Scrum board suited to QA:

| Wizard question | Recommended answer |
|---|---|
| What kind of work do you do? | Software development |
| How does your team plan to use Jira? | Work in Scrum (also tick Track bugs) |
| Name your space / project | OrangeHRM QA (the project key will be, for example, `OHRM`) |
| What types of work do you need? | Tick at least Story, Task, Bug (Epic and Sub-task are usually included) |

At the end you will land directly in the **Backlog** of the new project. Get familiar with the left-hand menu: Backlog, Board (Active sprint), Timeline, Reports, Project settings.

### 4.3 Step 3: Build the OrangeHRM hierarchy

Create the following issues using the **Create** button in the top bar:

1. **Epic**: `Authentication and security`.
2. **Story** (with the Epic above as parent): "As a registered user, I want to log in with my username and password, so that I can access the Dashboard". In the description, copy the Acceptance Criteria from Chapter 2.
3. **Story**: "As a user, I want to reset my password by email, so that I can regain access without the administrator's help".
4. **Task**: `Set up the QA test environment with test data`.
5. **Sub-task** (under the first Story): `QA – write the test cases for login`.

Then create your first **Sprint** from the Backlog (the **Create sprint** button), drag the two Stories and the Task into it, set the duration to two weeks and click **Start sprint**. Congratulations: you have your own active Scrum board.

### 4.4 Step 4: Customise the board for QA

A default board has three columns: To Do, In Progress, Done. For a tester this is too little, because you cannot see what is waiting for testing. Go to **Board settings → Columns** (or **Project settings → Workflow** in team-managed projects) and add the statuses:

- `Code Review` between In Progress and Done;
- `In QA` right after Code Review;
- optionally `Blocked`, as a separate status or as a flag.

Set a WIP limit of 3 for the "In QA" column. You will see that when the limit is exceeded, the column changes colour, just like in Fig. 3.

### 4.5 Step 5: Install the Test Management app

Standard Jira knows how to move issues around, but it has no natural place for test cases with steps, executions and coverage reports. For that, we install an app from the **Atlassian Marketplace**. We will use **Zephyr** (known for years as Zephyr Scale; it currently appears in the Marketplace as "Zephyr – Test Management and Automation for Jira").

1. In the left-hand menu or the top bar, open **Apps → Explore more apps**.
2. Search for `Zephyr` and choose SmartBear's Test Management app.
3. Click **Try it free** or **Get app** and confirm the installation.
4. Go back to the "OrangeHRM QA" project; the **Zephyr** entry should appear in the project menu.

> 💡 **Did you know?** Many Atlassian Marketplace apps are free for small instances (usually up to 10 users). Commercial terms change periodically, so check the app's pricing page before installing it.

::: warning 🕵️ The Tester's Eye: your lab is also your portfolio
A recruiter or Team Lead who sees your Jira lab (with view permission, or through screenshots in your portfolio) learns in 30 seconds whether you know how to work: do the Stories have clear Acceptance Criteria? are the bugs written following the structure in Chapter 3? is there traceability between requirements and tests? Treat the "OrangeHRM QA" project as a real project: consistent names, no "test123" issues, closed Sprints and generated reports.
:::

---

## Chapter 5: Test Management – Your First Test Case in Zephyr and TestRail 🧪

::: info 🧠 Perspective
In Session 2 we learned the anatomy of a test case: ID, title, preconditions, steps, expected results. Back then we wrote it in a table. In a real project, however, you have hundreds or thousands of test cases, executed every Sprint, on several environments and versions. A Test Management tool turns those tables into a living database: at any moment you know what has been tested, what failed, by whom, on which build and which requirements remain uncovered.
:::

### 5.1 What does a Test Management tool do?

Regardless of the product (Zephyr, TestRail, Xray, qTest, Azure Test Plans), a Test Management tool gives you four things:

1. **A test case repository**, organised in folders or suites, with versions and history.
2. **Execution planning**: you group tests into Test Cycles or Test Runs for a Sprint, a version or an environment.
3. **Execution and recording of results**: each step gets a status (Pass, Fail, Blocked, Not Executed), with comments and attached evidence.
4. **Traceability and reporting**: the requirement ↔ test ↔ execution ↔ bug link, plus coverage and progress reports.

![Fig. 9 — The traceability chain](/images/sessions/masterclass-qa-manual/qa_s4_en/fig09_traceability_chain.png)
<span class="image-caption">**Fig. 9** — The traceability chain, from requirement to defect:</span>

- **Story → Test Case**: each requirement is "covered" by one or more test cases.
- **Test Case → Test Cycle → Execution**: the same test case can be executed several times, in different cycles.
- **Execution (Fail) → Bug**: the bug created from a failed execution is automatically linked to the test and, indirectly, to the requirement.
- **Reading it backwards**: starting from any bug you can reach the affected requirement; starting from any requirement you can see which tests cover it and which bugs are open.

### 5.2 Zephyr vs. TestRail: two philosophies

The two tools you will see most often in job adverts are **Zephyr** (integrated into Jira) and **TestRail** (a separate application, integrated with Jira). Both do the same thing, but they start from different places.

| Criterion | Zephyr (Scale) | TestRail |
|---|---|---|
| **Where it lives** | Inside Jira, as a Marketplace app. | A separate web application (cloud or server), connected to Jira. |
| **Organisation** | Test folders, Test Cycles, Test Plans. | Projects → Test Suites → Sections → Cases; Test Runs and Test Plans. |
| **Main advantage** | Everything in one place; direct traceability with Jira issues. | Dedicated, very mature interface; rich reports; independent of Jira. |
| **When to choose it** | The team already lives in Jira and wants a simple flow. | Large QA teams, several products, or organisations that don't use Jira everywhere. |
| **Cost for practice** | Usually free for small instances. | Free trial period, then a paid licence. |

> 💡 **Did you know?** Conceptually, a Zephyr "Test Cycle" and a TestRail "Test Run" are almost the same thing: a selection of test cases prepared for execution in a given context (Sprint, build, environment). If you master one, you learn the other in a day.

### 5.3 Step 1: Create the test case in Zephyr

1. In the "OrangeHRM QA" project, open **Zephyr** from the project menu.
2. Go to the **Test Cases** (or **Tests**) section and click **New Test Case** (or **Create Test Case**).
3. Fill in the basic fields:
   - **Name**: `Successful login with valid Admin credentials`;
   - **Objective**: verify that a user with the administrator role can access the Dashboard;
   - **Precondition**: an active `Admin` account exists; the user is on the Login page of the QA environment;
   - **Priority**: High; **Labels**: `smoke`, `login`; **Folder**: `Authentication`.

### 5.4 Step 2: Write the steps (Test Script)

Open the **Test Script** tab and choose the **Step-by-step** format. Fill in the table:

| Step | Action (Test Step) | Test data | Expected result |
|---|---|---|---|
| 1 | Enter the username in the Username field. | `Admin` | The text appears in the field. |
| 2 | Enter the password in the Password field. | `admin123` | The characters are masked (dots). |
| 3 | Click the "Login" button. | – | The user is redirected to the Dashboard within 3 seconds. |
| 4 | Check the user area in the top-right corner. | – | The logged-in user's name is displayed. |

> 💡 **Did you know?** Zephyr also supports the **BDD (Gherkin)** format for the test script. If your team writes Acceptance Criteria in Given–When–Then format, you can keep the same structure in the test case, which makes traceability almost self-evident.

### 5.5 Step 3: Traceability, the "Holy Grail" of QA

This is the most important step a manual tester takes in Jira: it proves **why** this test exists.

1. Open the test case's **Traceability** tab.
2. In the **Issues** section, click **Add / Link issues**.
3. Search for the login Story created in Chapter 4 and select it.
4. Click **Save**.

Now, if someone opens the Story in Jira, they see your test case attached in the side panel. The requirement is "covered". Without this step your test exists "in thin air": nobody knows which requirement it verifies, and the coverage report will ignore it.

### 5.6 Step 4: The test cycle and the execution

The developer announces: "I've finished login, it's on the QA environment". You don't open the application and test at random; you start a recorded execution:

1. In Zephyr, go to **Test Cycles** and click **New Test Cycle**. Name: `Sprint 1 – Login Regression`; assign it to the current Sprint and version (Fix Version).
2. Open the cycle, click **Add test cases** and select the login test (and others from the `Authentication` folder).
3. Next to the test you see the status **Not Executed**. Click the execution button (**Play / Start execution**).
4. Execute each step on the real application and set the step's status.

![Fig. 10 — Execution statuses](/images/sessions/masterclass-qa-manual/qa_s4_en/fig10_execution_status.png)
<span class="image-caption">**Fig. 10** — Execution statuses and how they aggregate at cycle level:</span>

- **Pass**: the step behaved exactly like the expected result.
- **Fail**: the application did something else; it must be followed by a bug or a link to an existing bug.
- **Blocked**: the step cannot be executed (environment down, missing data, another blocking bug).
- **Not Executed / In Progress**: you haven't got to it yet; the cycle chart shows in real time how much work remains.

### 5.7 Step 5: The failure scenario and reporting the bug

Let's assume that at Step 3 the application shows "500 Internal Server Error":

1. Set Step 3 to **Fail**. Step 4 automatically becomes irrelevant; you can mark it **Blocked**.
2. The execution window offers **Create issue / Link issue**. Click **Create issue**.
3. Fill in the bug following the structure in Chapter 3: Summary ("Error 500 at Login with valid Admin credentials"), environment, steps, expected vs. actual result, screenshot.
4. Click **Create**.

The magic of traceability: the bug is automatically linked to the execution, the execution to the test case, and the test case to the Story. The Product Owner sees directly from the Story that there is an open bug linked to it and knows that the feature cannot be shipped.

::: tip 💡 QualiAdept Analogy: "The traffic police officer"
The User Story is the law: "Cars must stop at red". The test case is the speed camera you install: "I check whether car X stops at the traffic light at junction Y". Traceability is the note in the file: "I installed this camera TO verify the stop-at-red law". The execution is the moment you actually watch the traffic light. The bug is the ticket you write when the car (the application) runs the red light. And the Test Cycle is your shift today: the list of junctions you must check before the end of the day.
:::

### 5.8 The same flow in TestRail

If your project uses TestRail, the steps are equivalent:

| Concept | Zephyr | TestRail |
|---|---|---|
| The test repository | Test Cases (folders) | Test Suites → Sections → Test Cases |
| Grouping for execution | Test Cycle | Test Run (several Runs can form a Test Plan) |
| Default statuses | Pass, Fail, Blocked, Not Executed, In Progress | Passed, Failed, Blocked, Retest, Untested |
| Link to the requirement | Traceability → Issues | The "References" field (for example `OHRM-142`) |
| Reporting the bug | Create issue directly from the execution | "Push" a defect to Jira from the test result |

### 5.9 The traceability matrix

At the end of the Sprint, the PO or the Test Manager will ask you: "Are all the requirements tested?". The answer is not given from memory but from a **Traceability Matrix**, a report generated by the Test Management tool:

| Requirement | Test cases | Last execution | Open bugs | State |
|---|---|---|---|---|
| `OHRM-142` Login | T-12, T-13, T-14 | 2 Pass, 1 Fail | `OHRM-163` (High) | 🔴 Not accepted |
| `OHRM-143` Password reset | T-15, T-16 | 2 Pass | – | 🟢 Ready |
| `OHRM-144` Account lockout | – | – | – | ⚪ Not covered |

::: warning 🕵️ The Tester's Eye: the empty row in the matrix
In the matrix above, the most dangerous row is not the red one but the grey one. `OHRM-142` has a known bug; everybody knows about it and a decision will be made. `OHRM-144` (account lockout after failed attempts, a security requirement) has no test at all. Nobody knows whether it works. The first thing you do when you get a traceability matrix is look for the rows without tests: that is where your biggest risk lies, and that is where you must ask for testing time.
:::

---


<InteractiveChallenge id="qa-s4-2" />

## Chapter 6: The Secrets of a Senior QA in Jira (JQL, Dashboards, AI) 🔎

::: info 🧠 Perspective
A beginner tester clicks through menus to find what they need. A QualiAdept tester queries Jira the way, in Module 4, we will query a database with SQL. JQL is actually your first contact with a query language, and dashboards are your first contact with reporting quality to management.
:::

### 6.1 JQL (Jira Query Language): searching like a professional

JQL is the language you use to query Jira issues. You use it from **Filters → Advanced issue search**, switching the search to **JQL** mode. A JQL query has a simple structure: **field – operator – value**, and clauses are combined with `AND`, `OR`, `NOT`, optionally followed by `ORDER BY`.

![Fig. 11 — Anatomy of a JQL query](/images/sessions/masterclass-qa-manual/qa_s4_en/fig11_jql_anatomy.png)
<span class="image-caption">**Fig. 11** — Anatomy of a JQL query:</span>

- **The field**: which issue attribute you check (`project`, `issuetype`, `status`, `assignee`, `created`, `labels`).
- **The operator**: how you compare (`=`, `!=`, `IN`, `NOT IN`, `~` for text search, `>=`, `IS EMPTY`).
- **The value or function**: fixed values (`Bug`, `"In QA"`) or dynamic functions (`currentUser()`, `startOfWeek()`, `openSprints()`).
- **The keywords**: `AND`, `OR`, `NOT` combine clauses; `ORDER BY` sorts the result.

These are the queries a QA uses every day:

```
-- 1. What do I have to test today?
status = "In QA" AND assignee = currentUser() ORDER BY priority DESC

-- 2. Bugs I reported this week that are still unresolved
issuetype = Bug AND reporter = currentUser()
  AND statusCategory != Done AND created >= startOfWeek()

-- 3. Critical bugs in the current Sprint
project = OHRM AND issuetype = Bug AND priority in (Highest, High)
  AND sprint in openSprints()

-- 4. Reopened bugs (an indicator of fix quality)
project = OHRM AND issuetype = Bug AND status changed to Reopened
  AFTER -30d

-- 5. Stories finished without QA verification (risk!)
project = OHRM AND issuetype = Story AND status = Done
  AND labels not in (qa-verified)

-- 6. Text search in title and description
project = OHRM AND text ~ "upload CV" ORDER BY created DESC
```

> 💡 **Did you know?** Once you have written a good JQL query, you can save it as a **Filter** (the **Save as** button). The saved filter can be shared with the team, can feed a dashboard gadget or can periodically send an email with the results (Filter Subscription). It is the simplest way to automate a daily check.

### 6.2 Dashboards: quality on a single page

Managers don't have time to read 100 test cases; they want to see the state of the product at a glance. A Jira dashboard is created from **Dashboards → Create dashboard** and is built from **gadgets**, usually fed by your saved filters.

![Fig. 12 — A QA dashboard](/images/sessions/masterclass-qa-manual/qa_s4_en/fig12_qa_dashboard.png)
<span class="image-caption">**Fig. 12** — A QA dashboard with the most useful gadgets:</span>

- **Pie Chart (bugs by priority or severity)**: immediately shows the proportion of critical defects.
- **Created vs. Resolved**: compares the rate at which bugs are reported with the rate at which they are fixed; if the red line is always above, the quality debt grows.
- **Test execution results (Zephyr gadget)**: how many tests passed, failed, are blocked or not executed in the current cycle.
- **Filter Results**: the concrete list of open high-priority bugs.

::: warning 🕵️ The Tester's Eye: metrics that tell the truth (and metrics that lie)
A dashboard can inform or mislead. "We found 120 bugs this Sprint" does not automatically mean good testing: it could be 100 cosmetic defects and zero security tests. Useful metrics for QA show **trends** and **risks**: the rate of reopened bugs (fix quality), bugs found in production versus those found in testing (testing effectiveness), the percentage of requirements without tests (coverage gaps), the average age of open critical bugs. Avoid metrics that can easily be "inflated", such as the number of test cases written.
:::

### 6.3 Artificial intelligence in Jira

In today's Atlassian ecosystem, AI is natively integrated (Atlassian Intelligence and the **Rovo** assistant, depending on the plan). Test Management apps, Zephyr included, have also started to generate test cases from a Story. A modern QA uses these tools to save time:

- **Summaries**: an Epic with 80 technical comments becomes a three-paragraph summary from which you quickly learn the context.
- **Writing assistance**: a Bug Report written in a hurry can be rephrased more clearly and more neutrally.
- **Natural-language queries**: "show me the open critical bugs in the current Sprint" is automatically translated into JQL, which you then check.
- **Test case suggestions**: a useful starting point, not a finished product.

> 💡 **Did you know?** AI does not test for you. A language model proposes "typical" tests based on the text of the Story, but it does not know your product's specific risks, its bug history or what broke last month. Critical thinking, edge cases and responsibility for the result remain yours. Treat AI suggestions like a very fast junior colleague: you listen, but you check everything they say.

### 6.4 Recap: what we learned in Session 4

- **The language of Agile**: Scrum (roles, events, artifacts), Kanban (continuous flow, WIP limits), Definition of Ready and Definition of Done.
- **The Jira hierarchy**: Epic → Story / Task / Bug → Sub-task, plus links between issues; the INVEST criteria and the Given–When–Then format.
- **The bug life cycle**: workflow, statuses, the anatomy of a good Bug Report, the difference between severity and priority, triage.
- **Your own lab**: an "OrangeHRM QA" Scrum project with a board customised for testing.
- **Test Management**: test cases in Zephyr, traceability, execution cycles, bugs created directly from executions; the equivalents in TestRail.
- **Senior tools**: JQL, saved filters, dashboards, AI used with judgement.

::: info 🧪 Reflection Exercise: "Setting up the command centre"
To consolidate the notions in this session, go to your Jira project and complete the following tasks:

1. **The issue hunter**: write a JQL query that returns only the Stories in your project that are not yet Done. Save it as a filter named `OHRM – Open Stories`.
2. **The quality manager**: create a dashboard named `QA Metrics`. Add a Pie Chart gadget fed by the filter above, grouped by Status, and a Filter Results gadget for bugs with High or Highest priority.
3. **The Zephyr explorer**: write three more test cases for the password reset Story, link them to the Story, run them in a new cycle and mark at least one step as Fail, with a bug created from the execution.
4. **The gap detective**: generate the Traceability report and identify the requirements without any associated test case. In two sentences, write what risk each one represents.
:::

> 💡 **Did you know?** Knowing the Jira platform turns you from a simple executor into a strategist. You don't just test; you know how to prove your work, show the risks and influence release decisions. In Session 5 we will learn how to choose intelligently which test cases to write, using Blackbox techniques.

---

## Bonus Chapter: When Work Management Fails – Three True Stories 📚

::: info 🧠 Perspective
We have seen in this session that Jira and Test Management tools are not just "ticket-ticking software", but a team's nervous system. The three stories below show what happens when that system goes down, when requirements are not managed, or when a product is launched without anyone listening to the quality signals.
:::

### 7.1 The day Jira disappeared (Atlassian, April 2022)

On 5 April 2022, roughly **775 Atlassian customer companies** woke up unable to access Jira, Confluence and the other cloud products. For some of them, the outage lasted up to **two weeks**. The cause was not a cyber attack but an internal maintenance script: the team had to deactivate an old (legacy) app, but the script received a list of the wrong identifiers (the IDs of the customers' sites instead of the app's IDs) and ran in a mode that deleted data permanently instead of just marking it for deletion. Atlassian had to rebuild the sites one by one from backups.

- **The lesson for QA**: a maintenance script is still code and needs testing: a dry run on a small data set, validation of the input data, checking that "delete" really means what we think it means.
- **The lesson for organisation**: the affected teams realised how dependent they were on a single tool. Many of them subsequently started exporting their critical requirements and test cases periodically.

> 💡 **Did you know?** In the public report published after the incident, Atlassian explained the cause in detail and acknowledged that a communication problem between teams was at the origin of the wrong list of IDs. It is a good example of a transparent post-incident analysis (post-mortem), a practice you will also meet in mature QA teams.

### 7.2 FBI Virtual Case File: 170 million dollars thrown away (2000–2005)

In the early 2000s, the FBI launched the **Virtual Case File (VCF)** project, a system meant to replace paper files and outdated applications with a single digital case management system. After about four years and roughly **170 million dollars** spent, the project was abandoned in 2005. Later analyses revealed classic problems: requirements that kept changing, a huge and unstable specification document, the lack of a clear architecture and the lack of change control. Developers were building features based on requirements that had meanwhile been modified.

![Photo 5 — FBI Headquarters in Washington (the J](/images/sessions/masterclass-qa-manual/photos/qa_s4_fbi.jpg)
<span class="image-caption">**Photo 5** — FBI Headquarters in Washington (the J. Edgar Hoover Building), where the Virtual Case File system was meant to be used. Source: ajay_suresh, Wikimedia Commons, licence CC BY 2.0</span>

- **The lesson for QA**: this is exactly what a well-managed backlog solves: small, clear requirements with Acceptance Criteria, prioritised and versioned. Every change becomes visible, and the tests linked to the requirement know they need updating.
- **The Agile lesson**: VCF's successor, the **Sentinel** system, was completed in the following years using a much more incremental approach, with frequent deliveries.

### 7.3 The Phoenix pay system (Canada, 2016)

In February 2016, the Government of Canada launched **Phoenix**, a centralised payroll system for federal employees, based on a customised commercial solution. The goal was to save tens of millions of dollars a year. In reality, the system caused pay problems for a large share of public servants: unpaid salaries, underpayments, overpayments that had to be paid back. Reports by the Auditor General of Canada showed that the system was launched despite known problems, that part of its functionality had not been fully tested and that there was no pilot. The estimated cost of fixing the problems reached more than **2 billion Canadian dollars**, and the government later decided to replace the system.

![Photo 6 — The Centre Block on Parliament Hill, Ottawa](/images/sessions/masterclass-qa-manual/photos/qa_s4_parliament.jpg)
<span class="image-caption">**Photo 6** — The Centre Block on Parliament Hill, Ottawa. The problems of the Phoenix system were debated for years in the Parliament of Canada. Source: Saffron Blaze, Wikimedia Commons, licence CC BY-SA 3.0</span>

- **The lesson for QA**: a test report saying "there are major risks" must reach the people who decide the launch, in business terms, not just as a number of bugs on a dashboard. Exit criteria (Session 2) and the Definition of Done only make sense if they are respected.
- **The lesson for traceability**: every pay rule (overtime, allowances, leave) is a requirement that must be linked to tests. A traceability matrix with "empty rows" would have shown early where the risk was.

::: info 🧪 Reflection Exercise
Choose one of the three stories and imagine you were the QA Lead on the project six months before the disaster. Write three Jira issues (a Task, a Story and a Bug or risk) that you would have created to prevent the problem. For each one, write the title, the description and the Acceptance Criteria or verification steps.
:::


<InteractiveChallenge id="qa-s4-3" />
