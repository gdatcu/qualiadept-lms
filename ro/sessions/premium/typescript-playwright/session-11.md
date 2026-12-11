# Sesiunea 11: Filosofia Localizatorilor (Locators)

*Modulul 5 – Strategii de Localizare și Asertări · getByRole, getByLabel, getByText, getByTestId · modul strict, chaining și filter · auto-waiting · Zero Fragile Selectors Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-11.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://youtube.com/live/D5U-6XRXBfs" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Vezi înregistrarea pe YouTube</a>
</div>

::: info 🎥 Înregistrarea Sesiunii Live
Mai jos regăsești înregistrarea video completă a sesiunii live. Poți urmări explicațiile pas cu pas, demonstrațiile practice și exercițiile de live coding direct din browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/D5U-6XRXBfs" 
    title="Sesiunea 11: Filosofia Localizatorilor (Locators) - Înregistrare Live" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 Prezentare PowerPoint
Mai jos regăsești prezentarea PowerPoint interactivă aferentă acestei sesiuni. Poți parcurge slide-urile direct din browser sau poți descărca suportul de curs în format PDF folosind butonul de mai sus.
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

::: info 🗓️ Cum citești etichetele 🟢 Live și 📘 Studiu individual
Sesiunea live durează 2 ore și 30 de minute, iar materialul conține mai mult decât putem parcurge împreună. Exemplele și exercițiile marcate **🟢 Live** le facem în sesiune. Cele marcate **📘 Studiu individual** le parcurgi acasă, în ritmul tău; au rezolvare completă imediat după enunț, la fel ca celelalte.
:::

**🗓️ Agenda sesiunii live (150 de minute)**

| Interval | Ce facem | Unde găsești în material |
|---|---|---|
| 0:00–0:10 | Podul S10 → S11: locatorii fragili din suita M10, ce este un Locator | 1.1–1.2 |
| 0:10–0:30 | Modul strict și scara priorităților | 1.3–1.4 |
| 0:30–1:00 | `getByRole`: roluri implicite, `name`, `exact`, opțiunile de stare | 2.1–2.3 |
| 1:00–1:20 | `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId` | 3.1–3.4 |
| 1:20–1:30 | Pauză | – |
| 1:30–1:55 | Chaining și `filter({ hasText, has })`, liste | 4.1–4.2, 4.6 |
| 1:55–2:15 | Refactorizarea suitei M10 și Zero Fragile Selectors Policy | 5.2–5.3, 5.6 |
| 2:15–2:30 | Prezentarea temei (Modulul 11, evaluare în două etape) și întrebări | 6 |

---

## Capitolul 1: Filosofia locatorilor – de la „unde e în cod” la „ce vede utilizatorul”

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici de ce locatorii din suita M10 (clase CSS, ID-uri numerice în `data-testid`) sunt fragili.
- Descrii ce este un `Locator`: o rețetă leneșă, reevaluată la fiecare folosire, nu un element salvat.
- Citești și repari o eroare *strict mode violation*.
- Aplici scara priorităților: rol → etichetă → placeholder → text → test id → CSS/XPath.
- Legi locatorii de auto-waiting: de ce un locator bun face inutilă orice așteptare fixă.
:::

### 1.1 Podul S10 → S11: suita M10 privită cu ochi critici

În Sesiunea 10 am scris de mână prima suită E2E: creare cu prioritate, finalizare cu checkbox, ștergere. Suita trece, dar uită-te la locatorii ei. Majoritatea descriu **cum este construită pagina** (o clasă CSS, un ID numeric), nu **ce vede utilizatorul**.

![Figura 1.1 – Podul dintre Sesiunea 10 (locatori legați de implementare) și Sesiunea 11 (locatori legați de comportament)](/images/sessions/premium/session-11/01_pod_s10_s11.png)

*Figura 1.1 – Podul dintre Sesiunea 10 (locatori legați de implementare) și Sesiunea 11 (locatori legați de comportament)*

#### ❌ Așa NU (locatori legați de implementare)

**📋 Cod 1.01** · 📄 `❌ Fragment din suita M10: ce se strică la primul redesign`

```ts
const randuri = page.getByTestId('task-list').locator('.task-item');
await page.getByTestId('checkbox-task-1').check();
await page.getByTestId('delete-btn-1').click();
// 1. Echipa de Frontend redenumește .task-item în .row  → testul pică.
// 2. Un task creat în test are delete-btn-1764432000123 (Date.now())
//    → nu poți scrie testid-ul în cod dinainte.
// 3. delete-btn-1 nu spune ce task șterge; în raport vezi doar un număr.
```

#### ✅ Așa DA (locatori legați de ce vede utilizatorul)

**📋 Cod 1.02** · 📄 `✅ Același flux, cu locatori orientați spre utilizator`

```ts
const randuri = page.getByRole('listitem');
const rand = randuri.filter({ hasText: 'delectus aut autem' });
await rand.getByRole('checkbox').check();
await rand.getByRole('button', { name: 'Șterge' }).click();
// Rezistă la redenumirea claselor și la ID-uri generate.
// Se citește ca un caz de test: „rândul «delectus…», butonul Șterge”.
```

| Subiect | Unde am rămas în S10 | Ce adăugăm în S11 |
|---|---|---|
| Locatori | `getByTestId`, `.locator('.task-item')` | `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText` |
| Rânduri din listă | ID-ul numeric (`delete-btn-1`) | `filter({ hasText })`, `filter({ has })`, chaining |
| Erori de locator | „timeout”, fără explicație | *strict mode violation*, citită pas cu pas |
| Unelte | Inspector, Pick Locator | `ariaSnapshot()`, arborele de accesibilitate |
| Politica echipei | Inspector Hygiene Policy | **Zero Fragile Selectors & Clean Code Policy** |
| Evaluarea temei | STATIC (regex) | **două etape**: Stage 1 static + Stage 2 execuție reală în Chromium |

### 1.2 Ce este un Locator: o rețetă, nu un element

Primele unelte de automatizare (Selenium WebDriver, din 2004–2011) lucrau cu **referințe la elemente**: cauți elementul o dată, îl salvezi într-o variabilă și îl folosești mai târziu. Dacă între timp JavaScript-ul aplicației redesenează lista, referința devine „moartă” și primești celebra eroare *StaleElementReferenceException*.

Playwright a ales alt model. Un `Locator` este o **descriere** a elementului („butonul cu numele Salvează”). Elementul real este căutat abia în momentul acțiunii sau al asertării, și este căutat **din nou de fiecare dată**. Metodele `getBy*` pe care le folosim azi au apărut în Playwright 1.27 (2022), iar documentația oficială le recomandă ca prima alegere.

| Aspect | Referință la element (Selenium, `ElementHandle`) | `Locator` (Playwright) |
|---|---|---|
| Când se caută elementul | o singură dată, la creare | la fiecare acțiune sau asertare |
| După ce DOM-ul se schimbă | referința devine „stale” | rețeta găsește noul element |
| Așteptare | manuală (`WebDriverWait`) | auto-waiting inclus |
| Poate fi creat înainte de `goto` | nu | da |

#### 🧪 Exemplu E2E 1.2 – Aceeași rețetă, rezultate diferite · 🟢 Live

**📋 Cod 1.03** · 📄 `tests/s11/01-locator-reteta.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
});

test('un locator este reevaluat la fiecare folosire', async ({ page }) => {
  // Rețeta există înainte ca pagina să fie încărcată: nu se caută nimic încă
  const randuri = page.getByRole('listitem');
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', { name: 'Salvează' });

  await page.goto('/');
  await expect(randuri).toHaveCount(5);   // prima căutare, cu reîncercare

  await input.fill('Rând adăugat de test');
  await salveaza.click();
  await expect(randuri).toHaveCount(6);   // aceeași rețetă, DOM nou

  await page.reload();
  await expect(randuri).toHaveCount(5);   // date proaspete de la server
});
```

::: info 🔍 De ce un handler pe `getByRole` pentru pop-up?
Din S9 am închis pop-up-ul Chaos cu `getByTestId('close-promo-btn')`. Funcționează în continuare. Din această sesiune îl găsim după **ce vede utilizatorul**: butonul cu textul „Nu, mulțumesc”. Ambele variante sunt acceptate și în tema M11.
:::

::: tip ✍️ Exercițiu de fixare 1.2 · 🟢 Live
- De ce lista revine la 5 rânduri după `reload()`? (Indiciu: unde „trăiește” task-ul adăugat?)
- Adaugă la finalul testului: șterge rândul „Rând adăugat de test” înainte de reload și verifică 5 rânduri. Folosește tot variabila `randuri`.
:::

**🗝️ Rezolvare 1.2** *(încearcă singur înainte să citești)*

Datele vin de la API-ul public jsonplaceholder, care răspunde la POST, dar **nu salvează** nimic. Task-ul adăugat există doar în DOM-ul din browserul tău; la reload, aplicația face din nou GET și primește aceleași 5 task-uri.

**📋 Cod 1.04** · 📄 `tests/s11/01-locator-reteta.spec.ts (test nou)`

```ts
test('rândul adăugat dispare după ștergere', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await page.goto('/');
  await expect(randuri).toHaveCount(5);

  await page.getByPlaceholder('ex: Testare validare login...').fill('De șters');
  await page.getByRole('button', { name: 'Salvează' }).click();
  await expect(randuri).toHaveCount(6);

  const randNou = randuri.filter({ hasText: 'De șters' });
  await randNou.getByRole('button', { name: 'Șterge' }).click();
  await expect(randuri).toHaveCount(5);
});
```

### 1.3 Modul strict: un singur element, altfel eroare

O acțiune (`click`, `fill`, `check`) sau o asertare de stare (`toBeVisible`, `toBeChecked`) are nevoie de **exact un element**. Dacă locatorul găsește mai multe, Playwright nu ghicește pe care l-ai vrut: oprește testul cu eroarea **strict mode violation**. Decizia este intenționată. În Selenium, `findElement` returnează tăcut primul element găsit, iar testul poate da click pe alt rând decât credeai, fără să pice.

![Figura 1.2 – Ce se întâmplă cu 0, 1 sau N potriviri](/images/sessions/premium/session-11/03_strict_mode.png)

*Figura 1.2 – Ce se întâmplă cu 0, 1 sau N potriviri*

**📋 Cod 1.05** · 📄 `Mesajul de eroare (fragment, rularea pe Chromium)`

```text
Error: locator.click: Error: strict mode violation:
getByRole('button', { name: 'Șterge' }) resolved to 5 elements:
    1) <button class="btn-delete" data-testid="delete-btn-1">Șterge</button>
       aka getByTestId('delete-btn-1')
    2) <button class="btn-delete" data-testid="delete-btn-2">Șterge</button>
       aka getByTestId('delete-btn-2')
    ...
```

Citește mesajul de sus în jos: **acțiunea** (`locator.click`), **locatorul** exact și **câte elemente** a găsit. Lista de candidați îți dă și o sugestie (`aka …`) pentru fiecare. Corect este să **restrângi** locatorul la rândul dorit, nu să alegi „primul”.

| Metodă | Este strictă? |
|---|---|
| `click`, `fill`, `check`, `selectOption`, `press` | da: cer exact 1 element |
| `toBeVisible`, `toBeChecked`, `toHaveText('…')`, `toHaveValue` | da |
| `toHaveCount(n)`, `toHaveText([…])`, `count()`, `all()` | nu: lucrează cu toată mulțimea |

#### 🧪 Exemplu E2E 1.3 – De la 5 butoane la unul singur · 🟢 Live

**📋 Cod 1.06** · 📄 `tests/s11/01-strict-mode.spec.ts`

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

test('un locator ambiguu găsește toate butoanele Șterge', async ({ page }) => {
  const toateButoanele = page.getByRole('button', { name: 'Șterge' });
  await expect(toateButoanele).toHaveCount(5); // toHaveCount nu e strict
});

test('restrâng locatorul la rândul dorit și apoi acționez', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

Varianta care pică intenționat (`click()` direct pe cele 5 butoane) este în laborator, în `tests/locator-lab/01-strict-gresit.spec.ts`. Rulează-o cu `npx playwright test --project=locator-lab` ca să vezi mesajul complet.

::: tip ✍️ Exercițiu de fixare 1.3 · 🟢 Live
- Câte elemente găsește `page.getByRole('listitem').filter({ hasText: 'et' })`? De ce?
- Scrie un locator unic pentru rândul „et porro tempora”, fără ID și fără poziție.
:::

**🗝️ Rezolvare 1.3** *(încearcă singur înainte să citești)*

`hasText` caută un **subșir** în tot textul rândului (titlu, eticheta de prioritate, textul butonului), fără să țină cont de majuscule. „et” apare în trei titluri: „quis ut nam facilis **et** officia qui”, „**et** porro tempora” și „laboriosam mollitia **et** enim…”. Rezultatul: 3 rânduri. Un fragment mai lung și specific face locatorul unic.

**📋 Cod 1.07** · 📄 `tests/s11/01-strict-mode.spec.ts (test nou)`

```ts
test('un fragment specific de text face filtrul unic', async ({ page }) => {
  const preaGeneral = page.getByRole('listitem').filter({ hasText: 'et' });
  await expect(preaGeneral).toHaveCount(3);

  const unic = page.getByRole('listitem').filter({ hasText: 'et porro' });
  await expect(unic).toHaveCount(1);
  await expect(unic).toBeVisible();
});
```

### 1.4 Scara priorităților: cum alegi locatorul

Documentația Playwright recomandă locatori bazați pe **atributele pe care le percepe utilizatorul** și pe **contracte explicite** (test id-uri). Ideea vine din filozofia bibliotecii Testing Library: *„cu cât testele seamănă mai mult cu felul în care este folosită aplicația, cu atât îți dau mai multă încredere”*. Am transformat-o într-o scară de șase trepte.

![Figura 1.3 – Scara priorităților pentru locatori](/images/sessions/premium/session-11/02_scara_locatori.png)

*Figura 1.3 – Scara priorităților pentru locatori*

| Treaptă | Când o folosești | Exemplu în Task Tracker |
|---|---|---|
| 1. `getByRole` | Butoane, câmpuri, checkbox-uri, titluri, liste | `getByRole('button', { name: 'Salvează' })` |
| 2. `getByLabel` | Câmpuri cu `<label>` sau `aria-label` | `getByLabel('Prioritate')` |
| 3. `getByPlaceholder` | Câmpuri fără etichetă, cu placeholder | `getByPlaceholder('ex: Testare validare login...')` |
| 4. `getByText` / `getByAltText` / `getByTitle` | Text static, imagini, tooltip-uri | `getByText('API Online')` |
| 5. `getByTestId` | Elemente fără rol sau text stabil; contract cu echipa | `getByTestId('loading-spinner')` |
| 6. CSS / XPath | Cod moștenit, widget-uri externe fără semantică | `locator('css=…')` – evită |

::: warning ⚠️ Treapta 5 nu este o greșeală
`getByTestId` rămâne un locator bun: stabil, explicit, independent de text. Devine fragil doar când **conține date** (un ID numeric generat, ca `delete-btn-${Date.now()}`). Regula noastră: rol și text pentru ce vede utilizatorul, test id pentru ce nu are semantică (spinner-ul, containere).
:::

#### 🧪 Exemplu E2E 1.4 – Același câmp, trei trepte · 🟢 Live

**📋 Cod 1.08** · 📄 `tests/s11/01-scara.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('trei locatori diferiți indică același select', async ({ page }) => {
  const prinTestId = page.getByTestId('select-task-priority');
  const prinEticheta = page.getByLabel('Prioritate', { exact: true });
  const prinRol = page.getByRole('combobox', { name: 'Prioritate' });

  await prinRol.selectOption('high');
  await expect(prinTestId).toHaveValue('high');
  await expect(prinEticheta).toHaveValue('high');
});
```

::: tip ✍️ Exercițiu de fixare 1.4 · 🟢 Live
Pentru fiecare element, alege treapta cea mai de sus care funcționează în Task Tracker v1.1: titlul „QA Task Tracker”, câmpul pentru numele task-ului, spinner-ul „Se încarcă datele…”, checkbox-ul primului task, mesajul de eroare.
:::

**🗝️ Rezolvare 1.4** *(încearcă singur înainte să citești)*

| Element | Locatorul recomandat și de ce |
|---|---|
| Titlul aplicației | `getByRole('heading', { name: 'QA Task Tracker', level: 1 })` – `<h1>` are rolul `heading` |
| Câmpul pentru nume | `getByPlaceholder('ex: Testare validare login...')` – nu are `<label>`, deci treapta 2 nu funcționează |
| Spinner-ul | `getByTestId('loading-spinner')` – este un `<div>` fără rol |
| Checkbox-ul primului task | `getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })` – are `aria-label` |
| Mesajul de eroare | `getByText('Numele task-ului nu poate fi gol!')` – un `<small>` fără rol, cu text stabil |

### 1.5 Locatorii și auto-waiting-ul 📘 Studiu individual

Locatorul și auto-waiting-ul lucrează împreună. Când scrii `await rand.getByRole('checkbox').check()`, Playwright: (1) caută elementul după rețetă, (2) verifică modul strict, (3) așteaptă să fie vizibil, stabil, activ și să primească evenimente (actionability, S10 3.1), (4) acționează. Dacă elementul nu există încă, reia de la pasul 1 până la `actionTimeout`.

De aceea poți scrie locatorul unui rând **înainte** ca rândul să existe. Nu ai nevoie de `waitForTimeout` și nici de `waitForSelector`.

#### 🧪 Exemplu E2E 1.5 – Locatorul unui rând care încă nu există · 📘 Studiu individual

**📋 Cod 1.09** · 📄 `tests/s11/01-auto-waiting.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('scriu locatorul rândului înainte să-l creez', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');

  const randViitor = page.getByRole('listitem')
    .filter({ hasText: 'Creat după POST' });
  await expect(randViitor).toHaveCount(0);

  await page.getByPlaceholder('ex: Testare validare login...')
    .fill('Creat după POST');
  await page.getByRole('button', { name: 'Salvează' }).click();

  // Asertarea reîncearcă până când răspunsul POST desenează rândul
  await expect(randViitor).toBeVisible();
  await expect(randViitor.getByText('Medie')).toBeVisible();
});
```

::: tip ✍️ Exercițiu de fixare 1.5 · 📘 Studiu individual
Setează temporar în config `expect: { timeout: 100 }` și rulează testul. Ce asertare pică și de ce? Revino apoi la valoarea implicită.
:::

**🗝️ Rezolvare 1.5** *(încearcă singur înainte să citești)*

Pică `await expect(randViitor).toBeVisible()`: rândul apare abia după răspunsul serverului la POST, de obicei în câteva sute de milisecunde. Cu un buget de 100 ms, asertarea nu mai apucă să-l vadă. Locatorul este corect, doar timpul de reîncercare este prea mic. Revino la `expect: { timeout: 5_000 }` din config-ul S9.

### 1.6 💡 Știați că...?

::: tip 💡 Știați că…
- **Modul strict este activ implicit pentru toți locatorii.** În Selenium, `findElement` întoarce tăcut primul element găsit; Playwright preferă o eroare clară unui click pe elementul greșit.
- **Ordinea din Testing Library** (`getByRole`, `getByLabelText`, `getByPlaceholderText`, `getByText`, …, `getByTestId` la final) este aproape identică cu scara noastră. Ideea a trecut din testarea componentelor în testarea E2E.
- **Diacriticele contează.** „Șterge” din aplicație folosește litera Ș cu virgulă (U+0218). Dacă tastatura ta scrie Ş cu sedilă (U+015E), `getByRole('button', { name: 'Şterge' })` nu găsește nimic. Copiază textul din aplicație sau din material.
- **Locatorii nu costă nimic până îi folosești.** Poți defini 20 de locatori la începutul unui test (sau ca proprietăți ale unei clase, în S13): nu se face nicio căutare în pagină până la prima acțiune.
:::

### 1.7 📖 Poveste Aplicată: „Curierul și adresa”

::: info 📖 Un curier care caută „a treia ușă din stânga” vs. unul care caută „Familia Popescu”
Primul curier are instrucțiuni de tip XPath: „etajul 2, a treia ușă din stânga”. Funcționează până când blocul este renovat și se adaugă o ușă. Atunci lasă coletul vecinului, fără să-și dea seama.
Al doilea curier caută **numele de pe ușă**. Renovarea nu îl încurcă. Dacă găsește două uși cu „Popescu”, nu lasă coletul la întâmplare: te sună (strict mode) și îți cere un detaliu în plus, „Popescu, apartamentul cu bicicleta pe balcon” (`filter`).
Locatorii orientați spre utilizator sunt al doilea curier.
:::

### 1.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Ce este strict mode în Playwright și cum rezolvi o eroare «strict mode violation»? Ar fi .first() o soluție bună?”
:::

**Răspunsul tău de inginer:** *„Strict mode înseamnă că o acțiune sau o asertare de stare are nevoie de exact un element. Dacă locatorul găsește mai multe, Playwright oprește testul în loc să aleagă unul la întâmplare. Citesc mesajul: îmi arată locatorul și lista candidaților. Apoi restrâng locatorul după ce diferențiază elementul pentru utilizator: îl caut în interiorul rândului corect cu `filter({ hasText })`, adaug `exact: true` sau un rol mai precis. `.first()` doar ascunde problema: testul trece azi, dar dacă ordinea se schimbă, acționează pe alt element. Îl folosesc numai când poziția face parte din cerință, de exemplu «ultimul task adăugat apare la final».”*

### 1.9 🤖 Mentalitatea de Inginer în Era AI: locatorii „care merg”

::: warning 🛡️ QA vs. AI: primul locator care trece nu este neapărat cel bun
**Capcana:** Asistenții AI generează des locatori care trec la prima rulare: `page.locator('div:nth-child(3) > button')`, `page.locator('.btn-delete').first()` sau XPath-uri lungi, copiate din DevTools. Testul e verde, iar problema apare abia la primul redesign.
**Cum gândește un inginer QA:** Inginerul cere explicit treapta potrivită și verifică unicitatea: *„Scrie locatori Playwright doar cu getByRole, getByLabel, getByPlaceholder sau getByText; pentru rânduri folosește getByRole('listitem').filter({ hasText }). Fără CSS, XPath sau nth(). Pentru fiecare locator, spune de ce este unic.”* Apoi verifică fiecare locator cu Pick Locator.
**Valoarea ta pe piață:** Orice unealtă poate genera un test care trece azi. Valoros este inginerul care scrie teste ce **rămân** verzi după șase luni de modificări în aplicație.
:::

### 1.10 Exerciții Practice

**Exercițiul 1 – Rețeta reevaluată.** Scrie un test care definește `const eroare = page.getByText('Numele task-ului nu poate fi gol!')` înainte de `goto`, verifică faptul că mesajul este ascuns, scrie și șterge o literă, apoi verifică faptul că mesajul este vizibil.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 1.10** · 📄 `tests/s11/01-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
});

test('mesajul de eroare apare după golirea câmpului', async ({ page }) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const input = page.getByPlaceholder('ex: Testare validare login...');
  await page.goto('/');

  await expect(eroare).toBeHidden();
  await input.fill('A');
  await input.clear();
  await expect(eroare).toBeVisible();
});
```

Mesajul este un `<small>` cu `display: none` la pornire. `getByText` îl găsește și când e ascuns, iar `toBeHidden()` confirmă starea; după golire, scriptul aplicației îl afișează.

**Exercițiul 2 – Strict mode pe asertare.** Ce se întâmplă la `await expect(page.getByRole('checkbox')).not.toBeChecked()` după încărcarea celor 5 task-uri? Scrie varianta corectă care verifică faptul că **niciun** checkbox nu este bifat.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

Asertarea pică cu *strict mode violation*: `getByRole('checkbox')` găsește 5 elemente, iar `toBeChecked` cere unul singur. Pentru o afirmație despre toată mulțimea folosești opțiunea `checked` și `toHaveCount`:

**📋 Cod 1.11** · 📄 `tests/s11/01-exercitii.spec.ts (test nou)`

```ts
test('niciun task nu este finalizat la pornire', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('checkbox')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});
```

**Exercițiul 3 – Treapta potrivită.** Rescrie locatorii de mai jos urcând cât mai sus pe scară: `page.locator('#logo')`, `page.locator('#network-status')`, `page.getByTestId('submit-task-btn')`.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 1.12** · 📄 `tests/s11/01-exercitii.spec.ts (test nou)`

```ts
test('antetul și butonul, cu locatori semantici', async ({ page }) => {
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

## Capitolul 2: `getByRole` și arborele de accesibilitate

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Recunoști rolurile implicite ale elementelor HTML din Task Tracker: `heading`, `textbox`, `combobox`, `button`, `list`, `listitem`, `checkbox`.
- Folosești opțiunea `name` ca subșir, cu `exact: true` sau ca expresie regulată, și știi capcanele ei.
- Filtrezi după stare cu `checked`, `disabled` și `level`.
- Citești pagina ca un cititor de ecran, cu `ariaSnapshot()` și `toMatchAriaSnapshot()`.
- Identifici unde nu ajunge `getByRole` și raportezi golurile de accesibilitate ca defecte de testabilitate.
:::

### 2.1 Rolurile implicite: harta pe care o vede browserul

Pe lângă DOM, browserul construiește un al doilea arbore: **arborele de accesibilitate**. Îl folosesc cititoarele de ecran (NVDA, VoiceOver, JAWS) ca să-i spună unui om nevăzător „buton, Salvează, indisponibil”. Fiecare nod are un **rol** (ce este elementul) și un **nume accesibil** (cum se numește). Standardul care le definește este WAI-ARIA, publicat de W3C.

Majoritatea elementelor HTML au un **rol implicit**: nu trebuie să scrii `role="button"` pe un `<button>`. `getByRole` caută exact în acest arbore, deci găsește elementele așa cum le percepe utilizatorul.

![Figura 2.1 – Task Tracker v1.1 în arborele de accesibilitate](/images/sessions/premium/session-11/04_arbore_a11y.png)

*Figura 2.1 – Task Tracker v1.1 în arborele de accesibilitate*

| Element HTML în Task Tracker | Rol implicit | Numele accesibil vine din |
|---|---|---|
| `<header class="navbar">` | `banner` | – |
| `<h1 id="logo">` / `<h2>` / `<h3>` | `heading` (`level` 1 / 2 / 3) | textul titlului |
| `<input type="text">` | `textbox` | `<label>` sau `aria-label` (aici lipsesc) |
| `<select aria-label="Prioritate">` | `combobox` | `aria-label` = „Prioritate” |
| `<button>Salvează</button>` | `button` | textul butonului |
| `<ul id="task-list">` / `<li>` | `list` / `listitem` | – (un `listitem` nu primește nume din conținut) |
| `<input type="checkbox" aria-label="Finalizat: …">` | `checkbox` | `aria-label` |
| `<span>`, `<div>`, `<small>` | fără rol (generic) | – |

#### 🧪 Exemplu E2E 2.1 – Inventarul rolurilor din pagină · 🟢 Live

**📋 Cod 2.01** · 📄 `tests/s11/02-roluri.spec.ts`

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

test('pagina are structura așteptată de un cititor de ecran', async ({ page }) => {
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

::: info 🔍 De ce nu număr toate butoanele?
`page.getByRole('button')` ar găsi „Salvează”, cele 5 butoane „Șterge” și, dacă pop-up-ul a apărut între timp, „Nu, mulțumesc”. Rezultatul ar fi 6 sau 7, în funcție de moment: un test instabil. Numărăm doar ce depinde de aplicație, nu de un timer aleatoriu.
:::

::: tip ✍️ Exercițiu de fixare 2.1 · 🟢 Live
Adaugă un test care verifică titlurile de nivel 2 în ordine, cu o singură asertare. (Indiciu: `toHaveText` acceptă un array.)
:::

**🗝️ Rezolvare 2.1** *(încearcă singur înainte să citești)*

**📋 Cod 2.02** · 📄 `tests/s11/02-roluri.spec.ts (test nou)`

```ts
test('cele două secțiuni au titlurile corecte, în ordine', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
});
```

`toHaveText([...])` nu este strict: compară toate elementele găsite, în ordine, cu valorile din array. Pică dacă numărul de elemente diferă sau dacă un text nu se potrivește.

### 2.2 Opțiunea `name`: subșir, `exact` și expresii regulate

Fără alte opțiuni, `name` se potrivește ca **subșir, fără să țină cont de majuscule**, iar spațiile multiple se normalizează. Ai trei moduri de potrivire:

| Scriere | Se potrivește cu | Exemplu |
|---|---|---|
| `{ name: 'Scenarii' }` | orice nume care **conține** textul | „Scenarii de Testare (Live)” |
| `{ name: 'Scenarii', exact: true }` | numele **identic** (cu majuscule) | nimic în Task Tracker |
| `{ name: /^Adaugă/ }` | expresia regulată | „Adaugă un Scenariu Nou” |

#### 🧪 Exemplu E2E 2.2 – Trei moduri de a potrivi un nume · 🟢 Live

**📋 Cod 2.03** · 📄 `tests/s11/02-name-exact.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('name ca subșir, exact și regex', async ({ page }) => {
  const subsir = page.getByRole('heading', { name: 'scenarii' });
  const exact = page.getByRole('heading', { name: 'Scenarii', exact: true });
  const regex = page.getByRole('heading', { name: /^Adaugă/ });

  await expect(subsir).toHaveText('Scenarii de Testare (Live)');
  await expect(exact).toHaveCount(0);
  await expect(regex).toHaveText('Adaugă un Scenariu Nou');
});

test('exact: true pentru butonul Salvează', async ({ page }) => {
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await expect(salveaza).toBeDisabled();
  await page.getByPlaceholder('ex: Testare validare login...').fill('Exact');
  await expect(salveaza).toBeEnabled();
});
```

::: warning ⚠️ Două capcane reale ale potrivirii ca subșir în Task Tracker
- **„Se salvează...”**: cât timp cererea POST este în curs, butonul își schimbă textul în „Se salvează...”. Acest text conține „salvează”, deci `getByRole('button', { name: 'Salvează' })` găsește butonul **și** în timpul salvării. Dacă vrei să verifici că butonul a revenit la „Salvează”, folosește `exact: true` sau `toHaveText('Salvează')`.
- **`aria-label`-ul checkbox-urilor**: fiecare checkbox se numește „Finalizat: &lt;titlul task-ului&gt;”. Dacă un utilizator creează task-ul „Verific prioritatea”, `getByLabel('Prioritate')` găsește **două** elemente (selectul și checkbox-ul acelui task). `getByLabel('Prioritate', { exact: true })` rămâne unic.
:::

::: tip ✍️ Exercițiu de fixare 2.2 · 🟢 Live
Scrie un test care creează task-ul „Verific prioritatea” și demonstrează capcana: `getByLabel('Prioritate')` găsește 2 elemente, iar varianta cu `exact: true` găsește unul singur.
:::

**🗝️ Rezolvare 2.2** *(încearcă singur înainte să citești)*

**📋 Cod 2.04** · 📄 `tests/s11/02-name-exact.spec.ts (test nou)`

```ts
test('un titlu de task poate „fura” o etichetă', async ({ page }) => {
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByPlaceholder('ex: Testare validare login...')
    .fill('Verific prioritatea');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await expect(page.getByLabel('Prioritate')).toHaveCount(2);
  await expect(page.getByLabel('Prioritate', { exact: true })).toHaveCount(1);
});
```

Al doilea element este checkbox-ul cu numele „Finalizat: Verific prioritatea”, care conține subșirul „prioritate”. Testele care creează date au nevoie de locatori preciși.

### 2.3 Opțiunile de stare: `checked`, `disabled`, `level` și altele

`getByRole` poate filtra după **starea** elementului, exact cum o anunță un cititor de ecran.

| Opțiune | Ce filtrează | Exemplu |
|---|---|---|
| `checked` | checkbox-uri și radio bifate / nebifate | `{ checked: true }` |
| `disabled` | elemente dezactivate (`disabled` sau `aria-disabled`) | `{ disabled: true }` |
| `level` | nivelul titlului (`h1`–`h6`) | `{ level: 2 }` |
| `expanded`, `pressed`, `selected` | meniuri, butoane-comutator, taburi | nu există în Task Tracker |
| `includeHidden` | include și elementele ascunse din arbore | implicit `false` |
| `description` | descrierea accesibilă (`aria-describedby`); din Playwright 1.60 | nu există în Task Tracker |

#### 🧪 Exemplu E2E 2.3 – Stările formularului și ale listei · 🟢 Live

**📋 Cod 2.05** · 📄 `tests/s11/02-optiuni-stare.spec.ts`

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

test('butonul Salvează este găsit după stare', async ({ page }) => {
  const dezactivat = page.getByRole('button', {
    name: 'Salvează', exact: true, disabled: true,
  });
  await expect(dezactivat).toHaveCount(1);

  await page.getByPlaceholder('ex: Testare validare login...').fill('Stare');
  await expect(dezactivat).toHaveCount(0);
});

test('numărul de task-uri bifate crește la fiecare check', async ({ page }) => {
  const bifate = page.getByRole('checkbox', { checked: true });
  await expect(bifate).toHaveCount(0);

  await page.getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
    .check();
  await page.getByRole('checkbox', { name: 'Finalizat: et porro tempora' })
    .check();
  await expect(bifate).toHaveCount(2);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
});
```

::: tip ✍️ Exercițiu de fixare 2.3 · 🟢 Live
- Bifează task-ul „fugiat veniam minus” și verifică, folosind doar `getByRole` cu opțiuni, că există exact un checkbox bifat și că acesta este cel corect.
- Pe ce element apare clasa `completed` după bifare? Verifică-o.
:::

**🗝️ Rezolvare 2.3** *(încearcă singur înainte să citești)*

**📋 Cod 2.06** · 📄 `tests/s11/02-optiuni-stare.spec.ts (test nou)`

```ts
test('checkbox-ul bifat este cel al task-ului ales', async ({ page }) => {
  const rand = page.getByRole('listitem').filter({ hasText: 'fugiat veniam' });
  await rand.getByRole('checkbox').check();

  const bifat = page.getByRole('checkbox', { checked: true });
  await expect(bifat).toHaveCount(1);
  await expect(bifat).toHaveAccessibleName('Finalizat: fugiat veniam minus');
  await expect(rand.getByText('fugiat veniam minus')).toHaveClass(/completed/);
});
```

Clasa `completed` apare pe `span.task-title`, pe care îl găsim cu `getByText` în interiorul rândului. `toHaveAccessibleName` (din Playwright 1.44) verifică numele calculat, exact cum îl citește un cititor de ecran.

### 2.4 `ariaSnapshot()`: pagina citită ca de un cititor de ecran 📘 Studiu individual

`locator.ariaSnapshot()` (Playwright 1.49) întoarce arborele de accesibilitate al unui element în format YAML. Este cel mai rapid mod de a afla **ce rol și ce nume** are un element înainte să scrii `getByRole`. Asertarea pereche, `toMatchAriaSnapshot()`, compară structura cu un șablon și acceptă potriviri parțiale: verifici doar nodurile care contează. Din 1.59 există și `page.ariaSnapshot()` pentru toată pagina.

#### 🧪 Exemplu E2E 2.4 – Harta antetului · 📘 Studiu individual

**📋 Cod 2.07** · 📄 `tests/s11/02-aria-snapshot.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('antetul are titlul de nivel 1 și statusul API', async ({ page }) => {
  await page.goto('/');
  const antet = page.getByRole('banner');
  console.log(await antet.ariaSnapshot());

  await expect(antet).toMatchAriaSnapshot(`
    - banner:
      - heading "QA Task Tracker" [level=1]
      - text: API Online
  `);
});
```

**📋 Cod 2.08** · 📄 `Rezultatul din consolă (ilustrativ)`

```text
- banner:
  - heading "QA Task Tracker" [level=1]
  - text: API Online
```

::: tip ✍️ Exercițiu de fixare 2.4 · 📘 Studiu individual
Afișează în consolă snapshot-ul listei (`page.getByRole('list')`) după încărcare. Ce rol și ce nume are fiecare element dintr-un rând? Pe baza lui, scrie un locator pentru butonul de ștergere al task-ului 3.
:::

**🗝️ Rezolvare 2.4** *(încearcă singur înainte să citești)*

**📋 Cod 2.09** · 📄 `tests/s11/02-aria-snapshot.spec.ts (test nou)`

```ts
test('snapshot-ul listei arată structura unui rând', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  console.log(await page.getByRole('list').ariaSnapshot());

  const randul3 = page.getByRole('listitem').filter({ hasText: 'fugiat veniam' });
  await expect(randul3.getByRole('button', { name: 'Șterge' })).toBeEnabled();
});
```

Fiecare rând apare ca `listitem` cu trei tipuri de copii: un `checkbox` cu numele „Finalizat: &lt;titlu&gt;”, textul titlului și al etichetei de prioritate, și un `button` „Șterge”. Formatul exact al liniilor de text poate diferi ușor între versiuni; rolurile și numele sunt cele care contează.

### 2.5 Unde nu ajunge `getByRole`: golurile de accesibilitate 📘 Studiu individual

Task Tracker v1.1 are trei goluri, păstrate intenționat ca material de lecție:

| Element | Problema | Ce folosim în teste |
|---|---|---|
| Câmpul pentru nume | nu are `<label>` sau `aria-label` | `getByPlaceholder(...)` sau `getByRole('textbox')` (e unul singur) |
| Pop-up-ul Chaos | `<div>` fără `role="dialog"` | titlul (`heading`) sau butonul „Nu, mulțumesc” |
| Mesajul de eroare și spinner-ul | fără `role="alert"` / `role="status"` | `getByText(...)` / `getByTestId('loading-spinner')` |

Un placeholder nu este o etichetă: dispare când utilizatorul începe să scrie, iar cititoarele de ecran îl tratează diferit. Fiecare gol de mai sus este și un **defect de accesibilitate**. Un inginer QA îl raportează, pentru că aplicațiile greu de testat sunt, de obicei, greu de folosit pentru o parte dintre utilizatori.

#### 🧪 Exemplu E2E 2.5 – Pop-up-ul nu este un dialog · 📘 Studiu individual

**📋 Cod 2.10** · 📄 `tests/s11/02-goluri-a11y.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('pop-up-ul promo nu are rolul dialog', async ({ page }) => {
  await page.clock.install();          // controlăm timer-ul aleatoriu (S10)
  await page.goto('/');
  await page.clock.fastForward(6_000); // pop-up-ul apare sigur până la 6 s

  const titlu = page.getByRole('heading', { name: 'Ofertă Specială' });
  await expect(titlu).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0); // golul de a11y

  await page.getByRole('button', { name: 'Nu, mulțumesc' }).click();
  await expect(titlu).toBeHidden();
});
```

Aici **nu** înregistrăm handler-ul: vrem să vedem pop-up-ul. `page.clock` face apariția lui deterministă, fără nicio așteptare fixă.

::: tip ✍️ Exercițiu de fixare 2.5 · 📘 Studiu individual
Scrie un raport de defect scurt (titlu, pași, rezultat așteptat, rezultat actual, impact) pentru lipsa etichetei câmpului de nume.
:::

**🗝️ Rezolvare 2.5** *(încearcă singur înainte să citești)*

| Câmp | Conținut |
|---|---|
| Titlu | A11Y-01 – Câmpul pentru numele task-ului nu are etichetă accesibilă |
| Pași | 1. Deschide `https://tasktracker.qualiadept.eu`. 2. Navighează cu Tab până la câmpul de text. 3. Ascultă anunțul cititorului de ecran (NVDA / VoiceOver). |
| Așteptat | Câmpul este anunțat cu o etichetă stabilă, de exemplu „Numele task-ului, câmp de editare”. |
| Actual | Nu există `<label>` sau `aria-label`; singurul indiciu este placeholder-ul, care dispare la tastare. |
| Impact | Utilizatorii de cititoare de ecran nu știu ce trebuie completat; testele nu pot folosi `getByLabel`. |
| Propunere | `<label for="task-name">Numele task-ului</label>` sau `aria-label="Numele task-ului"`. |

### 2.6 💡 Știați că...?

::: tip 💡 Știați că…
- **Prima regulă ARIA** spune: dacă există un element HTML nativ cu semantica dorită, folosește-l în locul unui `role` adăugat. Un `<button>` real primește gratuit rolul, focusul cu Tab și activarea cu Enter și Space.
- **Un `listitem` nu primește nume din conținut.** De aceea nu scriem `getByRole('listitem', { name: 'delectus' })`, ci `getByRole('listitem').filter({ hasText: 'delectus' })`.
- **Din Playwright 1.65, textul pe care browserul nu îl afișează** (de exemplu, textul dintr-un `<details>` închis) nu mai face parte din numele accesibil. Testele care se bazau pe un astfel de nume trebuie actualizate.
- **`toHaveRole()` și `toHaveAccessibleName()`** (Playwright 1.44) verifică rolul și numele unui element găsit altfel, de exemplu cu `getByTestId`. Sunt utile când auditezi accesibilitatea unei pagini.
:::

### 2.7 📖 Poveste Aplicată: „Ghidul din muzeu”

::: info 📖 DOM-ul este clădirea. Arborele de accesibilitate este turul ghidat.
Clădirea are pereți, țevi și cabluri (`<div>`, clase CSS, `z-index`). Vizitatorul nu le vede. Ghidul îi prezintă doar exponatele, cu numele lor: „În stânga, butonul Salvează, momentan indisponibil”.
`getByRole` este turul ghidat. Când muzeul este renovat și țevile se mută, turul rămâne același. Iar dacă un exponat nu are plăcuță cu nume (un câmp fără etichetă), problema nu e a ghidului: muzeul trebuie să adauge plăcuța.
:::

### 2.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„De ce recomandă Playwright getByRole ca prim locator? Ce faci când un element nu are rol sau nume accesibil?”
:::

**Răspunsul tău de inginer:** *„`getByRole` caută în arborele de accesibilitate, adică exact ce percepe utilizatorul: tipul elementului și numele lui. Locatorul nu depinde de clase CSS sau de structura DOM-ului, deci rezistă la redesign. În plus, dacă testul nu găsește un buton după nume, e posibil ca nici un cititor de ecran să nu-l găsească: testul prinde și un defect de accesibilitate. Când un element nu are rol sau nume, verific întâi cu `ariaSnapshot()` sau cu Pick Locator ce vede Playwright. Pentru câmpuri folosesc `getByLabel` sau `getByPlaceholder`, pentru text static `getByText`, iar pentru containere fără semantică `getByTestId`. În paralel, raportez lipsa etichetei ca defect, pentru că cea mai bună soluție este ca aplicația să devină accesibilă.”*

### 2.9 🤖 Mentalitatea de Inginer în Era AI: roluri inventate

::: warning 🛡️ QA vs. AI: `getByRole('row')` pe o listă care nu e tabel
**Capcana:** Un asistent AI care nu vede pagina ghicește rolurile după aspect: `getByRole('row')` pentru rândurile din listă, `getByRole('dialog')` pentru pop-up, `getByRole('textbox', { name: 'Task name' })` pentru un câmp fără etichetă. Toate trei găsesc 0 elemente în Task Tracker, iar testul expiră după 30 de secunde.
**Cum gândește un inginer QA:** Îi dă AI-ului **realitatea**, nu o descriere: rulează `ariaSnapshot()` pe zona relevantă și lipește rezultatul în prompt. *„Iată arborele de accesibilitate al listei. Scrie locatori getByRole folosind doar rolurile și numele care apar aici.”*
**Valoarea ta pe piață:** AI-ul scrie cod repede, dar nu cunoaște aplicația ta. Inginerul care știe să-i dea contextul corect și să verifice rezultatul livrează teste corecte de la prima rulare.
:::

### 2.10 Exerciții Practice

**Exercițiul 1 – Titlul pop-up-ului.** Fără handler, folosește `page.clock` ca să afișezi pop-up-ul și verifică titlul lui cu `getByRole('heading', { level: 3 })`.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 2.11** · 📄 `tests/s11/02-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('pop-up-ul are un titlu de nivel 3', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.clock.fastForward(6_000);
  await expect(page.getByRole('heading', { level: 3 }))
    .toContainText('Ofertă Specială!');
});
```

**Exercițiul 2 – Regex pentru checkbox.** Bifează checkbox-ul task-ului 2 folosind o expresie regulată care nu depinde de tot titlul („quis ut nam…”), apoi verifică starea.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 2.12** · 📄 `tests/s11/02-exercitii.spec.ts (test nou)`

```ts
test('checkbox găsit cu un nume parțial regex', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const bifa = page.getByRole('checkbox', { name: /^Finalizat: quis ut nam/ });
  await bifa.check();
  await expect(bifa).toBeChecked();
});
```

Ancorele `^` și prefixul „Finalizat:” fac expresia unică: nicio altă etichetă nu începe cu „Finalizat: quis ut nam”.

**Exercițiul 3 – Rol și nume verificate.** Găsește selectul cu `getByTestId('select-task-priority')` și verifică, cu asertări de accesibilitate, că are rolul `combobox` și numele „Prioritate”.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 2.13** · 📄 `tests/s11/02-exercitii.spec.ts (test nou)`

```ts
test('selectul de prioritate este accesibil', async ({ page }) => {
  await page.goto('/');
  const select = page.getByTestId('select-task-priority');
  await expect(select).toHaveRole('combobox');
  await expect(select).toHaveAccessibleName('Prioritate');
});
```

## Capitolul 3: Ceilalți locatori orientați spre utilizator

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Găsești câmpurile de formular cu `getByLabel` (prin `<label>`, `aria-label` sau `aria-labelledby`) și cu `getByPlaceholder`.
- Folosești `getByText` pentru conținut static și știi că, spre deosebire de `getByRole`, găsește și elementele ascunse.
- Alegi corect între `getByText` și `getByRole` pentru același element.
- Folosești `getByTestId` acolo unde este alegerea corectă și îl eviți când conține date.
- Găsești imagini și tooltip-uri cu `getByAltText` și `getByTitle`.
:::

### 3.1 `getByLabel`: câmpul după eticheta lui

Un formular accesibil leagă fiecare câmp de o etichetă. `getByLabel` găsește câmpul după textul etichetei, indiferent cum este făcută legătura:

| Legătura în HTML | Exemplu |
|---|---|
| `<label for="id">` | `<label for="email">E-mail</label><input id="email">` |
| câmpul în interiorul etichetei | `<label>Parolă <input type="password"></label>` |
| `aria-label` | `<select aria-label="Prioritate">` (Task Tracker) |
| `aria-labelledby` | `<input aria-labelledby="titlu-sectiune">` |

În Task Tracker v1.1, `getByLabel` funcționează pentru select („Prioritate”) și pentru fiecare checkbox („Finalizat: &lt;titlu&gt;”). Pentru câmpul de nume **nu** funcționează, pentru că nu are etichetă (2.5).

#### 🧪 Exemplu E2E 3.1 – Formularul și lista, prin etichete · 🟢 Live

**📋 Cod 3.01** · 📄 `tests/s11/03-get-by-label.spec.ts`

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

test('prioritatea se alege prin eticheta selectului', async ({ page }) => {
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  await expect(prioritate).toHaveValue('medium');
  await prioritate.selectOption({ label: 'Ridicată' });
  await expect(prioritate).toHaveValue('high');
});

test('un task se bifează prin eticheta checkbox-ului', async ({ page }) => {
  const bifa = page.getByLabel('Finalizat: et porro tempora');
  await bifa.check();
  await expect(bifa).toBeChecked();
});
```

::: tip ✍️ Exercițiu de fixare 3.1 · 🟢 Live
Încearcă `page.getByLabel('Numele task-ului')`. Ce returnează `toHaveCount`? Ce ar trebui să schimbe echipa de Frontend ca locatorul să funcționeze?
:::

**🗝️ Rezolvare 3.1** *(încearcă singur înainte să citești)*

**📋 Cod 3.02** · 📄 `tests/s11/03-get-by-label.spec.ts (test nou)`

```ts
test('câmpul de nume nu are etichetă (defectul A11Y-01)', async ({ page }) => {
  await expect(page.getByLabel('Numele task-ului')).toHaveCount(0);
});
```

Locatorul găsește 0 elemente: câmpul nu are `<label>` și nici `aria-label`. Echipa ar trebui să adauge `<label for="task-name">Numele task-ului</label>` (eventual ascuns vizual) sau `aria-label="Numele task-ului"`. Până atunci folosim `getByPlaceholder`.

### 3.2 `getByPlaceholder`: soluția pentru câmpuri fără etichetă

`getByPlaceholder` caută după atributul `placeholder`. Este treapta a treia: utilă când nu există etichetă, dar mai fragilă, pentru că textul placeholder-ului este adesea schimbat de echipa de UX („ex: …”, „Scrie aici…”). Fără `exact`, potrivirea este tot un subșir fără majuscule, deci poți folosi un fragment stabil.

#### 🧪 Exemplu E2E 3.2 – Câmpul de nume, după placeholder · 🟢 Live

**📋 Cod 3.03** · 📄 `tests/s11/03-get-by-placeholder.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('placeholder complet și fragment: același câmp', async ({ page }) => {
  const complet = page.getByPlaceholder('ex: Testare validare login...');
  const fragment = page.getByPlaceholder('validare login');

  await complet.fill('Scris prin placeholder');
  await expect(fragment).toHaveValue('Scris prin placeholder');
  await expect(page.getByRole('textbox')).toHaveValue('Scris prin placeholder');
});
```

::: tip ✍️ Exercițiu de fixare 3.2 · 🟢 Live
Creează un task folosind doar `getByPlaceholder`, `getByLabel` și `getByRole`, cu prioritatea „Scăzută”. Verifică rândul nou.
:::

**🗝️ Rezolvare 3.2** *(încearcă singur înainte să citești)*

**📋 Cod 3.04** · 📄 `tests/s11/03-get-by-placeholder.spec.ts (test nou)`

```ts
test('task nou cu prioritate scăzută, fără testid', async ({ page }) => {
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByPlaceholder('validare login').fill('Prioritate mică');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('low');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem').filter({ hasText: 'Prioritate mică' });
  await expect(rand).toBeVisible();
  await expect(rand.getByText('Scăzută')).toBeVisible();
});
```

### 3.3 `getByText`: conținutul static și elementele ascunse

`getByText` găsește elemente după textul lor. Folosește-l pentru **conținut non-interactiv**: mesaje, etichete de prioritate, statusuri. Pentru butoane și linkuri, preferă `getByRole`, care verifică și tipul elementului.

Diferența importantă: `getByRole` ignoră implicit elementele ascunse (nu fac parte din arborele de accesibilitate), în timp ce `getByText` le găsește și pe ele. De aceea `getByText('Numele task-ului nu poate fi gol!')` există în pagină de la început, chiar dacă mesajul nu se vede.

| Scriere | Potrivire | Exemplu în Task Tracker |
|---|---|---|
| `getByText('online')` | subșir, fără majuscule | „API Online” |
| `getByText('Medie', { exact: true })` | text identic | cele 5 etichete „Medie” |
| `getByText(/^Eroare/)` | expresie regulată | „Eroare la aducerea datelor!” (dacă pică GET) |

#### 🧪 Exemplu E2E 3.3 – Text vizibil, text ascuns, text în listă · 🟢 Live

**📋 Cod 3.05** · 📄 `tests/s11/03-get-by-text.spec.ts`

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

test('getByText găsește și mesajul ascuns', async ({ page }) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(eroare).toHaveCount(1);   // există în DOM
  await expect(eroare).toBeHidden();     // dar nu se vede
  await expect(page.getByText('online')).toHaveText('API Online');
});

test('toate cele 5 task-uri inițiale au prioritatea Medie', async ({ page }) => {
  const lista = page.getByRole('list');
  await expect(lista.getByText('Medie', { exact: true })).toHaveCount(5);
  await expect(lista.getByText('Ridicată', { exact: true })).toHaveCount(0);
});
```

::: warning ⚠️ De ce caut „Medie” doar în listă?
Pagina mai conține textul „Medie” și în opțiunea selectului din formular. Restrângerea căutării la `getByRole('list')` face numărătoarea independentă de formular. Regula generală: caută textul **în zona** în care are sens.
:::

::: tip ✍️ Exercițiu de fixare 3.3 · 🟢 Live
Adaugă un task cu prioritatea „Ridicată”. Câte etichete „Ridicată” și câte etichete „Medie” există acum în listă? Verifică ambele numere.
:::

**🗝️ Rezolvare 3.3** *(încearcă singur înainte să citești)*

**📋 Cod 3.06** · 📄 `tests/s11/03-get-by-text.spec.ts (test nou)`

```ts
test('un task urgent schimbă numărătoarea etichetelor', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Urgent');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const lista = page.getByRole('list');
  await expect(lista.getByText('Ridicată', { exact: true })).toHaveCount(1);
  await expect(lista.getByText('Medie', { exact: true })).toHaveCount(5);
});
```

Etichetele „Medie” rămân **5**: task-ul nou are „Ridicată”, iar cele 5 inițiale nu se schimbă. Mulți cursanți scriu din reflex `toHaveCount(4)`; asertarea pică și îi obligă să recitească cerința.

### 3.4 `getByTestId`: contractul explicit 📘 Studiu individual

`getByTestId` caută după atributul configurat în `testIdAttribute` (la noi `data-testid`, din S9). Este alegerea corectă pentru:
- elemente fără rol și fără text stabil: `loading-spinner`, containere ca `task-list`;
- componente unde textul se traduce în mai multe limbi;
- puncte de ancorare cerute explicit de echipa de QA.

Devine fragil când conține **date**: `delete-btn-1764432000123` (generat cu `Date.now()`) sau `checkbox-task-1` (legat de ID-ul din baza de date). Pentru astfel de elemente, găsește întâi rândul după ce vede utilizatorul, apoi butonul din rând.

#### 🧪 Exemplu E2E 3.4 – Test id unde are sens · 📘 Studiu individual

**📋 Cod 3.07** · 📄 `tests/s11/03-get-by-testid.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('spinner-ul dispare când sosesc datele', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');

  await expect(page.getByTestId('loading-spinner')).toBeHidden();
  const lista = page.getByTestId('task-list');
  await expect(lista.getByRole('listitem')).toHaveCount(5);
});
```

::: tip ✍️ Exercițiu de fixare 3.4 · 📘 Studiu individual
Creează un task nou și afișează în consolă valoarea `data-testid` a butonului lui „Șterge”. Ce observi dacă rulezi testul de două ori?
:::

**🗝️ Rezolvare 3.4** *(încearcă singur înainte să citești)*

**📋 Cod 3.08** · 📄 `tests/s11/03-get-by-testid.spec.ts (test nou)`

```ts
test('testid-ul unui task nou se schimbă la fiecare rulare', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await page.getByPlaceholder('validare login').fill('ID dinamic');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const buton = page.getByRole('listitem').filter({ hasText: 'ID dinamic' })
    .getByRole('button', { name: 'Șterge' });
  const testId = await buton.getAttribute('data-testid');
  console.log(testId);                    // ex: delete-btn-1764432000123
  expect(testId).toMatch(/^delete-btn-\d{13}$/);
});
```

Valoarea este `delete-btn-` urmat de 13 cifre (milisecundele din `Date.now()`) și este alta la fiecare rulare. Un test care ar scrie testid-ul în cod ar trece o singură dată. `expect(testId)` este aici o asertare simplă pe o valoare deja citită, nu pe un element, deci nu are nevoie de reîncercare.

### 3.5 `getByAltText` și `getByTitle` pe SauceDemo 📘 Studiu individual

Task Tracker nu are imagini sau tooltip-uri, așa că exersăm pe magazinul demo **SauceDemo** (`https://www.saucedemo.com`), proiectul `saucedemo` din laborator. `getByAltText` găsește imagini după textul alternativ (`alt`), iar `getByTitle` găsește elemente după atributul `title`.

#### 🧪 Exemplu E2E 3.5 – Produse găsite după imagine · 📘 Studiu individual

**📋 Cod 3.09** · 📄 `tests/saucedemo/alt-text.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('imaginea rucsacului are textul alternativ corect', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products', { exact: true })).toBeVisible();
  await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();
});
```

::: tip ✍️ Exercițiu de fixare 3.5 · 📘 Studiu individual
De ce butonul de login (`<input type="submit" value="Login">`) este găsit cu `getByRole('button', { name: 'Login' })`, deși nu este un `<button>`?
:::

**🗝️ Rezolvare 3.5** *(încearcă singur înainte să citești)*

Un `<input type="submit">` are rolul implicit `button`, iar numele lui accesibil vine din atributul `value`. Pentru `getByRole` contează rolul și numele, nu tag-ul HTML. Exact asta este ideea locatorilor orientați spre utilizator: utilizatorul vede un buton „Login”, indiferent cum este scris în HTML.

### 3.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`getByText` normalizează spațiile** și ignoră spațiile de la început și de la final. Textul „  API   Online ” se potrivește cu `getByText('API Online', { exact: true })`.
- **`testIdAttribute`** poate fi orice atribut: SauceDemo folosește `data-test`, alte echipe `data-qa`. O singură linie în config schimbă comportamentul lui `getByTestId` în tot proiectul (S9).
- **Pick Locator și Codegen** propun locatori orientați spre utilizator sau test id-uri; când elementul are `data-testid`, îl preferă (de aceea Codegen a generat `getByTestId('input-task-name')` în S9). CSS apare doar ca ultimă soluție.
- **Locatorii `getBy*` există și pe un locator**, nu doar pe `page`: `page.getByRole('list').getByText('Medie')` caută doar în listă. Pe asta se bazează tot Capitolul 4.
:::

### 3.7 📖 Poveste Aplicată: „Ecusoanele de la conferință”

::: info 📖 Numele de pe ecuson, funcția și numărul de înregistrare
La o conferință îl poți găsi pe Andrei în trei feluri. Îl cauți după **numele de pe ecuson** (`getByLabel`): rapid, dacă ecusonul există. După **ce spune despre el** („cel care prezintă despre Playwright”, `getByText`): merge, dar două persoane pot spune același lucru. Sau după **numărul de înregistrare** (`getByTestId`): sigur, dar numărul se schimbă la fiecare ediție a conferinței.
Un organizator bun combină metodele: întâi sala (`getByRole('list')`), apoi numele, iar numărul de înregistrare îl folosește doar pentru lucrurile care nu au nume, cum ar fi cutiile cu materiale.
:::

### 3.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Care este diferența dintre getByText și getByRole când caut un buton? Și de ce un test cu getByText('Salvează').click() poate fi un test mai slab?”
:::

**Răspunsul tău de inginer:** *„`getByText` caută orice element cu acel text, inclusiv elemente ascunse sau neinteractive: un titlu, o notificare sau un paragraf care conține cuvântul. `getByRole('button', { name: 'Salvează' })` verifică două lucruri: că elementul este un buton în arborele de accesibilitate și că are acel nume. Dacă cineva înlocuiește butonul cu un `<div>` care arată la fel, varianta cu `getByText` trece mai departe, deși aplicația nu mai poate fi folosită de la tastatură. Varianta cu `getByRole` pică și prinde regresia. Folosesc `getByText` pentru conținut static, cum ar fi mesajele sau etichetele, și `getByRole` pentru tot ce este interactiv.”*

### 3.9 🤖 Mentalitatea de Inginer în Era AI: placeholder-ul tradus

::: warning 🛡️ QA vs. AI: texte inventate în locatori
**Capcana:** Cerut „scrie un test pentru Task Tracker”, un asistent AI scrie adesea `getByPlaceholder('Enter task name')` sau `getByRole('button', { name: 'Save' })`: textele „tipice” în engleză, nu cele reale din aplicație („ex: Testare validare login...”, „Salvează”). Testul pică la primul pas.
**Cum gândește un inginer QA:** Textele sunt date de test: le iei din aplicație (Pick Locator, `ariaSnapshot()`, codul sursă), nu le ghicești. În prompt, inginerul include lista exactă: *„Placeholder: «ex: Testare validare login...». Butoane: «Salvează», «Șterge», «Nu, mulțumesc». Select: aria-label «Prioritate», opțiuni Scăzută / Medie / Ridicată.”*
**Valoarea ta pe piață:** Pe proiectele multilingve, inginerul care știe când textul este un locator bun și când trebuie un test id (sau un fișier de traduceri) evită suite care pică la fiecare release de localizare.
:::

### 3.10 Exerciții Practice

**Exercițiul 1 – Validarea, fără testid.** Rescrie testul de validare din S10 (scrii text, golești câmpul cu `clear()`, verifici mesajul de eroare și butonul dezactivat) fără niciun `getByTestId`.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 3.10** · 📄 `tests/s11/03-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('câmpul golit afișează eroarea și blochează salvarea', async ({ page }) => {
  const input = page.getByPlaceholder('validare login');
  await input.fill('Text temporar');
  await input.clear();
  await expect(page.getByText('Numele task-ului nu poate fi gol!')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Salvează', exact: true }),
  ).toBeDisabled();
});
```

**Exercițiul 2 – Statusul rețelei.** Verifică faptul că indicatorul „API Online” este în antet (nu oriunde în pagină).

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 3.11** · 📄 `tests/s11/03-exercitii.spec.ts (test nou)`

```ts
test('statusul API este afișat în antet', async ({ page }) => {
  const antet = page.getByRole('banner');
  await expect(antet.getByText('API Online')).toBeVisible();
});
```

**Exercițiul 3 – Eticheta de prioritate a unui task.** Pentru task-ul „laboriosam mollitia…”, verifică eticheta de prioritate fără `priority-5` și fără clase CSS.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 3.12** · 📄 `tests/s11/03-exercitii.spec.ts (test nou)`

```ts
test('task-ul 5 are prioritatea Medie', async ({ page }) => {
  const rand = page.getByRole('listitem').filter({ hasText: 'laboriosam' });
  await expect(rand.getByText('Medie', { exact: true })).toBeVisible();
});
```

## Capitolul 4: Compunere și filtrare – chaining, `filter`, liste

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Restrângi căutarea pas cu pas, prin **chaining**: pagină → rând → buton.
- Filtrezi rândurile unei liste cu `filter({ hasText, hasNotText, has, hasNot })`.
- Combini locatori cu `and()` și `or()` și cunoști metodele noi `visible()` și `within()`.
- Știi când `first()` și `last()` sunt acceptabile și de ce `nth()` este interzis în politica echipei.
- Verifici o listă întreagă cu `toHaveCount`, `toContainText([...])` și `all()`.
:::

### 4.1 Chaining: căutarea în interiorul unui element

Orice metodă `getBy*` există și pe un locator. `rand.getByRole('button')` caută **doar în interiorul** rândului. Așa construim locatori unici fără ID-uri: întâi zona (rândul), apoi elementul din zonă.

![Figura 4.1 – Un lanț de locatori care se îngustează până la un singur element](/images/sessions/premium/session-11/05_lant_filter.png)

*Figura 4.1 – Un lanț de locatori care se îngustează până la un singur element*

#### 🧪 Exemplu E2E 4.1 – Tot ce ține de un rând, găsit din rând · 🟢 Live

**📋 Cod 4.01** · 📄 `tests/s11/04-chaining.spec.ts`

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

test('checkbox-ul, eticheta și butonul unui rând', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis' });

  await expect(rand.getByText('Medie', { exact: true })).toBeVisible();
  await rand.getByRole('checkbox').check();
  await expect(rand.getByRole('checkbox')).toBeChecked();

  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).toHaveCount(0);
});
```

::: tip ✍️ Exercițiu de fixare 4.1 · 🟢 Live
Creează task-ul „Rând pentru chaining”, apoi bifează-l și verifică faptul că titlul lui are clasa `completed`. Folosește un singur locator de rând, salvat într-o variabilă.
:::

**🗝️ Rezolvare 4.1** *(încearcă singur înainte să citești)*

**📋 Cod 4.02** · 📄 `tests/s11/04-chaining.spec.ts (test nou)`

```ts
test('un task nou se bifează prin rândul lui', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Rând pentru chaining');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem')
    .filter({ hasText: 'Rând pentru chaining' });
  await rand.getByRole('checkbox').check();
  await expect(rand.getByText('Rând pentru chaining')).toHaveClass(/completed/);
});
```

### 4.2 `filter()`: patru moduri de a alege rândurile

| Opțiune | Păstrează elementele care… | Exemplu |
|---|---|---|
| `hasText` | conțin textul (subșir sau regex) | `{ hasText: 'et porro' }` |
| `hasNotText` | **nu** conțin textul | `{ hasNotText: 'Medie' }` |
| `has` | conțin un element găsit de alt locator | `{ has: page.getByRole('checkbox', { checked: true }) }` |
| `hasNot` | **nu** conțin acel element | `{ hasNot: page.getByRole('checkbox', { checked: true }) }` |
| `visible` | sunt vizibile (Playwright 1.51) | `{ visible: true }` |

Locatorul din `has` / `hasNot` este evaluat **relativ la fiecare rând**, chiar dacă îl scrii pornind de la `page`. Filtrele se pot înlănțui: `.filter({ hasText: 'Task' }).filter({ hasNotText: 'Medie' })`.

#### 🧪 Exemplu E2E 4.2 – Rânduri alese după text și după stare · 🟢 Live

**📋 Cod 4.03** · 📄 `tests/s11/04-filter.spec.ts`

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

test('hasNotText: singurul task fără prioritatea Medie', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Task urgent');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const altePrioritati = page.getByRole('listitem')
    .filter({ hasNotText: 'Medie' });
  await expect(altePrioritati).toHaveCount(1);
  await expect(altePrioritati).toContainText('Task urgent');
});

test('has și hasNot împart lista în finalizate și active', async ({ page }) => {
  const bifat = page.getByRole('checkbox', { checked: true });
  const randuri = page.getByRole('listitem');

  await randuri.filter({ hasText: 'delectus' }).getByRole('checkbox').check();
  await randuri.filter({ hasText: 'fugiat' }).getByRole('checkbox').check();

  await expect(randuri.filter({ has: bifat })).toHaveCount(2);
  await expect(randuri.filter({ hasNot: bifat })).toHaveCount(3);
});
```

::: tip ✍️ Exercițiu de fixare 4.2 · 🟢 Live
Găsește rândul task-ului „et porro tempora” cu `filter({ has })`, folosind ca locator interior titlul exact (`getByText(..., { exact: true })`). De ce poate fi mai sigur decât `hasText` când titlurile se aseamănă?
:::

**🗝️ Rezolvare 4.2** *(încearcă singur înainte să citești)*

**📋 Cod 4.04** · 📄 `tests/s11/04-filter.spec.ts (test nou)`

```ts
test('rândul găsit după titlul exact, cu has', async ({ page }) => {
  const titlu = page.getByText('et porro tempora', { exact: true });
  const rand = page.getByRole('listitem').filter({ has: titlu });
  await expect(rand).toHaveCount(1);
  await expect(rand.getByRole('checkbox')).toHaveAccessibleName(
    'Finalizat: et porro tempora',
  );
});
```

`hasText` caută un subșir în **tot** textul rândului. Dacă există task-urile „Login” și „Login cu Google”, `hasText: 'Login'` le găsește pe amândouă. `has` cu `getByText(…, { exact: true })` cere ca titlul să fie identic, deci găsește un singur rând.

### 4.3 `visible()` și `within()`: noutățile din 2026 📘 Studiu individual

Două metode noi simplifică locatorii compuși:
- **`locator.visible()`** (Playwright 1.63) păstrează doar elementele vizibile. Înlocuiește pseudo-clasa CSS `:visible` și echivalează cu `filter({ visible: true })`.
- **`locator.within(parinte)`** (Playwright 1.64) se citește în ordinea naturală: „acest buton, în acel rând”.

::: warning ⚠️ Nu le folosi în tema M11
Runner-ul platformei QualiAdept Certify (Stage 2) rulează încă Playwright 1.52. `visible()` și `within()` nu există în acea versiune, deci un test care le folosește pică în Stage 2, chiar dacă trece local. În temă, folosește `filter({ hasText })` și chaining.
:::

#### 🧪 Exemplu E2E 4.3 – Același buton, scris în două feluri · 📘 Studiu individual

**📋 Cod 4.05** · 📄 `tests/s11/04-visible-within.spec.ts`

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

test('within() citește „butonul Șterge, în rândul fugiat”', async ({ page }) => {
  const rand = page.getByRole('listitem').filter({ hasText: 'fugiat' });
  const sterge = page.getByRole('button', { name: 'Șterge' });

  await expect(sterge.within(rand)).toHaveCount(1);
  await expect(rand.getByRole('button', { name: 'Șterge' })).toHaveCount(1);
});

test('visible() ignoră mesajul de eroare ascuns', async ({ page }) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(eroare).toHaveCount(1);
  await expect(eroare.visible()).toHaveCount(0);
});
```

::: tip ✍️ Exercițiu de fixare 4.3 · 📘 Studiu individual
Rescrie al doilea test fără `visible()`, astfel încât să ruleze și pe Playwright 1.52.
:::

**🗝️ Rezolvare 4.3** *(încearcă singur înainte să citești)*

**📋 Cod 4.06** · 📄 `tests/s11/04-visible-within.spec.ts (test nou)`

```ts
test('filter({ visible: true }) funcționează și pe 1.52', async ({ page }) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(eroare.filter({ visible: true })).toHaveCount(0);
  await expect(eroare).toBeHidden();
});
```

Opțiunea `visible` din `filter()` există din 1.51, deci rulează și în Stage 2. `toBeHidden()` exprimă aceeași idee ca asertare, fără să numere.

### 4.4 `and()` și `or()` 📘 Studiu individual

- **`a.and(b)`** găsește elementele care se potrivesc cu **ambii** locatori. Util când un singur criteriu nu e suficient: „un checkbox **și** care are în etichetă «porro»”.
- **`a.or(b)`** găsește elementele care se potrivesc cu **oricare** dintre ei. Util când aplicația poate ajunge în două stări valide: „lista s-a încărcat **sau** a apărut mesajul de eroare”.

#### 🧪 Exemplu E2E 4.4 – Două criterii, două stări · 📘 Studiu individual

**📋 Cod 4.07** · 📄 `tests/s11/04-and-or.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('and(): checkbox-ul care are „porro” în etichetă', async ({ page }) => {
  const bifa = page.getByRole('checkbox').and(page.getByLabel(/porro/));
  await expect(bifa).toHaveCount(1);
});

test('or(): pagina ajunge într-o stare finală cunoscută', async ({ page }) => {
  const primulRand = page.getByRole('listitem').first();
  const eroare = page.getByText('Eroare la aducerea datelor!');
  await expect(primulRand.or(eroare)).toBeVisible();
});
```

::: tip ✍️ Exercițiu de fixare 4.4 · 📘 Studiu individual
De ce am folosit `first()` în locatorul `primulRand` din testul cu `or()`? Ce s-ar întâmpla fără el?
:::

**🗝️ Rezolvare 4.4** *(încearcă singur înainte să citești)*

Fără `first()`, `getByRole('listitem').or(eroare)` ar găsi 5 rânduri, iar `toBeVisible()` este strict: testul ar pica cu *strict mode violation*. Aici `first()` este acceptabil, pentru că testul nu verifică un rând anume, ci doar faptul că lista a început să se afișeze.

### 4.5 `first()`, `last()` și `nth()`: când poziția face parte din cerință

| Metodă | Acceptabilă când | Fragilă când |
|---|---|---|
| `first()` | cerința vorbește despre „primul” (ex. „cel mai recent mesaj”) sau orice element e bun (4.4) | vrei un element anume și îl alegi după poziție |
| `last()` | cerința spune „task-ul nou apare la final” | lista se sortează sau se filtrează |
| `nth(i)` | aproape niciodată în teste E2E | **interzis** în Zero Fragile Selectors Policy (Capitolul 5) |

#### ❌ Așa NU (poziția ca identitate)

**📋 Cod 4.08** · 📄 `❌ Fragment: rândul ales după index`

```ts
const randNou = page.locator('.task-item').nth(5);
// Dacă lista are 6 rânduri azi și 7 mâine, nth(5) e alt task.
// Dacă aplicația sortează după prioritate, task-ul nou nu mai e al 6-lea.
```

#### 🧪 Exemplu E2E 4.5 – „Task-ul nou apare la final” · 🟢 Live

**📋 Cod 4.09** · 📄 `tests/s11/04-pozitie.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('task-ul nou este ultimul rând din listă', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByRole('listitem');
  await expect(randuri).toHaveCount(5);

  await page.getByPlaceholder('validare login').fill('Apare la final');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  // Poziția ESTE cerința: last() este potrivit aici
  await expect(randuri.last()).toContainText('Apare la final');
  await expect(randuri.filter({ hasText: 'Apare la final' })).toHaveCount(1);
});
```

::: tip ✍️ Exercițiu de fixare 4.5 · 🟢 Live
De ce testul verifică și `filter({ hasText })`, nu doar `last()`?
:::

**🗝️ Rezolvare 4.5** *(încearcă singur înainte să citești)*

`last()` confirmă **poziția**, `filter({ hasText }).toHaveCount(1)` confirmă **unicitatea**: task-ul apare o singură dată (nu a fost desenat de două ori, de exemplu la un dublu-click pe Salvează). Cele două asertări verifică lucruri diferite.

### 4.6 Liste întregi: `toHaveCount`, `toContainText([...])`, `all()`

Asertările pe liste lucrează cu toată mulțimea și nu sunt stricte. Sunt mai rapide și mai clare decât o buclă cu câte o asertare pe element.

#### 🧪 Exemplu E2E 4.6 – Cele 5 task-uri inițiale, într-o singură asertare · 🟢 Live

**📋 Cod 4.10** · 📄 `tests/s11/04-liste.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
});

test('lista conține cele 5 task-uri inițiale, în ordine', async ({ page }) => {
  await expect(page.getByRole('listitem')).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
});

test('fiecare rând are un checkbox nebifat și un buton Șterge', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await expect(randuri).toHaveCount(5);
  for (const rand of await randuri.all()) {
    await expect(rand.getByRole('checkbox')).not.toBeChecked();
    await expect(rand.getByRole('button', { name: 'Șterge' })).toBeEnabled();
  }
});
```

::: warning ⚠️ `all()` nu așteaptă lista
`all()` întoarce elementele existente **în acel moment**, fără reîncercare. Pune întotdeauna o asertare ca `toHaveCount(5)` înaintea lui, altfel bucla poate rula pe o listă goală și testul trece fără să fi verificat nimic.
:::

::: tip ✍️ Exercițiu de fixare 4.6 · 🟢 Live
Șterge task-ul „fugiat veniam minus” și verifică, într-o singură asertare, lista celor 4 titluri rămase.
:::

**🗝️ Rezolvare 4.6** *(încearcă singur înainte să citești)*

**📋 Cod 4.11** · 📄 `tests/s11/04-liste.spec.ts (test nou)`

```ts
test('după ștergere rămân 4 task-uri, în aceeași ordine', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await randuri.filter({ hasText: 'fugiat veniam minus' })
    .getByRole('button', { name: 'Șterge' }).click();

  await expect(randuri).toContainText([
    'delectus aut autem',
    'quis ut nam facilis',
    'et porro tempora',
    'laboriosam mollitia',
  ]);
  await expect(randuri).toHaveCount(4);
});
```

`toContainText([...])` verifică faptul că lista are, **în ordine**, câte un element care conține fiecare fragment, deci poți folosi fragmente. Pentru că acceptă și elemente în plus între ele, adăugăm `toHaveCount(4)`. Varianta `toHaveText([...])` ar compara tot textul rândului, inclusiv „Medie” și „Șterge”.

### 4.7 💡 Știați că...?

::: tip 💡 Știați că…
- **`locator.all()` a apărut în Playwright 1.29** și, spre deosebire de asertări, nu așteaptă: întoarce ce există în acel moment (vezi avertismentul din 4.6).
- **`locator.or()` a apărut în Playwright 1.33**, iar opțiunile `hasNot` și `hasNotText` tot atunci. `and()` a venit în 1.34.
- **`locator.within()`** (1.64) rezolvă `first()` și `nth()` separat în fiecare părinte. `page.getByRole('cell').first().within(page.getByRole('row'))` înseamnă „prima celulă din **fiecare** rând”, adică o coloană întreagă.
- **Locatorii se pot descrie** pentru rapoarte: `rand.describe('Rândul task-ului urgent')` (Playwright 1.53) face ca pasul să apară cu acest nume în raportul HTML și în trace.
:::

### 4.8 📖 Poveste Aplicată: „Biblioteca”

::: info 📖 Raftul, cartea, pagina
Nu ceri bibliotecarului „a 347-a carte din clădire” (`nth(346)`). Ceri „secțiunea Informatică” (`getByRole('list')`), „cartea cu titlul «Testarea software»” (`filter({ hasText })`) și apoi „capitolul 3” (`getByRole('heading')`).
Dacă biblioteca primește 200 de cărți noi, poziția 347 devine altă carte. Raftul și titlul rămân aceleași. Iar când vrei „toate cărțile împrumutate” (`filter({ has: checked })`), nu le numeri una câte una: ceri lista.
:::

### 4.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Ai un tabel de comenzi cu un buton «Anulează» pe fiecare rând. Cum anulezi comanda #A-1027 fără să folosești XPath sau poziția rândului?”
:::

**Răspunsul tău de inginer:** *„Găsesc întâi rândul după ce îl identifică pentru utilizator, apoi butonul din rând: `page.getByRole('row').filter({ hasText: 'A-1027' }).getByRole('button', { name: 'Anulează' }).click()`. Filtrul poate rămâne ambiguu dacă există și comanda A-10270, așa că prefer `filter({ has: page.getByRole('cell', { name: 'A-1027', exact: true }) })`. După click, verific efectul: rândul nu mai există sau are statusul «Anulată», cu o asertare web-first. Codul nu depinde de ordinea rândurilor, de sortare sau de clasele CSS.”*

### 4.10 🤖 Mentalitatea de Inginer în Era AI: bucla „inteligentă”

::: warning 🛡️ QA vs. AI: `for` + `if` în loc de `filter`
**Capcana:** Asistenții AI scriu des bucle de tipul: `for (const r of await page.locator('li').all()) { if ((await r.textContent())?.includes(nume)) await r.locator('button').click(); }`. Codul pare logic, dar nu așteaptă lista, citește textul o singură dată și nu dă nicio eroare dacă rândul nu există: testul „trece” fără să fi șters nimic.
**Cum gândește un inginer QA:** O singură expresie declarativă face totul, cu auto-waiting și strict mode: `getByRole('listitem').filter({ hasText: nume }).getByRole('button', { name: 'Șterge' }).click()`. Inginerul cere AI-ului explicit: *„Fără bucle și fără textContent pentru a găsi elemente; folosește filter() și chaining.”*
**Valoarea ta pe piață:** Un test care trece când ar trebui să pice este mai periculos decât lipsa testului. Inginerul care recunoaște tiparul acesta în code review protejează toată echipa.
:::

### 4.11 Exerciții Practice

**Exercițiul 1 – Finalizatele, șterse.** Bifează task-urile 1 și 3, apoi șterge **doar** task-urile finalizate, folosind `filter({ has })`. Verifică faptul că rămân 3 rânduri, toate nebifate.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 4.12** · 📄 `tests/s11/04-exercitii.spec.ts`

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

test('ștergerea task-urilor finalizate', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  const bifat = page.getByRole('checkbox', { checked: true });
  await randuri.filter({ hasText: 'delectus' }).getByRole('checkbox').check();
  await randuri.filter({ hasText: 'fugiat' }).getByRole('checkbox').check();

  const finalizate = randuri.filter({ has: bifat });
  await expect(finalizate).toHaveCount(2);
  await finalizate.first().getByRole('button', { name: 'Șterge' }).click();
  await expect(finalizate).toHaveCount(1);
  await finalizate.first().getByRole('button', { name: 'Șterge' }).click();
  await expect(finalizate).toHaveCount(0);

  await expect(randuri).toHaveCount(3);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
});
```

Aici `first()` este corect: cerința este „șterge toate finalizatele”, nu un task anume, iar locatorul `finalizate` este reevaluat după fiecare ștergere.

**Exercițiul 2 – Doi filtri înlănțuiți.** Adaugă task-urile „Raport zilnic” (prioritate Ridicată) și „Raport lunar” (Medie). Găsește, cu două filtre înlănțuite, raportul care are prioritatea Ridicată.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 4.13** · 📄 `tests/s11/04-exercitii.spec.ts (test nou)`

```ts
test('două filtre: raportul cu prioritate ridicată', async ({ page }) => {
  const input = page.getByPlaceholder('validare login');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });

  await input.fill('Raport zilnic');
  await prioritate.selectOption('high');
  await salveaza.click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await input.fill('Raport lunar');
  await salveaza.click();
  await expect(page.getByRole('listitem')).toHaveCount(7);

  const urgent = page.getByRole('listitem')
    .filter({ hasText: 'Raport' })
    .filter({ hasText: 'Ridicată' });
  await expect(urgent).toHaveCount(1);
  await expect(urgent).toContainText('Raport zilnic');
});
```

După primul task, selectul revine automat la „Medie” (comportamentul v1.1), deci al doilea task are prioritatea implicită fără niciun `selectOption`.

**Exercițiul 3 – Numărătoare cu `hasNot`.** Verifică faptul că, după ce bifezi un singur task, există 4 rânduri active.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 4.14** · 📄 `tests/s11/04-exercitii.spec.ts (test nou)`

```ts
test('un task finalizat lasă 4 rânduri active', async ({ page }) => {
  await page.getByLabel('Finalizat: et porro tempora').check();
  const active = page.getByRole('listitem')
    .filter({ hasNot: page.getByRole('checkbox', { checked: true }) });
  await expect(active).toHaveCount(4);
});
```

## Capitolul 5: Fragil vs. robust – CSS, XPath și refactorizarea suitei

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Folosești CSS și XPath în Playwright (`css=`, `xpath=`) și știi în ce situații rare sunt justificate.
- Recunoști tiparele fragile: XPath absolut, clase de stil, indecși, ID-uri generate.
- Refactorizezi pas cu pas o suită existentă spre locatori orientați spre utilizator.
- Verifici critic locatorii propuși de Pick Locator și de Codegen.
- Compari abordarea Playwright cu Selenium, Cypress și Testing Library.
- Aplici **Zero Fragile Selectors & Clean Code Policy** cu scriptul `check-hygiene.mjs`.
:::

### 5.1 CSS și XPath în Playwright 📘 Studiu individual

`page.locator()` acceptă selectoare CSS și XPath. Playwright detectează automat XPath-ul când șirul începe cu `//` sau `..`; poți fi și explicit, cu prefixele `css=` și `xpath=`.

| Situație | Este justificat CSS / XPath? |
|---|---|
| Widget extern fără roluri și fără text (un grafic canvas, un editor terță parte) | da, ca ultimă soluție, izolat într-un singur loc |
| Cod moștenit, în tranziție | temporar, cu un tichet de refactorizare |
| Atribut semantic fără `getBy*` dedicat (ex. `[data-priority="high"]`) | acceptabil, dar preferă `filter` pe text |
| Butoane, câmpuri, checkbox-uri, titluri, liste | **nu**: există `getByRole` / `getByLabel` / `getByText` |

#### 🧪 Exemplu E2E 5.1 – Aceleași elemente, cu CSS și XPath · 📘 Studiu individual

Fișierul este în `tests/locator-lab/`, proiectul care conține intenționat tipare interzise de politica echipei (rulează doar la cerere).

**📋 Cod 5.01** · 📄 `tests/locator-lab/05-css-xpath.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('CSS și XPath funcționează, dar descriu structura', async ({ page }) => {
  await page.goto('/');
  const randuriCss = page.locator('#task-list > li.task-item');
  const randuriXpath = page.locator('xpath=//ul[@id="task-list"]/li');
  const randuriRol = page.getByRole('listitem');

  await expect(randuriCss).toHaveCount(5);
  await expect(randuriXpath).toHaveCount(5);
  await expect(randuriRol).toHaveCount(5);
});
```

::: tip ✍️ Exercițiu de fixare 5.1 · 📘 Studiu individual
Presupune că echipa de Frontend schimbă `<ul id="task-list">` în `<ol id="tasks">`. Care dintre cei trei locatori mai găsește rândurile?
:::

**🗝️ Rezolvare 5.1** *(încearcă singur înainte să citești)*

Doar `getByRole('listitem')`. CSS-ul depinde de `#task-list` și de clasa `.task-item`, iar XPath-ul de `ul` și de `@id="task-list"`. Elementele `<li>` dintr-un `<ol>` au tot rolul `listitem`, deci locatorul orientat spre utilizator nu observă schimbarea.

### 5.2 Anatomia unui locator fragil

![Figura 5.1 – Ce rezistă la un redesign CSS](/images/sessions/premium/session-11/06_redesign_css.png)

*Figura 5.1 – Ce rezistă la un redesign CSS*

#### ❌ Așa NU (XPath absolut copiat din DevTools)

**📋 Cod 5.02** · 📄 `❌ Fragment: „Copy full XPath” din DevTools`

```ts
await page.locator(
  'xpath=/html/body/main/section[2]/ul/li[1]/div/input',
).check();
// Depinde de: ordinea secțiunilor, existența <main>, poziția rândului,
// div-ul intermediar. O singură modificare de layout îl strică.
```

#### ✅ Așa DA (aceeași intenție, exprimată ca utilizator)

**📋 Cod 5.03** · 📄 `✅ Fragment: checkbox-ul primului task, după nume`

```ts
await page.getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
  .check();
// Depinde doar de ce vede utilizatorul: un checkbox pentru „delectus aut autem”.
```

| Tipar fragil | De ce se strică |
|---|---|
| XPath absolut (`/html/body/...`) | orice element nou în arbore schimbă calea |
| Clase de stil (`.btn-primary`, `.css-1x2y3z`) | se schimbă la redesign sau sunt generate la build |
| Indecși (`nth(5)`, `li[3]`, `:nth-child(2)`) | depind de ordine, sortare și numărul de elemente |
| ID-uri generate (`delete-btn-${Date.now()}`) | sunt altele la fiecare rulare |
| Texte lungi copiate integral | se schimbă la fiecare corectură de UX |

### 5.3 Refactorizarea suitei M10, treaptă cu treaptă 🟢 Live

Pornim de la bonusul temei M10: testul de validare și testele de prioritate generate dintr-un array. Codul a fost corect în S10, dar folosește testid-uri și o clasă CSS.

**📋 Cod 5.04** · 📄 `❌ Bonusul M10 (S10, 6.3) – înainte de refactorizare`

```ts
test('câmpul golit afișează eroarea și blochează salvarea', async ({ page }) => {
  const input = page.getByTestId('input-task-name');
  await input.fill('Text temporar');
  await input.clear();
  await expect(page.getByTestId('error-message'))
    .toHaveText('Numele task-ului nu poate fi gol!');
  await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
});

// ... în bucla priorităților:
const randNou = page.getByTestId('task-list').locator('.task-item').last();
await expect(randNou.locator('.priority-badge')).toHaveText(eticheta);
```

Refactorizăm în trei pași, rulând testele după fiecare pas:
1. **Formularul:** `input-task-name` → `getByPlaceholder`, `select-task-priority` → `getByLabel('Prioritate', { exact: true })`, `submit-task-btn` → `getByRole('button', { name: 'Salvează', exact: true })`.
2. **Mesajele:** `error-message` → `getByText(...)`. Textul mesajului devine chiar locatorul, deci asertarea `toHaveText` se transformă în `toBeVisible`.
3. **Lista:** `.locator('.task-item').last()` → `getByRole('listitem').filter({ hasText: nume })`; `.priority-badge` → `getByText(eticheta, { exact: true })` în rând.

#### 🧪 Exemplu E2E 5.3 – Bonusul M10, refactorizat · 🟢 Live

**📋 Cod 5.05** · 📄 `tests/s11/05-refactorizare-m10.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – validare și priorități (refactorizat S11)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('câmpul golit afișează eroarea și blochează salvarea', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('Text temporar');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Salvează', exact: true }),
    ).toBeDisabled();
  });

  const prioritati = [
    { valoare: 'low', eticheta: 'Scăzută' },
    { valoare: 'medium', eticheta: 'Medie' },
    { valoare: 'high', eticheta: 'Ridicată' },
  ];

  for (const { valoare, eticheta } of prioritati) {
    test(`task cu prioritatea ${eticheta}, afișat corect`, async ({ page }) => {
      const nume = `Task ${eticheta}`;
      await page.getByPlaceholder('validare login').fill(nume);
      await page.getByLabel('Prioritate', { exact: true }).selectOption(valoare);
      await page.getByRole('button', { name: 'Salvează', exact: true }).click();

      const rand = page.getByRole('listitem').filter({ hasText: nume });
      await expect(rand).toBeVisible();
      await expect(rand.getByText(eticheta, { exact: true })).toBeVisible();
      await expect(rand).toHaveAttribute('data-priority', valoare);
    });
  }
});
```

::: info 🔍 `toHaveAttribute('data-priority', …)` nu încalcă politica?
Nu. Politica interzice **locatorii** legați de structură (`locator('.…')`, XPath, `nth`). Aici atributul este verificat într-o **asertare**, pe un rând găsit semantic. Atributul `data-priority` este un contract explicit al aplicației v1.1 (S10, 4.1), nu un detaliu de stil.
:::

::: tip ✍️ Exercițiu de fixare 5.3 · 🟢 Live
În testul cu prioritatea „Medie”, `rand.getByText('Medie', { exact: true })` ar putea găsi mai mult de un element? Justifică.
:::

**🗝️ Rezolvare 5.3** *(încearcă singur înainte să citești)*

Nu. Căutarea este restrânsă la rândul „Task Medie”, iar în rând există o singură etichetă de prioritate. Titlul rândului este „Task Medie”, deci nu este identic cu „Medie”: `exact: true` îl exclude. Fără `exact`, titlul ar conține subșirul „Medie” și locatorul ar găsi două elemente.

### 5.4 Pick Locator și Codegen: verifică ce primești 📘 Studiu individual

Pick Locator (din Inspector, din extensia VS Code sau din UI Mode) și Codegen propun automat locatori. Sunt un punct de plecare excelent, dar alegerea lor are o limită: **nu cunosc intenția testului**. Când elementul are `data-testid`, ambele unelte îl preferă; pentru un task creat în test vor propune `getByTestId('delete-btn-1764432000123')`, care nu va mai exista la rularea următoare.

Checklist pentru orice locator generat:
1. Este pe treapta cea mai de sus posibilă? (rol → etichetă → placeholder → text → test id)
2. Conține date care se schimbă (ID-uri, date calendaristice, contoare)?
3. Este unic doar azi, din întâmplare, sau unic prin construcție (rând + element)?
4. Spune ceva despre comportament când îl citești în raport?

Din Playwright 1.59, `locator.normalize()` poate converti un locator spre bunele practici (test id-uri și roluri ARIA). Folosește-l ca sugestie, cu același checklist.

#### 🧪 Exemplu E2E 5.4 – Pick Locator pe un rând creat în test · 📘 Studiu individual

**📋 Cod 5.06** · 📄 `Terminal`

```bash
npx playwright codegen https://tasktracker.qualiadept.eu
# În browserul deschis: închide pop-up-ul, adaugă task-ul „Generat”,
# apoi alege „Pick locator” și dă click pe butonul Șterge al rândului nou.
```

**📋 Cod 5.07** · 📄 `Ce propune unealta (ilustrativ)`

```text
getByTestId('delete-btn-1764432000123')
```

::: tip ✍️ Exercițiu de fixare 5.4 · 📘 Studiu individual
Aplică checklist-ul pe locatorul propus și rescrie-l.
:::

**🗝️ Rezolvare 5.4** *(încearcă singur înainte să citești)*

Locatorul pică la punctul 2 (conține milisecundele din `Date.now()`) și la punctul 4 (raportul arată un număr, nu un task). Varianta corectă:

**📋 Cod 5.08** · 📄 `✅ Fragment: butonul Șterge al task-ului „Generat”`

```ts
page.getByRole('listitem').filter({ hasText: 'Generat' })
  .getByRole('button', { name: 'Șterge' });
```

### 5.5 Comparație: Selenium, Cypress, Testing Library 📘 Studiu individual

| Aspect | Selenium WebDriver | Cypress | Playwright |
|---|---|---|---|
| Locatori de bază | `By.id`, `By.cssSelector`, `By.xpath` | `cy.get(css)`, `cy.contains(text)` | `getByRole`, `getByLabel`, `getByText`, `getByTestId` |
| Roluri ARIA | nu nativ (doar prin XPath / CSS pe atribute) | prin pluginul Testing Library | nativ (`getByRole`) |
| Locatori relativi | `RelativeLocator` (Selenium 4: `above`, `toRightOf`) | `.within()`, `.find()` | chaining, `filter`, `within()` |
| Mai multe potriviri | `findElement` ia primul | acțiunea pică fără `{ multiple: true }` | strict mode: eroare clară |
| Așteptare | explicită (`WebDriverWait`) | retry automat | auto-waiting + asertări web-first |

**📋 Cod 5.09** · 📄 `Selenium (Java) – butonul Șterge al unui rând, cu XPath`

```java
WebElement buton = driver.findElement(By.xpath(
    "//li[.//span[text()='fugiat veniam minus']]//button"));
buton.click();
```

**📋 Cod 5.10** · 📄 `Cypress – același buton`

```js
cy.visit('https://tasktracker.qualiadept.eu');
cy.contains('li', 'fugiat veniam minus').find('button').click();
```

**📋 Cod 5.11** · 📄 `Playwright – același buton`

```ts
await page.getByRole('listitem').filter({ hasText: 'fugiat veniam minus' })
  .getByRole('button', { name: 'Șterge' }).click();
```

::: tip ✍️ Exercițiu de fixare 5.5 · 📘 Studiu individual
Ce verifică varianta Playwright în plus față de varianta Cypress de mai sus?
:::

**🗝️ Rezolvare 5.5** *(încearcă singur înainte să citești)*

Varianta Playwright verifică **rolul** elementelor (rândul este un `listitem`, ținta este un `button`) și **numele** butonului („Șterge”). Varianta Cypress caută orice `<li>` cu textul și orice `<button>` din el: dacă rândul ar avea două butoane, ar da click pe ambele sau ar pica, iar dacă butonul ar deveni un `<div>` clicabil, nu ar mai fi găsit, fără să explice de ce.

### 5.6 Zero Fragile Selectors & Clean Code Policy 🟢 Live

Din această sesiune, politica echipei (și regula 10 a temei M11) interzice, **oriunde în fișier, inclusiv în comentarii**:

| Interzis | De ce |
|---|---|
| `.locator('//…')`, `xpath=` | XPath: legat de structura DOM |
| `.locator('.…')`, `.locator('#…')` | clase și ID-uri CSS: legate de stil și implementare |
| `.locator('div…')`, `ul`, `li`, `span`, `button`, `input` | tag-uri HTML: legate de structură |
| `.nth(` | poziția ca identitate |
| `page.pause()`, `waitForTimeout()` | pauză de debug, așteptare fixă (S9–S10) |
| `{ force: true }` | ocolește verificările de actionability |
| URL absolut în `page.goto(...)` | ignoră `baseURL` |
| `expect(await …)` | asertare fără reîncercare |

Scriptul de igienă din S10 primește regulile noi. Folderele cu greșeli intenționate (`locator-lab`, `tema`) sunt ignorate când verifici tot folderul `tests/`, dar sunt verificate când le dai explicit ca argument.

**📋 Cod 5.12** · 📄 `scripts/check-hygiene.mjs`

```js
// Zero Fragile Selectors & Clean Code Policy (S11)
// Folosire: node scripts/check-hygiene.mjs [fișiere sau foldere...]
// Implicit verifică tests/, fără folderele cu greșeli intenționate.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const Q = `['"\`]`;
const REGULI = [
  { regex: new RegExp(`\\.locator\\(\\s*${Q}\\/\\/`), mesaj: 'XPath în locator' },
  { regex: /xpath=/, mesaj: 'XPath explicit' },
  { regex: new RegExp(`\\.locator\\(\\s*${Q}[.#]`), mesaj: 'clasă sau ID CSS' },
  {
    regex: new RegExp(`\\.locator\\(\\s*${Q}(?:div|ul|li|span|button|input)\\b`),
    mesaj: 'tag HTML în locator',
  },
  { regex: /\.nth\(/, mesaj: 'index nth()' },
  { regex: /\bpage\.pause\s*\(|\.pause\s*\(\s*\)/, mesaj: 'pauză de debug' },
  { regex: /\bwaitForTimeout\s*\(/, mesaj: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, mesaj: 'acțiune forțată' },
  {
    regex: new RegExp(`\\.goto\\(\\s*${Q}https?:\\/\\/`),
    mesaj: 'URL absolut în goto()',
  },
  { regex: /expect\(\s*await\b/, mesaj: 'asertare fără reîncercare' },
];
const IGNORATE_IMPLICIT = ['locator-lab', 'tema'];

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

#### 🧪 Exemplu E2E 5.6 – Scriptul rulat pe starter-ul temei · 🟢 Live

**📋 Cod 5.13** · 📄 `Terminal`

```bash
npm run check:hygiene                                         # tot folderul tests/
npm run check:hygiene -- tests/tema/task-tracker-locators.spec.ts
```

**📋 Cod 5.14** · 📄 `Rezultatul pentru starter-ul temei (liniile lungi sunt scurtate)`

```text
❌ tests/tema/task-tracker-locators.spec.ts:14  hard wait  →  await page.waitForTim…
❌ tests/tema/task-tracker-locators.spec.ts:17  XPath în locator  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:18  clasă sau ID CSS  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:19  clasă sau ID CSS  →  await page.lo…
❌ tests/tema/task-tracker-locators.spec.ts:22  clasă sau ID CSS  →  //         fă…
❌ tests/tema/task-tracker-locators.spec.ts:22  index nth()  →  //         fără .lo…
❌ tests/tema/task-tracker-locators.spec.ts:23  clasă sau ID CSS  →  const randNou …
❌ tests/tema/task-tracker-locators.spec.ts:23  index nth()  →  const randNou = pag…

8 problemă(e) găsite.
```

Observă linia 22, un comentariu din TODO 6: scriptul, la fel ca regula 10 a platformei, verifică **și comentariile**. Înainte de Submit, șterge toate comentariile TODO din starter.

::: tip ✍️ Exercițiu de fixare 5.6 · 🟢 Live
- Rulează scriptul pe tot folderul `tests/` al repository-ului S11. Ce rezultat obții și de ce?
- Rulează-l explicit pe `tests/locator-lab/`. Câte fișiere conțin probleme?
:::

**🗝️ Rezolvare 5.6** *(încearcă singur înainte să citești)*

**📋 Cod 5.15** · 📄 `Terminal`

```bash
npm run check:hygiene
npm run check:hygiene -- tests/locator-lab
```

Pe `tests/` scriptul raportează „nicio problemă”: exemplele, laboratorul și rezolvările respectă politica, iar `locator-lab` și `tema` sunt ignorate implicit. Pe `tests/locator-lab/` dat explicit, un singur fișier are probleme: `05-css-xpath.spec.ts` (CSS și XPath). Scriptul se termină cu exit code 1, exact ce ar bloca un pipeline de CI. `01-strict-gresit.spec.ts` trece scriptul: greșeala lui (un locator ambiguu) este de logică și o vede doar rularea testului.

### 5.7 💡 Știați că...?

::: tip 💡 Știați că…
- **XPath a apărut în 1999**, ca standard W3C pentru documente XML. A fost gândit pentru date structurate, nu pentru interfețe care se schimbă la fiecare sprint.
- **Multe framework-uri CSS-in-JS** (styled-components, Emotion) generează clase precum `css-1x2y3z`, care se schimbă la fiecare build. Un locator pe ele poate pica fără nicio modificare vizibilă.
- **Selenium 4 a adăugat locatori relativi** (`above`, `below`, `toLeftOf`, `toRightOf`, `near`), bazați pe poziția vizuală. Sunt utili, dar tot de layout depind.
- **Playwright a eliminat selectoarele `_react` și `_vue`** în versiunea 1.58. Echipa recomandă în locul lor locatorii orientați spre utilizator.
:::

### 5.8 📖 Poveste Aplicată: „Renovarea apartamentului”

::: info 📖 Mobila se mută, oamenii rămân
Ai o listă de instrucțiuni pentru prietenul care îți udă florile: „a treia cameră pe stânga, al doilea raft, ghiveciul din colț”. După renovare, camerele sunt altfel, iar prietenul udă un ghiveci gol.
Instrucțiunea bună este „ficusul din sufragerie”. Renovarea schimbă rafturile, nu ficusul. Un redesign CSS este o renovare: clasele, `div`-urile și ordinea se schimbă, iar butonul „Șterge” al task-ului tău rămâne același.
:::

### 5.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Moștenești o suită de 400 de teste Selenium cu XPath-uri absolute, care pică la fiecare release. Cum o migrezi, fără să oprești livrările?”
:::

**Răspunsul tău de inginer:** *„Nu rescriu totul deodată. Întâi măsor: ce teste pică cel mai des și din ce cauză. Pornesc cu testele critice care pică des și le rescriu în Playwright cu locatori orientați spre utilizator, iar cele vechi le scot doar după ce varianta nouă a rulat stabil câteva zile în CI. În paralel, stabilesc cu echipa de Frontend un contract: roluri și etichete accesibile pe elementele interactive și `data-testid` acolo unde nu există semantică. Adaug în pipeline un script de igienă care interzice XPath, clase CSS și `nth()` în fișierele noi, ca datoria tehnică să nu crească în timp ce o reduc.”*

### 5.10 🤖 Mentalitatea de Inginer în Era AI: refactorizare automată

::: warning 🛡️ QA vs. AI: refactorizarea care schimbă comportamentul
**Capcana:** Ceri AI-ului „rescrie testele cu getByRole” și primești cod curat, dar cu efecte ascunse: `nth(5)` devine `first()` (alt rând), un `toHaveCount(4)` dispare „pentru simplificare”, iar `exact: true` lipsește, deci „Salvează” se potrivește și cu „Se salvează...”. Testele trec, dar verifică altceva decât înainte.
**Cum gândește un inginer QA:** O refactorizare nu schimbă **ce** verifică testul, doar **cum** găsește elementele. Inginerul cere un diff pe pași mici, rulează suita după fiecare pas și verifică faptul că numărul de asertări a rămas același. Rulează apoi scriptul de igienă și, ideal, strică intenționat aplicația o dată, ca să vadă că testul nou pică acolo unde pica și cel vechi.
**Valoarea ta pe piață:** Echipele adoptă AI-ul pentru migrări mari. Inginerul care știe să verifice că o migrare păstrează acoperirea este cel căruia i se încredințează migrarea.
:::

### 5.11 Exerciții Practice

**Exercițiul 1 – Repară laboratorul.** Rescrie testul din `tests/locator-lab/05-css-xpath.spec.ts` astfel încât să treacă scriptul de igienă, păstrând cele trei verificări de număr într-una singură.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 5.16** · 📄 `tests/s11/05-exercitii.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('lista are 5 rânduri, fără CSS și fără XPath', async ({ page }) => {
  await page.goto('/');
  const lista = page.getByTestId('task-list');
  await expect(lista.getByRole('listitem')).toHaveCount(5);
});
```

`getByTestId('task-list')` (containerul, fără date în testid) înlocuiește `#task-list`, iar `getByRole('listitem')` înlocuiește `li.task-item`.

**Exercițiul 2 – Locatorul din DevTools.** Un coleg propune `page.locator('xpath=/html/body/main/section[1]/form/div/button')` pentru butonul de salvare. Scrie varianta corectă și explică, într-o frază, ce verifică în plus.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 5.17** · 📄 `tests/s11/05-exercitii.spec.ts (test nou)`

```ts
test('butonul de salvare, găsit după rol și nume', async ({ page }) => {
  await page.goto('/');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await expect(salveaza).toBeDisabled();
  await expect(salveaza).toHaveText('Salvează');
});
```

Varianta corectă verifică faptul că elementul este un buton și că se numește „Salvează”; XPath-ul ar găsi orice element aflat în acea poziție, chiar și după o schimbare de text sau de tip.

**Exercițiul 3 – Trei teste, o politică.** Rulează scriptul de igienă pe propriul tău fișier din tema M10 (`tests/task-tracker-e2e.spec.ts`). Ce reguli noi pică și cum le-ai rezolva?

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 5.18** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-e2e.spec.ts
```

Pe soluția de referință M10 pică regula „clasă sau ID CSS”, pe liniile cu `.locator('.task-item')` și `locator('.task-title')`. Rezolvarea: `getByRole('listitem')` în loc de `.locator('.task-item')`, `rand.getByText(titlu)` în loc de `.locator('.task-title')`, iar `checkbox-task-1` și `delete-btn-1` se înlocuiesc cu rândul filtrat după titlu plus `getByRole('checkbox')` / `getByRole('button', { name: 'Șterge' })`. Exact acesta este subiectul temei M11.

## Capitolul 6: Tema Sesiunii 11 & Platforma QualiAdept Cloud Evaluation

### 6.1 Tema pentru Acasă (Proiect Sesiunea 11)

#### 🎯 Obiectivul Temei

Refactorizezi o suită E2E „moștenită”, plină de selectoare fragile (XPath, clase CSS, indecși `.nth()`), într-o suită modernă și rezilientă în fișierul `tests/task-tracker-locators.spec.ts`. Aplici **Piramida Localizatorilor Playwright** (`getByRole`, `getByPlaceholder`, `getByLabel`, `getByText`, `getByTestId` doar ca plasă de siguranță), **chaining & `.filter({ hasText })`** pentru a opera pe rânduri create dinamic (cu ID generat prin `Date.now()`) și politica strictă **Zero Fragile Selectors & Clean Code**.

#### 🏢 Scenariul de Business

::: info 📝 Lead QA Architect-ul echipei îți scrie pe Slack:
„Suita ta din S10 a prins deja două regresii, dar echipa de Frontend pregătește un redesign CSS săptămâna viitoare: clasele `.task-item`, `.task-title`, `.task-check` și `.btn-delete` se vor schimba. Dacă testele depind de clase CSS sau XPath, ne pică tot pipeline-ul la primul refactor de stil. În plus, pentru un task nou creat în test, ID-ul din `data-testid` este generat cu `Date.now()`, deci nu îl poți hardcoda. Ia fișierul legacy `tests/task-tracker-locators.spec.ts`, rescrie-l exclusiv cu **locatori orientați spre utilizator** (`getByRole`, `getByPlaceholder`, `getByLabel`, `getByText`) și **filtrare pe rând (`.filter({ hasText })`)**, elimină orice `.locator(...)` CSS/XPath sau `.nth()` și asigură-te că toate cele 3 fluxuri (creare, finalizare, ștergere a unui task creat dinamic) trec verde în Chromium.”
:::

**Notă pentru execuție:** Lucrezi local, în proiectul `task-tracker-e2e` din S9/S10 (config-ul tău `playwright.config.ts` rămâne neschimbat), unde rulezi suita cu `npx playwright test tests/task-tracker-locators.spec.ts` împotriva aplicației **Task Tracker v1.1** (`https://tasktracker.qualiadept.eu`). Codul de pornire de mai jos este și în repository-ul sesiunii (**https://github.com/gdatcu/qualiadept-s11-locatori.git**), în `tests/tema/task-tracker-locators.spec.ts`; în proiectul tău îl salvezi ca `tests/task-tracker-locators.spec.ts`. Pe platforma `certify.qualiadept.eu`, Workspace-ul Modulului 11 are un singur fișier, `task-tracker-locators.spec.ts`, care pornește cu starter-ul legacy de mai jos și este evaluat în **două etape** (Stage 1: Static Hygiene Gate + Stage 2: execuție reală Playwright în Chromium). Atenție: starter-ul conține intenționat selectoare fragile (XPath, clase CSS, `.nth()`) și un `waitForTimeout()`. Toate trebuie eliminate complet, inclusiv din comentarii, înainte de Submit.

::: warning ⚠️ Înainte de Submit: șterge toate comentariile TODO
Comentariile TODO din starter conțin exemple de cod interzis (`waitForTimeout`, `.locator('.task-item')`, `.nth()`). Cerința 10 se verifică pe **tot textul** fișierului, inclusiv pe comentarii, deci un TODO uitat face ca toată tema să pice. Șterge-le pe măsură ce rezolvi fiecare pas.
:::

**📋 Cod 6.01** · 📄 `tests/tema/task-tracker-locators.spec.ts`

```ts
// Modulul 11 – Filosofia Localizatorilor (refactorizare din selectoare fragile)
// Completează TODO-urile 1–10. Șterge toate comentariile TODO înainte de Submit!
import { test, expect } from '@playwright/test';

// TODO 2: grupează toate testele într-un test.describe cu un titlu descriptiv.

// TODO 3: mută setup-ul într-un test.beforeEach care:
//   - înregistrează page.addLocatorHandler pentru butonul de închidere promo;
//   - navighează relativ cu await page.goto('/');
//   - așteaptă determinist cele 5 rânduri inițiale cu getByRole('listitem').

test('test', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000); // TODO 10: elimină hard wait-ul

  // TODO 4 + 5: getByPlaceholder, getByLabel / combobox și getByRole('button').
  await page.locator('//input[@id="task-name"]').fill('Audit locatori semantici');
  await page.locator('#task-priority').selectOption('high');
  await page.locator('.input-group button').click();

  // TODO 6: rândul nou cu getByRole('listitem').filter({ hasText: ... }),
  //         fără .locator('.task-item') și fără .nth().
  const randNou = page.locator('.task-item').nth(5);
  await expect(randNou).toBeVisible();
});

// TODO 7: un test de finalizare cu getByRole('checkbox')
//         (direct cu { name } sau prin chaining pe rândul filtrat).
// TODO 8: un test care creează un task nou (cu ID dinamic Date.now())
//         și îl șterge prin chaining: rândul filtrat +
//         .getByRole('button', { name: 'Șterge' }).click().
// TODO 9: minimum 3 teste izolate, cu titluri descriptive (minimum 8 caractere).
```

::: info 🔍 Ce rulează platforma în Stage 2
Runner-ul folosește **propriul** `playwright.config.ts`, blocat: `baseURL: 'https://tasktracker.qualiadept.eu'`, `testIdAttribute: 'data-testid'`, un singur proiect `chromium` (`devices['Desktop Chrome']`), `timeout: 30_000`, `expect: { timeout: 8_000 }`, `actionTimeout: 10_000`, `navigationTimeout: 15_000`, `retries: 0`, `workers: 1`, `fullyParallel: false`, `forbidOnly: true`. Fără retries, un test instabil pică din prima. Runner-ul are **Playwright 1.52**: nu folosi în temă metodele apărute după această versiune (`locator.visible()`, `locator.within()`, opțiunea `description` din `getByRole`, `page.ariaSnapshot()`).
:::

::: warning ⚠️ Diacriticele trebuie să fie identice cu cele din aplicație
Aplicația scrie „Șterge” și „Nu, mulțumesc” cu Ș și ț **cu virgulă dedesubt** (U+0218, U+021B). Dacă tastatura ta produce Ş sau ţ **cu sedilă**, Stage 1 poate trece, dar în Stage 2 locatorul nu găsește butonul și testul expiră. Copiază textele din aplicație sau din acest material.
:::

#### 📋 Cerințe Tehnice (Acceptance Criteria pentru platforma de validare)

1. **Importul runner-ului:** `import { test, expect } from '@playwright/test';`
2. **Organizarea suitei:** toate testele sunt grupate într-un `test.describe('<titlu descriptiv>', () => { ... })` cu un titlu de minimum 3 caractere.
3. **Setup-ul comun (`beforeEach`):** un `test.beforeEach(async ({ page }) => { ... })` care înregistrează `page.addLocatorHandler(...)` pentru pop-up-ul promoțional (`getByRole('button', { name: /Nu, mulțumesc/i })` sau `getByTestId('close-promo-btn')`), navighează relativ cu `await page.goto('/')` și confirmă încărcarea celor 5 rânduri inițiale folosind `page.getByRole('listitem')`.
4. **Locatori semantici pentru formular:** completezi numele task-ului cu `getByPlaceholder(...)` (sau `getByRole('textbox')`) și alegi prioritatea `'high'` (sau `'Ridicată'`) folosind `getByLabel('Prioritate')` sau `getByRole('combobox', { name: /Prioritate/i })`.
5. **Buton orientat spre utilizator:** verifici și apeși butonul de salvare folosind `getByRole('button', { name: /Salvează/i })`, cu verificarea stării `toBeDisabled()` / `toBeEnabled()`.
6. **Filtrare semantică a rândurilor (`.filter({ hasText })`):** localizezi rândul unui task fără clase CSS și fără `.nth()`, folosind `page.getByRole('listitem').filter({ hasText: ... })`, și verifici afișarea etichetei de prioritate (`getByText('Ridicată')` sau `toContainText('Ridicată')`).
7. **Checkbox semantic (`getByRole('checkbox')`):** într-un test dedicat, bifezi și debifezi un task folosind `getByRole('checkbox', ...)` (direct cu `{ name: /Finalizat: .../i }` sau prin chaining din rândul filtrat), urmat de `check()` + `toBeChecked()` și `uncheck()` + `not.toBeChecked()`.
8. **Chaining pentru ștergere dinamică:** creezi un task nou (al cărui `data-testid` este generat dinamic cu `Date.now()`), îi izolezi rândul cu `getByRole('listitem').filter({ hasText: ... })`, apeși butonul `Șterge` prin chaining (`.getByRole('button', { name: /Șterge/i }).click()`) și confirmi dispariția rândului (`toHaveCount(0)`, `not.toBeAttached()`, `toBeHidden()` sau `not.toBeVisible()`).
9. **Structura suitei:** cel puțin 3 teste independente de forma `test('...', async ({ page }) => { ... })`, fiecare cu un titlu descriptiv de minimum 8 caractere (nu `'test'`).
10. **Zero Fragile Selectors & Clean Code Policy (regulă strictă QA):** în fișier sunt interzise selectoarele fragile (`.locator('//`, `xpath=`, `.locator('.`, `.locator('#`, `.locator('div|ul|li|span|button|input`, `.nth(`), precum și anti-pattern-urile din S9–S10 (`page.pause()`, `waitForTimeout()`, `{ force: true }`, URL-uri absolute în `page.goto(...)`, `expect(await ...)`). Orice apariție, **inclusiv într-un comentariu**, duce la eșuarea validării automate.

#### 💡 Analogie QA Automation (De ce este vital pentru următoarele sesiuni)

- **Legătura cu S9 & S10:** Păstrezi exact arhitectura din S9 (`playwright.config.ts`) și structura `describe` + `beforeEach` + `addLocatorHandler` din S10, dar elimini complet dependența de clase CSS (`.task-item`, `.task-title`) și ID-uri hardcodate (`delete-btn-1`, `checkbox-task-1`).
- **În Sesiunea 12 (Web-First Assertions):** Pe exact acești locatori semantici vei construi asertări avansate de stare, vizibilitate, iFrames și dialoguri native ale browserului.
- **În Sesiunea 13 (Page Object Model):** Locatorii definiți astăzi (`getByPlaceholder`, `getByLabel`, `getByRole`, `getByRole('listitem').filter({ hasText })`) devin proprietățile `private readonly` din clasa `TaskTrackerPage` și metodele `adaugaTask(nume, prioritate)`, `finalizeazaTask(nume)`, `stergeTask(nume)`, care identifică orice task după nume, nu după un ID numeric fragil.
- **În Sesiunea 19 (CI/CD):** Suita rulează headless în GitHub Actions și rezistă la redesign-urile CSS ale aplicației, fără teste flaky.

#### Cum te Auto-Validezi (Predarea Temei)

**Pasul 1:** Rulează local suita și verifică raportul HTML.

**📋 Cod 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-locators.spec.ts --project=chromium
npx playwright show-report
```

**Pasul 2:** Verifică igiena codului (fără selectoare fragile, fără `page.pause()` sau `waitForTimeout()`). Dacă lucrezi în proiectul din S9/S10, copiază întâi versiunea nouă a `scripts/check-hygiene.mjs` din repository-ul S11 (5.6); scriptul din S10 nu cunoaște regulile de selectoare.

**📋 Cod 6.03** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-locators.spec.ts
```

**Pasul 3:** Accesează `certify.qualiadept.eu` și autentifică-te cu contul tău de GitHub.

**Pasul 4:** În Tabloul de Bord, deschide **Modulul 11 – Filosofia Localizatorilor** și apasă **Deschide Workspace**.

**Pasul 5:** Lipește conținutul fișierului `tests/task-tracker-locators.spec.ts` în editorul `task-tracker-locators.spec.ts` și apasă **Submit**.

**Pasul 6 (Feedback Two-Stage):** Platforma rulează mai întâi **Stage 1 (Static Hygiene Gate)** în aproximativ 50 ms. Dacă toate cele 10 verificări statice trec, trimite automat suita către **Stage 2 (Playwright Cloud Runner, Chromium real)**, împotriva `https://tasktracker.qualiadept.eu`. La 100% în ambele etape primești bannerul verde și se deblochează Modulul 12. Dacă Stage 1 nu trece, runner-ul nu mai pornește: citește mesajul criteriului, corectează local și retrimite.

### 6.2 Provocarea Bonus (Nivel Mid): Strict Mode, `filter({ has })` și `getByRole('heading')`

Adaugă în același `describe` (bonusul nu este verificat de platformă):
- un test care verifică antetul aplicației cu `getByRole('heading', { name: 'QA Task Tracker', level: 1 })` și statusul rețelei cu `getByText('API Online')`;
- un test care **bifează două task-uri** (de exemplu „delectus aut autem” și „et porro tempora”), apoi folosește `page.getByRole('listitem').filter({ has: page.getByRole('checkbox', { checked: true }) })` pentru a verifica, cu `toHaveCount(2)`, că exact două task-uri sunt marcate ca finalizate.

### 6.3 🗝️ Cheile de Rezolvare (Soluții & Explicații)

**Regula de Aur:** nu citi soluția înainte de a încerca singur cel puțin 30 de minute!

**📋 Cod 6.04** · 📄 `tests/task-tracker-locators.spec.ts (soluție)`

```ts
import { test, expect } from '@playwright/test';                   // Cerința 1

test.describe('Task Tracker – Locatori semantici și filtrare (M11)', () => {
  test.beforeEach(async ({ page }) => {                            // Cerința 3
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  // Cerința 9: titluri descriptive, fiecare test izolat
  test('creează un task urgent cu locatori semantici', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...'); // 4
    const prioritate = page.getByLabel('Prioritate', { exact: true });   // 4
    const salveaza = page.getByRole('button', {                          // 5
      name: 'Salvează',
      exact: true,
    });

    await expect(salveaza).toBeDisabled();
    await input.fill('Audit locatori semantici');
    await prioritate.selectOption('high');
    await expect(salveaza).toBeEnabled();
    await salveaza.click();

    const randNou = page.getByRole('listitem')                           // 6
      .filter({ hasText: 'Audit locatori semantici' });
    await expect(randNou).toBeVisible();
    await expect(randNou.getByText('Ridicată')).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  test('bifează și debifează un task prin checkbox', async ({ page }) => {
    const rand = page.getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const bifa = rand.getByRole('checkbox');                             // 7

    await bifa.check();
    await expect(bifa).toBeChecked();
    await bifa.uncheck();
    await expect(bifa).not.toBeChecked();
  });

  test('creează și șterge un task cu ID dinamic', async ({ page }) => {
    const numeTask = 'Task temporar de șters';
    await page.getByPlaceholder('ex: Testare validare login...').fill(numeTask);
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const rand = page.getByRole('listitem').filter({ hasText: numeTask }); // 8
    await expect(rand).toBeVisible();

    await rand.getByRole('button', { name: 'Șterge' }).click();          // 8
    await expect(rand).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });
});
```

| Cerința | De ce este scrisă așa |
|---|---|
| 3 | `getByRole('button', { name: 'Nu, mulțumesc' })` și `getByRole('listitem')` elimină complet `.locator('.task-item')` din `beforeEach`. `toHaveCount(5)` face ordinea deterministă: nu acționăm până nu sosesc datele GET. |
| 4–5 | În Task Tracker v1.1, `<input>` are `placeholder`, `<select>` are `aria-label="Prioritate"`, iar butonul are rolul implicit `button` cu numele accesibil „Salvează”. `exact: true` este explicat în caseta de mai jos. |
| 6 | `.filter({ hasText })` pe `getByRole('listitem')` rezistă la schimbarea ordinii rândurilor și la redenumirea claselor CSS, spre deosebire de `.nth(5)`. |
| 7 | `rand.getByRole('checkbox')` (sau `page.getByRole('checkbox', { name: /Finalizat: delectus aut autem/i })`) folosește direct arborele de accesibilitate. |
| 8 | Pentru un task creat în timpul testului, `app.js` generează `delete-btn-${Date.now()}`. Chaining-ul `rand.getByRole('button', { name: 'Șterge' })` rezolvă problema reală a ID-urilor dinamice fără să depindă de `data-testid`. API-ul public răspunde cu 200 și la DELETE pe un ID inexistent, deci rândul este eliminat. |
| 10 | Interzicerea selectoarelor CSS/XPath și a `.nth()` garantează că toată suita respectă filosofia Playwright. Comentariile soluției nu conțin niciun cuvânt interzis. |

::: info 🔍 De ce `exact: true` la „Salvează” și la „Prioritate”?
Fără `exact`, numele se potrivește ca **subșir, fără majuscule**. Două consecințe concrete în Task Tracker:
- În timpul cererii POST, butonul se numește „Se salvează...”, iar `{ name: 'Salvează' }` îl găsește și atunci. Pentru a verifica sigur că butonul a revenit la starea inițială, numele trebuie să fie identic.
- Fiecare checkbox are eticheta „Finalizat: &lt;titlu&gt;”. Un task numit „Verific prioritatea” face ca `getByLabel('Prioritate')` să găsească **două** elemente (strict mode violation). `getByLabel('Prioritate', { exact: true })` găsește doar selectul.
Ambele variante sunt acceptate de platformă; `exact: true` este cea robustă.
:::

**Soluție – Provocarea Bonus:**

**📋 Cod 6.05** · 📄 `tests/task-tracker-locators.spec.ts (bonus, în același describe)`

```ts
  test('antetul aplicației și statusul rețelei sunt afișate', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'QA Task Tracker', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText('API Online')).toBeVisible();
  });

  test('exact două task-uri bifate apar ca finalizate', async ({ page }) => {
    await page.getByRole('checkbox', { name: /Finalizat: delectus/ }).check();
    await page.getByRole('checkbox', { name: /Finalizat: et porro/ }).check();

    const finalizate = page.getByRole('listitem').filter({
      has: page.getByRole('checkbox', { checked: true }),
    });
    await expect(finalizate).toHaveCount(2);
  });
```

Locatorul din `has` este evaluat relativ la fiecare rând, deci rândurile păstrate sunt exact cele care conțin un checkbox bifat. Dacă nu bifai nimic înainte, `toHaveCount(2)` ar fi picat după 8 secunde (timeout-ul `expect` din Stage 2).

## Capitolul 7: Workbook S11 – Exerciții progresive

📈 **Scopul acestui capitol:** exersezi locatorii orientați spre utilizator pe Task Tracker v1.1, de la simplu la complex. Fiecare exercițiu este urmat de rezolvarea completă. Toate rezolvările respectă **Zero Fragile Selectors & Clean Code Policy** și sunt în repository, în `tests/s11/`.

### 💻 Exercițiul 1: Cartea de vizită a paginii

**Misiunea ta:** Într-un singur test, verifică starea inițială a paginii doar cu `getByRole`, `getByPlaceholder` și `getByText`: titlul de nivel 1, statusul „API Online”, cele două titluri de nivel 2 în ordine, câmpul gol, prioritatea implicită `medium`, butonul „Salvează” dezactivat și cele 5 rânduri.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 7.01** · 📄 `tests/s11/07-wb1-carte-de-vizita.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('starea inițială a aplicației, citită ca un utilizator', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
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

### 💻 Exercițiul 2: Bifă după nume

**Misiunea ta:** Bifează task-urile 2 și 4 folosind `getByLabel` cu numele lor complete, apoi verifică: 2 checkbox-uri bifate, 3 nebifate, iar titlurile task-urilor bifate au clasa `completed`.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 7.02** · 📄 `tests/s11/07-wb2-bifa-dupa-nume.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('două task-uri bifate prin eticheta lor', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');

  const titluri = ['quis ut nam facilis et officia qui', 'et porro tempora'];
  for (const titlu of titluri) {
    await page.getByLabel(`Finalizat: ${titlu}`).check();
  }

  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(3);
  for (const titlu of titluri) {
    await expect(page.getByText(titlu, { exact: true })).toHaveClass(/completed/);
  }
});
```

### 💻 Exercițiul 3: Trei priorități, un test

**Misiunea ta:** Dintr-un array de obiecte, adaugă trei task-uri („Unu – Scăzută”, „Doi – Medie”, „Trei – Ridicată”) cu prioritățile corespunzătoare. Verifică pentru fiecare rând eticheta de prioritate și, la final, numărul total de rânduri.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 7.03** · 📄 `tests/s11/07-wb3-trei-prioritati.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const taskuri = [
  { nume: 'Unu – Scăzută', valoare: 'low', eticheta: 'Scăzută' },
  { nume: 'Doi – Medie', valoare: 'medium', eticheta: 'Medie' },
  { nume: 'Trei – Ridicată', valoare: 'high', eticheta: 'Ridicată' },
];

test('trei task-uri cu priorități diferite', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByRole('listitem');
  await expect(randuri).toHaveCount(5);

  for (const [i, { nume, valoare, eticheta }] of taskuri.entries()) {
    await page.getByPlaceholder('validare login').fill(nume);
    await page.getByLabel('Prioritate', { exact: true }).selectOption(valoare);
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(randuri).toHaveCount(6 + i);

    const rand = randuri.filter({ hasText: nume });
    await expect(rand.getByText(eticheta, { exact: true })).toBeVisible();
  }
  await expect(randuri).toHaveCount(8);
});
```

Asertarea `toHaveCount(6 + i)` din buclă este importantă: așteaptă ca POST-ul să se termine înainte de următorul task. Fără ea, al doilea `fill` ar putea porni cât timp butonul este încă „Se salvează...”.

### 💻 Exercițiul 4: Active și finalizate

**Misiunea ta:** Bifează trei task-uri, verifică 3 finalizate și 2 active cu `filter({ has })` / `filter({ hasNot })`, apoi debifează unul și verifică noile numere.

**🗝️ Rezolvare – Exercițiul 4** *(încearcă singur înainte să citești)*

**📋 Cod 7.04** · 📄 `tests/s11/07-wb4-active-finalizate.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('numărătoarea task-urilor active și finalizate', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');

  const randuri = page.getByRole('listitem');
  const bifat = page.getByRole('checkbox', { checked: true });
  const finalizate = randuri.filter({ has: bifat });
  const active = randuri.filter({ hasNot: bifat });

  for (const fragment of ['delectus', 'fugiat', 'laboriosam']) {
    await randuri.filter({ hasText: fragment }).getByRole('checkbox').check();
  }
  await expect(finalizate).toHaveCount(3);
  await expect(active).toHaveCount(2);

  await randuri.filter({ hasText: 'fugiat' }).getByRole('checkbox').uncheck();
  await expect(finalizate).toHaveCount(2);
  await expect(active).toHaveCount(3);
});
```

### 💻 Exercițiul 5: Șterge tot ce conține cuvântul „et”

**Misiunea ta:** Șterge toate task-urile al căror titlu conține cuvântul întreg „et”. Folosește un filtru regex cu granițe de cuvânt (ca filtrul să nu prindă, pe viitor, cuvinte precum „etapă” sau „buget”) și o buclă care așteaptă după fiecare ștergere.

**🗝️ Rezolvare – Exercițiul 5** *(încearcă singur înainte să citești)*

**📋 Cod 7.05** · 📄 `tests/s11/07-wb5-sterge-cu-filtru.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('ștergerea tuturor task-urilor care conțin cuvântul „et”', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);

  const cuEt = page.getByRole('listitem').filter({ hasText: /\bet\b/ });
  await expect(cuEt).toHaveCount(3);

  for (let ramase = 3; ramase > 0; ramase--) {
    await cuEt.first().getByRole('button', { name: 'Șterge' }).click();
    await expect(cuEt).toHaveCount(ramase - 1);
  }
  await expect(page.getByRole('listitem')).toContainText([
    'delectus aut autem',
    'fugiat veniam minus',
  ]);
});
```

`\b` marchează granița de cuvânt: „et” din „facilis et officia” se potrivește, dar un task nou numit „Buget 2027” nu ar fi șters. Azi, cele trei rânduri găsite sunt aceleași ca la `hasText: 'et'` (1.3); diferența apare când datele se schimbă. Bucla nu folosește `count()` ca condiție, pentru că `count()` nu așteaptă: după click, rândul mai este în DOM până răspunde DELETE-ul.

### 💻 Exercițiul 6: Redesign simulat

**Misiunea ta:** Simulează un redesign: redenumește, din browser, ID-urile `task-list`, `task-name` și `task-priority` (adaugă sufixul `-v2`). Demonstrează că un flux complet (creare cu prioritate, bifare, ștergere) trece în continuare cu locatorii tăi.

**🗝️ Rezolvare – Exercițiul 6** *(încearcă singur înainte să citești)*

**📋 Cod 7.06** · 📄 `tests/s11/07-wb6-redesign-simulat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('locatorii semantici rezistă la schimbarea ID-urilor', async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);

  // „Redesign”: ID-urile se schimbă; aplicația păstrează referințele JS
  await page.evaluate(() => {
    for (const id of ['task-list', 'task-name', 'task-priority']) {
      document.getElementById(id)?.setAttribute('id', `${id}-v2`);
    }
  });

  await page.getByPlaceholder('validare login').fill('După redesign');
  await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem').filter({ hasText: 'După redesign' });
  await expect(rand.getByText('Ridicată', { exact: true })).toBeVisible();
  await rand.getByRole('checkbox').check();
  await expect(rand.getByRole('checkbox')).toBeChecked();
  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).toHaveCount(0);
});
```

Codul din `page.evaluate` rulează **în aplicație**, nu este un locator: simulează munca echipei de Frontend. Am ales ID-urile pentru că `app.js` păstrează elementele în variabile la pornire, deci aplicația funcționează și după redenumire. Un locator CSS ca `#task-list` ar fi picat imediat.

### 💻 Exercițiul 7: Marea finală – suita fără niciun selector CSS

**Misiunea ta:** Scrie o suită completă, organizată cu `test.describe` și `beforeEach`, care folosește funcții ajutătoare tipizate (pregătire pentru POM din S13): `randul(page, nume)` întoarce `Locator`-ul rândului, iar `adaugaTask(page, nume, prioritate)` creează un task și așteaptă rândul. Acoperă: creare cu fiecare prioritate, finalizare, ștergere, validare și starea butonului în timpul salvării. Rulează la final scriptul de igienă pe fișier.

**🗝️ Rezolvare – Exercițiul 7** *(încearcă singur înainte să citești)*

**📋 Cod 7.07** · 📄 `tests/s11/07-wb7-marea-finala.spec.ts`

```ts
import { test, expect, type Page, type Locator } from '@playwright/test';

type Prioritate = 'low' | 'medium' | 'high';
const ETICHETE: Record<Prioritate, string> = {
  low: 'Scăzută', medium: 'Medie', high: 'Ridicată',
};

const randul = (page: Page, nume: string): Locator =>
  page.getByRole('listitem').filter({ hasText: nume });

const adaugaTask = async (
  page: Page, nume: string, prioritate: Prioritate = 'medium',
): Promise<Locator> => {
  await page.getByPlaceholder('validare login').fill(nume);
  await page.getByLabel('Prioritate', { exact: true }).selectOption(prioritate);
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  const rand = randul(page, nume);
  await expect(rand).toBeVisible();
  return rand;
};

test.describe('Task Tracker – Marea finală S11 (zero selectoare CSS)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  for (const prioritate of ['low', 'medium', 'high'] as const) {
    test(`creare cu prioritatea ${ETICHETE[prioritate]}`, async ({ page }) => {
      const rand = await adaugaTask(page, `Final ${prioritate}`, prioritate);
      await expect(rand.getByText(ETICHETE[prioritate], { exact: true }))
        .toBeVisible();
      await expect(rand).toHaveAttribute('data-priority', prioritate);
    });
  }

  test('finalizarea unui task nou prin checkbox', async ({ page }) => {
    const rand = await adaugaTask(page, 'De finalizat');
    await rand.getByRole('checkbox').check();
    await expect(rand.getByText('De finalizat')).toHaveClass(/completed/);
  });

  test('ștergerea unui task nou cu ID dinamic', async ({ page }) => {
    const rand = await adaugaTask(page, 'De șters în finală');
    await rand.getByRole('button', { name: 'Șterge' }).click();
    await expect(rand).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('validarea câmpului gol', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('x');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
  });

  test('butonul revine la „Salvează” după POST', async ({ page }) => {
    await adaugaTask(page, 'Starea butonului');
    const buton = page.getByRole('button', { name: /salvează/i });
    await expect(buton).toHaveText('Salvează');
    await expect(buton).toBeDisabled();
  });
});
```

**📋 Cod 7.08** · 📄 `Terminal`

```bash
npx playwright test tests/s11/07-wb7-marea-finala.spec.ts --project=s11-exemple
npm run check:hygiene -- tests/s11/07-wb7-marea-finala.spec.ts
```

Suita are 7 teste (3 generate din buclă + 4), toate izolate prin `beforeEach`. Funcțiile `randul` și `adaugaTask` sunt primul pas spre clasa `TaskTrackerPage` din Sesiunea 13: același cod, mutat într-o clasă. Scriptul de igienă raportează „nicio problemă”. În ultimul test, regex-ul `/salvează/i` găsește butonul indiferent de stare, iar `toHaveText('Salvează')` confirmă, cu reîncercare, că a revenit la textul inițial.

## Capitolul 8: Laborator E2E – Suite Playwright gata de rulat

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Rulezi un proiect Playwright multi-proiect în care **niciun test** nu folosește CSS, XPath sau `nth()`.
- Aplici locatorii orientați spre utilizator pe trei aplicații diferite: Task Tracker, TodoMVC și SauceDemo.
- Recunoști diferențele de semantică între aplicații (de exemplu, `listitem` și în subsolul TodoMVC).
- Folosești proiectele „la cerere” (`default: false`) pentru codul cu greșeli intenționate.
- Diagnostichezi rapid erorile tipice de locator: 0 potriviri, *strict mode violation*, diacritice greșite.
:::

### 8.1 Ce conține laboratorul

Laboratorul este în `S11 - Laborator E2E.zip` și în repository-ul public **https://github.com/gdatcu/qualiadept-s11-locatori.git**.

**📋 Cod 8.01** · 📄 `Structura repository-ului`

```text
qualiadept-s11-locatori/
├── playwright.config.ts          ← 8 proiecte (2 doar la cerere)
├── package.json                  ← scripturi npm
├── scripts/check-hygiene.mjs     ← Zero Fragile Selectors & Clean Code Policy
├── task-tracker/                 ← copia locală a Task Tracker v1.1
└── tests/
    ├── helpers/chaos.ts          ← handler-ul pop-up-ului, cu getByRole
    ├── s11/                      ← exemplele și rezolvările din capitolele 1–7
    ├── task-tracker/             ← Suita A (Chromium, Firefox, WebKit)
    ├── todomvc/                  ← Suita B (aplicație publică)
    ├── saucedemo/                ← Suita C (aplicație publică)
    ├── locator-lab/              ← greșeli intenționate (la cerere)
    └── tema/                     ← starter-ul temei M11 (la cerere)
```

::: warning ⚠️ Site-urile publice se pot schimba
TodoMVC (`demo.playwright.dev`) și SauceDemo (`saucedemo.com`) sunt aplicații de antrenament întreținute de alte echipe. Textele, atributele sau structura lor se pot schimba fără anunț. Testele pe ele sunt pentru exercițiu și **nu intră în CI-ul echipei**; Suita A rulează pe aplicația noastră.
:::

### 8.2 Pornirea laboratorului pas cu pas

**📋 Cod 8.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s11-locatori.git
cd qualiadept-s11-locatori
npm install
npx playwright install
npm test
```

**📋 Cod 8.03** · 📄 `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

const TASK_TRACKER_URL = process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const RULARE_LOCALA = /localhost|127\.0\.0\.1/.test(TASK_TRACKER_URL);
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
    // Suita A – Task Tracker v1.1, pe cele trei motoare de browser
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
      name: 's11-exemple',
      testDir: './tests/s11',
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
    // Suita C – SauceDemo, care folosește atributul data-test
    {
      name: 'saucedemo',
      testDir: './tests/saucedemo',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
        testIdAttribute: 'data-test',
      },
    },
    // Doar la cerere (default: false): greșeli intenționate și starter-ul temei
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

  // Doar local (BASE_URL=http://localhost:3000): pornim copia din ./task-tracker
  webServer: RULARE_LOCALA
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

**📋 Cod 8.04** · 📄 `package.json`

```json
{
  "name": "qualiadept-s11-locatori",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Sesiunea 11: Filosofia Localizatorilor",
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

| Script | Ce rulează |
|---|---|
| `npm test` | Proiectele implicite: Suita A × 3 browsere, exemplele, TodoMVC, SauceDemo |
| `npm run test:tracker` | Doar Suita A, pe cele 3 browsere |
| `npm run test:exemple` | Exemplele și rezolvările din capitolele 1–7 |
| `npm run test:lab` | `locator-lab`: testele care pică intenționat sau încalcă politica |
| `npm run test:tema` | Starter-ul temei (după ce ai rezolvat TODO-urile) |
| `npm run check:hygiene` | Zero Fragile Selectors & Clean Code Policy pe `tests/` |

**📋 Cod 8.05** · 📄 `tests/helpers/chaos.ts`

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

### 8.3 Suita A – Task Tracker v1.1

| Fișier | Ce acoperă |
|---|---|
| `roluri.spec.ts` | Structura paginii în arborele de accesibilitate, nume accesibile, `toHaveRole` |
| `formular-semantic.spec.ts` | Formularul fără testid: placeholder, etichetă, rol, `exact: true` |
| `lista-filtrare.spec.ts` | `filter` (`hasText`, `has`, `hasNot`), ștergerea unui task cu ID dinamic, liste întregi |
| `a11y-harta.spec.ts` | `toMatchAriaSnapshot` pe antet, numele tuturor checkbox-urilor, golurile documentate |
| `chaos-semantic.spec.ts` | Pop-up-ul Chaos găsit după titlu și buton, determinist cu `page.clock` |

#### A1. Roluri și nume accesibile

**📋 Cod 8.06** · 📄 `tests/task-tracker/roluri.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – roluri și nume accesibile', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('structura paginii: banner, main, titluri, listă', async ({ page }) => {
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 }))
      .toHaveText('QA Task Tracker');
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
    await expect(page.getByRole('list')).toHaveCount(1);
  });

  test('controalele formularului au rolul și numele corecte', async ({ page }) => {
    await expect(page.getByRole('combobox', { name: 'Prioritate' }))
      .toHaveValue('medium');
    await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
      .toBeDisabled();
    await expect(page.getByTestId('input-task-name')).toHaveRole('textbox');
  });

  test('fiecare rând are un checkbox și un buton Șterge', async ({ page }) => {
    await expect(page.getByRole('checkbox')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Șterge' })).toHaveCount(5);
  });
});
```

#### A2. Formularul, fără testid

**📋 Cod 8.07** · 📄 `tests/task-tracker/formular-semantic.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – formularul cu locatori semantici', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('butonul se activează la prima literă', async ({ page }) => {
    const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
    await expect(salveaza).toBeDisabled();
    await page.getByPlaceholder('validare login').fill('A');
    await expect(salveaza).toBeEnabled();
  });

  test('un task urgent apare cu eticheta Ridicată', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – urgent');
    await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const rand = page.getByRole('listitem').filter({ hasText: 'Lab – urgent' });
    await expect(rand.getByText('Ridicată', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Prioritate', { exact: true }))
      .toHaveValue('medium');
  });

  test('câmpul golit afișează eroarea', async ({ page }) => {
    const input = page.getByPlaceholder('validare login');
    await input.fill('temporar');
    await input.clear();
    await expect(page.getByText('Numele task-ului nu poate fi gol!'))
      .toBeVisible();
  });
});
```

#### A3. Lista: filtrare și ștergere dinamică

**📋 Cod 8.08** · 📄 `tests/task-tracker/lista-filtrare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – filtrarea listei', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('cele 5 task-uri inițiale, în ordine', async ({ page }) => {
    await expect(page.getByRole('listitem')).toContainText([
      'delectus aut autem',
      'quis ut nam facilis',
      'fugiat veniam minus',
      'et porro tempora',
      'laboriosam mollitia',
    ]);
  });

  test('has / hasNot separă task-urile finalizate', async ({ page }) => {
    const randuri = page.getByRole('listitem');
    const bifat = page.getByRole('checkbox', { checked: true });
    await randuri.filter({ hasText: 'et porro' }).getByRole('checkbox').check();
    await expect(randuri.filter({ has: bifat })).toHaveCount(1);
    await expect(randuri.filter({ hasNot: bifat })).toHaveCount(4);
  });

  test('un task nou, cu ID dinamic, se șterge prin rândul lui', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – de șters');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const rand = page.getByRole('listitem').filter({ hasText: 'Lab – de șters' });
    await expect(rand).toBeVisible();
    await rand.getByRole('button', { name: 'Șterge' }).click();
    await expect(rand).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });
});
```

#### A4. Harta de accesibilitate

**📋 Cod 8.09** · 📄 `tests/task-tracker/a11y-harta.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – harta de accesibilitate', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('antetul se potrivește cu snapshot-ul ARIA', async ({ page }) => {
    await expect(page.getByRole('banner')).toMatchAriaSnapshot(`
      - banner:
        - heading "QA Task Tracker" [level=1]
        - text: API Online
    `);
  });

  test('fiecare checkbox are numele „Finalizat: …”', async ({ page }) => {
    for (const bifa of await page.getByRole('checkbox').all()) {
      await expect(bifa).toHaveAccessibleName(/^Finalizat: /);
    }
  });

  test('golul A11Y-01: câmpul de nume nu are etichetă', async ({ page }) => {
    // Când echipa adaugă eticheta, testul pică: îl actualizăm la getByLabel.
    await expect(page.getByLabel('Numele task-ului')).toHaveCount(0);
  });
});
```

#### A5. Pop-up-ul Chaos, după rol

**📋 Cod 8.10** · 📄 `tests/task-tracker/chaos-semantic.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – pop-up-ul Chaos, cu locatori semantici', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('pop-up-ul apare după cel mult 6 secunde', async ({ page }) => {
    const titlu = page.getByRole('heading', { name: 'Ofertă Specială' });
    await expect(titlu).toBeHidden();
    await page.clock.fastForward(6_000);
    await expect(titlu).toBeVisible();
  });

  test('butonul „Nu, mulțumesc” închide pop-up-ul', async ({ page }) => {
    await page.clock.fastForward(6_000);
    await page.getByRole('button', { name: 'Nu, mulțumesc' }).click();
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(0);
    await page.getByPlaceholder('validare login').fill('După pop-up');
    await expect(page.getByRole('button', { name: 'Salvează', exact: true }))
      .toBeEnabled();
  });
});
```

### 8.4 Suita B – TodoMVC (aplicație publică)

TodoMVC are o surpriză utilă: subsolul cu filtrele („All”, „Active”, „Completed”) este tot o listă, deci `getByRole('listitem')` găsește și cele trei filtre. Pentru rândurile de todo folosim test id-ul `todo-item`, care este contractul explicit al aplicației, și filtrăm cu `hasText`.

**📋 Cod 8.11** · 📄 `tests/todomvc/locatori.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const adauga = async (page: Page, texte: string[]): Promise<void> => {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of texte) {
    await input.fill(text);
    await input.press('Enter');
  }
};

test.beforeEach(async ({ page }) => {
  await page.goto('./');          // baseURL: https://demo.playwright.dev/todomvc/
  await adauga(page, ['Cumpără lapte', 'Plătește factura']);
});

test.describe('TodoMVC – locatori semantici', () => {
  test('un todo se bifează prin checkbox-ul din rândul lui', async ({ page }) => {
    const rand = page.getByTestId('todo-item')
      .filter({ hasText: 'Plătește factura' });
    await rand.getByRole('checkbox', { name: 'Toggle Todo' }).check();
    await expect(rand).toHaveClass(/completed/);
    await expect(page.getByTestId('todo-count')).toContainText('1');
  });

  test('filtrul Active ascunde todo-urile finalizate', async ({ page }) => {
    await page.getByTestId('todo-item').filter({ hasText: 'Cumpără lapte' })
      .getByRole('checkbox', { name: 'Toggle Todo' }).check();
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.getByTestId('todo-item')).toHaveText(['Plătește factura']);
  });

  test('Clear completed șterge doar ce este bifat', async ({ page }) => {
    await page.getByLabel('Mark all as complete').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByTestId('todo-item')).toHaveCount(0);
  });

  test('getByRole("listitem") găsește și filtrele din subsol', async ({ page }) => {
    await expect(page.getByTestId('todo-item')).toHaveCount(2);
    await expect(page.getByRole('listitem')).toHaveCount(5); // 2 todo + 3 filtre
  });
});
```

### 8.5 Suita C – SauceDemo (aplicație publică)

**📋 Cod 8.12** · 📄 `tests/saucedemo/locatori.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

const login = async (page: Page, utilizator: string): Promise<void> => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(utilizator);
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
};

test.describe('SauceDemo – locatori orientați spre utilizator', () => {
  test('utilizatorul blocat primește un mesaj de eroare', async ({ page }) => {
    await login(page, 'locked_out_user');
    await expect(page.getByText(/locked out/)).toBeVisible();
  });

  test('produsul se adaugă în coș din cardul lui', async ({ page }) => {
    await login(page, 'standard_user');
    const produs = page.getByTestId('inventory-item')
      .filter({ hasText: 'Sauce Labs Backpack' });
    await produs.getByRole('button', { name: 'Add to cart' }).click();

    await expect(produs.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('sortarea după preț, aleasă după eticheta opțiunii', async ({ page }) => {
    await login(page, 'standard_user');
    await page.getByTestId('product-sort-container')
      .selectOption({ label: 'Price (low to high)' });
    // Ordinea ESTE cerința: primul produs trebuie să fie cel mai ieftin
    await expect(page.getByTestId('inventory-item').first()).toContainText('$7.99');
  });
});
```

#### Proiectul `locator-lab` (la cerere)

Conține două fișiere care **nu** sunt modele de urmat: `05-css-xpath.spec.ts` (Exemplul 5.1, trece, dar încalcă politica) și testul de mai jos, care pică intenționat, ca să vezi mesajul complet de *strict mode violation* (1.3 și L2).

**📋 Cod 8.13** · 📄 `tests/locator-lab/01-strict-gresit.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

// Pică intenționat: locatorul butonului găsește 5 elemente.
test('ștergerea unui task cu un locator ambiguu', async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await page.getByRole('button', { name: 'Șterge' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});
```

### 8.6 Rularea și interpretarea rezultatelor

**📋 Cod 8.14** · 📄 `Terminal`

```bash
npm test                                   # proiectele implicite
npm run test:tracker                       # doar Suita A, 3 browsere
npx playwright test --grep @smoke          # doar testele marcate @smoke
npm run test:lab                           # locator-lab: pică intenționat
npm run check:hygiene                      # politica echipei pe tests/
npm run report
```

| Proiect / grup | Teste | Execuții | Observații |
|---|---|---|---|
| Suita A (task-tracker-*) | 16 | 48 | 3 browsere; include rezolvările L1 și L2 |
| s11-exemple | 73 | 73 | Chromium; exemplele și rezolvările din capitolele 1–7 |
| todomvc | 5 | 5 | Chromium; include rezolvarea L3 |
| saucedemo | 5 | 5 | Chromium; include Exemplul 3.5 și rezolvarea L4 |
| **Total `npm test`** | | **131** | |
| locator-lab (la cerere) | 2 | – | `01-strict-gresit` pică intenționat (strict mode) |

| Eroare | Cauza și soluția |
|---|---|
| `strict mode violation … resolved to N elements` | Locatorul este ambiguu. Restrânge-l la rând (`filter({ hasText })`), adaugă `exact: true` sau un rol mai precis. Nu adăuga `nth()`. |
| `Timeout … waiting for getByRole('button', { name: 'Şterge' })` | Diacritice cu sedilă (Ş, ţ). Aplicația folosește Ș și ț cu virgulă: copiază textul din aplicație. |
| `getByLabel('Prioritate')` găsește 2 elemente | Un task conține „prioritate” în titlu, deci și în eticheta checkbox-ului. Folosește `exact: true`. |
| `toHaveCount(5)` pe `getByRole('listitem')` dă 6 sau mai mult | Pe TodoMVC, filtrele din subsol sunt tot `listitem`. În Task Tracker: rulezi pe altă versiune sau ai adăugat elemente `<li>` în copia locală. |
| `check:hygiene` raportează linii cu `TODO` | Regula se aplică și pe comentarii. Șterge comentariile care conțin cod interzis. |
| Testul trece local, dar pică în Stage 2 | Ai folosit o metodă apărută după Playwright 1.52 (`visible()`, `within()`, `description`), sau testul depinde de `retries` (Stage 2 rulează fără retries). |

### 8.7 💡 Știați că...?

::: tip 💡 Știați că…
- **TodoMVC** a apărut în 2011 ca proiect de comparare a framework-urilor JavaScript: aceeași aplicație, scrisă în zeci de framework-uri. Versiunea de la `demo.playwright.dev` este cea folosită chiar în documentația Playwright.
- **SauceDemo** are intenționat utilizatori „stricați”: `problem_user`, `performance_glitch_user`, `error_user`. Fiecare simulează un alt tip de defect, util pentru antrenament.
- **`default: false`** (Playwright 1.64) păstrează un proiect în config fără să-l ruleze la `npx playwright test`. Așa, `locator-lab` și `tema` nu îți „înroșesc” rularea zilnică.
- **Același locator semantic poate funcționa pe aplicații diferite.** `getByRole('button', { name: 'Add to cart' })` ar găsi butonul în orice magazin care îl numește așa, indiferent de framework-ul folosit.
:::

### 8.8 📖 Poveste Aplicată: „Șoferul în trei orașe”

::: info 📖 Același permis, alte semne de circulație
Un șofer bun conduce la fel de sigur în Cluj, în Viena și în Lisabona. Nu memorează „a treia stradă după brutărie”, ci citește indicatoarele: „Centru”, „Aeroport”, „Stop”. Indicatoarele sunt rolurile și numele accesibile.
Uneori indicatoarele diferă: în TodoMVC, filtrele din subsol arată tot ca o listă. Șoferul nu intră în panică: se uită mai atent și restrânge căutarea la zona corectă (`getByTestId('todo-item')`). Laboratorul de azi este exact acest drum prin trei orașe.
:::

### 8.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Testul tău trece local, dar pică în CI cu «strict mode violation». Ce poate fi diferit și cum investighezi?”
:::

**Răspunsul tău de inginer:** *„Mesajul îmi spune câte elemente a găsit locatorul și care sunt. Cauzele tipice: în CI datele sunt altele (un mediu cu mai multe înregistrări, deci un `hasText` scurt găsește mai multe rânduri), rezoluția este alta (apare un meniu mobil cu încă un buton cu același nume) sau un pop-up apare mai devreme pe o mașină mai lentă. Deschid trace-ul din artefactele CI, la pasul care a picat, și mă uit la DOM-ul din acel moment. Repar locatorul, nu îl ocolesc: îl restrâng la zona corectă sau folosesc `exact: true`. Apoi rulez local cu aceeași configurație ca în CI: același proiect, `workers: 1`, `retries: 0`.”*

### 8.10 🤖 Mentalitatea de Inginer în Era AI: suite pentru site-uri publice

::: warning 🛡️ QA vs. AI: teste generate pe un site pe care AI-ul l-a „văzut” acum doi ani
**Capcana:** Un asistent AI știe din datele de antrenament cum arăta SauceDemo sau TodoMVC la un moment dat. Va genera teste cu ID-uri sau texte care între timp s-au schimbat (`#add-to-cart-sauce-labs-backpack`, „ADD TO CART” cu majuscule), sau cu clase CSS din versiuni vechi.
**Cum gândește un inginer QA:** Tratează orice locator generat ca pe o ipoteză. Deschide aplicația, folosește Pick Locator sau `ariaSnapshot()` și confirmă că rolul și numele există **azi**. Preferă locatorii semantici, care supraviețuiesc mai bine schimbărilor de implementare ale unui site extern.
**Valoarea ta pe piață:** Pe proiectele reale testezi des integrări cu sisteme pe care nu le controlezi (plăți, hărți, autentificare externă). Inginerul care scrie locatori rezilienți pentru cod străin reduce munca de întreținere a întregii echipe.
:::

### 8.11 Exerciții de fixare pentru laborator

**L1 – Numărătoarea după o adăugare.** În `lista-filtrare.spec.ts`, adaugă un test care creează task-ul „Lab – L1” și verifică faptul că există 6 butoane „Șterge” și 6 checkbox-uri, iar butonul nou este activ.

**🗝️ Rezolvare L1** *(încearcă singur înainte să citești)*

**📋 Cod 8.15** · 📄 `tests/task-tracker/lista-filtrare.spec.ts (test nou)`

```ts
  test('L1: un task nou adaugă un checkbox și un buton Șterge', async ({ page }) => {
    await page.getByPlaceholder('validare login').fill('Lab – L1');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    await expect(page.getByRole('button', { name: 'Șterge' })).toHaveCount(6);
    await expect(page.getByRole('checkbox')).toHaveCount(6);
    const rand = page.getByRole('listitem').filter({ hasText: 'Lab – L1' });
    await expect(rand.getByRole('button', { name: 'Șterge' })).toBeEnabled();
  });
```

**L2 – Repară testul din `locator-lab`.** Testul din `tests/locator-lab/01-strict-gresit.spec.ts` pică cu *strict mode violation*. Scrie varianta corectă în Suita A, care șterge task-ul „et porro tempora”.

**🗝️ Rezolvare L2** *(încearcă singur înainte să citești)*

**📋 Cod 8.16** · 📄 `tests/task-tracker/lista-filtrare.spec.ts (test nou)`

```ts
  test('L2: ștergerea unui task anume, fără ambiguitate', async ({ page }) => {
    const rand = page.getByRole('listitem').filter({ hasText: 'et porro tempora' });
    await rand.getByRole('button', { name: 'Șterge' }).click();
    await expect(rand).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(4);
  });
```

Varianta greșită dădea click pe `page.getByRole('button', { name: 'Șterge' })`, care găsește 5 butoane. Restrângerea la rând face locatorul unic prin construcție.

**L3 – TodoMVC: editarea unui rând.** Adaugă un test în care dai dublu-click pe „Cumpără lapte”, înlocuiești textul cu „Cumpără pâine” în câmpul de editare (`getByRole('textbox', { name: 'Edit' })`, căutat în rând) și verifici lista.

**🗝️ Rezolvare L3** *(încearcă singur înainte să citești)*

**📋 Cod 8.17** · 📄 `tests/todomvc/locatori.spec.ts (test nou)`

```ts
test('L3: editarea unui todo prin câmpul din rândul lui', async ({ page }) => {
  const rand = page.getByTestId('todo-item').filter({ hasText: 'Cumpără lapte' });
  await rand.dblclick();
  const editor = rand.getByRole('textbox', { name: 'Edit' });
  await editor.fill('Cumpără pâine');
  await editor.press('Enter');
  await expect(page.getByTestId('todo-item'))
    .toHaveText(['Cumpără pâine', 'Plătește factura']);
});
```

**L4 – SauceDemo: două produse în coș.** Adaugă în coș „Sauce Labs Backpack” și „Sauce Labs Bike Light”, fiecare din cardul lui, și verifică insigna coșului.

**🗝️ Rezolvare L4** *(încearcă singur înainte să citești)*

**📋 Cod 8.18** · 📄 `tests/saucedemo/locatori.spec.ts (test nou)`

```ts
test('L4: două produse adăugate din cardurile lor', async ({ page }) => {
  await login(page, 'standard_user');
  for (const nume of ['Sauce Labs Backpack', 'Sauce Labs Bike Light']) {
    await page.getByTestId('inventory-item').filter({ hasText: nume })
      .getByRole('button', { name: 'Add to cart' }).click();
  }
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
});
```

**L5 – Igiena întregului proiect.** Rulează scriptul de igienă pe tot proiectul și apoi explicit pe `tests/locator-lab`. Ce diferență vezi?

**🗝️ Rezolvare L5** *(încearcă singur înainte să citești)*

**📋 Cod 8.19** · 📄 `Terminal`

```bash
npm run check:hygiene
npm run check:hygiene -- tests/locator-lab
```

Prima comandă verifică `tests/` fără `locator-lab` și `tema` și raportează „nicio problemă”, cu exit code 0. A doua verifică explicit folderul cu greșeli intenționate: raportează CSS și XPath în `05-css-xpath.spec.ts` și se termină cu exit code 1. `01-strict-gresit.spec.ts` trece scriptul, pentru că greșeala lui (un locator ambiguu) este de logică: o vede doar rularea testului, nu o regulă regex.
