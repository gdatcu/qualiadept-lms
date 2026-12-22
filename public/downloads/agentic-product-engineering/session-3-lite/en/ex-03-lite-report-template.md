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
