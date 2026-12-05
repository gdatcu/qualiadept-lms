# Session 3: Static Testing

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What is static testing and why do we look for defects before any code exists? 📐

::: info 🧠 Perspective
So far we have talked mostly about running tests: we execute steps, compare the actual result with the expected one and report failures. That is dynamic testing. But in Session 1.2 we learned that early testing saves time and money, and in Session 2 we already analysed requirements to derive test conditions. That was, in fact, static testing. A senior QA knows that many of the most expensive defects can be removed without executing a single line of code. In this session we enter the world of static testing: what it is, what it finds, how a review is organised and how the "robots" that read code help us.
:::

### 1.1 Static testing vs. dynamic testing

- **Static testing:** examining a work product (requirement, user story, design, code, test plan) **without executing** the software. It is done manually, through reviews, or automatically, through static analysis with tools.
- **Dynamic testing:** testing that involves **executing** the software, in a test environment, with test data.

The fundamental difference, as the ISTQB syllabus puts it: static testing finds **defects directly** in work products, while dynamic testing triggers **failures**, from which we then infer the defects through analysis and debugging.

![Fig. 1 — Static testing and dynamic testing: two roads to the same goal](/images/sessions/masterclass-qa-manual/qa_s3_en/fig01_static_vs_dynamic.png)
<span class="image-caption">**Fig. 1** — Static testing and dynamic testing: two roads to the same goal:</span>

- **The upper road (static):** We read and analyse the work product and find the defect directly.
- **The lower road (dynamic):** We run the software, observe a failure, then debug to reach the defect.
- **The common point:** Both remove defects; the static one does it earlier and, usually, more cheaply.
- **Complementarity:** Some defects are easier to see statically (a contradictory requirement), others only dynamically (a performance problem).

### 1.2 What can we test statically?

Almost any work product that can be read and understood can be subjected to static testing:

- **Requirements and user stories:** inconsistencies, ambiguities, missing information, untestable acceptance criteria.
- **Mock-ups and design prototypes:** incomplete flows, missing screens, inconsistent elements.
- **Architecture and system diagrams:** wrong interfaces, circular dependencies, single points of failure.
- **Source code:** violations of standards, wrong logic, vulnerabilities, dead code.
- **Testware:** test plans, test cases with wrong expected results, incomplete test data.
- **User documentation, contracts, project plans, configurations.**

**The limit:** Static testing requires the work product to have a structure that can be checked, for example a model, code or text with a formal syntax or at least a clear meaning. You can't review something that doesn't exist yet.

![Fig. 2 — What can be tested statically](/images/sessions/masterclass-qa-manual/qa_s3_en/fig02_work_products.png)
<span class="image-caption">**Fig. 2** — What can be tested statically:</span>

- **The centre:** The work product examined without execution.
- **The six sectors:** Requirements, design, code, testware, documentation, configurations.
- **The right tool:** Human review for meaning and logic; automated static analysis for rules and patterns.

### 1.3 Why static testing is a "gold mine"

We saw the defect cost curve in Session 1. Static testing moves us as far left on that curve as possible:

- **Early detection:** A mistake found in a user story means a text changed in Jira: zero hours of wasted programming, zero hours of dynamic testing, zero patches.
- **Defects that dynamic testing finds with difficulty:** contradictory requirements, code that is never executed, mismatched interfaces, violations of standards, hidden vulnerabilities.
- **Preventing derived defects:** A wrong requirement produces a wrong design, wrong code, wrong tests and wrong documentation. Fixed at the source, the whole cascade disappears.
- **Shared understanding:** Reviews align the Product Owner, developers and testers on the same vision.
- **Lower total costs:** The ISTQB syllabus stresses that, although reviews take time, their cost is usually much lower than that of defects found late.

![Fig. 3 — The cascade of a requirements defect and the point where static testing stops it](/images/sessions/masterclass-qa-manual/qa_s3_en/fig03_defect_cascade.png)
<span class="image-caption">**Fig. 3** — The cascade of a requirements defect and the point where static testing stops it:</span>

- **The red cascade:** A single ambiguous requirement multiplies into design, code, tests and documentation.
- **The green barrier:** A review of the requirement stops the cascade at the first step.
- **The relative costs:** They grow at each step (the teaching model from Session 1).

::: tip 💡 QualiAdept Analogy: "The architect's sketch"
You want to build a house. Static testing means checking the plan drawn by the architect: you notice they forgot the bathroom door or drew a staircase that ends in a wall. You rub out the line and redraw it. Cost: five seconds and nothing else. Dynamic testing means building the house, laying the bricks, painting and, only when you move in, trying to enter the bathroom and discovering it has no door. You knock down the wall, rebuild the structure and repaint. Cost: thousands of euros and weeks of work.
:::

![Photo 1 — Architectural plans on the drawing table](/images/sessions/masterclass-qa-manual/photos/qa_s3_blueprint.jpg)
<span class="image-caption">**Photo 1** — An architectural plan: the cheapest place to "move a wall". Source: Alice Trythall Washburn, Wikimedia Commons, license Public domain</span>

::: warning 🕵️ The Tester's Eye: a payment requirement, read statically
The Product Owner writes: "The system will process the user's payment quickly and send a confirmation by e-mail if everything is OK." The tester reads it and notes:

- **"Quickly"** isn't measurable. Proposal: "within 3 seconds for 95% of transactions".
- **"If everything is OK"** doesn't define what "OK" means: payment authorised, stock reserved, order saved?
- **The error case is missing:** what happens if the payment is declined, the session expires or the e-mail service doesn't respond?
- **The content of the confirmation is missing:** what data does the e-mail contain, and in which language?
- **Proposed rewording:** "After the payment processor authorises the payment, the system saves the order with the status 'Paid', shows the confirmation page within 3 seconds and, within 5 minutes, sends an e-mail with the order number, the products and the total. If the payment is declined, the user stays in the basket and sees the message 'The payment was not approved. Try another card.'."
:::

::: info 🧪 Reflection Exercise
Statically analyse the requirement: "Employees can see the data of colleagues in the same team."

1. What is ambiguous?
2. What confidentiality (GDPR) risk does it hide?
3. Rewrite the requirement so that it is testable.
:::

---

## Chapter 2: Which defects static testing finds and how it complements dynamic testing 🔬

::: info 🧠 Perspective
We understand what static testing is. Now we want to know, concretely, which types of defects it catches best. The ISTQB syllabus offers a clear list, very useful in the exam and even more useful in refinement meetings. We'll also see why static testing doesn't replace dynamic testing but complements it.
:::

### 2.1 Typical defects found through static testing

According to CTFL v4.0, static testing is particularly effective at finding:

- **Requirement defects:** inconsistencies, ambiguities, contradictions, omissions, inaccuracies, duplications.
- **Design defects:** inefficient data or database structures, poor modularisation.
- **Certain types of code defects:** variables with undefined values, undeclared variables, unreachable or duplicated code, excessive complexity.
- **Deviations from standards:** for example a lack of adherence to the naming conventions in the coding standards.
- **Incorrect interface specifications:** for example a mismatched number, type or order of parameters, or different units of measure between systems.
- **Security vulnerabilities:** for example the risk of buffer overflows, passwords written directly in the code.
- **Gaps or inaccuracies in test basis coverage:** for example missing tests for an acceptance criterion.

### 2.2 The differences between static and dynamic testing

| Aspect | Static testing | Dynamic testing |
|---|---|---|
| Code execution | No | Yes |
| What it finds | Defects, directly | Failures, from which we infer defects |
| When it can be done | From day one, on documents | Only when executable code exists |
| Products examined | Requirements, design, code, testware, documentation | The software in operation |
| Characteristics evaluated | Maintainability, conformance to standards, clarity | Performance, functional behaviour, usability at run time |
| Examples | Review, inspection, static analysis | Test case execution, exploratory testing |

Two important nuances from the ISTQB syllabus:

- Some quality characteristics, such as maintainability, are much easier to evaluate statically.
- Some defects are found more easily statically (dead code, contradictory requirements), others dynamically (memory leaks, performance problems, concurrency errors).

### 2.3 Early feedback and stakeholder involvement

Static testing isn't just about documents: it's about conversations. When users, the Product Owner, developers and testers discuss the same requirement early, misunderstandings surface before they turn into code. The ISTQB syllabus insists on this point: early and frequent stakeholder feedback prevents misunderstandings about requirements and costly changes later on.

> 💡 **Did you know?** The "Three Amigos" practice in Agile teams is a form of static testing: a business representative, a developer and a tester discuss a user story together before implementation, each from their own perspective: "what we want", "how we build it" and "how it could break".

::: tip 💡 QualiAdept Analogy: "The doctor who reads the test results"
A doctor can learn a great deal about a patient just by reading the blood tests and the X-ray, without putting them on a treadmill. That way they find problems directly: high cholesterol, a fracture. Some problems, though, only appear under exertion: an arrhythmia, laboured breathing. For those, the stress test is irreplaceable. Static testing is reading the test results; dynamic testing is the stress test. A good doctor uses both.
:::

::: info 🧪 Reflection Exercise
For each defect, say whether it would be found more easily statically, dynamically or equally easily both ways:

1. Two requirements say different things about the maximum number of leave days.
2. The application becomes very slow after 8 hours of continuous operation.
3. A function has 40 nested `if` conditions.
4. A password field is sent unencrypted to the server.
5. A test case has the wrong expected result.
:::

---


<InteractiveChallenge id="qa-s3-1" />

## Chapter 3: The review process and the roles around the table 👥

::: info 🧠 Perspective
We know what static testing finds. Now we learn how its human part is organised: the review. A review doesn't mean "skim through this document". It is a process with activities, roles and rules, described in the ISO/IEC 20246 standard and adopted by the ISTQB syllabus. Even if in practice you'll mostly do informal reviews, knowing the full process helps you do better reviews and pass the exam.
:::

### 3.1 The review process (ISO/IEC 20246, per CTFL v4.0)

1. **Planning:** the scope of the review, the work product, the quality characteristics to be evaluated, the areas to focus on, the exit criteria, the supporting information (for example standards, checklists), the effort and the timeframes are defined.
2. **Review initiation:** we make sure everything and everyone is ready: participants have access to the work product, understand their roles and responsibilities and have received everything they need.
3. **Individual review:** each reviewer studies the work product alone, using one or more review techniques (for example checklist-based or scenario-based), and notes anomalies, recommendations and questions.
4. **Communication and analysis:** the anomalies identified are analysed and discussed, usually in a review meeting. For each one, the status, the owner and the required actions are decided. The quality of the work product is also evaluated and documented.
5. **Fixing and reporting:** defect reports are created for the findings that require changes, the author makes the corrections, and the result is checked against the exit criteria and communicated.

![Fig. 4 — The ISO/IEC 20246 review process](/images/sessions/masterclass-qa-manual/qa_s3_en/fig04_review_process.png)
<span class="image-caption">**Fig. 4** — The ISO/IEC 20246 review process:</span>

- **The five steps:** Planning → initiation → individual review → communication and analysis → fixing and reporting.
- **The central step (orange):** The individual review, where most anomalies are found.
- **The return arrow:** If the exit criteria aren't met, the work product goes back to the author and may be reviewed again.

> 💡 **Did you know?** The classic research on inspections, starting with Michael Fagan's work at IBM in 1976, showed that most defects are found during individual preparation, not in the meeting itself. The meeting serves mainly to clarify and decide on each anomaly. That's why turning up unprepared to an inspection means taking the most valuable part of the work away from the team.

### 3.2 Roles in a review

The CTFL v4.0 syllabus describes the following main roles:

- **The manager:** decides what is to be reviewed and provides the resources: people and time.
- **The author:** creates the work product and fixes it after the review.
- **The moderator (facilitator):** ensures the review meetings run effectively: mediates, manages time and creates a safe environment in which anyone can speak freely.
- **The scribe (recorder):** collates anomalies from reviewers and records review information such as decisions and new anomalies found during the meeting.
- **The reviewer:** performs the review itself. They may be someone working on the project, a subject-matter expert or any other stakeholder. This is where the tester most often comes in.
- **The review leader:** takes overall responsibility for the review: decides who will be involved and organises when and where it will take place.

In less formal reviews, the same person can have several roles. For inspections, the syllabus specifies that the author cannot act as the review leader or the scribe.

![Fig. 5 — Roles in a formal review](/images/sessions/masterclass-qa-manual/qa_s3_en/fig05_review_roles.png)
<span class="image-caption">**Fig. 5** — Roles in a formal review:</span>

- **The table (centre):** The work product under review.
- **Around the table:** The author, the moderator, the scribe and the reviewers.
- **Above the table:** The review leader (organises) and the manager (decides what is reviewed and allocates resources).
- **The message:** Each role has one main responsibility; mixing them weakens the review.

### 3.3 Success factors for a review

The ISTQB syllabus identifies several factors that decide whether a review really adds value:

- **Clear objectives and measurable exit criteria.** Evaluating participants must never be an objective.
- **The right review type** for the objectives, the work product, the participants, the project's needs and the context.
- **Reviews of small chunks,** so that reviewers don't lose concentration.
- **Feedback for the author and stakeholders,** so they can improve the product and their activities.
- **Enough preparation time** for participants.
- **Management support** for the review process.
- **Reviews as part of the organisation's culture,** to promote learning and process improvement.
- **Adequate training** for all participants.
- **Well-facilitated meetings.**

::: tip 💡 QualiAdept Analogy: "The publishing house and the manuscript"
You've written a novel. At the publishing house, the editor-in-chief (the review leader) decides when and with whom the manuscript will be worked on. The director (the manager) has decided the novel is worth publishing and has allocated people and time. The proofreader and the critic (the reviewers) each read the manuscript at home, pencil in hand. At the meeting, a moderator makes sure the discussion stays on the text and not on the author's talent, and an assistant (the scribe) writes down every observation. You, the author, listen, ask questions and then make the corrections. Nobody judges you; everyone works for the book.
:::

::: warning 🕵️ The Tester's Eye: how to do a good individual review
You receive the OrangeHRM user story "Approving leave requests" for review. Here is the QualiAdept method, in five steps:

1. **Read the whole text once, without noting anything,** to understand the intention.
2. **Read it a second time with a checklist:** Does it have acceptance criteria? Are they testable? Are the roles defined? Are errors handled? Are the limits specified (maximum number of days, overlapping periods)?
3. **Read it a third time from the perspective of a concrete user:** for example a supervisor with 40 direct reports who comes back from holiday and has 25 pending requests (perspective-based reading).
4. **Write down each anomaly separately,** with its exact location, a description and a proposal, not just "unclear".
5. **Classify:** defect, question or suggestion. Not everything you note is a defect.
:::

::: info 🧪 Reflection Exercise
1. Why is it important for reviewers to prepare individually before the meeting?
2. What could happen if the author's manager takes part in an inspection and notes "how many mistakes" each person made?
3. Propose three exit criteria for the review of a requirements document.
:::

---

## Chapter 4: Review types – from a quick look to a formal inspection 🎚️

::: info 🧠 Perspective
We've seen the process and the roles of a complete review. In practice, though, we don't subject every document to a formal inspection: it would be too expensive and too slow. Like everything in testing, the choice of review type depends on the context (principle 6). The ISTQB syllabus describes four main types, from the most relaxed to the strictest. Let's get to know them and, above all, know when to use each one.
:::

### 4.1 The four review types

**A. Informal review**

- **How it works:** it doesn't follow a defined process and doesn't require formal documentation of the results. "Can you take a quick look at my test case?"
- **Main objective:** detecting anomalies, quickly and cheaply.
- **Common forms:** pair programming, pair testing, a colleague reading an important e-mail before it's sent.

**B. Walkthrough**

- **How it works:** the author leads the meeting and presents the work product step by step.
- **Objectives:** educating participants, building consensus, generating new ideas, motivating and enabling authors to improve, detecting anomalies.
- **Exam detail:** reviewers may perform an individual review beforehand, but it isn't required.
- **Example:** The Product Owner presents the new OrangeHRM recruitment feature to the team.

**C. Technical review**

- **How it works:** performed by technically qualified reviewers and led by a moderator.
- **Objectives:** gaining consensus and making decisions about a technical problem, but also detecting anomalies, evaluating quality, building confidence in the work product, generating new ideas and motivating authors.
- **Example:** Architects and senior developers analyse the design of the new integration module with the payroll service.

**D. Inspection**

- **How it works:** the most formal type of review. It follows the complete generic process, with entry and exit criteria, clear roles and the collection of metrics (for example the number of defects per page, preparation time), used to improve the development process, including the inspection process itself.
- **Main objective:** finding the maximum number of anomalies, but also evaluating quality, building confidence in the work product and motivating authors.
- **Exam detail:** the author cannot be the review leader or the scribe.
- **Example:** The specification of the payroll tax calculation algorithm, which will be used by thousands of companies.

![Fig. 6 — Review types on the formality scale](/images/sessions/masterclass-qa-manual/qa_s3_en/fig06_review_types.png)
<span class="image-caption">**Fig. 6** — Review types on the formality scale:</span>

- **The horizontal axis:** Formality increases from left to right.
- **The four steps:** Informal → walkthrough → technical → inspection.
- **Under each step:** Who leads it, whether individual preparation is mandatory and whether metrics are collected.
- **The message:** More formality means more defects found on critical products, but also more time and cost.

| Criterion | Informal | Walkthrough | Technical | Inspection |
|---|---|---|---|---|
| Defined process | No | Partly | Yes | Yes, complete |
| Who leads | Nobody in particular | The author | The moderator | The moderator / review leader |
| Individual preparation | Optional | Optional | Yes, usually | Mandatory |
| Metrics collected | No | Rarely | Sometimes | Yes |
| Main objective | Anomalies, quickly | Shared understanding, education | Consensus and technical decisions | Maximum number of anomalies |
| Cost | Very low | Low | Medium | High |

### 4.2 Individual review techniques

The ISTQB syllabus mentions several techniques that increase the effectiveness of individual preparation:

- **Ad hoc:** no particular method; it depends entirely on the reviewer's experience.
- **Checklist-based:** the reviewer follows a list of questions derived from frequent defects. Checklists must be updated periodically (principle 5, tests wear out, applies here too).
- **Scenario-based:** the reviewer goes through the document following concrete usage scenarios.
- **Perspective-based reading:** each reviewer reads from the perspective of a different stakeholder: end user, tester, developer, operator, security auditor.
- **Role-based:** similar, but the perspectives are user roles: beginner, expert, elderly person, administrator.

**A QualiAdept checklist for user stories:**

| # | Check question |
|---|---|
| 1 | Does the story follow the form "As a [role], I want [action], so that [benefit]"? |
| 2 | Does it have acceptance criteria, and is each one testable (measurable, observable)? |
| 3 | Are the roles and permissions defined? |
| 4 | Are error cases and messages described? |
| 5 | Are limits and boundary values specified (minimum, maximum, empty)? |
| 6 | Are there vague words: "fast", "easy", "etc.", "usually"? |
| 7 | Does it contradict other stories or existing rules? |
| 8 | Is personal data involved? Are GDPR rules respected? |
| 9 | What happens on mobile, on small screens, with a weak connection? |
| 10 | Do we know how we will test each acceptance criterion? |

> 💡 **Did you know?** The expression "egoless programming" was popularised by Gerald M. Weinberg in his book "The Psychology of Computer Programming" (1971). The central idea: defects found in a review belong to the product, not to the author. In a review you say "There is an inconsistency in this paragraph", not "You got this wrong". We attack the problem, not the person.

![Photo 2 — Gerald M. Weinberg, author of the concept of "egoless programming"](/images/sessions/masterclass-qa-manual/photos/qa_s3_weinberg.jpg)
<span class="image-caption">**Photo 2** — Gerald M. Weinberg, one of the pioneers of the psychology of software development. Source: unknown author, Wikimedia Commons, license Public domain</span>

::: tip 💡 QualiAdept Analogy: "Four ways to review a book"
You're writing a novel. **Informal review:** you give the first chapter to your partner to read quickly and tell you whether they like the plot. **Walkthrough:** you gather your friends in the living room and read the chapter aloud yourself; they interrupt: "Wait, didn't this character die in chapter 2?". **Technical review:** you send the manuscript to another professional writer, who doesn't judge the story but the narrative technique and coherence. **Inspection:** the book reaches the publishing house, where the editor-in-chief sets up a team of proofreaders who work with a strict checklist, note every problem and measure how many mistakes they found per page, and you receive the list of corrections before printing.
:::

![Photo 3 — An editor's corrections on a manuscript](/images/sessions/masterclass-qa-manual/photos/qa_s3_proofreading.jpg)
<span class="image-caption">**Photo 3** — An editor's proofreading marks: a formal review, page by page, before printing. Source: Phoebe, Wikimedia Commons, license CC BY-SA 3.0</span>

::: info 🧪 Reflection Exercise
You are a QA Lead. Which type of review would you organise in each situation? Justify your choice.

1. A junior developer has changed the colour of a button and wants you to check the shade.
2. The Product Owner has finished the requirements document for a new application and wants the whole team to understand it.
3. The team has designed the card payment processing logic for a shop with millions of customers.
4. The architect proposes moving from a relational database to a NoSQL one.
:::

---

## Chapter 5: Automated static analysis – when robots read the code 🤖

::: info 🧠 Perspective
So far we've looked at static testing from a human perspective: meetings, discussions, inspections. That's only half the story. In modern companies, much of static testing is done automatically, with tools that "read" code without ever running it. As a manual tester you may not configure these tools yourself, but you must know how to read their reports, so you know how risky the code you're about to test is and where to look more carefully.
:::

### 5.1 What are static code analysers?

They are programs that scan source code (for example SonarQube, ESLint, Checkstyle, PMD or compiler warnings), usually automatically, on every change pushed to version control or on every build. They look for wrong patterns, broken rules and known vulnerabilities.

### 5.2 What the "robots" find

- **Security vulnerabilities:** passwords written directly in the code (hard-coded), SQL queries built by concatenation (SQL injection risk, Module 4), libraries with known vulnerabilities.
- **Dead or unreachable code:** functions and variables that are never used, or statements that can never be reached.
- **Variables used before initialisation** and other data-flow errors.
- **Violations of coding standards:** naming, formatting, structure.
- **Duplicated code:** the same logic copied in several places, so a defect fixed in one place remains in the others.
- **Excessive complexity:** for example a high cyclomatic complexity.

### 5.3 Cyclomatic complexity for testers

**Cyclomatic complexity**, proposed by Thomas McCabe in 1976, measures the number of independent paths through a piece of code. For a simple function, a practical approximation is: **the number of decisions (if, while, for, case) + 1**. A function with no decisions has a complexity of 1; one with three independent `if` statements has a complexity of 4.

![Fig. 7 — Cyclomatic complexity: the control-flow graph of a function that calculates leave days](/images/sessions/masterclass-qa-manual/qa_s3_en/fig07_cyclomatic.png)
<span class="image-caption">**Fig. 7** — Cyclomatic complexity: the control-flow graph of a function that calculates leave days:</span>

- **The nodes:** The statements and decisions of the function.
- **The diamonds:** The three decisions (weekend? public holiday? half day?).
- **The result:** 3 decisions + 1 = complexity 4, so at least 4 distinct paths to test.
- **The alert threshold:** Many teams consider a value above 10–15 per function a signal to refactor.

**Why it matters to you as a tester:** high complexity means more paths to test, more places where things can go wrong and, according to the defect clustering principle, a higher probability of defects. We'll come back to control-flow graphs and path coverage in Session 6, on white-box testing.

### 5.4 Quality gates

In a mature project, QA or the Test Manager works with the DevOps team to define a **quality gate**: a set of automated rules that new code must pass before reaching the test environment. For example:

- Zero new critical or major vulnerabilities.
- At least 80% unit test coverage on new code.
- At most 3% duplicated code in new code.
- No new function with a cyclomatic complexity above 15.

If the rules aren't met, the build is automatically rejected. The code never reaches the test environment, and the tester doesn't waste time on a build that shouldn't have been delivered anyway.

![Fig. 8 — Automated static analysis and the quality gate in the delivery flow](/images/sessions/masterclass-qa-manual/qa_s3_en/fig08_quality_gate.png)
<span class="image-caption">**Fig. 8** — Automated static analysis and the quality gate in the delivery flow:</span>

- **Step 1:** The developer pushes the code (commit / pull request).
- **Step 2:** The automated build runs static analysis and unit tests.
- **Step 3:** The quality gate compares the results with the set thresholds.
- **The red branch:** The thresholds aren't met, so the code goes back to the developer.
- **The green branch:** The thresholds are met, so the build reaches the test environment, and QA.

::: tip 💡 QualiAdept Analogy: "The spellchecker"
When you write a document in Word, you have two kinds of checking. The red wavy line that instantly appears under "progrmaming" is automated static analysis: Word didn't understand your story, but it compared the text with a dictionary and found a mistake in milliseconds. The colleague who reads your document and tells you that the argument on page 3 contradicts the conclusion is the human review. The spellchecker will never notice that the story doesn't make sense, and your colleague doesn't have the patience to check every comma in 200 pages. You need both.
:::

::: warning 🕵️ The Tester's Eye: how to read a SonarQube report before you test
Before you start testing a new OrangeHRM build, you look at the static analysis report:

- **Leave module:** 3 new functions with complexity above 20 and 12% duplicated code. **QA decision:** we allocate more time, use systematic techniques (decision tables, Session 5) and ask developers for additional unit tests.
- **Directory module:** no new issues. **QA decision:** standard regression testing.
- **Admin module:** one vulnerability marked "critical" (a password in the code). **QA decision:** we flag it immediately; the build shouldn't have passed the quality gate.
:::

::: info 🧪 Reflection Exercise
Calculate the approximate cyclomatic complexity of the function below and write how many test cases you need, at minimum, so that each decision is evaluated both as true and as false.

```
function bonus(salary, seniority, rating) {
    let b = 0;
    if (seniority > 5) { b = b + 500; }
    if (rating == "excellent") { b = b + 1000; }
    else if (rating == "good") { b = b + 300; }
    if (salary > 10000) { b = b / 2; }
    return b;
}
```
:::

---


<InteractiveChallenge id="qa-s3-2" />

## Chapter 6: Case study, recap and the practical mission 🧪

::: info 🧠 Perspective
We've reached the end of Session 3 and of Module 1. We've learned the theory of static testing, the review process, the roles, the review types and automated analysis. Now we put everything into practice in a simulated refinement meeting (refinement / walkthrough) of an Agile team, then recap and prepare the ground for Module 2, in which we get into Jira.
:::

### 6.1 Case study: the discount code

The Product Owner brings a new feature for an online shop to the team.

**A. The initial requirement**

- **User story:** "As a user, I want to be able to enter a promo code in the basket, so that I pay less."
- **Acceptance criteria:**
  1. The user enters the code "DISCOUNT20".
  2. The system takes 20% off the order total.
  3. The user can complete the payment.

**B. The tester's intervention (static review)**

If the developer implemented this requirement directly, the application would be full of holes. The QualiAdept tester raises their hand and asks:

- **Incompleteness (edge cases):** What happens if the user enters the code twice? Does the discount become 40%? What happens with "discount20", in lower case?
- **Business logic:** Does the discount apply only to products or also to shipping? Does it stack with products already on sale? Is there a minimum order value?
- **Missing negative scenarios:** What message appears if the code has expired, doesn't exist or has already been used by the same customer?
- **Security and abuse:** Can someone try to guess codes endlessly? Is there a limit on attempts?
- **Boundary values:** What happens with an order of 0.01? Can the total become negative?

**C. The refined requirement after review**

1. The 20% discount applies only to the products subtotal, excluding shipping.
2. The code is not case-sensitive.
3. Only one code can be applied per order. A second code replaces the first, and the user is notified.
4. If the code is invalid or expired, the message "The code entered is not valid" appears under the field, in red.
5. The code doesn't apply to products already on sale.
6. After 5 wrong codes in 10 minutes, the field is locked for 15 minutes.

![Fig. 9 — The case study: the user story before and after review](/images/sessions/masterclass-qa-manual/qa_s3_en/fig09_case_study.png)
<span class="image-caption">**Fig. 9** — The case study: the user story before and after review:</span>

- **The left column (red):** The initial requirement, with three vague criteria.
- **The middle:** The tester's questions, grouped by type of static defect.
- **The right column (green):** The refined requirement, with six clear, testable criteria.
- **The gain:** A few minutes of discussion before the code, instead of days of fixes after launch.

**The conclusion of the case study:** Through a few minutes of static testing, you prevented defects that would have let customers get products almost for free by stacking codes, and you ensured a clear experience for the user. That is the added value of a senior QA.

### 6.2 Recap

- **The preventive mindset:** Testing starts before the code. Static testing prevents, dynamic testing detects.
- **The economics of quality (Shift Left):** A defect found in a document costs much less than one found in production.
- **What static testing finds:** ambiguous or contradictory requirements, design defects, dead code, deviations from standards, wrong interfaces, vulnerabilities.
- **The review process:** planning, initiation, individual review, communication and analysis, fixing and reporting.
- **The roles:** manager, author, moderator, scribe, reviewer, review leader.
- **The review types:** informal, walkthrough, technical, inspection, chosen according to context.
- **Automated static analysis:** tools, cyclomatic complexity, quality gates.
- **No ego:** we criticise the product, never the person.

### 6.3 The laws of static testing

1. **A vague requirement is a defect waiting to happen.**
2. **The review attacks the problem, not the person.**
3. **Look beyond the Happy Path.** Authors usually describe how everything works when everything is perfect. You ask: "But what if…?".
4. **Individual preparation is half the review.**
5. **Robots catch the rules, people catch the meaning.**

### 6.4 Homework: "The QualiAdept review"

**Part A – Individual review.** Review the user story below, using the checklist from Chapter 4. Note at least eight anomalies, each classified as a defect, a question or a suggestion.

> "As a manager, I want to be able to quickly approve or reject my team's leave requests, so that no requests are left unprocessed. Criteria: 1. The manager sees the requests. 2. The manager can approve. 3. The employee receives a notification."

**Part B – The rewrite.** Rewrite the user story with at least six clear, testable acceptance criteria.

**Part C – Choosing the review type.** For each work product, choose the appropriate review type and justify it: (1) an e-mail to the customer about a delayed release; (2) the design of the new payroll database; (3) a test case written by a new colleague; (4) the service level agreement (SLA) with a banking customer.

**Part D – Static analysis.** Calculate the cyclomatic complexity of the `bonus` function in Chapter 5 and propose the minimal set of test cases.

> 💡 **Did you know?** With this session we close Module 1: The fundamentals and the tester's mindset. You now have the thinking, the ISTQB vocabulary and the strategy you need. In Module 2 we move on to the professional tools: Jira, Zephyr Scale and TestRail, then to black-box and white-box test design techniques.

---

## Bonus Chapter: Three defects that could have been caught on paper 🔭

::: info 🧠 Perspective
The three stories below share a common thread: the defect already existed in a work product that could have been read, checked or compared. A duplicated line of code, a wrongly assembled measuring instrument and a requirement that never reached the software. For each one, think about which type of review or static analysis could have caught it.
:::

### B.1 Apple "goto fail" (2014): one line too many

In February 2014, Apple released an urgent security update for iOS and macOS. The cause: in the code that verified the server's signature during a secure SSL/TLS connection, a `goto fail;` line appeared twice in a row. The second line always executed, regardless of the condition above it, and skipped the final verification step. The result: under certain conditions, an attacker on the same network could impersonate a legitimate site and intercept traffic.

```
if ((err = SSLHashSHA1.update(&hashCtx, &signedParams)) != 0)
    goto fail;
    goto fail;   /* the duplicated line: always executed */
if ((err = SSLHashSHA1.final(&hashCtx, &hashOut)) != 0)
    goto fail;
```

- **What would have caught it statically:** a careful code review, a style rule requiring braces on every `if`, or a static analyser warning about unreachable code (the statements after the second `goto fail;` could no longer be reached).
- **The lesson:** A one-line defect can undo a system's entire security. Simple coding rules and automated tools are a cheap safety net.

### B.2 The Hubble telescope mirror (1990): a test instrument assembled wrongly

The Hubble Space Telescope was launched in April 1990. The first images were blurred: the primary mirror had been polished with extraordinary precision, but to a slightly wrong shape, with a deviation of around two micrometres at the edge. The official inquiry found the cause: an optical reference instrument used to check the polishing (a "null corrector") had been assembled with a lens in the wrong position, about 1.3 millimetres off. Tests with other instruments had shown signs of the problem, but the results were attributed to those instruments and were not fully investigated. The correction required a crewed servicing mission in December 1993, which installed corrective optics.

![Photo 4 — The Hubble telescope's primary mirror during polishing, 1979](/images/sessions/masterclass-qa-manual/photos/qa_s3_hubble_mirror.jpg)
<span class="image-caption">**Photo 4** — The Hubble telescope's primary mirror in the factory, during the polishing process. Source: NASA Marshall Space Flight Center, Wikimedia Commons, license Public domain</span>

![Photo 5 — Astronauts working on Hubble during the December 1993 servicing mission](/images/sessions/masterclass-qa-manual/photos/qa_s3_hubble_repair.jpg)
<span class="image-caption">**Photo 5** — The STS-61 servicing mission of 1993, which corrected the telescope's optics. Source: NASA, Wikimedia Commons, license Public domain</span>

- **What would have caught it statically:** an independent review of the assembly and calibration of the test instrument, and a formal analysis of the contradictory test results.
- **The lesson for the tester:** Testware can have defects too. A wrong test instrument gives "correct" results for a wrong product. That's why we also review test cases, test data and test environments.

### B.3 Mars Polar Lander (1999): a requirement that never reached the code

On 3 December 1999, NASA's Mars Polar Lander lost contact with Earth during its descent to Mars. The investigation board's report identified the most likely cause: when the landing legs deployed, the touchdown sensors could generate spurious signals, which the software could interpret as a landing. The descent engines would thus have shut down prematurely, at an altitude of about 40 metres, and the spacecraft would have fallen. The system requirement saying that these transient signals must be ignored existed, but it had not been fully carried over into the software requirements. In addition, a test that could have revealed the problem was not repeated after a correction to the sensor wiring.

![Photo 6 — Illustration of the Mars Polar Lander on the surface of Mars](/images/sessions/masterclass-qa-manual/photos/qa_s3_mpl.jpg)
<span class="image-caption">**Photo 6** — Artist's rendering of the Mars Polar Lander (NASA/JPL). Source: NASA/JPL, Wikimedia Commons, license Public domain</span>

- **What would have caught it statically:** a review of the traceability between system requirements and software requirements (Session 2, Chapter 3) would have shown that a critical requirement had no counterpart in the software specification.
- **The lesson:** A traceability matrix isn't bureaucracy. It is the map that shows you exactly which requirement got lost along the way.

::: info 🧪 Reflection Exercise
For each of the three incidents, complete: (1) the work product in which the defect was located; (2) the type of review or static analysis best suited to catch it; (3) the role that should have flagged it.
:::


<InteractiveChallenge id="qa-s3-3" />
