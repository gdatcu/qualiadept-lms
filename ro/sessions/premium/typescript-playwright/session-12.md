# Sesiunea 12: Web-First Assertions (expect)

*Modulul 5 – Strategii de Localizare și Asertări · asertări web-first · stare, conținut și atribute · iFrames și ferestre multiple · dialoguri native · Zero Non-Retrying Assertions Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-summary.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>Rezumat Sesiune (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-ppt.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Prezentarea PDF (Slide-uri)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/playwright-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>Cheatsheet Playwright (PDF)</a>
  <a href="/downloads/typescript-playwright/session-12-lab-e2e.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 10h-2v2h-2v-2h-2v-2h2v-2h2v2h2v2z"/></svg>Descarcă Laborator E2E (ZIP)</a>
  <a href="https://youtube.com/live/TzCL23vqXdk" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Vezi înregistrarea pe YouTube</a>
</div>

::: info 🎥 Înregistrarea Sesiunii Live
Mai jos regăsești înregistrarea video completă a sesiunii live. Poți urmări explicațiile pas cu pas, demonstrațiile practice și exercițiile de live coding direct din browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/TzCL23vqXdk" 
    title="Sesiunea 12: Web-First Assertions (expect) - Înregistrare Live" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 Prezentare PowerPoint
Mai jos regăsești prezentarea PowerPoint interactivă aferentă acestei sesiuni. Poți parcurge slide-urile direct din browser sau poți descărca suportul de curs și prezentarea în format PDF folosind butoanele de mai sus.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vQhvCE5RXszA43AEse2X26H42Px2Hf6n2Y0mNlhmpFOe7v1wJvYGwEC_xejrJ2Srw/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ Cum citești etichetele 🟢 Live și 📘 Studiu individual
Sesiunea live durează 2 ore și 30 de minute, iar materialul conține mai mult decât putem parcurge împreună. Exemplele și exercițiile marcate **🟢 Live** le facem în sesiune. Cele marcate **📘 Studiu individual** le parcurgi acasă, în ritmul tău; au rezolvare completă imediat după enunț, la fel ca celelalte.
:::

::: info 🆕 Task Tracker v1.2
Pentru această sesiune, aplicația de la `https://tasktracker.qualiadept.eu` a primit două elemente noi: linkul **Raport**, care deschide într-un tab nou totalul task-urilor și câte sunt finalizate, și cardul **Ghid rapid**, încărcat într-un iframe sub listă. Tot ce exista în v1.1 a rămas neschimbat: aceleași 5 task-uri, aceleași texte, aceleași butoane. Suitele tale din S10 și S11 trec în continuare.
:::

**🗓️ Agenda sesiunii live (150 de minute)**

| Interval | Ce facem | Unde găsești în material |
|---|---|---|
| 0:00–0:10 | Podul S11 → S12: ce nu verifică suita M11, cum se reîncearcă o asertare | 1.1–1.2 |
| 0:10–0:25 | Anti-pattern-ul „fotografiei”, Zero Non-Retrying Assertions, `.not` și `expect.soft` | 1.3–1.4 |
| 0:25–0:50 | Starea elementelor: vizibil, activ, bifat, focalizat, gol | 2.1–2.3 |
| 0:50–1:10 | Conținut, valori, număr, atribute, clase și pagină | 3.1–3.4, 3.6 |
| 1:10–1:20 | Pauză | – |
| 1:20–1:45 | iFrame-ul „Ghid rapid” și raportul în tab nou | 4.1–4.2, 4.4 |
| 1:45–2:10 | Dialoguri native: alerta offline, bug-ul TT-61, confirm și prompt | 5.1–5.3 |
| 2:10–2:30 | Prezentarea temei (Modulul 12, evaluare în două etape) și întrebări | 6 |

---

## Capitolul 1: De la „există” la „este corect” – asertările web-first

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici ce NU verifică suita M11, deși este verde.
- Descrii cum funcționează o asertare web-first: reîncercare până la `expect.timeout`, apoi un mesaj clar.
- Recunoști anti-pattern-ul „fotografiei” (`expect(await …)`) și explici cursa pe care o creează.
- Aplici **Zero Non-Retrying Assertions Policy** și o verifici cu `scripts/check-hygiene.mjs`.
- Folosești `.not`, mesajele personalizate și `expect.soft` acolo unde au sens.
- Alegi între asertările pe locatori, `expect.poll` și `toPass()` (studiu individual).
:::

### 1.1 Podul S11 → S12: ce NU verifică suita M11 🟢 Live

În S11 am rescris suita cu locatori orientați spre utilizator. Uită-te însă la **ce afirmă** testele: aproape toate spun „elementul există” (`toBeVisible`) sau „sunt N rânduri” (`toHaveCount`).

![Figura 1.1 – Podul dintre Sesiunea 11 (găsim elementul corect) și Sesiunea 12 (verificăm că starea lui este corectă)](/images/sessions/premium/session-12/01_pod_s11_s12.png)

*Figura 1.1 – Podul dintre Sesiunea 11 (găsim elementul corect) și Sesiunea 12 (verificăm că starea lui este corectă)*

Suita M11 rămâne verde chiar dacă, după un click pe „Salvează”:
- butonul rămâne activ și utilizatorul poate trimite de două ori același task;
- câmpul nu se golește, iar prioritatea nu revine la „Medie”;
- mesajul de eroare are un text greșit;
- rândul nou are eticheta „Medie”, deși ai ales „Ridicată”;
- spinner-ul „Se încarcă datele de la server...” nu mai dispare.

| Subiect | Unde am rămas în S11 | Ce adăugăm în S12 |
|---|---|---|
| Asertări de stare | aproape deloc | `toBeEnabled`, `toBeDisabled`, `toBeChecked`, `toBeEmpty` |
| Asertări de conținut | `getByText(…)` + `toBeVisible` | `toHaveText`, `toContainText`, `toHaveValue`, `toHaveAttribute` |
| Frames și tab-uri | o singură pagină | iframe-ul „Ghid rapid”, tab-ul „Raport” (v1.2) |
| Dialoguri | doar overlay-ul Chaos (DOM) | dialoguri native: `alert`, `confirm`, `prompt` |
| Politica echipei | Zero Fragile Selectors & Clean Code | **+ Zero Non-Retrying Assertions Policy** |
| Tema | M11, două etape | **M12: 11 verificări**, tot în două etape (Stage 1 static + Stage 2 execuție) |

### 1.2 Cum funcționează o asertare web-first 🟢 Live

În Selenium scrii explicit așteptarea: `WebDriverWait` cu o condiție din `ExpectedConditions` (de exemplu `visibilityOfElementLocated`). Cypress a mutat ideea în framework: asertările `.should()` se reîncearcă automat (*retry-ability*), implicit până la 4 secunde. Playwright Test a construit `expect` în jurul locatorilor: o asertare pe un `Locator` este **web-first**.

Concret, `await expect(randuri).toHaveCount(5)`:
1. caută elementele după rețeta locatorului;
2. compară rezultatul cu valoarea așteptată;
3. dacă nu se potrivește, așteaptă puțin și reia de la pasul 1;
4. se oprește la prima potrivire (testul continuă) sau la `expect.timeout` (testul pică).

În config-ul nostru `expect: { timeout: 5_000 }`, separat de `actionTimeout` (10 s) și de `timeout` (30 s, tot testul). Pentru QA, asta înseamnă că descrii **starea finală** așteptată, fără să ghicești durate și fără pauze.

![Figura 1.2 – Asertarea web-first reîncearcă până la timeout; verificarea „o singură dată” citește o fotografie a paginii](/images/sessions/premium/session-12/02_retry_vs_snapshot.png)

*Figura 1.2 – Asertarea web-first reîncearcă până la timeout; verificarea „o singură dată” citește o fotografie a paginii*

#### 🧪 Exemplu E2E 1.2 – Spinner, număr și text, după reload · 🟢 Live

**📋 Cod 1.01** · 📄 `tests/s12/01-web-first.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('după reload, asertările așteaptă datele de la server', async ({
  page,
}) => {
  const spinner = page.getByTestId('loading-spinner');
  const randuri = page.getByRole('listitem');
  const primul = randuri.filter({ hasText: 'delectus aut autem' });

  await page.reload();
  // Spinner-ul e vizibil până răspunde GET-ul: asertarea reîncearcă
  await expect(spinner).toBeHidden();
  await expect(randuri).toHaveCount(5);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
  await expect(primul).toContainText('Medie');
});
```

Rândul e găsit după conținut, nu după poziție. `toHaveText` cu o listă compară **textul întreg** al fiecărui element, în ordine: un titlu lipsă sau „Adauga” fără diacritice fac asertarea să pice. `toContainText` caută doar un fragment.

**📋 Cod 1.02** · 📄 `Mesajul de eroare (fragment ilustrativ, formatul poate varia între versiuni)`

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

Citește-l de sus în jos: asertarea, **locatorul**, **ce așteptai**, **ce a găsit**, apoi *Call log*. „resolved to 0 elements” înseamnă o problemă de locator, nu de valoare.

::: tip ✍️ Exercițiu de fixare 1.2 · 🟢 Live
Schimbă temporar `toHaveCount(5)` din test în `toHaveCount(6)` și rulează fișierul. Cât durează până pică testul? Ce scrie la *Received*? Revino apoi la 5.
:::

**🗝️ Rezolvare 1.2** *(încearcă singur înainte să citești)*

**📋 Cod 1.03** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/01-web-first.spec.ts
```

Testul pică după aproximativ 5 secunde (`expect.timeout`), nu imediat. La *Received* apare `5`, iar *Call log* arată mai multe încercări. Locatorul e corect, valoarea așteptată e greșită; cu 5, testul trece.

### 1.3 Anti-pattern-ul „fotografiei” 🟢 Live

Metodele `isVisible()`, `inputValue()`, `textContent()` sau `count()` citesc pagina **o singură dată**, ca o fotografie. În `expect(await …)`, asertarea primește o valoare deja calculată și nu mai are ce reîncerca. Iar `click()` se termină când click-ul a fost trimis, **nu** când serverul a răspuns la POST: între cele două, pagina e încă „veche”.

#### ❌ Așa NU (fotografii ale paginii)

**📋 Cod 1.04** · 📄 `❌ Verificări „o singură dată” după click pe Salvează`

```ts
await salveaza.click();
expect(await randuri.count()).toBe(6);       // citește acum: încă 5
expect(await input.inputValue()).toBe('');   // POST-ul n-a răspuns încă
expect(await salveaza.isEnabled()).toBe(false); // trece din noroc
expect(await eroare.isVisible()).toBe(false);   // nu așteaptă nimic
```

Liniile 2–3 pică **uneori** (pe laptop trec, în CI pică): un test *flaky*. Linia 4 trece din motivul greșit: butonul e dezactivat și în timpul salvării. `isVisible()` întoarce imediat, fără așteptare.

#### ✅ Așa DA (asertări web-first)

**📋 Cod 1.05** · 📄 `✅ Aceleași verificări, cu reîncercare`

```ts
await salveaza.click();
await expect(randuri).toHaveCount(6);
await expect(input).toHaveValue('');
await expect(salveaza).toBeDisabled();
await expect(eroare).toBeHidden();
```

#### 🧪 Exemplu E2E 1.3 – Formularul revine la starea inițială · 🟢 Live

**📋 Cod 1.06** · 📄 `tests/s12/01-web-first.spec.ts (test nou)`

```ts
test('după salvare, formularul revine la starea inițială', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const randNou = randuri.filter({ hasText: 'Verific resetarea' });

  await expect(salveaza).toBeDisabled();
  await input.fill('Verific resetarea formularului');
  await prioritate.selectOption('high');
  await expect(salveaza).toBeEnabled();
  await salveaza.click();

  await expect(randuri).toHaveCount(6);
  await expect(randNou).toContainText('Ridicată');
  await expect(input).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
  await expect(salveaza).toBeDisabled();
});
```

`exact: true` contează: în timpul salvării butonul se numește „Se salvează...” și nu e găsit, deci `toBeDisabled()` de la final așteaptă revenirea la „Salvează” **și** dezactivarea. Textul intermediar nu îl verificăm: durează cât răspunde serverul, uneori foarte puțin, iar asertarea ar putea pica pe o rețea rapidă.

#### Zero Non-Retrying Assertions Policy

Politica echipei (și o regulă nouă a temei M12): **nu verifici nimic prin citiri „o singură dată”**. Pe lângă `expect(await …)` (din S11), sunt interzise oriunde în fișier, inclusiv în comentarii: `isVisible()`, `isHidden()`, `isChecked()`, `isEnabled()`, `isDisabled()`, `inputValue()`, `textContent()`, `innerText()`, `getAttribute()` și `count()`. Apar doar în `assertion-lab` (greșeli intenționate) și în starter-ul temei.

Scriptul de igienă păstrează regulile din S11 și primește lista nouă:

**📋 Cod 1.07** · 📄 `scripts/check-hygiene.mjs`

```js
// Zero Fragile Selectors & Clean Code Policy (S11)
// + Zero Non-Retrying Assertions Policy (S12)
// Folosire: node scripts/check-hygiene.mjs [fișiere sau foldere...]
// Implicit verifică tests/, fără folderele cu greșeli intenționate.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const Q = `['"\`]`;
const inLocator = (rest) => new RegExp(`\\.locator\\(\\s*${Q}${rest}`);
const TAGURI = '(?:div|ul|li|span|button|input)\\b';

const REGULI = [
  { regex: inLocator('\\/\\/'), mesaj: 'XPath în locator' },
  { regex: /xpath=/, mesaj: 'XPath explicit' },
  { regex: /\bcss=/, mesaj: 'CSS explicit' },
  { regex: inLocator('[.#]'), mesaj: 'clasă sau ID CSS' },
  { regex: inLocator(TAGURI), mesaj: 'tag HTML în locator' },
  { regex: /\.nth\(/, mesaj: 'index nth()' },
  { regex: /\bpage\.pause\s*\(|\.pause\s*\(\s*\)/, mesaj: 'pauză de debug' },
  { regex: /\bwaitForTimeout\s*\(/, mesaj: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, mesaj: 'acțiune forțată' },
  {
    regex: new RegExp(`\\.goto\\(\\s*${Q}https?:\\/\\/`),
    mesaj: 'URL absolut în goto()',
  },
  { regex: /expect\(\s*await\b/, mesaj: 'asertare fără reîncercare' },
  { regex: /\b(?:test|describe)\.only\s*\(/, mesaj: 'test.only uitat' },
];

// S12: citiri „o singură dată” (fotografii ale paginii)
const CITIRI = [
  'isVisible', 'isHidden', 'isChecked', 'isEnabled', 'isDisabled',
  'inputValue', 'textContent', 'innerText', 'getAttribute', 'count',
];
for (const metoda of CITIRI) {
  REGULI.push({
    regex: new RegExp(`\\.${metoda}\\s*\\(`),
    mesaj: `citire fără reîncercare: ${metoda}()`,
  });
}

const IGNORATE_IMPLICIT = ['assertion-lab', 'tema'];

const colecteaza = (cale, explicit) => {
  if (statSync(cale).isFile()) {
    return /\.(spec|test)\.ts$/.test(cale) || explicit ? [cale] : [];
  }
  return readdirSync(cale)
    .filter((nume) => explicit || !IGNORATE_IMPLICIT.includes(nume))
    .flatMap((nume) => colecteaza(join(cale, nume), false));
};

const argumente = process.argv.slice(2);
const fisiere = (argumente.length ? argumente : ['tests'])
  .flatMap((cale) => colecteaza(cale, argumente.length > 0));

let probleme = 0;
for (const fisier of fisiere) {
  readFileSync(fisier, 'utf8').split(/\r?\n/).forEach((linie, i) => {
    for (const { regex, mesaj } of REGULI) {
      if (regex.test(linie)) {
        probleme++;
        console.log(`❌ ${fisier}:${i + 1}  ${mesaj}  →  ${linie.trim()}`);
      }
    }
  });
}
console.log(probleme
  ? `\n${probleme} problemă(e) găsite.`
  : `✅ ${fisiere.length} fișiere verificate, nicio problemă.`);
process.exit(probleme ? 1 : 0);
```

Regulile noi caută **apelul** metodei (`.count(`), deci `toHaveCount(` nu este semnalat. `assertion-lab` și `tema` sunt ignorate când verifici tot `tests/`, dar sunt verificate când le dai explicit ca argument. Scriptul lucrează linie cu linie: un apel rupt pe două rânduri îl poate păcăli, deci code review-ul rămâne necesar.

::: tip ✍️ Exercițiu de fixare 1.3 · 🟢 Live
Creează temporar `tests/s12/ciorna.spec.ts` cu primele 3 linii din blocul „❌ Așa NU” (fără `import` și `test(...)`, e doar o ciornă pentru script). Rulează scriptul pe el. De ce sunt mai multe probleme decât linii? Șterge apoi ciorna.
:::

**🗝️ Rezolvare 1.3** *(încearcă singur înainte să citești)*

**📋 Cod 1.08** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/s12/ciorna.spec.ts
```

**📋 Cod 1.09** · 📄 `Rezultatul (ilustrativ, liniile lungi sunt scurtate)`

```text
❌ tests/s12/ciorna.spec.ts:2  asertare fără reîncercare  →  expect(await randu…
❌ tests/s12/ciorna.spec.ts:2  citire fără reîncercare: count()  →  expect(aw…
❌ tests/s12/ciorna.spec.ts:3  asertare fără reîncercare  →  expect(await input…
❌ tests/s12/ciorna.spec.ts:3  citire fără reîncercare: inputValue()  →  expe…

4 problemă(e) găsite.
```

Fiecare dintre liniile 2 și 3 încalcă **două** reguli: forma `expect(await …)` (S11) și citirea „o singură dată” (S12). Linia 1 (`click()`) este corectă. Exit code 1: CI-ul s-ar opri. Șterge ciorna imediat (Playwright n-ar putea încărca fișierul).

### 1.4 `.not`, mesaje personalizate și `expect.soft` 🟢 Live

**`.not`** inversează orice asertare și **păstrează reîncercarea**: `await expect(eroare).not.toBeVisible()` așteaptă până când mesajul nu se mai vede (echivalent cu `toBeHidden()`).

::: warning ⚠️ Capcana lui `.not`: trece și pe o pagină neîncărcată
`not.toBeVisible()` trece imediat dacă elementul **nu există încă**: pe o pagină goală e adevărat, dar nu dovedește nimic. Fă întâi o asertare pozitivă (formularul e vizibil), apoi pe cea negativă.
:::

**Mesajul personalizat** e al doilea argument: `expect(salveaza, 'Salvează e dezactivat')`. Apare în raport, deasupra detaliilor tehnice. Scrie-l ca pe o cerință.

**`expect.soft`** nu oprește testul: eșecul e notat, testul continuă și la final e marcat ca picat, cu **toate** eșecurile în raport. Are sens pentru verificări independente pe același ecran (un *checklist*), nu când pasul următor depinde de rezultat: dacă rândul nu a fost creat, nu are rost să-l ștergi.

#### 🧪 Exemplu E2E 1.4 – Checklist-ul formularului gol · 🟢 Live

**📋 Cod 1.10** · 📄 `tests/s12/01-web-first.spec.ts (test nou)`

```ts
test('checklist-ul formularului la pornire, cu asertări soft', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  // Precondiție: hard (formularul trebuie să fie pe ecran)
  await expect(input, 'formularul este afișat').toBeVisible();

  await expect.soft(input, 'câmpul pentru nume este gol').toBeEmpty();
  await expect
    .soft(prioritate, 'prioritatea implicită este Medie')
    .toHaveValue('medium');
  await expect
    .soft(salveaza, 'Salvează este dezactivat fără nume')
    .toBeDisabled();
  await expect
    .soft(eroare, 'eroarea nu apare înainte de a scrie')
    .not.toBeVisible();
});
```

::: tip ✍️ Exercițiu de fixare 1.4 · 🟢 Live
Un test șterge rândul „et porro tempora”, apoi verifică: rândul a dispărut, lista are 4 rânduri, linkul „Raport” are href-ul `raport.html?total=4&finalizate=0`. Care verificări sunt hard și care pot fi soft?
:::

**🗝️ Rezolvare 1.4** *(încearcă singur înainte să citești)*

Dispariția rândului e **hard**: fără ștergere, restul nu mai spune nimic. Numărul de rânduri și href-ul sunt consecințe independente, deci **soft**: dacă ambele sunt greșite, afli dintr-o singură rulare.

### 1.5 Timeout-uri, `expect.poll` și `toPass()` 📘 Studiu individual

**Timeout per asertare.** O verificare lentă primește buget propriu: `await expect(raport).toBeVisible({ timeout: 15_000 })`. Pentru un grup: `const lent = expect.configure({ timeout: 15_000 })`, apoi `await lent(raport).toBeVisible()`. Nu mări `expect.timeout` global pentru un singur test: toate eșecurile reale ar dura apoi mai mult.

**`expect.poll(fn)`** reîncearcă o **funcție** care întoarce o valoare (de exemplu un status HTTP) până trece `toBe`/`toEqual`, în limita `expect.timeout`.

**`expect(async () => { … }).toPass()`** reîncearcă un **bloc întreg**. Implicit nu are limită de timp (nu folosește `expect.timeout`): dă-i mereu `timeout`.

#### 🧪 Exemplu E2E 1.5 – `expect.poll` și `toPass()` pe API-ul public · 📘 Studiu individual

**📋 Cod 1.11** · 📄 `tests/s12/01-web-first.spec.ts (teste noi)`

```ts
const API = 'https://jsonplaceholder.typicode.com/todos';

test('expect.poll pe API-ul public folosit de aplicație', async ({
  request,
}) => {
  await expect
    .poll(
      async () => {
        const raspuns = await request.get(`${API}?_limit=5`);
        return raspuns.status();
      },
      { message: 'API-ul răspunde cu 200', timeout: 10_000 },
    )
    .toBe(200);
});

test('toPass reîncearcă un bloc întreg de verificări', async ({
  request,
}) => {
  await expect(async () => {
    const raspuns = await request.get(`${API}/1`);
    expect(raspuns.status()).toBe(200);
    const corp = await raspuns.json();
    expect(corp.title).toBe('delectus aut autem');
  }).toPass({ timeout: 10_000 });
});
```

`request` face cereri HTTP fără browser (aceste teste rulează și ele `beforeEach`-ul fișierului). În `toPass`, `toBe` pe valori deja citite e corect: reîncearcă blocul exterior.

::: warning ⚠️ `poll` și `toPass` nu înlocuiesc asertările pe locatori
Un poll care numără rândurile „funcționează”, dar pierzi mesajul *Locator / Expected / Received* și încalci politica. Pentru elemente: asertări pe locatori. `poll` și `toPass`: pentru valori (API-uri, date calculate, sisteme externe).
:::

### 1.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`toHaveText` compară `textContent`, nu ce vezi pe ecran.** Eticheta de prioritate are `text-transform: uppercase`: pe ecran scrie „MEDIE”, dar „Medie” trece. Opțiunea `useInnerText: true` compară textul afișat.
- **Asertările generice (`toBe`, `toEqual`, `toContain`) nu reîncearcă niciodată.** Sunt corecte pe valori deja calculate (un status HTTP, mesajul unui dialog), nu pe elemente.
- **O asertare web-first fără `await` nu așteaptă nimic.** Regula ESLint `@typescript-eslint/no-floating-promises` prinde greșeala.
:::

### 1.7 📖 Poveste Aplicată: „Fotografia de la gară”

::: info 📖 Cum afli dacă a sosit trenul
Prietenul tău vine cu trenul. Varianta 1: faci o fotografie a peronului la 10:00 și, dacă nu apare în ea, declari că n-a venit. Varianta 2: stai pe peron până la 10:05 și pleci în clipa în care îl vezi.
La două minute de întârziere, prima variantă greșește. `expect(await rand.isVisible())` este fotografia; `await expect(rand).toBeVisible()` este omul de pe peron, cu termen-limită.
:::

### 1.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul: „De ce este `expect(await el.isVisible()).toBe(true)` flaky, deși trece pe laptopul tău? Cum îl repari?”
:::

**Răspunsul tău de inginer:** *„`isVisible()` citește starea o singură dată, fără așteptare, iar `expect` primește un boolean pe care nu-l poate reîncerca. Pe laptop serverul răspunde repede; în CI, sub încărcare, citirea se face înainte de răspuns și testul pică: o cursă între test și aplicație. Îl repar cu `await expect(el).toBeVisible()`, care reîncearcă până la `expect.timeout` și îmi arată locatorul, valoarea așteptată și cea primită. Pauzele fixe nu rezolvă cursa, doar încetinesc testul. În echipă impun regula cu un script de igienă în CI.”*

### 1.9 🤖 Mentalitatea de Inginer în Era AI: asertările care verifică prea puțin

::: warning 🛡️ QA vs. AI: un test verde care nu dovedește nimic
**Capcana:** Asistenții AI generează des teste care se termină cu `expect(await page.isVisible('text=Salvat')).toBeTruthy()` sau cu un singur `toBeVisible()` după un flux lung, ori un snapshot al paginii, acceptat la orice diferență. Testul e verde, dar nu verifică butonul, câmpul sau textul erorii.
**Cum gândește un inginer QA:** Pornește de la cerință („după salvare, câmpul se golește, prioritatea revine la Medie, butonul se dezactivează”) și cere explicit: *„Folosește doar asertări web-first pe locatori (toHaveValue, toBeDisabled, toHaveText). Fără expect(await …), isVisible, count sau textContent. Pentru fiecare asertare, spune ce cerință verifică.”* Apoi strică intenționat o valoare așteptată și confirmă că testul pică.
**Valoarea ta pe piață:** Testele generate sunt ieftine. Valoros e inginerul care vede ce **nu** verifică un test.
:::

### 1.10 Exerciții Practice

**Exercițiul 1 – Textul exact al erorii.** Scrie „A”, golește câmpul, verifică textul **exact** al erorii și că „Salvează” e dezactivat; apoi scrie „B” și verifică dispariția mesajului.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 1.12** · 📄 `tests/s12/01-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('mesajul de eroare are textul exact și dispare', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await input.fill('A');
  await input.clear();
  await expect(eroare).toBeVisible();
  await expect(eroare).toHaveText('Numele task-ului nu poate fi gol!');
  await expect(salveaza).toBeDisabled();

  await input.fill('B');
  await expect(eroare).toBeHidden();
  await expect(salveaza).toBeEnabled();
});
```

`getByText` găsește mesajul și când e ascuns. El caută un **fragment**, iar `toHaveText` cere textul **întreg**: dacă mesajul ar primi un text în plus, doar `toHaveText` ar pica.

**Exercițiul 2 – Repară fotografiile.** Codul de mai jos bifează „fugiat veniam minus” prin click pe titlu. Rescrie-l după noua politică și verifică și debifarea.

**📋 Cod 1.13** · 📄 `❌ Verificări de finalizare, scrise cu fotografii`

```ts
const rand = page.getByRole('listitem')
  .filter({ hasText: 'fugiat veniam minus' });
await rand.getByText('fugiat veniam minus').click();
expect(await rand.getByRole('checkbox').isChecked()).toBe(true);
const clasa = await rand.getByText('fugiat veniam minus')
  .getAttribute('class');
expect(clasa).toContain('completed');
```

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 1.14** · 📄 `tests/s12/01-exercitii.spec.ts (test nou)`

```ts
test('click pe titlu bifează task-ul și îl tăiază', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const titlu = rand.getByText('fugiat veniam minus');
  const checkbox = rand.getByRole('checkbox');

  await expect(checkbox).not.toBeChecked();
  await titlu.click();
  await expect(checkbox).toBeChecked();
  await expect(titlu).toHaveClass(/completed/);

  await titlu.click();
  await expect(checkbox).not.toBeChecked();
  await expect(titlu).not.toHaveClass(/completed/);
});
```

`toHaveClass` cu o expresie regulată verifică prezența clasei `completed`, oricare ar fi celelalte. În enunț, `toContain` lucra pe un șir deja copiat: nu mai privea pagina.

**Exercițiul 3 – Linkul Raport urmărește lista.** Verifică href-ul linkului „Raport” la pornire, după bifarea task-ului „delectus aut autem” și după debifare, cu un mesaj personalizat pe fiecare asertare.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 1.15** · 📄 `tests/s12/01-exercitii.spec.ts (test nou)`

```ts
test('linkul Raport se actualizează la bifare', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  const checkbox = page.getByRole('checkbox', {
    name: 'Finalizat: delectus aut autem',
  });

  await expect(raport, 'la pornire: 0 finalizate')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
  await checkbox.check();
  await expect(raport, 'după bifare: 1 finalizat')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');
  await checkbox.uncheck();
  await expect(raport, 'după debifare: înapoi la 0')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
});
```

**📋 Cod 1.16** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/01-exercitii.spec.ts
```

Rezultatul așteptat: 3 teste trecute. Schimbă temporar `finalizate=1` în `finalizate=2`: testul pică după 5 secunde, cu mesajul „după bifare: 1 finalizat”.

## Capitolul 2: Starea elementelor – vizibil, activ, bifat, focalizat

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici definiția Playwright a vizibilității și diferența dintre vizibil, atașat și în viewport.
- Alegi corect între `toBeHidden()`, `not.toBeAttached()` și `toBeInViewport()`.
- Verifici ciclul butonului „Salvează” cu `toBeDisabled()`, `toBeEnabled()` și `toBeEditable()`.
- Testezi bifarea, focusul și câmpurile goale cu `toBeChecked()`, `toBeFocused()` și `toBeEmpty()`.
- Recunoști stările de scurtă durată și verifici în locul lor starea finală.
:::

### 2.1 Vizibil, ascuns, atașat, în viewport

În capitolul 1 ai văzut că o asertare web-first reîncearcă până când condiția devine adevărată. Acum alegi **condiția**. Cea mai folosită este vizibilitatea, dar „vizibil” are pentru Playwright o definiție precisă, care nu coincide mereu cu ce vede ochiul.

Playwright consideră un element **vizibil** când are o casetă de încadrare (bounding box) nevidă și nu are stilul calculat `visibility: hidden`. De aici rezultă patru consecințe:

- `display: none` înseamnă **ascuns**: elementul nu are casetă de încadrare.
- Un element cu lățime sau înălțime 0 este **ascuns**.
- Un element cu `opacity: 0` este **vizibil**. Ochiul nu îl vede, dar ocupă spațiu și poate primi click.
- Un element mutat în afara ecranului este **vizibil**, dar **nu este în viewport**.

**Atașat** înseamnă că elementul există în DOM, indiferent dacă se vede. **În viewport** înseamnă că intersectează zona afișată acum în fereastră.

![Figura 2.1 – Ce înseamnă vizibil, atașat și în viewport pentru Playwright](/images/sessions/premium/session-12/03_matrice_vizibilitate.png)

*Figura 2.1 – Ce înseamnă vizibil, atașat și în viewport pentru Playwright*

| Asertare | Trece când |
|---|---|
| `toBeVisible()` | elementul există **și** este vizibil după definiția de mai sus |
| `toBeHidden()` | elementul este ascuns **sau nu există deloc** |
| `toBeAttached()` | elementul există în DOM (vizibil sau nu) |
| `not.toBeAttached()` | elementul nu mai există în DOM |
| `toBeInViewport()` | elementul intersectează viewport-ul (opțional, `ratio` între 0 și 1) |

De ce contează pentru QA: un test care verifică „mesajul de eroare a dispărut” poate trece din două motive foarte diferite. Fie aplicația l-a ascuns corect, fie locatorul tău nu găsește nimic. Asertarea aleasă decide dacă testul face diferența.

#### Matricea din UI Testing Playground

Pagina `/visibility` din UI Testing Playground are opt butoane. Un click pe „Hide” le ascunde pe celelalte șapte, fiecare cu altă tehnică. Tabelul a fost verificat în browser pe 09.12.2026.

| Buton | Ce se întâmplă după „Hide” | Asertarea care trece |
|---|---|---|
| Hide | rămâne pe loc (este declanșatorul) | `toBeVisible()` |
| Removed | este scos din DOM | `not.toBeAttached()` |
| Zero Width | lățimea devine 0 | `toBeHidden()` |
| Overlapped | este acoperit de alt element | `toBeVisible()` (un click ar fi interceptat) |
| Opacity 0 | `opacity: 0` | `toBeVisible()` și `toHaveCSS('opacity', '0')` |
| Visibility Hidden | `visibility: hidden` | `toBeHidden()` |
| Display None | `display: none` | `toBeHidden()` |
| Offscreen | mutat la x = -9999 | `toBeVisible()` și `not.toBeInViewport()` |

Testul real este în laborator (Suita C), în proiectul `playground`. Aici îl vezi doar ca ilustrație:

**📋 Cod 2.01** · 📄 `Fragment din laborator – Suita C`

```ts
test('Hide ascunde butoanele în șapte moduri', async ({ page }) => {
  await page.goto('/visibility');
  await page.getByRole('button', { name: 'Hide' }).click();

  await expect(page.getByRole('button', { name: 'Removed' }))
    .not.toBeAttached();
  await expect(page.getByRole('button', { name: 'Zero Width' }))
    .toBeHidden();
  await expect(page.getByRole('button', { name: 'Overlapped' }))
    .toBeVisible();

  const opacitate = page.getByRole('button', { name: 'Opacity 0' });
  await expect(opacitate).toBeVisible();
  await expect(opacitate).toHaveCSS('opacity', '0');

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

::: warning ⚠️ De ce `includeHidden: true`?
Elementele cu `visibility: hidden` sau `display: none` sunt scoase din arborele de accesibilitate. Fără `includeHidden: true`, `getByRole` nu găsește nimic, iar `toBeHidden()` ar trece oricum, din motivul greșit. Site-urile publice se pot schimba oricând; testele pe ele nu intră în CI-ul echipei.
:::

#### 🧪 Exemplu E2E 2.1 – Eroare, spinner și rând șters · 🟢 Live

**📋 Cod 2.02** · 📄 `tests/s12/02-stare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('mesajul de eroare apare și dispare la tastare', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(eroare).toBeAttached(); // există în DOM...
  await expect(eroare).toBeHidden(); // ...dar are display: none

  await camp.fill('Login');
  await camp.fill('');
  await expect(eroare).toBeVisible();

  await camp.fill('Login valid');
  await expect(eroare).toBeHidden();
});

test('spinner-ul rămâne în DOM, dar ascuns', async ({ page }) => {
  const spinner = page.getByText('Se încarcă datele de la server...');
  await expect(spinner).toBeAttached();
  await expect(spinner).toBeHidden();
});

test('titlul aplicației este în viewport la pornire', async ({ page }) => {
  const titlu = page.getByRole('heading', { name: 'QA Task Tracker' });
  await expect(titlu).toBeVisible();
  await expect(titlu).toBeInViewport();
});

test('rândul șters este scos complet din DOM', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await expect(rand).toBeVisible();

  await rand.getByRole('button', { name: 'Șterge' }).click();

  await expect(rand).not.toBeAttached();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

Observă perechea `toBeAttached()` + `toBeHidden()`. Singură, `toBeHidden()` trece și dacă ai greșit textul din `getByText`. Cu `toBeAttached()` înainte, dovedești că elementul există și abia apoi că nu se vede. Spinner-ul primește `display: none` după încărcare, deci rămâne în DOM. Rândul șters, în schimb, este eliminat cu `remove()`.

`getByText` găsește și elementele ascunse: locatorii nu filtrează după vizibilitate. De aceea poți verifica mesajul de eroare cât timp are `display: none`.

**📋 Cod 2.03** · 📄 `❌ Așa NU – isVisible() citește starea o singură dată`

```ts
const eroare = page.getByText('Numele task-ului nu poate fi gol!');
await page.getByPlaceholder('ex: Testare validare login...').fill('');
expect(await eroare.isVisible()).toBe(true);
```

Varianta greșită are două probleme. `isVisible()` citește starea imediat, fără reîncercare: dacă handler-ul de `input` nu a rulat încă, testul pică fără ca aplicația să greșească. Apoi, `fill('')` pe un câmp deja gol nu schimbă nimic: eroarea apare doar după ce ai scris ceva. `await expect(eroare).toBeVisible()` reîncearcă până la 5 secunde.

::: tip ✍️ Exercițiu de fixare 2.1 · 🟢 Live
Pe rândul șters („et porro tempora”) și pe mesajul de eroare ascuns, arată într-un singur test că:
- `toBeHidden()` trece în ambele cazuri;
- `not.toBeAttached()` trece doar pentru rândul șters;
- mesajul de eroare este încă atașat.
:::

**🗝️ Rezolvare 2.1** *(încearcă singur înainte să citești)*

**📋 Cod 2.04** · 📄 `tests/s12/02-stare.spec.ts (test nou)`

```ts
test('toBeHidden și not.toBeAttached spun lucruri diferite', async ({
  page,
}) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });

  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).not.toBeAttached();

  await expect(rand).toBeHidden(); // trece: nu există
  await expect(eroare).toBeHidden(); // trece: există, dar e ascuns
  await expect(eroare).toBeAttached(); // eroarea e încă în DOM
});
```

`toBeHidden()` răspunde la „vede utilizatorul elementul?”, iar `not.toBeAttached()` la „mai există elementul?”. Pentru rândul șters, cerința este „rândul dispare din listă”, deci `not.toBeAttached()`. Pentru mesajul de eroare, cerința este „mesajul nu se vede”, deci `toBeHidden()`.

### 2.2 Activ, dezactivat, editabil

Butonul „Salvează” are un ciclu clar: pornește **dezactivat**, devine **activ** când scrii text și revine **dezactivat** după salvare, pentru că formularul se golește. Fiecare etapă este o cerință de business, deci merită o asertare.

| Asertare | Ce verifică |
|---|---|
| `toBeDisabled()` | elementul are atributul `disabled` (sau `aria-disabled="true"` pe elemente cu rol potrivit) |
| `toBeEnabled()` | opusul lui `toBeDisabled()` |
| `toBeEditable()` | elementul este activ și nu are `readonly`: utilizatorul poate scrie în el |

De ce contează pentru QA: `toBeVisible()` pe un buton dezactivat **trece**. Un test care verifică doar vizibilitatea nu observă că butonul nu poate fi apăsat.

#### 🧪 Exemplu E2E 2.2 – Ciclul butonului Salvează · 🟢 Live

**📋 Cod 2.05** · 📄 `tests/s12/02-stare.spec.ts (teste noi)`

```ts
test('ciclul complet al butonului Salvează', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await expect(salveaza).toBeDisabled(); // la pornire
  await camp.fill('Validare parolă');
  await expect(salveaza).toBeEnabled(); // după text

  await salveaza.click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem')
    .filter({ hasText: 'Validare parolă' })).toBeVisible();
  await expect(salveaza).toBeDisabled(); // după salvare
});

test('câmpul este editabil, iar selectul este activ', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });

  await expect(camp).toBeEditable();
  await expect(prioritate).toBeEnabled();
  await expect(prioritate).toHaveValue('medium');

  await prioritate.selectOption('high');
  await expect(prioritate).toHaveValue('high');
});
```

Ordinea asertărilor după click contează. Întâi așteptăm rândul nou (`toHaveCount(6)`), apoi verificăm butonul. Altfel, `toBeDisabled()` ar putea trece chiar în timpul salvării, când butonul e tot dezactivat, dar din alt motiv. `exact: true` exclude starea „Se salvează...”, al cărei nume conține și el „salvează”.

::: tip ✍️ Exercițiu de fixare 2.2 · 🟢 Live
Completează câmpul doar cu trei spații. Ce se întâmplă cu butonul și cu mesajul de eroare? De ce `toBeDisabled()` singur ar fi o asertare slabă aici?
:::

**🗝️ Rezolvare 2.2** *(încearcă singur înainte să citești)*

**📋 Cod 2.06** · 📄 `tests/s12/02-stare.spec.ts (test nou)`

```ts
test('doar spații: butonul rămâne dezactivat, apare eroarea', async ({
  page,
}) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.fill('   ');
  await expect(page.getByText('Numele task-ului nu poate fi gol!'))
    .toBeVisible();
  await expect(salveaza).toBeDisabled();
  await expect(camp).toHaveValue('   ');
});
```

Aplicația aplică `trim()` pe valoare, deci trei spații înseamnă „gol”: butonul rămâne dezactivat și apare eroarea. `toBeDisabled()` singur ar trece imediat, pentru că butonul era dezactivat de la pornire, chiar înainte ca handler-ul să ruleze. Mesajul de eroare vizibil dovedește că aplicația a procesat tastarea.

### 2.3 Bifat, focalizat, gol

Ultimul grup de stări privește interacțiunea fină: un checkbox bifat, elementul care are focusul și un câmp fără conținut.

| Asertare | Ce verifică |
|---|---|
| `toBeChecked()` | checkbox-ul sau radio-ul este bifat |
| `not.toBeChecked()` / `toBeChecked({ checked: false })` | nu este bifat (două scrieri echivalente) |
| `toBeFocused()` | elementul are focusul (`document.activeElement`) |
| `toBeEmpty()` | câmpul editabil nu are valoare sau elementul nu are text |

De ce contează pentru QA: navigarea cu tastatura este o cerință de accesibilitate. Un test cu `toBeFocused()` dovedește că ordinea Tab are sens, ceea ce un test care face doar click nu poate dovedi.

#### 🧪 Exemplu E2E 2.3 – Checkbox, Tab și câmpul gol · 🟢 Live

**📋 Cod 2.07** · 📄 `tests/s12/02-stare.spec.ts (teste noi)`

```ts
test('bifarea și debifarea unui task', async ({ page }) => {
  const bifa = page.getByRole('checkbox', {
    name: 'Finalizat: fugiat veniam minus',
  });

  await expect(bifa).not.toBeChecked();
  await bifa.check();
  await expect(bifa).toBeChecked();
  await bifa.uncheck();
  await expect(bifa).toBeChecked({ checked: false });
});

test('Tab mută focusul de la câmp la prioritate', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });

  await camp.click();
  await expect(camp).toBeFocused();

  await camp.press('Tab');
  await expect(prioritate).toBeFocused();
  await expect(camp).not.toBeFocused();
});

test('câmpul de nume e gol la pornire și după salvare', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');

  await expect(camp).toBeEmpty();
  await camp.fill('Câmp gol după salvare');
  await expect(camp).not.toBeEmpty();

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(camp).toBeEmpty();
  await expect(page.getByLabel('Prioritate', { exact: true }))
    .toHaveValue('medium');
});
```

`toBeChecked({ checked: false })` este utilă când starea dorită vine dintr-o variabilă, de exemplu într-un test parametrizat: `toBeChecked({ checked: asteptat })`. Pentru un caz fix, `not.toBeChecked()` se citește mai ușor.

::: warning ⚠️ Focusul și pop-up-ul Chaos
Pop-up-ul apare la 2–6 secunde după încărcare. Dacă apare exact între `click()` și `press('Tab')`, handler-ul apasă „Nu, mulțumesc”, iar focusul pleacă de pe câmp. Riscul este mic, pentru că testul durează sub o secundă, dar există. Dacă testul de focus pică rar, cu focusul pe `body`, aceasta este prima cauză de verificat în trace.
:::

::: tip ✍️ Exercițiu de fixare 2.3 · 🟢 Live
Pornind din câmpul de nume, apasă Tab de două ori. Unde ajunge focusul cu formularul gol? Dar după ce scrii un nume? Verifică ambele cazuri într-un test.
:::

**🗝️ Rezolvare 2.3** *(încearcă singur înainte să citești)*

**📋 Cod 2.08** · 📄 `tests/s12/02-stare.spec.ts (test nou)`

```ts
test('butonul dezactivat este sărit la navigarea cu Tab', async ({
  page,
}) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.press('Tab');
  await prioritate.press('Tab');
  await expect(page.getByRole('link', { name: 'Raport' })).toBeFocused();

  await camp.fill('Navigare cu tastatura');
  await camp.press('Tab');
  await prioritate.press('Tab');
  await expect(salveaza).toBeFocused();
});
```

Un buton cu atributul `disabled` nu poate primi focus, deci browserul îl sare. Cu formularul gol, al doilea Tab ajunge la linkul „Raport”, primul element focalizabil după select. După ce scrii un nume, butonul devine activ și intră în ordinea Tab. Proiectul `s12-exemple` rulează în Chromium; în WebKit și în Firefox pe macOS, setările de sistem pot scoate linkurile din ordinea Tab.

**📋 Cod 2.09** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/02-stare.spec.ts
```

**📋 Cod 2.10** · 📄 `Rezultatul așteptat (ilustrativ)`

```text
Running 12 tests using 1 worker
  12 passed (9.8s)
```

Durata depinde de rețea; important este ca toate cele 12 teste să treacă.

### 2.4 Stările de scurtă durată 📘 Studiu individual

Task Tracker are trei stări care durează cât o cerere de rețea:

| Stare | Când apare |
|---|---|
| butonul „Se salvează...” (dezactivat) | între click pe „Salvează” și răspunsul 201 |
| butonul „Se șterge...” (dezactivat) | între click pe „Șterge” și răspunsul 200 |
| rândul cu `opacity: 0.6` | tot în timpul ștergerii |

Sunt stări reale: un utilizator le vede pe o rețea lentă. Problema este durata lor, care depinde de rețea, de serverul jsonplaceholder și de încărcarea mașinii. Uneori durează sute de milisecunde, alteori câteva milisecunde.

#### 🧪 Exemplu E2E 2.4 – Ce nu verifici și ce verifici în schimb · 📘 Studiu individual

**📋 Cod 2.11** · 📄 `❌ Așa NU – asertare pe o stare de câteva milisecunde`

```ts
await page.getByRole('button', { name: 'Salvează', exact: true }).click();
await expect(page.getByRole('button', { name: 'Se salvează...' }))
  .toBeVisible();

await rand.getByRole('button', { name: 'Șterge' }).click();
await expect(rand).toHaveCSS('opacity', '0.6');
```

O asertare web-first reîncearcă până când condiția devine **adevărată**, dar nu poate „prinde” o stare care a trecut deja. Dacă răspunsul vine înainte de prima verificare, „Se salvează...” nu mai există: asertarea așteaptă degeaba 5 secunde și pică. Pe o rețea lentă, aceeași asertare trece. Rezultatul este un test care trece sau pică la întâmplare, fără nicio schimbare în aplicație.

**📋 Cod 2.12** · 📄 `✅ Așa DA – verifici starea finală`

```ts
await page.getByRole('button', { name: 'Salvează', exact: true }).click();
await expect(page.getByRole('listitem')).toHaveCount(6);
await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
  .toBeDisabled();

await rand.getByRole('button', { name: 'Șterge' }).click();
await expect(rand).not.toBeAttached();
```

Starea finală este cea care contează pentru utilizator: task-ul apare în listă, rândul șters dispare. Ea nu depinde de viteza rețelei, ci doar de faptul că răspunsul sosește înainte de timeout.

::: info 🔍 Și dacă starea intermediară este chiar cerința?
Uneori cerința este „butonul rămâne dezactivat cât timp salvarea e în curs”, ca să nu se trimită două cereri. Atunci starea trebuie testată **determinist**: răspunsul serverului este întârziat controlat, iar testul verifică „Se salvează...” cât timp răspunsul e reținut. Tehnica se numește interceptarea cererilor și o vei învăța în S16. Până atunci, nu scrie asertări pe stări pe care nu le controlezi.
:::

::: tip ✍️ Exercițiu de fixare 2.4 · 📘 Studiu individual
Rândul aflat în curs de ștergere are `opacity: 0.6`. Este vizibil pentru Playwright? Dar un rând cu `opacity: 0`? Răspunde pe baza definiției din 2.1, fără să rulezi cod.
:::

**🗝️ Rezolvare 2.4** *(încearcă singur înainte să citești)*

Ambele rânduri sunt **vizibile** pentru Playwright. Definiția ține cont de caseta de încadrare și de `visibility: hidden`, nu de opacitate. Dacă cerința este „rândul nu se vede”, iar aplicația folosește opacitatea, ai nevoie de `toHaveCSS('opacity', '0')`, nu de `toBeHidden()`.

### 2.5 💡 Știați că...?

::: tip 💡 Știați că…
- **Documentația Playwright definește vizibilitatea în pagina „Actionability”**: casetă de încadrare nevidă și fără `visibility: hidden`. Elementele de dimensiune zero sau cu `display: none` sunt considerate ascunse.
- **`opacity: 0` nu ascunde un element pentru Playwright.** Documentația spune explicit că un element cu opacitate zero este considerat vizibil.
- **`toBeHidden()` trece și pentru un element care nu există.** O greșeală de tipar în locator trece neobservată. `toBeVisible()`, în schimb, are nevoie de un element găsit.
- **`toBeVisible()` acceptă opțiunea `{ visible: false }`**, iar `toBeInViewport()` acceptă `{ ratio }`. Verificarea viewport-ului folosește API-ul `IntersectionObserver` al browserului.
- **Un buton cu atributul `disabled` nu poate primi focus**, deci browserul îl sare la navigarea cu Tab.
:::

### 2.6 📖 Poveste Aplicată: „Registrul hotelului”

::: info 📖 Camera goală nu înseamnă check-out.
Recepționerul vrea să știe dacă oaspetele din camera 12 a plecat. Bate la ușă și nu răspunde nimeni. Asta este `toBeHidden()`: nu vezi pe nimeni. Poate oaspetele doarme, poate e la piscină, poate a plecat. Sau poate ai bătut la camera greșită.
Registrul hotelului spune altceva: numele a fost șters, cheia predată. Asta este `not.toBeAttached()`: oaspetele nu mai există în sistem. Iar `toBeInViewport()` este întrebarea „îl vezi acum de la recepție?”: poate fi în hotel, dar într-o aripă pe care nu o vezi.
Ca să elibereze camera, recepționerul are nevoie de registru, nu de o ușă la care nu răspunde nimeni.
:::

### 2.7 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul: „Care este diferența dintre toBeHidden(), not.toBeAttached() și not.toBeVisible()? Când o folosești pe fiecare?”
:::

**Răspunsul tău de inginer:** *„`toBeHidden()` trece când elementul nu se vede: are `display: none`, `visibility: hidden`, dimensiune zero sau nu există deloc. `not.toBeVisible()` dă același rezultat, pentru că neagă condiția «există și este vizibil»; prefer `toBeHidden()` pentru că se citește mai clar. `not.toBeAttached()` este mai strictă: trece doar dacă elementul a fost scos din DOM. În Task Tracker, mesajul de eroare are `display: none`, deci folosesc `toBeHidden()`. Rândul șters este eliminat din DOM, iar cerința este «rândul nu mai există», deci folosesc `not.toBeAttached()`. Știu și capcana: `toBeHidden()` trece și cu un locator greșit, așa că pentru elementele care trebuie să rămână în pagină pun înainte `toBeAttached()`. Toate trei sunt asertări web-first, cu reîncercare; nu folosesc `isVisible()` pentru verificare.”*

### 2.8 🤖 Mentalitatea de Inginer în Era AI: asistentul care pune `toBeVisible` peste tot

::: warning 🛡️ QA vs. AI: `toBeVisible()` ca răspuns universal
**Capcana:** Ceri unui asistent AI „un test pentru salvarea unui task”. Primești `toBeVisible()` pe câmp, pe select, pe butonul „Salvează” și pe listă. Testul trece, dar nu dovedește nimic: butonul este vizibil și când e dezactivat. Pentru rândul șters, asistentul scrie adesea `not.toBeVisible()`, care trece și dacă rândul a rămas în DOM, ascuns de un CSS greșit.
**Cum gândește un inginer QA:** Traduce fiecare cerință într-o stare: „butonul se activează” → `toBeEnabled()`; „câmpul se golește” → `toBeEmpty()`; „rândul dispare din listă” → `not.toBeAttached()`. Apoi pune regula în prompt: *„Pentru fiecare pas, alege asertarea care exprimă cerința. Folosește toBeVisible doar când cerința este apariția elementului. Nu folosi isVisible, isEnabled sau expect(await …).”*
**Valoarea ta pe piață:** Un test verde nu valorează nimic dacă ar fi verde și cu aplicația stricată. Inginerul care știe ce dovedește fiecare asertare transformă testele generate rapid în teste care prind defecte.
:::

### 2.9 Exerciții Practice

**Exercițiul 1 – Eroarea și butonul, împreună.** Scrie litera „a” în câmp, apoi șterge-o cu Backspace. Verifică faptul că eroarea apare și butonul „Salvează” se dezactivează. Scrie din nou și verifică starea inversă.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 2.13** · 📄 `tests/s12/02-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Backspace golește câmpul și afișează eroarea', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.fill('a');
  await expect(salveaza).toBeEnabled();
  await camp.press('Backspace');
  await expect(eroare).toBeVisible();
  await expect(salveaza).toBeDisabled();

  await camp.pressSequentially('ab');
  await expect(eroare).toBeHidden();
  await expect(salveaza).toBeEnabled();
});
```

`press('Backspace')` și `pressSequentially()` declanșează evenimentul `input` la fiecare tastă, ca un utilizator. Verificăm întâi `toBeEnabled()` după „a”, ca să știm că pornim din starea activă.

**Exercițiul 2 – Click pe titlu.** Un click pe titlul unui task comută și checkbox-ul. Verifică pe task-ul „quis ut nam facilis et officia qui” că două click-uri pe titlu bifează și apoi debifează checkbox-ul.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 2.14** · 📄 `tests/s12/02-exercitii.spec.ts (test nou)`

```ts
test('click pe titlu comută checkbox-ul rândului', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis' });
  const titlu = rand.getByText('quis ut nam facilis et officia qui');
  const bifa = rand.getByRole('checkbox');

  await titlu.click();
  await expect(bifa).toBeChecked();
  await expect(titlu).toHaveClass(/completed/);

  await titlu.click();
  await expect(bifa).not.toBeChecked();
  await expect(titlu).not.toHaveClass(/completed/);
});
```

Checkbox-ul are doar nume accesibil („Finalizat: …”), nu text vizibil, deci `getByText` din interiorul rândului găsește doar titlul.

**Exercițiul 3 – Capcana `toBeHidden`.** Scrie intenționat textul mesajului de eroare greșit („taskului” în loc de „task-ului”). Demonstrează că `toBeHidden()` trece oricum, apoi arată cum se apără testul corect.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 2.15** · 📄 `tests/s12/02-exercitii.spec.ts (test nou)`

```ts
test('un text greșit trece toBeHidden fără să existe', async ({ page }) => {
  const gresit = page.getByText('Numele taskului nu poate fi gol!');
  await expect(gresit).toBeHidden(); // trece: nu găsește nimic
  await expect(gresit).not.toBeAttached(); // dovada

  const corect = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(corect).toBeAttached(); // apărarea
  await expect(corect).toBeHidden();
});
```

Testul trece, dar lecția este în primele două asertări: un locator greșit face `toBeHidden()` verde. Perechea `toBeAttached()` + `toBeHidden()` ar fi picat pe textul greșit, cu mesajul că elementul nu a fost găsit.

**Exercițiul 4 – Ghidul în viewport.** Iframe-ul „Ghid rapid” este sub listă. Verifică faptul că este vizibil, derulează până la el și verifică faptul că intră în viewport.

**🗝️ Rezolvare – Exercițiul 4** *(încearcă singur înainte să citești)*

**📋 Cod 2.16** · 📄 `tests/s12/02-exercitii.spec.ts (test nou)`

```ts
test('ghidul rapid intră în viewport după derulare', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid');
  await expect(ghid).toBeVisible();

  await ghid.scrollIntoViewIfNeeded();
  await expect(ghid).toBeInViewport();
});
```

Nu verificăm `not.toBeInViewport()` înainte de derulare: rezultatul depinde de înălțimea ferestrei. Iframe-ul are 190 px, deci după derulare intră complet; dacă vrei să ceri asta explicit, folosește `toBeInViewport({ ratio: 1 })`. Rulează exercițiile cu `npx playwright test --project=s12-exemple tests/s12/02-exercitii.spec.ts`: rezultatul așteptat este 4 teste trecute.

## Capitolul 3: Conținut, atribute și pagină

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Alegi între `toHaveText` (tot textul) și `toContainText` (un fragment) și știi ce verifică fiecare când primește un array.
- Verifici câmpuri cu `toHaveValue` și numeri elemente cu `toHaveCount` (inclusiv zero).
- Verifici atribute, clase și stiluri cu `toHaveAttribute`, `toHaveClass`, `toContainClass` și `toHaveCSS`.
- Verifici titlul și adresa paginii cu `toHaveTitle` și `toHaveURL`, folosind `baseURL` din S9.
:::

### 3.1 `toHaveText` vs `toContainText`: tot textul sau doar o parte

În Capitolul 2 ai verificat **starea** elementelor. Acum verifici **conținutul** lor:

| Asertare | Cu un șir (`'...'`) | Cu o expresie regulată |
|---|---|---|
| `toHaveText` | textul întreg trebuie să fie identic | expresia trebuie să se potrivească în text |
| `toContainText` | textul trebuie să conțină șirul | la fel ca `toHaveText` cu regex |

Ambele reîncearcă până la `expect.timeout` (5 secunde) și **normalizează spațiile** când primesc un șir: spațiile de la capete dispar, iar spațiile multiple și rândurile noi devin un singur spațiu. De aceea un rând din Task Tracker, scris pe mai multe linii în HTML, are textul complet „delectus aut autem Medie Șterge”: titlul, eticheta de prioritate și butonul, lipite cu câte un spațiu.

Pentru QA: `toHaveText` pe un rând întreg prinde și text **în plus**; `toContainText` îl folosești când restul textului nu contează. Varianta `expect(await rand.textContent()).toContain(…)` citește textul o singură dată și încalcă politica *Zero Non-Retrying Assertions* din Capitolul 1.

#### Array-uri: liste întregi într-o singură asertare

Când locatorul găsește mai multe elemente, poți da un array. Aici apare diferența care surprinde pe toată lumea:

| | `toHaveText([...])` | `toContainText([...])` |
|---|---|---|
| Număr | exact câte elemente are array-ul | cel puțin câte are array-ul |
| Ordine | aceeași ordine | aceeași ordine |
| Fiecare element | text întreg (sau regex) | conține fragmentul |

`toContainText` cu array caută o **submulțime ordonată** (de exemplu, doar primul și ultimul rând). `toHaveText` cu array este mai strict decât pare: numărul de rânduri, ordinea și textul fiecăruia, într-o singură asertare.

#### Majuscule: `ignoreCase` și `useInnerText`

Potrivirea ține cont de majuscule (`ignoreCase: true` le ignoră). `useInnerText: true` schimbă **sursa**: `innerText` (textul randat) în loc de `textContent` (textul din HTML). Eticheta de prioritate are `text-transform: uppercase`: în HTML scrie „Medie”, pe ecran „MEDIE”. Deci `toHaveText('Medie')` trece, `toHaveText('MEDIE')` pică, iar `toHaveText('MEDIE', { useInnerText: true })` trece.

#### 🧪 Exemplu E2E 3.1 – Rânduri, liste și etichete · 🟢 Live

**📋 Cod 3.01** · 📄 `tests/s12/03-continut.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('rândul întreg vs. un fragment din rând', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });

  await expect(rand).toContainText('delectus aut autem');
  await expect(rand).toHaveText('delectus aut autem Medie Șterge');
  await expect(rand).not.toHaveText('delectus aut autem');
});

test('cele 5 titluri, în ordinea de pe server', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await expect(randuri).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(randuri).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
  ]);
});

test('eticheta Medie: textContent vs. innerText', async ({ page }) => {
  const eticheta = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' })
    .getByText('Medie', { exact: true });

  await expect(eticheta).toHaveText('Medie');
  await expect(eticheta).toHaveText('MEDIE', { ignoreCase: true });
  await expect(eticheta).toHaveText('MEDIE', { useInnerText: true });
});
```

Atenție la regex: nu te baza pe normalizarea spațiilor. Textul rândului începe cu rândurile noi din șablonul HTML, deci `/^delectus/` poate pica; evită ancorele `^` și `$` pe astfel de elemente.

::: tip ✍️ Exercițiu de fixare 3.1 · 🟢 Live
Demonstrează într-un test că `toContainText` cu array acceptă o submulțime ordonată: verifică doar primul și ultimul titlu. Apoi verifică faptul că aceleași două fragmente, în ordine inversă, NU trec.
:::

**🗝️ Rezolvare 3.1** *(încearcă singur înainte să citești)*

**📋 Cod 3.02** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('toContainText cu array: submulțime în ordine', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await expect(randuri).toContainText(['delectus aut autem', 'laboriosam']);
  await expect(randuri).not.toContainText(['laboriosam', 'delectus']);
});
```

Prima trece: rândul 1 conține „delectus”, rândul 5 „laboriosam”. A doua trece prin `.not`: niciun „delectus” nu apare sub „laboriosam”. Pentru număr, folosește `toHaveText` cu array sau `toHaveCount`.

### 3.2 `toHaveValue` și `toHaveValues`: ce conține câmpul

Textul unui `<input>` este în proprietatea `value`, nu în `textContent`, deci pe câmpuri folosești `toHaveValue`. Pe un `<select>`, valoarea este `value` al opțiunii alese (`'high'`), **nu** eticheta afișată (`'Ridicată'`). După o salvare reușită, Task Tracker golește câmpul (`''`) și readuce prioritatea la `'medium'`, dar abia după răspunsul 201: o verificare care are nevoie de reîncercare.

**📋 Cod 3.03** · 📄 `❌ Așa NU: valoarea citită înainte ca serverul să răspundă`

```ts
await salveaza.click();
expect(await nume.inputValue()).toBe('');  // încă „Testare export PDF”
```

`toHaveValues` (cu „s”) este pentru `<select multiple>`: `toHaveValues(['ui', 'api'])` cere exact aceste valori selectate. Task Tracker nu are un select multiplu, deci doar îl menționăm.

#### 🧪 Exemplu E2E 3.2 – Formularul înainte și după salvare · 🟢 Live

**📋 Cod 3.04** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('formularul revine la valorile implicite', async ({ page }) => {
  const nume = page.getByPlaceholder('validare login');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  await expect(prioritate).toHaveValue('medium');

  await nume.fill('Testare export PDF');
  await prioritate.selectOption('high');
  await expect(nume).toHaveValue(/export PDF/);
  await expect(prioritate).toHaveValue('high');

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(nume).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
});
```

::: tip ✍️ Exercițiu de fixare 3.2 · 🟢 Live
Salvează task-ul „Verificare reset”. După ce rândul apare, verifică în două feluri că câmpul este gol și că „Salvează” este dezactivat.
:::

**🗝️ Rezolvare 3.2** *(încearcă singur înainte să citești)*

**📋 Cod 3.05** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('după salvare câmpul e gol și butonul blocat', async ({ page }) => {
  const nume = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });

  await nume.fill('Verificare reset');
  await salveaza.click();
  const randNou = page.getByRole('listitem')
    .filter({ hasText: 'Verificare reset' });
  await expect(randNou).toBeVisible();

  await expect(nume).toHaveValue('');
  await expect(nume).toBeEmpty();
  await expect(salveaza).toBeDisabled();
});
```

`toHaveValue('')` și `toBeEmpty()` spun același lucru pentru un câmp editabil.

### 3.3 `toHaveCount`: câte elemente există

`toHaveCount(n)` reîncearcă până când locatorul găsește exact `n` elemente (l-ai folosit în `beforeEach`). Variante frecvente: **după o acțiune** (6 după adăugare); **cu filtru** – `filter({ hasText })` cu `toHaveCount(1)` (fără duplicate) sau `toHaveCount(0)` (rândul a dispărut); **după stare** – `getByRole('checkbox', { checked: true })` găsește doar căsuțele bifate (0 la pornire).

**📋 Cod 3.06** · 📄 `❌ Așa NU: numărătoare fără reîncercare`

```ts
expect(await page.getByRole('listitem').count()).toBe(6);
```

`count()` întoarce numărul din acel moment: imediat după click, lista are tot 5 rânduri.

#### 🧪 Exemplu E2E 3.3 – Rânduri și bife numărate · 🟢 Live

**📋 Cod 3.07** · 📄 `tests/s12/03-continut.spec.ts (teste noi)`

```ts
test('numărătoarea crește la 6 după adăugare', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await page.getByPlaceholder('validare login').fill('Numărare rânduri');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(randuri).toHaveCount(6);
  await expect(randuri.filter({ hasText: 'Numărare rânduri' })).toHaveCount(1);
  await expect(randuri.filter({ hasText: 'Task inexistent' })).toHaveCount(0);
});

test('la pornire niciun task nu este bifat', async ({ page }) => {
  const bifate = page.getByRole('checkbox', { checked: true });
  await expect(bifate).toHaveCount(0);

  await page.getByLabel('Finalizat: et porro tempora').check();
  await expect(bifate).toHaveCount(1);
});
```

::: warning ⚠️ `toHaveCount(0)` trece și când locatorul este greșit
Un locator cu o greșeală de tipar găsește tot 0 elemente. Înaintea unui `toHaveCount(0)`, verifică varianta pozitivă: că rândul exista.
:::

::: tip ✍️ Exercițiu de fixare 3.3 · 🟢 Live
Șterge task-ul „fugiat veniam minus”. Verifică faptul că rândul exista înainte, că a dispărut după ștergere și că lista are 4 rânduri.
:::

**🗝️ Rezolvare 3.3** *(încearcă singur înainte să citești)*

**📋 Cod 3.08** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('ștergerea scade numărătoarea la 4', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  await expect(rand).toHaveCount(1);

  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

Rândul este eliminat abia după răspunsul 200 (întâi butonul devine „Se șterge...”); `toHaveCount(0)` așteaptă. `toHaveCount(1)` de la început dovedește că locatorul era corect.

### 3.4 Atribute, clase și CSS

Unele informații nu se văd ca text: unde duce un link, ce clasă are un element. Pentru ele ai patru asertări:

| Asertare | Ce verifică |
|---|---|
| `toHaveAttribute(nume, valoare)` | atributul, așa cum e scris în HTML (șir sau regex) |
| `toHaveClass(valoare)` | **tot** atributul `class` (șir sau regex) |
| `toContainClass(clasă)` | o clasă, oricare ar fi celelalte (din 1.52) |
| `toHaveCSS(proprietate, valoare)` | stilul calculat (`rgb(...)`, nu `#95a5a6`) |

Linkul „Raport” (v1.2) are `target="_blank"` și un `href` actualizat automat: `raport.html?total=5&finalizate=0` după încărcare (imediat după `goto` arată încă `total=0`), `finalizate=1` după o bifă. Când bifezi un task, atributul `class` al titlului devine „task-title completed”:

**📋 Cod 3.09** · 📄 `❌ Așa NU: toHaveClass cu o singură clasă`

```ts
await expect(titlu).toHaveClass('completed');
// pică: atributul întreg este „task-title completed”
```

Corect: `toHaveClass('task-title completed')`, `toHaveClass(/completed/)` (atenție, prinde și „not-completed”) sau `toContainClass('completed')`, care compară clase întregi.

#### 🧪 Exemplu E2E 3.4 – Linkul Raport și task-ul finalizat · 🟢 Live

**📋 Cod 3.10** · 📄 `tests/s12/03-continut.spec.ts (teste noi)`

```ts
test('linkul Raport: adresă, tab nou și eticheta bifei', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  await expect(raport).toHaveAttribute(
    'href',
    /raport\.html\?total=5&finalizate=0/,
  );
  await expect(raport).toHaveAttribute('target', '_blank');

  const bifa = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByRole('checkbox');
  await expect(bifa).toHaveAttribute(
    'aria-label',
    'Finalizat: delectus aut autem',
  );
});

test('task finalizat: clasa completed pe titlu', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const titlu = rand.getByText('delectus aut autem', { exact: true });
  await expect(titlu).toHaveClass('task-title');

  await rand.getByRole('checkbox').check();
  await expect(titlu).toHaveClass('task-title completed');
  await expect(titlu).toContainClass('completed');
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /finalizate=1/);
});
```

#### 🧪 Exemplu E2E 3.4b – Stilul calculat · 📘 Studiu individual

`toHaveCSS` citește stilul calculat: culorile vin ca `rgb(...)`, iar `text-decoration: line-through` se verifică prin proprietatea lungă `text-decoration-line`.

**📋 Cod 3.11** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('stilul vizual al unui task finalizat', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const titlu = rand.getByText('et porro tempora', { exact: true });

  await rand.getByRole('checkbox').check();
  await expect(titlu).toHaveCSS('text-decoration-line', 'line-through');
  await expect(titlu).toHaveCSS('color', 'rgb(149, 165, 166)');
});
```

Folosește-l cu măsură: aici line-through este chiar semnalul stării „finalizat”.

::: tip ✍️ Exercițiu de fixare 3.4 · 🟢 Live
Pentru „et porro tempora”, dă click pe **titlu** (nu pe checkbox). Verifică bifa, clasa `completed` și `finalizate=1` în linkul Raport. Un al doilea click trebuie să debifeze.
:::

**🗝️ Rezolvare 3.4** *(încearcă singur înainte să citești)*

**📋 Cod 3.12** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('click pe titlu comută bifa, clasa și raportul', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const titlu = rand.getByText('et porro tempora', { exact: true });
  const raport = page.getByRole('link', { name: 'Raport' });

  await titlu.click();
  await expect(rand.getByRole('checkbox')).toBeChecked();
  await expect(titlu).toContainClass('completed');
  await expect(raport).toHaveAttribute('href', /total=5&finalizate=1/);

  await titlu.click();
  await expect(rand.getByRole('checkbox')).not.toBeChecked();
});
```

Click-ul pe titlu comută clasa; aplicația sincronizează bifa și linkul.

### 3.5 Asertări de accesibilitate 📘 Studiu individual

Arborele de accesibilitate din S11 poate fi și **asertat**: `toHaveAccessibleName` (numele citit de un cititor de ecran), `toHaveRole` (rolul) și `toMatchAriaSnapshot` (o bucată din arbore, în YAML).

Spre deosebire de `toHaveAttribute('aria-label', …)`, `toHaveAccessibleName` verifică numele **calculat**: rămâne verde dacă `aria-label` devine un `<label>` vizibil.

#### 🧪 Exemplu E2E 3.5 – Rândul văzut de un cititor de ecran · 📘 Studiu individual

**📋 Cod 3.13** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('rândul văzut de un cititor de ecran', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const bifa = page.getByLabel('Finalizat: delectus aut autem');

  await expect(bifa).toHaveRole('checkbox');
  await expect(rand.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: delectus aut autem');

  await expect(rand).toMatchAriaSnapshot(`
    - listitem:
      - checkbox "Finalizat: delectus aut autem"
      - button "Șterge"
  `);
});
```

::: warning ⚠️ Snapshot-ul ARIA: verifică forma la prima rulare
Șablonul folosește potrivirea parțială: listează doar checkbox-ul și butonul și omite textele. Nu a putut fi rulat la redactare. Dacă pică, nu ghici forma: afișează arborele real cu `console.log(await rand.ariaSnapshot())` și pornește de la el.
:::

::: tip ✍️ Exercițiu de fixare 3.5 · 📘 Studiu individual
Adaugă task-ul „Audit accesibilitate”. Verifică numele accesibil al checkbox-ului din rândul nou.
:::

**🗝️ Rezolvare 3.5** *(încearcă singur înainte să citești)*

**📋 Cod 3.14** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('task nou: nume accesibile construite din titlu', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Audit accesibilitate');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem')
    .filter({ hasText: 'Audit accesibilitate' });
  await expect(rand.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: Audit accesibilitate');
});
```

Numele este construit din titlu („Finalizat: ” + titlu). Dacă cineva uită `aria-label` la rândurile noi, testul pică.

### 3.6 Asertări pe pagină: `toHaveTitle` și `toHaveURL`

Până acum `expect` a primit un locator. Două asertări primesc direct `page`:

- `toHaveTitle` – tag-ul `<title>`: „QA Task Tracker Pro” (h1 din banner nu are „Pro”);
- `toHaveURL` – adresa curentă (șir sau regex).

Ambele reîncearcă. `baseURL` din S9 (folosit în S10 de `page.goto('/')`) este și fixture: `${baseURL}/` merge și pe `https://tasktracker.qualiadept.eu`, și pe un `BASE_URL` local.

**📋 Cod 3.15** · 📄 `❌ Așa NU: titlul citit o singură dată`

```ts
expect(await page.title()).toBe('QA Task Tracker Pro');
```

#### 🧪 Exemplu E2E 3.6 – Titlul și adresa · 🟢 Live

**📋 Cod 3.16** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('titlul și adresa paginii principale', async ({ page, baseURL }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page).toHaveTitle(/Task Tracker/);
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(page).not.toHaveURL(/raport\.html/);
});
```

Cu un `BASE_URL` terminat în slash, `${baseURL}/` produce două slash-uri și pică: păstrează-l fără slash final.

::: tip ✍️ Exercițiu de fixare 3.6 · 🟢 Live
Adaugă task-ul „Task temporar”, apoi reîncarcă pagina cu `page.reload()`. Verifică adresa și faptul că lista are din nou 5 rânduri (POST-ul nu salvează pe server).
:::

**🗝️ Rezolvare 3.6** *(încearcă singur înainte să citești)*

**📋 Cod 3.17** · 📄 `tests/s12/03-continut.spec.ts (test nou)`

```ts
test('după reload lista revine la 5 rânduri', async ({ page, baseURL }) => {
  const randuri = page.getByRole('listitem');
  await page.getByPlaceholder('validare login').fill('Task temporar');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(randuri).toHaveCount(6);

  await page.reload();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(randuri).toHaveCount(5);
});
```

Handler-ul rămâne activ după `reload()`. Tot fișierul: `npx playwright test --project=s12-exemple tests/s12/03-continut.spec.ts` → 17 teste trecute.

### 3.7 💡 Știați că...?

::: tip 💡 Știați că…
- **`toContainText('Total: 5')` trece și pe „Total: 50”** – pentru valori, folosește `toHaveText`.
- **`toHaveAttribute('href', …)` citește atributul așa cum e scris** (relativ); proprietatea DOM `href`, verificabilă cu `toHaveJSProperty`, conține adresa completă.
- **`toMatchAriaSnapshot` funcționează și pe `page`** din Playwright 1.60.
:::

### 3.8 📖 Poveste Aplicată: „Raportul care spunea 50”

::: info 📖 Fragmentul care a trecut
Echipa lui Mihai verifica raportul cu `toContainText('Total: 5')`. Un bug a multiplicat rândurile, iar raportul a afișat „Total: 50”. Testul a rămas verde o săptămână: „Total: 50” conține „Total: 5”. Bug-ul l-a găsit un client.
La retrospectivă, regula echipei a devenit: **pentru valori, potrivire completă** (`toHaveText`, `toHaveValue`, `toHaveCount`); **pentru texte lungi, fragmente** (`toContainText`).
:::

### 3.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul: „Care este diferența dintre toHaveText și toContainText? Și ce se întâmplă când le dai un array?”
:::

**Răspunsul tău de inginer:** *„Cu un șir, `toHaveText` cere textul întreg identic (după normalizarea spațiilor), iar `toContainText` doar un fragment; ambele reîncearcă. Cu un array, `toHaveText` verifică numărul exact de elemente, ordinea și textul fiecăruia: un `toHaveCount` plus câte un `toHaveText` pe element, într-o singură asertare reîncercată. `toContainText` cu array caută o submulțime ordonată și trece și dacă lista are elemente în plus. Deci array-ul din `toHaveText` e mai strict decât pare, iar cel din `toContainText` mai permisiv.”*

### 3.10 🤖 Mentalitatea de Inginer în Era AI: asertări pe texte inventate

::: warning 🛡️ QA vs. AI: asertări care verifică o aplicație imaginară
**Capcana:** Un asistent AI scrie adesea `toHaveText('Task added successfully')`, `toHaveTitle('Task Tracker')`, `toHaveValue('Medie')` sau `toHaveClass('completed')`. Niciuna nu este corectă: nu există mesaj de succes, titlul este „QA Task Tracker Pro”, selectul are valoarea `'medium'`, iar `class` complet este „task-title completed”. Și fragmentele scurte din `toContainText` pot trece din întâmplare.
**Cum gândește un inginer QA:** Valoarea așteptată se ia din aplicație (cod sursă, Pick Locator) și se dă exact în prompt: *„Titlu: «QA Task Tracker Pro». Prioritate: value low/medium/high.”* Apoi testul e făcut să pice intenționat, ca dovadă că verifică ceva.
**Valoarea ta pe piață:** Un test care trece pe o aplicație greșită dă încredere falsă. Inginerul care verifică valorile așteptate face ca un test generat de AI să valoreze ceva.
:::

### 3.11 Exerciții Practice

**Exercițiul 1 – Task-ul urgent, la final.** Adaugă „Verificare export CSV” cu prioritatea „Ridicată”. Verifică într-o singură asertare că lista are 6 rânduri și că rândul nou e ultimul, apoi eticheta afișată și resetarea priorității.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 3.18** · 📄 `tests/s12/03-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('task-ul urgent apare ultimul în listă', async ({ page }) => {
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  await page.getByPlaceholder('validare login').fill('Verificare export CSV');
  await prioritate.selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(page.getByRole('listitem')).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
    /Verificare export CSV/,
  ]);
  const eticheta = page.getByRole('listitem')
    .filter({ hasText: 'Verificare export CSV' })
    .getByText('Ridicată', { exact: true });
  await expect(eticheta).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(prioritate).toHaveValue('medium');
});
```

Array-ul cu 6 expresii verifică numărul, ordinea și poziția rândului nou: dacă task-ul ar apărea la început, asertarea ar pica.

**Exercițiul 2 – Raportul urmărește lista.** Adaugă un task, apoi bifează două task-uri inițiale. Verifică faptul că linkul Raport arată `total=6&finalizate=2`.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 3.19** · 📄 `tests/s12/03-exercitii.spec.ts (test nou)`

```ts
test('linkul Raport numără totalul și finalizatele', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Task pentru raport');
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

**Exercițiul 3 – Pagina de raport, deschisă direct.** Deschide `raport.html?total=6&finalizate=2` cu `page.goto` (cale relativă). Verifică titlul, adresa și cele două rânduri. Tab-ul nou deschis din link vine în Capitolul 4.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 3.20** · 📄 `tests/s12/03-exercitii.spec.ts (test nou)`

```ts
test('raportul afișează numerele din adresă', async ({ page }) => {
  await page.goto('/raport.html?total=6&finalizate=2');

  await expect(page).toHaveTitle('Raport – QA Task Tracker');
  await expect(page).toHaveURL(/raport\.html\?total=6&finalizate=2$/);
  await expect(page.getByText('Total: 6')).toHaveText('Total: 6');
  await expect(page.getByText('Finalizate: 2')).toHaveText('Finalizate: 2');
});
```

Comanda: `npx playwright test --project=s12-exemple tests/s12/03-exercitii.spec.ts` → 3 teste trecute. Pe „Total: 60”, `getByText` ar găsi elementul, dar `toHaveText` ar pica. Titlul raportului conține „–” (en dash), nu cratima „-”: copiază-l din aplicație.

## Capitolul 4: iFrames și ferestre multiple

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici de ce `page.getBy...` nu găsește elementele dintr-un iframe și cum arată arborele de cadre.
- Intri într-un iframe cu `contentFrame()` sau `frameLocator()` și scrii asertări web-first pe elementele din el.
- Verifici iframe-ul însuși (vizibil, `src`) cu `frameLocator.owner()`.
- Prinzi un tab nou cu `page.waitForEvent('popup')`, creat **înainte** de click, și explici de ce ordinea contează.
- Verifici pagina din tab-ul nou cu `toHaveURL`, `toHaveTitle` și locatori semantici, apoi o închizi curat.
:::

### 4.1 De ce locatorii paginii nu văd în iframe

Un `<iframe>` nu este un simplu `<div>`. Este **un document HTML separat**, cu propriul DOM și propriile scripturi, afișat într-un dreptunghi din pagina gazdă. Browserul ține un arbore de **cadre** (frames): cadrul principal (pagina) și câte un cadru copil pentru fiecare iframe.

În Task Tracker v1.2, sub listă se află iframe-ul `title="Ghid rapid"`, care încarcă `ghid.html`. Linkul „Raport” deschide altceva: nu un cadru, ci **un tab nou**, adică o pagină separată în același context de browser.

![Figura 4.1 – Pagina principală, iframe-ul „Ghid rapid” și tab-ul „Raport”](/images/sessions/premium/session-12/04_arbore_cadre.png)

*Figura 4.1 – Pagina principală, iframe-ul „Ghid rapid” și tab-ul „Raport”*

`page.getByRole('button', { name: 'Am înțeles' })` caută **doar în documentul paginii**. Butonul îl vezi pe ecran, dar nu e în documentul în care cauți. Rezultatul: zero elemente.

De ce contează pentru QA: iframe-urile apar des (plăți, editoare de text, hărți, chat). Dacă nu înțelegi granița dintre cadre, vei crede că elementul „nu există” și vei căuta soluții greșite: așteptări fixe, XPath sau `force: true`.

#### Cum se făcea înainte

În Selenium WebDriver trebuia să **comuți** driverul în iframe și apoi înapoi:

**📋 Cod 4.01** · 📄 `Selenium (Java) – pentru comparație`

```text
driver.switchTo().frame("ghid");
driver.findElement(By.id("help-ack-btn")).click();
driver.switchTo().defaultContent(); // uiți asta → următorul pas pică
```

Driverul are o singură „poziție curentă”. Dacă uiți `defaultContent()`, următorul `findElement` caută tot în iframe. În Cypress, iframe-urile au fost mult timp greu de folosit: nu exista o comandă dedicată, iar echipele recurgeau la pluginuri.

Playwright nu are „comutare”. Un locator **poartă cu el drumul** până la element: „în iframe-ul Ghid rapid, butonul Am înțeles”. Pagina rămâne mereu pagina.

#### 🧪 Exemplu E2E 4.1 – Butonul din iframe nu e în pagină · 🟢 Live

**📋 Cod 4.02** · 📄 `tests/s12/04-cadre-ferestre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('locatorii paginii nu văd butonul din iframe', async ({ page }) => {
  const dinPagina = page.getByRole('button', { name: 'Am înțeles' });
  await expect(dinPagina).toHaveCount(0);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const dinCadru = ghid.getByRole('button', { name: 'Am înțeles' });
  await expect(dinCadru).toBeVisible();
});
```

Singură, `toHaveCount(0)` ar fi slabă: trece și dacă ai greșit numele butonului. De aceea o perechem cu o asertare pozitivă pe același buton, căutat în cadrul corect.

::: tip ✍️ Exercițiu de fixare 4.1 · 🟢 Live
Pagina are exact 2 titluri h2, iar iframe-ul are un h1 „Ghid rapid”. Arată că h1-ul din ghid nu este văzut de `page`, dar este văzut prin `contentFrame()`, și că numărul de h2 din pagină rămâne 2.
:::

**🗝️ Rezolvare 4.1** *(încearcă singur înainte să citești)*

**📋 Cod 4.03** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (test nou)`

```ts
test('titlul ghidului există doar în cadrul lui', async ({ page }) => {
  const titluGhid = { name: 'Ghid rapid', level: 1 };
  await expect(page.getByRole('heading', titluGhid)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  await expect(ghid.getByRole('heading', titluGhid)).toBeVisible();
});
```

Comandă: `npx playwright test --project=s12-exemple tests/s12/04-cadre-ferestre.spec.ts`. Rezultat așteptat: testul trece. `getByTitle('Ghid rapid')` din pagină găsește **iframe-ul** (are atributul `title`), nu titlul documentului din interior.

### 4.2 `contentFrame()` și `frameLocator()`

Ai două drumuri spre interiorul unui iframe:

| | `locator.contentFrame()` | `page.frameLocator(selector)` |
|---|---|---|
| Pornește de la | un locator al iframe-ului | un selector (CSS sau atribut) |
| Locator semantic | da: `getByTitle('Ghid rapid')` | nu: `'[title="Ghid rapid"]'` |
| Rezultat | `FrameLocator` | `FrameLocator` |
| Înapoi la iframe | ai deja locatorul inițial | `.owner()` |

Pe un `FrameLocator` apelezi aceleași metode: `getByRole`, `getByText`, `getByLabel`. Ambele variante sunt **leneșe**: nu caută nimic până la prima acțiune sau asertare și se reevaluează dacă iframe-ul se reîncarcă.

Preferăm `contentFrame()`, pentru că pornește de la un locator semantic: titlul accesibil al iframe-ului, cel citit și de un cititor de ecran. `frameLocator('[title="Ghid rapid"]')` ajunge la același element, dar printr-un selector de atribut scris de mână, exact genul de string pe care politica echipei îl evită.

#### 🧪 Exemplu E2E 4.2 – Ghidul citit, verificat în cadrul lui · 🟢 Live

**📋 Cod 4.04** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (teste noi)`

```ts
test('Am înțeles afișează statusul și dezactivează butonul', async ({
  page,
}) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const buton = ghid.getByRole('button', { name: 'Am înțeles' });
  const status = ghid.getByRole('status');

  await expect(status).toBeHidden();
  await expect(buton).toBeEnabled();

  await buton.click();

  await expect(status).toHaveText('Ghid citit ✓');
  await expect(buton).toBeDisabled();
});

test('frameLocator cu selector și owner() pe iframe', async ({ page }) => {
  const cadru = page.frameLocator('[title="Ghid rapid"]');

  await expect(cadru.owner()).toBeVisible();
  await expect(cadru.owner()).toHaveAttribute('src', 'ghid.html');
  await expect(cadru.getByText('Scrie numele scenariului')).toBeVisible();
});
```

- `status` este ascuns cu atributul `hidden` până la click. `getByRole` ignoră implicit elementele ascunse, deci `toBeHidden()` trece. După click, `toHaveText` reîncearcă până când paragraful devine vizibil, cu textul corect.
- `toBeDisabled()` după click verifică un comportament: ghidul nu poate fi confirmat de două ori.
- `owner()` întoarce **locatorul iframe-ului** din pagina gazdă. Pe el verifici cadrul ca element: vizibil, cu `src` corect. Cu `contentFrame()` nu ai nevoie de `owner()`: `page.getByTitle('Ghid rapid')` este deja iframe-ul.

::: warning ⚠️ Pop-up-ul Chaos acoperă și iframe-ul
Overlay-ul „Ofertă Specială! 🚀” apare la 2–6 s după încărcare și acoperă tot ecranul, inclusiv ghidul. Un click pe „Am înțeles” ar fi interceptat. Handler-ul din `beforeEach` închide pop-up-ul înainte de acțiune. **Punct de verificat la prima rulare:** confirmă în trace că handler-ul se declanșează și când acțiunea este pe un locator din iframe. Dacă nu, varianta deterministă este `page.clock.install()` înainte de `goto`, apoi `page.clock.fastForward(6000)` și închiderea explicită a pop-up-ului.
:::

#### 📘 `page.frameLocator()` fără selector (Playwright 1.63)

Din 1.63, `page.frameLocator()` poate fi apelat **fără selector** și caută elementul în orice cadru al paginii:

**📋 Cod 4.05** · 📄 `📘 Fragment ilustrativ – orice cadru`

```ts
const buton = page.frameLocator()
  .getByRole('button', { name: 'Am înțeles' });
await buton.click();
await expect(page.frameLocator().getByRole('status'))
  .toHaveText('Ghid citit ✓');
```

Strict mode rămâne activ: dacă elementul există în **mai multe** cadre, testul pică (vezi 4.3). În testele echipei, numește cadrul (`getByTitle(...).contentFrame()`), ca testul să spună clar unde caută.

### 4.3 📘 Studiu individual – Cadre imbricate

Task Tracker nu are iframe-uri imbricate. Le exersezi pe două site-uri publice, în proiectele `playground` și `the-internet` din laborator. Codul de mai jos este ilustrativ și nu intră în `tests/s12`.

::: warning ⚠️ Site-uri publice
Site-urile publice se pot schimba oricând. Testele pe ele nu intră în CI-ul echipei; le rulezi local, ca exercițiu.
:::

#### 🧪 Exemplu E2E 4.3 – Playground `/frames` · 📘 Studiu individual

Iframe-ul `title="Outer Frame"` („Outer Frame (Level 1)”) conține iframe-ul `title="Inner Frame"` („Inner Frame (Level 2)”). În **ambele** există butoanele Edit, Submit, Click me, Primary. După click apare, în același cadru, „Button pressed: &lt;nume&gt;”. Lanțul de locatori urmează arborele, nivel cu nivel:

**📋 Cod 4.06** · 📄 `Laborator: tests/playground/frames (ilustrativ)`

```ts
import { test, expect } from '@playwright/test';

test('Edit în cadrul exterior, Submit în cel interior', async ({
  page,
}) => {
  await page.goto('/frames');
  const exterior = page.getByTitle('Outer Frame').contentFrame();
  const interior = exterior.getByTitle('Inner Frame').contentFrame();

  await exterior.getByRole('button', { name: 'Edit' }).click();
  await expect(exterior.getByText('Button pressed: Edit')).toBeVisible();

  await interior.getByRole('button', { name: 'Submit' }).click();
  await expect(interior.getByText('Button pressed: Submit')).toBeVisible();
  await expect(exterior.getByText('Button pressed: Submit')).toHaveCount(0);
});
```

`exterior.getByRole('button', { name: 'Edit' })` găsește **un singur** buton, deși pe ecran sunt două: locatorii unui cadru nu coboară în cadrele copil.

#### Când `frameLocator()` fără selector pică

**📋 Cod 4.07** · 📄 `❌ Fragment: „orice cadru” când butonul e în două cadre`

```ts
await page.goto('/frames');
await page.frameLocator().getByRole('button', { name: 'Edit' }).click();
```

**📋 Cod 4.08** · 📄 `Mesajul de eroare (formă prescurtată, poate diferi între versiuni)`

```text
Error: strict mode violation: ... resolved to 2 elements
```

„Edit” există și în Outer Frame, și în Inner Frame. Playwright nu ghicește: refuză acțiunea și te obligă să spui în ce cadru vrei să dai click.

#### The Internet `/nested_frames`

Aici avem un **frameset** vechi: `frame-top` conține `frame-left` („LEFT”), `frame-middle` („MIDDLE”) și `frame-right` („RIGHT”); dedesubt este `frame-bottom` („BOTTOM”). Elementele `<frame>` nu au titlu sau rol accesibil util, așa că folosim, ca **excepție documentată**, selectori pe atributul `name`.

**📋 Cod 4.09** · 📄 `Laborator: tests/the-internet/nested-frames (ilustrativ)`

```ts
import { test, expect } from '@playwright/test';

test('textul din cadrul din mijloc și din cel de jos', async ({ page }) => {
  await page.goto('/nested_frames');
  const sus = page.frameLocator('frame[name="frame-top"]');
  const mijloc = sus.frameLocator('frame[name="frame-middle"]');
  const jos = page.frameLocator('frame[name="frame-bottom"]');

  await expect(mijloc.getByText('MIDDLE', { exact: true })).toBeVisible();
  await expect(jos.getByText('BOTTOM', { exact: true })).toBeVisible();
});
```

Există și `page.frame({ name: 'frame-middle' })`, care întoarce un obiect `Frame`. Diferența: `frameLocator()` așteaptă cadrul, pe când `page.frame()` întoarce **în acel moment** cadrul sau `null`, fără reîncercare. Imediat după `goto` poate da `null` intermitent, deci preferă `frameLocator()`.

### 4.4 Tab nou: promise-ul se creează înainte de click

Linkul „Raport” are `target="_blank"` și href-ul `raport.html?total=N&finalizate=M`, actualizat automat la orice schimbare a listei. Click-ul deschide **o pagină nouă** în același context. Pentru Playwright este un obiect `Page` separat, pe care trebuie să-l „prinzi”.

Pagina originală emite evenimentul `popup` când deschide un tab nou. Regula de aur: **începi să asculți înainte să declanșezi evenimentul**.

![Figura 4.2 – Promise-ul pentru popup se creează înainte de click](/images/sessions/premium/session-12/05_ordine_promise.png)

*Figura 4.2 – Promise-ul pentru popup se creează înainte de click*

#### ❌ Așa NU (cursă între click și ascultare)

**📋 Cod 4.10** · 📄 `❌ Fragment: ascultarea pornește după click`

```ts
await page.getByRole('link', { name: 'Raport' }).click();
const raport = await page.waitForEvent('popup');
// Evenimentul poate fi emis înainte să existe ascultătorul.
// Testul trece pe un laptop rapid și pică în CI cu timeout.
```

`await` pe click înseamnă „termină click-ul, apoi treci mai departe”. Între timp tab-ul se poate deschide, iar evenimentul `popup` trece fără să-l asculte nimeni. `waitForEvent` așteaptă apoi un al doilea popup, care nu mai vine. Rezultatul depinde de viteza mașinii, nu de aplicație: un test flaky.

#### ✅ Așa DA

**📋 Cod 4.11** · 📄 `✅ Fragment: promise, click, apoi await`

```ts
const popupPromise = page.waitForEvent('popup'); // fără await
await page.getByRole('link', { name: 'Raport' }).click();
const raport = await popupPromise;
await raport.waitForLoadState();
```

`waitForEvent` fără `await` pornește ascultarea și îți dă un `Promise`. Click-ul se face cu ascultătorul deja activ, iar abia apoi aștepți promise-ul: **pregătesc plasa → arunc mingea → prind mingea**.

#### 🧪 Exemplu E2E 4.4 – Raportul din tab-ul nou · 🟢 Live

**📋 Cod 4.12** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (teste noi)`

```ts
test('Raport deschide un tab nou cu totalul corect', async ({
  page,
  context,
}) => {
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;
  await raport.waitForLoadState();

  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=0$/);
  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri', level: 2 }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await raport.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page).not.toHaveURL(/raport/);
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('raportul numără task-urile bifate', async ({ page }) => {
  await page.getByLabel('Finalizat: delectus aut autem').check();
  await page.getByLabel('Finalizat: fugiat veniam minus').check();
  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=2');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const raport = await popupPromise;

  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 2')).toBeVisible();
  await raport.close();
});
```

- `toHaveURL` cu regex și `$` confirmă pagina **și** parametrii. `toHaveTitle` și h2-ul confirmă că pagina s-a încărcat, nu doar adresa.
- `context.pages()` este un tablou deja disponibil, nu un element din pagină, deci asertarea generică `toHaveLength` este corectă. Fixture-ul `context` este contextul lui `page`.
- După `close()`, tab-ul original este neschimbat. Un link `target="_blank"` care ar naviga și pagina originală ar fi un bug.
- În al doilea test verificăm întâi `href`-ul: dacă raportul ar fi greșit, știi imediat dacă vina e a linkului sau a paginii de raport.

Raportul nu are pop-up Chaos, deci nu are nevoie de handler (handler-ul din `beforeEach` e înregistrat doar pe `page`).

::: tip ✍️ Exercițiu de fixare 4.4 · 🟢 Live
Șterge task-ul „et porro tempora”, așteaptă să dispară rândul, apoi deschide raportul și verifică „Total: 4” și adresa cu `total=4&finalizate=0`.
:::

**🗝️ Rezolvare 4.4** *(încearcă singur înainte să citești)*

**📋 Cod 4.13** · 📄 `tests/s12/04-cadre-ferestre.spec.ts (test nou)`

```ts
test('după o ștergere raportul arată 4 task-uri', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await randuri.filter({ hasText: 'et porro tempora' })
    .getByRole('button', { name: 'Șterge' }).click();
  await expect(randuri).toHaveCount(4);

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;

  await expect(raport).toHaveURL(/raport\.html\?total=4&finalizate=0$/);
  await expect(raport.getByText('Total: 4')).toBeVisible();
  await raport.close();
});
```

Comandă: `npx playwright test --project=s12-exemple tests/s12/04-cadre-ferestre.spec.ts`. Rezultat așteptat: toate cele 7 teste din fișier trec. `toHaveCount(4)` înainte de click este esențial: rândul dispare abia după răspunsul DELETE, iar fără această asertare ai putea deschide raportul cu `total=5`.

### 4.5 📘 Studiu individual – Ferestre: variante și capcane

#### `context.waitForEvent('page')` vs `page.waitForEvent('popup')`

| | `page.waitForEvent('popup')` | `context.waitForEvent('page')` |
|---|---|---|
| Ascultă | tab-urile deschise **de această pagină** | **orice** pagină nouă din context |
| `target="_blank"`, `window.open` | da | da |
| `context.newPage()` | nu | da |
| Când îl alegi | știi cine deschide tab-ul | nu știi cine îl deschide |

Pentru Task Tracker, `popup` este mai precis. Ambele se creează **înainte** de acțiune.

#### The Internet `/windows`

Pagina are h3 „Opening a new window” și linkul „Click Here”, care deschide `/windows/new` cu titlul și h3 „New Window”. Site public: se poate schimba și nu intră în CI-ul echipei.

**📋 Cod 4.14** · 📄 `Laborator: tests/the-internet/windows (ilustrativ)`

```ts
import { test, expect } from '@playwright/test';

test('Click Here deschide fereastra New Window', async ({
  page,
  context,
}) => {
  await page.goto('/windows');
  const paginaNoua = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const fereastra = await paginaNoua;

  await expect(fereastra).toHaveURL(/\/windows\/new$/);
  await expect(fereastra).toHaveTitle('New Window');
  await expect(
    fereastra.getByRole('heading', { name: 'New Window' }),
  ).toBeVisible();
});
```

#### Iframe ascuns → elemente ascunse (Playwright 1.64)

Din 1.64, dacă iframe-ul însuși este ascuns (de exemplu `display: none` pe `<iframe>` sau pe un părinte), elementele din el sunt considerate **ascunse**. Înainte, un buton dintr-un iframe ascuns putea fi raportat ca vizibil. Acum `toBeVisible()` pe conținutul unui cadru verifică ce vede utilizatorul. Dacă apar diferențe la upgrade, verifică întâi iframe-ul cu `owner()`.

#### De ce nu deschidem raportul cu `goto`

**📋 Cod 4.15** · 📄 `❌ Fragment: „scurtătura” care ocolește linkul`

```ts
await page.goto('/raport.html?total=5&finalizate=0');
await expect(page.getByText('Total: 5')).toBeVisible();
```

Testul acesta trece mereu: parametrii sunt scriși de tine, nu calculați de aplicație. Dacă href-ul nu s-ar actualiza după bifare sau dacă `target="_blank"` ar lipsi, testul tot ar trece. Utilizatorul dă click pe „Raport”, iar testul trebuie să treacă prin același drum. `goto` direct are sens doar într-un test care verifică pagina de raport izolat (de exemplu, ce afișează la `total=abc`).

### 4.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`locator.contentFrame()` și `frameLocator.owner()` au apărut în Playwright 1.43.** Fac legătura în ambele sensuri: de la `<iframe>` la conținut și înapoi.
- **`page.frameLocator()` fără selector (1.63)** caută în orice cadru, dar strict mode rămâne activ: un element prezent în două cadre produce eroare.
- **Evenimentul `popup` este emis și pentru `window.open()`**, nu doar pentru linkurile cu `target="_blank"`. Testul nu trebuie să știe cum a fost deschis tab-ul.
- **Tab-urile din același context împart cookie-urile și `localStorage`**, deși fiecare are propriul obiect `Page`. Un tab deschis dintr-o pagină autentificată este și el autentificat.
:::

### 4.7 📖 Poveste Aplicată: „Ghișeul și biroul de alături”

::: info 📖 O vitrină și o ușă
La ghișeul primăriei (pagina) ceri „formularul de confirmare”. Funcționarul spune: „Nu e la mine”. Formularul e într-o vitrină de pe peretele aceleiași săli (iframe-ul). Îl vezi, dar trebuie să ceri explicit: „Din vitrina Ghid rapid, formularul Am înțeles”.
Apoi ești trimis la biroul de alături pentru raport (tab-ul nou). Întâi stabilești cine te așteaptă (promise-ul), apoi deschizi ușa (click-ul). Dacă întrebi abia după ce ai intrat, omul poate fi plecat deja. La final închizi ușa și te întorci la ghișeu, care a rămas cum l-ai lăsat.
:::

### 4.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul: „Cum testezi un link care deschide un tab nou și de ce contează ordinea promise/click?”
:::

**Răspunsul tău de inginer:** *„Tab-ul nou este o pagină separată, pe care o prind prin evenimentul `popup`. Creez întâi `const popupPromise = page.waitForEvent('popup')`, fără `await`, apoi dau click și abia după aceea aștept promise-ul. Dacă aș aștepta click-ul și aș începe să ascult după, evenimentul poate fi emis înainte să existe ascultătorul: testul pică cu timeout doar uneori, adică devine flaky. Pe pagina nouă scriu asertări web-first, `toHaveURL` cu regex pentru parametri, `toHaveTitle` și un heading, verific că tab-ul original nu s-a schimbat și închid tab-ul nou cu `close()`. Nu deschid pagina direct cu `goto`, pentru că aș sări peste exact lucrul testat: linkul.”*

### 4.9 🤖 Mentalitatea de Inginer în Era AI: Selenium tradus mecanic

::: warning 🛡️ QA vs. AI: `switchTo()` rescris în Playwright
**Capcana:** Ceri unui asistent AI să „migreze” un test Selenium cu `switchTo().frame(...)` și `getWindowHandles()`. Primești cod care imită comutarea: `page.frames()[1]`, `waitForSelector('#help-ack-btn')`, `page.mainFrame()` pe post de „defaultContent”, iar pentru tab-uri click urmat de `context.pages()[1]` și o pauză fixă „ca să apuce să se deschidă”. Codul rulează, dar depinde de ordinea cadrelor și a tab-urilor și ascunde o cursă.
**Cum gândește un inginer QA:** În Playwright nu există comutare, există locatori care poartă drumul: `page.getByTitle('Ghid rapid').contentFrame().getByRole('button', { name: 'Am înțeles' })`. Pentru tab-uri: `waitForEvent('popup')` creat înainte de click, fără indexuri și fără pauze. Inginerul cere explicit: *„Fără page.frames()[i], context.pages()[i] sau pauze fixe; folosește contentFrame() pe un locator semantic și waitForEvent('popup') înainte de click.”*
**Valoarea ta pe piață:** Migrările Selenium → Playwright sunt frecvente. Cine traduce conceptele, nu doar sintaxa, livrează o suită stabilă din prima.
:::

### 4.10 Exerciții Practice

**Exercițiul 1 – Ghidul, de la cap la coadă.** Verifică în iframe titlul „Ghid rapid” și cele două paragrafe (după începutul lor), confirmă ghidul și verifică statusul și butonul dezactivat. La final, verifică faptul că pagina are în continuare 5 rânduri.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 4.16** · 📄 `tests/s12/04-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('ghidul complet: conținut, confirmare, pagină intactă', async ({
  page,
}) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const buton = ghid.getByRole('button', { name: 'Am înțeles' });

  await expect(ghid.getByRole('heading', { name: 'Ghid rapid' }))
    .toBeVisible();
  await expect(ghid.getByText('Scrie numele scenariului')).toBeVisible();
  await expect(ghid.getByText('Butonul Raport deschide')).toBeVisible();

  await buton.click();
  await expect(ghid.getByRole('status')).toHaveText('Ghid citit ✓');
  await expect(buton).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

`getByText` cu un fragment caută un subșir, deci începutul paragrafului este suficient.

**Exercițiul 2 – Raportul după un task nou.** Adaugă task-ul „Verificare raport”, așteaptă rândul nou, apoi verifică href-ul linkului și raportul din tab-ul nou („Total: 6”, „Finalizate: 0”).

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 4.17** · 📄 `tests/s12/04-exercitii.spec.ts (test nou)`

```ts
test('un task nou crește totalul din raport la 6', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Verificare raport');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const raport = await popupPromise;

  await expect(raport.getByText('Total: 6')).toBeVisible();
  await expect(raport.getByText('Finalizate: 0')).toBeVisible();
  await raport.close();
});
```

`toHaveCount(6)` așteaptă răspunsul POST: rândul nou apare abia după 201, iar linkul se actualizează odată cu lista.

**Exercițiul 3 – Două rapoarte, două momente.** Deschide raportul și lasă-l deschis. Bifează un task prin click pe titlul „et porro tempora”, apoi deschide al doilea raport. Verifică: 3 pagini în context, primul raport arată tot „Finalizate: 0”, al doilea „Finalizate: 1”. Închide ambele rapoarte.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 4.18** · 📄 `tests/s12/04-exercitii.spec.ts (test nou)`

```ts
test('fiecare raport e o fotografie a momentului', async ({
  page,
  context,
}) => {
  const link = page.getByRole('link', { name: 'Raport' });

  const primulPromise = page.waitForEvent('popup');
  await link.click();
  const primul = await primulPromise;
  await expect(primul.getByText('Finalizate: 0')).toBeVisible();

  await page.getByText('et porro tempora', { exact: true }).click();
  await expect(page.getByLabel('Finalizat: et porro tempora'))
    .toBeChecked();
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');

  const alDoileaPromise = page.waitForEvent('popup');
  await link.click();
  const alDoilea = await alDoileaPromise;

  await expect(alDoilea).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(alDoilea.getByText('Finalizate: 1')).toBeVisible();
  await expect(primul.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(3);

  await primul.close();
  await alDoilea.close();
  expect(context.pages()).toHaveLength(1);
});
```

Raportul citește numerele din adresă la deschidere, deci primul tab nu se actualizează. Pentru fiecare tab creezi un promise **nou**: unul deja rezolvat nu mai prinde al doilea popup. Comandă: `npx playwright test --project=s12-exemple tests/s12/04-exercitii.spec.ts`. Rezultat așteptat: 3 teste trec.

## Capitolul 5: Dialoguri native – alert, confirm, prompt

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Deosebești un overlay din DOM de un dialog nativ și explici ce face Playwright cu un dialog netratat.
- Prinzi un dialog cu `waitForEvent`, `once` sau `on`, îi verifici tipul și mesajul și răspunzi.
- Declanșezi alertele de rețea din Task Tracker fără mocking, cu `context.setOffline(true)`.
- Documentezi bug-ul TT-61 cu un test pentru comportamentul așteptat și `test.fail()`.
- Tratezi confirmări, prompturi, dialoguri succesive și dialoguri întârziate.
:::

### 5.1 Overlay DOM vs. dialog nativ 🟢 Live

În S10 ai învins pop-up-ul Chaos cu `addLocatorHandler`. Acela e un `div` din pagină, cu DOM și roluri. Un `alert()` e o fereastră desenată de **browser**: fără HTML, fără locatori, iar cât e deschisă, JavaScript-ul paginii stă pe loc.

![Figura 5.1 – Overlay DOM vs. dialog nativ](/images/sessions/premium/session-12/06_overlay_vs_dialog.png)

*Figura 5.1 – Overlay DOM vs. dialog nativ*

| Aspect | Overlay DOM (pop-up Chaos) | Dialog nativ (`alert`, `confirm`, `prompt`) |
|---|---|---|
| Cine îl desenează | pagina (HTML + CSS) | browserul |
| DOM și locatori | da (`promo-overlay`, „Nu, mulțumesc”) | nu există în arborele DOM |
| Ce blochează | vizual, acoperă elementele | JavaScript-ul paginii, până la răspuns |
| Cum îl tratezi | `page.addLocatorHandler` + click | `page.on`, `page.once`, `page.waitForEvent('dialog')` |
| Fără nicio tratare | click-urile sunt interceptate, testul pică | Playwright îl închide automat (dismiss) |

Ultimul rând e cel mai important. **Fără niciun listener, Playwright închide automat orice dialog** („Cancel”), iar testul merge mai departe. **Cu un listener, tu trebuie să apelezi `accept()` sau `dismiss()`**; altfel pagina rămâne blocată, iar pașii următori ajung la timeout.

**De ce contează pentru QA:** o alertă de eroare e adesea singurul semn că o operație a eșuat. Neascultată, e închisă în tăcere, iar testul rămâne verde.

#### ❌ Așa NU (listener care nu răspunde)

**📋 Cod 5.01** · 📄 `❌ Fragment: listener care doar loghează`

```ts
page.on('dialog', (dialog) => {
  console.log(dialog.message());
  // Lipsește accept() / dismiss(): dialogul rămâne deschis,
  // pagina e blocată, următoarea asertare ajunge la timeout.
});
```

Varianta corectă adaugă o singură linie: `await dialog.accept();` (sau `dismiss()`), într-un listener `async`.

#### 🧪 Exemplu E2E 5.1 – Alerta pe care nimeni nu o vede · 🟢 Live

După încărcare trecem offline, salvăm și **nu** ascultăm dialogul. Alerta „Eroare la salvarea pe rețea!” e închisă automat, iar testul trece.

**📋 Cod 5.02** · 📄 `tests/s12/05-dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('fără listener, alerta este închisă automat', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task fără listener');
  await context.setOffline(true);

  await salveaza.click();

  // Testul nu „știe” că a existat o alertă: Playwright a închis-o singur.
  await expect(salveaza).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

Testul trece, deși în cod nu există nicio verificare a alertei. Dacă aplicația ar afișa-o și la o salvare **reușită**, testul nu ar observa.

::: tip ✍️ Exercițiu de fixare 5.1 · 🟢 Live
Alege unealta pentru fiecare situație: un banner de cookies (`div` cu butonul „Accept”); mesajul „Ești sigur?” afișat cu `confirm()`; un modal din biblioteca de componente, cu `role="dialog"` și butonul „Confirmă”.
:::

**🗝️ Rezolvare 5.1** *(încearcă singur înainte să citești)*

- Bannerul este în DOM: `addLocatorHandler` sau un click pe `getByRole('button', { name: 'Accept' })`.
- `confirm()` este dialog nativ: `page.once('dialog', …)` sau `page.waitForEvent('dialog')`, apoi `accept()` / `dismiss()`.
- Modalul cu `role="dialog"` este tot HTML: `page.getByRole('dialog')`. Evenimentul `'dialog'` nu se declanșează pentru el.

### 5.2 Alertele din Task Tracker, declanșate offline 🟢 Live

Task Tracker are două dialoguri native, ambele pe calea de eroare: „Eroare la salvarea pe rețea!” (POST eșuat) și „Eroare de rețea la ștergere!” (DELETE eșuat). Le declanșăm fără mocking (interceptarea vine în S16) cu `await context.setOffline(true)`, **după** ce lista s-a încărcat; altfel pică chiar GET-ul inițial.

Tiparul: creezi Promise-ul `page.waitForEvent('dialog')` **înainte** de click (fără `await`), faci click, aștepți Promise-ul, verifici `type()` și `message()`, răspunzi cu `accept()` și abia **apoi** verifici pagina.

Cât timp alerta e deschisă, JavaScript-ul paginii e oprit: `finally`, care readuce „Salvează”, rulează abia după răspuns.

::: info 🔍 `expect(dialog.message()).toBe(…)` nu încalcă politica?
Nu. Politica interzice citirea unică a **stării paginii**. Mesajul dialogului e o valoare fixă, primită cu evenimentul: nu are ce reîncerca.
:::

#### 🧪 Exemplu E2E 5.2 – Salvarea eșuată · 🟢 Live

**📋 Cod 5.03** · 📄 `tests/s12/05-dialoguri.spec.ts (test nou)`

```ts
test('salvarea offline afișează alerta și păstrează textul', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task offline');
  await expect(salveaza).toBeEnabled();
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(input).toHaveValue('Task offline');
  await expect(page.getByRole('button', { name: 'Se salvează...' }))
    .toBeHidden();
  await expect(salveaza).toHaveText('Salvează');
  await context.setOffline(false);
});
```

`salveaza` e găsit după numele „Salvează”, deci `toHaveText('Salvează')` e aproape o tautologie. Asertarea utilă este `toBeHidden()` pe „Se salvează...”.

Aici alerta apare **după** eșecul cererii, deci click-ul s-a terminat deja. Pentru un dialog deschis chiar din click (5.3), folosește un listener care răspunde singur.

#### 🐞 Vânătoare de bug: TT-61

După alertă, câmpul are încă textul, dar „Salvează” e **dezactivat**: `finally` îl lasă mereu disabled, gândit pentru succes, când câmpul se golește. Utilizatorul trebuie să modifice textul ca să reîncerce. Acesta este bug-ul **TT-61**.

Ce faci ca inginer QA:
1. **Raportezi bug-ul**: pași, rezultat așteptat (buton activ), rezultat obținut (dezactivat).
2. **Scrii testul pentru comportamentul așteptat.** Unul cu `toBeDisabled()` ar transforma bug-ul în specificație.
3. **Îl marchezi cu `test.fail()`** și ID-ul bug-ului. Cât timp bug-ul există, eșecul e așteptat și testul apare ca trecut. După reparare, Playwright îl raportează ca **eșuat**: semnalul să scoți `test.fail()`.

Nu ștergi testul și nu îl folosești cu `test.skip()`: un test sărit nu te anunță niciodată că bug-ul a fost reparat.

**📋 Cod 5.04** · 📄 `tests/s12/05-dialoguri.spec.ts (test nou)`

```ts
test('TT-61: după salvarea eșuată, Salvează rămâne activ', {
  annotation: { type: 'bug', description: 'TT-61' },
}, async ({ page, context }) => {
  // TT-61: după un POST eșuat, finally lasă butonul dezactivat deși
  // câmpul are text. Bug raportat; scoate test.fail() după reparare.
  test.fail();
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Reîncercare după eroare');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await context.setOffline(false);

  await expect(input).toHaveValue('Reîncercare după eroare');
  await expect(salveaza).toBeEnabled();
});
```

`setOffline(false)` stă înaintea asertării finale, care pică intenționat (codul de după ea nu ar rula). Oricum, fiecare test are un context nou. Testul durează cât timeout-ul lui `expect` (5 s).

#### 🧪 Exemplu E2E 5.2 (continuare) – Ștergerea eșuată · 🟢 Live

La DELETE eșuat, aplicația afișează alerta și readuce rândul: textul „Șterge”, butonul activ, opacitatea 1 (în timpul ștergerii era 0.6).

**📋 Cod 5.05** · 📄 `tests/s12/05-dialoguri.spec.ts (test nou)`

```ts
test('ștergerea offline afișează alerta și readuce rândul', async ({
  page,
  context,
}) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const sterge = rand.getByRole('button', { name: 'Șterge', exact: true });
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await sterge.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
  await dialog.accept();

  await expect(rand).toBeVisible();
  await expect(sterge).toBeEnabled();
  await expect(rand).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

`exact: true` pe „Șterge” nu e un moft. Fără el, potrivirea după nume ignoră majusculele și caută subșiruri, deci ar găsi și butonul în starea „Se șterge...”.

**📋 Cod 5.06** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/05-dialoguri.spec.ts
```

Rezultatul: toate testele trec; TT-61 apare ca eșec așteptat, cu adnotarea `bug: TT-61` în raport.

::: tip ✍️ Exercițiu de fixare 5.2 · 🟢 Live
În testul de ștergere, înlocuiește `dialog.accept()` cu `dialog.dismiss()`. Se schimbă ceva în pagină? Dar dacă scoți complet `waitForEvent` și nu mai asculți dialogul?
:::

**🗝️ Rezolvare 5.2** *(încearcă singur înainte să citești)*

Cu `dismiss()` nu se schimbă nimic: un `alert` are un singur buton și nu întoarce nicio valoare. Diferența apare doar la `confirm` și `prompt`. Fără listener, testul trece în continuare, dar nu mai verifică mesajul: ai pierdut dovada că utilizatorul a fost anunțat (capcana din 5.1).

### 5.3 Confirm și prompt pe site-uri publice 🟢 Live

Task Tracker nu are `confirm()` sau `prompt()`, așa că le exersăm pe site-uri publice. Codul este ilustrativ; îl rulezi în laborator, Suita D (proiectele `the-internet` și `playground`).

::: warning ⚠️ Site-uri publice
Site-urile publice se pot schimba; testele pe ele nu intră în CI-ul echipei.
:::

| Tip | Ce primește pagina | Cum răspunzi |
|---|---|---|
| `alert` | nimic | `accept()` sau `dismiss()`, efect identic |
| `confirm` | `true` (OK) sau `false` (Cancel) | `accept()` → `true`, `dismiss()` → `false` |
| `prompt` | textul introdus sau `null` | `accept('text')` → `'text'`, `dismiss()` → `null` |

Pe The Internet (`/javascript_alerts`), dialogul se deschide chiar din click, deci folosim `page.once` cu un listener care **răspunde singur**. În listener doar capturezi și răspunzi; asertările le faci după (una care pică în listener ar lăsa dialogul fără răspuns).

#### 🧪 Exemplu E2E 5.3 – Confirm acceptat, confirm anulat, prompt · 🟢 Live

**📋 Cod 5.07** · 📄 `Ilustrativ – The Internet /javascript_alerts (laborator, Suita D)`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/javascript_alerts');
});

test('confirm acceptat afișează You clicked: Ok', async ({ page }) => {
  let tip = '';
  let mesaj = '';
  page.once('dialog', async (dialog) => {
    tip = dialog.type();
    mesaj = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

  await expect(page.getByText('You clicked: Ok')).toBeVisible();
  expect(tip).toBe('confirm');
  expect(mesaj).toBe('I am a JS Confirm');
});

test('Cancel la confirm, apoi text la prompt', async ({ page }) => {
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

`expect(tip)` vine după `toBeVisible()`: rezultatul apare abia după ce listener-ul a răspuns.

#### Două dialoguri la rând: Playground `/alerts`

Pe UI Testing Playground, „Confirm” deschide `confirm("Today is Friday.\nDo you agree?")`, iar **după 1 s** `alert("Yes")` sau `alert("No")`.
`page.once` răspunde **doar la primul** dialog (al doilea e închis automat, nevăzut); `page.on` răspunde la **fiecare**.

**📋 Cod 5.08** · 📄 `Ilustrativ – Playground /alerts (laborator, Suita D)`

```ts
import { test, expect } from '@playwright/test';

test('confirm urmat de alerta Yes, ambele capturate', async ({ page }) => {
  await page.goto('/alerts');
  const mesaje: string[] = [];
  page.on('dialog', async (dialog) => {
    mesaje.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });

  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect.poll(() => mesaje).toEqual([
    'confirm: Today is Friday.\nDo you agree?',
    'alert: Yes',
  ]);
});
```

`mesaje` e un array obișnuit, deci `expect.poll` îl recitește până apare și al doilea mesaj. La „Prompt”, același listener răspunde cu `dialog.accept('dogs')` pentru tipul `'prompt'`; acolo `dialog.defaultValue()` întoarce „cats”, iar alerta următoare e „User value: dogs”.

Merg și două `page.waitForEvent('dialog')` succesive, dar confirm-ul se deschide chiar din click, iar acțiunea se poate bloca până primește răspuns. Pentru dialogurile din click, listener-ul care răspunde singur e alegerea sigură.

::: tip ✍️ Exercițiu de fixare 5.3 · 🟢 Live
Pe The Internet, închide promptul cu `dismiss()`. Ce text apare în pagină și de ce?
:::

**🗝️ Rezolvare 5.3** *(încearcă singur înainte să citești)*

Apare „You entered: null”: la „Cancel”, `prompt()` întoarce `null`, iar pagina îl lipește în text. Listener-ul devine `page.once('dialog', async (d) => { await d.dismiss(); })`. Pe o aplicație reală, ar fi un bug de UX de raportat.

### 5.4 `once`, `on`, `off` și cazurile speciale 📘 Studiu individual

Pe scurt: `page.waitForEvent('dialog')` pentru un dialog asincron (după rețea, după un timer); `page.once` pentru un singur dialog, oricând; `page.on` pentru mai multe dialoguri în același flux. Un listener `on` rămâne activ până la finalul testului, dacă nu îl scoți cu `page.off`, cu aceeași referință de funcție:

**📋 Cod 5.09** · 📄 `Fragment: listener activ doar într-o porțiune din test`

```ts
import type { Dialog } from '@playwright/test';

const accepta = async (dialog: Dialog) => {
  await dialog.accept();
};
page.on('dialog', accepta);
// ... pașii care deschid dialoguri ...
page.off('dialog', accepta);
// De aici, orice dialog este din nou închis automat.
```

Cazuri speciale:
- **`dialogclosed`** (1.63) este emis după închiderea unui dialog; util pentru jurnalizare (verifică semnătura în documentația versiunii tale).
- **`beforeunload`**: implicit, `page.close()` nu rulează aceste handler-e; cu `page.close({ runBeforeUnload: true })` rulează, iar dialogul (tipul `'beforeunload'`) se tratează cu `page.on('dialog')`. Task Tracker nu îl are.
- **De ce nu punem `confirm()` pe „Șterge”?** Testele temei M11 apasă „Șterge” fără listener. Un `confirm()` ar fi închis automat, adică „Cancel”: ștergerea nu s-ar face, iar testele ar pica în Stage 2. O astfel de schimbare de UX se anunță echipei QA înainte de release.

::: tip ✍️ Exercițiu de fixare 5.4 · 📘 Studiu individual
În testul cu confirm-ul de pe Playground, înlocuiește `page.on` cu `page.once`. Ce se întâmplă?
:::

**🗝️ Rezolvare 5.4** *(încearcă singur înainte să citești)*

`page.once` răspunde la confirm și se dezînregistrează. Alerta „Yes” nu mai are listener și e închisă automat, deci `expect.poll(...).toEqual([...])` pică după timeout: lipsește `'alert: Yes'`. Un test care ar fi verificat doar primul mesaj ar fi trecut.

### 5.5 Dialogul care apare mai târziu 📘 Studiu individual

Pe DemoQA (`/alerts`), butonul cu id-ul `timerAlertButton` deschide o alertă după circa 5 s. Toate butoanele au textul „Click me”, așa că setăm local `testIdAttribute: 'id'` și folosim `getByTestId`, fără CSS și fără `nth()`.

**📋 Cod 5.10** · 📄 `Ilustrativ – DemoQA, alertă după 5 s (doar referință)`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demoqa.com', testIdAttribute: 'id' });

test('alerta întârziată este așteptată până la 10 s', async ({ page }) => {
  await page.goto('/alerts');
  const dialogPromise = page.waitForEvent('dialog', { timeout: 10_000 });
  await page.getByTestId('timerAlertButton').click();

  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  await dialog.accept();
});
```

`timeout: 10_000` face intenția explicită: dialogul poate întârzia 5 s, cu marjă. `waitForEvent` e potrivit, pentru că alerta pornește dintr-un timer, mult după click.

::: warning ⚠️ DemoQA are reclame
DemoQA încarcă reclame și iframe-uri externe care pot acoperi butoanele. Folosește-l doar ca referință; exersează pe Playground și The Internet. Ca orice site public, se poate schimba și nu intră în CI.
:::

::: tip ✍️ Exercițiu de fixare 5.5 · 📘 Studiu individual
Ce se întâmplă cu `{ timeout: 3_000 }`? Dar dacă ai crea Promise-ul abia după click?
:::

**🗝️ Rezolvare 5.5** *(încearcă singur înainte să citești)*

Cu 3 s testul pică: alerta vine după circa 5 s. Promise-ul creat după click ar merge aici doar din noroc; în Task Tracker, alerta vine imediat după eșecul rețelei și ar putea fi emisă înainte să începi s-o aștepți. Ca la ferestrele noi (Capitolul 4): Promise-ul se creează **înainte** de acțiune.

### 5.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`alert`, `confirm` și `prompt` sunt „simple dialogs” în standardul HTML**, care cere ca scriptul paginii să stea în pauză până la răspuns.
- **Selenium tratează dialogurile prin comutare**: `driver.switchTo().alert()`, apoi `accept()` sau `dismiss()`.
- **Cypress acceptă automat** alertele și confirmările; pentru „Cancel” asculți `window:confirm` și întorci `false`. Playwright face opusul: fără listener, închide dialogul.
:::

### 5.7 📖 Poveste Aplicată: „Recepționerul care semnează orice”

::: info 📖 Coletul nedeschis
Un recepționer semnează pentru orice colet. Luni vine o notificare de amendă: o semnează, o pune pe raft și nu spune nimănui.
Un `page.on('dialog', d => d.accept())` lipit în `beforeEach` este acel recepționer: fiecare alertă de eroare primește „OK”, iar raportul e verde. Un recepționer bun citește întâi expeditorul.
:::

### 5.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul: „Ce se întâmplă cu un alert pe care testul nu îl tratează?”
:::

**Răspunsul tău de inginer:** *„Fără niciun listener, Playwright închide automat dialogul, cu dismiss, și testul continuă. E comod, dar periculos: o alertă de eroare trece neobservată. Dacă un listener există, dar nu apelează `accept()` sau `dismiss()`, pagina rămâne blocată și pașii următori ajung la timeout. De aceea tratez local fiecare dialog așteptat, cu tipul și mesajul verificate, iar dialogurile neașteptate le colectez și cer la final ca lista să fie goală. Un accept global ar ascunde exact erorile pe care testul trebuie să le prindă.”*

### 5.9 🤖 Mentalitatea de Inginer în Era AI: accept-ul global

::: warning 🛡️ QA vs. AI: `page.on('dialog', d => d.accept())` pentru toată suita
**Capcana:** Un test pică pentru că un dialog nu are răspuns, iar AI-ul propune „fix-ul universal”: `page.on('dialog', (d) => d.accept())` într-un `beforeEach` global. Testul trece, dar de acum orice „Eroare la salvarea pe rețea!” primește OK în tăcere.
**Cum gândește un inginer QA:** Un dialog este un rezultat al aplicației: se verifică, nu se ascunde. Dialogurile așteptate se tratează local, cu `type()` și `message()` verificate; cele neașteptate devin eșec (Exercițiul 3). Cererea către AI: *„Fără listener global de dialog; verifică mesajul fiecărui dialog.”*
**Valoarea ta pe piață:** Un raport verde care ascunde erori costă mai mult decât unul roșu. Inginerul care nu înghite dialogurile prinde bug-urile de pe calea de eroare.
:::

### 5.10 Exerciții Practice

**Exercițiul 1 – Salvarea eșuată nu ajunge în raport.** Salvează offline task-ul „Fantomă”. Capturează mesajul alertei cu `page.once` și verifică, după răspuns, că nu există rândul „Fantomă”, că lista are 5 rânduri și că linkul „Raport” indică `total=5&finalizate=0`.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 5.11** · 📄 `tests/s12/05-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('salvarea eșuată nu adaugă rândul și nu schimbă raportul', async ({
  page,
  context,
}) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    await dialog.accept();
  });
  await page.getByPlaceholder('validare login').fill('Fantomă');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect.poll(() => mesaje).toEqual(['Eroare la salvarea pe rețea!']);
  await expect(page.getByRole('listitem').filter({ hasText: 'Fantomă' }))
    .toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /total=5&finalizate=0/);
  await context.setOffline(false);
});
```

`expect.poll` așteaptă capturarea mesajului; abia apoi verificăm lista și linkul.

**Exercițiul 2 – Ocolirea TT-61.** Simulează fluxul utilizatorului: salvare offline eșuată, revenire online, textul schimbat în „Task reîncercat”, salvare reușită. Verifică 6 rânduri, ultimul cu noul text, și câmpul golit.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 5.12** · 📄 `tests/s12/05-exercitii.spec.ts (test nou)`

```ts
test('reîncercarea reușește după modificarea textului', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task de reîncercat');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();
  await context.setOffline(false);

  await input.fill('Task reîncercat');
  await expect(salveaza).toBeEnabled();
  await salveaza.click();

  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last())
    .toContainText('Task reîncercat');
  await expect(input).toHaveValue('');
});
```

Testul descrie ocolirea actuală; cel pentru TT-61 rămâne separat. `fill` declanșează evenimentul `input`, care reactivează butonul, iar `last()` e corect: cerința e chiar „rândul nou apare la final”.

**Exercițiul 3 – Gardianul de dialoguri.** Salvează online task-ul „Fără alertă”. Un listener `page.on` colectează orice dialog neașteptat și îl închide. La final, verifică faptul că lista dialogurilor neașteptate este goală.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 5.13** · 📄 `tests/s12/05-exercitii.spec.ts (test nou)`

```ts
test('salvarea online nu deschide niciun dialog', async ({ page }) => {
  const neasteptate: string[] = [];
  page.on('dialog', async (dialog) => {
    neasteptate.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });

  await page.getByPlaceholder('validare login').fill('Fără alertă');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Fără alertă' }))
    .toBeVisible();

  expect(neasteptate, 'dialoguri neașteptate').toEqual([]);
});
```

Verificarea finală vine după apariția rândului. Dacă salvarea ar eșua, testul ar pica cu mesajul „dialoguri neașteptate” și textul alertei. Acesta este răspunsul la capcana din 5.9.

## Capitolul 6: Tema Sesiunii 12 & Platforma QualiAdept Cloud Evaluation

### 6.1 Tema pentru Acasă (Proiect Sesiunea 12)

#### 🎯 Obiectivul Temei

Primești suita M11, cu locatori semantici, dar cu **verificări de tip „fotografie”**: `count()`, `isVisible()`, `isDisabled()`, `isChecked()`, `inputValue()`, toate învelite în `expect(await …)`. Le transformi în **asertări web-first** care se reîncearcă și extinzi suita cu tot ce ai învățat în S12: starea formularului, conținut și valori, clasa `completed`, asertări soft cu mesaj personalizat, alerta nativă la salvarea fără rețea, ghidul din iframe și raportul deschis într-un tab nou. Lucrezi în fișierul `tests/task-tracker-assertions.spec.ts`, sub politica nouă **Zero Non-Retrying Assertions & Clean Code**.

#### 🏢 Scenariul de Business

::: info 📝 Lead QA Architect-ul echipei îți scrie pe Slack:
„Suita de locatori din S11 rezistă la redesign, mulțumesc! Dar am văzut în CI două rulări roșii fără nicio modificare de cod. Cauza: verificări de tipul `expect(await rand.isVisible()).toBe(true)`, care citesc pagina o singură dată, înainte să termine POST-ul. Pe lângă asta, versiunea 1.2 a aplicației aduce un **ghid rapid într-un iframe** și un link **Raport** care se deschide într-un **tab nou**, iar Product a cerut să verificăm și mesajul de eroare afișat când rețeaua cade. Ia fișierul `tests/task-tracker-assertions.spec.ts`, transformă fiecare verificare într-o asertare web-first, acoperă iframe-ul, tab-ul nou și alerta nativă, și asigură-te că suita trece verde în Chromium, fără retries.”
:::

**Notă pentru execuție:** Lucrezi local, în proiectul tău din S9–S11 (config-ul `playwright.config.ts` rămâne neschimbat) sau direct în repository-ul sesiunii (**https://github.com/gdatcu/qualiadept-s12-asertari.git**), unde starter-ul este în `tests/tema/task-tracker-assertions.spec.ts` și rulează cu `npm run test:tema`. În proiectul tău îl salvezi ca `tests/task-tracker-assertions.spec.ts`. Aplicația testată este **Task Tracker v1.2** (`https://tasktracker.qualiadept.eu`); verifică întâi în browser că vezi linkul **Raport** și cardul **Ghid rapid** sub listă. Pe platforma `certify.qualiadept.eu`, Workspace-ul Modulului 12 are un singur fișier, `task-tracker-assertions.spec.ts`, care pornește cu codul de mai jos și este evaluat în **două etape** (Stage 1: Static Hygiene Gate + Stage 2: execuție reală în Chromium).

::: warning ⚠️ Înainte de Submit: verifică și comentariile
Cerința 11 se verifică pe **tot textul** fișierului, inclusiv pe comentarii. Un rând vechi păstrat „pentru comparație”, de exemplu `// expect(await rand.isVisible()).toBe(true);`, face ca toată tema să pice. Șterge verificările vechi, nu le comenta, și șterge TODO-urile pe măsură ce le rezolvi.
:::

**📋 Cod 6.01** · 📄 `tests/tema/task-tracker-assertions.spec.ts`

```ts
// Modulul 12 – Web-First Assertions: din „fotografii” în asertări
// Completează TODO-urile 2–11. Șterge toate TODO-urile înainte de Submit!
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – Locatori semantici și filtrare (M11)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    // TODO 2: spinner ascuns și 5 rânduri, cu asertări care se reîncearcă
    expect(await page.getByRole('listitem').count()).toBe(5);
  });

  test('creează un task urgent cu locatori semantici', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const prioritate = page.getByLabel('Prioritate', { exact: true });
    const salveaza = page.getByRole('button', {
      name: 'Salvează',
      exact: true,
    });

    // TODO 3: starea butonului și mesajul de eroare (text exact)
    expect(await salveaza.isDisabled()).toBe(true);
    await input.fill('Audit locatori semantici');
    await prioritate.selectOption('high');
    await salveaza.click();

    // TODO 4: rândul nou, eticheta Ridicată, formularul resetat, 6 rânduri
    const randNou = page
      .getByRole('listitem')
      .filter({ hasText: 'Audit locatori semantici' });
    expect(await randNou.isVisible()).toBe(true);
    expect(await input.inputValue()).toBe('');
  });

  test('bifează și debifează un task prin checkbox', async ({ page }) => {
    const rand = page
      .getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const bifa = rand.getByRole('checkbox');

    // TODO 5: checkbox-ul și clasa completed pe titlu, în ambele sensuri
    await bifa.check();
    expect(await bifa.isChecked()).toBe(true);
    await bifa.uncheck();
    expect(await bifa.isChecked()).toBe(false);
  });

  // TODO 6: un test cu cel puțin două asertări soft și un mesaj personalizat
  // TODO 7: salvare fără rețea (context.setOffline) și alerta nativă
  // TODO 8: ghidul din iframe (Ghid rapid): Am înțeles și mesajul de stare
  // TODO 9: linkul Raport deschide un tab nou: adresa, titlul, Total: 5
  // TODO 10: minimum 5 teste cu titluri descriptive
  // TODO 11: nicio verificare care nu se reîncearcă (vezi politica din 1.3)
});
```

::: info 🔍 Ce rulează platforma în Stage 2
Runner-ul folosește **propriul** `playwright.config.ts`, blocat: `baseURL: 'https://tasktracker.qualiadept.eu'`, `testIdAttribute: 'data-testid'`, un singur proiect `chromium` (`devices['Desktop Chrome']`), `timeout: 30_000`, `expect: { timeout: 8_000 }`, `actionTimeout: 10_000`, `navigationTimeout: 15_000`, `retries: 0`, `workers: 1`, `forbidOnly: true`. Pentru PASS: niciun test picat, niciun test *flaky* și minimum 5 teste rulate. Fără retries, o verificare de tip „fotografie” care trece doar uneori pică din prima. Toate API-urile cerute în temă (`toContainClass`, `contentFrame`, `waitForEvent`, `expect.soft`, `setOffline`) există de cel puțin la Playwright 1.52, deci tema funcționează identic local (1.65) și în runner.
:::

::: warning ⚠️ Rețeaua oprită rămâne oprită în tot contextul
`context.setOffline(true)` afectează toate paginile din contextul testului, inclusiv iframe-ul și un eventual tab nou. Pornește rețeaua la loc cu `context.setOffline(false)` la finalul testului, ca să fie clar ce ai vrut să verifici. Fiecare test primește oricum un context nou, deci testele următoare nu sunt afectate.
:::

#### 📋 Cerințe Tehnice (Acceptance Criteria pentru platforma de validare)

1. **Importul runner-ului:** `import { test, expect } from '@playwright/test';`
2. **Organizarea și setup-ul determinist:** testele sunt grupate într-un `test.describe('<titlu descriptiv>', () => { ... })`, iar `test.beforeEach(async ({ page }) => { ... })` înregistrează `page.addLocatorHandler(...)` pentru pop-up, navighează cu `await page.goto('/')`, verifică faptul că spinner-ul „Se încarcă datele de la server...” este ascuns (`toBeHidden()`) și că sunt exact 5 rânduri: `await expect(page.getByRole('listitem')).toHaveCount(5)`.
3. **Starea formularului:** butonul `getByRole('button', { name: 'Salvează' })` este verificat cu `toBeDisabled()` și `toBeEnabled()`, iar mesajul de eroare cu `toBeVisible()` și textul exact `toHaveText('Numele task-ului nu poate fi gol!')`.
4. **Task urgent și formular resetat:** creezi un task cu prioritatea `'high'` (sau `'Ridicată'`), verifici eticheta „Ridicată” pe rândul lui, câmpul gol (`toHaveValue('')` sau `toBeEmpty()`), prioritatea revenită la `toHaveValue('medium')` și 6 rânduri (`toHaveCount(6)`).
5. **Finalizare, în ambele sensuri:** `getByRole('checkbox')` + `check()` + `toBeChecked()` și clasa de pe titlu `toContainClass('completed')` (sau `toHaveClass(/completed/)`), apoi `uncheck()` + `not.toBeChecked()` + `not.toContainClass('completed')`.
6. **Asertări soft și mesaj personalizat:** cel puțin două asertări `expect.soft(...)` și cel puțin o asertare cu mesaj: `expect(locator, 'ce verific și de ce').to…()`.
7. **Alerta nativă la salvarea fără rețea:** `await context.setOffline(true)`, apoi prinzi dialogul cu `page.waitForEvent('dialog')` (sau `page.once('dialog', …)`), verifici `dialog.message()` = `'Eroare la salvarea pe rețea!'` și îl închizi cu `dialog.accept()`.
8. **Ghidul din iframe:** intri în cadru cu `page.getByTitle('Ghid rapid').contentFrame()` (sau `frameLocator`), apeși „Am înțeles” și verifici mesajul „Ghid citit ✓” (`toHaveText(...)` sau `getByText(...)` + `toBeVisible()`).
9. **Raportul în tab nou:** creezi promisiunea `page.waitForEvent('popup')` (sau `context.waitForEvent('page')`) **înainte** de click pe `getByRole('link', { name: 'Raport' })`, apoi verifici noul tab cu `toHaveURL(...)` și textul „Total: 5”.
10. **Structura suitei:** minimum 5 teste independente `test('...', async ({ page }) => { ... })`, fiecare cu un titlu descriptiv de minimum 8 caractere (nu `'test'`).
11. **Zero Non-Retrying Assertions & Clean Code Policy:** în fișier sunt interzise verificările care nu se reîncearcă (`isVisible()`, `isHidden()`, `isChecked()`, `isEnabled()`, `isDisabled()`, `isEditable()`, `inputValue()`, `textContent()`, `innerText()`, `innerHTML()`, `getAttribute()`, `allTextContents()`, `allInnerTexts()`, `.count()`, `expect(await ...)`) și toate tiparele interzise din M11 (XPath, `css=`, clase/ID-uri/tag-uri în `.locator(...)`, `.nth()`, `getByTestId` pe formular/listă/checkbox/Șterge, `page.pause()`, `waitForTimeout()`, `{ force: true }`, URL absolut în `goto()`). Orice apariție, **inclusiv într-un comentariu**, duce la eșuarea validării.

::: info 🔍 De ce `expect(dialog.message()).toBe(...)` este permis?
Regula 11 interzice `expect(await …)`, nu `expect(...)` simplu. `dialog.message()` întoarce imediat un text care **nu se mai schimbă**: dialogul există deja când ai primit obiectul. Nu are rost să reîncerci ceva constant, deci o asertare generică (`toBe`) este corectă aici. Diferența față de `expect(await rand.isVisible())`: acolo citești o pagină care încă se schimbă.
:::

#### 💡 Analogie QA Automation (De ce este vital pentru următoarele sesiuni)

- **Legătura cu S10 & S11:** Păstrezi structura `describe` + `beforeEach` + `addLocatorHandler` din S10 și locatorii semantici din S11. S12 schimbă **ce afirmi** despre ei, nu cum îi găsești.
- **În Sesiunea 13 (Page Object Model):** Locatorii devin câmpurile clasei `TaskTrackerPage` (inițializate în constructor, din cauza schimbării `useDefineForClassFields` din Playwright 1.65), iar fluxurile devin metodele `adaugaTask`, `finalizeazaTask`, `stergeTask`. Asertările rămân în teste sau în metode `verifica…` explicite, ca helperul `verificaTask` din Workbook.
- **În Sesiunea 16 (API Mocking):** Alerta de azi, provocată cu `setOffline`, devine un scenariu precis: răspuns 500 doar pentru POST, cu întârziere controlată. Vei putea testa și stările scurte („Se salvează...”), pe care azi le-am evitat.
- **În Sesiunea 17 (Debugging):** Mesajele personalizate și asertările soft fac raportul HTML lizibil: vezi exact ce s-a verificat și ce a picat, fără să deschizi codul.

#### Cum te Auto-Validezi (Predarea Temei)

**Pasul 1:** Rulează local suita, doar pe Chromium, și verifică raportul HTML.

**📋 Cod 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-assertions.spec.ts --project=chromium
npx playwright show-report
```

În repository-ul sesiunii, același fișier rulează cu `npm run test:tema`.

**Pasul 2:** Verifică igiena codului. Copiază întâi în proiectul tău versiunea S12 a `scripts/check-hygiene.mjs` (1.3); scriptul din S11 nu cunoaște interdicțiile noi.

**📋 Cod 6.03** · 📄 `Terminal`

```bash
node scripts/check-hygiene.mjs tests/task-tracker-assertions.spec.ts
```

**Pasul 3:** Accesează `certify.qualiadept.eu` și autentifică-te cu contul tău de GitHub.

**Pasul 4:** În Tabloul de Bord, deschide **Modulul 12 – Web-First Assertions** și apasă **Deschide Workspace**.

**Pasul 5:** Lipește conținutul fișierului tău în editorul `task-tracker-assertions.spec.ts` și apasă **Submit**.

**Pasul 6 (Feedback Two-Stage):** Platforma rulează mai întâi **Stage 1 (Static Hygiene Gate)**, cu cele 11 verificări. Dacă toate trec, trimite automat suita către **Stage 2 (Chromium real)**, împotriva `https://tasktracker.qualiadept.eu`. Rezultatul vine de obicei în 1–2 minute. La 100% în ambele etape primești bannerul verde și se pregătește deblocarea Modulului 13. Dacă Stage 1 pică, runner-ul nu mai pornește: citește mesajul criteriului (pentru cerința 11 vezi toate problemele găsite, nu doar prima), corectează local și retrimite.

### 6.2 Provocarea Bonus (Nivel Mid): ștergerea offline și bug-ul TT-61

Adaugă în același `describe` (bonusul nu este verificat de platformă):
- un test care oprește rețeaua, apasă **Șterge** pe rândul „fugiat veniam minus”, verifică alerta „Eroare de rețea la ștergere!” și confirmă că rândul **revine**: vizibil, butonul are din nou textul „Șterge”, este activ, iar rândul are `opacity` 1;
- un test care documentează bug-ul **TT-61** (5.2): după o salvare eșuată, câmpul păstrează textul, dar butonul „Salvează” rămâne dezactivat. Scrie comportamentul **corect** (butonul activ) și marchează testul cu `test.fail()`, cu ID-ul bug-ului în comentariu.

::: warning ⚠️ Bonusul nu se trimite pe platformă
Un test marcat cu `test.fail()` apare în raport ca „expected to fail”. Platforma numără testele trecute și picate după reguli proprii, iar un test care documentează un bug nu are ce căuta în tema evaluată. Păstrează-l în proiectul tău local.
:::

### 6.3 🗝️ Cheile de Rezolvare (Soluții & Explicații)

**Regula de Aur:** nu citi soluția înainte de a încerca singur cel puțin 30 de minute!

**📋 Cod 6.04** · 📄 `tests/task-tracker-assertions.spec.ts (soluție)`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – Asertări web-first (M12)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    const spinner = page.getByText('Se încarcă datele de la server...');
    await expect(spinner).toBeHidden();
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('identitatea paginii, verificată soft', async ({ page }) => {
    await expect.soft(page).toHaveTitle('QA Task Tracker Pro');
    await expect
      .soft(page.getByRole('heading', { level: 1 }))
      .toHaveText('QA Task Tracker');
    await expect.soft(page.getByText('API Online')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Raport' }),
      'linkul Raport trebuie să numere cele 5 task-uri inițiale',
    ).toHaveAttribute('href', /total=5&finalizate=0/);
  });

  test('formularul reacționează la conținut', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const salveaza = page.getByRole('button', {
      name: 'Salvează',
      exact: true,
    });
    const eroare = page.getByText('Numele task-ului nu poate fi gol!');

    await expect(salveaza).toBeDisabled();
    await expect(eroare).toBeHidden();
    await input.fill('A');
    await expect(salveaza).toBeEnabled();
    await input.clear();
    await expect(eroare).toBeVisible();
    await expect(eroare).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(salveaza).toBeDisabled();
  });

  test('task urgent nou și formular resetat', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const prioritate = page.getByLabel('Prioritate', { exact: true });
    const nume = 'Asertări web-first pe formular';

    await input.fill(nume);
    await prioritate.selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const rand = page.getByRole('listitem').filter({ hasText: nume });
    await expect(rand).toBeVisible();
    await expect(rand.getByText('Ridicată')).toBeVisible();
    await expect(input).toHaveValue('');
    await expect(prioritate).toHaveValue('medium');
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  test('finalizarea se vede pe bifă și titlu', async ({ page }) => {
    const rand = page
      .getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const bifa = rand.getByRole('checkbox');
    const titlu = rand.getByText('delectus aut autem');

    await bifa.check();
    await expect(bifa).toBeChecked();
    await expect(titlu).toContainClass('completed');
    await bifa.uncheck();
    await expect(bifa).not.toBeChecked();
    await expect(titlu).not.toContainClass('completed');
  });

  test('salvarea offline afișează o alertă', async ({ page, context }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    await context.setOffline(true);
    await input.fill('Task salvat fără rețea');

    const dialogPromise = page.waitForEvent('dialog');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
    await dialog.accept();

    await expect(page.getByRole('listitem')).toHaveCount(5);
    await expect(input).toHaveValue('Task salvat fără rețea');
    await context.setOffline(false);
  });

  test('ghidul din iframe devine „citit”', async ({ page }) => {
    const ghid = page.getByTitle('Ghid rapid').contentFrame();
    const amInteles = ghid.getByRole('button', { name: 'Am înțeles' });

    const titluGhid = ghid.getByRole('heading', { name: 'Ghid rapid' });
    await expect(titluGhid).toBeVisible();
    await amInteles.click();
    await expect(ghid.getByRole('status')).toHaveText('Ghid citit ✓');
    await expect(amInteles).toBeDisabled();
  });

  test('raportul se deschide într-un tab nou', async ({ page }) => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Raport' }).click();
    const raport = await popupPromise;

    await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=0$/);
    await expect(raport).toHaveTitle('Raport – QA Task Tracker');
    await expect(
      raport.getByRole('heading', { name: 'Raport task-uri' }),
    ).toBeVisible();
    await expect(raport.getByText('Total: 5')).toBeVisible();
    await raport.close();
  });
});
```

| Cerința | De ce este scrisă așa |
|---|---|
| 2 | `toBeHidden()` pe spinner și `toHaveCount(5)` așteaptă împreună sfârșitul GET-ului. Varianta veche, `expect(await … .count()).toBe(5)`, număra rândurile o singură dată, adesea înainte de răspunsul API-ului. |
| 3 | `toHaveText` cere textul complet al mesajului. `toContainText('gol')` ar trece și pentru un mesaj greșit, de exemplu „Numele nu poate fi gol!”. `exact: true` la „Salvează” exclude starea temporară „Se salvează...”. |
| 4 | După POST, aplicația resetează câmpul la `''` și prioritatea la `'medium'`. `toHaveValue` reîncearcă până când resetarea are loc; `inputValue()` ar fi citit valoarea o singură dată. |
| 5 | Titlul are clasele `task-title completed`. `toHaveClass('completed')` compară tot atributul și ar pica; `toContainClass('completed')` verifică doar prezența clasei. |
| 6 | Asertările soft adună toate diferențele de pe ecranul principal într-o singură rulare. Asertarea despre linkul Raport rămâne normală, cu mesaj, pentru că testul nu are rost să continue fără ea. |
| 7 | Promisiunea `waitForEvent('dialog')` este creată înainte de click: alerta apare imediat după ce POST-ul eșuează. `accept()` închide alerta, iar aplicația revine la starea de după eroare. |
| 8 | Butonul și mesajul sunt în `ghid.html`, deci `page.getByRole(...)` nu le găsește. `contentFrame()` pornește de la un locator semantic (`getByTitle`), nu de la un selector CSS. |
| 9 | Ordinea promisiune → click → `await` evită cursa din figura 4.2. `toHaveURL` cu `$` la final verifică exact parametrii trimiși de aplicație. |
| 11 | Comentariile soluției nu conțin niciun cuvânt interzis. `expect(dialog.type())` și `expect(dialog.message())` sunt valori fixe, nu citiri din pagină. |

**Soluție – Provocarea Bonus:**

**📋 Cod 6.05** · 📄 `tests/task-tracker-assertions.spec.ts (bonus, în același describe)`

```ts
  test('ștergerea offline readuce rândul', async ({ page, context }) => {
    const rand = page
      .getByRole('listitem')
      .filter({ hasText: 'fugiat veniam minus' });
    const sterge = rand.getByRole('button', { name: 'Șterge' });
    await context.setOffline(true);

    const dialogPromise = page.waitForEvent('dialog');
    await sterge.click();
    const dialog = await dialogPromise;
    expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
    await dialog.accept();

    await expect(rand).toBeVisible();
    await expect(sterge).toHaveText('Șterge');
    await expect(sterge).toBeEnabled();
    await expect(rand).toHaveCSS('opacity', '1');
    await context.setOffline(false);
  });

  test('TT-61: Salvează revine după eroare', async ({ page, context }) => {
    test.fail(); // bug TT-61 deschis: butonul rămâne dezactivat
    const input = page.getByPlaceholder('ex: Testare validare login...');
    await context.setOffline(true);
    await input.fill('Reîncerc după eroare');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    await expect(input).toHaveValue('Reîncerc după eroare');
    await expect(
      page.getByRole('button', { name: 'Salvează', exact: true }),
    ).toBeEnabled({ timeout: 3_000 });
    await context.setOffline(false);
  });
```

Primul test trece: aplicația restaurează butonul și opacitatea în blocul `catch` al ștergerii. Al doilea test **pică intenționat**, pentru că bug-ul există. Cu `test.fail()`, Playwright raportează eșecul ca așteptat; în ziua în care cineva repară bug-ul, testul trece și Playwright îl raportează ca eroare, un semn că poți scoate `test.fail()`. Timeout-ul de 3 secunde scurtează așteptarea: nu are sens să aștepți 5 secunde după un buton care nu se va activa.

## Capitolul 7: Workbook S12 – Exerciții progresive

Ai parcurs teoria: stări, conținut, cadre, tab-uri și dialoguri native. Acum le legi într-un singur fișier de lucru, `tests/s12/07-workbook.spec.ts`, pe Task Tracker v1.2. Primul exercițiu verifică doar ce vezi la pornire, ultimul parcurge un flux complet cu un helper tipizat scris de tine.

Regulile S12 rămân: locatori semantici, asertări web-first, nicio valoare citită din pagină și comparată după aceea („Zero Non-Retrying Assertions”). Fiecare test pornește curat: `beforeEach` închide pop-up-ul Chaos, deschide pagina și așteaptă cele 5 rânduri.

::: info Cum lucrezi cu acest workbook
Citește enunțul, scrie testul singur, rulează-l. Abia apoi deschide rezolvarea. Pentru un singur exercițiu filtrezi după titlu: `npm run test:exemple -- tests/s12/07-workbook.spec.ts -g "Ex 3"`. Rezolvările sunt și în repository-ul de curs: `https://github.com/gdatcu/qualiadept-s12-asertari.git`.
:::

### 💻 Exercițiul 1: Cartea de identitate a paginii

**Scenariul de business:** Echipa de produs a lansat v1.2. Înainte de orice test funcțional, vrei un „smoke test” care confirmă că pagina arată ca la livrare: titlul, antetul, cele două secțiuni, lista încărcată, formularul în starea inițială.

**Relevanța QA:** Un test de identitate verifică multe lucruri mici pe același ecran. Dacă se oprește la prima diferență, afli o singură problemă pe rulare. Cu `expect.soft` le afli pe toate deodată, iar testul tot pică la final.

**🤔❓ Misiunea ta:**
- Verifică titlul documentului („QA Task Tracker Pro”) și URL-ul paginii de start.
- Verifică h1 „QA Task Tracker”, indicatorul „API Online” și **exact 2** titluri h2.
- Verifică spinner-ul „Se încarcă datele de la server...” ascuns și cele 5 rânduri.
- Verifică „Salvează” dezactivat, câmpul de nume gol și mesajul de eroare ascuns.
- Folosește `expect.soft` cu un mesaj personalizat pentru fiecare verificare.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

Acesta este fișierul de bază al workbook-ului. Exercițiile următoare se adaugă la finalul lui.

**📋 Cod 7.01** · 📄 `tests/s12/07-workbook.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Ex 1 – cartea de identitate a paginii', async ({ page }) => {
  const h1 = page.getByRole('heading', {
    level: 1,
    name: 'QA Task Tracker',
    exact: true,
  });
  const titluriH2 = page.getByRole('heading', { level: 2 });
  const spinner = page.getByText('Se încarcă datele de la server...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect.soft(page, 'Titlul documentului').toHaveTitle(
    'QA Task Tracker Pro',
  );
  await expect.soft(page, 'Pagina de start').toHaveURL(/\/(index\.html)?$/);
  await expect.soft(h1, 'Antetul aplicației').toBeVisible();
  await expect.soft(page.getByText('API Online')).toBeVisible();
  await expect.soft(titluriH2, 'Exact două secțiuni').toHaveCount(2);
  await expect.soft(spinner, 'Spinner-ul a dispărut').toBeHidden();
  await expect
    .soft(page.getByRole('listitem'), 'Cele 5 task-uri inițiale')
    .toHaveCount(5);
  await expect.soft(salveaza, 'Salvează pornește blocat').toBeDisabled();
  await expect.soft(campNume, 'Câmpul pornește gol').toBeEmpty();
  await expect.soft(eroare, 'Eroarea nu apare la pornire').toBeHidden();
});
```

De reținut:
- `toHaveURL` primește un regex. Testul trece și pe `https://tasktracker.qualiadept.eu/`, și local, cu `BASE_URL`.
- `exact: true` pe „Salvează” contează. Fără el, potrivirea numelui este parțială și fără diferență de majuscule, deci ar găsi și „Se salvează...”.
- Iframe-ul „Ghid rapid” are propriul h1, dar `page.getByRole` nu intră în cadre. De aceea h1 este unic.

**📋 Cod 7.02** · 📄 `Terminal`

```bash
npm run test:exemple -- tests/s12/07-workbook.spec.ts -g "Ex 1"
```

Rezultat așteptat: `1 passed`. Experiment: schimbă temporar `toHaveCount(2)` în `toHaveCount(3)` și titlul cu un text greșit. Testul rulează până la capăt, iar raportul arată **ambele** eșecuri, fiecare cu mesajul tău. Readu apoi valorile corecte.

### 💻 Exercițiul 2: Ciclul de viață al formularului

**Scenariul de business:** Un client a raportat că „uneori butonul rămâne activ cu câmpul gol”. Product Owner-ul îți cere un test care fixează regula completă: butonul se activează doar cu text, eroarea apare când golești câmpul, iar după salvare formularul revine la starea inițială.

**Relevanța QA:** Validarea „live” are mai multe stări în succesiune, iar un test bun verifică fiecare tranziție. O subtilitate: după salvare, aplicația golește câmpul din JavaScript, fără evenimentul `input`, deci eroarea **nu** apare.

**🤔❓ Misiunea ta:**
- Scrie „abc”: „Salvează” devine activ, eroarea rămâne ascunsă.
- Golește câmpul: eroarea „Numele task-ului nu poate fi gol!” apare, butonul se dezactivează.
- Scrie un nume valid: eroarea dispare, butonul se activează.
- Alege „Ridicată” și salvează. Verifică: 6 rânduri, câmpul `''`, prioritatea `'medium'`, butonul dezactivat, eroarea ascunsă.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 7.03** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
test('Ex 2 – ciclul de viață al formularului', async ({ page }) => {
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await test.step('Text scris → buton activ', async () => {
    await campNume.fill('abc');
    await expect(salveaza).toBeEnabled();
    await expect(eroare).toBeHidden();
  });

  await test.step('Câmp golit → eroare și buton blocat', async () => {
    await campNume.fill('');
    await expect(eroare).toBeVisible();
    await expect(salveaza).toBeDisabled();
  });

  await test.step('Text nou → eroarea dispare', async () => {
    await campNume.fill('Testare resetare formular');
    await expect(eroare).toBeHidden();
    await expect(salveaza).toBeEnabled();
  });

  await test.step('Salvare → formularul revine la start', async () => {
    await prioritate.selectOption('high');
    await expect(prioritate).toHaveValue('high');
    await salveaza.click();

    await expect(page.getByRole('listitem')).toHaveCount(6);
    await expect(campNume).toHaveValue('');
    await expect(prioritate).toHaveValue('medium');
    await expect(salveaza).toBeDisabled();
    await expect(eroare).toBeHidden();
  });
});
```

După click, butonul trece prin „Se salvează...”. Locatorul cu `exact: true` nu îl găsește în acea stare, iar `toBeDisabled()` reîncearcă până când butonul revine la „Salvează”. Nu verificăm „Se salvează...”: durează cât răspunsul rețelei, deci asertarea ar trece sau ar pica la întâmplare. Ordinea finală respectă cauzalitatea: întâi rândul nou (dovada că POST-ul s-a terminat), apoi resetarea. Rezultat așteptat: `1 passed`.

### 💻 Exercițiul 3: Prioritatea și eticheta ei

**Scenariul de business:** Designerii au cerut etichete de prioritate cu majuscule. Dezvoltatorul a folosit `text-transform: uppercase` în CSS. În DOM a rămas „Ridicată”, utilizatorul vede „RIDICATĂ”. Vrei un test care verifică ambele adevăruri și valoarea tehnică de pe rând.

**Relevanța QA:** `toHaveText` compară implicit textul din DOM (`textContent`). Cu `useInnerText: true` compară textul randat, după CSS. Când un bug spune „utilizatorul vede X”, alegi varianta randată. Când verifici datele, alegi textul din DOM sau un atribut.

**🤔❓ Misiunea ta:**
- Creează task-ul „Audit securitate parole” cu prioritatea aleasă după eticheta „Ridicată”.
- Pe rândul filtrat după nume, verifică eticheta cu `toHaveText('Ridicată')` și cu `useInnerText` „RIDICATĂ”.
- Verifică atributul `data-priority="high"` pe rând.
- Verifică faptul că „delectus aut autem” a rămas cu prioritatea „Medie”.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 7.04** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
test('Ex 3 – prioritatea și eticheta ei', async ({ page }) => {
  const nume = 'Audit securitate parole';
  await page.getByPlaceholder('ex: Testare validare login...').fill(nume);
  await page
    .getByLabel('Prioritate', { exact: true })
    .selectOption({ label: 'Ridicată' });
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem').filter({ hasText: nume });
  await expect(rand).toBeVisible();

  const eticheta = rand.getByText('Ridicată', { exact: true });
  await expect(eticheta).toHaveText('Ridicată');
  await expect(eticheta).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(rand).toHaveAttribute('data-priority', 'high');

  const randVechi = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  await expect(randVechi.getByText('Medie', { exact: true })).toBeVisible();
  await expect(randVechi).toHaveAttribute('data-priority', 'medium');
});
```

Eticheta este căutată **în interiorul rândului**. Opțiunea „Ridicată” din select există și ea în pagină, dar nu în rând, deci nu încurcă locatorul. Rezultat așteptat: `1 passed`.

**📋 Cod 7.05** · 📄 `❌ Așa NU – fotografie a textului`

```ts
const text = await eticheta.innerText();
expect(text).toBe('RIDICATĂ');
expect(await rand.getAttribute('data-priority')).toBe('high');
```

Varianta greșită compară o singură dată, iar regula M12 o respinge la `npm run check:hygiene`.

### 💻 Exercițiul 4: Finalizarea și linkul Raport

**Scenariul de business:** Testerii bifează scenariile terminate, iar managerul de test se uită în raport. Dacă linkul „Raport” nu reflectă bifele, raportul minte.

**Relevanța QA:** Aceeași acțiune are trei efecte: checkbox-ul, clasa `completed` pe titlu și `href`-ul linkului. Un test complet le verifică pe toate trei. Numărul de bife se verifică cu un locator care descrie starea, nu cu un contor citit din pagină.

**🤔❓ Misiunea ta:**
- La pornire, verifică 0 checkbox-uri bifate și linkul Raport cu `finalizate=0`.
- Bifează „delectus aut autem” și „fugiat veniam minus” prin checkbox-urile „Finalizat: …”.
- Verifică clasa `completed` pe ambele titluri și lipsa ei pe un titlu nebifat.
- Verifică `getByRole('checkbox', { checked: true })` cu `toHaveCount(2)` și `href` = `raport.html?total=5&finalizate=2`.

**🗝️ Rezolvare – Exercițiul 4** *(încearcă singur înainte să citești)*

**📋 Cod 7.06** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
test('Ex 4 – finalizarea a două task-uri', async ({ page }) => {
  const bifate = page.getByRole('checkbox', { checked: true });
  const raport = page.getByRole('link', { name: 'Raport' });

  await expect(bifate).toHaveCount(0);
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  for (const titlu of ['delectus aut autem', 'fugiat veniam minus']) {
    await page.getByRole('checkbox', { name: `Finalizat: ${titlu}` }).check();
    await expect(page.getByText(titlu, { exact: true })).toContainClass(
      'completed',
    );
  }

  const nebifat = page.getByText('et porro tempora', { exact: true });
  await expect(nebifat).not.toContainClass('completed');
  await expect(bifate).toHaveCount(2);
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=2',
  );
});
```

`toContainClass('completed')` (Playwright 1.52+) caută o clasă în listă, fără să scrii tot atributul `class`, cum cere `toHaveClass`. Linkul este actualizat de aplicație asincron, imediat după schimbarea clasei, deci `toHaveAttribute`, cu reîncercare, este alegerea corectă. Rezultat așteptat: `1 passed`.

### 💻 Exercițiul 5: Raportul în tab nou

**Scenariul de business:** Managerul de test deschide raportul din linkul „Raport”, într-un tab nou. Trebuie să vadă „Total: 5” și „Finalizate: 2” după cele două bife din exercițiul 4.

**Relevanța QA:** Fiecare test pornește curat, deci nu poți „continua” exercițiul 4: refaci starea în test. Ordinea contează: promisiunea pentru `popup` se creează **înainte** de click, altfel evenimentul poate trece pe lângă test.

**🤔❓ Misiunea ta:**
- Refă bifele din exercițiul 4 într-un `test.step` separat.
- Creează promisiunea `page.waitForEvent('popup')`, apasă „Raport”, apoi preia tab-ul.
- În tab: titlul „Raport – QA Task Tracker”, URL-ul cu `total=5&finalizate=2`, h2 „Raport task-uri”, „Total: 5” și „Finalizate: 2”.
- Închide tab-ul și verifică pagina principală: tot 5 rânduri, tot 2 bife.

**🗝️ Rezolvare – Exercițiul 5** *(încearcă singur înainte să citești)*

**📋 Cod 7.07** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
test('Ex 5 – raportul deschis în tab nou', async ({ page, context }) => {
  await test.step('Refac starea din Ex 4', async () => {
    for (const titlu of ['delectus aut autem', 'fugiat veniam minus']) {
      const bifa = page.getByRole('checkbox', { name: `Finalizat: ${titlu}` });
      await bifa.check();
      await expect(bifa).toBeChecked();
    }
  });

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;

  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=2$/);
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 2')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await raport.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
});
```

`popupPromise` nu are `await` la creare: o aștepți după click. `toHaveTitle` și `toHaveURL` reîncearcă, deci nu ai nevoie de `waitForLoadState`. `expect(context.pages()).toHaveLength(…)` este o asertare generică, fără reîncercare, și aici e corectă: după `await raport.close()` lista de pagini este deja actualizată. Rezultat așteptat: `1 passed`.

### 💻 Exercițiul 6: Ghidul din iframe

**Scenariul de business:** Utilizatorii noi citesc „Ghid rapid” și confirmă cu „Am înțeles”. Echipa vrea dovada că ghidul confirmă citirea și blochează un al doilea click, fără să afecteze lista de task-uri.

**Relevanța QA:** Ghidul trăiește într-un iframe, un document separat, pe care `page.getByRole` nu îl vede. Testul intră explicit în cadru, apoi revine la pagina principală pentru verificarea de izolare.

**🤔❓ Misiunea ta:**
- Demonstrează că „Am înțeles” nu este găsit direct din `page` (`toHaveCount(0)`).
- Intră în iframe prin titlul lui, cu `contentFrame()`. Verifică h1 „Ghid rapid” și statusul ascuns.
- Apasă „Am înțeles”: statusul afișează „Ghid citit ✓”, butonul devine dezactivat.
- Verifică pagina principală: tot 5 rânduri, linkul Raport neschimbat.

**🗝️ Rezolvare – Exercițiul 6** *(încearcă singur înainte să citești)*

**📋 Cod 7.08** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
test('Ex 6 – ghidul din iframe confirmă citirea', async ({ page }) => {
  const butonDinPagina = page.getByRole('button', { name: 'Am înțeles' });
  await expect(butonDinPagina).toHaveCount(0);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const confirma = ghid.getByRole('button', { name: 'Am înțeles' });
  const status = ghid.getByRole('status');

  await expect(
    ghid.getByRole('heading', { level: 1, name: 'Ghid rapid' }),
  ).toBeVisible();
  await expect(status).toBeHidden();
  await expect(confirma).toBeEnabled();

  await confirma.click();

  await expect(status).toBeVisible();
  await expect(status).toHaveText('Ghid citit ✓');
  await expect(confirma).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' })).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );
});
```

`page.getByTitle('Ghid rapid')` găsește `<iframe>`-ul după atributul `title`, iar `contentFrame()` îl transformă într-un `FrameLocator`. Nu există „comutare” ca în Selenium: `page` rămâne valabil tot timpul. Înainte de click, statusul are atributul `hidden`, deci `toBeHidden()` trece. Rezultat așteptat: `1 passed`.

::: info Punct de verificat la rulare
Pop-up-ul Chaos acoperă și iframe-ul. Handler-ul din `beforeEach` este înregistrat pe `page` și ar trebui să intervină și înaintea click-ului din cadru. Dacă la tine click-ul pe „Am înțeles” expiră pentru că alt element îl interceptează, notează asta și folosește varianta deterministă din capitolul 4: `page.clock.install()` înainte de `goto`, apoi `page.clock.fastForward(6000)` și închiderea explicită a pop-up-ului.
:::

### 💻 Exercițiul 7: Marea finală – helper tipizat

**Scenariul de business:** Suita crește. Verificarea „task-ul X există, are prioritatea Y și este (sau nu) finalizat” apare în zeci de teste. Tech Lead-ul cere un helper reutilizabil, tipizat strict, și un test end-to-end care îl folosește pe tot fluxul: adăugare, finalizare, raport, eroare de rețea.

**Relevanța QA:** Un helper bun ascunde detaliile de localizare, nu ce se verifică. Numele lui spune că verifică. Parametrii tipizați fac ca `'Ridicata'` fără diacritice să fie respins înainte de rulare. În raportul HTML helperul apare ca un pas cu nume clar.

**🤔❓ Misiunea ta:**
- Creează `tests/helpers/verifica-task.ts` cu tipul `Prioritate = 'Scăzută' | 'Medie' | 'Ridicată'` și funcția `verificaTask(page, nume, { prioritate, finalizat }): Promise<void>`.
- Pe rândul filtrat după nume, helperul verifică: rândul vizibil, eticheta, `data-priority`, checkbox-ul bifat sau nebifat, clasa `completed`.
- În workbook: adaugă 2 task-uri („Ridicată” și „Scăzută”), finalizează unul, verifică ambele (plus un task inițial) cu helperul.
- Deschide raportul: „Total: 7”, „Finalizate: 1”, apoi închide tab-ul.
- Treci offline, încearcă să ștergi task-ul nefinalizat, tratează alerta „Eroare de rețea la ștergere!” și verifică faptul că rândul rămâne, cu „Șterge” activ. Revino online.

**🗝️ Rezolvare – Exercițiul 7** *(încearcă singur înainte să citești)*

Mai întâi helperul, într-un fișier nou:

**📋 Cod 7.09** · 📄 `tests/helpers/verifica-task.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

export type Prioritate = 'Scăzută' | 'Medie' | 'Ridicată';

export interface StareTask {
  prioritate: Prioritate;
  finalizat: boolean;
}

const VALOARE_PRIORITATE: Record<Prioritate, 'low' | 'medium' | 'high'> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export async function verificaTask(
  page: Page,
  nume: string,
  stare: StareTask,
): Promise<void> {
  await test.step(`Verific task-ul „${nume}”`, async () => {
    const rand = page.getByRole('listitem').filter({ hasText: nume });
    const eticheta = rand.getByText(stare.prioritate, { exact: true });
    const bifa = rand.getByRole('checkbox', { name: `Finalizat: ${nume}` });
    const titlu = rand.getByText(nume, { exact: true });

    await expect(rand, `Rândul „${nume}” există`).toBeVisible();
    await expect(eticheta, 'Eticheta de prioritate').toBeVisible();
    await expect(rand).toHaveAttribute(
      'data-priority',
      VALOARE_PRIORITATE[stare.prioritate],
    );
    await expect(bifa).toBeChecked({ checked: stare.finalizat });

    if (stare.finalizat) {
      await expect(titlu).toContainClass('completed');
    } else {
      await expect(titlu).not.toContainClass('completed');
    }
  });
}
```

Uniunea de literali `Prioritate` acceptă doar cele trei etichete exacte. `Record<Prioritate, …>` te obligă să completezi maparea dacă apare o a patra prioritate. `toBeChecked({ checked })` acoperă ambele cazuri într-o singură asertare, iar `test.step` dă un nume clar în raport. Atenție: `hasText` caută un subșir. Dacă numele unui task îl conține pe al altuia, locatorul găsește două rânduri și asertarea pică pe modul strict. Alege nume distincte.

Apoi testul end-to-end, la finalul workbook-ului. Într-un modul ES, `import` este valid oriunde la nivelul de sus al fișierului. În proiectul tău îl poți muta lângă primul import.

**📋 Cod 7.10** · 📄 `tests/s12/07-workbook.spec.ts (test nou)`

```ts
import { verificaTask } from '../helpers/verifica-task';

test('Ex 7 – marea finală cu helperul verificaTask', async ({
  page,
  context,
}) => {
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const urgent = 'Verificare export CSV';
  const minor = 'Corectură text în subsol';

  await test.step('Adaug două task-uri noi', async () => {
    await campNume.fill(urgent);
    await prioritate.selectOption({ label: 'Ridicată' });
    await salveaza.click();
    await expect(randuri).toHaveCount(6);

    await campNume.fill(minor);
    await prioritate.selectOption({ label: 'Scăzută' });
    await salveaza.click();
    await expect(randuri).toHaveCount(7);
  });

  await test.step('Finalizez task-ul urgent', async () => {
    await page.getByRole('checkbox', { name: `Finalizat: ${urgent}` }).check();
  });

  await verificaTask(page, urgent, {
    prioritate: 'Ridicată',
    finalizat: true,
  });
  await verificaTask(page, minor, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
  await verificaTask(page, 'delectus aut autem', {
    prioritate: 'Medie',
    finalizat: false,
  });

  await test.step('Raportul arată 7 și 1', async () => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Raport' }).click();
    const raport = await popupPromise;
    await expect(raport).toHaveURL(/total=7&finalizate=1$/);
    await expect(raport.getByText('Total: 7')).toBeVisible();
    await expect(raport.getByText('Finalizate: 1')).toBeVisible();
    await raport.close();
  });

  await test.step('Offline: ștergerea eșuează, rândul rămâne', async () => {
    const rand = randuri.filter({ hasText: minor });
    const sterge = rand.getByRole('button', { name: 'Șterge' });

    await context.setOffline(true);
    const dialogPromise = page.waitForEvent('dialog');
    await sterge.click();
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
    await dialog.accept();

    await expect(sterge).toHaveText('Șterge');
    await expect(sterge).toBeEnabled();
    await expect(rand).toHaveCSS('opacity', '1');
    await expect(randuri).toHaveCount(7);
    await context.setOffline(false);
  });

  await verificaTask(page, minor, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
});
```

Ce se întâmplă în ultimul pas:
1. `context.setOffline(true)` taie rețeaua pentru tot contextul, deci și cererea de ștergere. Lista era deja încărcată.
2. Promisiunea pentru `dialog` se creează **înainte** de click. Cât timp există un listener, Playwright nu mai închide automat dialogul, deci îl accepți tu.
3. `expect(dialog.message()).toBe(…)` este corect: mesajul este o valoare deja disponibilă, nu un element din pagină.
4. După `accept()`, aplicația restaurează rândul, iar asertările așteaptă „Șterge” activ și opacitatea 1.

**📋 Cod 7.11** · 📄 `Terminal`

```bash
npx playwright test --project=s12-exemple tests/s12/07-workbook.spec.ts
```

**📋 Cod 7.12** · 📄 `Rezultat așteptat (prescurtat)`

```text
Running 7 tests using 1 worker
  ✓  [s12-exemple] › ... › Ex 1 – cartea de identitate a paginii
  ✓  [s12-exemple] › ... › Ex 2 – ciclul de viață al formularului
  ✓  [s12-exemple] › ... › Ex 3 – prioritatea și eticheta ei
  ✓  [s12-exemple] › ... › Ex 4 – finalizarea a două task-uri
  ✓  [s12-exemple] › ... › Ex 5 – raportul deschis în tab nou
  ✓  [s12-exemple] › ... › Ex 6 – ghidul din iframe confirmă citirea
  ✓  [s12-exemple] › ... › Ex 7 – marea finală cu helperul verificaTask
  7 passed
```

Numărul de workeri și duratele diferă de la o mașină la alta. În `npx playwright show-report` vezi la testul 7 pașii „Verific task-ul …” ca noduri separate.

::: info Rețea reală, rezultate reale
POST și DELETE ajung la un API public. Dacă serviciul răspunde greu, asertările cu 5 s pot expira. Nu crește timeout-ul global din reflex: rulează din nou, citește Call log-ul și notează dependența externă. În S16 vei controla răspunsurile prin interceptare.
:::

#### Podul spre S13: de la helper la Page Object

Helperul `verificaTask` este primul pas spre Page Object Model. În S13, locatorii și acțiunile Task Tracker se mută într-o clasă `TaskTrackerPage`, iar helperul devine o metodă a ei. Regula rămâne: asertările stau în teste sau în metode cu nume explicit `verifica…`. `adaugaTask()` doar acționează, `verificaTask()` doar verifică. Nu ascundem un `expect` într-o metodă care pare o acțiune.

**📋 Cod 7.13** · 📄 `Previzualizare S13 – TaskTrackerPage`

```ts
export class TaskTrackerPage {
  readonly page: Page;
  readonly campNume: Locator;

  constructor(page: Page) {
    this.page = page;
    this.campNume = page.getByPlaceholder('ex: Testare validare login...');
  }

  async verificaTask(nume: string, stare: StareTask): Promise<void> {
    // corpul helperului de azi, cu this.page în loc de page
  }
}
```

::: tip 💡 Știați că...?
În Playwright 1.65, clasele TypeScript sunt compilate cu `useDefineForClassFields`. Un inițializator de câmp care citește un parametru din constructor, ca `readonly salveaza = this.page.getByRole(...)` lângă `constructor(readonly page: Page)`, pică: câmpul se inițializează înainte ca `this.page` să primească valoare. De aceea, în S13 inițializăm locatorii **în constructor**.
:::

**📋 Cod 7.14** · 📄 `❌ Așa NU în Playwright 1.65 – câmp inițializat din parametru`

```ts
export class TaskTrackerPage {
  readonly salveaza = this.page.getByRole('button', { name: 'Salvează' });

  constructor(readonly page: Page) {}
}
```

::: info Pregătire pentru tema M12
Rulează `npm run check:hygiene` pe workbook: trebuie să treacă fără avertismente. Blocurile „❌ Așa NU” din acest capitol stau doar în document, nu în repository. Folosește apoi `verificaTask` în tema M12 oriunde verifici un rând de task.
:::

## Capitolul 8: Laborator E2E – Suite Playwright gata de rulat

::: info Obiectivele laboratorului
- Clonezi repository-ul sesiunii, instalezi dependențele și rulezi toate suitele cu o singură comandă.
- Citești configurația cu proiecte separate: Task Tracker pe 3 browsere, exemplele S12, TodoMVC, UI Testing Playground și The Internet.
- Recunoști în cod politica „Zero Non-Retrying Assertions”: fiecare verificare este o asertare web-first.
- Rulezi teste cu cadre, ferestre noi și dialoguri native, pe aplicația noastră și pe site-uri publice.
- Rulezi la cerere proiectul `assertion-lab` și explici de ce testul „fotografie” pică.
- Interpretezi rezultatele și depanezi cele mai frecvente cinci probleme ale laboratorului.
:::

### 8.1 Ce conține laboratorul

Laboratorul S12 este un repository complet. Nu scrii nimic de la zero: îl clonezi, îl rulezi, apoi îl citești test cu test. Fiecare fișier aplică o idee din capitolele 2–7. Codul din acest capitol este exact codul din repository.

**📋 Cod 8.01** · 📄 `Structura repository-ului`

```text
qualiadept-s12-asertari/
├── playwright.config.ts
├── package.json
├── scripts/check-hygiene.mjs  # Zero Non-Retrying Assertions Policy
├── task-tracker/          # aplicația v1.2, pentru rularea locală
└── tests/
    ├── helpers/           # chaos.ts (pop-up) și verifica-task.ts (cap. 7)
    ├── task-tracker/      # Suita A – rulează pe 3 browsere
    ├── s12/               # exemplele din capitolele 1–7
    ├── todomvc/           # Suita B
    ├── playground/        # Suita C – UI Testing Playground
    ├── the-internet/      # Suita D – The Internet
    ├── assertion-lab/     # la cerere: anti-pattern-uri intenționate
    └── tema/              # aici lucrezi tema sesiunii
```

| Proiect | Unde rulează | Ce exersezi |
|---|---|---|
| `task-tracker-chromium`, `-firefox`, `-webkit` | Task Tracker v1.2 | stare, conținut, iframe, tab nou, dialoguri offline |
| `s12-exemple` | Task Tracker v1.2 (Chromium) | exemplele din capitolele 1–7 |
| `todomvc` | demo.playwright.dev | clase, liste de texte, URL după filtre |
| `playground` | uitestingplayground.com | vizibilitate, `expect.poll`, mai multe dialoguri, cadre imbricate |
| `the-internet` | the-internet.herokuapp.com | confirm, prompt, ferestre noi, frameset |
| `assertion-lab` | Task Tracker (Chromium) | doar la cerere: ce NU faci și de ce |
| `tema` | Task Tracker | doar la cerere: tema ta |

Configurația publică proiectele exact cum le-ai folosit în capitolele anterioare. Proiectele `assertion-lab` și `tema` au `default: false`: nu rulează la `npm test`, doar când le ceri explicit.

**📋 Cod 8.02** · 📄 `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

const TASK_TRACKER_URL =
  process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const RULARE_LOCALA = /localhost|127\.0\.0\.1/.test(TASK_TRACKER_URL);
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
    // Suita A – Task Tracker v1.2, pe cele trei motoare de browser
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
    // Exemplele și rezolvările din capitolele 1–7, doar pe Chromium
    {
      name: 's12-exemple',
      testDir: './tests/s12',
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    // Suita B – TodoMVC (baseURL cu cale: atenție la / final)
    {
      name: 'todomvc',
      testDir: './tests/todomvc',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://demo.playwright.dev/todomvc/',
      },
    },
    // Suita C – UI Testing Playground (http, fără reclame)
    {
      name: 'playground',
      testDir: './tests/playground',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://uitestingplayground.com',
      },
    },
    // Suita D – The Internet (dialoguri, ferestre, cadre)
    {
      name: 'the-internet',
      testDir: './tests/the-internet',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://the-internet.herokuapp.com',
      },
    },
    // Doar la cerere (default: false): greșeli intenționate și starter-ul temei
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

  // Doar local (BASE_URL=http://localhost:3000): copia din ./task-tracker
  webServer: RULARE_LOCALA
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

Observă trei detalii. Serverul local pornește doar dacă `BASE_URL` conține `localhost`. Proiectele publice își suprascriu `baseURL`, deci în teste scrii doar calea: `page.goto('/visibility')`. TodoMVC are o cale în `baseURL`, de aceea acolo folosești `page.goto('./')`.

**📋 Cod 8.03** · 📄 `package.json`

```json
{
  "name": "qualiadept-s12-asertari",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Sesiunea 12: Web-First Assertions",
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

Helperul pentru pop-up-ul Chaos este identic cu cel din S11. Îl apelezi o dată, înainte de `goto`, și uiți de overlay.

**📋 Cod 8.04** · 📄 `tests/helpers/chaos.ts`

```ts
import type { Page } from '@playwright/test';

// Pop-up-ul Chaos (S6) apare la 2-6 secunde după încărcare și acoperă pagina.
// Din S11 îl găsim după ce vede utilizatorul: butonul „Nu, mulțumesc”.
export const inchidePromoAutomat = async (page: Page): Promise<void> => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
};
```

### 8.2 Pornirea pas cu pas

1. Clonează repository-ul și intră în folder.
2. Instalează dependențele și browserele.
3. Rulează toate suitele implicite.

**📋 Cod 8.05** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s12-asertari.git
cd qualiadept-s12-asertari
npm install
npx playwright install
npm test
```

Primul `npm test` rulează pe aplicația publică `https://tasktracker.qualiadept.eu`. Dacă vrei să lucrezi fără internet pentru Task Tracker, pornești varianta locală. Webserver-ul din config servește folderul `task-tracker` pe portul 3000.

**📋 Cod 8.06** · 📄 `Terminal – PowerShell (Windows)`

```bash
$env:BASE_URL="http://localhost:3000"
npm run test:tracker
Remove-Item Env:BASE_URL
```

**📋 Cod 8.07** · 📄 `Terminal – bash (macOS, Linux, Git Bash)`

```bash
BASE_URL=http://localhost:3000 npm run test:tracker
```

::: info Ce înseamnă „local” aici
Doar Task Tracker rulează local. Lista inițială vine tot din `jsonplaceholder`, deci ai nevoie de internet pentru GET-ul cu cele 5 task-uri. Suitele B, C și D rulează mereu pe site-urile publice.
:::

### 8.3 Suita A – Task Tracker v1.2 · 🟢 Live

Suita A rulează pe Chromium, Firefox și WebKit. Fiecare fișier începe la fel: activează handlerul pentru pop-up, deschide pagina și așteaptă cele 5 task-uri cu o asertare web-first.

#### 🧪 Exemplu E2E 8.1 – A1: starea elementelor · 🟢 Live

**📋 Cod 8.08** · 📄 `tests/task-tracker/stare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('butonul Salvează urmează câmpul', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(input).toBeEmpty();
  await expect(salveaza).toBeDisabled();
  await expect(eroare).toBeHidden();
  await input.fill('Login cu parolă greșită');
  await expect(salveaza).toBeEnabled();
  await input.clear();
  await expect(eroare).toBeVisible();
  await expect(salveaza).toBeDisabled();
  await input.fill('A');
  await expect(eroare).toBeHidden();
});

test('bifa și clasa completed merg împreună', async ({ page }) => {
  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const bifa = rand.getByRole('checkbox');
  const titlu = rand.getByText('fugiat veniam minus');

  await expect(bifa).not.toBeChecked();
  await bifa.check();
  await expect(bifa).toBeChecked();
  await expect(titlu).toContainClass('completed');
  await expect(titlu).toHaveCSS('text-decoration-line', 'line-through');
  await titlu.click();
  await expect(bifa).not.toBeChecked();
  await expect(titlu).not.toContainClass('completed');
});

test('formularul revine la valorile implicite', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const nume = 'Laborator S12 – resetare formular';

  await expect(prioritate).toHaveValue('medium');
  await input.fill(nume);
  await prioritate.selectOption('high');
  await salveaza.click();

  const rand = page.getByRole('listitem').filter({ hasText: nume });
  await expect(rand).toBeVisible();
  await expect(rand.getByText('Ridicată', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last()).toContainText(nume);
  await expect(input).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
  await expect(salveaza).toBeDisabled();
});
```

#### 🧪 Exemplu E2E 8.2 – A2: conținutul paginii · 🟢 Live

Aici verifici texte, liste, atribute și diferența dintre `textContent` și ce vede utilizatorul. Eticheta de prioritate are `text-transform: uppercase`: în DOM scrie „Medie”, pe ecran apare „MEDIE”.

**📋 Cod 8.09** · 📄 `tests/task-tracker/continut.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('identitatea paginii este cea așteptată', async ({ page }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'QA Task Tracker',
  );
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
  await expect(page.getByText('API Online')).toBeVisible();
});

test('lista inițială are ordinea serverului', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await expect(randuri).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(randuri.getByText('Medie', { exact: true })).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

test('eticheta de prioritate: text vs. afișare', async ({ page }) => {
  const eticheta = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByText('Medie', { exact: true });

  await expect(eticheta).toHaveText('Medie');
  await expect(eticheta).toHaveText('MEDIE', { useInnerText: true });
});

test('linkul Raport ține pasul cu lista', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  await page
    .getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
    .check();
  await expect(raport).toHaveAttribute('href', /total=5&finalizate=1$/);

  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).not.toBeAttached();
  await expect(raport).toHaveAttribute('href', /total=4&finalizate=1$/);
});
```

#### 🧪 Exemplu E2E 8.3 – A3: iframe-ul Ghid rapid și tab-ul Raport · 🟢 Live

Ghidul trăiește într-un alt document. `page.getBy...` nu îl vede; intri în el cu `contentFrame()`. Raportul se deschide într-un tab nou, deci pregătești Promise-ul `popup` înainte de click.

**📋 Cod 8.10** · 📄 `tests/task-tracker/frame-ferestre.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('ghidul din iframe confirmă citirea', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const amInteles = ghid.getByRole('button', { name: 'Am înțeles' });
  const stare = ghid.getByRole('status');

  await expect(ghid.getByRole('heading', { level: 1 })).toHaveText(
    'Ghid rapid',
  );
  await expect(stare).toBeHidden();
  await amInteles.click();
  await expect(stare).toBeVisible();
  await expect(stare).toHaveText('Ghid citit ✓');
  await expect(amInteles).toBeDisabled();
});

test('pagina principală nu vede în iframe', async ({ page }) => {
  const buton = { name: 'Am înțeles' };
  const ghid = page.getByTitle('Ghid rapid').contentFrame();

  await expect(page.getByTitle('Ghid rapid')).toBeVisible();
  await expect(page.getByRole('button', buton)).toHaveCount(0);
  await expect(ghid.getByRole('button', buton)).toHaveCount(1);
});

test('raportul din tab nou arată starea curentă', async ({ page }) => {
  const linkRaport = page.getByRole('link', { name: 'Raport' });
  await page
    .getByRole('checkbox', { name: 'Finalizat: et porro tempora' })
    .check();
  await expect(linkRaport).toHaveAttribute('href', /finalizate=1$/);

  const popupPromise = page.waitForEvent('popup');
  await linkRaport.click();
  const raport = await popupPromise;

  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 1')).toBeVisible();
  await raport.close();
  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

#### 🧪 Exemplu E2E 8.4 – A4: dialoguri native declanșate offline · 🟢 Live

Aplicația are doar două dialoguri native, ambele pentru erori de rețea. Le provoci fără mocking: pui contextul offline după ce lista s-a încărcat. Listenerul `once` se înregistrează înainte de click, salvează mesajul și acceptă alerta. Apoi verifici mesajul cu `expect.poll`, care reîncearcă până când handlerul a rulat.

**📋 Cod 8.11** · 📄 `tests/task-tracker/dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('salvarea offline afișează alerta de rețea', async ({
  page,
  context,
}) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await context.setOffline(true);
  await input.fill('Salvare fără rețea');
  await salveaza.click();

  await expect
    .poll(() => mesaje)
    .toEqual(['alert: Eroare la salvarea pe rețea!']);
  await expect(salveaza).toHaveText('Salvează');
  await expect(input).toHaveValue('Salvare fără rețea');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // TT-61: aici „Salvează” rămâne dezactivat – bug cunoscut (cap. 5)
  await context.setOffline(false);
});

test('ștergerea offline readuce rândul', async ({ page, context }) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    await dialog.accept();
  });
  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis et officia qui' });
  const sterge = rand.getByRole('button', { name: 'Șterge' });

  await context.setOffline(true);
  await sterge.click();

  await expect.poll(() => mesaje).toEqual(['Eroare de rețea la ștergere!']);
  await expect(sterge).toHaveText('Șterge');
  await expect(sterge).toBeEnabled();
  await expect(rand).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
```

::: info De ce nu verificăm TT-61 aici
Bugul TT-61 (butonul rămâne dezactivat după o salvare eșuată) este bugul pe care îl vânezi în capitolul 5. În laborator îl lași doar ca comentariu. Un test care afirmă comportamentul greșit ar transforma bugul în „cerință”.
:::

### 8.4 Suita B – TodoMVC · 📘 Studiu individual

TodoMVC este aplicația demo a echipei Playwright. Listele de pe pagină sunt două: sarcinile și filtrele. Rolul `listitem` le-ar amesteca, de aceea aici folosești `getByTestId('todo-item')`: aplicația oferă atributul, iar alt locator semantic unic nu există.

**📋 Cod 8.12** · 📄 `tests/todomvc/asertari.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const SARCINI = ['Cumpără lapte', 'Scrie raportul', 'Sună la bancă'];

async function adaugaSarcini(page: Page, sarcini: string[]) {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const sarcina of sarcini) {
    await input.fill(sarcina);
    await input.press('Enter');
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await adaugaSarcini(page, SARCINI);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('sarcinile apar în ordinea adăugării', async ({ page }) => {
  await expect(page.getByTestId('todo-title')).toHaveText(SARCINI);
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
});

test('bifarea adaugă clasa completed', async ({ page }) => {
  const rand = page
    .getByTestId('todo-item')
    .filter({ hasText: 'Scrie raportul' });

  await rand.getByRole('checkbox').check();
  await expect(rand).toHaveClass(/completed/);
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');
  await rand.getByRole('checkbox').uncheck();
  await expect(rand).not.toHaveClass(/completed/);
});

test('filtrele schimbă adresa și lista', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Cumpără lapte' })
    .getByRole('checkbox')
    .check();

  await page.getByRole('link', { name: 'Completed', exact: true }).click();
  await expect(page).toHaveURL(/#\/completed$/);
  await expect(page.getByTestId('todo-title')).toHaveText(['Cumpără lapte']);

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(2);

  await page.getByRole('link', { name: 'All', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('Clear completed păstrează doar active', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Sună la bancă' })
    .getByRole('checkbox')
    .check();
  await page.getByRole('button', { name: 'Clear completed' }).click();

  await expect(page.getByTestId('todo-item')).toHaveCount(2);
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Cumpără lapte',
    'Scrie raportul',
  ]);
});
```

`toHaveText([...])` pe o listă verifică simultan numărul de elemente, ordinea și textul fiecăruia. Este cea mai strictă asertare pentru o listă și se reîncearcă până se potrivește tot.

### 8.5 Suita C – UI Testing Playground · 📘 Studiu individual

UI Testing Playground are pagini construite special pentru capcanele de sincronizare. Nu are reclame și rulează pe `http`.

#### 🧪 Exemplu E2E 8.5 – Opt feluri de „ascuns” · 📘 Studiu individual

Click pe „Hide” ascunde celelalte șapte butoane, fiecare altfel. Testul al doilea folosește `expect.soft`: dacă site-ul se schimbă, vezi dintr-o rulare toate diferențele, nu doar prima.

**📋 Cod 8.13** · 📄 `tests/playground/vizibilitate.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const BUTOANE = [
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

test('înainte de Hide toate butoanele se văd', async ({ page }) => {
  for (const nume of BUTOANE) {
    await expect(
      page.getByRole('button', { name: nume, exact: true }),
      `butonul „${nume}” ar trebui să fie vizibil`,
    ).toBeVisible();
  }
});

test('după Hide fiecare buton are starea lui', async ({ page }) => {
  const buton = (name: string) =>
    page.getByRole('button', { name, exact: true, includeHidden: true });
  await buton('Hide').click();

  await expect.soft(buton('Removed')).not.toBeAttached();
  await expect.soft(buton('Zero Width')).toBeHidden();
  await expect.soft(buton('Overlapped')).toBeVisible();
  await expect.soft(buton('Opacity 0')).toBeVisible();
  await expect.soft(buton('Opacity 0')).toHaveCSS('opacity', '0');
  await expect.soft(buton('Visibility Hidden')).toBeHidden();
  await expect.soft(buton('Display None')).toBeHidden();
  await expect.soft(buton('Offscreen')).toBeVisible();
  await expect(buton('Offscreen')).not.toBeInViewport();
});
```

| Buton după „Hide” | Asertarea care trece | Ce îți spune |
|---|---|---|
| Removed | `not.toBeAttached()` | elementul nu mai există în DOM |
| Zero Width | `toBeHidden()` | lățime 0 = cutie goală = ascuns |
| Overlapped | `toBeVisible()` | vizibil, dar un click ar fi interceptat |
| Opacity 0 | `toBeVisible()` + `toHaveCSS` | transparent nu înseamnă ascuns pentru Playwright |
| Visibility Hidden | `toBeHidden()` | nu mai are nici nume accesibil: ai nevoie de `includeHidden` |
| Display None | `toBeHidden()` | nu ocupă loc în pagină |
| Offscreen | `toBeVisible()` + `not.toBeInViewport()` | există și e „vizibil”, dar în afara ecranului |

#### 🧪 Exemplu E2E 8.6 – Bara de progres și `expect.poll` · 📘 Studiu individual

Sarcina clasică: pornești bara, o oprești la 75% și verifici rezultatul. Ai fi tentat să scrii `toHaveAttribute('aria-valuenow', '75', { timeout: 20_000 })`. Riscul: asertarea verifică la intervale tot mai mari (până la o secundă), iar bara poate trece de 75 între două verificări. Atunci testul pică deși aplicația e corectă. Soluția: `expect.poll` cu interval fix de 100 ms și condiția „cel puțin 75”.

**📋 Cod 8.14** · 📄 `tests/playground/progres.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/progressbar');
});

test('bara pornește de la 25%', async ({ page }) => {
  const bara = page.getByRole('progressbar');
  await expect(bara).toHaveAttribute('aria-valuenow', '25');
  await expect(bara).toHaveText('25%');
});

test('oprim bara când atinge 75%', async ({ page }) => {
  test.slow();
  const bara = page.getByRole('progressbar');
  await page.getByRole('button', { name: 'Start', exact: true }).click();

  await expect
    .poll(() => bara.evaluate((el) => Number(el.ariaValueNow)), {
      message: 'bara trebuie să ajungă la 75%',
      intervals: [100],
      timeout: 20_000,
    })
    .toBeGreaterThanOrEqual(75);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();

  await expect(page.getByText(/Result: \d, duration: \d+/)).toBeVisible();
  await expect(bara).toHaveAttribute('aria-valuenow', /^(7[5-9]|8[0-4])$/);
});
```

Fii realist cu rezultatul. Între momentul în care poll-ul vede 75 și click-ul pe Stop trec câteva zeci de milisecunde, iar bara poate urca încă 1–2 puncte. De aceea regex-ul acceptă „Result: 0” până la „Result: 9”, iar valoarea finală între 75 și 84. Un test care cere exact „Result: 0” ar fi instabil.

#### 🧪 Exemplu E2E 8.7 – Două dialoguri la rând și cadre imbricate · 📘 Studiu individual

Pe `/alerts`, butonul „Confirm” deschide un `confirm`, iar după 1 s apare încă un `alert` cu „Yes” sau „No”. `page.once` ar prinde doar primul dialog; pe al doilea l-ar închide Playwright automat. Aici ai nevoie de `page.on`.

**📋 Cod 8.15** · 📄 `tests/playground/alerte-cadre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('pagina /alerts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/alerts');
  });

  test('Confirm acceptat, apoi alerta Yes', async ({ page }) => {
    const mesaje: string[] = [];
    page.on('dialog', async (dialog) => {
      mesaje.push(dialog.message());
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect
      .poll(() => mesaje)
      .toEqual(['Today is Friday.\nDo you agree?', 'Yes']);
  });

  test('Confirm refuzat, apoi alerta No', async ({ page }) => {
    const tipuri: string[] = [];
    const mesaje: string[] = [];
    page.on('dialog', async (dialog) => {
      tipuri.push(dialog.type());
      mesaje.push(dialog.message());
      if (dialog.type() === 'confirm') {
        await dialog.dismiss();
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect.poll(() => tipuri).toEqual(['confirm', 'alert']);
    expect(mesaje).toEqual(['Today is Friday.\nDo you agree?', 'No']);
  });

  test('Prompt cu valoarea noastră', async ({ page }) => {
    const mesaje: string[] = [];
    const implicite: string[] = [];
    page.on('dialog', async (dialog) => {
      mesaje.push(dialog.message());
      if (dialog.type() === 'prompt') {
        implicite.push(dialog.defaultValue());
        await dialog.accept('dogs');
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Prompt', exact: true }).click();

    await expect.poll(() => mesaje).toHaveLength(2);
    expect(mesaje).toEqual([
      `Choose "cats" or 'dogs'.\nEnter your value:`,
      'User value: dogs',
    ]);
    expect(implicite).toEqual(['cats']);
  });
});

test.describe('pagina /frames', () => {
  test('butonul din cadrul interior', async ({ page }) => {
    await page.goto('/frames');
    const exterior = page.getByTitle('Outer Frame').contentFrame();
    const interior = exterior.getByTitle('Inner Frame').contentFrame();

    await expect(exterior.getByText('Outer Frame (Level 1)')).toBeVisible();
    await expect(interior.getByText('Inner Frame (Level 2)')).toBeVisible();
    await interior.getByRole('button', { name: 'Primary' }).click();
    await expect(interior.getByText('Button pressed: Primary')).toBeVisible();
    await expect(exterior.getByText('Button pressed: Primary')).toBeHidden();
  });
});
```

Butoanele din cele două cadre au markup identic. De aceea nu folosești `page.frameLocator()` fără selector: ar găsi butonul „Primary” în ambele cadre și ar arunca eroare de strictețe. Înlănțuirea `getByTitle(...).contentFrame()` spune exact în ce cadru lucrezi.

### 8.6 Suita D – The Internet · 📘 Studiu individual

The Internet este site-ul clasic de exersare. Paginile sunt simple și stabile de ani de zile, dar rulează pe o platformă gratuită: prima cerere poate fi lentă.

#### 🧪 Exemplu E2E 8.8 – alert, confirm și prompt · 📘 Studiu individual

Primul test nu are niciun listener: Playwright închide alerta automat, iar pagina scrie rezultatul. Celelalte trei înregistrează un `once` înainte de click.

**📋 Cod 8.16** · 📄 `tests/the-internet/dialoguri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/javascript_alerts');
});

test('alerta fără listener e închisă automat', async ({ page }) => {
  await page.getByRole('button', { name: 'Click for JS Alert' }).click();
  await expect(
    page.getByText('You successfully clicked an alert'),
  ).toBeVisible();
});

test('Confirm acceptat afișează Ok', async ({ page }) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

  await expect(page.getByText('You clicked: Ok')).toBeVisible();
  expect(mesaje).toEqual(['confirm: I am a JS Confirm']);
});

test('Confirm refuzat afișează Cancel', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.getByText('You clicked: Cancel')).toBeVisible();
});

test('Prompt primește textul nostru', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.accept('QualiAdept S12');
  });
  await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
  await expect(page.getByText('You entered: QualiAdept S12')).toBeVisible();
});
```

Ordinea contează: întâi apare textul în pagină (asertare web-first), abia apoi verifici array-ul cu `expect` simplu. Când textul e vizibil, handlerul a rulat sigur.

#### 🧪 Exemplu E2E 8.9 – fereastră nouă și frameset · 📘 Studiu individual

**📋 Cod 8.17** · 📄 `tests/the-internet/ferestre-cadre.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('linkul Click Here deschide New Window', async ({ page }) => {
  await page.goto('/windows');
  await expect(
    page.getByRole('heading', { name: 'Opening a new window' }),
  ).toBeVisible();

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const fereastra = await popupPromise;
  await fereastra.waitForLoadState();

  await expect(fereastra).toHaveURL(/\/windows\/new$/);
  await expect(fereastra).toHaveTitle('New Window');
  await expect(
    fereastra.getByRole('heading', { name: 'New Window' }),
  ).toBeVisible();
  await fereastra.close();
  expect(page.context().pages()).toHaveLength(1);
});

test('cadrele imbricate se citesc pe nume', async ({ page }) => {
  await page.goto('/nested_frames');

  const mijloc = page.frame({ name: 'frame-middle' });
  if (!mijloc) throw new Error('Cadrul frame-middle lipsește');
  await expect(mijloc.getByText('MIDDLE', { exact: true })).toBeVisible();

  const jos = page.frame({ name: 'frame-bottom' });
  if (!jos) throw new Error('Cadrul frame-bottom lipsește');
  await expect(jos.getByText('BOTTOM', { exact: true })).toBeVisible();
});
```

`page.frame({ name })` nu așteaptă: întoarce cadrul sau `null` imediat. Funcționează aici pentru că `goto` așteaptă evenimentul `load`, iar la un frameset acesta include cadrele. Verificarea `if (!mijloc)` dă un mesaj clar și îi spune lui TypeScript că, mai jos, cadrul există.

#### Proiectul la cerere: assertion-lab

Acest fișier conține intenționat stilul pe care l-ai eliminat în S12. Îl rulezi doar cu `npm run test:lab` și îl citești ca pe un dosar de bug-uri.

**📋 Cod 8.18** · 📄 `tests/assertion-lab/01-fotografie-gresit.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

// ATENȚIE: fișier de anti-pattern-uri. Nu copia acest stil în suite.

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
});

test('fotografia count() făcută prea devreme', async ({ page }) => {
  await page.goto('/');
  // ❌ count() citește o singură dată, înainte să vină GET-ul
  const numar = await page.getByRole('listitem').count();
  expect(numar).toBe(5); // pică intenționat: de regulă numar este 0
});

test('isVisible trece doar datorită așteptării', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // ❌ trece numai pentru că linia de mai sus a așteptat deja
  expect(await page.getByText('delectus aut autem').isVisible()).toBe(true);
  expect(await page.getByText('API Online').isVisible()).toBe(true);
});

test('varianta web-first a aceleiași verificări', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByText('delectus aut autem')).toBeVisible();
});
```

**📋 Cod 8.19** · 📄 `Mesajul de eroare – assertion-lab`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 5
Received: 0
```

**De ce pică primul test.** `goto` se termină la evenimentul `load`. Cererea GET către `jsonplaceholder` pornește din script și, de regulă, nu s-a întors încă. `count()` face o singură fotografie a DOM-ului și vede 0 rânduri. `toBe(5)` compară o valoare fixă, deci nu are ce reîncerca. Pe o rețea foarte rapidă testul poate trece ocazional, iar asta e mai rău: devine instabil. Al doilea test trece, dar nu verifică nimic în plus față de `toHaveCount(5)`. Mută-l după un click și va începe să pice. Al treilea test e forma corectă.

### 8.7 Rularea și interpretarea rezultatelor

| Comandă | Ce rulează | Execuții așteptate |
|---|---|---|
| `npm test` | toate proiectele implicite (fără `assertion-lab` și `tema`) | 128 trec |
| `npm run test:tracker` | Suita A pe Chromium, Firefox, WebKit | 39 (13 teste × 3) |
| `npm run test:exemple` | exemplele din capitolele 2–7 | 68 trec |
| `npm run test:todomvc` | Suita B | 5 trec |
| `npm run test:playground` | Suita C | 9 trec |
| `npm run test:internet` | Suita D | 7 trec |
| `npm run test:lab` | anti-pattern-urile | 3 rulate, 1 pică intenționat |
| `npm run check:hygiene` | Zero Non-Retrying Assertions & Clean Code pe `tests/` (fără `assertion-lab` și `tema`) | 0 probleme |

Pentru un singur fișier, numești proiectul și calea:

**📋 Cod 8.20** · 📄 `Terminal`

```bash
npx playwright test --project=playground tests/playground/progres.spec.ts
npx playwright test --project=task-tracker-webkit --headed
npm run report
```

| Simptom | Cauză probabilă | Ce faci |
|---|---|---|
| Popup nedetectat: `waitForEvent('popup')` expiră | Promise-ul a fost creat după click sau ai pus `await` în fața lui | creează Promise-ul fără `await` înainte de click și fă `await` după click |
| Dialog care blochează: testul stă până la timeout | listener înregistrat, dar nu apelează `accept()` sau `dismiss()` | fiecare ramură a handlerului închide dialogul; pentru mai multe dialoguri, `page.on` |
| Frame negăsit: `page.frame()` întoarce `null` sau locatorul nu găsește nimic | ai căutat cu `page.getBy...` în loc de cadru sau numele cadrului e altul | intră cu `getByTitle(...).contentFrame()`; verifică numele în DevTools |
| Site public schimbat: pică doar suitele B, C sau D | site-ul și-a schimbat textele, structura sau e indisponibil | deschide pagina manual, compară cu trace-ul; nu modifica Suita A |
| Offline care rămâne activ: testele următoare nu încarcă lista | testul a picat înainte de `setOffline(false)` | contextul e nou la fiecare test, deci pică doar testul curent; dacă refolosești contextul, mută `setOffline(false)` în `afterEach` |

::: info Site-urile publice și CI
TodoMVC, UI Testing Playground și The Internet nu sunt ale noastre. Se pot schimba, pot fi lente sau indisponibile fără avertisment. Testele de pe ele sunt pentru învățare și nu intră în CI-ul echipei. În pipeline rulezi `npm run test:tracker` și `npm run test:exemple`.
:::

### 8.8 💡 Știați că...?

::: tip 💡 Știați că...?
- Dacă nu înregistrezi niciun listener pentru `dialog`, Playwright închide automat dialogul cu `dismiss()`. Exact asta face primul test din Suita D.
- `toHaveText` compară implicit `textContent`. Cu opțiunea `useInnerText: true` compară textul afișat, inclusiv efectul `text-transform`.
- `expect.poll` verifică implicit la intervalele 100, 250, 500 și 1000 ms. Opțiunea `intervals` le înlocuiește.
- `page.frame({ name })` nu așteaptă cadrul: întoarce imediat `null` dacă nu există. Locatorii obținuți cu `contentFrame()` așteaptă.
- Playwright 1.65 activează `useDefineForClassFields`: un câmp de clasă care citește `this.page` din constructor pică. Vei întâlni asta în S13, la Page Object Model.
:::

### 8.9 📖 Poveste Aplicată: „Vineri, 17:40, pipeline roșu”

::: info Vineri, 17:40, pipeline roșu
Echipa lui Andrei pusese în CI tot ce avea: testele aplicației și câteva teste pe un site public de exersare, „ca exemplu”. Într-o vineri, release-ul a fost blocat. Pica un test de dialoguri pe site-ul public, care primea timeout. Aplicația echipei era în regulă. Site-ul public era pur și simplu indisponibil.

Au pierdut o oră până să înțeleagă. A doua zi au separat proiectele: aplicația în CI, site-urile publice într-un proiect de învățare rulat manual. Raportul de pipeline a devenit din nou o informație despre produs, nu despre internet.

Lecția: un test roșu trebuie să spună ceva despre aplicația ta. Dacă poate pica din motive pe care nu le controlezi, nu are ce căuta într-o poartă de release.
:::

### 8.10 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info Butonul „Opacity 0” trece `toBeVisible()`. Este un bug în Playwright?
Pe UI Testing Playground, după click pe „Hide”, butonul „Opacity 0” devine transparent, dar `toBeVisible()` trece. Colegul tău spune că Playwright greșește. Ce îi răspunzi și cum ai testa corect?
:::

**Răspunsul tău de inginer:** *„Nu e un bug. Pentru Playwright, un element este vizibil dacă are o cutie nevidă și nu are `visibility: hidden`. Opacitatea nu intră în definiție, pentru că un element transparent poate primi click. Dacă cerința este ca utilizatorul să nu-l vadă, o verific explicit cu `toHaveCSS('opacity', '0')`. La fel, Overlapped e vizibil, dar acoperit, iar Offscreen e vizibil, dar în afara ecranului, unde folosesc `not.toBeInViewport()`. Aleg asertarea după ce vrea să garanteze cerința, nu după numele butonului.”*

### 8.11 🤖 Mentalitatea de Inginer în Era AI: testul care „merge la mine”

::: info Testul care „merge la mine”
**Capcana:** Ceri unui asistent AI „un test care oprește bara la 75%”. Primești un `while` cu `await bara.getAttribute(...)` și `waitForTimeout(100)`, apoi `expect(await page.textContent(...)).toBe('Result: 0, ...')`. Pe laptopul tău trece. În CI, pe o mașină mai lentă, pică o dată din cinci.

**Cum gândește un inginer QA:** Înlocuiește bucla cu `expect.poll` și un interval explicit. Înlocuiește valoarea exactă cu o toleranță justificată, pentru că oprirea are o latență reală. Rulează testul de 20 de ori cu `--repeat-each=20` înainte să-l accepte.

**Valoarea ta pe piață:** AI-ul scrie rapid cod care trece o dată. Tu știi ce înseamnă un test care trece de fiecare dată și poți explica de ce.
:::

### 8.12 ✍️ Exerciții de fixare pentru laborator

::: tip ✍️ Exercițiu de fixare 8.1 · 📘 Studiu individual
Pe Playground `/alerts`, butonul „Prompt” refuzat produce după 1 s alerta „User value: no answer”. Adaugă un test în `tests/playground/alerte-cadre.spec.ts` care face `dismiss()` pe prompt și verifică ambele mesaje.
:::

**🗝️ Rezolvare 8.1** *(încearcă singur înainte să citești)*

Testul se adaugă la finalul fișierului, în afara blocurilor `describe`, deci face singur `goto`.

**📋 Cod 8.21** · 📄 `tests/playground/alerte-cadre.spec.ts (test nou)`

```ts
test('Prompt refuzat dă no answer', async ({ page }) => {
  await page.goto('/alerts');
  const mesaje: string[] = [];
  page.on('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    if (dialog.type() === 'prompt') {
      await dialog.dismiss();
    } else {
      await dialog.accept();
    }
  });
  await page.getByRole('button', { name: 'Prompt', exact: true }).click();

  await expect.poll(() => mesaje).toHaveLength(2);
  expect(mesaje[1]).toBe('User value: no answer');
});
```

Rulezi cu `npx playwright test --project=playground tests/playground/alerte-cadre.spec.ts`. Rezultat așteptat: 5 teste trec.

::: tip ✍️ Exercițiu de fixare 8.2 · 📘 Studiu individual
În TodoMVC, bifează două dintre cele trei sarcini și verifică contorul la singular („1 item left”), apoi lista din filtrul „Active”.
:::

**🗝️ Rezolvare 8.2** *(încearcă singur înainte să citești)*

**📋 Cod 8.22** · 📄 `tests/todomvc/asertari.spec.ts (test nou)`

```ts
test('contorul trece la singular', async ({ page }) => {
  const elemente = page.getByTestId('todo-item');
  for (const sarcina of ['Cumpără lapte', 'Sună la bancă']) {
    await elemente
      .filter({ hasText: sarcina })
      .getByRole('checkbox')
      .check();
  }
  await expect(page.getByTestId('todo-count')).toHaveText('1 item left');

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Scrie raportul',
  ]);
});
```

Comanda: `npm run test:todomvc`. Toate testele din Suita B trec.

::: tip ✍️ Exercițiu de fixare 8.3 · 📘 Studiu individual
Pe The Internet `/nested_frames`, citește „LEFT” și „RIGHT” cu `frameLocator`, înlănțuit: `frame-top`, apoi cadrul copil. Explică de ce aici selectorul de atribut este acceptat.
:::

**🗝️ Rezolvare 8.3** *(încearcă singur înainte să citești)*

Cadrele dintr-un frameset nu au un rol accesibil util și nici titlu. Numele cadrului este singurul identificator stabil, deci selectorul `frame[name="..."]` este excepția documentată.

**📋 Cod 8.23** · 📄 `tests/the-internet/ferestre-cadre.spec.ts (test nou)`

```ts
test('frameLocator înlănțuit citește LEFT și RIGHT', async ({ page }) => {
  await page.goto('/nested_frames');
  const sus = page.frameLocator('frame[name="frame-top"]');
  const stanga = sus.frameLocator('frame[name="frame-left"]');
  const dreapta = sus.frameLocator('frame[name="frame-right"]');

  await expect(stanga.getByText('LEFT', { exact: true })).toBeVisible();
  await expect(dreapta.getByText('RIGHT', { exact: true })).toBeVisible();
});
```

Spre deosebire de `page.frame()`, `frameLocator` așteaptă cadrul, deci nu ai nevoie de verificarea pe `null`.

::: tip ✍️ Exercițiu de fixare 8.4 · 🟢 Live
În Task Tracker, verifică cele două paragrafe ale ghidului din iframe: primul începe cu „Scrie numele scenariului”, al doilea cu „Butonul Raport deschide”. Folosește un singur locator de cadru.
:::

**🗝️ Rezolvare 8.4** *(încearcă singur înainte să citești)*

**📋 Cod 8.24** · 📄 `tests/task-tracker/frame-ferestre.spec.ts (test nou)`

```ts
test('ghidul are cele două paragrafe', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();

  await expect(ghid.getByText(/^Scrie numele scenariului/)).toBeVisible();
  await expect(ghid.getByText(/^Butonul Raport deschide/)).toBeVisible();
});
```

Comanda: `npm run test:tracker`. Testul nou rulează pe toate cele trei browsere.

::: tip ✍️ Exercițiu de fixare 8.5 · 📘 Studiu individual
Rescrie testul „fotografia count() făcută prea devreme” din `assertion-lab` astfel încât să treacă de fiecare dată. Explică în două fraze ce s-a schimbat.
:::

**🗝️ Rezolvare 8.5** *(încearcă singur înainte să citești)*

**📋 Cod 8.25** · 📄 `✅ Varianta corectă`

```ts
test('lista are cinci rânduri după încărcare', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});
```

`toHaveCount` primește locatorul, nu un număr deja citit. Playwright recitește lista până la 5 secunde (`expect.timeout`) și trece în momentul în care sosesc cele 5 rânduri. Valoarea nu mai e „fotografiată” prea devreme, deci rezultatul nu mai depinde de viteza rețelei.

