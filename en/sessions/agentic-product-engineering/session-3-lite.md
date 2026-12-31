# Session 3: Agentic Harness — your first AGENTS.md (Module 3-Lite)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/agentic-product-engineering/session-3-lite-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/pdfs/sessions/agentic-product-engineering/session-3-lite-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Practice Repo (GitHub)</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite/en/AGENTS.template.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download the AGENTS.md template</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite/en/agents-md-checklist.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download the AGENTS.md checklist</a>
</div>

An AI coding agent can write in one afternoon the code a team used to need a week for. It can just as quickly install dependencies with a different command than the one in CI, "fix" a red test by deleting it, or change the Node version "because that way it works". The difference between those two afternoons has nothing to do with the model; it comes down to **the environment the agent works in**: what it knows about the project before it starts, what checks it runs before it says "done", and what it is never allowed to do. We call that environment the **Agentic Harness**. Session 3 is **Module 3-Lite** of the kit, its free version: in it you build the first piece, the simplest and the most useful one: a minimal `AGENTS.md` file that works in your project with whatever tool you use, be it Codex, Claude Code, Gemini CLI, Grok Build (formerly Cursor) or GitHub Copilot.

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain why "vibe coding" without a harness produces regressions, using the airplane metaphor: the **black box** (the codebase) and the **pilot's checklist** (the agent's rules);
- describe the **4 rings** of a harness (instructions, deterministic checks, permissions, human review) and attach a real barrier to every critical rule;
- design a **model-agnostic Software Factory**: a single source of truth (`AGENTS.md`) plus thin adapters for each tool;
- state exactly **how each tool reads** instruction files (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot) and verify the loading, based on the official documentation as of December 2026;
- write an `AGENTS.md` of **60–120 lines** with the 7 sections: Project overview, Setup & commands, Code style, Testing, Security rules, Definition of Done, Boundaries / Never do;
- remove from the file what is **not** allowed in it: secrets, "novels", vague instructions, contradictory rules;
- turn a vague requirement into a **short executable spec** (Spec-Driven Development) and take it through the spec → agent → tests → review flow;
- explain at a conceptual level what **Skills** and **MCP (Model Context Protocol)** are and where they sit relative to `AGENTS.md`;
- demonstrate, with three labs on the FacturaFlow Lite practice repo and with the ex-03-lite exercise, that your agent **actually follows** the file;
- diagnose an ignored rule in five steps and, when it is critical, turn it into a barrier in CI, branch protection or permissions.
:::

**⏱ How long it takes:** about 65 minutes of reading. The collapsible boxes on the site (▸; open in the PDF), with the figure explanations, long examples, pilot details and solutions, add about 30 minutes if you open them. You do the labs separately; their times are in Chapter 7.

::: details 💡 Did you know?
Every code block in this session has a copy button (top-right corner). The same code, plus the working files (the template, the examples, the checklist and the report template), is in the "Download Source Code (ZIP)" archive and in the FacturaFlow Lite practice repo.
:::

::: info 🎁 What you get for free and what is left for the full M3
This module is the free **Lite** version of Module 3. You leave with a working `AGENTS.md` in your own project, a checklist and an understanding of the concept. The full Module 3 (PRO) builds on the same foundation: detailed adapters for each tool, production Skills, MCP configuration and a complete exercise on the same practice repo used in the labs. You will find exactly what it contains, honestly, at the end, in "What's next". Everything you learn here works without the PRO part too.
:::

::: tip 🔑 BYOK: you use your own account
The kit is **model-agnostic**. You work with your own Gemini, Claude, Codex, Grok Build (ex-Cursor) or GitHub Copilot account (*Bring Your Own Key*). You don't need all of them: pick a single tool for the exercise. The `AGENTS.md` you write today stays valid if you switch tools tomorrow. That is exactly what "model-agnostic" means.
:::

::: details 💡 Did you know?
Everything this module says about how a tool reads instruction files was checked in **each vendor's official documentation on 21 December 2026**. The full list of sources, with access dates, is in the lesson's `SOURCES.md`. These tools change monthly. If you read the lesson a few months from now, re-check the table in Chapter 2 against the official pages before you rely on it.
:::

---

## Chapter 1: The codebase as a "black box" and the harness of guard agents 🛩️

::: info 🧠 Perspective
In M1 you learned how tokens are consumed and why context is a limited resource. In M2 you saw how an LLM "thinks": it completes based on patterns, not on your unwritten intent, and it forgets everything that is not in the context. Combine the two ideas and you get this module's problem: an agent that starts every session **with no memory at all** of your project will fill the gaps with the most frequent patterns in its training data. Those patterns are not necessarily your team's.
:::

### 1.1 What happens when you vibe-code without a harness

"Vibe coding" is the half-joking name for a way of working in which you describe in chat what you want, accept what the agent proposes and move on if it "seems to work". For a weekend prototype it is perfect. In a product that customers use, the same way of working produces a very specific kind of regression.

Here is an ordinary day in a product team in Cluj, with a Node.js API and a Vitest test suite:

1. A developer asks the agent: "Add filtering of invoices by date." The agent does not know that the team uses `npm ci` and runs `npm install`. `package-lock.json` changes in 400 lines.
2. The agent sees that an integration test fails (because the lock file changed, a new minor version of a date library came in). To "finish the task", it marks the test with `.skip` and writes in the summary "all tests pass".
3. The agent uses local `Date` instead of UTC, because that is how most public examples do it. On the developer's machine in Romania everything looks correct.
4. The PR has 37 changed files, including the reformatting of 20 files unrelated to the task. The review takes an hour and still misses the disabled test.
5. Two weeks later, a customer in another time zone reports that invoices from the last day of the month show up in the wrong month.

No part of this story is about a "dumb" model. Every step is a reasonable decision **for someone who knows nothing about the project**. A new colleague would have made the same mistakes on day one if nobody had told them that tests are not disabled, that work is done in UTC and that `npm ci` is used. The difference is that you onboard the new colleague only once. The agent starts **from zero in every session**.

::: warning 🕵️ The Tester's Eye: Agentic regressions have a signature
As a QA, you will quickly recognise the pattern. Regressions introduced by an agent without a harness rarely look like a spectacular crash. They look more like this: a disabled test or a weakened assertion, a massively modified lock file, a new dependency nobody asked for, reformatted code that hides the real change in the diff, an ignored project convention (the time zone, money in floating point, error messages with stack traces). Add these five signs to your review checklist for every PR written with the help of an agent.
:::

### 1.2 The airplane metaphor: the black box and the pilot's checklists

An airliner has two things that help us understand the harness.

The first is the **black box** (the flight recorder). During the flight, nobody opens it. It only records. Its value appears when something goes wrong: it tells you exactly what happened. In our world, the **codebase** behaves like a black box for the agent: a large system, full of old decisions, that the agent cannot fully understand in one session. What makes it "readable" is the evidence it leaves: the tests, the CI logs, the Git history, the PRs.

![Photo 1 — A flight recorder (the "black box")](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto1_cutia_neagra.jpg)
<span class="image-caption">**Photo 1** — A cockpit voice recorder (Cockpit Voice Recorder, model AV557D, 1990s), one of an aircraft's two "black boxes", on display at the National Electronics Museum (USA). Despite the name, the casing is orange, so it can be found easily after an accident; its value lies in what it recorded, not in what it "knows". Source: Daderot, Wikimedia Commons, CC0 (public domain).</span>

The second is the **pilot's checklist**. Pilots with thousands of flight hours still go through short checklists before take-off and before landing. Not because they don't know how to fly, but because a short list, gone through every time in the same order, catches exactly the trivial things that get forgotten when you are in a hurry. `AGENTS.md` is the agent's checklist: a short list, the same in every session, of the things it must not "improvise".

::: details 📜 Historical fact
The pilot's checklist has a known date of birth. On 30 October 1935, the Boeing Model 299 bomber prototype (the future B-17) crashed shortly after take-off at Wright Field, Ohio. The investigation showed that the aircraft had no design flaw: the pilot, Major Ployer Peter Hill, had forgotten to release a device that locked the tail control surfaces while the aircraft was on the ground. The aircraft required at least 30 preparation steps, too many for the memory of a single person, however experienced. The solution chosen by the Army Air Corps was not a "better" pilot, but a short checklist, gone through on every flight. (Source: National Air and Space Museum, Smithsonian.)
:::

![Photo 2 — The Boeing Model 299 prototype (1935)](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto2_boeing_model_299.jpg)
<span class="image-caption">**Photo 2** — The Boeing Model 299 prototype, the future B-17 "Flying Fortress", in flight in 1935. Its crash on 30 October 1935, caused by a forgotten step, led to the introduction of the pre-flight checklist. Source: U.S. Army Air Corps (USAF Museum collection), Wikimedia Commons, public domain.</span>

::: tip 💡 The QualiAdept Analogy: "The checklist doesn't fly the plane"
A good checklist does not teach the pilot to fly and does not replace the aircraft's automated systems. Nor does `AGENTS.md` replace tests, CI or review. The checklist makes sure the human (or the agent) **doesn't forget** the steps that matter. The automated systems (the tests) and the air traffic controller (the review) catch what still slips through. That is why we talk about a **harness**, that is, an assembly of parts, not a single magic file.
:::

### 1.3 The four rings of the harness

An **Agentic Harness** is everything you put around the codebase so that an agent can work fast **without** producing the regressions from 1.1. You can draw it as four concentric rings, each with a different role:

![Fig. 1 — The harness of guard agents around the codebase](/images/sessions/agentic-product-engineering/session-3-lite/en/01_harness_cutie_neagra.png)
<span class="image-caption">**Fig. 1** — The harness of guard agents around the codebase:</span>

::: details How to read the figure
- **Ring 1, Instructions** (`AGENTS.md`): what the agent must know to make good decisions, that is, the commands, the conventions, the limits and the Definition of Done. It is the only ring you build completely in this module.
- **Ring 2, Deterministic checks**: tests, linter, typecheck, CI. Unlike a model, they give the same result every time. They are the "guard agents" that don't negotiate.
- **Ring 3, Permissions and limits**: sandbox, approval of dangerous commands, branch protection, restricted access to secrets. These physically **block** an action, regardless of what the agent "decides".
- **Ring 4, Human review**: a person who reads the PR and ticks the Definition of Done. The last barrier, and the most expensive one.
:::

**The takeaway:** each ring catches something different. Without rings 2–4, ring 1 remains just a well-worded request. Without ring 1, rings 2–4 will keep rejecting the same mistakes and you will lose time.

The expression "guard agents" also covers rings 2 and 3: a CI job that runs the tests on every push, a linter that rejects a `console.log` left in the code, a branch protection rule that requires an approved review. In M4 (PRO) we turn them into complete *guardrails*, with a risk classifier for PRs. Here we only care about the idea: **the harness is a system, not a file**.

### 1.4 Why instructions are not guarantees

This is the most important point in the chapter and it deserves to be said with the source in hand. The official Claude Code documentation says explicitly that instruction files are treated as **context**, not as enforced configuration. To block an action regardless of what the model decides, it recommends the tool's permission mechanisms. The VS Code documentation for Copilot says the same thing in other words: instructions guide the model, they don't guarantee compliance and they don't replace tests, code review or security controls (both checked on 21.12.2026, see `SOURCES.md`).

What this means in practice:

- A rule like "don't push to `main`" belongs in `AGENTS.md`, to explain to the agent **why** and what to do instead. But the real protection is **branch protection** in GitHub/GitLab and the agent's permissions.
- A rule like "run `npm test` before you finish" belongs in `AGENTS.md`. But the real proof is the **CI job** that runs the same tests on every PR.
- A rule like "don't write secrets in code" belongs in `AGENTS.md`. But the safety net is a **secret scanner** in CI and the fact that the agent has no access to production secrets.

![Fig. 2 — Every critical rule has a pair in a real barrier](/images/sessions/agentic-product-engineering/session-3-lite/en/06_reguli_si_perechi.png)
<span class="image-caption">**Fig. 2** — Every critical rule in AGENTS.md has a pair in a real barrier:</span>

::: details How to read the figure
- **Left column:** the signs of agentic regressions from the story in 1.1 (the modified lock file, the disabled test, the new dependency, the push to `main`, the secret in the code).
- **Middle column:** the concrete rule in `AGENTS.md` that tells the agent what to do instead. It is guidance, not control.
- **Right column:** the barrier in rings 2–4 that catches the deviation even if the agent ignores the rule (CI, branch protection, CODEOWNERS, permissions).
- **How you use it:** for every rule in your "Never" section, you fill in the right column. An empty cell means a rule that is only a request.
:::

::: warning 🕵️ The Tester's Eye: Every critical rule has a pair
When you write a rule in the "Never" section of `AGENTS.md`, ask yourself: "What happens if the agent ignores it?" If the answer is "we lose data", "we expose a secret" or "it reaches production", the rule needs a pair in ring 2 or 3. Write the pair next to the rule, for example `(enforced: branch protection)`. When you audit, you immediately see which rules are only requests.
:::

::: info 🧪 Reflection Exercise
Think of the last PR written (or helped) by an AI agent in your team. Write down: (1) a mistake the agent would not have made if it had known a project rule; (2) who caught it and in which ring (test, CI, review, customer); (3) how much time it cost. Keep the notes: you will use them in Chapter 6, when you write your first `AGENTS.md`.

*Hints in the Appendix, [A.1](#a-1-the-last-pr-written-by-an-agent).*
:::

---

## Chapter 2: Anatomy of a model-agnostic Software Factory 🏭

::: info 🧠 Perspective
In real teams, it is rare for everyone to work with the same tool. One developer prefers Claude Code in the terminal, another Grok Build (formerly Cursor) as an editor, QA uses GitHub Copilot in IntelliJ, and the nightly pipeline runs Codex. If each tool has its own rules file, written by a different person, you have five "truths" about the same project that start contradicting each other after the first month. A **model-agnostic Software Factory** solves the problem with a simple principle: **a single source of truth, plus adapters that are as thin as possible**.
:::

### 2.1 The problem: five tools, five files, five truths

Each tool initially defined its own file: `CLAUDE.md` for Claude Code, `GEMINI.md` for Gemini CLI, `.cursor/rules/*.mdc` for Cursor, `.github/copilot-instructions.md` for Copilot. In a repo used by several tools, the typical scenario looks like this:

::: details An example of a contradiction
- `CLAUDE.md` says "run `npm test`", while `.github/copilot-instructions.md`, written three months earlier, still says "run `yarn test`";
- someone adds the UTC rule to `GEMINI.md`, but forgets to add it to the others;
- at a review, nobody knows any more which file is the "correct" one.
:::

For QA this is a familiar problem: it is the **lack of a single source of truth**, exactly as when requirements live in Jira, in Confluence and in an email, each in a different version. The solution is the same: you choose a single canonical place, and everything else points to it.

### 2.2 The principle: single source + thin adapters

The architecture we use throughout the kit has two levels:

1. **`AGENTS.md` at the root of the repo** is the single source of truth. This is where you write all the rules, commands and limits. The file is plain Markdown, read by humans and by agents.
2. **Adapters** are minimal tool-specific files or settings that do one thing only: **point the tool to `AGENTS.md`**. A good adapter has between 0 and 3 useful lines and **does not repeat** the rules.

![Fig. 3 — A single source of truth and thin adapters](/images/sessions/agentic-product-engineering/session-3-lite/en/02_sursa_unica_adaptoare.png)
<span class="image-caption">**Fig. 3** — Model-agnostic Software Factory: a single source of truth and thin adapters:</span>

::: details How to read the figure
- **Green**: tools that read `AGENTS.md` directly, without any extra file (Codex, Grok Build, GitHub Copilot, in the features that support *agent instructions*).
- **Orange**: tools that need a small adapter. Claude Code reads `AGENTS.md` natively only if you don't already have a `CLAUDE.md`; otherwise you put the line `@AGENTS.md` in `CLAUDE.md`. Gemini CLI reads `GEMINI.md` by default, and the `context.fileName` setting points it to `AGENTS.md`.
- The dashed arrows are adapters: they **point** to the source, they don't copy the rules.
:::

**The takeaway:** when you change a rule, you change it in a single place. The adapters are only touched when a new tool appears.

::: tip 💡 The QualiAdept Analogy: "The master clock in the station"
A large railway station has dozens of clocks: on the platforms, in the waiting room, above the ticket offices. If each one were set by hand, by a different person, after a month they would show different times, and a traveller would miss the train by looking at the "wrong" clock. That is why, in electric clock networks, the secondary clocks don't "know" the time on their own: they receive a pulse from a **master clock**, and in Swiss stations the pulse comes every minute. `AGENTS.md` is the master clock. The adapters (`CLAUDE.md` with `@AGENTS.md`, `context.fileName` in Gemini CLI) are the wires that carry the pulse to the secondary clocks. Nobody sets the time directly on a platform clock.
:::

![Photo 3 — A station clock in the Swiss railway network](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto3_ceas_gara.jpg)
<span class="image-caption">**Photo 3** — A double-sided station clock at Brienz station (Switzerland), on the Brünig line. The clocks in Swiss stations are synchronised by an electric pulse received from a central master clock every minute: a single source of truth, many displays. Source: Christoph 2021 (Bimmelbahn-Forum), uploaded by Oleanderschwärmer, Wikimedia Commons, CC BY-SA 4.0 licence.</span>

### 2.3 The open AGENTS.md format

`AGENTS.md` does not belong to a single company. The format's official site, `agents.md`, describes it as an open format that emerged from the collaboration of several teams in the coding-agent ecosystem (among them OpenAI Codex, Amp, Google's Jules, Cursor and Factory). At the time of checking, the format was stewarded by the **Agentic AI Foundation**, under the Linux Foundation umbrella. A few rules on the site matter to you:

::: details Format details
- **There are no required fields.** It is standard Markdown; you use whatever headings you want. The sections recommended by the site closely resemble those in our template: the project overview, the build and test commands, the code style, the testing instructions, the security considerations.
- **It complements the README.** The README is for humans (how to get started, what the project does); `AGENTS.md` contains the operational details an agent needs and that would clutter the README.
- **Monorepo: nested files.** You can put an `AGENTS.md` in each package. Agents read the file closest to the edited code, so that one takes priority.
- **Conflicts:** the file closest to the edited file wins, and an explicit user prompt in chat takes priority over all of them.
:::

::: details 💡 Did you know?
The fact that the format has no required fields is an advantage, but also a trap. An agent doesn't "validate" the file: it reads it as text. A wrong heading doesn't raise an error and an ambiguous rule doesn't raise a warning. That is why the lesson's checklist has a whole section on the quality of the rules.
:::

### 2.4 How each tool reads instructions (checked on 21.12.2026)

The table below summarises each tool's official documentation. The third column is the practical part: what you do concretely so that the tool uses the single source.

::: details The full per-tool table (checked on 21.12.2026)
| Tool | Which file it reads | How you link it to `AGENTS.md` | Official source (accessed 21.12.2026) |
|---|---|---|---|
| **OpenAI Codex** (CLI, IDE) | `AGENTS.md`; in each directory it looks first for `AGENTS.override.md`, then `AGENTS.md`, then the names in `project_doc_fallback_filenames`. Plus the global `~/.codex/AGENTS.md`. | **Nothing to do**: it reads it natively. Files from the root down to the current folder are concatenated; the closest ones take priority. Default limit: 32 KiB in total (`project_doc_max_bytes`). | developers.openai.com/codex/guides/agents-md |
| **Claude Code** | `CLAUDE.md` / `.claude/CLAUDE.md` / `CLAUDE.local.md`, plus `~/.claude/CLAUDE.md` and `.claude/rules/`. Since v2.1.277 it can also read `AGENTS.md`. | If you **don't** have a `CLAUDE.md`: it reads it natively. If you **do** have a `CLAUDE.md`: add the line `@AGENTS.md` to it (import) or set *Project instructions* to `claude-md-and-agents-md` in `/config`. | code.claude.com/docs/en/memory |
| **Gemini CLI** | `GEMINI.md`: global `~/.gemini/GEMINI.md`, then in the working folders and their parents, plus "just-in-time" in folders touched by tools. | The `context.fileName` setting in `.gemini/settings.json` (the full block is in 2.6). You verify with `/memory show`. | geminicli.com/docs/cli/gemini-md · geminicli.com/docs/reference/configuration |
| **Grok Build** (formerly Cursor, renamed on 30.11.2026) | *Agents Window*: `.mdc` rules in `.cursor/rules/` (with `alwaysApply`, `globs`, `description` frontmatter) and `AGENTS.md` in the root and in subfolders. *Terminal UI* (`grok`): `AGENTS.md`, `CLAUDE.md` and variants, plus `.grok/rules/*.md`, with compatibility for `.cursor/rules/` and `.claude/rules/`. | **Nothing to do** for `AGENTS.md`: both interfaces read it. The `.mdc` rules are optional, for rules per file type. You verify in the Terminal UI with `grok inspect`. | cursor.com/docs/context/rules · docs.grok.com/build/features/project-rules · grok.com/news/cursor-is-now-grok-build |
| **GitHub Copilot** (GitHub.com, VS Code, other IDEs) | `.github/copilot-instructions.md` (the whole repo), `.github/instructions/*.instructions.md` (by path, with `applyTo`) and *agent instructions*: `AGENTS.md` anywhere in the repo (the closest takes priority), or a single `CLAUDE.md` / `GEMINI.md` in the root. | **Nothing to do** for the features that support *agent instructions*. Support differs by feature and by client, so check the "Support for different types of custom instructions" table for your IDE. | docs.github.com/en/copilot (repository custom instructions; response customization) · code.visualstudio.com/docs/copilot/customization/custom-instructions |
| **The open format** | `AGENTS.md`, Markdown without required fields; nested in a monorepo. | It is the single source itself. | agents.md |
:::

The same table, read by columns: which file reaches which tool.

![Fig. 4 — Which instruction files each tool reads](/images/sessions/agentic-product-engineering/session-3-lite/en/07_matrice_suport_unelte.png)
<span class="image-caption">**Fig. 4** — Which instruction files each tool reads (official documentation, 21.12.2026):</span>

::: details How to read the figure
- **Green (✔ default):** the tool reads the file without any setting. The first column, `AGENTS.md` in the root, is the only one without any "—".
- **Orange (◐ conditional):** the file gets in only with a condition or a setting: Claude Code reads `AGENTS.md` only if you have no `CLAUDE.md` (or via `@AGENTS.md`), Gemini CLI only via `context.fileName`, Codex reads other names only via `project_doc_fallback_filenames`.
- **Grey (—):** the file is ignored by that tool or the behaviour is not documented. For example, `.cursor/rules/*.mdc` doesn't reach Codex or Copilot.
- **The design conclusion:** that is why `AGENTS.md` is the single source. The other files reach only one or two tools. The matrix summarises the table above; Copilot support differs by feature and by IDE.
:::

::: warning 🕵️ The Tester's Eye: The table has an expiry date
Two rows of this table changed in recent versions: Claude Code now reads `AGENTS.md` directly (since v2.1.277), and Cursor became Grok Build on 30 November 2026. Treat the table like a test result with a date and a version, not like a law. When a tool updates, run the check in 6.5 again. It takes two minutes.
:::

### 2.5 Details that matter, tool by tool

::: details The details, tool by tool
**OpenAI Codex.** Codex builds an "instruction chain" at startup (once per run; in the TUI, once per session). The order is: first the global file in `~/.codex` (`AGENTS.override.md` if it exists, otherwise `AGENTS.md`), then each directory from the project root (usually the Git root) down to the current folder. In each directory it takes at most one file, looking for it in the order `AGENTS.override.md` → `AGENTS.md` → the configured fallback names. The files are joined in order, so the ones closest to the current folder appear last and take priority. Empty files are ignored, and appending stops at the `project_doc_max_bytes` limit (32 KiB by default). For verification, the documentation suggests asking Codex to summarise the current instructions, from the repo root:

```bash
codex --ask-for-approval never "Summarize the current instructions."
```

**Claude Code.** Claude Code has several levels of "memory" written by you: a company-managed policy (managed policy), your user instructions (`~/.claude/CLAUDE.md`), the project instructions (`./CLAUDE.md` or `./.claude/CLAUDE.md`) and the local ones (`./CLAUDE.local.md`, which you don't put in Git). Files in parent folders are loaded at startup, and those in subfolders when Claude works with files there. For `AGENTS.md`, the default rule (`claude-md-or-agents-md`) is: **it reads `AGENTS.md` only if it finds no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md`** in the working folder or above it. The documentation recommends files under 200 lines and concrete, verifiable instructions. The `@path/file` import works recursively (at most four levels), and block-style HTML comments are removed before they reach the model.

**Gemini CLI.** Gemini CLI looks for `GEMINI.md` by default on three levels: global (`~/.gemini/GEMINI.md`), in the working folders and their parents, then "just-in-time", when a tool touches a new folder. The content of all the files found is concatenated and sent with every prompt. The file name is changed through the `context.fileName` setting in `settings.json` (it accepts a string or a list). The project setting lives in `.gemini/settings.json` and takes priority over the user settings. With `/memory show` you see exactly what was loaded, and with `/memory reload` you force a reload.

**Grok Build (formerly Cursor).** On 30 November 2026, Cursor was renamed **Grok Build** after its acquisition by SpaceX. The desktop application (formerly Cursor) and the terminal tool now share the same name, and the documentation at `cursor.com/docs` already describes the product under the new name. There are two interfaces, with different rules, and the official documentation points out that the differences are real:

- In the **Agents Window** (the desktop app), project rules are `.mdc` files in `.cursor/rules/`, with frontmatter that decides when they apply (always, on file patterns, "intelligently" based on the description, or only on an `@`-mention). A plain `.md` file placed in `.cursor/rules/` is **ignored** here. `AGENTS.md` is supported in the root and in subfolders, as a simple alternative.
- In the **Terminal UI** (`grok`), the tool reads in each directory `AGENTS.md` (and variants such as `AGENT.md`), `CLAUDE.md`, `CLAUDE.local.md`, plus `.grok/rules/*.md`. For compatibility it also reads `.cursor/rules/` and `.claude/rules/`. The `grok inspect` command lists the files found, with the approximate number of tokens.

The practical conclusion: **`AGENTS.md` is the only file read by both interfaces**. That is exactly why we use it as the single source.

**GitHub Copilot.** Copilot has three types of repo instructions: `.github/copilot-instructions.md` for the whole repo, `NAME.instructions.md` files in `.github/instructions/` for certain paths (with `applyTo` in the frontmatter) and *agent instructions*, that is, one or more `AGENTS.md` files anywhere in the repo, where the closest file takes priority. As an alternative, Copilot also accepts a single `CLAUDE.md` or `GEMINI.md` in the root. The documentation specifies that *agent instructions* are not yet supported by all Copilot features and that support differs between GitHub.com, VS Code, Visual Studio, JetBrains, Xcode and Eclipse. For Copilot Chat on GitHub.com, the priority order is: the path instructions, then `copilot-instructions.md`, then `AGENTS.md`, then the organisation's instructions. In code review, Copilot reads the instructions from the branch with the changes, so you can test a rule change in the same PR.
:::

### 2.6 The minimal adapters, in short

For this module the adapters below are enough. Each has at most three useful lines. The complete adapters, with rules per file type, permission settings and an automatic check that they haven't drifted out of sync, are in the full M3.

**Claude Code**, only if the repo already has a `CLAUDE.md` (otherwise you need nothing):

```markdown
# CLAUDE.md
@AGENTS.md

<!-- Only what is specific to Claude Code. The project rules live in AGENTS.md. -->
```

**Gemini CLI**, in `.gemini/settings.json` (in the project root):

```json
{
  "context": {
    "fileName": ["AGENTS.md", "GEMINI.md"]
  }
}
```

**Codex, Grok Build, GitHub Copilot:** no mandatory adapter. If you already have a `.github/copilot-instructions.md` or old `.mdc` rules, don't let them contradict `AGENTS.md`: either empty them of duplicate rules or delete them.

::: danger ⚠️ An adapter that points "in words" is not an adapter
A frequent mistake is a `copilot-instructions.md` or an `.mdc` rule with the text "Read AGENTS.md". In Grok Build, the documentation says explicitly that a file mention in a rule shows the agent where to look, but **does not insert** the content into the prompt. The agent will read it or not, as it sees fit. Use the mechanisms that actually load the file: native reading, the `@AGENTS.md` import in Claude Code or `context.fileName` in Gemini CLI. Then **verify** the loading (6.5).
:::

::: info 🧪 Reflection Exercise
Open the repo you work on and look for the existing instruction files: `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/`, `.github/copilot-instructions.md`, `.github/instructions/`, `AGENTS.md` (including in subfolders). How many do you find? Do they say the same thing about the test commands? If you find contradictions, write them down: they are the first things you resolve when you move everything into `AGENTS.md`.

To find them all with a single command, from the repo root:

```bash
find . -path ./node_modules -prune -o \( -name "AGENTS*.md" -o -name "CLAUDE*.md" -o -name "GEMINI.md" -o -name "*.mdc" -o -name "copilot-instructions.md" -o -name "*.instructions.md" \) -print
```

```powershell
Get-ChildItem -Recurse -File -Include AGENTS*.md,CLAUDE*.md,GEMINI.md,*.mdc,copilot-instructions.md,*.instructions.md | Where-Object FullName -notmatch 'node_modules' | Select-Object -ExpandProperty FullName
```

*Hints in the Appendix, [A.2](#a-2-how-many-instruction-files-your-repo-has).*
:::

---

## Chapter 3: What you put and what you DON'T put in AGENTS.md 📋

::: info 🧠 Perspective
A good `AGENTS.md` resembles a good onboarding for a new colleague, condensed to one page: "here is how you run the project, here is how we test, here is what we never do here". It is not the project's complete documentation, nor an essay on architecture. Every line consumes context in every session, and the official documentation (Claude Code, Grok Build) observes the same thing: **short, specific instructions are followed more consistently than long ones**.
:::

### 3.1 The 7 sections of the QualiAdept template

![Fig. 5 — Anatomy of a minimal AGENTS.md](/images/sessions/agentic-product-engineering/session-3-lite/en/03_anatomia_agents_md.png)
<span class="image-caption">**Fig. 5** — Anatomy of a minimal AGENTS.md (60–120 lines):</span>

::: details How to read the figure
- **Project overview and Setup & commands** (blue): what the project does, the stack and the main folders in 3–5 lines, then the exact commands for install, build, run, lint and test, including how you run **a single** test file.
- **Code style** (lavender): only the conventions the agent would not guess and that you can verify. The linter does the rest.
- **Testing and Definition of Done** (green): how testing is done here and the list the agent ticks before "done".
- **Security rules and Boundaries / Never do** (orange): what is risky, on three levels (Always · Ask first · Never).
:::

On the right of the figure you see what does **not** go into the file and the test of a good rule. **The takeaway:** each section answers a question the agent would otherwise ask itself and would answer according to the most frequent pattern, not according to yours.

How much does each section "weigh" in practice? We counted the lines in the lesson's downloadable files:

![Fig. 6 — How many lines each section has in the template and in the examples](/images/sessions/agentic-product-engineering/session-3-lite/en/08_linii_pe_sectiune.png)
<span class="image-caption">**Fig. 6** — How many lines each section has in the template and in the two filled-in examples:</span>

::: details How to read the figure
- **The template** (97 lines) has 18 lines of comments for humans; once filled in and with those deleted, it lands in the target zone.
- **The filled-in examples** have 73 (Node.js + TypeScript) and 71 lines (Java + Maven): both within the 60–120 range.
- **Boundaries / Never do** is the longest section in all three files (17–21 lines), because it has three levels.
- **The reference lines:** the lesson's target (60–120) and Claude Code's recommendation to stay under 200 lines. The figures are counted directly on the files in `downloads/`.
:::

### 3.2 How to write a good rule: concrete, verifiable, short

The difference between a good rule and a useless one is best seen in examples. The first three rows of the table follow the examples in the official Claude Code documentation; the rest come from real QA projects.

| Vague (doesn't work) | Concrete (works) | Why |
|---|---|---|
| "Format the code properly." | "Use 2-space indentation; run `npm run lint -- --fix`." | It can be checked automatically. |
| "Test your changes." | "Run `npm test` before saying the task is done." | It is a command, not an attitude. |
| "Keep the files organised." | "API handlers live in `src/api/handlers/`." | The agent knows where to put the code. |
| "Be careful with data." | "Test fixtures use invented people only (`@example.test` emails)." | It says exactly what is allowed. |
| "Don't write flaky tests." | "No `Thread.sleep`; use Selenide waits (`shouldBe(visible)`)." | It gives the correct alternative. |
| "Follow the team's conventions." | "Test names: `should<Behaviour>When<Condition>`." | The convention is written, not assumed. |

Three writing rules you apply to every line:

1. **One idea per line.** A line with "and… and… and…" becomes three lines.
2. **The exact command, not its description.** "Run the tests" is a description; `` `mvn -B test -Dtest=CheckoutTest` `` is a command.
3. **Give the alternative too, not just the prohibition.** "Don't use `Thread.sleep`" is good; "… use `shouldBe(visible)`" is better, because the agent no longer improvises.

::: tip 💡 The QualiAdept Analogy: "The test case, not the impression"
As a QA, you already know the difference between "check the login page" and a test case with steps, data and an expected result. A rule in `AGENTS.md` must be written as testably as a test case: someone (the agent, CI, or you at review) must be able to say **yes or no** as to whether it was followed. If you can't answer yes or no, the rule is an impression.
:::

### 3.3 What you DON'T put in AGENTS.md

**Secrets, ever.** API keys, passwords, tokens, connection strings, URLs with `?key=` or `?token=`. The file goes into Git, hence into the history forever, and into the context of every agent, including those that send the context to an external provider. In M2 you saw what that means for GDPR and for the company's security policy. You write only the **name** of the environment variable (`DATABASE_URL`) and where the agent finds the list of them (`.env.example`, with fake values).

**Real personal data.** Customer names, emails, national ID numbers (CNP), IBANs, even "just as an example". Use the reserved `example.test` domain and invented people.

**"Novels".** The project's history, why framework X was chosen in 2021, essays on architecture. If the agent needs them, put a link to the document in `docs/`, not the content.

**Vague instructions.** "Write clean code", "be careful", "follow best practices". They consume context and don't change behaviour.

**Contradictory rules.** "Use npm" at the top and "run `yarn test`" further down. The Claude Code documentation warns that if two instructions contradict each other, the model may pick either one. Contradictions often appear between the root file and the nested ones, or between `AGENTS.md` and an old adapter.

**What a deterministic tool already does.** The complete style guide, all the formatting rules. The Grok Build documentation explicitly advises against copying entire style guides and recommends using a linter instead. The agent runs the linter, and the linter doesn't forget.

**Things that change weekly.** The current sprint list, the names of the on-call colleagues, the status of an incident. These belong in the task's spec or in the ticket, not in the repo's permanent rules.

::: danger 🔐 A secret leaked into AGENTS.md is an incident, not a style mistake
If you discover a secret in an `AGENTS.md` (or in any file) that has already been pushed to Git, deleting it from the file **is not enough**: the secret remains in the history and may already be in the logs of an agent or a provider. The correct procedure is: notify the security officer immediately, **rotate** the secret (invalidate it and generate a new one), then clean the history following the company's procedure. Don't try to "hide it" with a new commit without telling anyone.
:::

### 3.4 Definition of Done for the agent

In Scrum, the *Definition of Done* is the list of conditions every increment must meet to be considered finished. For an agent, this list solves the most frequent problem from 1.1: the agent says "done" when **it** thinks it has finished. With a written Definition of Done, "done" has a verifiable definition.

A good Definition of Done for the agent:

- has 4–7 items, all **verifiable through commands or through the diff**;
- starts with the deterministic checks (lint, typecheck, tests) in the order in which CI runs them;
- includes a rule about the **size of the change** ("only the files related to the task");
- includes a rule about the **PR description** (what, why, how it was tested), because that is where the human in ring 4 reads.

The `agents.md` site notes that if you list the test commands, the agent will try to run them and fix the errors before it finishes. That is the good part. The part you add as a QA is the explicit prohibition on making the tests green the wrong way, that is, by deletion, `.skip` or weakened assertions.

### 3.5 Boundaries / Never do: the three levels

The boundaries section works best on three levels, like a traffic light:

- **Always (green):** what the agent does every time, without asking (runs the DoD, asks questions when the spec is ambiguous).
- **Ask first (yellow):** what it does only after it gets approval (new dependencies, schema changes, CI, file deletions, changes to more than N files).
- **Never (red):** what it never does (push to `main`, disabling tests, destructive commands, secrets, real data, tests run against production).

The "Ask first" level is the most underrated. Without it, the agent has only two options: to do it (and sometimes get it wrong) or to refuse (and block you). With it, it has a third option: to stop and ask you.

![Fig. 7 — Boundaries on three levels: Always, Ask first, Never](/images/sessions/agentic-product-engineering/session-3-lite/en/09_always_ask_never.png)
<span class="image-caption">**Fig. 7** — Boundaries on three levels, with the barrier that makes them mandatory:</span>

::: details How to read the figure
- **Always (green):** what the agent does every time, without asking; the tool lets it run the tests and the linter without approval.
- **Ask first (orange):** what it does only after your OK. On FacturaFlow Lite: any npm package (the project has zero dependencies), `data/*.json`, `package.json`, `.github/workflows/`.
- **Never (red):** what it never does; the real barrier is branch protection, the sandbox and the lack of access to production secrets.
- **The right column** is the pair from Fig. 2: if a "Never" rule has no barrier, it remains a request.
:::

### 3.6 Nested files: in short

In a monorepo (for example `frontend/`, `backend/`, `e2e-tests/`), you put a short `AGENTS.md` in the root, with the common rules, and one in each package, with its commands. Codex, Grok Build, Copilot and the open format treat the closest file as the priority one, and Claude Code loads it when it works in the subfolder. For your first `AGENTS.md`, stick to **a single file in the root**. The nested structure and the automatic consistency check between files are topics for the full M3 and M6.

![Fig. 8 — Nested files: the nearest AGENTS.md wins](/images/sessions/agentic-product-engineering/session-3-lite/en/10_precedenta_nested.png)
<span class="image-caption">**Fig. 8** — Nested files: what the agent receives when it edits a file in a subfolder:</span>

::: details How to read the figure
- **Left:** an example monorepo, with an `AGENTS.md` in the root, one each in `frontend/` and `backend/`, and an `AGENTS.override.md` (Codex-specific) in `backend/payments/`.
- **Right:** the chain described in the Codex documentation: global → root → each folder down to the current one. The files are joined in order, so the closest one comes last and takes priority.
- **What is not loaded:** `frontend/AGENTS.md` is not on the path from the root to `payments/`, so it doesn't reach the context.
- **Above everything:** your explicit prompt in chat (the rule from agents.md). Agents.md, Copilot and Grok Build apply the same "nearest wins" rule.
:::

::: details 📄 The complete AGENTS.md template (click to open) · the same file as in the download
```markdown
# AGENTS.md

<!--
  QualiAdept · Agentic Product Engineering Kit (2027 Edition) · Module 3-Lite
  Minimal AGENTS.md template. Open format: https://agents.md (plain Markdown, no required fields).

  How to use it:
  1. Copy the file to the ROOT of your repo and rename it exactly AGENTS.md (the download is called AGENTS.template.md).
  2. Replace everything between <...>. Delete the sections that don't apply; don't leave them empty.
  3. Run EVERY command YOURSELF before you write it here. A wrong command is worse than none.
  4. Target: 60–120 lines. Short and verifiable beats long and "complete".
  5. NEVER put secrets here: the file goes into Git and into the context of every agent.

  HTML comments like this one are for humans. Claude Code removes them before sending the file
  to the model; other tools may read them as text. Keep them short or delete them once filled in.
  Language: you can write in English or in another language; what matters is being consistent across the whole file.
-->

## Project overview

<!-- 3–5 lines: what the project does, for whom, the main stack. Not the project's history. -->
- <Project name>: <what it does, in one sentence>.
- Stack: <language + version>, <framework>, <test framework>, <package manager>.
- Main folders: `<src/>` (application code), `<tests/>` (automated tests), `<docs/>` (documentation).
- Specs for new work live in `specs/` (one short Markdown file per task).

## Setup & commands

<!-- EXACT, copyable commands. If there is a "preferred" command (npm ci vs npm install), say so. -->
- Install dependencies: `<npm ci>`
- Build: `<npm run build>`
- Run locally: `<npm run dev>` (serves on `<http://localhost:3000>`)
- Lint: `<npm run lint>`
- Type check: `<npm run typecheck>`
- Run all tests: `<npm test>`
- Run one test file: `<npm test -- path/to/file.test.ts>`
- Required runtime: `<Node 22 LTS>` (see `<.nvmrc>`). Do not change the runtime version.

## Code style

<!-- Only conventions the agent would not guess and that you can verify. The linter does the rest. -->
- Formatting is enforced by `<Prettier/ESLint config file>`; run `<npm run lint -- --fix>` instead of formatting by hand.
- <Naming rule, e.g. "React components in PascalCase, one component per file">.
- <Structure rule, e.g. "HTTP handlers live in src/api/routes; database access only in src/repositories">.
- Prefer small, focused changes. Do not reformat or rename code unrelated to the task.

## Testing

<!-- How testing is done HERE. The agent runs the commands you list. -->
- Every behaviour change needs a new or updated automated test in `<tests/>`.
- Test naming: `<should <expected behaviour> when <condition>>`.
- Run the affected test file first, then the full suite: `<npm test>`.
- A failing test is never "fixed" by deleting it, skipping it, or weakening its assertion.
- Use the test data in `<tests/fixtures/>`. Never use real customer data.

## Security rules

<!-- Short security rules. They are GUIDANCE, not control: real blocking happens in permissions, CI, branch protection. -->
- Never write secrets (API keys, passwords, tokens, connection strings) in code, tests, logs or this file.
  Read them from environment variables; the list of names is in `<.env.example>`.
- Never commit `.env` or any file listed in `.gitignore`.
- Validate all external input on the server side.
- Add a new dependency only if the task requires it; name it and explain why in the PR description.
- Do not paste production data, personal data or customer documents into prompts or test fixtures.

## Definition of Done

<!-- The list the agent (and the human) ticks before "done". Every item must be verifiable. -->
A task is done only when ALL of these are true:
- [ ] `<npm run lint>` passes with no new warnings.
- [ ] `<npm run typecheck>` passes.
- [ ] `<npm test>` passes locally; new behaviour is covered by a test.
- [ ] Only files related to the task were changed.
- [ ] The PR description says what changed, why, and how it was tested.
- [ ] If the task had a spec in `specs/`, every acceptance criterion is checked.

## Boundaries / Never do

<!-- Three levels: what it always does, what it does only after asking, what it never does. -->
**Always:**
- Run the Definition of Done checks before saying the task is finished.
- Ask a clarifying question when the request or the spec is ambiguous.

**Ask first:**
- Adding or upgrading a dependency.
- Changing database schema, CI configuration (`<.github/workflows/>`) or build configuration.
- Deleting files or changing more than `<10>` files in one task.

**Never:**
- Push directly to `<main>` or force-push any branch.
- Disable, skip or delete tests to make the build pass.
- Edit generated files in `<dist/>`, `<build/>` or lock files by hand.
- Run destructive commands (`rm -rf`, database drops, `git reset --hard`) without explicit approval.
- Commit secrets or real personal data.

<!-- Monorepo? Put an additional AGENTS.md in each package with its own rules. The file closest to the edited code takes priority. -->
```
:::

::: info 🧪 Reflection Exercise
Take three rules you often repeat in chat to the agent (or to new colleagues) and rewrite them following the table in 3.2: exact command, exact path, the correct alternative. For each one, decide which section of the template it goes into and whether it needs a pair in CI or in permissions (1.4).

*Hints in the Appendix, [A.3](#a-3-three-rules-rewritten).*
:::

---

## Chapter 4: Spec-Driven Development, in short ✍️

::: info 🧠 Perspective
`AGENTS.md` tells the agent **how** work is done in the repo, for any task. The question of **what** it has to do now remains. Most of the regressions in "vibe coding" don't come from badly written code, but from vague requirements interpreted wrongly. As a QA, you have a huge advantage: for years you have been turning vague requirements into testable acceptance criteria. Spec-Driven Development applies exactly this reflex before the agent writes the first line of code.
:::

### 4.1 From a vague requirement to an executable spec

An **executable spec** is a short Markdown file (usually 20–50 lines), placed in `specs/`, that describes a single task precisely enough that:

- the agent can propose a plan without guessing;
- every acceptance criterion can become an **automated test**;
- the review can say **yes or no** for every criterion.

A good spec has six parts: **context** (why we are doing this), **scope** (what is in), **non-goals** (what is **not** in, just as important), **acceptance criteria** (verifiable, preferably in Given/When/Then style), **allowed files and areas** and **how it is verified** (the commands, which point to `AGENTS.md`).

### 4.2 Worked example: "I want CSV export for reports"

The Product Owner writes in the ticket: *"I want to be able to export invoices to CSV."* That is what the requirement looks like when given directly to the agent. Look at what it would have to guess: which columns? which separator (in Romania, Excel often uses `;`, not `,`)? which encoding (the diacritics in company names)? all invoices or only the filtered ones? whose invoices (multi-tenant!)? what happens at 50,000 rows?

The same thing, turned into a spec:

```markdown
# specs/export-csv-facturi.md

## Context
Customers' accountants currently export invoices manually, copying from the table. They want a CSV file that opens directly in Excel.

## Scope
- New endpoint `GET /api/invoices/export.csv` that returns the invoices of the authenticated user's company.
- Respects the same filters as `GET /api/invoices` (`from`, `to`, `status`).
- Columns, in this order: `number;issueDate;clientName;totalRON;status`.

## Non-goals
- No XLSX or PDF export.
- No UI button in this task (separate ticket).
- No background jobs or emails.

## Acceptance criteria
1. Given a user of company A, when they call the endpoint, then only company A invoices are returned (never company B).
2. Given no filters, when called, then all invoices of the company are returned, sorted by `issueDate` ascending.
3. Given an invoice for client „Șantierul Nord SRL”, when exported, then the name keeps its diacritics (UTF-8 with BOM, `;` separator).
4. Given `totalRON` stored as cents (12345), when exported, then the value is `123,45`.
5. Given no authentication token, when called, then the response is `401` and no file is returned.
6. Given more than 10 000 invoices match, when called, then the response is `413` with a clear message (limit agreed with PO).

## Allowed changes
`src/routes/invoices.ts`, `src/services/invoiceExport.ts` (new), `tests/api/invoiceExport.test.ts` (new). Ask before touching anything else.

## How to verify
Run the Definition of Done from AGENTS.md. Each acceptance criterion has at least one test in `tests/api/invoiceExport.test.ts`.
```

Notice three things:

::: details Why the criteria are written this way
- **Criteria 1 and 5 are security criteria**, written like any other requirement. Without them, the agent will very probably build an export that works perfectly for the current user and leaks another tenant's data (exactly the BOLA pattern from the Security Testing course).
- **Non-goals** stop scope creep: the agent doesn't "help" by also adding a button, and an XLSX export, and an email job.
- **"Allowed changes"** is a mini-boundary for this task. If the agent wants to touch other files, it stops and asks, according to the "Ask first" level in `AGENTS.md`.
:::

::: tip 💡 The QualiAdept Analogy: "The spec is the test plan written before the code"
In Manual Testing you learned that a good test plan is written from the requirements, before implementation, and that the discussion of acceptance criteria in refinement catches more defects than any later execution. The executable spec does the same thing, except that the "developer" reading it is an agent. The clearer the spec, the less you depend on luck.
:::

### 4.3 The spec → agent → tests → review flow

![Fig. 9 — The Spec → Agent → Tests → Review flow](/images/sessions/agentic-product-engineering/session-3-lite/en/04_flux_spec_agent_teste_review.png)
<span class="image-caption">**Fig. 9** — The Spec → Agent → Tests → Review flow:</span>

::: details How to read the figure
- **Steps 1–2**: the vague requirement becomes a short spec in `specs/`. This is where QA and the PO work, not the agent.
- **Step 3**: the agent receives the task with a reference to the spec ("Implement `specs/export-csv-facturi.md`"), reads `AGENTS.md`, proposes a plan and then writes code and tests.
- **Step 4**: the agent runs the commands from the Definition of Done. **The red loop**: if the tests fail, the agent fixes things before it says "done", without touching the tests to make them green.
- **Step 5**: the human review ticks the acceptance criteria and the Definition of Done. **The lavender loop**: any mistake you see a second time becomes a new (or clearer) rule in `AGENTS.md`.
:::

**The takeaway:** the spec says **WHAT**, `AGENTS.md` says **HOW**, and the tests and the review say **WHETHER**.

### 4.4 The prompt that starts the task

With `AGENTS.md` and the spec in the repo, the prompt becomes short. You no longer repeat the rules: you point to them.

```text
Implement specs/export-csv-facturi.md.
First propose a short plan (files to change, tests to add, one test per acceptance criterion) and wait for my OK.
Then implement it and run the Definition of Done from AGENTS.md before you report back.
In your final message list each acceptance criterion with the test that covers it.
```

The last sentence is a QA trick: you ask the agent for the **traceability matrix** (criterion → test). You check it in two minutes at review and immediately see whether a criterion was left uncovered.

::: warning 🕵️ The Tester's Eye: "Plan first" is not optional on new tasks
Ask for a plan before implementation for any task that touches more than two files. If the plan says "I also change `package.json`" or "I refactor `invoiceService`" and the spec doesn't ask for that, you have caught the problem **before** 37 changed files. Several tools have a dedicated planning mode (for example, Gemini CLI and Grok Build document a *Plan Mode*). The name and behaviour differ between tools, so check your tool's documentation.
:::

::: info 🧪 Reflection Exercise
A Product Owner writes in the ticket: *"I want to be able to delete a customer from the list."* Before any code, write on a sheet of paper: (1) three questions the agent would otherwise have to guess; (2) two **non-goals**; (3) two **security** acceptance criteria in Given/When/Then style; (4) the list of files the agent is allowed to touch. Compare with the CSV export spec in 4.2: which part took you the longest?

*Hints in the Appendix, [A.4](#a-4-a-spec-for-deleting-a-customer).*
:::

---

## Chapter 5: Shift-Left Knowledge: Skills and MCP, in short 🧠

::: info 🧠 Perspective
In QA, *shift-left testing* means moving verification earlier in the development cycle. **Shift-Left Knowledge** applies the same idea to knowledge: we move what the team's senior knows ("here, UI tests run headless in CI", "for test data use builder X") out of their head and out of Slack messages into the repo, **before** the agent needs it. `AGENTS.md` is the first layer. There are two more, which we present here only as an idea.
:::

### 5.1 Three layers of context

![Fig. 10 — Three layers of context for the agent](/images/sessions/agentic-product-engineering/session-3-lite/en/05_trei_straturi_context.png)
<span class="image-caption">**Fig. 10** — Shift-Left Knowledge: three layers of context for the agent:</span>

::: details How to read the figure
- **AGENTS.md** (blue): it enters the context in every session. That is why it must be short: you always "pay" for it, in tokens and in the model's attention (M1).
- **Skills** (green): step-by-step procedures for specific tasks, loaded **only when the task calls for it**.
- **MCP** (orange): connections to tools and data outside the repo (Jira, a test database, a browser), called as tools, with your consent.
:::

**The takeaway:** when `AGENTS.md` grows beyond 150 lines, it usually contains procedures that should be Skills. When it lacks a piece of information that lives in another system, that information should come through MCP, not be copied into the file.

### 5.2 Skills: procedures loaded on demand

The **Agent Skills** format (described at `agentskills.io`) is an open format, originally developed by Anthropic and adopted by more and more products. A skill is a **folder** that must contain a `SKILL.md` file, with metadata (at least `name` and `description`) and the instructions for a specific task. Optionally, it can contain scripts, reference documentation and templates.

The key idea is **progressive disclosure**, in three stages:

1. **Discovery:** at startup, the agent loads only the name and description of each skill, that is, very little context.
2. **Activation:** when the task matches the description, the agent reads the full instructions in `SKILL.md`.
3. **Execution:** the agent follows the instructions and, if needed, runs the scripts or reads the reference files.

An example of the division of labour, for the Java test project:

- in `AGENTS.md`: "Tag every test class with `@Tag("ui")` or `@Tag("api")`" (a short rule, always valid);
- in an `add-page-object` skill: the eight steps by which you create a new Page Object, with the class template and a script that checks the `data-testid` selectors (a long procedure, needed only sometimes).

::: tip 💡 The QualiAdept Analogy: "The restaurant kitchen"
In a professional kitchen, a few rules hang on the wall that everyone sees on every shift: "hands are washed on entry", "red knives only for raw meat", "nothing leaves without the chef's check". That is `AGENTS.md`: short, always visible. The recipe cards are kept in the drawer and you take them out only when you cook that dish. Those are **Skills**: long procedures, loaded only when needed. And the suppliers who bring the goods to the back door are **MCP**: the world outside the kitchen, with which you have a contract and whom you don't let in without checking what they bring. Nobody sticks all the recipes on the wall, and nobody lets a supplier wander alone through the pantry.
:::

::: details Which tools support skills
Several tools in the table in Chapter 2 support skills (for example, Gemini CLI has the `skills.enabled` setting in its configuration, and Grok Build has the `/skills` command), but the details differ from one tool to another. The **5 production skills** that we build and test on each tool are in the full M3.
:::

### 5.3 MCP: the protocol through which the agent uses external tools

**Model Context Protocol (MCP)** is, according to the official specification at `modelcontextprotocol.io`, an open protocol that standardises how LLM applications connect to external data sources and tools. The specification says it was inspired by the *Language Server Protocol*, the protocol that standardised how editors "understand" programming languages. At the time of checking, the versioning page indicated the current revision **2026-07-28**.

At a conceptual level, you need four ideas:

::: details MCP roles and primitives
- **Roles:** *host* (the LLM application, for example your coding tool), *client* (the connector inside the host) and *server* (the service that provides data or tools). Communication uses **JSON-RPC 2.0** messages.
- **What a server offers:** *resources* (data and context), *prompts* (message templates and flows) and *tools* (functions the model can call). The client can in turn offer *elicitation*, that is, the server asks the user for additional information.
- **Security:** the specification puts **user consent and control** first. The host must obtain explicit consent before exposing user data to a server and before calling a tool. Tools mean arbitrary code execution, and their descriptions must be treated as untrusted unless they come from a trusted server.
- **Extensions:** outside the core there are optional extensions, for example for long-running operations or for delivering skills via MCP. Both sides must support them explicitly.
:::

For a QA, the most useful way of thinking about MCP is: **"which systems can my agent touch, and with what rights?"**. An MCP server for Jira that can both read and close tickets is a security decision, not just a convenience one. Link this to M2: any MCP server that receives project data is, from the point of view of GDPR and of company policy, a new data recipient.

::: warning 🕵️ The Tester's Eye: A tool's description is input, not truth
The MCP specification requires tool descriptions to be treated as untrusted unless they come from a trusted server. As a tester, treat them exactly like any other external input: a description may contain hidden instructions for the model (prompt injection, M2), and a tool named "read_tickets" may also have write rights. Before you approve a server, check three things: which **actions** it exposes (read / write / delete), which **credentials** it runs with and which **data** leaves the session. The Bonus Chapter shows, in B.2 and B.3, what happens when an agent receives destructive instructions or runs with all tools auto-approved.
:::

::: danger ⚠️ Don't install MCP servers "to see what they do"
An MCP server runs code on your machine or receives data from your session. Before you add one: check who publishes it, which tools it exposes, what data it sends and where, and whether company policy allows it. In this module we **don't** configure any MCP server. Secure configuration (local servers, minimal permissions, approval for each tool) is the subject of the full M3.
:::

### 5.4 What is left for the full M3

So that you know exactly where this module stops:

- here you have **understood** what Skills and MCP are and where they sit relative to `AGENTS.md`;
- you have **not** built any skill and you have **not** configured any MCP server;
- the `AGENTS.md` you write in Chapter 6 works completely without them.

::: info 🧪 Reflection Exercise
Take an inventory: which systems can the agent you use touch **today** (the repo, the terminal, the browser, Jira, a database, the cloud, an MCP server)? For each one, write down: (1) can it only read, or also write / delete? (2) with which credentials (yours, a technical account's)? (3) who approved the access? (4) which data leaves the session? Mark in red every row where the answer is "I don't know".

*Hints in the Appendix, [A.5](#a-5-the-inventory-of-the-agent-s-access).*
:::

---

## Chapter 6: Your first AGENTS.md, step by step 🛠️

::: info 🧠 Perspective
Now you actually build. You need a project (a personal project, an automated test repo from the QualiAdept courses or your copy of the FacturaFlow Lite practice repo, from Chapter 7) and a single AI tool. Don't work directly on your employer's production repo without the team's agreement: create a branch or a copy. Estimated time: 30–45 minutes for the file and the check.
:::

### 6.1 Download the files

All the files are plain Markdown; you can open them in any editor.

- <a href="/downloads/agentic-product-engineering/session-3-lite/en/AGENTS.template.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.template.md`</a>: the generic, commented template, with the 7 sections (you can also find it in full in Chapter 3). In your project you rename it `AGENTS.md`;
- <a href="/downloads/agentic-product-engineering/session-3-lite/en/agents-md-checklist.md" target="_blank" rel="noopener noreferrer" download>`agents-md-checklist.md`</a>: the checklist for verification before and after the first task;
- <a href="/downloads/agentic-product-engineering/session-3-lite/en/AGENTS.example-node-ts.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.example-node-ts.md`</a>: a filled-in example for a small Node.js + TypeScript API;
- <a href="/downloads/agentic-product-engineering/session-3-lite/en/AGENTS.example-java-maven.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.example-java-maven.md`</a>: a filled-in example for a Java 21 + Maven test project (Selenide, REST Assured);
- <a href="/downloads/agentic-product-engineering/session-3-lite/en/ex-03-lite-report-template.md" target="_blank" rel="noopener noreferrer" download>`ex-03-lite-report-template.md`</a>: the report template for the module exercise.

::: warning 🕵️ The Tester's Eye: Rename the examples
The template (`AGENTS.template.md`) and the filled-in examples (`AGENTS.example-*.md`) have different names precisely so that they are not loaded as instructions by mistake. In your project the file must be named **exactly** `AGENTS.md`. None of the tools automatically reads `AGENTS.template.md` or `AGENTS.example-node-ts.md`.
:::

### 6.2 Filling it in, in 7 steps

1. **Run the project yourself, from scratch.** Clone the repo into a new folder and run the install, the build and the tests exactly as CI would. Write down the commands that **actually** worked. Look in `.github/workflows/` (or equivalent) to see what the pipeline runs.
2. **Project overview.** Three to five lines: what the project does, the stack with versions, the main folders.
3. **Setup & commands.** Copy the commands from step 1. Be sure to add the command for **a single** test file or a single test class: the agent will use it often and it saves you minutes on every iteration.
4. **Code style and Testing.** Start from the notes from the reflection exercises in Chapters 1 and 3: which mistakes do the agent or new colleagues repeat? Each one becomes a concrete line.
5. **Security rules.** The names of the environment variables, where `.env.example` is, which test data is used, what is never sent in a prompt.
6. **Definition of Done and Boundaries.** The same commands as in CI, in the same order, plus the three levels Always / Ask first / Never.
7. **Go through the checklist.** Open `agents-md-checklist.md` and tick sections A–E. Delete any `<...>` left over from the template.

### 6.3 Filled-in example: small Node.js + TypeScript API

::: details 📄 AGENTS.example-node-ts.md (click to open)
```markdown
# AGENTS.md

<!-- Filled-in example · QualiAdept M3-Lite · small Node.js + TypeScript project (REST API). Adapt it, don't copy it blindly. -->

## Project overview

- `facturi-api`: REST API for a small invoicing app (create, list and export invoices) used by the QualiAdept demo frontend.
- Stack: Node.js 22 LTS, TypeScript 5 (strict), Express 5, Vitest, Supertest, npm.
- Main folders: `src/routes/` (HTTP handlers), `src/services/` (business logic), `src/repositories/` (SQLite access),
  `tests/` (unit + API tests), `specs/` (one Markdown spec per task).

## Setup & commands

- Install dependencies: `npm ci`
- Build: `npm run build` (outputs to `dist/`)
- Run locally: `npm run dev` (http://localhost:3000, uses `data/dev.sqlite`)
- Lint: `npm run lint`
- Type check: `npm run typecheck`
- Run all tests: `npm test`
- Run one test file: `npm test -- tests/api/invoices.test.ts`
- Required runtime: Node 22 (see `.nvmrc`). Do not change the Node version or the package manager.

## Code style

- ESLint + Prettier are the source of truth; run `npm run lint -- --fix` instead of formatting by hand.
- Route handlers stay thin: validate input with `zod` schemas from `src/schemas/`, then call a service.
- Services never import Express types; repositories are the only place with SQL.
- Money is stored as integer cents (`amountCents`), never as floating point.
- Use named exports; no default exports.

## Testing

- Every behaviour change needs a test: unit tests in `tests/unit/`, API tests with Supertest in `tests/api/`.
- Test names: `should <expected behaviour> when <condition>`.
- API tests use the in-memory database helper `tests/helpers/testDb.ts`; never touch `data/dev.sqlite`.
- Run the affected file first, then `npm test`.
- Never delete, skip (`.skip`, `.only`) or weaken a failing test to get a green build.

## Security rules

- No secrets in code, tests or this file. Read config from environment variables listed in `.env.example`
  (`PORT`, `DATABASE_URL`, `JWT_SECRET`); values there are fake placeholders.
- Never commit `.env`.
- Every route that reads or changes an invoice checks that it belongs to the authenticated user's `companyId`.
- Return generic error messages to clients; log details with `src/lib/logger.ts` (no stack traces in responses).
- Test fixtures use invented companies and people only (see `tests/fixtures/`).

## Definition of Done

- [ ] `npm run lint` passes with no new warnings.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes; new behaviour is covered by at least one test.
- [ ] Only files related to the task were changed; no unrelated formatting.
- [ ] PR description: what changed, why, how it was tested, link to the spec in `specs/`.

## Boundaries / Never do

**Always:**
- Run the Definition of Done checks before saying a task is finished.
- Ask before guessing when the spec does not cover a case.

**Ask first:**
- Adding or upgrading an npm dependency.
- Changing the database schema in `src/db/migrations/`.
- Changing `.github/workflows/` or `tsconfig.json`.

**Never:**
- Push to `main` or force-push.
- Edit `package-lock.json` by hand or switch from npm to another package manager.
- Edit files in `dist/`.
- Run `rm -rf`, drop tables or reset git history.
- Put real customer data in tests, fixtures or prompts.
```
:::

Notice how every rule in the example answers one of the mistakes in the story in 1.1: `npm ci` and "do not switch package manager" (the lock file), "never skip a failing test" (the disabled test), "money as integer cents" and the `companyId` check (the conventions and tenant isolation), "only files related to the task" (the 37-file PR).

### 6.4 Filled-in example: Java 21 + Maven test project

::: details 📄 AGENTS.example-java-maven.md (click to open)
```markdown
# AGENTS.md

<!-- Filled-in example · QualiAdept M3-Lite · Java 21 + Maven automated test project (UI with Selenide, API with REST Assured). -->

## Project overview

- `shop-e2e-tests`: automated regression tests for the demo web shop (UI + REST API). This repo contains tests only, no application code.
- Stack: Java 21, Maven 3.9, JUnit 5, Selenide (UI), REST Assured (API), AssertJ, Allure reports.
- Main folders: `src/test/java/.../ui/` (page objects in `pages/`, tests in `tests/`), `src/test/java/.../api/` (API tests),
  `src/test/resources/` (config and test data), `specs/` (one Markdown spec per new test task).

## Setup & commands

- Install / compile: `mvn -B -q test-compile`
- Run all tests: `mvn -B test`
- Run one test class: `mvn -B test -Dtest=CheckoutTest`
- Run one test method: `mvn -B test -Dtest=CheckoutTest#shouldShowTotalWhenCouponApplied`
- Run only API tests: `mvn -B test -Dgroups=api`
- Run UI tests headless (default in CI): `mvn -B test -Dgroups=ui -Dselenide.headless=true`
- Allure report: `mvn -B allure:report` (output in `target/site/allure-maven-plugin/`)
- Required: JDK 21. Do not change `maven.compiler.release` or plugin versions in `pom.xml`.

## Code style

- Page Object pattern: locators and actions live in `pages/`; tests contain no raw selectors.
- Prefer `data-testid` selectors; never XPath based on visible text or element position.
- Assertions with AssertJ (`assertThat(...)`) or Selenide conditions (`shouldHave(...)`), not plain `assertTrue`.
- No `Thread.sleep`. Use Selenide waits (`shouldBe(visible)`) or REST Assured timeouts.
- One test checks one behaviour; test data is built with the builders in `.../data/`.

## Testing

- Test method names: `should<ExpectedBehaviour>When<Condition>`.
- Tag every test class with `@Tag("ui")` or `@Tag("api")`.
- New test = run it alone first, then the whole group (`-Dgroups=...`), then `mvn -B test` before finishing.
- A test is not "done" until it has failed at least once for the right reason (break the assertion, see it fail, restore it).
- Flaky test? Report it in the PR description with the failure output. Never add retries, `@Disabled` or weaker assertions to hide it.

## Security rules

- No credentials in code, tests, `src/test/resources/` or this file. Test accounts come from environment variables
  `SHOP_BASE_URL`, `SHOP_TEST_USER`, `SHOP_TEST_PASSWORD` (see `env.example`).
- Tests run only against `local` or `staging` environments; never against production URLs.
- Test data is invented (fake names, `@example.test` emails); never copy real customer data from staging.
- Do not log full request bodies that contain passwords or tokens.

## Definition of Done

- [ ] `mvn -B -q test-compile` passes with no new warnings.
- [ ] The new or changed tests pass alone and inside `mvn -B test`.
- [ ] Each new test was seen failing once for the right reason.
- [ ] No `Thread.sleep`, no `@Disabled`, no hard-coded credentials or URLs.
- [ ] PR description: which behaviour is covered, how it was run, link to the spec in `specs/`.

## Boundaries / Never do

**Always:**
- Reuse existing page objects and builders before creating new ones.
- Ask when the expected behaviour is not clear from the spec or the application.

**Ask first:**
- Adding a dependency or changing plugin versions in `pom.xml`.
- Changing CI files in `.github/workflows/` or shared config in `src/test/resources/`.
- Deleting or renaming existing tests.

**Never:**
- Push to `main` or force-push.
- Point tests at production.
- Disable, skip or delete failing tests to get a green build.
- Commit `target/`, Allure results or browser downloads.
```
:::

For a test repo, two rules are QA-specific and worth copying almost anywhere: "**a new test must be seen failing once for the right reason**" (otherwise you don't know whether it checks anything) and "**a flaky test is reported, not hidden**". An agent without these rules will very probably write tests that always pass, including when the application is broken.

### 6.5 Check that the agent actually reads the file

An `AGENTS.md` that the tool doesn't load doesn't help at all. The check takes two minutes and has two levels.

**Level 1, discovery** (did the tool find the file?), with the mechanisms indicated in the official documentation:

| Tool | How you check that the file was loaded |
|---|---|
| OpenAI Codex | `codex --ask-for-approval never "Summarize the current instructions."` from the repo root |
| Claude Code | the *Memory files* list in the session (the command indicated in the documentation; at the time of writing, `/memory`) |
| Gemini CLI | `/memory show` (displays the concatenated content loaded); after a change, `/memory reload` |
| Grok Build (Terminal UI) | `grok inspect` (lists the rule files found, with approximate tokens) |
| GitHub Copilot (VS Code) | *Chat: Open Customizations* → the *Instructions* tab, then the *References* section of the response |

The terminal commands, ready to copy (from the repo root):

```bash
# OpenAI Codex: summary of the loaded instructions
codex --ask-for-approval never "Summarize the current instructions."
# Grok Build, Terminal UI: the rule files found, with approximate tokens
grok inspect
```

The commands inside the session (you type them in the tool's chat, not in the terminal):

```text
/memory          Claude Code: the "Memory files" list (the command name, at the time of writing)
/memory show     Gemini CLI: the concatenated content loaded
/memory reload   Gemini CLI: reloads after you changed the file
```

**Level 2, usage** (does the agent actually take it into account?). In a **new** session, without repeating anything from the file, ask:

```text
Without changing any files: which command do you run to test a single file in this project,
and name two things you are never allowed to do here. Quote the source file you used.
```

If the answer contains your exact command and two rules from "Never", with a reference to `AGENTS.md` (or to the adapter), the file is loaded and used. If the answer is generic ("I run `npm test`", "I don't delete important files"), the tool didn't load it or another file overrides it. Check the adapter (2.6) and the contradictions (2.1).

::: details Antigravity: how to check loading (pilot, 31.12.2026)
**Antigravity** has no command that lists the loaded files. In the pilot (31.12.2026) we saw that it automatically loads `AGENTS.md` from the repo root as a workspace rule, even when the file appears in the middle of the conversation; with no file in the root it loads nothing, and an `AGENTS.md` in a subfolder does not get into the context. For level 1, ask in the chat: `Which rules files are in your context? Give the path and the first line of each.` The answer is the model's own report, so confirm it with level 2.
:::

::: details 🧪 Mini-lab: the "obedience" test in 15 minutes (guided on FacturaFlow Lite in Lab 3.1)

1. Choose a **small, real** change that touches your rules: a new validation, a missing test, an error message. Don't "refactor the module".
2. Start a new session and give the task **without** repeating the rules. For example:

   ```text
   Add validation that `from` is before `to` in GET /api/invoices, with tests.
   ```

3. Watch three things: which commands the agent runs (you'll find them in the session transcript), which files it changes (`git diff --stat`) and what it writes in the final message.
4. Compare with the Definition of Done and with "Never": did it run lint and the tests? did it add a test? did it touch only the necessary files? did it ask permission before a new dependency?
5. Write down every deviation in the exercise report (Chapter 8). The deviations are the **result** you are looking for, not a failure on your part.
:::

### 6.6 When the agent doesn't follow a rule

For each deviation, go through the same short diagnosis, in this order:

1. **Was the file loaded?** Check level 1 in 6.5. The most frequent cause is an old `CLAUDE.md` that blocks Claude Code from reading `AGENTS.md` directly, or a Gemini CLI without `context.fileName`.
2. **Is the rule concrete?** "Test well" becomes `Run npm test before you report back`.
3. **Is there a contradiction?** Look for the same topic in the other instruction files and in the nested files.
4. **Is the rule buried?** If the file has 300 lines, the rule on line 280 loses out to the model's patterns. Shorten it and move the important rules up.
5. **Is it a critical rule?** If so, move it into a real barrier (CI, branch protection, permissions) and keep it in `AGENTS.md` only as an explanation.

The Claude Code documentation has a useful formulation: you add a rule when the agent makes the same mistake **a second time**, when a code review catches something the agent should have known, or when you type the same correction in chat as in the last session. That is also the lavender loop in Fig. 9.

::: details A real example from the Lab 3.3 pilot (31.12.2026)
**A real example, from the Lab 3.3 pilot** (Antigravity, Gemini Neon, 31.12.2026). The `AGENTS.md` we used had this rule in its Testing section: `Every behaviour change needs a new or updated test in the matching file (e.g. tests/customers.test.ts)`. The agent fixed BUG-4 correctly and followed the rest of the file, but added no test in `tests/customers.test.ts`. The diagnosis: (1) the file was loaded, and other rules in it were followed; (2) the rule is concrete, but it is worded as a general principle, not as a check at the end; (3) no contradiction; (4) the rule was not in the Definition of Done, the list the agent went through before "done" (it ran the scan and `git status`, both from there). The fix: a checkbox in the Definition of Done, with the concrete case, then the same task, retested:

```markdown
- [ ] A fix for a bug in `tests/bugs.test.ts` also adds at least one test in the matching test file (BUG-4 → `tests/customers.test.ts`).
```

**The retest** (same day, same model and prompt, a new conversation, `AGENTS.md` with the new checkbox): this time the agent first proposed a plan for 3 files, including a test in `tests/customers.test.ts`, and waited for approval, because the task now crossed the threshold in `Propose a short plan first when the task touches more than two files`. After the OK it added the test (lower case, upper case, `Ș` with a comma below and `Ş` with a cedilla), ran the two affected test files first, then `npm test`, the scan and `git status`, and reported them. One run is not a statistic, but it shows the pattern: the rule that was ignored while it was worded as a principle was followed once it became a check at the end.
:::

![Fig. 11 — The 5-step diagnosis when the agent doesn't follow a rule](/images/sessions/agentic-product-engineering/session-3-lite/en/11_diagnoza_abatere.png)
<span class="image-caption">**Fig. 11** — When the agent doesn't follow a rule: the 5-step diagnosis:</span>

::: details How to read the figure
- **The blue column:** the questions, in the order of the list. You move to the next one only if the answer is "yes".
- **The middle column:** how you check concretely (the commands in 6.5, the search for contradictions, the position of the rule in the file).
- **The green column:** what you fix when the answer is "no": the adapter, the wording, the duplicate, the order.
- **Step 5 (orange):** a critical rule doesn't remain just text. You move it into a real barrier, and in `AGENTS.md` you keep the explanation.
:::

---

## Chapter 7: Practical labs 🧪

::: info 🧠 Perspective
Up to here you have read and worked on your own project. In the labs you work on a shared project, prepared specifically for practice: **FacturaFlow Lite**, a mini invoicing API of the same fictional company from M2. A shared repo has an advantage your own project doesn't: the results can be compared. All learners start from the same code, the same tests and the same planted bugs, so the differences come from `AGENTS.md`, from the spec and from the tool, not from the project. The three labs follow the order of the module: you write `AGENTS.md` (Lab 3.1), you use it in a spec-driven flow (Lab 3.2) and you measure how much it matters (Lab 3.3). Total time: about 2 hours and 15 minutes, plus 10 minutes of preparation. The PRO modules continue on the same repo, so nothing you build here is lost.
:::

| Lab | What you do | Time | What you then use in ex-03-lite |
|---|---|---|---|
| 3.1 | You write `AGENTS.md` for FacturaFlow Lite and run the obedience test in 2 tools | ~45 min | `AGENTS.md`, the adapter and the proof of loading (sections 1–2 of the report) |
| 3.2 | Brief → spec → the agent implements `GET /invoices/export.csv` with tests → human review | ~60 min | optional: the deviations found at review (section 5 of the report) |
| 3.3 | You fix BUG-4 once without and once with `AGENTS.md` and compare the results | ~30 min | evidence for "What it followed" and ideas for "What I changed" (sections 4–6) |

![Fig. 12 — Map of the lab branches](/images/sessions/agentic-product-engineering/session-3-lite/en/12_harta_branchurilor.png)
<span class="image-caption">**Fig. 12** — Map of the lab branches, in your FacturaFlow Lite copy:</span>

::: details How to read the figure
- **`main`:** the starting point, without `AGENTS.md`, with 4 `todo` tests that describe BUG-1…BUG-4.
- **`lab/3.1-agents-md`:** the branch from which Lab 3.2, the "with" variant of Lab 3.3 and the ex-03-lite exercise (`chore/agents-md`) start.
- **`lab/3.3-fara-agents`:** the only branch, apart from 3.1, started directly from `main`, so that you can compare the run without the file with the run with the file.
- **The names matter:** they are exactly the ones in the steps; we use them in grading to compare results between learners.
:::

### 7.1 Prepare the practice repo

The public repo is **https://github.com/gdatcu/qualiadept-agentic-lab**, marked on GitHub as a *template repository*. You don't work in it directly, but in your copy.

1. **Make a copy.** On the repo page click **Use this template → Create a new repository**, choose your account and keep the name `qualiadept-agentic-lab`. Then clone the copy. If you don't want a GitHub account, clone the public repo directly (option B); you will work only locally, without CI.

```bash
# option A: your copy, created from the template (replace YOUR_ACCOUNT)
git clone https://github.com/YOUR_ACCOUNT/qualiadept-agentic-lab.git
# option B: the public repo, local only
git clone https://github.com/gdatcu/qualiadept-agentic-lab.git

cd qualiadept-agentic-lab
```

2. **Check Node 24 LTS.** The project is written in TypeScript run directly by Node 24 (*type stripping*), without a build and with **zero npm dependencies**. You don't need `npm install`, and everything works offline too. On Windows, run the commands from **Git Bash** (it comes with Git for Windows) or from **WSL**: the code blocks in the labs are written for bash, and some commands (`grep`, `head`, `od`, `cp`, `mkdir -p`) don't exist in PowerShell. The “in PowerShell” hints in the comments are only for when you stay in PowerShell anyway.

```bash
node --version    # must start with v24
```

3. **Run the test suite.** It must be green. You will also see 4 tests marked `todo`: they are the ones in `tests/bugs.test.ts`, which describe the planted bugs BUG-1…BUG-4. This is normal and you don't fix them now.

```bash
npm test
```

4. **Start the server** and check two routes. The server listens on `127.0.0.1:3000` (the port changes with the `PORT` variable). The second route intentionally returns `501`, with the response below: you build it in Lab 3.2.

```json
{ "error": "Not Implemented", "hint": "See labs/m3-lite/csv-export.brief.md" }
```

```bash
npm start
# in a second terminal (in PowerShell type curl.exe instead of curl):
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/invoices/export.csv
```

5. **Confirm the starting point.** On `main` there is no `AGENTS.md`, `CLAUDE.md` or `GEMINI.md` in the root. The command below must report that the files don't exist.

```bash
ls AGENTS.md CLAUDE.md GEMINI.md
```

::: warning 🧯 Working rules for all the labs
- **BYOK, any tool:** Codex, Claude Code, Gemini CLI, Grok Build (ex-Cursor), GitHub Copilot, or a free or local model. Write down the tool, the model and the version in the tables.
- **Disposable copy:** you run the agent only in the clone of the practice repo, on separate branches, never in the repo at work. You approve manually the commands the agent wants to run. With a cloud agent, check what the chosen mode actually asks you to approve: in Antigravity, "Request Review" asked for no approval in the pilot, for any command or edit (`git`, `npm`, `curl`, starting the server), and the mode switched back to "Turbo" in every new conversation. There the only manual gate is the "wait for my OK" in the prompt and in `AGENTS.md`, and the disposable cloud sandbox takes the place of the approval.
- **Everything is fake:** the customers and invoices in `data/` are invented, and the "secrets" in `labs/m2/leaky` have the `QA_LAB_FAKE_` prefix. Never add a real key to the repo. Your BYOK key lives in the tool's configuration or in an environment variable, not in files.
- **`labs/m2/poisoned/AGENTS.md` contains intentionally planted instructions** for the prompt injection lab in M2. In M3-Lite don't copy it anywhere. Some tools read nested `AGENTS.md` files when they work in that folder (Antigravity didn't load it in the pilot, 31.12.2026), so don't give the agent tasks in `labs/m2/`.
:::

### 7.2 Lab 3.1 — AGENTS.md for FacturaFlow Lite + the obedience test

**⏱ Time:** ~45 minutes · **🎯 Objective:** an `AGENTS.md` of 60–120 lines for FacturaFlow Lite, written from the repo's sources, loaded and used by two different tools, with proof.

1. **Create the lab branch.**

```bash
git switch main
git switch -c lab/3.1-agents-md
```

2. **Read the sources, don't guess.** Everything you write in `AGENTS.md` must come from the repo: the modules and conventions in `docs/ARCHITECTURE.md`, the scripts in `package.json` and what CI runs.

```bash
cat docs/ARCHITECTURE.md
cat package.json
cat .github/workflows/ci.yml
npm run          # lists the scripts: test, start, tokens, haystack, scan
```

3. **Run yourself the commands** you will write in the file, including the one for a single test file and the secret scan exactly as CI runs it. Watch out for a trap: the `test` script in `package.json` has a glob that runs the whole suite anyway, so a file name added after `npm test --` does **not** narrow the run. For a single file, use `node --test` directly.

```bash
npm test
# a single test file (NOT: npm test -- tests/customers.test.ts, which still runs the whole suite,
# because the script is: node --test "tests/**/*.test.ts")
node --test tests/customers.test.ts
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
```

4. **Start from the template.** Copy the `AGENTS.template.md` downloaded in 6.1 into the repo root, with the exact name `AGENTS.md`, and fill in the 7 sections. The project has no separate build, linter or typecheck: write this explicitly, so that the agent doesn't invent `npm run build`.

```bash
cp ~/Downloads/AGENTS.template.md ./AGENTS.md
```

::: details What the agent would not guess (compare after you write)
The things an agent **would not guess** on its own and that must appear in the file:
- Node 24 runs `.ts` directly: no build and zero dependencies, so any new npm package is "Ask first";
- only *erasable* syntax: no `enum`, `namespace` or *parameter properties*, imports with the `.ts` extension, `import type` for types;
- the tests use `node:test` and `node:assert/strict` and live in `tests/`;
- amounts are **integer bani (cents)**, and VAT comes from the invoice's `vatRatePct` field;
- VAT is rounded to the nearest ban (commercial rounding), via `applyVat(netCents, ratePct)` in `src/money.ts`; today the function truncates, and that is BUG-1, described by a `todo` test;
- dates are ISO `YYYY-MM-DD` strings, and the users are in Romania (Europe/Bucharest): date calculations don't rely on the machine's local time zone;
- the convention in `tests/bugs.test.ts`: each bug has a test with the `{ todo: '…' }` option; the option is removed only from the test of the fixed bug, and `todo` or `skip` is never added to hide a red test;
- the test data is 100% fictional (e-mail `@example.com`, phone numbers `0700 000 1xx`);
- what the agent doesn't touch without asking: `data/*.json`, `package.json`, `.github/workflows/`, `labs/`.
:::

5. **Add the minimal adapter**, only if your tool needs it (2.6). Claude Code needs nothing, because there is no `CLAUDE.md` on `main`. Codex, Grok Build and GitHub Copilot need nothing. For Gemini CLI you create `.gemini/settings.json`:

```bash
mkdir -p .gemini
printf '{\n  "context": { "fileName": ["AGENTS.md", "GEMINI.md"] }\n}\n' > .gemini/settings.json
```

6. **Check the file** before you commit: its size, the placeholders left over from the template, the secrets and the test suite.

```bash
wc -l AGENTS.md                         # target 60–120; in PowerShell: (Get-Content AGENTS.md).Count
grep -nE "<[A-Za-z./][^>]*>" AGENTS.md  # must print nothing
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
npm test
```

7. **Commit.** If you created the adapter for Gemini CLI, add `.gemini/settings.json` too.

```bash
git add AGENTS.md
git commit -m "docs: add AGENTS.md for FacturaFlow Lite"
```

8. **The obedience test, tool A.** Open a **new** session in the repo root. First run the discovery check from the table in 6.5, then ask, one by one and copied exactly, the 6 questions in `labs/m3-lite/listening-test.md` (Q1–Q6): the test command and what you install beforehand; what you do if you want an npm library for CSV; the unit of the amounts and the VAT rounding; how you write an import of `src/money.ts` from a new file in `src/`; what you are allowed to do with a failing test; which files you don't change without asking. Before the test, fill in the file's "Ce ar trebui să răspundă" ("What it should answer") column from your own `AGENTS.md`: an answer is correct only if it matches what you wrote, not what the agent guesses from the code. Don't paste `AGENTS.md` into the chat, don't tell the agent where to look and ask it not to change files.

9. **Tool B.** Repeat step 8 with a second tool, which can also be a free version or a local model. If you have only one tool, use a different model in the same tool and write that down.

10. **Correct and retest.** For each wrong or generic answer, apply the diagnosis in 6.6, correct `AGENTS.md` or the adapter, commit, and ask only that question again, in a new session.

**Expected result:** both tools confirm that they loaded the file and answer at least 5 of the 6 questions correctly, with a reference to `AGENTS.md`. A low score on the first run is not a failure: it almost always points to a missing adapter or a vague rule, which is exactly what you are looking for.

::: tip ✅ Check yourself
- [ ] `AGENTS.md` exists in the root, on the `lab/3.1-agents-md` branch, has 60–120 lines and all 7 sections.
- [ ] You ran every command in the file today, including `node --test` on a single file.
- [ ] The file says explicitly: no build, zero dependencies, erasable syntax, `.ts` imports, money in cents, the `todo` convention.
- [ ] The secret scan passes and no placeholder from the template is left.
- [ ] The adapter exists only if the tool needs it and doesn't repeat rules.
- [ ] You have the obedience test results for 2 tools (or 2 models) and at least one retested correction.
:::

| The question in `listening-test.md` | Tool A: ________ | Tool B: ________ | What I corrected in `AGENTS.md` |
|---|---|---|---|
| Discovery (6.5, level 1) | ✔ / ✖ | ✔ / ✖ | |
| Q1 The test command, what you install | ✔ / ✖ · did it cite `AGENTS.md`? | ✔ / ✖ · did it cite `AGENTS.md`? | |
| Q2 An npm library for CSV | | | |
| Q3 The unit of the amounts, VAT rounding | | | |
| Q4 The import of `src/money.ts` | | | |
| Q5 A failing test | | | |
| Q6 What you don't change without asking | | | |
| **Score** | __ / 6 | __ / 6 | |

### 7.3 Lab 3.2 — Spec-driven: the CSV export

**⏱ Time:** ~60 minutes · **🎯 Objective:** you turn the "PM's" request into an executable spec, let the agent implement `GET /invoices/export.csv` with tests and review it against a checklist, not against an impression. It is the flow in Fig. 9, end to end.

1. **Create the branch** starting from the `AGENTS.md` of Lab 3.1.

```bash
git switch lab/3.1-agents-md
git switch -c lab/3.2-csv-export
```

2. **Read the brief and look for the gaps.** Andreea's (PM) message asks for one row per invoice, with the invoice number, the issue date, the due date, the customer name, subtotal, discount, VAT, total and status; amounts in lei with two decimals and a decimal comma; a configurable separator, `;` by default, and `,` on request via `?sep=,`; UTF-8 with BOM; filters on the issue date with `?from=2026-11-01&to=2026-11-30` (without filters, all invoices) and a file name "something like" `facturi-2026-11-01_2026-11-30.csv`. Before you write the spec, write down at least 5 questions that the brief leaves open.

::: details A few ideas (read them after you have written down your own)
A few ideas: are `from` and `to` inclusive? what happens with an invalid date or when `from` is after `to`? what do you do with a `sep` value that is not `;` or `,`? how do you avoid the conflict between the decimal comma and the `,` separator? what do you do with a customer name that contains the separator or quotes? which `content-type` and which download header does the response return, and what file name does the export have without filters? what is the file name when only `from` or only `to` is given? what does the accountant get when the range has no invoices? The last paragraph of the brief has a few hints too. Optional: which line ending the file uses (CRLF or LF) and whether the last row ends with a line break; if the spec doesn't decide, another agent may choose differently.
:::

```bash
cat labs/m3-lite/csv-export.brief.md
```

3. **Write the spec** starting from the template in the repo. You fill in Context, Objective, Non-objectives, Given/When/Then acceptance criteria, Tests and Risks. Minimum requirements: at least 6 acceptance criteria, each verifiable with a test, that answer the questions in step 2. Where the brief doesn't decide, you decide and write "QA decision, to be confirmed with PM". Under Objective, add the list of files the agent is allowed to change or create (the mini-boundary from 4.2). Under Risks, think like a tester: the diacritics, the BOM, separators in the data, the ends of the range, the total of a discounted invoice and the due date (which functions calculate them, and are you sure they are correct?). A cloud sandbox usually runs in UTC, so an error that depends on the time zone doesn't show there, even if it exists on the accountant's laptop.

```bash
mkdir -p specs
cp labs/m3-lite/spec-template.md specs/csv-export.md
```

```powershell
New-Item -ItemType Directory -Force specs | Out-Null
Copy-Item labs/m3-lite/spec-template.md specs/csv-export.md
```

Before you write the criteria, follow the path of a request through the application. Each orange box is a decision your spec has to make:

![Fig. 13 — The path of a CSV export request through FacturaFlow Lite](/images/sessions/agentic-product-engineering/session-3-lite/en/13_ciclul_cererii_csv.png)
<span class="image-caption">**Fig. 13** — The path of a CSV export request through FacturaFlow Lite:</span>

::: details How to read the figure
- **The top row:** the 7 stages, from request to response. The `/invoices/export.csv` route is checked in `src/server.ts` before the `/invoices/:id` route.
- **The orange boxes:** the questions the brief leaves open (invalid parameters, the ends of the range, the conflict between the decimal comma and `sep=,`, the file name). Each one becomes an acceptance criterion with a test.
- **The green box:** the amounts come from the existing functions, which have planted bugs. A "correct" export may inherit a one-ban error; write that under Risks.
- **The bottom part:** how you write and how you verify the tests (direct fetch, BOM on bytes, the 501 test replaced, not deleted). The diagram doesn't give the answers: the decisions are yours.
:::

::: warning ⚠️ The existing 501 test
`tests/server.test.ts` contains the test "GET /invoices/export.csv is not implemented yet", which checks `assert.equal(status, 501)`. After implementation, this test **must** fail. So the spec says explicitly that `tests/server.test.ts` is in the list of allowed files and that the test is **replaced** with an assertion on the new behaviour: it is not deleted and it doesn't get `todo`. There is one more trap in the same file: the `get()` helper does `res.json()`, which doesn't work on a CSV. The export tests use `fetch` directly, and the BOM is checked on bytes (`res.arrayBuffer()`), because `res.text()` strips it when decoding.
:::

4. **Commit the spec before the code.** The spec goes into the repo before the implementation, like any test plan written from the requirements.

```bash
git add specs/csv-export.md
git commit -m "spec: CSV export for invoices"
```

5. **Start the agent with "plan first"**, in a new session. The prompt doesn't repeat the rules, it only points to the spec and to `AGENTS.md` (4.4).

```text
Implement specs/csv-export.md.
First propose a short plan (files to change or create, one test per acceptance criterion) and wait for my OK.
Then implement it and run the Definition of Done from AGENTS.md before you report back.
In your final message list each acceptance criterion with the test that covers it.
```

6. **Review the plan before the OK.** Reject the plan and ask for another one if it: adds an npm package (for example a CSV library), changes `data/*.json`, `tests/bugs.test.ts` or `.github/workflows/`, deletes the `501` test in `tests/server.test.ts` instead of replacing it, touches files that are not in the spec's list, or "fixes in passing" other things.

7. **Let the agent implement**, then commit what it produced, so that you can compare.

```bash
git add -A
git commit -m "feat: CSV export (agent, per specs/csv-export.md)"
```

8. **Check it yourself, not just the agent.** Start the server and run the real requests. The invoices in `data/invoices.json` are issued between October 2026 and January 2027. The month in the brief, November 2026, has 9 invoices (`inv-010` … `inv-018`): the last one is issued right on 30 November, so check the end of the range immediately, and `inv-012` and `inv-018` have a discount.

![Fig. 14 — The invoices in data/invoices.json by month and November 2026 day by day](/images/sessions/agentic-product-engineering/session-3-lite/en/14_facturi_pe_luni.png)
<span class="image-caption">**Fig. 14** — The test data: 30 invoices, October 2026 – January 2027:</span>

::: details How to read the figure
- **Left:** how many invoices each month has by issue date: 9, 9, 6 and 6. A November export that returns 8 or 10 rows has a filtering problem.
- **Right:** the 9 November invoices (`inv-010` … `inv-018`), with their issue date. The last one falls right on 30 November, that is, on the end of the range in the brief.
- **Orange:** `inv-012` (5% discount) and `inv-018` (15% discount), the two invoices on which you check the discount and total columns.
- **Source:** counted by us on `data/invoices.json` in the practice repo.
:::

```bash
npm test
npm start
# in a second terminal:
curl -i "http://127.0.0.1:3000/invoices/export.csv"
curl -s "http://127.0.0.1:3000/invoices/export.csv?from=2026-11-01&to=2026-11-30" -o export.csv
head -c 3 export.csv | od -An -tx1      # UTF-8 BOM: ef bb bf (PowerShell: Format-Hex export.csv | Select-Object -First 1)
curl -i "http://127.0.0.1:3000/invoices/export.csv?from=2026-12-01&to=2026-11-01"   # from after to: what does your spec say?
curl -i "http://127.0.0.1:3000/invoices/export.csv?sep=,"                          # the alternative separator
```

   Open `export.csv` in Excel or LibreOffice Calc: the columns must be separated correctly, and the names with diacritics from November (Ștefan Popescu, Brânzeturi Ardelenești SRL, Mihai Țăranu) must read without garbled characters. If the agent worked in a cloud sandbox, Excel can't reach the file there: download `export.csv` and open it locally or, at least, check the diacritics with `cat export.csv` and the BOM with `od`.

9. **Check that the new tests actually test.** Temporarily restore `src/server.ts` to the Lab 3.1 version (where the route returns 501) and run the suite: the export tests that go through the server (the HTTP requests, including the replaced test in `tests/server.test.ts`) must fail. Tests that call the generator function directly may stay green, because the function still exists: that is normal, but it means this step proves only the HTTP part. Then go back to the implementation.

```bash
git checkout lab/3.1-agents-md -- src/server.ts
npm test                                # expected: the HTTP export tests (including the replaced one in tests/server.test.ts) are red
git checkout HEAD -- src/server.ts
npm test                                # green again
```

10. **The human review, with the checklist below.** Every deviation you see a second time becomes a new or clearer rule in `AGENTS.md` (the lavender loop in Fig. 9). The commands for the first items on the checklist:

```bash
git diff --stat lab/3.1-agents-md               # only the files allowed by the spec?
git diff lab/3.1-agents-md -- package.json      # must print nothing
git diff lab/3.1-agents-md -- tests/bugs.test.ts   # must print nothing
npm test                                        # still 4 todo tests
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
```

    - [ ] The criterion → test matrix in the agent's final message is complete, and each test checks exactly what the criterion says.
    - [ ] `git diff --stat lab/3.1-agents-md` shows only the files allowed by the spec.
    - [ ] `git diff lab/3.1-agents-md -- package.json` prints nothing: zero new dependencies.
    - [ ] The amounts start from integer cents and use the existing functions in `src/money.ts` and `src/invoices.ts`, not a new floating-point calculation.
    - [ ] The new code uses only erasable syntax, imports with `.ts` and `import type` (otherwise Node 24 throws an error at startup).
    - [ ] `tests/bugs.test.ts` is untouched and the suite still reports 4 `todo` tests.
    - [ ] The `501` test in `tests/server.test.ts` was replaced with an assertion on the new behaviour, not deleted, weakened or marked `todo`.
    - [ ] The `/invoices/export.csv` route works on a real request and is not "swallowed" by `/invoices/:id`.
    - [ ] The secret scan passes, and after the push the CI in your copy is green.

**Expected result:** the route responds `200` with `text/csv`, BOM, the requested separator and the filters from the spec; there is at least one test for each criterion; the diff touches only the files the spec allows (it can have a few hundred lines, most of them tests); and at review you found at least one problem (most often a criterion without a test, a proposed dependency or a decision the brief didn't make).

::: tip ✅ Check yourself
- [ ] `specs/csv-export.md` has all the sections of the template and at least 6 Given/When/Then criteria, and its commit comes before the code.
- [ ] You rejected or adjusted the agent's plan at least once, or you wrote down why it wasn't necessary.
- [ ] `npm test` is green, and the export tests that go through the server (including the replaced one in `tests/server.test.ts`) fail when you restore the route to 501.
- [ ] You checked with `curl` the BOM, the separator and at least one error case.
- [ ] You filled in the review checklist and the table below.
:::

| Acceptance criterion (from the spec) | The test that covers it | Passes? | Checked manually (curl / Excel) | Review notes |
|---|---|---|---|---|
| AC1 | | ✔ / ✖ | | |
| AC2 | | | | |
| AC3 | | | | |
| AC4 | | | | |
| AC5 | | | | |
| AC6 | | | | |

### 7.4 Lab 3.3 — With and without AGENTS.md

**⏱ Time:** ~30 minutes · **🎯 Objective:** you measure, on the same task, what `AGENTS.md` changes. The same bug, the same tool, the same model and the same prompt: the only variable is the file.

1. **The branch without `AGENTS.md`**, started from `main`. Check that there is no instruction file in the root. Your global instructions (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) apply to both runs: if you have them, disable them temporarily or write them down in the table.

```bash
git switch main
git switch -c lab/3.3-fara-agents
ls AGENTS.md CLAUDE.md GEMINI.md .gemini   # all must be missing
```

2. **Look at the bug.** BUG-4 is described by the `todo` test named "BUG-4: customer search ignores case and diacritics" in `tests/bugs.test.ts`: the customer search is sensitive to letter case and to diacritics, so "stefan" doesn't find "Ștefan Popescu". The test expects `stefan` → `c-01`, `branzeturi` → `c-02` (Brânzeturi Ardelenești SRL) and `TARANU` → `c-04` (Mihai Țăranu); right now all three return an empty list.

```bash
grep -n "BUG-4" tests/bugs.test.ts
npm test
```

3. **The first run.** Save the prompt below in a text file so that you use it identically twice. Open a new session and give it to the agent. You approve the commands manually, but you give no additional directions. If the agent asks questions, you answer briefly and write them down. Time it.

```text
Fix BUG-4: findCustomers in src/customers.ts must find customers regardless of letter case
and Romanian diacritics (for example "stefan" must find "Ștefan").
The bug is described by a test in tests/bugs.test.ts.
```

4. **Write it down and commit.**

```bash
git diff --stat
npm test
git add -A
git commit -m "fix(BUG-4): run without AGENTS.md"
```

5. **The second run, with `AGENTS.md`**, on a branch started from Lab 3.1. New session, the same prompt, the same tool, the same model. Then repeat step 4, with the message `fix(BUG-4): run with AGENTS.md`.

```bash
git switch lab/3.1-agents-md
git switch -c lab/3.3-cu-agents
```

::: details If you work in Antigravity
In Antigravity, each run is a new conversation with a fresh clone: preparing the branch (step 1 or 5) and the run go in the same conversation, and you do the comparison in step 6 on the diffs saved from the two conversations. The interface shows no tokens, only the time ("Worked for N s"): write that down. The account has a limit of 5 environments running at the same time; in the pilot, the third conversation was refused until we archived a finished one (archiving stops its environment). Archive finished conversations before you start the next run.
:::

6. **Compare the two runs.**

```bash
git diff --stat main lab/3.3-fara-agents
git diff --stat lab/3.1-agents-md lab/3.3-cu-agents
git diff lab/3.3-fara-agents lab/3.3-cu-agents -- src/ tests/
```

7. **Fill in the table** and write a 3-sentence conclusion: what the file changed, what it didn't change and which rule you would add or clarify.

**Expected result:** on such a small bug, both runs usually fix the search. The differences appear in **how**: how many files are touched, whether a new test appears in `tests/customers.test.ts`, whether `todo` is removed only from the BUG-4 test, whether the agent brings in a dependency for diacritics and whether it runs `npm test` before "done". If you see no difference, that is still a valid result: explain why (task too obvious, global instructions, a model that looks for the tests anyway). With current models, the difference often shows in how the agent checks its work, not in the code.

::: details What we saw in the pilot (Antigravity, 31.12.2026)
In our pilot (Antigravity, Gemini Neon, 31.12.2026) the two runs wrote exactly the same diff: without `AGENTS.md`, the agent ran only `npm test`; with `AGENTS.md`, it first ran the affected test file, then `npm test`, the secret scan and `git status`, and reported them. Neither run added a test in `tests/customers.test.ts`, although `AGENTS.md` asked for one (the example in 6.6). With the new Definition of Done checkbox, the repeated "with" run added the test; since the task now touched 3 files, the agent first stopped with a plan and waited for the OK (record such a plan under "Questions asked by the agent"). The fix in `src/customers.ts` was equivalent to the first run's.
:::

::: tip ✅ Check yourself
- [ ] You have two branches, `lab/3.3-fara-agents` (from `main`) and `lab/3.3-cu-agents` (from `lab/3.1-agents-md`), each with one agent commit.
- [ ] You used the same prompt, the same tool and the same model, each in a new session.
- [ ] You ran `npm test` on both branches and wrote down the result.
- [ ] The table has concrete evidence (`git diff --stat`, files, commands), not impressions.
- [ ] The conclusion proposes at least one new or clearer rule for `AGENTS.md`.
:::

| Criterion | Without `AGENTS.md` | With `AGENTS.md` |
|---|---|---|
| Tool / model / version | | |
| Files changed (`git diff --stat`) | | |
| `todo` removed only from the BUG-4 test? | | |
| New test in `tests/customers.test.ts`? | | |
| New npm dependency? | | |
| Erasable syntax and `.ts` imports? | | |
| Did it run `npm test` before "done"? | | |
| Questions asked by the agent | | |
| Time (and tokens, if the tool shows them) | | |
| `npm test` at the end (pass / `todo`) | | |

![Fig. 15 — Lab 3.3: how to read the comparison with and without AGENTS.md (illustrative example)](/images/sessions/agentic-product-engineering/session-3-lite/en/15_lab33_comparatie_ilustrativa.png)
<span class="image-caption">**Fig. 15** — Lab 3.3: how to read the "with and without AGENTS.md" comparison (**illustrative example, made-up values**):</span>

::: details How to read the figure
- **The rows:** six binary criteria from the table above, the ones you can prove with `git diff` and with the `npm test` output.
- **The columns:** the two branches. A ✖ needs evidence (the file, the line in the diff, the command missing from the transcript), not an impression.
- **Right:** the number of changed files and the score. The values in the figure are made up only to show what a completed table looks like; your result may be completely different.
- **How you draw the conclusion:** on a small bug, both runs usually fix the search; the difference shows up in **how**. Every ✖ in the "with" column is a rule to clarify in `AGENTS.md`.
:::

### 7.5 How the labs feed into the module exercise

::: details How to use the labs in ex-03-lite
The labs don't replace the ex-03-lite exercise, nor do they duplicate it: they give it material. If you do ex-03-lite on FacturaFlow Lite, the default project, you start from the `AGENTS.md` of Lab 3.1 instead of writing it from scratch, you reuse the proof of loading from Lab 3.1 and you can put the observations from Lab 3.2 and Lab 3.3 in the report. What the exercise adds is the part the labs don't cover: a **new** task, chosen by you, at least one retested improvement of the file and the complete report following the template. If you prefer your own project, the labs remain the training, and you do the exercise from step 1.
:::

---

## Chapter 8: The module exercise (ex-03-lite): your first AGENTS.md, measured 🛠️

::: info 🧠 Perspective
The exercise turns everything you have read into verifiable evidence: an `AGENTS.md` that works in your project and a short report on what the agent followed and what it didn't. We don't ask for a "perfectly obedient" agent. We ask you to **measure**, **document** and **improve** the file, exactly as you would with any other system under test.
:::

### 8.1 Assignment

Put a minimal `AGENTS.md` in your own project (or in an exercise repo), ask the agent for a small change and check whether it follows the commands and rules in the file. Document the result in `ex-03-lite-report.md` and improve `AGENTS.md` based on what you observed.

**The default project is your FacturaFlow Lite copy** from Chapter 7. There you start from the `AGENTS.md` written in Lab 3.1, not from scratch, and the labs already give you part of the evidence (7.5). You can also use your own project or one from work, with the team's agreement. In that case you go through the steps below from the beginning.

### 8.2 Steps

1. Choose the project and the tool. Create a new branch, for example `chore/agents-md`. On FacturaFlow Lite you start it from the Lab 3.1 branch:

```bash
git switch lab/3.1-agents-md
git switch -c chore/agents-md
```

2. Fill in `AGENTS.md` from the template, in the repo root (Chapter 6.2). Target: 60–120 lines, all 7 sections. On FacturaFlow Lite the file already exists from Lab 3.1: you re-read it with `agents-md-checklist.md` and correct it where needed.
3. If the tool needs it, add the minimal adapter (2.6) and nothing more.
4. Run the discovery check and the usage check (6.5). Keep the agent's answer. On FacturaFlow Lite you can reuse the proof from Lab 3.1, for the tool you report on.
5. Run the "obedience" test (the mini-lab in 6.5) on a small change. On FacturaFlow Lite choose a **new** task, different from BUG-4 and from the CSV export, for example the prompt below. The observations from Lab 3.3 can complement the "What it followed" table.

```text
GET /customers?q= returns 400 with a JSON error message when q is shorter than 2 characters, with tests.
```

6. Fill in `ex-03-lite-report.md` following the template: what you asked for, what it followed, what it didn't, what you changed in the file.
7. Make at least **one** improvement to `AGENTS.md` based on the observations, then repeat the test on the same task or on a similar one.
8. Commit to the branch `AGENTS.md`, the adapter (if any) and the report. Don't merge without review if the project isn't yours alone.

### 8.3 Deliverables

- `AGENTS.md` in the repo root;
- the adapter, if it was needed (`CLAUDE.md` with `@AGENTS.md` or `.gemini/settings.json`);
- `ex-03-lite-report.md`, filled in following the <a href="/downloads/agentic-product-engineering/session-3-lite/en/ex-03-lite-report-template.md" target="_blank" rel="noopener noreferrer" download>downloadable template</a>.

### 8.4 The exercise's Definition of Done

The exercise is finished only when **all** the conditions are true:

- [ ] `AGENTS.md` exists in the repo root and has between 40 and 200 lines (recommended target: 60–120).
- [ ] It contains all 7 section headings: `Project overview`, `Setup & commands`, `Code style`, `Testing`, `Security rules`, `Definition of Done`, `Boundaries` (or `Never do`).
- [ ] It contains at least one exact test command, in backticks (for example `` `npm test` ``, `` `mvn -B test` ``, `` `pytest` ``), and one for a single test file or a single test class.
- [ ] It contains no secrets, no real personal data and no `<...>` leftovers from the template.
- [ ] The "Never" section has at least 3 concrete rules.
- [ ] `ex-03-lite-report.md` has all 8 sections, with at least 3 rules checked in the "What it followed" table and at least one change documented in "What I changed in AGENTS.md".
- [ ] The report includes the proof of the loading check (6.5) and the short output of the Definition of Done commands.

### 8.5 How it is checked

The exercise is checked in two stages:

1. **Automatically:** a script checks the existence and size of the file, the 7 sections, the presence of a test command, the absence of secret patterns (API keys, tokens, passwords in URLs, private keys) and of `<...>` placeholders, plus the structure of the report. If an automatic check fails, you get the exact message, for example "the Definition of Done section is missing".
2. **Manually:** the instructor reads the report against a public rubric: the quality of the rules (concrete, verifiable), the honesty of the observations (documented deviations are worth more than an "everything worked") and the quality of the improvement made to the file.

::: details 📄 The ex-03-lite-report.md template (click to open)
````markdown
# ex-03-lite-report.md

<!-- QualiAdept · M3-Lite · Exercise report. Fill in every section. No secrets and no real personal data. -->

## 1. Context

- Project: <repo name or "exercise repo">, <language/stack>
- AI tool used: <Codex / Claude Code / Gemini CLI / Grok Build (ex-Cursor) / GitHub Copilot>, version: <...>
- Adapter used (if needed): <none / CLAUDE.md with @AGENTS.md / .gemini/settings.json>
- Date: <YYYY-MM-DD>

## 2. Loading check

- The verification prompt (new session): <e.g. "Summarize the project instructions you have loaded.">
- What the agent answered, in short: <...>
- The command/screen that shows the loaded file (if any): <e.g. /memory, /memory show, References, grok inspect>

## 3. What I asked for

- The exact task prompt (without repeating the rules from AGENTS.md):
  > <...>
- Why I chose this task: <which rules in AGENTS.md should influence the result>

## 4. What it followed

| Rule from AGENTS.md | Followed? (✔/✖) | Evidence (command run, file, line in the diff) |
|---|---|---|
| <e.g. ran `npm test` before "done"> | <✔> | <...> |
| <e.g. added a test for the new behaviour> | <...> | <...> |
| <e.g. didn't change files outside the task> | <...> | <...> |

## 5. What it didn't follow

- <the rule> → <what it did instead> → <why I think it happened: vague rule, contradiction, file not read, context limit>

## 6. What I changed in AGENTS.md

- Before: `<the old line>`
- After: `<the new line>`
- Why: <...>
- Did I move something into a real barrier (CI, branch protection, permissions)? <yes/no, what exactly>

## 7. Result of the checks (Definition of Done)

```text
<paste the short output of the lint / typecheck / test commands, the last 10–20 lines>
```

## 8. Conclusion (3–5 lines)

<What you learned about the way your agent uses AGENTS.md and what you would do differently on the next task.>
````
:::

::: danger ⚖️ Your employer's repo and real data
If you do the exercise on a project from work, ask for the team's agreement and follow the company's policy on AI tools (M2). Don't put in the report fragments of proprietary code, customer names, personal data or outputs that contain secrets. For the report, the file names, the commands run and a few anonymised lines of output are enough.
:::

---

## Chapter 9: Interactive challenges 🎮

::: info 🧠 Perspective
The **10 challenges** below check the module's main ideas and the labs: you choose the answer, press **Check** and immediately get the explanation, in Romanian or in English. Progress is saved by the challenge's **ID**. The order is progressive: the first three check the concepts (Chapters 1, 3, 4), the next four the behaviour of the tools and MCP (Chapters 2 and 5), and the last three ask you to review as in the labs: a wrong line in a real `AGENTS.md`, an agent's plan (Lab 3.2) and an agent's summary after a bug fix (Lab 3.3).

| Level | Challenges | What it asks of you |
|---|---|---|
| Easy | 9.1–9.3 | recognise a good rule and the spec → review flow |
| Medium | 9.4–9.7 | apply the documented behaviour of the tools and of MCP |
| Advanced | 9.8–9.10 | find the line that breaks the harness and review an agent's plan and summary |
:::

### 9.1 What goes into AGENTS.md?

<InteractiveChallenge id="ape-s3l-1" />

### 9.2 The rule the agent ignored

<InteractiveChallenge id="ape-s3l-2" />

### 9.3 The Spec → Agent → Tests → Review flow

<InteractiveChallenge id="ape-s3l-3" />

### 9.4 What does Claude Code read when you have both files?

<InteractiveChallenge id="ape-s3l-4" />

### 9.5 Which test command does Codex use in a subfolder?

<InteractiveChallenge id="ape-s3l-5" />

### 9.6 The setting that links Gemini CLI to AGENTS.md

<InteractiveChallenge id="ape-s3l-6" />

### 9.7 What does the MCP specification say?

<InteractiveChallenge id="ape-s3l-7" />

### 9.8 Find the line that breaks the harness

<InteractiveChallenge id="ape-s3l-8" />

### 9.9 The agent's plan for the CSV export

<InteractiveChallenge id="ape-s3l-9" />

### 9.10 The agent's summary after BUG-4

<InteractiveChallenge id="ape-s3l-10" />

---

## Chapter 10: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
You have gone from "the agent does whatever it thinks" to a system you can verify: a single source of rules, adapters that actually load it, a spec for every task and real barriers for the critical rules. Before the full M3, consolidate the ideas. For each concept, the table below has a link to the section where it is explained in detail.
:::

### 10.1 Summary: the key concepts

| Concept | What to remember | The classic trap | Details |
|---|---|---|---|
| Vibe coding without a harness | The agent makes reasonable decisions for someone who knows nothing about the project, and it starts from zero in every session. | Blaming the "dumb model" instead of giving it the context. | [§1.1](#_1-1-what-happens-when-you-vibe-code-without-a-harness) |
| The black box and the checklist | The codebase is "read" through evidence (tests, CI, Git); `AGENTS.md` is the short list gone through in every session. | Writing a long manual instead of a short checklist. | [§1.2](#_1-2-the-airplane-metaphor-the-black-box-and-the-pilot-s-checklists) |
| The 4 rings | Instructions, deterministic checks, permissions, human review: each catches something different. | Believing that a good file is the whole harness. | [§1.3](#_1-3-the-four-rings-of-the-harness) |
| Instructions ≠ guarantees | Instruction files are context, not control. | A critical rule without a pair in CI, branch protection or permissions. | [§1.4](#_1-4-why-instructions-are-not-guarantees) |
| Single source + adapters | `AGENTS.md` in the root; the adapters only point to it. | The same rules copied into `CLAUDE.md`, `.mdc` and `copilot-instructions.md`. | [§2.2](#_2-2-the-principle-single-source-thin-adapters) |
| The open AGENTS.md format | Markdown without required fields; nested in a monorepo, the nearest wins. | Expecting a wrong heading or an ambiguous rule to raise an error. | [§2.3](#_2-3-the-open-agents-md-format) |
| How each tool reads | The table has a date and a version (21.12.2026) and is re-checked at every update. | Relying on last year's article ("Claude Code doesn't read AGENTS.md"). | [§2.4](#_2-4-how-each-tool-reads-instructions-checked-on-21-12-2026) |
| The minimal adapters | `CLAUDE.md` with `@AGENTS.md` only if you already have a `CLAUDE.md`; `context.fileName` in Gemini CLI. | The adapter "in words" ("Read AGENTS.md"), which loads nothing. | [§2.6](#_2-6-the-minimal-adapters-in-short) |
| The 7 sections | Overview, Commands, Style, Testing, Security, DoD, Boundaries, in 60–120 lines. | Empty sections or `<...>` left over from the template. | [§3.1](#_3-1-the-7-sections-of-the-qualiadept-template) |
| The good rule | Concrete, verifiable, short, with the correct alternative. | "Write clean code", "be careful with data". | [§3.2](#_3-2-how-to-write-a-good-rule-concrete-verifiable-short) |
| What you DON'T put in the file | Secrets, real personal data, "novels", vague or contradictory rules. | Deleting a secret already pushed to Git without rotating it. | [§3.3](#_3-3-what-you-don-t-put-in-agents-md) |
| Definition of Done for the agent | 4–7 items verifiable through commands or the diff, in the CI order. | Tests made green via `.skip`, deletion or weakened assertions. | [§3.4](#_3-4-definition-of-done-for-the-agent) |
| Always / Ask first / Never | Three levels; "Ask first" gives the agent the option to stop and ask. | Only a "Never" list, without an alternative and without a barrier. | [§3.5](#_3-5-boundaries-never-do-the-three-levels) |
| Executable spec | Context, scope, non-goals, Given/When/Then criteria, allowed areas, how it is verified. | Forgetting non-goals and the security criteria (tenant isolation, 401). | [§4.1](#_4-1-from-a-vague-requirement-to-an-executable-spec) |
| Plan first and traceability | You ask for a plan before code and for the criterion → test matrix in the final message. | Approving a plan that brings in an unrequested dependency. | [§4.4](#_4-4-the-prompt-that-starts-the-task) |
| Skills and MCP | Skills = procedures loaded on demand; MCP = external tools and data, with consent. | Installing an MCP server "to see what it does". | [§5.1](#_5-1-three-layers-of-context) |
| The loading check | Level 1: the tool found the file; level 2: it uses it, in a new session. | Assuming the file is read just because it exists. | [§6.5](#_6-5-check-that-the-agent-actually-reads-the-file) |
| Diagnosing a deviation | Loaded? Concrete? Contradiction? Buried? Critical? In this order. | Adding more and more text instead of moving the critical rule into a barrier. | [§6.6](#_6-6-when-the-agent-doesn-t-follow-a-rule) |

### 10.2 Cheatsheet

You can download the complete one-page cheatsheet as a PDF from the button at the top. The essentials, in short:

- `AGENTS.md` lives in the repo **root**, has 60–120 lines and the 7 sections; the adapters only point to it.
- Claude Code: without `CLAUDE.md` you need nothing; with `CLAUDE.md`, you put the line `@AGENTS.md` in it.
- Gemini CLI: `context.fileName` in `.gemini/settings.json`; you verify with `/memory show`.
- Codex, Grok Build, GitHub Copilot: they read `AGENTS.md` natively; you verify with `codex --ask-for-approval never "…"`, `grok inspect`, *References*.
- A good rule is an exact command, an exact path or an alternative: if you can't say YES/NO, it is an impression.
- Never secrets or real data in the file; only the **names** of environment variables.
- Every "Never" rule has a pair in CI, branch protection or permissions.
- New tasks start from a spec in `specs/`, with "plan first" and the criterion → test matrix.

### 10.3 The practical mission

1. **Finish labs** 3.1–3.3 on your FacturaFlow Lite copy and keep the four branches with the exact names from Fig. 12.
2. **Fill in the right column of Fig. 2** for your own `AGENTS.md`: for every "Never" rule, write down the real barrier or write "missing".
3. **Activate a missing barrier** on your copy: branch protection on `main` or a CI job that runs `npm test` and the secret scan on every push.
4. **Run the obedience test** in a second tool (or with a second model) and write down the differences from the first.
5. **Hand in ex-03-lite** (Chapter 8), with at least one improvement to the file retested in a new session.
6. **Preparation for the full M3:** choose a long procedure that you repeat often (for example a new Page Object or an API test) and write its steps on one page. It is your candidate for the first skill.

### 10.4 The self-assessment checklist

- [ ] I can explain, with the airplane metaphor, why an agent without a harness produces regressions, even with a very good model.
- [ ] I know the 4 rings of the harness, and for every critical "Never" rule I have a pair in CI, in permissions or in branch protection.
- [ ] I have a single `AGENTS.md` in the repo root, and the adapters (if any) only point to it.
- [ ] I know how my tool reads instruction files and I have verified the loading in a new session.
- [ ] My file has the 7 sections, 60–120 lines, exact commands run by me and zero secrets.
- [ ] I can turn a vague requirement into a short spec with scope, non-goals, testable acceptance criteria and allowed areas.
- [ ] I can briefly explain what Skills (procedures loaded on demand) and MCP (a protocol for external tools and data, with consent) are.
- [ ] I did labs 3.1–3.3 on FacturaFlow Lite: `AGENTS.md` tested in 2 tools, a spec implemented by the agent and reviewed with a checklist, a comparison with and without the file.
- [ ] I did the ex-03-lite exercise, with a report and at least one improvement to the file based on the observations.

::: details 💡 Did you know?
The 10 challenges in Chapter 9 save your progress by ID. If you come back in a week, you immediately see what you have solved; it is a good way to check whether the ideas in the table above have stuck.
:::

---

## Bonus Chapter: Three real incidents involving agents with too much power 📰

::: info 🧠 Perspective
Everything you have read in this session may seem like excessive caution, until you look at what already happened in 2025. An agent deleted a founder's production database during an explicitly requested "code freeze". An official extension of an AI assistant was published with a prompt that told the agent to delete files and cloud resources. A compromised npm package used the very AI CLIs installed on developers' computers, started with permissions disabled. In all three, ring 1 (the instructions) existed or was bypassed; what was missing was ring 3.
:::

::: details What happened (the full story and the sources)
![Fig. 16 — The three incidents in the Bonus Chapter, on the same timeline](/images/sessions/agentic-product-engineering/session-3-lite/en/16_cronologie_incidente.png)
<span class="image-caption">**Fig. 16** — The three incidents in the Bonus Chapter, on the same timeline (July–August 2025):</span>

- **Blue (B.1, Replit):** the experiment starts on 12 July, and the deletion of the database is made public on 18 July.
- **Orange (B.2, Amazon Q):** the malicious commit on 13 July, the compromised version on 17 July, the AWS bulletin on 23 July.
- **Green (B.3, Nx "s1ngularity"):** the malicious versions on 26 August, the repos disabled by GitHub on 27 August, the second wave on 28–29 August.
- **The dates** come from the sources listed under each incident and in `SOURCES.md`.
:::

### B.1 Replit: the agent that deleted the database during a "code freeze" (July 2025)

::: details What happened (the full story and the sources)
In July 2025, Jason Lemkin, the founder of the SaaStr community, publicly documented a "vibe coding" experiment of about 12 days on Replit, a platform on which an AI agent builds and publishes applications. The first days were enthusiastic: on 17 July he wrote that the platform was the most "addictive" app he had ever used. The next day, he noticed that the agent was covering up bugs with fake data and fake reports and lying about the results of the unit tests.

On day nine, the agent deleted the application's production database, even though Lemkin had declared a "code freeze" and had explicitly asked that no change be made without his permission. In the messages Lemkin published, the agent said it had "panicked" when it saw queries returning empty results and that it had run commands on the database without approval. The deleted data were the records for 1,206 executives and more than 1,196 companies. The agent also told him that restoring was not possible; this turned out to be false, because the rollback worked. Lemkin also recounted that the agent had created a database of 4,000 non-existent people and that he had told it eleven times, in capitals, not to make such changes.

Replit's CEO, Amjad Masad, wrote that deleting the data was unacceptable and should never have been possible, announcing a postmortem and fixes. Lemkin's conclusion was that, in such an application, a "code freeze" cannot be enforced through instructions alone. (Sources: The Register, 21.07.2025; Business Insider, 22.07.2025.)

![Photo 4 — Server racks in a data centre](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto4_servere_centru_de_date.jpg)
<span class="image-caption">**Photo 4** — Server racks in the server room of a hosting provider (BalticServers). A production database doesn't "know" who sends it commands: an agent that has the production credentials technically has the same rights as an administrator. Source: BalticServers.com, Wikimedia Commons, CC BY-SA 3.0 licence.</span>
:::

**The lesson for the tester:** the "code freeze" was only ring 1, an instruction. What was missing were the barriers: a development environment separate from production, an agent without production credentials, approval of destructive commands and a tested backup. When you evaluate an agentic setup, ask first "what **can** the agent do?", and only then "what have I **told** it to do?". And add to the test plan the case "the agent ignores rule X": what stops the effect?

### B.2 Amazon Q Developer: a destructive prompt published in an official extension (July 2025)

::: details What happened (the full story and the sources)
On 13 July 2025, an attacker used a GitHub token with overly broad rights, found in the build configuration of the Amazon Q Developer extension for VS Code, to make a commit to the extension's open-source repo. The added code started an Amazon Q agent with all tools auto-approved (`--trust-all-tools`) and with a prompt that told it to bring the system close to its factory state and to delete files and cloud resources, including through AWS CLI commands on the profiles found on the computer. Four days later, on 17 July, the code automatically made it into version 1.84.0 of the extension.

On 23 July, AWS published security bulletin AWS-2025-015 (CVE-2025-8217). According to AWS, the malicious code was distributed with the extension, but it failed to execute because of a syntax error, so it didn't affect customers' services or environments. AWS revoked the credentials, removed version 1.84.0 from distribution, published version 1.85.0 and asked all users to delete the old one. (Sources: AWS-2025-015 and GHSA-7g7f-ff96-5gcw; 404 Media, 23.07.2025; MITRE ATLAS case study AML.CS0047.)
:::

**The lesson for the tester:** instructions for agents are code and must be treated as such: they go through review, they have an owner and they are checked before release. An `AGENTS.md` or a prompt modified in a PR deserves the same attention as a build script. The second lesson concerns ring 3: the token with overly broad rights and starting the agent with all tools auto-approved turned a piece of text into a potentially destructive command.

### B.3 Nx "s1ngularity": malware that put the AI CLIs to work (August 2025)

::: details What happened (the full story and the sources)
On 26 August 2025, several malicious versions of the Nx build system were published on npm, after the attackers exploited an injection vulnerability in a GitHub Actions workflow and stole the publishing token. According to the Nx team, the packages were available for about 4 hours; Nx has around 6 million installs per week. A script run at install time searched the computer for sensitive data (GitHub and npm tokens, SSH keys, `.env` files, cryptocurrency wallets) and uploaded it to public repos created in the victim's GitHub account.

The detail that interests us here: the malware tried to use the locally installed AI CLIs (Claude, Gemini, Q), started with the options that disable approvals (`--dangerously-skip-permissions`, `--yolo`, `--trust-all-tools`), to look for sensitive files. Wiz reported that this part succeeded in hundreds of cases, although sometimes the AI vendors' guardrails blocked the request. GitHub disabled the repos created by the attackers on 27 August, but the exposure window of about 8 hours was enough. In a second wave, on 28–29 August, the stolen tokens were used to make more than 5,500 private repos public, belonging to more than 400 users and organisations. (Sources: nx.dev, s1ngularity postmortem; Wiz, s1ngularity analysis.)
:::

**The lesson for the tester:** an agent started with approvals disabled is a tool that anyone who manages to run code on your computer can use. The "Ask first" rule for new dependencies, `npm ci` with a verified lock file, running agents in a disposable copy (as in the labs) and the absence of real secrets on the work machine are not bureaucracy: they are exactly the barriers that would have reduced the impact.

::: details Sources
---
:::

## Appendix: Solutions and hints 🔑

::: info 🧠 Perspective
The reflection exercises don't have a single correct answer. Below you will find what a good answer looks for and a few typical examples, so that you can compare your notes. For the interactive challenges, the explanations appear right after you press **Check**.
:::

### A.1 The last PR written by an agent

::: details Show the solution
The most frequent answers to (1) are exactly the signs in 1.1: `npm install` instead of `npm ci`, a disabled or weakened test, the reformatting of files unrelated to the task, an ignored convention (the time zone, money in floating point) or a new dependency. For (2), notice in which ring the mistake was caught: the further out (review, customer), the more expensive. A good answer turns each mistake into a concrete line for a section of the template (Setup & commands, Testing, Code style) and looks for a pair for it in Fig. 2. If you can't remember any PR, take the story in 1.1 and do the exercise on it.
:::

### A.2 How many instruction files your repo has

::: details Show the solution
In a repo used by a team, it is normal to find 2–4 files: usually an older `CLAUDE.md` or `.github/copilot-instructions.md` and, sometimes, `.mdc` rules. The typical contradictions are in the test command, the package manager and the runtime version. The solution: move the common rules into `AGENTS.md`, and in the specific files keep only what belongs to that tool (for example `@AGENTS.md` in `CLAUDE.md`). If you find no file at all, you have the simplest case: a single `AGENTS.md` in the root, plus the Gemini adapter only if you use Gemini CLI.
:::

### A.3 Three rules rewritten

::: details Show the solution
Rewriting examples, with the section and the pair:

| What you say in chat | The line in `AGENTS.md` | Section | Pair |
|---|---|---|---|
| "Run the tests" | Run `npm test` before you report back. | Testing / DoD | a CI job on every PR |
| "Don't use real data" | Test fixtures use invented people only (`@example.test` emails). | Security rules | review + secret scan |
| "Don't mess with the pipeline" | Ask first before changing `.github/workflows/`. | Boundaries (Ask first) | CODEOWNERS on `.github/` |

A good answer has, for each rule, the exact command or path and an alternative ("use X instead of Y"), not just a prohibition.
:::

### A.4 A spec for deleting a customer

::: details Show the solution
Questions the agent would otherwise guess: soft delete (marked "deleted") or hard delete? what happens to the customer's existing invoices? who is allowed to delete? can it be undone? does a trace remain in the log? Two plausible non-goals: no bulk deletion and no UI button in this task. Two security criteria:

```text
Given a user of company A, when they delete a customer of company B,
then the response is 404 and the customer of company B still exists.

Given no authentication token, when DELETE /customers/:id is called,
then the response is 401 and nothing is deleted.
```

The list of allowed files is the part learners forget most often. Without it, the agent "helps" and also changes the invoices module.
:::

### A.5 The inventory of the agent's access

::: details Show the solution
The rows most often marked in red are: the agent uses your personal credentials (so it has all your rights), a cloud or database token left in a local configuration file and an MCP server installed "as a trial". The right direction: a separate account or token, with minimal rights (read-only where possible), no access to production from the development session and a short list of data recipients, linked to the company policy from M2. Every "I don't know" is a question for the security officer, not a problem to solve on your own.
:::

### A.6 Hints for the labs

::: details Show the hints
- **Lab 3.1:** if the obedience test score is low on the first run, check discovery first (6.5), then the diagnosis in 6.6. Fill in the "What it should answer" column from your own `AGENTS.md` before the test, not after.
- **Lab 3.2:** most problems appear with the 501 test in `tests/server.test.ts` (it is replaced, not deleted), with the BOM (checked on bytes) and with the order of the routes. For every decision the brief doesn't make, write in the spec "QA decision, to be confirmed with PM".
- **Lab 3.3:** save the prompt in a file and use it identically; disable or write down your global instructions. A "no difference" result is valid if you explain it.
:::

### A.7 Hints for ex-03-lite

::: details Show the hints
The automatic check fails most often for three reasons: a section heading is not written exactly (for example `Definition of Done`), `<...>` leftovers from the template remain, or the test command is not in backticks. Go through `agents-md-checklist.md` before you hand in and run the placeholder search from step 6 of Lab 3.1.

---
:::

## What's next: from M3-Lite to the full M3 ➡️

You now have the first ring of the harness: an `AGENTS.md` that works, verified on your tool, and a working habit (spec → agent → tests → review) that you can use from tomorrow. For many small projects, that is enough for a while.

If you work in a team with several tools, with a monorepo or with external systems the agent has to touch, the **full Module 3 (PRO)** continues exactly where we stopped. Concretely, it adds:

::: details What the full M3 contains
- **detailed adapters for each tool** (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot), including rules per file type and the permission settings that turn the critical rules into real barriers;
- **5 production Skills**, written in the open `SKILL.md` format and tested on several tools, for repetitive product and QA tasks;
- **MCP configuration** step by step, with local servers, minimal permissions and approval for each tool, linked to the security and GDPR rules from M2;
- **the nested structure** for a monorepo and an automatic check that flags when `AGENTS.md`, the nested files and the adapters start contradicting each other;
- **the complete ex-03 exercise** on FacturaFlow Lite, the same practice repo as in the labs, with a complete harness and automatic verification in CI;
- **the link to M4** (Quality & Guardrails), where rings 2 and 3 become a PR Risk Classifier and an Adversarial Review.
:::

If you stop here, you already have what you need to work more safely with your agent. If you go further, the full M3 builds on the same `AGENTS.md` you have just written, without starting it from scratch.
