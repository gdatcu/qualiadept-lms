# Session 3.2 (PRO): Full Spec-Driven Development and 5 Production Skills

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the course handout (PDF)</a>
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-2-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Practice repo (GitHub)</a>
</div>

After Session 3.1, the FacturaFlow Lite fork has a full harness: adapters, permissions and the `agent-guard` hook, nested files in `tests/` and `scripts/`, and the `harness-check` drift check in CI. The harness answers **"what is the agent allowed to do?"**; Session 3.2 answers **"what exactly must it do now?"** and **"how does it repeat a procedure the same way every sprint?"**.

The first half is **full Spec-Driven Development**, starting from what a QA usually receives: one sentence from the PM in chat, *"We want to be able to cancel an invoice"*. You run discovery, find out what the law says about reversals, write the executable spec with criteria `AC-1`, `AC-2`, … and, after review, turn it into **red tests, before the code**, with the criterion → test link checked by a new script, `spec-trace`.

The second half is about **skills**: the open `SKILL.md` format, where each tool finds it, the security risk, and the check with the second new script, `skill-check`. You build and test five production skills.

One thing does not happen here: **implementing the reversal**. The code in `src/storno.ts` comes in Session 3.3. On `main` CI stays green, and `AGENTS.md` forbids `todo` or `skip` added to make a run pass, so the red tests live on the `ex-03/storno-red` branch.

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- **run** discovery on a vague request, with Example Mapping and with the agent as a partner that asks questions;
- **write** a complete executable spec, with Given / When / Then criteria with `AC-n` IDs and a table of examples;
- **review** a spec before it is "approved";
- **turn** acceptance criteria into red tests before the code and automatically **check** AC → test traceability with `spec-trace`, locally and in CI;
- **write** a skill in the open `SKILL.md` format, with progressive disclosure;
- **say** where each of the five tools loads skills from and **keep** a single source in `.agents/skills/`, checked with `skill-check`;
- **build** the five production skills: `test-from-spec`, `data-migration`, `modular-refactor`, `api-docs` and `debug-bug`;
- **test** a skill: triggering, reference (golden) output, two tools;
- **deliver** ex-03, part 2: the approved, traceable storno spec, the five skills checked in CI, BUG-3 fixed with `debug-bug` and the completed report.
:::

> 💡 Did you know? The PRO session has no ZIP archive: the spec, the tests and the skills appear in full in the lesson, and you copy them with the button in the corner of the block, into your fork, on the lab branch.

::: info 🗺️ Where you are in Module 3 PRO
- **3.1 (published):** the full harness across every tool.
- **3.2 (here):** full SDD on the reversal request and five `SKILL.md` skills, with `spec-trace` and `skill-check` in CI.
- **3.3:** safe MCP, mandatory checks in CI and the reversal implemented from the spec approved here.

**ex-03, part 2** (Chapter 8) continues the same fork, the same PR and the same report, `docs/ex-03-report.md`.
:::

::: tip 🔑 BYOK: two tools, as in 3.1
For discovery and the spec, **any** tool with a no-write mode is enough; all five have one (2.4). For skills you need **two** tools, with your own account, because a skill is tested on at least two (6.7); the second can be free or a local model.
:::

---

<PremiumLesson course="agentic-product-engineering" lesson="session-3-2" />
