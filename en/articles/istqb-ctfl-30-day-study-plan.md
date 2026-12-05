---
title: "How to Pass the ISTQB CTFL v4.0 Exam on Your First Try: A 30-Day Study Plan"
description: "A concrete day-by-day study plan for the ISTQB Foundation Level (CTFL v4.0) exam: where the 40 points come from, how to drill K3 calculations, how to use mock exams, and the target score before booking."
ogImage: "/images/articles/istqb-30-days-og-en.jpg"
---

# 🎓 How to Pass the ISTQB CTFL v4.0 Exam on Your First Try: A 30-Day Study Plan

*(No exam dumps, no rote memorization. Just a plan that treats the exam like a real testing project.)*

*Published by QualiAdept Mentorship Team • December 4, 2026 • ⏱️ 10 min read*

![30-day study plan for the ISTQB CTFL v4.0 certification exam](/images/articles/istqb-30-days-hero.jpg)
<span class="image-caption">Fig. 1 — Thirty days, four weekly sprints, and a single exit criterion: scoring at least 32 out of 40 consistently on timed mock exams</span>

---

*"How long do I need to study for ISTQB?"*

I get this question almost every week. The honest answer is that *hours* don't matter nearly as much as **where you spend them**. I've seen candidates read the syllabus three times and still fail. I've also seen candidates study one hour a day for a month and score 35 out of 40.

The difference is rarely intelligence. People who pass on their first attempt usually do three things:

1. They know **where the points are** and budget their time accordingly.
2. They practice **application problems (K3)** with pen and paper instead of just reading about them.
3. They track progress with **timed mock exams** and treat every wrong answer like a bug with a root cause.

This guide turns those three habits into a 30-day plan you can start tomorrow. Everything you need on the **QualiAdept LMS platform** — including the [Manual QA Masterclass](/en/sessions/masterclass-qa-manual/syllabus) and the [ISTQB Exam Simulator](/en/sessions/masterclass-qa-manual/istqb-simulator) — is **100% free**.

---

## 📋 1. Exam Essentials in One Minute

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin: 24px 0;">
  <div style="background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #38bdf8; line-height: 1.1;">40</div>
    <div style="font-weight: 700; margin-top: 6px;">multiple-choice questions</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">1 point each, with no negative marking for wrong answers.</div>
  </div>
  <div style="background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #34d399; line-height: 1.1;">26</div>
    <div style="font-weight: 700; margin-top: 6px;">points to pass</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">That's 65% — you can miss at most 14 questions.</div>
  </div>
  <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #c084fc; line-height: 1.1;">60′</div>
    <div style="font-weight: 700; margin-top: 6px;">standard duration</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">75 minutes if you take the exam in a non-native language (+25% extension).</div>
  </div>
  <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #fbbf24; line-height: 1.1;">0</div>
    <div style="font-weight: 700; margin-top: 6px;">prerequisites</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">No accredited course is required. The certificate never expires.</div>
  </div>
</div>

The exam is based on the **CTFL v4.0 syllabus**. The current English download is **v4.0.1** (September 2024) — an errata release that clarifies wording without changing the chapters or the question distribution.

::: warning ⚠️ Watch out for outdated study materials
Plenty of courses and question banks online still teach **v3.1**. Key terms changed between versions: *decision coverage* became **branch coverage**, and the "pesticide paradox" became **"tests wear out"**. If a resource doesn't explicitly say v4.0, don't use it as your primary source.
:::

---

## 🎯 2. Where the 40 Points Actually Come From

The exam doesn't spread its questions evenly across the syllabus. ISTQB publishes the exact blueprint by chapter and cognitive level, yet very few candidates check it before starting to study.

![Distribution of the 40 CTFL v4.0 questions by chapter and K-level](/images/articles/istqb-exam-points-map-en.svg)
<span class="image-caption">Fig. 2 — Chapters 4, 5, and 1 account for 28 of the 40 questions. Chapter 4 alone is worth more than Chapters 2 and 3 combined.</span>

Three practical takeaways:

- **Chapter 4 (Test Analysis and Design) decides the exam.** It carries 11 questions and most of the hands-on application problems. That's why it gets a full week in this plan.
- **24 out of 40 questions are K2** ("explain", "compare", "classify", "give examples"). Recognizing a definition isn't enough — you need to explain **why** one option fits and another doesn't.
- **Chapter 6 has only 2 questions**, but don't skip it. At 25 points, two "easy" marks are the difference between failing and passing.

The 8 **K3** questions come from test design techniques (equivalence partitioning, boundary value analysis, decision tables, state transition testing), ATDD, and test management (estimation, prioritization, defect reporting). They take the longest to read, but they are the most predictable marks on the paper: once you know the technique, the point is yours.

---

## 🗓️ 3. The 30-Day Study Plan

This plan assumes **60–90 minutes per day** on weekdays plus a longer weekend session for full mocks. It's built for someone with some testing exposure or a completed foundation course. If you're starting completely from scratch, stretch it to 6–8 weeks, but keep the exact same sequence.

![The 30-day plan organized into four weekly sprints](/images/articles/istqb-30-day-roadmap-en.svg)
<span class="image-caption">Fig. 3 — Four one-week sprints, each with a concrete deliverable, followed by two days for light review and exam day</span>

### ⏱️ The Daily Rhythm: 10 – 40 – 10

Every study day follows the same template so you never waste energy deciding what to do next:

| Minutes | Activity | Tool |
|---|---|---|
| **10** | Warm-up: 10 questions in 5 minutes across all chapters | [Simulator](/en/sessions/masterclass-qa-manual/istqb-simulator), **Speed Blitz** mode |
| **40–60** | Study the official syllabus + write your 1-page summary for today's section | Syllabus v4.0.1 + ISTQB Glossary |
| **10** | Targeted questions on today's topic, then update your error log (Section 5) | **Custom Drill** mode, filtered by chapter |

### Week 1 (Days 1–7): The Foundations · Chapters 1–3 · 18 questions

| Day | Focus | Concrete tasks |
|---|---|---|
| **1** | 🧪 Diagnostic | Take a full mock exam "cold" in **Official Exam** mode. Record your chapter scores. Download the syllabus and glossary. **Book your exam date** — a real deadline keeps you consistent. |
| 2 | Ch. 1.1–1.3 | What testing is and why it's necessary. Error → defect → failure → root cause. The 7 testing principles, each paired with an example from your own experience. |
| 3 | Ch. 1.4–1.5 | Test activities and testware, traceability, roles, whole-team approach, independence of testing. |
| 4 | Ch. 2.1 | Testing in sequential, iterative, and Agile models. TDD, ATDD, BDD, DevOps, shift-left, retrospectives. |
| 5 | Ch. 2.2–2.3 | Test levels, test types, confirmation vs. regression testing, maintenance testing. |
| 6 | Ch. 3 | Static testing: value, review process, roles, and the four review types. |
| 7 | 🔁 Consolidation | 30 questions in **Practice Tutor** mode on Chapters 1–3. Re-read only the sections you missed. |

**Deliverable:** a 1-page cheat sheet for each chapter and a list of confusing term pairs.

### Week 2 (Days 8–14): Test Design · Chapter 4 · 11 questions

This is the most hands-on week. **Don't just read the techniques — solve them.** Aim for at least 10 worked exercises per technique on paper.

| Day | Focus | Concrete tasks |
|---|---|---|
| 8 | Equivalence Partitioning (EP) | Identify valid **and invalid** partitions and calculate coverage. |
| 9 | Boundary Value Analysis (BVA) | Practice both 2-value and 3-value BVA. Sketch the number line every single time. |
| 10 | Decision Table Testing | Build the full table, collapse redundant rules, and count the required test cases. |
| 11 | State Transition Testing | Draw the state diagram, count valid states and transitions, and spot invalid transitions. |
| 12 | White-box + Experience-based | Statement and branch coverage, error guessing, exploratory testing, and checklist-based testing. |
| 13 | Collaboration-based | User stories, acceptance criteria, ATDD. Derive test cases straight from acceptance criteria. |
| 14 | 🧮 K3 Drill | **Custom Drill → K3 Calculations Only**. Repeat until you score at least 8 out of 10. |

**Deliverable:** a notebook of worked exercises covering every Chapter 4 technique.

### Week 3 (Days 15–21): Management & Tools · Chapters 5–6 · 11 questions

| Day | Focus | Concrete tasks |
|---|---|---|
| 15 | Test Planning | Test plan contents, entry and exit criteria, the four estimation techniques (including three-point estimation). |
| 16 | Prioritization & Models | Test case prioritization, the test pyramid, testing quadrants. |
| 17 | Risk Management | Product risks vs. project risks, risk level, risk analysis and control. |
| 18 | Monitoring & Defects | Metrics, test progress and completion reports, configuration management, **defect reports** (a classic K3 topic). |
| 19 | Ch. 6 | Tool categories, benefits and risks of test automation. Short chapter — don't skip it. |
| 20 | 📝 Mock Exam #2 | Full timed mock in **Official Exam** mode. No pauses, no notes. |
| 21 | 🔍 Analysis + Rest | Classify every mistake (Section 5) and identify your two weakest chapters. Then take a break. |

**Deliverable:** Mock #2 score and your weak-chapter map.

### Week 4 (Days 22–28): Targeted Review

Now you revise **based on your mistakes, not your preferences**. Re-reading chapters you already know feels productive, but it doesn't add points.

| Day | Focus | Concrete tasks |
|---|---|---|
| 22–23 | Weakest chapter | Re-read the syllabus sections, run a 30-question chapter drill, and redo the related course exercises. |
| 24 | 📄 Official Sample Exam #1 | Take an official sample paper from istqb.org under the timer. Compare against your simulator scores. |
| 25 | Second weakest chapter | Same targeted drill as Days 22–23. |
| 26 | 📝 Mock Exam #3 | **Official Exam** mode, timed. |
| 27 | Terminology | Glossary, twin-term pairs, and v4.0 changes. Explain each concept out loud without notes. |
| 28 | 📝 Mock Exam #4 | **Exit criterion:** at least 32/40 on your last two consecutive mocks. If you're not there yet, reschedule by one week. That's not failure — it's a data-driven go/no-go decision. |

### Days 29–30: No New Material

- **Day 29:** skim your cheat sheets and error log, plus one 10-question blitz. Check logistics: valid ID, system compatibility check (for online proctoring), exact time and time zone. Go to bed early.
- **Day 30:** exam day. Run the three-pass strategy (Section 6).

---

## 🧮 4. K3 Calculations: Where the Exam Is Won

K3 questions look intimidating because they involve math. In practice, they are the most reliable points on the exam: there is one verifiable right answer, with no subjective wording. Here are three patterns you will almost certainly see.

### Example 1: Boundary Value Analysis (2-Value and 3-Value)

> An "Age" field accepts integers from **18 to 65** (inclusive). Which values should you test?

**2-value BVA:** for each boundary, test the boundary itself plus its adjacent value in the neighboring partition → **17, 18, 65, 66** (4 values).

**3-value BVA:** for each boundary, test the boundary plus **both** neighbors → **17, 18, 19** and **64, 65, 66** (6 values).

::: tip 💡 The classic trap
Check whether the range is inclusive or exclusive. Almost every BVA mistake on the exam is an *off-by-one* error, not a conceptual gap. Draw the number line every time.
:::

### Example 2: Equivalence Partitioning

> An online store applies discounts based on order total: **under \$100** — no discount, **\$100–\$499.99** — 5%, **\$500 and above** — 10%. Values **≤ 0** are invalid. What is the minimum number of test cases for 100% EP coverage?

The partitions are: invalid (≤ 0), 0.01–99.99, 100–499.99, and ≥ 500. The correct answer is **4**.

Most candidates who miss this pick **3** because they forget the **invalid partition**. If you want extra practice applying EP and BVA to a real-world specification, read our [Romanian CNP QA testing guide](/en/articles/romanian-cnp-qa-perspective).

### Example 3: Three-Point Estimation (PERT)

> To test a module, the team estimates: optimistic **a = 4** days, most likely **m = 6** days, pessimistic **b = 14** days. What is the estimate?

Syllabus formula:

```text
E  = (a + 4m + b) / 6 = (4 + 24 + 14) / 6 = 7 days
SD = (b − a) / 6      = (14 − 4) / 6      ≈ 1.67 days
```

So the estimate is **7 ± 1.67 days**.

The trap: taking a simple average (4 + 6 + 14) / 3 = 8. The "most likely" value always carries a weight of **4**.

::: info 🧪 For Day 14
In the [simulator](/en/sessions/masterclass-qa-manual/istqb-simulator), **Custom Drill → K3 Calculations Only** generates fresh BVA, EP, decision table, state transition, and PERT problems on every run. You can't memorize the answers — you have to apply the method.
:::

---

## 🐛 5. The Error Log: Treat Your Mistakes Like Bugs

You're a tester. When you find a bug, you don't write "it doesn't work" — you record the steps, the expected result, and the root cause. Do the same with every mock exam mistake.

For each question you miss (and each one you guessed right), log:

| Field | Example |
|---|---|
| Topic | Confirmation testing vs. regression testing |
| My answer / Correct answer | Regression / Confirmation |
| **Root cause** | Terminology |
| Fix | Flashcard with both terms + one concrete example for each |

Use five root-cause categories (covered in detail in [Session 15 of the Masterclass](/en/sessions/masterclass-qa-manual/session-15)):

- **Misreading.** You missed a "NOT", "BEST", or "Select TWO". *Fix:* highlight signal words and mark each option T/F (true/false).
- **Terminology.** You mixed up twin terms (error/defect/failure, verification/validation). *Fix:* paired flashcards.
- **Understanding.** You couldn't explain why the right answer is right. *Fix:* re-read the syllabus section and explain it out loud without notes.
- **Application (K3).** You miscounted partitions or transitions. *Fix:* 10 more paper exercises on that exact technique.
- **Time pressure.** You guessed the last few questions. *Fix:* timed mocks and the three-pass strategy.

**Your error pattern tells you what to fix.** If most of your mistakes are misreading, you don't need more theory — you need stricter reading discipline.

![Score checkpoints across the 30-day plan](/images/articles/istqb-score-checkpoints-en.svg)
<span class="image-caption">Fig. 4 — An illustrative trajectory. The goal isn't one lucky high score, but consistency: your last two mocks should both land at 32 or higher</span>

**Why 32 instead of 26?** Exam-day nerves, fatigue, and one awkwardly worded question typically cost a few points. That 6-point margin is your safety buffer.

---

## ⏳ 6. Exam Day: The Three-Pass Strategy

You have 90 seconds per question on average (112 seconds with the 25% non-native extension). Questions aren't equal: a K1 takes 30 seconds, while a K3 can take 3–4 minutes.

1. **Pass 1 (~30 minutes):** answer everything you know with confidence. Flag long or uncertain questions and move on. Never spend more than 2 minutes on a single question on the first pass.
2. **Pass 2 (~20 minutes):** tackle the flagged questions, including K3 calculations. Use your scratch paper for number lines, tables, and state diagrams.
3. **Pass 3 (last 10 minutes):** verify that no question is left blank. **There is no negative marking**, so an educated guess always beats an empty answer.

And one golden rule: **don't change an answer unless you have a concrete reason**, such as catching a "NOT" you missed on the first read.

---

## 🚫 7. Five Mistakes That Cost People the Exam

1. **Memorizing "exam dumps".** Besides violating ISTQB rules, it doesn't work: questions rotate, and 24 of them are K2, where understanding beats recognition. Use practice exams with explanations, not answer lists.
2. **Studying from v3.1 materials.** See the warning in Section 1.
3. **Only practicing untimed.** Tutor mode is great for learning, but pacing only comes from running under the clock.
4. **Answering based on how your company works.** The exam tests **the syllabus**. Even if QA writes unit tests at your job, the syllabus still states that component testing is typically performed by developers.
5. **Not booking the date.** "I'll book when I feel ready" quietly turns into "never". Pick the date on Day 1.

---

## ❓ Frequently Asked Questions

**Are 30 days really enough?** If you have some testing experience or finished a foundational course, yes, at 60–90 minutes a day. If you're starting from zero, budget 6–8 weeks and start with our [Manual QA Masterclass](/en/sessions/masterclass-qa-manual/syllabus) — it's **100% free** on the QualiAdept LMS platform and covers all 15 sessions plus the final project.

**Do I need an accredited training course to sit the exam?** No. CTFL has no prerequisites.

**Can I get extra time if English isn't my native language?** Yes — ISTQB grants a 25% time extension (75 minutes instead of 60) when taking the exam in a non-native language. Request it when booking with your exam provider.

**How much does the exam cost?** You only pay the official exam fee (which varies by country and accredited exam provider — check current pricing via istqb.org). All preparation on the **QualiAdept LMS platform** (the Manual QA Masterclass, Session 15, and the ISTQB simulator) is **completely free**.

**What if I fail?** You can retake the exam. Ask for the chapter breakdown if your provider offers one, and repeat Week 4 focused on your weakest chapters.

---

## 📌 Key Takeaways

- The exam has **40 questions**: **26** to pass, **32+** on mocks before you sit the real thing.
- **Chapters 4, 5, and 1** carry 70% of the marks. Allocate your study time proportionally.
- **K3 problems** are the most predictable points — drill them on paper, don't just read them.
- Treat mistakes like **bugs with root causes**. The pattern tells you what to fix next.
- Stick to **v4.0** resources and always answer **according to the syllabus**, not workplace habits.

---

## 🚀 Start Today: Day 1

The whole plan starts with one step: **a cold diagnostic mock exam** to see where you stand right now. Every resource below is **100% free** on the QualiAdept LMS platform (and a free account automatically saves your progress and mock exam history):

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 24px 0;">
  <a href="/en/sessions/masterclass-qa-manual/istqb-simulator" style="display: block; text-decoration: none; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #38bdf8;">🧪 ISTQB CTFL v4.0 Simulator →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Free, with 3,880+ unique questions, official chapter quotas, parametric K3 drills, and chapter-by-chapter diagnostics.</div>
  </a>
  <a href="/en/sessions/masterclass-qa-manual/session-15" style="display: block; text-decoration: none; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #c084fc;">📘 Session 15: ISTQB Exam Prep →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Free access: full syllabus map, the 10 classic exam traps, an annotated 40-question practice exam, and an exam-day checklist.</div>
  </a>
  <a href="/en/sessions/masterclass-qa-manual/syllabus" style="display: block; text-decoration: none; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #34d399;">🎓 Manual QA Masterclass (Free) →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Complete free 15-session course + Final Project: fundamentals, Test Design, Jira, Postman API, SQL, and ISTQB prep.</div>
  </a>
</div>

Prefer practicing on paper? The [ISTQB Practice Workbook](https://buymeacoffee.com/qualiadept/extras) includes 3 full zero-duplicate mock exams, printable bubble sheets, and step-by-step K3 solutions.

Already passed CTFL v4.0? Share in the comments what tripped you up the most and what you wish you had known on Day 1. 👇

---

### Sources

1. [ISTQB — *Certified Tester Foundation Level (CTFL) v4.0*](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/)
2. [ISTQB — *CTFL Syllabus v4.0.1* (PDF)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
3. [ISTQB — *Exam Structures & Rules Tables v1.18* (PDF, via ANZTB)](https://www.anztb.org/wp-content/uploads/ISTQB_Exam-Structure-Tables_v1.18.pdf)
4. [ISTQB — *CTFL v4.0 Sample Exams*](https://istqb.org/sdm_categories/certified-tester-foundation-level-ctfl-v4-0/)
5. [ISTQB — *Official Glossary*](https://glossary.istqb.org/)
6. [ASTQB — *Number of ISTQB Exam Questions Based on Each Syllabus Chapter*](https://astqb.org/number-of-istqb-exam-questions-based-on-each-istqb-syllabus-chapter/)

<ArticleInteractions />
