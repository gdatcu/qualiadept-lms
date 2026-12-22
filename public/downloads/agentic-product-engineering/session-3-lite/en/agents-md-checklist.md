# AGENTS.md Checklist · QualiAdept M3-Lite

Use the list before you commit `AGENTS.md` and again after the first task you give the agent.
Each item can be checked in under a minute.

## A. Location and format

- [ ] The file is named exactly `AGENTS.md` and sits in the repo root.
- [ ] It is plain Markdown: `##` headings, short lists, code blocks for commands.
- [ ] It has between 60 and 120 lines (under 200, in any case).
- [ ] It contains no `<...>` leftovers from the template.

## B. Mandatory sections (the 7)

- [ ] `Project overview`: what the project does and the stack, in 3–5 lines.
- [ ] `Setup & commands`: install, build, run, lint, test, with exact commands.
- [ ] `Code style`: only conventions that the linter doesn't show.
- [ ] `Testing`: how you run the tests and which test you add with a change.
- [ ] `Security rules`: no secrets, test data, new dependencies.
- [ ] `Definition of Done`: a tickable list, every item verifiable.
- [ ] `Boundaries / Never do`: Always · Ask first · Never.

## C. Commands

- [ ] I ran EVERY command in the file MYSELF, on my machine, today.
- [ ] There is a test command for the whole suite AND one for a single file.
- [ ] The install command is the one used in CI (for example `npm ci`, not `npm install`; `mvn -B`).
- [ ] The runtime version is stated (Node, Java, Python) and changing it is forbidden.

## D. Quality of the rules

- [ ] Every rule is concrete: a command, a path, a name, a number.
- [ ] No vague rule like "write clean code", "be careful", "test well".
- [ ] No rule that contradicts another (including in nested files or in adapters).
- [ ] I didn't copy the README, the style guide or the project's history.

## E. Security and data

- [ ] Zero secrets: API keys, passwords, tokens, connection strings, URLs with `?key=`.
- [ ] Zero real personal data (customer names, emails, national ID numbers, IBANs).
- [ ] Environment variables are only NAMED (e.g. `DB_PASSWORD`), with fake values in `.env.example`.
- [ ] I know AGENTS.md is guidance, not control: critical rules also have a real barrier
      (branch protection, agent permissions, checks in CI).

## F. Adapters (only if you use tools that need them)

- [ ] Claude Code: if the repo already has a `CLAUDE.md`, it contains the line `@AGENTS.md`.
- [ ] Gemini CLI: `.gemini/settings.json` has `"context": { "fileName": ["AGENTS.md", "GEMINI.md"] }`.
- [ ] The adapters don't repeat the rules from AGENTS.md; they only point to it.

## G. Checking that the agent reads it

- [ ] I opened a NEW session and asked: "Summarize the project instructions you have loaded."
- [ ] The summary contains my test commands and at least one rule from "Never".
- [ ] I gave a small task and checked that the agent ran the Definition of Done commands.
- [ ] Whatever the agent didn't follow became a clearer rule in the file (or a barrier in CI).
