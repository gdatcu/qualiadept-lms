# Session 15: ISTQB Foundation Level Preparation (CTFL v4.0)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-15-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

We have reached the last session of the course. Over 14 sessions you have learned to think like a tester, to plan, to run reviews, to manage tests in Jira, to design test cases with black-box and white-box techniques, and to test interfaces, APIs and databases. Now it is time to turn this experience into an internationally recognized certification: **ISTQB® Certified Tester Foundation Level (CTFL)**, syllabus version 4.0.

This session does not replace the official syllabus or the ISTQB glossary, which you must read in full. It gives you three things you will not find in the official documents: a **map** linking each syllabus chapter to the sessions of our course, a **strategy** for reading the questions (where the traps hide and how to avoid them) and a **mock exam** with 40 original questions, written by QualiAdept following the real structure of the exam, with detailed explanations for every answer.

> 💡 **Did you know?** The exam rules (number of questions, duration, pass mark, extra time) are set by ISTQB and applied by the exam providers. The information in this session corresponds to the CTFL v4.0 syllabus at the time of writing. Before registering, always check the current rules on the official website istqb.org and with your chosen provider.

---

## Chapter 1: What ISTQB Is and Why It Matters 🎓

::: info 🧠 Perspective
In Session 1.2 we studied the 7 principles of testing and said they were "the theoretical basis for the ISTQB Foundation Level certification". Back then it was a promise; now we keep it. Everything you have learned in the course has a counterpart in the official syllabus, from the error–defect–failure chain (S1) to the test design techniques (S5–S6). The certification will not give you the experience you built in the lab, but it gives you a **common vocabulary** with any tester in the world.
:::

### 1.1 ISTQB in brief

**ISTQB®** (International Software Testing Qualifications Board) is a non-profit organization that defines an international certification scheme for testers. Its roots lie in the testing qualification launched in the United Kingdom in the late 1990s, and the organization was officially founded in 2002 and is registered in Belgium. ISTQB does not run the exams directly. It produces the syllabi, the glossary and the examination rules, while the exams are administered by accredited **national boards** (*Member Boards*) and **exam providers**.

What this means for you in practice:

- **The syllabus is public and free.** You can download the CTFL v4.0 syllabus, the glossary and official sample exam sets from istqb.org.
- **A course is not mandatory.** You can sit the exam without an accredited course; our course prepares you practically, but what counts for the exam is the official syllabus.
- **The Foundation certificate does not expire.** Once you have it, it remains valid. Syllabus versions are updated, but your certificate stays.

### 1.2 Where Foundation Level sits in the ISTQB scheme

Foundation Level is the entry point. Without it you cannot sit any advanced-level exam. The ISTQB scheme is organized into several streams: a *Core* stream, modules dedicated to Agile methods and many specialist modules (performance testing, security, automation, AI, mobile testing and others). The exact names and structure change over time, so check the current portfolio on the official website.

![Fig. 1 — Simplified ISTQB certification scheme](/images/sessions/masterclass-qa-manual/qa_s15_en/fig01_scheme.png)
<span class="image-caption">**Fig. 1** — Simplified ISTQB certification scheme:</span>

- **The base (Foundation Level – CTFL):** mandatory for all other levels. It is the exam we are preparing for in this session.
- **The advanced level (Advanced Level):** the Test Analyst, Technical Test Analyst and Test Management roles.
- **Specialist modules:** for example automation, performance, security, testing AI systems, mobile testing, Agile testing.
- **The expert level:** for professionals with long experience in testing.
- **Note:** the scheme is simplified for teaching purposes; the exact portfolio is updated periodically by ISTQB.

### 1.3 Why the certification is worth it

The certification will not turn you into a senior tester overnight, but it has three concrete benefits:

1. **The recruitment filter.** Many job ads for QA positions mention ISTQB Foundation as a requirement or an advantage. For someone changing careers, the certificate compensates for the lack of an IT degree.
2. **The common language.** When a colleague from Germany says "decision table testing" or "exit criteria", you know exactly what they mean. The syllabus standardizes the terms.
3. **Structured thinking.** Preparing forces you to organize everything you know into a coherent model, with activities, roles, techniques and risks, that you can explain in an interview.

::: tip 💡 QualiAdept Analogy: "The driving licence"
The ISTQB Foundation certification is like a driving licence. It does not make you a Formula 1 driver, and it does not guarantee that you will never have an accident. But it proves that you know the rules of the road, the signs and the basic manoeuvres, and that an independent examiner has checked this. Real experience is built afterwards, on the road. And a driver with a licence and 10,000 kilometres behind the wheel is always more valuable than one who only has the licence. Our course has given you the kilometres; now we get the licence.
:::

![Photo 1 — Students studying in a university library. Like any exam, preparing for the certification takes dedicated time and consistency.](/images/sessions/masterclass-qa-manual/photos/qa_s15_library.jpg)
<span class="image-caption">**Photo 1** — Students studying in a university library. Like any exam, preparing for the certification takes dedicated time and consistency. Source: Gary Todd, Wikimedia Commons, CC0 (public domain)</span>

::: info 🧪 Reflection Exercise
Look up three job ads for QA positions (Junior or Mid) in your city or remote. How many times does ISTQB appear? As a mandatory requirement or as an advantage? Which other skills from our course (SQL, Postman, Jira) appear in the same ads?
:::

---

## Chapter 2: Exam Structure and Registration Rules 📋

::: info 🧠 Perspective
In Session 2 we wrote a test plan for OrangeHRM: we defined the objectives, the entry and exit criteria, the resources and the schedule. The ISTQB exam deserves exactly the same treatment. We approach it like a testing project: we know the "specification" (the exam structure), we define the exit criterion (26 out of 40), we estimate the effort and we manage the risks (time, nerves, traps).
:::

### 2.1 The CTFL v4.0 exam at a glance

| Item | Value | Comment |
|---|---|---|
| Number of questions | 40 | all multiple choice |
| Scoring | 1 point / question | no negative marking for a wrong answer |
| Pass mark | 26 points (65%) | so you can get at most 14 questions wrong |
| Duration | 60 minutes | standard, in your native language |
| Extra time | usually +25% (75 minutes) | for candidates taking the exam in a language other than their native one |
| Exam type | closed book | no materials, no internet access |
| Prerequisites | none | an accredited course is not mandatory |
| Certificate validity | unlimited | the Foundation certificate does not expire |

**Watch out for multiple answers.** Most questions have a single correct answer out of four options (a, b, c, d). Some questions ask for **two** correct answers out of five options, and the stem says so explicitly ("Select TWO options"). To score, you must choose both correctly; there is no partial credit.

![Photo 2 — University of Oxford students on their way to exams. The ISTQB exam can be taken at an exam centre or online, with remote proctoring.](/images/sessions/masterclass-qa-manual/photos/qa_s15_exam.jpg)
<span class="image-caption">**Photo 2** — University of Oxford students on their way to exams. The ISTQB exam can be taken at an exam centre or online, with remote proctoring. Source: Philip Halling (geograph.org.uk), Wikimedia Commons, license CC BY-SA 2.0</span>

### 2.2 Questions per chapter

The exam covers the six chapters of the CTFL v4.0 syllabus, with a fixed number of questions per chapter:

| Syllabus chapter | Questions | Sessions in our course |
|---|---|---|
| 1. Fundamentals of testing | 8 | S1, S1.2 |
| 2. Testing throughout the software development lifecycle | 6 | S2, S4, S7–S10 |
| 3. Static testing | 4 | S3 |
| 4. Test analysis and design | 11 | S5, S6 |
| 5. Managing the test activities | 9 | S2, S4 |
| 6. Test tools | 2 | S4, S8–S10 |

![Fig. 2 — How the 40 questions are spread across the syllabus chapters](/images/sessions/masterclass-qa-manual/qa_s15_en/fig02_chapters.png)
<span class="image-caption">**Fig. 2** — How the 40 questions are spread across the syllabus chapters:</span>

- **Chapter 4 (11 questions):** the heaviest weight. It also contains most of the application (K3) questions, with the EP, BVA, decision table and state transition techniques.
- **Chapters 5 and 1 (9 and 8 questions):** together with chapter 4 they add up to 28 questions, more than two thirds of the exam.
- **Chapter 6 (2 questions):** the smallest, but two points can make the difference between 25 and 27.
- **The QualiAdept strategy:** study in proportion to the weight, but do not skip any chapter.

### 2.3 Cognitive levels K1, K2 and K3

Each learning objective in the syllabus has a **cognitive level** (*K-level*), which tells you what type of question to expect:

| Level | Key verb | What the question asks | Questions (out of 40) |
|---|---|---|---|
| K1 – remember | "identify", "recall" | recognizing a term or a definition | 8 |
| K2 – understand | "explain", "compare", "classify", "give examples" | choosing the right reason, difference or example | 24 |
| K3 – apply | "apply", "calculate", "prepare" | solving a concrete scenario (a calculation, a table, states) | 8 |

![Fig. 3 — Cognitive levels and their weight in the exam](/images/sessions/masterclass-qa-manual/qa_s15_en/fig03_klevels.png)
<span class="image-caption">**Fig. 3** — Cognitive levels and their weight in the exam:</span>

- **K1 (8 questions):** the glossary is enough. If you know the exact definition, you answer in 30 seconds.
- **K2 (24 questions):** most of the exam. It requires understanding, not memorization: why, how they differ, what is an example.
- **K3 (8 questions):** practical problems. They take the most time, but they are also the safest points if you have practised the techniques.
- **Practical consequence:** memorizing definitions is not enough. More than 80% of the questions require understanding or application.

### 2.4 How to register for the exam

The registration process is broadly the same with all accredited providers:

1. **Choose the exam provider.** On istqb.org you will find the national boards and exam providers recognized for your country. Some international providers (for example iSQI, GASQ or others that are accredited) offer online exams with remote proctoring. Always check on the official website that the provider is accredited.
2. **Choose the language and format.** An online exam (at home, with a webcam and remote proctoring) or at an exam centre. Check the available languages and, if you are not taking the exam in your native language, request the extra time when you register.
3. **Create your account and pay the fee.** The cost differs by provider and country; check the current price before planning your budget.
4. **Schedule the date.** Allow yourself at least 4 weeks of preparation after the last session of the course (the plan in Chapter 3).
5. **Prepare the exam day.** For the online exam: a valid ID document, a working camera and microphone, a completely clear desk, and a room nobody will enter. The provider usually runs a technical check beforehand.
6. **Receive the result.** For computer-based exams, the preliminary result usually appears immediately after you finish; the certificate follows later, in electronic format.

![Fig. 4 — From registration to certificate](/images/sessions/masterclass-qa-manual/qa_s15_en/fig04_registration.png)
<span class="image-caption">**Fig. 4** — From registration to certificate:</span>

- **Steps 1–3 (administrative):** provider, language and format, account and payment. Do them at least two weeks before the date you want.
- **Step 4 (scheduling):** creates a real deadline that disciplines your study.
- **Step 5 (exam day):** the technical and identity checks take time; log in 30 minutes early.
- **Step 6 (the result):** if you do not pass, you can register again. Analyze the per-chapter report, if your provider offers one.

::: warning 🕵️ The Tester's Eye: the online exam is also a system under test
An experienced tester treats the online exam platform like any other application: they read the technical requirements (browser, operating system, minimum connection speed), run the compatibility test offered by the provider a few days in advance, on the **same** computer and the **same** network they will use for the exam, and prepare a "plan B" (a charged laptop, a phone hotspot). Environment defects have nothing to do with your knowledge, but they can cost you the exam. Manage them like project risks.
:::

::: info 🧪 Reflection Exercise
Write a mini test plan for your own exam: objective, exit criterion (the target score in mock exams before the real one), risks (product: your weak chapters; project: time, connection, nerves) and mitigation measures for each risk.
:::

---


<InteractiveChallenge id="qa-s15-1" />

## Chapter 3: The Syllabus Map and the Study Plan 🗺️

::: info 🧠 Perspective
In Session 4 we learned to break a large objective (an Epic) into deliverable pieces (Stories and Tasks). Preparing for the exam works the same way: "I want to get ISTQB certified" is an Epic. Each chapter of the syllabus is a Story, and each learning objective is a Task you can tick off. In this chapter we build the complete map and a four-week plan.
:::

### 3.1 What each syllabus chapter contains

The table below summarizes the key concepts in each chapter of the CTFL v4.0 syllabus and links them to the sessions of the course. Use it as a checklist: for each row, ask yourself whether you can explain the concept in your own words and give an example from the lab.

| Chapter | Key concepts | Where we practised them |
|---|---|---|
| 1. Fundamentals | test objectives; testing vs. debugging; error, defect, failure, root cause; the 7 principles; test activities and testware; traceability; roles; whole-team approach; independence of testing | S1, S1.2 |
| 2. Lifecycle | testing in sequential, iterative and Agile models; good practices; TDD, ATDD, BDD; DevOps; shift-left; retrospectives; test levels (component, component integration, system, system integration, acceptance); test types (functional, non-functional, black-box, white-box); confirmation and regression testing; maintenance testing | S2, S4, S7–S10 |
| 3. Static testing | examinable work products; the value of static testing; difference from dynamic testing; early feedback; the review process; roles; review types (informal, walkthrough, technical review, inspection); success factors | S3 |
| 4. Analysis and design | EP, BVA (2- and 3-value), decision tables, state transitions; statement and branch testing; error guessing, exploratory testing, checklist-based testing; acceptance criteria, ATDD, collaborative user story writing | S5, S6 |
| 5. Management | the test plan; the tester's contribution to iteration and release planning; entry and exit criteria; estimation (including three-point); prioritization; the test pyramid; testing quadrants; product and project risks; risk analysis and control; monitoring, control, metrics, reports; configuration management; defect management | S2, S4 |
| 6. Tools | categories of test tools; benefits and risks of test automation | S4, S8–S10 |

![Fig. 5 — Map: syllabus chapters and course sessions](/images/sessions/masterclass-qa-manual/qa_s15_en/fig05_map.png)
<span class="image-caption">**Fig. 5** — Map: syllabus chapters and course sessions:</span>

- **Left:** the six chapters of the CTFL v4.0 syllabus, with the number of exam questions.
- **Right:** the sessions of the QualiAdept course, grouped by module.
- **The links:** show where you worked on each chapter in practice. A chapter with many links (for example chapter 2) is covered from several angles.
- **How to use it:** if a chapter scores badly in a mock exam, re-read the official syllabus **and** redo the exercises from the corresponding session.

> 💡 **Did you know?** In syllabus v4.0, several terms changed compared with version 3.1. For example, *decision coverage* was replaced by *branch coverage*, and the "pesticide paradox" principle became "tests wear out". The exam uses the v4.0 terminology. If you study from older materials, check the terms in the current glossary.

### 3.2 The QualiAdept four-week plan

The plan assumes about 6–8 hours of study per week, after you have finished the course. If you have less time, stretch it over 6 weeks; do not skip stages.

| Week | Objective | Activities | Deliverable |
|---|---|---|---|
| 1 | Read the full syllabus | syllabus chapters 1–3, the glossary for their terms, your own notes | a one-page summary for each chapter |
| 2 | Chapter 4, the most important | chapter 4; 10 exercises for each technique (EP, BVA, decision tables, states); redo the S5–S6 labs | a notebook of solved exercises |
| 3 | Chapters 5–6 + the first mock | chapters 5–6; three-point estimation and prioritization; the QualiAdept mock exam in Chapter 5 | the first mock score and a list of mistakes |
| 4 | Targeted review | revisit the chapters with the most mistakes; the official ISTQB sample exams; the second and third mocks, timed | a consistent score of ≥ 32/40 in the mocks |

![Fig. 6 — The four-week study plan](/images/sessions/masterclass-qa-manual/qa_s15_en/fig06_study_plan.png)
<span class="image-caption">**Fig. 6** — The four-week study plan:</span>

- **Week 1:** fundamentals, lifecycle and static testing (18 possible questions).
- **Week 2:** test design (11 questions, most of them application). It is the week with the most hands-on practice.
- **Week 3:** management and tools (11 questions), plus the first full mock exam.
- **Week 4:** review driven by mistakes, not by preference. The exit criterion is a consistent score of at least 32 out of 40 (80%).
- **Why 32 and not 26?** Nerves and fatigue on exam day usually cost a few points. The safety margin protects you.

::: tip 💡 QualiAdept Analogy: "Marathon training"
Nobody runs a marathon without first running long distances, timed, in real conditions. Mock exams are your long runs: they show you where "your legs give out" (weak chapters), how you manage your pace (time per question) and how you react to fatigue (the last 10 questions). A runner who has only trained by reading about running does not finish the race. A candidate who has only read the syllabus, without timed mock exams, runs the same risk.
:::

![Photo 3 — An hourglass. In the exam you have about 90 seconds per question on average, so time management is part of the preparation.](/images/sessions/masterclass-qa-manual/photos/qa_s15_hourglass.jpg)
<span class="image-caption">**Photo 3** — An hourglass. In the exam you have about 90 seconds per question on average, so time management is part of the preparation. Source: John Morgan, Wikimedia Commons, license CC BY 2.0</span>

::: info 🧪 Reflection Exercise
Rate, on a scale from 1 to 5, how confident you feel about each of the six chapters. Multiply each rating by the number of questions in that chapter. Where do you get the lowest product? That is where your targeted review week begins.
:::

---

## Chapter 4: How to Read an ISTQB Question: Traps and Strategies 🧩

::: info 🧠 Perspective
In Session 3 we learned to review requirements: to look for ambiguities, absolute words, hidden assumptions and contradictions. An exam question is a very short requirement, carefully written, with a single answer "according to the syllabus". The review techniques from Session 3 are exactly what helps you read between the lines.
:::

### 4.1 The anatomy of a question

Every question has three parts: the **stem**, which describes the situation and asks for something precise, the **correct answer** (*key*) and the **distractors**, that is, the wrong options built to look plausible. Well-written distractors are not absurd. They are either true but do not answer the question, or almost correct with a single wrong word.

![Fig. 7 — Anatomy of an exam question](/images/sessions/masterclass-qa-manual/qa_s15_en/fig07_question_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomy of an exam question:</span>

- **The context:** the description of the situation (a project, a team, a problem). It usually contains the main clue.
- **The actual ask:** "Which of the following is MOST likely...", "Which is NOT...", "Select TWO...". The words in capitals are the most important ones.
- **The correct answer:** the one that matches the syllabus, not necessarily the practice in your company.
- **The distractors:** options that are true in another context, look-alike terms (confirmation vs. regression) or absolute phrasing ("always", "guarantees").

### 4.2 The 10 classic traps

| # | The trap | What it looks like | How to avoid it |
|---|---|---|---|
| 1 | Absolute words | "guarantees", "proves", "always", "never", "all" | Testing rarely guarantees anything; absolute options are usually wrong |
| 2 | Hidden negation | "Which is NOT...", "EXCEPT" | Underline the negation; mark each option T (true) / F (false) and pick the odd one out |
| 3 | The superlative | "the BEST", "MOST likely", "the FIRST step" | Several options may be correct; choose the best one for the given context |
| 4 | Twin terms | error / defect / failure; confirmation / regression; verification / validation | Learn the pairs as opposites, with an example for each |
| 5 | Practice vs. syllabus | "In my company we do it differently" | The exam asks for the answer according to the ISTQB syllabus |
| 6 | True but irrelevant | an option that is a correct statement but does not answer the question | Re-read the ask before ticking |
| 7 | Off-by-one boundaries | BVA with 99/100 vs. 100/101; open vs. closed interval | Draw the number line, as in Session 5 |
| 8 | Counting partitions | forgetting the invalid partitions or the ones "above" | Write out all partitions explicitly before counting |
| 9 | Two answers | "Select TWO options" | No partial credit; look for two independent correct statements |
| 10 | The wrong test level | component integration vs. system integration | Ask yourself: is the interface inside the system or with the outside world? |

![Fig. 8 — Signal words in a question](/images/sessions/masterclass-qa-manual/qa_s15_en/fig08_trap_words.png)
<span class="image-caption">**Fig. 8** — Signal words in a question:</span>

- **Red (suspicious):** absolute words such as "guarantees", "proves", "100%", "complete", "eliminates". An option containing them is rarely correct.
- **Orange (maximum attention):** negations and superlatives such as "NOT", "EXCEPT", "MOST", "FIRST". They completely change the meaning of the ask.
- **Green (usually safe):** moderate phrasing such as "reduces risk", "may help", "increases confidence", "contributes to". This matches the way the syllabus describes testing.

### 4.3 Worked examples

**Example 1: the absolute word.**
*"What is the main benefit of testing? a) It guarantees that the software has no defects. b) It reduces the risk of failures occurring in operation. c) It proves that the requirements are complete. d) It eliminates the need for debugging."*

Options a, c and d contain absolute words ("guarantees", "proves", "eliminates") and contradict the first principle: testing shows the presence of defects, not their absence. The correct answer is **b**.

**Example 2: the twin terms.**
*"After a defect has been fixed, the tester runs the test that had failed again, to check the fix. What is this activity called?"*

The trap is the confusion between **confirmation testing** (re-running the test that failed, to confirm the fix) and **regression testing** (running other tests, to check that the fix has not broken anything else). The correct answer is confirmation testing.

**Example 3: practice vs. syllabus.**
*"Who is usually responsible for component testing?"* Maybe in your team the testers also write the unit tests. The syllabus, however, says that component testing is usually performed by developers in their development environment. You answer according to the syllabus.

::: warning 🕵️ The Tester's Eye: the "T/F on every option" technique
For long questions or questions with negations, do not look for the answer directly. Take each option separately and write next to it T (true according to the syllabus) or F (false). For a normal question, you pick the only T. For a question with "NOT", you pick the only F. For "Select TWO", you pick the two Ts. It is exactly the technique from the reviews in Session 3: you evaluate each requirement independently before drawing a conclusion about the document.
:::

### 4.4 Managing time in the exam

You have 60 minutes (or 75 with the extra time) for 40 questions, that is, 1.5 minutes (or almost 1.9 minutes) per question on average. But the questions are not equal: a K1 takes 30 seconds, a K3 can take 3–4 minutes.

![Fig. 9 — The three-pass time strategy](/images/sessions/masterclass-qa-manual/qa_s15_en/fig09_time_strategy.png)
<span class="image-caption">**Fig. 9** — The three-pass time strategy:</span>

- **The first pass (about 30 minutes):** you answer every question you are sure of. You flag the long or uncertain ones for later. Do not spend more than 2 minutes on any question.
- **The second pass (about 20 minutes):** you solve the flagged questions, including the K3 problems. Draw number lines, tables and state diagrams on the scratch paper allowed.
- **The third pass (the last 10 minutes):** you check that no question is left unanswered. There is no negative marking, so a guess is always better than no answer.
- **The golden rule:** do not change an answer during the check unless you have found a concrete reason (you re-read the ask and noticed a "NOT", for example).

::: info 🧪 Reflection Exercise
Take any three questions from the mock exam in the next chapter and analyze them before answering: underline the signal words, identify the K-level and mark each option T/F. Only then choose the answer and check it against the key in Chapter 6.
:::

---

## Chapter 5: The QualiAdept Mock Exam (40 Questions) 📝

::: info 🧠 Perspective
This is the moment when all the sessions of the course meet. The questions below are **original**, written by QualiAdept following the real structure of the CTFL v4.0 exam: 40 questions, with the chapter distribution 8 / 6 / 4 / 11 / 9 / 2 and with 8 K1, 24 K2 and 8 K3 questions. Many of them use scenarios from our labs (OrangeHRM, Simple Books API, the qualiadept_hr database), so you can see how practical experience translates into the language of the exam. They are not questions from the official exams. For the official sample questions, download the sets published on istqb.org.
:::

### 5.1 Instructions

- Time yourself: **60 minutes** (or 75 if you will take the exam in a language that is not your native one).
- Work without notes, as in the real exam. You may use a sheet of scratch paper.
- Each question has a single correct answer, except those marked "Select TWO".
- Write your answers on a separate sheet, then check them in Chapter 6.
- The pass mark is **26 out of 40**. The QualiAdept target before the real exam is **32 out of 40**.

![Photo 4 — An answer sheet for multiple-choice tests. The ISTQB Foundation exam has 40 questions of this type.](/images/sessions/masterclass-qa-manual/photos/qa_s15_answersheet.jpg)
<span class="image-caption">**Photo 4** — An answer sheet for multiple-choice tests. The ISTQB Foundation exam has 40 questions of this type. Source: Lexilovescaffeine, Wikimedia Commons, CC0 (public domain)</span>

### 5.2 Syllabus chapter 1: Fundamentals of testing

**Question 1** *(Chapter 1 · K1)*. Which of the following is a typical objective of testing?

- a) To demonstrate that the software contains no defects.
- b) To evaluate work products and trigger failures, in order to find defects and reduce risk.
- c) To identify and correct the cause of defects in the code.
- d) To guarantee 100% coverage of all input combinations.

**Question 2** *(Chapter 1 · K2)*. A developer misunderstands the rule for calculating leave days and writes a formula in the code that does not exclude public holidays. In production, an employee sees a leave balance in OrangeHRM that is lower than the real one. Which statement describes the situation correctly?

- a) The misunderstanding of the rule is a failure, the wrong formula is a defect, the wrong balance is an error.
- b) All three are defects, because each one produces a wrong result.
- c) The misunderstanding of the rule is a defect, the wrong formula is an error, the wrong balance is a failure.
- d) The misunderstanding of the rule is an error, the wrong formula is a defect, the wrong balance displayed is a failure.

**Question 3** *(Chapter 1 · K2)*. Which of the following best describes **debugging**, as opposed to testing?

- a) Executing test cases to trigger failures.
- b) Re-running tests after a change, to check for side effects.
- c) Finding, analyzing and removing the causes of a failure.
- d) Examining the requirements to find ambiguities.

**Question 4** *(Chapter 1 · K2)*. A team has run the same regression suite for eight months, without any change. In the last three months, the suite has not found a single defect, although users report new problems. Which principle of testing does this situation illustrate?

- a) Tests wear out.
- b) Defects cluster together.
- c) Testing shows the presence, not the absence of defects.
- d) Testing is context dependent.

**Question 5** *(Chapter 1 · K1)*. What is the practical consequence of the principle "exhaustive testing is impossible"?

- a) Automation eventually makes it possible to test all combinations.
- b) Testing must stop as soon as the first critical defect is found.
- c) The test effort must be focused by using test techniques, test case prioritization and risk-based testing.
- d) Testing must be done only by independent testers.

**Question 6** *(Chapter 1 · K2)*. During which test activity is the test basis analyzed in order to identify and prioritize **test conditions**?

- a) Test completion.
- b) Test analysis.
- c) Test implementation.
- d) Test planning.

**Question 7** *(Chapter 1 · K2)*. What is a benefit of testing performed by independent testers?

- a) Independent testing eliminates the need for component testing done by developers.
- b) Independent testers can recognize different kinds of failures than the authors, because they have different perspectives and biases.
- c) Independent testers do not need the project documentation.
- d) Independent testers are always faster than developers.

**Question 8** *(Chapter 1 · K1)*. Which of the following is usually **NOT** testware?

- a) The source code of the application under test.
- b) Test data.
- c) Defect reports.
- d) The test plan.

### 5.3 Syllabus chapter 2: Testing throughout the lifecycle

**Question 9** *(Chapter 2 · K2)*. Which of the following is a good testing practice that applies regardless of the chosen lifecycle model?

- a) Testing starts only after the code is complete.
- b) Acceptance testing is done before system testing.
- c) Each test level is performed by the same person, for consistency.
- d) For every development activity there is a corresponding test activity.

**Question 10** *(Chapter 2 · K2)*. Which of the following is an example of a **shift-left** approach?

- a) Running performance tests in production, after release.
- b) Monitoring the errors reported by users after release.
- c) Writing acceptance tests and reviewing user stories before implementation.
- d) Postponing regression tests until the end of the release.

**Question 11** *(Chapter 2 · K2)*. The team tests the interface between OrangeHRM and an external payroll system run by another vendor. Which test level is this?

- a) Component testing.
- b) User acceptance testing.
- c) Component integration testing.
- d) System integration testing.

**Question 12** *(Chapter 2 · K2)*. A tester checks whether the `GET /books` endpoint of the Simple Books API responds in under 500 ms when 200 users send requests at the same time. What type of testing is this?

- a) White-box testing.
- b) Functional testing.
- c) Non-functional testing.
- d) Confirmation testing.

**Question 13** *(Chapter 2 · K2)*. After a defect in the login form has been fixed, the tester (1) re-runs the test that had failed and (2) runs the automated login and profile suite, to make sure the fix has not affected anything else. What are the correct names of the two activities?

- a) Both are confirmation testing.
- b) (1) regression testing, (2) confirmation testing.
- c) (1) confirmation testing, (2) regression testing.
- d) (1) maintenance testing, (2) system testing.

**Question 14** *(Chapter 2 · K2)*. The application's database is migrated from MySQL 5.7 to MySQL 8.0, with no functional changes. Which testing is most appropriate?

- a) Only operational acceptance testing, without regression.
- b) Maintenance testing triggered by the migration, including regression tests and verification of the migrated data.
- c) No testing is needed, because the functionality has not changed.
- d) Only testing of the new components.

### 5.4 Syllabus chapter 3: Static testing

**Question 15** *(Chapter 3 · K1)*. Which of the following can be examined through static testing?

- a) Memory consumption at run time.
- b) The requirements specification and the user stories.
- c) The response time of the application under load.
- d) The behaviour of the application during a power failure.

**Question 16** *(Chapter 3 · K2)*. What is the main benefit of the early feedback obtained through static testing?

- a) Defects are found earlier, when they are usually cheaper to correct.
- b) It guarantees that the specifications are complete.
- c) It completely eliminates the need for dynamic testing.
- d) It makes it possible to measure code coverage.

**Question 17** *(Chapter 3 · K2)*. Which review type has the most formal process, defined roles, metrics collection and a trained moderator?

- a) Inspection.
- b) Informal review.
- c) Walkthrough.
- d) Technical review.

**Question 18** *(Chapter 3 · K1)*. During a review meeting, who has the role of recording the anomalies found and the decisions taken?

- a) The scribe (recorder).
- b) The manager.
- c) The moderator (facilitator).
- d) The author.

### 5.5 Syllabus chapter 4: Test analysis and design

**Question 19** *(Chapter 4 · K3)*. An "Age" field accepts whole numbers from 18 to 65 inclusive. Values below 18 are rejected with the message "Too young", and values above 65 with the message "Age above limit". Using equivalence partitioning and considering only whole numbers, what is the minimum number of test values needed for 100% partition coverage?

- a) 2
- b) 3
- c) 4
- d) 6

**Question 20** *(Chapter 4 · K3)*. An online shop offers a discount for orders worth between 100 and 500 lei inclusive (whole values). Which set of values achieves full **2-value BVA** coverage of the boundaries of this partition?

- a) 100, 500
- b) 99, 100, 500, 501
- c) 99, 100, 101, 499, 500, 501
- d) 0, 100, 500, 1000

**Question 21** *(Chapter 4 · K3)*. The rules of an ATM are described in the decision table below (collapsed form; "–" means "don't care"):

| Condition / Action | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Valid card | N | Y | Y | Y |
| Correct PIN | – | N | Y | Y |
| Sufficient funds | – | – | N | Y |
| Action | retain card | reject PIN | "insufficient funds" message | dispense cash |

What is the minimum number of test cases needed to cover all the rules in this table?

- a) 3
- b) 4
- c) 6
- d) 8

**Question 22** *(Chapter 4 · K3)*. The login screen has the states *Start*, *Attempt 1*, *Attempt 2*, *Locked* and *Access*. From *Start*, a wrong PIN leads to *Attempt 1*, and a correct PIN to *Access*. From *Attempt 1*, a wrong PIN leads to *Attempt 2*, and a correct one to *Access*. From *Attempt 2*, a wrong PIN leads to *Locked*, and a correct one to *Access*. How many valid transitions must be covered for 100% valid transitions coverage?

- a) 3
- b) 4
- c) 5
- d) 6

**Question 23** *(Chapter 4 · K2)*. Consider the following pseudocode from a supermarket loyalty scheme:

```
discount = 0
IF points > 1000 THEN
    discount = 10
ENDIF
IF premium_member = TRUE THEN
    discount = discount + 5
ENDIF
```

What is the minimum number of tests for 100% statement coverage and, respectively, for 100% branch coverage?

- a) 1 and 2
- b) 2 and 2
- c) 1 and 4
- d) 2 and 4

**Question 24** *(Chapter 4 · K2)*. Which statement about statement coverage and branch coverage is correct?

- a) 100% branch coverage guarantees 100% statement coverage.
- b) 100% statement coverage guarantees 100% branch coverage.
- c) The two coverage types are independent of each other.
- d) 100% branch coverage guarantees that there are no defects in the code.

**Question 25** *(Chapter 4 · K2)*. Which of the following describes **error guessing**?

- a) Designing tests based on a standard checklist approved by the team.
- b) Deriving tests from decision tables.
- c) Generating input data at random.
- d) Anticipating errors, defects and failures based on the tester's knowledge of common mistakes, past failures and how the application works.

**Question 26** *(Chapter 4 · K2)*. In which situation is exploratory testing most useful?

- a) When the specifications are detailed and the tests are fully automated.
- b) Only in component testing.
- c) Only after release to production.
- d) When specifications are few or inadequate, there is time pressure, or as a complement to other techniques.

**Question 27** *(Chapter 4 · K2)*. Which statement about checklist-based testing is correct?

- a) Checklist items are usually phrased as questions or conditions to check, based on experience and on what matters to the user.
- b) Checklist-based testing is a white-box technique.
- c) Checklists are never updated, to ensure consistency.
- d) Checklists must contain detailed steps, like a test case.

**Question 28** *(Chapter 4 · K1)*. Which format is frequently used to write acceptance criteria as scenarios in ATDD/BDD approaches?

- a) Plan / Do / Check / Act.
- b) Arrange / Assert / Report.
- c) Setup / Exercise / Verify / Teardown.
- d) Given / When / Then.

**Question 29** *(Chapter 4 · K3)*. An account password must be between 8 and 16 characters long inclusive. Using **3-value BVA**, which lengths must be tested for the lower boundary?

- a) 8
- b) 7 and 8
- c) 7, 8 and 9
- d) 8, 9 and 10

### 5.6 Syllabus chapter 5: Managing the test activities

**Question 30** *(Chapter 5 · K2)*. Which of the following is usually part of the content of a test plan?

- a) The execution results of each test case.
- b) The complete list of defects found in production.
- c) The context and objectives of testing, the scope, the approach, the entry and exit criteria, the risks.
- d) The source code of the automation scripts.

**Question 31** *(Chapter 5 · K3)*. For testing the leave module, the team estimates: optimistic 6 days, most likely 9 days, pessimistic 18 days. Using three-point estimation (the beta-PERT formula), what is the final estimate?

- a) 9 days
- b) 10 days
- c) 11 days
- d) 12 days

**Question 32** *(Chapter 5 · K3)*. You have four test cases: TC1 (high priority, requires TC3 to have been executed), TC2 (medium priority), TC3 (low priority), TC4 (medium priority, requires TC2 to have been executed). Which execution order respects both the priorities and the dependencies?

- a) TC3, TC1, TC2, TC4
- b) TC2, TC4, TC3, TC1
- c) TC1, TC3, TC4, TC2
- d) TC1, TC2, TC3, TC4

**Question 33** *(Chapter 5 · K2)*. Which statement about the test pyramid is correct?

- a) The upper layers contain the most tests, because they are closest to the user.
- b) The pyramid applies only to manual testing.
- c) The pyramid forbids GUI tests.
- d) Tests in the lower layers are usually smaller, more isolated and faster, and there are more of them.

**Question 34** *(Chapter 5 · K2)*. In the testing quadrants model, which quadrant do exploratory testing and usability testing belong to?

- a) Q1 – technology facing, supporting the team.
- b) Q2 – business facing, supporting the team.
- c) Q3 – business facing, critiquing the product.
- d) Q4 – technology facing, critiquing the product.

**Question 35** *(Chapter 5 · K2)*. Which of the following is a **project risk**, not a product risk?

- a) The application may be slow when generating the monthly reports.
- b) Personal data may be exposed through an endpoint without authentication.
- c) The only tester experienced in API testing may leave the team during the release.
- d) The net salary calculation may be wrong for part-time employees.

**Question 36** *(Chapter 5 · K1)*. Re-prioritizing tests when an identified risk materializes is an example of:

- a) Test completion.
- b) Test analysis.
- c) Test monitoring.
- d) Test control.

**Question 37** *(Chapter 5 · K2)*. What is the role of configuration management in testing?

- a) To estimate the test effort.
- b) To identify, version and track changes to test items and testware, so that it is known exactly what was tested.
- c) To set the priority of defects.
- d) To decide when testing stops.

**Question 38** *(Chapter 5 · K3)*. A tester wrote the following defect report: *Title: "The Save button in the Add Employee form does not work". Environment: Chrome 120, staging, build 2.14.3. Steps: 1. Open PIM → Add Employee. 2. Enter the name "Ion Test". 3. Click Save. Expected result: the employee is saved and appears in the list. Severity: Major.* What important information is most obviously missing?

- a) The name of the tester who found the defect.
- b) The estimated time to fix.
- c) The date the code was written.
- d) The actual result (what really happened after clicking the button).

### 5.7 Syllabus chapter 6: Test tools

**Question 39** *(Chapter 6 · K1)*. Which of the following is a potential benefit of test automation?

- a) It needs no maintenance once the scripts are written.
- b) It completely eliminates the need for manual testing.
- c) It reduces repetitive manual work and provides more consistent test execution.
- d) It guarantees that all regression defects are found.

**Question 40** *(Chapter 6 · K2)*. Which of the following is a typical risk of test automation?

- a) Unrealistic expectations about the tool's functionality and ease of use.
- b) The ability to run tests overnight.
- c) Faster execution of regression tests.
- d) Automatic reporting of results.

---


<InteractiveChallenge id="qa-s15-2" />

## Chapter 6: The Answer Key and the Analysis of Each Question 🔑

::: info 🧠 Perspective
In Session 4 we learned that a good bug report does not just say "it doesn't work", but explains what was expected, what happened and why it matters. Analyzing your mock exam answers works the same way: you are not only interested in how many points you scored, but in **why** you got each question wrong. A careless mistake (you missed a "NOT") is corrected differently from an understanding mistake (you do not know the difference between confirmation and regression).
:::

### 6.1 The answer key

| Question | Answer | Chapter | Level | Question | Answer | Chapter | Level |
|---|---|---|---|---|---|---|---|
| 1 | **b** | 1 | K1 | 21 | **b** | 4 | K3 |
| 2 | **d** | 1 | K2 | 22 | **d** | 4 | K3 |
| 3 | **c** | 1 | K2 | 23 | **a** | 4 | K2 |
| 4 | **a** | 1 | K2 | 24 | **a** | 4 | K2 |
| 5 | **c** | 1 | K1 | 25 | **d** | 4 | K2 |
| 6 | **b** | 1 | K2 | 26 | **d** | 4 | K2 |
| 7 | **b** | 1 | K2 | 27 | **a** | 4 | K2 |
| 8 | **a** | 1 | K1 | 28 | **d** | 4 | K1 |
| 9 | **d** | 2 | K2 | 29 | **c** | 4 | K3 |
| 10 | **c** | 2 | K2 | 30 | **c** | 5 | K2 |
| 11 | **d** | 2 | K2 | 31 | **b** | 5 | K3 |
| 12 | **c** | 2 | K2 | 32 | **a** | 5 | K3 |
| 13 | **c** | 2 | K2 | 33 | **d** | 5 | K2 |
| 14 | **b** | 2 | K2 | 34 | **c** | 5 | K2 |
| 15 | **b** | 3 | K1 | 35 | **c** | 5 | K2 |
| 16 | **a** | 3 | K2 | 36 | **d** | 5 | K1 |
| 17 | **a** | 3 | K2 | 37 | **b** | 5 | K2 |
| 18 | **a** | 3 | K1 | 38 | **d** | 5 | K3 |
| 19 | **b** | 4 | K3 | 39 | **c** | 6 | K1 |
| 20 | **b** | 4 | K3 | 40 | **a** | 6 | K2 |

In total: 8 K1, 24 K2 and 8 K3 questions; by chapter, 8 / 6 / 4 / 11 / 9 / 2, exactly as in the real exam.

### 6.2 The explanation for each question

**Question 1: the correct answer is b)** "To evaluate work products and trigger failures, in order to find defects and reduce risk". The syllabus defines the objectives of testing as evaluating work products, triggering failures and finding defects, in order to reduce risk and build confidence. Testing cannot demonstrate the absence of defects (principle 1), correcting the cause is debugging, and covering all combinations is impossible (principle 2).

**Question 2: the correct answer is d)** "The misunderstanding of the rule is an error, the wrong formula is a defect, the wrong balance displayed is a failure". The chain from Session 1: a person makes an **error** (misunderstanding the rule), the error produces a **defect** in the work product (the wrong formula in the code), and the defect, when executed, causes a visible **failure** (the wrong balance displayed). The trap is swapping the twin terms.

**Question 3: the correct answer is c)** "Finding, analyzing and removing the causes of a failure". Debugging is a development activity: finding, analyzing and removing the cause of a failure. Testing triggers the failure or finds the defect; debugging fixes it. Re-running after a change is confirmation or regression testing, and examining the requirements is static testing.

**Question 4: the correct answer is a)** "Tests wear out". When the same tests are repeated without change, they find fewer and fewer new defects. In syllabus v4.0 the principle is called "tests wear out" (formerly the "pesticide paradox"). The remedy is to update the tests and the test data periodically.

**Question 5: the correct answer is c)** "The test effort must be focused by using test techniques, test case prioritization and risk-based testing". Because we cannot test every combination, we focus the effort through test techniques, test case prioritization and risk-based testing. Automation increases speed, but it does not make exhaustive testing possible (the absolute trap "all combinations").

**Question 6: the correct answer is b)** "Test analysis". In test analysis, the test basis is analyzed to identify testable features and to define and prioritize test conditions ("what to test"). Test design turns the conditions into test cases ("how to test"), and test implementation prepares the procedures, suites and environment.

**Question 7: the correct answer is b)** "Independent testers can recognize different kinds of failures than the authors, because they have different perspectives and biases". The syllabus says that independent testers can recognize different kinds of failures and defects, thanks to perspectives, knowledge and biases that differ from the authors'. The options with "always" or "eliminates the need" contain absolute traps.

**Question 8: the correct answer is a)** "The source code of the application under test". Testware is the output of test activities: plans, test conditions, test cases and procedures, test data, defect reports, progress reports. The source code of the application is the test object, not testware.

**Question 9: the correct answer is d)** "For every development activity there is a corresponding test activity". One of the good practices that applies to any lifecycle model is that every development activity has a corresponding test activity. The other options contradict the principle of early testing or the order of the test levels.

**Question 10: the correct answer is c)** "Writing acceptance tests and reviewing user stories before implementation". Shift-left means moving testing as early as possible in the lifecycle: reviewing requirements and user stories, writing tests before the code (TDD, ATDD), static analysis. Monitoring in production is, on the contrary, "shift-right".

**Question 11: the correct answer is d)** "System integration testing". The interface is with an external system run by another vendor, so this is system integration testing. Component integration concerns the interfaces between components of the same system.

**Question 12: the correct answer is c)** "Non-functional testing". Response time under load is a non-functional quality characteristic (performance efficiency). The test does not check what the function does, but how well it does it. Using an API does not make the test white-box.

**Question 13: the correct answer is c)** "(1) confirmation testing, (2) regression testing". Re-running the test that failed, after the fix, is **confirmation testing**. Running other tests, to check that the change has not adversely affected other parts, is **regression testing**. It is the pair of twin terms most often tested in the exam.

**Question 14: the correct answer is b)** "Maintenance testing triggered by the migration, including regression tests and verification of the migrated data". Migration to another platform is a classic trigger for maintenance testing. Even without functional changes, regression tests and verification of the migrated data are needed (here you can use the reconciliation queries from Session 14).

**Question 15: the correct answer is b)** "The requirements specification and the user stories". Static testing can examine any work product that can be read and understood: requirements, user stories, code, test plans, test cases. Response time, memory consumption and behaviour during a failure require execution, so dynamic testing.

**Question 16: the correct answer is a)** "Defects are found earlier, when they are usually cheaper to correct". Early feedback makes it possible to find defects at stages when correction is usually much cheaper. Static testing does not eliminate dynamic testing (they complement each other), does not guarantee completeness and does not measure code coverage.

**Question 17: the correct answer is a)** "Inspection". Inspection is the most formal review type: a documented process, defined roles, entry and exit criteria, metrics collection, a trained moderator. A walkthrough is usually led by the author, and an informal review has no defined process.

**Question 18: the correct answer is a)** "The scribe (recorder)". The scribe (recorder) collects the anomalies found and records the review information, including the decisions. The moderator (facilitator) ensures the meeting runs effectively, and the author is the person who created the work product.

**Question 19: the correct answer is b)** "3". There are three partitions: below 18 (invalid), 18–65 (valid), above 65 (invalid). One value from each partition is enough for 100% partition coverage, so 3 values. The trap is forgetting one of the invalid partitions.

**Question 20: the correct answer is b)** "99, 100, 500, 501". With 2-value BVA, for each boundary you test the boundary itself and the closest value in the neighbouring partition: 99 and 100 for the lower boundary, 500 and 501 for the upper boundary. The six-value set corresponds to 3-value BVA.

**Question 21: the correct answer is b)** "4". The collapsed table has four rules (columns), so a minimum of four test cases, one for each rule. The value 8 corresponds to the full table (2³ combinations), which is not what is asked here.

**Question 22: the correct answer is d)** "6". The valid transitions are: Start→Attempt 1 (wrong PIN), Start→Access, Attempt 1→Attempt 2, Attempt 1→Access, Attempt 2→Locked, Attempt 2→Access. In total, 6 transitions. The trap is counting the states (5) instead of the transitions.

**Question 23: the correct answer is a)** "1 and 2". A single test with points > 1000 and a premium member executes every statement. For branches, each decision must take both the true and the false value: two tests are enough (true/true and false/false). All four combinations are not needed.

**Question 24: the correct answer is a)** "100% branch coverage guarantees 100% statement coverage". 100% branch coverage implies 100% statement coverage, but not the other way round: an IF without an ELSE can have all its statements executed without the "false" branch ever being taken. No coverage level guarantees the absence of defects.

**Question 25: the correct answer is d)** "Anticipating errors, defects and failures based on the tester's knowledge of common mistakes, past failures and how the application works". Error guessing means anticipating errors, defects and failures based on the tester's knowledge: how the application has worked in the past, which mistakes developers commonly make, which failures have occurred in similar applications. A standard checklist describes checklist-based testing.

**Question 26: the correct answer is d)** "When specifications are few or inadequate, there is time pressure, or as a complement to other techniques". Exploratory testing is especially useful when specifications are few or inadequate, when there is time pressure, or as a complement to more formal techniques. It is not tied to a particular test level.

**Question 27: the correct answer is a)** "Checklist items are usually phrased as questions or conditions to check, based on experience and on what matters to the user". Checklist items are usually phrased as questions or conditions to check, not as detailed steps. They are based on experience and on what matters to the user, and checklists should be updated regularly. It is an experience-based technique, not a white-box one.

**Question 28: the correct answer is d)** "Given / When / Then". The Given/When/Then format is frequently used for scenario-oriented acceptance criteria in ATDD and BDD. The other options are structures for automated tests or process improvement cycles.

**Question 29: the correct answer is c)** "7, 8 and 9". With 3-value BVA, for each boundary you test the boundary and both its neighbours: 7, 8 and 9 for the lower boundary (and 15, 16, 17 for the upper one).

**Question 30: the correct answer is c)** "The context and objectives of testing, the scope, the approach, the entry and exit criteria, the risks". The test plan describes the context, objectives, scope, approach, resources, schedule, entry and exit criteria and risks. Execution results appear in progress and completion reports, not in the plan.

**Question 31: the correct answer is b)** "10 days". The beta-PERT formula: E = (optimistic + 4 × most likely + pessimistic) / 6 = (6 + 36 + 18) / 6 = 60 / 6 = 10 days. The standard deviation is (pessimistic − optimistic) / 6 = 2 days.

**Question 32: the correct answer is a)** "TC3, TC1, TC2, TC4". TC1 has the highest priority but depends on TC3, so TC3 must be executed first, immediately followed by TC1. Then come the two medium-priority tests, and TC4 depends on TC2. The correct order is TC3, TC1, TC2, TC4.

**Question 33: the correct answer is d)** "Tests in the lower layers are usually smaller, more isolated and faster, and there are more of them". In the test pyramid, the bottom layers contain small, isolated and fast tests, in large numbers, while the top layers contain complex end-to-end tests, which are slower and fewer. The pyramid does not forbid GUI tests; it only limits their number.

**Question 34: the correct answer is c)** "Q3 – business facing, critiquing the product". Quadrant Q3 contains the business-facing tests that critique the product: exploratory testing, usability testing and user acceptance testing. Q4 contains the technology-facing non-functional tests (for example performance and security).

**Question 35: the correct answer is c)** "The only tester experienced in API testing may leave the team during the release". The departure of a key team member affects the project's ability to achieve its objectives, so it is a project risk. The other three options describe possible problems with the product (wrong calculation, performance, security), so they are product risks.

**Question 36: the correct answer is d)** "Test control". Test control means taking corrective action based on the information from monitoring: for example, re-prioritizing tests when a risk materializes or changing the execution plan. Monitoring only gathers and compares the information.

**Question 37: the correct answer is b)** "To identify, version and track changes to test items and testware, so that it is known exactly what was tested". Configuration management identifies, versions and tracks the test items and testware, so that you know exactly which version was tested, with which tests and which data. Without it, a test report cannot be reproduced.

**Question 38: the correct answer is d)** "The actual result (what really happened after clicking the button)". The report has a title, environment, steps, expected result and severity, but it does not say what actually happened (for example: "the page stays unchanged, error 500 appears in the console"). Without the actual result, the developer cannot confirm the failure.

**Question 39: the correct answer is c)** "It reduces repetitive manual work and provides more consistent test execution". Automation can reduce repetitive manual work and provides more consistent and repeatable execution. The options with "completely eliminates", "needs no maintenance" and "guarantees" are absolute traps.

**Question 40: the correct answer is a)** "Unrealistic expectations about the tool's functionality and ease of use". The syllabus lists among the risks of automation unrealistic expectations about the tool, underestimating the effort of introduction and maintenance, and over-reliance on the tool. The other options are benefits, not risks.

### 6.3 How to interpret your score

| Score | Interpretation | What to do next |
|---|---|---|
| 36–40 | Excellent: you are ready | Book the exam; do one more official sample set, timed |
| 32–35 | Very good: QualiAdept target reached | Re-read the explanations for the questions you got wrong; one last mock |
| 26–31 | You would pass, but with no safety margin | One week of targeted review on the chapters with mistakes |
| 20–25 | Almost | Revisit the official syllabus for the weak chapters and the course exercises |
| below 20 | Not yet | Restart the four-week plan from the beginning, without rushing |

![Fig. 10 — The mock exam score log](/images/sessions/masterclass-qa-manual/qa_s15_en/fig10_score_tracker.png)
<span class="image-caption">**Fig. 10** — The mock exam score log:</span>

- **The horizontal axis:** successive mock exams (QualiAdept, official sample sets, other mocks).
- **The red line (26):** the pass mark.
- **The green zone (32 or more):** the QualiAdept target before the real exam.
- **What to watch:** not only the score, but its **stability**. Three consecutive mocks in the green zone are a much safer exit criterion than a single high score.

### 6.4 Classify your mistakes

For every question you got wrong, note the type of mistake. The pattern of your mistakes tells you what to fix:

| Mistake type | Example | Remedy |
|---|---|---|
| Carelessness | you missed a "NOT" or a "TWO" | the T/F technique, underline the signal words |
| Terminology | confusing confirmation and regression | flashcards with pairs of terms, the official glossary |
| Understanding | you do not know why an informal review differs from an inspection | re-read the syllabus section and explain it out loud |
| Application (K3) | you counted the partitions or transitions wrongly | 10 extra exercises on that technique |
| Time | you guessed the last 5 questions | timed mocks, the three-pass strategy |

::: info 🧪 Reflection Exercise
After the first mock, fill in the table above with the real number of mistakes of each type. If most are careless mistakes, you do not need more theory but more discipline when reading. If most are application mistakes, the priority is practice, not re-reading.
:::

---

## Chapter 7: Exam Day and the QualiAdept Tips 🏁

::: info 🧠 Perspective
In Session 10 we ran collections with Newman in a CI/CD pipeline: everything was prepared in advance, and the run itself was just the confirmation of the work done beforehand. Exam day should look the same: a calm run of a process you have practised several times.
:::

### 7.1 The exam-day checklist

| When | What you do |
|---|---|
| One week before | the technical check offered by the provider (online exam); confirm the date and time, in the correct time zone |
| The day before | only light revision: your notes, the glossary, the 7 principles; no new mock exam; enough sleep |
| One hour before | a clear room, an empty desk, your phone on silent and out of reach, your ID at hand, water |
| 30 minutes before | log in to the platform (online) or arrive at the centre; identity and room checks |
| During the exam | the three-pass strategy; the T/F technique; no unanswered questions |
| After the exam | note the chapters that felt hard, whatever the result; they will help you at the advanced level |

### 7.2 The QualiAdept tips: how to read between the lines

1. **You answer the syllabus, not your company.** When your practice differs from the syllabus, in the exam you choose the syllabus option.
2. **Testing "reduces", "helps", "increases confidence".** It rarely "guarantees", "proves" or "eliminates".
3. **You draw every K3 problem.** A number line for BVA, a table for decisions, circles and arrows for states. The scratch paper is your test tool.
4. **You count transitions, not states; partitions, not values.** Re-read what is being counted before answering.
5. **You look for the pair of terms.** If the options contain two twin terms, the answer is almost certainly one of them; decide on the basis of the exact definition.
6. **You leave nothing blank.** There is no negative marking.
7. **You do not change an answer without a reason.** Your first instinct, if it is based on study, is usually right.
8. **You manage your energy.** If you get stuck, flag the question and move on. A point lost on a hard question must not cost you three points on the easy questions that follow.

::: tip 💡 QualiAdept Analogy: "The pilot and the checklist"
Airline pilots with thousands of flight hours go through the same checklist, item by item, before every take-off. Not because they do not know what to do, but because stress and routine are exactly the moments when experienced people make simple mistakes. The T/F technique, underlining the signal words and the three-pass strategy are your checklist. You apply them to every question, even the ones that "seem obvious".
:::

### 7.3 What comes after the certification

- **Add the certificate to your CV and LinkedIn**, with the exact name ("ISTQB® Certified Tester Foundation Level") and the certificate ID, if your provider offers one for verification.
- **Finish the course's Final Project.** It is your portfolio: a test plan, bugs, API tests, SQL queries. In an interview, a concrete project weighs at least as much as the certificate.
- **Choose your next step:** a specialist module (for example test automation or Agile testing) or, after practical experience, the advanced Test Analyst level.

::: info 🧪 Reflection Exercise
Write your own "exit criterion" for this course: what do you need in your portfolio, which certification and which practical skills, to consider yourself ready for your first QA interview? Set a target date for each one.
:::

---

## Bonus Chapter: The People and Ideas Behind Modern Testing 🕰️

::: info 🧠 Perspective
Every principle in the ISTQB syllabus has a history. In this bonus chapter we look at three moments that shaped the way we think about testing today: a sentence by a Dutch computer scientist, a book published in the late 1970s and the birth of the international certification scheme you have just prepared for.
:::

### B.1 Dijkstra: "Testing shows the presence of bugs, not their absence" (1969–1970)

Edsger W. Dijkstra (1930–2002) was one of the most influential computer scientists of the 20th century: the shortest-path algorithm that bears his name, structured programming, the famous essay against the `goto` statement. In 1972 he received the Turing Award. At the NATO software engineering conferences of the late 1960s and in his writings of the early 1970s, Dijkstra formulated the idea that would become the first principle of testing: program testing can be a very effective way to show the presence of bugs, but it is hopelessly inadequate for showing their absence.

For Dijkstra, the sentence was an argument in favour of mathematical proofs of correctness. For testers, it became a lesson in humility and communication: a test report never says "the application has no defects", but "with these tests, on this data, in this environment, we found no defects of severity X".

**The lesson for the exam and for your career:** any answer option promising that testing "proves correctness" or "guarantees the absence of defects" contradicts this principle.

![Photo 5 — Edsger W. Dijkstra (1930–2002), Turing Award laureate (1972), who first put forward the idea that testing shows the presence of defects, not their absence.](/images/sessions/masterclass-qa-manual/photos/qa_s15_dijkstra.jpg)
<span class="image-caption">**Photo 5** — Edsger W. Dijkstra (1930–2002), Turing Award laureate (1972), who first put forward the idea that testing shows the presence of defects, not their absence. Source: Hamilton Richards, Wikimedia Commons, license CC BY-SA 3.0</span>

### B.2 Glenford Myers and "The Art of Software Testing" (1979)

In 1979, Glenford J. Myers published *"The Art of Software Testing"*, considered by many to be the first book devoted entirely to software testing. Myers proposed a definition that changed the industry's mindset: testing is the process of executing a program **with the intent of finding errors**. Not of demonstrating that the program works, but of making it fail.

The difference seems philosophical, but it has practical consequences. If your goal is to show that everything works, you will choose, consciously or not, tests that pass. If your goal is to find defects, you will look for boundary values, unusual combinations and the scenarios nobody anticipated. The book popularized techniques you learned in Session 5, such as equivalence partitioning and boundary value analysis, and discussed the psychology of testing we studied in Session 1: why authors find it hard to test their own code.

**The lesson:** the tester's "destructive yet constructive" mindset, which we have called "the detective" since Session 1, has a tradition of more than four decades.

### B.3 From ISEB to ISTQB: the birth of a common language (1998–2002)

In the late 1990s, in the United Kingdom, the ISEB examination body (Information Systems Examinations Board, part of the British Computer Society) was already offering a foundation qualification in software testing. As projects became international and teams were spread across several countries, the need for a common scheme recognized across borders became obvious.

In 2002 ISTQB was officially founded, and over the years national boards from dozens of countries joined it. Today, the ISTQB syllabi are translated into many languages, and the number of certificates issued worldwide is, according to the organization, in the hundreds of thousands. The most important effect, however, is not the number of certificates but the **common vocabulary**: a "test condition" or an "exit criterion" means the same thing in Bucharest, Berlin and Bangalore.

**The lesson:** when you use the syllabus terms in bug reports, test plans and discussions with the team, you are doing exactly what the founders of ISTQB set out to do: reducing ambiguity, which is exactly what we fight against in every review.

> 💡 **Did you know?** The CTFL syllabus is updated periodically to reflect current practice. Version 4.0, released in 2023, put greater emphasis on Agile, DevOps, the whole-team approach and collaboration in writing acceptance criteria, which are exactly the practices you exercised in the course labs.

::: info 🧪 Reflection Exercise
Choose one of the three stories and explain, in five sentences, how its idea would apply to the OrangeHRM project from our course. For example: how would you phrase the conclusion of a test report while respecting Dijkstra's principle?
:::

---

**Congratulations!** You have reached the end of the last session of the QA Manual Masterclass. You now have everything you need: the detective mindset, the test design techniques, the tools (Jira, Postman, Newman, SQL) and a clear strategy for the ISTQB exam. The last step is the **Final Project**, in which you bring everything together on a real application. Good luck in the exam!


<InteractiveChallenge id="qa-s15-3" />
