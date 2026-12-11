# Session 12: Web-First Assertions (expect)

*Module 5 – Locator Strategies and Assertions · web-first assertions · state, content and attributes · iFrames and multiple windows · native dialogs · Zero Non-Retrying Assertions Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 12</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-summary-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>Session Summary (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-ppt-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download PDF Presentation (Slides)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/playwright-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>Playwright Cheatsheet (PDF)</a>
  <a href="/downloads/typescript-playwright/session-12-lab-e2e-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 10h-2v2h-2v-2h-2v-2h2v-2h2v2h2v2z"/></svg>Download E2E Lab (ZIP)</a>
  <a href="https://youtube.com/live/TzCL23vqXdk" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/TzCL23vqXdk" 
    title="Session 12: Web-First Assertions (expect) - Live Recording" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 PowerPoint Presentation
Below you will find the interactive PowerPoint presentation for this session. You can browse the slides directly in your browser or download the course material and slides in PDF format using the buttons above.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vQmUQK9pvVECqOWdDfX8AUcXKz3vvbzTxuTjOc62ZnJlNleAAcYwE9h0Ew1Zhfz9Q/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. The ones marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the task, just like the others.
:::

::: info 🆕 Task Tracker v1.2
For this session, the app at `https://tasktracker.qualiadept.eu` received two new elements: the **Raport** link, which opens in a new tab the total number of tasks and how many are completed, and the **Ghid rapid** card, loaded in an iframe below the list. Everything that existed in v1.1 is unchanged: the same 5 tasks, the same texts, the same buttons. Your suites from S10 and S11 still pass.
:::

**🗓️ Live session agenda (150 minutes)**

| Time slot | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S11 → S12 bridge: what the M11 suite does not check, how an assertion is retried | 1.1–1.2 |
| 0:10–0:25 | The "snapshot" anti-pattern, Zero Non-Retrying Assertions, `.not` and `expect.soft` | 1.3–1.4 |
| 0:25–0:50 | Element state: visible, enabled, checked, focused, empty | 2.1–2.3 |
| 0:50–1:10 | Content, values, count, attributes, classes and page | 3.1–3.4, 3.6 |
| 1:10–1:20 | Break | – |
| 1:20–1:45 | The "Ghid rapid" iFrame and the report in a new tab | 4.1–4.2, 4.4 |
| 1:45–2:10 | Native dialogs: the offline alert, bug TT-61, confirm and prompt | 5.1–5.3 |
| 2:10–2:30 | Homework presentation (Module 12, two-stage evaluation) and questions | 6 |

---

## Chapter 1: From "it exists" to "it is correct" – web-first assertions

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain what the M11 suite does NOT check, even though it is green.
- Describe how a web-first assertion works: it retries until `expect.timeout`, then gives a clear message.
- Recognise the "snapshot" anti-pattern (`expect(await …)`) and explain the race it creates.
- Apply the **Zero Non-Retrying Assertions Policy** and check it with `scripts/check-hygiene.mjs`.
- Use `.not`, custom messages and `expect.soft` where they make sense.
- Choose between locator assertions, `expect.poll` and `toPass()` (self-study).
:::

### 1.1 The S11 → S12 bridge: what the M11 suite does NOT check 🟢 Live

In S11 we rewrote the suite with user-facing locators. But look at **what the tests claim**: almost all of them say "the element exists" (`toBeVisible`) or "there are N rows" (`toHaveCount`).

![Figure 1.1 – The bridge between Session 11 (we find the right element) and Session 12 (we check that its state is correct)](/images/sessions/premium/session-12/01_pod_s11_s12-en.png)

*Figure 1.1 – The bridge between Session 11 (we find the right element) and Session 12 (we check that its state is correct)*

The M11 suite stays green even if, after a click on "Salvează":
- the button stays enabled and the user can submit the same task twice;
- the field is not cleared, and the priority does not go back to "Medie";
- the error message has the wrong text;
- the new row has the label "Medie", even though you chose "Ridicată";
- the spinner "Se încarcă datele de la server..." never disappears.

| Topic | Where we stopped in S11 | What we add in S12 |
|---|---|---|
| State assertions | almost none | `toBeEnabled`, `toBeDisabled`, `toBeChecked`, `toBeEmpty` |
| Content assertions | `getByText(…)` + `toBeVisible` | `toHaveText`, `toContainText`, `toHaveValue`, `toHaveAttribute` |
| Frames and tabs | a single page | the "Ghid rapid" iframe, the "Raport" tab (v1.2) |
| Dialogs | only the Chaos overlay (DOM) | native dialogs: `alert`, `confirm`, `prompt` |
| Team policy | Zero Fragile Selectors & Clean Code | **+ Zero Non-Retrying Assertions Policy** |
| Homework | M11, two stages | **M12: 11 checks**, still in two stages (Stage 1 static + Stage 2 execution) |

### 1.2 How a web-first assertion works 🟢 Live

In Selenium you write the wait explicitly: `WebDriverWait` with a condition from `ExpectedConditions` (for example `visibilityOfElementLocated`). Cypress moved the idea into the framework: `.should()` assertions retry automatically (*retry-ability*), by default for up to 4 seconds. Playwright Test built `expect` around locators: an assertion on a `Locator` is **web-first**.

Concretely, `await expect(rows).toHaveCount(5)`:
1. finds the elements using the locator's recipe;
2. compares the result with the expected value;
3. if it does not match, waits a little and starts again from step 1;
4. stops at the first match (the test continues) or at `expect.timeout` (the test fails).

In our config, `expect: { timeout: 5_000 }`, separate from `actionTimeout` (10 s) and from `timeout` (30 s, the whole test). For QA, this means you describe the expected **final state**, without guessing durations and without pauses.

![Figure 1.2 – The web-first assertion retries until the timeout; the "one-time" check reads a snapshot of the page](/images/sessions/premium/session-12/02_retry_vs_snapshot-en.png)

*Figure 1.2 – The web-first assertion retries until the timeout; the "one-time" check reads a snapshot of the page*

#### 🧪 E2E Example 1.2 – Spinner, count and text, after reload · 🟢 Live

**📋 Code 1.01** · 📄 `tests/s12/01-web-first.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('after reload, assertions wait for the server data', async ({
  page,
}) => {
  const spinner = page.getByTestId('loading-spinner');
  const rows = page.getByRole('listitem');
  const firstRow = rows.filter({ hasText: 'delectus aut autem' });

  await page.reload();
  // The spinner is visible until the GET responds: the assertion retries
  await expect(spinner).toBeHidden();
  await expect(rows).toHaveCount(5);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
  await expect(firstRow).toContainText('Medie');
});
```

The row is found by its content, not by its position. `toHaveText` with a list compares the **full text** of each element, in order: a missing heading or "Adauga" without diacritics makes the assertion fail. `toContainText` only looks for a fragment.

**📋 Code 1.02** · 📄 `The error message (illustrative fragment, the format may vary between versions)`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('listitem')
Expected: 6
Received: 5
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" with timeout 5000ms
  - waiting for getByRole('listitem')
    9 × locator resolved to 5 elements
      - unexpected value "5"
```

Read it from top to bottom: the assertion, the **locator**, **what you expected**, **what it found**, then the *Call log*. "resolved to 0 elements" means a locator problem, not a value problem.

::: tip ✍️ Practice exercise 1.2 · 🟢 Live
Temporarily change `toHaveCount(5)` in the test to `toHaveCount(6)` and run the file. How long does it take for the test to fail? What does *Received* say? Then change it back to 5.
:::

**🗝️ Solution 1.2** *(try it yourself before reading)*

**📋 Code 1.03** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/01-web-first.spec.ts
```

The test fails after about 5 seconds (`expect.timeout`), not immediately. *Received* shows `5`, and the *Call log* shows several attempts. The locator is correct, the expected value is wrong; with 5, the test passes.

### 1.3 The "snapshot" anti-pattern 🟢 Live

The methods `isVisible()`, `inputValue()`, `textContent()` or `count()` read the page **only once**, like a snapshot. In `expect(await …)`, the assertion receives a value that has already been computed and has nothing left to retry. And `click()` finishes when the click has been sent, **not** when the server has responded to the POST: in between, the page is still "old".

#### ❌ Don't do this (snapshots of the page)

**📋 Code 1.04** · 📄 `❌ "One-time" checks after a click on Salvează`

```ts
await saveButton.click();
expect(await rows.count()).toBe(6);       // reads now: still 5
expect(await input.inputValue()).toBe(''); // the POST hasn't responded yet
expect(await saveButton.isEnabled()).toBe(false); // passes by luck
expect(await errorMessage.isVisible()).toBe(false); // waits for nothing
```

Lines 2–3 fail **sometimes** (they pass on your laptop, they fail in CI): a *flaky* test. Line 4 passes for the wrong reason: the button is also disabled while saving. `isVisible()` returns immediately, without waiting.

#### ✅ Do this (web-first assertions)

**📋 Code 1.05** · 📄 `✅ The same checks, with retry`

```ts
await saveButton.click();
await expect(rows).toHaveCount(6);
await expect(input).toHaveValue('');
await expect(saveButton).toBeDisabled();
await expect(errorMessage).toBeHidden();
```

#### 🧪 E2E Example 1.3 – The form returns to its initial state · 🟢 Live

**📋 Code 1.06** · 📄 `tests/s12/01-web-first.spec.ts (new test)`

```ts
test('after saving, the form returns to its initial state', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rows = page.getByRole('listitem');
  const newRow = rows.filter({ hasText: 'Checking the form reset' });

  await expect(saveButton).toBeDisabled();
  await input.fill('Checking the form reset');
  await priority.selectOption('high');
  await expect(saveButton).toBeEnabled();
  await saveButton.click();

  await expect(rows).toHaveCount(6);
  await expect(newRow).toContainText('Ridicată');
  await expect(input).toHaveValue('');
  await expect(priority).toHaveValue('medium');
  await expect(saveButton).toBeDisabled();
});
```

`exact: true` matters: while saving, the button is named "Se salvează..." and is not found, so the final `toBeDisabled()` waits for the return to "Salvează" **and** for the button to be disabled. We do not check the intermediate text: it lasts as long as the server takes to respond, sometimes very briefly, and the assertion could fail on a fast network.

#### Zero Non-Retrying Assertions Policy

The team policy (and a new rule of the M12 homework): **you do not check anything through "one-time" reads**. Besides `expect(await …)` (from S11), the following are forbidden anywhere in the file, including in comments: `isVisible()`, `isHidden()`, `isChecked()`, `isEnabled()`, `isDisabled()`, `inputValue()`, `textContent()`, `innerText()`, `getAttribute()` and `count()`. They appear only in `assertion-lab` (intentional mistakes) and in the homework starter.

The hygiene script keeps the rules from S11 and gets the new list:

**📋 Code 1.07** · 📄 `scripts/check-hygiene.mjs`

```js
// Zero Fragile Selectors & Clean Code Policy (S11)
// + Zero Non-Retrying Assertions Policy (S12)
// Usage: node scripts/check-hygiene.mjs [files or folders...]
// By default it checks tests/, without the intentional-mistake folders.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const Q = `['"\`]`;
const inLocator = (rest) => new RegExp(`\\.locator\\(\\s*${Q}${rest}`);
const TAGS = '(?:div|ul|li|span|button|input)\\b';

const RULES = [
  { regex: inLocator('\\/\\/'), message: 'XPath in locator' },
  { regex: /xpath=/, message: 'explicit XPath' },
  { regex: /\bcss=/, message: 'explicit CSS' },
  { regex: inLocator('[.#]'), message: 'CSS class or ID' },
  { regex: inLocator(TAGS), message: 'HTML tag in locator' },
  { regex: /\.nth\(/, message: 'index nth()' },
  { regex: /\bpage\.pause\s*\(|\.pause\s*\(\s*\)/, message: 'debug pause' },
  { regex: /\bwaitForTimeout\s*\(/, message: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, message: 'forced action' },
  {
    regex: new RegExp(`\\.goto\\(\\s*${Q}https?:\\/\\/`),
    message: 'absolute URL in goto()',
  },
  { regex: /expect\(\s*await\b/, message: 'assertion without retry' },
  { regex: /\b(?:test|describe)\.only\s*\(/, message: 'forgotten test.only' },
];

// S12: "one-time" reads (snapshots of the page)
const READS = [
  'isVisible', 'isHidden', 'isChecked', 'isEnabled', 'isDisabled',
  'inputValue', 'textContent', 'innerText', 'getAttribute', 'count',
];
for (const method of READS) {
  RULES.push({
    regex: new RegExp(`\\.${method}\\s*\\(`),
    message: `read without retry: ${method}()`,
  });
}

const IGNORED_BY_DEFAULT = ['assertion-lab', 'tema'];

const collect = (filePath, explicit) => {
  if (statSync(filePath).isFile()) {
    return /\.(spec|test)\.ts$/.test(filePath) || explicit ? [filePath] : [];
  }
  return readdirSync(filePath)
    .filter((name) => explicit || !IGNORED_BY_DEFAULT.includes(name))
    .flatMap((name) => collect(join(filePath, name), false));
};

const args = process.argv.slice(2);
const files = (args.length ? args : ['tests'])
  .flatMap((filePath) => collect(filePath, args.length > 0));

let problems = 0;
for (const file of files) {
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, i) => {
    for (const { regex, message } of RULES) {
      if (regex.test(line)) {
        problems++;
        console.log(`❌ ${file}:${i + 1}  ${message}  →  ${line.trim()}`);
      }
    }
  });
}
console.log(problems
  ? `\n${problems} problem(s) found.`
  : `✅ ${files.length} files checked, no problems.`);
process.exit(problems ? 1 : 0);
```

The new rules look for the method **call** (`.count(`), so `toHaveCount(` is not flagged. `assertion-lab` and `tema` are ignored when you check the whole of `tests/`, but they are checked when you pass them explicitly as an argument. The script works line by line: a call split over two lines can fool it, so code review is still necessary.

::: tip ✍️ Practice exercise 1.3 · 🟢 Live
Temporarily create `tests/s12/ciorna.spec.ts` with the first 3 lines of the "❌ Don't do this" block (without `import` and `test(...)`, it is just a draft for the script). Run the script on it. Why are there more problems than lines? Then delete the draft.
:::

**🗝️ Solution 1.3** *(try it yourself before reading)*

**📋 Code 1.08** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/s12/ciorna.spec.ts
```

**📋 Code 1.09** · 📄 `The result (illustrative, long lines are shortened)`

```text
❌ tests/s12/ciorna.spec.ts:2  assertion without retry  →  expect(await rows.…
❌ tests/s12/ciorna.spec.ts:2  read without retry: count()  →  expect(await…
❌ tests/s12/ciorna.spec.ts:3  assertion without retry  →  expect(await input…
❌ tests/s12/ciorna.spec.ts:3  read without retry: inputValue()  →  expect(…

4 problem(s) found.
```

Each of lines 2 and 3 breaks **two** rules: the `expect(await …)` form (S11) and the "one-time" read (S12). Line 1 (`click()`) is correct. Exit code 1: CI would stop. Delete the draft immediately (Playwright would not be able to load the file).

### 1.4 `.not`, custom messages and `expect.soft` 🟢 Live

**`.not`** inverts any assertion and **keeps the retry**: `await expect(errorMessage).not.toBeVisible()` waits until the message is no longer visible (equivalent to `toBeHidden()`).

::: warning ⚠️ The `.not` trap: it also passes on a page that has not loaded
`not.toBeVisible()` passes immediately if the element **does not exist yet**: on an empty page it is true, but it proves nothing. First make a positive assertion (the form is visible), then the negative one.
:::

The **custom message** is the second argument: `expect(saveButton, 'Salvează is disabled')`. It appears in the report, above the technical details. Write it like a requirement.

**`expect.soft`** does not stop the test: the failure is recorded, the test continues and at the end it is marked as failed, with **all** the failures in the report. It makes sense for independent checks on the same screen (a *checklist*), not when the next step depends on the result: if the row was not created, there is no point in deleting it.

#### 🧪 E2E Example 1.4 – The empty form checklist · 🟢 Live

**📋 Code 1.10** · 📄 `tests/s12/01-web-first.spec.ts (new test)`

```ts
test('form checklist at startup, with soft assertions', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  // Precondition: hard (the form must be on the screen)
  await expect(input, 'the form is displayed').toBeVisible();

  await expect.soft(input, 'the name field is empty').toBeEmpty();
  await expect
    .soft(priority, 'the default priority is Medie')
    .toHaveValue('medium');
  await expect
    .soft(saveButton, 'Salvează is disabled without a name')
    .toBeDisabled();
  await expect
    .soft(errorMessage, 'the error does not appear before typing')
    .not.toBeVisible();
});
```

::: tip ✍️ Practice exercise 1.4 · 🟢 Live
A test deletes the row "et porro tempora", then checks: the row has disappeared, the list has 4 rows, the "Raport" link has the href `raport.html?total=4&finalizate=0`. Which checks are hard and which can be soft?
:::

**🗝️ Solution 1.4** *(try it yourself before reading)*

The disappearance of the row is **hard**: without the deletion, the rest tells you nothing. The row count and the href are independent consequences, so **soft**: if both are wrong, you find out in a single run.

### 1.5 Timeouts, `expect.poll` and `toPass()` 📘 Self-study

**Timeout per assertion.** A slow check gets its own budget: `await expect(report).toBeVisible({ timeout: 15_000 })`. For a group: `const slow = expect.configure({ timeout: 15_000 })`, then `await slow(report).toBeVisible()`. Do not increase the global `expect.timeout` for a single test: all real failures would then take longer.

**`expect.poll(fn)`** retries a **function** that returns a value (for example an HTTP status) until `toBe`/`toEqual` passes, within `expect.timeout`.

**`expect(async () => { … }).toPass()`** retries a **whole block**. By default it has no time limit (it does not use `expect.timeout`): always give it a `timeout`.

#### 🧪 E2E Example 1.5 – `expect.poll` and `toPass()` on the public API · 📘 Self-study

**📋 Code 1.11** · 📄 `tests/s12/01-web-first.spec.ts (new tests)`

```ts
const API = 'https://jsonplaceholder.typicode.com/todos';

test('expect.poll on the public API used by the app', async ({
  request,
}) => {
  await expect
    .poll(
      async () => {
        const response = await request.get(`${API}?_limit=5`);
        return response.status();
      },
      { message: 'the API responds with 200', timeout: 10_000 },
    )
    .toBe(200);
});

test('toPass retries a whole block of checks', async ({
  request,
}) => {
  await expect(async () => {
    const response = await request.get(`${API}/1`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.title).toBe('delectus aut autem');
  }).toPass({ timeout: 10_000 });
});
```

`request` makes HTTP requests without a browser (these tests also run the file's `beforeEach`). Inside `toPass`, `toBe` on values already read is correct: the outer block retries.

::: warning ⚠️ `poll` and `toPass` do not replace locator assertions
A poll that counts the rows "works", but you lose the *Locator / Expected / Received* message and you break the policy. For elements: locator assertions. `poll` and `toPass`: for values (APIs, computed data, external systems).
:::

### 1.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`toHaveText` compares `textContent`, not what you see on the screen.** The priority label has `text-transform: uppercase`: the screen shows "MEDIE", but "Medie" passes. The `useInnerText: true` option compares the displayed text.
- **Generic assertions (`toBe`, `toEqual`, `toContain`) never retry.** They are correct on values already computed (an HTTP status, a dialog's message), not on elements.
- **A web-first assertion without `await` waits for nothing.** The ESLint rule `@typescript-eslint/no-floating-promises` catches the mistake.
:::

### 1.7 📖 Applied Story: "The photo at the station"

::: info 📖 How you find out whether the train has arrived
Your friend is coming by train. Option 1: you take a photo of the platform at 10:00 and, if they are not in it, you declare they did not come. Option 2: you stay on the platform until 10:05 and leave the moment you see them.
With a two-minute delay, the first option gets it wrong. `expect(await row.isVisible())` is the photo; `await expect(row).toBeVisible()` is the person on the platform, with a deadline.
:::

### 1.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer: "Why is `expect(await el.isVisible()).toBe(true)` flaky, even though it passes on your laptop? How do you fix it?"
:::

**Your engineer's answer:** *"`isVisible()` reads the state only once, without waiting, and `expect` receives a boolean that it cannot retry. On the laptop the server responds quickly; in CI, under load, the read happens before the response and the test fails: a race between the test and the application. I fix it with `await expect(el).toBeVisible()`, which retries until `expect.timeout` and shows me the locator, the expected value and the received one. Fixed pauses do not solve the race, they only slow the test down. In the team, I enforce the rule with a hygiene script in CI."*

### 1.9 🤖 The Engineer's Mindset in the AI Era: assertions that check too little

::: warning 🛡️ QA vs. AI: a green test that proves nothing
**The trap:** AI assistants often generate tests that end with `expect(await page.isVisible('text=Salvat')).toBeTruthy()` or with a single `toBeVisible()` after a long flow, or a snapshot of the page, accepted at any difference. The test is green, but it does not check the button, the field or the error text.
**How a QA engineer thinks:** They start from the requirement ("after saving, the field is cleared, the priority goes back to Medie, the button is disabled") and ask explicitly: *"Use only web-first assertions on locators (toHaveValue, toBeDisabled, toHaveText). No expect(await …), isVisible, count or textContent. For each assertion, say which requirement it checks."* Then they intentionally break an expected value and confirm that the test fails.
**Your market value:** Generated tests are cheap. What is valuable is the engineer who sees what a test does **not** check.
:::

### 1.10 Practical Exercises

**Exercise 1 – The exact error text.** Type "A", clear the field, check the **exact** text of the error and that "Salvează" is disabled; then type "B" and check that the message disappears.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 1.12** · 📄 `tests/s12/01-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the error message has the exact text and disappears', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await input.fill('A');
  await input.clear();
  await expect(errorMessage).toBeVisible();
  await expect(errorMessage).toHaveText('Numele task-ului nu poate fi gol!');
  await expect(saveButton).toBeDisabled();

  await input.fill('B');
  await expect(errorMessage).toBeHidden();
  await expect(saveButton).toBeEnabled();
});
```

`getByText` finds the message even when it is hidden. It looks for a **fragment**, while `toHaveText` requires the **full** text: if the message got some extra text, only `toHaveText` would fail.

**Exercise 2 – Fix the snapshots.** The code below checks "fugiat veniam minus" by clicking on the title. Rewrite it according to the new policy and also check the unchecking.

**📋 Code 1.13** · 📄 `❌ Completion checks, written with snapshots`

```ts
const row = page.getByRole('listitem')
  .filter({ hasText: 'fugiat veniam minus' });
await row.getByText('fugiat veniam minus').click();
expect(await row.getByRole('checkbox').isChecked()).toBe(true);
const className = await row.getByText('fugiat veniam minus')
  .getAttribute('class');
expect(className).toContain('completed');
```

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 1.14** · 📄 `tests/s12/01-exercitii.spec.ts (new test)`

```ts
test('click on the title checks the task and strikes it', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const title = row.getByText('fugiat veniam minus');
  const checkbox = row.getByRole('checkbox');

  await expect(checkbox).not.toBeChecked();
  await title.click();
  await expect(checkbox).toBeChecked();
  await expect(title).toHaveClass(/completed/);

  await title.click();
  await expect(checkbox).not.toBeChecked();
  await expect(title).not.toHaveClass(/completed/);
});
```

`toHaveClass` with a regular expression checks for the presence of the `completed` class, whatever the other classes are. In the original code, `toContain` worked on a string already copied: it was no longer looking at the page.

**Exercise 3 – The Raport link follows the list.** Check the href of the "Raport" link at startup, after checking the task "delectus aut autem" and after unchecking it, with a custom message on every assertion.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 1.15** · 📄 `tests/s12/01-exercitii.spec.ts (new test)`

```ts
test('the Raport link updates when checking', async ({ page }) => {
  const report = page.getByRole('link', { name: 'Raport' });
  const checkbox = page.getByRole('checkbox', {
    name: 'Finalizat: delectus aut autem',
  });

  await expect(report, 'at startup: 0 completed')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
  await checkbox.check();
  await expect(report, 'after checking: 1 completed')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');
  await checkbox.uncheck();
  await expect(report, 'after unchecking: back to 0')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
});
```

**📋 Code 1.16** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/01-exercitii.spec.ts
```

Expected result: 3 passed tests. Temporarily change `finalizate=1` to `finalizate=2`: the test fails after 5 seconds, with the message "after checking: 1 completed".

## Chapter 2: Element state – visible, enabled, checked, focused

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain Playwright's definition of visibility and the difference between visible, attached and in the viewport.
- Choose correctly between `toBeHidden()`, `not.toBeAttached()` and `toBeInViewport()`.
- Check the cycle of the "Salvează" button with `toBeDisabled()`, `toBeEnabled()` and `toBeEditable()`.
- Test checking, focus and empty fields with `toBeChecked()`, `toBeFocused()` and `toBeEmpty()`.
- Recognise short-lived states and check the final state instead.
:::

### 2.1 Visible, hidden, attached, in the viewport

In Chapter 1 you saw that a web-first assertion retries until the condition becomes true. Now you choose the **condition**. The most widely used one is visibility, but "visible" has a precise definition for Playwright, and it does not always match what the eye sees.

Playwright considers an element **visible** when it has a non-empty bounding box and does not have the computed style `visibility: hidden`. Four consequences follow from this:

- `display: none` means **hidden**: the element has no bounding box.
- An element with a width or height of 0 is **hidden**.
- An element with `opacity: 0` is **visible**. The eye cannot see it, but it takes up space and can receive a click.
- An element moved off the screen is **visible**, but it is **not in the viewport**.

**Attached** means that the element exists in the DOM, whether or not it can be seen. **In the viewport** means that it intersects the area currently displayed in the window.

![Figure 2.1 – What visible, attached and in the viewport mean for Playwright](/images/sessions/premium/session-12/03_matrice_vizibilitate-en.png)

*Figure 2.1 – What visible, attached and in the viewport mean for Playwright*

| Assertion | Passes when |
|---|---|
| `toBeVisible()` | the element exists **and** is visible according to the definition above |
| `toBeHidden()` | the element is hidden **or does not exist at all** |
| `toBeAttached()` | the element exists in the DOM (visible or not) |
| `not.toBeAttached()` | the element no longer exists in the DOM |
| `toBeInViewport()` | the element intersects the viewport (optionally, a `ratio` between 0 and 1) |

Why it matters for QA: a test that checks "the error message has disappeared" can pass for two very different reasons. Either the application hid it correctly, or your locator finds nothing. The assertion you choose decides whether the test can tell the difference.

#### The matrix from UI Testing Playground

The `/visibility` page of UI Testing Playground has eight buttons. A click on "Hide" hides the other seven, each with a different technique. The table was checked in the browser on 09.12.2026.

| Button | What happens after "Hide" | The assertion that passes |
|---|---|---|
| Hide | stays in place (it is the trigger) | `toBeVisible()` |
| Removed | is removed from the DOM | `not.toBeAttached()` |
| Zero Width | its width becomes 0 | `toBeHidden()` |
| Overlapped | is covered by another element | `toBeVisible()` (a click would be intercepted) |
| Opacity 0 | `opacity: 0` | `toBeVisible()` and `toHaveCSS('opacity', '0')` |
| Visibility Hidden | `visibility: hidden` | `toBeHidden()` |
| Display None | `display: none` | `toBeHidden()` |
| Offscreen | moved to x = -9999 | `toBeVisible()` and `not.toBeInViewport()` |

The real test is in the lab (Suite C), in the `playground` project. Here you only see it as an illustration:

**📋 Code 2.01** · 📄 `Lab fragment – Suite C`

```ts
test('Hide hides the buttons in seven ways', async ({ page }) => {
  await page.goto('/visibility');
  await page.getByRole('button', { name: 'Hide' }).click();

  await expect(page.getByRole('button', { name: 'Removed' }))
    .not.toBeAttached();
  await expect(page.getByRole('button', { name: 'Zero Width' }))
    .toBeHidden();
  await expect(page.getByRole('button', { name: 'Overlapped' }))
    .toBeVisible();

  const opacity = page.getByRole('button', { name: 'Opacity 0' });
  await expect(opacity).toBeVisible();
  await expect(opacity).toHaveCSS('opacity', '0');

  await expect(page.getByRole('button', {
    name: 'Visibility Hidden', includeHidden: true,
  })).toBeHidden();
  await expect(page.getByRole('button', {
    name: 'Display None', includeHidden: true,
  })).toBeHidden();

  const offscreen = page.getByRole('button', { name: 'Offscreen' });
  await expect(offscreen).toBeVisible();
  await expect(offscreen).not.toBeInViewport();
});
```

::: warning ⚠️ Why `includeHidden: true`?
Elements with `visibility: hidden` or `display: none` are removed from the accessibility tree. Without `includeHidden: true`, `getByRole` finds nothing, and `toBeHidden()` would pass anyway, for the wrong reason. Public sites can change at any time; tests against them do not go into the team's CI.
:::

#### 🧪 E2E Example 2.1 – Error, spinner and deleted row · 🟢 Live

**📋 Code 2.02** · 📄 `tests/s12/02-stare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('error message appears and disappears on typing', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(errorMessage).toBeAttached(); // exists in the DOM...
  await expect(errorMessage).toBeHidden(); // ...but has display: none

  await field.fill('Login');
  await field.fill('');
  await expect(errorMessage).toBeVisible();

  await field.fill('Valid login');
  await expect(errorMessage).toBeHidden();
});

test('the spinner stays in the DOM, but hidden', async ({ page }) => {
  const spinner = page.getByText('Se încarcă datele de la server...');
  await expect(spinner).toBeAttached();
  await expect(spinner).toBeHidden();
});

test('the app title is in the viewport at startup', async ({ page }) => {
  const title = page.getByRole('heading', { name: 'QA Task Tracker' });
  await expect(title).toBeVisible();
  await expect(title).toBeInViewport();
});

test('the deleted row is fully removed from the DOM', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await expect(row).toBeVisible();

  await row.getByRole('button', { name: 'Șterge' }).click();

  await expect(row).not.toBeAttached();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

Notice the pair `toBeAttached()` + `toBeHidden()`. On its own, `toBeHidden()` also passes if you got the text in `getByText` wrong. With `toBeAttached()` first, you prove that the element exists and only then that it cannot be seen. The spinner gets `display: none` after loading, so it stays in the DOM. The deleted row, on the other hand, is removed with `remove()`.

`getByText` also finds hidden elements: locators do not filter by visibility. That is why you can check the error message while it has `display: none`.

**📋 Code 2.03** · 📄 `❌ Don't do this – isVisible() reads the state only once`

```ts
const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
await page.getByPlaceholder('ex: Testare validare login...').fill('');
expect(await errorMessage.isVisible()).toBe(true);
```

The wrong variant has two problems. `isVisible()` reads the state immediately, without retrying: if the `input` handler has not run yet, the test fails without the application doing anything wrong. Second, `fill('')` on a field that is already empty changes nothing: the error only appears after you have typed something. `await expect(errorMessage).toBeVisible()` retries for up to 5 seconds.

::: tip ✍️ Practice exercise 2.1 · 🟢 Live
Using the deleted row ("et porro tempora") and the hidden error message, show in a single test that:
- `toBeHidden()` passes in both cases;
- `not.toBeAttached()` passes only for the deleted row;
- the error message is still attached.
:::

**🗝️ Solution 2.1** *(try it yourself before reading)*

**📋 Code 2.04** · 📄 `tests/s12/02-stare.spec.ts (new test)`

```ts
test('toBeHidden and not.toBeAttached say different things', async ({
  page,
}) => {
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  const row = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });

  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).not.toBeAttached();

  await expect(row).toBeHidden(); // passes: does not exist
  await expect(errorMessage).toBeHidden(); // passes: exists, but hidden
  await expect(errorMessage).toBeAttached(); // error is still in the DOM
});
```

`toBeHidden()` answers "can the user see the element?", while `not.toBeAttached()` answers "does the element still exist?". For the deleted row, the requirement is "the row disappears from the list", so `not.toBeAttached()`. For the error message, the requirement is "the message cannot be seen", so `toBeHidden()`.

### 2.2 Enabled, disabled, editable

The "Salvează" button has a clear cycle: it starts **disabled**, becomes **enabled** when you type text and goes back to **disabled** after saving, because the form is cleared. Each stage is a business requirement, so it deserves an assertion.

| Assertion | What it checks |
|---|---|
| `toBeDisabled()` | the element has the `disabled` attribute (or `aria-disabled="true"` on elements with a suitable role) |
| `toBeEnabled()` | the opposite of `toBeDisabled()` |
| `toBeEditable()` | the element is enabled and has no `readonly`: the user can type into it |

Why it matters for QA: `toBeVisible()` on a disabled button **passes**. A test that only checks visibility does not notice that the button cannot be pressed.

#### 🧪 E2E Example 2.2 – The cycle of the Salvează button · 🟢 Live

**📋 Code 2.05** · 📄 `tests/s12/02-stare.spec.ts (new tests)`

```ts
test('the full cycle of the Salvează button', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await expect(saveButton).toBeDisabled(); // at startup
  await field.fill('Password validation');
  await expect(saveButton).toBeEnabled(); // after text

  await saveButton.click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem')
    .filter({ hasText: 'Password validation' })).toBeVisible();
  await expect(saveButton).toBeDisabled(); // after saving
});

test('the field is editable and the select is enabled', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });

  await expect(field).toBeEditable();
  await expect(priority).toBeEnabled();
  await expect(priority).toHaveValue('medium');

  await priority.selectOption('high');
  await expect(priority).toHaveValue('high');
});
```

The order of the assertions after the click matters. First we wait for the new row (`toHaveCount(6)`), then we check the button. Otherwise, `toBeDisabled()` could pass right during the save, when the button is also disabled, but for a different reason. `exact: true` excludes the "Se salvează..." state, whose name also contains "salvează".

::: tip ✍️ Practice exercise 2.2 · 🟢 Live
Fill the field with only three spaces. What happens to the button and to the error message? Why would `toBeDisabled()` on its own be a weak assertion here?
:::

**🗝️ Solution 2.2** *(try it yourself before reading)*

**📋 Code 2.06** · 📄 `tests/s12/02-stare.spec.ts (new test)`

```ts
test('only spaces: button stays disabled, error appears', async ({
  page,
}) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await field.fill('   ');
  await expect(page.getByText('Numele task-ului nu poate fi gol!'))
    .toBeVisible();
  await expect(saveButton).toBeDisabled();
  await expect(field).toHaveValue('   ');
});
```

The application applies `trim()` to the value, so three spaces mean "empty": the button stays disabled and the error appears. `toBeDisabled()` on its own would pass immediately, because the button was disabled from startup, even before the handler runs. The visible error message proves that the application processed the typing.

### 2.3 Checked, focused, empty

The last group of states concerns fine-grained interaction: a checked checkbox, the element that has focus and a field with no content.

| Assertion | What it checks |
|---|---|
| `toBeChecked()` | the checkbox or radio button is checked |
| `not.toBeChecked()` / `toBeChecked({ checked: false })` | it is not checked (two equivalent ways of writing it) |
| `toBeFocused()` | the element has focus (`document.activeElement`) |
| `toBeEmpty()` | the editable field has no value or the element has no text |

Why it matters for QA: keyboard navigation is an accessibility requirement. A test with `toBeFocused()` proves that the Tab order makes sense, which a test that only clicks cannot prove.

#### 🧪 E2E Example 2.3 – Checkbox, Tab and the empty field · 🟢 Live

**📋 Code 2.07** · 📄 `tests/s12/02-stare.spec.ts (new tests)`

```ts
test('checking and unchecking a task', async ({ page }) => {
  const checkbox = page.getByRole('checkbox', {
    name: 'Finalizat: fugiat veniam minus',
  });

  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(checkbox).toBeChecked({ checked: false });
});

test('Tab moves focus from the field to priority', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });

  await field.click();
  await expect(field).toBeFocused();

  await field.press('Tab');
  await expect(priority).toBeFocused();
  await expect(field).not.toBeFocused();
});

test('name field is empty at startup and after saving', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');

  await expect(field).toBeEmpty();
  await field.fill('Field empty after saving');
  await expect(field).not.toBeEmpty();

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(field).toBeEmpty();
  await expect(page.getByLabel('Prioritate', { exact: true }))
    .toHaveValue('medium');
});
```

`toBeChecked({ checked: false })` is useful when the desired state comes from a variable, for example in a parameterised test: `toBeChecked({ checked: expected })`. For a fixed case, `not.toBeChecked()` reads more easily.

::: warning ⚠️ Focus and the Chaos pop-up
The pop-up appears 2–6 seconds after loading. If it appears exactly between `click()` and `press('Tab')`, the handler presses "Nu, mulțumesc" and the focus leaves the field. The risk is small, because the test takes less than a second, but it exists. If the focus test fails rarely, with focus on `body`, this is the first cause to check in the trace.
:::

::: tip ✍️ Practice exercise 2.3 · 🟢 Live
Starting from the name field, press Tab twice. Where does the focus end up with the form empty? And after you type a name? Check both cases in one test.
:::

**🗝️ Solution 2.3** *(try it yourself before reading)*

**📋 Code 2.08** · 📄 `tests/s12/02-stare.spec.ts (new test)`

```ts
test('the disabled button is skipped on Tab navigation', async ({
  page,
}) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await field.press('Tab');
  await priority.press('Tab');
  await expect(page.getByRole('link', { name: 'Raport' })).toBeFocused();

  await field.fill('Keyboard navigation');
  await field.press('Tab');
  await priority.press('Tab');
  await expect(saveButton).toBeFocused();
});
```

A button with the `disabled` attribute cannot receive focus, so the browser skips it. With the form empty, the second Tab reaches the "Raport" link, the first focusable element after the select. After you type a name, the button becomes enabled and enters the Tab order. The `s12-exemple` project runs in Chromium; in WebKit and in Firefox on macOS, system settings can remove links from the Tab order.

**📋 Code 2.09** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/02-stare.spec.ts
```

**📋 Code 2.10** · 📄 `Expected result (illustrative)`

```text
Running 12 tests using 1 worker
  12 passed (9.8s)
```

The duration depends on the network; what matters is that all 12 tests pass.

### 2.4 Short-lived states 📘 Self-study

Task Tracker has three states that last as long as a network request:

| State | When it appears |
|---|---|
| the "Se salvează..." button (disabled) | between the click on "Salvează" and the 201 response |
| the "Se șterge..." button (disabled) | between the click on "Șterge" and the 200 response |
| the row with `opacity: 0.6` | also during deletion |

These are real states: a user sees them on a slow network. The problem is their duration, which depends on the network, on the jsonplaceholder server and on the machine's load. Sometimes they last hundreds of milliseconds, other times a few milliseconds.

#### 🧪 E2E Example 2.4 – What you don't check and what you check instead · 📘 Self-study

**📋 Code 2.11** · 📄 `❌ Don't do this – assertion on a state lasting a few milliseconds`

```ts
await page.getByRole('button', { name: 'Salvează', exact: true }).click();
await expect(page.getByRole('button', { name: 'Se salvează...' }))
  .toBeVisible();

await row.getByRole('button', { name: 'Șterge' }).click();
await expect(row).toHaveCSS('opacity', '0.6');
```

A web-first assertion retries until the condition becomes **true**, but it cannot "catch" a state that has already passed. If the response arrives before the first check, "Se salvează..." no longer exists: the assertion waits 5 seconds for nothing and fails. On a slow network, the same assertion passes. The result is a test that passes or fails at random, without any change in the application.

**📋 Code 2.12** · 📄 `✅ Do this – you check the final state`

```ts
await page.getByRole('button', { name: 'Salvează', exact: true }).click();
await expect(page.getByRole('listitem')).toHaveCount(6);
await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
  .toBeDisabled();

await row.getByRole('button', { name: 'Șterge' }).click();
await expect(row).not.toBeAttached();
```

The final state is the one that matters to the user: the task appears in the list, the deleted row disappears. It does not depend on the network speed, only on the response arriving before the timeout.

::: info 🔍 And what if the intermediate state is the actual requirement?
Sometimes the requirement is "the button stays disabled while the save is in progress", so that two requests are not sent. Then the state has to be tested **deterministically**: the server response is delayed in a controlled way, and the test checks "Se salvează..." while the response is held back. The technique is called request interception and you will learn it in S16. Until then, do not write assertions on states you do not control.
:::

::: tip ✍️ Practice exercise 2.4 · 📘 Self-study
The row that is being deleted has `opacity: 0.6`. Is it visible for Playwright? And a row with `opacity: 0`? Answer based on the definition in 2.1, without running any code.
:::

**🗝️ Solution 2.4** *(try it yourself before reading)*

Both rows are **visible** for Playwright. The definition takes into account the bounding box and `visibility: hidden`, not opacity. If the requirement is "the row cannot be seen" and the application uses opacity, you need `toHaveCSS('opacity', '0')`, not `toBeHidden()`.

### 2.5 💡 Did you know that...?

::: tip 💡 Did you know that…
- **The Playwright documentation defines visibility on the "Actionability" page**: a non-empty bounding box and no `visibility: hidden`. Zero-size elements or elements with `display: none` are considered hidden.
- **`opacity: 0` does not hide an element for Playwright.** The documentation states explicitly that an element with zero opacity is considered visible.
- **`toBeHidden()` also passes for an element that does not exist.** A typo in the locator goes unnoticed. `toBeVisible()`, on the other hand, needs a found element.
- **`toBeVisible()` accepts the `{ visible: false }` option**, and `toBeInViewport()` accepts `{ ratio }`. The viewport check uses the browser's `IntersectionObserver` API.
- **A button with the `disabled` attribute cannot receive focus**, so the browser skips it during Tab navigation.
:::

### 2.6 📖 Applied Story: "The hotel register"

::: info 📖 An empty room does not mean check-out.
The receptionist wants to know whether the guest in room 12 has left. He knocks on the door and nobody answers. That is `toBeHidden()`: you cannot see anyone. Maybe the guest is asleep, maybe at the pool, maybe gone. Or maybe you knocked on the wrong room.
The hotel register says something else: the name has been crossed out, the key handed in. That is `not.toBeAttached()`: the guest no longer exists in the system. And `toBeInViewport()` is the question "can you see him from the reception desk right now?": he may be in the hotel, but in a wing you cannot see.
To free up the room, the receptionist needs the register, not a door that nobody answers.
:::

### 2.7 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer: "What is the difference between toBeHidden(), not.toBeAttached() and not.toBeVisible()? When do you use each one?"
:::

**Your engineer's answer:** *"`toBeHidden()` passes when the element cannot be seen: it has `display: none`, `visibility: hidden`, zero size or does not exist at all. `not.toBeVisible()` gives the same result, because it negates the condition "exists and is visible"; I prefer `toBeHidden()` because it reads more clearly. `not.toBeAttached()` is stricter: it passes only if the element has been removed from the DOM. In Task Tracker, the error message has `display: none`, so I use `toBeHidden()`. The deleted row is removed from the DOM, and the requirement is "the row no longer exists", so I use `not.toBeAttached()`. I also know the trap: `toBeHidden()` passes even with a wrong locator, so for elements that must stay on the page I put `toBeAttached()` first. All three are web-first assertions, with retrying; I do not use `isVisible()` for verification."*

### 2.8 🤖 The Engineer's Mindset in the AI Era: the assistant that puts `toBeVisible` everywhere

::: warning 🛡️ QA vs. AI: `toBeVisible()` as the universal answer
**The trap:** You ask an AI assistant for "a test for saving a task". You get `toBeVisible()` on the field, on the select, on the "Salvează" button and on the list. The test passes, but it proves nothing: the button is visible even when it is disabled. For the deleted row, the assistant often writes `not.toBeVisible()`, which also passes if the row stayed in the DOM, hidden by faulty CSS.
**How a QA engineer thinks:** They translate each requirement into a state: "the button becomes enabled" → `toBeEnabled()`; "the field is cleared" → `toBeEmpty()`; "the row disappears from the list" → `not.toBeAttached()`. Then they put the rule in the prompt: *"For each step, choose the assertion that expresses the requirement. Use toBeVisible only when the requirement is the element appearing. Do not use isVisible, isEnabled or expect(await …)."*
**Your market value:** A green test is worth nothing if it would also be green with the application broken. The engineer who knows what each assertion proves turns quickly generated tests into tests that catch defects.
:::

### 2.9 Practical Exercises

**Exercise 1 – The error and the button, together.** Type the letter "a" in the field, then delete it with Backspace. Check that the error appears and the "Salvează" button becomes disabled. Type again and check the reverse state.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 2.13** · 📄 `tests/s12/02-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Backspace empties the field and shows the error', async ({ page }) => {
  const field = page.getByPlaceholder('ex: Testare validare login...');
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await field.fill('a');
  await expect(saveButton).toBeEnabled();
  await field.press('Backspace');
  await expect(errorMessage).toBeVisible();
  await expect(saveButton).toBeDisabled();

  await field.pressSequentially('ab');
  await expect(errorMessage).toBeHidden();
  await expect(saveButton).toBeEnabled();
});
```

`press('Backspace')` and `pressSequentially()` trigger the `input` event on every key, like a user. We first check `toBeEnabled()` after "a", so that we know we start from the enabled state.

**Exercise 2 – Click on the title.** A click on a task's title also toggles the checkbox. On the task "quis ut nam facilis et officia qui", check that two clicks on the title check and then uncheck the checkbox.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 2.14** · 📄 `tests/s12/02-exercitii.spec.ts (new test)`

```ts
test('clicking the title toggles the row checkbox', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis' });
  const title = row.getByText('quis ut nam facilis et officia qui');
  const checkbox = row.getByRole('checkbox');

  await title.click();
  await expect(checkbox).toBeChecked();
  await expect(title).toHaveClass(/completed/);

  await title.click();
  await expect(checkbox).not.toBeChecked();
  await expect(title).not.toHaveClass(/completed/);
});
```

The checkbox only has an accessible name ("Finalizat: …"), not visible text, so `getByText` inside the row finds only the title.

**Exercise 3 – The `toBeHidden` trap.** Deliberately write the text of the error message wrongly ("taskului" instead of "task-ului"). Show that `toBeHidden()` passes anyway, then show how the correct test defends itself.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 2.15** · 📄 `tests/s12/02-exercitii.spec.ts (new test)`

```ts
test('a wrong text passes toBeHidden without existing', async ({ page }) => {
  const wrong = page.getByText('Numele taskului nu poate fi gol!');
  await expect(wrong).toBeHidden(); // passes: finds nothing
  await expect(wrong).not.toBeAttached(); // the proof

  const correct = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(correct).toBeAttached(); // the defence
  await expect(correct).toBeHidden();
});
```

The test passes, but the lesson is in the first two assertions: a wrong locator makes `toBeHidden()` green. The pair `toBeAttached()` + `toBeHidden()` would have failed on the wrong text, with the message that the element was not found.

**Exercise 4 – The guide in the viewport.** The "Ghid rapid" iframe is below the list. Check that it is visible, scroll to it and check that it enters the viewport.

**🗝️ Solution – Exercise 4** *(try it yourself before reading)*

**📋 Code 2.16** · 📄 `tests/s12/02-exercitii.spec.ts (new test)`

```ts
test('Ghid rapid enters the viewport after scrolling', async ({ page }) => {
  const guide = page.getByTitle('Ghid rapid');
  await expect(guide).toBeVisible();

  await guide.scrollIntoViewIfNeeded();
  await expect(guide).toBeInViewport();
});
```

We do not check `not.toBeInViewport()` before scrolling: the result depends on the height of the window. The iframe is 190 px tall, so after scrolling it fits completely; if you want to require that explicitly, use `toBeInViewport({ ratio: 1 })`. Run the exercises with `npx playwright test --project=s12-exemple tests/s12/02-exercitii.spec.ts`: the expected result is 4 passed tests.

## Chapter 3: Content, attributes and page

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Choose between `toHaveText` (the whole text) and `toContainText` (a fragment) and know what each one checks when it receives an array.
- Check fields with `toHaveValue` and count elements with `toHaveCount` (including zero).
- Check attributes, classes and styles with `toHaveAttribute`, `toHaveClass`, `toContainClass` and `toHaveCSS`.
- Check the page title and address with `toHaveTitle` and `toHaveURL`, using `baseURL` from S9.
:::

### 3.1 `toHaveText` vs `toContainText`: the whole text or just a part

In Chapter 2 you checked the **state** of elements. Now you check their **content**:

| Assertion | With a string (`'...'`) | With a regular expression |
|---|---|---|
| `toHaveText` | the whole text must be identical | the expression must match in the text |
| `toContainText` | the text must contain the string | same as `toHaveText` with a regex |

Both retry until `expect.timeout` (5 seconds) and **normalise whitespace** when they receive a string: the spaces at the ends disappear, and multiple spaces and line breaks become a single space. That is why a Task Tracker row, written over several lines in the HTML, has the full text "delectus aut autem Medie Șterge": the title, the priority label and the button, joined by one space each.

For QA: `toHaveText` on a whole row also catches **extra** text; you use `toContainText` when the rest of the text does not matter. The variant `expect(await rand.textContent()).toContain(…)` reads the text only once and breaks the *Zero Non-Retrying Assertions* policy from Chapter 1.

#### Arrays: whole lists in a single assertion

When the locator finds several elements, you can pass an array. This is where the difference that surprises everyone appears:

| | `toHaveText([...])` | `toContainText([...])` |
|---|---|---|
| Count | exactly as many elements as the array | at least as many as the array |
| Order | the same order | the same order |
| Each element | whole text (or regex) | contains the fragment |

`toContainText` with an array looks for an **ordered subset** (for example, only the first and the last row). `toHaveText` with an array is stricter than it looks: the number of rows, the order and the text of each one, in a single assertion.

#### Letter case: `ignoreCase` and `useInnerText`

Matching is case-sensitive (`ignoreCase: true` ignores case). `useInnerText: true` changes the **source**: `innerText` (the rendered text) instead of `textContent` (the text in the HTML). The priority label has `text-transform: uppercase`: the HTML says "Medie", the screen shows "MEDIE". So `toHaveText('Medie')` passes, `toHaveText('MEDIE')` fails, and `toHaveText('MEDIE', { useInnerText: true })` passes.

#### 🧪 E2E Example 3.1 – Rows, lists and labels · 🟢 Live

**📋 Code 3.01** · 📄 `tests/s12/03-continut.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the whole row vs. a fragment of the row', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });

  await expect(row).toContainText('delectus aut autem');
  await expect(row).toHaveText('delectus aut autem Medie Șterge');
  await expect(row).not.toHaveText('delectus aut autem');
});

test('the 5 titles, in the server order', async ({ page }) => {
  const rows = page.getByRole('listitem');

  await expect(rows).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(rows).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
  ]);
});

test('the Medie label: textContent vs. innerText', async ({ page }) => {
  const label = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' })
    .getByText('Medie', { exact: true });

  await expect(label).toHaveText('Medie');
  await expect(label).toHaveText('MEDIE', { ignoreCase: true });
  await expect(label).toHaveText('MEDIE', { useInnerText: true });
});
```

Careful with regexes: do not rely on whitespace normalisation. The row text starts with the line breaks from the HTML template, so `/^delectus/` may fail; avoid the `^` and `$` anchors on such elements.

::: tip ✍️ Practice exercise 3.1 · 🟢 Live
Show in a test that `toContainText` with an array accepts an ordered subset: check only the first and the last title. Then check that the same two fragments, in reverse order, do NOT pass.
:::

**🗝️ Solution 3.1** *(try it yourself before reading)*

**📋 Code 3.02** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('toContainText with an array: ordered subset', async ({ page }) => {
  const rows = page.getByRole('listitem');

  await expect(rows).toContainText(['delectus aut autem', 'laboriosam']);
  await expect(rows).not.toContainText(['laboriosam', 'delectus']);
});
```

The first one passes: row 1 contains "delectus", row 5 "laboriosam". The second one passes through `.not`: no "delectus" appears below "laboriosam". For the count, use `toHaveText` with an array or `toHaveCount`.

### 3.2 `toHaveValue` and `toHaveValues`: what the field contains

The text of an `<input>` is in the `value` property, not in `textContent`, so on fields you use `toHaveValue`. On a `<select>`, the value is the `value` of the chosen option (`'high'`), **not** the displayed label (`'Ridicată'`). After a successful save, Task Tracker clears the field (`''`) and resets the priority to `'medium'`, but only after the 201 response: a check that needs retrying.

**📋 Code 3.03** · 📄 `❌ Don't do this: the value read before the server responds`

```ts
await saveButton.click();
expect(await name.inputValue()).toBe('');  // still "PDF export testing"
```

`toHaveValues` (with an "s") is for `<select multiple>`: `toHaveValues(['ui', 'api'])` requires exactly these selected values. Task Tracker has no multiple select, so we only mention it.

#### 🧪 E2E Example 3.2 – The form before and after saving · 🟢 Live

**📋 Code 3.04** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('the form returns to its default values', async ({ page }) => {
  const name = page.getByPlaceholder('validare login');
  const priority = page.getByLabel('Prioritate', { exact: true });
  await expect(priority).toHaveValue('medium');

  await name.fill('PDF export testing');
  await priority.selectOption('high');
  await expect(name).toHaveValue(/PDF export/);
  await expect(priority).toHaveValue('high');

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(name).toHaveValue('');
  await expect(priority).toHaveValue('medium');
});
```

::: tip ✍️ Practice exercise 3.2 · 🟢 Live
Save the task "Reset check". After the row appears, check in two ways that the field is empty and that "Salvează" is disabled.
:::

**🗝️ Solution 3.2** *(try it yourself before reading)*

**📋 Code 3.05** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('after saving the field is empty, button off', async ({ page }) => {
  const name = page.getByPlaceholder('validare login');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await name.fill('Reset check');
  await saveButton.click();
  const newRow = page.getByRole('listitem')
    .filter({ hasText: 'Reset check' });
  await expect(newRow).toBeVisible();

  await expect(name).toHaveValue('');
  await expect(name).toBeEmpty();
  await expect(saveButton).toBeDisabled();
});
```

`toHaveValue('')` and `toBeEmpty()` say the same thing for an editable field.

### 3.3 `toHaveCount`: how many elements exist

`toHaveCount(n)` retries until the locator finds exactly `n` elements (you used it in `beforeEach`). Common variants: **after an action** (6 after adding); **with a filter** – `filter({ hasText })` with `toHaveCount(1)` (no duplicates) or `toHaveCount(0)` (the row has disappeared); **by state** – `getByRole('checkbox', { checked: true })` finds only the checked boxes (0 at start).

**📋 Code 3.06** · 📄 `❌ Don't do this: counting without retry`

```ts
expect(await page.getByRole('listitem').count()).toBe(6);
```

`count()` returns the number at that moment: right after the click, the list still has 5 rows.

#### 🧪 E2E Example 3.3 – Counted rows and checkboxes · 🟢 Live

**📋 Code 3.07** · 📄 `tests/s12/03-continut.spec.ts (new tests)`

```ts
test('the count grows to 6 after adding', async ({ page }) => {
  const rows = page.getByRole('listitem');

  await page.getByPlaceholder('validare login').fill('Row counting');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(rows).toHaveCount(6);
  await expect(rows.filter({ hasText: 'Row counting' })).toHaveCount(1);
  await expect(rows.filter({ hasText: 'Nonexistent task' })).toHaveCount(0);
});

test('at start no task is checked', async ({ page }) => {
  const checkedBoxes = page.getByRole('checkbox', { checked: true });
  await expect(checkedBoxes).toHaveCount(0);

  await page.getByLabel('Finalizat: et porro tempora').check();
  await expect(checkedBoxes).toHaveCount(1);
});
```

::: warning ⚠️ `toHaveCount(0)` also passes when the locator is wrong
A locator with a typo also finds 0 elements. Before a `toHaveCount(0)`, check the positive variant: that the row existed.
:::

::: tip ✍️ Practice exercise 3.3 · 🟢 Live
Delete the task "fugiat veniam minus". Check that the row existed before, that it disappeared after the deletion and that the list has 4 rows.
:::

**🗝️ Solution 3.3** *(try it yourself before reading)*

**📋 Code 3.08** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('deleting lowers the count to 4', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  await expect(row).toHaveCount(1);

  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

The row is removed only after the 200 response (first the button becomes "Se șterge..."); `toHaveCount(0)` waits. The `toHaveCount(1)` at the start proves that the locator was correct.

### 3.4 Attributes, classes and CSS

Some information is not visible as text: where a link leads, what class an element has. For these you have four assertions:

| Assertion | What it checks |
|---|---|
| `toHaveAttribute(name, value)` | the attribute, as written in the HTML (string or regex) |
| `toHaveClass(value)` | the **whole** `class` attribute (string or regex) |
| `toContainClass(className)` | one class, whatever the others are (since 1.52) |
| `toHaveCSS(property, value)` | the computed style (`rgb(...)`, not `#95a5a6`) |

The "Raport" link (v1.2) has `target="_blank"` and an automatically updated `href`: `raport.html?total=5&finalizate=0` after loading (right after `goto` it still shows `total=0`), `finalizate=1` after a check. When you check a task, the `class` attribute of the title becomes "task-title completed":

**📋 Code 3.09** · 📄 `❌ Don't do this: toHaveClass with a single class`

```ts
await expect(title).toHaveClass('completed');
// fails: the whole attribute is "task-title completed"
```

Correct: `toHaveClass('task-title completed')`, `toHaveClass(/completed/)` (careful, it also matches "not-completed") or `toContainClass('completed')`, which compares whole classes.

#### 🧪 E2E Example 3.4 – The Raport link and the completed task · 🟢 Live

**📋 Code 3.10** · 📄 `tests/s12/03-continut.spec.ts (new tests)`

```ts
test('Raport link: address, new tab, checkbox label', async ({ page }) => {
  const report = page.getByRole('link', { name: 'Raport' });
  await expect(report).toHaveAttribute(
    'href',
    /raport\.html\?total=5&finalizate=0/,
  );
  await expect(report).toHaveAttribute('target', '_blank');

  const checkbox = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByRole('checkbox');
  await expect(checkbox).toHaveAttribute(
    'aria-label',
    'Finalizat: delectus aut autem',
  );
});

test('completed task: completed class on the title', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const title = row.getByText('delectus aut autem', { exact: true });
  await expect(title).toHaveClass('task-title');

  await row.getByRole('checkbox').check();
  await expect(title).toHaveClass('task-title completed');
  await expect(title).toContainClass('completed');
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /finalizate=1/);
});
```

#### 🧪 E2E Example 3.4b – The computed style · 📘 Self-study

`toHaveCSS` reads the computed style: colours come as `rgb(...)`, and `text-decoration: line-through` is checked through the longhand property `text-decoration-line`.

**📋 Code 3.11** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('the visual style of a completed task', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const title = row.getByText('et porro tempora', { exact: true });

  await row.getByRole('checkbox').check();
  await expect(title).toHaveCSS('text-decoration-line', 'line-through');
  await expect(title).toHaveCSS('color', 'rgb(149, 165, 166)');
});
```

Use it sparingly: here the line-through is the very signal of the "completed" state.

::: tip ✍️ Practice exercise 3.4 · 🟢 Live
For "et porro tempora", click the **title** (not the checkbox). Check the checkbox, the `completed` class and `finalizate=1` in the Raport link. A second click must uncheck it.
:::

**🗝️ Solution 3.4** *(try it yourself before reading)*

**📋 Code 3.12** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('title click toggles checkbox, class and report', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const title = row.getByText('et porro tempora', { exact: true });
  const report = page.getByRole('link', { name: 'Raport' });

  await title.click();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(title).toContainClass('completed');
  await expect(report).toHaveAttribute('href', /total=5&finalizate=1/);

  await title.click();
  await expect(row.getByRole('checkbox')).not.toBeChecked();
});
```

Clicking the title toggles the class; the app synchronises the checkbox and the link.

### 3.5 Accessibility assertions 📘 Self-study

The accessibility tree from S11 can also be **asserted**: `toHaveAccessibleName` (the name read by a screen reader), `toHaveRole` (the role) and `toMatchAriaSnapshot` (a piece of the tree, in YAML).

Unlike `toHaveAttribute('aria-label', …)`, `toHaveAccessibleName` checks the **computed** name: it stays green if `aria-label` becomes a visible `<label>`.

#### 🧪 E2E Example 3.5 – The row as seen by a screen reader · 📘 Self-study

**📋 Code 3.13** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('the row as seen by a screen reader', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const checkbox = page.getByLabel('Finalizat: delectus aut autem');

  await expect(checkbox).toHaveRole('checkbox');
  await expect(row.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: delectus aut autem');

  await expect(row).toMatchAriaSnapshot(`
    - listitem:
      - checkbox "Finalizat: delectus aut autem"
      - button "Șterge"
  `);
});
```

::: warning ⚠️ The ARIA snapshot: check the shape on the first run
The template uses partial matching: it lists only the checkbox and the button and omits the texts. It could not be run while writing this material. If it fails, do not guess the shape: print the real tree with `console.log(await row.ariaSnapshot())` and start from it.
:::

::: tip ✍️ Practice exercise 3.5 · 📘 Self-study
Add the task "Accessibility audit". Check the accessible name of the checkbox in the new row.
:::

**🗝️ Solution 3.5** *(try it yourself before reading)*

**📋 Code 3.14** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('new task: accessible names built from title', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Accessibility audit');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const row = page.getByRole('listitem')
    .filter({ hasText: 'Accessibility audit' });
  await expect(row.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: Accessibility audit');
});
```

The name is built from the title ("Finalizat: " + title). If someone forgets `aria-label` on new rows, the test fails.

### 3.6 Page assertions: `toHaveTitle` and `toHaveURL`

Until now `expect` received a locator. Two assertions receive `page` directly:

- `toHaveTitle` – the `<title>` tag: "QA Task Tracker Pro" (the h1 in the banner does not have "Pro");
- `toHaveURL` – the current address (string or regex).

Both retry. `baseURL` from S9 (used in S10 by `page.goto('/')`) is also a fixture: `${baseURL}/` works both on `https://tasktracker.qualiadept.eu` and on a local `BASE_URL`.

**📋 Code 3.15** · 📄 `❌ Don't do this: the title read only once`

```ts
expect(await page.title()).toBe('QA Task Tracker Pro');
```

#### 🧪 E2E Example 3.6 – The title and the address · 🟢 Live

**📋 Code 3.16** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('title and address of the main page', async ({ page, baseURL }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page).toHaveTitle(/Task Tracker/);
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(page).not.toHaveURL(/raport\.html/);
});
```

With a `BASE_URL` ending in a slash, `${baseURL}/` produces two slashes and fails: keep it without a trailing slash.

::: tip ✍️ Practice exercise 3.6 · 🟢 Live
Add the task "Temporary task", then reload the page with `page.reload()`. Check the address and that the list has 5 rows again (the POST does not save on the server).
:::

**🗝️ Solution 3.6** *(try it yourself before reading)*

**📋 Code 3.17** · 📄 `tests/s12/03-continut.spec.ts (new test)`

```ts
test('after reload the list is back to 5 rows', async ({ page, baseURL }) => {
  const rows = page.getByRole('listitem');
  await page.getByPlaceholder('validare login').fill('Temporary task');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(rows).toHaveCount(6);

  await page.reload();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(rows).toHaveCount(5);
});
```

The handler stays active after `reload()`. The whole file: `npx playwright test --project=s12-exemple tests/s12/03-continut.spec.ts` → 17 tests passed.

### 3.7 💡 Did you know that...?

::: tip 💡 Did you know that...
- **`toContainText('Total: 5')` also passes on "Total: 50"** – for values, use `toHaveText`.
- **`toHaveAttribute('href', …)` reads the attribute as written** (relative); the DOM property `href`, checkable with `toHaveJSProperty`, contains the full address.
- **`toMatchAriaSnapshot` also works on `page`** since Playwright 1.60.
:::

### 3.8 📖 Applied Story: "The report that said 50"

::: info 📖 The fragment that passed
Mihai's team checked the report with `toContainText('Total: 5')`. A bug multiplied the rows, and the report showed "Total: 50". The test stayed green for a week: "Total: 50" contains "Total: 5". The bug was found by a customer.
At the retrospective, the team's rule became: **for values, full matching** (`toHaveText`, `toHaveValue`, `toHaveCount`); **for long texts, fragments** (`toContainText`).
:::

### 3.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer: "What is the difference between toHaveText and toContainText? And what happens when you give them an array?"
:::

**Your engineer's answer:** *"With a string, `toHaveText` requires the whole text to be identical (after whitespace normalisation), while `toContainText` requires only a fragment; both retry. With an array, `toHaveText` checks the exact number of elements, the order and the text of each one: a `toHaveCount` plus one `toHaveText` per element, in a single retried assertion. `toContainText` with an array looks for an ordered subset and passes even if the list has extra elements. So the array in `toHaveText` is stricter than it looks, and the one in `toContainText` more permissive."*

### 3.10 🤖 The Engineer's Mindset in the AI Era: assertions on invented texts

::: warning 🛡️ QA vs. AI: assertions that check an imaginary app
**The trap:** An AI assistant often writes `toHaveText('Task added successfully')`, `toHaveTitle('Task Tracker')`, `toHaveValue('Medie')` or `toHaveClass('completed')`. None of them is correct: there is no success message, the title is "QA Task Tracker Pro", the select has the value `'medium'`, and the full `class` is "task-title completed". And short fragments in `toContainText` can pass by accident.
**How a QA engineer thinks:** The expected value is taken from the app (source code, Pick Locator) and given exactly in the prompt: *"Title: «QA Task Tracker Pro». Priority: value low/medium/high."* Then the test is made to fail on purpose, as proof that it checks something.
**Your market value:** A test that passes on a broken app gives false confidence. The engineer who checks the expected values is what makes an AI-generated test worth something.
:::

### 3.11 Practical Exercises

**Exercise 1 – The urgent task, at the end.** Add "CSV export check" with the priority "Ridicată". Check in a single assertion that the list has 6 rows and that the new row is the last one, then the displayed label and the priority reset.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 3.18** · 📄 `tests/s12/03-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the urgent task appears last in the list', async ({ page }) => {
  const priority = page.getByLabel('Prioritate', { exact: true });
  await page.getByPlaceholder('validare login').fill('CSV export check');
  await priority.selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(page.getByRole('listitem')).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
    /CSV export check/,
  ]);
  const label = page.getByRole('listitem')
    .filter({ hasText: 'CSV export check' })
    .getByText('Ridicată', { exact: true });
  await expect(label).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(priority).toHaveValue('medium');
});
```

The array with 6 expressions checks the count, the order and the position of the new row: if the task appeared at the top, the assertion would fail.

**Exercise 2 – The report follows the list.** Add a task, then check two of the initial tasks. Check that the Raport link shows `total=6&finalizate=2`.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 3.19** · 📄 `tests/s12/03-exercitii.spec.ts (new test)`

```ts
test('the Raport link counts total and completed', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Task for the report');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await page.getByLabel('Finalizat: delectus aut autem').check();
  await page.getByLabel('Finalizat: et porro tempora').check();

  await expect(page.getByRole('link', { name: 'Raport' })).toHaveAttribute(
    'href',
    /raport\.html\?total=6&finalizate=2/,
  );
});
```

**Exercise 3 – The report page, opened directly.** Open `raport.html?total=6&finalizate=2` with `page.goto` (relative path). Check the title, the address and the two rows. The new tab opened from the link comes in Chapter 4.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 3.20** · 📄 `tests/s12/03-exercitii.spec.ts (new test)`

```ts
test('the report shows the numbers from the URL', async ({ page }) => {
  await page.goto('/raport.html?total=6&finalizate=2');

  await expect(page).toHaveTitle('Raport – QA Task Tracker');
  await expect(page).toHaveURL(/raport\.html\?total=6&finalizate=2$/);
  await expect(page.getByText('Total: 6')).toHaveText('Total: 6');
  await expect(page.getByText('Finalizate: 2')).toHaveText('Finalizate: 2');
});
```

The command: `npx playwright test --project=s12-exemple tests/s12/03-exercitii.spec.ts` → 3 tests passed. On "Total: 60", `getByText` would find the element, but `toHaveText` would fail. The report title contains "–" (en dash), not the hyphen "-": copy it from the app.

## Chapter 4: iFrames and Multiple Windows

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain why `page.getBy...` does not find the elements inside an iframe and what the frame tree looks like.
- Enter an iframe with `contentFrame()` or `frameLocator()` and write web-first assertions on the elements inside it.
- Check the iframe itself (visible, `src`) with `frameLocator.owner()`.
- Catch a new tab with `page.waitForEvent('popup')`, created **before** the click, and explain why the order matters.
- Check the page in the new tab with `toHaveURL`, `toHaveTitle` and semantic locators, then close it cleanly.
:::

### 4.1 Why the page's locators cannot see into an iframe

An `<iframe>` is not a simple `<div>`. It is **a separate HTML document**, with its own DOM and its own scripts, displayed in a rectangle of the host page. The browser keeps a tree of **frames**: the main frame (the page) and one child frame for each iframe.

In Task Tracker v1.2, below the list there is the iframe `title="Ghid rapid"`, which loads `ghid.html`. The "Raport" link opens something else: not a frame, but **a new tab**, that is, a separate page in the same browser context.

![Figure 4.1 – The main page, the "Ghid rapid" iframe and the "Raport" tab](/images/sessions/premium/session-12/04_arbore_cadre-en.png)

*Figure 4.1 – The main page, the "Ghid rapid" iframe and the "Raport" tab*

`page.getByRole('button', { name: 'Am înțeles' })` searches **only in the page's document**. You see the button on screen, but it is not in the document you are searching in. The result: zero elements.

Why it matters for QA: iframes show up often (payments, text editors, maps, chat). If you do not understand the boundary between frames, you will think the element "does not exist" and you will look for the wrong solutions: fixed waits, XPath or `force: true`.

#### How it used to be done

In Selenium WebDriver you had to **switch** the driver into the iframe and then back:

**📋 Code 4.01** · 📄 `Selenium (Java) – for comparison`

```text
driver.switchTo().frame("ghid");
driver.findElement(By.id("help-ack-btn")).click();
driver.switchTo().defaultContent(); // forget this → the next step fails
```

The driver has a single "current position". If you forget `defaultContent()`, the next `findElement` still searches in the iframe. In Cypress, iframes were hard to use for a long time: there was no dedicated command, and teams resorted to plugins.

Playwright has no "switching". A locator **carries the path** to the element with it: "in the Ghid rapid iframe, the Am înțeles button". The page always stays the page.

#### 🧪 E2E Example 4.1 – The button in the iframe is not in the page · 🟢 Live

**📋 Code 4.02** · 📄 `tests/s12/04-cadre-ferestre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('page locators cannot see the button in the iframe', async ({ page }) => {
  const fromPage = page.getByRole('button', { name: 'Am înțeles' });
  await expect(fromPage).toHaveCount(0);

  const guide = page.getByTitle('Ghid rapid').contentFrame();
  const fromFrame = guide.getByRole('button', { name: 'Am înțeles' });
  await expect(fromFrame).toBeVisible();
});
```

On its own, `toHaveCount(0)` would be weak: it also passes if you got the button name wrong. That is why we pair it with a positive assertion on the same button, searched for in the correct frame.

::: tip ✍️ Practice exercise 4.1 · 🟢 Live
The page has exactly 2 h2 headings, and the iframe has an h1 "Ghid rapid". Show that the guide's h1 is not seen by `page`, but is seen through `contentFrame()`, and that the number of h2 headings in the page stays 2.
:::

**🗝️ Solution 4.1** *(try it yourself before reading)*

**📋 Code 4.03** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (new test)`

```ts
test('the guide title exists only in its own frame', async ({ page }) => {
  const guideTitle = { name: 'Ghid rapid', level: 1 };
  await expect(page.getByRole('heading', guideTitle)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);

  const guide = page.getByTitle('Ghid rapid').contentFrame();
  await expect(guide.getByRole('heading', guideTitle)).toBeVisible();
});
```

Command: `npx playwright test --project=s12-exemple tests/s12/04-cadre-ferestre.spec.ts`. Expected result: the test passes. `getByTitle('Ghid rapid')` on the page finds the **iframe** (it has the `title` attribute), not the title of the document inside it.

### 4.2 `contentFrame()` and `frameLocator()`

You have two paths into an iframe:

| | `locator.contentFrame()` | `page.frameLocator(selector)` |
|---|---|---|
| Starts from | a locator of the iframe | a selector (CSS or attribute) |
| Semantic locator | yes: `getByTitle('Ghid rapid')` | no: `'[title="Ghid rapid"]'` |
| Result | `FrameLocator` | `FrameLocator` |
| Back to the iframe | you already have the initial locator | `.owner()` |

On a `FrameLocator` you call the same methods: `getByRole`, `getByText`, `getByLabel`. Both variants are **lazy**: they do not search for anything until the first action or assertion, and they are re-evaluated if the iframe reloads.

We prefer `contentFrame()`, because it starts from a semantic locator: the iframe's accessible title, the one a screen reader also reads. `frameLocator('[title="Ghid rapid"]')` reaches the same element, but through a hand-written attribute selector, exactly the kind of string the team's policy avoids.

#### 🧪 E2E Example 4.2 – The guide read, checked in its own frame · 🟢 Live

**📋 Code 4.04** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (new tests)`

```ts
test('Am înțeles shows the status and disables the button', async ({
  page,
}) => {
  const guide = page.getByTitle('Ghid rapid').contentFrame();
  const button = guide.getByRole('button', { name: 'Am înțeles' });
  const status = guide.getByRole('status');

  await expect(status).toBeHidden();
  await expect(button).toBeEnabled();

  await button.click();

  await expect(status).toHaveText('Ghid citit ✓');
  await expect(button).toBeDisabled();
});

test('frameLocator with selector, owner() on iframe', async ({ page }) => {
  const frame = page.frameLocator('[title="Ghid rapid"]');

  await expect(frame.owner()).toBeVisible();
  await expect(frame.owner()).toHaveAttribute('src', 'ghid.html');
  await expect(frame.getByText('Scrie numele scenariului')).toBeVisible();
});
```

- `status` is hidden with the `hidden` attribute until the click. `getByRole` ignores hidden elements by default, so `toBeHidden()` passes. After the click, `toHaveText` retries until the paragraph becomes visible, with the correct text.
- `toBeDisabled()` after the click checks a behaviour: the guide cannot be confirmed twice.
- `owner()` returns **the iframe's locator** in the host page. On it you check the frame as an element: visible, with the correct `src`. With `contentFrame()` you do not need `owner()`: `page.getByTitle('Ghid rapid')` already is the iframe.

::: warning ⚠️ The Chaos pop-up also covers the iframe
The "Ofertă Specială! 🚀" overlay appears 2–6 s after loading and covers the whole screen, including the guide. A click on "Am înțeles" would be intercepted. The handler in `beforeEach` closes the pop-up before the action. **Point to check on the first run:** confirm in the trace that the handler also fires when the action is on a locator inside the iframe. If it does not, the deterministic variant is `page.clock.install()` before `goto`, then `page.clock.fastForward(6000)` and closing the pop-up explicitly.
:::

#### 📘 `page.frameLocator()` without a selector (Playwright 1.63)

Since 1.63, `page.frameLocator()` can be called **without a selector** and searches for the element in any frame of the page:

**📋 Code 4.05** · 📄 `📘 Illustrative fragment – any frame`

```ts
const button = page.frameLocator()
  .getByRole('button', { name: 'Am înțeles' });
await button.click();
await expect(page.frameLocator().getByRole('status'))
  .toHaveText('Ghid citit ✓');
```

Strict mode stays active: if the element exists in **several** frames, the test fails (see 4.3). In the team's tests, name the frame (`getByTitle(...).contentFrame()`), so that the test says clearly where it is searching.

### 4.3 📘 Self-study – Nested frames

Task Tracker has no nested iframes. You practise them on two public sites, in the `playground` and `the-internet` projects of the lab. The code below is illustrative and does not go into `tests/s12`.

::: warning ⚠️ Public sites
Public sites can change at any time. Tests on them do not go into the team's CI; you run them locally, as an exercise.
:::

#### 🧪 E2E Example 4.3 – Playground `/frames` · 📘 Self-study

The iframe `title="Outer Frame"` ("Outer Frame (Level 1)") contains the iframe `title="Inner Frame"` ("Inner Frame (Level 2)"). **Both** contain the buttons Edit, Submit, Click me, Primary. After a click, "Button pressed: &lt;name&gt;" appears in the same frame. The locator chain follows the tree, level by level:

**📋 Code 4.06** · 📄 `Lab: tests/playground/frames (illustrative)`

```ts
import { test, expect } from '@playwright/test';

test('Edit in the outer frame, Submit in the inner one', async ({
  page,
}) => {
  await page.goto('/frames');
  const outer = page.getByTitle('Outer Frame').contentFrame();
  const inner = outer.getByTitle('Inner Frame').contentFrame();

  await outer.getByRole('button', { name: 'Edit' }).click();
  await expect(outer.getByText('Button pressed: Edit')).toBeVisible();

  await inner.getByRole('button', { name: 'Submit' }).click();
  await expect(inner.getByText('Button pressed: Submit')).toBeVisible();
  await expect(outer.getByText('Button pressed: Submit')).toHaveCount(0);
});
```

`outer.getByRole('button', { name: 'Edit' })` finds **a single** button, although there are two on screen: a frame's locators do not descend into its child frames.

#### When `frameLocator()` without a selector fails

**📋 Code 4.07** · 📄 `❌ Fragment: "any frame" when the button is in two frames`

```ts
await page.goto('/frames');
await page.frameLocator().getByRole('button', { name: 'Edit' }).click();
```

**📋 Code 4.08** · 📄 `The error message (shortened form, may differ between versions)`

```text
Error: strict mode violation: ... resolved to 2 elements
```

"Edit" exists both in Outer Frame and in Inner Frame. Playwright does not guess: it refuses the action and forces you to say in which frame you want to click.

#### The Internet `/nested_frames`

Here we have an old **frameset**: `frame-top` contains `frame-left` ("LEFT"), `frame-middle` ("MIDDLE") and `frame-right` ("RIGHT"); below it is `frame-bottom` ("BOTTOM"). The `<frame>` elements have no useful title or accessible role, so we use, as a **documented exception**, selectors on the `name` attribute.

**📋 Code 4.09** · 📄 `Lab: tests/the-internet/nested-frames (illustrative)`

```ts
import { test, expect } from '@playwright/test';

test('text in the middle frame and the bottom one', async ({ page }) => {
  await page.goto('/nested_frames');
  const top = page.frameLocator('frame[name="frame-top"]');
  const middle = top.frameLocator('frame[name="frame-middle"]');
  const bottom = page.frameLocator('frame[name="frame-bottom"]');

  await expect(middle.getByText('MIDDLE', { exact: true })).toBeVisible();
  await expect(bottom.getByText('BOTTOM', { exact: true })).toBeVisible();
});
```

There is also `page.frame({ name: 'frame-middle' })`, which returns a `Frame` object. The difference: `frameLocator()` waits for the frame, whereas `page.frame()` returns the frame or `null` **at that moment**, without retrying. Right after `goto` it can intermittently give `null`, so prefer `frameLocator()`.

### 4.4 New tab: the promise is created before the click

The "Raport" link has `target="_blank"` and the href `raport.html?total=N&finalizate=M`, updated automatically on any change to the list. The click opens **a new page** in the same context. For Playwright it is a separate `Page` object, which you have to "catch".

The original page emits the `popup` event when it opens a new tab. The golden rule: **you start listening before you trigger the event**.

![Figure 4.2 – The popup promise is created before the click](/images/sessions/premium/session-12/05_ordine_promise-en.png)

*Figure 4.2 – The popup promise is created before the click*

#### ❌ Don't do this (race between click and listening)

**📋 Code 4.10** · 📄 `❌ Fragment: listening starts after the click`

```ts
await page.getByRole('link', { name: 'Raport' }).click();
const report = await page.waitForEvent('popup');
// The event can be emitted before the listener exists.
// The test passes on a fast laptop and fails in CI with a timeout.
```

`await` on the click means "finish the click, then move on". Meanwhile the tab can open, and the `popup` event goes by with nobody listening to it. `waitForEvent` then waits for a second popup, which never comes. The result depends on the speed of the machine, not on the application: a flaky test.

#### ✅ Do this

**📋 Code 4.11** · 📄 `✅ Fragment: promise, click, then await`

```ts
const popupPromise = page.waitForEvent('popup'); // no await
await page.getByRole('link', { name: 'Raport' }).click();
const report = await popupPromise;
await report.waitForLoadState();
```

`waitForEvent` without `await` starts listening and gives you a `Promise`. The click happens with the listener already active, and only then do you await the promise: **set up the net → throw the ball → catch the ball**.

#### 🧪 E2E Example 4.4 – The report in the new tab · 🟢 Live

**📋 Code 4.12** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (new tests)`

```ts
test('Raport opens a new tab with the correct total', async ({
  page,
  context,
}) => {
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const report = await popupPromise;
  await report.waitForLoadState();

  await expect(report).toHaveURL(/raport\.html\?total=5&finalizate=0$/);
  await expect(report).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    report.getByRole('heading', { name: 'Raport task-uri', level: 2 }),
  ).toBeVisible();
  await expect(report.getByText('Total: 5')).toBeVisible();
  await expect(report.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await report.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page).not.toHaveURL(/raport/);
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the report counts the checked tasks', async ({ page }) => {
  await page.getByLabel('Finalizat: delectus aut autem').check();
  await page.getByLabel('Finalizat: fugiat veniam minus').check();
  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=2');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const report = await popupPromise;

  await expect(report.getByText('Total: 5')).toBeVisible();
  await expect(report.getByText('Finalizate: 2')).toBeVisible();
  await report.close();
});
```

- `toHaveURL` with a regex and `$` confirms the page **and** the parameters. `toHaveTitle` and the h2 confirm that the page has loaded, not just the address.
- `context.pages()` is an array that is already available, not an element in the page, so the generic assertion `toHaveLength` is correct. The `context` fixture is the context of `page`.
- After `close()`, the original tab is unchanged. A `target="_blank"` link that also navigated the original page would be a bug.
- In the second test we check the `href` first: if the report were wrong, you know immediately whether the link or the report page is to blame.

The report has no Chaos pop-up, so it does not need a handler (the handler in `beforeEach` is registered only on `page`).

::: tip ✍️ Practice exercise 4.4 · 🟢 Live
Delete the task "et porro tempora", wait for the row to disappear, then open the report and check "Total: 4" and the address with `total=4&finalizate=0`.
:::

**🗝️ Solution 4.4** *(try it yourself before reading)*

**📋 Code 4.13** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (new test)`

```ts
test('after a deletion the report shows 4 tasks', async ({ page }) => {
  const rows = page.getByRole('listitem');
  await rows.filter({ hasText: 'et porro tempora' })
    .getByRole('button', { name: 'Șterge' }).click();
  await expect(rows).toHaveCount(4);

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const report = await popupPromise;

  await expect(report).toHaveURL(/raport\.html\?total=4&finalizate=0$/);
  await expect(report.getByText('Total: 4')).toBeVisible();
  await report.close();
});
```

Command: `npx playwright test --project=s12-exemple tests/s12/04-cadre-ferestre.spec.ts`. Expected result: all 7 tests in the file pass. `toHaveCount(4)` before the click is essential: the row disappears only after the DELETE response, and without this assertion you could open the report with `total=5`.

### 4.5 📘 Self-study – Windows: variants and traps

#### `context.waitForEvent('page')` vs `page.waitForEvent('popup')`

| | `page.waitForEvent('popup')` | `context.waitForEvent('page')` |
|---|---|---|
| Listens to | the tabs opened **by this page** | **any** new page in the context |
| `target="_blank"`, `window.open` | yes | yes |
| `context.newPage()` | no | yes |
| When you choose it | you know who opens the tab | you do not know who opens it |

For Task Tracker, `popup` is more precise. Both are created **before** the action.

#### The Internet `/windows`

The page has the h3 "Opening a new window" and the "Click Here" link, which opens `/windows/new` with the title and h3 "New Window". Public site: it can change and it does not go into the team's CI.

**📋 Code 4.14** · 📄 `Lab: tests/the-internet/windows (illustrative)`

```ts
import { test, expect } from '@playwright/test';

test('Click Here opens the New Window window', async ({
  page,
  context,
}) => {
  await page.goto('/windows');
  const newPagePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const newWindow = await newPagePromise;

  await expect(newWindow).toHaveURL(/\/windows\/new$/);
  await expect(newWindow).toHaveTitle('New Window');
  await expect(
    newWindow.getByRole('heading', { name: 'New Window' }),
  ).toBeVisible();
});
```

#### Hidden iframe → hidden elements (Playwright 1.64)

Since 1.64, if the iframe itself is hidden (for example `display: none` on the `<iframe>` or on a parent), the elements inside it are considered **hidden**. Before, a button inside a hidden iframe could be reported as visible. Now `toBeVisible()` on the content of a frame checks what the user sees. If differences appear on upgrade, check the iframe first with `owner()`.

#### Why we do not open the report with `goto`

**📋 Code 4.15** · 📄 `❌ Fragment: the "shortcut" that bypasses the link`

```ts
await page.goto('/raport.html?total=5&finalizate=0');
await expect(page.getByText('Total: 5')).toBeVisible();
```

This test always passes: the parameters are written by you, not calculated by the application. If the href did not update after checking a task, or if `target="_blank"` were missing, the test would still pass. The user clicks "Raport", and the test must go through the same path. A direct `goto` makes sense only in a test that checks the report page in isolation (for example, what it displays for `total=abc`).

### 4.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`locator.contentFrame()` and `frameLocator.owner()` appeared in Playwright 1.43.** They make the connection in both directions: from the `<iframe>` to its content and back.
- **`page.frameLocator()` without a selector (1.63)** searches in any frame, but strict mode stays active: an element present in two frames produces an error.
- **The `popup` event is also emitted for `window.open()`**, not only for links with `target="_blank"`. The test does not need to know how the tab was opened.
- **Tabs in the same context share cookies and `localStorage`**, although each has its own `Page` object. A tab opened from an authenticated page is authenticated too.
:::

### 4.7 📖 Applied Story: "The counter and the office next door"

::: info 📖 A display case and a door
At the town hall counter (the page) you ask for "the confirmation form". The clerk says: "I don't have it." The form is in a display case on the wall of the same hall (the iframe). You can see it, but you have to ask explicitly: "From the Ghid rapid display case, the Am înțeles form."
Then you are sent to the office next door for the report (the new tab). First you arrange who will be waiting for you (the promise), then you open the door (the click). If you ask only after you have walked in, the person may already have left. At the end you close the door and go back to the counter, which has stayed just as you left it.
:::

### 4.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer: "How do you test a link that opens a new tab, and why does the promise/click order matter?"
:::

**Your engineer's answer:** *"The new tab is a separate page, which I catch through the `popup` event. I first create `const popupPromise = page.waitForEvent('popup')`, without `await`, then I click, and only after that do I await the promise. If I awaited the click and started listening afterwards, the event could be emitted before the listener exists: the test fails with a timeout only sometimes, which means it becomes flaky. On the new page I write web-first assertions, `toHaveURL` with a regex for the parameters, `toHaveTitle` and a heading, I check that the original tab has not changed, and I close the new tab with `close()`. I do not open the page directly with `goto`, because I would skip exactly the thing being tested: the link."*

### 4.9 🤖 The Engineer's Mindset in the AI Era: Selenium translated mechanically

::: warning 🛡️ QA vs. AI: `switchTo()` rewritten in Playwright
**The trap:** You ask an AI assistant to "migrate" a Selenium test with `switchTo().frame(...)` and `getWindowHandles()`. You get code that imitates switching: `page.frames()[1]`, `waitForSelector('#help-ack-btn')`, `page.mainFrame()` standing in for "defaultContent", and for tabs a click followed by `context.pages()[1]` and a fixed pause "so it has time to open". The code runs, but it depends on the order of the frames and tabs and hides a race.
**How a QA engineer thinks:** In Playwright there is no switching; there are locators that carry the path: `page.getByTitle('Ghid rapid').contentFrame().getByRole('button', { name: 'Am înțeles' })`. For tabs: `waitForEvent('popup')` created before the click, with no indexes and no pauses. The engineer asks explicitly: *"No page.frames()[i], context.pages()[i] or fixed pauses; use contentFrame() on a semantic locator and waitForEvent('popup') before the click."*
**Your market value:** Selenium → Playwright migrations are frequent. Whoever translates the concepts, not just the syntax, delivers a stable suite the first time.
:::

### 4.10 Practical Exercises

**Exercise 1 – The guide, from start to finish.** In the iframe, check the "Ghid rapid" title and the two paragraphs (by their beginning), confirm the guide and check the status and the disabled button. At the end, check that the page still has 5 rows.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 4.16** · 📄 `tests/s12/04-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('full guide: content, confirmation, page intact', async ({
  page,
}) => {
  const guide = page.getByTitle('Ghid rapid').contentFrame();
  const button = guide.getByRole('button', { name: 'Am înțeles' });

  await expect(guide.getByRole('heading', { name: 'Ghid rapid' }))
    .toBeVisible();
  await expect(guide.getByText('Scrie numele scenariului')).toBeVisible();
  await expect(guide.getByText('Butonul Raport deschide')).toBeVisible();

  await button.click();
  await expect(guide.getByRole('status')).toHaveText('Ghid citit ✓');
  await expect(button).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

`getByText` with a fragment searches for a substring, so the beginning of the paragraph is enough.

**Exercise 2 – The report after a new task.** Add the task "Report check", wait for the new row, then check the link's href and the report in the new tab ("Total: 6", "Finalizate: 0").

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 4.17** · 📄 `tests/s12/04-exercitii.spec.ts (new test)`

```ts
test('a new task raises the report total to 6', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Report check');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const report = await popupPromise;

  await expect(report.getByText('Total: 6')).toBeVisible();
  await expect(report.getByText('Finalizate: 0')).toBeVisible();
  await report.close();
});
```

`toHaveCount(6)` waits for the POST response: the new row appears only after the 201, and the link is updated together with the list.

**Exercise 3 – Two reports, two moments.** Open the report and leave it open. Check a task by clicking the title "et porro tempora", then open the second report. Check: 3 pages in the context, the first report still shows "Finalizate: 0", the second "Finalizate: 1". Close both reports.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 4.18** · 📄 `tests/s12/04-exercitii.spec.ts (new test)`

```ts
test('each report is a snapshot of the moment', async ({
  page,
  context,
}) => {
  const link = page.getByRole('link', { name: 'Raport' });

  const firstPromise = page.waitForEvent('popup');
  await link.click();
  const first = await firstPromise;
  await expect(first.getByText('Finalizate: 0')).toBeVisible();

  await page.getByText('et porro tempora', { exact: true }).click();
  await expect(page.getByLabel('Finalizat: et porro tempora'))
    .toBeChecked();
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');

  const secondPromise = page.waitForEvent('popup');
  await link.click();
  const second = await secondPromise;

  await expect(second).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(second.getByText('Finalizate: 1')).toBeVisible();
  await expect(first.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(3);

  await first.close();
  await second.close();
  expect(context.pages()).toHaveLength(1);
});
```

The report reads the numbers from the address when it opens, so the first tab does not update. For each tab you create a **new** promise: one that has already resolved will not catch the second popup. Command: `npx playwright test --project=s12-exemple tests/s12/04-exercitii.spec.ts`. Expected result: 3 tests pass.

## Chapter 5: Native dialogs – alert, confirm, prompt

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Tell a DOM overlay apart from a native dialog and explain what Playwright does with an unhandled dialog.
- Catch a dialog with `waitForEvent`, `once` or `on`, check its type and message, and respond to it.
- Trigger the Task Tracker network alerts without mocking, using `context.setOffline(true)`.
- Document bug TT-61 with a test for the expected behaviour and `test.fail()`.
- Handle confirmations, prompts, successive dialogs and delayed dialogs.
:::

### 5.1 DOM overlay vs. native dialog 🟢 Live

In S10 you defeated the Chaos pop-up with `addLocatorHandler`. That one is a `div` in the page, with DOM and roles. An `alert()` is a window drawn by the **browser**: no HTML, no locators, and while it is open, the page's JavaScript stands still.

![Figure 5.1 – DOM overlay vs. native dialog](/images/sessions/premium/session-12/06_overlay_vs_dialog-en.png)

*Figure 5.1 – DOM overlay vs. native dialog*

| Aspect | DOM overlay (Chaos pop-up) | Native dialog (`alert`, `confirm`, `prompt`) |
|---|---|---|
| Who draws it | the page (HTML + CSS) | the browser |
| DOM and locators | yes (`promo-overlay`, "Nu, mulțumesc") | it does not exist in the DOM tree |
| What it blocks | visually, it covers the elements | the page's JavaScript, until it gets an answer |
| How you handle it | `page.addLocatorHandler` + click | `page.on`, `page.once`, `page.waitForEvent('dialog')` |
| With no handling at all | the clicks are intercepted, the test fails | Playwright closes it automatically (dismiss) |

The last row is the most important one. **With no listener at all, Playwright automatically closes any dialog** ("Cancel"), and the test moves on. **With a listener, you must call `accept()` or `dismiss()`**; otherwise the page stays blocked and the next steps run into a timeout.

**Why it matters for QA:** an error alert is often the only sign that an operation failed. If nobody listens, it is closed silently and the test stays green.

#### ❌ Don't do this (a listener that does not respond)

**📋 Code 5.01** · 📄 `❌ Fragment: a listener that only logs`

```ts
page.on('dialog', (dialog) => {
  console.log(dialog.message());
  // accept() / dismiss() is missing: the dialog stays open,
  // the page is blocked, the next assertion runs into a timeout.
});
```

The correct variant adds a single line: `await dialog.accept();` (or `dismiss()`), inside an `async` listener.

#### 🧪 E2E Example 5.1 – The alert nobody sees · 🟢 Live

After the page loads we go offline, save, and do **not** listen for the dialog. The alert "Eroare la salvarea pe rețea!" is closed automatically, and the test passes.

**📋 Code 5.02** · 📄 `tests/s12/05-dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('without a listener, the alert is closed automatically', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });
  await input.fill('Task without listener');
  await context.setOffline(true);

  await saveButton.click();

  // The test does not "know" there was an alert: Playwright closed it.
  await expect(saveButton).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

The test passes, even though the code contains no check of the alert. If the application also showed it on a **successful** save, the test would not notice.

::: tip ✍️ Practice exercise 5.1 · 🟢 Live
Choose the tool for each situation: a cookie banner (a `div` with an "Accept" button); the message "Are you sure?" shown with `confirm()`; a modal from the component library, with `role="dialog"` and a "Confirm" button.
:::

**🗝️ Solution 5.1** *(try it yourself before reading)*

- The banner is in the DOM: `addLocatorHandler` or a click on `getByRole('button', { name: 'Accept' })`.
- `confirm()` is a native dialog: `page.once('dialog', …)` or `page.waitForEvent('dialog')`, then `accept()` / `dismiss()`.
- The modal with `role="dialog"` is still HTML: `page.getByRole('dialog')`. The `'dialog'` event is not fired for it.

### 5.2 The Task Tracker alerts, triggered offline 🟢 Live

Task Tracker has two native dialogs, both on the error path: "Eroare la salvarea pe rețea!" (failed POST) and "Eroare de rețea la ștergere!" (failed DELETE). We trigger them without mocking (interception comes in S16) with `await context.setOffline(true)`, **after** the list has loaded; otherwise even the initial GET fails.

The pattern: you create the `page.waitForEvent('dialog')` Promise **before** the click (without `await`), you click, you await the Promise, you check `type()` and `message()`, you respond with `accept()`, and only **then** do you check the page.

While the alert is open, the page's JavaScript is stopped: `finally`, which brings back "Salvează", runs only after the answer.

::: info 🔍 Doesn't `expect(dialog.message()).toBe(…)` break the policy?
No. The policy forbids a one-off read of the **page state**. The dialog message is a fixed value, received with the event: there is nothing to retry.
:::

#### 🧪 E2E Example 5.2 – The failed save · 🟢 Live

**📋 Code 5.03** · 📄 `tests/s12/05-dialoguri.spec.ts (new test)`

```ts
test('offline save shows the alert and keeps the text', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });
  await input.fill('Task offline');
  await expect(saveButton).toBeEnabled();
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await saveButton.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(input).toHaveValue('Task offline');
  await expect(page.getByRole('button', { name: 'Se salvează...' }))
    .toBeHidden();
  await expect(saveButton).toHaveText('Salvează');
  await context.setOffline(false);
});
```

`saveButton` is found by the name "Salvează", so `toHaveText('Salvează')` is almost a tautology. The useful assertion is `toBeHidden()` on "Se salvează...".

Here the alert appears **after** the request has failed, so the click has already finished. For a dialog opened directly by the click (5.3), use a listener that responds on its own.

#### 🐞 Bug hunt: TT-61

After the alert, the field still has its text, but "Salvează" is **disabled**: `finally` always leaves it disabled, designed for the success case, when the field is emptied. The user has to change the text to retry. This is bug **TT-61**.

What you do as a QA engineer:
1. **You report the bug**: steps, expected result (button enabled), actual result (disabled).
2. **You write the test for the expected behaviour.** One with `toBeDisabled()` would turn the bug into a specification.
3. **You mark it with `test.fail()`** and the bug ID. As long as the bug exists, the failure is expected and the test shows as passed. Once it is fixed, Playwright reports it as **failed**: the signal to remove `test.fail()`.

You do not delete the test and you do not use `test.skip()` on it: a skipped test never tells you that the bug has been fixed.

**📋 Code 5.04** · 📄 `tests/s12/05-dialoguri.spec.ts (new test)`

```ts
test('TT-61: after a failed save, Salvează stays enabled', {
  annotation: { type: 'bug', description: 'TT-61' },
}, async ({ page, context }) => {
  // TT-61: after a failed POST, finally leaves the button disabled even
  // though the field has text. Bug reported; remove test.fail() once fixed.
  test.fail();
  const input = page.getByPlaceholder('validare login');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });
  await input.fill('Retry after error');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await saveButton.click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await context.setOffline(false);

  await expect(input).toHaveValue('Retry after error');
  await expect(saveButton).toBeEnabled();
});
```

`setOffline(false)` comes before the final assertion, which fails on purpose (code after it would not run). In any case, every test gets a fresh context. The test lasts as long as the `expect` timeout (5 s).

#### 🧪 E2E Example 5.2 (continued) – The failed delete · 🟢 Live

On a failed DELETE, the application shows the alert and restores the row: the text "Șterge", the button enabled, opacity 1 (during the deletion it was 0.6).

**📋 Code 5.05** · 📄 `tests/s12/05-dialoguri.spec.ts (new test)`

```ts
test('offline delete shows the alert and restores the row', async ({
  page,
  context,
}) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const deleteButton = row.getByRole('button', {
    name: 'Șterge', exact: true,
  });
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await deleteButton.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
  await dialog.accept();

  await expect(row).toBeVisible();
  await expect(deleteButton).toBeEnabled();
  await expect(row).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

`exact: true` on "Șterge" is not a whim. Without it, matching by name ignores case and looks for substrings, so it would also find the button in its "Se șterge..." state.

**📋 Code 5.06** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/05-dialoguri.spec.ts
```

The result: all tests pass; TT-61 shows up as an expected failure, with the annotation `bug: TT-61` in the report.

::: tip ✍️ Practice exercise 5.2 · 🟢 Live
In the delete test, replace `dialog.accept()` with `dialog.dismiss()`. Does anything change in the page? And what if you remove `waitForEvent` completely and no longer listen for the dialog?
:::

**🗝️ Solution 5.2** *(try it yourself before reading)*

With `dismiss()` nothing changes: an `alert` has a single button and returns no value. The difference only shows up with `confirm` and `prompt`. Without a listener, the test still passes, but it no longer checks the message: you have lost the proof that the user was notified (the trap from 5.1).

### 5.3 Confirm and prompt on public sites 🟢 Live

Task Tracker has no `confirm()` or `prompt()`, so we practise them on public sites. The code is illustrative; you run it in the lab, Suite D (the `the-internet` and `playground` projects).

::: warning ⚠️ Public sites
Public sites can change; tests against them do not go into the team's CI.
:::

| Type | What the page receives | How you respond |
|---|---|---|
| `alert` | nothing | `accept()` or `dismiss()`, same effect |
| `confirm` | `true` (OK) or `false` (Cancel) | `accept()` → `true`, `dismiss()` → `false` |
| `prompt` | the entered text or `null` | `accept('text')` → `'text'`, `dismiss()` → `null` |

On The Internet (`/javascript_alerts`), the dialog opens directly from the click, so we use `page.once` with a listener that **responds on its own**. In the listener you only capture and respond; you make the assertions afterwards (one that fails inside the listener would leave the dialog unanswered).

#### 🧪 E2E Example 5.3 – Confirm accepted, confirm cancelled, prompt · 🟢 Live

**📋 Code 5.07** · 📄 `Illustrative – The Internet /javascript_alerts (lab, Suite D)`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/javascript_alerts');
});

test('accepted confirm shows You clicked: Ok', async ({ page }) => {
  let type = '';
  let message = '';
  page.once('dialog', async (dialog) => {
    type = dialog.type();
    message = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

  await expect(page.getByText('You clicked: Ok')).toBeVisible();
  expect(type).toBe('confirm');
  expect(message).toBe('I am a JS Confirm');
});

test('Cancel on confirm, then text on prompt', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.getByText('You clicked: Cancel')).toBeVisible();

  page.once('dialog', async (dialog) => {
    await dialog.accept('QualiAdept');
  });
  await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
  await expect(page.getByText('You entered: QualiAdept')).toBeVisible();
});
```

`expect(type)` comes after `toBeVisible()`: the result appears only after the listener has responded.

#### Two dialogs in a row: Playground `/alerts`

On UI Testing Playground, "Confirm" opens `confirm("Today is Friday.\nDo you agree?")`, and **after 1 s** `alert("Yes")` or `alert("No")`.
`page.once` responds **only to the first** dialog (the second is closed automatically, unseen); `page.on` responds to **every** one.

**📋 Code 5.08** · 📄 `Illustrative – Playground /alerts (lab, Suite D)`

```ts
import { test, expect } from '@playwright/test';

test('confirm followed by the Yes alert, both captured', async ({ page }) => {
  await page.goto('/alerts');
  const messages: string[] = [];
  page.on('dialog', async (dialog) => {
    messages.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });

  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect.poll(() => messages).toEqual([
    'confirm: Today is Friday.\nDo you agree?',
    'alert: Yes',
  ]);
});
```

`messages` is a plain array, so `expect.poll` re-reads it until the second message appears too. For "Prompt", the same listener responds with `dialog.accept('dogs')` for the `'prompt'` type; there `dialog.defaultValue()` returns "cats", and the following alert is "User value: dogs".

Two successive `page.waitForEvent('dialog')` calls also work, but the confirm opens directly from the click, and the action can block until it gets an answer. For dialogs opened by a click, a listener that responds on its own is the safe choice.

::: tip ✍️ Practice exercise 5.3 · 🟢 Live
On The Internet, close the prompt with `dismiss()`. What text appears in the page, and why?
:::

**🗝️ Solution 5.3** *(try it yourself before reading)*

"You entered: null" appears: on "Cancel", `prompt()` returns `null`, and the page pastes it into the text. The listener becomes `page.once('dialog', async (d) => { await d.dismiss(); })`. On a real application, this would be a UX bug worth reporting.

### 5.4 `once`, `on`, `off` and the special cases 📘 Self-study

In short: `page.waitForEvent('dialog')` for an asynchronous dialog (after the network, after a timer); `page.once` for a single dialog, at any time; `page.on` for several dialogs in the same flow. An `on` listener stays active until the end of the test, unless you remove it with `page.off`, using the same function reference:

**📋 Code 5.09** · 📄 `Fragment: a listener active only in part of the test`

```ts
import type { Dialog } from '@playwright/test';

const acceptDialog = async (dialog: Dialog) => {
  await dialog.accept();
};
page.on('dialog', acceptDialog);
// ... the steps that open dialogs ...
page.off('dialog', acceptDialog);
// From here on, any dialog is closed automatically again.
```

Special cases:
- **`dialogclosed`** (1.63) is emitted after a dialog closes; useful for logging (check the signature in the documentation for your version).
- **`beforeunload`**: by default, `page.close()` does not run these handlers; with `page.close({ runBeforeUnload: true })` they run, and the dialog (type `'beforeunload'`) is handled with `page.on('dialog')`. Task Tracker does not have one.
- **Why don't we put a `confirm()` on "Șterge"?** The M11 homework tests click "Șterge" without a listener. A `confirm()` would be closed automatically, meaning "Cancel": the deletion would not happen, and the tests would fail in Stage 2. A UX change like this is announced to the QA team before the release.

::: tip ✍️ Practice exercise 5.4 · 📘 Self-study
In the test with the Playground confirm, replace `page.on` with `page.once`. What happens?
:::

**🗝️ Solution 5.4** *(try it yourself before reading)*

`page.once` responds to the confirm and unregisters itself. The "Yes" alert no longer has a listener and is closed automatically, so `expect.poll(...).toEqual([...])` fails after the timeout: `'alert: Yes'` is missing. A test that had checked only the first message would have passed.

### 5.5 The dialog that appears later 📘 Self-study

On DemoQA (`/alerts`), the button with the id `timerAlertButton` opens an alert after about 5 s. All the buttons have the text "Click me", so we set `testIdAttribute: 'id'` locally and use `getByTestId`, with no CSS and no `nth()`.

**📋 Code 5.10** · 📄 `Illustrative – DemoQA, alert after 5 s (reference only)`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demoqa.com', testIdAttribute: 'id' });

test('the delayed alert is awaited for up to 10 s', async ({ page }) => {
  await page.goto('/alerts');
  const dialogPromise = page.waitForEvent('dialog', { timeout: 10_000 });
  await page.getByTestId('timerAlertButton').click();

  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  await dialog.accept();
});
```

`timeout: 10_000` makes the intent explicit: the dialog can be 5 s late, with a margin. `waitForEvent` is the right fit, because the alert starts from a timer, long after the click.

::: warning ⚠️ DemoQA has ads
DemoQA loads ads and external iframes that can cover the buttons. Use it only as a reference; practise on Playground and The Internet. Like any public site, it can change and it does not go into CI.
:::

::: tip ✍️ Practice exercise 5.5 · 📘 Self-study
What happens with `{ timeout: 3_000 }`? And what if you created the Promise only after the click?
:::

**🗝️ Solution 5.5** *(try it yourself before reading)*

With 3 s the test fails: the alert comes after about 5 s. A Promise created after the click would work here only by luck; in Task Tracker, the alert comes right after the network failure and could be emitted before you start waiting for it. As with new windows (Chapter 4): the Promise is created **before** the action.

### 5.6 💡 Did you know that...?

::: tip 💡 Did you know that...
- **`alert`, `confirm` and `prompt` are "simple dialogs" in the HTML standard**, which requires the page script to pause until it gets an answer.
- **Selenium handles dialogs by switching**: `driver.switchTo().alert()`, then `accept()` or `dismiss()`.
- **Cypress automatically accepts** alerts and confirmations; for "Cancel" you listen for `window:confirm` and return `false`. Playwright does the opposite: with no listener, it closes the dialog.
:::

### 5.7 📖 Applied Story: "The receptionist who signs for anything"

::: info 📖 The unopened parcel
A receptionist signs for any parcel. On Monday a fine notice arrives: he signs for it, puts it on the shelf and tells nobody.
A `page.on('dialog', d => d.accept())` stuck into `beforeEach` is that receptionist: every error alert gets an "OK", and the report is green. A good receptionist reads the sender first.
:::

### 5.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer: "What happens to an alert that the test does not handle?"
:::

**Your engineer's answer:** *"With no listener at all, Playwright closes the dialog automatically, with dismiss, and the test continues. That is convenient, but dangerous: an error alert goes unnoticed. If a listener exists but does not call `accept()` or `dismiss()`, the page stays blocked and the next steps run into a timeout. That is why I handle every expected dialog locally, checking its type and message, and I collect the unexpected dialogs and require the list to be empty at the end. A global accept would hide exactly the errors the test is supposed to catch."*

### 5.9 🤖 The Engineer's Mindset in the AI Era: the global accept

::: warning 🛡️ QA vs. AI: `page.on('dialog', d => d.accept())` for the whole suite
**The trap:** A test fails because a dialog gets no answer, and the AI proposes the "universal fix": `page.on('dialog', (d) => d.accept())` in a global `beforeEach`. The test passes, but from now on every "Eroare la salvarea pe rețea!" silently gets an OK.
**How a QA engineer thinks:** A dialog is an outcome of the application: you verify it, you do not hide it. Expected dialogs are handled locally, with `type()` and `message()` checked; unexpected ones become a failure (Exercise 3). The request to the AI: *"No global dialog listener; check the message of every dialog."*
**Your market value:** A green report that hides errors costs more than a red one. The engineer who does not swallow dialogs catches the bugs on the error path.
:::

### 5.10 Practical Exercises

**Exercise 1 – A failed save does not reach the report.** Save the task "Ghost" offline. Capture the alert message with `page.once` and check, after the answer, that there is no "Ghost" row, that the list has 5 rows and that the "Raport" link points to `total=5&finalizate=0`.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 5.11** · 📄 `tests/s12/05-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('a failed save adds no row and leaves the report as is', async ({
  page,
  context,
}) => {
  const messages: string[] = [];
  page.once('dialog', async (dialog) => {
    messages.push(dialog.message());
    await dialog.accept();
  });
  await page.getByPlaceholder('validare login').fill('Ghost');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect.poll(() => messages).toEqual(['Eroare la salvarea pe rețea!']);
  await expect(page.getByRole('listitem').filter({ hasText: 'Ghost' }))
    .toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /total=5&finalizate=0/);
  await context.setOffline(false);
});
```

`expect.poll` waits for the message to be captured; only then do we check the list and the link.

**Exercise 2 – Working around TT-61.** Simulate the user's flow: a failed offline save, back online, the text changed to "Retried task", a successful save. Check 6 rows, the last one with the new text, and the emptied field.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 5.12** · 📄 `tests/s12/05-exercitii.spec.ts (new test)`

```ts
test('the retry succeeds after the text is changed', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const saveButton = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });
  await input.fill('Task to retry');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await saveButton.click();
  const dialog = await dialogPromise;
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();
  await context.setOffline(false);

  await input.fill('Retried task');
  await expect(saveButton).toBeEnabled();
  await saveButton.click();

  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last())
    .toContainText('Retried task');
  await expect(input).toHaveValue('');
});
```

The test describes the current workaround; the one for TT-61 stays separate. `fill` fires the `input` event, which re-enables the button, and `last()` is correct: the requirement is precisely "the new row appears at the end".

**Exercise 3 – The dialog guard.** Save the task "No alert" online. A `page.on` listener collects any unexpected dialog and closes it. At the end, check that the list of unexpected dialogs is empty.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 5.13** · 📄 `tests/s12/05-exercitii.spec.ts (new test)`

```ts
test('saving online opens no dialog at all', async ({ page }) => {
  const unexpected: string[] = [];
  page.on('dialog', async (dialog) => {
    unexpected.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });

  await page.getByPlaceholder('validare login').fill('No alert');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'No alert' }))
    .toBeVisible();

  expect(unexpected, 'unexpected dialogs').toEqual([]);
});
```

The final check comes after the row appears. If the save failed, the test would fail with the message "unexpected dialogs" and the alert text. This is the answer to the trap from 5.9.

## Chapter 6: Session 12 Homework & the QualiAdept Cloud Evaluation Platform

### 6.1 Homework (Session 12 Project)

#### 🎯 Homework Objective

You receive the M11 suite, with semantic locators but with **snapshot-style checks**: `count()`, `isVisible()`, `isDisabled()`, `isChecked()`, `inputValue()`, all wrapped in `expect(await …)`. You turn them into **web-first assertions** that retry, and you extend the suite with everything you learned in S12: the form state, content and values, the `completed` class, soft assertions with a custom message, the native alert when saving without a network, the guide inside the iframe and the report opened in a new tab. You work in the file `tests/task-tracker-assertions.spec.ts`, under the new **Zero Non-Retrying Assertions & Clean Code** policy.

#### 🏢 The Business Scenario

::: info 📝 The team's Lead QA Architect writes to you on Slack:
"The locator suite from S11 survives the redesign, thank you! But I saw two red runs in CI without any code change. The cause: checks like `expect(await row.isVisible()).toBe(true)`, which read the page only once, before the POST finishes. On top of that, version 1.2 of the app brings a **quick guide inside an iframe** and a **Raport** link that opens in a **new tab**, and Product asked us to also check the error message shown when the network goes down. Take the file `tests/task-tracker-assertions.spec.ts`, turn every check into a web-first assertion, cover the iframe, the new tab and the native alert, and make sure the suite passes green in Chromium, without retries."
:::

**Note on execution:** You work locally, in your project from S9–S11 (the `playwright.config.ts` config stays unchanged), or directly in the session repository (**https://github.com/gdatcu/qualiadept-s12-asertari.git**), where the starter is in `tests/tema/task-tracker-assertions.spec.ts` and runs with `npm run test:tema`. In your own project you save it as `tests/task-tracker-assertions.spec.ts`. The application under test is **Task Tracker v1.2** (`https://tasktracker.qualiadept.eu`); first check in the browser that you see the **Raport** link and the **Ghid rapid** card under the list. On the `certify.qualiadept.eu` platform, the Module 12 Workspace has a single file, `task-tracker-assertions.spec.ts`, which starts with the code below and is evaluated in **two stages** (Stage 1: Static Hygiene Gate + Stage 2: real execution in Chromium).

::: warning ⚠️ Before you Submit: check the comments too
Requirement 11 is checked against the **whole text** of the file, comments included. An old line kept "for comparison", for example `// expect(await row.isVisible()).toBe(true);`, makes the whole homework fail. Delete the old checks, do not comment them out, and delete the TODOs as you solve them.
:::

**📋 Code 6.01** · 📄 `tests/tema/task-tracker-assertions.spec.ts`

```ts
// Module 12 – Web-First Assertions: from "snapshots" to assertions
// Complete TODOs 2–11. Delete all TODOs before you Submit!
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – Semantic locators and filtering (M11)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    // TODO 2: spinner hidden and 5 rows, with assertions that retry
    expect(await page.getByRole('listitem').count()).toBe(5);
  });

  test('creates an urgent task with semantic locators', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const priority = page.getByLabel('Prioritate', { exact: true });
    const saveButton = page.getByRole('button', {
      name: 'Salvează',
      exact: true,
    });

    // TODO 3: the button state and the error message (exact text)
    expect(await saveButton.isDisabled()).toBe(true);
    await input.fill('Semantic locator audit');
    await priority.selectOption('high');
    await saveButton.click();

    // TODO 4: the new row, the Ridicată label, the reset form, 6 rows
    const newRow = page
      .getByRole('listitem')
      .filter({ hasText: 'Semantic locator audit' });
    expect(await newRow.isVisible()).toBe(true);
    expect(await input.inputValue()).toBe('');
  });

  test('checks and unchecks a task via checkbox', async ({ page }) => {
    const row = page
      .getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const checkbox = row.getByRole('checkbox');

    // TODO 5: the checkbox and the completed class on the title, both ways
    await checkbox.check();
    expect(await checkbox.isChecked()).toBe(true);
    await checkbox.uncheck();
    expect(await checkbox.isChecked()).toBe(false);
  });

  // TODO 6: a test with at least two soft assertions and a custom message
  // TODO 7: saving without a network (context.setOffline) and the alert
  // TODO 8: the guide in the iframe (Ghid rapid): Am înțeles and the status
  // TODO 9: the Raport link opens a new tab: the address, title, Total: 5
  // TODO 10: at least 5 tests with descriptive titles
  // TODO 11: no check that does not retry (see the policy in 1.3)
});
```

::: info 🔍 What the platform runs in Stage 2
The runner uses its **own** locked `playwright.config.ts`: `baseURL: 'https://tasktracker.qualiadept.eu'`, `testIdAttribute: 'data-testid'`, a single `chromium` project (`devices['Desktop Chrome']`), `timeout: 30_000`, `expect: { timeout: 8_000 }`, `actionTimeout: 10_000`, `navigationTimeout: 15_000`, `retries: 0`, `workers: 1`, `forbidOnly: true`. For a PASS: no failed test, no *flaky* test and at least 5 tests run. Without retries, a snapshot-style check that passes only sometimes fails on the first try. All the APIs required in the homework (`toContainClass`, `contentFrame`, `waitForEvent`, `expect.soft`, `setOffline`) exist since at least Playwright 1.52, so the homework works identically locally (1.65) and in the runner.
:::

::: warning ⚠️ A network turned off stays off in the whole context
`context.setOffline(true)` affects all pages in the test's context, including the iframe and any new tab. Turn the network back on with `context.setOffline(false)` at the end of the test, so it is clear what you meant to check. Each test gets a new context anyway, so the following tests are not affected.
:::

#### 📋 Technical Requirements (Acceptance Criteria for the validation platform)

1. **Runner import:** `import { test, expect } from '@playwright/test';`
2. **Organisation and deterministic setup:** the tests are grouped in a `test.describe('<descriptive title>', () => { ... })`, and `test.beforeEach(async ({ page }) => { ... })` registers `page.addLocatorHandler(...)` for the pop-up, navigates with `await page.goto('/')`, checks that the spinner "Se încarcă datele de la server..." is hidden (`toBeHidden()`) and that there are exactly 5 rows: `await expect(page.getByRole('listitem')).toHaveCount(5)`.
3. **Form state:** the button `getByRole('button', { name: 'Salvează' })` is checked with `toBeDisabled()` and `toBeEnabled()`, and the error message with `toBeVisible()` and the exact text `toHaveText('Numele task-ului nu poate fi gol!')`.
4. **Urgent task and reset form:** you create a task with priority `'high'` (or `'Ridicată'`), you check the "Ridicată" label on its row, the empty field (`toHaveValue('')` or `toBeEmpty()`), the priority back to `toHaveValue('medium')` and 6 rows (`toHaveCount(6)`).
5. **Completion, both ways:** `getByRole('checkbox')` + `check()` + `toBeChecked()` and the class on the title `toContainClass('completed')` (or `toHaveClass(/completed/)`), then `uncheck()` + `not.toBeChecked()` + `not.toContainClass('completed')`.
6. **Soft assertions and a custom message:** at least two `expect.soft(...)` assertions and at least one assertion with a message: `expect(locator, 'what I check and why').to…()`.
7. **The native alert when saving without a network:** `await context.setOffline(true)`, then you catch the dialog with `page.waitForEvent('dialog')` (or `page.once('dialog', …)`), you check `dialog.message()` = `'Eroare la salvarea pe rețea!'` and you close it with `dialog.accept()`.
8. **The guide in the iframe:** you enter the frame with `page.getByTitle('Ghid rapid').contentFrame()` (or `frameLocator`), you press "Am înțeles" and you check the message "Ghid citit ✓" (`toHaveText(...)` or `getByText(...)` + `toBeVisible()`).
9. **The report in a new tab:** you create the promise `page.waitForEvent('popup')` (or `context.waitForEvent('page')`) **before** the click on `getByRole('link', { name: 'Raport' })`, then you check the new tab with `toHaveURL(...)` and the text "Total: 5".
10. **Suite structure:** at least 5 independent tests `test('...', async ({ page }) => { ... })`, each with a descriptive title of at least 8 characters (not `'test'`).
11. **Zero Non-Retrying Assertions & Clean Code Policy:** the file must not contain checks that do not retry (`isVisible()`, `isHidden()`, `isChecked()`, `isEnabled()`, `isDisabled()`, `isEditable()`, `inputValue()`, `textContent()`, `innerText()`, `innerHTML()`, `getAttribute()`, `allTextContents()`, `allInnerTexts()`, `.count()`, `expect(await ...)`) nor any of the forbidden patterns from M11 (XPath, `css=`, classes/IDs/tags in `.locator(...)`, `.nth()`, `getByTestId` on the form/list/checkbox/Șterge, `page.pause()`, `waitForTimeout()`, `{ force: true }`, absolute URL in `goto()`). Any occurrence, **even in a comment**, makes the validation fail.

::: info 🔍 Why is `expect(dialog.message()).toBe(...)` allowed?
Rule 11 forbids `expect(await …)`, not plain `expect(...)`. `dialog.message()` immediately returns a text that **no longer changes**: the dialog already exists when you receive the object. There is no point in retrying something constant, so a generic assertion (`toBe`) is correct here. The difference from `expect(await row.isVisible())`: there you read a page that is still changing.
:::

#### 💡 QA Automation Analogy (Why it is vital for the next sessions)

- **The link with S10 & S11:** You keep the `describe` + `beforeEach` + `addLocatorHandler` structure from S10 and the semantic locators from S11. S12 changes **what you assert** about them, not how you find them.
- **In Session 13 (Page Object Model):** The locators become fields of the `TaskTrackerPage` class (initialised in the constructor, because of the `useDefineForClassFields` change in Playwright 1.65), and the flows become the methods `addTask`, `completeTask`, `deleteTask`. The assertions stay in the tests or in explicit `verify…` methods, like the `verifyTask` helper from the Workbook.
- **In Session 16 (API Mocking):** Today's alert, triggered with `setOffline`, becomes a precise scenario: a 500 response only for the POST, with a controlled delay. You will also be able to test the short-lived states ("Se salvează..."), which we avoided today.
- **In Session 17 (Debugging):** Custom messages and soft assertions make the HTML report readable: you see exactly what was checked and what failed, without opening the code.

#### How to Self-Validate (Submitting the Homework)

**Step 1:** Run the suite locally, on Chromium only, and check the HTML report.

**📋 Code 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-assertions.spec.ts --project=chromium
npx playwright show-report
```

In the session repository, the same file runs with `npm run test:tema`.

**Step 2:** Check the code hygiene. First copy into your project the S12 version of `scripts/check-hygiene.mjs` (1.3); the S11 script does not know the new bans.

**📋 Code 6.03** · 📄 `Terminal`

```bash
node scripts/check-hygiene.mjs tests/task-tracker-assertions.spec.ts
```

**Step 3:** Go to `certify.qualiadept.eu` and sign in with your GitHub account.

**Step 4:** In the Dashboard, open **Module 12 – Web-First Assertions** and press **Open Workspace**.

**Step 5:** Paste the content of your file into the `task-tracker-assertions.spec.ts` editor and press **Submit**.

**Step 6 (Two-Stage Feedback):** The platform first runs **Stage 1 (Static Hygiene Gate)**, with the 11 checks. If they all pass, it automatically sends the suite to **Stage 2 (real Chromium)**, against `https://tasktracker.qualiadept.eu`. The result usually arrives in 1–2 minutes. At 100% in both stages you get the green banner and Module 13 is prepared for unlocking. If Stage 1 fails, the runner does not start: read the criterion's message (for requirement 11 you see all the problems found, not just the first), fix it locally and resubmit.

### 6.2 Bonus Challenge (Mid Level): offline deletion and bug TT-61

Add to the same `describe` (the bonus is not checked by the platform):
- a test that turns off the network, presses **Șterge** on the "fugiat veniam minus" row, checks the alert "Eroare de rețea la ștergere!" and confirms that the row **comes back**: visible, the button again has the text "Șterge", it is enabled, and the row has `opacity` 1;
- a test that documents bug **TT-61** (5.2): after a failed save, the field keeps the text, but the "Salvează" button stays disabled. Write the **correct** behaviour (the button enabled) and mark the test with `test.fail()`, with the bug ID in a comment.

::: warning ⚠️ The bonus is not submitted to the platform
A test marked with `test.fail()` shows up in the report as "expected to fail". The platform counts passed and failed tests by its own rules, and a test that documents a bug does not belong in the graded homework. Keep it in your local project.
:::

### 6.3 🗝️ Answer Keys (Solutions & Explanations)

**The Golden Rule:** do not read the solution before trying on your own for at least 30 minutes!

**📋 Code 6.04** · 📄 `tests/task-tracker-assertions.spec.ts (solution)`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – Web-first assertions (M12)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    const spinner = page.getByText('Se încarcă datele de la server...');
    await expect(spinner).toBeHidden();
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('page identity, checked softly', async ({ page }) => {
    await expect.soft(page).toHaveTitle('QA Task Tracker Pro');
    await expect
      .soft(page.getByRole('heading', { level: 1 }))
      .toHaveText('QA Task Tracker');
    await expect.soft(page.getByText('API Online')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Raport' }),
      'the Raport link must count the 5 initial tasks',
    ).toHaveAttribute('href', /total=5&finalizate=0/);
  });

  test('the form reacts to its content', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const saveButton = page.getByRole('button', {
      name: 'Salvează',
      exact: true,
    });
    const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

    await expect(saveButton).toBeDisabled();
    await expect(errorMessage).toBeHidden();
    await input.fill('A');
    await expect(saveButton).toBeEnabled();
    await input.clear();
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(saveButton).toBeDisabled();
  });

  test('new urgent task and reset form', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const priority = page.getByLabel('Prioritate', { exact: true });
    const name = 'Web-first assertions on the form';

    await input.fill(name);
    await priority.selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const row = page.getByRole('listitem').filter({ hasText: name });
    await expect(row).toBeVisible();
    await expect(row.getByText('Ridicată')).toBeVisible();
    await expect(input).toHaveValue('');
    await expect(priority).toHaveValue('medium');
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  test('completion shows on checkbox and title', async ({ page }) => {
    const row = page
      .getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const checkbox = row.getByRole('checkbox');
    const title = row.getByText('delectus aut autem');

    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await expect(title).toContainClass('completed');
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
    await expect(title).not.toContainClass('completed');
  });

  test('saving offline shows an alert', async ({ page, context }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    await context.setOffline(true);
    await input.fill('Task saved without a network');

    const dialogPromise = page.waitForEvent('dialog');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
    await dialog.accept();

    await expect(page.getByRole('listitem')).toHaveCount(5);
    await expect(input).toHaveValue('Task saved without a network');
    await context.setOffline(false);
  });

  test('the iframe guide becomes "read"', async ({ page }) => {
    const guide = page.getByTitle('Ghid rapid').contentFrame();
    const gotItButton = guide.getByRole('button', { name: 'Am înțeles' });

    const guideTitle = guide.getByRole('heading', { name: 'Ghid rapid' });
    await expect(guideTitle).toBeVisible();
    await gotItButton.click();
    await expect(guide.getByRole('status')).toHaveText('Ghid citit ✓');
    await expect(gotItButton).toBeDisabled();
  });

  test('the report opens in a new tab', async ({ page }) => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Raport' }).click();
    const report = await popupPromise;

    await expect(report).toHaveURL(/raport\.html\?total=5&finalizate=0$/);
    await expect(report).toHaveTitle('Raport – QA Task Tracker');
    await expect(
      report.getByRole('heading', { name: 'Raport task-uri' }),
    ).toBeVisible();
    await expect(report.getByText('Total: 5')).toBeVisible();
    await report.close();
  });
});
```

| Requirement | Why it is written this way |
|---|---|
| 2 | `toBeHidden()` on the spinner and `toHaveCount(5)` together wait for the end of the GET. The old variant, `expect(await … .count()).toBe(5)`, counted the rows only once, often before the API response. |
| 3 | `toHaveText` requires the full text of the message. `toContainText('gol')` would also pass for a wrong message, for example "Numele nu poate fi gol!". `exact: true` on "Salvează" excludes the temporary state "Se salvează...". |
| 4 | After the POST, the app resets the field to `''` and the priority to `'medium'`. `toHaveValue` retries until the reset happens; `inputValue()` would have read the value only once. |
| 5 | The title has the classes `task-title completed`. `toHaveClass('completed')` compares the whole attribute and would fail; `toContainClass('completed')` only checks that the class is present. |
| 6 | Soft assertions collect all the differences on the main screen in a single run. The assertion about the Raport link stays a normal one, with a message, because the test makes no sense to continue without it. |
| 7 | The `waitForEvent('dialog')` promise is created before the click: the alert appears right after the POST fails. `accept()` closes the alert, and the app returns to its post-error state. |
| 8 | The button and the message are in `ghid.html`, so `page.getByRole(...)` does not find them. `contentFrame()` starts from a semantic locator (`getByTitle`), not from a CSS selector. |
| 9 | The order promise → click → `await` avoids the race in figure 4.2. `toHaveURL` with `$` at the end checks exactly the parameters sent by the app. |
| 11 | The solution's comments contain no forbidden word. `expect(dialog.type())` and `expect(dialog.message())` are fixed values, not reads from the page. |

**Solution – Bonus Challenge:**

**📋 Code 6.05** · 📄 `tests/task-tracker-assertions.spec.ts (bonus, in the same describe)`

```ts
  test('offline deletion brings the row back', async ({ page, context }) => {
    const row = page
      .getByRole('listitem')
      .filter({ hasText: 'fugiat veniam minus' });
    const deleteButton = row.getByRole('button', { name: 'Șterge' });
    await context.setOffline(true);

    const dialogPromise = page.waitForEvent('dialog');
    await deleteButton.click();
    const dialog = await dialogPromise;
    expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
    await dialog.accept();

    await expect(row).toBeVisible();
    await expect(deleteButton).toHaveText('Șterge');
    await expect(deleteButton).toBeEnabled();
    await expect(row).toHaveCSS('opacity', '1');
    await context.setOffline(false);
  });

  test('TT-61: Salvează recovers after error', async ({ page, context }) => {
    test.fail(); // bug TT-61 open: the button stays disabled
    const input = page.getByPlaceholder('ex: Testare validare login...');
    await context.setOffline(true);
    await input.fill('Retrying after an error');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    await expect(input).toHaveValue('Retrying after an error');
    await expect(
      page.getByRole('button', { name: 'Salvează', exact: true }),
    ).toBeEnabled({ timeout: 3_000 });
    await context.setOffline(false);
  });
```

The first test passes: the app restores the button and the opacity in the `catch` block of the deletion. The second test **fails on purpose**, because the bug exists. With `test.fail()`, Playwright reports the failure as expected; on the day someone fixes the bug, the test passes and Playwright reports it as an error, a sign that you can remove `test.fail()`. The 3-second timeout shortens the wait: there is no point in waiting 5 seconds for a button that will not become enabled.

## Chapter 7: Workbook S12 – Progressive Exercises

You have worked through the theory: states, content, frames, tabs and native dialogs. Now you tie them together in a single working file, `tests/s12/07-workbook.spec.ts`, on Task Tracker v1.2. The first exercise checks only what you see at startup; the last one walks through a complete flow with a typed helper you write yourself.

The S12 rules still apply: semantic locators, web-first assertions, no value read from the page and compared afterwards ("Zero Non-Retrying Assertions"). Every test starts clean: `beforeEach` closes the Chaos pop-up, opens the page and waits for the 5 rows.

::: info How to work with this workbook
Read the task, write the test on your own, run it. Only then open the solution. To run a single exercise, filter by title: `npm run test:exemple -- tests/s12/07-workbook.spec.ts -g "Ex 3"`. The solutions are also in the course repository: `https://github.com/gdatcu/qualiadept-s12-asertari.git`.
:::

### 💻 Exercise 1: The page's identity card

**The business scenario:** The product team has released v1.2. Before any functional test, you want a "smoke test" that confirms the page looks as delivered: the title, the header, the two sections, the loaded list, the form in its initial state.

**QA relevance:** An identity test checks many small things on the same screen. If it stops at the first difference, you learn about a single problem per run. With `expect.soft` you learn about all of them at once, and the test still fails at the end.

**🤔❓ Your mission:**
- Check the document title ("QA Task Tracker Pro") and the URL of the start page.
- Check the h1 "QA Task Tracker", the "API Online" indicator and **exactly 2** h2 headings.
- Check that the "Se încarcă datele de la server..." spinner is hidden and that there are 5 rows.
- Check that "Salvează" is disabled, the name field is empty and the error message is hidden.
- Use `expect.soft` with a custom message for each check.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

This is the base file of the workbook. The following exercises are appended at its end.

**📋 Code 7.01** · 📄 `tests/s12/07-workbook.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Ex 1 – the page identity card', async ({ page }) => {
  const h1 = page.getByRole('heading', {
    level: 1,
    name: 'QA Task Tracker',
    exact: true,
  });
  const h2Headings = page.getByRole('heading', { level: 2 });
  const spinner = page.getByText('Se încarcă datele de la server...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const nameField = page.getByPlaceholder('ex: Testare validare login...');
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  await expect.soft(page, 'Document title').toHaveTitle(
    'QA Task Tracker Pro',
  );
  await expect.soft(page, 'Start page').toHaveURL(/\/(index\.html)?$/);
  await expect.soft(h1, 'Application header').toBeVisible();
  await expect.soft(page.getByText('API Online')).toBeVisible();
  await expect.soft(h2Headings, 'Exactly two sections').toHaveCount(2);
  await expect.soft(spinner, 'The spinner is gone').toBeHidden();
  await expect
    .soft(page.getByRole('listitem'), 'The 5 initial tasks')
    .toHaveCount(5);
  await expect.soft(saveButton, 'Salvează starts locked').toBeDisabled();
  await expect.soft(nameField, 'The field starts empty').toBeEmpty();
  await expect.soft(errorMessage, 'No error at startup').toBeHidden();
});
```

Remember:
- `toHaveURL` takes a regex. The test passes both on `https://tasktracker.qualiadept.eu/` and locally, with `BASE_URL`.
- `exact: true` on "Salvează" matters. Without it, the name match is partial and case-insensitive, so it would also find "Se salvează...".
- The "Ghid rapid" iframe has its own h1, but `page.getByRole` does not enter frames. That is why the h1 is unique.

**📋 Code 7.02** · 📄 `Terminal`

```bash
npm run test:exemple -- tests/s12/07-workbook.spec.ts -g "Ex 1"
```

Expected result: `1 passed`. Experiment: temporarily change `toHaveCount(2)` to `toHaveCount(3)` and the title to a wrong text. The test runs to the end, and the report shows **both** failures, each with your message. Then restore the correct values.

### 💻 Exercise 2: The form's life cycle

**The business scenario:** A customer reported that "sometimes the button stays enabled with the field empty". The Product Owner asks you for a test that pins down the complete rule: the button is enabled only with text, the error appears when you empty the field, and after saving the form returns to its initial state.

**QA relevance:** "Live" validation has several states in succession, and a good test checks every transition. One subtlety: after saving, the application empties the field from JavaScript, without the `input` event, so the error does **not** appear.

**🤔❓ Your mission:**
- Type "abc": "Salvează" becomes enabled, the error stays hidden.
- Empty the field: the error "Numele task-ului nu poate fi gol!" appears, the button is disabled.
- Type a valid name: the error disappears, the button is enabled.
- Choose "Ridicată" and save. Check: 6 rows, the field `''`, the priority `'medium'`, the button disabled, the error hidden.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 7.03** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
test('Ex 2 – the form life cycle', async ({ page }) => {
  const nameField = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  await test.step('Text typed → button enabled', async () => {
    await nameField.fill('abc');
    await expect(saveButton).toBeEnabled();
    await expect(errorMessage).toBeHidden();
  });

  await test.step('Field emptied → error and button locked', async () => {
    await nameField.fill('');
    await expect(errorMessage).toBeVisible();
    await expect(saveButton).toBeDisabled();
  });

  await test.step('New text → the error disappears', async () => {
    await nameField.fill('Form reset testing');
    await expect(errorMessage).toBeHidden();
    await expect(saveButton).toBeEnabled();
  });

  await test.step('Save → the form returns to start', async () => {
    await priority.selectOption('high');
    await expect(priority).toHaveValue('high');
    await saveButton.click();

    await expect(page.getByRole('listitem')).toHaveCount(6);
    await expect(nameField).toHaveValue('');
    await expect(priority).toHaveValue('medium');
    await expect(saveButton).toBeDisabled();
    await expect(errorMessage).toBeHidden();
  });
});
```

After the click, the button goes through "Se salvează...". The locator with `exact: true` does not find it in that state, and `toBeDisabled()` retries until the button returns to "Salvează". We do not check "Se salvează...": it lasts as long as the network response, so the assertion would pass or fail at random. The final order follows causality: first the new row (proof that the POST has finished), then the reset. Expected result: `1 passed`.

### 💻 Exercise 3: The priority and its label

**The business scenario:** The designers asked for uppercase priority labels. The developer used `text-transform: uppercase` in CSS. The DOM still contains "Ridicată", the user sees "RIDICATĂ". You want a test that checks both truths and the technical value on the row.

**QA relevance:** By default, `toHaveText` compares the DOM text (`textContent`). With `useInnerText: true` it compares the rendered text, after CSS. When a bug says "the user sees X", you choose the rendered variant. When you check the data, you choose the DOM text or an attribute.

**🤔❓ Your mission:**
- Create the task "Password security audit" with the priority chosen by the label "Ridicată".
- On the row filtered by name, check the label with `toHaveText('Ridicată')` and, with `useInnerText`, "RIDICATĂ".
- Check the `data-priority="high"` attribute on the row.
- Check that "delectus aut autem" still has the priority "Medie".

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 7.04** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
test('Ex 3 – the priority and its label', async ({ page }) => {
  const name = 'Password security audit';
  await page.getByPlaceholder('ex: Testare validare login...').fill(name);
  await page
    .getByLabel('Prioritate', { exact: true })
    .selectOption({ label: 'Ridicată' });
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const row = page.getByRole('listitem').filter({ hasText: name });
  await expect(row).toBeVisible();

  const label = row.getByText('Ridicată', { exact: true });
  await expect(label).toHaveText('Ridicată');
  await expect(label).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(row).toHaveAttribute('data-priority', 'high');

  const oldRow = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  await expect(oldRow.getByText('Medie', { exact: true })).toBeVisible();
  await expect(oldRow).toHaveAttribute('data-priority', 'medium');
});
```

The label is searched for **inside the row**. The "Ridicată" option of the select also exists on the page, but not in the row, so it does not confuse the locator. Expected result: `1 passed`.

**📋 Code 7.05** · 📄 `❌ Don't do this – a snapshot of the text`

```ts
const text = await label.innerText();
expect(text).toBe('RIDICATĂ');
expect(await row.getAttribute('data-priority')).toBe('high');
```

The wrong variant compares only once, and rule M12 rejects it at `npm run check:hygiene`.

### 💻 Exercise 4: Completion and the Raport link

**The business scenario:** Testers tick the finished scenarios, and the test manager looks at the report. If the "Raport" link does not reflect the ticks, the report lies.

**QA relevance:** The same action has three effects: the checkbox, the `completed` class on the title and the link's `href`. A complete test checks all three. The number of ticks is checked with a locator that describes the state, not with a counter read from the page.

**🤔❓ Your mission:**
- At startup, check 0 checked checkboxes and the Raport link with `finalizate=0`.
- Tick "delectus aut autem" and "fugiat veniam minus" through the "Finalizat: …" checkboxes.
- Check the `completed` class on both titles and its absence on an unticked title.
- Check `getByRole('checkbox', { checked: true })` with `toHaveCount(2)` and `href` = `raport.html?total=5&finalizate=2`.

**🗝️ Solution – Exercise 4** *(try it yourself before reading)*

**📋 Code 7.06** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
test('Ex 4 – completing two tasks', async ({ page }) => {
  const checkedBoxes = page.getByRole('checkbox', { checked: true });
  const report = page.getByRole('link', { name: 'Raport' });

  await expect(checkedBoxes).toHaveCount(0);
  await expect(report).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  for (const title of ['delectus aut autem', 'fugiat veniam minus']) {
    await page.getByRole('checkbox', { name: `Finalizat: ${title}` }).check();
    await expect(page.getByText(title, { exact: true })).toContainClass(
      'completed',
    );
  }

  const unchecked = page.getByText('et porro tempora', { exact: true });
  await expect(unchecked).not.toContainClass('completed');
  await expect(checkedBoxes).toHaveCount(2);
  await expect(report).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=2',
  );
});
```

`toContainClass('completed')` (Playwright 1.52+) looks for one class in the list, without you writing the whole `class` attribute, as `toHaveClass` requires. The link is updated by the application asynchronously, right after the class changes, so `toHaveAttribute`, which retries, is the correct choice. Expected result: `1 passed`.

### 💻 Exercise 5: The report in a new tab

**The business scenario:** The test manager opens the report from the "Raport" link, in a new tab. They must see "Total: 5" and "Finalizate: 2" after the two ticks from exercise 4.

**QA relevance:** Every test starts clean, so you cannot "continue" exercise 4: you rebuild the state in the test. Order matters: the promise for `popup` is created **before** the click, otherwise the event may slip past the test.

**🤔❓ Your mission:**
- Redo the ticks from exercise 4 in a separate `test.step`.
- Create the `page.waitForEvent('popup')` promise, click "Raport", then take the tab.
- In the tab: the title "Raport – QA Task Tracker", the URL with `total=5&finalizate=2`, the h2 "Raport task-uri", "Total: 5" and "Finalizate: 2".
- Close the tab and check the main page: still 5 rows, still 2 ticks.

**🗝️ Solution – Exercise 5** *(try it yourself before reading)*

**📋 Code 7.07** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
test('Ex 5 – the report opened in a new tab', async ({ page, context }) => {
  await test.step('Rebuild the state from Ex 4', async () => {
    for (const title of ['delectus aut autem', 'fugiat veniam minus']) {
      const checkbox = page.getByRole('checkbox', {
        name: `Finalizat: ${title}`,
      });
      await checkbox.check();
      await expect(checkbox).toBeChecked();
    }
  });

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const report = await popupPromise;

  await expect(report).toHaveTitle('Raport – QA Task Tracker');
  await expect(report).toHaveURL(/raport\.html\?total=5&finalizate=2$/);
  await expect(
    report.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(report.getByText('Total: 5')).toBeVisible();
  await expect(report.getByText('Finalizate: 2')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await report.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
});
```

`popupPromise` has no `await` when it is created: you await it after the click. `toHaveTitle` and `toHaveURL` retry, so you do not need `waitForLoadState`. `expect(context.pages()).toHaveLength(…)` is a generic assertion, without retry, and here it is correct: after `await report.close()` the list of pages is already updated. Expected result: `1 passed`.

### 💻 Exercise 6: The guide in the iframe

**The business scenario:** New users read "Ghid rapid" and confirm with "Am înțeles". The team wants proof that the guide confirms the reading and blocks a second click, without affecting the task list.

**QA relevance:** The guide lives in an iframe, a separate document that `page.getByRole` does not see. The test explicitly enters the frame, then returns to the main page for the isolation check.

**🤔❓ Your mission:**
- Show that "Am înțeles" is not found directly from `page` (`toHaveCount(0)`).
- Enter the iframe through its title, with `contentFrame()`. Check the h1 "Ghid rapid" and the hidden status.
- Click "Am înțeles": the status shows "Ghid citit ✓", the button becomes disabled.
- Check the main page: still 5 rows, the Raport link unchanged.

**🗝️ Solution – Exercise 6** *(try it yourself before reading)*

**📋 Code 7.08** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
test('Ex 6 – the iframe guide confirms the reading', async ({ page }) => {
  const pageButton = page.getByRole('button', { name: 'Am înțeles' });
  await expect(pageButton).toHaveCount(0);

  const guide = page.getByTitle('Ghid rapid').contentFrame();
  const confirm = guide.getByRole('button', { name: 'Am înțeles' });
  const status = guide.getByRole('status');

  await expect(
    guide.getByRole('heading', { level: 1, name: 'Ghid rapid' }),
  ).toBeVisible();
  await expect(status).toBeHidden();
  await expect(confirm).toBeEnabled();

  await confirm.click();

  await expect(status).toBeVisible();
  await expect(status).toHaveText('Ghid citit ✓');
  await expect(confirm).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' })).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );
});
```

`page.getByTitle('Ghid rapid')` finds the `<iframe>` by its `title` attribute, and `contentFrame()` turns it into a `FrameLocator`. There is no "switching" as in Selenium: `page` stays valid the whole time. Before the click, the status has the `hidden` attribute, so `toBeHidden()` passes. Expected result: `1 passed`.

::: info Point to check when running
The Chaos pop-up also covers the iframe. The handler from `beforeEach` is registered on `page` and should also step in before the click inside the frame. If, on your machine, the click on "Am înțeles" times out because another element intercepts it, note this down and use the deterministic variant from chapter 4: `page.clock.install()` before `goto`, then `page.clock.fastForward(6000)` and closing the pop-up explicitly.
:::

### 💻 Exercise 7: The Grand Finale – a typed helper

**The business scenario:** The suite is growing. The check "task X exists, has priority Y and is (or is not) completed" appears in dozens of tests. The Tech Lead asks for a reusable, strictly typed helper, and an end-to-end test that uses it across the whole flow: adding, completing, report, network error.

**QA relevance:** A good helper hides the locating details, not what is being checked. Its name says that it verifies. Typed parameters make `'Ridicata'` without diacritics get rejected before the run. In the HTML report, the helper appears as a step with a clear name.

**🤔❓ Your mission:**
- Create `tests/helpers/verifica-task.ts` with the type `Priority = 'Scăzută' | 'Medie' | 'Ridicată'` and the function `verifyTask(page, name, { priority, completed }): Promise<void>`.
- On the row filtered by name, the helper checks: the row is visible, the label, `data-priority`, the checkbox checked or unchecked, the `completed` class.
- In the workbook: add 2 tasks ("Ridicată" and "Scăzută"), complete one, check both (plus an initial task) with the helper.
- Open the report: "Total: 7", "Finalizate: 1", then close the tab.
- Go offline, try to delete the uncompleted task, handle the "Eroare de rețea la ștergere!" alert and check that the row stays, with "Șterge" enabled. Go back online.

**🗝️ Solution – Exercise 7** *(try it yourself before reading)*

First the helper, in a new file:

**📋 Code 7.09** · 📄 `tests/helpers/verifica-task.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

export type Priority = 'Scăzută' | 'Medie' | 'Ridicată';

export interface TaskState {
  priority: Priority;
  completed: boolean;
}

const PRIORITY_VALUE: Record<Priority, 'low' | 'medium' | 'high'> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export async function verifyTask(
  page: Page,
  name: string,
  state: TaskState,
): Promise<void> {
  await test.step(`Checking task "${name}"`, async () => {
    const row = page.getByRole('listitem').filter({ hasText: name });
    const label = row.getByText(state.priority, { exact: true });
    const checkbox = row.getByRole('checkbox', {
      name: `Finalizat: ${name}`,
    });
    const title = row.getByText(name, { exact: true });

    await expect(row, `Row "${name}" exists`).toBeVisible();
    await expect(label, 'Priority label').toBeVisible();
    await expect(row).toHaveAttribute(
      'data-priority',
      PRIORITY_VALUE[state.priority],
    );
    await expect(checkbox).toBeChecked({ checked: state.completed });

    if (state.completed) {
      await expect(title).toContainClass('completed');
    } else {
      await expect(title).not.toContainClass('completed');
    }
  });
}
```

The `Priority` literal union accepts only the three exact labels. `Record<Priority, …>` forces you to complete the mapping if a fourth priority appears. `toBeChecked({ checked })` covers both cases in a single assertion, and `test.step` gives a clear name in the report. Watch out: `hasText` looks for a substring. If one task's name contains another's, the locator finds two rows and the assertion fails on strict mode. Choose distinct names.

Then the end-to-end test, at the end of the workbook. In an ES module, `import` is valid anywhere at the top level of the file. In your project you can move it next to the first import.

**📋 Code 7.10** · 📄 `tests/s12/07-workbook.spec.ts (new test)`

```ts
import { verifyTask } from '../helpers/verifica-task';

test('Ex 7 – the grand finale with the verifyTask helper', async ({
  page,
  context,
}) => {
  const nameField = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rows = page.getByRole('listitem');
  const urgent = 'CSV export check';
  const minor = 'Footer text correction';

  await test.step('Add two new tasks', async () => {
    await nameField.fill(urgent);
    await priority.selectOption({ label: 'Ridicată' });
    await saveButton.click();
    await expect(rows).toHaveCount(6);

    await nameField.fill(minor);
    await priority.selectOption({ label: 'Scăzută' });
    await saveButton.click();
    await expect(rows).toHaveCount(7);
  });

  await test.step('Complete the urgent task', async () => {
    await page.getByRole('checkbox', { name: `Finalizat: ${urgent}` }).check();
  });

  await verifyTask(page, urgent, {
    priority: 'Ridicată',
    completed: true,
  });
  await verifyTask(page, minor, {
    priority: 'Scăzută',
    completed: false,
  });
  await verifyTask(page, 'delectus aut autem', {
    priority: 'Medie',
    completed: false,
  });

  await test.step('The report shows 7 and 1', async () => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Raport' }).click();
    const report = await popupPromise;
    await expect(report).toHaveURL(/total=7&finalizate=1$/);
    await expect(report.getByText('Total: 7')).toBeVisible();
    await expect(report.getByText('Finalizate: 1')).toBeVisible();
    await report.close();
  });

  await test.step('Offline: delete fails, the row stays', async () => {
    const row = rows.filter({ hasText: minor });
    const deleteButton = row.getByRole('button', { name: 'Șterge' });

    await context.setOffline(true);
    const dialogPromise = page.waitForEvent('dialog');
    await deleteButton.click();
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
    await dialog.accept();

    await expect(deleteButton).toHaveText('Șterge');
    await expect(deleteButton).toBeEnabled();
    await expect(row).toHaveCSS('opacity', '1');
    await expect(rows).toHaveCount(7);
    await context.setOffline(false);
  });

  await verifyTask(page, minor, {
    priority: 'Scăzută',
    completed: false,
  });
});
```

What happens in the last step:
1. `context.setOffline(true)` cuts the network for the whole context, so the delete request too. The list was already loaded.
2. The promise for `dialog` is created **before** the click. As long as a listener exists, Playwright no longer closes the dialog automatically, so you accept it yourself.
3. `expect(dialog.message()).toBe(…)` is correct: the message is a value that is already available, not an element on the page.
4. After `accept()`, the application restores the row, and the assertions wait for "Șterge" enabled and opacity 1.

**📋 Code 7.11** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/07-workbook.spec.ts
```

**📋 Code 7.12** · 📄 `Expected result (shortened)`

```text
Running 7 tests using 1 worker
  ✓  [s12-exemple] › ... › Ex 1 – the page identity card
  ✓  [s12-exemple] › ... › Ex 2 – the form life cycle
  ✓  [s12-exemple] › ... › Ex 3 – the priority and its label
  ✓  [s12-exemple] › ... › Ex 4 – completing two tasks
  ✓  [s12-exemple] › ... › Ex 5 – the report opened in a new tab
  ✓  [s12-exemple] › ... › Ex 6 – the iframe guide confirms the reading
  ✓  [s12-exemple] › ... › Ex 7 – the grand finale with the verifyTask helper
  7 passed
```

The number of workers and the durations differ from one machine to another. In `npx playwright show-report`, for test 7 you see the "Checking task …" steps as separate nodes.

::: info Real network, real results
POST and DELETE reach a public API. If the service responds slowly, the 5 s assertions may time out. Do not raise the global timeout by reflex: run again, read the Call log and note the external dependency. In S16 you will control the responses through interception.
:::

#### The bridge to S13: from helper to Page Object

The `verifyTask` helper is the first step towards the Page Object Model. In S13, the Task Tracker locators and actions move into a `TaskTrackerPage` class, and the helper becomes one of its methods. The rule stays: assertions live in tests or in methods explicitly named `verify…`. `addTask()` only acts, `verifyTask()` only checks. We do not hide an `expect` inside a method that looks like an action.

**📋 Code 7.13** · 📄 `S13 preview – TaskTrackerPage`

```ts
export class TaskTrackerPage {
  readonly page: Page;
  readonly nameField: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameField = page.getByPlaceholder('ex: Testare validare login...');
  }

  async verifyTask(name: string, state: TaskState): Promise<void> {
    // today's helper body, with this.page instead of page
  }
}
```

::: tip 💡 Did you know that...?
In Playwright 1.65, TypeScript classes are compiled with `useDefineForClassFields`. A field initializer that reads a constructor parameter, such as `readonly saveButton = this.page.getByRole(...)` next to `constructor(readonly page: Page)`, fails: the field is initialized before `this.page` receives a value. That is why, in S13, we initialize the locators **in the constructor**.
:::

**📋 Code 7.14** · 📄 `❌ Don't do this in Playwright 1.65 – field initialized from a parameter`

```ts
export class TaskTrackerPage {
  readonly saveButton = this.page.getByRole('button', { name: 'Salvează' });

  constructor(readonly page: Page) {}
}
```

::: info Preparing for the M12 homework
Run `npm run check:hygiene` on the workbook: it must pass without warnings. The "❌ Don't do this" blocks in this chapter live only in the document, not in the repository. Then use `verifyTask` in the M12 homework wherever you check a task row.
:::

## Chapter 8: E2E Lab – Ready-to-Run Playwright Suites

::: info Lab objectives
- You clone the session repository, install the dependencies and run all suites with a single command.
- You read the configuration with separate projects: Task Tracker on 3 browsers, the S12 examples, TodoMVC, UI Testing Playground and The Internet.
- You recognise the "Zero Non-Retrying Assertions" policy in the code: every check is a web-first assertion.
- You run tests with frames, new windows and native dialogs, on our application and on public sites.
- You run the `assertion-lab` project on demand and explain why the "snapshot" test fails.
- You interpret the results and debug the five most frequent problems of the lab.
:::

### 8.1 What the lab contains

The S12 lab is a complete repository. You do not write anything from scratch: you clone it, run it, then read it test by test. Each file applies an idea from chapters 2–7. The code in this chapter is exactly the code in the repository.

**📋 Code 8.01** · 📄 `Repository structure`

```text
qualiadept-s12-asertari/
├── playwright.config.ts
├── package.json
├── scripts/check-hygiene.mjs  # Zero Non-Retrying Assertions Policy
├── task-tracker/          # the v1.2 app, for running locally
└── tests/
    ├── helpers/           # chaos.ts (pop-up) and verifica-task.ts (ch. 7)
    ├── task-tracker/      # Suite A – runs on 3 browsers
    ├── s12/               # the examples from chapters 1–7
    ├── todomvc/           # Suite B
    ├── playground/        # Suite C – UI Testing Playground
    ├── the-internet/      # Suite D – The Internet
    ├── assertion-lab/     # on demand: intentional anti-patterns
    └── tema/              # this is where you work on the homework
```

| Project | Where it runs | What you practise |
|---|---|---|
| `task-tracker-chromium`, `-firefox`, `-webkit` | Task Tracker v1.2 | state, content, iframe, new tab, offline dialogs |
| `s12-exemple` | Task Tracker v1.2 (Chromium) | the examples from chapters 1–7 |
| `todomvc` | demo.playwright.dev | classes, lists of texts, URL after filters |
| `playground` | uitestingplayground.com | visibility, `expect.poll`, multiple dialogs, nested frames |
| `the-internet` | the-internet.herokuapp.com | confirm, prompt, new windows, frameset |
| `assertion-lab` | Task Tracker (Chromium) | on demand only: what NOT to do and why |
| `tema` | Task Tracker | on demand only: your homework |

The configuration exposes the projects exactly as you used them in the previous chapters. The `assertion-lab` and `tema` projects have `default: false`: they do not run with `npm test`, only when you ask for them explicitly.

**📋 Code 8.02** · 📄 `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

const TASK_TRACKER_URL =
  process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const RUN_LOCALLY = /localhost|127\.0\.0\.1/.test(TASK_TRACKER_URL);
const TASK_TRACKER = {
  baseURL: TASK_TRACKER_URL,
  testIdAttribute: 'data-testid',
};

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
  },

  projects: [
    // Suite A – Task Tracker v1.2, on the three browser engines
    {
      name: 'task-tracker-chromium',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    {
      name: 'task-tracker-firefox',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Firefox'], ...TASK_TRACKER },
    },
    {
      name: 'task-tracker-webkit',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Safari'], ...TASK_TRACKER },
    },
    // The examples and solutions from chapters 1–7, Chromium only
    {
      name: 's12-exemple',
      testDir: './tests/s12',
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    // Suite B – TodoMVC (baseURL with a path: mind the trailing /)
    {
      name: 'todomvc',
      testDir: './tests/todomvc',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://demo.playwright.dev/todomvc/',
      },
    },
    // Suite C – UI Testing Playground (http, no ads)
    {
      name: 'playground',
      testDir: './tests/playground',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://uitestingplayground.com',
      },
    },
    // Suite D – The Internet (dialogs, windows, frames)
    {
      name: 'the-internet',
      testDir: './tests/the-internet',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://the-internet.herokuapp.com',
      },
    },
    // On demand only (default: false): intentional mistakes, homework starter
    {
      name: 'assertion-lab',
      testDir: './tests/assertion-lab',
      default: false,
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    {
      name: 'tema',
      testDir: './tests/tema',
      default: false,
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
  ],

  // Local only (BASE_URL=http://localhost:3000): the copy in ./task-tracker
  webServer: RUN_LOCALLY
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

Notice three details. The local server starts only if `BASE_URL` contains `localhost`. The public projects override their `baseURL`, so in the tests you only write the path: `page.goto('/visibility')`. TodoMVC has a path in its `baseURL`, which is why there you use `page.goto('./')`.

**📋 Code 8.03** · 📄 `package.json`

```json
{
  "name": "qualiadept-s12-asertari",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Session 12: Web-First Assertions",
  "engines": { "node": ">=22" },
  "scripts": {
    "test": "playwright test",
    "test:tracker": "playwright test --project=task-tracker-chromium --project=task-tracker-firefox --project=task-tracker-webkit",
    "test:exemple": "playwright test --project=s12-exemple",
    "test:todomvc": "playwright test --project=todomvc",
    "test:playground": "playwright test --project=playground",
    "test:internet": "playwright test --project=the-internet",
    "test:lab": "playwright test --project=assertion-lab",
    "test:tema": "playwright test --project=tema",
    "test:ui": "playwright test --ui",
    "report": "playwright show-report",
    "check:hygiene": "node scripts/check-hygiene.mjs"
  },
  "devDependencies": {
    "@playwright/test": "^1.65.0",
    "@types/node": "^22.0.0",
    "serve": "^14.2.0"
  }
}
```

The helper for the Chaos pop-up is identical to the one from S11. You call it once, before `goto`, and forget about the overlay.

**📋 Code 8.04** · 📄 `tests/helpers/chaos.ts`

```ts
import type { Page } from '@playwright/test';

// The Chaos pop-up (S6) appears 2-6 seconds after loading and covers the page.
// Since S11 we find it by what the user sees: the "Nu, mulțumesc" button.
export const closePromoAutomatically = async (page: Page): Promise<void> => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
};
```

### 8.2 Getting started step by step

1. Clone the repository and enter the folder.
2. Install the dependencies and the browsers.
3. Run all the default suites.

**📋 Code 8.05** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s12-asertari.git
cd qualiadept-s12-asertari
npm install
npx playwright install
npm test
```

The first `npm test` runs against the public application `https://tasktracker.qualiadept.eu`. If you want to work on Task Tracker without internet, you start the local variant. The webserver in the config serves the `task-tracker` folder on port 3000.

**📋 Code 8.06** · 📄 `Terminal – PowerShell (Windows)`

```bash
$env:BASE_URL="http://localhost:3000"
npm run test:tracker
Remove-Item Env:BASE_URL
```

**📋 Code 8.07** · 📄 `Terminal – bash (macOS, Linux, Git Bash)`

```bash
BASE_URL=http://localhost:3000 npm run test:tracker
```

::: info What "local" means here
Only Task Tracker runs locally. The initial list still comes from `jsonplaceholder`, so you need internet for the GET with the 5 tasks. Suites B, C and D always run on the public sites.
:::

### 8.3 Suite A – Task Tracker v1.2 · 🟢 Live

Suite A runs on Chromium, Firefox and WebKit. Every file starts the same way: it enables the pop-up handler, opens the page and waits for the 5 tasks with a web-first assertion.

#### 🧪 E2E Example 8.1 – A1: element state · 🟢 Live

**📋 Code 8.08** · 📄 `tests/task-tracker/stare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await closePromoAutomatically(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the Salvează button follows the field', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(input).toBeEmpty();
  await expect(saveButton).toBeDisabled();
  await expect(errorMessage).toBeHidden();
  await input.fill('Login with wrong password');
  await expect(saveButton).toBeEnabled();
  await input.clear();
  await expect(errorMessage).toBeVisible();
  await expect(saveButton).toBeDisabled();
  await input.fill('A');
  await expect(errorMessage).toBeHidden();
});

test('checkbox and completed class go together', async ({ page }) => {
  const row = page
    .getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const checkbox = row.getByRole('checkbox');
  const title = row.getByText('fugiat veniam minus');

  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await expect(title).toContainClass('completed');
  await expect(title).toHaveCSS('text-decoration-line', 'line-through');
  await title.click();
  await expect(checkbox).not.toBeChecked();
  await expect(title).not.toContainClass('completed');
});

test('the form returns to its default values', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const name = 'S12 Lab – form reset';

  await expect(priority).toHaveValue('medium');
  await input.fill(name);
  await priority.selectOption('high');
  await saveButton.click();

  const row = page.getByRole('listitem').filter({ hasText: name });
  await expect(row).toBeVisible();
  await expect(row.getByText('Ridicată', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last()).toContainText(name);
  await expect(input).toHaveValue('');
  await expect(priority).toHaveValue('medium');
  await expect(saveButton).toBeDisabled();
});
```

#### 🧪 E2E Example 8.2 – A2: page content · 🟢 Live

Here you check texts, lists, attributes and the difference between `textContent` and what the user sees. The priority label has `text-transform: uppercase`: the DOM says "Medie", the screen shows "MEDIE".

**📋 Code 8.09** · 📄 `tests/task-tracker/continut.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await closePromoAutomatically(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the page identity is the expected one', async ({ page }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'QA Task Tracker',
  );
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
  await expect(page.getByText('API Online')).toBeVisible();
});

test('the initial list keeps the server order', async ({ page }) => {
  const rows = page.getByRole('listitem');
  await expect(rows).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(rows.getByText('Medie', { exact: true })).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

test('priority label: text vs. display', async ({ page }) => {
  const label = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByText('Medie', { exact: true });

  await expect(label).toHaveText('Medie');
  await expect(label).toHaveText('MEDIE', { useInnerText: true });
});

test('the Raport link keeps up with the list', async ({ page }) => {
  const report = page.getByRole('link', { name: 'Raport' });
  await expect(report).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  await page
    .getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
    .check();
  await expect(report).toHaveAttribute('href', /total=5&finalizate=1$/);

  const row = page
    .getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).not.toBeAttached();
  await expect(report).toHaveAttribute('href', /total=4&finalizate=1$/);
});
```

#### 🧪 E2E Example 8.3 – A3: the Ghid rapid iframe and the Raport tab · 🟢 Live

The guide lives in another document. `page.getBy...` does not see it; you enter it with `contentFrame()`. The report opens in a new tab, so you prepare the `popup` Promise before the click.

**📋 Code 8.10** · 📄 `tests/task-tracker/frame-ferestre.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await closePromoAutomatically(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('the guide in the iframe confirms reading', async ({ page }) => {
  const guide = page.getByTitle('Ghid rapid').contentFrame();
  const gotItButton = guide.getByRole('button', { name: 'Am înțeles' });
  const state = guide.getByRole('status');

  await expect(guide.getByRole('heading', { level: 1 })).toHaveText(
    'Ghid rapid',
  );
  await expect(state).toBeHidden();
  await gotItButton.click();
  await expect(state).toBeVisible();
  await expect(state).toHaveText('Ghid citit ✓');
  await expect(gotItButton).toBeDisabled();
});

test('the main page does not see into the iframe', async ({ page }) => {
  const button = { name: 'Am înțeles' };
  const guide = page.getByTitle('Ghid rapid').contentFrame();

  await expect(page.getByTitle('Ghid rapid')).toBeVisible();
  await expect(page.getByRole('button', button)).toHaveCount(0);
  await expect(guide.getByRole('button', button)).toHaveCount(1);
});

test('the report in a new tab shows current state', async ({ page }) => {
  const reportLink = page.getByRole('link', { name: 'Raport' });
  await page
    .getByRole('checkbox', { name: 'Finalizat: et porro tempora' })
    .check();
  await expect(reportLink).toHaveAttribute('href', /finalizate=1$/);

  const popupPromise = page.waitForEvent('popup');
  await reportLink.click();
  const report = await popupPromise;

  await expect(report).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(report).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    report.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(report.getByText('Total: 5')).toBeVisible();
  await expect(report.getByText('Finalizate: 1')).toBeVisible();
  await report.close();
  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

#### 🧪 E2E Example 8.4 – A4: native dialogs triggered offline · 🟢 Live

The application has only two native dialogs, both for network errors. You trigger them without mocking: you put the context offline after the list has loaded. The `once` listener is registered before the click, saves the message and accepts the alert. Then you check the message with `expect.poll`, which retries until the handler has run.

**📋 Code 8.11** · 📄 `tests/task-tracker/dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await closePromoAutomatically(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('saving offline shows the network alert', async ({
  page,
  context,
}) => {
  const messages: string[] = [];
  page.once('dialog', async (dialog) => {
    messages.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await context.setOffline(true);
  await input.fill('Save without network');
  await saveButton.click();

  await expect
    .poll(() => messages)
    .toEqual(['alert: Eroare la salvarea pe rețea!']);
  await expect(saveButton).toHaveText('Salvează');
  await expect(input).toHaveValue('Save without network');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // TT-61: here "Salvează" stays disabled – known bug (ch. 5)
  await context.setOffline(false);
});

test('deleting offline brings the row back', async ({ page, context }) => {
  const messages: string[] = [];
  page.once('dialog', async (dialog) => {
    messages.push(dialog.message());
    await dialog.accept();
  });
  const row = page
    .getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis et officia qui' });
  const deleteButton = row.getByRole('button', { name: 'Șterge' });

  await context.setOffline(true);
  await deleteButton.click();

  await expect.poll(() => messages).toEqual(['Eroare de rețea la ștergere!']);
  await expect(deleteButton).toHaveText('Șterge');
  await expect(deleteButton).toBeEnabled();
  await expect(row).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

::: info Why we do not check TT-61 here
Bug TT-61 (the button stays disabled after a failed save) is the bug you hunt in chapter 5. In the lab you leave it only as a comment. A test that asserts the wrong behaviour would turn the bug into a "requirement".
:::

### 8.4 Suite B – TodoMVC · 📘 Self-study

TodoMVC is the demo application of the Playwright team. There are two lists on the page: the tasks and the filters. The `listitem` role would mix them, which is why here you use `getByTestId('todo-item')`: the application provides the attribute, and no other unique semantic locator exists.

**📋 Code 8.12** · 📄 `tests/todomvc/asertari.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const TASKS = ['Buy milk', 'Write the report', 'Call the bank'];

async function addTasks(page: Page, tasks: string[]) {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const task of tasks) {
    await input.fill(task);
    await input.press('Enter');
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await addTasks(page, TASKS);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('tasks appear in the order they were added', async ({ page }) => {
  await expect(page.getByTestId('todo-title')).toHaveText(TASKS);
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
});

test('checking adds the completed class', async ({ page }) => {
  const row = page
    .getByTestId('todo-item')
    .filter({ hasText: 'Write the report' });

  await row.getByRole('checkbox').check();
  await expect(row).toHaveClass(/completed/);
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');
  await row.getByRole('checkbox').uncheck();
  await expect(row).not.toHaveClass(/completed/);
});

test('filters change the address and the list', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Buy milk' })
    .getByRole('checkbox')
    .check();

  await page.getByRole('link', { name: 'Completed', exact: true }).click();
  await expect(page).toHaveURL(/#\/completed$/);
  await expect(page.getByTestId('todo-title')).toHaveText(['Buy milk']);

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(2);

  await page.getByRole('link', { name: 'All', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('Clear completed keeps only active tasks', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Call the bank' })
    .getByRole('checkbox')
    .check();
  await page.getByRole('button', { name: 'Clear completed' }).click();

  await expect(page.getByTestId('todo-item')).toHaveCount(2);
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Buy milk',
    'Write the report',
  ]);
});
```

`toHaveText([...])` on a list checks at the same time the number of elements, the order and the text of each one. It is the strictest assertion for a list and it retries until everything matches.

### 8.5 Suite C – UI Testing Playground · 📘 Self-study

UI Testing Playground has pages built specifically for synchronisation traps. It has no ads and runs on `http`.

#### 🧪 E2E Example 8.5 – Eight kinds of "hidden" · 📘 Self-study

Clicking "Hide" hides the other seven buttons, each in a different way. The second test uses `expect.soft`: if the site changes, a single run shows you all the differences, not just the first one.

**📋 Code 8.13** · 📄 `tests/playground/vizibilitate.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const BUTTONS = [
  'Hide',
  'Removed',
  'Zero Width',
  'Overlapped',
  'Opacity 0',
  'Visibility Hidden',
  'Display None',
  'Offscreen',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/visibility');
});

test('before Hide all buttons are visible', async ({ page }) => {
  for (const name of BUTTONS) {
    await expect(
      page.getByRole('button', { name: name, exact: true }),
      `the "${name}" button should be visible`,
    ).toBeVisible();
  }
});

test('after Hide each button has its own state', async ({ page }) => {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true, includeHidden: true });
  await button('Hide').click();

  await expect.soft(button('Removed')).not.toBeAttached();
  await expect.soft(button('Zero Width')).toBeHidden();
  await expect.soft(button('Overlapped')).toBeVisible();
  await expect.soft(button('Opacity 0')).toBeVisible();
  await expect.soft(button('Opacity 0')).toHaveCSS('opacity', '0');
  await expect.soft(button('Visibility Hidden')).toBeHidden();
  await expect.soft(button('Display None')).toBeHidden();
  await expect.soft(button('Offscreen')).toBeVisible();
  await expect(button('Offscreen')).not.toBeInViewport();
});
```

| Button after "Hide" | The assertion that passes | What it tells you |
|---|---|---|
| Removed | `not.toBeAttached()` | the element no longer exists in the DOM |
| Zero Width | `toBeHidden()` | width 0 = empty box = hidden |
| Overlapped | `toBeVisible()` | visible, but a click would be intercepted |
| Opacity 0 | `toBeVisible()` + `toHaveCSS` | transparent does not mean hidden for Playwright |
| Visibility Hidden | `toBeHidden()` | it no longer has an accessible name either: you need `includeHidden` |
| Display None | `toBeHidden()` | it takes up no space on the page |
| Offscreen | `toBeVisible()` + `not.toBeInViewport()` | it exists and is "visible", but outside the screen |

#### 🧪 E2E Example 8.6 – The progress bar and `expect.poll` · 📘 Self-study

The classic task: you start the bar, stop it at 75% and check the result. You would be tempted to write `toHaveAttribute('aria-valuenow', '75', { timeout: 20_000 })`. The risk: the assertion checks at increasingly longer intervals (up to one second), and the bar can pass 75 between two checks. Then the test fails even though the application is correct. The solution: `expect.poll` with a fixed 100 ms interval and the condition "at least 75".

**📋 Code 8.14** · 📄 `tests/playground/progres.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/progressbar');
});

test('the bar starts at 25%', async ({ page }) => {
  const bar = page.getByRole('progressbar');
  await expect(bar).toHaveAttribute('aria-valuenow', '25');
  await expect(bar).toHaveText('25%');
});

test('we stop the bar when it reaches 75%', async ({ page }) => {
  test.slow();
  const bar = page.getByRole('progressbar');
  await page.getByRole('button', { name: 'Start', exact: true }).click();

  await expect
    .poll(() => bar.evaluate((el) => Number(el.ariaValueNow)), {
      message: 'the bar must reach 75%',
      intervals: [100],
      timeout: 20_000,
    })
    .toBeGreaterThanOrEqual(75);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();

  await expect(page.getByText(/Result: \d, duration: \d+/)).toBeVisible();
  await expect(bar).toHaveAttribute('aria-valuenow', /^(7[5-9]|8[0-4])$/);
});
```

Be realistic about the result. Between the moment the poll sees 75 and the click on Stop, a few tens of milliseconds pass, and the bar can climb another 1–2 points. That is why the regex accepts "Result: 0" up to "Result: 9", and the final value between 75 and 84. A test that demands exactly "Result: 0" would be flaky.

#### 🧪 E2E Example 8.7 – Two dialogs in a row and nested frames · 📘 Self-study

On `/alerts`, the "Confirm" button opens a `confirm`, and after 1 s another `alert` appears with "Yes" or "No". `page.once` would only catch the first dialog; Playwright would close the second one automatically. Here you need `page.on`.

**📋 Code 8.15** · 📄 `tests/playground/alerte-cadre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('the /alerts page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/alerts');
  });

  test('Confirm accepted, then the Yes alert', async ({ page }) => {
    const messages: string[] = [];
    page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect
      .poll(() => messages)
      .toEqual(['Today is Friday.\nDo you agree?', 'Yes']);
  });

  test('Confirm dismissed, then the No alert', async ({ page }) => {
    const types: string[] = [];
    const messages: string[] = [];
    page.on('dialog', async (dialog) => {
      types.push(dialog.type());
      messages.push(dialog.message());
      if (dialog.type() === 'confirm') {
        await dialog.dismiss();
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect.poll(() => types).toEqual(['confirm', 'alert']);
    expect(messages).toEqual(['Today is Friday.\nDo you agree?', 'No']);
  });

  test('Prompt with our value', async ({ page }) => {
    const messages: string[] = [];
    const defaults: string[] = [];
    page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      if (dialog.type() === 'prompt') {
        defaults.push(dialog.defaultValue());
        await dialog.accept('dogs');
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Prompt', exact: true }).click();

    await expect.poll(() => messages).toHaveLength(2);
    expect(messages).toEqual([
      `Choose "cats" or 'dogs'.\nEnter your value:`,
      'User value: dogs',
    ]);
    expect(defaults).toEqual(['cats']);
  });
});

test.describe('the /frames page', () => {
  test('the button in the inner frame', async ({ page }) => {
    await page.goto('/frames');
    const outer = page.getByTitle('Outer Frame').contentFrame();
    const inner = outer.getByTitle('Inner Frame').contentFrame();

    await expect(outer.getByText('Outer Frame (Level 1)')).toBeVisible();
    await expect(inner.getByText('Inner Frame (Level 2)')).toBeVisible();
    await inner.getByRole('button', { name: 'Primary' }).click();
    await expect(inner.getByText('Button pressed: Primary')).toBeVisible();
    await expect(outer.getByText('Button pressed: Primary')).toBeHidden();
  });
});
```

The buttons in the two frames have identical markup. That is why you do not use `page.frameLocator()` without a selector: it would find the "Primary" button in both frames and throw a strict mode error. The chain `getByTitle(...).contentFrame()` says exactly which frame you are working in.

### 8.6 Suite D – The Internet · 📘 Self-study

The Internet is the classic practice site. The pages are simple and have been stable for years, but it runs on a free platform: the first request can be slow.

#### 🧪 E2E Example 8.8 – alert, confirm and prompt · 📘 Self-study

The first test has no listener at all: Playwright closes the alert automatically, and the page writes the result. The other three register a `once` before the click.

**📋 Code 8.16** · 📄 `tests/the-internet/dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/javascript_alerts');
});

test('alert without a listener is closed automatically', async ({ page }) => {
  await page.getByRole('button', { name: 'Click for JS Alert' }).click();
  await expect(
    page.getByText('You successfully clicked an alert'),
  ).toBeVisible();
});

test('accepted Confirm shows Ok', async ({ page }) => {
  const messages: string[] = [];
  page.once('dialog', async (dialog) => {
    messages.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

  await expect(page.getByText('You clicked: Ok')).toBeVisible();
  expect(messages).toEqual(['confirm: I am a JS Confirm']);
});

test('dismissed Confirm shows Cancel', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.getByText('You clicked: Cancel')).toBeVisible();
});

test('Prompt receives our text', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.accept('QualiAdept S12');
  });
  await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
  await expect(page.getByText('You entered: QualiAdept S12')).toBeVisible();
});
```

The order matters: first the text appears on the page (web-first assertion), and only then do you check the array with a plain `expect`. Once the text is visible, the handler has definitely run.

#### 🧪 E2E Example 8.9 – new window and frameset · 📘 Self-study

**📋 Code 8.17** · 📄 `tests/the-internet/ferestre-cadre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the Click Here link opens New Window', async ({ page }) => {
  await page.goto('/windows');
  await expect(
    page.getByRole('heading', { name: 'Opening a new window' }),
  ).toBeVisible();

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const newWindow = await popupPromise;
  await newWindow.waitForLoadState();

  await expect(newWindow).toHaveURL(/\/windows\/new$/);
  await expect(newWindow).toHaveTitle('New Window');
  await expect(
    newWindow.getByRole('heading', { name: 'New Window' }),
  ).toBeVisible();
  await newWindow.close();
  expect(page.context().pages()).toHaveLength(1);
});

test('nested frames are read by name', async ({ page }) => {
  await page.goto('/nested_frames');

  const middle = page.frame({ name: 'frame-middle' });
  if (!middle) throw new Error('The frame-middle frame is missing');
  await expect(middle.getByText('MIDDLE', { exact: true })).toBeVisible();

  const bottom = page.frame({ name: 'frame-bottom' });
  if (!bottom) throw new Error('The frame-bottom frame is missing');
  await expect(bottom.getByText('BOTTOM', { exact: true })).toBeVisible();
});
```

`page.frame({ name })` does not wait: it returns the frame or `null` immediately. It works here because `goto` waits for the `load` event, and for a frameset that includes the frames. The `if (!middle)` check gives a clear message and tells TypeScript that, further down, the frame exists.

#### The on-demand project: assertion-lab

This file intentionally contains the style you eliminated in S12. You run it only with `npm run test:lab` and read it like a bug dossier.

**📋 Code 8.18** · 📄 `tests/assertion-lab/01-fotografie-gresit.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

// WARNING: anti-pattern file. Do not copy this style into the suites.

test.beforeEach(async ({ page }) => {
  await closePromoAutomatically(page);
});

test('the count() snapshot taken too early', async ({ page }) => {
  await page.goto('/');
  // ❌ count() reads only once, before the GET arrives
  const count = await page.getByRole('listitem').count();
  expect(count).toBe(5); // fails on purpose: count is usually 0
});

test('isVisible passes only thanks to the wait', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // ❌ passes only because the line above has already waited
  expect(await page.getByText('delectus aut autem').isVisible()).toBe(true);
  expect(await page.getByText('API Online').isVisible()).toBe(true);
});

test('the web-first version of the same check', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByText('delectus aut autem')).toBeVisible();
});
```

**📋 Code 8.19** · 📄 `The error message – assertion-lab`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 5
Received: 0
```

**Why the first test fails.** `goto` finishes at the `load` event. The GET request to `jsonplaceholder` starts from the script and, as a rule, has not come back yet. `count()` takes a single snapshot of the DOM and sees 0 rows. `toBe(5)` compares a fixed value, so there is nothing to retry. On a very fast network the test may occasionally pass, and that is worse: it becomes flaky. The second test passes, but it checks nothing beyond `toHaveCount(5)`. Move it after a click and it will start failing. The third test is the correct form.

### 8.7 Running and interpreting the results

| Command | What it runs | Expected executions |
|---|---|---|
| `npm test` | all default projects (without `assertion-lab` and `tema`) | 128 pass |
| `npm run test:tracker` | Suite A on Chromium, Firefox, WebKit | 39 (13 tests × 3) |
| `npm run test:exemple` | the examples from chapters 2–7 | 68 pass |
| `npm run test:todomvc` | Suite B | 5 pass |
| `npm run test:playground` | Suite C | 9 pass |
| `npm run test:internet` | Suite D | 7 pass |
| `npm run test:lab` | the anti-patterns | 3 run, 1 fails on purpose |
| `npm run check:hygiene` | Zero Non-Retrying Assertions & Clean Code on `tests/` (without `assertion-lab` and `tema`) | 0 problems |

For a single file, you name the project and the path:

**📋 Code 8.20** · 📄 `Terminal`

```bash
npx playwright test --project=playground tests/playground/progres.spec.ts
npx playwright test --project=task-tracker-webkit --headed
npm run report
```

| Symptom | Probable cause | What you do |
|---|---|---|
| Popup not detected: `waitForEvent('popup')` times out | The Promise was created after the click or you put `await` in front of it | create the Promise without `await` before the click and `await` it after the click |
| Blocking dialog: the test hangs until the timeout | listener registered, but it does not call `accept()` or `dismiss()` | every branch of the handler closes the dialog; for several dialogs, `page.on` |
| Frame not found: `page.frame()` returns `null` or the locator finds nothing | you searched with `page.getBy...` instead of the frame, or the frame name is different | enter with `getByTitle(...).contentFrame()`; check the name in DevTools |
| Public site changed: only suites B, C or D fail | the site changed its texts, its structure, or is unavailable | open the page manually, compare with the trace; do not modify Suite A |
| Offline that stays on: the following tests do not load the list | the test failed before `setOffline(false)` | the context is new for every test, so only the current test fails; if you reuse the context, move `setOffline(false)` into `afterEach` |

::: info Public sites and CI
TodoMVC, UI Testing Playground and The Internet are not ours. They can change, be slow or unavailable without warning. The tests on them are for learning and do not go into the team's CI. In the pipeline you run `npm run test:tracker` and `npm run test:exemple`.
:::

### 8.8 💡 Did you know that...?

::: tip 💡 Did you know that...?
- If you do not register any listener for `dialog`, Playwright closes the dialog automatically with `dismiss()`. That is exactly what the first test in Suite D does.
- `toHaveText` compares `textContent` by default. With the option `useInnerText: true` it compares the displayed text, including the effect of `text-transform`.
- `expect.poll` checks by default at intervals of 100, 250, 500 and 1000 ms. The `intervals` option replaces them.
- `page.frame({ name })` does not wait for the frame: it immediately returns `null` if it does not exist. Locators obtained with `contentFrame()` do wait.
- Playwright 1.65 enables `useDefineForClassFields`: a class field that reads `this.page` from the constructor fails. You will run into this in S13, with the Page Object Model.
:::

### 8.9 📖 Applied Story: "Friday, 17:40, red pipeline"

::: info Friday, 17:40, red pipeline
Andrei's team had put everything they had into CI: the application tests and a few tests on a public practice site, "as an example". One Friday, the release was blocked. A dialog test on the public site was failing with a timeout. The team's application was fine. The public site was simply unavailable.

They lost an hour before they understood. The next day they separated the projects: the application in CI, the public sites in a learning project run manually. The pipeline report once again became information about the product, not about the internet.

The lesson: a red test must say something about your application. If it can fail for reasons you do not control, it has no place in a release gate.
:::

### 8.10 🧠 Interview Challenge (Technical Question)

::: info The "Opacity 0" button passes `toBeVisible()`. Is this a bug in Playwright?
On UI Testing Playground, after clicking "Hide", the "Opacity 0" button becomes transparent, but `toBeVisible()` passes. Your colleague says Playwright is wrong. What do you answer, and how would you test it correctly?
:::

**Your engineer's answer:** *"It is not a bug. For Playwright, an element is visible if it has a non-empty box and does not have `visibility: hidden`. Opacity is not part of the definition, because a transparent element can receive a click. If the requirement is that the user must not see it, I check it explicitly with `toHaveCSS('opacity', '0')`. Likewise, Overlapped is visible but covered, and Offscreen is visible but outside the screen, where I use `not.toBeInViewport()`. I choose the assertion based on what the requirement wants to guarantee, not based on the button's name."*

### 8.11 🤖 The Engineer's Mindset in the AI Era: the test that "works on my machine"

::: info The test that "works on my machine"
**The trap:** You ask an AI assistant for "a test that stops the bar at 75%". You get a `while` loop with `await bar.getAttribute(...)` and `waitForTimeout(100)`, then `expect(await page.textContent(...)).toBe('Result: 0, ...')`. On your laptop it passes. In CI, on a slower machine, it fails one time in five.

**How a QA engineer thinks:** Replace the loop with `expect.poll` and an explicit interval. Replace the exact value with a justified tolerance, because stopping has a real latency. Run the test 20 times with `--repeat-each=20` before accepting it.

**Your market value:** AI quickly writes code that passes once. You know what a test that passes every time means, and you can explain why.
:::

### 8.12 ✍️ Practice exercises for the lab

::: tip ✍️ Practice exercise 8.1 · 📘 Self-study
On Playground `/alerts`, the dismissed "Prompt" button produces, after 1 s, the alert "User value: no answer". Add a test in `tests/playground/alerte-cadre.spec.ts` that calls `dismiss()` on the prompt and checks both messages.
:::

**🗝️ Solution 8.1** *(try it yourself before reading)*

The test is added at the end of the file, outside the `describe` blocks, so it does its own `goto`.

**📋 Code 8.21** · 📄 `tests/playground/alerte-cadre.spec.ts (new test)`

```ts
test('dismissed Prompt gives no answer', async ({ page }) => {
  await page.goto('/alerts');
  const messages: string[] = [];
  page.on('dialog', async (dialog) => {
    messages.push(dialog.message());
    if (dialog.type() === 'prompt') {
      await dialog.dismiss();
    } else {
      await dialog.accept();
    }
  });
  await page.getByRole('button', { name: 'Prompt', exact: true }).click();

  await expect.poll(() => messages).toHaveLength(2);
  expect(messages[1]).toBe('User value: no answer');
});
```

You run it with `npx playwright test --project=playground tests/playground/alerte-cadre.spec.ts`. Expected result: 5 tests pass.

::: tip ✍️ Practice exercise 8.2 · 📘 Self-study
In TodoMVC, check two of the three tasks and verify the counter in the singular ("1 item left"), then the list in the "Active" filter.
:::

**🗝️ Solution 8.2** *(try it yourself before reading)*

**📋 Code 8.22** · 📄 `tests/todomvc/asertari.spec.ts (new test)`

```ts
test('the counter switches to singular', async ({ page }) => {
  const items = page.getByTestId('todo-item');
  for (const task of ['Buy milk', 'Call the bank']) {
    await items
      .filter({ hasText: task })
      .getByRole('checkbox')
      .check();
  }
  await expect(page.getByTestId('todo-count')).toHaveText('1 item left');

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Write the report',
  ]);
});
```

Command: `npm run test:todomvc`. All tests in Suite B pass.

::: tip ✍️ Practice exercise 8.3 · 📘 Self-study
On The Internet `/nested_frames`, read "LEFT" and "RIGHT" with `frameLocator`, chained: `frame-top`, then the child frame. Explain why the attribute selector is acceptable here.
:::

**🗝️ Solution 8.3** *(try it yourself before reading)*

Frames in a frameset have no useful accessible role and no title. The frame name is the only stable identifier, so the `frame[name="..."]` selector is the documented exception.

**📋 Code 8.23** · 📄 `tests/the-internet/ferestre-cadre.spec.ts (new test)`

```ts
test('chained frameLocator reads LEFT and RIGHT', async ({ page }) => {
  await page.goto('/nested_frames');
  const top = page.frameLocator('frame[name="frame-top"]');
  const left = top.frameLocator('frame[name="frame-left"]');
  const right = top.frameLocator('frame[name="frame-right"]');

  await expect(left.getByText('LEFT', { exact: true })).toBeVisible();
  await expect(right.getByText('RIGHT', { exact: true })).toBeVisible();
});
```

Unlike `page.frame()`, `frameLocator` waits for the frame, so you do not need the `null` check.

::: tip ✍️ Practice exercise 8.4 · 🟢 Live
In Task Tracker, check the two paragraphs of the guide in the iframe: the first starts with "Scrie numele scenariului", the second with "Butonul Raport deschide". Use a single frame locator.
:::

**🗝️ Solution 8.4** *(try it yourself before reading)*

**📋 Code 8.24** · 📄 `tests/task-tracker/frame-ferestre.spec.ts (new test)`

```ts
test('the guide has both paragraphs', async ({ page }) => {
  const guide = page.getByTitle('Ghid rapid').contentFrame();

  await expect(guide.getByText(/^Scrie numele scenariului/)).toBeVisible();
  await expect(guide.getByText(/^Butonul Raport deschide/)).toBeVisible();
});
```

Command: `npm run test:tracker`. The new test runs on all three browsers.

::: tip ✍️ Practice exercise 8.5 · 📘 Self-study
Rewrite the test "the count() snapshot taken too early" from `assertion-lab` so that it passes every time. Explain in two sentences what changed.
:::

**🗝️ Solution 8.5** *(try it yourself before reading)*

**📋 Code 8.25** · 📄 `✅ The correct version`

```ts
test('the list has five rows after loading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

`toHaveCount` receives the locator, not a number that has already been read. Playwright re-reads the list for up to 5 seconds (`expect.timeout`) and passes the moment the 5 rows arrive. The value is no longer "snapshotted" too early, so the result no longer depends on the network speed.

