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
