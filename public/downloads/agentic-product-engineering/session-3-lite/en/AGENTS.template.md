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
