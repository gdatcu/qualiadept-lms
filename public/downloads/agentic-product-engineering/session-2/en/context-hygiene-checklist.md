# Context Hygiene Checklist for coding agents

> QualiAdept · Agentic Product Engineering Kit (2027 Edition) · Module 2 · version 1.0 (21 December 2026)
> Model-agnostic: the commands are given for Claude Code, Codex CLI and Gemini CLI, as they appear in the official documentation at the time of writing. Check `/help` in your version.

## A. Before the session (2 minutes)

- [ ] I have **a single** clear task, written in one sentence, with a verifiable “done” criterion (a test that passes, an endpoint that responds with 200, a bug that no longer reproduces).
- [ ] The project instruction file (`AGENTS.md` / `CLAUDE.md` / `GEMINI.md`) is up to date: no contradictions, no secrets, no session notes.
- [ ] If I am continuing work already started, I have a short `HANDOFF.md` (what was done, what was decided, what comes next, what did NOT work).
- [ ] I have not opened files with secrets in the context (`.env`, keys, data exports). I have an ignore file for the agent where the tool supports one.
- [ ] I know what type of data the agent will see and I have checked the destination in the **Data Privacy Routing Matrix**.

## B. Starting the session

- [ ] A new, clean session (`/clear` or `/new`), not the continuation of yesterday’s conversation about something else.
- [ ] First message: the task + the “done” criterion + the relevant files (not the whole repo).
- [ ] I explicitly asked: “Before you write code, ask me your clarifying questions **one at a time**, and wait for my answer.”
- [ ] Approval mode is on (no `--yolo` / `--dangerously-skip-permissions` on my machine).

## C. During the session

- [ ] Every important decision taken in chat ends up **in a file** (project instructions or `HANDOFF.md`), not only in the conversation.
- [ ] I filter large outputs (logs, test runs) before they enter the context: only the relevant error, not 2,000 lines.
- [ ] I check in the registry any new package the agent proposes before installing it (does it exist? who publishes it? since when? how many downloads?).
- [ ] I check in the official documentation any API, flag or configuration option I don’t recognise.
- [ ] I read the diff before committing. I don’t accept “I fixed it” without a test that proves it.

## D. Signs that you need to reset (“it’s going off the rails”)

Tick them. **Two signals = reset.**

- [ ] It repeats a solution already rejected or a fix already reverted.
- [ ] It contradicts a rule in the instruction file or a decision from 20 minutes ago.
- [ ] It invents files, functions, endpoints or packages that do not exist.
- [ ] The answers become longer and vaguer; “probably”, “should work”.
- [ ] The tool has already auto-compacted and details seem lost.
- [ ] You have changed the subject several times in the same session.
- [ ] You pasted into the context something you shouldn’t have (a secret, personal data). **In that case: stop, rotate the secret, report it, and only then continue.**

## E. The reset protocol (5 minutes)

1. Ask for a handoff summary: “Write to `HANDOFF.md`: the goal, what works, what we decided and why, what we tried that did NOT work, the next steps, the files touched. At most 30 lines.”
2. Read and correct `HANDOFF.md` (the agent may summarise incorrectly).
3. Move the permanent rules you discovered into the project instruction file.
4. Reset: `/clear` (Claude Code, Codex, Gemini CLI) or `/new` (Codex). Use `/compact` (Claude Code, Codex) or `/compress` (Gemini CLI) only if you explicitly want to continue the same task with a summary.
5. Start again with: the task + `HANDOFF.md` + the relevant files.

## F. At the end of the session

- [ ] The relevant tests pass locally; I ran the linter.
- [ ] `HANDOFF.md` is updated, or deleted if the task is finished.
- [ ] I left no secrets in files, commits, transcripts or commit messages.
- [ ] I know where the tool keeps its local transcripts and for how long (e.g. Claude Code: `~/.claude/projects/`, 30 days by default, according to the official documentation).

## G. Weekly hygiene of the instruction file

- [ ] Under ~200 lines; only stable rules, not a log.
- [ ] Each fact appears only once (one package manager, one test framework, one port, one timezone).
- [ ] Each rule is verifiable (a command, a threshold, a file name), not “write clean code”.
- [ ] It contains no secrets, personal data, sensitive internal URLs or text copied from unknown external sources.
- [ ] The versions in the file match `package.json` / `pyproject.toml` / the Dockerfile.
- [ ] It has the sections: Purpose & context · Stack & versions · Commands · Code conventions · Testing & Definition of Done · Limits & permissions · Security & data.
