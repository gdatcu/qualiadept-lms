# Session 11: Locator Philosophy (Locators)

*Module 5 – Locator Strategies and Assertions · getByRole, getByLabel, getByText, getByTestId · strict mode, chaining and filter · auto-waiting · Zero Fragile Selectors Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-11-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 11</a>
  <a href="https://youtube.com/live/D5U-6XRXBfs" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/D5U-6XRXBfs" 
    title="Session 11: Locator Philosophy (Locators) - Live Recording" 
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
    src="https://docs.google.com/presentation/d/e/2PACX-1vQGUPw8xvkhq1MIvuMIpCw8kEs69pKhvp2qi1DqZ-SVr1OX7i-5M82FJiOX9Ez7Rw/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. Those marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the statement, just like the others.
:::

**🗓️ Live session agenda (150 minutes)**

| Interval | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S10 → S11 bridge: the fragile locators in the M10 suite, what a Locator is | 1.1–1.2 |
| 0:10–0:30 | Strict mode and the priority ladder | 1.3–1.4 |
| 0:30–1:00 | `getByRole`: implicit roles, `name`, `exact`, the state options | 2.1–2.3 |
| 1:00–1:20 | `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId` | 3.1–3.4 |
| 1:20–1:30 | Break | – |
| 1:30–1:55 | Chaining and `filter({ hasText, has })`, lists | 4.1–4.2, 4.6 |
| 1:55–2:15 | Refactoring the M10 suite and the Zero Fragile Selectors Policy | 5.2–5.3, 5.6 |
| 2:15–2:30 | Homework presentation (Module 11, two-stage evaluation) and questions | 6 |

---

## Chapter 1: Locator philosophy – from "where it is in the code" to "what the user sees"

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Explain why the locators in the M10 suite (CSS classes, numeric IDs in `data-testid`) are fragile.
- Describe what a `Locator` is: a lazy recipe, re-evaluated on every use, not a saved element.
- Read and fix a *strict mode violation* error.
- Apply the priority ladder: role → label → placeholder → text → test id → CSS/XPath.
- Connect locators to auto-waiting: why a good locator makes any fixed wait unnecessary.
:::

### 1.1 The S10 → S11 bridge: the M10 suite seen with a critical eye

In Session 10 we hand-wrote our first E2E suite: creation with a priority, completion with a checkbox, deletion. The suite passes, but look at its locators. Most of them describe **how the page is built** (a CSS class, a numeric ID), not **what the user sees**.

![Figure 1.1 – The bridge between Session 10 (locators tied to the implementation) and Session 11 (locators tied to behaviour)](/images/sessions/premium/session-11/01_pod_s10_s11-en.png)

*Figure 1.1 – The bridge between Session 10 (locators tied to the implementation) and Session 11 (locators tied to behaviour)*

#### ❌ Don't do this (locators tied to the implementation)

**📋 Code 1.01** · 📄 `❌ Fragment from the M10 suite: what breaks at the first redesign`

```ts
const rows = page.getByTestId('task-list').locator('.task-item');
await page.getByTestId('checkbox-task-1').check();
await page.getByTestId('delete-btn-1').click();
// 1. The Frontend team renames .task-item to .row  → the test fails.
// 2. A task created in the test has delete-btn-1764432000123 (Date.now())
//    → you cannot write the testid in the code in advance.
// 3. delete-btn-1 does not say which task it deletes: the report shows a number.
```

#### ✅ Do this (locators tied to what the user sees)

**📋 Code 1.02** · 📄 `✅ The same flow, with user-facing locators`

```ts
const rows = page.getByRole('listitem');
const row = rows.filter({ hasText: 'delectus aut autem' });
await row.getByRole('checkbox').check();
await row.getByRole('button', { name: 'Șterge' }).click();
// Survives class renames and generated IDs.
// Reads like a test case: "the «delectus…» row, the Șterge button".
```

| Topic | Where we left off in S10 | What we add in S11 |
|---|---|---|
| Locators | `getByTestId`, `.locator('.task-item')` | `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText` |
| List rows | The numeric ID (`delete-btn-1`) | `filter({ hasText })`, `filter({ has })`, chaining |
| Locator errors | "timeout", with no explanation | *strict mode violation*, read step by step |
| Tools | Inspector, Pick Locator | `ariaSnapshot()`, the accessibility tree |
| Team policy | Inspector Hygiene Policy | **Zero Fragile Selectors & Clean Code Policy** |
| Homework evaluation | STATIC (regex) | **two stages**: Stage 1 static + Stage 2 real execution in Chromium |

### 1.2 What a Locator is: a recipe, not an element

The first automation tools (Selenium WebDriver, 2004–2011) worked with **element references**: you look up the element once, save it in a variable and use it later. If in the meantime the application's JavaScript redraws the list, the reference becomes "dead" and you get the famous *StaleElementReferenceException* error.

Playwright chose a different model. A `Locator` is a **description** of the element ("the button named Salvează"). The real element is looked up only at the moment of the action or the assertion, and it is looked up **again every time**. The `getBy*` methods we use today appeared in Playwright 1.27 (2022), and the official documentation recommends them as the first choice.

| Aspect | Element reference (Selenium, `ElementHandle`) | `Locator` (Playwright) |
|---|---|---|
| When the element is looked up | only once, at creation | on every action or assertion |
| After the DOM changes | the reference becomes "stale" | the recipe finds the new element |
| Waiting | manual (`WebDriverWait`) | auto-waiting built in |
| Can be created before `goto` | no | yes |

#### 🧪 E2E Example 1.2 – The same recipe, different results · 🟢 Live

**📋 Code 1.03** · 📄 `tests/s11/01-locator-reteta.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
});

test('a locator is re-evaluated on every use', async ({ page }) => {
  // The recipe exists before the page is loaded: nothing is looked up yet
  const rows = page.getByRole('listitem');
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', { name: 'Salvează' });

  await page.goto('/');
  await expect(rows).toHaveCount(5);   // first lookup, with retry

  await input.fill('Row added by test');
  await saveButton.click();
  await expect(rows).toHaveCount(6);   // same recipe, new DOM

  await page.reload();
  await expect(rows).toHaveCount(5);   // fresh data from the server
});
```

::: info 🔍 Why a handler on `getByRole` for the pop-up?
Since S9 we have closed the Chaos pop-up with `getByTestId('close-promo-btn')`. It still works. From this session on we find it by **what the user sees**: the button with the text "Nu, mulțumesc". Both variants are also accepted in the M11 homework.
:::

::: tip ✍️ Practice exercise 1.2 · 🟢 Live
- Why does the list go back to 5 rows after `reload()`? (Hint: where does the added task "live"?)
- Add at the end of the test: delete the "Row added by test" row before the reload and check for 5 rows. Keep using the `rows` variable.
:::

**🗝️ Solution 1.2** *(try it yourself before reading)*

The data comes from the public jsonplaceholder API, which responds to POST but **does not save** anything. The added task exists only in the DOM of your browser; on reload, the application makes the GET again and receives the same 5 tasks.

**📋 Code 1.04** · 📄 `tests/s11/01-locator-reteta.spec.ts (new test)`

```ts
test('the added row disappears after deletion', async ({ page }) => {
  const rows = page.getByRole('listitem');
  await page.goto('/');
  await expect(rows).toHaveCount(5);

  await page.getByPlaceholder('ex: Testare validare login...').fill('To delete');
  await page.getByRole('button', { name: 'Salvează' }).click();
  await expect(rows).toHaveCount(6);

  const newRow = rows.filter({ hasText: 'To delete' });
  await newRow.getByRole('button', { name: 'Șterge' }).click();
  await expect(rows).toHaveCount(5);
});
```

### 1.3 Strict mode: a single element, otherwise an error

An action (`click`, `fill`, `check`) or a state assertion (`toBeVisible`, `toBeChecked`) needs **exactly one element**. If the locator finds several, Playwright does not guess which one you meant: it stops the test with the **strict mode violation** error. The decision is intentional. In Selenium, `findElement` silently returns the first element found, and the test may click a different row than you thought, without failing.

![Figure 1.2 – What happens with 0, 1 or N matches](/images/sessions/premium/session-11/03_strict_mode-en.png)

*Figure 1.2 – What happens with 0, 1 or N matches*

**📋 Code 1.05** · 📄 `The error message (fragment, run on Chromium)`

```text
Error: locator.click: Error: strict mode violation:
getByRole('button', { name: 'Șterge' }) resolved to 5 elements:
    1) <button class="btn-delete" data-testid="delete-btn-1">Șterge</button>
       aka getByTestId('delete-btn-1')
    2) <button class="btn-delete" data-testid="delete-btn-2">Șterge</button>
       aka getByTestId('delete-btn-2')
    ...
```

Read the message from top to bottom: the **action** (`locator.click`), the exact **locator** and **how many elements** it found. The list of candidates also gives you a suggestion (`aka …`) for each one. The correct fix is to **narrow** the locator to the row you want, not to pick "the first one".

| Method | Is it strict? |
|---|---|
| `click`, `fill`, `check`, `selectOption`, `press` | yes: they require exactly 1 element |
| `toBeVisible`, `toBeChecked`, `toHaveText('…')`, `toHaveValue` | yes |
| `toHaveCount(n)`, `toHaveText([…])`, `count()`, `all()` | no: they work with the whole set |

#### 🧪 E2E Example 1.3 – From 5 buttons to a single one · 🟢 Live

**📋 Code 1.06** · 📄 `tests/s11/01-strict-mode.spec.ts`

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

test('an ambiguous locator finds all the Șterge buttons', async ({ page }) => {
  const allButtons = page.getByRole('button', { name: 'Șterge' });
  await expect(allButtons).toHaveCount(5); // toHaveCount is not strict
});

test('I narrow the locator to the wanted row, then act', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

The variant that fails on purpose (`click()` directly on the 5 buttons) is in the lab, in `tests/locator-lab/01-strict-gresit.spec.ts`. Run it with `npx playwright test --project=locator-lab` to see the full message.

::: tip ✍️ Practice exercise 1.3 · 🟢 Live
- How many elements does `page.getByRole('listitem').filter({ hasText: 'et' })` find? Why?
- Write a unique locator for the "et porro tempora" row, without an ID and without a position.
:::

**🗝️ Solution 1.3** *(try it yourself before reading)*

`hasText` looks for a **substring** in the whole text of the row (title, priority label, button text), ignoring case. "et" appears in three titles: "quis ut nam facilis **et** officia qui", "**et** porro tempora" and "laboriosam mollitia **et** enim…". The result: 3 rows. A longer, specific fragment makes the locator unique.

**📋 Code 1.07** · 📄 `tests/s11/01-strict-mode.spec.ts (new test)`

```ts
test('a specific text fragment makes the filter unique', async ({ page }) => {
  const tooGeneral = page.getByRole('listitem').filter({ hasText: 'et' });
  await expect(tooGeneral).toHaveCount(3);

  const unique = page.getByRole('listitem').filter({ hasText: 'et porro' });
  await expect(unique).toHaveCount(1);
  await expect(unique).toBeVisible();
});
```

### 1.4 The priority ladder: how you choose the locator

The Playwright documentation recommends locators based on **the attributes the user perceives** and on **explicit contracts** (test ids). The idea comes from the philosophy of the Testing Library: *"the more your tests resemble the way your software is used, the more confidence they can give you"*. We turned it into a six-step ladder.

![Figure 1.3 – The priority ladder for locators](/images/sessions/premium/session-11/02_scara_locatori-en.png)

*Figure 1.3 – The priority ladder for locators*

| Step | When you use it | Example in Task Tracker |
|---|---|---|
| 1. `getByRole` | Buttons, fields, checkboxes, headings, lists | `getByRole('button', { name: 'Salvează' })` |
| 2. `getByLabel` | Fields with a `<label>` or `aria-label` | `getByLabel('Prioritate')` |
| 3. `getByPlaceholder` | Fields without a label, with a placeholder | `getByPlaceholder('ex: Testare validare login...')` |
| 4. `getByText` / `getByAltText` / `getByTitle` | Static text, images, tooltips | `getByText('API Online')` |
| 5. `getByTestId` | Elements without a role or stable text; a contract with the team | `getByTestId('loading-spinner')` |
| 6. CSS / XPath | Legacy code, external widgets without semantics | `locator('css=…')` – avoid |

::: warning ⚠️ Step 5 is not a mistake
`getByTestId` remains a good locator: stable, explicit, independent of the text. It becomes fragile only when it **contains data** (a generated numeric ID, like `delete-btn-${Date.now()}`). Our rule: role and text for what the user sees, test id for what has no semantics (the spinner, containers).
:::

#### 🧪 E2E Example 1.4 – The same field, three steps · 🟢 Live

**📋 Code 1.08** · 📄 `tests/s11/01-scara.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('three different locators point to the same select', async ({ page }) => {
  const byTestId = page.getByTestId('select-task-priority');
  const byLabel = page.getByLabel('Prioritate', { exact: true });
  const byRole = page.getByRole('combobox', { name: 'Prioritate' });

  await byRole.selectOption('high');
  await expect(byTestId).toHaveValue('high');
  await expect(byLabel).toHaveValue('high');
});
```

::: tip ✍️ Practice exercise 1.4 · 🟢 Live
For each element, choose the highest step that works in Task Tracker v1.1: the "QA Task Tracker" heading, the field for the task name, the "Se încarcă datele…" spinner, the checkbox of the first task, the error message.
:::

**🗝️ Solution 1.4** *(try it yourself before reading)*

| Element | The recommended locator and why |
|---|---|
| The application heading | `getByRole('heading', { name: 'QA Task Tracker', level: 1 })` – `<h1>` has the `heading` role |
| The name field | `getByPlaceholder('ex: Testare validare login...')` – it has no `<label>`, so step 2 does not work |
| The spinner | `getByTestId('loading-spinner')` – it is a `<div>` without a role |
| The checkbox of the first task | `getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })` – it has an `aria-label` |
| The error message | `getByText('Numele task-ului nu poate fi gol!')` – a `<small>` without a role, with stable text |

### 1.5 Locators and auto-waiting 📘 Self-study

The locator and auto-waiting work together. When you write `await row.getByRole('checkbox').check()`, Playwright: (1) looks up the element by the recipe, (2) checks strict mode, (3) waits for it to be visible, stable, enabled and able to receive events (actionability, S10 3.1), (4) acts. If the element does not exist yet, it starts again from step 1 until `actionTimeout`.

That is why you can write the locator of a row **before** the row exists. You need neither `waitForTimeout` nor `waitForSelector`.

#### 🧪 E2E Example 1.5 – The locator of a row that does not exist yet · 📘 Self-study

**📋 Code 1.09** · 📄 `tests/s11/01-auto-waiting.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('I write the row locator before creating it', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');

  const futureRow = page.getByRole('listitem')
    .filter({ hasText: 'Created after POST' });
  await expect(futureRow).toHaveCount(0);

  await page.getByPlaceholder('ex: Testare validare login...')
    .fill('Created after POST');
  await page.getByRole('button', { name: 'Salvează' }).click();

  // The assertion retries until the POST response draws the row
  await expect(futureRow).toBeVisible();
  await expect(futureRow.getByText('Medie')).toBeVisible();
});
```

::: tip ✍️ Practice exercise 1.5 · 📘 Self-study
Temporarily set `expect: { timeout: 100 }` in the config and run the test. Which assertion fails and why? Then go back to the default value.
:::

**🗝️ Solution 1.5** *(try it yourself before reading)*

`await expect(futureRow).toBeVisible()` fails: the row appears only after the server's response to the POST, usually within a few hundred milliseconds. With a budget of 100 ms, the assertion does not get the chance to see it. The locator is correct; only the retry time is too short. Go back to `expect: { timeout: 5_000 }` from the S9 config.

### 1.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **Strict mode is active by default for all locators.** In Selenium, `findElement` silently returns the first element found; Playwright prefers a clear error to a click on the wrong element.
- **The Testing Library order** (`getByRole`, `getByLabelText`, `getByPlaceholderText`, `getByText`, …, `getByTestId` at the end) is almost identical to our ladder. The idea moved from component testing to E2E testing.
- **Diacritics matter.** "Șterge" in the application uses the letter Ș with a comma below (U+0218). If your keyboard types Ş with a cedilla (U+015E), `getByRole('button', { name: 'Şterge' })` finds nothing. Copy the text from the application or from the material.
- **Locators cost nothing until you use them.** You can define 20 locators at the start of a test (or as properties of a class, in S13): no lookup happens in the page until the first action.
:::

### 1.7 📖 Applied Story: "The courier and the address"

::: info 📖 A courier looking for "the third door on the left" vs. one looking for "the Popescu family"
The first courier has XPath-style instructions: "2nd floor, the third door on the left". It works until the building is renovated and a door is added. Then he leaves the parcel with the neighbour, without realising it.
The second courier looks for **the name on the door**. The renovation does not confuse him. If he finds two doors with "Popescu", he does not leave the parcel at random: he calls you (strict mode) and asks for one more detail, "Popescu, the flat with the bicycle on the balcony" (`filter`).
User-facing locators are the second courier.
:::

### 1.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"What is strict mode in Playwright and how do you fix a «strict mode violation» error? Would .first() be a good solution?"
:::

**Your engineer's answer:** *"Strict mode means that an action or a state assertion needs exactly one element. If the locator finds several, Playwright stops the test instead of picking one at random. I read the message: it shows me the locator and the list of candidates. Then I narrow the locator by what distinguishes the element for the user: I look for it inside the correct row with `filter({ hasText })`, I add `exact: true` or a more precise role. `.first()` only hides the problem: the test passes today, but if the order changes, it acts on a different element. I use it only when the position is part of the requirement, for example «the last added task appears at the end»."*

### 1.9 🤖 The Engineer's Mindset in the AI Era: locators "that work"

::: warning 🛡️ QA vs. AI: the first locator that passes is not necessarily the right one
**The trap:** AI assistants often generate locators that pass on the first run: `page.locator('div:nth-child(3) > button')`, `page.locator('.btn-delete').first()` or long XPaths copied from DevTools. The test is green, and the problem shows up only at the first redesign.
**How a QA engineer thinks:** The engineer explicitly asks for the right step and checks uniqueness: *"Write Playwright locators only with getByRole, getByLabel, getByPlaceholder or getByText; for rows use getByRole('listitem').filter({ hasText }). No CSS, XPath or nth(). For each locator, say why it is unique."* Then they check each locator with Pick Locator.
**Your market value:** Any tool can generate a test that passes today. What is valuable is the engineer who writes tests that **stay** green after six months of changes to the application.
:::

### 1.10 Practical Exercises

**Exercise 1 – The re-evaluated recipe.** Write a test that defines `const errorMessage = page.getByText('Numele task-ului nu poate fi gol!')` before `goto`, checks that the message is hidden, types and deletes a letter, then checks that the message is visible.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 1.10** · 📄 `tests/s11/01-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
});

test('the error message appears after clearing the field', async ({ page }) => {
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  const input = page.getByPlaceholder('ex: Testare validare login...');
  await page.goto('/');

  await expect(errorMessage).toBeHidden();
  await input.fill('A');
  await input.clear();
  await expect(errorMessage).toBeVisible();
});
```

The message is a `<small>` with `display: none` at startup. `getByText` finds it even when it is hidden, and `toBeHidden()` confirms the state; after clearing, the application's script displays it.

**Exercise 2 – Strict mode on an assertion.** What happens with `await expect(page.getByRole('checkbox')).not.toBeChecked()` after the 5 tasks are loaded? Write the correct variant that checks that **no** checkbox is checked.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

The assertion fails with a *strict mode violation*: `getByRole('checkbox')` finds 5 elements, and `toBeChecked` requires a single one. For a statement about the whole set, you use the `checked` option and `toHaveCount`:

**📋 Code 1.11** · 📄 `tests/s11/01-exercitii.spec.ts (new test)`

```ts
test('no task is completed at startup', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('checkbox')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});
```

**Exercise 3 – The right step.** Rewrite the locators below, climbing as high as possible on the ladder: `page.locator('#logo')`, `page.locator('#network-status')`, `page.getByTestId('submit-task-btn')`.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 1.12** · 📄 `tests/s11/01-exercitii.spec.ts (new test)`

```ts
test('the header and the button, with semantic locators', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'QA Task Tracker', level: 1 }),
  ).toBeVisible();
  await expect(page.getByText('API Online')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Salvează', exact: true }),
  ).toBeDisabled();
});
```

## Chapter 2: `getByRole` and the accessibility tree

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Recognise the implicit roles of the HTML elements in Task Tracker: `heading`, `textbox`, `combobox`, `button`, `list`, `listitem`, `checkbox`.
- Use the `name` option as a substring, with `exact: true` or as a regular expression, and know its traps.
- Filter by state with `checked`, `disabled` and `level`.
- Read the page the way a screen reader does, with `ariaSnapshot()` and `toMatchAriaSnapshot()`.
- Identify where `getByRole` cannot reach and report accessibility gaps as testability defects.
:::

### 2.1 Implicit roles: the map the browser sees

Besides the DOM, the browser builds a second tree: **the accessibility tree**. Screen readers (NVDA, VoiceOver, JAWS) use it to tell a blind person "button, Salvează, unavailable". Each node has a **role** (what the element is) and an **accessible name** (what it is called). The standard that defines them is WAI-ARIA, published by the W3C.

Most HTML elements have an **implicit role**: you do not need to write `role="button"` on a `<button>`. `getByRole` searches exactly this tree, so it finds elements the way the user perceives them.

![Figure 2.1 – Task Tracker v1.1 in the accessibility tree](/images/sessions/premium/session-11/04_arbore_a11y-en.png)

*Figure 2.1 – Task Tracker v1.1 in the accessibility tree*

| HTML element in Task Tracker | Implicit role | The accessible name comes from |
|---|---|---|
| `<header class="navbar">` | `banner` | – |
| `<h1 id="logo">` / `<h2>` / `<h3>` | `heading` (`level` 1 / 2 / 3) | the heading text |
| `<input type="text">` | `textbox` | `<label>` or `aria-label` (missing here) |
| `<select aria-label="Prioritate">` | `combobox` | `aria-label` = "Prioritate" |
| `<button>Salvează</button>` | `button` | the button text |
| `<ul id="task-list">` / `<li>` | `list` / `listitem` | – (a `listitem` does not get a name from its content) |
| `<input type="checkbox" aria-label="Finalizat: …">` | `checkbox` | `aria-label` |
| `<span>`, `<div>`, `<small>` | no role (generic) | – |

#### 🧪 E2E Example 2.1 – Inventory of the roles on the page · 🟢 Live

**📋 Code 2.01** · 📄 `tests/s11/02-roluri.spec.ts`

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

test('page has the structure a screen reader expects', async ({ page }) => {
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 }))
    .toHaveText('QA Task Tracker');
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByRole('combobox')).toHaveCount(1);
  await expect(page.getByRole('list')).toHaveCount(1);
  await expect(page.getByRole('checkbox')).toHaveCount(5);
});
```

::: info 🔍 Why don't I count all the buttons?
`page.getByRole('button')` would find "Salvează", the 5 "Șterge" buttons and, if the pop-up has appeared in the meantime, "Nu, mulțumesc". The result would be 6 or 7, depending on the moment: a flaky test. We only count what depends on the application, not on a random timer.
:::

::: tip ✍️ Practice exercise 2.1 · 🟢 Live
Add a test that checks the level 2 headings in order, with a single assertion. (Hint: `toHaveText` accepts an array.)
:::

**🗝️ Solution 2.1** *(try it yourself before reading)*

**📋 Code 2.02** · 📄 `tests/s11/02-roluri.spec.ts (new test)`

```ts
test('the two sections have the right titles, in order', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
});
```

`toHaveText([...])` is not strict: it compares all the elements found, in order, with the values in the array. It fails if the number of elements differs or if a text does not match.

### 2.2 The `name` option: substring, `exact` and regular expressions

Without other options, `name` matches as a **case-insensitive substring**, and multiple spaces are normalised. You have three matching modes:

| Syntax | Matches | Example |
|---|---|---|
| `{ name: 'Scenarii' }` | any name that **contains** the text | "Scenarii de Testare (Live)" |
| `{ name: 'Scenarii', exact: true }` | the **identical** name (case-sensitive) | nothing in Task Tracker |
| `{ name: /^Adaugă/ }` | the regular expression | "Adaugă un Scenariu Nou" |

#### 🧪 E2E Example 2.2 – Three ways to match a name · 🟢 Live

**📋 Code 2.03** · 📄 `tests/s11/02-name-exact.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('name as substring, exact and regex', async ({ page }) => {
  const substring = page.getByRole('heading', { name: 'scenarii' });
  const exact = page.getByRole('heading', { name: 'Scenarii', exact: true });
  const regex = page.getByRole('heading', { name: /^Adaugă/ });

  await expect(substring).toHaveText('Scenarii de Testare (Live)');
  await expect(exact).toHaveCount(0);
  await expect(regex).toHaveText('Adaugă un Scenariu Nou');
});

test('exact: true for the Salvează button', async ({ page }) => {
  const saveButton = page.getByRole('button', { name: 'Salvează', exact: true });
  await expect(saveButton).toBeDisabled();
  await page.getByPlaceholder('ex: Testare validare login...').fill('Exact');
  await expect(saveButton).toBeEnabled();
});
```

::: warning ⚠️ Two real traps of substring matching in Task Tracker
- **"Se salvează..."**: while the POST request is in progress, the button changes its text to "Se salvează...". This text contains "salvează", so `getByRole('button', { name: 'Salvează' })` finds the button **also** during saving. If you want to check that the button has returned to "Salvează", use `exact: true` or `toHaveText('Salvează')`.
- **The checkboxes' `aria-label`**: each checkbox is named "Finalizat: &lt;task title&gt;". If a user creates the task "Verific prioritatea" (a Romanian name, kept in Romanian on purpose because it contains "prioritate"), `getByLabel('Prioritate')` finds **two** elements (the select and that task's checkbox). `getByLabel('Prioritate', { exact: true })` stays unique.
:::

::: tip ✍️ Practice exercise 2.2 · 🟢 Live
Write a test that creates the task "Verific prioritatea" (keep the name in Romanian, deliberately, so that the checkbox label contains "prioritate") and demonstrates the trap: `getByLabel('Prioritate')` finds 2 elements, while the variant with `exact: true` finds only one.
:::

**🗝️ Solution 2.2** *(try it yourself before reading)*

**📋 Code 2.04** · 📄 `tests/s11/02-name-exact.spec.ts (new test)`

```ts
test('a task title can "steal" a label', async ({ page }) => {
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByPlaceholder('ex: Testare validare login...')
    .fill('Verific prioritatea');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await expect(page.getByLabel('Prioritate')).toHaveCount(2);
  await expect(page.getByLabel('Prioritate', { exact: true })).toHaveCount(1);
});
```

The second element is the checkbox named "Finalizat: Verific prioritatea", which contains the substring "prioritate". This is why the task name is deliberately kept in Romanian: an English name would not collide with the Romanian label. Tests that create data need precise locators.

### 2.3 State options: `checked`, `disabled`, `level` and others

`getByRole` can filter by the element's **state**, exactly as a screen reader announces it.

| Option | What it filters | Example |
|---|---|---|
| `checked` | checked / unchecked checkboxes and radios | `{ checked: true }` |
| `disabled` | disabled elements (`disabled` or `aria-disabled`) | `{ disabled: true }` |
| `level` | the heading level (`h1`–`h6`) | `{ level: 2 }` |
| `expanded`, `pressed`, `selected` | menus, toggle buttons, tabs | not present in Task Tracker |
| `includeHidden` | also includes hidden elements from the tree | `false` by default |
| `description` | the accessible description (`aria-describedby`); since Playwright 1.60 | not present in Task Tracker |

#### 🧪 E2E Example 2.3 – The states of the form and of the list · 🟢 Live

**📋 Code 2.05** · 📄 `tests/s11/02-optiuni-stare.spec.ts`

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

test('the Salvează button is found by state', async ({ page }) => {
  const disabledButton = page.getByRole('button', {
    name: 'Salvează', exact: true, disabled: true,
  });
  await expect(disabledButton).toHaveCount(1);

  await page.getByPlaceholder('ex: Testare validare login...').fill('State');
  await expect(disabledButton).toHaveCount(0);
});

test('checked task count grows with each check', async ({ page }) => {
  const checkedBoxes = page.getByRole('checkbox', { checked: true });
  await expect(checkedBoxes).toHaveCount(0);

  await page.getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
    .check();
  await page.getByRole('checkbox', { name: 'Finalizat: et porro tempora' })
    .check();
  await expect(checkedBoxes).toHaveCount(2);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
});
```

::: tip ✍️ Practice exercise 2.3 · 🟢 Live
- Check the task "fugiat veniam minus" and verify, using only `getByRole` with options, that there is exactly one checked checkbox and that it is the right one.
- On which element does the `completed` class appear after checking? Verify it.
:::

**🗝️ Solution 2.3** *(try it yourself before reading)*

**📋 Code 2.06** · 📄 `tests/s11/02-optiuni-stare.spec.ts (new test)`

```ts
test('the checked checkbox belongs to the chosen task', async ({ page }) => {
  const row = page.getByRole('listitem').filter({ hasText: 'fugiat veniam' });
  await row.getByRole('checkbox').check();

  const checked = page.getByRole('checkbox', { checked: true });
  await expect(checked).toHaveCount(1);
  await expect(checked).toHaveAccessibleName('Finalizat: fugiat veniam minus');
  await expect(row.getByText('fugiat veniam minus')).toHaveClass(/completed/);
});
```

The `completed` class appears on `span.task-title`, which we find with `getByText` inside the row. `toHaveAccessibleName` (since Playwright 1.44) checks the computed name, exactly as a screen reader reads it.

### 2.4 `ariaSnapshot()`: the page as read by a screen reader 📘 Self-study

`locator.ariaSnapshot()` (Playwright 1.49) returns the accessibility tree of an element in YAML format. It is the fastest way to find out **what role and what name** an element has before you write `getByRole`. The paired assertion, `toMatchAriaSnapshot()`, compares the structure with a template and accepts partial matches: you check only the nodes that matter. Since 1.59 there is also `page.ariaSnapshot()` for the whole page.

#### 🧪 E2E Example 2.4 – The map of the header · 📘 Self-study

**📋 Code 2.07** · 📄 `tests/s11/02-aria-snapshot.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('header has the level 1 title and API status', async ({ page }) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  console.log(await header.ariaSnapshot());

  await expect(header).toMatchAriaSnapshot(`
    - banner:
      - heading "QA Task Tracker" [level=1]
      - text: API Online
  `);
});
```

**📋 Code 2.08** · 📄 `Console output (illustrative)`

```text
- banner:
  - heading "QA Task Tracker" [level=1]
  - text: API Online
```

::: tip ✍️ Practice exercise 2.4 · 📘 Self-study
Print to the console the snapshot of the list (`page.getByRole('list')`) after loading. What role and what name does each element in a row have? Based on it, write a locator for the delete button of task 3.
:::

**🗝️ Solution 2.4** *(try it yourself before reading)*

**📋 Code 2.09** · 📄 `tests/s11/02-aria-snapshot.spec.ts (new test)`

```ts
test('the list snapshot shows the structure of a row', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  console.log(await page.getByRole('list').ariaSnapshot());

  const row3 = page.getByRole('listitem').filter({ hasText: 'fugiat veniam' });
  await expect(row3.getByRole('button', { name: 'Șterge' })).toBeEnabled();
});
```

Each row appears as a `listitem` with three kinds of children: a `checkbox` named "Finalizat: &lt;title&gt;", the text of the title and of the priority label, and a `button` "Șterge". The exact format of the text lines may differ slightly between versions; the roles and names are what matter.

### 2.5 Where `getByRole` cannot reach: accessibility gaps 📘 Self-study

Task Tracker v1.1 has three gaps, kept intentionally as lesson material:

| Element | The problem | What we use in tests |
|---|---|---|
| The name field | has no `<label>` or `aria-label` | `getByPlaceholder(...)` or `getByRole('textbox')` (there is only one) |
| The Chaos pop-up | `<div>` without `role="dialog"` | the title (`heading`) or the "Nu, mulțumesc" button |
| The error message and the spinner | without `role="alert"` / `role="status"` | `getByText(...)` / `getByTestId('loading-spinner')` |

A placeholder is not a label: it disappears when the user starts typing, and screen readers treat it differently. Each gap above is also an **accessibility defect**. A QA engineer reports it, because applications that are hard to test are usually hard to use for some of the users.

#### 🧪 E2E Example 2.5 – The pop-up is not a dialog · 📘 Self-study

**📋 Code 2.10** · 📄 `tests/s11/02-goluri-a11y.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the promo pop-up does not have the dialog role', async ({ page }) => {
  await page.clock.install();          // we control the random timer (S10)
  await page.goto('/');
  await page.clock.fastForward(6_000); // the pop-up surely appears by 6 s

  const title = page.getByRole('heading', { name: 'Ofertă Specială' });
  await expect(title).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0); // the a11y gap

  await page.getByRole('button', { name: 'Nu, mulțumesc' }).click();
  await expect(title).toBeHidden();
});
```

Here we do **not** register the handler: we want to see the pop-up. `page.clock` makes its appearance deterministic, without any fixed wait.

::: tip ✍️ Practice exercise 2.5 · 📘 Self-study
Write a short defect report (title, steps, expected result, actual result, impact) for the missing label of the name field.
:::

**🗝️ Solution 2.5** *(try it yourself before reading)*

| Field | Content |
|---|---|
| Title | A11Y-01 – The task name field has no accessible label |
| Steps | 1. Open `https://tasktracker.qualiadept.eu`. 2. Navigate with Tab to the text field. 3. Listen to the screen reader announcement (NVDA / VoiceOver). |
| Expected | The field is announced with a stable label, for example "Task name, edit field". |
| Actual | There is no `<label>` or `aria-label`; the only hint is the placeholder, which disappears when typing. |
| Impact | Screen reader users do not know what to fill in; tests cannot use `getByLabel`. |
| Proposal | `<label for="task-name">Task name</label>` or `aria-label="Task name"`. |

### 2.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **The first rule of ARIA** says: if there is a native HTML element with the desired semantics, use it instead of an added `role`. A real `<button>` gets the role, Tab focus and activation with Enter and Space for free.
- **A `listitem` does not get a name from its content.** That is why we do not write `getByRole('listitem', { name: 'delectus' })`, but `getByRole('listitem').filter({ hasText: 'delectus' })`.
- **Since Playwright 1.65, text that the browser does not display** (for example, the text in a closed `<details>`) is no longer part of the accessible name. Tests that relied on such a name must be updated.
- **`toHaveRole()` and `toHaveAccessibleName()`** (Playwright 1.44) check the role and name of an element found some other way, for example with `getByTestId`. They are useful when you audit the accessibility of a page.
:::

### 2.7 📖 Applied Story: "The museum guide"

::: info 📖 The DOM is the building. The accessibility tree is the guided tour.
The building has walls, pipes and cables (`<div>`, CSS classes, `z-index`). The visitor does not see them. The guide presents only the exhibits, with their names: "On the left, the Salvează button, currently unavailable".
`getByRole` is the guided tour. When the museum is renovated and the pipes move, the tour stays the same. And if an exhibit has no name plate (a field without a label), the problem is not the guide's: the museum has to add the plate.
:::

### 2.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"Why does Playwright recommend getByRole as the first locator? What do you do when an element has no role or accessible name?"
:::

**Your engineer's answer:** *"`getByRole` searches the accessibility tree, that is, exactly what the user perceives: the type of the element and its name. The locator does not depend on CSS classes or on the DOM structure, so it survives a redesign. In addition, if the test cannot find a button by name, it is possible that no screen reader can find it either: the test also catches an accessibility defect. When an element has no role or name, I first check with `ariaSnapshot()` or with Pick Locator what Playwright sees. For fields I use `getByLabel` or `getByPlaceholder`, for static text `getByText`, and for containers without semantics `getByTestId`. In parallel, I report the missing label as a defect, because the best solution is for the application to become accessible."*

### 2.9 🤖 The Engineer's Mindset in the AI Era: invented roles

::: warning 🛡️ QA vs. AI: `getByRole('row')` on a list that is not a table
**The trap:** An AI assistant that cannot see the page guesses roles from appearance: `getByRole('row')` for the rows in the list, `getByRole('dialog')` for the pop-up, `getByRole('textbox', { name: 'Task name' })` for a field without a label. All three find 0 elements in Task Tracker, and the test times out after 30 seconds.
**How a QA engineer thinks:** They give the AI **the reality**, not a description: run `ariaSnapshot()` on the relevant area and paste the result into the prompt. *"Here is the accessibility tree of the list. Write getByRole locators using only the roles and names that appear here."*
**Your market value:** AI writes code fast, but it does not know your application. The engineer who knows how to give it the right context and verify the result delivers correct tests from the first run.
:::

### 2.10 Practical Exercises

**Exercise 1 – The pop-up title.** Without a handler, use `page.clock` to display the pop-up and check its title with `getByRole('heading', { level: 3 })`.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 2.11** · 📄 `tests/s11/02-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the pop-up has a level 3 heading', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.clock.fastForward(6_000);
  await expect(page.getByRole('heading', { level: 3 }))
    .toContainText('Ofertă Specială!');
});
```

**Exercise 2 – Regex for a checkbox.** Check the checkbox of task 2 using a regular expression that does not depend on the whole title ("quis ut nam…"), then verify the state.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 2.12** · 📄 `tests/s11/02-exercitii.spec.ts (new test)`

```ts
test('checkbox found with a partial regex name', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const checkbox = page.getByRole('checkbox', { name: /^Finalizat: quis ut nam/ });
  await checkbox.check();
  await expect(checkbox).toBeChecked();
});
```

The `^` anchor and the "Finalizat:" prefix make the expression unique: no other label starts with "Finalizat: quis ut nam".

**Exercise 3 – Role and name verified.** Find the select with `getByTestId('select-task-priority')` and check, with accessibility assertions, that it has the `combobox` role and the name "Prioritate".

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 2.13** · 📄 `tests/s11/02-exercitii.spec.ts (new test)`

```ts
test('the priority select is accessible', async ({ page }) => {
  await page.goto('/');
  const select = page.getByTestId('select-task-priority');
  await expect(select).toHaveRole('combobox');
  await expect(select).toHaveAccessibleName('Prioritate');
});
```

## Chapter 3: The other user-facing locators

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Find form fields with `getByLabel` (via `<label>`, `aria-label` or `aria-labelledby`) and with `getByPlaceholder`.
- Use `getByText` for static content and know that, unlike `getByRole`, it also finds hidden elements.
- Choose correctly between `getByText` and `getByRole` for the same element.
- Use `getByTestId` where it is the right choice and avoid it when it contains data.
- Find images and tooltips with `getByAltText` and `getByTitle`.
:::

### 3.1 `getByLabel`: the field by its label

An accessible form ties every field to a label. `getByLabel` finds the field by the label text, no matter how the link is made:

| Link in HTML | Example |
|---|---|
| `<label for="id">` | `<label for="email">E-mail</label><input id="email">` |
| the field inside the label | `<label>Password <input type="password"></label>` |
| `aria-label` | `<select aria-label="Prioritate">` (Task Tracker) |
| `aria-labelledby` | `<input aria-labelledby="titlu-sectiune">` |

In Task Tracker v1.1, `getByLabel` works for the select ("Prioritate") and for each checkbox ("Finalizat: &lt;title&gt;"). For the name field it does **not** work, because the field has no label (2.5).

#### 🧪 E2E Example 3.1 – The form and the list, via labels · 🟢 Live

**📋 Code 3.01** · 📄 `tests/s11/03-get-by-label.spec.ts`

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

test('priority is chosen via the select label', async ({ page }) => {
  const priority = page.getByLabel('Prioritate', { exact: true });
  await expect(priority).toHaveValue('medium');
  await priority.selectOption({ label: 'Ridicată' });
  await expect(priority).toHaveValue('high');
});

test('a task is checked via the checkbox label', async ({ page }) => {
  const checkbox = page.getByLabel('Finalizat: et porro tempora');
  await checkbox.check();
  await expect(checkbox).toBeChecked();
});
```

::: tip ✍️ Practice exercise 3.1 · 🟢 Live
Try `page.getByLabel('Numele task-ului')`. What does `toHaveCount` return? What should the Frontend team change so that the locator works?
:::

**🗝️ Solution 3.1** *(try it yourself before reading)*

**📋 Code 3.02** · 📄 `tests/s11/03-get-by-label.spec.ts (new test)`

```ts
test('the name field has no label (defect A11Y-01)', async ({ page }) => {
  await expect(page.getByLabel('Numele task-ului')).toHaveCount(0);
});
```

The locator finds 0 elements: the field has neither a `<label>` nor an `aria-label`. The team should add `<label for="task-name">Numele task-ului</label>` (possibly visually hidden) or `aria-label="Numele task-ului"`. Until then, we use `getByPlaceholder`.

### 3.2 `getByPlaceholder`: the solution for fields without a label

`getByPlaceholder` searches by the `placeholder` attribute. It is the third step: useful when there is no label, but more fragile, because the placeholder text is often changed by the UX team ("ex: …", "Scrie aici…"). Without `exact`, matching is still a case-insensitive substring, so you can use a stable fragment.

#### 🧪 E2E Example 3.2 – The name field, by placeholder · 🟢 Live

**📋 Code 3.03** · 📄 `tests/s11/03-get-by-placeholder.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('full placeholder and fragment: the same field', async ({ page }) => {
  const full = page.getByPlaceholder('ex: Testare validare login...');
  const fragment = page.getByPlaceholder('validare login');

  await full.fill('Written via placeholder');
  await expect(fragment).toHaveValue('Written via placeholder');
  await expect(page.getByRole('textbox')).toHaveValue('Written via placeholder');
});
```

::: tip ✍️ Practice exercise 3.2 · 🟢 Live
Create a task using only `getByPlaceholder`, `getByLabel` and `getByRole`, with the priority "Scăzută". Check the new row.
:::

**🗝️ Solution 3.2** *(try it yourself before reading)*

**📋 Code 3.04** · 📄 `tests/s11/03-get-by-placeholder.spec.ts (new test)`

```ts
test('new task with low priority, without testid', async ({ page }) => {
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByPlaceholder('validare login').fill('Low priority');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('low');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const row = page.getByRole('listitem').filter({ hasText: 'Low priority' });
  await expect(row).toBeVisible();
  await expect(row.getByText('Scăzută')).toBeVisible();
});
```

### 3.3 `getByText`: static content and hidden elements

`getByText` finds elements by their text. Use it for **non-interactive content**: messages, priority labels, statuses. For buttons and links, prefer `getByRole`, which also checks the element type.

The important difference: `getByRole` ignores hidden elements by default (they are not part of the accessibility tree), while `getByText` finds them too. That is why `getByText('Numele task-ului nu poate fi gol!')` exists in the page from the start, even though the message is not visible.

| Syntax | Matching | Example in Task Tracker |
|---|---|---|
| `getByText('online')` | substring, case-insensitive | "API Online" |
| `getByText('Medie', { exact: true })` | identical text | the 5 "Medie" labels |
| `getByText(/^Eroare/)` | regular expression | "Eroare la aducerea datelor!" (if the GET fails) |

#### 🧪 E2E Example 3.3 – Visible text, hidden text, text in the list · 🟢 Live

**📋 Code 3.05** · 📄 `tests/s11/03-get-by-text.spec.ts`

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

test('getByText also finds the hidden message', async ({ page }) => {
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(errorMessage).toHaveCount(1);   // exists in the DOM
  await expect(errorMessage).toBeHidden();     // but is not visible
  await expect(page.getByText('online')).toHaveText('API Online');
});

test('all 5 initial tasks have the Medie priority', async ({ page }) => {
  const list = page.getByRole('list');
  await expect(list.getByText('Medie', { exact: true })).toHaveCount(5);
  await expect(list.getByText('Ridicată', { exact: true })).toHaveCount(0);
});
```

::: warning ⚠️ Why do I look for "Medie" only in the list?
The page also contains the text "Medie" in the select option of the form. Narrowing the search to `getByRole('list')` makes the count independent of the form. The general rule: search for the text **in the area** where it makes sense.
:::

::: tip ✍️ Practice exercise 3.3 · 🟢 Live
Add a task with the priority "Ridicată". How many "Ridicată" labels and how many "Medie" labels are in the list now? Check both numbers.
:::

**🗝️ Solution 3.3** *(try it yourself before reading)*

**📋 Code 3.06** · 📄 `tests/s11/03-get-by-text.spec.ts (new test)`

```ts
test('an urgent task changes the label count', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Urgent');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const list = page.getByRole('list');
  await expect(list.getByText('Ridicată', { exact: true })).toHaveCount(1);
  await expect(list.getByText('Medie', { exact: true })).toHaveCount(5);
});
```

The "Medie" labels stay at **5**: the new task has "Ridicată", and the 5 initial ones do not change. Many trainees reflexively write `toHaveCount(4)`; the assertion fails and forces them to re-read the requirement.

### 3.4 `getByTestId`: the explicit contract 📘 Self-study

`getByTestId` searches by the attribute configured in `testIdAttribute` (for us `data-testid`, from S9). It is the right choice for:
- elements with no role and no stable text: `loading-spinner`, containers such as `task-list`;
- components where the text is translated into several languages;
- anchor points explicitly requested by the QA team.

It becomes fragile when it contains **data**: `delete-btn-1764432000123` (generated with `Date.now()`) or `checkbox-task-1` (tied to the database ID). For such elements, first find the row by what the user sees, then the button inside the row.

#### 🧪 E2E Example 3.4 – Test id where it makes sense · 📘 Self-study

**📋 Code 3.07** · 📄 `tests/s11/03-get-by-testid.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the spinner disappears when the data arrives', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');

  await expect(page.getByTestId('loading-spinner')).toBeHidden();
  const list = page.getByTestId('task-list');
  await expect(list.getByRole('listitem')).toHaveCount(5);
});
```

::: tip ✍️ Practice exercise 3.4 · 📘 Self-study
Create a new task and print to the console the `data-testid` value of its "Șterge" button. What do you notice if you run the test twice?
:::

**🗝️ Solution 3.4** *(try it yourself before reading)*

**📋 Code 3.08** · 📄 `tests/s11/03-get-by-testid.spec.ts (new test)`

```ts
test('a new task testid changes on every run', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await page.getByPlaceholder('validare login').fill('Dynamic ID');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const button = page.getByRole('listitem').filter({ hasText: 'Dynamic ID' })
    .getByRole('button', { name: 'Șterge' });
  const testId = await button.getAttribute('data-testid');
  console.log(testId);                    // e.g.: delete-btn-1764432000123
  expect(testId).toMatch(/^delete-btn-\d{13}$/);
});
```

The value is `delete-btn-` followed by 13 digits (the milliseconds from `Date.now()`) and it is different on every run. A test that hard-coded the testid would pass only once. Here `expect(testId)` is a plain assertion on a value already read, not on an element, so it does not need retrying.

### 3.5 `getByAltText` and `getByTitle` on SauceDemo 📘 Self-study

Task Tracker has no images or tooltips, so we practise on the **SauceDemo** demo shop (`https://www.saucedemo.com`), the `saucedemo` project in the lab. `getByAltText` finds images by their alternative text (`alt`), and `getByTitle` finds elements by the `title` attribute.

#### 🧪 E2E Example 3.5 – Products found by image · 📘 Self-study

**📋 Code 3.09** · 📄 `tests/saucedemo/alt-text.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the backpack image has the correct alt text', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products', { exact: true })).toBeVisible();
  await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();
});
```

::: tip ✍️ Practice exercise 3.5 · 📘 Self-study
Why is the login button (`<input type="submit" value="Login">`) found with `getByRole('button', { name: 'Login' })`, even though it is not a `<button>`?
:::

**🗝️ Solution 3.5** *(try it yourself before reading)*

An `<input type="submit">` has the implicit role `button`, and its accessible name comes from the `value` attribute. For `getByRole`, what matters is the role and the name, not the HTML tag. That is exactly the idea behind user-facing locators: the user sees a "Login" button, no matter how it is written in HTML.

### 3.6 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`getByText` normalises whitespace** and ignores leading and trailing spaces. The text "  API   Online " matches `getByText('API Online', { exact: true })`.
- **`testIdAttribute`** can be any attribute: SauceDemo uses `data-test`, other teams `data-qa`. A single line in the config changes the behaviour of `getByTestId` across the whole project (S9).
- **Pick Locator and Codegen** suggest user-facing locators or test ids; when the element has a `data-testid`, they prefer it (that is why Codegen generated `getByTestId('input-task-name')` in S9). CSS appears only as a last resort.
- **The `getBy*` locators also exist on a locator**, not only on `page`: `page.getByRole('list').getByText('Medie')` searches only within the list. The whole of Chapter 4 is built on this.
:::

### 3.7 📖 Applied Story: "The conference badges"

::: info 📖 The name on the badge, the job title and the registration number
At a conference you can find Andrei in three ways. You look for him by the **name on his badge** (`getByLabel`): fast, if the badge exists. By **what is said about him** ("the one presenting on Playwright", `getByText`): it works, but two people may fit the same description. Or by the **registration number** (`getByTestId`): reliable, but the number changes with every edition of the conference.
A good organiser combines the methods: first the room (`getByRole('list')`), then the name, and uses the registration number only for things that have no name, such as the boxes of materials.
:::

### 3.8 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"What is the difference between getByText and getByRole when I look for a button? And why can a test with getByText('Salvează').click() be a weaker test?"
:::

**Your engineer's answer:** *"`getByText` looks for any element with that text, including hidden or non-interactive elements: a heading, a notification or a paragraph that contains the word. `getByRole('button', { name: 'Salvează' })` checks two things: that the element is a button in the accessibility tree and that it has that name. If someone replaces the button with a `<div>` that looks the same, the `getByText` version keeps passing, even though the application can no longer be used from the keyboard. The `getByRole` version fails and catches the regression. I use `getByText` for static content, such as messages or labels, and `getByRole` for everything interactive."*

### 3.9 🤖 The Engineer's Mindset in the AI Era: the translated placeholder

::: warning 🛡️ QA vs. AI: invented texts in locators
**The trap:** Asked to "write a test for Task Tracker", an AI assistant often writes `getByPlaceholder('Enter task name')` or `getByRole('button', { name: 'Save' })`: the "typical" English texts, not the real ones from the application ("ex: Testare validare login...", "Salvează"). The test fails at the first step.
**How a QA engineer thinks:** Texts are test data: you take them from the application (Pick Locator, `ariaSnapshot()`, the source code), you don't guess them. In the prompt, the engineer includes the exact list: *"Placeholder: «ex: Testare validare login...». Buttons: «Salvează», «Șterge», «Nu, mulțumesc». Select: aria-label «Prioritate», options Scăzută / Medie / Ridicată."*
**Your market value:** On multilingual projects, the engineer who knows when text is a good locator and when a test id (or a translations file) is needed avoids suites that break with every localisation release.
:::

### 3.10 Practical Exercises

**Exercise 1 – Validation, without testid.** Rewrite the validation test from S10 (you type text, empty the field with `clear()`, check the error message and the disabled button) without any `getByTestId`.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 3.10** · 📄 `tests/s11/03-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('the emptied field shows the error and blocks saving', async ({ page }) => {
  const input = page.getByPlaceholder('validare login');
  await input.fill('Temporary text');
  await input.clear();
  await expect(page.getByText('Numele task-ului nu poate fi gol!')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Salvează', exact: true }),
  ).toBeDisabled();
});
```

**Exercise 2 – The network status.** Check that the "API Online" indicator is in the header (not just anywhere on the page).

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 3.11** · 📄 `tests/s11/03-exercitii.spec.ts (new test)`

```ts
test('the API status is shown in the header', async ({ page }) => {
  const header = page.getByRole('banner');
  await expect(header.getByText('API Online')).toBeVisible();
});
```

**Exercise 3 – A task's priority label.** For the task "laboriosam mollitia…", check the priority label without `priority-5` and without CSS classes.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 3.12** · 📄 `tests/s11/03-exercitii.spec.ts (new test)`

```ts
test('task 5 has the Medie priority', async ({ page }) => {
  const row = page.getByRole('listitem').filter({ hasText: 'laboriosam' });
  await expect(row.getByText('Medie', { exact: true })).toBeVisible();
});
```

## Chapter 4: Composition and filtering – chaining, `filter`, lists

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Narrow down the search step by step, through **chaining**: page → row → button.
- Filter the rows of a list with `filter({ hasText, hasNotText, has, hasNot })`.
- Combine locators with `and()` and `or()` and know the new methods `visible()` and `within()`.
- Know when `first()` and `last()` are acceptable and why `nth()` is forbidden by the team policy.
- Verify an entire list with `toHaveCount`, `toContainText([...])` and `all()`.
:::

### 4.1 Chaining: searching inside an element

Every `getBy*` method also exists on a locator. `row.getByRole('button')` searches **only inside** the row. This is how we build unique locators without IDs: first the area (the row), then the element within the area.

![Figure 4.1 – A chain of locators narrowing down to a single element](/images/sessions/premium/session-11/05_lant_filter-en.png)

*Figure 4.1 – A chain of locators narrowing down to a single element*

#### 🧪 E2E Example 4.1 – Everything that belongs to a row, found from the row · 🟢 Live

**📋 Code 4.01** · 📄 `tests/s11/04-chaining.spec.ts`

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

test('the checkbox, label and button of a row', async ({ page }) => {
  const row = page.getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis' });

  await expect(row.getByText('Medie', { exact: true })).toBeVisible();
  await row.getByRole('checkbox').check();
  await expect(row.getByRole('checkbox')).toBeChecked();

  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).toHaveCount(0);
});
```

::: tip ✍️ Practice exercise 4.1 · 🟢 Live
Create the task “Row for chaining”, then check it and verify that its title has the `completed` class. Use a single row locator, stored in a variable.
:::

**🗝️ Solution 4.1** *(try it yourself before reading)*

**📋 Code 4.02** · 📄 `tests/s11/04-chaining.spec.ts (new test)`

```ts
test('a new task is checked through its row', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Row for chaining');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const row = page.getByRole('listitem')
    .filter({ hasText: 'Row for chaining' });
  await row.getByRole('checkbox').check();
  await expect(row.getByText('Row for chaining')).toHaveClass(/completed/);
});
```

### 4.2 `filter()`: four ways to choose rows

| Option | Keeps the elements that… | Example |
|---|---|---|
| `hasText` | contain the text (substring or regex) | `{ hasText: 'et porro' }` |
| `hasNotText` | do **not** contain the text | `{ hasNotText: 'Medie' }` |
| `has` | contain an element found by another locator | `{ has: page.getByRole('checkbox', { checked: true }) }` |
| `hasNot` | do **not** contain that element | `{ hasNot: page.getByRole('checkbox', { checked: true }) }` |
| `visible` | are visible (Playwright 1.51) | `{ visible: true }` |

The locator in `has` / `hasNot` is evaluated **relative to each row**, even if you write it starting from `page`. Filters can be chained: `.filter({ hasText: 'Task' }).filter({ hasNotText: 'Medie' })`.

#### 🧪 E2E Example 4.2 – Rows chosen by text and by state · 🟢 Live

**📋 Code 4.03** · 📄 `tests/s11/04-filter.spec.ts`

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

test('hasNotText: the only task without Medie priority', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Urgent task');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const otherPriorities = page.getByRole('listitem')
    .filter({ hasNotText: 'Medie' });
  await expect(otherPriorities).toHaveCount(1);
  await expect(otherPriorities).toContainText('Urgent task');
});

test('has and hasNot split the list: completed/active', async ({ page }) => {
  const checked = page.getByRole('checkbox', { checked: true });
  const rows = page.getByRole('listitem');

  await rows.filter({ hasText: 'delectus' }).getByRole('checkbox').check();
  await rows.filter({ hasText: 'fugiat' }).getByRole('checkbox').check();

  await expect(rows.filter({ has: checked })).toHaveCount(2);
  await expect(rows.filter({ hasNot: checked })).toHaveCount(3);
});
```

::: tip ✍️ Practice exercise 4.2 · 🟢 Live
Find the row of the task “et porro tempora” with `filter({ has })`, using the exact title as the inner locator (`getByText(..., { exact: true })`). Why can this be safer than `hasText` when titles are similar?
:::

**🗝️ Solution 4.2** *(try it yourself before reading)*

**📋 Code 4.04** · 📄 `tests/s11/04-filter.spec.ts (new test)`

```ts
test('the row found by its exact title, with has', async ({ page }) => {
  const title = page.getByText('et porro tempora', { exact: true });
  const row = page.getByRole('listitem').filter({ has: title });
  await expect(row).toHaveCount(1);
  await expect(row.getByRole('checkbox')).toHaveAccessibleName(
    'Finalizat: et porro tempora',
  );
});
```

`hasText` searches for a substring in the **entire** text of the row. If the tasks “Login” and “Login with Google” both exist, `hasText: 'Login'` finds both of them. `has` with `getByText(…, { exact: true })` requires the title to be identical, so it finds a single row.

### 4.3 `visible()` and `within()`: what's new in 2026 📘 Self-study

Two new methods simplify composite locators:
- **`locator.visible()`** (Playwright 1.63) keeps only the visible elements. It replaces the CSS pseudo-class `:visible` and is equivalent to `filter({ visible: true })`.
- **`locator.within(parent)`** (Playwright 1.64) reads in natural order: “this button, in that row”.

::: warning ⚠️ Do not use them in the M11 homework
The runner of the QualiAdept Certify platform (Stage 2) still runs Playwright 1.52. `visible()` and `within()` do not exist in that version, so a test that uses them fails in Stage 2, even if it passes locally. In the homework, use `filter({ hasText })` and chaining.
:::

#### 🧪 E2E Example 4.3 – The same button, written in two ways · 📘 Self-study

**📋 Code 4.05** · 📄 `tests/s11/04-visible-within.spec.ts`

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

test('within() reads “the Delete button, in the fugiat row”', async ({ page }) => {
  const row = page.getByRole('listitem').filter({ hasText: 'fugiat' });
  const deleteButton = page.getByRole('button', { name: 'Șterge' });

  await expect(deleteButton.within(row)).toHaveCount(1);
  await expect(row.getByRole('button', { name: 'Șterge' })).toHaveCount(1);
});

test('visible() ignores the hidden error message', async ({ page }) => {
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(errorMessage).toHaveCount(1);
  await expect(errorMessage.visible()).toHaveCount(0);
});
```

::: tip ✍️ Practice exercise 4.3 · 📘 Self-study
Rewrite the second test without `visible()`, so that it also runs on Playwright 1.52.
:::

**🗝️ Solution 4.3** *(try it yourself before reading)*

**📋 Code 4.06** · 📄 `tests/s11/04-visible-within.spec.ts (new test)`

```ts
test('filter({ visible: true }) also works on 1.52', async ({ page }) => {
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(errorMessage.filter({ visible: true })).toHaveCount(0);
  await expect(errorMessage).toBeHidden();
});
```

The `visible` option of `filter()` has existed since 1.51, so it also runs in Stage 2. `toBeHidden()` expresses the same idea as an assertion, without counting.

### 4.4 `and()` and `or()` 📘 Self-study

- **`a.and(b)`** finds the elements that match **both** locators. Useful when a single criterion is not enough: “a checkbox **and** one whose label contains «porro»”.
- **`a.or(b)`** finds the elements that match **either** of them. Useful when the app can end up in two valid states: “the list has loaded **or** the error message has appeared”.

#### 🧪 E2E Example 4.4 – Two criteria, two states · 📘 Self-study

**📋 Code 4.07** · 📄 `tests/s11/04-and-or.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('and(): the checkbox with “porro” in its label', async ({ page }) => {
  const checkbox = page.getByRole('checkbox').and(page.getByLabel(/porro/));
  await expect(checkbox).toHaveCount(1);
});

test('or(): the page reaches a known final state', async ({ page }) => {
  const firstRow = page.getByRole('listitem').first();
  const errorMessage = page.getByText('Eroare la aducerea datelor!');
  await expect(firstRow.or(errorMessage)).toBeVisible();
});
```

::: tip ✍️ Practice exercise 4.4 · 📘 Self-study
Why did we use `first()` in the `firstRow` locator in the `or()` test? What would happen without it?
:::

**🗝️ Solution 4.4** *(try it yourself before reading)*

Without `first()`, `getByRole('listitem').or(errorMessage)` would find 5 rows, and `toBeVisible()` is strict: the test would fail with a *strict mode violation*. Here `first()` is acceptable, because the test does not verify a particular row, only that the list has started to be displayed.

### 4.5 `first()`, `last()` and `nth()`: when position is part of the requirement

| Method | Acceptable when | Fragile when |
|---|---|---|
| `first()` | the requirement talks about “the first” (e.g. “the most recent message”) or any element will do (4.4) | you want a particular element and pick it by position |
| `last()` | the requirement says “the new task appears at the end” | the list gets sorted or filtered |
| `nth(i)` | almost never in E2E tests | **forbidden** by the Zero Fragile Selectors Policy (Chapter 5) |

#### ❌ Don't do this (position as identity)

**📋 Code 4.08** · 📄 `❌ Fragment: the row chosen by index`

```ts
const newRow = page.locator('.task-item').nth(5);
// If the list has 6 rows today and 7 tomorrow, index 5 is another task.
// If the app sorts by priority, the new task is no longer the 6th.
```

#### 🧪 E2E Example 4.5 – “The new task appears at the end” · 🟢 Live

**📋 Code 4.09** · 📄 `tests/s11/04-pozitie.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the new task is the last row of the list', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(5);

  await page.getByPlaceholder('validare login').fill('Appears at the end');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  // The position IS the requirement: last() is appropriate here
  await expect(rows.last()).toContainText('Appears at the end');
  await expect(rows.filter({ hasText: 'Appears at the end' })).toHaveCount(1);
});
```

::: tip ✍️ Practice exercise 4.5 · 🟢 Live
Why does the test also check `filter({ hasText })`, not just `last()`?
:::

**🗝️ Solution 4.5** *(try it yourself before reading)*

`last()` confirms the **position**, `filter({ hasText }).toHaveCount(1)` confirms the **uniqueness**: the task appears only once (it was not rendered twice, for example after a double-click on Salvează). The two assertions verify different things.

### 4.6 Entire lists: `toHaveCount`, `toContainText([...])`, `all()`

List assertions work on the whole set and are not strict. They are faster and clearer than a loop with one assertion per element.

#### 🧪 E2E Example 4.6 – The 5 initial tasks, in a single assertion · 🟢 Live

**📋 Code 4.10** · 📄 `tests/s11/04-liste.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
});

test('the list contains the 5 initial tasks, in order', async ({ page }) => {
  await expect(page.getByRole('listitem')).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
});

test('each row has an unchecked box and a Delete button', async ({ page }) => {
  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(5);
  for (const row of await rows.all()) {
    await expect(row.getByRole('checkbox')).not.toBeChecked();
    await expect(row.getByRole('button', { name: 'Șterge' })).toBeEnabled();
  }
});
```

::: warning ⚠️ `all()` does not wait for the list
`all()` returns the elements that exist **at that moment**, without retrying. Always put an assertion such as `toHaveCount(5)` before it, otherwise the loop may run on an empty list and the test passes without having verified anything.
:::

::: tip ✍️ Practice exercise 4.6 · 🟢 Live
Delete the task “fugiat veniam minus” and verify, in a single assertion, the list of the 4 remaining titles.
:::

**🗝️ Solution 4.6** *(try it yourself before reading)*

**📋 Code 4.11** · 📄 `tests/s11/04-liste.spec.ts (new test)`

```ts
test('after deleting, 4 tasks remain, in the same order', async ({ page }) => {
  const rows = page.getByRole('listitem');
  await rows.filter({ hasText: 'fugiat veniam minus' })
    .getByRole('button', { name: 'Șterge' }).click();

  await expect(rows).toContainText([
    'delectus aut autem',
    'quis ut nam facilis',
    'et porro tempora',
    'laboriosam mollitia',
  ]);
  await expect(rows).toHaveCount(4);
});
```

`toContainText([...])` verifies that the list has, **in order**, one element containing each fragment, so you can use fragments. Because it also accepts extra elements in between, we add `toHaveCount(4)`. The `toHaveText([...])` variant would compare the entire text of the row, including “Medie” and “Șterge”.

### 4.7 💡 Did you know that...?

::: tip 💡 Did you know that…
- **`locator.all()` appeared in Playwright 1.29** and, unlike assertions, it does not wait: it returns what exists at that moment (see the warning in 4.6).
- **`locator.or()` appeared in Playwright 1.33**, and so did the `hasNot` and `hasNotText` options. `and()` came in 1.34.
- **`locator.within()`** (1.64) resolves `first()` and `nth()` separately in each parent. `page.getByRole('cell').first().within(page.getByRole('row'))` means “the first cell of **each** row”, i.e. an entire column.
- **Locators can be described** for reports: `row.describe('The urgent task row')` (Playwright 1.53) makes the step appear with this name in the HTML report and in the trace.
:::

### 4.8 📖 Applied Story: “The Library”

::: info 📖 The shelf, the book, the page
You don't ask the librarian for “the 347th book in the building” (`nth(346)`). You ask for “the Computer Science section” (`getByRole('list')`), “the book titled «Software Testing»” (`filter({ hasText })`) and then “chapter 3” (`getByRole('heading')`).
If the library receives 200 new books, position 347 becomes a different book. The shelf and the title stay the same. And when you want “all the borrowed books” (`filter({ has: checked })`), you don't count them one by one: you ask for the list.
:::

### 4.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
“You have an orders table with a «Cancel» button on each row. How do you cancel order #A-1027 without using XPath or the row's position?”
:::

**Your engineer's answer:** *“I first find the row by what identifies it for the user, then the button in the row: `page.getByRole('row').filter({ hasText: 'A-1027' }).getByRole('button', { name: 'Cancel' }).click()`. The filter may remain ambiguous if order A-10270 also exists, so I prefer `filter({ has: page.getByRole('cell', { name: 'A-1027', exact: true }) })`. After the click, I verify the effect: the row no longer exists or has the status «Cancelled», with a web-first assertion. The code does not depend on the order of the rows, on sorting or on CSS classes.”*

### 4.10 🤖 The Engineer's Mindset in the AI Era: the “smart” loop

::: warning 🛡️ QA vs. AI: `for` + `if` instead of `filter`
**The trap:** AI assistants often write loops like: `for (const r of await page.locator('li').all()) { if ((await r.textContent())?.includes(name)) await r.locator('button').click(); }`. The code looks logical, but it does not wait for the list, reads the text only once and gives no error if the row does not exist: the test “passes” without having deleted anything.
**How a QA engineer thinks:** A single declarative expression does everything, with auto-waiting and strict mode: `getByRole('listitem').filter({ hasText: name }).getByRole('button', { name: 'Șterge' }).click()`. The engineer explicitly asks the AI: *“No loops and no textContent to find elements; use filter() and chaining.”*
**Your market value:** A test that passes when it should fail is more dangerous than having no test. The engineer who recognises this pattern in code review protects the whole team.
:::

### 4.11 Practical Exercises

**Exercise 1 – The completed ones, deleted.** Check tasks 1 and 3, then delete **only** the completed tasks, using `filter({ has })`. Verify that 3 rows remain, all unchecked.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 4.12** · 📄 `tests/s11/04-exercitii.spec.ts`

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

test('deleting the completed tasks', async ({ page }) => {
  const rows = page.getByRole('listitem');
  const checked = page.getByRole('checkbox', { checked: true });
  await rows.filter({ hasText: 'delectus' }).getByRole('checkbox').check();
  await rows.filter({ hasText: 'fugiat' }).getByRole('checkbox').check();

  const completedRows = rows.filter({ has: checked });
  await expect(completedRows).toHaveCount(2);
  await completedRows.first().getByRole('button', { name: 'Șterge' }).click();
  await expect(completedRows).toHaveCount(1);
  await completedRows.first().getByRole('button', { name: 'Șterge' }).click();
  await expect(completedRows).toHaveCount(0);

  await expect(rows).toHaveCount(3);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
});
```

Here `first()` is correct: the requirement is “delete all the completed ones”, not a particular task, and the `completedRows` locator is re-evaluated after each deletion.

**Exercise 2 – Two chained filters.** Add the tasks “Daily report” (priority Ridicată) and “Monthly report” (Medie). Using two chained filters, find the report that has priority Ridicată.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 4.13** · 📄 `tests/s11/04-exercitii.spec.ts (new test)`

```ts
test('two filters: the high-priority report', async ({ page }) => {
  const input = page.getByPlaceholder('validare login');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', { name: 'Salvează', exact: true });

  await input.fill('Daily report');
  await priority.selectOption('high');
  await saveButton.click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await input.fill('Monthly report');
  await saveButton.click();
  await expect(page.getByRole('listitem')).toHaveCount(7);

  const urgent = page.getByRole('listitem')
    .filter({ hasText: 'report' })
    .filter({ hasText: 'Ridicată' });
  await expect(urgent).toHaveCount(1);
  await expect(urgent).toContainText('Daily report');
});
```

After the first task, the select automatically goes back to “Medie” (the v1.1 behaviour), so the second task gets the default priority without any `selectOption`.

**Exercise 3 – Counting with `hasNot`.** Verify that, after you check a single task, there are 4 active rows.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 4.14** · 📄 `tests/s11/04-exercitii.spec.ts (new test)`

```ts
test('one completed task leaves 4 active rows', async ({ page }) => {
  await page.getByLabel('Finalizat: et porro tempora').check();
  const activeRows = page.getByRole('listitem')
    .filter({ hasNot: page.getByRole('checkbox', { checked: true }) });
  await expect(activeRows).toHaveCount(4);
});
```

## Chapter 5: Fragile vs. robust – CSS, XPath and refactoring the suite

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Use CSS and XPath in Playwright (`css=`, `xpath=`) and know the rare situations in which they are justified.
- Recognise fragile patterns: absolute XPath, style classes, indexes, generated IDs.
- Refactor an existing suite step by step towards user-facing locators.
- Critically review the locators suggested by Pick Locator and Codegen.
- Compare the Playwright approach with Selenium, Cypress and Testing Library.
- Apply the **Zero Fragile Selectors & Clean Code Policy** with the `check-hygiene.mjs` script.
:::

### 5.1 CSS and XPath in Playwright 📘 Self-study

`page.locator()` accepts CSS and XPath selectors. Playwright detects XPath automatically when the string starts with `//` or `..`; you can also be explicit, with the `css=` and `xpath=` prefixes.

| Situation | Is CSS / XPath justified? |
|---|---|
| External widget with no roles and no text (a canvas chart, a third-party editor) | yes, as a last resort, isolated in a single place |
| Legacy code, in transition | temporarily, with a refactoring ticket |
| Semantic attribute without a dedicated `getBy*` (e.g. `[data-priority="high"]`) | acceptable, but prefer `filter` on text |
| Buttons, fields, checkboxes, headings, lists | **no**: `getByRole` / `getByLabel` / `getByText` exist |

#### 🧪 E2E Example 5.1 – The same elements, with CSS and XPath · 📘 Self-study

The file is in `tests/locator-lab/`, the project that intentionally contains patterns forbidden by the team policy (it runs only on demand).

**📋 Code 5.01** · 📄 `tests/locator-lab/05-css-xpath.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('CSS and XPath work, but they describe structure', async ({ page }) => {
  await page.goto('/');
  const rowsCss = page.locator('#task-list > li.task-item');
  const rowsXpath = page.locator('xpath=//ul[@id="task-list"]/li');
  const rowsByRole = page.getByRole('listitem');

  await expect(rowsCss).toHaveCount(5);
  await expect(rowsXpath).toHaveCount(5);
  await expect(rowsByRole).toHaveCount(5);
});
```

::: tip ✍️ Practice exercise 5.1 · 📘 Self-study
Assume the Frontend team changes `<ul id="task-list">` into `<ol id="tasks">`. Which of the three locators still finds the rows?
:::

**🗝️ Solution 5.1** *(try it yourself before reading)*

Only `getByRole('listitem')`. The CSS depends on `#task-list` and on the `.task-item` class, and the XPath on `ul` and on `@id="task-list"`. The `<li>` elements inside an `<ol>` still have the `listitem` role, so the user-facing locator does not notice the change.

### 5.2 Anatomy of a fragile locator

![Figure 5.1 – What survives a CSS redesign](/images/sessions/premium/session-11/06_redesign_css-en.png)

*Figure 5.1 – What survives a CSS redesign*

#### ❌ Don't do this (absolute XPath copied from DevTools)

**📋 Code 5.02** · 📄 `❌ Fragment: "Copy full XPath" from DevTools`

```ts
await page.locator(
  'xpath=/html/body/main/section[2]/ul/li[1]/div/input',
).check();
// Depends on: the order of the sections, the existence of <main>, the row
// position, the intermediate div. A single layout change breaks it.
```

#### ✅ Do this (the same intent, expressed as a user)

**📋 Code 5.03** · 📄 `✅ Fragment: the checkbox of the first task, by name`

```ts
await page.getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
  .check();
// Depends only on what the user sees: a checkbox for "delectus aut autem".
```

| Fragile pattern | Why it breaks |
|---|---|
| Absolute XPath (`/html/body/...`) | any new element in the tree changes the path |
| Style classes (`.btn-primary`, `.css-1x2y3z`) | they change on a redesign or are generated at build time |
| Indexes (`nth(5)`, `li[3]`, `:nth-child(2)`) | they depend on order, sorting and the number of elements |
| Generated IDs (`delete-btn-${Date.now()}`) | they are different on every run |
| Long texts copied in full | they change with every UX copy edit |

### 5.3 Refactoring the M10 suite, step by step 🟢 Live

We start from the M10 homework bonus: the validation test and the priority tests generated from an array. The code was correct in S10, but it uses testids and a CSS class.

**📋 Code 5.04** · 📄 `❌ The M10 bonus (S10, 6.3) – before refactoring`

```ts
test('the cleared field shows the error and blocks saving', async ({ page }) => {
  const input = page.getByTestId('input-task-name');
  await input.fill('Temporary text');
  await input.clear();
  await expect(page.getByTestId('error-message'))
    .toHaveText('Numele task-ului nu poate fi gol!');
  await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
});

// ... in the priorities loop:
const newRow = page.getByTestId('task-list').locator('.task-item').last();
await expect(newRow.locator('.priority-badge')).toHaveText(label);
```

We refactor in three steps, running the tests after each step:
1. **The form:** `input-task-name` → `getByPlaceholder`, `select-task-priority` → `getByLabel('Prioritate', { exact: true })`, `submit-task-btn` → `getByRole('button', { name: 'Salvează', exact: true })`.
2. **The messages:** `error-message` → `getByText(...)`. The message text itself becomes the locator, so the `toHaveText` assertion turns into `toBeVisible`.
3. **The list:** `.locator('.task-item').last()` → `getByRole('listitem').filter({ hasText: name })`; `.priority-badge` → `getByText(label, { exact: true })` inside the row.

#### 🧪 E2E Example 5.3 – The M10 bonus, refactored · 🟢 Live

**📋 Code 5.05** · 📄 `tests/s11/05-refactorizare-m10.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – validation and priorities (S11 refactor)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('the cleared field shows the error and blocks saving', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('Temporary text');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Salvează', exact: true }),
    ).toBeDisabled();
  });

  const priorities = [
    { value: 'low', label: 'Scăzută' },
    { value: 'medium', label: 'Medie' },
    { value: 'high', label: 'Ridicată' },
  ];

  for (const { value, label } of priorities) {
    test(`task with priority ${label}, displayed correctly`, async ({ page }) => {
      const name = `Task ${label}`;
      await page.getByPlaceholder('validare login').fill(name);
      await page.getByLabel('Prioritate', { exact: true }).selectOption(value);
      await page.getByRole('button', { name: 'Salvează', exact: true }).click();

      const row = page.getByRole('listitem').filter({ hasText: name });
      await expect(row).toBeVisible();
      await expect(row.getByText(label, { exact: true })).toBeVisible();
      await expect(row).toHaveAttribute('data-priority', value);
    });
  }
});
```

::: info 🔍 Doesn't `toHaveAttribute('data-priority', …)` break the policy?
No. The policy forbids **locators** tied to structure (`locator('.…')`, XPath, `nth`). Here the attribute is checked in an **assertion**, on a row found semantically. The `data-priority` attribute is an explicit contract of the v1.1 application (S10, 4.1), not a styling detail.
:::

::: tip ✍️ Practice exercise 5.3 · 🟢 Live
In the test with the "Medie" priority, could `row.getByText('Medie', { exact: true })` find more than one element? Justify.
:::

**🗝️ Solution 5.3** *(try it yourself before reading)*

No. The search is restricted to the "Task Medie" row, and the row contains a single priority label. The row title is "Task Medie", so it is not identical to "Medie": `exact: true` excludes it. Without `exact`, the title would contain the substring "Medie" and the locator would find two elements.

### 5.4 Pick Locator and Codegen: check what you get 📘 Self-study

Pick Locator (from the Inspector, the VS Code extension or UI Mode) and Codegen suggest locators automatically. They are an excellent starting point, but their choice has a limit: **they do not know the intent of the test**. When the element has a `data-testid`, both tools prefer it; for a task created in the test they will suggest `getByTestId('delete-btn-1764432000123')`, which will no longer exist on the next run.

Checklist for any generated locator:
1. Is it on the highest possible step? (role → label → placeholder → text → test id)
2. Does it contain data that changes (IDs, calendar dates, counters)?
3. Is it unique only today, by chance, or unique by construction (row + element)?
4. Does it say something about behaviour when you read it in the report?

Since Playwright 1.59, `locator.normalize()` can convert a locator towards best practices (test ids and ARIA roles). Use it as a suggestion, with the same checklist.

#### 🧪 E2E Example 5.4 – Pick Locator on a row created in the test · 📘 Self-study

**📋 Code 5.06** · 📄 `Terminal`

```bash
npx playwright codegen https://tasktracker.qualiadept.eu
# In the opened browser: close the pop-up, add the task "Generated",
# then choose "Pick locator" and click the Șterge button of the new row.
```

**📋 Code 5.07** · 📄 `What the tool suggests (illustrative)`

```text
getByTestId('delete-btn-1764432000123')
```

::: tip ✍️ Practice exercise 5.4 · 📘 Self-study
Apply the checklist to the suggested locator and rewrite it.
:::

**🗝️ Solution 5.4** *(try it yourself before reading)*

The locator fails point 2 (it contains the milliseconds from `Date.now()`) and point 4 (the report shows a number, not a task). The correct version:

**📋 Code 5.08** · 📄 `✅ Fragment: the Șterge button of the "Generated" task`

```ts
page.getByRole('listitem').filter({ hasText: 'Generated' })
  .getByRole('button', { name: 'Șterge' });
```

### 5.5 Comparison: Selenium, Cypress, Testing Library 📘 Self-study

| Aspect | Selenium WebDriver | Cypress | Playwright |
|---|---|---|---|
| Basic locators | `By.id`, `By.cssSelector`, `By.xpath` | `cy.get(css)`, `cy.contains(text)` | `getByRole`, `getByLabel`, `getByText`, `getByTestId` |
| ARIA roles | not native (only via XPath / CSS on attributes) | via the Testing Library plugin | native (`getByRole`) |
| Relative locators | `RelativeLocator` (Selenium 4: `above`, `toRightOf`) | `.within()`, `.find()` | chaining, `filter`, `within()` |
| Multiple matches | `findElement` takes the first | the action fails without `{ multiple: true }` | strict mode: clear error |
| Waiting | explicit (`WebDriverWait`) | automatic retry | auto-waiting + web-first assertions |

**📋 Code 5.09** · 📄 `Selenium (Java) – the Șterge button of a row, with XPath`

```java
WebElement buton = driver.findElement(By.xpath(
    "//li[.//span[text()='fugiat veniam minus']]//button"));
buton.click();
```

**📋 Code 5.10** · 📄 `Cypress – the same button`

```js
cy.visit('https://tasktracker.qualiadept.eu');
cy.contains('li', 'fugiat veniam minus').find('button').click();
```

**📋 Code 5.11** · 📄 `Playwright – the same button`

```ts
await page.getByRole('listitem').filter({ hasText: 'fugiat veniam minus' })
  .getByRole('button', { name: 'Șterge' }).click();
```

::: tip ✍️ Practice exercise 5.5 · 📘 Self-study
What does the Playwright version check in addition to the Cypress version above?
:::

**🗝️ Solution 5.5** *(try it yourself before reading)*

The Playwright version checks the **role** of the elements (the row is a `listitem`, the target is a `button`) and the **name** of the button ("Șterge"). The Cypress version looks for any `<li>` with the text and any `<button>` inside it: if the row had two buttons, it would click both or fail, and if the button became a clickable `<div>`, it would no longer be found, without explaining why.

### 5.6 Zero Fragile Selectors & Clean Code Policy 🟢 Live

From this session on, the team policy (and rule 10 of the M11 homework) forbids, **anywhere in the file, including in comments**:

| Forbidden | Why |
|---|---|
| `.locator('//…')`, `xpath=` | XPath: tied to the DOM structure |
| `.locator('.…')`, `.locator('#…')` | CSS classes and IDs: tied to styling and implementation |
| `.locator('div…')`, `ul`, `li`, `span`, `button`, `input` | HTML tags: tied to structure |
| `.nth(` | position as identity |
| `page.pause()`, `waitForTimeout()` | debug pause, fixed wait (S9–S10) |
| `{ force: true }` | bypasses the actionability checks |
| Absolute URL in `page.goto(...)` | ignores `baseURL` |
| `expect(await …)` | assertion without retry |

The hygiene script from S10 gets the new rules. The folders with intentional mistakes (`locator-lab`, `tema`) are ignored when you check the whole `tests/` folder, but they are checked when you pass them explicitly as an argument.

**📋 Code 5.12** · 📄 `scripts/check-hygiene.mjs`

```js
// Zero Fragile Selectors & Clean Code Policy (S11)
// Usage: node scripts/check-hygiene.mjs [files or folders...]
// By default checks tests/, without the folders with intentional mistakes.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const Q = `['"\`]`;
const RULES = [
  { regex: new RegExp(`\\.locator\\(\\s*${Q}\\/\\/`), message: 'XPath in locator' },
  { regex: /xpath=/, message: 'explicit XPath' },
  { regex: new RegExp(`\\.locator\\(\\s*${Q}[.#]`), message: 'CSS class or ID' },
  {
    regex: new RegExp(`\\.locator\\(\\s*${Q}(?:div|ul|li|span|button|input)\\b`),
    message: 'HTML tag in locator',
  },
  { regex: /\.nth\(/, message: 'index nth()' },
  { regex: /\bpage\.pause\s*\(|\.pause\s*\(\s*\)/, message: 'debug pause' },
  { regex: /\bwaitForTimeout\s*\(/, message: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, message: 'forced action' },
  {
    regex: new RegExp(`\\.goto\\(\\s*${Q}https?:\\/\\/`),
    message: 'absolute URL in goto()',
  },
  { regex: /expect\(\s*await\b/, message: 'assertion without retry' },
];
const IGNORED_BY_DEFAULT = ['locator-lab', 'tema'];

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

#### 🧪 E2E Example 5.6 – The script run on the homework starter · 🟢 Live

**📋 Code 5.13** · 📄 `Terminal`

```bash
npm run check:hygiene                                         # the whole tests/ folder
npm run check:hygiene -- tests/tema/task-tracker-locators.spec.ts
```

**📋 Code 5.14** · 📄 `Result for the homework starter (long lines are shortened)`

```text
❌ tests/tema/task-tracker-locators.spec.ts:14  hard wait  →  await page.waitForTim…
❌ tests/tema/task-tracker-locators.spec.ts:17  XPath in locator  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:18  CSS class or ID  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:19  CSS class or ID  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:22  CSS class or ID  →  //         wi…
❌ tests/tema/task-tracker-locators.spec.ts:22  index nth()  →  //         without .lo…
❌ tests/tema/task-tracker-locators.spec.ts:23  CSS class or ID  →  const newRow …
❌ tests/tema/task-tracker-locators.spec.ts:23  index nth()  →  const newRow = pag…

8 problem(s) found.
```

Notice line 22, a comment from TODO 6: the script, just like rule 10 of the platform, checks **comments too**. Before Submit, delete all the TODO comments from the starter.

::: tip ✍️ Practice exercise 5.6 · 🟢 Live
- Run the script on the whole `tests/` folder of the S11 repository. What result do you get and why?
- Run it explicitly on `tests/locator-lab/`. How many files contain problems?
:::

**🗝️ Solution 5.6** *(try it yourself before reading)*

**📋 Code 5.15** · 📄 `Terminal`

```bash
npm run check:hygiene
npm run check:hygiene -- tests/locator-lab
```

On `tests/` the script reports "no problems": the examples, the lab and the solutions follow the policy, and `locator-lab` and `tema` are ignored by default. On `tests/locator-lab/` passed explicitly, a single file has problems: `05-css-xpath.spec.ts` (CSS and XPath). The script ends with exit code 1, exactly what would block a CI pipeline. `01-strict-gresit.spec.ts` passes the script: its mistake (an ambiguous locator) is a logic one and only running the test reveals it.

### 5.7 💡 Did you know that...?

::: tip 💡 Did you know that…
- **XPath appeared in 1999**, as a W3C standard for XML documents. It was designed for structured data, not for interfaces that change every sprint.
- **Many CSS-in-JS frameworks** (styled-components, Emotion) generate classes such as `css-1x2y3z`, which change with every build. A locator based on them can fail without any visible change.
- **Selenium 4 added relative locators** (`above`, `below`, `toLeftOf`, `toRightOf`, `near`), based on visual position. They are useful, but they still depend on layout.
- **Playwright removed the `_react` and `_vue` selectors** in version 1.58. The team recommends user-facing locators instead.
:::

### 5.8 📖 Applied Story: "Renovating the apartment"

::: info 📖 The furniture moves, the people stay
You have a list of instructions for the friend who waters your plants: "the third room on the left, the second shelf, the pot in the corner". After the renovation, the rooms are different, and your friend waters an empty pot.
The good instruction is "the ficus in the living room". The renovation changes the shelves, not the ficus. A CSS redesign is a renovation: the classes, the `div`s and the order change, while the "Șterge" button of your task stays the same.
:::

### 5.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"You inherit a suite of 400 Selenium tests with absolute XPaths, which fail on every release. How do you migrate it without stopping deliveries?"
:::

**Your engineer's answer:** *"I don't rewrite everything at once. First I measure: which tests fail most often and for what reason. I start with the critical tests that fail often and rewrite them in Playwright with user-facing locators, and I remove the old ones only after the new version has run stably in CI for a few days. In parallel, I agree a contract with the Frontend team: roles and accessible labels on the interactive elements and `data-testid` where there is no semantics. I add a hygiene script to the pipeline that forbids XPath, CSS classes and `nth()` in new files, so the technical debt does not grow while I am reducing it."*

### 5.10 🤖 The Engineer's Mindset in the AI Era: automated refactoring

::: warning 🛡️ QA vs. AI: the refactoring that changes behaviour
**The trap:** You ask the AI to "rewrite the tests with getByRole" and you get clean code, but with hidden side effects: `nth(5)` becomes `first()` (a different row), a `toHaveCount(4)` disappears "for simplicity", and `exact: true` is missing, so "Salvează" also matches "Se salvează...". The tests pass, but they check something other than before.
**How a QA engineer thinks:** A refactoring does not change **what** the test checks, only **how** it finds the elements. The engineer asks for a diff in small steps, runs the suite after each step and checks that the number of assertions has stayed the same. Then they run the hygiene script and, ideally, break the application on purpose once, to see that the new test fails where the old one failed.
**Your market value:** Teams adopt AI for large migrations. The engineer who knows how to check that a migration preserves coverage is the one who gets trusted with the migration.
:::

### 5.11 Practical Exercises

**Exercise 1 – Fix the lab.** Rewrite the test from `tests/locator-lab/05-css-xpath.spec.ts` so that it passes the hygiene script, keeping the three count checks in a single one.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 5.16** · 📄 `tests/s11/05-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('the list has 5 rows, without CSS and without XPath', async ({ page }) => {
  await page.goto('/');
  const list = page.getByTestId('task-list');
  await expect(list.getByRole('listitem')).toHaveCount(5);
});
```

`getByTestId('task-list')` (the container, with no data in the testid) replaces `#task-list`, and `getByRole('listitem')` replaces `li.task-item`.

**Exercise 2 – The locator from DevTools.** A colleague suggests `page.locator('xpath=/html/body/main/section[1]/form/div/button')` for the save button. Write the correct version and explain, in one sentence, what it checks in addition.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 5.17** · 📄 `tests/s11/05-exercitii.spec.ts (new test)`

```ts
test('the save button, found by role and name', async ({ page }) => {
  await page.goto('/');
  const saveButton = page.getByRole('button', { name: 'Salvează', exact: true });
  await expect(saveButton).toBeDisabled();
  await expect(saveButton).toHaveText('Salvează');
});
```

The correct version checks that the element is a button and that it is named "Salvează"; the XPath would find any element located in that position, even after a change of text or type.

**Exercise 3 – Three tests, one policy.** Run the hygiene script on your own file from the M10 homework (`tests/task-tracker-e2e.spec.ts`). Which new rules fail and how would you fix them?

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 5.18** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-e2e.spec.ts
```

On the M10 reference solution the "CSS class or ID" rule fails, on the lines with `.locator('.task-item')` and `locator('.task-title')`. The fix: `getByRole('listitem')` instead of `.locator('.task-item')`, `row.getByText(title)` instead of `.locator('.task-title')`, and `checkbox-task-1` and `delete-btn-1` are replaced by the row filtered by title plus `getByRole('checkbox')` / `getByRole('button', { name: 'Șterge' })`. This is exactly the subject of the M11 homework.

## Chapter 6: Session 11 Homework & QualiAdept Cloud Evaluation Platform

### 6.1 Homework (Session 11 Project)

#### 🎯 Homework Objective

You refactor a "legacy" E2E suite, full of fragile selectors (XPath, CSS classes, `.nth()` indexes), into a modern, resilient suite in the file `tests/task-tracker-locators.spec.ts`. You apply the **Playwright Locator Pyramid** (`getByRole`, `getByPlaceholder`, `getByLabel`, `getByText`, `getByTestId` only as a safety net), **chaining & `.filter({ hasText })`** to work on dynamically created rows (with an ID generated by `Date.now()`) and the strict **Zero Fragile Selectors & Clean Code** policy.

#### 🏢 The Business Scenario

::: info 📝 The team's Lead QA Architect writes to you on Slack:
"Your S10 suite has already caught two regressions, but the Frontend team is preparing a CSS redesign next week: the classes `.task-item`, `.task-title`, `.task-check` and `.btn-delete` will change. If the tests depend on CSS classes or XPath, the whole pipeline breaks at the first style refactor. On top of that, for a new task created in a test, the ID in `data-testid` is generated with `Date.now()`, so you can't hardcode it. Take the legacy file `tests/task-tracker-locators.spec.ts`, rewrite it exclusively with **user-facing locators** (`getByRole`, `getByPlaceholder`, `getByLabel`, `getByText`) and **row filtering (`.filter({ hasText })`)**, remove every CSS/XPath `.locator(...)` or `.nth()` and make sure all 3 flows (creating, completing and deleting a dynamically created task) pass green in Chromium."
:::

**Execution note:** You work locally, in the `task-tracker-e2e` project from S9/S10 (your `playwright.config.ts` config stays unchanged), where you run the suite with `npx playwright test tests/task-tracker-locators.spec.ts` against the **Task Tracker v1.1** application (`https://tasktracker.qualiadept.eu`). The starter code below is also in the session repository (**https://github.com/gdatcu/qualiadept-s11-locatori.git**), in `tests/tema/task-tracker-locators.spec.ts`; in your project you save it as `tests/task-tracker-locators.spec.ts`. On the `certify.qualiadept.eu` platform, the Module 11 Workspace has a single file, `task-tracker-locators.spec.ts`, which starts with the legacy starter below and is evaluated in **two stages** (Stage 1: Static Hygiene Gate + Stage 2: real Playwright execution in Chromium). Attention: the starter intentionally contains fragile selectors (XPath, CSS classes, `.nth()`) and a `waitForTimeout()`. All of them must be removed completely, including from comments, before Submit.

::: warning ⚠️ Before Submit: delete all TODO comments
The TODO comments in the starter contain examples of forbidden code (`waitForTimeout`, `.locator('.task-item')`, `.nth()`). Requirement 10 is checked against the **entire text** of the file, including comments, so one forgotten TODO makes the whole homework fail. Delete them as you solve each step.
:::

**📋 Code 6.01** · 📄 `tests/tema/task-tracker-locators.spec.ts`

```ts
// Module 11 – Locator Philosophy (refactoring away from fragile selectors)
// Complete TODOs 1–10. Delete all TODO comments before Submit!
import { test, expect } from '@playwright/test';

// TODO 2: group all tests in a test.describe with a descriptive title.

// TODO 3: move the setup into a test.beforeEach that:
//   - registers page.addLocatorHandler for the promo close button;
//   - navigates relatively with await page.goto('/');
//   - deterministically waits for the 5 initial rows with getByRole('listitem').

test('test', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000); // TODO 10: remove the hard wait

  // TODO 4 + 5: getByPlaceholder, getByLabel / combobox and getByRole('button').
  await page.locator('//input[@id="task-name"]').fill('Semantic locator audit');
  await page.locator('#task-priority').selectOption('high');
  await page.locator('.input-group button').click();

  // TODO 6: the new row with getByRole('listitem').filter({ hasText: ... }),
  //         without .locator('.task-item') and without .nth().
  const newRow = page.locator('.task-item').nth(5);
  await expect(newRow).toBeVisible();
});

// TODO 7: a completion test with getByRole('checkbox')
//         (directly with { name } or by chaining on the filtered row).
// TODO 8: a test that creates a new task (with dynamic ID Date.now())
//         and deletes it by chaining: the filtered row +
//         .getByRole('button', { name: 'Șterge' }).click().
// TODO 9: at least 3 isolated tests with descriptive titles (min. 8 characters).
```

::: info 🔍 What the platform runs in Stage 2
The runner uses its **own**, locked `playwright.config.ts`: `baseURL: 'https://tasktracker.qualiadept.eu'`, `testIdAttribute: 'data-testid'`, a single `chromium` project (`devices['Desktop Chrome']`), `timeout: 30_000`, `expect: { timeout: 8_000 }`, `actionTimeout: 10_000`, `navigationTimeout: 15_000`, `retries: 0`, `workers: 1`, `fullyParallel: false`, `forbidOnly: true`. With no retries, an unstable test fails on the first attempt. The runner has **Playwright 1.52**: do not use in the homework methods introduced after this version (`locator.visible()`, `locator.within()`, the `description` option of `getByRole`, `page.ariaSnapshot()`).
:::

::: warning ⚠️ Diacritics must be identical to those in the application
The application writes "Șterge" and "Nu, mulțumesc" with Ș and ț **with a comma below** (U+0218, U+021B). If your keyboard produces Ş or ţ **with a cedilla**, Stage 1 may pass, but in Stage 2 the locator does not find the button and the test times out. Copy the texts from the application or from this material.
:::

#### 📋 Technical Requirements (Acceptance Criteria for the validation platform)

1. **Runner import:** `import { test, expect } from '@playwright/test';`
2. **Suite organisation:** all tests are grouped in a `test.describe('<descriptive title>', () => { ... })` with a title of at least 3 characters.
3. **Common setup (`beforeEach`):** a `test.beforeEach(async ({ page }) => { ... })` that registers `page.addLocatorHandler(...)` for the promotional pop-up (`getByRole('button', { name: /Nu, mulțumesc/i })` or `getByTestId('close-promo-btn')`), navigates relatively with `await page.goto('/')` and confirms that the 5 initial rows have loaded using `page.getByRole('listitem')`.
4. **Semantic locators for the form:** you fill in the task name with `getByPlaceholder(...)` (or `getByRole('textbox')`) and choose the priority `'high'` (or `'Ridicată'`) using `getByLabel('Prioritate')` or `getByRole('combobox', { name: /Prioritate/i })`.
5. **User-facing button:** you check and click the save button using `getByRole('button', { name: /Salvează/i })`, verifying the `toBeDisabled()` / `toBeEnabled()` state.
6. **Semantic row filtering (`.filter({ hasText })`):** you locate a task's row without CSS classes and without `.nth()`, using `page.getByRole('listitem').filter({ hasText: ... })`, and verify that the priority label is displayed (`getByText('Ridicată')` or `toContainText('Ridicată')`).
7. **Semantic checkbox (`getByRole('checkbox')`):** in a dedicated test, you check and uncheck a task using `getByRole('checkbox', ...)` (directly with `{ name: /Finalizat: .../i }` or by chaining from the filtered row), followed by `check()` + `toBeChecked()` and `uncheck()` + `not.toBeChecked()`.
8. **Chaining for dynamic deletion:** you create a new task (whose `data-testid` is generated dynamically with `Date.now()`), isolate its row with `getByRole('listitem').filter({ hasText: ... })`, click the `Șterge` button by chaining (`.getByRole('button', { name: /Șterge/i }).click()`) and confirm that the row disappears (`toHaveCount(0)`, `not.toBeAttached()`, `toBeHidden()` or `not.toBeVisible()`).
9. **Suite structure:** at least 3 independent tests of the form `test('...', async ({ page }) => { ... })`, each with a descriptive title of at least 8 characters (not `'test'`).
10. **Zero Fragile Selectors & Clean Code Policy (strict QA rule):** fragile selectors are forbidden in the file (`.locator('//`, `xpath=`, `.locator('.`, `.locator('#`, `.locator('div|ul|li|span|button|input`, `.nth(`), as are the anti-patterns from S9–S10 (`page.pause()`, `waitForTimeout()`, `{ force: true }`, absolute URLs in `page.goto(...)`, `expect(await ...)`). Any occurrence, **including in a comment**, makes the automatic validation fail.

#### 💡 QA Automation Analogy (Why this is vital for the next sessions)

- **The link with S9 & S10:** You keep exactly the architecture from S9 (`playwright.config.ts`) and the `describe` + `beforeEach` + `addLocatorHandler` structure from S10, but you completely remove the dependency on CSS classes (`.task-item`, `.task-title`) and hardcoded IDs (`delete-btn-1`, `checkbox-task-1`).
- **In Session 12 (Web-First Assertions):** On exactly these semantic locators you will build advanced assertions on state, visibility, iFrames and native browser dialogs.
- **In Session 13 (Page Object Model):** The locators defined today (`getByPlaceholder`, `getByLabel`, `getByRole`, `getByRole('listitem').filter({ hasText })`) become the `private readonly` properties of the `TaskTrackerPage` class and the methods `addTask(name, priority)`, `completeTask(name)`, `deleteTask(name)`, which identify any task by name, not by a fragile numeric ID.
- **In Session 19 (CI/CD):** The suite runs headless in GitHub Actions and survives the application's CSS redesigns, with no flaky tests.

#### How to Self-Validate (Submitting the Homework)

**Step 1:** Run the suite locally and check the HTML report.

**📋 Code 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-locators.spec.ts --project=chromium
npx playwright show-report
```

**Step 2:** Check code hygiene (no fragile selectors, no `page.pause()` or `waitForTimeout()`). If you work in the S9/S10 project, first copy the new version of `scripts/check-hygiene.mjs` from the S11 repository (5.6); the S10 script does not know the selector rules.

**📋 Code 6.03** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-locators.spec.ts
```

**Step 3:** Go to `certify.qualiadept.eu` and sign in with your GitHub account.

**Step 4:** In the Dashboard, open **Module 11 – Locator Philosophy** and click **Open Workspace**.

**Step 5:** Paste the contents of the file `tests/task-tracker-locators.spec.ts` into the `task-tracker-locators.spec.ts` editor and click **Submit**.

**Step 6 (Two-Stage Feedback):** The platform first runs **Stage 1 (Static Hygiene Gate)** in about 50 ms. If all 10 static checks pass, it automatically sends the suite to **Stage 2 (Playwright Cloud Runner, real Chromium)**, against `https://tasktracker.qualiadept.eu`. At 100% in both stages you get the green banner and Module 12 is unlocked. If Stage 1 does not pass, the runner does not start: read the criterion's message, fix it locally and resubmit.

### 6.2 Bonus Challenge (Mid Level): Strict Mode, `filter({ has })` and `getByRole('heading')`

Add to the same `describe` (the bonus is not checked by the platform):
- a test that checks the application header with `getByRole('heading', { name: 'QA Task Tracker', level: 1 })` and the network status with `getByText('API Online')`;
- a test that **checks two tasks** (for example "delectus aut autem" and "et porro tempora"), then uses `page.getByRole('listitem').filter({ has: page.getByRole('checkbox', { checked: true }) })` to verify, with `toHaveCount(2)`, that exactly two tasks are marked as completed.

### 6.3 🗝️ Answer Keys (Solutions & Explanations)

**The Golden Rule:** don't read the solution before trying on your own for at least 30 minutes!

**📋 Code 6.04** · 📄 `tests/task-tracker-locators.spec.ts (solution)`

```ts
import { test, expect } from '@playwright/test';                   // Requirement 1

test.describe('Task Tracker – Semantic locators and filtering (M11)', () => {
  test.beforeEach(async ({ page }) => {                            // Requirement 3
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  // Requirement 9: descriptive titles, each test isolated
  test('creates an urgent task with semantic locators', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...'); // 4
    const priority = page.getByLabel('Prioritate', { exact: true });     // 4
    const saveButton = page.getByRole('button', {                        // 5
      name: 'Salvează',
      exact: true,
    });

    await expect(saveButton).toBeDisabled();
    await input.fill('Semantic locator audit');
    await priority.selectOption('high');
    await expect(saveButton).toBeEnabled();
    await saveButton.click();

    const newRow = page.getByRole('listitem')                            // 6
      .filter({ hasText: 'Semantic locator audit' });
    await expect(newRow).toBeVisible();
    await expect(newRow.getByText('Ridicată')).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  test('checks and unchecks a task via its checkbox', async ({ page }) => {
    const row = page.getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const checkbox = row.getByRole('checkbox');                          // 7

    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  test('creates and deletes a task with a dynamic ID', async ({ page }) => {
    const taskName = 'Temporary task to delete';
    await page.getByPlaceholder('ex: Testare validare login...').fill(taskName);
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const row = page.getByRole('listitem').filter({ hasText: taskName }); // 8
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Șterge' }).click();           // 8
    await expect(row).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });
});
```

| Requirement | Why it is written this way |
|---|---|
| 3 | `getByRole('button', { name: 'Nu, mulțumesc' })` and `getByRole('listitem')` completely remove `.locator('.task-item')` from `beforeEach`. `toHaveCount(5)` makes the order deterministic: we don't act until the GET data arrives. |
| 4–5 | In Task Tracker v1.1, the `<input>` has a `placeholder`, the `<select>` has `aria-label="Prioritate"`, and the button has the implicit role `button` with the accessible name "Salvează". `exact: true` is explained in the box below. |
| 6 | `.filter({ hasText })` on `getByRole('listitem')` survives changes in row order and renamed CSS classes, unlike `.nth(5)`. |
| 7 | `row.getByRole('checkbox')` (or `page.getByRole('checkbox', { name: /Finalizat: delectus aut autem/i })`) uses the accessibility tree directly. |
| 8 | For a task created during the test, `app.js` generates `delete-btn-${Date.now()}`. The chaining `row.getByRole('button', { name: 'Șterge' })` solves the real problem of dynamic IDs without depending on `data-testid`. The public API responds with 200 even to a DELETE on a non-existent ID, so the row is removed. |
| 10 | Forbidding CSS/XPath selectors and `.nth()` guarantees that the whole suite follows the Playwright philosophy. The solution's comments contain no forbidden word. |

::: info 🔍 Why `exact: true` for "Salvează" and for "Prioritate"?
Without `exact`, the name is matched as a **case-insensitive substring**. Two concrete consequences in Task Tracker:
- During the POST request, the button is named "Se salvează...", and `{ name: 'Salvează' }` finds it then too. To be sure the button has returned to its initial state, the name must match exactly.
- Every checkbox has the label "Finalizat: &lt;titlu&gt;". A task named "Verific prioritatea" (kept in Romanian on purpose, because it contains "prioritate") makes `getByLabel('Prioritate')` find **two** elements (strict mode violation). `getByLabel('Prioritate', { exact: true })` finds only the select.
Both variants are accepted by the platform; `exact: true` is the robust one.
:::

**Solution – Bonus Challenge:**

**📋 Code 6.05** · 📄 `tests/task-tracker-locators.spec.ts (bonus, in the same describe)`

```ts
  test('app header and network status are displayed', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'QA Task Tracker', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText('API Online')).toBeVisible();
  });

  test('exactly two checked tasks appear as completed', async ({ page }) => {
    await page.getByRole('checkbox', { name: /Finalizat: delectus/ }).check();
    await page.getByRole('checkbox', { name: /Finalizat: et porro/ }).check();

    const completedRows = page.getByRole('listitem').filter({
      has: page.getByRole('checkbox', { checked: true }),
    });
    await expect(completedRows).toHaveCount(2);
  });
```

The locator inside `has` is evaluated relative to each row, so the rows kept are exactly those that contain a checked checkbox. If you hadn't checked anything beforehand, `toHaveCount(2)` would have failed after 8 seconds (the `expect` timeout in Stage 2).

## Chapter 7: Workbook S11 – Progressive Exercises

📈 **Goal of this chapter:** you practise user-facing locators on Task Tracker v1.1, from simple to complex. Each exercise is followed by its complete solution. All solutions follow the **Zero Fragile Selectors & Clean Code Policy** and are in the repository, in `tests/s11/`.

### 💻 Exercise 1: The page's business card

**Your mission:** In a single test, check the initial state of the page using only `getByRole`, `getByPlaceholder` and `getByText`: the level 1 heading, the "API Online" status, the two level 2 headings in order, the empty field, the default priority `medium`, the disabled "Salvează" button and the 5 rows.

**🗝️ Solution – Exercise 1** *(try it yourself before reading)*

**📋 Code 7.01** · 📄 `tests/s11/07-wb1-carte-de-vizita.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('initial state of the app, read like a user', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 }))
    .toHaveText('QA Task Tracker');
  await expect(page.getByRole('banner').getByText('API Online')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
  await expect(page.getByPlaceholder('validare login')).toHaveValue('');
  await expect(page.getByLabel('Prioritate', { exact: true }))
    .toHaveValue('medium');
  await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
    .toBeDisabled();
  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

### 💻 Exercise 2: Check by name

**Your mission:** Check tasks 2 and 4 using `getByLabel` with their full names, then verify: 2 checked checkboxes, 3 unchecked, and the titles of the checked tasks have the `completed` class.

**🗝️ Solution – Exercise 2** *(try it yourself before reading)*

**📋 Code 7.02** · 📄 `tests/s11/07-wb2-bifa-dupa-nume.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('two tasks checked by their label', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');

  const titles = ['quis ut nam facilis et officia qui', 'et porro tempora'];
  for (const title of titles) {
    await page.getByLabel(`Finalizat: ${title}`).check();
  }

  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
  for (const title of titles) {
    await expect(page.getByText(title, { exact: true })).toHaveClass(/completed/);
  }
});
```

### 💻 Exercise 3: Three priorities, one test

**Your mission:** From an array of objects, add three tasks ("One – Scăzută", "Two – Medie", "Three – Ridicată") with the matching priorities. For each row, check the priority label and, at the end, the total number of rows.

**🗝️ Solution – Exercise 3** *(try it yourself before reading)*

**📋 Code 7.03** · 📄 `tests/s11/07-wb3-trei-prioritati.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const tasks = [
  { name: 'One – Scăzută', value: 'low', label: 'Scăzută' },
  { name: 'Two – Medie', value: 'medium', label: 'Medie' },
  { name: 'Three – Ridicată', value: 'high', label: 'Ridicată' },
];

test('three tasks with different priorities', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(5);

  for (const [i, { name, value, label }] of tasks.entries()) {
    await page.getByPlaceholder('validare login').fill(name);
    await page.getByLabel('Prioritate', { exact: true }).selectOption(value);
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(rows).toHaveCount(6 + i);

    const row = rows.filter({ hasText: name });
    await expect(row.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(rows).toHaveCount(8);
});
```

The `toHaveCount(6 + i)` assertion inside the loop matters: it waits for the POST to finish before the next task. Without it, the second `fill` could start while the button still reads "Se salvează...".

### 💻 Exercise 4: Active and completed

**Your mission:** Check three tasks, verify 3 completed and 2 active with `filter({ has })` / `filter({ hasNot })`, then uncheck one and verify the new counts.

**🗝️ Solution – Exercise 4** *(try it yourself before reading)*

**📋 Code 7.04** · 📄 `tests/s11/07-wb4-active-finalizate.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('counter of active and completed tasks', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');

  const rows = page.getByRole('listitem');
  const checked = page.getByRole('checkbox', { checked: true });
  const completedRows = rows.filter({ has: checked });
  const activeRows = rows.filter({ hasNot: checked });

  for (const fragment of ['delectus', 'fugiat', 'laboriosam']) {
    await rows.filter({ hasText: fragment }).getByRole('checkbox').check();
  }
  await expect(completedRows).toHaveCount(3);
  await expect(activeRows).toHaveCount(2);

  await rows.filter({ hasText: 'fugiat' }).getByRole('checkbox').uncheck();
  await expect(completedRows).toHaveCount(2);
  await expect(activeRows).toHaveCount(3);
});
```

### 💻 Exercise 5: Delete everything that contains the word "et"

**Your mission:** Delete all tasks whose title contains the whole word "et". Use a regex filter with word boundaries (so that, in the future, the filter does not catch words such as "etape" or "budget") and a loop that waits after each deletion.

**🗝️ Solution – Exercise 5** *(try it yourself before reading)*

**📋 Code 7.05** · 📄 `tests/s11/07-wb5-sterge-cu-filtru.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('deleting all tasks that contain the word "et"', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);

  const withEt = page.getByRole('listitem').filter({ hasText: /\bet\b/ });
  await expect(withEt).toHaveCount(3);

  for (let remaining = 3; remaining > 0; remaining--) {
    await withEt.first().getByRole('button', { name: 'Șterge' }).click();
    await expect(withEt).toHaveCount(remaining - 1);
  }
  await expect(page.getByRole('listitem')).toContainText([
    'delectus aut autem',
    'fugiat veniam minus',
  ]);
});
```

`\b` marks the word boundary: the "et" in "facilis et officia" matches, but a new task called "Budget 2027" would not be deleted. Today, the three rows found are the same as with `hasText: 'et'` (1.3); the difference shows up when the data changes. The loop does not use `count()` as its condition, because `count()` does not wait: after the click, the row is still in the DOM until the DELETE responds.

### 💻 Exercise 6: Simulated redesign

**Your mission:** Simulate a redesign: from the browser, rename the IDs `task-list`, `task-name` and `task-priority` (add the suffix `-v2`). Prove that a complete flow (create with a priority, check, delete) still passes with your locators.

**🗝️ Solution – Exercise 6** *(try it yourself before reading)*

**📋 Code 7.06** · 📄 `tests/s11/07-wb6-redesign-simulat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('semantic locators survive changed IDs', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);

  // "Redesign": the IDs change; the app keeps its JS references
  await page.evaluate(() => {
    for (const id of ['task-list', 'task-name', 'task-priority']) {
      document.getElementById(id)?.setAttribute('id', `${id}-v2`);
    }
  });

  await page.getByPlaceholder('validare login').fill('After redesign');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const row = page.getByRole('listitem').filter({ hasText: 'After redesign' });
  await expect(row.getByText('Ridicată', { exact: true })).toBeVisible();
  await row.getByRole('checkbox').check();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await row.getByRole('button', { name: 'Șterge' }).click();
  await expect(row).toHaveCount(0);
});
```

The code in `page.evaluate` runs **inside the app**; it is not a locator: it simulates the Frontend team's work. We chose the IDs because `app.js` keeps the elements in variables at startup, so the app still works after the rename. A CSS locator such as `#task-list` would have failed immediately.

### 💻 Exercise 7: The Grand Finale – the suite without a single CSS selector

**Your mission:** Write a complete suite, organised with `test.describe` and `beforeEach`, that uses typed helper functions (preparation for the POM in S13): `rowFor(page, name)` returns the row's `Locator`, and `addTask(page, name, priority)` creates a task and waits for its row. Cover: creation with each priority, completion, deletion, validation and the button state during saving. At the end, run the hygiene script on the file.

**🗝️ Solution – Exercise 7** *(try it yourself before reading)*

**📋 Code 7.07** · 📄 `tests/s11/07-wb7-marea-finala.spec.ts`

```ts
import { test, expect, type Page, type Locator } from '@playwright/test';

type Priority = 'low' | 'medium' | 'high';
const LABELS: Record<Priority, string> = {
  low: 'Scăzută', medium: 'Medie', high: 'Ridicată',
};

const rowFor = (page: Page, name: string): Locator =>
  page.getByRole('listitem').filter({ hasText: name });

const addTask = async (
  page: Page, name: string, priority: Priority = 'medium',
): Promise<Locator> => {
  await page.getByPlaceholder('validare login').fill(name);
  await page.getByLabel('Prioritate', { exact: true }).selectOption(priority);
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  const row = rowFor(page, name);
  await expect(row).toBeVisible();
  return row;
};

test.describe('Task Tracker – S11 Grand Finale (zero CSS selectors)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (button) => {
      await button.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  for (const priority of ['low', 'medium', 'high'] as const) {
    test(`create with priority ${LABELS[priority]}`, async ({ page }) => {
      const row = await addTask(page, `Final ${priority}`, priority);
      await expect(row.getByText(LABELS[priority], { exact: true }))
        .toBeVisible();
      await expect(row).toHaveAttribute('data-priority', priority);
    });
  }

  test('completing a new task via its checkbox', async ({ page }) => {
    const row = await addTask(page, 'To complete');
    await row.getByRole('checkbox').check();
    await expect(row.getByText('To complete')).toHaveClass(/completed/);
  });

  test('deleting a new task with a dynamic ID', async ({ page }) => {
    const row = await addTask(page, 'To delete in the finale');
    await row.getByRole('button', { name: 'Șterge' }).click();
    await expect(row).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('validation of the empty field', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('x');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
  });

  test('button returns to "Salvează" after the POST', async ({ page }) => {
    await addTask(page, 'Button state');
    const button = page.getByRole('button', { name: /salvează/i });
    await expect(button).toHaveText('Salvează');
    await expect(button).toBeDisabled();
  });
});
```

**📋 Code 7.08** · 📄 `Terminal`

```bash
npx playwright test tests/s11/07-wb7-marea-finala.spec.ts --project=s11-exemple
npm run check:hygiene -- tests/s11/07-wb7-marea-finala.spec.ts
```

The suite has 7 tests (3 generated by the loop + 4), all isolated through `beforeEach`. The `rowFor` and `addTask` functions are the first step towards the `TaskTrackerPage` class in Session 13: the same code, moved into a class. The hygiene script reports "no problems". In the last test, the regex `/salvează/i` finds the button regardless of its state, and `toHaveText('Salvează')` confirms, with retries, that it has returned to its initial text.

## Chapter 8: E2E Lab – Ready-to-Run Playwright Suites

### Learning objectives

::: info 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Run a multi-project Playwright setup in which **no test** uses CSS, XPath or `nth()`.
- Apply user-facing locators on three different applications: Task Tracker, TodoMVC and SauceDemo.
- Recognise the semantic differences between applications (for example, `listitem` also in the TodoMVC footer).
- Use "on-demand" projects (`default: false`) for code with intentional mistakes.
- Quickly diagnose the typical locator errors: 0 matches, *strict mode violation*, wrong diacritics.
:::

### 8.1 What the lab contains

The lab is in `S11 - Laborator E2E.zip` and in the public repository **https://github.com/gdatcu/qualiadept-s11-locatori.git**.

**📋 Code 8.01** · 📄 `Repository structure`

```text
qualiadept-s11-locatori/
├── playwright.config.ts          ← 8 projects (2 on demand only)
├── package.json                  ← npm scripts
├── scripts/check-hygiene.mjs     ← Zero Fragile Selectors & Clean Code Policy
├── task-tracker/                 ← local copy of Task Tracker v1.1
└── tests/
    ├── helpers/chaos.ts          ← the pop-up handler, with getByRole
    ├── s11/                      ← examples and solutions from chapters 1–7
    ├── task-tracker/             ← Suite A (Chromium, Firefox, WebKit)
    ├── todomvc/                  ← Suite B (public application)
    ├── saucedemo/                ← Suite C (public application)
    ├── locator-lab/              ← intentional mistakes (on demand)
    └── tema/                     ← the M11 homework starter (on demand)
```

::: warning ⚠️ Public sites can change
TodoMVC (`demo.playwright.dev`) and SauceDemo (`saucedemo.com`) are training applications maintained by other teams. Their texts, attributes or structure can change without notice. The tests on them are for practice and **are not part of the team's CI**; Suite A runs on our own application.
:::

### 8.2 Starting the lab step by step

**📋 Code 8.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s11-locatori.git
cd qualiadept-s11-locatori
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
    // Examples and solutions from chapters 1–7, Chromium only
    {
      name: 's11-exemple',
      testDir: './tests/s11',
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
    // Suite C – SauceDemo, which uses the data-test attribute
    {
      name: 'saucedemo',
      testDir: './tests/saucedemo',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
        testIdAttribute: 'data-test',
      },
    },
    // On demand only (default: false): intentional mistakes, homework starter
    {
      name: 'locator-lab',
      testDir: './tests/locator-lab',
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

  // Local only (BASE_URL=http://localhost:3000): start the copy in ./task-tracker
  webServer: RUN_LOCALLY
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

**📋 Code 8.04** · 📄 `package.json`

```json
{
  "name": "qualiadept-s11-locatori",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Session 11: Locator Philosophy",
  "engines": { "node": ">=22" },
  "scripts": {
    "test": "playwright test",
    "test:tracker": "playwright test --project=task-tracker-chromium --project=task-tracker-firefox --project=task-tracker-webkit",
    "test:exemple": "playwright test --project=s11-exemple",
    "test:todomvc": "playwright test --project=todomvc",
    "test:saucedemo": "playwright test --project=saucedemo",
    "test:lab": "playwright test --project=locator-lab",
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

| Script | What it runs |
|---|---|
| `npm test` | The default projects: Suite A × 3 browsers, the examples, TodoMVC, SauceDemo |
| `npm run test:tracker` | Suite A only, on the 3 browsers |
| `npm run test:exemple` | The examples and solutions from chapters 1–7 |
| `npm run test:lab` | `locator-lab`: the tests that fail on purpose or break the policy |
| `npm run test:tema` | The homework starter (after you have solved the TODOs) |
| `npm run check:hygiene` | Zero Fragile Selectors & Clean Code Policy on `tests/` |

**📋 Code 8.05** · 📄 `tests/helpers/chaos.ts`

```ts
import type { Page } from '@playwright/test';

// The Chaos pop-up (S6) appears 2-6 seconds after loading and covers the page.
// From S11 on, we find it by what the user sees: the "Nu, mulțumesc" button.
export const closePromoAutomatically = async (page: Page): Promise<void> => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
};
```

### 8.3 Suite A – Task Tracker v1.1

| File | What it covers |
|---|---|
| `roluri.spec.ts` | Page structure in the accessibility tree, accessible names, `toHaveRole` |
| `formular-semantic.spec.ts` | The form without testids: placeholder, label, role, `exact: true` |
| `lista-filtrare.spec.ts` | `filter` (`hasText`, `has`, `hasNot`), deleting a task with a dynamic ID, whole lists |
| `a11y-harta.spec.ts` | `toMatchAriaSnapshot` on the header, the names of all checkboxes, the documented gaps |
| `chaos-semantic.spec.ts` | The Chaos pop-up found by its title and button, deterministic with `page.clock` |

#### A1. Roles and accessible names

**📋 Code 8.06** · 📄 `tests/task-tracker/roluri.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – roles and names', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('page structure: banner, main, headings, list', async ({ page }) => {
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 }))
      .toHaveText('QA Task Tracker');
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
    await expect(page.getByRole('list')).toHaveCount(1);
  });

  test('form controls have the right role and name', async ({ page }) => {
    await expect(page.getByRole('combobox', { name: 'Prioritate' }))
      .toHaveValue('medium');
    await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
      .toBeDisabled();
    await expect(page.getByTestId('input-task-name')).toHaveRole('textbox');
  });

  test('each row has a checkbox and a Șterge button', async ({ page }) => {
    await expect(page.getByRole('checkbox')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Șterge' })).toHaveCount(5);
  });
});
```

#### A2. The form, without testids

**📋 Code 8.07** · 📄 `tests/task-tracker/formular-semantic.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – the form with semantic locators', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('the button is enabled on the first letter', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Salvează', exact: true });
    await expect(saveButton).toBeDisabled();
    await page.getByPlaceholder('validare login').fill('A');
    await expect(saveButton).toBeEnabled();
  });

  test('an urgent task appears with the Ridicată label', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – urgent');
    await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const row = page.getByRole('listitem').filter({ hasText: 'Lab – urgent' });
    await expect(row.getByText('Ridicată', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Prioritate', { exact: true }))
      .toHaveValue('medium');
  });

  test('the cleared field shows the error', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('temporary');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
  });
});
```

#### A3. The list: filtering and dynamic deletion

**📋 Code 8.08** · 📄 `tests/task-tracker/lista-filtrare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – filtering the list', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('the 5 initial tasks, in order', async ({ page }) => {
    await expect(page.getByRole('listitem')).toContainText([
      'delectus aut autem',
      'quis ut nam facilis',
      'fugiat veniam minus',
      'et porro tempora',
      'laboriosam mollitia',
    ]);
  });

  test('has / hasNot separate the completed tasks', async ({ page }) => {
    const rows = page.getByRole('listitem');
    const checked = page.getByRole('checkbox', { checked: true });
    await rows.filter({ hasText: 'et porro' }).getByRole('checkbox').check();
    await expect(rows.filter({ has: checked })).toHaveCount(1);
    await expect(rows.filter({ hasNot: checked })).toHaveCount(4);
  });

  test('a new task with a dynamic ID is deleted via its row', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – to delete');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const row = page.getByRole('listitem').filter({ hasText: 'Lab – to delete' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Șterge' }).click();
    await expect(row).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });
});
```

#### A4. The accessibility map

**📋 Code 8.09** · 📄 `tests/task-tracker/a11y-harta.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

test.describe('Task Tracker – the accessibility map', () => {
  test.beforeEach(async ({ page }) => {
    await closePromoAutomatically(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('the header matches the ARIA snapshot', async ({ page }) => {
    await expect(page.getByRole('banner')).toMatchAriaSnapshot(`
      - banner:
        - heading "QA Task Tracker" [level=1]
        - text: API Online
    `);
  });

  test('every checkbox is named "Finalizat: …"', async ({ page }) => {
    for (const checkbox of await page.getByRole('checkbox').all()) {
      await expect(checkbox).toHaveAccessibleName(/^Finalizat: /);
    }
  });

  test('gap A11Y-01: the name field has no label', async ({ page }) => {
    // When the team adds the label, the test fails: we update it to getByLabel.
    await expect(page.getByLabel('Numele task-ului')).toHaveCount(0);
  });
});
```

#### A5. The Chaos pop-up, by role

**📋 Code 8.10** · 📄 `tests/task-tracker/chaos-semantic.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – the Chaos pop-up, with semantic locators', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('the pop-up appears after at most 6 seconds', async ({ page }) => {
    const title = page.getByRole('heading', { name: 'Ofertă Specială' });
    await expect(title).toBeHidden();
    await page.clock.fastForward(6_000);
    await expect(title).toBeVisible();
  });

  test('the "Nu, mulțumesc" button closes the pop-up', async ({ page }) => {
    await page.clock.fastForward(6_000);
    await page.getByRole('button', { name: 'Nu, mulțumesc' }).click();
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(0);
    await page.getByPlaceholder('validare login').fill('After the pop-up');
    await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
      .toBeEnabled();
  });
});
```

### 8.4 Suite B – TodoMVC (public application)

TodoMVC has a useful surprise: the footer with the filters ("All", "Active", "Completed") is also a list, so `getByRole('listitem')` finds the three filters too. For the todo rows we use the `todo-item` test id, which is the application's explicit contract, and we filter with `hasText`.

**📋 Code 8.11** · 📄 `tests/todomvc/locatori.spec.ts`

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
  await addTodos(page, ['Buy milk', 'Pay the bill']);
});

test.describe('TodoMVC – semantic locators', () => {
  test('a todo is checked via the checkbox in its row', async ({ page }) => {
    const row = page.getByTestId('todo-item')
      .filter({ hasText: 'Pay the bill' });
    await row.getByRole('checkbox', { name: 'Toggle Todo' }).check();
    await expect(row).toHaveClass(/completed/);
    await expect(page.getByTestId('todo-count')).toContainText('1');
  });

  test('the Active filter hides the completed todos', async ({ page }) => {
    await page.getByTestId('todo-item').filter({ hasText: 'Buy milk' })
      .getByRole('checkbox', { name: 'Toggle Todo' }).check();
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.getByTestId('todo-item')).toHaveText(['Pay the bill']);
  });

  test('Clear completed deletes only what is checked', async ({ page }) => {
    await page.getByLabel('Mark all as complete').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByTestId('todo-item')).toHaveCount(0);
  });

  test('getByRole("listitem") also finds the footer filters', async ({ page }) => {
    await expect(page.getByTestId('todo-item')).toHaveCount(2);
    await expect(page.getByRole('listitem')).toHaveCount(5); // 2 todos + 3 filters
  });
});
```

### 8.5 Suite C – SauceDemo (public application)

**📋 Code 8.12** · 📄 `tests/saucedemo/locatori.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const login = async (page: Page, user: string): Promise<void> => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(user);
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
};

test.describe('SauceDemo – user-facing locators', () => {
  test('the locked-out user gets an error message', async ({ page }) => {
    await login(page, 'locked_out_user');
    await expect(page.getByText(/locked out/)).toBeVisible();
  });

  test('the product is added to the cart from its card', async ({ page }) => {
    await login(page, 'standard_user');
    const product = page.getByTestId('inventory-item')
      .filter({ hasText: 'Sauce Labs Backpack' });
    await product.getByRole('button', { name: 'Add to cart' }).click();

    await expect(product.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('sorting by price, chosen by the option label', async ({ page }) => {
    await login(page, 'standard_user');
    await page.getByTestId('product-sort-container')
      .selectOption({ label: 'Price (low to high)' });
    // The order IS the requirement: the first product must be the cheapest
    await expect(page.getByTestId('inventory-item').first()).toContainText('$7.99');
  });
});
```

#### The `locator-lab` project (on demand)

It contains two files that are **not** models to follow: `05-css-xpath.spec.ts` (Example 5.1, passes but breaks the policy) and the test below, which fails on purpose, so that you can see the full *strict mode violation* message (1.3 and L2).

**📋 Code 8.13** · 📄 `tests/locator-lab/01-strict-gresit.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { closePromoAutomatically } from '../helpers/chaos';

// Fails on purpose: the button locator finds 5 elements.
test('deleting a task with an ambiguous locator', async ({ page }) => {
  await closePromoAutomatically(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByRole('button', { name: 'Șterge' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

### 8.6 Running and interpreting the results

**📋 Code 8.14** · 📄 `Terminal`

```bash
npm test                                   # the default projects
npm run test:tracker                       # Suite A only, 3 browsers
npx playwright test --grep @smoke          # only the tests tagged @smoke
npm run test:lab                           # locator-lab: fails on purpose
npm run check:hygiene                      # the team policy on tests/
npm run report
```

| Project / group | Tests | Runs | Notes |
|---|---|---|---|
| Suite A (task-tracker-*) | 16 | 48 | 3 browsers; includes solutions L1 and L2 |
| s11-exemple | 73 | 73 | Chromium; the examples and solutions from chapters 1–7 |
| todomvc | 5 | 5 | Chromium; includes solution L3 |
| saucedemo | 5 | 5 | Chromium; includes Example 3.5 and solution L4 |
| **Total `npm test`** | | **131** | |
| locator-lab (on demand) | 2 | – | `01-strict-gresit` fails on purpose (strict mode) |

| Error | Cause and solution |
|---|---|
| `strict mode violation … resolved to N elements` | The locator is ambiguous. Narrow it down to the row (`filter({ hasText })`), add `exact: true` or a more precise role. Do not add `nth()`. |
| `Timeout … waiting for getByRole('button', { name: 'Şterge' })` | Diacritics with a cedilla (Ş, ţ). The application uses Ș and ț with a comma below: copy the text from the application. |
| `getByLabel('Prioritate')` finds 2 elements | A task contains "prioritate" in its title, and therefore in its checkbox label too. Use `exact: true`. |
| `toHaveCount(5)` on `getByRole('listitem')` gives 6 or more | On TodoMVC, the footer filters are also `listitem`. In Task Tracker: you are running against another version or you added `<li>` elements to the local copy. |
| `check:hygiene` reports lines with `TODO` | The rule also applies to comments. Delete the comments that contain forbidden code. |
| The test passes locally but fails in Stage 2 | You used a method introduced after Playwright 1.52 (`visible()`, `within()`, `description`), or the test depends on `retries` (Stage 2 runs without retries). |

### 8.7 💡 Did you know that...?

::: tip 💡 Did you know that…
- **TodoMVC** appeared in 2011 as a project for comparing JavaScript frameworks: the same application, written in dozens of frameworks. The version at `demo.playwright.dev` is the one used in the Playwright documentation itself.
- **SauceDemo** deliberately has "broken" users: `problem_user`, `performance_glitch_user`, `error_user`. Each one simulates a different type of defect, useful for training.
- **`default: false`** (Playwright 1.64) keeps a project in the config without running it on `npx playwright test`. That way, `locator-lab` and `tema` don't turn your daily run "red".
- **The same semantic locator can work on different applications.** `getByRole('button', { name: 'Add to cart' })` would find the button in any shop that names it that way, regardless of the framework used.
:::

### 8.8 📖 Applied Story: "The driver in three cities"

::: info 📖 The same licence, different road signs
A good driver drives just as safely in Cluj, in Vienna and in Lisbon. They don't memorise "the third street after the bakery"; they read the signs: "City Centre", "Airport", "Stop". The signs are the roles and the accessible names.
Sometimes the signs differ: in TodoMVC, the footer filters also look like a list. The driver doesn't panic: they look more carefully and narrow the search to the right area (`getByTestId('todo-item')`). Today's lab is exactly this drive through three cities.
:::

### 8.9 🧠 Interview Challenge (Technical Question)

::: info 📝 The interviewer
"Your test passes locally but fails in CI with «strict mode violation». What could be different, and how do you investigate?"
:::

**Your engineer's answer:** *"The message tells me how many elements the locator found and which ones they are. The typical causes: in CI the data is different (an environment with more records, so a short `hasText` finds several rows), the resolution is different (a mobile menu appears with another button of the same name), or a pop-up appears earlier on a slower machine. I open the trace from the CI artifacts, at the step that failed, and look at the DOM at that moment. I fix the locator rather than work around it: I narrow it down to the right area or use `exact: true`. Then I run locally with the same configuration as in CI: the same project, `workers: 1`, `retries: 0`."*

### 8.10 🤖 The Engineer's Mindset in the AI Era: suites for public sites

::: warning 🛡️ QA vs. AI: tests generated for a site the AI "saw" two years ago
**The trap:** An AI assistant knows from its training data what SauceDemo or TodoMVC looked like at some point. It will generate tests with IDs or texts that have since changed (`#add-to-cart-sauce-labs-backpack`, "ADD TO CART" in capitals), or with CSS classes from old versions.
**How a QA engineer thinks:** Treat every generated locator as a hypothesis. Open the application, use Pick Locator or `ariaSnapshot()` and confirm that the role and the name exist **today**. Prefer semantic locators, which survive implementation changes of an external site better.
**Your market value:** On real projects you often test integrations with systems you don't control (payments, maps, external authentication). The engineer who writes resilient locators for someone else's code reduces the maintenance work of the whole team.
:::

### 8.11 Practice exercises for the lab

**L1 – Counting after an addition.** In `lista-filtrare.spec.ts`, add a test that creates the task "Lab – L1" and checks that there are 6 "Șterge" buttons and 6 checkboxes, and that the new button is enabled.

**🗝️ Solution L1** *(try it yourself before reading)*

**📋 Code 8.15** · 📄 `tests/task-tracker/lista-filtrare.spec.ts (new test)`

```ts
  test('L1: a new task adds a checkbox and a Șterge button', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – L1');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    await expect(page.getByRole('button', { name: 'Șterge' })).toHaveCount(6);
    await expect(page.getByRole('checkbox')).toHaveCount(6);
    const row = page.getByRole('listitem').filter({ hasText: 'Lab – L1' });
    await expect(row.getByRole('button', { name: 'Șterge' })).toBeEnabled();
  });
```

**L2 – Fix the test from `locator-lab`.** The test in `tests/locator-lab/01-strict-gresit.spec.ts` fails with *strict mode violation*. Write the correct version in Suite A, deleting the task "et porro tempora".

**🗝️ Solution L2** *(try it yourself before reading)*

**📋 Code 8.16** · 📄 `tests/task-tracker/lista-filtrare.spec.ts (new test)`

```ts
  test('L2: deleting a specific task, without ambiguity', async ({ page }) => {
    const row = page.getByRole('listitem').filter({ hasText: 'et porro tempora' });
    await row.getByRole('button', { name: 'Șterge' }).click();
    await expect(row).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(4);
  });
```

The wrong version clicked `page.getByRole('button', { name: 'Șterge' })`, which finds 5 buttons. Narrowing it down to the row makes the locator unique by construction.

**L3 – TodoMVC: editing a row.** Add a test in which you double-click "Buy milk", replace the text with "Buy bread" in the edit field (`getByRole('textbox', { name: 'Edit' })`, searched within the row) and check the list.

**🗝️ Solution L3** *(try it yourself before reading)*

**📋 Code 8.17** · 📄 `tests/todomvc/locatori.spec.ts (new test)`

```ts
test('L3: editing a todo via the field in its row', async ({ page }) => {
  const row = page.getByTestId('todo-item').filter({ hasText: 'Buy milk' });
  await row.dblclick();
  const editor = row.getByRole('textbox', { name: 'Edit' });
  await editor.fill('Buy bread');
  await editor.press('Enter');
  await expect(page.getByTestId('todo-item'))
    .toHaveText(['Buy bread', 'Pay the bill']);
});
```

**L4 – SauceDemo: two products in the cart.** Add "Sauce Labs Backpack" and "Sauce Labs Bike Light" to the cart, each from its own card, and check the cart badge.

**🗝️ Solution L4** *(try it yourself before reading)*

**📋 Code 8.18** · 📄 `tests/saucedemo/locatori.spec.ts (new test)`

```ts
test('L4: two products added from their cards', async ({ page }) => {
  await login(page, 'standard_user');
  for (const name of ['Sauce Labs Backpack', 'Sauce Labs Bike Light']) {
    await page.getByTestId('inventory-item').filter({ hasText: name })
      .getByRole('button', { name: 'Add to cart' }).click();
  }
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
});
```

**L5 – Hygiene of the whole project.** Run the hygiene script on the whole project and then explicitly on `tests/locator-lab`. What difference do you see?

**🗝️ Solution L5** *(try it yourself before reading)*

**📋 Code 8.19** · 📄 `Terminal`

```bash
npm run check:hygiene
npm run check:hygiene -- tests/locator-lab
```

The first command checks `tests/` without `locator-lab` and `tema` and reports "no problems", with exit code 0. The second explicitly checks the folder with the intentional mistakes: it reports CSS and XPath in `05-css-xpath.spec.ts` and ends with exit code 1. `01-strict-gresit.spec.ts` passes the script, because its mistake (an ambiguous locator) is a logic one: only running the test reveals it, not a regex rule.
