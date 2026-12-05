# Session 6: Introduction to White-box Testing

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

In Session 5 we looked at the application as a black box: we knew what goes in and what must come out, but we didn't care what happens inside. Black-box techniques are powerful, but they have a fundamental limit: they cannot guarantee that we have exercised **all** the code. There may be code branches that no requirement describes, forgotten conditions, "dead" code that comes back to life one unlucky day. To see them, we have to open the box.

In this session we learn the basics of **white-box testing** (structure-based testing): how we read a fragment of code as testers, how we turn it into a **control flow graph**, what **Statement Coverage** and **Decision (Branch) Coverage** mean, why the second is stronger than the first, and how we work out, step by step, the tests needed for **a supermarket loyalty scheme**. You don't need to be a programmer to follow this session: all we need is logic and a little patience.

---

## Chapter 1: What Is White-box Testing? 🔍

::: info 🧠 Perspective
In Session 5 we saw that black-box techniques have coverage items such as partitions or the rules of a decision table. White-box techniques also have coverage items, but these don't come from the requirements; they come from the code: statements and decisions. The two families don't compete, they complement each other: black-box tells us whether we tested what we should, white-box tells us whether we tested everything that exists.
:::

### 1.1 The black box and the white (or glass) box

![Fig. 1 — Black-box vs. White-box](/images/sessions/masterclass-qa-manual/qa_s6_en/fig01_black_vs_white.png)
<span class="image-caption">**Fig. 1** — Black-box vs. White-box: the same feature, two points of view:</span>

- **Black-box (left)**: the tester sees only the inputs and outputs; tests are derived from specifications (EP, BVA, decision tables, state transitions).
- **White-box (right)**: the tester sees the internal structure (statements, decisions, loops); tests are derived from the code.
- **The question each one asks**: black-box asks "does the system do the right thing?", white-box asks "have we exercised every piece of code?".

### 1.2 Who does white-box testing?

In practice, white-box testing is most often done by **developers**, through unit tests written in the same language as the application and run automatically on every change. Coverage tools show them which lines and branches of code have been executed. That doesn't mean a manual tester can ignore the subject, for three reasons:

1. **The ISTQB CTFL syllabus** includes Statement Testing and Branch Testing, and coverage calculation questions appear frequently in the exam.
2. **Reading coverage reports**: a QA must understand what "78% coverage" means when they see it on a dashboard or in a CI/CD pipeline (Session 10).
3. **Code review and test design**: in many Agile teams, the tester takes part in code reviews (Static Testing, Session 3) and can propose tests for uncovered branches.

> 💡 **Did you know?** The ISTQB CTFL v4.0 syllabus describes two white-box techniques: **Statement Testing** and **Branch Testing**. The term "Decision Coverage", used in earlier versions and in many teams, is very close to Branch Coverage; in this session we will use both, with the necessary clarifications.

### 1.3 A short history: from flowcharts to structured programming

In the 1950s and 1960s, programmers drew their algorithms on paper using **flowchart templates**: plastic plates with cut-out shapes for statements, decisions and connectors. These diagrams are the ancestors of the control flow graphs we will use in this session.

![Photo 1 — An IBM flowchart template](/images/sessions/masterclass-qa-manual/photos/qa_s6_flowtemplate.jpg)
<span class="image-caption">**Photo 1** — An IBM template for drawing flowcharts, used by programmers in the second half of the 20th century. Rectangles represented statements and diamonds represented decisions. Source: Bubba73 (Jud McCranie), Wikimedia Commons, public domain</span>

In 1968, the Dutch computer scientist **Edsger W. Dijkstra** published the famous letter "Go To Statement Considered Harmful", arguing that uncontrolled jumps (`goto`) make programs impossible to follow and verify. The idea was the foundation of **structured programming**: any program can be built from only three kinds of blocks (sequence, decision, loop), exactly the ones we will draw in our graphs.

![Photo 2 — Edsger W. Dijkstra](/images/sessions/masterclass-qa-manual/photos/qa_s6_dijkstra.jpg)
<span class="image-caption">**Photo 2** — Edsger W. Dijkstra (1930–2002), a pioneer of structured programming and winner of the Turing Award (1972). He is also the author of one of the most quoted sentences in testing: testing can show the presence of defects, but never their absence. Source: Hamilton Richards, Wikimedia Commons, licence CC BY-SA 3.0</span>

::: tip 💡 QualiAdept Analogy: "The driver and the mechanic"
A test driver (black-box) checks the car from the outside: it starts, accelerates, brakes, turns, switches on the headlights. If everything behaves according to the manual, the car "passes". A mechanic (white-box) lifts the car on a ramp and looks at every hose, every cable, every gasket. They may find a cracked hose that has not yet caused any problem behind the wheel, but will do so in 2,000 kilometres. You need both: the driver tells you whether the car does what it should, the mechanic tells you whether you have checked everything under the bonnet.
:::

---

## Chapter 2: The Control Flow Graph 🔀

::: info 🧠 Perspective
To measure how much of the code we have tested, we need a "map" of the code. Programmers read code line by line; testers look at it as a network of roads, with junctions (decisions) and roundabouts (loops). This map is called a control flow graph and it is the basic tool for all the calculations in this session.
:::

### 2.1 How a tester reads code

For the examples in this session we will use **pseudocode**, a simplified language close to plain English that anyone can read. Three kinds of constructs are enough:

- **The statement**: a simple action, for example `price = 100` or `show(price)`.
- **The decision**: a point where the program chooses between two paths, depending on a condition: `IF age < 18 THEN … ELSE …`.
- **The loop**: a block that repeats as long as a condition is true: `WHILE days > 365 DO …`.

### 2.2 The building blocks of the graph

A **Control Flow Graph** (CFG) consists of **nodes** (statements or groups of statements executed together) and **edges** (arrows showing the possible execution paths). A decision node has two outgoing edges: one for "True" and one for "False".

![Fig. 2 — Building blocks of the control flow graph](/images/sessions/masterclass-qa-manual/qa_s6_en/fig02_cfg_blocks.png)
<span class="image-caption">**Fig. 2** — Building blocks of the control flow graph:</span>

- **The sequence**: nodes linked in a straight line; a single path.
- **The simple decision (IF without ELSE)**: a "True" branch that executes a block and a "False" branch that bypasses it.
- **The full decision (IF … ELSE)**: two alternative branches that join at a common node.
- **The loop (WHILE)**: a decision at the start of the block, with an edge that goes back.

### 2.3 From code to graph: the discount example

Let's take a simple function that calculates the price of a ticket, with a discount for children:

```
1  FUNCTION ticketPrice(age)
2      IF age < 18 THEN
3          discount = 0.5
4      END IF
5      price = 100 * (1 - discount)
6      RETURN price
```

![Fig. 3 — From code to the control flow graph](/images/sessions/masterclass-qa-manual/qa_s6_en/fig03_code_to_cfg.png)
<span class="image-caption">**Fig. 3** — The ticketPrice function and its control flow graph:</span>

- **The decision node** (line 2) has two exits: "T" to line 3 and "F" directly to line 5.
- **The statements** on lines 3, 5 and 6 are the action nodes.
- **The important observation**: on the "F" branch the variable `discount` gets no value before it is used on line 5. This is a real defect, which we will "hunt" in the following chapters.

### 2.4 Cyclomatic complexity

In 1976, the American engineer **Thomas J. McCabe** proposed a measure of a program's complexity called **cyclomatic complexity**, written V(G). It indicates the number of independent paths through the graph and is calculated in two equivalent ways (for a graph with one entry and one exit point):

```
V(G) = E − N + 2          (E = number of edges, N = number of nodes)
V(G) = D + 1              (D = number of binary decisions)
```

For the ticketPrice function: we have a single decision, so V(G) = 1 + 1 = **2**. There are two independent paths: the one with the discount and the one without.

![Fig. 4 — The cyclomatic complexity scale](/images/sessions/masterclass-qa-manual/qa_s6_en/fig04_cyclomatic_scale.png)
<span class="image-caption">**Fig. 4** — How the cyclomatic complexity of a function is usually interpreted:</span>

- **1–10**: simple code, easy to understand and test.
- **11–20**: moderate complexity; worth attention in review.
- **21–50**: complex code with a high risk of defects; a candidate for refactoring.
- **Above 50**: practically impossible to test rigorously; an alarm signal for any quality team (we will see a real example in the Bonus Chapter).

> 💡 **Did you know?** McCabe's threshold of 10 is not a law but a recommendation. Many static code analysis tools (for example SonarQube) automatically flag functions that exceed it. For a tester, cyclomatic complexity is also a useful estimate: it indicates the minimum number of tests needed to go through all the independent paths of a function.

### 2.5 Loops: how many iterations do we test?

Loops deserve special attention, because a loop can be executed zero times, once or very many times, and each situation can hide different defects. A practical rule, used by many testers (and very similar to BVA from Session 5), is to test the loop with:

- **0 iterations**: the condition is false from the start (for example an empty shopping basket);
- **1 iteration**: a single item;
- **2 iterations**: checks the move from one iteration to the next (initialisations that are not redone, wrong accumulations);
- **a typical number** of iterations (for example 10 products in the basket);
- **the maximum number** allowed and **maximum + 1**, if the loop has a limit (for example at most 50 products per receipt).

> 💡 **Did you know?** The CTFL syllabus doesn't require a separate criterion for loops, but Decision Coverage already forces at least two situations: the loop executed at least once (condition True) and the exit from the loop (condition False). In the Bonus Chapter we will see a famous loop that never exited.

::: warning 🕵️ The Tester's Eye: ask to see the graph, not just the code
You don't need to know how to program to ask good questions about code. In a code review or a conversation with the developer, ask them to show you the function's important decisions: "how many IFs does it have? what happens on the ELSE branch? is there a branch that does nothing?". Every branch that "does nothing" is a classic place for an uninitialised variable, a missing message or a forgotten case, exactly as in the ticketPrice example.
:::

::: info 🧪 Reflection Exercise
Draw the control flow graph for the following pseudocode and calculate the cyclomatic complexity in both ways: `IF grade >= 5 THEN result = "Passed" ELSE result = "Failed" END IF; IF grade == 10 THEN add diploma END IF; show result`.
:::

---


<InteractiveChallenge id="qa-s6-1" />

## Chapter 3: Statement Coverage 📝

::: info 🧠 Perspective
The simplest white-box question is: "Have we executed every line of code at least once?". It sounds like a modest goal, but in practice many applications have entire sections of code that no test has ever touched. Statement Coverage measures exactly that.
:::

### 3.1 Definition and formula

**Statement Testing** is the technique in which the coverage items are the **executable statements** in the code. Coverage is calculated as follows:

```
Statement Coverage = (statements executed by tests / total executable statements) × 100%
```

A statement is considered "covered" if at least one test has executed it. Lines that are not executable (comments, `END IF`, function declarations) are not counted.

### 3.2 The ticketPrice example, revisited

The function has four executable statements: the decision on line 2, the assignment on line 3, the calculation on line 5 and the return on line 6.

| Test | Input | Lines executed | Result obtained | Cumulative Statement Coverage |
|---|---|---|---|---|
| T1 | age = 10 | 2, 3, 5, 6 | price = 50 ✓ | 4/4 = **100%** |

With a single test we reached **100% Statement Coverage**. The test passes and the coverage report is "green". And yet the function has a serious defect: for an adult (for example age = 30), the variable `discount` has no value, and the program either stops with an error or computes a random price, depending on the language.

![Fig. 5 — 100% Statement Coverage with a single test](/images/sessions/masterclass-qa-manual/qa_s6_en/fig05_statement_coverage.png)
<span class="image-caption">**Fig. 5** — 100% Statement Coverage with a single test, but a branch never taken:</span>

- **The green nodes**: all the statements were executed by test T1 (age = 10).
- **The dotted red edge**: the "False" branch of the decision (age ≥ 18) was never taken.
- **The conclusion**: Statement Coverage doesn't "see" empty branches; a 100% report can hide precisely the most common case (adults).

### 3.3 What Statement Coverage does and doesn't guarantee

- **It guarantees**: that there is no code that has never been executed (dead code or code untouched by tests). If Statement Coverage is 70%, you know for sure that 30% of the statements have not been tested at all.
- **It doesn't guarantee**: that every decision has been taken both ways; that boundary values have been tested; that the logic is correct for all inputs; that no code is missing (unimplemented requirements).

> 💡 **Did you know?** The last point is the most subtle: no form of white-box coverage can find code that is **missing**. If the developer completely forgot to implement the discount for pensioners, there is no statement to cover. This is where black-box techniques come in: the requirement says "pensioners get a discount", so we write a test for a pensioner, regardless of the code.

---

## Chapter 4: Decision (Branch) Coverage ⚖️

::: info 🧠 Perspective
The ticketPrice example showed us the limit of Statement Coverage: a decision can have a completely untested branch. Decision Coverage fixes exactly this weakness by requiring every decision to be evaluated both as True and as False.
:::

### 4.1 Definition and formula

**Branch Testing** (in many teams, **Decision Testing**) is the technique in which the coverage items are the **branches** (edges) leaving the decision nodes of the graph. For a binary decision, that means two outcomes: "True" and "False".

```
Decision Coverage = (decision outcomes exercised / total possible outcomes) × 100%
Branch Coverage   = (branches exercised / total branches in the graph) × 100%
```

> 💡 **Did you know?** In CTFL v4.0, Branch Coverage counts **all** the edges of the graph (including unconditional ones), whereas classic Decision Coverage counts only decision outcomes. In practice and in most exam questions, both lead to the same conclusion: each decision must be tested with a True outcome and with a False outcome.

### 4.2 ticketPrice with Decision Coverage

| Test | Input | Decision "age < 18" | Result obtained | Cumulative Decision Coverage |
|---|---|---|---|---|
| T1 | age = 10 | True | price = 50 ✓ | 1/2 = 50% |
| T2 | age = 30 | False | **error: `discount` undefined** ✗ | 2/2 = **100%** |

The second test, required by Decision Coverage, finds the defect. Statement Coverage was already 100% after T1, so a team that only watched that indicator would have shipped the bug to production.

![Fig. 6 — Decision Coverage: both branches taken](/images/sessions/masterclass-qa-manual/qa_s6_en/fig06_decision_coverage.png)
<span class="image-caption">**Fig. 6** — Decision Coverage: both branches of the decision are taken:</span>

- **T1 (blue)**: age = 10, the "True" branch, through line 3.
- **T2 (orange)**: age = 30, the "False" branch, bypassing line 3; this is where the error appears.
- **The result**: 100% Decision Coverage and, implicitly, 100% Statement Coverage.

### 4.3 The coverage hierarchy (subsumption)

The two criteria are not independent. There is a **subsumption** (inclusion) relationship between them: any set of tests that achieves 100% Decision (Branch) Coverage automatically achieves 100% Statement Coverage. The converse is **not** true, as the ticketPrice example showed.

![Fig. 7 — Hierarchy of white-box coverage criteria](/images/sessions/masterclass-qa-manual/qa_s6_en/fig07_coverage_hierarchy.png)
<span class="image-caption">**Fig. 7** — Hierarchy of white-box coverage criteria:</span>

- **Statement Coverage** (the base): the weakest criterion; requires the fewest tests.
- **Decision / Branch Coverage**: includes Statement Coverage; often required as a minimum in professional projects.
- **The advanced criteria** (Condition, MC/DC, Path Coverage): more rigorous, used in critical domains (aviation, medical, automotive); not part of the Foundation level.
- **The rule to remember**: 100% Branch ⇒ 100% Statement, but 100% Statement ⇏ 100% Branch.

> 💡 **Did you know?** In aviation, the DO-178C standard requires the **MC/DC** criterion (Modified Condition/Decision Coverage) for software at the most critical level (level A, where a failure could cause a catastrophe), one of the strictest forms of coverage used in industry.

::: tip 💡 QualiAdept Analogy: "The building inspector"
Statement Coverage is the inspector who confirms they have entered every room in the building. Decision Coverage is the inspector who has opened every door both ways: they entered the room, but also checked that the door can be opened from the inside in case of fire. A building in which you visited every room but never tried to leave through the emergency exit is a building "inspected" only on paper.
:::

::: info 🧪 Reflection Exercise
For the pseudocode in the Chapter 2 exercise (grade, passed/failed, diploma), what is the minimum number of tests for 100% Statement Coverage? And for 100% Decision Coverage? Write the concrete grade values for each test.
:::

---

## Chapter 5: Applied Exercise – A Supermarket Loyalty Scheme 🏪

::: info 🧠 Perspective
We learned the definitions on examples a few lines long. Now we apply everything to a realistic algorithm, like the ones you will meet in retail applications: calculating loyalty points at the checkout. We will go through the whole process exactly as you would in a project or in the exam: code, graph, paths, tests, coverage calculation.
:::

![Photo 3 — A supermarket checkout](/images/sessions/masterclass-qa-manual/photos/qa_s6_checkout.jpg)
<span class="image-caption">**Photo 3** — A supermarket checkout. Every time a loyalty card is scanned, an algorithm with several decisions runs in the background to calculate the points. Source: Triplec85, Wikimedia Commons, licence CC BY-SA 4.0</span>

### 5.1 The business rules

The "QualiMarket" supermarket chain has the following loyalty scheme:

1. Customers **with a loyalty card** get 1 point for every 10 lei spent.
2. Customers with a **GOLD** card get double points.
3. On **bonus days** (for example every Tuesday), any customer with a card gets an extra 50 points.
4. Any customer (with or without a card) who spends **more than 500 lei** gets a 20-lei voucher for their next purchase.

![Photo 4 — Loyalty cards](/images/sessions/masterclass-qa-manual/photos/qa_s6_loyalty.jpg)
<span class="image-caption">**Photo 4** — Loyalty cards from various companies. Behind each one there are calculation rules that combine the card type, the purchase amount and the active promotions. Source: User:Mattes, Wikimedia Commons, public domain</span>

### 5.2 The code (pseudocode)

```
1   FUNCTION calculatePoints(amount, hasCard, cardType, isBonusDay)
2       points = 0
3       IF hasCard THEN                              // D1
4           points = amount / 10
5           IF cardType == "GOLD" THEN               // D2
6               points = points * 2
7           END IF
8           IF isBonusDay THEN                       // D3
9               points = points + 50
10          END IF
11      END IF
12      IF amount > 500 THEN                         // D4
13          show("Congratulations! You received a 20-lei voucher")
14      END IF
15      RETURN points
```

The executable statements are on lines 2, 3, 4, 5, 6, 8, 9, 12, 13 and 15: **10 statements** in total. We have **4 decisions** (D1–D4), so **8 possible decision outcomes**, and the cyclomatic complexity is V(G) = 4 + 1 = **5**.

### 5.3 The control flow graph

![Fig. 8 — The control flow graph for the points calculation](/images/sessions/masterclass-qa-manual/qa_s6_en/fig08_loyalty_cfg.png)
<span class="image-caption">**Fig. 8** — The control flow graph of the calculatePoints function:</span>

- **The decision nodes D1–D4** (diamonds) each have two exits, T and F.
- **D2 and D3 are nested** in the "T" branch of D1: they are evaluated only for customers with a card.
- **D4 is independent**: it is evaluated for all customers, after the card block.
- **Cyclomatic complexity 5** means 5 independent paths through the graph.

### 5.4 Step 1: tests for 100% Statement Coverage

We look for the smallest number of tests that executes all 10 statements. Notice that a single path can go through all of them: a customer with a card, GOLD, on a bonus day, spending more than 500.

| Test | Inputs | Statements executed | Expected result |
|---|---|---|---|
| TA | 600 lei, GOLD card, bonus day | all 10 | points = 60 × 2 + 50 = **170**, voucher shown |

A single test gives **10/10 = 100% Statement Coverage**. But how many decision outcomes have we covered? Only the "True" ones: 4 of 8, i.e. **50% Decision Coverage**.

### 5.5 Step 2: tests for 100% Decision Coverage

We still need the "False" branches of all the decisions. Here comes the classic trap: the F branches of D2 and D3 can be reached **only** if D1 is True (the customer has a card). The F branch of D1, however, requires a customer **without** a card. We can't get them all from a single test.

| Test | Inputs | D1 | D2 | D3 | D4 | Expected result |
|---|---|---|---|---|---|---|
| TA | 600 lei, GOLD card, bonus day | T | T | T | T | 170 points, voucher |
| TB | 100 lei, STANDARD card, ordinary day | T | F | F | F | 10 points, no voucher |
| TC | 50 lei, no card | F | – | – | F | 0 points, no voucher |

![Fig. 9 — The three tests on the graph and the coverage progress](/images/sessions/masterclass-qa-manual/qa_s6_en/fig09_loyalty_paths.png)
<span class="image-caption">**Fig. 9** — The three tests drawn on the graph and the coverage progress after each test:</span>

- **TA**: takes all the "True" branches; Statement 100%, Decision 50%.
- **TB**: adds the F branches of D2, D3 and D4; Decision reaches 7/8 = 87.5%.
- **TC**: adds the F branch of D1; Decision reaches **8/8 = 100%**.
- **The minimum number**: 3 tests for 100% Decision Coverage (compared with 1 test for 100% Statement Coverage).

### 5.6 What bugs could these tests find?

The tests above are not just a calculation exercise. Each new branch exercised is a chance to find a real defect:

- **TB** checks that a STANDARD customer does **not** get double points; a developer who wrote `cardType != "STANDARD"` instead of `cardType == "GOLD"` would give double points to PLATINUM cards or cards with an empty type too.
- **TC** checks that a customer **without a card** gets no points; if `points` had not been initialised to 0 on line 2, a random value would appear here (exactly the ticketPrice defect).
- **Combining with BVA (Session 5)**: decision D4 (`amount > 500`) also needs boundary tests: 500 (no voucher) and 500.01 or 501 (voucher). The requirement says "more than 500", so a wrong `>=` in the code would be caught only by the test with exactly 500.

### 5.7 Bonus: the 5 independent paths

The cyclomatic complexity V(G) = 5 tells us there are 5 **independent paths** through the graph, i.e. 5 routes from which all the others can be built. Testing all these paths (sometimes called basis path testing) is more rigorous than Decision Coverage and is not part of the Foundation level, but it is an excellent thinking exercise:

| Path | Route through the decisions | Example data | What it checks in addition |
|---|---|---|---|
| P1 | D1 F → D4 F | 50 lei, no card | the customer without a card, below the threshold |
| P2 | D1 F → D4 T | 600 lei, no card | the voucher for the customer without a card |
| P3 | D1 T → D2 F → D3 F → D4 F | 100 lei, STANDARD, ordinary day | the basic points calculation |
| P4 | D1 T → D2 T → D3 F → D4 F | 100 lei, GOLD, ordinary day | doubling the points, in isolation |
| P5 | D1 T → D2 F → D3 T → D4 F | 100 lei, STANDARD, bonus day | the 50-point bonus, in isolation |

Notice that P4 and P5 check doubling and the bonus separately. Test TA combined both (GOLD and bonus day), so a mistake in the order of operations (for example doubling applied **after** adding the bonus, which would give (60 + 50) × 2 = 220 instead of 170) would have been caught only if TA's expected result had been calculated correctly. Independent paths make such defects easier to locate.

::: warning 🕵️ The Tester's Eye: the questions the code doesn't ask
Even with 100% Decision Coverage, there remain questions that only the requirements (or the tester's common sense) can raise: What happens with amounts that are not a multiple of 10 (for example 99 lei: 9 points or 9.9?)? Does the voucher combine with the points on bonus days? What happens with a product return: are the points deducted? What does a GOLD customer get on a bonus day for a 0-lei purchase? White-box shows you what the code does; black-box and experience show you what it **should** do.
:::

::: info 🧪 Reflection Exercise
QualiMarket adds a new rule: "Customers with more than 1,000 accumulated points automatically get GOLD status at their next purchase". Add the decision to the pseudocode (where do you put it?), redraw the graph, recalculate the cyclomatic complexity and find the minimum number of tests for 100% Decision Coverage.
:::

---


<InteractiveChallenge id="qa-s6-2" />

## Chapter 6: White-box in Practice and Recap 🧰

::: info 🧠 Perspective
In real projects nobody counts statements with a pencil. Coverage is measured automatically by tools that run the tests and colour the code green and red. The tester's role is to read these reports with a critical eye: to understand what they say, but above all what they **don't** say.
:::

### 6.1 Coverage measurement tools

Every programming ecosystem has its own code coverage tools. A few examples you will meet in projects:

| Language / platform | Tool | Where the report appears |
|---|---|---|
| Java | JaCoCo | HTML report, IntelliJ plugin, SonarQube |
| JavaScript / TypeScript | Istanbul (nyc), built into Jest and Vitest | HTML report, terminal, CI |
| Python | coverage.py, pytest-cov | HTML report, terminal |
| C# / .NET | Coverlet, Visual Studio tools | report in the IDE, Azure DevOps |
| Multi-project aggregation | SonarQube, Codecov | web dashboard, automatic comments on Pull Requests |

![Fig. 10 — A typical coverage report](/images/sessions/masterclass-qa-manual/qa_s6_en/fig10_coverage_report.png)
<span class="image-caption">**Fig. 10** — A typical coverage report for the calculatePoints function after tests TA and TB:</span>

- **The green lines**: statements executed by at least one test.
- **The yellow markers**: partially covered decisions (only one of the branches was taken), for example D1, executed only with "True".
- **The summary in the header**: the percentage of lines (Statement) and branches (Branch) covered; here 100% of lines but only 87.5% of branches.
- **The lesson**: a report with "100% lines" and yellow branches tells exactly the story of Chapter 3.

### 6.2 The pitfalls of coverage

Code coverage is a useful indicator, but easy to misuse. These are the most common pitfalls:

- **High coverage ≠ good tests**: a test that executes the code but checks nothing (no assertions) raises coverage without finding any bug.
- **Coverage as a mandatory target**: when the team is obliged to reach 90%, tests written only "for the percentage" appear. Goodhart's law says that when a measure becomes a target, it ceases to be a good measure.
- **Missing code**: as we have seen, white-box cannot find unimplemented requirements.
- **Data and combinations**: 100% Decision Coverage doesn't mean boundary values or combinations of conditions have been tested; black-box techniques are still needed.

> 💡 **Did you know?** To check whether tests really "catch" bugs, some teams use **mutation testing**: a tool automatically changes the code (for example turns `>` into `>=`) and checks whether at least one test fails. If all the tests still pass, the tests are too weak, even if coverage was 100%. Well-known tools: PIT (Java), Stryker (JavaScript, C#), mutmut (Python).

::: warning 🕵️ The Tester's Eye: questions to ask when you see a coverage percentage
When a developer or a dashboard tells you "we have 85% coverage", ask: Is it line or branch coverage? Which modules have the lowest coverage, and are they the riskiest ones? What code has been **excluded** from measurement? Do the tests have real assertions? How has the percentage evolved over the last Sprints? A stable 70% on critical code can be more valuable than 95% obtained through assertion-less tests on trivial code.
:::

### 6.3 Check yourself: 6 ISTQB-style questions

1. A set of tests achieves 100% Branch Coverage. What can we state? **(a)** statement coverage is 100% · **(b)** all possible paths have been tested · **(c)** there are no more defects · **(d)** all boundary values have been tested
2. A function contains a single decision `IF x > 0 THEN y = 1 END IF`, with no ELSE. What is the minimum number of tests for 100% Statement Coverage and 100% Decision Coverage respectively? **(a)** 1 and 1 · **(b)** 1 and 2 · **(c)** 2 and 2 · **(d)** 2 and 3
3. A program has 3 independent binary decisions, one after the other. What is its cyclomatic complexity? **(a)** 3 · **(b)** 4 · **(c)** 6 · **(d)** 8
4. What can white-box testing not detect? **(a)** unexecuted code · **(b)** untested branches · **(c)** required but unimplemented features · **(d)** decisions evaluated only one way
5. The tests of a function reached 6 of the 8 possible decision outcomes. What is the Decision Coverage? **(a)** 6% · **(b)** 60% · **(c)** 75% · **(d)** 80%
6. Which statement about the relationship between the criteria is correct? **(a)** 100% Statement ⇒ 100% Branch · **(b)** 100% Branch ⇒ 100% Statement · **(c)** the two are equivalent · **(d)** there is no relationship between them

*Answers: 1 (a) · 2 (b) – one test with x > 0 executes all statements, a second one (x ≤ 0) covers the False branch · 3 (b) – V(G) = 3 + 1 · 4 (c) – missing code cannot be covered · 5 (c) – 6/8 · 6 (b).*

### 6.4 Recap: what we learned in Session 6

- **White-box vs. black-box**: white-box techniques derive tests from the structure of the code; they complement, not replace, black-box techniques.
- **The control flow graph**: nodes (statements, decisions) and edges (execution paths); the basic blocks are sequence, decision and loop.
- **Cyclomatic complexity**: V(G) = E − N + 2 = D + 1; it indicates the number of independent paths and the risk of defects.
- **Statement Coverage**: the percentage of statements executed; the weakest criterion, which can hide untested branches.
- **Decision / Branch Coverage**: each decision tested with True and False; 100% Branch implies 100% Statement, not the other way round.
- **The supermarket**: 1 test for 100% Statement, 3 tests for 100% Decision, because of the nested decisions.
- **In practice**: automated tools (JaCoCo, Istanbul, coverage.py), reports read critically, mutation testing to check the strength of the tests.

::: info 🧪 Reflection Exercise
Ask a developer in your team for a coverage report (or find an open-source project on GitHub). Identify the module with the lowest branch coverage and ask yourself: is it also the riskiest one for users? If so, write three black-box test cases that would exercise the uncovered branches.
:::

---

## Bonus Chapter: Code That Hid Disasters – Three True Stories 📚

::: info 🧠 Perspective
Each of the stories below centres on a piece of code that the tests did not exercise correctly: a branch inside a loop, an old module "forgotten" in the application, and a system so complex that nobody could test it rigorously any more. They are the most convincing arguments for why a QA must understand the structure of the code.
:::

### 7.1 Microsoft Zune and 31 December (2008)

On 31 December 2008, thousands of owners of the **Microsoft Zune 30** music player around the world found that their devices froze at start-up. The cause was quickly identified by the community in the clock driver code, which converted the number of days elapsed since 1980 into a calendar year. Simplified, the code looked like this:

```
year = 1980
WHILE days > 365 DO
    IF isLeapYear(year) THEN
        IF days > 366 THEN
            days = days - 366
            year = year + 1
        END IF
    ELSE
        days = days - 365
        year = year + 1
    END IF
END WHILE
```

On the last day of the leap year 2008, the variable `days` had the exact value 366. The loop continued (366 > 365), the year was a leap year, but the condition `days > 366` was false, so nothing changed: the loop repeated forever. Microsoft's official solution was, in practice, to wait: after midnight on 1 January 2009, the devices restarted normally.

![Photo 5 — A Microsoft Zune 30](/images/sessions/masterclass-qa-manual/photos/qa_s6_zune.jpg)
<span class="image-caption">**Photo 5** — A Microsoft Zune 30 player, the model affected by the freeze of 31 December 2008. Source: Travis Hornung, Wikimedia Commons, licence CC BY 2.0</span>

- **The white-box lesson**: 100% Statement Coverage could be reached without ever testing the "False" branch of the `days > 366` decision inside a leap year. Decision Coverage would have required exactly that test, and the infinite loop would have appeared immediately.
- **The BVA lesson (Session 5)**: 366 is a classic boundary value for a leap year. The two techniques combined would have caught the defect twice.

### 7.2 Knight Capital: 440 million dollars in 45 minutes (2012)

On 1 August 2012, **Knight Capital Group**, one of the largest trading firms on the American stock exchanges, lost about **440 million dollars** in roughly 45 minutes. The company had prepared a new version of its automated trading system for a new New York Stock Exchange programme. During deployment, the new code reached seven of the eight servers, but not the eighth. In addition, the new version reused a flag which, in old versions, activated a functionality abandoned years earlier ("Power Peg"), whose code had never been deleted. On the un-updated server, the flag brought the dead code back to life, and it began sending millions of unwanted orders to the market.

![Photo 6 — The New York Stock Exchange trading floor](/images/sessions/masterclass-qa-manual/photos/qa_s6_nyse.jpg)
<span class="image-caption">**Photo 6** — The New York Stock Exchange (NYSE) trading floor. The orders generated by Knight Capital's faulty system affected the prices of about 150 stocks listed here in a single morning. Source: Carol M. Highsmith, Wikimedia Commons, public domain</span>

- **The white-box lesson**: a coverage report shows the code that no test has executed. Dead code always shows up "red"; if it isn't used, it should be deleted, not kept "just in case".
- **The process lesson**: the lack of an automated, verified deployment process and the lack of a quick shutdown procedure turned a defect into a financial catastrophe. The company was taken over by a competitor a few months later.

### 7.3 Toyota and the "spaghetti" code (the Bookout trial, 2013)

Between 2009 and 2011, Toyota recalled millions of vehicles following allegations of **unintended acceleration**. Official investigations found mechanical causes (floor mats trapping the pedal, sticky pedals), but questions remained about the software of the electronic throttle control system. In 2013, in the Bookout trial in Oklahoma, concerning a crash involving a 2005 Toyota Camry, the software experts hired by the plaintiffs analysed the source code and described, in their testimony, code that was very hard to maintain: functions with very high cyclomatic complexity (over 100 in some cases), a very large number of global variables and practices that violated the safe coding standards of the automotive industry. The jury found in favour of the plaintiffs, and Toyota later reached settlements in numerous similar cases.

![Photo 7 — A 2005 Toyota Camry](/images/sessions/masterclass-qa-manual/photos/qa_s6_camry.jpg)
<span class="image-caption">**Photo 7** — A 2005 Toyota Camry, the model involved in the Bookout trial. The analysis of its throttle control code became a case study on the complexity of automotive software. Source: Brad E. Williams at English Wikipedia, Wikimedia Commons, public domain</span>

- **The white-box lesson**: a function with a cyclomatic complexity above 100 has more than 100 independent paths; testing it rigorously becomes practically impossible. Complexity is itself a quality risk that must be measured and reduced.
- **The lesson of nuance**: the Toyota case remains controversial, and the jury's conclusions are not equivalent to a proven technical cause for all incidents. That is precisely why it is a good lesson: untestable code makes it impossible to answer even the question "was it the software or not?".

::: info 🧪 Reflection Exercise
Take the Zune code from section 7.1. Draw the control flow graph, calculate the cyclomatic complexity and write the minimum set of tests (values for `days` and `year`) that achieves 100% Decision Coverage. Which of the tests would have triggered the infinite loop? How would you fix the code?
:::


<InteractiveChallenge id="qa-s6-3" />
