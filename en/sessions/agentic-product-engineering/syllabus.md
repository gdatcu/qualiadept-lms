---
title: "Agentic Product Engineering Kit (2027 Edition)"
description: "A written, model-agnostic kit for working with AI coding agents under control: token economics, context and security (EU AI Act / GDPR), AGENTS.md and the Agentic Harness, PR Risk Classifier, Coherence Engineering. 3 free sessions + the PRO modules."
---

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/agentic-product-engineering/syllabus-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download the syllabus (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>FacturaFlow Lite practice repo (GitHub)</a>
</div>

- 🧭 **Format:** 7 written modules · theory, guided labs on a real repo, exercises with checks · no video
- 🎯 **Level:** Intermediate · for QA, SDETs, developers and PMs who already work with code
- ⏱️ **Duration:** 3 free sessions (~3–4 hours each, labs included) + 5 PRO modules
- 🔓 **Free:** Sessions 1, 2 and 3 (Modules 1, 2 and 3-Lite). A free account saves your progress.
- ⭐ **PRO:** the full Module 3 and Modules 4–7, lifetime access, updates included
- 🔑 **BYOK** (*Bring Your Own Key*): you work with your own tool and key (Claude Code, Codex, Gemini CLI, Grok Build — formerly Cursor —, GitHub Copilot or a local model). The kit is not tied to a single vendor.

<CourseProgress :total="30" lang="en" />

## **🎯 Program Objectives**

Coding agents write fast. Without rules, tests and review, they write fast and wrong. The kit teaches you to put an **Agentic Harness** around them: clear instructions, automatic checks, permissions and a way of working in which you stay accountable for what reaches production.

By the end of the kit you will be able to:
- calculate the **real cost per task** of an agent and pick the right model, instead of “the best model” for everything;
- explain why an LLM gets things wrong (hallucinations, *lost in the middle*, *context rot*) and work with **context hygiene**;
- decide which data may reach a cloud model under **GDPR** and the **EU AI Act**, and defend against **prompt injection** and secret leaks;
- write an **`AGENTS.md`** as the single source of truth for any tool and check that the agent actually follows it;
- build a **PR Risk Classifier** and an **Adversarial Review** flow that automatically blocks risky changes (PRO);
- take a “vibe-coded” prototype to production standard and work in a **Pod of 3** with Business and Coherence Engineering (PRO).

All labs use the same project: **[FacturaFlow Lite](https://github.com/gdatcu/qualiadept-agentic-lab)**, a mini invoicing API in TypeScript (Node 24, zero dependencies), with planted bugs, fake data and secrets, measurement scripts and CI.

---

## **📅 Curriculum Structure (Syllabus)**

### **🔓 Free sessions**

> * **[Session 1 — Module 1: The Reset & Token Economics](/en/sessions/agentic-product-engineering/session-1)** <SessionBadge :challenges="['ape-s1-1','ape-s1-2','ape-s1-3','ape-s1-4','ape-s1-5','ape-s1-6','ape-s1-7','ape-s1-8','ape-s1-9','ape-s1-10']" lang="en" />
>   * The 4 stages of AI adoption (Fear → Curiosity → Experimentation → Systematization) and your self-assessment.
>   * From “billed Jira tickets” to Product Ownership: deliverables, not hours.
>   * What a token is, how it is billed and what a task costs: subscriptions vs. API vs. local models.
>   * *Labs:* tokens in Romanian vs. English, the cost of 3 real tasks, the same bug fixed with two models, a 5-day token log.
>   * *Artefacts:* `career-audit-template.md`, `model-cost-calculator`, cheatsheet. *Exercise ex-01:* an audit of your own workflow.
>
> * **[Session 2 — Module 2: LLM “Psychology”, Context & Enterprise Security](/en/sessions/agentic-product-engineering/session-2)** <SessionBadge :challenges="['ape-s2-1','ape-s2-2','ape-s2-3','ape-s2-4','ape-s2-5','ape-s2-6','ape-s2-7','ape-s2-8','ape-s2-9','ape-s2-10']" lang="en" />
>   * Next-token prediction, temperature, code hallucinations and *slopsquatting*.
>   * *Lost in the middle*, *context rot*, context compaction and the reset protocol.
>   * GDPR and the EU AI Act for engineers, prompt injection, secrets in code and transcripts, local vs. frontier models.
>   * *Labs:* lost in the middle live, prompt injection in a sandbox, the secret hunt, data classification.
>   * *Artefacts:* `data-privacy-routing-matrix.md`, `context-hygiene-checklist.md`, cheatsheet. *Exercise ex-02:* cleaning up a “poisoned” context.
>
> * **[Session 3 — Module 3-Lite: Agentic Harness — Your First AGENTS.md](/en/sessions/agentic-product-engineering/session-3-lite)** <SessionBadge :challenges="['ape-s3l-1','ape-s3l-2','ape-s3l-3','ape-s3l-4','ape-s3l-5','ape-s3l-6','ape-s3l-7','ape-s3l-8','ape-s3l-9','ape-s3l-10']" lang="en" />
>   * The codebase as a “black box” and the 4 rings of the harness.
>   * `AGENTS.md` as the single source of truth and how Codex, Claude Code, Gemini CLI, Grok Build and GitHub Copilot read it today.
>   * What goes in the file and what does not; Spec-Driven Development; Skills and MCP as concepts.
>   * *Labs:* AGENTS.md + the obedience test, the CSV export built from a specification, the same bug with and without AGENTS.md.
>   * *Artefacts:* `AGENTS.template.md`, two filled-in examples, checklist, cheatsheet. *Exercise ex-03-lite:* check that the agent follows the file.

### **⭐ PRO modules**

> * **[Full Module 3: The Model-Agnostic Agentic Harness](/en/sessions/premium/agentic-product-engineering/session-3)** 🔒 · 3 sessions
>   * *Session 3.1 (available):* the full harness across every tool: adapters for Codex, Claude Code, Gemini CLI, Grok Build and GitHub Copilot, checked against current versions; permissions and a hook that turn the "Never do" rules into barriers; the nested layout for a monorepo; an automatic drift check in CI.
>   * *[Session 3.2](/en/sessions/premium/agentic-product-engineering/session-3-2) (available):* complete Spec-Driven Development, from a vague business request to an executable spec on FacturaFlow Lite, and 5 production skills (test generation, data migration, modular refactoring, API docs, debugging).
>   * *Session 3.3 (in preparation):* a safe MCP configuration (GitHub + read-only database) and the matching safety rules.
>   * *Exercise ex-03*, in three parts: install the Harness (3.1), write the spec, the failing tests and the skills (3.2), then ship the first feature end to end from the spec, with automatic checks (3.3).
>
> * **[Module 4: Quality Control at 5x Speed — Adversarial Review & PR Risk Classifier](/en/sessions/premium/agentic-product-engineering/session-4)** 🔒
>   * What still holds from Clean Code (modularity, cohesion, SRP, CQRS) when agents write the code.
>   * Adversarial Agents: one agent “attacks” the code written by another agent before human review.
>   * A two-layer PR Risk Classifier: deterministic rules + an optional LLM layer; Low / Mid / High Risk.
>   * *Artefacts:* `pr-risk-classifier.yml`, the `adversarial-review` skill. *Exercise ex-04:* a vulnerable PR, blocked automatically.
>
> * **[Module 5: Vibe Fixing, Sandboxes for Non-Technical Teams & Ground-Level Migrations](/en/sessions/premium/agentic-product-engineering/session-5)** 🔒
>   * The Vibe Fixing protocol: a prototype generated by a PM or founder, brought to production standard.
>   * An isolated sandbox for Business/PM and the “Vertical Spike” method for migrating legacy systems.
>   * *Exercise ex-05:* a “vibe-coded” mini-app with planted problems, brought to production standard.
>
> * **[Module 6: The Pod of 3, Coherence Engineering & Human Skills](/en/sessions/premium/agentic-product-engineering/session-6)** 🔒
>   * The Pod of 3: Business/PM + Product Engineer + Coherence Engineer; product pruning; proactive prototyping.
>   * *Artefacts:* `stakeholder-discovery-script.md`, `product-pruning-audit.md`, `impact-brag-doc-template.md`. *Exercise ex-06.*
>
> * **[Module 7: 10x Learning, System Design & the “First 500 RON” Challenge](/en/sessions/premium/agentic-product-engineering/session-7)** 🔒
>   * A daily Mini-Lab (max 200 lines) with AI as a System Design mentor; the 30/70 rule; automation for non-tech industries.
>   * Final project, your choice: Employee track or Entrepreneur track (“First 500 RON”).

---

## **🏆 Final Learner Deliverables (GitHub Portfolio)**

- Your fork of **FacturaFlow Lite** with the 4 bugs fixed, the tests passing and the CSV export built from the spec.
- A working **`AGENTS.md`** for your project, with proof of the “obedience test” in at least two tools.
- The **workflow audit** (ex-01) with your monthly token budget and the first 3 delegated tasks.
- The **data routing matrix** filled in for your team and a cleaned-up project context (ex-02).
- *PRO:* the PR Risk Classifier in GitHub Actions, the Adversarial Review report and the final project.

---

## **🔑 How PRO access works**

<div class="qa-play-hide">

1. Buy the kit from the QualiAdept shop on Buy Me a Coffee.
2. Sign in on qualiadept.eu with **the same e-mail address** you used to pay.
3. The PRO modules unlock automatically. No need to wait for a confirmation e-mail from me.

::: tip 💬 Bought it and it does not open?
Most often the payment e-mail differs from the one you sign in with. Write to me from the address used to pay and I will fix it by hand.
:::

</div>
<div class="qa-play-only">

PRO sessions open for accounts with PRO access. Already have access? Sign in with your e-mail address and open the first PRO session.

</div>

## **⚖️ What this kit is not**

- It is not a video course and has no live sessions.
- It does not promise earnings or a job. It teaches you a way of working that you apply yourself.
- The chapters on the EU AI Act and GDPR explain the rules in terms technical teams understand. They are not legal advice.
