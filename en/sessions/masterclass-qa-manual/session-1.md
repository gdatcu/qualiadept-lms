# Session 1: Core Concepts and the Psychology of Testing

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: Why is testing necessary? The mission and objectives of QA 🎯

::: info 🧠 Perspective
Welcome to the first session of the QA Manual Masterclass! Before we learn techniques, tools or standards, we have to answer a question that seems almost too simple: why does the tester's profession exist at all? In this chapter we go beyond dry definitions. We explore why companies pay whole teams to "look for problems", what objectives testing pursues according to the ISTQB standard, and why a defect found in time can be worth as much as a full year's salary. Testing is not an optional activity bolted on at the end of a project; it is the seat belt of the entire development process.
:::

### 1.1 The need for testing: people, complexity and an environment that never stands still

Software is built by people, for people. That is exactly why it is, by nature, imperfect. Three forces constantly work against quality, and it pays to recognise them from day one:

- **Human limits:** However talented a developer is, fatigue, deadline pressure or a half-understood business requirement inevitably lead to mistakes. Nobody writes 10,000 lines of code without getting something wrong at least once.
- **System complexity:** A modern application is no longer an isolated program but a network of modules, services, databases and external APIs. A minor change in one corner of the system can trigger a "domino effect" and bring down a seemingly unrelated feature.
- **A variable environment:** The same code runs on thousands of combinations of devices, operating systems, browsers, resolutions and networks. What works flawlessly on the developer's laptop can fail miserably on an old phone belonging to a customer in an area with poor signal.

> 💡 **Did you know?** A typical smartphone today runs tens of millions of lines of code (operating system, drivers, apps), and a modern car can exceed 100 million. At that scale the question is no longer "are there defects?" but "where are they, and how serious are they?".

### 1.2 Test objectives: much more than "finding bugs"

The most widespread myth about our profession is that the tester "just looks for bugs". In reality, the ISTQB Foundation Level syllabus (CTFL v4.0) describes a much broader set of objectives. We group them into five families that you will meet in every project:

- **Evaluating work products:** We check requirements, user stories, designs and code, not just the finished application. We ask whether what was built matches what was requested.
- **Triggering failures and finding defects:** Yes, we actively look for situations in which the system does not behave correctly, but we do it systematically, not at random.
- **Defect prevention:** By getting involved from the analysis phase, we can uncover ambiguities in requirements before the first line of code is written. This is the principle of early testing, which we explore in depth in Session 3.
- **Reducing risk:** We cannot guarantee zero-defect software, but we can significantly reduce the risk of a critical defect reaching the customer.
- **Informing stakeholders and building confidence:** We give managers, customers and the team a clear, honest, data-based picture of the level of quality. When the tester says "it's ready", the customer should be able to sleep soundly.

To these we add **compliance**: in fields such as healthcare, banking, automotive or aviation, testing is required by law and by standards (for example ISO 26262 for cars or DO-178C for aviation) to protect users' lives and money.

![Fig. 1 — Test objectives according to ISTQB CTFL v4.0](/images/sessions/masterclass-qa-manual/qa_s1_en/fig01_test_objectives.png)
<span class="image-caption">**Fig. 1** — Test objectives according to ISTQB CTFL v4.0:</span>

- **The centre:** Testing serves one final purpose: the quality of the product delivered to the customer.
- **The six directions:** Evaluation, finding defects, prevention, risk reduction, information and compliance.
- **The rule:** A mature tester pursues all of these objectives at the same time, not just the number of bugs reported.

### 1.3 Verification and validation: did we build the product right?

Two words that sound alike but describe completely different questions come up constantly in interviews and in the ISTQB exam:

| Concept | Key question | Measured against | OrangeHRM example |
|---|---|---|---|
| **Verification** | Did we build the product right? | Specifications, requirements | The "Joined Date" field accepts only the format required by the specification |
| **Validation** | Did we build the right product? | The user's real need | The HR manager can actually add a new employee in under 2 minutes |

A product can pass verification with flying colours (it respects every line of the specification) and still fail validation, because the specification itself ignored the user's real need. We will return to this trap in Session 1.2, when we discuss the "absence-of-defects fallacy".

### 1.4 The economic impact: the cost of a defect grows over time

There is a direct correlation between the moment we find a defect and the cost of fixing it. Exact figures vary from project to project, and industry studies do not all agree, but the trend is the same everywhere: the further a defect "travels" through the development cycle, the more expensive it becomes. The teaching model we use at QualiAdept is the "1 – 10 – 100 – 1,000+" rule:

- **Found during analysis:** costs about €1. We change a sentence in a document.
- **Found during coding:** costs about €10. The developer fixes the code on the spot.
- **Found during testing (QA):** costs about €100. It involves a bug report, analysis, a fix, a new build, re-testing and management time.
- **Found by the customer, in production:** can cost thousands or millions of euros. Add technical support, emergency patches, reputational damage, lawsuits and lost customers.

![Fig. 2 — The cost curve of a defect depending on the phase in which it is found](/images/sessions/masterclass-qa-manual/qa_s1_en/fig02_cost_curve.png)
<span class="image-caption">**Fig. 2** — The cost curve of a defect depending on the phase in which it is found:</span>

- **Horizontal axis:** The phases of the development cycle, from requirements to production.
- **Vertical axis:** The relative cost of the fix, on a logarithmic scale (each step means ten times more).
- **Green zone:** Early testing (Shift Left), where prevention is almost free.
- **Red zone:** Defects that escaped into production, where costs include loss of reputation.

::: tip 💡 QualiAdept Analogy: "The seat belt and the crash test"
Imagine you are the safety engineer at a car factory. The developers are the mechanics who assemble the engine and the body; they want the car to be fast, elegant and ready on time. You are the one who sends it to the crash test. You don't drive it into a wall because you enjoy breaking things, but because you want to know whether the airbag opens exactly when it matters. Without you, the car would look flawless in the showroom but could become a trap on the motorway. Your mission is not to "break" the product, but to make sure it protects its user in the toughest conditions.
:::

![Photo 1 — A test dummy used in car crash tests](/images/sessions/masterclass-qa-manual/photos/qa_s1_crash_dummy.jpg)
<span class="image-caption">**Photo 1** — A crash test dummy: the typical tool of an engineer who deliberately looks for a product's weak points before they hurt a real person. Source: Brady Holt, Wikimedia Commons, license CC BY 3.0</span>

::: warning 🕵️ The Tester's Eye: "The 10-cent error" and "rush hour"
Two scenarios to discuss in class:

- **The 10-cent error:** A billing system rounds every transaction incorrectly by 10 cents. A detail? If the bank processes 10 million transactions a day, "just 10 cents" means 1 million lost every single day. The tester doesn't only check whether the button is blue, but also the mathematical logic behind it: rounding, decimals, currencies, very large and very small amounts.
- **The delivery app at 7 p.m.:** The app works perfectly at 10 a.m. with a handful of users. At dinner time, when tens of thousands of people order at once, everything freezes. This is a performance problem, and testing must anticipate the "stress" the product will face in real life (load testing, stress testing).
:::

::: info 🧪 Reflection Exercise
Look at the object closest to you: a mug, a pen or your phone.

1. What is its main function? Describe its "normal" use (Happy Path).
2. How could it break if used incorrectly? (Negative testing)
3. What would happen if 100 people tried to use it at the same time? (Load testing)
4. Which environmental conditions could affect it: cold, heat, humidity, a fall from one metre? (Environmental testing)
:::

---

## Chapter 2: The quality chain – Error, Defect, Failure 🔗

::: info 🧠 Perspective
In Chapter 1 we saw why testing is needed. Now we build our professional vocabulary. For an ordinary user, the app simply "doesn't work". For a QualiAdept tester, behind every problem there is a cause, a manifestation and a visible effect. This distinction is not academic pedantry: it is the difference between a bug report the developer resolves in ten minutes and one that sends them on a day-long hunt. It is also one of the most frequent topics in the ISTQB exam.
:::

### 2.1 The error (Error / Mistake): the mistake in a person's mind

**Definition:** A human action that produces an incorrect result.

The source of an error is always the human brain: a mistake of judgement, interpretation, calculation or simply typing. The most frequent causes are:

- **Time pressure:** "We must finish by Friday!" almost guarantees carelessness.
- **Complexity:** New technologies, mathematical logic that is hard to follow, legacy systems nobody fully understands any more.
- **Poor communication:** The developer understood that the button had to be green, but the customer meant the brand colour, which is blue.
- **Lack of domain experience:** An excellent developer writing medical software without understanding clinical terms can make mistakes a doctor would spot in a second.
- **Everyday human factors:** Fatigue, frequent interruptions, multitasking, constant context switching.

### 2.2 The defect (Defect / Bug / Fault): the mistake "frozen" into the product

**Definition:** An imperfection or deficiency in a work product (code, requirement, design) that can cause it to fail to meet its requirements.

The defect is the static manifestation of an error. It sits written somewhere and waits quietly to be executed. We can find it:

- **In code:** a wrong calculation formula, an inverted condition, an uninitialised variable.
- **In requirements:** a document that allows a user to be -5 years old.
- **In the design or the database:** a missing column, a wrong relationship between tables.
- **In test documentation:** a test case with the wrong expected result (yes, testers introduce defects too!).

> 💡 **Did you know?** A defect can live for years in a system without being discovered if that piece of code is never executed. Think of a spare tyre with a hole in it: as long as you don't get a flat, the car runs perfectly. In software, such defects sit in code branches that only activate in rare conditions, for example only on 29 February or only when a customer has more than 99 items in the basket.

### 2.3 The failure: what the user sees

**Definition:** An event in which a component or system does not perform a required function within specified limits.

The failure is what we observe at run time: an error message, a blank screen, a wrongly calculated amount, an app that suddenly closes or an e-mail that never arrives. Two important clarifications, taken straight from the ISTQB syllabus:

- **Not every defect produces a failure.** Some defects are never executed or are "masked" by other behaviour.
- **Not every failure is caused by a defect.** Failures can also arise from environmental conditions: a power cut, a broken network, radiation or electromagnetic fields corrupting data, a full disk.

ISTQB introduces two more notions you will use daily: a **false positive**, when a test reports a problem that does not actually exist (for example, the test fails because of an unstable environment), and a **false negative**, when a test passes even though the defect exists. False negatives are the most dangerous, because they give us undeserved confidence.

### 2.4 The causal chain: how a mistake propagates

The three concepts form a strict logical chain:

**A person makes an Error ➡️ The error introduces a Defect into the product ➡️ When executed, the defect produces a Failure.**

![Fig. 3 — The quality chain: from human error to the failure observed by the user](/images/sessions/masterclass-qa-manual/qa_s1_en/fig03_error_defect_failure.png)
<span class="image-caption">**Fig. 3** — The quality chain: from human error to the failure observed by the user:</span>

- **The error:** Happens in a person's mind (analyst, developer, tester).
- **The defect:** Stays "frozen" in code, requirements or design.
- **The failure:** Shows up at run time, in front of the user.
- **The side branch:** Environmental conditions can produce failures even without a defect in the code.

A complete example we will use throughout the course:

- **The error:** A tired developer confuses the operator `>` (greater than) with `>=` (greater than or equal) when writing the minimum voting-age check.
- **The defect:** The source code now contains:

```
if (age > 18) {
    canVote = true;
}
```

- **The failure:** A young person who is exactly 18 enters their age, and the system tells them they cannot vote, even though legally they can.

### 2.5 Why the distinction matters: root cause analysis

As a tester, you don't stop at "it doesn't work". You contribute to **RCA (Root Cause Analysis)**, which tries to answer the question "why did this really happen?".

- If you only report the failure ("I can't vote at 18"), the developer has to look for a needle in a haystack.
- If you describe the condition precisely ("Validation rejects the boundary value 18; 17 is correctly rejected, 19 is correctly accepted"), the developer finds the defect in minutes.
- If the team goes all the way to the root cause ("The requirement didn't state clearly whether the limit is inclusive, and the code had no boundary-value tests"), dozens of similar defects can be prevented in the future.

![Fig. 4 — The root-cause iceberg: the visible symptom and the hidden causes](/images/sessions/masterclass-qa-manual/qa_s1_en/fig04_root_cause.png)
<span class="image-caption">**Fig. 4** — The root-cause iceberg: the visible symptom and the hidden causes:</span>

- **The tip (above water):** The failure, i.e. what the user reports.
- **The first layer:** The defect in the code (the `> 18` condition).
- **The second layer:** The human error (confusing the operators).
- **The base of the iceberg:** The root cause in the process: the ambiguous requirement and the lack of boundary-value tests.

::: tip 💡 QualiAdept Analogy: "The cake recipe"
You want to bake a cake from a cookbook. The author was distracted and wrote "1 kg of salt" instead of "1 teaspoon of salt": that is the error. The book, with the wrong ingredient printed in it, sits quietly on the shelf and bothers nobody: that is the defect. One day you start cooking, add the kilogram of salt, put the tray in the oven and take out an inedible cake: that is the failure. Where should the tester have stepped in to save the ingredients? Before cooking, by reading the recipe and noticing that "1 kg of salt" is a logical defect. That is static testing, the topic of Session 3.
:::

::: warning 🕵️ The Tester's Eye: the quality chain in OrangeHRM
In OrangeHRM's "Leave" module, an employee requests leave from Monday to Friday, and the system deducts 7 days from their balance instead of 5.

- **Observed failure:** The leave balance drops by 7 days.
- **The tester's hypothesis:** The system counts calendar days, not working days; the weekend at the end is wrongly included.
- **Confirmation steps:** Repeat the request for Tuesday–Thursday (3 days, no weekend) and for Friday–Monday (2 working days, with a weekend in the middle). If the first case is correct and the second deducts 4 days, the hypothesis is confirmed.
- **The report:** Describe the precise condition ("date ranges that include Saturday and Sunday also deduct the weekend days from the balance"), not just the symptom. The developer will thank you.
:::

::: info 🧪 Reflection Exercise
Analyse the situation and identify the error, the defect and the failure:

"An engineer misconfigured the e-mail server, entering a wrong recipient address in the settings file. Every month, customers' invoices go to an unknown person, and the company stops getting paid on time."

1. The error is: _____________________
2. The defect is: _____________________
3. The failure is: _____________________
4. Bonus: Which testing activity could have caught the problem before the first billing month?
:::

---


<InteractiveChallenge id="qa-s1-1" />

## Chapter 3: The psychology of testing and levels of independence 🧩

::: info 🧠 Perspective
In the first two chapters we talked about the product: why it breaks and how we describe precisely what broke. Now we turn our attention to people. The success of testing depends enormously on the human factor. From the outside, testing can look like a "negative" activity: we look for mistakes, criticise other people's work and bring bad news. In reality it is a deeply constructive activity that protects the product and its users. In this chapter we look at how a QA thinks, how to communicate without hurting anyone, and why it is vital that the person who tests is not the person who wrote the code.
:::

### 3.1 Two mindsets: the architect and the detective

The developer and the tester work towards the same goal, a good product delivered on time, but they look at the application from almost opposite angles. At QualiAdept we use a simple image: **the developer is the architect, the tester is the detective**.

- **The developer's mindset (the architect, the creator):**
  - **Goal:** To build the feature and make it work.
  - **Typical question:** "How do I make this button save the data to the database?"
  - **The psychological barrier:** It is very hard to find your own mistakes. The brain tends to see what it *believes* it wrote, not what it actually wrote. The phenomenon has a name: **confirmation bias**.
- **The tester's mindset (the detective):**
  - **Goal:** To check compliance, resilience and the user's real experience.
  - **Typical questions:** "What happens if I press the button 100 times?", "What happens if I lose the connection right while it's saving?", "What happens if I enter a 300-character name with emoji?"
  - **Key traits:**
    - **Curiosity:** the desire to explore the hidden corners of the application.
    - **Professional pessimism:** the healthy assumption that "there's a bug somewhere, I just have to find it".
    - **A critical eye:** attention to details that seem insignificant: a pixel out of place, an extra second of waiting, a missing comma in a message.
    - **Systems thinking:** the ability to see how a change in one place can affect a seemingly unrelated module.
    - **Patience and method:** a good detective accuses no one without evidence; a good tester reports nothing without reproduction steps.

![Fig. 5 — Two complementary mindsets: the architect (developer) and the detective (tester)](/images/sessions/masterclass-qa-manual/qa_s1_en/fig05_mindsets.png)
<span class="image-caption">**Fig. 5** — Two complementary mindsets: the architect (developer) and the detective (tester):</span>

- **Left:** The developer thinks constructively: "How do I make it work?".
- **Right:** The tester thinks investigatively: "How can the system be fooled?".
- **The common zone:** Both pursue the same result: a quality product for the customer.
- **The message:** It's not a competition but two halves of the same process.

> 💡 **Did you know?** The ISTQB CTFL v4.0 syllabus stresses that the tester's and the developer's mindsets can be combined in the same person, and in Agile teams this happens often. Still, someone who switches from "I build" to "I try to break what I built" needs discipline and, ideally, a second pair of eyes.

### 3.2 Traps of the mind: the tester's cognitive biases

Testers are human too, so they have their own blind spots. Let's know them in order to fight them:

- **Confirmation bias:** We only test scenarios that confirm "it works", because that's what we're used to or because we're in a hurry.
- **Change blindness:** After two hours staring at the same screen, the brain starts to ignore small differences. That's why testers take breaks and occasionally swap modules with each other.
- **Anchoring:** The first number or estimate we hear influences us disproportionately. If the manager says "there are only a few minor bugs", we risk underestimating the problem.
- **The familiarity effect:** The better you know an application, the harder it is to see it through a new user's eyes. That's why usability tests with people outside the team are so valuable.

### 3.3 Communication and diplomacy in QA

A tester who finds 100 bugs but cannot communicate them will create tension in the team and, paradoxically, get fewer fixes. Reporting a defect means, in essence, delivering bad news about someone else's work. That is why communication must be:

- **Objective, not personal:** We don't say "You got this wrong", but "In this scenario the system behaves differently from requirement X".
- **Fact-based:** A bug report contains clear steps, test data, evidence (screenshots, video recordings, logs), the actual result and the expected result.
- **Diplomatic and collaborative:** The tester and the developer are not enemies but pilot and co-pilot. If one makes a mistake, they both go down.
- **Solution-oriented, not blame-oriented:** The goal is to fix the defect and improve the process, not to find a scapegoat.
- **Adapted to the audience:** You give the developer technical detail; you translate the impact for the manager into money, time and affected customers.

| Wording that hurts | Professional QualiAdept wording |
|---|---|
| "John's code is full of errors." | "I found 4 defects in the payments module; two of them block order completion." |
| "Nothing works again!" | "Build 2.3.1 fails at login for users whose password contains '&'." |
| "Who wrote this rubbish?" | "Requirement REQ-17 can be read in two ways; I suggest we clarify it with the Product Owner." |
| "Not my job, I just test." | "I can help with extra test data so we can reproduce the problem faster." |

::: tip 💡 QualiAdept Analogy: "The writer and the proofreader"
A writer has just finished a 500-page novel and read it ten times. They "know" what each sentence says. When they reach the page where they accidentally typed "mere" instead of "more", their brain automatically reads "more", because that's what they meant to write. The proofreader receives the book for the first time. They have no emotional connection to the text and read letter by letter, so they immediately notice that "mere" doesn't belong in that sentence. The moral: however talented the writer (the developer), they need someone with a different mindset (the tester) so that the message (the application) reaches the reader (the customer) without mistakes that spoil the experience.
:::

### 3.4 Levels of test independence

Independence makes testing more effective: the further the person testing is from the person who created the product, the fewer prejudices they have about "how it should work". Building on the ISTQB syllabus, we use a four-step ladder in this course:

- **Level 0 – No independence:** The author tests their own code. It's the fastest option, but the author is the most exposed to confirmation bias.
- **Level 1 – Low independence:** A colleague from the same team tests, for example another developer (peer review, pair testing).
- **Level 2 – High independence:** A dedicated test team within the same organisation, reporting to a different manager. The testers know the product but did not write the code.
- **Level 3 – Very high independence:** Testers from outside the organisation: consultancies, auditors, certification labs. They bring a completely fresh perspective.

![Fig. 6 — The ladder of test independence: from the author to the external assessor](/images/sessions/masterclass-qa-manual/qa_s1_en/fig06_independence.png)
<span class="image-caption">**Fig. 6** — The ladder of test independence: from the author to the external assessor:</span>

- **The steps:** Each step moves testing further away from the product's author.
- **The green arrow:** Objectivity and diversity of perspectives increase.
- **The orange arrow:** Communication costs and the risk of isolation from the development team increase too.
- **In practice:** Mature projects combine several levels: developers write unit tests (level 0), colleagues review (level 1), the QA team performs system testing (level 2), and an external auditor validates security (level 3).

**Benefits of independence:**

- Independent testers see defects that authors overlook out of habit.
- They can challenge assumptions made by developers during implementation.
- They bring different experiences and technical perspectives.

**Drawbacks of independence:**

- Communication barriers and delays in the feedback loop can appear.
- Developers may start to believe that "QA takes care of quality", losing their sense of responsibility.
- Fully external testers may be seen as a "bottleneck" and may have less technical and business context.

> 💡 **Did you know?** We go into the principles of testing and levels of independence in detail in Session 1.2 (self-study), one of the richest sources of questions in the ISTQB exam.

::: warning 🕵️ The Tester's Eye: "The trained eye" and the unfortunate e-mail
- **Scenario A – The trained eye:** A developer works 14 hours on the payment module and is proud that everything compiles. The tester comes in and, instead of the amount "100", enters "ABC", "-50", "0.001" and "99999999999". The system gives way on the second value. The developer thought about how it *should* work; the tester thought about how the system *can be fooled*.
- **Scenario B – Tension in the team:** A tester sends an e-mail to everyone, managers included: "John's code is full of terrible errors, the app is a disaster." They made the problem personal and created a hostile environment. A QualiAdept tester would have reported each bug separately in Jira, with steps, evidence and technical impact, without judging their colleague.
:::

::: info 🧪 Reflection Exercise
We have an "Age" field on a sign-up form. Most people type "25", "30" or "45".

1. Write at least 8 "weird values" a curious tester would enter (starting examples: 0, -1, 150, "twenty", an empty space).
2. Group them into three categories: boundary values, wrong data types and missing values.
3. For each category, explain which defect you are trying to provoke.
4. Bonus: What would happen if you pasted a 10,000-character text into the field?
:::

---

## Chapter 4: Risk management in testing – product vs. project ⚖️

::: info 🧠 Perspective
In an ideal world we would have infinite time to test everything. In the real world we have deadlines, fixed budgets and small teams. We saw in Chapter 1 that exhaustive testing is not possible, and in Chapter 3 that people have limits. The logical conclusion: we must choose *what* to test first and *how much*. A QualiAdept tester doesn't test at random. They focus where the probability of failure is high and where its impact would hurt the business most. That is the essence of risk-based testing.
:::

### 4.1 What is risk?

**Definition:** A factor that could result in future negative consequences. A risk is an *uncertain* event: it may or may not happen.

A risk is described by two parameters:

- **Likelihood:** How likely is the problem to occur?
- **Impact:** How badly will it affect us if it does?

Combined, they give the **risk level**. In practice we often estimate it as the product of two scores, for example from 1 to 5:

**Risk level = Likelihood × Impact**

A risk with likelihood 4 and impact 5 scores 20 and goes to the top of the list. One with likelihood 2 and impact 1 scores 2 and can wait. Our mission is to identify risks early and to use testing as a method of **risk mitigation**.

![Fig. 7 — The risk matrix: likelihood × impact](/images/sessions/masterclass-qa-manual/qa_s1_en/fig07_risk_matrix.png)
<span class="image-caption">**Fig. 7** — The risk matrix: likelihood × impact:</span>

- **Horizontal axis:** Impact, from negligible (1) to catastrophic (5).
- **Vertical axis:** Likelihood, from rare (1) to almost certain (5).
- **The colours:** Green means low risk, yellow medium, orange high, red critical.
- **The examples on the matrix:** double payment (red), profile background colour (green), slowness at peak hour (orange).

### 4.2 Product risk

Product risk refers to the possibility that the software does not meet the needs of its users or of the business. It is the risk related to **"what we deliver"**. Examples:

- **Functional defects:** The "Place order" button doesn't respond; an interest rate is calculated incorrectly.
- **Poor non-functional quality:** The app is too slow (performance), hard to use (usability), vulnerable to attacks (security) or incompatible with certain browsers.
- **Inadequate architecture or data:** A database that can't cope with the growing number of customers, data corrupted after a migration.
- **Mismatch with the real need:** The product works technically but doesn't solve the customer's problem.

**The role of QA:** Identify product risks by analysing requirements and talking to stakeholders, then allocate more tests, earlier and with more rigorous techniques, to the critical areas, for example payment processing in an online shop.

### 4.3 Project risk

Project risk refers to the factors that may prevent the team from delivering on time, on budget and at the desired quality. It is the risk related to **"how we work"**. Examples:

- **Organisational issues:** Staff shortages, the only tester goes on holiday, the team hasn't been trained to use the tools.
- **Technical and infrastructure issues:** The test environment isn't ready, servers go down, we have no access to the database or to test data.
- **Supplier and management issues:** A partner doesn't deliver the API on time, requirements change every day (scope creep), the budget is cut.
- **Communication issues:** Teams in different time zones, decisions taken without being documented.

**The role of QA:** We don't directly control project risks, but we are obliged to flag them. If the test environment goes down every day, that is a project risk that will delay product testing, and the manager must find out early, with concrete data.

![Fig. 8 — Product risk vs. project risk](/images/sessions/masterclass-qa-manual/qa_s1_en/fig08_product_vs_project_risk.png)
<span class="image-caption">**Fig. 8** — Product risk vs. project risk:</span>

- **Blue column (Product):** The quality of what we deliver: functionality, performance, security, usability.
- **Orange column (Project):** The conditions we work in: people, deadlines, infrastructure, suppliers.
- **The bottom arrow:** Both types of risk feed into the Test Plan (Session 2).

### 4.4 Using risk in practice: the prioritisation matrix

A smart tester uses risk to decide the order of tests:

| Likelihood / Impact | Low impact | High impact |
|---|---|---|
| **High likelihood** | Test if time allows | **TOP PRIORITY – test immediately and in depth** |
| **Low likelihood** | Test at the end or accept the risk | Test carefully, with targeted scenarios |

Beyond the order of tests, the risk level also influences the **depth** of testing (how many tests we write), the **techniques** chosen (for example decision tables for critical areas, Session 5), the **level of independence** (an external auditor for security) and the **exit criteria** (Session 2).

::: tip 💡 QualiAdept Analogy: "The bridge over the river"
You are the safety inspector of a new bridge. Product risks relate to the construction itself: are the cables thick enough, will the pillars withstand an earthquake, will the asphalt crack in the frost? If a pillar gives way, the bridge falls. Project risks relate to how the work is done: do we have enough workers to finish before the autumn floods, will the steel mill deliver on time, do we have the budget for the crane? If the money runs out, the bridge will never be finished. For the person who wants to cross the river, it doesn't matter why the bridge isn't safe or isn't ready: they just want to reach the other bank. Your mission is to watch both types of risk.
:::

![Photo 2 — The Tacoma Narrows Bridge (USA) collapsing on 7 November 1940](/images/sessions/masterclass-qa-manual/photos/qa_s1_tacoma.jpg)
<span class="image-caption">**Photo 2** — The Tacoma Narrows Bridge collapsing just four months after it opened: a famous example of a product risk (aerodynamic behaviour) underestimated at the design stage. Source: UW Digital Collections, Wikimedia Commons, license No restrictions (public domain)</span>

::: warning 🕵️ The Tester's Eye: the bank and the Christmas launch
- **Scenario A – The banking app (product risk):** There is a chance a transfer is processed twice when the user quickly taps "Send" twice. The likelihood is medium, but the impact is huge: financial losses, complaints, fines. QA decision: priority 1. We test double clicks, page reloads, losing the connection and resuming, then check in the database that there is only one transaction (we'll learn how in Module 4, SQL).
- **Scenario B – The Christmas launch (project risk):** The online shop must go live on 1 December, but the design team is two weeks late. Testing time is squeezed. QA decision: we warn management, in writing and with figures, that cutting test time increases the risk of critical defects reaching customers. We propose solutions: risk-prioritised testing, a temporary extra team or launching without the high-risk features.
:::

> 💡 **Did you know?** In Risk-Based Testing (RBT) sessions, the whole team puts on the table "what scares us most". The areas that scare stakeholders most get the most test scenarios. It is one of the few meetings where pessimism is a virtue.

::: info 🧪 Reflection Exercise
You are working on the launch of a food delivery app. Classify each situation as a product risk or a project risk and estimate the risk level (likelihood × impact, scores 1–5):

1. The test server is very old and restarts by itself several times a day.
2. For orders over 500, the 10% discount is applied incorrectly.
3. The only tester on the team only knows how to test the web app, not the mobile app.
4. When the phone switches from 4G to Wi-Fi, the order in progress is lost.
5. The payment provider is a week late with its API documentation.
:::

---

## Chapter 5: Testing vs. debugging and the Quality Advocate role 🩺

::: info 🧠 Perspective
People outside the industry, and even many beginners, confuse testing with fixing code. "If you're a tester, you fix the bugs, right?" is the classic question at family gatherings. In this chapter we draw clear lines between responsibilities: where the tester's work ends and the developer's begins. Then we go one level up and discuss the ethical dimension of the profession: the tester as quality advocate and the customer's voice inside the team.
:::

### 5.1 Testing and debugging: who, what and when?

| Aspect | Testing (QA) | Debugging (Developer) |
|---|---|---|
| **Goal** | Triggers failures and shows that defects exist | Finds the cause of the defect, analyses it and removes it |
| **Process** | Runs the application, compares behaviour with requirements, reports | Analyses the code, uses debuggers and logs, changes source files |
| **Output** | A bug report: what doesn't work and under what conditions | Fixed code and a new build, ready for re-testing |
| **Mindset** | "I show that the system doesn't behave as it should." | "I find the technical reason and fix it." |

**Confirmation testing and regression testing.** After the fix, the cycle isn't over. The tester performs two distinct checks, both defined by ISTQB:

- **Confirmation testing (re-testing):** Checks whether the reported defect has really been removed, by repeating the steps that triggered it.
- **Regression testing:** Checks that the fix hasn't broken something else in other parts of the application.

![Fig. 9 — The quality loop: collaboration between tester and developer](/images/sessions/masterclass-qa-manual/qa_s1_en/fig09_quality_cycle.png)
<span class="image-caption">**Fig. 9** — The quality loop: collaboration between tester and developer:</span>

- **Step 1:** The tester observes a failure.
- **Step 2:** The tester writes the bug report, with steps, evidence and the expected result.
- **Step 3:** The developer debugs and finds the cause.
- **Step 4:** The developer fixes the code and delivers a new build.
- **Step 5:** The tester performs confirmation and regression testing, then closes or reopens the bug.

> 💡 **Did you know?** Unit tests are usually written by the developers themselves, on small pieces of code, before the code reaches QA. They are a form of testing with level-0 independence. They are extremely valuable, but they don't replace system testing, the only kind that checks whether all the pieces of the puzzle fit together in the real world.

### 5.2 The tester as a "Quality Advocate"

In the QualiAdept model, the tester is not just a "bug finder" but the customer's voice inside the team:

- **Professional ethics:** The tester is responsible for reporting every significant risk, even when management pushes for a quick release. ISTQB has its own code of ethics, which asks testers to act in the interest of the public, the client and the employer.
- **The courage to say "Not yet":** Sometimes QA is the one who has to say: "The product is not safe for users in its current form", protecting the company's reputation and its customers' safety. The final release decision belongs to management, but the correct information comes from us.
- **Empathy for the user:** The tester always asks: "If my mother or an elderly person with poor eyesight used this app, would they manage? Would they be frustrated? Would they be at risk?"
- **Quality as a shared responsibility:** A good Quality Advocate doesn't "guard the gate" alone but helps every colleague think in terms of quality.

::: tip 💡 QualiAdept Analogy: "The diagnostician and the surgeon"
In a modern hospital, the tester is the diagnostician. They examine the patient (the software), run tests, observe the symptoms (failures) and make a diagnosis: "The patient has a heart problem" (the bug report). They don't enter the operating theatre, but they saved the patient's life by spotting the problem in time. The developer is the surgeon: they take the diagnosis, open the patient (the code), find the exact location of the problem (debugging) and perform the operation. The surgeon can't operate without a correct diagnosis, and the diagnosis is useless if the patient isn't operated on. They are two different professions, equally vital.
:::

::: warning 🕵️ The Tester's Eye: "Pass the buck" and the "just visual" bug
- **Scenario A:** A developer tells the tester: "I fixed the bug, go into the code and see if it's well written." The tester politely declines to analyse the source code (in black-box testing it isn't their role) and proposes what they can do: re-test the functional behaviour, run regression on neighbouring modules and, possibly, ask another developer for a code review.
- **Scenario B:** On small screens, a page's text overlaps. The manager says: "It's just visual, we need the release!" The tester explains the impact in business language: "Because of the overlap, the 'Confirm payment' button becomes inaccessible on phones with screens under 6 inches, which is about 40% of our customers according to traffic statistics. It's not a cosmetic defect; it's a sales blocker."
:::

::: info 🧪 Reflection Exercise
In an interview you're asked: "Why don't testers fix the bugs, since they find them anyway?" Write a 4–5 sentence answer that uses at least three concepts from this session (for example independence, confirmation bias, debugging, confirmation testing). Then compare it with the model answer at the end of the session.
:::

---


<InteractiveChallenge id="qa-s1-2" />

## Chapter 6: Recap, conclusions and the practical mission 🎯

::: info 🧠 Perspective
A QualiAdept session isn't complete until the information moves from "I've heard of it" to "I know how to apply it". This chapter is the compass for everything we built today, from the economic necessity of testing to the subtle psychology behind every bug report. You can also use it as a revision sheet before the ISTQB exam.
:::

### 6.1 Recap: what we put in the toolbox

- **Pillar 1 – Why testing is needed:** Software is imperfect because it is a human creation. Testing is a survival method for the business, reducing the huge costs of defects found too late.
- **Pillar 2 – The quality chain:** The error is the person's mistake, the defect is the mistake "frozen" into the product, the failure is the moment the system doesn't do what it should, at run time.
- **Pillar 3 – Psychology and independence:** The tester is a curious detective and a professional pessimist who communicates objectively and diplomatically. Independence increases objectivity but must be dosed.
- **Pillar 4 – Risk management:** We prioritise by likelihood and impact, separate product risks from project risks and flag them early.
- **Pillar 5 – Testing vs. debugging:** QA diagnoses, the developer operates, then QA confirms the fix and checks for regression.

![Fig. 10 — The five pillars of Session 1](/images/sessions/masterclass-qa-manual/qa_s1_en/fig10_pillars.png)
<span class="image-caption">**Fig. 10** — The five pillars of Session 1:</span>

- **The foundation:** The Quality Advocate mindset.
- **The columns:** Why testing is needed, the quality chain, psychology, risk, testing vs. debugging.
- **The roof:** A product the customer can trust.

### 6.2 Quick glossary

| Term | ISTQB term | In short |
|---|---|---|
| Error | Error / Mistake | A human action that produces an incorrect result |
| Defect | Defect / Bug / Fault | An imperfection in a work product |
| Failure | Failure | The system doesn't perform its function at run time |
| Root cause | Root cause | The fundamental reason the defect occurred |
| Verification | Verification | Did we build the product right (per specification)? |
| Validation | Validation | Did we build the right product (for the real need)? |
| Product risk | Product risk | Risk related to the quality of what we deliver |
| Project risk | Project risk | Risk related to how we work (people, time, infrastructure) |
| Debugging | Debugging | Finding, analysing and removing the cause of a failure |
| Confirmation testing | Confirmation testing | Checking that a defect has been fixed |
| Regression testing | Regression testing | Checking that changes haven't broken anything else |

### 6.3 QualiAdept golden rules

1. **Testing shows the presence of defects, not their absence.** "Bug-free" software is, most of the time, insufficiently tested software.
2. **Early testing is the cheapest.** The closer to the idea stage we find a problem, the more we save.
3. **Communication matters as much as technique.** An aggressively reported bug gets rejected; a diplomatic, well-argued one gets fixed first.
4. **Risk decides the order.** We don't test everything equally; we test more where it would hurt more.
5. **You are the user's advocate.** Your mission is to make the end customer's experience safe, correct and pleasant.

### 6.4 Homework: "The QA detective mission" 🚀

Write your answers in a Word or PDF document and upload it to your personal folder before the next session.

**Part A – Analysing the failure chain.** An airline releases an update to its check-in system. Because of a misunderstanding between the analyst and the developer, the system allows bookings in row 0, even though the plane starts at row 1. At the gate, 20 passengers can't board because their seats don't physically exist.

1. Identify the human error.
2. Identify the defect in the system.
3. Identify the failure observed by passengers.
4. Explain how a tester could have prevented the problem through static testing (requirements analysis).

**Part B – Risk assessment.** You are QA for a mobile banking app. You have time to test only one new feature before launch: (1) changing the profile background colour, or (2) sending money by phone number.

1. Estimate the likelihood and impact for each.
2. Which represents a greater product risk? Why?
3. If the test server is unavailable for three days, is that a product or a project risk? Justify.

**Part C – Critical mindset.** Pick an ordinary object, for example a TV remote.

1. Write 3 "Happy Path" tests (normal use).
2. Write 3 negative or stress tests (how would you try to fool or break it?).
3. Write a usability test for an elderly user.

**Model answer for the interview exercise in Chapter 5:** "For reasons of independence and efficiency. A tester has a critical mindset focused on the whole system and the user's experience, while debugging requires a constructive mindset and detailed knowledge of the code. If I fixed the bug myself, I'd fall into the confirmation-bias trap and lose the objectivity I need when validating the fix. Separating the roles also means confirmation and regression testing are done with fresh eyes."

> 💡 **Did you know?** Don't be afraid of "silly" questions. In testing, the question "But what if we do this…?" uncovers the most dangerous bugs. See you in Session 1.2, with the 7 principles of testing, and then in Session 2, where we turn all these ideas into a professional Test Plan.

---

## Bonus Chapter: Three incidents that changed how we see testing 🚀

::: info 🧠 Perspective
We've spent the whole session talking about errors, defects, failures and risks. Here are three real stories that bring them all to life: a real insect that gave our profession its name, a rocket that self-destructed because of a number that was too large, and a space probe lost because of units of measurement. For each incident, identify the error → defect → failure chain yourself.
:::

### B.1 The Harvard Mark II moth (1947): "the first actual bug"

On 9 September 1947, operators of the Harvard Mark II electromechanical computer found the cause of a malfunction: a moth trapped between the contacts of a relay. They removed it, taped it into the logbook and wrote, with some humour: "First actual case of bug being found." Engineers had already been using the word "bug" for technical faults since Thomas Edison's time, but the story, popularised for years by Grace Hopper, became the founding legend of our profession. The logbook page with the moth is kept today at the Smithsonian National Museum of American History.

![Photo 3 — The Harvard Mark II logbook page with the moth taped in, 9 September 1947](/images/sessions/masterclass-qa-manual/photos/qa_s1_first_bug.jpg)
<span class="image-caption">**Photo 3** — The Harvard Mark II logbook page with the moth taped in and the note "First actual case of bug being found". Source: Naval Surface Warfare Center, Dahlgren, VA, Wikimedia Commons, license Public domain</span>

![Photo 4 — Grace Hopper, programming pioneer, in 1984](/images/sessions/masterclass-qa-manual/photos/qa_s1_hopper.jpg)
<span class="image-caption">**Photo 4** — Rear Admiral Grace Hopper, who worked on the Harvard Mark II team and popularised the story of the "first bug". Source: James S. Davis, U.S. Navy, Wikimedia Commons, license Public domain</span>

- **The lesson for the tester:** The moth was an environmental cause, not a code defect, so a good example that a failure can also have external causes (Chapter 2.3). And the logbook is the ancestor of the bug report: date, time, symptom, cause, attached evidence.

### B.2 Ariane 5, flight 501 (1996): 37 seconds and a number conversion

On 4 June 1996, the European Space Agency's first Ariane 5 rocket veered off course and self-destructed about 37 seconds after lift-off. The inquiry found that the software of the inertial reference system, reused from Ariane 4, tried to convert a 64-bit floating-point value (related to horizontal velocity) into a 16-bit signed integer. The value was much larger than on Ariane 4, the conversion overflowed, and the unhandled exception shut down both the main system and the backup, which ran the same code. The losses are usually estimated at hundreds of millions of dollars.

![Photo 5 — An Ariane 5 rocket on the launch pad at Kourou](/images/sessions/masterclass-qa-manual/photos/qa_s1_ariane5.jpg)
<span class="image-caption">**Photo 5** — An Ariane 5 rocket at the Guiana Space Centre in Kourou. Source: ESA_events, Wikimedia Commons, license CC BY-SA 2.0</span>

- **The error:** The assumption that flight values would stay within Ariane 4's limits, without it being re-checked for the new rocket.
- **The defect:** The unprotected 64-bit to 16-bit conversion in the reused code.
- **The failure:** Loss of control and self-destruction of the rocket.
- **The lesson for the tester:** Testing is context dependent. Code that worked perfectly for years in one context can fail in another, and redundancy doesn't help if both systems contain the same defect. It is also a textbook example for boundary value analysis (Session 5).

### B.3 Mars Climate Orbiter (1999): pound-force versus newtons

In September 1999, NASA's Mars Climate Orbiter approached Mars far too low and was lost, most likely destroyed in the atmosphere. The investigation board found that ground software delivered by a contractor produced thruster impulse data in imperial units (pound-force seconds), while NASA's navigation software expected metric units (newton seconds), as required by the interface specification. The error accumulated over months along the trajectory. The spacecraft alone cost about 125 million dollars, and the full programme much more.

![Photo 6 — Illustration of the Mars Climate Orbiter spacecraft (NASA)](/images/sessions/masterclass-qa-manual/photos/qa_s1_mco.jpg)
<span class="image-caption">**Photo 6** — Artist's rendering of the Mars Climate Orbiter. Source: NASA/JPL/Corby Waste, Wikimedia Commons, license Public domain</span>

- **The error:** The teams did not follow the same unit convention from the interface specification.
- **The defect:** The data file contained values in the wrong unit.
- **The failure:** The wrong trajectory and the loss of the spacecraft.
- **The lesson for the tester:** Many serious defects sit at the interface between systems or between teams. A review of the interface specification (static testing, Session 3) and an integration test with real data could have caught the problem. Anomalies observed during the flight were flagged but not formally followed up: communicating and escalating risks matters as much as the tests themselves.

::: info 🧪 Reflection Exercise
Pick one of the three incidents and write a fictional bug report, as if you were the tester who discovered it before launch. Include: the title, the reproduction steps, the actual result, the expected result, the severity, the priority and the risk level (likelihood × impact).
:::


<InteractiveChallenge id="qa-s1-3" />
