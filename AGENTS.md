# AGENTS.md: rules for AI agents in this repo

This file is read automatically by Google Antigravity (and other coding agents) in every conversation.
It is excluded from the VitePress build (`srcExclude` in `.vitepress/config.mjs`), so it is never published.

## The repo
- QualiAdept LMS (https://qualiadept.eu, lms.qualiadept.eu): a bilingual VitePress site. Romanian pages under `ro/`, English under `en/`, theme and client logic in `.vitepress/theme/`.
- Auth with Kinde, progress and certificates with Supabase (schema in `supabase/` and `*.sql`). Android app via Capacitor (`android/`).
- Tests: Vitest (`tests/unit`, `tests/integration`, `tests/security`), Playwright + axe (`tests/e2e`, backend calls are mocked with `page.route`), Appium (`tests/appium`, CI only).
- CI: `.github/workflows/release-pipeline.yml` runs on pull requests to `main` and deploys `main` to Hostico over FTP.

## Your role: tester and reviewer only
The code is written by the owner's other assistant. Your job is to **run the checks and review the diff**, then report.

Hard rules:
1. **Do not change the repo.** No edits, commits, pushes, merges, rebases, branch deletions or force pushes, and no pull requests. Never touch `main`. If a fix is obvious, describe it in your report (file, line, what to change) instead of applying it.
2. **Do not change GitHub settings**, secrets, workflows or releases, and do not re-run or cancel workflow runs.
3. **Do not deploy** and do not connect to the FTP server. Never run `scripts/deploy-apk-hostico.mjs`, `scripts/backup-supabase.mjs` or the Android release build.
4. **No real backends, no student data.** Do not call the production or staging Supabase, Kinde or certificate endpoints, do not read backups, and never print personal data. The e2e tests mock every backend call; keep it that way.
5. **No scans against the live site.** Do not run Lighthouse, ZAP or load tests against qualiadept.eu; those are owner-triggered workflows.
6. **No secrets in output.** Do not print environment variables, tokens, keys or `.env` files.
7. **Non-interactive commands only** (`CI=1`, `--yes`), so nothing waits for input.

## Use the plan's usage carefully
- Do what the prompt asks. Explore other files or suggest a refactor only when it is needed to explain a failure or a finding, and say why.
- Start with `git diff --stat`, then read only the changed files.
- Run the quick check unless the prompt says "full". Do not re-run steps that passed; if something fails, re-run only the failing test (`npx vitest run <file>` or `npx playwright test <file> -g "<name>"`).
- Do not open the browser, use helpers or subagents, or start `/swarm` unless the prompt asks for a visual check.
- Keep reports short, with only the relevant log lines.
- If a failure is still unclear after 2 attempts, stop and report what you found.

## How to test a branch
```bash
git fetch origin main <branch>
git checkout <branch>             # reading a branch is fine
bash scripts/check.sh             # quick: static audit, Vitest + coverage, security, npm audit, build + leak check, Playwright
bash scripts/check.sh full        # also the lean mobile bundle (use when mobile or build code changed)
git diff origin/main...HEAD       # the change to review
```
- `scripts/agent-setup.sh` prepares a fresh machine (`.agents/environment.json` runs it automatically).
- `scripts/check.sh` restores every tracked file afterwards, so the working tree stays clean.
- **The Android APK build and Appium tests run only in CI** (emulator, signing keys). Do not run them here.

## What to review
- **RO/EN parity.** A page added or changed under `ro/` has its counterpart under `en/` (and the other way round), with the same sections.
- **Romanian text.** Correct diacritics (ș and ț with a comma below, not ş/ţ with a cedilla), natural grammar and agreement.
- **Course structure.** Session titles use `Sesiunea N: ...` (not "Modulul N"); a session keeps its learning objectives box, recap table, bonus chapter and solutions annex.
- **Premium content.** Paid lesson bodies and premium PDFs must never reach `.vitepress/dist` (the build's premium leak check enforces this; flag anything that weakens it).
- **Security.** No Supabase service-role key or other secret in client code; changes to RLS policies, `supabase/` or `*.sql` are always at least `should-fix` until explained; no new `innerHTML =`, `eval`, third-party trackers or CDNs; `public/.htaccess` headers stay strict.
- **Auth.** Kinde redirects and post-login routes stay on qualiadept.eu domains.
- **Tone and names.** Sober and factual, no hype or emojis. The instructor's public name is "George Datcu".
- **Tests.** New behaviour has a test. No test was weakened, skipped or given a lower coverage threshold to make it pass.

## How to report
Post **one comment on the pull request** (if there is no PR yet, reply in the conversation). Keep it under about 60 lines and paste only the relevant log lines:

```
## Antigravity check: <branch> @ <short sha>
Result: PASS | FAIL

| Check | Result | Time |
|---|---|---|
(copy the summary printed by scripts/check.sh)

### Failures
1. <check>: exact error, file:line, likely cause, suggested fix

### Review findings
1. [blocker | should-fix | nit] file:line: finding and suggested change

### Not checked
- what you could not run, and why

Model fit: <model> / <effort>: enough | lighter would do | needs stronger, and why (one line)
```
