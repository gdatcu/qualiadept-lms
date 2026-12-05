# Session 1.2: The 7 Principles of Testing (Self-Study)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-1-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: Where the principles come from and the first three golden rules 📜

::: info 🧠 Perspective
In Session 1 we learned why testing is needed, how a mistake propagates from error to failure and how a tester thinks. This self-study module adds the theoretical foundation that the rest of the course rests on: the seven principles of testing from the ISTQB Foundation Level syllabus. They are not just definitions to memorise for the exam. They are lessons paid for dearly, in overrun budgets, failed launches and sometimes even human lives, by the generations of engineers before us. They temper our expectations, protect us from impossible promises and guide our strategy in every project.
:::

### 1.1 How to study this module

This module is designed to be worked through on your own, at your own pace, in about 3–4 hours. We recommend that you:

- **Read actively:** for each principle, write down an example from your own life, not just from software.
- **Do the exercises on paper:** the brain retains what you write by hand much better.
- **Take the test at the end:** the questions are in the style of the ISTQB exam. If you get one wrong, re-read the corresponding subchapter.
- **Come back to it before the exam:** the principles appear in almost every certification exam, sometimes directly, sometimes hidden inside scenarios.

![Fig. 1 — The 7 principles of testing (ISTQB CTFL v4.0)](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig01_seven_principles.png)
<span class="image-caption">**Fig. 1** — The 7 principles of testing (ISTQB CTFL v4.0):</span>

- **The first three (blue):** tell us what testing can and cannot do, and when it must start.
- **The next two (orange):** tell us where to look and how to keep our tests effective.
- **The last two (green):** remind us that testing always serves a context and a real need.

### 1.2 Principle 1: Testing shows the presence, not the absence of defects

**What it says:** Testing can show that defects are present: when a test fails, we have the evidence. However much we test, though, we cannot prove that a piece of software has no defects left.

**Why it is true:** Each test checks only one concrete combination of data and conditions. The fact that 5,000 tests passed only tells us that in those 5,000 situations the system behaved correctly. It tells us nothing certain about situation 5,001.

**What it means in practice:**

- Testing **reduces the probability** that undiscovered defects remain in the product, but it doesn't bring it to zero.
- A test report never says "the application has no bugs", but "within the limits of the tests executed, we found no open critical defects".
- A professional tester doesn't promise "zero defects". They promise transparency: what was tested, what wasn't and what risks remain.

The idea has a famous parent. The Dutch computer scientist Edsger W. Dijkstra put it forward at a NATO conference on software engineering techniques in 1969, in a sentence that became one of the most quoted aphorisms in the field: program testing can be used to show the presence of bugs, but never to show their absence.

![Photo 1 — Edsger W. Dijkstra, Dutch computer scientist, in 2002](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_dijkstra.jpg)
<span class="image-caption">**Photo 1** — Edsger W. Dijkstra, author of the idea that testing shows the presence of defects, not their absence. Source: Hamilton Richards, Wikimedia Commons, license CC BY-SA 3.0</span>

::: tip 💡 QualiAdept Analogy: "The metal detector on the beach"
A treasure hunter with a metal detector walks a beach and finds three coins. That proves there are coins on the beach. If on the second pass they find nothing, does that mean the beach is clean? No. Maybe they walked past them, maybe they're buried too deep, maybe their detector doesn't react to aluminium. All they can honestly say is: "On the route I walked, with this detector, at this depth, I found nothing more." That is exactly how an honest test report sounds.
:::

### 1.3 Principle 2: Exhaustive testing is impossible

**What it says:** Testing every possible combination of inputs, preconditions and paths through an application is impossible, except in trivial cases.

**A calculation that will convince you:** Take a simple registration form in OrangeHRM:

- First name: say just 50 "interesting" values (letters, diacritics, hyphen, apostrophe, different lengths).
- Last name: also 50 values.
- Date of birth: about 36,500 possible days over a 100-year range.
- Country: about 195 options.
- Employee type: 4 options.

These five fields alone give 50 × 50 × 36,500 × 195 × 4 ≈ **71 billion** combinations. If a tester executed one test per second, 24 hours a day, it would take them over 2,000 years. And we haven't counted browsers, devices, user roles, the order in which fields are filled in or losing the connection.

![Fig. 2 — The combinatorial explosion: why we can't test everything](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig02_exhaustive.png)
<span class="image-caption">**Fig. 2** — The combinatorial explosion: why we can't test everything:</span>

- **The bars:** The number of combinations grows multiplicatively with each added field.
- **The vertical scale:** It is logarithmic; each step means ten times more.
- **The red line:** The realistic capacity of a test team in a sprint.
- **The conclusion:** Without selection techniques, the gap between "possible" and "necessary" is billions of times.

**The QualiAdept solution:** Instead of attempting the impossible, we use:

- **Risk analysis and prioritisation** (Session 1, Chapter 4): we test more where the impact of a failure is greater.
- **Test design techniques** (Session 5): equivalence partitioning and boundary value analysis reduce billions of combinations to a few dozen well-chosen tests that cover the input space intelligently.
- **Clear exit criteria** (Session 2): we decide in advance when testing is "enough" for our context.

### 1.4 Principle 3: Early testing saves time and money

**What it says:** Testing activities, both static and dynamic, should start as early as possible in the development life cycle. Defects removed early don't cause derived defects later.

**Why it works:** We saw the "1 – 10 – 100 – 1,000+" curve in Session 1. An ambiguous requirement found in a review costs a few minutes of discussion. The same ambiguity found after the code has been written, tested, documented and released can cost days of work, emergency patches and unhappy customers. Moreover, a defect in the requirements "multiplies": it generates defects in the design, the code, the test cases and the user documentation.

**What it means in practice (Shift Left):**

- The tester takes part in discussions about requirements and user stories and asks awkward questions from day one.
- Test cases are written in parallel with development, not after.
- Requirements, designs and code are reviewed (static testing, Session 3).
- In Agile teams, acceptance criteria are discussed by the developer, the tester and the Product Owner together, before implementation.

::: warning 🕵️ The Tester's Eye: one question that saves a sprint
The user story says: "As an HR manager, I want to be able to export the list of employees." The tester asks, in the refinement meeting, before anyone writes code:

- In what format: CSV, Excel, PDF?
- All employees or only those filtered on screen?
- What happens to inactive employees?
- Which fields contain personal data that shouldn't be exported (national ID number, salary)?
- How many employees does the largest customer have: 50 or 50,000? Does the export take 2 seconds or 20 minutes?

Each of these questions, asked before implementation, cost 30 seconds. The same question asked after release would have meant a new requirement, a re-implementation and, possibly, a GDPR compliance issue.
:::

::: info 🧪 Reflection Exercise
1. Calculate how many combinations a form has with: gender (3 options), county (42 options), age (0–120) and newsletter opt-in (yes/no).
2. If you have time for only 30 tests, which criteria would you use to choose them?
3. Think of your last bad experience with an app. In which phase could the defect have been caught most cheaply?
:::

---

## Chapter 2: Principles 4–7 – where we look, how we stay sharp and who we test for 🎯

::: info 🧠 Perspective
The first three principles told us the limits of testing and when it must start. The next four are more "tactical": they show us where defects usually hide, why old tests lose their power, why there is no universal recipe and why a bug-free product can still be a failure. Together, they explain why testing is a profession that requires judgement, not just mechanical execution.
:::

### 2.1 Principle 4: Defects cluster together

**What it says:** A small number of system components usually contain most of the defects discovered or are responsible for most of the failures in production.

**The link to the Pareto principle:** The Italian economist Vilfredo Pareto observed, at the end of the 19th century, that about 80% of the land in Italy was owned by about 20% of the population. The "80/20" rule was later generalised, as an empirical observation, to many fields. In software the exact distribution varies from project to project, but the trend is often confirmed: a few "hot" modules gather most of the defects.

![Photo 2 — Vilfredo Pareto, Italian economist and sociologist](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_pareto.jpg)
<span class="image-caption">**Photo 2** — Vilfredo Pareto, after whom the 80/20 rule is named. Source: unknown author, Wikimedia Commons, license Public domain</span>

**Why defects cluster:**

- **Complexity:** Modules with complicated business logic (payroll, taxes, bookings) have more places where things can go wrong.
- **Frequent changes:** Code changed often, by many people, accumulates defects.
- **Legacy code:** Old, poorly documented parts that nobody fully understands any more.
- **Integrations:** The places where the system talks to other systems (payments, couriers, external APIs).
- **Pressure and experience:** Modules written in a hurry or by new team members.

![Fig. 3 — Defect clustering: Pareto chart for OrangeHRM modules (illustrative data)](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig03_pareto.png)
<span class="image-caption">**Fig. 3** — Defect clustering: Pareto chart for OrangeHRM modules (illustrative data):</span>

- **The bars:** The number of defects found in each module, sorted in descending order.
- **The orange line:** The cumulative percentage of defects.
- **The highlighted area:** The first two modules, about 20% of the application, account for almost 70% of the defects.
- **The QA decision:** More testing time and more regression tests for the "Leave" and "Payroll" modules.

**What it means in practice:** When you find a bug in an area, don't leave straight away: the probability of finding others nearby is high. Use the defect history in Jira to decide where to focus your regression tests.

### 2.2 Principle 5: Tests wear out – the pesticide paradox

**What it says:** If the same tests are repeated many times, they become less and less effective at detecting new defects. In older versions of the syllabus the principle was called the "pesticide paradox", a term used by Boris Beizer; in CTFL v4.0 it appears as "tests wear out".

**The analogy behind the name:** When a farmer uses the same pesticide year after year, the insects that survive develop resistance, and the pesticide loses its effect. In software the "insects" don't become resistant, but the defects the old tests could catch have already been fixed, and new defects appear precisely where the old tests don't reach.

![Photo 3 — A utility aircraft spraying pesticide over a field](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_cropduster.jpg)
<span class="image-caption">**Photo 3** — Repeatedly spraying the same pesticide: the image behind the "pesticide paradox". Source: Trajcinema, Wikimedia Commons, license CC BY 4.0</span>

![Fig. 4 — Tests wear out: new defects found per sprint, with unchanged vs. refreshed tests](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig04_pesticide.png)
<span class="image-caption">**Fig. 4** — Tests wear out: new defects found per sprint, with unchanged vs. refreshed tests (illustrative data):</span>

- **The grey line:** The same test suite, run sprint after sprint, finds fewer and fewer new defects.
- **The green line:** The suite, reviewed periodically with new tests and new data, keeps finding defects.
- **The conclusion:** "0 defects found" can mean a good product, but it can also mean worn-out tests.

**The solutions:**

- Review test cases periodically and update them when the application changes.
- Add new tests for new features and for areas where defects were recently found.
- Vary the test data and the order of steps.
- Combine scripted tests with exploratory testing sessions.
- **Mind the nuance:** repeated automated regression tests are still enormously valuable. They confirm that what used to work still works. The problem only arises when we rely *only* on them to find new defects.

### 2.3 Principle 6: Testing is context dependent

**What it says:** There is no single universally applicable approach to testing. Testing is done differently in different contexts.

**What "context" means:** the business domain, the risks, legislation, technology, the way of working (Agile or sequential), budget, deadlines, the team's experience and users' expectations.

![Fig. 5 — Testing is context dependent: the same principle, different rigour](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig05_context.png)
<span class="image-caption">**Fig. 5** — Testing is context dependent: the same principle, different rigour:</span>

- **Left:** A flower shop's showcase website: quick testing, focused on appearance and the contact form.
- **Middle:** The online shop and the HR application: extensive functional testing, performance, basic security, regression.
- **Right:** Banking, medical or aviation software: mandatory standards, full traceability, external audit, formal documentation.

| Context | What matters most | Example of rigour |
|---|---|---|
| Mobile game | The experience, performance on diverse devices | Exploratory testing, public beta |
| Online shop | The basket, payments, stock, traffic peaks | Regression tests, load tests before Black Friday |
| HR application (OrangeHRM) | Data correctness, permissions, confidentiality | Role-based tests, database checks, GDPR |
| Medical software | Patient safety | Regulatory standards, requirement–test traceability, audit |

### 2.4 Principle 7: The absence-of-defects fallacy

**What it says:** It is a fallacy to expect that software verification will ensure the success of a system. Even if we find and fix every known defect, the system can still be a failure: if it is hard to use, if it doesn't meet users' real needs or if it is inferior to the competition.

**The link to Session 1:** This is the difference between verification (did we build the product right?) and validation (did we build the right product?). A product can pass verification, respecting every line of the specification, and still fail validation.

::: tip 💡 QualiAdept Analogy: "The safest car nobody buys"
A factory builds a technically perfect car: every bolt matches the drawing, every safety test is passed. But the car has only one door, at the back, uses 25 litres per 100 km and costs as much as a house. It has no "defect" against the specification, yet nobody wants it. Quality doesn't just mean the absence of technical bugs, but meeting the user's real need.

**How we protect ourselves from this fallacy:**

- We take part in validating requirements with real users or their representatives.
- We do user acceptance testing (UAT) and usability testing.
- We report not only defects but also usability observations ("it works, but the user needs 9 clicks for a daily operation").
:::

::: warning 🕵️ The Tester's Eye: the 7 principles in a single working day
You're working on OrangeHRM's "Leave" module:

- **In the morning**, the manager asks you: "Can you guarantee there are no more bugs?" You answer with principle 1 and present what you've covered and what risks remain.
- **At planning**, you realise you can't test every combination of leave types, periods and roles (principle 2), so you choose based on risk.
- **At the refinement of a new story**, you ask for clarification about public holidays before implementation (principle 3).
- **Looking at Jira**, you see that the "Leave" module has three times as many defects as the rest and give it more time (principle 4).
- **You notice** that the regression suite hasn't found anything in four sprints and add scenarios for leap years and daylight-saving changes (principle 5).
- **You know** that for a healthcare customer the audit requirements are stricter than for a small company (principle 6).
- **At the demo**, you see that managers can't find the approval button and report a usability problem, even though it "works" (principle 7).
:::

::: info 🧪 Reflection Exercise
For each statement, write the number of the principle that contradicts or explains it:

1. "We've run the same suite of 400 tests for a year and it hasn't found anything, so the application is perfect."
2. "We test the billing application and the showcase website the same way, to save time."
3. "We'll bring the testers into the project once the code is ready."
4. "We fixed all 2,000 bugs, so the launch will be a success."
5. "We'll test every possible combination to be sure."
:::

---


<InteractiveChallenge id="qa-s1p2-1" />

## Chapter 3: QA vs. QC vs. testing – who does what in the world of quality 🏭

::: info 🧠 Perspective
On the job market, "QA" and "tester" are used almost as synonyms. You get hired as a "QA Tester" or "QA Engineer" and, in your first months, you mostly execute tests. Technically, though, Quality Assurance and Quality Control are different things, and ISTQB makes the distinction clearly. Let's understand it, because it comes up in the exam, in interviews and, above all, in how you can build your career from "I execute tests" to "I improve the process".
:::

### 3.1 Quality management: the umbrella

**Quality management** covers all the activities by which an organisation directs and controls its quality. Under this umbrella sit two families of activities: quality assurance and quality control.

![Fig. 6 — Quality management, QA, QC and testing](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig06_qm_qa_qc.png)
<span class="image-caption">**Fig. 6** — Quality management, QA, QC and testing:</span>

- **The outer circle:** Quality management, the umbrella that covers everything.
- **Left (QA):** Process-oriented and preventive.
- **Right (QC):** Product-oriented and corrective.
- **Inside QC:** Testing, the most important form of quality control.
- **The arrow between them:** Test results feed both QC (fixing defects) and QA (improving the process).

### 3.2 Quality assurance (QA)

- **Focus:** the **process**.
- **Goal:** preventing defects, i.e. a good process produces a good product.
- **Typical activities:** defining processes and standards (for example coding standards, the "Definition of Done"), choosing and configuring tools (Jira, TestRail, Zephyr Scale), training the team, process audits, root cause analysis and retrospectives.
- **Nature:** **proactive and preventive**.
- **Who:** the whole team, not just testers. Quality is everyone's responsibility.

### 3.3 Quality control (QC)

- **Focus:** the **product**.
- **Goal:** finding defects in a product that has already been built (or in a work product, for example a requirement) before it reaches the customer.
- **Typical activities:** testing (static and dynamic), reviews, inspections, simulations, prototypes.
- **Nature:** **corrective**.
- **Who:** mainly testers, but also developers (unit tests, code reviews).

| Criterion | QA – Quality assurance | QC – Quality control |
|---|---|---|
| Focus | Process | Product |
| Goal | Preventing defects | Detecting and correcting defects |
| Nature | Proactive | Reactive / corrective |
| Examples | Standards, training, process audits, retrospectives | Test execution, reviews, inspections |
| The question | "Are we working right?" | "Is the product right?" |
| Responsible | The whole organisation | Testers and developers, on concrete products |

::: tip 💡 QualiAdept Analogy: "The cake factory"
Quality assurance means the perfect recipe, cooks wearing gloves, fresh ingredients checked on delivery and ovens calibrated to the right temperature: we make sure the process will produce a good cake. Quality control means tasting the cake when it comes out of the oven and checking whether it's burnt, sweet enough and looks good, before giving it to the customer. And if you discover that the cakes come out burnt every Friday, you don't just throw them away: you find out that on Fridays the oven isn't calibrated and you fix the process. At that moment, the results of control have fed quality assurance.
:::

### 3.4 Where testing sits and which roles exist

Testing is a form of quality control. The CTFL v4.0 syllabus describes two main roles:

- **The test management role:** responsible for the test process, the team and coordinating activities: planning, monitoring, control, reporting. In traditional projects a Test Manager holds it; in Agile teams some of these tasks are taken on by the team.
- **The testing role:** responsible for the engineering and technical side: test analysis, design, implementation and execution.

The same person can hold both roles at different times. In your career you'll probably start with the testing role and, as you gain experience, take on more and more tasks from the management role and from quality assurance.

::: warning 🕵️ The Tester's Eye: from QC to QA in three steps
In the last three sprints, 11 defects related to date formats (day and month swapped) were reported in OrangeHRM.

1. **QC:** You report and re-test each defect. The product gets fixed, but the problem keeps coming back.
2. **Root cause analysis:** You notice that each developer formats dates their own way; there is no shared component and no standard.
3. **QA:** At the retrospective you propose a team rule (a single date-formatting function used everywhere), a new item in the code review checklist and a standard set of test data for date formats. In the next sprint, the number of such defects drops to zero.
:::

::: info 🧪 Reflection Exercise
Classify each activity as QA or QC:

1. Executing 50 test cases on the "Recruitment" module.
2. Introducing a mandatory template for bug reports.
3. A review of the requirements document for the "Leave" module.
4. An internal course on test techniques for the whole team.
5. A retrospective in which the team decides to write acceptance criteria before estimating.
:::

---

## Chapter 4: Test independence, in depth 🔍

::: info 🧠 Perspective
In Session 1 we briefly presented the ladder of independence. Here we answer the question "why?" and the harder question "how much independence do we need?". Both appear frequently in the exam, often as scenarios in which you have to choose the most appropriate option for a given context.
:::

### 4.1 Why the author shouldn't be the only tester

The answer comes from psychology: **confirmation bias**. People almost automatically look for evidence that confirms their beliefs. A developer will run the code along the "Happy Path" to show that it works. An independent tester will try unusual routes to find out whether it can break. It's not about competence but about the angle: the author knows the intention, the independent tester sees only the result.

The ISTQB syllabus notes that authors can efficiently find many defects in their own code, especially through unit testing; independence doesn't replace familiarity, it complements it.

### 4.2 The steps of independence, with examples

| Level | Who tests | Example in the OrangeHRM project | Strength | Weakness |
|---|---|---|---|---|
| 0 | The author | The developer writes their unit tests | Fast, knows the code | Confirmation bias |
| 1 | A team colleague | Another developer does a code review and tests the story | Fresh eyes, same context | Same technical mindset |
| 2 | The organisation's QA team | The QualiAdept team does system and regression testing | Tester's mindset, knows the product | "Us vs. them" can emerge |
| 3 | An external organisation | A security firm performs a penetration test | Maximum objectivity, rare expertise | Little business context, higher cost |

![Fig. 7 — How much independence? The balance between objectivity and context](/images/sessions/masterclass-qa-manual/qa_s1_2_en/fig07_independence_tradeoff.png)
<span class="image-caption">**Fig. 7** — How much independence? The balance between objectivity and context:</span>

- **The blue curve:** Objectivity and the ability to find defects "invisible" to the author increase with independence.
- **The orange curve:** Knowledge of the context and speed of communication decrease with independence.
- **The green zone:** Most projects get the best result by combining several levels, not by choosing just one.

### 4.3 Benefits and drawbacks (the exam wording)

**Benefits of independence:**

- Independent testers are likely to recognise different kinds of failures and defects compared to authors, because they have different backgrounds, technical perspectives and biases.
- They can verify, challenge or disprove assumptions made by stakeholders during specification and implementation.

**Drawbacks of independence:**

- Testers may be isolated from the development team, leading to a lack of collaboration, communication problems or an adversarial relationship.
- Developers may lose a sense of responsibility for quality ("QA tests it anyway").
- Independent testers may be seen as a bottleneck or be blamed for delays.

::: tip 💡 QualiAdept Analogy: "The match referee"
Would you trust a football match to be refereed by the coach of one of the teams? Probably not, however honest they are. An outside referee has fewer reasons to see what they want to see. But a referee who has never watched a football match, however neutral, will make bad decisions. Testing needs the same balance: far enough away to be objective, close enough to understand the game.
:::

::: info 🧪 Reflection Exercise
For each situation, choose the appropriate level of independence and justify it in one or two sentences:

1. An internal function that builds an employee's initials from their first and last name.
2. The payroll calculation module, before its first release to a large customer.
3. The security of a bank's login portal.
4. A prototype that will be shown to the customer tomorrow morning.
:::

---


<InteractiveChallenge id="qa-s1p2-2" />

## Chapter 5: Recap and an ISTQB-style self-assessment test ✅

::: info 🧠 Perspective
You have worked through the 7 principles, the distinction between QA and QC and the levels of independence. This chapter helps you check what you've retained. Take the test without looking back, then check your answers. Fewer than 8 correct answers out of 12? Re-read the chapters indicated in the explanations.
:::

### 5.1 Recap in a table

| # | Principle | In short | What you do in practice |
|---|---|---|---|
| 1 | Presence, not absence of defects | Tests show bugs exist, not that they don't | You report coverage and remaining risks honestly |
| 2 | Exhaustive testing is impossible | Combinations are practically infinite | You prioritise by risk and use design techniques |
| 3 | Early testing saves | Defects found early are cheap | You take part in requirements and reviews |
| 4 | Defects cluster together | A few modules gather many defects | You focus tests on the "hot" areas |
| 5 | Tests wear out | Repeated tests find less and less | You review and refresh the suites |
| 6 | Testing is context dependent | There's no universal recipe | You adapt rigour to the domain and risk |
| 7 | Absence-of-defects fallacy | Bug-free doesn't mean useful | You validate the real need, test usability |

### 5.2 Self-assessment test

1. A manager asks you to confirm in writing that the application "has no defects left". Which principle makes this confirmation impossible?
   a) Testing is context dependent  b) Testing shows the presence, not the absence of defects  c) Defects cluster together  d) Tests wear out
2. A team has been running the same regression suite for a year and finds no new defects, although customers report problems. Which principle describes the situation?
   a) Tests wear out  b) Early testing  c) Absence-of-defects fallacy  d) Exhaustive testing is impossible
3. Which statement best describes quality assurance (QA)?
   a) Executing tests on the final product  b) A process-oriented activity with a preventive purpose  c) Fixing reported defects  d) An activity done exclusively by testers
4. Which activity is an example of quality control (QC)?
   a) Defining coding standards  b) Training the team  c) A review of the requirements document  d) Choosing the test management tool
5. After analysing the reports, it turns out that 3 of 15 modules contain 75% of the defects. Which principle is confirmed?
   a) Defects cluster together  b) Testing is context dependent  c) Tests wear out  d) Early testing saves
6. A product fully meets the specification, but users abandon it because it is hard to use. Which principle does this illustrate?
   a) Exhaustive testing is impossible  b) Presence of defects  c) Absence-of-defects fallacy  d) Defects cluster together
7. What is the main drawback of a very high level of independence?
   a) Testers find fewer defects  b) Testers may be isolated from the development team  c) Testing becomes cheaper  d) Developers become more responsible
8. What is the lowest level of independence?
   a) Testing by an external firm  b) Testing by a fellow developer  c) Testing by the author of the code  d) Testing by the QA team
9. A company that makes software for medical devices applies much more documentation and traceability than a games company. Which principle applies?
   a) Testing is context dependent  b) Tests wear out  c) Defects cluster together  d) Early testing
10. What does "Shift Left" mean?
    a) Moving testers to another team  b) Starting testing activities as early as possible  c) Testing only in production  d) Reducing the number of tests
11. A form has 6 fields with 100 possible values each. How should the team proceed?
    a) Test all 10¹² combinations  b) Use risk analysis and test design techniques  c) Not test the form  d) Test only in production
12. Which statement about test results is correct?
    a) They are used only by QC  b) They are used only by QA  c) They are used both to fix defects (QC) and to improve the process (QA)  d) They have nothing to do with QA

### 5.3 Answers and explanations

| Question | Answer | Explanation |
|---|---|---|
| 1 | b | Testing can't demonstrate the absence of defects (Ch. 1.2) |
| 2 | a | Repeated tests lose effectiveness (Ch. 2.2) |
| 3 | b | QA is process-oriented and preventive (Ch. 3.2) |
| 4 | c | A review is a static testing activity, so QC (Ch. 3.3) |
| 5 | a | Defect clustering (Ch. 2.1) |
| 6 | c | The absence-of-defects fallacy (Ch. 2.4) |
| 7 | b | Isolation and difficult communication (Ch. 4.3) |
| 8 | c | The author tests their own code: level 0 (Ch. 4.2) |
| 9 | a | Testing is context dependent (Ch. 2.3) |
| 10 | b | Early testing (Ch. 1.4) |
| 11 | b | Exhaustive testing is impossible (Ch. 1.3) |
| 12 | c | Test results feed QC and QA (Ch. 3.1) |

> 💡 **Did you know?** In the ISTQB Foundation Level exam, many questions about the principles don't name the principle. They describe a scenario and ask what is happening. Train yourself to recognise the principle "hidden" in the story, exactly as in the test above.

---

## Bonus Chapter: Three stories in which the principles were ignored 🧯

::: info 🧠 Perspective
Principles can seem abstract until you see them broken in the real world. Here are three famous incidents, each linked to one or more principles: a processor that got division wrong, a calendar problem that mobilised the entire world, and a rounding error with tragic consequences.
:::

### B.1 The Pentium FDIV bug (1994): a few missing cells in a table

In 1994, mathematics professor Thomas Nicely noticed that the Intel Pentium processor gave slightly wrong results for certain floating-point divisions. The cause: the division unit used a table of pre-calculated values, and a few entries in the table were missing. The errors appeared rarely and only for certain combinations of numbers, but once the problem became public, the pressure from customers was enormous. Intel eventually offered to replace the affected processors and recorded a charge of about 475 million dollars.

![Photo 4 — A first-generation Intel Pentium processor](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_pentium.jpg)
<span class="image-caption">**Photo 4** — A first-generation Intel Pentium processor, the family affected by the FDIV defect. Source: Konstantin Lanzet, Wikimedia Commons, license CC BY-SA 3.0</span>

- **Principle 2:** Nobody can test every possible division; the affected combinations were rare.
- **Principle 1:** Millions of correct calculations didn't prove the absence of the defect.
- **The lesson:** When exhaustive testing is impossible, risk analysis and systematic techniques (for example checking every entry in the table) are the only defence.

### B.2 Y2K, the year 2000 problem (1999–2000): a defect announced decades in advance

For decades, many programs stored the year using only its last two digits ("99" for 1999) to save memory, which was very expensive back then. At the turn of 2000, "00" risked being interpreted as 1900: interest calculated over -99 years, billing systems frozen, equipment shutting down. Governments and companies invested, globally, sums estimated in the hundreds of billions of dollars in inventorying, fixing and testing their systems. On 1 January 2000 there were only relatively minor incidents, and some concluded, wrongly, that the problem had been exaggerated.

![Photo 5 — An electronic sign showing the year 1900 instead of 2000, on 3 January 2000](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_y2k.jpg)
<span class="image-caption">**Photo 5** — An electronic sign at the École centrale de Nantes showing the date 3 January 1900: a small, undiscovered "Y2K failure". Source: Bug de l'an 2000 (Wikimedia Commons user), Wikimedia Commons, license CC BY-SA 3.0</span>

- **Principle 3:** The defect was known long in advance; organisations that started early spent less and slept more soundly.
- **The prevention paradox:** When testing and fixing succeed, "nothing happens", and success becomes invisible. Testers must document their work precisely so that it isn't mistaken for uselessness.

### B.3 The Patriot missile at Dhahran (1991): a third-of-a-second rounding error

On 25 February 1991, during the Gulf War, a Patriot air-defence battery near Dhahran (Saudi Arabia) failed to intercept a Scud missile, which hit a barracks and killed 28 American soldiers. The official GAO report of 1992 showed the cause: the system counted time in tenths of a second, and the value 1/10 was represented with a small truncation error in a 24-bit register. After about 100 hours of continuous operation, the accumulated error had reached about 0.34 seconds, enough for the system to look for the target in the wrong place. The manufacturer had already prepared a fix, which reached the battery the following day.

![Photo 6 — A Patriot missile system launcher](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_patriot.jpg)
<span class="image-caption">**Photo 6** — A launcher of the Patriot air-defence system. Source: U.S. Army, 2nd Lt. Emily Park, Wikimedia Commons, license Public domain</span>

- **Principle 6:** The system had been designed for mobile use, for a few hours at a time; the real context (continuous operation for days) was different.
- **Principle 7:** The system "worked" in the initial tests, but didn't meet the real need in the field.
- **The lesson:** Endurance (soak) tests and tests under real conditions of use are not a luxury in critical systems.

::: info 🧪 Reflection Exercise
Pick one of the three incidents and write, in 5–6 lines, what you would have proposed as a tester to catch it beforehand: which tests, in which phase and with what level of independence.
:::


<InteractiveChallenge id="qa-s1p2-3" />
