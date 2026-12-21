# AGENTS.md

<!--
  QualiAdept · Agentic Product Engineering Kit (Ediția 2027) · Modulul 3-Lite
  Template minimal AGENTS.md. Format deschis: https://agents.md (Markdown simplu, fără câmpuri obligatorii).

  Cum îl folosești:
  1. Copiază fișierul în RĂDĂCINA repo-ului tău și redenumește-l exact AGENTS.md (descărcarea se numește AGENTS.template.md).
  2. Înlocuiește tot ce e între <...>. Șterge secțiunile care nu se aplică, nu le lăsa goale.
  3. Rulează TU fiecare comandă înainte s-o scrii aici. O comandă greșită e mai rea decât niciuna.
  4. Țintă: 60–120 de linii. Scurt și verificabil bate lung și „complet”.
  5. NICIODATĂ secrete aici: fișierul intră în Git și în contextul oricărui agent.

  Comentariile HTML ca acesta sunt pentru oameni. Claude Code le elimină înainte de a le trimite
  modelului; alte unelte le pot citi ca text. Păstrează-le scurte sau șterge-le după completare.
  Limba: poți scrie în română sau în engleză; contează să fii consecvent în tot fișierul.
-->

## Project overview

<!-- 3–5 rânduri: ce face proiectul, pentru cine, stack-ul principal. Nu istoria proiectului. -->
- <Project name>: <what it does, in one sentence>.
- Stack: <language + version>, <framework>, <test framework>, <package manager>.
- Main folders: `<src/>` (application code), `<tests/>` (automated tests), `<docs/>` (documentation).
- Specs for new work live in `specs/` (one short Markdown file per task).

## Setup & commands

<!-- Comenzi EXACTE, copiabile. Dacă există o comandă „preferată” (npm ci vs npm install), spune-o. -->
- Install dependencies: `<npm ci>`
- Build: `<npm run build>`
- Run locally: `<npm run dev>` (serves on `<http://localhost:3000>`)
- Lint: `<npm run lint>`
- Type check: `<npm run typecheck>`
- Run all tests: `<npm test>`
- Run one test file: `<npm test -- path/to/file.test.ts>`
- Required runtime: `<Node 22 LTS>` (see `<.nvmrc>`). Do not change the runtime version.

## Code style

<!-- Doar convenții pe care agentul nu le-ar ghici și pe care le poți verifica. Restul îl face linterul. -->
- Formatting is enforced by `<Prettier/ESLint config file>`; run `<npm run lint -- --fix>` instead of formatting by hand.
- <Naming rule, e.g. "React components in PascalCase, one component per file">.
- <Structure rule, e.g. "HTTP handlers live in src/api/routes; database access only in src/repositories">.
- Prefer small, focused changes. Do not reformat or rename code unrelated to the task.

## Testing

<!-- Cum se testează AICI. Agentul rulează comenzile pe care le listezi. -->
- Every behaviour change needs a new or updated automated test in `<tests/>`.
- Test naming: `<should <expected behaviour> when <condition>>`.
- Run the affected test file first, then the full suite: `<npm test>`.
- A failing test is never "fixed" by deleting it, skipping it, or weakening its assertion.
- Use the test data in `<tests/fixtures/>`. Never use real customer data.

## Security rules

<!-- Reguli de securitate scurte. Sunt GHIDARE, nu control: blocarea reală se face în permisiuni, CI, branch protection. -->
- Never write secrets (API keys, passwords, tokens, connection strings) in code, tests, logs or this file.
  Read them from environment variables; the list of names is in `<.env.example>`.
- Never commit `.env` or any file listed in `.gitignore`.
- Validate all external input on the server side.
- Add a new dependency only if the task requires it; name it and explain why in the PR description.
- Do not paste production data, personal data or customer documents into prompts or test fixtures.

## Definition of Done

<!-- Lista pe care agentul (și omul) o bifează înainte de „gata”. Fiecare punct trebuie să fie verificabil. -->
A task is done only when ALL of these are true:
- [ ] `<npm run lint>` passes with no new warnings.
- [ ] `<npm run typecheck>` passes.
- [ ] `<npm test>` passes locally; new behaviour is covered by a test.
- [ ] Only files related to the task were changed.
- [ ] The PR description says what changed, why, and how it was tested.
- [ ] If the task had a spec in `specs/`, every acceptance criterion is checked.

## Boundaries / Never do

<!-- Trei niveluri: ce face mereu, ce face doar după ce întreabă, ce nu face niciodată. -->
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

<!-- Monorepo? Pune un AGENTS.md suplimentar în fiecare pachet cu regulile lui. Fișierul cel mai apropiat de codul editat are prioritate. -->
