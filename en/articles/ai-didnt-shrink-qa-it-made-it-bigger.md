---
title: "AI Didn't Shrink QA. It Made It Bigger."
description: "AI writes better code every year, but far more of it than we can verify. Discover why verification work has grown, why a test generated from the code can lock a bug in instead of catching it, and what this means for QA roles."
ogImage: "/images/articles/ai-didnt-shrink-qa-og.jpg"
---

# 🔍 AI Didn't Shrink QA. It Made It Bigger.

*(And I'm not sure that's good news for testers.)*

*Published by QualiAdept Mentorship Team • November 27, 2026 • ⏱️ 8 min read*

![AI Didn't Shrink QA. It Made It Bigger. – Verification Gap and the Oracle Problem](/images/articles/ai-didnt-shrink-qa-hero.jpg)
<span class="image-caption">Fig. 1 — AI generates code at unprecedented volume, but a passing test derived from the implementation can still hide a subtle specification bug</span>

---

*"If AI writes the code and the tests, do we still need this many testers?"*

I hear this question more and more. Juniors ask it when they wonder whether QA is still worth getting into. Managers ask it while they plan next year's budget.

I'll admit something up front: I started this article with the conclusion already decided. I work in QA and I interview people for QA, so of course I want the answer to be "yes, we still need you." So I tried to stress-test my own thesis, including with data I don't like. You'll find it in the section **Where I could be wrong**.

Here's the thesis, as precisely as I can put it: **AI has increased the amount of verification work.** Not because it writes bad code. It writes better code every year. But it writes far more than anyone can read carefully. Whether that also means more *testers* is a different question, and I won't pretend I know the answer.

---

## 📊 1. The Paradox: More Code, Same Delivery Speed

[Faros AI](https://www.faros.ai/blog/key-takeaways-from-the-dora-report-2025) analyzed telemetry from more than 10,000 developers. With AI assistants, developers completed **21% more tasks** and merged **98% more pull requests**. Organization-level delivery metrics stayed flat.

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin: 24px 0;">
  <div style="background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #38bdf8; line-height: 1.1;">+98%</div>
    <div style="font-weight: 700; margin-top: 6px;">more merged PRs</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">And <strong>+21%</strong> more tasks completed, yet org-level delivery metrics stayed flat (Faros AI, 10,000+ devs).</div>
  </div>
  <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #c084fc; line-height: 1.1;">66%</div>
    <div style="font-weight: 700; margin-top: 6px;">"almost right" frustration</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Developers' #1 AI pain point; <strong>45%</strong> say debugging AI code takes longer (Stack Overflow 2025).</div>
  </div>
  <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #fb7185; line-height: 1.1;">~38%</div>
    <div style="font-weight: 700; margin-top: 6px;">security risk rate</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Down from 44%, yet over a third of AI code-gen tasks still introduce vulnerabilities (Veracode Fall 2026).</div>
  </div>
</div>

If more code gets written but nothing ships faster, the time is going somewhere. It goes into review, testing, debugging, and *"wait, why does it do that?"*

The [DORA 2025 report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) calls AI an **amplifier**. It makes strong teams stronger and makes the problems of struggling teams more visible. Without solid control systems (strong automated testing, mature version control, fast feedback loops), more change volume means more instability.

The math is simple. A team that used to open 20 PRs a week now opens 40. If verification capacity hasn't changed, one of two things happens: each PR gets half the attention, or a queue builds up.

---

## 🐛 2. "Almost Right" Is the Most Expensive Bug

A bug that crashes the app is cheap: you see it right away and you fix it. The expensive bug looks correct, passes review, passes the existing tests, and gets the total wrong in 3% of cases.

In the [2025 Stack Overflow Developer Survey](https://www.infoworld.com/article/4031673/ai-use-among-software-developers-grows-but-trust-remains-an-issue-stack-overflow-survey.html), developers' biggest frustration with AI (**66%** of respondents) was exactly that: solutions that are *"almost right, but not quite."* **45%** said debugging AI-generated code takes them longer. In [2026](https://survey.stackoverflow.co/2026/ai/data), **83%** use at least one AI tool, and nearly half trust it only when they can verify the output. Only **6.6%** trust AI with important decisions.

Security needs verification too. In [Veracode's 2026 report](https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/), roughly **44%** of AI code-generation tasks introduced a risky vulnerability. In the [fall update](https://www.veracode.com/blog/fall-2026-genai-code-security/), that dropped to about **38%**. That's real progress, but more than a third of cases still need someone to catch the problem.

![The AI Verification Gap: Output Surges, Trust and Delivery Don't](/images/articles/verification-gap-chart-en.svg)
<span class="image-caption">Fig. 2 — Code output and PR volume surge with AI, while delivery speed stays flat and "almost right" bugs + security flaws keep verification demand high</span>

---

## 🧠 3. The Problem Isn't That AI Is Dumb. It's That AI Doesn't Know What the System Is Supposed to Do.

I could show you a generated test that only does `assertNotNull(total)`. It would be easy, and unfair: good models write better tests than that. The real problem is subtler.

The spec says: *"Orders of at least 100 get a 10% discount."* The implementation:

```java
public BigDecimal calculateTotal(Order order) {
    BigDecimal subtotal = order.items().stream()
        .map(i -> i.price().multiply(BigDecimal.valueOf(i.quantity())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    if (subtotal.compareTo(DISCOUNT_THRESHOLD) > 0) {   // bug: "at least 100" means >=
        subtotal = subtotal.multiply(new BigDecimal("0.90"));
    }
    return subtotal.setScale(2, RoundingMode.HALF_UP);
}
```

You give the class to an AI and ask for tests. You get good tests, with clear names, concrete values and even a boundary case:

```java
@Test
void appliesDiscountAboveThreshold() {
    Order order = orderOf(item("book", 3, "50.00"));   // 150.00
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("135.00");
}

@Test
void noDiscountAtExactly100() {
    Order order = orderOf(item("book", 2, "50.00"));   // 100.00
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("100.00");
}
```

> [!WARNING]
> **The test locks the bug in.** The second test is dangerous precisely because it's precise. Its expected value was derived from the code, not from the spec. It doesn't catch the bug — it locks the bug in and labels it as intended behavior, right there in the test name.

Mutation testing doesn't save you here. **[PIT](https://pitest.org/)** (the standard for Java/JVM) deliberately changes your code and checks whether your tests notice. If it turns `>` into `>=`, `noDiscountAtExactly100` fails, so the mutant is "killed" and your score looks great. The tool I would have recommended as the fix tells you the suite is solid.

The correct test starts from the spec:

```java
@Test
void appliesDiscountAtExactly100() {   // "at least 100" => 100 gets the discount
    Order order = orderOf(item("book", 2, "50.00"));
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("90.00");
}
```

> [!IMPORTANT]
> **The Oracle Problem:** How do you know what the correct result is? A model that only sees the code has no way to know. The problem doesn't go away as models get better, as long as the intent isn't written down anywhere.

![The Oracle Problem: Why a Passing Test Can Lock In a Bug](/images/articles/oracle-problem-flow-en.svg)
<span class="image-caption">Fig. 3 — Code-derived AI tests pass PIT mutation testing while locking in the bug, whereas spec-derived tests catch the bug immediately</span>

PIT is still very useful for a different problem: finding tests that check nothing. Add it as a quality gate on your critical modules:

```xml
<configuration>
  <targetClasses><param>com.shop.pricing.*</param></targetClasses>
  <mutationThreshold>70</mutationThreshold>
</configuration>
```

```bash
mvn test-compile org.pitest:pitest-maven:mutationCoverage
```

Just remember what it measures: whether your tests notice changes in the code. It doesn't measure whether your tests are right.

---

## ⚖️ 4. Where I Could Be Wrong

Here's the data that doesn't support my thesis:

- **AI is improving fast.** In Veracode's fall 2026 update, the average security pass rate rose from 56% to 62%, and the best models reach 73%. What I write about quality today may not hold a year from now.
- **AI verifies, too, not just produces.** Meta described a system ([ACH](https://arxiv.org/abs/2501.12862)) in which LLMs generate simulated faults for a specific concern, such as privacy, and then generate tests that catch them. Engineers accepted 73% of the generated tests. Google's [Big Sleep](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html) agent found a real, exploitable vulnerability in SQLite, which was fixed the same day.
- **My sources have interests.** Faros sells engineering analytics, Veracode sells security scanning, and some "testing trends" articles come from companies that sell engineering teams. I have an interest too: I'm a QA person.
- **More verification work doesn't automatically mean more QA people.** The work could be absorbed by developers working with agents, with no separate tester role. Honestly, that's the scenario that worries me.
- **The productivity paradox may be temporary.** Maybe teams are still adapting their processes, and in two years delivery really will be faster.

What's left after all that? The volume of things to verify keeps growing, and the oracle problem doesn't disappear with better models. Someone has to know what "correct" means. There's no guarantee that someone will have the title *QA Engineer*.

---

## 🧭 5. Where Verification Work Is Moving

![Where Verification Work Is Moving in the AI Era](/images/articles/verification-shift-map-en.svg)
<span class="image-caption">Fig. 4 — Five high-leverage areas where human verification work creates the most value</span>

- **Specifying intent.** Clear acceptance criteria, concrete examples, executable specifications. AI can write the tests, but it needs someone to tell it what "correct" means.
- **Risk over coverage.** The first question becomes: *what happens if this is wrong?* Code that charges customers gets serious tests. An internal settings screen gets very few.
- **Review tests like you review code.** For every generated test, ask where the expected value came from: the spec or the implementation?
- **Quality gates in CI:** mutation score, SAST, contract tests.
- **Testing the AI features themselves**, with evals, adversarial test data, and checks on an agent's trajectory, not just its final answer.

---

## 🎯 6. What I'd Tell Managers and Candidates

- **To managers:** don't cut verification capacity just because *"AI writes the tests now."* Who does the verification (a QA role, developers, agents) is an organizational decision. That someone owns it is not negotiable.
- **To candidates:** don't bet on being the person who writes tests. Anyone can do that now. As an interviewer, I look for the person who sees the test above and immediately asks: *"How do we know 100 doesn't get the discount?"*

---

## 🛠️ Your Exercise for This Week

Pick 5 AI-generated tests from your project. For each one:

1. Find out where the expected value came from: **the spec or the code?**
2. Break the code under test on purpose: change a `>` to `>=`, or return a hardcoded value.
3. Run the test. **Did it fail?**

Tell me in the comments what you found, especially if your tests held up and proved my thesis wrong.

---

## 📌 Key Takeaways

- AI has increased verification work, even as it writes better code, because it writes far more of it.
- The most dangerous generated code isn't the wrong code. It's the **"almost right"** code.
- A test generated from the implementation can lock a bug in instead of catching it, and still pass mutation testing.
- Human value is moving toward defining what "correct" means: specs, risk, review, ownership.
- More verification work doesn't guarantee more QA jobs. The role is changing, and people who don't change with it will fall behind.

---

## Conclusion

I don't think AI is bad at testing. I think it's very good at doing what it's asked, and it has no way of knowing what it *should* have been asked. **That gap is where our work still is.**

How does it look on your team: has verification work grown, shrunk, or just moved to other people? 👇

---

### Sources

1. [Faros AI — *DORA Report 2025 Key Takeaways*](https://www.faros.ai/blog/key-takeaways-from-the-dora-report-2025)
2. [Google Cloud — *Announcing the 2025 DORA Report*](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
3. [DORA — *2025 State of AI-assisted Software Development* (PDF)](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)
4. [InfoWorld — *AI use among software developers grows, but trust remains an issue (2025 Stack Overflow Survey)*](https://www.infoworld.com/article/4031673/ai-use-among-software-developers-grows-but-trust-remains-an-issue-stack-overflow-survey.html)
5. [Stack Overflow — *2026 Developer Survey Press Release (AI Trust Conditional)*](https://try.stackoverflow.co/company/press/archive/stack-overflow-annual-developer-survey-ai-trust-conditional)
6. [Stack Overflow Developer Survey 2026 — AI Data](https://survey.stackoverflow.co/2026/ai/data)
7. [Veracode — *2026 GenAI Code Security Report*](https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/)
8. [Veracode — *Fall 2026 GenAI Code Security Update*](https://www.veracode.com/blog/fall-2026-genai-code-security/)
9. [Meta — *Mutation-Guided LLM-based Test Generation at Meta* (arXiv)](https://arxiv.org/abs/2501.12862)
10. [Google Project Zero — *From Naptime to Big Sleep*](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)
11. [PIT Mutation Testing](https://pitest.org/)

<ArticleInteractions />
