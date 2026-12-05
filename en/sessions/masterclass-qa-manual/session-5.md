# Session 5: Black-box Techniques (Test Design)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

In Session 4 we learned where to write test cases and how to link them to requirements in Jira and Zephyr. But we left aside an essential question: **which** tests do we write? For a simple "Age" field you can, in theory, enter billions of values. For a form with ten fields, the combinations become astronomical. A beginner tester writes tests "by inspiration" and hopes they caught what matters. A professional tester uses **test design techniques**: systematic methods for choosing a small number of tests that nevertheless have the highest chance of finding defects.

In this session we learn the four black-box techniques in the ISTQB Foundation Level syllabus: **Equivalence Partitioning**, **Boundary Value Analysis**, **Decision Tables** and **State Transition Testing**. We will apply them to examples from OrangeHRM and, at the end, to a complete story: how we test an ATM.

---

## Chapter 1: Why Do We Need Test Design Techniques? 🎯

::: info 🧠 Perspective
In Session 1.2 we met the principle "Exhaustive testing is impossible". Test design techniques are the practical answer to that principle: if we cannot test everything, we must choose intelligently. And the choice should not depend on the mood of the day, but on rules that anyone in the team can repeat and check.
:::

### 1.1 The combinatorial explosion

Let's take OrangeHRM's "Add Employee" form, simplified: first name (text), last name (text), employee ID (a number of 4–10 digits), date of birth, department (a list of 12 values), contract type (3 values) and a "Create login account" checkbox. Even if we tested only 10 different values for each text or numeric field, the number of combinations would be in the tens of millions. At a rate of one test per minute, you would need decades.

![Fig. 1 — The combinatorial explosion](/images/sessions/masterclass-qa-manual/qa_s5_en/fig01_combinatorial.png)
<span class="image-caption">**Fig. 1** — The combinatorial explosion in a seemingly simple form:</span>

- **Each field** adds a factor to the total number of possible combinations.
- **Multiplying** the factors quickly produces a number that is impossible to test manually (or even automatically).
- **Design techniques** reduce this number to a few dozen well-chosen tests, without losing the high-risk areas.

### 1.2 The three families of techniques

The ISTQB CTFL v4.0 syllabus groups test techniques into three main categories:

![Fig. 2 — Families of test techniques](/images/sessions/masterclass-qa-manual/qa_s5_en/fig02_techniques_taxonomy.png)
<span class="image-caption">**Fig. 2** — Families of test techniques in the ISTQB CTFL v4.0 syllabus:</span>

- **Black-box techniques (specification-based)**: they start from what the system **should** do (requirements, User Stories, business rules), without looking at the code. The subject of this session.
- **White-box techniques (structure-based)**: they start from **how** the system is built (the code, the control flow). The subject of Session 6.
- **Experience-based techniques**: Error Guessing, exploratory testing and checklist-based testing.
- **Collaboration-based approaches** (new in v4.0): collaborative user story writing, Acceptance Criteria, ATDD (Acceptance Test-Driven Development).

### 1.3 The basic vocabulary

Before we start, let's fix a few terms we will use constantly:

| Term | Short definition | Example |
|---|---|---|
| **Test Basis** | The documentation from which we derive tests. | The User Story for adding an employee. |
| **Test Condition** | A testable aspect of the system. | "The employee ID has between 4 and 10 digits." |
| **Coverage Item** | The unit that a technique "ticks off". | A partition, a boundary value, a rule, a transition. |
| **Coverage** | The percentage of coverage items exercised by tests. | 6 of 8 boundary values = 75%. |
| **Test Case** | Preconditions, inputs, steps and expected results. | Enter ID "123" → error message. |

> 💡 **Did you know?** Each technique has its own "coverage item". For Equivalence Partitioning they are the partitions, for Boundary Value Analysis the boundary values, for Decision Tables the feasible columns (rules), and for State Transition the transitions or states. When a manager asks "how much did you cover?", the correct answer is always relative to a technique.

::: tip 💡 QualiAdept Analogy: "The wine taster"
A professional wine taster doesn't drink the whole barrel to find out whether the wine is good. They take a sample from the top, one from the middle and one from the bottom, because they know where problems can hide: sediment settles at the bottom, oxidation appears at the surface. Test design techniques are the rules by which a tester takes their "samples": not at random, but exactly where defects are most likely to appear.
:::

---

## Chapter 2: Equivalence Partitioning 🧮

::: info 🧠 Perspective
The first technique starts from a simple observation: the system treats many values in exactly the same way. If the application accepts the age 30, it most likely also accepts 31, 42 or 57, because they all go through the same branch of code. There is no point testing them all; one representative from each "family" of values is enough.
:::

### 2.1 The basic idea

**Equivalence Partitioning (EP)** divides data (input, output, configuration or even time) into **partitions** (equivalence classes) that we expect the system to process in the same way. If one value in a partition reveals a defect, we assume the other values in the same partition would reveal it too. If one value passes, we assume the others pass as well.

There are two types of partitions:

- **Valid partitions**: values the system must accept and process normally.
- **Invalid partitions**: values the system must reject or handle as errors.

### 2.2 A numeric example: the employee's age

Let's assume the business rule: *"In OrangeHRM, only employees aged between 18 and 65 (inclusive), calculated at the hiring date, can be registered."*

![Fig. 3 — Equivalence partitions for age](/images/sessions/masterclass-qa-manual/qa_s5_en/fig03_ep_age.png)
<span class="image-caption">**Fig. 3** — Equivalence partitions for the "Age" field (18–65):</span>

- **The "too low" invalid partition**: any age below 18 (for example 10); the system must show an error message.
- **The valid partition**: ages from 18 to 65 (for example 35); the employee is saved.
- **The "too high" invalid partition**: any age above 65 (for example 80).
- **The hidden partitions**: non-numeric values ("abc"), negative numbers, decimals (30.5) or an empty field; each is a separate invalid partition.

This analysis gives us a minimal set of tests:

| ID | Partition | Test value | Expected result |
|---|---|---|---|
| EP-1 | Valid (18–65) | 35 | The employee is saved. |
| EP-2 | Invalid (< 18) | 10 | Message: "The minimum age is 18". |
| EP-3 | Invalid (> 65) | 80 | Message: "The maximum age is 65". |
| EP-4 | Invalid (non-numeric) | abc | The field does not accept letters / format message. |
| EP-5 | Invalid (empty) | (nothing) | Message: "Required field". |

### 2.3 The golden rule: one invalid partition per test

When you combine several fields in a test, you can put **several valid partitions** in the same test, but **only one invalid partition**. The reason is **defect masking**: if you enter an invalid age and an invalid ID at the same time and the system shows a single error, you don't know whether the other validation works. Maybe the system stops at the first error and the second validation doesn't even exist.

> 💡 **Did you know?** ISTQB defines EP coverage as the number of partitions exercised by at least one test, divided by the total number of identified partitions. To achieve 100% EP coverage, it is enough for each partition to be hit once. So, in the example above, five tests give 100% coverage, not fifty.

### 2.4 Non-numeric partitions

EP does not apply only to numbers. Any set of values that the system handles in groups can be partitioned. Let's take the CV upload feature from Session 4, with the rule: *"PDF, DOC or DOCX files of at most 1 MB are accepted."*

![Fig. 4 — Partitions for CV upload](/images/sessions/masterclass-qa-manual/qa_s5_en/fig04_ep_upload.png)
<span class="image-caption">**Fig. 4** — Equivalence partitions for uploading a CV:</span>

- **The file type**: the valid partition {PDF, DOC, DOCX} and invalid partitions such as images (JPG, PNG), executables (EXE) or files without an extension.
- **The size**: the valid partition (0 < size ≤ 1 MB) and the invalid partitions (an empty 0-byte file, a file above 1 MB).
- **The special case**: a renamed file (for example `virus.exe` renamed to `cv.pdf`) is an invalid partition that an attentive QA does not forget.

::: warning 🕵️ The Tester's Eye: the partitions nobody writes in the requirement
Requirements usually describe only the "obvious" partitions. The partitions with the most bugs are the unspoken ones: the empty field, leading and trailing spaces (" 35 "), values with a leading zero ("035"), special characters and diacritics in names ("Ștefănescu-Ţăranu"), emoji, extremely long text, values pasted with an invisible character at the end. For each field, ask yourself: "what would a hurried user, a careless one and a malicious one type in?". Each answer is a partition.
:::

### 2.5 Output partitions and time partitions

Partitions can also be defined on **results** (outputs), not only on inputs. Example: the application calculates the remaining leave days and shows a different message depending on the result: "You have X days left" (positive result), "You have used up your leave" (zero) or "You have exceeded by X days, contact HR" (negative). Each message corresponds to an output partition, and you must build inputs that produce each of them.

Likewise, time can be partitioned: a leave request submitted on a working day, at the weekend, on a public holiday or after the processing cut-off time may follow different rules.

::: info 🧪 Reflection Exercise
The "Gross monthly salary" field in OrangeHRM accepts values between 2,500 and 100,000 lei, with at most two decimals. Identify all the partitions (valid and invalid) you can think of and write a representative value for each. How many tests do you need for 100% EP coverage?
:::

---


<InteractiveChallenge id="qa-s5-1" />

## Chapter 3: Boundary Value Analysis 📏

::: info 🧠 Perspective
Equivalence Partitioning tells us which families of values exist. Boundary Value Analysis tells us where, inside those families, most bugs hide: at the edges. Programmers rarely make mistakes "in the middle" (who would wrongly code that 35 is not between 18 and 65?), but they often make mistakes at the borders, where a single character (`<` instead of `<=`) changes the behaviour.
:::

### 3.1 Why the edges?

Think of the code that implements the age rule:

```
if (age >= 18 && age <= 65) {
    saveEmployee();
} else {
    showError("Age must be between 18 and 65");
}
```

Now imagine the developer wrote `age > 18` instead of `age >= 18`. The value 35 passes in both versions, so a test with 35 does not find the bug. The value 18, however, is accepted by the correct code and rejected by the wrong one. Only the test on the edge catches the defect. This is the essence of **Boundary Value Analysis (BVA)**: we test the values located exactly at the border between partitions and right next to it.

> 💡 **Did you know?** This kind of mistake has a famous name: the **off-by-one error**. It happens when a loop runs one time too many or too few, or when a comparison wrongly includes or excludes the end of a range. It is one of the most common programming errors in history.

### 3.2 2-value BVA and 3-value BVA

The ISTQB CTFL v4.0 syllabus describes two variants of BVA:

![Fig. 5 — 2-value vs. 3-value BVA](/images/sessions/masterclass-qa-manual/qa_s5_en/fig05_bva_2v_3v.png)
<span class="image-caption">**Fig. 5** — 2-value vs. 3-value BVA on the range 18–65:</span>

- **2-value BVA**: for each boundary we test the boundary value and its closest neighbour in the adjacent partition: 17, 18, 65, 66 (4 tests).
- **3-value BVA**: for each boundary we test the boundary value and both neighbours: 17, 18, 19 and 64, 65, 66 (6 tests).
- **When to choose 3 values**: when the risk is high or when you suspect mistakes such as `==` instead of `>=`, which 2-value BVA may miss.

| ID | Technique | Value | Partition | Expected result |
|---|---|---|---|---|
| BV-1 | 2- and 3-value | 17 | Invalid | Error "minimum age 18" |
| BV-2 | 2- and 3-value | 18 | Valid | Saved |
| BV-3 | 3-value only | 19 | Valid | Saved |
| BV-4 | 3-value only | 64 | Valid | Saved |
| BV-5 | 2- and 3-value | 65 | Valid | Saved |
| BV-6 | 2- and 3-value | 66 | Invalid | Error "maximum age 65" |

### 3.3 BVA on the ATM: the withdrawal amount

Let's move to this session's story: **the ATM**. The business rule for withdrawals says: *"The customer can withdraw between 10 and 2,000 lei per transaction, only in multiples of 10 lei."*

![Fig. 6 — Boundary values for an ATM withdrawal amount](/images/sessions/masterclass-qa-manual/qa_s5_en/fig06_atm_amount.png)
<span class="image-caption">**Fig. 6** — Boundary values for an ATM withdrawal amount:</span>

- **The lower boundary**: 0 / 9 (invalid) and 10 (valid); with BVA in steps of 10 lei, the relevant neighbour is 0 or 9, depending on how the system validates.
- **The upper boundary**: 2,000 (valid) and 2,010 (invalid, the first multiple of 10 above the limit).
- **A second dimension**: the "multiple of 10" rule creates its own partitions (15 and 1,995 are invalid even though they are in range).
- **The hidden limits**: the account balance and the daily limit can be lower than 2,000 and become dynamic boundaries in their own right.

This analysis gives a compact set of tests: 9, 10, 20, 1,990, 2,000, 2,010, plus 15 and 1,995 for the multiple rule. Eight tests cover exactly the areas where a programmer could have made a mistake.

::: tip 💡 QualiAdept Analogy: "The offside line"
In football, the video referee doesn't look at players 20 metres from the offside line: it's obvious whether they are offside or not. All the technology (cameras, drawn lines, millimetres) is concentrated exactly on the dividing line, where a wrong decision changes the result of the match. BVA is the tester's video referee: we stop wasting time on the obvious values in the middle of the range and focus all our attention on the border line.
:::

### 3.4 Boundaries that don't look like numbers

Edges appear everywhere, not only in numeric fields:

- **Text length**: a password of 8–64 characters is tested with 7, 8, 64 and 65 characters.
- **Dates**: 28/29 February, the 30th/31st of the month, 31 December / 1 January, the switch to daylight saving time, leap years (2024 is a leap year, 2100 will not be).
- **Lists and pagination**: 0 items, 1 item, exactly one full page (for example 50), 51 items.
- **Technical limits**: the maximum file size, the maximum number of characters in a database column, the maximum value of a 16- or 32-bit integer (32,767, 2,147,483,647).

::: warning 🕵️ The Tester's Eye: the computer's technical boundaries
The last category deserves special attention. Computers store numbers on a fixed number of bits. A signed 16-bit counter stops at 32,767; a signed 32-bit one at 2,147,483,647. When a requirement says nothing about an upper limit, ask: "what data type does this field use in the database?" and test exactly the maximum value and the one right after it. In the Bonus Chapter we will see three real systems (an airline, YouTube and a Boeing aircraft) that failed at exactly such a boundary.
:::

::: info 🧪 Reflection Exercise
The "Number of leave days requested" field accepts integers between 1 and 21. Write the test values for 2-value BVA and for 3-value BVA. Which additional invalid partitions (besides the two at the edges) would you test with EP?
:::

---

## Chapter 4: Decision Tables – Applied Story: The ATM 🏧

::: info 🧠 Perspective
EP and BVA work best with fields taken one at a time. But real business rules combine conditions: "if the card is valid AND the PIN is correct AND the balance is sufficient, then…". When the result depends on a combination of conditions, we need a technique that considers all of them at once: the decision table.
:::

### 4.1 A little history: the first ATM

On 27 June 1967, outside a Barclays branch in Enfield, a district in north London, the world's first cash machine was inaugurated, invented by the team led by John Shepherd-Barron. The machine did not use plastic cards but special cheques impregnated with a mildly radioactive substance (carbon-14), and the customer typed in a numeric verification code: the ancestor of today's PIN. The maximum amount was 10 pounds sterling per withdrawal.

![Photo 1 — The memorial plaque at the first ATM](/images/sessions/masterclass-qa-manual/photos/qa_s5_atmplaque.jpg)
<span class="image-caption">**Photo 1** — The blue plaque on the Barclays branch in Enfield marking the installation of the world's first cash machine on 27 June 1967. Source: Smerus, Wikimedia Commons, licence CC BY-SA 3.0</span>

![Photo 2 — The Barclays branch in Enfield](/images/sessions/masterclass-qa-manual/photos/qa_s5_barclays.jpg)
<span class="image-caption">**Photo 2** — The Barclays branch building in Enfield Town, London, where the first cash machine operated. Source: Spudgun67, Wikimedia Commons, licence CC BY-SA 4.0</span>

Today an ATM makes decisions in a few seconds that combine dozens of conditions: card validity, PIN, balance, daily limit, cash available in the cassettes, network status. It is the perfect example for decision tables.

### 4.2 Anatomy of a decision table

A **decision table** has four areas:

![Fig. 7 — Anatomy of a decision table](/images/sessions/masterclass-qa-manual/qa_s5_en/fig07_decision_table_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomy of a decision table:</span>

- **The conditions** (top left): the factors that influence the decision, usually with True/False values (T/F).
- **The actions** (bottom left): what the system does (shows a message, dispenses cash, retains the card).
- **The rules** (the columns): each column is a unique combination of condition values and the resulting actions; each rule becomes a test case.
- **The values**: "T"/"F" for conditions, "X" for the actions that are executed, "–" (don't care) for conditions that no longer matter.

### 4.3 Building the table for cash withdrawal

We start from the simplified business rules for withdrawal:

1. If the **card is not valid** (expired, blocked), the card is rejected and a message is shown.
2. If the card is valid but the **PIN is wrong**, "Incorrect PIN" is shown.
3. If the PIN is correct but the **balance is insufficient**, "Insufficient funds" is shown.
4. If the balance is sufficient but the amount **exceeds the daily limit**, "Daily limit exceeded" is shown.
5. Only if all conditions are met is the cash dispensed and the receipt printed (optional).

We have four binary conditions, so the full table has 2⁴ = **16 rules**:

![Fig. 8 — The full and the collapsed decision table](/images/sessions/masterclass-qa-manual/qa_s5_en/fig08_atm_decision_table.png)
<span class="image-caption">**Fig. 8** — The decision table for cash withdrawal, full (16 rules) and collapsed (5 rules):</span>

- **The full table** (top): all 16 T/F combinations of the four conditions.
- **The key observation**: if the card is invalid, nothing else matters; the 8 columns with "Card valid = F" have the same action.
- **The collapsed table** (bottom): columns with identical actions are merged using "–" (don't care), leaving only 5 rules.
- **Each collapsed rule** becomes a test case; 5 tests cover all the logic.

The collapsed table, in text form:

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| C1: Card valid | F | T | T | T | T |
| C2: PIN correct | – | F | T | T | T |
| C3: Sufficient balance | – | – | F | T | T |
| C4: Within daily limit | – | – | – | F | T |
| A1: Reject the card | X | | | | |
| A2: "Incorrect PIN" message | | X | | | |
| A3: "Insufficient funds" message | | | X | | |
| A4: "Daily limit exceeded" message | | | | X | |
| A5: Dispense cash | | | | | X |

> 💡 **Did you know?** In CTFL v4.0, the coverage items for decision tables are the columns containing **feasible** combinations of conditions. An impossible combination (for example "age < 18" and "age > 65" at the same time) is not tested and does not count towards coverage.

### 4.4 From the table to test cases

Each rule becomes a concrete test case with real input data:

| ID | Rule | Test data | Expected result |
|---|---|---|---|
| DT-1 | R1 | Card expired 03/2024 | Card rejected, "Invalid card" message, the card is returned. |
| DT-2 | R2 | Valid card, PIN 1111 (correct: 4321) | "Incorrect PIN" message, re-entry is requested. |
| DT-3 | R3 | Valid card, correct PIN, balance 150 lei, request 200 lei | "Insufficient funds" message. |
| DT-4 | R4 | Balance 10,000 lei, withdrawn today 4,500, limit 5,000, request 800 | "Daily limit exceeded" message. |
| DT-5 | R5 | Balance 10,000 lei, withdrawn today 0, request 500 | 500 lei dispensed, the balance becomes 9,500 lei. |

Notice how the techniques combine: in DT-3 and DT-4 we can also apply BVA on the borders "balance = request" and "withdrawn + request = limit". A QualiAdept tester would add tests such as balance 200 / request 200 (exactly at the limit) and withdrawn 4,500 / request 500 (exactly the daily limit).

![Photo 3 — A modern ATM](/images/sessions/masterclass-qa-manual/photos/qa_s5_atm.jpg)
<span class="image-caption">**Photo 3** — A modern ATM. Behind the simple interface there are dozens of business rules, many combinations of conditions and a state machine: a perfect candidate for black-box techniques. Source: Artaxerxes, Wikimedia Commons, licence CC BY-SA 3.0</span>

::: warning 🕵️ The Tester's Eye: the conditions everyone forgets
The table above has four conditions, but a real ATM has more. What happens if the ATM **doesn't have enough cash** in its cassettes for the requested amount? What if it can only give 500 lei in 100-lei notes and the customer asks for 550? What if the **connection to the bank** is lost after the account has been debited but before the cash is dispensed? What if the customer **doesn't take the cash** from the slot within 30 seconds? Each of these questions adds a new condition to the table. This is exactly where, during Static Testing of requirements (Session 3), the tester has the biggest impact.
:::

### 4.5 When do we use decision tables?

- **Complex business rules**: calculating insurance premiums, eligibility for a loan, discounts and promotions, role-based access rights.
- **Forms with dependent fields**: "if you tick «Legal entity», the tax ID and the registration number become mandatory".
- **Logic in which order doesn't matter**, only the combination of conditions.

The main limitation is exponential growth: with 10 binary conditions, the full table has 1,024 columns. In practice we collapse the table, split it into several smaller tables or use combinatorial techniques (for example pairwise testing), which you will meet at the advanced ISTQB levels.

::: info 🧪 Reflection Exercise
An HR application grants a Christmas bonus based on three conditions: the employee has more than 1 year of seniority, has had no disciplinary sanctions in the last year, and the annual appraisal is at least "Good". If all three are true, they get the full bonus; if only seniority is missing, they get half a bonus; in any other case, no bonus. Build the full table (how many rules does it have?), then collapse it and write the test cases.
:::

---

## Chapter 5: State Transition Testing 🚦

::: info 🧠 Perspective
Decision tables assume that the result depends only on the current conditions. Many systems, however, have **memory**: the same event produces different results depending on what happened before. If you get the PIN wrong the first time, the ATM asks you to try again; if you get it wrong the third time, it retains your card. The event is identical ("wrong PIN"), but the reaction differs because the system is in a different **state**.
:::

### 5.1 Basic concepts

A state transition model has four ingredients:

- **The state**: a stable situation the system is in, for example "Waiting for card", "Waiting for PIN – attempt 1", "Card retained".
- **The event**: something that happens and can trigger a change: "Card inserted", "Correct PIN", "Wrong PIN", "Cancel".
- **The transition**: the move from one state to another as a result of an event.
- **The action** and, optionally, the **guard condition**: what the system does during the transition (shows a message, retains the card) and the additional condition that must be true for the transition to happen.

Everyday examples: the traffic light (Green → Amber → Red), the coffee machine (Waiting for coins → Enough credit → Preparing the drink), an OrangeHRM user account (Active → Locked after 5 attempts → Unlocked by the administrator), or even a Jira issue, whose workflow from Session 4 is exactly a state diagram.

![Photo 4 — The traffic light, a classic state machine](/images/sessions/masterclass-qa-manual/photos/qa_s5_traffic.jpg)
<span class="image-caption">**Photo 4** — The traffic light is the best-known example of a finite state machine: each colour is a state, and the passing of time or pressing the pedestrian button are the events that trigger transitions. Source: Dietmar Rabich, Wikimedia Commons, licence CC BY-SA 4.0</span>

### 5.2 The state diagram for the ATM PIN

Let's model the authentication part of the ATM. The rule: the customer has **3 attempts** to enter the PIN. On the third mistake, the card is retained. The customer can cancel at any time before authentication, and the card is returned.

![Fig. 9 — The state diagram for ATM authentication](/images/sessions/masterclass-qa-manual/qa_s5_en/fig09_atm_state_diagram.png)
<span class="image-caption">**Fig. 9** — The state diagram for PIN authentication at the ATM:</span>

- **S0 – Waiting for card**: the initial state; the "Card inserted" event leads to S1.
- **S1, S2, S3 – Waiting for PIN (attempt 1, 2, 3)**: "Correct PIN" leads to S4 at any time; "Wrong PIN" moves on to the next attempt.
- **S4 – Authenticated**: the customer can choose operations (withdrawal, balance).
- **S5 – Card retained**: the final state after the third mistake; "Cancel" from S1–S3 returns the card and goes back to S0.

### 5.3 The state table: how we find invalid transitions

The diagram shows only the **valid** transitions. To also see what should **not** happen, we build a **state table**: states on the rows, events on the columns, and the next state in the cells. Empty cells are **invalid transitions**, i.e. events that, in that state, should not produce any change (or should be safely ignored).

![Fig. 10 — The ATM state table](/images/sessions/masterclass-qa-manual/qa_s5_en/fig10_state_table.png)
<span class="image-caption">**Fig. 10** — The ATM state table, with valid and invalid transitions:</span>

- **The coloured cells**: valid transitions, each with the next state (for example S1 + "Wrong PIN" → S2).
- **The grey cells ("—")**: invalid transitions; for example the "Correct PIN" event in state S0 (no card has been inserted) or "Card inserted" in state S4.
- **The value for the tester**: invalid transitions are classic sources of bugs; what happens if someone presses the number keys before inserting the card?

### 5.4 Coverage criteria

The ISTQB CTFL v4.0 syllabus describes three levels of coverage for state transitions:

| Criterion | What we cover | The ATM example |
|---|---|---|
| **All states** | Each state is visited at least once. | 6 states: S0–S5. One test S0→S1→S2→S3→S5 and one S0→S1→S4 cover them all. |
| **Valid transitions (0-switch)** | Each valid transition is exercised at least once. | 10 valid transitions; we need more tests, including "Cancel" from each PIN state. |
| **All transitions** | All valid transitions plus an attempt at each invalid transition. | The 10 valid ones plus every "—" cell in the table. The most rigorous criterion. |

> 💡 **Did you know?** Valid transitions coverage is the criterion most often used in practice and appears frequently in exam questions. Beware of the trap, though: 100% state coverage does **not** guarantee 100% transition coverage. You can visit all the states without exercising, for example, the "Cancel" transition from S2.

### 5.5 The test cases

| ID | Sequence of events | States visited | Expected result |
|---|---|---|---|
| ST-1 | Card, correct PIN | S0 → S1 → S4 | The operations menu is displayed. |
| ST-2 | Card, wrong PIN, correct PIN | S0 → S1 → S2 → S4 | Message "Incorrect PIN, 2 attempts left", then the menu. |
| ST-3 | Card, wrong PIN ×2, correct PIN | S0 → S1 → S2 → S3 → S4 | Successful authentication on the last attempt. |
| ST-4 | Card, wrong PIN ×3 | S0 → S1 → S2 → S3 → S5 | Card retained, message "Contact your bank". |
| ST-5 | Card, Cancel | S0 → S1 → S0 | The card is returned. |
| ST-6 | Card, wrong PIN, Cancel | S0 → S1 → S2 → S0 | The card is returned. |
| ST-7 | Card, wrong PIN ×2, Cancel | S0 → S1 → S2 → S3 → S0 | The card is returned. |
| ST-8 (invalid) | PIN typed without a card | S0 → S0 | The keypad is ignored; no transition. |

The first seven tests achieve 100% valid transition coverage. ST-8 is an example of a test for an invalid transition.

![Photo 5 — A classic drinks vending machine](/images/sessions/masterclass-qa-manual/photos/qa_s5_vending.jpg)
<span class="image-caption">**Photo 5** — A vintage Coca-Cola vending machine. Even the simplest mechanical machines implemented a state machine: wait for the coin, release the bottle, return to the initial state. Source: Myotus, Wikimedia Commons, licence CC BY-SA 4.0</span>

::: tip 💡 QualiAdept Analogy: "The coffee machine"
A coffee machine is a system with states that you use every day: "Waiting for money", "Partial credit", "Enough credit", "Preparing", "Giving change". The same "Cappuccino" button has completely different effects depending on the state: without money, nothing happens; with insufficient credit, it shows "Insert another 1.50 lei"; with enough credit, preparation starts. The tester who checks only "I press Cappuccino and get coffee" has tested a single transition. The QualiAdept tester asks: what happens if I press "Cancel" during preparation? if I insert a coin while the machine is giving change? if the power goes off in the "Preparing" state?
:::

::: warning 🕵️ The Tester's Eye: where state bugs hide
State bugs have a recognisable pattern: everything works on the "happy path", but the system behaves strangely after an unusual sequence. A few questions to ask in any web application: What happens if I press the browser's **Back** button after submitting a form? If I open the same order in **two tabs** and change it in both? If the session **expires** while I'm filling in a long form? If I **double-click** the "Pay" button? Each of these scenarios is an unforeseen transition in a state diagram that, most of the time, nobody has drawn.
:::

::: info 🧪 Reflection Exercise
An OrangeHRM user account has the following rules: after 5 consecutive failed login attempts, the account becomes "Locked"; a locked account is unlocked automatically after 30 minutes or manually by an administrator; an administrator can "Deactivate" any account, and a deactivated account cannot be unlocked automatically. Draw the state diagram, build the state table and write the tests needed for 100% valid transition coverage.
:::

---


<InteractiveChallenge id="qa-s5-2" />

## Chapter 6: Choosing the Right Technique and Recap 🧭

::: info 🧠 Perspective
We have learned four techniques, but in real projects you don't get a requirement labelled "apply BVA". The tester's art is to recognise the pattern in the requirement and choose the right technique (or combination of techniques). In this chapter we put everything together.
:::

### 6.1 The selection guide

![Fig. 11 — How to choose the right black-box technique](/images/sessions/masterclass-qa-manual/qa_s5_en/fig11_technique_selection.png)
<span class="image-caption">**Fig. 11** — How to choose the right black-box technique, starting from the requirement:</span>

- **The requirement describes ranges or groups of values** ("between 18 and 65", "PDF or DOCX files"): start with EP, then add BVA on the edges.
- **The requirement combines several conditions** ("if… and… then…"): use a decision table.
- **The requirement describes behaviour that depends on history** ("after 3 attempts", "after approval", "if it is in the … status"): build a state diagram.
- **In practice**: almost every real feature requires a combination; the techniques don't exclude each other, they complement each other.

| Technique | The signal in the requirement | Coverage item | Typical bugs found |
|---|---|---|---|
| **Equivalence Partitioning** | ranges, lists, types, categories | the partitions | missing validations, partitions handled wrongly |
| **Boundary Value Analysis** | "minimum", "maximum", "at most", "between" | the boundary values | off-by-one, `<` vs `<=`, overflow |
| **Decision Tables** | "if… and… then…", combined rules | the feasible rules (columns) | forgotten combinations, wrong priority between rules |
| **State Transition** | "after", "when it is in the state…", workflows | the states / transitions | unexpected sequences, invalid transitions allowed |

### 6.2 A complete case study: the leave request in OrangeHRM

Let's apply all the techniques to a single feature with the following rules:

1. An employee can request between 1 and 21 working days of annual leave per request.
2. The request can be approved automatically if it is at most 3 days long **and** the employee has enough days available **and** it does not overlap with a company blackout period; otherwise it goes to the manager.
3. A request goes through the states: Draft → Submitted → Approved / Rejected; a Submitted request can be Cancelled by the employee; an Approved request can be Cancelled only before its start date.

| Technique | Application | Test examples |
|---|---|---|
| **EP** | Number of days: partitions < 1, 1–21, > 21, non-numeric, empty. | 0, 5, 30, "abc", empty |
| **BVA (2-value)** | The boundaries 1 and 21; the automatic approval boundary 3/4. | 0, 1, 21, 22; 3 and 4 days |
| **Decision Table** | Conditions: ≤ 3 days, days available, no blackout period → automatic approval / manager. | 8 full rules, collapsed to 4 |
| **State Transition** | Draft → Submitted → Approved → Cancelled; invalid transitions (Cancel after the start date). | All valid transitions + 3 invalid |

::: warning 🕵️ The Tester's Eye: combining techniques in Zephyr
In Zephyr (Session 4), organise the test cases you obtain through the techniques using **labels** (`EP`, `BVA`, `DT`, `ST`) and put the exercised coverage item in the "Objective" field ("BVA – upper boundary 21"). That way, at the end of the Sprint you can show not only how many tests you ran but also **what coverage** you achieved for each technique. It is exactly the kind of evidence that convinces a Test Manager that the testing was systematic, not random.
:::

### 6.3 Check yourself: 6 ISTQB-style questions

The questions below are original, but they follow the pattern of the CTFL exam. Try to answer before reading the solutions.

1. A field accepts integers between 1 and 99. Which set of values achieves 100% 2-value BVA coverage? **(a)** 1, 50, 99 · **(b)** 0, 1, 99, 100 · **(c)** 0, 1, 2, 98, 99, 100 · **(d)** 1, 99
2. For the same field, how many **numeric** equivalence partitions are there, considering only integer values? **(a)** 1 · **(b)** 2 · **(c)** 3 · **(d)** 4
3. A decision table has 3 binary conditions. How many rules does the full table have before collapsing? **(a)** 3 · **(b)** 6 · **(c)** 8 · **(d)** 9
4. Which statement about state transition coverage is true? **(a)** 100% state coverage guarantees 100% valid transition coverage · **(b)** 100% valid transition coverage guarantees 100% coverage of (reachable) states · **(c)** invalid transitions are never tested · **(d)** each state must be visited exactly twice
5. Why should a test not combine two invalid partitions? **(a)** because the test would take too long · **(b)** because one error can mask the other · **(c)** because ISTQB forbids tests with several fields · **(d)** because invalid partitions have no boundary values
6. The requirement says: "After the third rejected leave request in a year, the employee cannot submit new requests until HR approves". Which technique is the most suitable? **(a)** Equivalence Partitioning · **(b)** Boundary Value Analysis · **(c)** State Transition Testing · **(d)** Statement Testing

*Answers: 1 (b) · 2 (c) – below 1, between 1 and 99, above 99 · 3 (c) – 2³ = 8 · 4 (b) · 5 (b) – defect masking · 6 (c) – the behaviour depends on history; BVA on "the third request" is a good complement.*

### 6.4 Recap: what we learned in Session 5

- **Why techniques**: exhaustive testing is impossible; techniques reduce the number of tests while keeping the ability to find defects.
- **Equivalence Partitioning**: we split values into valid and invalid partitions; one representative per partition; only one invalid partition per test.
- **Boundary Value Analysis**: we test the edges of partitions; 2-value BVA (the boundary and the neighbour outside) and 3-value BVA (the boundary and both neighbours).
- **Decision tables**: we model combinations of conditions and the resulting actions; we collapse the table with "–"; each feasible rule becomes a test.
- **State Transition**: we model systems with memory through states, events and transitions; we cover the states, the valid transitions and, ideally, the invalid ones.
- **The ATM**: a single real application uses them all: BVA for amounts, a decision table for withdrawals, a state diagram for the PIN.

::: info 🧪 Reflection Exercise: "Your own ATM"
Choose a system you interact with often (your bank's mobile app, a ticket machine, a food delivery app). Identify in it one example for each of the four techniques and write at least three test cases for each. Which of them do you think would find the most bugs? Why?
:::

---

## Bonus Chapter: When Boundaries Give Way – Three True Stories 📚

::: info 🧠 Perspective
Throughout the session we have talked about edges. The stories below show that boundaries are not just an exam topic: three very different systems (an airline, the world's largest video platform and one of the most modern passenger aircraft) gave way at exactly a boundary value that nobody had tested.
:::

### 7.1 Comair and the Christmas without flights (December 2004)

On Christmas Eve 2004, the American regional airline **Comair**, a subsidiary of Delta Air Lines, practically shut down all its operations. On the evening of 24 December, the computer system for crew scheduling suddenly stopped working, and in the following days about 3,900 flights were cancelled or delayed, affecting nearly 200,000 passengers, right in the middle of the holiday season. The cause was not the weather (although a snowstorm triggered everything) but the crew scheduling software: the system had a limit of about **32,000 changes per month** (a typical value for a 16-bit counter, whose limit is 32,767). The storm caused a huge number of reschedulings, the limit was exceeded and the system stopped.

- **The BVA lesson**: a hidden technical limit (the data type of a counter) became a business limit. A test at 32,767 and 32,768 changes would have revealed it.
- **The risk lesson**: the limit was never reached in normal conditions. Tests of the "what happens on the worst day of the year?" type are as important as tests for an ordinary day.

### 7.2 "Gangnam Style" breaks the YouTube counter (December 2014)

In December 2014, the video "Gangnam Style" by South Korean artist **PSY** became the first clip to exceed 2,147,483,647 views on YouTube. The number is not random: it is the maximum value of a signed 32-bit integer (2³¹ − 1). YouTube's view counter had been designed on 32 bits, because nobody had imagined that a video would ever go that far. YouTube's engineers noticed the approaching limit and moved the counter to 64 bits before any visible problems appeared, and the company announced the change with humour, including a small hidden animation on the clip's page.

![Photo 6 — PSY in 2012](/images/sessions/masterclass-qa-manual/photos/qa_s5_psy.jpg)
<span class="image-caption">**Photo 6** — South Korean artist PSY in 2012, the year "Gangnam Style" was released. The clip's popularity pushed YouTube's view counter to the limit of a 32-bit integer. Source: Eva Rinaldi, Wikimedia Commons, licence CC BY-SA 2.0</span>

- **The BVA lesson**: technical boundaries (2¹⁵ − 1, 2³¹ − 1, 2⁶³ − 1) should be known by every tester; when a numeric field has no documented limit, its real limit is the data type.
- **The positive lesson**: YouTube monitored the value and acted before the failure. Monitoring in production is a form of continuous testing.

### 7.3 The Boeing 787 and the 248 days (2015)

In 2015, the US Federal Aviation Administration (FAA) issued an airworthiness directive for the **Boeing 787 Dreamliner**: if the four generator control units (GCUs) were left powered continuously for **248 days**, they could all enter failsafe mode at the same time and cut off the aircraft's AC electrical power, even in flight. The probable cause: an internal software counter that counted hundredths of a second in a signed 32-bit integer. 2³¹ hundredths of a second is about 248.55 days, and after that value the counter "rolled over" (overflow). The interim solution imposed on airlines was simple: periodically power-cycle the aircraft's electrical systems until a software update was delivered.

![Photo 7 — A Boeing 787 Dreamliner](/images/sessions/masterclass-qa-manual/photos/qa_s5_787.jpg)
<span class="image-caption">**Photo 7** — A Boeing 787-8 Dreamliner. The 248-day counter problem was discovered through laboratory testing and corrected through a directive and a software update, without causing an in-flight incident. Source: Julian Herzog (Website), Wikimedia Commons, licence CC BY 4.0</span>

- **The BVA lesson**: "uptime" is also a value with boundaries. Soak / endurance tests look for exactly such limits.
- **The quality lesson**: the problem was found through laboratory testing, not through an accident. Testing worked; that is precisely why the story has a happy ending.

::: info 🧪 Reflection Exercise
For each of the three stories, write the exact boundary value and the two test values (2-value BVA) that would have revealed the problem. Then think of an application you test or use: what hidden counters could it have (number of orders, of messages, of days of uptime) and what would happen at their limit?
:::


<InteractiveChallenge id="qa-s5-3" />
