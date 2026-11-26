# Session 10: Navigation and Basic Actions

*Module 4 – Playwright Fundamentals · The first E2E test written by hand · click, fill, check, selectOption · Playwright Inspector*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-10-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 10</a>
  <a href="https://youtube.com/live/LF5uhGzONxA" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/LF5uhGzONxA" 
    title="Session 10: Navigation and Basic Actions - Live Recording" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 PowerPoint Presentation
Below you will find the interactive PowerPoint presentation for this session. You can browse the slides directly in your browser or download the course material in PDF format using the button above.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vSem-XKq-6M2sT_IqGy39HZzWLIIyOluPYIknFO7c28cxYu581kMUsi3BH_0xO7XA/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. The ones marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the statement, just like the others.
:::

**🗓️ Live session agenda (150 minutes)**

| Time slot | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S9 → S10 bridge, checking the setup and the v1.1 application | 1.1–1.2 |
| 0:10–0:30 | Anatomy of a hand-written test, `test.describe` and hooks | 1.3–1.4 |
| 0:30–0:45 | Navigation: `goto`, `reload`, `toHaveURL`, `toHaveTitle` | 2.1–2.3, 2.5 |
| 0:45–1:20 | Actions: actionability, `fill`, `clear`, `press`, `click`, form validation | 3.1–3.6 |
| 1:20–1:30 | Break | – |
| 1:30–1:50 | Checkbox and select: `check`, `uncheck`, `selectOption` | 4.1–4.4 |
| 1:50–2:15 | Playwright Inspector: `--debug`, Pick Locator, `page.pause()`, debugging a broken test | 5.2–5.5, 5.7 |
| 2:15–2:30 | Homework presentation (Module 10) and questions | 6 |

---

## Chapter 1: From recorded code to hand-written code – the anatomy of a test

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain the difference between a test recorded with Codegen and a hand-written test, designed by an engineer.
- Prepare the session's working environment: Node.js, Playwright 1.65, the VS Code extension, the lab repository and the Task Tracker v1.1 application.
- Write a complete test file from scratch: imports, `test()`, the `{ page }` fixture, `async`/`await` and the Arrange–Act–Assert pattern.
- Organise tests with `test.describe` and remove duplicated code with `test.beforeEach` and `test.afterEach`.
- Turn a manual test case (the checklist from Session 6) into an automated test.
:::

### 1.1 The S9 → S10 bridge: from stenographer to author

In Session 9 we built the "factory": the `task-tracker-e2e` project, the `playwright.config.ts` file, the CLI and the first smoke test, recorded with Codegen and cleaned up by hand. Codegen was the **stenographer**: it wrote down everything we did, including the noise (useless clicks, pauses, fragile locators). We were the **editor** who kept only what matters.

From this session on, we become **authors**. We write the test before touching the application, starting from the requirement: *"what must be true after the user does X?"*. Codegen remains a good tool for discovering a locator, but it is no longer the starting point.

![Figure 1.1 – The bridge between Session 9 (setup and Codegen) and Session 10 (hand-written tests and the Inspector)](/images/sessions/premium/session-10/01_pod_s9_s10-en.png)

*Figure 1.1 – The bridge between Session 9 (setup and Codegen) and Session 10 (hand-written tests and the Inspector)*

| Topic | Where we left off in S9 | What we add in S10 |
|---|---|---|
| Test source | Codegen + cleanup | The business requirement, written by hand |
| Navigation | `page.goto('/')` | `goto` with options, `reload`, `goBack`, `toHaveURL`, `toHaveTitle` |
| Actions | `fill`, `click` | `clear`, `press`, `pressSequentially`, `dblclick`, `hover`, `check`, `uncheck`, `setChecked`, `selectOption` |
| Organisation | a single `test()` | `test.describe`, `beforeEach`, `afterEach`, `test.step` |
| Debugging | `--debug` and `page.pause()` (overview) | Step-by-step Inspector, Pick Locator, the actionability log, **Inspector Hygiene Policy** |
| The application | Task Tracker v1.0 | Task Tracker **v1.1**: priority select and completion checkbox |

### 1.2 The session setup

#### Step 1 – Check the versions

Playwright 1.65 is the current version at the time of writing. Starting with it, Playwright is no longer tested on Node.js 20, so you need **Node.js 22, 24 or 26**.

**📋 Code 1.01** · 📄 `Terminal (in the task-tracker-e2e project folder)`

```bash
node -v                               # must start with v22, v24 or v26
npm install -D @playwright/test@latest
npx playwright install                # downloads the browsers matching the new version
npx playwright --version              # e.g.: Version 1.65.x
```

::: warning ⚠️ After every update, reinstall the browsers
If you skip `npx playwright install`, you get the error *"Executable doesn't exist… Looks like Playwright was just updated"* (Session 9, 2.4). The browsers are tied to the library version.
:::

#### Step 2 – The VS Code extension

Install the **Playwright Test for VSCode** extension from the Marketplace (published by Microsoft, identifier `ms-playwright.playwright`). It gives us the green ▶ buttons next to each test, the **Show browser** option and **Pick locator** directly from the editor (Chapter 5.6).

#### Step 3 – The session repository

All the examples in this material, the lab suites and the homework starter are in the public repository **https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**:

The repository contains the Romanian version of the code (comments and test titles in Romanian). The English version of every file is in `S10 - Laborator E2E_en.zip`; the two versions behave identically.

**📋 Code 1.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git
cd qualiadept-s10-navigare-actiuni
npm install
npx playwright install
npm test                              # runs the examples and the lab suites
```

You have two ways of working, your choice:
- **Option A (recommended for the session):** you work in your own `task-tracker-e2e` project from S9. You create the `tests/s10/` folder and write the examples there as we go through them. Your S9 config stays unchanged.
- **Option B:** you work in the cloned repository, which already has all the files and a multi-project config (Chapter 8).

#### Step 4 – The Task Tracker v1.1 application

The application at `https://tasktracker.qualiadept.eu` received version **1.1** this week: a priority select in the form and a completion checkbox on every row (details in 4.1). Everything you tested in S9 works the same way. A short test confirms that you are running against the correct version.

#### 🧪 E2E Example 1.2 – Checking the working environment · 🟢 Live

**📋 Code 1.03** · 📄 `tests/s10/01-verific-mediul.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the published application is Task Tracker v1.1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
  await expect(page.getByTestId('select-task-priority')).toBeVisible();
});
```

Here we do not close the Chaos pop-up: the test does no clicks, and the visibility assertions are not blocked by an overlay. From the next example on, we handle it in every file.

::: tip ✍️ Practice exercise 1.2 · 🟢 Live
- Run the test on all the projects in your config. How many executions do you see?
- Run it only on Firefox, with the window visible.
- If the test fails on `data-app-version`, what does it mean and what do you do?
:::

**🗝️ Solution 1.2** *(try it yourself before reading)*

**📋 Code 1.04** · 📄 `Terminal`

```bash
npx playwright test tests/s10/01-verific-mediul.spec.ts
npx playwright test tests/s10/01-verific-mediul.spec.ts --project=firefox --headed
```

With the S9 config (chromium, firefox, webkit) there are **3 executions**: 1 test × 3 projects. If the `data-app-version` assertion fails, you are running against an old version of the application: either you have `BASE_URL` set to your local copy from S9 (`http://localhost:3000`), or the browser kept an old version in its cache. Delete the variable (`Remove-Item Env:BASE_URL` in PowerShell) or update the local copy from the `task-tracker/` folder of the S10 lab.

### 1.3 The anatomy of a hand-written test

A Playwright test is an asynchronous function that receives **fixtures** (objects prepared by the runner) and contains three parts, in this order:

- **Arrange:** you bring the application to its starting state: you navigate, close the pop-ups, wait for the data.
- **Act:** you perform exactly the action you are testing: you fill in, press, tick.
- **Assert:** you confirm the result visible to the user, with web-first assertions.

![Figure 1.2 – The Arrange–Act–Assert pattern applied to adding a task](/images/sessions/premium/session-10/02_aaa-en.png)

*Figure 1.2 – The Arrange–Act–Assert pattern applied to adding a task*

| Element | What it does |
|---|---|
| `import { test, expect }` | Brings in the runner (`test`) and the web-first assertions (`expect`) from `@playwright/test`. |
| `test('title', async ({ page }) => { … })` | Declares a test. The title describes a **behaviour**, not a technical action. |
| `{ page }` | The `page` fixture: a new tab, in a new Browser Context, created only for this test. |
| `async` / `await` | Every Playwright action returns a `Promise` (Session 5). Without `await`, the test moves on before the action has finished. |
| `await expect(locator).toX()` | Web-first assertion: retries up to `expect.timeout` (5 s) until the condition becomes true. |

#### 🧪 E2E Example 1.3 – The first test written entirely by hand · 🟢 Live

**📋 Code 1.05** · 📄 `tests/s10/01-anatomie.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the user adds a task and sees it at the end of the list', async ({ page }) => {
  // ARRANGE – the Chaos pop-up (S6) appears any time between 2 and 6 s: we close it automatically
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByTestId('task-list').locator('.task-item');
  await expect(rows).toHaveCount(5);              // the initial data has arrived

  // ACT
  await page.getByTestId('input-task-name').fill('First hand-written test');
  await page.getByTestId('submit-task-btn').click();

  // ASSERT
  await expect(rows).toHaveCount(6);
  await expect(rows.last()).toContainText('First hand-written test');
});
```

::: info 🔍 Why do we wait for the 5 rows before the action?
The list is filled after an asynchronous GET (Session 5). If we add the task before the data arrives, our row may appear before the 5 initial ones, and `rows.last()` is no longer our task. The `toHaveCount(5)` assertion in Arrange makes the order deterministic. It is not a "hard wait": it finishes as soon as the list has 5 rows.
:::

::: tip ✍️ Practice exercise 1.3 · 🟢 Live
In the same file, write the test "the Salvează button starts disabled and becomes enabled at the first letter". Mark the three AAA parts with comments.
:::

**🗝️ Solution 1.3** *(try it yourself before reading)*

**📋 Code 1.06** · 📄 `tests/s10/01-anatomie.spec.ts (second test)`

```ts
test('the Salvează button starts disabled and becomes enabled at the first letter', async ({ page }) => {
  // ARRANGE
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const saveButton = page.getByTestId('submit-task-btn');
  await expect(saveButton).toBeDisabled();

  // ACT
  await page.getByTestId('input-task-name').fill('A');

  // ASSERT
  await expect(saveButton).toBeEnabled();
  await expect(page.getByTestId('error-message')).toBeHidden();
});
```

Notice that the first 4 lines are identical in both tests. This is the problem we solve in 1.4.

### 1.4 `test.describe` and hooks: organisation without duplication

#### ❌ Don't do this (setup copied into every test)

**📋 Code 1.07** · 📄 `❌ Fragment: setup copied into every test`

```ts
test('test A', async ({ page }) => {
  await page.addLocatorHandler(page.getByTestId('close-promo-btn'), async (b) => { await b.click(); });
  await page.goto('/');
  // ...
});
test('test B', async ({ page }) => {
  await page.addLocatorHandler(page.getByTestId('close-promo-btn'), async (b) => { await b.click(); });
  await page.goto('/');
  // ...
});
// When the pop-up changes, you edit 40 tests. And the titles say nothing.
```

#### ✅ Do this (common setup in a hook, grouped tests)

- **`test.describe('title', () => { … })`** groups the tests of one feature. In the report it appears as a hierarchy level: `Task Tracker – add form › the button becomes enabled…`.
- **`test.beforeEach(async ({ page }) => { … })`** runs before **each** test in the group, with the same page that the test receives.
- **`test.afterEach(async ({ page }, testInfo) => { … })`** runs after each test, including the failed ones. It is the place for logs or extra screenshots.
- **`test.beforeAll` / `test.afterAll`** run only once per worker. They do not receive the `page` fixture, because `page` is created for each test individually. We will use them in Session 15.

![Figure 1.3 – The execution order of the hooks for two tests in the same describe](/images/sessions/premium/session-10/03_hooks_ciclu-en.png)

*Figure 1.3 – The execution order of the hooks for two tests in the same describe*

#### 🧪 E2E Example 1.4 – The form suite, properly organised · 🟢 Live

**📋 Code 1.08** · 📄 `tests/s10/01-describe-hooks.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – the add form', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test.afterEach(async ({ page }, testInfo) => {
    console.log(`[${testInfo.status}] ${testInfo.title} – final URL: ${page.url()}`);
  });

  test('the Salvează button starts disabled', async ({ page }) => {
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });

  test('a valid task is saved and the field is cleared', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('Organising tests with describe');
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('Organising tests with describe');
    await expect(page.getByTestId('input-task-name')).toHaveValue('');
  });
});
```

**📋 Code 1.09** · 📄 `Terminal output (fragment, chromium project)`

```text
[passed] the Salvează button starts disabled – final URL: https://tasktracker.qualiadept.eu/
[passed] a valid task is saved and the field is cleared – final URL: https://tasktracker.qualiadept.eu/
  2 passed (4.1s)
```

::: tip ✍️ Practice exercise 1.4 · 🟢 Live
Inside the `describe` above, add a nested `describe` "with a task added by me". Its `beforeEach` hook adds the task "Task prepared in hook". Write two tests:
- the task appears last in the list;
- the task can be marked as completed by clicking its title (the `completed` class).
In what order do the two `beforeEach` hooks run?
:::

**🗝️ Solution 1.4** *(try it yourself before reading)*

**📋 Code 1.10** · 📄 `tests/s10/01-describe-hooks.spec.ts (nested describe)`

```ts
  test.describe('with a task added by me', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('input-task-name').fill('Task prepared in hook');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText('Task prepared in hook');
    });

    test('the task appears last in the list', async ({ page }) => {
      const rows = page.getByTestId('task-list').locator('.task-item');
      await expect(rows).toHaveCount(6);
      await expect(rows.last()).toContainText('Task prepared in hook');
    });

    test('the task can be marked as completed', async ({ page }) => {
      const title = page.locator('.task-title', { hasText: 'Task prepared in hook' });
      await title.click();
      await expect(title).toHaveClass(/completed/);
    });
  });
```

Hooks run **from the outside in**: first the parent describe's `beforeEach` (handler, navigation, 5 rows), then the nested describe's one (adding the task). At the end, the parent's `afterEach` also runs for these tests.

### 1.5 From the manual checklist to code · 📘 Self-study

In Session 6 (Chapter 4, Step 2) you manually executed four "SUT sign-off" tests. Each one becomes an automated test, and each "Expected result" becomes an assertion.

| The manual test (S6) | The expected result | The Playwright assertion |
|---|---|---|
| 1. Initial load | the spinner disappears, 5 rows appear | `toBeHidden()` on `loading-spinner`, `toHaveCount(5)` |
| 2. Field validation | field cleared → grey button + red error | `toBeDisabled()`, `toBeVisible()` on `error-message` |
| 3. Adding | the new row appears, the field is cleared | `toHaveCount(6)`, `toHaveValue('')` |
| 4. Deleting | the row disappears from the DOM | `not.toBeAttached()` or `toHaveCount(4)` |

::: tip ✍️ Practice exercise 1.5 · 📘 Self-study
Automate manual tests 1 and 2 from the table, in a `describe` "Automated S6 checklist".
:::

**🗝️ Solution 1.5** *(try it yourself before reading)*

**📋 Code 1.11** · 📄 `tests/s10/01-checklist-s6.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Automated S6 checklist', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('test 1: the spinner disappears and 5 tasks appear', async ({ page }) => {
    await expect(page.getByTestId('loading-spinner')).toBeHidden();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('test 2: the cleared field blocks the button and shows the error', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Typing something');
    await input.fill('');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
  });
});
```

### 1.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **The test title is documentation.** In the HTML report, in CI and in Slack messages only the title appears. "test 1" says nothing; "the user cannot save an empty task" says exactly what broke.
- **`page` does not exist in `beforeAll`.** If you try `test.beforeAll(async ({ page }) => …)`, Playwright refuses to run, with a message explaining that `page` and `context` are created for each test individually.
- **`beforeEach` hooks declared outside any `describe`** apply to all the tests in the file. That is handy for small files, but in a large suite an explicit `describe` is easier to read.
- **`afterEach` runs even when the test fails.** That is why it is the right place for "cleanup" (for example, deleting the data created by the test on a real environment).
:::

### 1.7 📖 Applied Story: "The hand-written recipe"

::: info 📖 Codegen is a video of grandma cooking. The hand-written test is the recipe.
A video shows everything: both the moment grandma searched the cupboard for the salt and the pause when she answered the phone. If you follow it exactly, you search the cupboard for the salt too. The hand-written recipe keeps only the essentials: **the ingredients prepared in advance** (Arrange), **the steps** (Act) and **what the successful cake looks like** (Assert).

`test.describe` is the chapter in the recipe book ("Cakes"), and `beforeEach` is the note at the start of the chapter: "For all the recipes below, preheat the oven to 180°C". You no longer write it for every recipe.
:::

### 1.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"You have 30 tests in a file, all starting with login and navigation. Where do you put this code, and why don't you put it in `beforeAll`, so it runs only once?"
:::

**Your engineer's answer:** *"I put it in `test.beforeEach`, in the `describe` that groups the tests. Every Playwright test gets a new Browser Context and a new page, so state is not inherited between tests. That is an isolation guarantee: the tests can run in any order and in parallel. `beforeAll` runs only once per worker and has no access to `page`. If login becomes too slow, I don't sacrifice isolation; instead I save the authentication state once, with a setup project and `storageState`, and reuse it in every new context. That is the topic of Session 15."*

### 1.9 🤖 The Engineer's Mindset in the AI Era: tests that test nothing

::: warning 🛡️ QA vs. AI: "I generated 20 tests in 10 seconds"
**The trap:** An AI assistant quickly produces tests that look professional: `describe`, hooks, nice titles. Very often, however, the last lines are only actions, with no assertion at all, or weak assertions like `expect(page).toBeTruthy()`, which always pass. A test without a business assertion is green even when the application is broken.

**How a QA engineer thinks:** Read every generated test and ask: *"If I broke the feature, would this test fail?"*. Deliberately break the application or the assertion (for example, change the expected text) and check that the test turns red. When you ask an AI for help, specify the outcome: *"Write a Playwright test that adds a task in Task Tracker and checks with `toHaveCount` that the list grows from 5 to 6 rows and that the input is cleared."*

**Your market value:** Anyone can generate tests. The engineer who guarantees that the tests **fail when they should** is the one the team trusts to block a release.
:::

### 1.10 Practical Exercises

**Exercise 1 – Behaviour titles.** Rewrite the titles `'test1'`, `'click save'`, `'check list'` so that each describes a behaviour of the Task Tracker application.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

| Original title | Behaviour title |
|---|---|
| `'test1'` | `'the application loads the 5 initial tasks'` |
| `'click save'` | `'a saved task appears at the end of the list'` |
| `'check list'` | `'the list no longer contains the task after deletion'` |

Rule of thumb: the title reads as a sentence that starts with "We check that…".

**Exercise 2 – The `afterEach` hook with a screenshot.** Add to the `describe` from 1.4 an `afterEach` that attaches a screenshot to the report **only if the test failed**.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 1.12** · 📄 `tests/s10/01-describe-hooks.spec.ts (afterEach with a screenshot on failure)`

```ts
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('screenshot on failure', {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    }
  });
```

`testInfo.status` is the actual status, and `expectedStatus` is the expected one (usually `passed`). The comparison also covers tests marked `test.fail()`. Temporarily break the text of an assertion to see the attachment in the HTML report (`npx playwright show-report`).

**Exercise 3 – Steps in the report.** Rewrite the test from Example 1.3 with three `test.step` blocks named "Preparing the application", "Adding the task", "Checking the list".

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 1.13** · 📄 `tests/s10/01-anatomie-pasi.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the user adds a task (steps in the report)', async ({ page }) => {
  const rows = page.getByTestId('task-list').locator('.task-item');

  await test.step('Preparing the application', async () => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(rows).toHaveCount(5);
  });

  await test.step('Adding the task', async () => {
    await page.getByTestId('input-task-name').fill('Task with steps');
    await page.getByTestId('submit-task-btn').click();
  });

  await test.step('Checking the list', async () => {
    await expect(rows).toHaveCount(6);
    await expect(rows.last()).toContainText('Task with steps');
  });
});
```

A locator (`rows`) can be declared before navigation: it is only a search "recipe", evaluated only when it is used.

**Exercise 4 – The test that must fail.** In Example 1.3, change `toHaveCount(6)` to `toHaveCount(7)`. Run it. How long does the assertion wait, and what does the error message say?

**🗝️ Solution – Exercise 4** *(try it yourself before reading)*

**📋 Code 1.14** · 📄 `Error message (fragment)`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('task-list').locator('.task-item')
Expected: 7
Received: 6
Timeout:  5000ms
```

The assertion retries for **5 seconds** (the default `expect.timeout`), then fails and shows the expected value, the received value and the locator. The exact format of the message may vary slightly between versions. Then go back to `toHaveCount(6)`.

---

## Chapter 2: Navigation – how the robot gets to the right page

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain how Playwright combines `baseURL` with the address in `page.goto()` and avoid the trap of a `baseURL` that has a path.
- Use the `waitUntil` option and the HTTP response returned by `goto()`.
- Reload the page with `page.reload()` and explain why added tasks disappear in Task Tracker.
- Navigate through the browser history with `goBack()` and `goForward()`.
- Verify the page address and title with the web-first assertions `toHaveURL` and `toHaveTitle`.
:::

### 2.1 Relative `page.goto()`: how the final address is built

When the config has a `baseURL`, Playwright combines the address in `goto()` with `baseURL` following the same rules the browser uses for a relative link (the JavaScript constructor `new URL(path, baseURL)`). For Task Tracker, `baseURL` has no path, so every variant leads to the domain root. For an application published in a subfolder, the difference between `/` and `./` becomes critical.

![Figure 2.1 – How baseURL is combined with the address in goto(): "/" goes up to the domain root, "./" stays in the current folder](/images/sessions/premium/session-10/04_url_rezolvare-en.png)

*Figure 2.1 – How baseURL is combined with the address in goto(): "/" goes up to the domain root, "./" stays in the current folder*

#### 🧪 E2E Example 2.1 – Relative navigation with parameters · 🟢 Live

**📋 Code 2.01** · 📄 `tests/s10/02-goto.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Relative navigation on Task Tracker', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
  });

  test('goto("/") opens the main page', async ({ page, baseURL }) => {
    await page.goto('/');
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page).toHaveTitle('QA Task Tracker Pro');
  });

  test('the parameters in the address are preserved', async ({ page }) => {
    await page.goto('/?sursa=curs&sesiune=10');
    await expect(page).toHaveURL(/\?sursa=curs&sesiune=10$/);
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

The application ignores the parameters, but the test shows a pattern you will use often: a product page (`/produs?id=42`) or a campaign link (`/?utm_source=newsletter`).

::: tip ✍️ Practice exercise 2.1 · 🟢 Live
Without running anything, write the final address for each combination. Then check your answers in the browser console (F12) with `new URL('<path>', '<baseURL>').href`.
- `baseURL` = `https://tasktracker.qualiadept.eu`, `goto('/')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('/')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('./')`
- `baseURL` = `https://demo.playwright.dev/todomvc` (without a trailing `/`), `goto('./')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('#/active')`
:::

**🗝️ Solution 2.1** *(try it yourself before reading)*

| baseURL | goto | Final address |
|---|---|---|
| `https://tasktracker.qualiadept.eu` | `'/'` | `https://tasktracker.qualiadept.eu/` |
| `https://demo.playwright.dev/todomvc/` | `'/'` | `https://demo.playwright.dev/` ⚠️ the domain root |
| `https://demo.playwright.dev/todomvc/` | `'./'` | `https://demo.playwright.dev/todomvc/` ✅ |
| `https://demo.playwright.dev/todomvc` | `'./'` | `https://demo.playwright.dev/` ⚠️ the last segment without `/` is treated as a file |
| `https://demo.playwright.dev/todomvc/` | `'#/active'` | `https://demo.playwright.dev/todomvc/#/active` |

The golden rule: a `baseURL` with a path **always** ends with `/`, and in tests you use `./` or paths without a leading `/`.

### 2.2 The `waitUntil` option and the HTTP response

By default, `page.goto()` finishes at the `load` event (the page and its resources have loaded). You can choose a different moment with the `waitUntil` option:

| Value | When `goto()` finishes |
|---|---|
| `'load'` (default) | At the `load` event: the HTML, CSS, scripts and images have loaded. |
| `'domcontentloaded'` | When the HTML has been parsed and the DOM built, without waiting for images. |
| `'commit'` | As soon as the server has responded and the browser has started receiving the document. |
| `'networkidle'` | When there has been no network traffic for 500 ms. **Discouraged** by the official documentation: it is slow and unstable. |

`goto()` also returns the HTTP response of the document (`Response`), with status, headers and URL. For an error status (404, 500), `goto()` does **not** throw an exception: you decide what to check.

#### 🧪 E2E Example 2.2 – The document status and a fast navigation · 🟢 Live

**📋 Code 2.02** · 📄 `tests/s10/02-wait-until.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('The options of goto()', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
  });

  test('the server responds with 200 and sends an HTML document', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    expect(response?.headers()['content-type']).toContain('text/html');
  });

  test('navigation at domcontentloaded, followed by a web-first assertion', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // We don't wait for a "quiet network": we wait for exactly the state we need
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

::: info 🔍 Why `response?.status()` and not `response.status()`?
The type returned by `goto()` is `Response | null` (Session 7: union types). For navigations that change only the `#` fragment of the address, there is no new response and you get `null`. The `?.` operator (optional chaining) avoids the error in that case, and TypeScript won't let you forget it.
:::

::: tip ✍️ Practice exercise 2.2 · 📘 Self-study
Write a test that navigates to `/pagina-care-nu-exista.html` and checks that the server responds with an error status (at least 400). Run it. Did `goto()` throw any exception?
:::

**🗝️ Solution 2.2** *(try it yourself before reading)*

**📋 Code 2.03** · 📄 `tests/s10/02-status-eroare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('a non-existent page returns an error status', async ({ page }) => {
  const response = await page.goto('/pagina-care-nu-exista.html');
  expect(response?.status()).toBeGreaterThanOrEqual(400);
});
```

`goto()` does not throw an exception: the test passes, and the expected status on the course server is 404. If a server is configured to return `index.html` for any address (a "fallback" often used for single-page applications), you get 200 and the test fails. That is exactly what you need to find out from the development team before writing the assertion.

### 2.3 `page.reload()`: where did my data go?

`page.reload()` reloads the current document, exactly like the F5 key. In Task Tracker, the list is rebuilt from the GET to jsonplaceholder, and this API **does not save** the tasks sent via POST. So after a reload you see the 5 initial tasks again. The advantage for us: every learner can run tests in parallel on the same address without breaking anyone else's data.

#### 🧪 E2E Example 2.3 – The added task disappears after reload · 🟢 Live

**📋 Code 2.04** · 📄 `tests/s10/02-reload.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Reloading the page', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('after reload, the list returns to the 5 tasks from the server', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    await expect(rows).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('Task that disappears');
    await page.getByTestId('submit-task-btn').click();
    await expect(rows).toHaveCount(6);

    await page.reload();

    await expect(rows).toHaveCount(5);
    await expect(page.getByTestId('task-list')).not.toContainText('Task that disappears');
  });
});
```

::: tip ✍️ Practice exercise 2.3 · 🟢 Live
- In the same `describe`, add a test that adds **two** tasks, reloads the page and checks that the first row is again "delectus aut autem".
- After `reload()`, the Chaos pop-up may appear again. Is the handler registered in `beforeEach` still active? Why?
:::

**🗝️ Solution 2.3** *(try it yourself before reading)*

**📋 Code 2.05** · 📄 `tests/s10/02-reload.spec.ts (new test)`

```ts
  test('two added tasks disappear after reload', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    await expect(rows).toHaveCount(5);

    for (const name of ['First temporary', 'Second temporary']) {
      await page.getByTestId('input-task-name').fill(name);
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText(name);
    }
    await expect(rows).toHaveCount(7);

    await page.reload();

    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText('delectus aut autem');
  });
```

Yes, the handler stays active. `addLocatorHandler` is registered on the `page` object, which stays the same after `reload()`, `goto()` or `goBack()`. It is lost only when the page is closed, that is, at the end of the test.

### 2.4 `goBack()` and `goForward()`: the browser history · 📘 Self-study

Task Tracker has a single page, with no history. To practise the **Back** and **Forward** buttons we use the TodoMVC application (Suite B in the lab), which changes the filter through the `#` fragment of the address: `#/`, `#/active`, `#/completed`. Every click on a filter adds an entry to the history.

#### 🧪 E2E Example 2.4 – Back and Forward on the TodoMVC filters · 📘 Self-study

**📋 Code 2.06** · 📄 `tests/s10/02-istoric.spec.ts`

```ts
import { test, expect } from '@playwright/test';

// Only this file runs on TodoMVC. Watch out for the trailing / (see 2.1)
test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('the Back and Forward buttons change the displayed filter', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['Writing tests', 'Reading the documentation']) {
    await input.fill(text);
    await input.press('Enter');
  }
  await page.getByTestId('todo-item').first().getByRole('checkbox').check();
  const items = page.getByTestId('todo-item');

  await page.getByRole('link', { name: 'All' }).click();
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(items).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(items).toHaveCount(2);

  await page.goForward();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(items).toHaveCount(1);
});
```

::: tip ✍️ Practice exercise 2.4 · 📘 Self-study
Extend the scenario: after the **Active** filter, press **Completed**, then use `goBack()` twice. After each step, check the address and the number of items.
:::

**🗝️ Solution 2.4** *(try it yourself before reading)*

**📋 Code 2.07** · 📄 `tests/s10/02-istoric.spec.ts (new test)`

```ts
test('two steps back go through Active and reach All', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['Writing tests', 'Reading the documentation', 'Running in CI']) {
    await input.fill(text);
    await input.press('Enter');
  }
  await page.getByTestId('todo-item').first().getByRole('checkbox').check();
  const items = page.getByTestId('todo-item');

  await page.getByRole('link', { name: 'All' }).click();
  await page.getByRole('link', { name: 'Active' }).click();
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page).toHaveURL(/#\/completed$/);
  await expect(items).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(items).toHaveCount(2);

  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(items).toHaveCount(3);
});
```

### 2.5 `toHaveURL` and `toHaveTitle`: verifying the page

#### ❌ Don't do this (values read only once)

**📋 Code 2.08** · 📄 `❌ Fragment: assertions that don't retry`

```ts
expect(page.url()).toBe('https://tasktracker.qualiadept.eu/');   // absolute address, read once
expect(await page.title()).toBe('QA Task Tracker Pro');          // if the title changes after 100 ms, it fails
```

#### ✅ Do this (web-first assertions)

**📋 Code 2.09** · 📄 `✅ Fragment: assertions that retry for up to 5 seconds`

```ts
await expect(page).toHaveURL(/tasktracker\.qualiadept\.eu\/$/);
await expect(page).toHaveTitle('QA Task Tracker Pro');   // exact text
await expect(page).toHaveTitle(/Task Tracker/);          // regular expression: only a part
```

The regular-expression variant is more resilient to environment differences: the same test passes on the public address and on `http://localhost:3000`.

#### 🧪 E2E Example 2.5 – The right page, on any environment · 🟢 Live

**📋 Code 2.10** · 📄 `tests/s10/02-url-titlu.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
});

test('the main page has the correct title and header', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Task Tracker/);
  await expect(page.locator('#logo')).toHaveText('QA Task Tracker');
  await expect(page.locator('#network-status')).toHaveText('API Online');
});

test('a campaign link keeps its parameter', async ({ page }) => {
  await page.goto('/?utm_source=newsletter');
  await expect(page).toHaveURL(/utm_source=newsletter/);
  await expect(page).toHaveTitle('QA Task Tracker Pro');
});
```

::: tip ✍️ Practice exercise 2.5 · 🟢 Live
Rewrite with web-first assertions:
- `expect(page.url()).toContain('?sursa=email');`
- `expect(await page.title()).toContain('Tracker');`
- `expect(page.url()).toBe('https://tasktracker.qualiadept.eu/');`
:::

**🗝️ Solution 2.5** *(try it yourself before reading)*

**📋 Code 2.11** · 📄 `✅ Solution: the same checks, web-first`

```ts
await expect(page).toHaveURL(/\?sursa=email/);
await expect(page).toHaveTitle(/Tracker/);
await expect(page).toHaveURL(/\/$/);   // or with the baseURL fixture, as in 2.1
```

For the last variant, the `baseURL` fixture makes the assertion environment-independent, exactly as in Example 2.1.

### 2.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`goto()` does not fail on 404 or 500.** It throws an exception only if the navigation cannot happen at all: invalid address, server down (`net::ERR_CONNECTION_REFUSED`), invalid certificate or timeout.
- **Navigation only via `#` does not reload the page.** That is why `goto()` returns `null` in this case: there is no new document, so no new HTTP response either.
- **`page.goBack()` also returns a `Response | null`.** For an application that changes only the `#` fragment (like TodoMVC), the value is `null`.
- **Every test starts with an empty history.** A `goBack()` right at the start of the test has nowhere to go and returns `null`, without an error.
:::

### 2.7 📖 Applied Story: "The GPS with your home address"

::: info 📖 `baseURL` is the city set in the GPS. `goto()` is the address you type.
When the GPS knows the city, you no longer type "Romania, Bucharest, Street X", just "Street X". That is exactly what `baseURL` does. But be careful how you type: `/` means "the city centre", whatever neighbourhood you are in. `./` means "here, in my neighbourhood". If you live in the "todomvc" neighbourhood and type `/`, the GPS takes you to the centre, not home.

`reload()` is the "recalculate route" button, and `goBack()` is "go back to the previous intersection". `toHaveURL` is the moment you look at the street sign to confirm you have arrived where you needed to be.
:::

### 2.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"The tests pass locally, on `http://localhost:3000`. On the staging environment, `https://staging.firma.ro/app/`, they all fail immediately with 404, even though the application works in the browser. In the tests we use `page.goto('/dashboard')`. What happened?"
:::

**Your engineer's answer:** *"On staging, the application is published in a subfolder: `/app/`. `goto('/dashboard')` builds the address like a relative link, and the leading `/` goes up to the domain root: `https://staging.firma.ro/dashboard`, which doesn't exist. Locally we don't notice, because the application sits at the root. I fix it in two places: in the config, `baseURL` ends with `/` (`https://staging.firma.ro/app/`), and in the tests I write paths without a leading `/`: `page.goto('dashboard')` or `page.goto('./dashboard')`. I also add a `toHaveURL` assertion after navigation, so the error is obvious immediately, not three steps later."*

### 2.9 🤖 The Engineer's Mindset in the AI Era: "safe" navigation

::: warning 🛡️ QA vs. AI: `networkidle` everywhere and absolute addresses
**The trap:** AI-generated code often contains `await page.goto('https://site.ro/login')` followed by `await page.waitForLoadState('networkidle')` after every action. It looks "safe", but the absolute address ties the test to a single environment, and `networkidle` makes the test slow and unstable on applications that send periodic requests (analytics, chat, polling).

**How a QA engineer thinks:** Navigate relatively and wait for the **business state**, not the network: "the list has 5 rows", "the button is enabled". The web-first assertion is already a smart wait. When working with an AI, give it the rule explicitly: *"Use page.goto with paths relative to baseURL and do not use networkidle or waitForTimeout; wait with expect(locator) for the state you need."*

**Your market value:** A suite that runs identically on local, staging and production, changing only an environment variable, saves the team entire days of "works on my machine".
:::

### 2.10 Practical Exercises

**Exercise 1 – Navigation with full verification.** Write a test that opens `/?sursa=test`, checks the address, the title, the `#logo` header and that the spinner disappears.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 2.12** · 📄 `tests/s10/02-ex1-navigare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the page opened from a test link loads completely', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/?sursa=test');
  await expect(page).toHaveURL(/\?sursa=test$/);
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.locator('#logo')).toHaveText('QA Task Tracker');
  await expect(page.getByTestId('loading-spinner')).toBeHidden();
});
```

**Exercise 2 – A different `baseURL` for a single file.** Write a test that, with `test.use`, uses the TodoMVC `baseURL`, opens the application and checks that the title contains "TodoMVC".

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 2.13** · 📄 `tests/s10/02-ex2-todomvc-titlu.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('the TodoMVC application opens at the correct address', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page).toHaveURL(/\/todomvc\//);
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
});
```

**Exercise 3 – Code review on navigation.** Find at least 4 problems and rewrite the test.

**📋 Code 2.14** · 📄 `tests/s10/02-ex3.spec.ts (to refactor)`

```ts
import { test, expect } from '@playwright/test';

test('nav', async ({ page }) => {
  await page.goto('https://tasktracker.qualiadept.eu/');
  await page.waitForLoadState('networkidle');
  expect(page.url()).toBe('https://tasktracker.qualiadept.eu/');
  await page.reload();
  await page.waitForLoadState('networkidle');
  expect(await page.title()).toBe('QA Task Tracker Pro');
});
```

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

| # | Problem | Fix |
|---|---|---|
| 1 | The title `'nav'` | A behaviour-based title. |
| 2 | Absolute address in `goto()` | `page.goto('/')`, with `baseURL` from the config. |
| 3 | `networkidle` (twice) | Removed. We wait for the business state: 5 rows. |
| 4 | `expect(page.url()).toBe(...)` | `await expect(page).toHaveURL(...)` |
| 5 | `expect(await page.title())` | `await expect(page).toHaveTitle(...)` |
| 6 | No handling of the Chaos pop-up | `addLocatorHandler` before navigation. |

**📋 Code 2.15** · 📄 `tests/s10/02-ex3-refactorizat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the main page stays correct after reloading', async ({ page, baseURL }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  const rows = page.getByTestId('task-list').locator('.task-item');

  await page.goto('/');
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(rows).toHaveCount(5);

  await page.reload();
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(rows).toHaveCount(5);
});
```

---

## Chapter 3: Basic actions – text, buttons and the keyboard

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain the **actionability** checks that Playwright performs automatically before every action and read their error messages.
- Choose correctly between `fill()`, `pressSequentially()` and `clear()` for text fields.
- Simulate the keyboard with `press()`: Enter, Tab, combinations such as `ControlOrMeta+A`.
- Use `click()`, `dblclick()` and `hover()` and verify their visual effect with `toHaveClass` and `toHaveCSS`.
- Explain why `{ force: true }` and `waitForTimeout()` hide bugs and replace them with deterministic solutions.
:::

### 3.1 Actionability: what Playwright checks before a click

In Selenium, a click on a button that was still disabled "succeeded" without any effect, and the test failed three steps later with an error that was hard to understand. Playwright does the opposite: **before** every action it automatically checks, in a loop, whether the element is ready. If the checks do not pass within the allotted time, the action fails with a `TimeoutError` that tells you exactly which condition is missing.

![Figure 3.1 – The checks performed automatically before a click and the log messages when one of them does not pass](/images/sessions/premium/session-10/05_actionability-en.png)

*Figure 3.1 – The checks performed automatically before a click and the log messages when one of them does not pass*

| Action | Visible | Stable | Receives events | Enabled | Editable | Non-inert |
|---|---|---|---|---|---|---|
| `click()`, `dblclick()` | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| `check()`, `uncheck()`, `setChecked()` | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| `hover()` | ✅ | ✅ | ✅ | – | – | – |
| `fill()`, `clear()` | ✅ | – | – | ✅ | ✅ | ✅ |
| `selectOption()` | ✅ | – | – | ✅ | – | ✅ |
| `press()`, `pressSequentially()` | – | – | – | – | – | – |

- **Visible:** it has dimensions and does not have `visibility: hidden` (`display: none` means invisible).
- **Stable:** it is not moving (for example, the `popIn` animation of the Chaos pop-up has finished).
- **Receives events:** it is not covered by another element at the click point (an overlay).
- **Enabled:** it does not have the `disabled` attribute.
- **Non-inert:** it is not inside an area marked with the HTML `inert` attribute. This check was added to actions in Playwright 1.65.

#### 🧪 E2E Example 3.1 – The disabled button, from the robot's point of view · 🟢 Live

**📋 Code 3.01** · 📄 `tests/s10/03-actionability.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Actionability on the Salvează button', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('the click on the disabled button waits and then times out', async ({ page }) => {
    const saveButton = page.getByTestId('submit-task-btn');
    await expect(saveButton).toBeDisabled();
    // Demonstration: short timeout only for this click
    await expect(saveButton.click({ timeout: 2_000 })).rejects.toThrow(/Timeout 2000ms exceeded/);
  });

  test('the same click succeeds as soon as the button becomes enabled', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('The button became enabled');
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('The button became enabled');
  });
});
```

**📋 Code 3.02** · 📄 `Log of the first test (fragment of the error message)`

```text
locator.click: Timeout 2000ms exceeded.
Call log:
  - waiting for getByTestId('submit-task-btn')
    - locator resolved to <button disabled type="submit" id="submit-task-btn" …>Salvează</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not enabled
```

The exact wording of the log may vary between versions, but the idea stays the same: Playwright tells you **why** it could not act.

::: tip ✍️ Practice exercise 3.1 · 🟢 Live
The `trial: true` option performs all the actionability checks but does **not** actually press. Write a test that fills in the field, checks with `click({ trial: true })` that the button can be pressed and confirms that the list still has 5 rows.
:::

**🗝️ Solution 3.1** *(try it yourself before reading)*

**📋 Code 3.03** · 📄 `tests/s10/03-actionability.spec.ts (new test)`

```ts
  test('the enabled button passes the checks without submitting the form', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    await expect(rows).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('Just checking');
    await page.getByTestId('submit-task-btn').click({ trial: true });

    await expect(rows).toHaveCount(5);
    await expect(page.getByTestId('input-task-name')).toHaveValue('Just checking');
  });
```

`trial` is useful when you want to confirm that an element can be used without triggering its effect, for example a "Pay" button on a real environment.

### 3.2 `fill()` vs. `pressSequentially()`

- **`fill(text)`** clears the field and sets the whole text at once, then fires the `input` event. It is fast and it is the default choice for 95% of fields.
- **`pressSequentially(text, { delay })`** types letter by letter, with the `keydown`, `keypress`, `input` and `keyup` events for every character. You use it only when the application reacts to every key: autocomplete, character counters, masked fields (phone, card).

![Figure 3.2 – The events fired by fill() and by pressSequentially()](/images/sessions/premium/session-10/06_fill_vs_press-en.png)

*Figure 3.2 – The events fired by fill() and by pressSequentially()*

Task Tracker listens to the `input` event (Session 6, Step 4), so both methods enable the button.

#### 🧪 E2E Example 3.2 – Two ways of typing · 🟢 Live

**📋 Code 3.04** · 📄 `tests/s10/03-fill-press.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('fill and pressSequentially', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('fill writes the whole text and enables the button', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Written with fill');
    await expect(input).toHaveValue('Written with fill');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('pressSequentially types letter by letter', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.pressSequentially('Abc', { delay: 100 });   // 100 ms between keys
    await expect(input).toHaveValue('Abc');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('a second fill replaces the text', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('First version');
    await input.fill('Second version');
    await expect(input).toHaveValue('Second version');
  });
});
```

::: tip ✍️ Practice exercise 3.2 · 🟢 Live
Type "Test" with `pressSequentially`, then press `Backspace` 4 times with `press()`. Verify that the error message appears and the button becomes disabled.
:::

**🗝️ Solution 3.2** *(try it yourself before reading)*

**📋 Code 3.05** · 📄 `tests/s10/03-fill-press.spec.ts (new test)`

```ts
  test('deleting letter by letter shows the error', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.pressSequentially('Test');
    for (let i = 0; i < 4; i++) {
      await input.press('Backspace');
    }
    await expect(input).toHaveValue('');
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });
```

Every `Backspace` fires an `input` event, so the application revalidates after every key, exactly as it would for a human.

### 3.3 `clear()`: emptying the field

`clear()` empties the field and fires the `input` event, just like `fill('')`. Its name, however, clearly expresses the intent, so the test reads more easily.

#### 🧪 E2E Example 3.3 – Validating the emptied field · 🟢 Live

**📋 Code 3.06** · 📄 `tests/s10/03-clear.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Emptying the field', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('clear() shows the error and blocks saving', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Temporary text');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();

    await input.clear();

    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });
});
```

::: tip ✍️ Practice exercise 3.3 · 📘 Self-study
The application applies `trim()` to the name before the POST. Save the task `'   Task with spaces   '` and verify that the title of the last row is **exactly** `'Task with spaces'`. Careful: `toHaveText` normalises whitespace, so it cannot tell the difference. Which assertion do you use?
:::

**🗝️ Solution 3.3** *(try it yourself before reading)*

**📋 Code 3.07** · 📄 `tests/s10/03-clear.spec.ts (new test)`

```ts
  test('the spaces around the name are removed on save', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    await expect(rows).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('   Task with spaces   ');
    await page.getByTestId('submit-task-btn').click();

    const title = rows.last().locator('.task-title');
    await expect(title).toHaveJSProperty('textContent', 'Task with spaces');
  });
```

`toHaveJSProperty('textContent', …)` compares the exact value of the DOM property, spaces included. `toHaveText` and `toContainText` ignore multiple spaces and those at the edges, so that they do not fail because of HTML formatting.

### 3.4 `press()`: the keyboard

`press()` takes the name of a key (`Enter`, `Tab`, `Escape`, `Backspace`, `Delete`, `ArrowDown`, `F5`) or a combination with `+`: `Shift+Tab`, `Control+A`. The `ControlOrMeta` modifier becomes `Control` on Windows and Linux and `Meta` (⌘) on macOS, so the same test works on all systems. `locator.press()` first puts the focus on the element; `page.keyboard.press()` presses the key wherever the focus is at that moment.

#### 🧪 E2E Example 3.4 – The form used from the keyboard · 🟢 Live

**📋 Code 3.08** · 📄 `tests/s10/03-tastatura.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('The keyboard in the form', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('Enter in the field saves the task', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Saved with Enter');
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Saved with Enter');
  });

  test('ControlOrMeta+A and Delete empty the field', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Text to delete');
    await input.press('ControlOrMeta+a');
    await input.press('Delete');
    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toBeVisible();
  });

  test('Tab moves the focus from the field to the priority select', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'On WebKit, the Tab order for controls differs');
    await page.getByTestId('input-task-name').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('select-task-priority')).toBeFocused();
  });
});
```

::: info 🔍 Why do we skip the Tab test on WebKit?
Safari, like the default macOS setting, does not Tab through buttons and selects, only through text fields. The WebKit used by Playwright may keep this behaviour. It is not a bug in the application but a platform difference, so we document it with `test.skip` and its reason instead of hiding the test.
:::

::: tip ✍️ Practice exercise 3.4 · 🟢 Live
Save a task **using only the keyboard**: focus on the field, type the name, Tab to the Salvează button, then Enter. Skip the test on WebKit, with the reason written down.
:::

**🗝️ Solution 3.4** *(try it yourself before reading)*

**📋 Code 3.09** · 📄 `tests/s10/03-tastatura.spec.ts (new test)`

```ts
  test('a task can be saved from the keyboard only', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'On WebKit, the Tab order for controls differs');
    await page.getByTestId('input-task-name').focus();
    await page.keyboard.type('Keyboard only');
    await page.keyboard.press('Tab');                 // select-task-priority
    await page.keyboard.press('Tab');                 // submit-task-btn
    await expect(page.getByTestId('submit-task-btn')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Keyboard only');
  });
```

The Tab order follows the order in the HTML: the field, the select (new in v1.1), the button. The `toBeFocused()` assertion before Enter makes the test easy to debug if the order changes. It is also a small accessibility test: a user without a mouse can use the form.

### 3.5 `click()`, `dblclick()` and `hover()`

- **`click()`** has useful options: `button: 'right'` (right click), `modifiers: ['Shift']`, `position: { x, y }`, `clickCount`, `trial`, `timeout`.
- **`dblclick()`** sends two clicks and then the `dblclick` event. Careful: the application **also** sees the two clicks.
- **`hover()`** moves the mouse over the element. You use it for menus that appear on hover and for `:hover` styles (Session 2).

In the example below we test `:hover` styles, so we do not want the Chaos pop-up to appear over the mouse in the middle of the test. We use the technique from the S9 lab (A6): we control the page clock, force the pop-up to appear before the test and verify that the handler closed it.

#### 🧪 E2E Example 3.5 – Click, double-click and hover · 🟢 Live

**📋 Code 3.10** · 📄 `tests/s10/03-click-hover.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('click, dblclick and hover', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();             // the page time is controlled by the test
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    await page.clock.fastForward(6_000);    // the Chaos pop-up appears now, not in the middle of the test
    await expect(page.getByTestId('promo-overlay')).toHaveCount(0);   // the handler closed it
  });

  test('click on the title marks the task as completed', async ({ page }) => {
    const title = page.locator('.task-title').first();
    await title.click();
    await expect(title).toHaveClass(/completed/);
    await expect(title).toHaveCSS('text-decoration-line', 'line-through');
  });

  test('double-click on the title toggles the state twice', async ({ page }) => {
    const title = page.locator('.task-title').first();
    await title.dblclick();                 // click + click = completed, then not completed
    await expect(title).not.toHaveClass(/completed/);
  });

  test('hover on the enabled Salvează button changes the colour', async ({ page }) => {
    const saveButton = page.getByTestId('submit-task-btn');
    await page.getByTestId('input-task-name').fill('Hover');
    await expect(saveButton).toHaveCSS('background-color', 'rgb(52, 152, 219)');   // #3498db
    await saveButton.hover();
    await expect(saveButton).toHaveCSS('background-color', 'rgb(41, 128, 185)');   // #2980b9
  });
});
```

::: tip ✍️ Practice exercise 3.5 · 🟢 Live
In `style.css`, the Șterge button has the hover colour `#c0392b` (`rgb(192, 57, 43)`). Write the test "hover on Șterge shows dark red" for the first row. Run it. What do you notice? Where is the problem: in the test or in the application?
:::

**🗝️ Solution 3.5** *(try it yourself before reading)*

**📋 Code 3.11** · 📄 `tests/s10/03-click-hover.spec.ts (new test)`

```ts
  test('hover on Șterge shows dark red', async ({ page }) => {
    test.fail();   // Bug TT-58: on hover, the Șterge button turns blue
    const deleteButton = page.getByTestId('delete-btn-1');
    await expect(deleteButton).toHaveCSS('background-color', 'rgb(231, 76, 60)');      // #e74c3c
    await deleteButton.hover();
    await expect(deleteButton).toHaveCSS('background-color', 'rgb(192, 57, 43)');      // #c0392b
  });
```

Without `test.fail()`, the test fails: on hover the colour received is `rgb(41, 128, 185)`, that is, the blue of the regular buttons. **You have found a real CSS bug**, not a test mistake. The cause is specificity (Session 2): `button:hover:not(:disabled)` has specificity (0,2,1), while `.btn-delete:hover` has (0,2,0), so the general rule wins. The fix in the application: `.btn-delete:hover:not(:disabled) { background-color: #c0392b; }`.

What do we do with the test until the fix? We keep it, marked with `test.fail()` and with the bug number. The report shows it as "expected to fail". On the day the developer fixes the CSS, the test passes, and Playwright reports it as an unexpected failure, to remind you to remove the marker.

### 3.6 No `{ force: true }` and no `waitForTimeout()`

#### ❌ Don't do this (the test "works" by force)

**📋 Code 3.12** · 📄 `❌ Fragment: solutions that hide the problem`

```ts
await page.waitForTimeout(6000);                            // "I wait for the pop-up to appear"
await page.getByTestId('close-promo-btn').click();          // fails if it appeared after 6.1 s
await page.getByTestId('submit-task-btn').click({ force: true }); // skips the checks
```

- `waitForTimeout(6000)` adds 6 seconds to every test and still guarantees nothing: on a slow computer, the pop-up appears later.
- `{ force: true }` skips the actionability checks. On a disabled button, the click has no effect, and the test fails later with an error that no longer has anything to do with the cause. On a button covered by an overlay, it hides exactly the bug that a user would experience.

#### ✅ Do this (every problem solved at its root)

| The real problem | The deterministic solution |
|---|---|
| A pop-up appears at a random moment | `page.addLocatorHandler(...)` |
| The button is disabled until you fill in the field | You fill in the field; the click waits for the button to be enabled on its own |
| The data comes over the network | `await expect(locator).toHaveCount(5)` |
| You want to control a `setTimeout` in the application | `page.clock.install()` + `page.clock.fastForward()` |

#### 🧪 E2E Example 3.6 – The same flow, without force and without pauses · 🟢 Live

**📋 Code 3.13** · 📄 `tests/s10/03-fara-force.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the save flow succeeds without force and without a hard wait', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('No shortcuts');
  await page.getByTestId('submit-task-btn').click();   // waits on its own for it to be enabled

  await expect(page.getByTestId('task-list')).toContainText('No shortcuts');
});
```

::: tip ✍️ Practice exercise 3.6 · 🟢 Live
The code below was submitted by a colleague in a Pull Request. Find at least 5 problems and rewrite the test.
:::

**📋 Code 3.14** · 📄 `❌ Code to refactor (Pull Request)`

```ts
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://tasktracker.qualiadept.eu/');
  await page.waitForTimeout(5000);
  await page.getByTestId('input-task-name').click();
  await page.getByTestId('input-task-name').pressSequentially('Task PR');
  await page.getByTestId('submit-task-btn').click({ force: true });
  expect(await page.getByTestId('task-list').isVisible()).toBe(true);
});
```

**🗝️ Solution 3.6** *(try it yourself before reading)*

| # | Problem | Correction |
|---|---|---|
| 1 | The title `'test'` | A behaviour-based title. |
| 2 | Absolute address | `page.goto('/')`. |
| 3 | `waitForTimeout(5000)` | A handler for the pop-up + waiting for the 5 rows. |
| 4 | Useless click before typing | Removed: `fill()` sets the focus on its own. |
| 5 | `pressSequentially` without a reason | `fill()`: the application does not need individual keys. |
| 6 | `{ force: true }` | Removed. |
| 7 | `expect(await …isVisible())` | It does not retry and does not check the business result. A web-first assertion on the content. |

**📋 Code 3.15** · 📄 `tests/s10/03-ex-pr-refactorizat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the task submitted from the form appears in the list', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('Task PR');
  await page.getByTestId('submit-task-btn').click();

  await expect(page.getByTestId('task-list')).toContainText('Task PR');
  await expect(page.getByTestId('input-task-name')).toHaveValue('');
});
```

### 3.7 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`press()` and `pressSequentially()` do not perform actionability checks.** They only put the focus on the element and send the keys. That is why, before an important `press('Enter')`, it is a good idea to check the state with an assertion (`toBeEnabled`, `toBeFocused`).
- **`fill()` does not check whether the element "receives events".** That is why, in the S9 lab (A6), `fill()` worked even under the Chaos pop-up, while `click()` did not.
- **A click has coordinates.** Playwright clicks in the centre of the element. If another element is there (an overlay, a cookie banner), the error tells you exactly which element *"intercepts pointer events"*.
- **Since Playwright 1.65, actions wait for the element not to be `inert`.** Modern applications mark the rest of the page with `inert` while a dialog is open, and Playwright now respects this rule.
:::

### 3.8 📖 Applied Story: "The attentive waiter"

::: info 📖 A good waiter does not put the plate on the table until the table is free.
He checks whether **the table exists** (the element is attached), whether **he can see it** (visible), whether **it is not wobbling** (stable), whether **nobody is in the way** (receives events) and whether **the customer is at the table** (enabled). Only then does he put the plate down. That is actionability.

`{ force: true }` is the waiter who throws the plate over the shoulder of whoever is in the way. Sometimes it lands on the table. Most of the time, it does not. `waitForTimeout(5000)` is the waiter who stands in the kitchen for 5 minutes "just to be sure", even though the table was free after 10 seconds.
:::

### 3.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"The test fails intermittently with «element intercepts pointer events». A colleague proposes `{ force: true }` to make it stable. Do you agree?"
:::

**Your engineer's answer:** *"No. The message says that another element covers the target exactly at the moment of the click: an overlay, a banner or a spinner. A real user would have the same problem, so `force` would hide real behaviour and, sometimes, a bug. First I open the trace and see which element intercepts the click. If it is a pop-up that appears randomly and is part of the product, I handle it with `page.addLocatorHandler`. If it is a spinner, I wait for it to disappear with `toBeHidden()`. If the overlay should not be there, I open a bug. `force` remains only for rare, documented cases, for example an element intentionally hidden under a styled label."*

### 3.10 🤖 The Engineer's Mindset in the AI Era: the "fix" suggested by the assistant

::: warning 🛡️ QA vs. AI: "Add `{ force: true }` and a `waitForTimeout(2000)`"
**The trap:** When you paste an actionability error into the chat, the most frequent answer is: *"Try `{ force: true }` or add a 2-second pause."* The test turns green, and the real problem (the overlay, the disabled state) remains undiscovered.

**How a QA engineer thinks:** Give the AI **the complete actionability log**, not just the last line, and ask about the cause, not about a workaround: *"This is the Playwright call log. Which actionability condition is not met and which application state causes it? Do not propose force or waitForTimeout."*

**Your market value:** An engineer who reads the actionability log and finds the cause in 5 minutes is worth more than one who makes any test green in 30 seconds.
:::

### 3.11 Practical Exercises

**Exercise 1 – Boundary validation.** For each value in the list `['', ' ', 'a', '  a  ']`, write a test generated in a `for...of` loop that checks whether the Salvează button is enabled or not.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 3.16** · 📄 `tests/s10/03-ex1-limite.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const testCases = [
  { value: '', enabled: false },
  { value: ' ', enabled: false },
  { value: 'a', enabled: true },
  { value: '  a  ', enabled: true },
];

test.describe('Boundary validation of the name', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  for (const { value, enabled } of testCases) {
    test(`the value "${value}" makes the button ${enabled ? 'enabled' : 'disabled'}`, async ({ page }) => {
      await page.getByTestId('input-task-name').fill('x');      // we start from a state with text
      await page.getByTestId('input-task-name').fill(value);
      const saveButton = page.getByTestId('submit-task-btn');
      if (enabled) {
        await expect(saveButton).toBeEnabled();
      } else {
        await expect(saveButton).toBeDisabled();
      }
    });
  }
});
```

The first `fill('x')` starts every case from the same state, a field with text. This way, the tested value produces a real change of the field, exactly as when a user deletes or replaces the text.

**Exercise 2 – Three tasks with Enter.** Add three tasks using only Enter and verify the total number of rows and the texts of rows 6, 7 and 8.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 3.17** · 📄 `tests/s10/03-ex2-enter.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('three tasks saved with Enter appear in order', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByTestId('task-list').locator('.task-item');
  await expect(rows).toHaveCount(5);

  const names = ['One', 'Two', 'Three'];
  const input = page.getByTestId('input-task-name');
  for (const n of names) {
    await input.fill(n);
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText(n);
  }

  await expect(rows).toHaveCount(8);
  await expect(rows.nth(5)).toContainText('One');
  await expect(rows.nth(6)).toContainText('Two');
  await expect(rows.nth(7)).toContainText('Three');
});
```

The assertion in the loop is important: we wait for each task to appear before submitting the next one. Without it, two POSTs can be in flight at the same time and can finish in a different order than they were sent, and the `nth()` assertions become unstable.

**Exercise 3 – Deletion and the new order.** Delete the task with id 2 and verify: its button no longer exists in the DOM, the list has 4 rows, and the second row is now "fugiat veniam minus".

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 3.18** · 📄 `tests/s10/03-ex3-stergere.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('after deleting task 2, the rows are reordered', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByTestId('task-list').locator('.task-item');
  await expect(rows).toHaveCount(5);

  await page.getByTestId('delete-btn-2').click();

  await expect(page.getByTestId('delete-btn-2')).not.toBeAttached();
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText('fugiat veniam minus');
});
```

`not.toBeAttached()` confirms that the element has been **removed** from the DOM, not just hidden. Between the click and the removal, the button shows "Se șterge..."; the assertion waits for the server's response.

---

## Chapter 4: Checkbox and select – `check`, `uncheck`, `setChecked`, `selectOption`

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Describe the new elements in Task Tracker v1.1 (the priority select and the completion checkbox) and their `data-testid` contract.
- Check and uncheck a checkbox with `check()`, `uncheck()` and `setChecked()` and verify its state with `toBeChecked()`.
- Explain why `check()` is safer than `click()` on a checkbox.
- Choose an option from a `<select>` by value, label or index with `selectOption()` and verify the result with `toHaveValue()`.
- Apply the same actions on public practice applications (TodoMVC, SauceDemo).
:::

### 4.1 What Task Tracker v1.1 brings

In Session 7 you defined the `TaskItem` model in TypeScript, with the priority `'low' | 'medium' | 'high'`. Version 1.1 of the application brings this field into the interface and adds a completion checkbox on every row. What you tested in S9 works the same way: clicking the title still toggles the `.completed` class, and the checkbox stays in sync with it.

**📋 Code 4.01** · 📄 `index.html (v1.1, form fragment)`

```html
<div class="input-group">
    <input type="text" id="task-name" placeholder="ex: Testare validare login..." data-testid="input-task-name">
    <!-- v1.1: the task priority (the TaskItem model from S7) -->
    <select id="task-priority" data-testid="select-task-priority" aria-label="Prioritate">
        <option value="low">Scăzută</option>
        <option value="medium" selected>Medie</option>
        <option value="high">Ridicată</option>
    </select>
    <button type="submit" id="submit-task-btn" data-testid="submit-task-btn" disabled>Salvează</button>
</div>
```

**📋 Code 4.02** · 📄 `A row in the list (v1.1, generated by app.js)`

```html
<li class="task-item" data-priority="medium">
    <div class="task-main">
        <input type="checkbox" class="task-check" data-testid="checkbox-task-1" aria-label="Finalizat: delectus aut autem">
        <span class="task-title">delectus aut autem</span>
        <span class="priority-badge priority-medium" data-testid="priority-1">Medie</span>
    </div><button class="btn-delete" data-testid="delete-btn-1">Șterge</button>
</li>
```

| Test hook | Behavior |
|---|---|
| `select-task-priority` | Values `low`, `medium`, `high`; labels “Scăzută”, “Medie”, “Ridicată”. Default `medium`. Resets to `medium` after saving. |
| `checkbox-task-${id}` | Unchecked on load. Checking it adds `.completed` to the title, unchecking removes it. Clicking the title also updates the checkbox. |
| `priority-${id}` | The row's priority label. The row also has the `data-priority` attribute. |
| `body[data-app-version]` | `1.1`, for checking the environment (Example 1.2). |

The 5 initial tasks have the priority `medium` and the ids 1–5. Added tasks get an id generated from `Date.now()`, so you cannot know it in advance: you find them through their row (`rows.last()`).

### 4.2 `check()`, `uncheck()` and `setChecked()`

- **`check()`** checks the checkbox. If it was already checked, it does nothing. After the click, it verifies that the element **actually became** checked; if not, it throws an error.
- **`uncheck()`** does the opposite.
- **`setChecked(state)`** receives the desired state as a parameter (`true` / `false`). Useful when the state comes from a variable or from a data set.
- **`toBeChecked()`**, **`not.toBeChecked()`** and **`toBeChecked({ checked: false })`** are the web-first assertions for the state.

#### 🧪 E2E Example 4.2 – The completion checkbox · 🟢 Live

**📋 Code 4.03** · 📄 `tests/s10/04-check.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('The completion checkbox (v1.1)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('check() checks the task and marks it as completed', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-1');
    const title = page.locator('.task-title', { hasText: 'delectus aut autem' });
    await expect(checkbox).not.toBeChecked();

    await checkbox.check();

    await expect(checkbox).toBeChecked();
    await expect(title).toHaveClass(/completed/);
  });

  test('uncheck() cancels the completion', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-1');
    await checkbox.check();
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
    await expect(page.locator('.task-title').first()).not.toHaveClass(/completed/);
  });

  test('setChecked() receives the desired state as a parameter', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-2');
    for (const state of [true, false, true]) {
      await checkbox.setChecked(state);
      await expect(checkbox).toBeChecked({ checked: state });
    }
  });
});
```

::: tip ✍️ Practice exercise 4.2 · 🟢 Live
Verify the synchronization in the opposite direction: a click on the **title** of task 3 must check the `checkbox-task-3` checkbox, and a second click must uncheck it.
:::

**🗝️ Solution 4.2** *(try it yourself before reading)*

**📋 Code 4.04** · 📄 `tests/s10/04-check.spec.ts (new test)`

```ts
  test('clicking the title synchronizes the checkbox', async ({ page }) => {
    const title = page.locator('.task-title', { hasText: 'fugiat veniam minus' });
    const checkbox = page.getByTestId('checkbox-task-3');

    await title.click();
    await expect(title).toHaveClass(/completed/);
    await expect(checkbox).toBeChecked();

    await title.click();
    await expect(title).not.toHaveClass(/completed/);
    await expect(checkbox).not.toBeChecked();
  });
```

The test verifies **both** sides of the same state: the CSS class (what the user sees) and the checkbox (the control). A synchronization bug between them is exactly the kind of bug a rushed manual test misses.

### 4.3 Why `check()` and not `click()`

`click()` on a checkbox **toggles** the state: if it was checked, it unchecks it. `check()` expresses the **intent** (“I want it to be checked”) and verifies the result. The difference matters when the starting state is not the one you assume: data left over from another test, a saved preference or a bug.

![Figure 4.1 – check() always leads to the “checked” state, click() toggles the state](/images/sessions/premium/session-10/07_check_vs_click-en.png)

*Figure 4.1 – check() always leads to the “checked” state, click() toggles the state*

#### 🧪 E2E Example 4.3 – The same gesture, twice · 🟢 Live

**📋 Code 4.05** · 📄 `tests/s10/04-check-vs-click.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('check() vs. click() on a checkbox', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
  });

  test('check() twice leaves the task checked', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-1');
    await checkbox.check();
    await checkbox.check();          // already checked: does nothing
    await expect(checkbox).toBeChecked();
  });

  test('click() twice unchecks it', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-1');
    await checkbox.click();
    await checkbox.click();          // the second toggle
    await expect(checkbox).not.toBeChecked();
  });
});
```

::: tip ✍️ Practice exercise 4.3 · 🟢 Live
In the Arrange step, task 4 is already marked as completed (a click on its title, “et porro tempora”). Write the test “the user marks task 4 as completed” once with `click()` on the checkbox and once with `check()`. Which variant fails, and why?
:::

**🗝️ Solution 4.3** *(try it yourself before reading)*

**📋 Code 4.06** · 📄 `tests/s10/04-check-vs-click.spec.ts (new tests)`

```ts
  test('with click(): the state is inverted and the test fails', async ({ page }) => {
    test.fail();   // demonstration: expected behavior of the wrong test
    await page.locator('.task-title', { hasText: 'et porro tempora' }).click();   // Arrange
    await page.getByTestId('checkbox-task-4').click();
    await expect(page.getByTestId('checkbox-task-4')).toBeChecked();
  });

  test('with check(): the intent is respected', async ({ page }) => {
    await page.locator('.task-title', { hasText: 'et porro tempora' }).click();   // Arrange
    await page.getByTestId('checkbox-task-4').check();
    await expect(page.getByTestId('checkbox-task-4')).toBeChecked();
  });
```

The `click()` variant fails: the task was already checked, and the click unchecked it. `check()` sees that the task is already checked and does nothing. The `test.fail()` marker keeps the demonstration green in the report.

### 4.4 `selectOption()`: choosing an option

`selectOption()` chooses one or more options from a native `<select>` and fires the `input` and `change` events. It accepts several forms:

| Call | What it chooses |
|---|---|
| `selectOption('high')` | The option with `value="high"` or with the label “high”. |
| `selectOption({ value: 'high' })` | Strictly by the `value` attribute. |
| `selectOption({ label: 'Ridicată' })` | Strictly by the displayed text. |
| `selectOption({ index: 0 })` | By position (the first option has index 0). |
| `selectOption(['a', 'b'])` | Several values, only for `<select multiple>`. |

The method returns the list of selected values, for example `['high']`. To verify, you use `toHaveValue()` (one value) or `toHaveValues()` (multiple select).

#### 🧪 E2E Example 4.4 – The priority select · 🟢 Live

**📋 Code 4.07** · 📄 `tests/s10/04-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('The priority select (v1.1)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('the default priority is Medie', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await expect(select).toHaveValue('medium');
    await expect(select.locator('option:checked')).toHaveText('Medie');
  });

  test('selectOption accepts a value, a label or an index', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await select.selectOption('high');
    await expect(select).toHaveValue('high');
    await select.selectOption({ label: 'Scăzută' });
    await expect(select).toHaveValue('low');
    await select.selectOption({ index: 1 });
    await expect(select).toHaveValue('medium');
  });

  test('the new task gets the chosen priority', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await page.getByTestId('input-task-name').fill('Critical bug in production');
    await select.selectOption('high');
    await page.getByTestId('submit-task-btn').click();

    const lastRow = page.getByTestId('task-list').locator('.task-item').last();
    await expect(lastRow).toContainText('Critical bug in production');
    await expect(lastRow).toHaveAttribute('data-priority', 'high');
    await expect(lastRow.locator('.priority-badge')).toHaveText('Ridicată');
    await expect(select).toHaveValue('medium');     // the form resets to the default value
  });
});
```

::: tip ✍️ Practice exercise 4.4 · 🟢 Live
Create three tasks, one for each priority, using an array of `{ value, label }` objects and a loop. After each save, verify the new row: the text, the `data-priority` attribute and the displayed label.
:::

**🗝️ Solution 4.4** *(try it yourself before reading)*

**📋 Code 4.08** · 📄 `tests/s10/04-select.spec.ts (new test)`

```ts
  test('each priority is displayed correctly on the new row', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    const testCases = [
      { value: 'low', label: 'Scăzută' },
      { value: 'medium', label: 'Medie' },
      { value: 'high', label: 'Ridicată' },
    ];

    for (const [i, testCase] of testCases.entries()) {
      await page.getByTestId('input-task-name').fill(`Task ${testCase.label}`);
      await page.getByTestId('select-task-priority').selectOption(testCase.value);
      await page.getByTestId('submit-task-btn').click();
      await expect(rows).toHaveCount(6 + i);

      const row = rows.nth(5 + i);
      await expect(row).toContainText(`Task ${testCase.label}`);
      await expect(row).toHaveAttribute('data-priority', testCase.value);
      await expect(row.locator('.priority-badge')).toHaveText(testCase.label);
    }
  });
```

`entries()` (Session 3) returns `[index, element]` pairs, so we know exactly which new row we are verifying. The `toHaveCount(6 + i)` assertion waits for each POST to finish before the next one.

### 4.5 The same actions on public applications · 📘 Self-study

#### 🧪 E2E Example 4.5a – TodoMVC: “Mark all as complete” · 📘 Self-study

**📋 Code 4.09** · 📄 `tests/s10/04-todomvc-toggle-all.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('checking “Mark all as complete” completes all items', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['One', 'Two', 'Three']) {
    await input.fill(text);
    await input.press('Enter');
  }

  const toggleAll = page.getByLabel('Mark all as complete');
  await toggleAll.check();
  await expect(page.getByTestId('todo-item')).toHaveClass(['completed', 'completed', 'completed']);

  await toggleAll.uncheck();
  await expect(page.getByTestId('todo-item')).toHaveClass(['', '', '']);
});
```

Here `toHaveClass` receives an array: one value for each element found by the locator, in order.

#### 🧪 E2E Example 4.5b – SauceDemo: sorting the products · 📘 Self-study

SauceDemo uses the `data-test` attribute, not `data-testid`. We change it only for this file, as in Session 9 (8.5).

**📋 Code 4.10** · 📄 `tests/s10/04-saucedemo-sortare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://www.saucedemo.com', testIdAttribute: 'data-test' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

test('sorting by price ascending puts the cheapest product first', async ({ page }) => {
  const sortSelect = page.getByTestId('product-sort-container');
  await sortSelect.selectOption('lohi');
  await expect(sortSelect).toHaveValue('lohi');
  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');
});

test('sorting by name Z–A, chosen by label', async ({ page }) => {
  await page.getByTestId('product-sort-container').selectOption({ label: 'Name (Z to A)' });
  await expect(page.getByTestId('inventory-item-name').first())
    .toHaveText('Test.allTheThings() T-Shirt (Red)');
});
```

::: warning ⚠️ Public sites can change
TodoMVC and SauceDemo are maintained by other teams. Texts, prices or attributes can change without notice, so these tests do not go into the team's CI. If a test fails, check the site in the browser first.
:::

::: tip ✍️ Practice exercise 4.5 · 📘 Self-study
On SauceDemo, sort by price descending and verify the price of the first product and the value of the select.
:::

**🗝️ Solution 4.5** *(try it yourself before reading)*

**📋 Code 4.11** · 📄 `tests/s10/04-saucedemo-sortare.spec.ts (new test)`

```ts
test('sorting by price descending puts the most expensive product first', async ({ page }) => {
  const sortSelect = page.getByTestId('product-sort-container');
  await sortSelect.selectOption({ label: 'Price (high to low)' });
  await expect(sortSelect).toHaveValue('hilo');
  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$49.99');
});
```

### 4.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`selectOption('Ridicată')` also works with the label.** A plain string matches either the `value` or the option text. The `{ value }` and `{ label }` forms are useful when you want to be strict.
- **`selectOption()` waits for the options.** If the list of options is loaded from the server, the method waits until the requested option appears. If it never appears, it fails with a timeout.
- **`check()` also works on radio buttons.** `uncheck()` on a radio throws an error: a radio cannot be unchecked, you can only choose another one from the same group.
- **“Pretty” checkboxes are often hidden.** Many UI libraries hide the `<input type="checkbox">` and draw a square with CSS. In Session 11 we will see how to find them correctly with `getByLabel` and `getByRole`, without resorting to `{ force: true }`.
:::

### 4.7 📖 Applied Story: “The light switch and the light sensor”

::: info 📖 `click()` is the light switch. `check()` is the “turn the light on” command.
If you walk into a room where you cannot see the bulb and you press the switch, you don't know what you did: maybe you turned the light on, maybe you turned it off. That is `click()` on a checkbox. A smart home receives a different command: “I want the light on”. If it is already on, it does nothing; if it does not turn on, it sends you an alert. That is `check()`.

`selectOption()` is the remote control with numbered buttons: you don't go through all the channels with the arrow key, you choose channel 5 directly (`index`), “Sports” (`label`) or the channel code (`value`).
:::

### 4.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
“What is the difference between `locator.click()` and `locator.check()` on a checkbox? When would you use `setChecked()`?”
:::

**Your engineer's answer:** *“`click()` simulates a gesture and toggles the state, regardless of the initial state. `check()` expresses an outcome: if the checkbox is already checked, it does nothing; otherwise it clicks and then verifies that the element became checked, so it also catches the case where the application does not react. In tests I use `check()` and `uncheck()` because they are idempotent: the same step gives the same result, whatever the starting state. I use `setChecked(state)` when the state comes from data, for example in a data-driven test that receives a user's preferences from JSON (`true` / `false`). I keep `click()` on a checkbox only when I am testing the toggle behavior itself.”*

### 4.9 🤖 The Engineer's Mindset in the AI Era: old APIs, the label used as a value

::: warning 🛡️ QA vs. AI: `page.selectOption('#task-priority', 'High')`
**The trap:** Many AI assistants learned from old code and generate the selector-based methods on `page` (`page.click('#id')`, `page.check(...)`, `page.selectOption('#id', ...)`), which the current documentation discourages in favor of locators. They also frequently mix up the value and the label: `'High'` instead of `'high'` or `'Ridicată'`.

**How a QA engineer thinks:** They use locators (`page.getByTestId(...)`) and check in the DOM, with Pick Locator (Chapter 5) or with DevTools, what `value` and what label each option has. They give the AI the real HTML fragment of the select and ask explicitly: *“Use locators and selectOption with { value } or { label } according to the HTML below.”*

**Your market value:** Your code follows the API recommended by the documentation of the version you use, not the one from five years ago. In a code review, this is visible immediately.
:::

### 4.10 Practical Exercises

**Exercise 1 – Three forms, the same result.** Write a test that chooses the “Ridicată” priority three times, in three different forms (a plain string with the label, `{ value }`, `{ index }`), going back to “Medie” in between, and verifies `toHaveValue('high')` each time.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 4.12** · 📄 `tests/s10/04-ex1-forme-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the Ridicată priority can be chosen in three forms', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const select = page.getByTestId('select-task-priority');

  for (const option of ['Ridicată', { value: 'high' }, { index: 2 }]) {
    await select.selectOption('medium');
    await select.selectOption(option);
    await expect(select).toHaveValue('high');
  }
});
```

TypeScript accepts the mixed array, because `selectOption` accepts both strings and objects of type `{ value?, label?, index? }`.

**Exercise 2 – The checkbox of a new task.** Add the task “I check what I added”, then check its checkbox without knowing its id and verify the `completed` class.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 4.13** · 📄 `tests/s10/04-ex2-checkbox-nou.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the checkbox of a new task works like the initial ones', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByTestId('task-list').locator('.task-item');
  await expect(rows).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('I check what I added');
  await page.getByTestId('submit-task-btn').click();

  const newRow = rows.last();
  await expect(newRow).toContainText('I check what I added');
  await newRow.locator('.task-check').check();
  await expect(newRow.locator('.task-check')).toBeChecked();
  await expect(newRow.locator('.task-title')).toHaveClass(/completed/);
});
```

We looked for the checkbox **inside the row** (`newRow.locator(...)`), not in the whole page. In Session 11 we will do the same thing more elegantly, with `filter({ hasText })` and `getByRole('checkbox')`.

**Exercise 3 – The complete lifecycle.** In a single test: you add a task with high priority, check it, uncheck it and delete it. After deletion, the list has 5 rows again.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 4.14** · 📄 `tests/s10/04-ex3-ciclu-complet.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('an urgent task is created, completed, reopened and deleted', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByTestId('task-list').locator('.task-item');
  await expect(rows).toHaveCount(5);

  await test.step('I create the urgent task', async () => {
    await page.getByTestId('input-task-name').fill('Full cycle');
    await page.getByTestId('select-task-priority').selectOption('high');
    await page.getByTestId('submit-task-btn').click();
    await expect(rows.last()).toHaveAttribute('data-priority', 'high');
  });

  const checkbox = rows.last().locator('.task-check');
  await test.step('I complete it and reopen it', async () => {
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  await test.step('I delete it', async () => {
    await rows.last().getByRole('button', { name: 'Șterge' }).click();
    await expect(rows).toHaveCount(5);
    await expect(page.getByTestId('task-list')).not.toContainText('Full cycle');
  });
});
```

---

## Chapter 5: Playwright Inspector – step-by-step debugging

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Start the Inspector for all tests, for a single test (by line or title) and on a specific browser.
- Run a test step by step, read the actionability log and identify the step that blocks the test.
- Find and edit a locator live with **Pick Locator**.
- Use `page.pause()` as a stopping point and apply the **Inspector Hygiene Policy**: no debug pauses in submitted code.
- Debug a test from VS Code, with breakpoints and the Show browser option.
:::

### 5.1 What Playwright Inspector is

In Session 9 you saw the Inspector as Codegen's "second window". Its main role, however, is **debugging**: you run an existing test, stop at any action, see the element highlighted in the browser and read exactly what Playwright checked before the action.

![Figure 5.1 – The Inspector during a debugging session (illustrative): the control bar, the code with the current line, the Pick Locator field and the action log](/images/sessions/premium/session-10/08_inspector_anatomie-en.png)

*Figure 5.1 – The Inspector during a debugging session (illustrative): the control bar, the code with the current line, the Pick Locator field and the action log*

| Area | What it shows you |
|---|---|
| Control bar | **Resume** (continues until the next pause), **Step over** (runs a single action), **Pick locator**. |
| Test code | The current line is highlighted; its element is highlighted in the browser too. |
| Locator field | The locator of the current action. You can edit it: matching elements are highlighted live. |
| Log | The action's actionability checks: whether the locator found the element, whether it is visible, enabled, stable, whether it was scrolled into view. A blocked action shows up as "waiting". |

### 5.2 Starting the Inspector

| Command | What it debugs |
|---|---|
| `npx playwright test --debug` | All tests, one by one, on all projects |
| `npx playwright test tests/s10/04-select.spec.ts --debug` | All tests in a file |
| `npx playwright test tests/s10/04-select.spec.ts:20 --debug` | The test starting on line 20 |
| `npx playwright test -g "default priority" --debug` | The tests whose title contains the text |
| `npx playwright test --project=chromium --debug` | Only on Chromium (recommended: otherwise one browser opens for each project) |

With `--debug`, Playwright starts the browser with a visible window, runs the tests one at a time and sets the test timeout to 0 (no limit), so you have time to look around. If you cannot change the command (for example an npm script), the `PWDEBUG=1` environment variable has the same effect:

**📋 Code 5.01** · 📄 `PowerShell (Windows)`

```bash
$env:PWDEBUG="1"; npx playwright test tests/s10/04-select.spec.ts --project=chromium
Remove-Item Env:PWDEBUG
```

**📋 Code 5.02** · 📄 `bash (macOS / Linux / Git Bash)`

```bash
PWDEBUG=1 npx playwright test tests/s10/04-select.spec.ts --project=chromium
```

#### 🧪 E2E Example 5.2 – A test to walk through step by step · 🟢 Live

**📋 Code 5.03** · 📄 `tests/debug-lab/05-pas-cu-pas.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('an urgent task, walked through step by step in the Inspector', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');                                                   // step 1
  await page.getByTestId('input-task-name').fill('Debugged in the Inspector'); // step 2
  await page.getByTestId('select-task-priority').selectOption('high');    // step 3
  await page.getByTestId('submit-task-btn').click();                      // step 4
  const lastRow = page.getByTestId('task-list').locator('.task-item').last();
  await expect(lastRow).toContainText('Debugged in the Inspector');       // step 5
  await lastRow.locator('.task-check').check();                           // step 6
  await expect(lastRow.locator('.task-title')).toHaveClass(/completed/);  // step 7
});
```

::: tip ✍️ Practice exercise 5.2 · 🟢 Live
- Run the test in the Inspector on Chromium only. Advance with **Step over** and watch the browser at every step.
- At step 4, what does the log say before the click?
- Leave the test paused for 10 seconds before step 4. What appears in the browser and what happens when you press Step over again?
:::

**🗝️ Solution 5.2** *(try it yourself before reading)*

**📋 Code 5.04** · 📄 `Terminal`

```bash
npx playwright test tests/debug-lab/05-pas-cu-pas.spec.ts --project=chromium --debug
```

At step 4, the log shows the search for the element (`waiting for getByTestId('submit-task-btn')`), the element found, then the checks: visible, enabled, stable, scrolled into view, and the actual click. If you wait 10 seconds, the Chaos pop-up is sure to appear (2–6 s). On the next Step over, before the click, the handler from the first line closes it automatically: you also see the handler's steps in the log. This is the best demonstration that `addLocatorHandler` works no matter when the pop-up appears.

### 5.3 The actionability log: why the test is standing still

When an action cannot be performed, the Inspector does not "freeze" without explanation: the log shows the condition that is not met and the retries. The most frequent messages:

| Message in the log | Likely cause in Task Tracker |
|---|---|
| `waiting for getByTestId('…')` (without "resolved") | Wrong locator: misspelled testid or element not yet rendered. |
| `element is not enabled` | The Salvează button is still disabled: the field is empty. |
| `<div class="overlay-modal" …> intercepts pointer events` | The Chaos pop-up covers the target: the handler is missing. |
| `element is not visible` | The element exists but is hidden (for example `error-message` with `display: none`). |
| `did not find some options` | `selectOption` with a value or label that does not exist in the select. |

::: tip ✍️ Practice exercise 5.3 · 🟢 Live
Run the first test from Example 3.1 ("the click on the disabled button…") in the Inspector. When you reach the click, press Step over and read the log. What message appears and after how long does the step end?
:::

**🗝️ Solution 5.3** *(try it yourself before reading)*

**📋 Code 5.05** · 📄 `Terminal`

```bash
npx playwright test tests/s10/03-actionability.spec.ts -g "disabled" --project=chromium --debug
```

The log repeats the check and displays `element is not enabled`. Although `--debug` disables the test timeout, the click has its own `timeout: 2_000`, so the step ends after 2 seconds with `Timeout 2000ms exceeded`, and the `rejects.toThrow` assertion passes. This is what "the robot that waits" looks like from the inside.

### 5.4 Pick Locator and live editing

The **Pick locator** button turns the mouse into a magnifying glass: you hover over an element and see the proposed locator; you click and the locator appears in the field, where you can copy it from. Playwright prioritises locators by role, text and test id, and refines them until they match a single element. In the same field you can **type** a locator: matching elements are highlighted immediately in the browser, without running the test.

::: tip ✍️ Practice exercise 5.4 · 🟢 Live
Start any test from Chapter 4 in the Inspector and, while it is paused, use Pick locator on:
- the priority select;
- the checkbox of task 3;
- the Șterge button of task 5.
Then type `getByTestId('task-list').locator('.task-item')` in the field. How many elements are highlighted?
:::

**🗝️ Solution 5.4** *(try it yourself before reading)*

| Element | Proposed locator (correct examples) |
|---|---|
| The priority select | `getByRole('combobox', { name: 'Prioritate' })` or `getByTestId('select-task-priority')` |
| The checkbox of task 3 | `getByRole('checkbox', { name: 'Finalizat: fugiat veniam minus' })` or `getByTestId('checkbox-task-3')` |
| The Șterge button of task 5 | `getByTestId('delete-btn-5')`: the role and the text ("Șterge") are not unique, so Playwright picks the test id |

The exact variant depends on the version and on what Playwright finds first; both forms are robust. The `aria-label` attribute added in v1.1 is the reason the `getByRole` variants appear. In the editing field, the typed locator highlights **5** rows. In Session 11 we will compare these strategies in detail.

### 5.5 `page.pause()` and the Inspector Hygiene Policy

`await page.pause()` is a breakpoint written in code: when you run with `--debug`, you press **Resume** and the test runs until the pause, where it stops. It is very useful in a long test, when you only care about step 15.

#### 🧪 E2E Example 5.5 – A controlled pause · 🟢 Live

**📋 Code 5.06** · 📄 `tests/debug-lab/05-pauza.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('I stop right before deletion', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await page.getByTestId('checkbox-task-1').check();

  await page.pause();   // LOCAL ONLY: here you inspect the page, with Pick locator

  await page.getByTestId('delete-btn-1').click();
  await expect(page.getByTestId('delete-btn-1')).not.toBeAttached();
});
```

::: warning ⚠️ Inspector Hygiene Policy (QualiAdept rule, from S10)
Code submitted to the repository or to the platform does **not** contain: `page.pause()`, `waitForTimeout()`, `{ force: true }`, absolute addresses in `page.goto()` and assertions of the form `expect(await …)`. A forgotten pause blocks a CI pipeline until timeout, and the others hide bugs. The automatic homework check applies the rule to the **entire** text of the file, **including comments**: do not mention them even in comments.
:::

So you don't have to rely on memory, the session repository has a small script that checks the rules before a commit or a Submit:

**📋 Code 5.07** · 📄 `scripts/check-hygiene.mjs`

```js
// Inspector Hygiene Policy: checks the test files before a commit or a Submit.
// Usage: node scripts/check-hygiene.mjs [files or folders...]  (default: tests/)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RULES = [
  { regex: /\bpage\.pause\s*\(/, message: 'forgotten debug pause' },
  { regex: /\bwaitForTimeout\s*\(/, message: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, message: 'forced action' },
  { regex: /\.goto\(\s*['"`]https?:\/\//, message: 'absolute address in goto()' },
  { regex: /expect\(\s*await\b/, message: 'assertion that does not retry' },
];
// Folders with intentional mistakes (the debugging lab, the homework starter)
const IGNORED_BY_DEFAULT = ['debug-lab', 'tema'];

const collect = (path, explicit) => {
  if (statSync(path).isFile()) return /\.(spec|test)\.ts$/.test(path) || explicit ? [path] : [];
  return readdirSync(path)
    .filter((name) => explicit || !IGNORED_BY_DEFAULT.includes(name))
    .flatMap((name) => collect(join(path, name), false));
};

const args = process.argv.slice(2);
const files = (args.length ? args : ['tests'])
  .flatMap((path) => collect(path, args.length > 0));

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
console.log(problems ? `\n${problems} problem(s) found.` : `✅ ${files.length} file(s) checked, no problems.`);
process.exit(problems ? 1 : 0);
```

**📋 Code 5.08** · 📄 `Terminal`

```bash
npm run check:hygiene                                        # the whole tests/ folder
npm run check:hygiene -- tests/debug-lab/05-pauza.spec.ts    # a specific file
```

**📋 Code 5.09** · 📄 `Result for 05-pauza.spec.ts`

```text
❌ tests/debug-lab/05-pauza.spec.ts:10  forgotten debug pause  →  await page.pause();   // LOCAL ONLY: here you inspect the page, with Pick locator

1 problem(s) found.
```

::: tip ✍️ Practice exercise 5.5 · 🟢 Live
- Run the test from Example 5.5 with `--debug`, press Resume and check that it stops at the pause. Manually check and uncheck task 2 in the browser, then press Resume.
- Run the hygiene script on the homework starter: `tests/tema/task-tracker-e2e.spec.ts`. What does it report?
:::

**🗝️ Solution 5.5** *(try it yourself before reading)*

**📋 Code 5.10** · 📄 `Terminal`

```bash
npx playwright test tests/debug-lab/05-pauza.spec.ts --project=chromium --debug
npm run check:hygiene -- tests/tema/task-tracker-e2e.spec.ts
```

The test stops at `page.pause()`. You can interact freely with the page, and the test continues from the pause with the state you left it in: if you checked task 2, it stays checked. The script reports the pause left intentionally in the starter, on the line with `TODO 10`: exactly the rule the platform applies on Submit. Exit code 1 means that a pipeline or a commit hook would stop here (Sessions 18–19).

### 5.6 Debugging from VS Code · 📘 Self-study

The Playwright Test for VSCode extension offers the same tools directly in the editor:
- **Breakpoints:** click to the left of the line number (a red dot appears), then right-click the test's green triangle → **Debug Test**. The test stops at the breakpoint, and in the debug panel you see the values of the variables.
- **Show browser:** tick the option in the Testing panel. The browser stays open after the run; if you click a locator in the code, the element is highlighted in the browser.
- **Pick locator** from the Testing sidebar: you click the element in the browser, the locator appears in VS Code, and Enter copies it to the clipboard.
- The profile used for debugging is changed from the debug icon's menu → **Select Default Profile**.

::: tip ✍️ Practice exercise 5.6 · 📘 Self-study
Put a breakpoint on the line `await expect(lastRow).toContainText(...)` in Example 4.4 ("the new task gets the chosen priority") and start **Debug Test**. When the test stops, how do you see which element the `lastRow` locator found?
:::

**🗝️ Solution 5.6** *(try it yourself before reading)*

With **Show browser** enabled, click `lastRow` in the code: the new row is highlighted in the browser. In the variables panel, `lastRow` appears as a `Locator` object. It is only the search "recipe", not the element: Playwright looks for the element only when you use it. In the debug console you can evaluate `await lastRow.textContent()` to see the current text. Use this only while debugging: in the test, web-first assertions remain.

### 5.7 Bug hunting in the test · 🟢 Live

The test below was written in a hurry and has **4 mistakes**. Don't look for them by reading the code: run it in the Inspector and let the log tell you where it gets stuck.

**📋 Code 5.11** · 📄 `tests/debug-lab/05-vanatoare-de-bug-uri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

// This file contains 4 intentional mistakes. Run it with --debug and find them.
test('the user saves a task with low priority', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('submit-task-btn').click();
  await page.getByTestId('input-task').fill('Find the bugs');
  await page.getByTestId('select-task-priority').selectOption('Scazuta');
  await expect(page.getByTestId('task-list')).toContainText('Find the bugs');
});
```

![Figure 5.2 – The debugging flow: you run, read the log, check the locator, fix, run again](/images/sessions/premium/session-10/09_flux_debugging-en.png)

*Figure 5.2 – The debugging flow: you run, read the log, check the locator, fix, run again*

::: tip ✍️ Practice exercise 5.7 · 🟢 Live
Run the file on Chromium, with `--debug`. For each blocked step, note the message in the log and fix the mistake. Save the correct version as `tests/s10/05-vanatoare-reparat.spec.ts`.
:::

**🗝️ Solution 5.7** *(try it yourself before reading)*

| # | What the Inspector shows | The mistake and the fix |
|---|---|---|
| 1 | On click: `element is not enabled`, in a loop. The step does not end: with `--debug` the test has no timeout (only `actionTimeout` from the config can stop it) | Order of steps: the button becomes enabled only after the field is filled in. You stop the run, move the click after `fill` and `selectOption` and run again. |
| 2 | The Chaos overlay intercepts the actions | `addLocatorHandler` is missing. In the Inspector, with slow steps, the pop-up appears almost certainly. |
| 3 | On fill: `waiting for getByTestId('input-task')`, without "resolved" | Wrong test id: the correct one is `input-task-name`. Pick locator confirms it. |
| 4 | On selectOption: waits for an option that does not exist | `'Scazuta'` is neither a value nor a label. Correct: `'low'` or `{ label: 'Scăzută' }`. |

**📋 Code 5.12** · 📄 `tests/s10/05-vanatoare-reparat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the user saves a task with low priority', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await page.getByTestId('input-task-name').fill('Find the bugs');
  await page.getByTestId('select-task-priority').selectOption({ label: 'Scăzută' });
  await page.getByTestId('submit-task-btn').click();

  const lastRow = page.getByTestId('task-list').locator('.task-item').last();
  await expect(lastRow).toContainText('Find the bugs');
  await expect(lastRow).toHaveAttribute('data-priority', 'low');
});
```

The mistakes show up one at a time: you fix one, run again and the Inspector takes you to the next. We also added the priority check: the original test had "low priority" in its title, but never actually verified it.

### 5.8 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`DEBUG=pw:api` prints every Playwright call in the terminal**, with its duration, without opening the Inspector. Useful on a server without a graphical interface. In PowerShell: `$env:DEBUG="pw:api"`.
- **`PWDEBUG=console` adds a `playwright` object to the browser's DevTools**, with which you test selectors directly in the console: `playwright.$('...')`, `playwright.locator('...')`, `playwright.inspect('...')`.
- **The Inspector and Codegen are the same tool.** When the test is paused, you can start recording from the Inspector, and your actions become code that you copy into the test.
- **Trace Viewer is the Inspector "after the fact".** For a test that failed in CI, where you cannot start the Inspector, you open the trace and see the same information: the steps, the DOM, the actionability log (Session 17).
:::

### 5.9 📖 Applied Story: "The VAR room at the football match"

::: info 📖 The Inspector is the VAR room of your tests.
During the match (the normal, headless run), everything happens fast and you only see the final score: green or red. When a questionable incident occurs, the referee calls for **VAR**: they stop the game (`page.pause()`), go through it frame by frame (**Step over**), zoom in on the player's foot (**Pick locator**) and read the sensor data (the actionability log). Only then do they make the decision.

But nobody lets the VAR room stop the match every minute. After the review, the pause is removed from the code: that is the **Inspector Hygiene Policy**.
:::

### 5.10 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"A test fails only in CI, with a timeout on a click. Locally it passes. How do you debug it? Would you use the Inspector?"
:::

**Your engineer's answer:** *"First I use what I have from CI: the trace of the failed test (with `trace: 'on-first-retry'` I get it on the retry) and the screenshot. In the trace I see the blocked step and the actionability log: whether the element was not found, was disabled or was covered by something else. Then I try to reproduce it locally under CI conditions: headless, a single worker, the same browser, with `--repeat-each` to catch the flakiness. I use the Inspector once I can reproduce the problem: I run only that test with `--debug`, on that project, stop before the problematic step and check the locator with Pick locator. I don't add pauses or bigger timeouts as a solution; I fix the cause. Before committing I check that no `page.pause()` is left in the code."*

### 5.11 🤖 The Engineer's Mindset in the AI Era: delegated debugging

::: warning 🛡️ QA vs. AI: "Why is my test failing?"
**The trap:** It is tempting to paste only the last line of the error into the chat and apply the first answer. Without the actionability log and without the real HTML, the AI guesses: it suggests another selector, a bigger timeout or `force`. Sometimes it guesses right, but you never find out the cause.

**How a QA engineer thinks:** First gather the evidence: the full log from the Inspector or from the trace, the element's HTML fragment (Pick locator, DevTools) and the exact step. Only then ask for an analysis: *"This is the call log and the element's HTML. Explain which actionability check fails and why; do not suggest force, waitForTimeout or page.pause in the final code."* Then verify the hypothesis in the Inspector, not just in the chat.

**Your market value:** Teams are not looking for people who "know how to ask the AI", but for people who know **what evidence to bring**. A bug report with the actionability log attached gets resolved in minutes, not days.
:::

### 5.12 Practical Exercises

**Exercise 1 – Debugging by title.** Debug only the test "selectOption accepts a value, label or index", only on Firefox, and stop at every `selectOption`.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 5.13** · 📄 `Terminal`

```bash
npx playwright test -g "selectOption accepts" --project=firefox --debug
```

`-g` (or `--grep`) filters by title, and `--project` chooses the browser. You press Step over until each `selectOption` and watch in the browser how the displayed value changes.

**Exercise 2 – Live editing.** With a test paused in the Inspector, type in the locator field a locator that highlights **all** the priority badges in the list. Then one that highlights only the badge of task 4.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 5.14** · 📄 `✅ Locators to type in the Inspector field`

```ts
locator('.priority-badge')          // all 5 badges
getByTestId(/^priority-/)           // the same 5, by test id (regular expression)
getByTestId('priority-4')           // only the badge of task 4
```

`getByTestId` also accepts a regular expression, useful for ids with a variable suffix. This prepares Session 11.

**Exercise 3 – A new hygiene rule.** Extend the `check-hygiene.mjs` script with a rule that reports a forgotten `test.only(`. Why is it useful, even though the config already has `forbidOnly: !!process.env.CI`?

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 5.15** · 📄 `scripts/check-hygiene.mjs (new rule, in the RULES array)`

```js
  { regex: /\b(test|describe)\.only\s*\(/, message: 'forgotten test.only' },
```

`forbidOnly` stops the run only in CI, so you find out about the problem only after the push. The script catches it **before** the commit, on your computer. They are two different safety nets for the same kind of mistake.

---

## Chapter 6: Session 10 Homework & the QualiAdept Cloud Evaluation Platform

### 6.1 Homework (Session 10 Project)

#### 🎯 Homework Objective

You write **from scratch, without Codegen**, your first complete E2E suite for Task Tracker v1.1, in a single file: `tests/task-tracker-e2e.spec.ts`. The suite covers the application's three basic operations (creating with a priority, completing with a checkbox, deleting), is organised with `test.describe` and `test.beforeEach`, and follows the team's clean-code rules, including the new **Inspector Hygiene Policy**.

#### 🏢 The Business Scenario

::: info 📝 The team's Lead QA Architect writes to you on Slack
"Congratulations on the S9 setup! The product team has just published **Task Tracker v1.1** at `https://tasktracker.qualiadept.eu`: tasks now have a **priority** (a select in the form) and a **completion checkbox** on every row. I want a regression suite written by hand, not recorded, for the three critical flows: a user creates an urgent task, marks it as completed and deletes a task. Group the tests in a `describe`, put the common setup in a `beforeEach` and handle the promotional pop-up without forced clicks. And please: no `page.pause()` left behind in the code. Last time it blocked our pipeline for an hour."
:::

**Note on execution:** You work locally, in the `task-tracker-e2e` project from S9 (your config stays unchanged), where you actually run the suite with `npx playwright test`. The starter code below is also in the session repository (**https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**), in `tests/tema/task-tracker-e2e.spec.ts`; in your project you save it as `tests/task-tracker-e2e.spec.ts`. On the platform, the Module 10 Workspace has a single file, `task-tracker-e2e.spec.ts`, which starts with exactly this code. Watch out: the starter intentionally contains a debug pause. Requirement 10 is checked against the whole text of the file, including comments.

**📋 Code 6.01** · 📄 `tests/tema/task-tracker-e2e.spec.ts`

```ts
// Module 10 – Your first E2E test written by hand (no Codegen!)
// Complete the TODOs in order. The requirements are in Chapter 6 of the material.
import { test, expect } from '@playwright/test';

// TODO 2: group all the tests in a test.describe with a descriptive title.

// TODO 3: add a test.beforeEach that:
//   - registers the handler for the close-promo-btn button;
//   - navigates relatively to the main page.

test('test', async ({ page }) => {
  await page.goto('/');
  await page.pause(); // TODO 10: the debug pause must be deleted before Submit

  // TODO 4: check that submit-task-btn starts out disabled.
  // TODO 5: fill in input-task-name and choose the high priority from select-task-priority.
  // TODO 4 + 6: check that the button is enabled, save, then check the list and the emptied field.
});

// TODO 7: a test for checkbox-task-1 (checking and unchecking, verifying the state).
// TODO 8: a test for deleting task 1 (delete-btn-1) and its disappearance.
// TODO 9: at least 3 tests, each with a descriptive title (not 'test').
```

#### 📋 Technical Requirements (Acceptance Criteria for the validation platform)

1. **Importing the runner:** `import { test, expect } from '@playwright/test';`
2. **The suite:** all the tests are grouped in a `test.describe('<descriptive title>', () => { ... })`.
3. **The common setup:** a `test.beforeEach(async ({ page }) => { ... })` that registers `page.addLocatorHandler(...)` for the Chaos pop-up's `page.getByTestId('close-promo-btn')` button (directly or through a variable) and navigates relatively with `await page.goto('/')`.
4. **The button state:** you check with web-first assertions that `submit-task-btn` is disabled before filling in (`toBeDisabled()`) and enabled after filling in (`toBeEnabled()`).
5. **The form actions:** you fill in `input-task-name` with `fill(...)`, choose the `high` priority from `select-task-priority` with `selectOption(...)` and press `submit-task-btn` with `click()`.
6. **The result of creating:** you check that the list contains the new task, with `await expect(page.getByTestId('task-list')).toContainText(...)`, and that the input has been emptied, with `toHaveValue('')`.
7. **Completing with the checkbox:** on `checkbox-task-1` you use `check()` followed by `toBeChecked()`, then `uncheck()` followed by `not.toBeChecked()`.
8. **Deleting:** you click `delete-btn-1` and confirm the removal with one of the assertions `not.toBeAttached()`, `toBeHidden()`, `toHaveCount(4)` or `not.toContainText(...)`.
9. **Organisation:** the suite has at least 3 tests of the form `test('...', async ({ page }) => { ... })`, each with a descriptive title of at least 8 characters (not `'test'`).
10. **Clean Code & Inspector Hygiene (strict QA rule):** the file must not contain `page.pause()`, `page.waitForTimeout(...)`, the `{ force: true }` option, absolute addresses in `page.goto(...)` or assertions of the `expect(await ...)` kind. Any occurrence, **including in a comment**, makes the automatic validation fail.

#### 💡 QA Automation Analogy (Why it is vital for the next sessions)

- In **Session 11**, this suite's locators become the main topic: we will replace `.locator('.task-check')` and `.locator('.task-item')` with `getByRole('checkbox', { name })` and `filter({ hasText })`.
- In **Session 12**, we add advanced state assertions and the browser's native dialogs.
- In **Session 13**, the three scenarios become the methods of the `TaskTrackerPage` class: `adaugaTask(nume, prioritate)`, `finalizeaza(id)`, `sterge(id)`. Your tests will stay almost identical, just shorter.
- In **Session 19**, exactly this suite runs in GitHub Actions on every push. A forgotten pause would block the pipeline.

#### How to Self-Validate (Submitting the Homework)

**Step 1:** Run the suite locally on all the projects in the config and open the report.

**📋 Code 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-e2e.spec.ts
npx playwright show-report
```

**Step 2:** Run the hygiene script on your file. If you are working in the S9 project, first copy `scripts/check-hygiene.mjs` from the session repository and add the script `"check:hygiene": "node scripts/check-hygiene.mjs"` to `package.json`.

**📋 Code 6.03** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-e2e.spec.ts
```

**Step 3:** Go to the `certify.qualiadept.eu` platform and sign in with your GitHub account.

**Step 4:** In the Dashboard, find **Module 10** and press **Open Workspace**.

**Step 5:** Copy the contents of the `tests/task-tracker-e2e.spec.ts` file into the `task-tracker-e2e.spec.ts` editor and press **Submit**.

**Step 6 (Feedback):** At 100%, you get the green banner and Module 11 is prepared for unlocking. If a check fails, read the criterion's message, fix it locally, run the tests again and resubmit.

### 6.2 Bonus Challenge (Mid Level): validation and data-driven priorities

Add to the same `describe` (the bonus is not checked by the platform):
- a validation test: after you type some text and empty the field with `clear()`, the `error-message` shows "Numele task-ului nu poate fi gol!" and the button is disabled;
- a nested `describe` "priorities" that generates one test for each priority (`low`, `medium`, `high`) from an array of objects and checks the `data-priority` attribute and the label of the new row.

### 6.3 🗝️ Answer Keys (Solutions & Explanations)

**The Golden Rule:** do not read the solution before wrestling with your own code for at least 30 minutes!

**Solution – the homework file:**

**📋 Code 6.04** · 📄 `tests/task-tracker-e2e.spec.ts (solution)`

```ts
import { test, expect } from '@playwright/test';                         // Requirement 1

test.describe('Task Tracker – the full flow written by hand (M10)', () => { // Requirement 2
  test.beforeEach(async ({ page }) => {                                   // Requirement 3
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('the user creates a high-priority task', async ({ page }) => {     // Requirement 9
    const input = page.getByTestId('input-task-name');
    const saveButton = page.getByTestId('submit-task-btn');

    await expect(saveButton).toBeDisabled();                              // Requirement 4
    await input.fill('Testing priority by hand');                         // Requirement 5
    await page.getByTestId('select-task-priority').selectOption('high');  // Requirement 5
    await expect(saveButton).toBeEnabled();                               // Requirement 4
    await saveButton.click();                                             // Requirement 5

    await expect(page.getByTestId('task-list')).toContainText('Testing priority by hand'); // Requirement 6
    await expect(input).toHaveValue('');                                  // Requirement 6
    await expect(page.getByTestId('task-list').locator('.task-item').last())
      .toHaveAttribute('data-priority', 'high');
  });

  test('the user checks and unchecks the first task', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-1');
    await checkbox.check();                                               // Requirement 7
    await expect(checkbox).toBeChecked();
    await expect(page.locator('.task-title').first()).toHaveClass(/completed/);
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  test('the user deletes the first task in the list', async ({ page }) => {
    await page.getByTestId('delete-btn-1').click();                       // Requirement 8
    await expect(page.getByTestId('delete-btn-1')).not.toBeAttached();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
  });
});
// Requirement 10: clean code, no debug pauses, fixed waits, forced actions or absolute addresses.
```

| Requirement | Why it is written this way |
|---|---|
| 3 | `toHaveCount(5)` in `beforeEach` makes the order of the rows deterministic: we do not act until the data has arrived. |
| 4 | Checking the state **before and after** filling in is the test case itself, not just a precaution. |
| 6 | `toHaveValue('')` confirms the form reset; the assertion on `data-priority` confirms that the priority reached the row. |
| 7 | `check()` and `uncheck()` express the intent and are idempotent (4.3). |
| 8 | `not.toBeAttached()` confirms the removal from the DOM, and `toHaveCount(4)` confirms the effect on the list. |
| 10 | The final comment contains none of the forbidden words, so it passes the rule applied to the whole text. |

**Solution – Bonus Challenge:**

**📋 Code 6.05** · 📄 `tests/task-tracker-e2e.spec.ts (bonus, in the same describe)`

```ts
  test('emptying the field shows the error and blocks saving', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Temporary text');
    await input.clear();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });

  test.describe('priorities', () => {
    const priorities = [
      { value: 'low', label: 'Scăzută' },
      { value: 'medium', label: 'Medie' },
      { value: 'high', label: 'Ridicată' },
    ];

    for (const { value, label } of priorities) {
      test(`a new task with the ${label} priority is displayed correctly`, async ({ page }) => {
        await page.getByTestId('input-task-name').fill(`Task ${label}`);
        await page.getByTestId('select-task-priority').selectOption(value);
        await page.getByTestId('submit-task-btn').click();

        const newRow = page.getByTestId('task-list').locator('.task-item').last();
        await expect(newRow).toContainText(`Task ${label}`);
        await expect(newRow).toHaveAttribute('data-priority', value);
        await expect(newRow.locator('.priority-badge')).toHaveText(label);
      });
    }
  });
```

The tests generated in the loop inherit the parent describe's `beforeEach` (handler, navigation, 5 rows), so they stay fully isolated. With 3 browser projects, the bonus adds 4 × 3 = 12 runs.

---

## Chapter 7: Workbook – Your first tests written by hand

The exercises are progressive. Each one has its full solution right after the statement; try it on your own before you read it. Exercises 1, 2, 5, 6 and 7 run on Task Tracker v1.1, while 3 and 4 run on the public training applications.

### 📍 Exercise 1: The test case translator

The manual testing team has sent you three test cases in Given / When / Then format. Automate them in a single `describe`.

| ID | Test case |
|---|---|
| TC-101 | **Given** the application is loaded, **When** I choose the "Scăzută" priority and save the task "Reading the documentation", **Then** the new row has the "Scăzută" label, and the select goes back to "Medie". |
| TC-102 | **Given** task 2 is not completed, **When** I check it, **Then** its title is struck through, while the other tasks stay not completed. |
| TC-103 | **Given** I have typed a name, **When** I empty the field, **Then** the error message appears and I cannot save. |

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 7.01** · 📄 `tests/s10/07-ex1-cazuri-de-test.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Test cases TC-101…TC-103', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('TC-101: the Scăzută priority appears on the new row', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await page.getByTestId('input-task-name').fill('Reading the documentation');
    await select.selectOption({ label: 'Scăzută' });
    await page.getByTestId('submit-task-btn').click();

    const lastRow = page.getByTestId('task-list').locator('.task-item').last();
    await expect(lastRow.locator('.priority-badge')).toHaveText('Scăzută');
    await expect(select).toHaveValue('medium');
  });

  test('TC-102: checking completes only the chosen task', async ({ page }) => {
    await page.getByTestId('checkbox-task-2').check();
    await expect(page.locator('.task-title').nth(1)).toHaveCSS('text-decoration-line', 'line-through');
    await expect(page.locator('.task-title.completed')).toHaveCount(1);
  });

  test('TC-103: the emptied field does not allow saving', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Something');
    await input.clear();
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });
});
```

Prefixing the title with the test case ID links it directly to the test management tool (Jira, TestRail): from the report you know immediately which case failed.

### 📍 Exercise 2: The wrong-action detective

Each line below uses the wrong action or uses it the wrong way. Explain the problem and write the correct version.

**📋 Code 7.02** · 📄 `❌ Six lines to fix`

```ts
await page.getByTestId('checkbox-task-1').click();                    // I want the task completed
await page.getByTestId('select-task-priority').fill('high');
await page.getByTestId('select-task-priority').selectOption('Mare');
await page.getByTestId('input-task-name').pressSequentially('A very long task of 80 characters ...');
await page.getByTestId('submit-task-btn').click({ force: true });     // the button "refuses" to work
expect(await page.getByTestId('checkbox-task-1').isChecked()).toBe(true);
```

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

| # | The problem | The correct version |
|---|---|---|
| 1 | `click()` toggles: if the task was already completed, it reopens it | `check()` |
| 2 | `fill()` does not work on a `<select>` | `selectOption('high')` |
| 3 | "Mare" is neither a value nor a label: it waits until the timeout | `selectOption({ label: 'Ridicată' })` |
| 4 | `pressSequentially` for no reason: slow, the application does not need keystrokes | `fill('...')` |
| 5 | The button is disabled because the text is missing; `force` hides the cause | Fill in the field, then `click()` |
| 6 | Value read only once, with no retrying | `await expect(...).toBeChecked()` |

**📋 Code 7.03** · 📄 `✅ The six lines, fixed`

```ts
await page.getByTestId('checkbox-task-1').check();
await page.getByTestId('select-task-priority').selectOption('high');
await page.getByTestId('select-task-priority').selectOption({ label: 'Ridicată' });
await page.getByTestId('input-task-name').fill('A very long task of 80 characters ...');
await page.getByTestId('submit-task-btn').click();   // after the field has been filled in
await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
```

### 📍 Exercise 3: Editing in TodoMVC (dblclick, fill, Enter, Escape)

In TodoMVC, double-clicking an item opens an edit field (role `textbox`, name "Edit"). Enter saves the change, while Escape cancels it. Write two tests that check both behaviours.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 7.04** · 📄 `tests/s10/07-ex3-todomvc-editare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test.describe('TodoMVC – editing an item', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    const input = page.getByPlaceholder('What needs to be done?');
    await input.fill('Initial text');
    await input.press('Enter');
  });

  test('Enter saves the edited text', async ({ page }) => {
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Edited text');
    await editor.press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText(['Edited text']);
  });

  test('Escape cancels the editing', async ({ page }) => {
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Must not be saved');
    await editor.press('Escape');
    await expect(page.getByTestId('todo-title')).toHaveText(['Initial text']);
  });
});
```

### 📍 Exercise 4: A complete checkout on SauceDemo

Automate the complete purchase flow: log in, add the backpack to the cart, open the cart, start the checkout, fill in the form, continue and finish the order. Check the page address after each navigation and the final message.

**🗝️ Solution – Exercise 4** *(try it yourself before reading)*

**📋 Code 7.05** · 📄 `tests/s10/07-ex4-saucedemo-checkout.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://www.saucedemo.com', testIdAttribute: 'data-test' });

test('the user buys the backpack from start to finish', async ({ page }) => {
  await test.step('Login', async () => {
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('password').press('Enter');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  await test.step('I add the product and open the cart', async () => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/cart\.html/);
  });

  await test.step('I fill in the shipping details', async () => {
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.getByTestId('firstName').fill('Ana');
    await page.getByTestId('lastName').fill('Popescu');
    await page.getByTestId('postalCode').fill('010101');
    await page.getByTestId('continue').click();
    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });

  await test.step('I finish the order', async () => {
    await page.getByTestId('finish').click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
  });
});
```

Here the login uses `press('Enter')` in the password field, like a real user. The test contains only the actions from this session: `goto`, `fill`, `press`, `click` and web-first assertions.

### 📍 Exercise 5: The Inspector as a witness

The test below fails. Without changing it first, run it with `--debug`, use Pick locator and the log to find **two** mistakes, then fix it.

**📋 Code 7.06** · 📄 `tests/debug-lab/07-ex5-martor.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the urgent task appears with the correct label', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await page.getByTestId('input-task-name').fill('The Inspector witness');
  await page.getByTestId('select-task-priority').selectOption('high');
  await page.getByTestId('submit-task-btn').click();
  const lastRow = page.getByTestId('task-list').locator('.task-item').last();
  await expect(lastRow.locator('.priority-badge')).toHaveText('Mare');
  await page.getByTestId('checkbox-task-6').check();
});
```

**🗝️ Solution – Exercise 5** *(try it yourself before reading)*

1. **The expected label is wrong.** The assertion fails after 5 seconds with `Expected: "Mare"`, `Received: "Ridicată"`. With Pick locator on the label you see the real text.
2. **The checkbox id does not exist.** New tasks get their id from `Date.now()`, not 6. The log shows `waiting for getByTestId('checkbox-task-6')`, without finding the element. The checkbox is looked up inside the new row.

**📋 Code 7.07** · 📄 `tests/s10/07-ex5-martor-reparat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the urgent task appears with the correct label', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  await page.getByTestId('input-task-name').fill('The Inspector witness');
  await page.getByTestId('select-task-priority').selectOption('high');
  await page.getByTestId('submit-task-btn').click();

  const lastRow = page.getByTestId('task-list').locator('.task-item').last();
  await expect(lastRow).toContainText('The Inspector witness');
  await expect(lastRow.locator('.priority-badge')).toHaveText('Ridicată');
  await lastRow.locator('.task-check').check();
  await expect(lastRow.locator('.task-check')).toBeChecked();
});
```

We also added `toHaveCount(5)` before the actions: without it, on a slow network, `last()` may point to an initial row.

### 📍 Exercise 6: Multiple states from a data set

Starting from the array `[true, false, true, false, true]`, set the state of the checkboxes of tasks 1–5 with `setChecked`, then check the classes of all 5 titles in a single assertion.

**🗝️ Solution – Exercise 6** *(try it yourself before reading)*

**📋 Code 7.08** · 📄 `tests/s10/07-ex6-stari-multiple.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the state of each task follows the data set', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  const states = [true, false, true, false, true];
  for (const [i, completed] of states.entries()) {
    await page.getByTestId(`checkbox-task-${i + 1}`).setChecked(completed);
  }

  await expect(page.locator('.task-title')).toHaveClass(
    states.map((completed) => (completed ? /completed/ : /^task-title$/)),
  );
  await expect(page.locator('.task-title.completed')).toHaveCount(3);
});
```

`toHaveClass` receives an array with one expectation for each element, built with `map` (Session 3) from the same data set. If the data changes, the assertion changes by itself.

### 📍 Exercise 7: The Grand Finale – Your complete suite, written from scratch

Build the file `tests/s10/07-mare-finala.spec.ts`, with a main `describe` "Task Tracker v1.1 – S10 regression" and three nested `describe` blocks:
- **navigation:** the title, the application version, the reload that brings back the 5 tasks;
- **form:** validation, saving with Enter, the chosen priority and the form reset;
- **list:** completing with the checkbox, syncing by clicking the title, deleting.
Run the suite on all 3 browsers, open the report and check the file with the hygiene script.

**🗝️ Solution – Exercise 7** *(try it yourself before reading)*

**📋 Code 7.09** · 📄 `tests/s10/07-mare-finala.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker v1.1 – S10 regression', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test.describe('navigation', () => {
    test('the page has the correct title and runs version 1.1', async ({ page }) => {
      await expect(page).toHaveTitle('QA Task Tracker Pro');
      await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
    });

    test('reloading brings back the 5 tasks from the server', async ({ page }) => {
      await page.getByTestId('input-task-name').fill('Disappears on reload');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText('Disappears on reload');
      await page.reload();
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    });
  });

  test.describe('form', () => {
    test('the emptied field shows the error', async ({ page }) => {
      const input = page.getByTestId('input-task-name');
      await input.fill('x');
      await input.clear();
      await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
      await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
    });

    test('Enter saves the task with the chosen priority', async ({ page }) => {
      const select = page.getByTestId('select-task-priority');
      await page.getByTestId('input-task-name').fill('Saved with Enter');
      await select.selectOption('low');
      await page.getByTestId('input-task-name').press('Enter');

      const lastRow = page.getByTestId('task-list').locator('.task-item').last();
      await expect(lastRow).toContainText('Saved with Enter');
      await expect(lastRow).toHaveAttribute('data-priority', 'low');
      await expect(select).toHaveValue('medium');
      await expect(page.getByTestId('input-task-name')).toHaveValue('');
    });
  });

  test.describe('list', () => {
    test('the checkbox completes and reopens a task', async ({ page }) => {
      const checkbox = page.getByTestId('checkbox-task-3');
      await checkbox.check();
      await expect(page.locator('.task-title').nth(2)).toHaveClass(/completed/);
      await checkbox.uncheck();
      await expect(page.locator('.task-title').nth(2)).not.toHaveClass(/completed/);
    });

    test('clicking the title checks the checkbox', async ({ page }) => {
      await page.locator('.task-title').first().click();
      await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
    });

    test('deleting removes the row from the DOM', async ({ page }) => {
      await page.getByTestId('delete-btn-5').click();
      await expect(page.getByTestId('delete-btn-5')).not.toBeAttached();
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
    });
  });
});
```

**📋 Code 7.10** · 📄 `Terminal`

```bash
npx playwright test tests/s10/07-mare-finala.spec.ts
npx playwright show-report
npm run check:hygiene -- tests/s10/07-mare-finala.spec.ts
```

**📋 Code 7.11** · 📄 `Expected result`

```text
Running 21 tests using 4 workers
  21 passed (18.4s)
✅ 1 file(s) checked, no problems.
```

7 tests × 3 browsers = **21 runs**. The number of workers and the duration depend on your computer and network. In the HTML report, the `describe` hierarchy appears as a tree: `Task Tracker v1.1 – S10 regression › list › deleting removes the row from the DOM`.

---

## Chapter 8: E2E Lab – Ready-to-Run Playwright Suites

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Clone and run the session repository, with all the examples and lab suites.
- Read a config with 8 projects, two of which run only on demand (`default: false`).
- Run Suite A (Task Tracker v1.1) on three browsers and Suites B and C on public applications.
- Interpret the results, the number of executions and the most common errors.
- Extend the suites with new, hand-written tests.
:::

### 8.1 What the lab contains

The English version of the lab is in `S10 - Laborator E2E_en.zip`. The same project, with Romanian comments and test titles, is published as a public GitHub repository: **https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**. The two versions behave identically.

**📋 Code 8.01** · 📄 `Repository structure`

```text
qualiadept-s10-navigare-actiuni/
├── package.json                  # npm scripts and dependencies
├── playwright.config.ts          # 8 projects (see 8.2)
├── README.md
├── scripts/
│   └── check-hygiene.mjs         # Inspector Hygiene Policy (5.5)
├── task-tracker/                 # local copy of the v1.1 application (optional)
│   ├── index.html
│   ├── style.css
│   └── app.js
└── tests/
    ├── helpers/chaos.ts          # the handler for the Chaos pop-up (from S9)
    ├── s10/                      # the examples and solutions from chapters 1–7
    ├── task-tracker/             # Suite A – 5 files
    ├── todomvc/                  # Suite B
    ├── saucedemo/                # Suite C
    ├── debug-lab/                # Inspector tests, with intentional mistakes
    └── tema/                     # the homework starter (Module 10)
```

![Figure 8.1 – The projects in the config and the applications they run on](/images/sessions/premium/session-10/10_laborator_structura-en.png)

*Figure 8.1 – The projects in the config and the applications they run on*

### 8.2 Starting the lab step by step

**📋 Code 8.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git
cd qualiadept-s10-navigare-actiuni
npm install
npx playwright install
npm test
```

**📋 Code 8.03** · 📄 `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

const TASK_TRACKER_URL = process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const RUN_LOCALLY = /localhost|127\.0\.0\.1/.test(TASK_TRACKER_URL);
const TASK_TRACKER = { baseURL: TASK_TRACKER_URL, testIdAttribute: 'data-testid' };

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
    // Suite A – Task Tracker v1.1, on the three browser engines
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
      name: 's10-exemple',
      testDir: './tests/s10',
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    // Suite B – TodoMVC (baseURL with a path: mind the trailing /)
    {
      name: 'todomvc',
      testDir: './tests/todomvc',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://demo.playwright.dev/todomvc/' },
    },
    // Suite C – SauceDemo, which uses the data-test attribute
    {
      name: 'saucedemo',
      testDir: './tests/saucedemo',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://www.saucedemo.com', testIdAttribute: 'data-test' },
    },
    // Run only on demand (default: false): Inspector tests and the homework starter
    {
      name: 'debug-lab',
      testDir: './tests/debug-lab',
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

  // Only in the local variant (BASE_URL=http://localhost:3000) do we start the copy from ./task-tracker
  webServer: RUN_LOCALLY
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

The `default: false` project option (introduced in Playwright 1.64) keeps the project in the config but does not run it on a plain `npx playwright test`. You start it explicitly, with `--project=debug-lab`. This way, the tests with intentional mistakes and the homework starter don't turn your daily run "red".

**📋 Code 8.04** · 📄 `package.json`

```json
{
  "name": "qualiadept-s10-navigare-actiuni",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Session 10: Navigation and basic actions",
  "engines": { "node": ">=22" },
  "scripts": {
    "test": "playwright test",
    "test:tracker": "playwright test --project=task-tracker-chromium --project=task-tracker-firefox --project=task-tracker-webkit",
    "test:exemple": "playwright test --project=s10-exemple",
    "test:todomvc": "playwright test --project=todomvc",
    "test:saucedemo": "playwright test --project=saucedemo",
    "test:tema": "playwright test --project=tema",
    "debug:lab": "playwright test --project=debug-lab --debug",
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

| Script | What it runs |
|---|---|
| `npm test` | All default projects: Suite A × 3 browsers, the examples, TodoMVC, SauceDemo |
| `npm run test:tracker` | Suite A only, on the 3 browsers |
| `npm run test:exemple` | The examples from chapters 1–7 |
| `npm run test:tema` | The homework starter (after you have solved the TODOs) |
| `npm run debug:lab` | The Inspector tests, with `--debug` |
| `npm run check:hygiene` | The Inspector Hygiene Policy check on `tests/` |

**📋 Code 8.05** · 📄 `tests/helpers/chaos.ts`

```ts
import type { Page } from '@playwright/test';

// The Chaos pop-up (S6) appears 2-6 seconds after loading and covers the page.
// The handler closes it automatically, whenever it appears, before any action or assertion.
export const closePromoAutomatically = async (page: Page): Promise<void> => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
};
```

### 8.3 Suite A – Task Tracker v1.1

| File | What it covers |
|---|---|
| `navigare.spec.ts` | Relative `goto`, HTTP status, parameters, `reload`, `toHaveURL`, `toHaveTitle` |
| `formular-actiuni.spec.ts` | `fill`, `clear`, `pressSequentially`, `press` (Enter, ControlOrMeta+A), `click({ trial })` |
| `crud-v11.spec.ts` | Creating with a priority (including the POST request), completing with the checkbox, deleting, the full cycle |
| `check-select.spec.ts` | `check`, `uncheck`, `setChecked` from data, `selectOption` in all its forms |
| `chaos-handler.spec.ts` | The flow survives the pop-up at any moment; which actions the overlay blocks |

#### A1. Navigation

**📋 Code 8.06** · 📄 `tests/task-tracker/navigare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – navigation', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
  });

  test('the home page opens relative to baseURL', async ({ page, baseURL }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page).toHaveTitle('QA Task Tracker Pro');
    await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
  });

  test('the address parameters do not change the content', async ({ page }) => {
    await page.goto('/?utm_source=laborator');
    await expect(page).toHaveURL(/utm_source=laborator/);
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('reload brings back the list from the server', async ({ page }) => {
    await page.goto('/');
    const rows = page.getByTestId('task-list').locator('.task-item');
    await expect(rows).toHaveCount(5);
    await page.getByTestId('input-task-name').fill('Temporary');
    await page.getByTestId('submit-task-btn').click();
    await expect(rows).toHaveCount(6);

    await page.reload();
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText('delectus aut autem');
  });
});
```

#### A2. Form actions

**📋 Code 8.07** · 📄 `tests/task-tracker/formular-actiuni.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – form actions', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('fill enables the button, clear disables it again', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    const saveButton = page.getByTestId('submit-task-btn');
    await expect(saveButton).toBeDisabled();
    await input.fill('Text');
    await expect(saveButton).toBeEnabled();
    await input.clear();
    await expect(saveButton).toBeDisabled();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
  });

  test('pressSequentially produces the same result as a human typing', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.pressSequentially('Typed', { delay: 50 });
    await expect(input).toHaveValue('Typed');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('Enter saves, and the field is cleared', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Saved from the keyboard');
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Saved from the keyboard');
    await expect(input).toHaveValue('');
  });

  test('selecting all the text and Delete empty the field', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('To delete');
    await input.press('ControlOrMeta+a');
    await input.press('Delete');
    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toBeVisible();
  });

  test('click with trial checks the button without submitting the form', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('Just checking');
    await page.getByTestId('submit-task-btn').click({ trial: true });
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

#### A3. CRUD on version 1.1

The first test also checks the network request, as in the S9 lab (A3): `waitForResponse` starts **before** the click, and `postDataJSON()` shows that the application also sends the priority. We don't modify the network (that is the topic of Session 16), we only observe it.

**📋 Code 8.08** · 📄 `tests/task-tracker/crud-v11.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – CRUD v1.1', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('the new task sends the priority to the API', { tag: '@smoke' }, async ({ page }) => {
    const responsePromise = page.waitForResponse(
      (response) => response.url().includes('/todos') && response.request().method() === 'POST',
    );
    await page.getByTestId('input-task-name').fill('Task with priority');
    await page.getByTestId('select-task-priority').selectOption('high');
    await page.getByTestId('submit-task-btn').click();

    const response = await responsePromise;
    expect(response.status()).toBe(201);
    expect(response.request().postDataJSON()).toMatchObject({
      title: 'Task with priority',
      completed: false,
      priority: 'high',
    });
    const lastRow = page.getByTestId('task-list').locator('.task-item').last();
    await expect(lastRow).toHaveAttribute('data-priority', 'high');
  });

  test('the checkbox completes the task', async ({ page }) => {
    await page.getByTestId('checkbox-task-1').check();
    await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
    await expect(page.locator('.task-title').first()).toHaveClass(/completed/);
  });

  test('deleting removes the row', async ({ page }) => {
    await page.getByTestId('delete-btn-3').click();
    await expect(page.getByTestId('delete-btn-3')).not.toBeAttached();
    await expect(page.getByTestId('task-list')).not.toContainText('fugiat veniam minus');
  });

  test('the full cycle: create, complete, delete', async ({ page }) => {
    const rows = page.getByTestId('task-list').locator('.task-item');
    await page.getByTestId('input-task-name').fill('Life cycle');
    await page.getByTestId('submit-task-btn').click();
    await expect(rows).toHaveCount(6);

    const newRow = rows.last();
    await newRow.locator('.task-check').check();
    await expect(newRow.locator('.task-title')).toHaveClass(/completed/);
    await newRow.getByRole('button', { name: 'Șterge' }).click();
    await expect(rows).toHaveCount(5);
  });
});
```

#### A4. Checkbox and select from data

**📋 Code 8.09** · 📄 `tests/task-tracker/check-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – checkbox and select', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('setChecked applies a whole configuration', async ({ page }) => {
    const states = [false, true, true, false, true];
    for (const [i, state] of states.entries()) {
      await page.getByTestId(`checkbox-task-${i + 1}`).setChecked(state);
    }
    for (const [i, state] of states.entries()) {
      await expect(page.getByTestId(`checkbox-task-${i + 1}`)).toBeChecked({ checked: state });
    }
    await expect(page.locator('.task-title.completed')).toHaveCount(3);
  });

  test('check() is idempotent, click() toggles', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox-task-4');
    await checkbox.check();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
  });

  test('selectOption accepts all forms', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    const forms = [
      { option: 'low', expected: 'low' },
      { option: 'Ridicată', expected: 'high' },
      { option: { value: 'medium' }, expected: 'medium' },
      { option: { label: 'Scăzută' }, expected: 'low' },
      { option: { index: 2 }, expected: 'high' },
    ];
    for (const { option, expected } of forms) {
      await select.selectOption(option);
      await expect(select).toHaveValue(expected);
    }
  });

  test('selectOption returns the selected value', async ({ page }) => {
    const values = await page.getByTestId('select-task-priority').selectOption({ label: 'Medie' });
    expect(values).toEqual(['medium']);
  });
});
```

#### A5. The Chaos pop-up, at any moment

`page.clock` lets us choose **when** the pop-up appears. We generate the same test for three moments; the flow must succeed in all of them. The last test shows which actions the overlay blocks, using the actionability table from 3.1.

**📋 Code 8.10** · 📄 `tests/task-tracker/chaos-handler.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – the Chaos pop-up', () => {
  for (const moment of [2_000, 4_000, 6_000]) {
    test(`the flow succeeds even when time advances ${moment} ms`, async ({ page }) => {
      await page.clock.install();
      await closePromoAutomatically(page);
      await page.goto('/');
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

      await page.clock.fastForward(moment);
      await page.getByTestId('input-task-name').fill(`I survive at ${moment} ms`);
      await page.getByTestId('select-task-priority').selectOption('high');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText(`I survive at ${moment} ms`);
    });
  }

  test('without a handler, fill and selectOption work, but the click is blocked', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    await page.clock.fastForward(6_000);
    await expect(page.getByTestId('promo-overlay')).toBeVisible();

    await page.getByTestId('input-task-name').fill('Under the overlay');    // does not check "receives events"
    await page.getByTestId('select-task-priority').selectOption('low');     // neither does selectOption
    await expect(page.getByTestId('submit-task-btn').click({ timeout: 2_000 })).rejects.toThrow();

    await page.getByTestId('close-promo-btn').click();
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('Under the overlay');
  });
});
```

### 8.4 Suite B – TodoMVC (public application)

**📋 Code 8.11** · 📄 `tests/todomvc/actiuni.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const addTodos = async (page: Page, texts: string[]): Promise<void> => {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of texts) {
    await input.fill(text);
    await input.press('Enter');
  }
};

test.beforeEach(async ({ page }) => {
  await page.goto('./');          // baseURL: https://demo.playwright.dev/todomvc/
});

test.describe('TodoMVC – editing', () => {
  test('double-click, fill and Enter save the new text', async ({ page }) => {
    await addTodos(page, ['Old text']);
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('New text');
    await editor.press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText(['New text']);
  });

  test('Escape cancels the editing', async ({ page }) => {
    await addTodos(page, ['Old text']);
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Not saved');
    await editor.press('Escape');
    await expect(page.getByTestId('todo-title')).toHaveText(['Old text']);
  });
});

test.describe('TodoMVC – completing', () => {
  test.beforeEach(async ({ page }) => {
    await addTodos(page, ['One', 'Two', 'Three']);
  });

  test('Mark all as complete checks and unchecks everything', async ({ page }) => {
    const toggleAll = page.getByLabel('Mark all as complete');
    await toggleAll.check();
    await expect(page.getByTestId('todo-item')).toHaveClass(['completed', 'completed', 'completed']);
    await toggleAll.uncheck();
    await expect(page.getByTestId('todo-item')).toHaveClass(['', '', '']);
  });

  test('Clear completed removes only the completed items', async ({ page }) => {
    await page.getByTestId('todo-item').nth(1).getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByTestId('todo-title')).toHaveText(['One', 'Three']);
  });

  test('the filters and the Back button', async ({ page }) => {
    await page.getByTestId('todo-item').first().getByRole('checkbox').check();
    await page.getByRole('link', { name: 'All' }).click();
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.getByTestId('todo-title')).toHaveText(['One']);

    await page.goBack();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
  });
});
```

### 8.5 Suite C – SauceDemo (public application)

**📋 Code 8.12** · 📄 `tests/saucedemo/actiuni.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

// SauceDemo uses the data-test attribute (see testIdAttribute in the config)
const login = async (page: Page, user: string): Promise<void> => {
  await page.goto('/');
  await page.getByTestId('username').fill(user);
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('password').press('Enter');
};

test.describe('SauceDemo – authentication', () => {
  test('login with Enter leads to the product list', async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('the locked-out user gets an error message', async ({ page }) => {
    await login(page, 'locked_out_user');
    await expect(page.getByTestId('error')).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });
});

test.describe('SauceDemo – products and cart', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('sorting by price, low to high', async ({ page }) => {
    await page.getByTestId('product-sort-container').selectOption('lohi');
    await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');
  });

  test('adding to and removing from the cart updates the badge', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).not.toBeAttached();
  });

  test('from the cart, the Back button returns to the products', async ({ page }) => {
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/cart\.html/);
    await page.goBack();
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
```

::: warning ⚠️ Public sites can change
TodoMVC and SauceDemo are maintained by other teams and can change without notice: texts, prices, attributes. That is why Suites B and C are not part of the team's CI; they run only as training. If a test fails, first open the site in the browser and check the element with Pick locator.
:::

### 8.6 Running and interpreting the results

**📋 Code 8.13** · 📄 `Terminal`

```bash
npm test                                   # the default projects
npm run test:tracker                       # Suite A only, 3 browsers
npx playwright test --project=todomvc --headed
npx playwright test --grep @smoke          # only the tests tagged @smoke
npm run debug:lab                          # Inspector on the debug-lab tests
npm run report
```

| Project / group | Tests | Executions | Notes |
|---|---|---|---|
| Suite A (task-tracker-*) | 21 | 63 | 3 browsers; includes solution L1 |
| s10-exemple | 84 | 84 | Chromium; the examples and solutions from chapters 1–7 |
| todomvc | 6 | 6 | Chromium; includes solution L3 |
| saucedemo | 5 | 5 | Chromium |
| **Total `npm test`** | | **158** | |
| debug-lab (on demand) | 4 | – | Contains intentional mistakes (5.7, 7.5) |

In the repository, the example files already contain the solutions to the practice exercises. Tests marked with `test.fail()` (solutions 3.5 and 4.3) appear in the report as passed: they failed exactly as we expected. The number of workers and the duration depend on your computer.

| Error | Cause and solution |
|---|---|
| `Executable doesn't exist…` | The browsers for the installed version are missing: `npx playwright install`. |
| Tests with `select-task-priority` or `checkbox-task-*` time out | You are running against Task Tracker v1.0 (for example the local copy from S9). Check Example 1.2 and the `BASE_URL` variable. |
| `net::ERR_CONNECTION_REFUSED` on `localhost:3000` | `BASE_URL` points to the local variant, but the server did not start. Check the `task-tracker/` folder and the `webServer` block. |
| TodoMVC: the application does not load | `goto('/')` instead of `goto('./')`, or `baseURL` without a trailing `/` (2.1). |
| SauceDemo: `waiting for getByTestId('username')` | `testIdAttribute: 'data-test'` is missing from the project or from `test.use`. |
| `intercepts pointer events` | The handler for the Chaos pop-up is missing (3.6). |
| The test stands still in `--debug` | That's normal: with `--debug` the test has no timeout. Read the log of the current action (5.3). |

### 8.7 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`npx playwright test --project="*"`** runs all projects, including those with `default: false`. On this repository, that also means the tests with intentional mistakes, so don't use it for your daily run.
- **The same file can run on several projects, with different settings.** The files in `tests/task-tracker/` don't know which browser they run on; the config decides.
- **`test.use()` in a file takes precedence over the project.** That is why the examples in `tests/s10/` can run on TodoMVC and SauceDemo, even though the `s10-exemple` project has the Task Tracker `baseURL`.
- **The local copy in `task-tracker/` is identical to the published one.** You use it when you have no internet or when you want to change the application, for example to fix the CSS bug from 3.5 and see the test marked with `test.fail()` reported as an unexpected failure.
:::

### 8.8 📖 Applied Story: "The training gym"

::: info 📖 The lab is the gym, not the official match.
Task Tracker is the team's home pitch: you know it, you built it, this is where the matches are played (the homework, the CI from S19). TodoMVC and SauceDemo are the machines in the gym: you train on them with the same moves (`fill`, `check`, `selectOption`, `goBack`), but the gym can be renovated at any time and you get no points for it. `debug-lab` is the sparring session with intentional mistakes, and the Inspector is the coach who stops you after every move and shows you what you did wrong.
:::

### 8.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"Your project tests three applications, each with a different URL and a different test attribute. How do you organise the config and the tests?"
:::

**Your engineer's answer:** *"A single `playwright.config.ts`, with one project for each combination of application and browser. Each project has its own `testDir`, `baseURL` and, if needed, `testIdAttribute`. I put the common settings (trace, screenshot, timeouts) in `use` at the global level. The tests stay environment-independent: they navigate relatively and use `getByTestId`, and the config decides the rest. Projects that should not run by default (for example experiments or debugging tests) I mark with `default: false`. The URLs come from environment variables with default values, so the same code runs locally, on staging and in CI."*

### 8.10 🤖 The Engineer's Mindset in the AI Era: generated suites on public sites

::: warning 🛡️ QA vs. AI: "Write me 50 tests for SauceDemo"
**The trap:** SauceDemo appears in thousands of tutorials, so an AI instantly generates dozens of tests for you. Some of them use old selectors (`#user-name`, CSS classes that have changed since) or texts that no longer exist. The tests look credible, but they fail on the first run or, worse, pass without checking anything.

**How a QA engineer thinks:** They treat the generated code as a draft: they run it, check every locator with Pick locator on the current site and make sure every test has a business assertion. They give the AI the real context: *"SauceDemo uses the data-test attribute; the config has testIdAttribute: 'data-test'. Use getByTestId and web-first assertions."*

**Your market value:** On a public site, anyone can generate tests. The difference is made by whoever can prove that they run **today** and that they fail when they should.
:::

### 8.11 Practice exercises for the lab

::: tip ✍️ Exercise L1 – A new test in Suite A
In `crud-v11.spec.ts`, add the test "a completed task can be deleted": check task 2, verify the `completed` class, then delete it and verify that the list has 4 rows.
:::

**🗝️ Solution L1** *(try it yourself before reading)*

**📋 Code 8.14** · 📄 `tests/task-tracker/crud-v11.spec.ts (new test, in the same describe)`

```ts
  test('a completed task can be deleted', async ({ page }) => {
    await page.getByTestId('checkbox-task-2').check();
    await expect(page.locator('.task-title').nth(1)).toHaveClass(/completed/);
    await page.getByTestId('delete-btn-2').click();
    await expect(page.getByTestId('delete-btn-2')).not.toBeAttached();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
  });
```

::: tip ✍️ Exercise L2 – A mobile project for navigation only
Add to the config the `task-tracker-mobil` project, with the `devices['Pixel 7']` profile, which runs only the `navigare.spec.ts` file from Suite A.
:::

**🗝️ Solution L2** *(try it yourself before reading)*

**📋 Code 8.15** · 📄 `playwright.config.ts (new project, in the projects array)`

```ts
    {
      name: 'task-tracker-mobil',
      testDir: './tests/task-tracker',
      testMatch: 'navigare.spec.ts',
      use: { ...devices['Pixel 7'], ...TASK_TRACKER },
    },
```

**📋 Code 8.16** · 📄 `Terminal`

```bash
npx playwright test --project=task-tracker-mobil
```

`testMatch` narrows down the project's files. It runs 3 tests, on a phone viewport with the Chromium engine.

::: tip ✍️ Exercise L3 – The TodoMVC counter
In Suite B, write a test that adds three items, checks one and verifies that `todo-count` displays "2 items left".
:::

**🗝️ Solution L3** *(try it yourself before reading)*

**📋 Code 8.17** · 📄 `tests/todomvc/actiuni.spec.ts (new test, in the "TodoMVC – completing" describe)`

```ts
  test('the counter decreases after checking', async ({ page }) => {
    await expect(page.getByTestId('todo-count')).toContainText('3 items left');
    await page.getByTestId('todo-item').first().getByRole('checkbox').check();
    await expect(page.getByTestId('todo-count')).toContainText('2 items left');
  });
```

::: tip ✍️ Exercise L4 – Suite A on the local copy
Run Suite A on the local copy of the application, on port 3000, on Chromium only. What does the config do differently and how do you check which environment you ran on?
:::

**🗝️ Solution L4** *(try it yourself before reading)*

**📋 Code 8.18** · 📄 `PowerShell (Windows)`

```bash
$env:BASE_URL="http://localhost:3000"; npx playwright test --project=task-tracker-chromium
Remove-Item Env:BASE_URL
```

**📋 Code 8.19** · 📄 `bash (macOS / Linux / Git Bash)`

```bash
BASE_URL=http://localhost:3000 npx playwright test --project=task-tracker-chromium
```

The variable makes `RUN_LOCALLY` `true`, so the config enables `webServer`: Playwright starts `npx serve task-tracker -l 3000`, waits for it to respond and only then runs the tests. The first test in `navigare.spec.ts` compares the address with the `baseURL` fixture, so it passes on both environments; in the HTML report, in the test details, you see the address `http://localhost:3000/`.

::: tip ✍️ Exercise L5 – Hygiene before every run
Make `npm test` automatically run the hygiene script before the tests and stop if it finds a problem.
:::

**🗝️ Solution L5** *(try it yourself before reading)*

**📋 Code 8.20** · 📄 `package.json (scripts fragment)`

```json
"pretest": "npm run check:hygiene",
"test": "playwright test",
```

npm automatically runs the `pre<name>` script before the `<name>` script. If `check-hygiene.mjs` ends with exit code 1, `npm test` stops before Playwright. By default, the script ignores `tests/debug-lab/` and `tests/tema/`, which intentionally contain mistakes. Note: `pretest` runs only for `npm test`, not for `npx playwright test`.
