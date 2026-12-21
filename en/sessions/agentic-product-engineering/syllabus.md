---
title: "Agentic Product Engineering Kit (2027 Edition)"
---

- 🧭 **Format:** 7 written modules · playbook, ready-to-use artefacts and exercises with checks · no video
- 🔓 **Free:** Module 1, Module 2 and Module 3-Lite (a free account saves your progress)
- ⭐ **PRO:** the full Module 3 and Modules 4–7, lifetime access, updates included
- 🔑 **BYOK** (*Bring Your Own Key*): you work with your own Gemini, Claude, Codex or Cursor account. The kit is not tied to one vendor.
- 🎯 **For:** QA, SDETs, developers and PMs who want to work with AI agents in a controlled way, not by luck

<CourseProgress :total="24" lang="en" />

::: info 🧪 Why this kit exists
Coding agents write fast. Without rules, tests and review, they write fast and wrong. The kit teaches you to put a “harness” around them: clear instructions, automatic checks and a way of working where you stay accountable for what reaches production.
:::

::: warning 🇷🇴 English version in preparation
The lessons are written in Romanian first. The English versions will follow; until then the module pages link to the Romanian text.
:::

---

## **📅 Kit structure**

### **🔓 Free modules**

> * **[Module 1: The Reset & Token Economics](/en/sessions/agentic-product-engineering/session-1)** <SessionBadge :challenges="['ape-s1-1','ape-s1-2','ape-s1-3','ape-s1-4','ape-s1-5','ape-s1-6','ape-s1-7','ape-s1-8']" lang="en" />
>   * The 4 stages of AI adoption (Fear → Curiosity → Experimentation → Systematization) and your self-assessment.
>   * From “billed Jira tickets” to Product Ownership: deliverables, not hours.
>   * The real economics: consumer plans vs. API budgets vs. local models, with a cost-per-task calculation.
>   * Artefacts: `career-audit-template.md` and `model-cost-calculator.md`. Exercise ex-01: the 3 tasks you hand to agents.
>
> * **[Module 2: LLM “Psychology”, Context & Enterprise Security](/en/sessions/agentic-product-engineering/session-2)** <SessionBadge :challenges="['ape-s2-1','ape-s2-2','ape-s2-3','ape-s2-4','ape-s2-5','ape-s2-6','ape-s2-7','ape-s2-8']" lang="en" />
>   * Technical intuition: tokens, the probabilistic nature of LLMs, hallucinations and why quality drops in long sessions.
>   * Context management: what compaction loses, project memory, asking questions one at a time.
>   * EU AI Act and GDPR for teams using agents: which data stays out of the cloud, prompt injection, local vs. frontier models.
>   * Artefacts: `data-privacy-routing-matrix.md` and `context-hygiene-checklist.md`. Exercise ex-02: a “poisoned” context to fix.
>
> * **[Module 3-Lite: Agentic Harness — Your First AGENTS.md](/en/sessions/agentic-product-engineering/session-3-lite)** <SessionBadge :challenges="['ape-s3l-1','ape-s3l-2','ape-s3l-3','ape-s3l-4','ape-s3l-5','ape-s3l-6','ape-s3l-7','ape-s3l-8']" lang="en" />
>   * The codebase as a “black box” wrapped in a Harness of guard agents.
>   * `AGENTS.md` as the single source of truth and how Codex, Claude Code, Gemini CLI, Cursor and Copilot read it today.
>   * What goes in the file and what does not; Spec-Driven Development in short; Skills and MCP as concepts.
>   * Artefact: a minimal `AGENTS.md`, ready for your project. Exercise ex-03-lite: check that the agent follows it.

### **⭐ PRO modules**

> * **[Module 3: The Full Agentic Harness (Model-Agnostic)](/en/sessions/premium/agentic-product-engineering/session-3)** 🔒
>   * The complete architecture: `AGENTS.md` as the single source of truth plus adapters for Claude Code, Gemini CLI, Codex, Cursor and GitHub Copilot, checked against current versions.
>   * Spec-Driven Development: from a vague business request to an executable agent spec, on the kit’s demo app.
>   * Shift-Left Knowledge: 5 production skills (test generation, DB migration, modular refactoring, API docs, debugging).
>   * Template MCP server configuration (GitHub + read-only database) and the matching safety rules.
>   * Exercise ex-03: install the Harness on the demo app and ship the first feature end to end from the spec, with automatic checks.
>
> * **[Module 4: Quality Control at 5x Speed — Adversarial Review & PR Risk Classifier](/en/sessions/premium/agentic-product-engineering/session-4)** 🔒
>   * What still holds from Clean Code (modularity, cohesion, decoupling, SRP, CQRS) when agents write the code.
>   * Adversarial agents: one agent “attacks” another agent’s code (security, edge cases, performance) before human review.
>   * A two-layer PR Risk Classifier: deterministic rules (no API key) plus an optional LLM layer with your key; Low / Mid / High risk.
>   * Keeping the mental model: auto-generated Mermaid diagrams and a weekly cognitive log.
>   * Artefacts: the `pr-risk-classifier.yml` GitHub Actions workflow and the `adversarial-review` skill. Exercise ex-04: a deliberately vulnerable PR, blocked automatically.
>
> * **[Module 5: Vibe Fixing, Sandboxes for Non-Technical Teams & Ground-Level Migrations](/en/sessions/premium/agentic-product-engineering/session-5)** 🔒
>   * The Vibe Fixing protocol: take over a prototype generated by a PM or founder and bring it to production standard (logging, error handling, auth, tests).
>   * A “concrete-walled” workspace for Business/PM: an isolated sandbox for prototyping that cannot touch the core.
>   * The “Vertical Spike” method: migrate a legacy system by hand-polishing one vertical feature, then use it as the template for agents.
>   * Artefacts: `vibe-to-prod-audit-checklist.md`, `safe-prototyping-workspace/`, `vertical-spike-migration-guide.md`.
>   * Exercise ex-05: a “vibe-coded” mini-app with planted problems, brought to production standard.
>
> * **[Module 6: The Pod of 3, Coherence Engineering & Human Skills](/en/sessions/premium/agentic-product-engineering/session-6)** 🔒
>   * How the Pod of 3 works: Business/PM + Product Engineer + Coherence Engineer.
>   * Coherence Engineering (the new QA): product pruning so the product does not fragment when features ship five times faster.
>   * Proactive prototyping: talk to stakeholders directly, validate a 15-minute prototype and bring the solution.
>   * Negotiating on an Impact Case Study rather than seniority.
>   * Artefacts: `stakeholder-discovery-script.md`, `product-pruning-audit.md`, `impact-brag-doc-template.md`. Exercise ex-06.
>
> * **[Module 7: 10x Learning, System Design & the “First 500 RON” Challenge](/en/sessions/premium/agentic-product-engineering/session-7)** 🔒
>   * The “Daily Mini-Lab (max 200 lines)” method: AI as a System Design mentor in 15-minute daily sessions.
>   * The 30/70 rule in the software market: where a micro-product can get in and where it cannot.
>   * White-collar arbitrage: automating workflows in non-tech industries (notaries, accounting, legal, clinics).
>   * Artefacts: `daily-200-line-lab-prompt.md`, `micro-product-validation-sheet.md`, `white-collar-automation-blueprints.md`.
>   * Final project, your choice: Employee track (Harness + Risk Classifier at work or in a portfolio) or Entrepreneur track (“First 500 RON”).

---

## **🔑 How PRO access works**

1. Buy the kit from the QualiAdept shop on Buy Me a Coffee.
2. Sign in on qualiadept.eu with **the same e-mail address** you used to pay.
3. The PRO modules unlock automatically. No need to wait for a confirmation e-mail from me.

::: tip 💬 Bought it and it does not open?
Most often the payment e-mail differs from the one you sign in with. Write to me from the address used to pay and I will fix it by hand.
:::

## **⚖️ What this kit is not**

- It is not a video course and has no live sessions.
- It does not promise income or a job. It teaches a way of working that you apply.
- The EU AI Act and GDPR chapters explain the rules for technical teams. They are not legal advice.
