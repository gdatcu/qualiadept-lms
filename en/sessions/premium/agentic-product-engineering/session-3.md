# Session 3.1 (PRO): The Full Harness Across Every Tool: Adapters, Permissions, Nested Files

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the course handout (PDF)</a>
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Practice repo (GitHub)</a>
</div>

M3-Lite gave you an 82-line `AGENTS.md`, checked on one or two tools. For one person with a single tool, that is enough for a while. A real team has five tools that each read the instructions differently, subfolders with their own rules, and real risks: a push to `main`, a test weakened so it passes, a `.env` sent in a prompt. There, a well-written rule remains a request until a tool, a CI check or a GitHub rule makes it mandatory. Session 3.1 turns the file into a **full harness**: verified adapters, permissions and a hook, nested files, an automated check for contradictions, and an owner. You work in your FacturaFlow Lite fork, on new branches, starting from the same `AGENTS.md`.

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- **map** every critical rule in `AGENTS.md` to a real barrier (instruction, permission, hook, CI, branch protection) and **name** the ring that stops it;
- **write** the adapter for Codex, Claude Code, Gemini CLI, Grok Build and GitHub Copilot and **prove** that the tool loaded it;
- **write** rules scoped to paths or file types where the tool supports them and **say** where it does not;
- **configure** allow / ask / deny and the sandbox for each tool, so that the three "Never do" levels become settings;
- **add** a deterministic hook that blocks a forbidden command and **show** that it blocks it;
- **design** a nested structure for a monorepo: what stays at the root, what moves down into packages, how precedence applies;
- **run** a drift check across `AGENTS.md`, the nested files and the adapters, locally and in CI;
- **treat** the harness as a product: owner, review, version and changelog;
- **deliver** ex-03, part 1: the harness installed on your fork, with the evidence.
:::

> 💡 Did you know? Every code block has a copy button (top-right corner). Everything you use is either a code block from the lesson or already exists in FacturaFlow Lite. The PRO session has no ZIP archive: you copy the blocks into your fork, on the lab branch.

::: info 🗺️ Where you are in Module 3 PRO
- **3.1 (here):** adapters, permissions and hooks, nested structure, the drift check, the harness as a product.
- **3.2:** full Spec-Driven Development and 5 production Skills in the `SKILL.md` format.
- **3.3:** safe MCP, mandatory harness checks in CI and the first feature delivered end to end.

**ex-03, part 1** (Chapter 8) brings the labs together: the adapters for two tools with proof of loading, the "Never" rules turned into settings and a hook, your attempts to break them, `scripts/AGENTS.md` and the drift check, red then green, in CI.
:::

::: tip 🔑 BYOK: two tools, not five
The lesson covers all five tools, so you can configure the harness for a mixed team. For the labs, **two** are enough, with your own account. The second can be a free tier or a local model: what matters is comparing how two tools load the same files and how they react to the same barriers.
:::

---

<PremiumLesson course="agentic-product-engineering" lesson="session-3" />
