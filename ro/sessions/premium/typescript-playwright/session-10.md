# Sesiunea 10: Navigare și Acțiuni de Bază

*Modulul 4 – Playwright Fundamentals · Primul test E2E scris manual · click, fill, check, selectOption · Playwright Inspector*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-10.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://youtube.com/live/LF5uhGzONxA" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Vezi înregistrarea pe YouTube</a>
</div>

::: info 🎥 Înregistrarea Sesiunii Live
Mai jos regăsești înregistrarea video completă a sesiunii live. Poți urmări explicațiile pas cu pas, demonstrațiile practice și exercițiile de live coding direct din browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/LF5uhGzONxA" 
    title="Sesiunea 10: Navigare și Acțiuni de Bază - Înregistrare Live" 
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
    src="https://docs.google.com/presentation/d/e/2PACX-1vSem-XKq-6M2sT_IqGy39HZzWLIIyOluPYIknFO7c28cxYu581kMUsi3BH_0xO7XA/pubembed?start=true&loop=true&delayms=3000" 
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
| 0:00–0:10 | Podul S9 → S10, verificarea setup-ului și a aplicației v1.1 | 1.1–1.2 |
| 0:10–0:30 | Anatomia unui test scris manual, `test.describe` și hook-urile | 1.3–1.4 |
| 0:30–0:45 | Navigarea: `goto`, `reload`, `toHaveURL`, `toHaveTitle` | 2.1–2.3, 2.5 |
| 0:45–1:20 | Acțiunile: actionability, `fill`, `clear`, `press`, `click`, validarea formularului | 3.1–3.6 |
| 1:20–1:30 | Pauză | – |
| 1:30–1:50 | Checkbox și select: `check`, `uncheck`, `selectOption` | 4.1–4.4 |
| 1:50–2:15 | Playwright Inspector: `--debug`, Pick Locator, `page.pause()`, depanarea unui test stricat | 5.2–5.5, 5.7 |
| 2:15–2:30 | Prezentarea temei (Modulul 10) și întrebări | 6 |

---

## Capitolul 1: De la cod înregistrat la cod scris de mână – anatomia unui test

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici diferența dintre un test înregistrat cu Codegen și un test scris manual, gândit de un inginer.
- Pregătești mediul de lucru al sesiunii: Node.js, Playwright 1.65, extensia VS Code, repository-ul laboratorului și aplicația Task Tracker v1.1.
- Scrii de la zero un fișier de test complet: importuri, `test()`, fixture-ul `{ page }`, `async`/`await` și tiparul Arrange–Act–Assert.
- Organizezi testele cu `test.describe` și elimini codul duplicat cu `test.beforeEach` și `test.afterEach`.
- Transformi un caz de test manual (checklist-ul din Sesiunea 6) într-un test automat.
:::

### 1.1 Podul S9 → S10: de la stenografă la autor

În Sesiunea 9 am construit „fabrica”: proiectul `task-tracker-e2e`, fișierul `playwright.config.ts`, CLI-ul și primul smoke test, înregistrat cu Codegen și curățat de mână. Codegen a fost **stenografa**: a notat tot ce am făcut, inclusiv zgomotul (click-uri inutile, pauze, locatori fragili). Noi am fost **editorul** care a păstrat doar ce contează.

Din această sesiune devenim **autori**. Scriem testul înainte să atingem aplicația, pornind de la cerință: *„ce trebuie să fie adevărat după ce utilizatorul face X?”*. Codegen rămâne o unealtă bună pentru a descoperi un locator, dar nu mai este punctul de plecare.

![Figura 1.1 – Podul dintre Sesiunea 9 (setup și Codegen) și Sesiunea 10 (teste scrise manual și Inspector)](/images/sessions/premium/session-10/01_pod_s9_s10.png)

*Figura 1.1 – Podul dintre Sesiunea 9 (setup și Codegen) și Sesiunea 10 (teste scrise manual și Inspector)*

| Subiect | Unde am rămas în S9 | Ce adăugăm în S10 |
|---|---|---|
| Sursa testului | Codegen + curățare | Cerința de business, scrisă manual |
| Navigare | `page.goto('/')` | `goto` cu opțiuni, `reload`, `goBack`, `toHaveURL`, `toHaveTitle` |
| Acțiuni | `fill`, `click` | `clear`, `press`, `pressSequentially`, `dblclick`, `hover`, `check`, `uncheck`, `setChecked`, `selectOption` |
| Organizare | un singur `test()` | `test.describe`, `beforeEach`, `afterEach`, `test.step` |
| Debugging | `--debug` și `page.pause()` (prezentare) | Inspector pas cu pas, Pick Locator, log-ul de actionability, **Inspector Hygiene Policy** |
| Aplicația | Task Tracker v1.0 | Task Tracker **v1.1**: select de prioritate și checkbox de finalizare |

### 1.2 Setup-ul sesiunii

#### Pasul 1 – Verifică versiunile

Playwright 1.65 este versiunea curentă la data acestui material. Începând cu ea, Playwright nu mai este testat pe Node.js 20, deci ai nevoie de **Node.js 22, 24 sau 26**.

**📋 Cod 1.01** · 📄 `Terminal (în folderul proiectului task-tracker-e2e)`

```bash
node -v                               # trebuie să înceapă cu v22, v24 sau v26
npm install -D @playwright/test@latest
npx playwright install                # descarcă browserele potrivite versiunii noi
npx playwright --version              # ex: Version 1.65.x
```

::: warning ⚠️ După fiecare actualizare, reinstalează browserele
Dacă sari peste `npx playwright install`, primești eroarea *„Executable doesn't exist… Looks like Playwright was just updated”* (Sesiunea 9, 2.4). Browserele sunt legate de versiunea bibliotecii.
:::

#### Pasul 2 – Extensia VS Code

Instalează din Marketplace extensia **Playwright Test for VSCode** (publicată de Microsoft, identificator `ms-playwright.playwright`). Ne dă butoanele verzi ▶ de lângă fiecare test, opțiunea **Show browser** și **Pick locator** direct din editor (Capitolul 5.6).

#### Pasul 3 – Repository-ul sesiunii

Toate exemplele din acest material, suitele de laborator și starter-ul temei sunt în repository-ul public **https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**:

**📋 Cod 1.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git
cd qualiadept-s10-navigare-actiuni
npm install
npx playwright install
npm test                              # rulează exemplele și suitele de laborator
```

Ai două moduri de lucru, la alegere:
- **Varianta A (recomandată pentru sesiune):** lucrezi în proiectul tău `task-tracker-e2e` din S9. Creezi folderul `tests/s10/` și scrii acolo exemplele pe măsură ce le parcurgem. Config-ul tău din S9 rămâne neschimbat.
- **Varianta B:** lucrezi în repository-ul clonat, care are deja toate fișierele și un config multi-proiect (Capitolul 8).

#### Pasul 4 – Aplicația Task Tracker v1.1

Aplicația de la `https://tasktracker.qualiadept.eu` a primit în această săptămână versiunea **1.1**: un select de prioritate în formular și un checkbox de finalizare pe fiecare rând (detalii în 4.1). Tot ce ai testat în S9 funcționează la fel. Un test scurt confirmă că rulezi pe versiunea corectă.

#### 🧪 Exemplu E2E 1.2 – Verific mediul de lucru · 🟢 Live

**📋 Cod 1.03** · 📄 `tests/s10/01-verific-mediul.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('aplicația publicată este Task Tracker v1.1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
  await expect(page.getByTestId('select-task-priority')).toBeVisible();
});
```

Aici nu închidem pop-up-ul Chaos: testul nu face niciun click, iar asertările de vizibilitate nu sunt blocate de un overlay. Din exemplul următor, îl tratăm în fiecare fișier.

::: tip ✍️ Exercițiu de fixare 1.2 · 🟢 Live
- Rulează testul pe toate proiectele din config-ul tău. Câte execuții vezi?
- Rulează-l doar pe Firefox, cu fereastra vizibilă.
- Dacă testul pică la `data-app-version`, ce înseamnă și ce faci?
:::

**🗝️ Rezolvare 1.2** *(încearcă singur înainte să citești)*

**📋 Cod 1.04** · 📄 `Terminal`

```bash
npx playwright test tests/s10/01-verific-mediul.spec.ts
npx playwright test tests/s10/01-verific-mediul.spec.ts --project=firefox --headed
```

Cu config-ul din S9 (chromium, firefox, webkit) apar **3 execuții**: 1 test × 3 proiecte. Dacă pică asertarea pe `data-app-version`, rulezi pe o versiune veche a aplicației: fie ai `BASE_URL` setat către copia ta locală din S9 (`http://localhost:3000`), fie browserul a păstrat o versiune veche în cache. Șterge variabila (`Remove-Item Env:BASE_URL` în PowerShell) sau actualizează copia locală din folderul `task-tracker/` al laboratorului S10.

### 1.3 Anatomia unui test scris manual

Un test Playwright este o funcție asincronă care primește **fixture-uri** (obiecte pregătite de runner) și conține trei părți, în această ordine:

- **Arrange (Pregătește):** aduci aplicația în starea de pornire: navighezi, închizi pop-up-urile, aștepți datele.
- **Act (Acționează):** faci exact acțiunea pe care o testezi: completezi, apeși, bifezi.
- **Assert (Verifică):** confirmi rezultatul vizibil pentru utilizator, cu asertări web-first.

![Figura 1.2 – Tiparul Arrange–Act–Assert aplicat pe adăugarea unui task](/images/sessions/premium/session-10/02_aaa.png)

*Figura 1.2 – Tiparul Arrange–Act–Assert aplicat pe adăugarea unui task*

| Element | Ce face |
|---|---|
| `import { test, expect }` | Aduce runner-ul (`test`) și asertările web-first (`expect`) din `@playwright/test`. |
| `test('titlu', async ({ page }) => { … })` | Declară un test. Titlul descrie un **comportament**, nu o acțiune tehnică. |
| `{ page }` | Fixture-ul `page`: o filă nouă, într-un Browser Context nou, creată doar pentru acest test. |
| `async` / `await` | Fiecare acțiune Playwright întoarce un `Promise` (Sesiunea 5). Fără `await`, testul merge mai departe înainte ca acțiunea să se termine. |
| `await expect(locator).toX()` | Asertare web-first: reîncearcă până la `expect.timeout` (5 s) până când condiția devine adevărată. |

#### 🧪 Exemplu E2E 1.3 – Primul test scris complet de mână · 🟢 Live

**📋 Cod 1.05** · 📄 `tests/s10/01-anatomie.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('utilizatorul adaugă un task și îl vede la finalul listei', async ({ page }) => {
  // ARRANGE – pop-up-ul Chaos (S6) apare oricând între 2 și 6 s: îl închidem automat
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByTestId('task-list').locator('.task-item');
  await expect(randuri).toHaveCount(5);              // datele inițiale au sosit

  // ACT
  await page.getByTestId('input-task-name').fill('Primul test scris de mână');
  await page.getByTestId('submit-task-btn').click();

  // ASSERT
  await expect(randuri).toHaveCount(6);
  await expect(randuri.last()).toContainText('Primul test scris de mână');
});
```

::: info 🔍 De ce așteptăm cele 5 rânduri înainte de acțiune?
Lista se completează după un GET asincron (Sesiunea 5). Dacă adăugăm task-ul înainte să sosească datele, rândul nostru poate apărea înaintea celor 5 inițiale, iar `randuri.last()` nu mai este task-ul nostru. Asertarea `toHaveCount(5)` din Arrange face ordinea deterministă. Nu este un „hard wait”: se termină imediat ce lista are 5 rânduri.
:::

::: tip ✍️ Exercițiu de fixare 1.3 · 🟢 Live
Scrie, în același fișier, testul „butonul Salvează pornește dezactivat și se activează la prima literă”. Marchează cu comentarii cele trei părți AAA.
:::

**🗝️ Rezolvare 1.3** *(încearcă singur înainte să citești)*

**📋 Cod 1.06** · 📄 `tests/s10/01-anatomie.spec.ts (al doilea test)`

```ts
test('butonul Salvează pornește dezactivat și se activează la prima literă', async ({ page }) => {
  // ARRANGE
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const salveaza = page.getByTestId('submit-task-btn');
  await expect(salveaza).toBeDisabled();

  // ACT
  await page.getByTestId('input-task-name').fill('A');

  // ASSERT
  await expect(salveaza).toBeEnabled();
  await expect(page.getByTestId('error-message')).toBeHidden();
});
```

Observă că primele 4 linii sunt identice în ambele teste. Aceasta este problema pe care o rezolvăm în 1.4.

### 1.4 `test.describe` și hook-urile: organizare fără duplicare

#### ❌ Așa NU (setup copiat în fiecare test)

**📋 Cod 1.07** · 📄 `❌ Fragment: setup copiat în fiecare test`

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
// Când se schimbă pop-up-ul, modifici 40 de teste. Și titlurile nu spun nimic.
```

#### ✅ Așa DA (setup comun într-un hook, teste grupate)

- **`test.describe('titlu', () => { … })`** grupează testele unei funcționalități. În raport apare ca un nivel de ierarhie: `Task Tracker – formular › butonul se activează…`.
- **`test.beforeEach(async ({ page }) => { … })`** rulează înaintea **fiecărui** test din grup, cu aceeași pagină pe care o primește testul.
- **`test.afterEach(async ({ page }, testInfo) => { … })`** rulează după fiecare test, inclusiv după cele picate. E locul pentru log-uri sau capturi suplimentare.
- **`test.beforeAll` / `test.afterAll`** rulează o singură dată pe worker. Nu primesc fixture-ul `page`, pentru că `page` se creează pentru fiecare test în parte. Le vom folosi în Sesiunea 15.

![Figura 1.3 – Ordinea de execuție a hook-urilor pentru două teste din același describe](/images/sessions/premium/session-10/03_hooks_ciclu.png)

*Figura 1.3 – Ordinea de execuție a hook-urilor pentru două teste din același describe*

#### 🧪 Exemplu E2E 1.4 – Suita formularului, organizată corect · 🟢 Live

**📋 Cod 1.08** · 📄 `tests/s10/01-describe-hooks.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – formularul de adăugare', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test.afterEach(async ({ page }, testInfo) => {
    console.log(`[${testInfo.status}] ${testInfo.title} – URL final: ${page.url()}`);
  });

  test('butonul Salvează pornește dezactivat', async ({ page }) => {
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });

  test('un task valid este salvat și câmpul se golește', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('Organizez testele cu describe');
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('Organizez testele cu describe');
    await expect(page.getByTestId('input-task-name')).toHaveValue('');
  });
});
```

**📋 Cod 1.09** · 📄 `Rezultatul în terminal (fragment, proiectul chromium)`

```text
[passed] butonul Salvează pornește dezactivat – URL final: https://tasktracker.qualiadept.eu/
[passed] un task valid este salvat și câmpul se golește – URL final: https://tasktracker.qualiadept.eu/
  2 passed (4.1s)
```

::: tip ✍️ Exercițiu de fixare 1.4 · 🟢 Live
În interiorul `describe`-ului de mai sus, adaugă un `describe` imbricat „cu un task adăugat de mine”. Hook-ul lui `beforeEach` adaugă task-ul „Task pregătit în hook”. Scrie două teste:
- task-ul apare ultimul în listă;
- task-ul poate fi marcat ca finalizat prin click pe titlu (clasa `completed`).
În ce ordine rulează cele două `beforeEach`?
:::

**🗝️ Rezolvare 1.4** *(încearcă singur înainte să citești)*

**📋 Cod 1.10** · 📄 `tests/s10/01-describe-hooks.spec.ts (describe imbricat)`

```ts
  test.describe('cu un task adăugat de mine', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('input-task-name').fill('Task pregătit în hook');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText('Task pregătit în hook');
    });

    test('task-ul apare ultimul în listă', async ({ page }) => {
      const randuri = page.getByTestId('task-list').locator('.task-item');
      await expect(randuri).toHaveCount(6);
      await expect(randuri.last()).toContainText('Task pregătit în hook');
    });

    test('task-ul poate fi marcat ca finalizat', async ({ page }) => {
      const titlu = page.locator('.task-title', { hasText: 'Task pregătit în hook' });
      await titlu.click();
      await expect(titlu).toHaveClass(/completed/);
    });
  });
```

Hook-urile rulează **din exterior spre interior**: întâi `beforeEach`-ul describe-ului părinte (handler, navigare, 5 rânduri), apoi cel al describe-ului imbricat (adăugarea task-ului). La final, `afterEach`-ul părintelui rulează și pentru aceste teste.

### 1.5 Din checklist-ul manual în cod · 📘 Studiu individual

În Sesiunea 6 (Capitolul 4, Pasul 2) ai executat manual patru teste de „SUT sign-off”. Fiecare devine un test automat, iar fiecare „Rezultat așteptat” devine o asertare.

| Testul manual (S6) | Rezultatul așteptat | Asertarea Playwright |
|---|---|---|
| 1. Încărcarea inițială | spinner-ul dispare, apar 5 rânduri | `toBeHidden()` pe `loading-spinner`, `toHaveCount(5)` |
| 2. Validarea câmpului | câmp golit → buton gri + eroare roșie | `toBeDisabled()`, `toBeVisible()` pe `error-message` |
| 3. Adăugarea | rândul nou apare, câmpul se golește | `toHaveCount(6)`, `toHaveValue('')` |
| 4. Ștergerea | rândul dispare din DOM | `not.toBeAttached()` sau `toHaveCount(4)` |

::: tip ✍️ Exercițiu de fixare 1.5 · 📘 Studiu individual
Automatizează testele manuale 1 și 2 din tabel, într-un `describe` „Checklist S6 automatizat”.
:::

**🗝️ Rezolvare 1.5** *(încearcă singur înainte să citești)*

**📋 Cod 1.11** · 📄 `tests/s10/01-checklist-s6.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Checklist S6 automatizat', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('testul 1: spinner-ul dispare și apar 5 task-uri', async ({ page }) => {
    await expect(page.getByTestId('loading-spinner')).toBeHidden();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('testul 2: câmpul golit blochează butonul și afișează eroarea', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Scriu ceva');
    await input.fill('');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
  });
});
```

### 1.6 💡 Știați că...?

::: tip 💡 Știați că…
- **Titlul testului este documentație.** În raportul HTML, în CI și în mesajele din Slack apare doar titlul. „test 1” nu spune nimic; „utilizatorul nu poate salva un task gol” spune exact ce s-a stricat.
- **`page` nu există în `beforeAll`.** Dacă încerci `test.beforeAll(async ({ page }) => …)`, Playwright refuză să ruleze, cu un mesaj care explică faptul că `page` și `context` se creează pentru fiecare test în parte.
- **Hook-urile `beforeEach` declarate în afara oricărui `describe`** se aplică tuturor testelor din fișier. E util pentru fișiere mici, dar într-o suită mare un `describe` explicit e mai ușor de citit.
- **`afterEach` rulează și când testul pică.** De aceea e locul potrivit pentru „curățenie” (de exemplu, ștergerea datelor create de test pe un mediu real).
:::

### 1.7 📖 Poveste Aplicată: „Rețeta scrisă de mână”

::: info 📖 Codegen este un video cu bunica gătind. Testul scris manual este rețeta.
Un video arată tot: și momentul în care bunica a căutat sarea prin dulap, și pauza în care a răspuns la telefon. Dacă îl urmezi întocmai, cauți și tu sarea prin dulap. Rețeta scrisă de mână păstrează doar esențialul: **ingredientele pregătite dinainte** (Arrange), **pașii** (Act) și **cum arată prăjitura reușită** (Assert).

`test.describe` este capitolul din caietul de rețete („Prăjituri”), iar `beforeEach` este nota de la începutul capitolului: „Pentru toate rețetele de mai jos, preîncălzește cuptorul la 180°C”. Nu o mai scrii la fiecare rețetă.
:::

### 1.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Ai 30 de teste într-un fișier, toate încep cu login și navigare. Unde pui acest cod și de ce nu îl pui în `beforeAll`, ca să ruleze o singură dată?”
:::

**Răspunsul tău de inginer:** *„Îl pun în `test.beforeEach`, în `describe`-ul care grupează testele. Fiecare test Playwright primește un Browser Context nou și o pagină nouă, deci starea nu se moștenește între teste. Asta e o garanție de izolare: testele pot rula în orice ordine și în paralel. `beforeAll` rulează o singură dată pe worker și nu are acces la `page`. Dacă login-ul devine prea lent, nu sacrific izolarea, ci salvez starea de autentificare o singură dată, cu un proiect de setup și `storageState`, și o refolosesc în fiecare context nou. Asta e tema Sesiunii 15.”*

### 1.9 🤖 Mentalitatea de Inginer în Era AI: testele care nu testează nimic

::: warning 🛡️ QA vs. AI: „Am generat 20 de teste în 10 secunde”
**Capcana:** Un asistent AI produce rapid teste care arată profesionist: `describe`, hook-uri, titluri frumoase. Foarte des, însă, ultimele linii sunt doar acțiuni, fără nicio asertare, sau asertări slabe de tipul `expect(page).toBeTruthy()`, care trec mereu. Un test fără asertare de business este verde și când aplicația este stricată.

**Cum gândește un inginer QA:** Citește fiecare test generat și întreabă: *„Dacă aș strica funcționalitatea, ar pica acest test?”*. Strică intenționat aplicația sau asertarea (de exemplu, schimbă textul așteptat) și verifică că testul devine roșu. Când cere ajutorul unui AI, specifică rezultatul: *„Scrie un test Playwright care adaugă un task în Task Tracker și verifică cu `toHaveCount` că lista crește de la 5 la 6 rânduri și că input-ul se golește.”*

**Valoarea ta pe piață:** Oricine poate genera teste. Inginerul care garantează că testele **pică atunci când trebuie** este cel căruia echipa îi dă încredere să blocheze un release.
:::

### 1.10 Exerciții Practice

**Exercițiul 1 – Titluri de comportament.** Rescrie titlurile: `'test1'`, `'click save'`, `'check list'`, astfel încât fiecare să descrie un comportament al aplicației Task Tracker.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

| Titlu inițial | Titlu de comportament |
|---|---|
| `'test1'` | `'aplicația încarcă cele 5 task-uri inițiale'` |
| `'click save'` | `'un task salvat apare la finalul listei'` |
| `'check list'` | `'lista nu conține task-ul după ștergere'` |

Regula practică: titlul se citește ca o propoziție care începe cu „Verificăm că…”.

**Exercițiul 2 – Hook-ul `afterEach` cu captură.** Adaugă în `describe`-ul din 1.4 un `afterEach` care atașează la raport o captură de ecran **doar dacă testul a picat**.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 1.12** · 📄 `tests/s10/01-describe-hooks.spec.ts (afterEach cu captură la eșec)`

```ts
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('captura la eșec', {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    }
  });
```

`testInfo.status` este starea reală, iar `expectedStatus` este cea așteptată (de obicei `passed`). Comparația acoperă și testele marcate `test.fail()`. Strică temporar textul unei asertări ca să vezi atașamentul în raportul HTML (`npx playwright show-report`).

**Exercițiul 3 – Pași în raport.** Rescrie testul din Exemplul 1.3 cu trei blocuri `test.step` numite „Pregătesc aplicația”, „Adaug task-ul”, „Verific lista”.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 1.13** · 📄 `tests/s10/01-anatomie-pasi.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('utilizatorul adaugă un task (pași în raport)', async ({ page }) => {
  const randuri = page.getByTestId('task-list').locator('.task-item');

  await test.step('Pregătesc aplicația', async () => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(randuri).toHaveCount(5);
  });

  await test.step('Adaug task-ul', async () => {
    await page.getByTestId('input-task-name').fill('Task cu pași');
    await page.getByTestId('submit-task-btn').click();
  });

  await test.step('Verific lista', async () => {
    await expect(randuri).toHaveCount(6);
    await expect(randuri.last()).toContainText('Task cu pași');
  });
});
```

Un locator (`randuri`) se poate declara înainte de navigare: este doar o „rețetă” de căutare, evaluată abia la folosire.

**Exercițiul 4 – Testul care trebuie să pice.** Schimbă în Exemplul 1.3 `toHaveCount(6)` în `toHaveCount(7)`. Rulează. Cât timp așteaptă asertarea și ce scrie în mesajul de eroare?

**🗝️ Rezolvare – Exercițiul 4** *(încearcă singur înainte să citești)*

**📋 Cod 1.14** · 📄 `Mesajul de eroare (fragment)`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('task-list').locator('.task-item')
Expected: 7
Received: 6
Timeout:  5000ms
```

Asertarea reîncearcă **5 secunde** (`expect.timeout` implicit), apoi pică și afișează valoarea așteptată, valoarea primită și locatorul. Formatul exact al mesajului poate varia ușor între versiuni. Revino apoi la `toHaveCount(6)`.

---

## Capitolul 2: Navigarea – cum ajunge robotul pe pagina potrivită

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici cum combină Playwright `baseURL` cu adresa din `page.goto()` și eviți capcana unui `baseURL` care are o cale.
- Folosești opțiunea `waitUntil` și răspunsul HTTP întors de `goto()`.
- Reîncarci pagina cu `page.reload()` și explici de ce task-urile adăugate dispar în Task Tracker.
- Navighezi prin istoricul browserului cu `goBack()` și `goForward()`.
- Verifici adresa și titlul paginii cu asertările web-first `toHaveURL` și `toHaveTitle`.
:::

### 2.1 `page.goto()` relativ: cum se construiește adresa finală

Când config-ul are `baseURL`, Playwright combină adresa din `goto()` cu `baseURL` după aceleași reguli ca browserul la un link relativ (constructorul `new URL(cale, baseURL)` din JavaScript). Pentru Task Tracker, `baseURL` nu are cale, deci orice variantă duce la rădăcina domeniului. Pentru o aplicație publicată într-un subfolder, diferența dintre `/` și `./` devine critică.

![Figura 2.1 – Cum se combină baseURL cu adresa din goto(): „/” urcă la rădăcina domeniului, „./” rămâne în folderul curent](/images/sessions/premium/session-10/04_url_rezolvare.png)

*Figura 2.1 – Cum se combină baseURL cu adresa din goto(): „/” urcă la rădăcina domeniului, „./” rămâne în folderul curent*

#### 🧪 Exemplu E2E 2.1 – Navigare relativă cu parametri · 🟢 Live

**📋 Cod 2.01** · 📄 `tests/s10/02-goto.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Navigarea relativă pe Task Tracker', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
  });

  test('goto("/") deschide pagina principală', async ({ page, baseURL }) => {
    await page.goto('/');
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page).toHaveTitle('QA Task Tracker Pro');
  });

  test('parametrii din adresă sunt păstrați', async ({ page }) => {
    await page.goto('/?sursa=curs&sesiune=10');
    await expect(page).toHaveURL(/\?sursa=curs&sesiune=10$/);
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

Aplicația ignoră parametrii, dar testul arată un tipar pe care îl vei folosi des: o pagină de produs (`/produs?id=42`) sau un link de campanie (`/?utm_source=newsletter`).

::: tip ✍️ Exercițiu de fixare 2.1 · 🟢 Live
Fără să rulezi nimic, scrie adresa finală pentru fiecare combinație. Apoi verifică-ți răspunsurile în consola browserului (F12) cu `new URL('<cale>', '<baseURL>').href`.
- `baseURL` = `https://tasktracker.qualiadept.eu`, `goto('/')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('/')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('./')`
- `baseURL` = `https://demo.playwright.dev/todomvc` (fără `/` final), `goto('./')`
- `baseURL` = `https://demo.playwright.dev/todomvc/`, `goto('#/active')`
:::

**🗝️ Rezolvare 2.1** *(încearcă singur înainte să citești)*

| baseURL | goto | Adresa finală |
|---|---|---|
| `https://tasktracker.qualiadept.eu` | `'/'` | `https://tasktracker.qualiadept.eu/` |
| `https://demo.playwright.dev/todomvc/` | `'/'` | `https://demo.playwright.dev/` ⚠️ rădăcina domeniului |
| `https://demo.playwright.dev/todomvc/` | `'./'` | `https://demo.playwright.dev/todomvc/` ✅ |
| `https://demo.playwright.dev/todomvc` | `'./'` | `https://demo.playwright.dev/` ⚠️ ultimul segment fără `/` este tratat ca fișier |
| `https://demo.playwright.dev/todomvc/` | `'#/active'` | `https://demo.playwright.dev/todomvc/#/active` |

Regula de aur: un `baseURL` cu cale se termină **mereu** cu `/`, iar în teste folosești `./` sau căi fără `/` la început.

### 2.2 Opțiunea `waitUntil` și răspunsul HTTP

`page.goto()` se termină implicit la evenimentul `load` (pagina și resursele ei s-au încărcat). Poți alege alt moment cu opțiunea `waitUntil`:

| Valoare | Când se termină `goto()` |
|---|---|
| `'load'` (implicit) | La evenimentul `load`: HTML-ul, CSS-ul, scripturile și imaginile s-au încărcat. |
| `'domcontentloaded'` | Când HTML-ul a fost citit și DOM-ul construit, fără să aștepte imaginile. |
| `'commit'` | Imediat ce serverul a răspuns și browserul a început să primească documentul. |
| `'networkidle'` | Când nu a mai existat trafic de rețea timp de 500 ms. **Descurajat** de documentația oficială: e lent și instabil. |

`goto()` întoarce și răspunsul HTTP al documentului (`Response`), cu status, headere și URL. Pentru un status de eroare (404, 500), `goto()` **nu** aruncă excepție: tu decizi ce verifici.

#### 🧪 Exemplu E2E 2.2 – Statusul documentului și o navigare rapidă · 🟢 Live

**📋 Cod 2.02** · 📄 `tests/s10/02-wait-until.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Opțiunile lui goto()', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
  });

  test('serverul răspunde cu 200 și trimite un document HTML', async ({ page }) => {
    const raspuns = await page.goto('/');
    expect(raspuns?.status()).toBe(200);
    expect(raspuns?.headers()['content-type']).toContain('text/html');
  });

  test('navigare la domcontentloaded, urmată de o asertare web-first', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // Nu așteptăm „rețeaua liniștită”: așteptăm exact starea de care avem nevoie
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

::: info 🔍 De ce `raspuns?.status()` și nu `raspuns.status()`?
Tipul întors de `goto()` este `Response | null` (Sesiunea 7: union types). Pentru navigările care schimbă doar fragmentul `#` al adresei, nu există un răspuns nou și primești `null`. Operatorul `?.` (optional chaining) evită eroarea în acel caz, iar TypeScript nu te lasă să-l uiți.
:::

::: tip ✍️ Exercițiu de fixare 2.2 · 📘 Studiu individual
Scrie un test care navighează la `/pagina-care-nu-exista.html` și verifică faptul că serverul răspunde cu un status de eroare (cel puțin 400). Rulează-l. A aruncat `goto()` vreo excepție?
:::

**🗝️ Rezolvare 2.2** *(încearcă singur înainte să citești)*

**📋 Cod 2.03** · 📄 `tests/s10/02-status-eroare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('o pagină inexistentă întoarce un status de eroare', async ({ page }) => {
  const raspuns = await page.goto('/pagina-care-nu-exista.html');
  expect(raspuns?.status()).toBeGreaterThanOrEqual(400);
});
```

`goto()` nu aruncă excepție: testul trece, iar statusul așteptat pe serverul cursului este 404. Dacă un server este configurat să întoarcă `index.html` pentru orice adresă (un „fallback” folosit des la aplicațiile single-page), primești 200, iar testul pică. Exact asta trebuie să afli de la echipa de dezvoltare înainte de a scrie asertarea.

### 2.3 `page.reload()`: unde dispar datele mele?

`page.reload()` reîncarcă documentul curent, exact ca tasta F5. În Task Tracker, lista se reconstruiește din GET-ul către jsonplaceholder, iar acest API **nu salvează** task-urile trimise prin POST. Deci după reload vezi din nou cele 5 task-uri inițiale. Avantajul pentru noi: fiecare cursant poate rula teste în paralel pe aceeași adresă, fără să-i strice datele altcuiva.

#### 🧪 Exemplu E2E 2.3 – Task-ul adăugat dispare după reload · 🟢 Live

**📋 Cod 2.04** · 📄 `tests/s10/02-reload.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Reîncărcarea paginii', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('după reload, lista revine la cele 5 task-uri de pe server', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await expect(randuri).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('Task care dispare');
    await page.getByTestId('submit-task-btn').click();
    await expect(randuri).toHaveCount(6);

    await page.reload();

    await expect(randuri).toHaveCount(5);
    await expect(page.getByTestId('task-list')).not.toContainText('Task care dispare');
  });
});
```

::: tip ✍️ Exercițiu de fixare 2.3 · 🟢 Live
- Adaugă în același `describe` un test care adaugă **două** task-uri, reîncarcă pagina și verifică faptul că primul rând este din nou „delectus aut autem”.
- După `reload()`, pop-up-ul Chaos poate apărea din nou. Mai este activ handler-ul înregistrat în `beforeEach`? De ce?
:::

**🗝️ Rezolvare 2.3** *(încearcă singur înainte să citești)*

**📋 Cod 2.05** · 📄 `tests/s10/02-reload.spec.ts (test nou)`

```ts
  test('două task-uri adăugate dispar după reload', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await expect(randuri).toHaveCount(5);

    for (const nume of ['Primul temporar', 'Al doilea temporar']) {
      await page.getByTestId('input-task-name').fill(nume);
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText(nume);
    }
    await expect(randuri).toHaveCount(7);

    await page.reload();

    await expect(randuri).toHaveCount(5);
    await expect(randuri.first()).toContainText('delectus aut autem');
  });
```

Da, handler-ul rămâne activ. `addLocatorHandler` se înregistrează pe obiectul `page`, care rămâne același după `reload()`, `goto()` sau `goBack()`. Se pierde doar când pagina este închisă, adică la finalul testului.

### 2.4 `goBack()` și `goForward()`: istoricul browserului · 📘 Studiu individual

Task Tracker are o singură pagină, fără istoric. Pentru a exersa butoanele **Înapoi** și **Înainte** folosim aplicația TodoMVC (Suita B din laborator), care schimbă filtrul prin fragmentul `#` al adresei: `#/`, `#/active`, `#/completed`. Fiecare click pe un filtru adaugă o intrare în istoric.

#### 🧪 Exemplu E2E 2.4 – Înapoi și Înainte pe filtrele TodoMVC · 📘 Studiu individual

**📋 Cod 2.06** · 📄 `tests/s10/02-istoric.spec.ts`

```ts
import { test, expect } from '@playwright/test';

// Doar acest fișier rulează pe TodoMVC. Atenție la / de la final (vezi 2.1)
test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('butoanele Înapoi și Înainte schimbă filtrul afișat', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['Scriu teste', 'Citesc documentația']) {
    await input.fill(text);
    await input.press('Enter');
  }
  await page.getByTestId('todo-item').first().getByRole('checkbox').check();
  const elemente = page.getByTestId('todo-item');

  await page.getByRole('link', { name: 'All' }).click();
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(elemente).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(elemente).toHaveCount(2);

  await page.goForward();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(elemente).toHaveCount(1);
});
```

::: tip ✍️ Exercițiu de fixare 2.4 · 📘 Studiu individual
Extinde scenariul: după filtrul **Active**, apasă **Completed**, apoi folosește `goBack()` de două ori. Verifică după fiecare pas adresa și numărul de elemente.
:::

**🗝️ Rezolvare 2.4** *(încearcă singur înainte să citești)*

**📋 Cod 2.07** · 📄 `tests/s10/02-istoric.spec.ts (test nou)`

```ts
test('două pași înapoi trec prin Active și ajung la All', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['Scriu teste', 'Citesc documentația', 'Rulez în CI']) {
    await input.fill(text);
    await input.press('Enter');
  }
  await page.getByTestId('todo-item').first().getByRole('checkbox').check();
  const elemente = page.getByTestId('todo-item');

  await page.getByRole('link', { name: 'All' }).click();
  await page.getByRole('link', { name: 'Active' }).click();
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page).toHaveURL(/#\/completed$/);
  await expect(elemente).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(elemente).toHaveCount(2);

  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(elemente).toHaveCount(3);
});
```

### 2.5 `toHaveURL` și `toHaveTitle`: verificarea paginii

#### ❌ Așa NU (valori citite o singură dată)

**📋 Cod 2.08** · 📄 `❌ Fragment: asertări care nu reîncearcă`

```ts
expect(page.url()).toBe('https://tasktracker.qualiadept.eu/');   // adresă absolută, citită o dată
expect(await page.title()).toBe('QA Task Tracker Pro');          // dacă titlul se schimbă după 100 ms, pică
```

#### ✅ Așa DA (asertări web-first)

**📋 Cod 2.09** · 📄 `✅ Fragment: asertări care reîncearcă până la 5 secunde`

```ts
await expect(page).toHaveURL(/tasktracker\.qualiadept\.eu\/$/);
await expect(page).toHaveTitle('QA Task Tracker Pro');   // text exact
await expect(page).toHaveTitle(/Task Tracker/);          // expresie regulată: doar o parte
```

Varianta cu expresie regulată este mai rezistentă la diferențe de mediu: același test trece pe adresa publică și pe `http://localhost:3000`.

#### 🧪 Exemplu E2E 2.5 – Pagina corectă, pe orice mediu · 🟢 Live

**📋 Cod 2.10** · 📄 `tests/s10/02-url-titlu.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
});

test('pagina principală are titlul și antetul corecte', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Task Tracker/);
  await expect(page.locator('#logo')).toHaveText('QA Task Tracker');
  await expect(page.locator('#network-status')).toHaveText('API Online');
});

test('un link de campanie își păstrează parametrul', async ({ page }) => {
  await page.goto('/?utm_source=newsletter');
  await expect(page).toHaveURL(/utm_source=newsletter/);
  await expect(page).toHaveTitle('QA Task Tracker Pro');
});
```

::: tip ✍️ Exercițiu de fixare 2.5 · 🟢 Live
Rescrie cu asertări web-first:
- `expect(page.url()).toContain('?sursa=email');`
- `expect(await page.title()).toContain('Tracker');`
- `expect(page.url()).toBe('https://tasktracker.qualiadept.eu/');`
:::

**🗝️ Rezolvare 2.5** *(încearcă singur înainte să citești)*

**📋 Cod 2.11** · 📄 `✅ Rezolvare: aceleași verificări, web-first`

```ts
await expect(page).toHaveURL(/\?sursa=email/);
await expect(page).toHaveTitle(/Tracker/);
await expect(page).toHaveURL(/\/$/);   // sau cu fixture-ul baseURL, ca în 2.1
```

Pentru ultima variantă, fixture-ul `baseURL` face asertarea independentă de mediu, exact ca în Exemplul 2.1.

### 2.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`goto()` nu pică la 404 sau 500.** Aruncă excepție doar dacă navigarea nu se poate face deloc: adresă invalidă, server oprit (`net::ERR_CONNECTION_REFUSED`), certificat invalid sau timeout.
- **Navigarea doar prin `#` nu reîncarcă pagina.** De aceea `goto()` întoarce `null` în acest caz: nu există un document nou, deci nici un răspuns HTTP nou.
- **`page.goBack()` întoarce și el un `Response | null`.** Pentru o aplicație care schimbă doar fragmentul `#` (ca TodoMVC), valoarea este `null`.
- **Fiecare test pornește cu istoricul gol.** Un `goBack()` chiar la începutul testului nu are unde să meargă și întoarce `null`, fără eroare.
:::

### 2.7 📖 Poveste Aplicată: „GPS-ul cu adresa de acasă”

::: info 📖 `baseURL` este orașul setat în GPS. `goto()` este adresa pe care o tastezi.
Când GPS-ul știe orașul, nu mai scrii „România, București, strada X”, ci doar „strada X”. Exact asta face `baseURL`. Dar atenție la cum tastezi: `/` înseamnă „centrul orașului”, oricare ar fi cartierul în care te afli. `./` înseamnă „aici, în cartierul meu”. Dacă locuiești în cartierul „todomvc” și scrii `/`, GPS-ul te duce în centru, nu acasă.

`reload()` este butonul „recalculează traseul”, iar `goBack()` este „întoarce-te la intersecția anterioară”. `toHaveURL` este momentul în care te uiți la plăcuța cu numele străzii ca să confirmi că ai ajuns unde trebuia.
:::

### 2.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Testele trec local, pe `http://localhost:3000`. Pe mediul de staging, `https://staging.firma.ro/app/`, toate pică imediat cu 404, deși aplicația merge în browser. În teste folosim `page.goto('/dashboard')`. Ce s-a întâmplat?”
:::

**Răspunsul tău de inginer:** *„Pe staging, aplicația este publicată într-un subfolder: `/app/`. `goto('/dashboard')` construiește adresa ca un link relativ, iar `/` de la început urcă la rădăcina domeniului: `https://staging.firma.ro/dashboard`, care nu există. Local nu observăm, pentru că aplicația stă la rădăcină. Repar în două locuri: în config, `baseURL` se termină cu `/` (`https://staging.firma.ro/app/`), iar în teste scriu căile fără `/` la început: `page.goto('dashboard')` sau `page.goto('./dashboard')`. Adaug și o asertare `toHaveURL` după navigare, ca eroarea să fie evidentă imediat, nu trei pași mai târziu.”*

### 2.9 🤖 Mentalitatea de Inginer în Era AI: navigarea „sigură”

::: warning 🛡️ QA vs. AI: `networkidle` peste tot și adrese absolute
**Capcana:** Codul generat de AI conține frecvent `await page.goto('https://site.ro/login')` urmat de `await page.waitForLoadState('networkidle')` după fiecare acțiune. Arată „sigur”, dar adresa absolută leagă testul de un singur mediu, iar `networkidle` face testul lent și instabil pe aplicațiile care trimit cereri periodice (analytics, chat, polling).

**Cum gândește un inginer QA:** Navighează relativ și așteaptă **starea de business**, nu rețeaua: „lista are 5 rânduri”, „butonul este activ”. Asertarea web-first este deja o așteptare inteligentă. Când lucrează cu un AI, îi dă regula explicit: *„Folosește page.goto cu căi relative față de baseURL și nu folosi networkidle sau waitForTimeout; așteaptă cu expect(locator) starea de care ai nevoie.”*

**Valoarea ta pe piață:** O suită care rulează identic pe local, staging și producție, schimbând doar o variabilă de mediu, economisește echipei zile întregi de „la mine merge”.
:::

### 2.10 Exerciții Practice

**Exercițiul 1 – Navigare cu verificare completă.** Scrie un test care deschide `/?sursa=test`, verifică adresa, titlul, antetul `#logo` și faptul că spinner-ul dispare.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 2.12** · 📄 `tests/s10/02-ex1-navigare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('pagina deschisă dintr-un link de test se încarcă complet', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/?sursa=test');
  await expect(page).toHaveURL(/\?sursa=test$/);
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.locator('#logo')).toHaveText('QA Task Tracker');
  await expect(page.getByTestId('loading-spinner')).toBeHidden();
});
```

**Exercițiul 2 – Alt `baseURL` pentru un singur fișier.** Scrie un test care, cu `test.use`, folosește `baseURL`-ul TodoMVC, deschide aplicația și verifică faptul că titlul conține „TodoMVC”.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 2.13** · 📄 `tests/s10/02-ex2-todomvc-titlu.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('aplicația TodoMVC se deschide pe adresa corectă', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page).toHaveURL(/\/todomvc\//);
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
});
```

**Exercițiul 3 – Code review pe navigare.** Găsește cel puțin 4 probleme și rescrie testul.

**📋 Cod 2.14** · 📄 `tests/s10/02-ex3.spec.ts (de refactorizat)`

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

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

| # | Problema | Corectura |
|---|---|---|
| 1 | Titlul `'nav'` | Un titlu de comportament. |
| 2 | Adresă absolută în `goto()` | `page.goto('/')`, cu `baseURL` din config. |
| 3 | `networkidle` (de două ori) | Eliminat. Așteptăm starea de business: 5 rânduri. |
| 4 | `expect(page.url()).toBe(...)` | `await expect(page).toHaveURL(...)` |
| 5 | `expect(await page.title())` | `await expect(page).toHaveTitle(...)` |
| 6 | Nicio tratare a pop-up-ului Chaos | `addLocatorHandler` înainte de navigare. |

**📋 Cod 2.15** · 📄 `tests/s10/02-ex3-refactorizat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('pagina principală rămâne corectă după reîncărcare', async ({ page, baseURL }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  const randuri = page.getByTestId('task-list').locator('.task-item');

  await page.goto('/');
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(randuri).toHaveCount(5);

  await page.reload();
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(randuri).toHaveCount(5);
});
```

---

## Capitolul 3: Acțiunile de bază – text, butoane și tastatură

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Explici verificările de **actionability** pe care Playwright le face automat înaintea fiecărei acțiuni și citești mesajele lor de eroare.
- Alegi corect între `fill()`, `pressSequentially()` și `clear()` pentru câmpurile de text.
- Simulezi tastatura cu `press()`: Enter, Tab, combinații ca `ControlOrMeta+A`.
- Folosești `click()`, `dblclick()` și `hover()` și verifici efectul lor vizual cu `toHaveClass` și `toHaveCSS`.
- Explici de ce `{ force: true }` și `waitForTimeout()` ascund bug-uri și le înlocuiești cu soluții deterministe.
:::

### 3.1 Actionability: ce verifică Playwright înainte de un click

În Selenium, un click pe un buton încă dezactivat „reușea” fără efect, iar testul pica trei pași mai târziu, cu o eroare greu de înțeles. Playwright face invers: **înainte** de fiecare acțiune verifică automat, în buclă, dacă elementul este pregătit. Dacă verificările nu trec în timpul alocat, acțiunea pică cu un `TimeoutError` care spune exact ce condiție lipsește.

![Figura 3.1 – Verificările făcute automat înaintea unui click și mesajele din log când una dintre ele nu trece](/images/sessions/premium/session-10/05_actionability.png)

*Figura 3.1 – Verificările făcute automat înaintea unui click și mesajele din log când una dintre ele nu trece*

| Acțiune | Vizibil | Stabil | Primește evenimente | Activ | Editabil | Neinert |
|---|---|---|---|---|---|---|
| `click()`, `dblclick()` | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| `check()`, `uncheck()`, `setChecked()` | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| `hover()` | ✅ | ✅ | ✅ | – | – | – |
| `fill()`, `clear()` | ✅ | – | – | ✅ | ✅ | ✅ |
| `selectOption()` | ✅ | – | – | ✅ | – | ✅ |
| `press()`, `pressSequentially()` | – | – | – | – | – | – |

- **Vizibil:** are dimensiuni și nu are `visibility: hidden` (`display: none` înseamnă invizibil).
- **Stabil:** nu se mișcă (de exemplu, animația `popIn` a pop-up-ului Chaos s-a terminat).
- **Primește evenimente:** nu este acoperit de alt element la punctul de click (un overlay).
- **Activ:** nu are atributul `disabled`.
- **Neinert:** nu se află într-o zonă marcată cu atributul HTML `inert`. Verificarea a fost adăugată acțiunilor în Playwright 1.65.

#### 🧪 Exemplu E2E 3.1 – Butonul dezactivat, din punctul de vedere al robotului · 🟢 Live

**📋 Cod 3.01** · 📄 `tests/s10/03-actionability.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Actionability pe butonul Salvează', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('click-ul pe butonul dezactivat așteaptă și apoi expiră', async ({ page }) => {
    const salveaza = page.getByTestId('submit-task-btn');
    await expect(salveaza).toBeDisabled();
    // Demonstrație: timeout scurt doar pentru acest click
    await expect(salveaza.click({ timeout: 2_000 })).rejects.toThrow(/Timeout 2000ms exceeded/);
  });

  test('același click reușește imediat ce butonul devine activ', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('Butonul s-a activat');
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('Butonul s-a activat');
  });
});
```

**📋 Cod 3.02** · 📄 `Log-ul primului test (fragment din mesajul de eroare)`

```text
locator.click: Timeout 2000ms exceeded.
Call log:
  - waiting for getByTestId('submit-task-btn')
    - locator resolved to <button disabled type="submit" id="submit-task-btn" …>Salvează</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not enabled
```

Formularea exactă din log poate varia între versiuni, dar ideea rămâne: Playwright îți spune **de ce** nu a putut acționa.

::: tip ✍️ Exercițiu de fixare 3.1 · 🟢 Live
Opțiunea `trial: true` face toate verificările de actionability, dar **nu** apasă efectiv. Scrie un test care completează câmpul, verifică cu `click({ trial: true })` că butonul poate fi apăsat și confirmă că lista a rămas cu 5 rânduri.
:::

**🗝️ Rezolvare 3.1** *(încearcă singur înainte să citești)*

**📋 Cod 3.03** · 📄 `tests/s10/03-actionability.spec.ts (test nou)`

```ts
  test('butonul activ trece verificările fără să trimită formularul', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await expect(randuri).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('Doar verific');
    await page.getByTestId('submit-task-btn').click({ trial: true });

    await expect(randuri).toHaveCount(5);
    await expect(page.getByTestId('input-task-name')).toHaveValue('Doar verific');
  });
```

`trial` este util când vrei să confirmi că un element poate fi folosit fără să-i declanșezi efectul, de exemplu un buton „Plătește” pe un mediu real.

### 3.2 `fill()` vs. `pressSequentially()`

- **`fill(text)`** golește câmpul și setează tot textul dintr-o dată, apoi declanșează evenimentul `input`. E rapid și este alegerea implicită pentru 95% din câmpuri.
- **`pressSequentially(text, { delay })`** tastează literă cu literă, cu evenimentele `keydown`, `keypress`, `input` și `keyup` pentru fiecare caracter. Îl folosești doar când aplicația reacționează la fiecare tastă: autocomplete, contoare de caractere, câmpuri cu mască (telefon, card).

![Figura 3.2 – Evenimentele declanșate de fill() și de pressSequentially()](/images/sessions/premium/session-10/06_fill_vs_press.png)

*Figura 3.2 – Evenimentele declanșate de fill() și de pressSequentially()*

Task Tracker ascultă evenimentul `input` (Sesiunea 6, Pasul 4), deci ambele metode activează butonul.

#### 🧪 Exemplu E2E 3.2 – Două moduri de a scrie · 🟢 Live

**📋 Cod 3.04** · 📄 `tests/s10/03-fill-press.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('fill și pressSequentially', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('fill scrie tot textul și activează butonul', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Scris cu fill');
    await expect(input).toHaveValue('Scris cu fill');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('pressSequentially tastează literă cu literă', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.pressSequentially('Abc', { delay: 100 });   // 100 ms între taste
    await expect(input).toHaveValue('Abc');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('un al doilea fill înlocuiește textul', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Prima variantă');
    await input.fill('A doua variantă');
    await expect(input).toHaveValue('A doua variantă');
  });
});
```

::: tip ✍️ Exercițiu de fixare 3.2 · 🟢 Live
Tastează „Test” cu `pressSequentially`, apoi apasă de 4 ori `Backspace` cu `press()`. Verifică faptul că mesajul de eroare apare și butonul se dezactivează.
:::

**🗝️ Rezolvare 3.2** *(încearcă singur înainte să citești)*

**📋 Cod 3.05** · 📄 `tests/s10/03-fill-press.spec.ts (test nou)`

```ts
  test('ștergerea literă cu literă afișează eroarea', async ({ page }) => {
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

Fiecare `Backspace` declanșează un eveniment `input`, deci aplicația revalidează după fiecare tastă, exact ca la un om.

### 3.3 `clear()`: golirea câmpului

`clear()` golește câmpul și declanșează evenimentul `input`, la fel ca `fill('')`. Numele exprimă însă clar intenția, deci testul se citește mai ușor.

#### 🧪 Exemplu E2E 3.3 – Validarea câmpului golit · 🟢 Live

**📋 Cod 3.06** · 📄 `tests/s10/03-clear.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Golirea câmpului', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('clear() afișează eroarea și blochează salvarea', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Text temporar');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();

    await input.clear();

    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });
});
```

::: tip ✍️ Exercițiu de fixare 3.3 · 📘 Studiu individual
Aplicația face `trim()` pe nume înainte de POST. Salvează task-ul `'   Task cu spații   '` și verifică faptul că titlul ultimului rând este **exact** `'Task cu spații'`. Atenție: `toHaveText` normalizează spațiile, deci nu poate face diferența. Ce asertare folosești?
:::

**🗝️ Rezolvare 3.3** *(încearcă singur înainte să citești)*

**📋 Cod 3.07** · 📄 `tests/s10/03-clear.spec.ts (test nou)`

```ts
  test('spațiile din jurul numelui sunt eliminate la salvare', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await expect(randuri).toHaveCount(5);

    await page.getByTestId('input-task-name').fill('   Task cu spații   ');
    await page.getByTestId('submit-task-btn').click();

    const titlu = randuri.last().locator('.task-title');
    await expect(titlu).toHaveJSProperty('textContent', 'Task cu spații');
  });
```

`toHaveJSProperty('textContent', …)` compară valoarea exactă a proprietății DOM, cu spații cu tot. `toHaveText` și `toContainText` ignoră spațiile multiple și pe cele de la margini, ca să nu pice din cauza formatării HTML.

### 3.4 `press()`: tastatura

`press()` primește numele unei taste (`Enter`, `Tab`, `Escape`, `Backspace`, `Delete`, `ArrowDown`, `F5`) sau o combinație cu `+`: `Shift+Tab`, `Control+A`. Modificatorul `ControlOrMeta` devine `Control` pe Windows și Linux și `Meta` (⌘) pe macOS, deci același test merge pe toate sistemele. `locator.press()` pune întâi focusul pe element; `page.keyboard.press()` apasă tasta oriunde se află focusul în acel moment.

#### 🧪 Exemplu E2E 3.4 – Formularul folosit de la tastatură · 🟢 Live

**📋 Cod 3.08** · 📄 `tests/s10/03-tastatura.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Tastatura în formular', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('Enter în câmp salvează task-ul', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Salvat cu Enter');
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Salvat cu Enter');
  });

  test('ControlOrMeta+A și Delete golesc câmpul', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Text de șters');
    await input.press('ControlOrMeta+a');
    await input.press('Delete');
    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toBeVisible();
  });

  test('Tab mută focusul de la câmp la selectul de prioritate', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Pe WebKit, ordinea Tab pentru controale diferă');
    await page.getByTestId('input-task-name').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('select-task-priority')).toBeFocused();
  });
});
```

::: info 🔍 De ce sărim testul cu Tab pe WebKit?
Safari, ca și setarea implicită din macOS, nu trece cu Tab prin butoane și selecturi, ci doar prin câmpurile de text. WebKit-ul folosit de Playwright poate păstra acest comportament. Nu este un bug al aplicației, ci o diferență de platformă, deci o documentăm cu `test.skip` și motivul ei, în loc să ascundem testul.
:::

::: tip ✍️ Exercițiu de fixare 3.4 · 🟢 Live
Salvează un task **folosind doar tastatura**: focus pe câmp, tastezi numele, Tab până la butonul Salvează, apoi Enter. Sari testul pe WebKit, cu motivul scris.
:::

**🗝️ Rezolvare 3.4** *(încearcă singur înainte să citești)*

**📋 Cod 3.09** · 📄 `tests/s10/03-tastatura.spec.ts (test nou)`

```ts
  test('un task poate fi salvat doar de la tastatură', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Pe WebKit, ordinea Tab pentru controale diferă');
    await page.getByTestId('input-task-name').focus();
    await page.keyboard.type('Doar tastatura');
    await page.keyboard.press('Tab');                 // select-task-priority
    await page.keyboard.press('Tab');                 // submit-task-btn
    await expect(page.getByTestId('submit-task-btn')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Doar tastatura');
  });
```

Ordinea Tab urmează ordinea din HTML: câmpul, selectul (nou în v1.1), butonul. Asertarea `toBeFocused()` înainte de Enter face testul ușor de depanat dacă ordinea se schimbă. Este și un mic test de accesibilitate: un utilizator fără mouse poate folosi formularul.

### 3.5 `click()`, `dblclick()` și `hover()`

- **`click()`** are opțiuni utile: `button: 'right'` (click dreapta), `modifiers: ['Shift']`, `position: { x, y }`, `clickCount`, `trial`, `timeout`.
- **`dblclick()`** trimite două click-uri și apoi evenimentul `dblclick`. Atenție: aplicația vede **și** cele două click-uri.
- **`hover()`** mută mouse-ul deasupra elementului. Îl folosești pentru meniuri care apar la hover și pentru stilurile `:hover` (Sesiunea 2).

În exemplul de mai jos testăm stiluri `:hover`, deci nu vrem ca pop-up-ul Chaos să apară peste mouse în mijlocul testului. Folosim tehnica din laboratorul S9 (A6): controlăm ceasul paginii, forțăm apariția pop-up-ului înainte de test și verificăm că handler-ul l-a închis.

#### 🧪 Exemplu E2E 3.5 – Click, dublu-click și hover · 🟢 Live

**📋 Cod 3.10** · 📄 `tests/s10/03-click-hover.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('click, dblclick și hover', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();             // timpul paginii este controlat de test
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    await page.clock.fastForward(6_000);    // pop-up-ul Chaos apare acum, nu în mijlocul testului
    await expect(page.getByTestId('promo-overlay')).toHaveCount(0);   // handler-ul l-a închis
  });

  test('click pe titlu marchează task-ul ca finalizat', async ({ page }) => {
    const titlu = page.locator('.task-title').first();
    await titlu.click();
    await expect(titlu).toHaveClass(/completed/);
    await expect(titlu).toHaveCSS('text-decoration-line', 'line-through');
  });

  test('dublu-click pe titlu comută starea de două ori', async ({ page }) => {
    const titlu = page.locator('.task-title').first();
    await titlu.dblclick();                 // click + click = finalizat, apoi nefinalizat
    await expect(titlu).not.toHaveClass(/completed/);
  });

  test('hover pe butonul Salvează activ schimbă culoarea', async ({ page }) => {
    const salveaza = page.getByTestId('submit-task-btn');
    await page.getByTestId('input-task-name').fill('Hover');
    await expect(salveaza).toHaveCSS('background-color', 'rgb(52, 152, 219)');   // #3498db
    await salveaza.hover();
    await expect(salveaza).toHaveCSS('background-color', 'rgb(41, 128, 185)');   // #2980b9
  });
});
```

::: tip ✍️ Exercițiu de fixare 3.5 · 🟢 Live
În `style.css`, butonul Șterge are la hover culoarea `#c0392b` (`rgb(192, 57, 43)`). Scrie testul „hover pe Șterge afișează roșu închis” pentru primul rând. Rulează-l. Ce observi? Unde este problema: în test sau în aplicație?
:::

**🗝️ Rezolvare 3.5** *(încearcă singur înainte să citești)*

**📋 Cod 3.11** · 📄 `tests/s10/03-click-hover.spec.ts (test nou)`

```ts
  test('hover pe Șterge afișează roșu închis', async ({ page }) => {
    test.fail();   // Bug TT-58: la hover, butonul Șterge devine albastru
    const sterge = page.getByTestId('delete-btn-1');
    await expect(sterge).toHaveCSS('background-color', 'rgb(231, 76, 60)');      // #e74c3c
    await sterge.hover();
    await expect(sterge).toHaveCSS('background-color', 'rgb(192, 57, 43)');      // #c0392b
  });
```

Fără `test.fail()`, testul pică: la hover culoarea primită este `rgb(41, 128, 185)`, adică albastrul butoanelor obișnuite. **Ai găsit un bug real de CSS**, nu o greșeală de test. Cauza este specificitatea (Sesiunea 2): `button:hover:not(:disabled)` are specificitatea (0,2,1), iar `.btn-delete:hover` are (0,2,0), deci regula generală câștigă. Fix-ul în aplicație: `.btn-delete:hover:not(:disabled) { background-color: #c0392b; }`.

Ce facem cu testul până la fix? Îl păstrăm, marcat cu `test.fail()` și cu numărul bug-ului. Raportul îl arată ca „expected to fail”. În ziua în care developer-ul repară CSS-ul, testul trece, iar Playwright îl raportează ca eșec neașteptat, ca să-ți amintească să scoți marcajul.

### 3.6 Fără `{ force: true }` și fără `waitForTimeout()`

#### ❌ Așa NU (testul „merge” cu forța)

**📋 Cod 3.12** · 📄 `❌ Fragment: soluții care ascund problema`

```ts
await page.waitForTimeout(6000);                            // „aștept să apară pop-up-ul”
await page.getByTestId('close-promo-btn').click();          // pică dacă a apărut după 6,1 s
await page.getByTestId('submit-task-btn').click({ force: true }); // sare peste verificări
```

- `waitForTimeout(6000)` adaugă 6 secunde fiecărui test și tot nu garantează nimic: pe un calculator lent, pop-up-ul apare după.
- `{ force: true }` sare peste verificările de actionability. Pe un buton dezactivat, click-ul nu are niciun efect, iar testul pică mai târziu, cu o eroare care nu mai are legătură cu cauza. Pe un buton acoperit de overlay, ascunde exact bug-ul pe care un utilizator l-ar trăi.

#### ✅ Așa DA (fiecare problemă rezolvată la cauză)

| Problema reală | Soluția deterministă |
|---|---|
| Un pop-up apare la un moment aleatoriu | `page.addLocatorHandler(...)` |
| Butonul e dezactivat până completezi câmpul | Completezi câmpul; click-ul așteaptă singur activarea |
| Datele vin de pe rețea | `await expect(locator).toHaveCount(5)` |
| Vrei să controlezi un `setTimeout` din aplicație | `page.clock.install()` + `page.clock.fastForward()` |

#### 🧪 Exemplu E2E 3.6 – Același flux, fără forță și fără pauze · 🟢 Live

**📋 Cod 3.13** · 📄 `tests/s10/03-fara-force.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('fluxul de salvare reușește fără force și fără hard wait', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('Fără scurtături');
  await page.getByTestId('submit-task-btn').click();   // așteaptă singur să fie activ

  await expect(page.getByTestId('task-list')).toContainText('Fără scurtături');
});
```

::: tip ✍️ Exercițiu de fixare 3.6 · 🟢 Live
Codul de mai jos a fost trimis de un coleg în Pull Request. Găsește cel puțin 5 probleme și rescrie testul.
:::

**📋 Cod 3.14** · 📄 `❌ Cod de refactorizat (Pull Request)`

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

**🗝️ Rezolvare 3.6** *(încearcă singur înainte să citești)*

| # | Problema | Corectura |
|---|---|---|
| 1 | Titlul `'test'` | Titlu de comportament. |
| 2 | Adresă absolută | `page.goto('/')`. |
| 3 | `waitForTimeout(5000)` | Handler pentru pop-up + așteptarea celor 5 rânduri. |
| 4 | Click inutil înainte de scriere | Eliminat: `fill()` pune singur focusul. |
| 5 | `pressSequentially` fără motiv | `fill()`: aplicația nu are nevoie de taste individuale. |
| 6 | `{ force: true }` | Eliminat. |
| 7 | `expect(await …isVisible())` | Nu reîncearcă și nu verifică rezultatul de business. Asertare web-first pe conținut. |

**📋 Cod 3.15** · 📄 `tests/s10/03-ex-pr-refactorizat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('task-ul trimis din formular apare în listă', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('Task PR');
  await page.getByTestId('submit-task-btn').click();

  await expect(page.getByTestId('task-list')).toContainText('Task PR');
  await expect(page.getByTestId('input-task-name')).toHaveValue('');
});
```

### 3.7 💡 Știați că...?

::: tip 💡 Știați că…
- **`press()` și `pressSequentially()` nu fac verificări de actionability.** Pun doar focusul pe element și trimit tastele. De aceea, înainte de un `press('Enter')` important, e bine să verifici starea cu o asertare (`toBeEnabled`, `toBeFocused`).
- **`fill()` nu verifică dacă elementul „primește evenimente”.** De aceea, în laboratorul S9 (A6), `fill()` a mers chiar și sub pop-up-ul Chaos, iar `click()` nu.
- **Un click are coordonate.** Playwright dă click în centrul elementului. Dacă acolo se află alt element (un overlay, un banner de cookies), eroarea spune exact ce element *„intercepts pointer events”*.
- **Din Playwright 1.65, acțiunile așteaptă ca elementul să nu fie `inert`.** Aplicațiile moderne marchează cu `inert` restul paginii cât timp un dialog este deschis, iar Playwright respectă acum această regulă.
:::

### 3.8 📖 Poveste Aplicată: „Ospătarul atent”

::: info 📖 Un ospătar bun nu pune farfuria pe masă până când masa nu e liberă.
Se uită dacă **masa există** (elementul este atașat), dacă **o vede** (vizibil), dacă **nu se clatină** (stabil), dacă **nu e cineva în cale** (primește evenimente) și dacă **clientul e la masă** (activ). Abia apoi pune farfuria. Asta este actionability.

`{ force: true }` este ospătarul care aruncă farfuria peste umărul celui care stă în cale. Uneori aterizează pe masă. De cele mai multe ori, nu. `waitForTimeout(5000)` este ospătarul care stă 5 minute în bucătărie „ca să fie sigur”, chiar dacă masa era liberă după 10 secunde.
:::

### 3.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Testul pică intermitent cu «element intercepts pointer events». Un coleg propune `{ force: true }` ca să-l facă stabil. Ești de acord?”
:::

**Răspunsul tău de inginer:** *„Nu. Mesajul spune că alt element acoperă ținta exact în momentul click-ului: un overlay, un banner sau un spinner. Un utilizator real ar avea aceeași problemă, deci `force` ar ascunde un comportament real și, uneori, un bug. Întâi deschid trace-ul și văd ce element interceptează click-ul. Dacă e un pop-up care apare aleatoriu și face parte din produs, îl tratez cu `page.addLocatorHandler`. Dacă e un spinner, aștept dispariția lui cu `toBeHidden()`. Dacă overlay-ul nu ar trebui să existe acolo, deschid un bug. `force` rămâne doar pentru cazuri rare, documentate, de exemplu un element ascuns intenționat sub un label stilizat.”*

### 3.10 🤖 Mentalitatea de Inginer în Era AI: „reparația” sugerată de asistent

::: warning 🛡️ QA vs. AI: „Adaugă `{ force: true }` și un `waitForTimeout(2000)`”
**Capcana:** Când lipești în chat o eroare de actionability, răspunsul cel mai frecvent este: *„Încearcă `{ force: true }` sau adaugă o pauză de 2 secunde.”* Testul devine verde, iar problema reală (overlay-ul, starea dezactivată) rămâne nedescoperită.

**Cum gândește un inginer QA:** Dă AI-ului **log-ul complet de actionability**, nu doar ultima linie, și întreabă de cauză, nu de ocolire: *„Acesta este call log-ul Playwright. Ce condiție de actionability nu este îndeplinită și ce stare a aplicației o provoacă? Nu propune force sau waitForTimeout.”*

**Valoarea ta pe piață:** Un inginer care citește log-ul de actionability și găsește cauza în 5 minute valorează mai mult decât unul care face orice test verde în 30 de secunde.
:::

### 3.11 Exerciții Practice

**Exercițiul 1 – Validarea la limită.** Pentru fiecare valoare din lista `['', ' ', 'a', '  a  ']`, scrie câte un test generat într-o buclă `for...of`, care verifică dacă butonul Salvează este activ sau nu.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 3.16** · 📄 `tests/s10/03-ex1-limite.spec.ts`

```ts
import { test, expect } from '@playwright/test';

const cazuri = [
  { valoare: '', activ: false },
  { valoare: ' ', activ: false },
  { valoare: 'a', activ: true },
  { valoare: '  a  ', activ: true },
];

test.describe('Validarea numelui la limită', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  for (const { valoare, activ } of cazuri) {
    test(`valoarea „${valoare}” face butonul ${activ ? 'activ' : 'inactiv'}`, async ({ page }) => {
      await page.getByTestId('input-task-name').fill('x');      // pornim de la o stare cu text
      await page.getByTestId('input-task-name').fill(valoare);
      const salveaza = page.getByTestId('submit-task-btn');
      if (activ) {
        await expect(salveaza).toBeEnabled();
      } else {
        await expect(salveaza).toBeDisabled();
      }
    });
  }
});
```

Primul `fill('x')` pornește fiecare caz din aceeași stare, un câmp cu text. Așa, valoarea testată produce o schimbare reală a câmpului, exact ca atunci când un utilizator șterge sau înlocuiește textul.

**Exercițiul 2 – Trei task-uri cu Enter.** Adaugă trei task-uri folosind doar Enter și verifică numărul total de rânduri și textele rândurilor 6, 7 și 8.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 3.17** · 📄 `tests/s10/03-ex2-enter.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('trei task-uri salvate cu Enter apar în ordine', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByTestId('task-list').locator('.task-item');
  await expect(randuri).toHaveCount(5);

  const nume = ['Unu', 'Doi', 'Trei'];
  const input = page.getByTestId('input-task-name');
  for (const n of nume) {
    await input.fill(n);
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText(n);
  }

  await expect(randuri).toHaveCount(8);
  await expect(randuri.nth(5)).toContainText('Unu');
  await expect(randuri.nth(6)).toContainText('Doi');
  await expect(randuri.nth(7)).toContainText('Trei');
});
```

Asertarea din buclă este importantă: așteptăm ca fiecare task să apară înainte de a-l trimite pe următorul. Fără ea, două POST-uri pot fi în zbor în același timp și se pot termina în altă ordine decât au fost trimise, iar asertările pe `nth()` devin instabile.

**Exercițiul 3 – Ștergerea și noua ordine.** Șterge task-ul cu id 2 și verifică: butonul lui nu mai există în DOM, lista are 4 rânduri, iar al doilea rând este acum „fugiat veniam minus”.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 3.18** · 📄 `tests/s10/03-ex3-stergere.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('după ștergerea task-ului 2, rândurile se reordonează', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByTestId('task-list').locator('.task-item');
  await expect(randuri).toHaveCount(5);

  await page.getByTestId('delete-btn-2').click();

  await expect(page.getByTestId('delete-btn-2')).not.toBeAttached();
  await expect(randuri).toHaveCount(4);
  await expect(randuri.nth(1)).toContainText('fugiat veniam minus');
});
```

`not.toBeAttached()` confirmă că elementul a fost **eliminat** din DOM, nu doar ascuns. Între click și eliminare, butonul afișează „Se șterge...”; asertarea așteaptă răspunsul serverului.

---

## Capitolul 4: Checkbox și select – `check`, `uncheck`, `setChecked`, `selectOption`

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Descrii elementele noi din Task Tracker v1.1 (selectul de prioritate și checkbox-ul de finalizare) și contractul lor `data-testid`.
- Bifezi și debifezi un checkbox cu `check()`, `uncheck()` și `setChecked()` și verifici starea cu `toBeChecked()`.
- Explici de ce `check()` este mai sigur decât `click()` pe un checkbox.
- Alegi o opțiune dintr-un `<select>` după valoare, etichetă sau index cu `selectOption()` și verifici rezultatul cu `toHaveValue()`.
- Aplici aceleași acțiuni pe aplicații publice de antrenament (TodoMVC, SauceDemo).
:::

### 4.1 Ce aduce Task Tracker v1.1

În Sesiunea 7 ai definit în TypeScript modelul `TaskItem` cu prioritatea `'low' | 'medium' | 'high'`. Versiunea 1.1 a aplicației aduce acest câmp în interfață și adaugă un checkbox de finalizare pe fiecare rând. Ce ai testat în S9 funcționează la fel: click-ul pe titlu comută în continuare clasa `.completed`, iar checkbox-ul se sincronizează cu ea.

**📋 Cod 4.01** · 📄 `index.html (v1.1, fragment din formular)`

```html
<div class="input-group">
    <input type="text" id="task-name" placeholder="ex: Testare validare login..." data-testid="input-task-name">
    <!-- v1.1: prioritatea task-ului (modelul TaskItem din S7) -->
    <select id="task-priority" data-testid="select-task-priority" aria-label="Prioritate">
        <option value="low">Scăzută</option>
        <option value="medium" selected>Medie</option>
        <option value="high">Ridicată</option>
    </select>
    <button type="submit" id="submit-task-btn" data-testid="submit-task-btn" disabled>Salvează</button>
</div>
```

**📋 Cod 4.02** · 📄 `Un rând din listă (v1.1, generat de app.js)`

```html
<li class="task-item" data-priority="medium">
    <div class="task-main">
        <input type="checkbox" class="task-check" data-testid="checkbox-task-1" aria-label="Finalizat: delectus aut autem">
        <span class="task-title">delectus aut autem</span>
        <span class="priority-badge priority-medium" data-testid="priority-1">Medie</span>
    </div><button class="btn-delete" data-testid="delete-btn-1">Șterge</button>
</li>
```

| Hook de testare | Comportament |
|---|---|
| `select-task-priority` | Valori `low`, `medium`, `high`; etichete „Scăzută”, „Medie”, „Ridicată”. Implicit `medium`. După salvare revine la `medium`. |
| `checkbox-task-${id}` | Nebifat la încărcare. Bifarea adaugă `.completed` pe titlu, debifarea o scoate. Click-ul pe titlu actualizează și checkbox-ul. |
| `priority-${id}` | Eticheta de prioritate a rândului. Rândul are și atributul `data-priority`. |
| `body[data-app-version]` | `1.1`, pentru verificarea mediului (Exemplul 1.2). |

Cele 5 task-uri inițiale au prioritatea `medium` și id-urile 1–5. Task-urile adăugate primesc un id generat din `Date.now()`, deci nu-l poți ști dinainte: le găsești prin rândul lor (`randuri.last()`).

### 4.2 `check()`, `uncheck()` și `setChecked()`

- **`check()`** bifează checkbox-ul. Dacă era deja bifat, nu face nimic. După click, verifică faptul că elementul **chiar a devenit** bifat; dacă nu, aruncă eroare.
- **`uncheck()`** face inversul.
- **`setChecked(stare)`** primește starea dorită ca parametru (`true` / `false`). Util când starea vine dintr-o variabilă sau dintr-un set de date.
- **`toBeChecked()`**, **`not.toBeChecked()`** și **`toBeChecked({ checked: false })`** sunt asertările web-first pentru stare.

#### 🧪 Exemplu E2E 4.2 – Checkbox-ul de finalizare · 🟢 Live

**📋 Cod 4.03** · 📄 `tests/s10/04-check.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Checkbox-ul de finalizare (v1.1)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('check() bifează task-ul și îl marchează ca finalizat', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-1');
    const titlu = page.locator('.task-title', { hasText: 'delectus aut autem' });
    await expect(bifa).not.toBeChecked();

    await bifa.check();

    await expect(bifa).toBeChecked();
    await expect(titlu).toHaveClass(/completed/);
  });

  test('uncheck() anulează finalizarea', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-1');
    await bifa.check();
    await bifa.uncheck();
    await expect(bifa).not.toBeChecked();
    await expect(page.locator('.task-title').first()).not.toHaveClass(/completed/);
  });

  test('setChecked() primește starea dorită ca parametru', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-2');
    for (const stare of [true, false, true]) {
      await bifa.setChecked(stare);
      await expect(bifa).toBeChecked({ checked: stare });
    }
  });
});
```

::: tip ✍️ Exercițiu de fixare 4.2 · 🟢 Live
Verifică sincronizarea în sens invers: un click pe **titlul** task-ului 3 trebuie să bifeze checkbox-ul `checkbox-task-3`, iar al doilea click trebuie să-l debifeze.
:::

**🗝️ Rezolvare 4.2** *(încearcă singur înainte să citești)*

**📋 Cod 4.04** · 📄 `tests/s10/04-check.spec.ts (test nou)`

```ts
  test('click-ul pe titlu sincronizează checkbox-ul', async ({ page }) => {
    const titlu = page.locator('.task-title', { hasText: 'fugiat veniam minus' });
    const bifa = page.getByTestId('checkbox-task-3');

    await titlu.click();
    await expect(titlu).toHaveClass(/completed/);
    await expect(bifa).toBeChecked();

    await titlu.click();
    await expect(titlu).not.toHaveClass(/completed/);
    await expect(bifa).not.toBeChecked();
  });
```

Testul verifică **ambele** fețe ale aceleiași stări: clasa CSS (ce vede utilizatorul) și checkbox-ul (controlul). Un bug de sincronizare între ele este exact tipul de bug pe care un test manual grăbit îl ratează.

### 4.3 De ce `check()` și nu `click()`

`click()` pe un checkbox **comută** starea: dacă era bifat, îl debifează. `check()` exprimă **intenția** („vreau să fie bifat”) și verifică rezultatul. Diferența contează când starea de pornire nu este cea pe care o presupui: date rămase de la alt test, o preferință salvată sau un bug.

![Figura 4.1 – check() duce mereu în starea „bifat”, click() comută starea](/images/sessions/premium/session-10/07_check_vs_click.png)

*Figura 4.1 – check() duce mereu în starea „bifat”, click() comută starea*

#### 🧪 Exemplu E2E 4.3 – Același gest, de două ori · 🟢 Live

**📋 Cod 4.05** · 📄 `tests/s10/04-check-vs-click.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('check() vs. click() pe checkbox', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('check() de două ori lasă task-ul bifat', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-1');
    await bifa.check();
    await bifa.check();          // deja bifat: nu face nimic
    await expect(bifa).toBeChecked();
  });

  test('click() de două ori îl debifează', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-1');
    await bifa.click();
    await bifa.click();          // a doua comutare
    await expect(bifa).not.toBeChecked();
  });
});
```

::: tip ✍️ Exercițiu de fixare 4.3 · 🟢 Live
În Arrange, task-ul 4 este deja marcat ca finalizat (click pe titlul lui „et porro tempora”). Scrie testul „utilizatorul marchează task-ul 4 ca finalizat” o dată cu `click()` pe checkbox și o dată cu `check()`. Care variantă pică și de ce?
:::

**🗝️ Rezolvare 4.3** *(încearcă singur înainte să citești)*

**📋 Cod 4.06** · 📄 `tests/s10/04-check-vs-click.spec.ts (teste noi)`

```ts
  test('cu click(): starea se inversează și testul pică', async ({ page }) => {
    test.fail();   // demonstrație: comportament așteptat al testului greșit
    await page.locator('.task-title', { hasText: 'et porro tempora' }).click();   // Arrange
    await page.getByTestId('checkbox-task-4').click();
    await expect(page.getByTestId('checkbox-task-4')).toBeChecked();
  });

  test('cu check(): intenția este respectată', async ({ page }) => {
    await page.locator('.task-title', { hasText: 'et porro tempora' }).click();   // Arrange
    await page.getByTestId('checkbox-task-4').check();
    await expect(page.getByTestId('checkbox-task-4')).toBeChecked();
  });
```

Varianta cu `click()` pică: task-ul era deja bifat, iar click-ul l-a debifat. `check()` vede că task-ul este deja bifat și nu face nimic. Marcajul `test.fail()` păstrează demonstrația verde în raport.

### 4.4 `selectOption()`: alegerea unei opțiuni

`selectOption()` alege una sau mai multe opțiuni dintr-un `<select>` nativ și declanșează evenimentele `input` și `change`. Acceptă mai multe forme:

| Apel | Ce alege |
|---|---|
| `selectOption('high')` | Opțiunea cu `value="high"` sau cu eticheta „high”. |
| `selectOption({ value: 'high' })` | Strict după atributul `value`. |
| `selectOption({ label: 'Ridicată' })` | Strict după textul afișat. |
| `selectOption({ index: 0 })` | După poziție (prima opțiune are indexul 0). |
| `selectOption(['a', 'b'])` | Mai multe valori, doar pentru `<select multiple>`. |

Metoda întoarce lista valorilor selectate, de exemplu `['high']`. Pentru verificare folosești `toHaveValue()` (o valoare) sau `toHaveValues()` (select multiplu).

#### 🧪 Exemplu E2E 4.4 – Selectul de prioritate · 🟢 Live

**📋 Cod 4.07** · 📄 `tests/s10/04-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Selectul de prioritate (v1.1)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('prioritatea implicită este Medie', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await expect(select).toHaveValue('medium');
    await expect(select.locator('option:checked')).toHaveText('Medie');
  });

  test('selectOption acceptă valoare, etichetă sau index', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await select.selectOption('high');
    await expect(select).toHaveValue('high');
    await select.selectOption({ label: 'Scăzută' });
    await expect(select).toHaveValue('low');
    await select.selectOption({ index: 1 });
    await expect(select).toHaveValue('medium');
  });

  test('task-ul nou primește prioritatea aleasă', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await page.getByTestId('input-task-name').fill('Bug critic în producție');
    await select.selectOption('high');
    await page.getByTestId('submit-task-btn').click();

    const ultimul = page.getByTestId('task-list').locator('.task-item').last();
    await expect(ultimul).toContainText('Bug critic în producție');
    await expect(ultimul).toHaveAttribute('data-priority', 'high');
    await expect(ultimul.locator('.priority-badge')).toHaveText('Ridicată');
    await expect(select).toHaveValue('medium');     // formularul revine la valoarea implicită
  });
});
```

::: tip ✍️ Exercițiu de fixare 4.4 · 🟢 Live
Creează trei task-uri, câte unul pentru fiecare prioritate, folosind un array de obiecte `{ valoare, eticheta }` și o buclă. După fiecare salvare, verifică rândul nou: textul, atributul `data-priority` și eticheta afișată.
:::

**🗝️ Rezolvare 4.4** *(încearcă singur înainte să citești)*

**📋 Cod 4.08** · 📄 `tests/s10/04-select.spec.ts (test nou)`

```ts
  test('fiecare prioritate este afișată corect pe rândul nou', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    const cazuri = [
      { valoare: 'low', eticheta: 'Scăzută' },
      { valoare: 'medium', eticheta: 'Medie' },
      { valoare: 'high', eticheta: 'Ridicată' },
    ];

    for (const [i, caz] of cazuri.entries()) {
      await page.getByTestId('input-task-name').fill(`Task ${caz.eticheta}`);
      await page.getByTestId('select-task-priority').selectOption(caz.valoare);
      await page.getByTestId('submit-task-btn').click();
      await expect(randuri).toHaveCount(6 + i);

      const rand = randuri.nth(5 + i);
      await expect(rand).toContainText(`Task ${caz.eticheta}`);
      await expect(rand).toHaveAttribute('data-priority', caz.valoare);
      await expect(rand.locator('.priority-badge')).toHaveText(caz.eticheta);
    }
  });
```

`entries()` (Sesiunea 3) întoarce perechi `[index, element]`, deci știm exact al câtelea rând nou verificăm. Asertarea `toHaveCount(6 + i)` așteaptă ca fiecare POST să se termine înainte de următorul.

### 4.5 Aceleași acțiuni pe aplicații publice · 📘 Studiu individual

#### 🧪 Exemplu E2E 4.5a – TodoMVC: „Mark all as complete” · 📘 Studiu individual

**📋 Cod 4.09** · 📄 `tests/s10/04-todomvc-toggle-all.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test('bifarea „Mark all as complete” finalizează toate elementele', async ({ page }) => {
  await page.goto('./');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of ['Unu', 'Doi', 'Trei']) {
    await input.fill(text);
    await input.press('Enter');
  }

  const toate = page.getByLabel('Mark all as complete');
  await toate.check();
  await expect(page.getByTestId('todo-item')).toHaveClass(['completed', 'completed', 'completed']);

  await toate.uncheck();
  await expect(page.getByTestId('todo-item')).toHaveClass(['', '', '']);
});
```

`toHaveClass` primește aici un array: câte o valoare pentru fiecare element găsit de locator, în ordine.

#### 🧪 Exemplu E2E 4.5b – SauceDemo: sortarea produselor · 📘 Studiu individual

SauceDemo folosește atributul `data-test`, nu `data-testid`. Îl schimbăm doar pentru acest fișier, ca în Sesiunea 9 (8.5).

**📋 Cod 4.10** · 📄 `tests/s10/04-saucedemo-sortare.spec.ts`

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

test('sortarea după preț crescător pune primul cel mai ieftin produs', async ({ page }) => {
  const sortare = page.getByTestId('product-sort-container');
  await sortare.selectOption('lohi');
  await expect(sortare).toHaveValue('lohi');
  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');
});

test('sortarea după nume Z–A, aleasă după etichetă', async ({ page }) => {
  await page.getByTestId('product-sort-container').selectOption({ label: 'Name (Z to A)' });
  await expect(page.getByTestId('inventory-item-name').first())
    .toHaveText('Test.allTheThings() T-Shirt (Red)');
});
```

::: warning ⚠️ Site-urile publice se pot schimba
TodoMVC și SauceDemo sunt întreținute de alte echipe. Textele, prețurile sau atributele se pot schimba fără anunț, deci aceste teste nu intră în CI-ul echipei. Dacă un test pică, verifică întâi site-ul în browser.
:::

::: tip ✍️ Exercițiu de fixare 4.5 · 📘 Studiu individual
Pe SauceDemo, sortează după preț descrescător și verifică prețul primului produs și valoarea selectului.
:::

**🗝️ Rezolvare 4.5** *(încearcă singur înainte să citești)*

**📋 Cod 4.11** · 📄 `tests/s10/04-saucedemo-sortare.spec.ts (test nou)`

```ts
test('sortarea după preț descrescător pune primul cel mai scump produs', async ({ page }) => {
  const sortare = page.getByTestId('product-sort-container');
  await sortare.selectOption({ label: 'Price (high to low)' });
  await expect(sortare).toHaveValue('hilo');
  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$49.99');
});
```

### 4.6 💡 Știați că...?

::: tip 💡 Știați că…
- **`selectOption('Ridicată')` funcționează și cu eticheta.** Un șir simplu se potrivește fie cu `value`, fie cu textul opțiunii. Formele `{ value }` și `{ label }` sunt utile când vrei să fii strict.
- **`selectOption()` așteaptă opțiunile.** Dacă lista de opțiuni se încarcă de pe server, metoda așteaptă până apare opțiunea cerută. Dacă nu apare niciodată, pică cu timeout.
- **`check()` funcționează și pe butoanele radio.** `uncheck()` pe un radio aruncă eroare: un radio nu se poate debifa, doar se alege altul din același grup.
- **Checkbox-urile „frumoase” sunt adesea ascunse.** Multe biblioteci de UI ascund `<input type="checkbox">` și desenează un pătrat cu CSS. În Sesiunea 11 vom vedea cum le găsim corect prin `getByLabel` și `getByRole`, fără să ajungem la `{ force: true }`.
:::

### 4.7 📖 Poveste Aplicată: „Întrerupătorul și senzorul de lumină”

::: info 📖 `click()` este întrerupătorul. `check()` este comanda „aprinde lumina”.
Dacă intri într-o cameră în care nu vezi becul și apeși întrerupătorul, nu știi ce ai făcut: poate ai aprins lumina, poate ai stins-o. Asta este `click()` pe un checkbox. O casă inteligentă primește altă comandă: „vreau lumina aprinsă”. Dacă e deja aprinsă, nu face nimic; dacă nu se aprinde, îți trimite o alertă. Asta este `check()`.

`selectOption()` este telecomanda cu butoane numerotate: nu treci prin toate canalele cu săgeata, ci alegi direct canalul 5 (`index`), „Sport” (`label`) sau codul canalului (`value`).
:::

### 4.8 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Care este diferența dintre `locator.click()` și `locator.check()` pe un checkbox? Când ai folosi `setChecked()`?”
:::

**Răspunsul tău de inginer:** *„`click()` simulează un gest și comută starea, indiferent de starea inițială. `check()` exprimă un rezultat: dacă checkbox-ul e deja bifat, nu face nimic; altfel dă click și apoi verifică faptul că elementul a devenit bifat, deci prinde și cazul în care aplicația nu reacționează. În teste folosesc `check()` și `uncheck()` pentru că sunt idempotente: același pas dă același rezultat, oricare ar fi starea de pornire. `setChecked(stare)` îl folosesc când starea vine din date, de exemplu într-un test data-driven care primește din JSON preferințele unui utilizator (`true` / `false`). `click()` pe un checkbox îl păstrez doar când testez chiar comportamentul de comutare.”*

### 4.9 🤖 Mentalitatea de Inginer în Era AI: API-uri vechi, eticheta pe post de valoare

::: warning 🛡️ QA vs. AI: `page.selectOption('#task-priority', 'High')`
**Capcana:** Mulți asistenți AI au învățat din cod vechi și generează metodele pe `page` cu selector (`page.click('#id')`, `page.check(...)`, `page.selectOption('#id', ...)`), pe care documentația actuală le descurajează în favoarea locatorilor. Frecvent amestecă și valoarea cu eticheta: `'High'` în loc de `'high'` sau `'Ridicată'`.

**Cum gândește un inginer QA:** Folosește locatori (`page.getByTestId(...)`) și verifică în DOM, cu Pick Locator (Capitolul 5) sau cu DevTools, ce `value` și ce etichetă are fiecare opțiune. Îi dă AI-ului fragmentul HTML real al selectului și îi cere explicit: *„Folosește locatori și selectOption cu { value } sau { label } conform HTML-ului de mai jos.”*

**Valoarea ta pe piață:** Codul tău urmează API-ul recomandat de documentația versiunii pe care o folosești, nu pe cel de acum cinci ani. La un code review, asta se vede imediat.
:::

### 4.10 Exerciții Practice

**Exercițiul 1 – Trei forme, același rezultat.** Scrie un test care alege prioritatea „Ridicată” de trei ori, în trei forme diferite (șir simplu cu eticheta, `{ value }`, `{ index }`), revenind la „Medie” între ele, și verifică de fiecare dată `toHaveValue('high')`.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 4.12** · 📄 `tests/s10/04-ex1-forme-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('prioritatea Ridicată poate fi aleasă în trei forme', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const select = page.getByTestId('select-task-priority');

  for (const optiune of ['Ridicată', { value: 'high' }, { index: 2 }]) {
    await select.selectOption('medium');
    await select.selectOption(optiune);
    await expect(select).toHaveValue('high');
  }
});
```

TypeScript acceptă array-ul mixt, pentru că `selectOption` primește atât șiruri, cât și obiecte de tip `{ value?, label?, index? }`.

**Exercițiul 2 – Checkbox-ul unui task nou.** Adaugă task-ul „Bifez ce am adăugat”, apoi bifează-i checkbox-ul fără să știi id-ul lui și verifică clasa `completed`.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 4.13** · 📄 `tests/s10/04-ex2-checkbox-nou.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('checkbox-ul unui task nou funcționează ca la cele inițiale', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByTestId('task-list').locator('.task-item');
  await expect(randuri).toHaveCount(5);

  await page.getByTestId('input-task-name').fill('Bifez ce am adăugat');
  await page.getByTestId('submit-task-btn').click();

  const randNou = randuri.last();
  await expect(randNou).toContainText('Bifez ce am adăugat');
  await randNou.locator('.task-check').check();
  await expect(randNou.locator('.task-check')).toBeChecked();
  await expect(randNou.locator('.task-title')).toHaveClass(/completed/);
});
```

Am căutat checkbox-ul **în interiorul rândului** (`randNou.locator(...)`), nu în toată pagina. În Sesiunea 11 vom face același lucru mai elegant, cu `filter({ hasText })` și `getByRole('checkbox')`.

**Exercițiul 3 – Ciclul de viață complet.** Într-un singur test: adaugi un task cu prioritate ridicată, îl bifezi, îl debifezi și îl ștergi. După ștergere, lista are din nou 5 rânduri.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 4.14** · 📄 `tests/s10/04-ex3-ciclu-complet.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('un task urgent este creat, finalizat, redeschis și șters', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  const randuri = page.getByTestId('task-list').locator('.task-item');
  await expect(randuri).toHaveCount(5);

  await test.step('Creez task-ul urgent', async () => {
    await page.getByTestId('input-task-name').fill('Ciclu complet');
    await page.getByTestId('select-task-priority').selectOption('high');
    await page.getByTestId('submit-task-btn').click();
    await expect(randuri.last()).toHaveAttribute('data-priority', 'high');
  });

  const bifa = randuri.last().locator('.task-check');
  await test.step('Îl finalizez și îl redeschid', async () => {
    await bifa.check();
    await expect(bifa).toBeChecked();
    await bifa.uncheck();
    await expect(bifa).not.toBeChecked();
  });

  await test.step('Îl șterg', async () => {
    await randuri.last().getByRole('button', { name: 'Șterge' }).click();
    await expect(randuri).toHaveCount(5);
    await expect(page.getByTestId('task-list')).not.toContainText('Ciclu complet');
  });
});
```

---

## Capitolul 5: Playwright Inspector – depanarea pas cu pas

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Pornești Inspectorul pentru toate testele, pentru un singur test (după linie sau titlu) și pe un anumit browser.
- Execuți un test pas cu pas, citești log-ul de actionability și identifici pasul care blochează testul.
- Găsești și editezi live un locator cu **Pick Locator**.
- Folosești `page.pause()` ca punct de oprire și aplici **Inspector Hygiene Policy**: nicio pauză de debug în codul trimis.
- Depanezi un test din VS Code, cu breakpoint-uri și opțiunea Show browser.
:::

### 5.1 Ce este Playwright Inspector

În Sesiunea 9 ai văzut Inspectorul ca „fereastra a doua” a lui Codegen. Rolul lui principal este însă **depanarea**: rulezi un test existent, te oprești la orice acțiune, vezi elementul evidențiat în browser și citești exact ce a verificat Playwright înainte de acțiune.

![Figura 5.1 – Inspectorul în timpul unei depanări (ilustrativ): bara de control, codul cu linia curentă, câmpul Pick Locator și log-ul acțiunii](/images/sessions/premium/session-10/08_inspector_anatomie.png)

*Figura 5.1 – Inspectorul în timpul unei depanări (ilustrativ): bara de control, codul cu linia curentă, câmpul Pick Locator și log-ul acțiunii*

| Zonă | Ce îți arată |
|---|---|
| Bara de control | **Resume** (continuă până la următoarea pauză), **Step over** (execută o singură acțiune), **Pick locator**. |
| Codul testului | Linia curentă este evidențiată; elementul ei este evidențiat și în browser. |
| Câmpul de locator | Locatorul acțiunii curente. Îl poți edita: elementele găsite se evidențiază live. |
| Log-ul | Verificările de actionability ale acțiunii: dacă locatorul a găsit elementul, dacă e vizibil, activ, stabil, dacă a fost derulat în ecran. O acțiune blocată apare ca „în așteptare”. |

### 5.2 Pornirea Inspectorului

| Comandă | Ce depanează |
|---|---|
| `npx playwright test --debug` | Toate testele, pe rând, pe toate proiectele |
| `npx playwright test tests/s10/04-select.spec.ts --debug` | Toate testele unui fișier |
| `npx playwright test tests/s10/04-select.spec.ts:20 --debug` | Testul care începe pe linia 20 |
| `npx playwright test -g "prioritatea implicită" --debug` | Testele al căror titlu conține textul |
| `npx playwright test --project=chromium --debug` | Doar pe Chromium (recomandat: altfel se deschide câte un browser pentru fiecare proiect) |

Cu `--debug`, Playwright pornește browserul cu fereastră vizibilă, rulează testele unul câte unul și setează timeout-ul testului la 0 (fără limită), ca să ai timp să te uiți. Dacă nu poți schimba comanda (de exemplu un script npm), variabila de mediu `PWDEBUG=1` are același efect:

**📋 Cod 5.01** · 📄 `PowerShell (Windows)`

```bash
$env:PWDEBUG="1"; npx playwright test tests/s10/04-select.spec.ts --project=chromium
Remove-Item Env:PWDEBUG
```

**📋 Cod 5.02** · 📄 `bash (macOS / Linux / Git Bash)`

```bash
PWDEBUG=1 npx playwright test tests/s10/04-select.spec.ts --project=chromium
```

#### 🧪 Exemplu E2E 5.2 – Un test de parcurs pas cu pas · 🟢 Live

**📋 Cod 5.03** · 📄 `tests/debug-lab/05-pas-cu-pas.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('un task urgent, parcurs pas cu pas în Inspector', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');                                                   // pasul 1
  await page.getByTestId('input-task-name').fill('Depanat în Inspector'); // pasul 2
  await page.getByTestId('select-task-priority').selectOption('high');    // pasul 3
  await page.getByTestId('submit-task-btn').click();                      // pasul 4
  const ultimul = page.getByTestId('task-list').locator('.task-item').last();
  await expect(ultimul).toContainText('Depanat în Inspector');             // pasul 5
  await ultimul.locator('.task-check').check();                           // pasul 6
  await expect(ultimul.locator('.task-title')).toHaveClass(/completed/);  // pasul 7
});
```

::: tip ✍️ Exercițiu de fixare 5.2 · 🟢 Live
- Rulează testul în Inspector doar pe Chromium. Avansează cu **Step over** și urmărește browserul la fiecare pas.
- La pasul 4, ce scrie în log înainte de click?
- Lasă testul oprit 10 secunde înainte de pasul 4. Ce apare în browser și ce se întâmplă când apeși din nou Step over?
:::

**🗝️ Rezolvare 5.2** *(încearcă singur înainte să citești)*

**📋 Cod 5.04** · 📄 `Terminal`

```bash
npx playwright test tests/debug-lab/05-pas-cu-pas.spec.ts --project=chromium --debug
```

La pasul 4, log-ul arată căutarea elementului (`waiting for getByTestId('submit-task-btn')`), elementul găsit, apoi verificările: vizibil, activ, stabil, derulat în ecran, și click-ul efectiv. Dacă aștepți 10 secunde, pop-up-ul Chaos apare cu siguranță (2–6 s). La următorul Step over, înaintea click-ului, handler-ul din primul rând îl închide automat: vezi în log și pașii handler-ului. Este cea mai bună demonstrație că `addLocatorHandler` funcționează indiferent când apare pop-up-ul.

### 5.3 Log-ul de actionability: de ce stă testul pe loc

Când o acțiune nu poate fi executată, Inspectorul nu „îngheață” fără explicație: log-ul arată condiția care nu este îndeplinită și reîncercările. Cele mai frecvente mesaje:

| Mesaj în log | Cauza probabilă în Task Tracker |
|---|---|
| `waiting for getByTestId('…')` (fără „resolved”) | Locator greșit: testid scris greșit sau element încă negenerat. |
| `element is not enabled` | Butonul Salvează este încă dezactivat: câmpul e gol. |
| `<div class="overlay-modal" …> intercepts pointer events` | Pop-up-ul Chaos acoperă ținta: lipsește handler-ul. |
| `element is not visible` | Elementul există, dar e ascuns (de exemplu `error-message` cu `display: none`). |
| `did not find some options` | `selectOption` cu o valoare sau etichetă care nu există în select. |

::: tip ✍️ Exercițiu de fixare 5.3 · 🟢 Live
Rulează în Inspector primul test din Exemplul 3.1 („click-ul pe butonul dezactivat…”). Când ajungi la click, apasă Step over și citește log-ul. Ce mesaj apare și după cât timp se termină pasul?
:::

**🗝️ Rezolvare 5.3** *(încearcă singur înainte să citești)*

**📋 Cod 5.05** · 📄 `Terminal`

```bash
npx playwright test tests/s10/03-actionability.spec.ts -g "dezactivat" --project=chromium --debug
```

Log-ul repetă verificarea și afișează `element is not enabled`. Deși `--debug` dezactivează timeout-ul testului, click-ul are propriul `timeout: 2_000`, deci pasul se termină după 2 secunde cu `Timeout 2000ms exceeded`, iar asertarea `rejects.toThrow` trece. Așa arată, din interior, „robotul care așteaptă”.

### 5.4 Pick Locator și editarea live

Butonul **Pick locator** transformă mouse-ul într-o lupă: treci peste un element și vezi locatorul propus; dai click și locatorul apare în câmp, de unde îl copiezi. Playwright prioritizează locatorii după rol, text și test id, și îi rafinează până când găsesc un singur element. În același câmp poți **scrie** un locator: elementele care se potrivesc se evidențiază imediat în browser, fără să rulezi testul.

::: tip ✍️ Exercițiu de fixare 5.4 · 🟢 Live
Pornește în Inspector orice test din Capitolul 4 și, cât timp e oprit, folosește Pick locator pe:
- selectul de prioritate;
- checkbox-ul task-ului 3;
- butonul Șterge al task-ului 5.
Apoi scrie în câmp `getByTestId('task-list').locator('.task-item')`. Câte elemente se evidențiază?
:::

**🗝️ Rezolvare 5.4** *(încearcă singur înainte să citești)*

| Element | Locator propus (exemple corecte) |
|---|---|
| Selectul de prioritate | `getByRole('combobox', { name: 'Prioritate' })` sau `getByTestId('select-task-priority')` |
| Checkbox-ul task-ului 3 | `getByRole('checkbox', { name: 'Finalizat: fugiat veniam minus' })` sau `getByTestId('checkbox-task-3')` |
| Butonul Șterge al task-ului 5 | `getByTestId('delete-btn-5')`: rolul și textul („Șterge”) nu sunt unice, deci Playwright alege test id-ul |

Varianta exactă depinde de versiune și de ce găsește Playwright mai întâi; ambele forme sunt robuste. Atributul `aria-label` adăugat în v1.1 este motivul pentru care apar variantele cu `getByRole`. În câmpul de editare, locatorul scris evidențiază **5** rânduri. În Sesiunea 11 vom compara aceste strategii în detaliu.

### 5.5 `page.pause()` și Inspector Hygiene Policy

`await page.pause()` este un breakpoint scris în cod: când rulezi cu `--debug`, apeși **Resume** și testul aleargă până la pauză, unde se oprește. E foarte util într-un test lung, când te interesează doar pasul 15.

#### 🧪 Exemplu E2E 5.5 – O pauză controlată · 🟢 Live

**📋 Cod 5.06** · 📄 `tests/debug-lab/05-pauza.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('mă opresc exact înainte de ștergere', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await page.getByTestId('checkbox-task-1').check();

  await page.pause();   // DOAR LOCAL: aici te uiți la pagină, cu Pick locator

  await page.getByTestId('delete-btn-1').click();
  await expect(page.getByTestId('delete-btn-1')).not.toBeAttached();
});
```

::: warning ⚠️ Inspector Hygiene Policy (regulă QualiAdept, din S10)
Codul trimis în repository sau pe platformă **nu** conține: `page.pause()`, `waitForTimeout()`, `{ force: true }`, adrese absolute în `page.goto()` și asertări de tipul `expect(await …)`. O pauză uitată blochează un pipeline de CI până la timeout, iar celelalte ascund bug-uri. Verificarea automată a temei aplică regula pe **tot** textul fișierului, **inclusiv pe comentarii**: nu le menționa nici în comentarii.
:::

Ca să nu te bazezi pe memorie, repository-ul sesiunii are un mic script care verifică regulile înainte de commit sau de Submit:

**📋 Cod 5.07** · 📄 `scripts/check-hygiene.mjs`

```js
// Inspector Hygiene Policy: verifică fișierele de test înainte de commit sau de Submit.
// Folosire: node scripts/check-hygiene.mjs [fișiere sau foldere...]  (implicit: tests/)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const REGULI = [
  { regex: /\bpage\.pause\s*\(/, mesaj: 'pauză de debug uitată' },
  { regex: /\bwaitForTimeout\s*\(/, mesaj: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, mesaj: 'acțiune forțată' },
  { regex: /\.goto\(\s*['"`]https?:\/\//, mesaj: 'adresă absolută în goto()' },
  { regex: /expect\(\s*await\b/, mesaj: 'asertare care nu reîncearcă' },
];
// Folderele cu greșeli intenționate (laboratorul de debugging, starter-ul temei)
const IGNORATE_IMPLICIT = ['debug-lab', 'tema'];

const colecteaza = (cale, explicit) => {
  if (statSync(cale).isFile()) return /\.(spec|test)\.ts$/.test(cale) || explicit ? [cale] : [];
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
console.log(probleme ? `\n${probleme} problemă(e) găsite.` : `✅ ${fisiere.length} fișiere verificate, nicio problemă.`);
process.exit(probleme ? 1 : 0);
```

**📋 Cod 5.08** · 📄 `Terminal`

```bash
npm run check:hygiene                                        # tot folderul tests/
npm run check:hygiene -- tests/debug-lab/05-pauza.spec.ts    # un fișier anume
```

**📋 Cod 5.09** · 📄 `Rezultatul pentru 05-pauza.spec.ts`

```text
❌ tests/debug-lab/05-pauza.spec.ts:10  pauză de debug uitată  →  await page.pause();   // DOAR LOCAL: aici te uiți la pagină, cu Pick locator

1 problemă(e) găsite.
```

::: tip ✍️ Exercițiu de fixare 5.5 · 🟢 Live
- Rulează testul din Exemplul 5.5 cu `--debug`, apasă Resume și verifică faptul că se oprește la pauză. Bifează și debifează manual task-ul 2 în browser, apoi apasă Resume.
- Rulează scriptul de igienă pe starter-ul temei: `tests/tema/task-tracker-e2e.spec.ts`. Ce raportează?
:::

**🗝️ Rezolvare 5.5** *(încearcă singur înainte să citești)*

**📋 Cod 5.10** · 📄 `Terminal`

```bash
npx playwright test tests/debug-lab/05-pauza.spec.ts --project=chromium --debug
npm run check:hygiene -- tests/tema/task-tracker-e2e.spec.ts
```

Testul se oprește la `page.pause()`. Poți interacționa liber cu pagina, iar testul continuă de la pauză, cu starea pe care ai lăsat-o: dacă ai bifat task-ul 2, el rămâne bifat. Scriptul raportează pauza lăsată intenționat în starter, pe linia cu `TODO 10`: exact regula pe care platforma o aplică la Submit. Exit code 1 înseamnă că un pipeline sau un hook de commit s-ar opri aici (Sesiunile 18–19).

### 5.6 Depanarea din VS Code · 📘 Studiu individual

Extensia Playwright Test for VSCode oferă aceleași unelte direct în editor:
- **Breakpoint-uri:** click în stânga numărului liniei (apare un punct roșu), apoi click dreapta pe triunghiul verde al testului → **Debug Test**. Testul se oprește la breakpoint, iar în panoul de debug vezi valorile variabilelor.
- **Show browser:** bifează opțiunea în panoul Testing. Browserul rămâne deschis după rulare; dacă dai click pe un locator din cod, elementul se evidențiază în browser.
- **Pick locator** din bara laterală Testing: dai click pe element în browser, locatorul apare în VS Code, iar Enter îl copiază în clipboard.
- Profilul folosit la debug se schimbă din meniul iconiței de debug → **Select Default Profile**.

::: tip ✍️ Exercițiu de fixare 5.6 · 📘 Studiu individual
Pune un breakpoint pe linia `await expect(ultimul).toContainText(...)` din Exemplul 4.4 („task-ul nou primește prioritatea aleasă”) și pornește **Debug Test**. Când testul se oprește, cum vezi ce element a găsit locatorul `ultimul`?
:::

**🗝️ Rezolvare 5.6** *(încearcă singur înainte să citești)*

Cu **Show browser** activ, click pe `ultimul` în cod: rândul nou se evidențiază în browser. În panoul de variabile, `ultimul` apare ca obiect `Locator`. Este doar „rețeta” de căutare, nu elementul: Playwright caută elementul abia când îl folosești. În consola de debug poți evalua `await ultimul.textContent()` ca să vezi textul curent. Folosește asta doar la depanare: în test rămân asertările web-first.

### 5.7 Vânătoarea de bug-uri în test · 🟢 Live

Testul de mai jos a fost scris în grabă și are **4 greșeli**. Nu le căuta citind codul: rulează-l în Inspector și lasă log-ul să-ți spună unde se blochează.

**📋 Cod 5.11** · 📄 `tests/debug-lab/05-vanatoare-de-bug-uri.spec.ts`

```ts
import { test, expect } from '@playwright/test';

// Acest fișier conține 4 greșeli intenționate. Rulează-l cu --debug și găsește-le.
test('utilizatorul salvează un task cu prioritate scăzută', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('submit-task-btn').click();
  await page.getByTestId('input-task').fill('Găsește bug-urile');
  await page.getByTestId('select-task-priority').selectOption('Scazuta');
  await expect(page.getByTestId('task-list')).toContainText('Găsește bug-urile');
});
```

![Figura 5.2 – Fluxul de depanare: rulezi, citești log-ul, verifici locatorul, repari, rulezi din nou](/images/sessions/premium/session-10/09_flux_debugging.png)

*Figura 5.2 – Fluxul de depanare: rulezi, citești log-ul, verifici locatorul, repari, rulezi din nou*

::: tip ✍️ Exercițiu de fixare 5.7 · 🟢 Live
Rulează fișierul pe Chromium, cu `--debug`. Pentru fiecare pas blocat, notează mesajul din log și repară greșeala. Salvează varianta corectă ca `tests/s10/05-vanatoare-reparat.spec.ts`.
:::

**🗝️ Rezolvare 5.7** *(încearcă singur înainte să citești)*

| # | Ce arată Inspectorul | Greșeala și corectura |
|---|---|---|
| 1 | Pe click: `element is not enabled`, în buclă. Pasul nu se termină: cu `--debug` testul nu are timeout (doar `actionTimeout` din config îl poate opri) | Ordinea pașilor: butonul se activează abia după completarea câmpului. Oprești rularea, muți click-ul după `fill` și `selectOption` și rulezi din nou. |
| 2 | Overlay-ul Chaos interceptează acțiunile | Lipsește `addLocatorHandler`. În Inspector, cu pașii lenți, pop-up-ul apare aproape sigur. |
| 3 | Pe fill: `waiting for getByTestId('input-task')`, fără „resolved” | Test id greșit: corect este `input-task-name`. Pick locator îl confirmă. |
| 4 | Pe selectOption: așteaptă o opțiune care nu există | `'Scazuta'` nu este nici valoare, nici etichetă. Corect: `'low'` sau `{ label: 'Scăzută' }`. |

**📋 Cod 5.12** · 📄 `tests/s10/05-vanatoare-reparat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('utilizatorul salvează un task cu prioritate scăzută', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await page.getByTestId('input-task-name').fill('Găsește bug-urile');
  await page.getByTestId('select-task-priority').selectOption({ label: 'Scăzută' });
  await page.getByTestId('submit-task-btn').click();

  const ultimul = page.getByTestId('task-list').locator('.task-item').last();
  await expect(ultimul).toContainText('Găsește bug-urile');
  await expect(ultimul).toHaveAttribute('data-priority', 'low');
});
```

Greșelile apar pe rând: repari una, rulezi din nou și Inspectorul te duce la următoarea. Am adăugat și verificarea priorității: testul inițial avea în titlu „prioritate scăzută”, dar nu verifica nicăieri acest lucru.

### 5.8 💡 Știați că...?

::: tip 💡 Știați că…
- **`DEBUG=pw:api` afișează în terminal fiecare apel Playwright**, cu durata lui, fără să deschidă Inspectorul. Util pe un server fără interfață grafică. În PowerShell: `$env:DEBUG="pw:api"`.
- **`PWDEBUG=console` adaugă în DevTools-ul browserului un obiect `playwright`**, cu care testezi selectori direct în consolă: `playwright.$('...')`, `playwright.locator('...')`, `playwright.inspect('...')`.
- **Inspectorul și Codegen sunt aceeași unealtă.** Când testul este oprit, poți porni înregistrarea din Inspector, iar acțiunile tale devin cod pe care îl copiezi în test.
- **Trace Viewer este Inspectorul „după fapt”.** Pentru un test picat în CI, unde nu poți porni Inspectorul, deschizi trace-ul și vezi aceleași informații: pașii, DOM-ul, log-ul de actionability (Sesiunea 17).
:::

### 5.9 📖 Poveste Aplicată: „Camera VAR de la meciul de fotbal”

::: info 📖 Inspectorul este camera VAR a testelor tale.
În timpul meciului (rularea normală, headless), totul se întâmplă repede și vezi doar scorul final: verde sau roșu. Când apare o fază discutabilă, arbitrul cere **VAR**: oprește jocul (`page.pause()`), derulează cadru cu cadru (**Step over**), mărește imaginea pe piciorul jucătorului (**Pick locator**) și citește datele senzorilor (log-ul de actionability). Abia apoi ia decizia.

Dar nimeni nu lasă camera VAR să oprească meciul la fiecare minut. După analiză, pauza se scoate din cod: asta este **Inspector Hygiene Policy**.
:::

### 5.10 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Un test pică doar în CI, cu timeout la un click. Local trece. Cum îl depanezi? Ai folosi Inspectorul?”
:::

**Răspunsul tău de inginer:** *„Întâi folosesc ce am din CI: trace-ul testului picat (cu `trace: 'on-first-retry'` îl am la reîncercare) și captura de ecran. În trace văd pasul blocat și log-ul de actionability: dacă elementul nu a fost găsit, era dezactivat sau acoperit de altceva. Apoi încerc să reproduc local în condițiile din CI: headless, un singur worker, același browser, cu `--repeat-each` ca să prind instabilitatea. Inspectorul îl folosesc după ce pot reproduce problema: rulez cu `--debug` doar testul respectiv, pe proiectul respectiv, mă opresc înaintea pasului problematic și verific locatorul cu Pick locator. Nu adaug pauze sau timeout-uri mai mari ca soluție; repar cauza. Înainte de commit verific să nu fi rămas niciun `page.pause()` în cod.”*

### 5.11 🤖 Mentalitatea de Inginer în Era AI: depanarea delegată

::: warning 🛡️ QA vs. AI: „De ce pică testul meu?”
**Capcana:** E tentant să lipești în chat doar ultima linie a erorii și să aplici primul răspuns. Fără log-ul de actionability și fără HTML-ul real, AI-ul ghicește: propune un alt selector, un timeout mai mare sau `force`. Uneori ghicește bine, dar nu afli niciodată cauza.

**Cum gândește un inginer QA:** Strânge întâi dovezile: log-ul complet din Inspector sau din trace, fragmentul HTML al elementului (Pick locator, DevTools) și pasul exact. Abia apoi cere o analiză: *„Acesta este call log-ul și HTML-ul elementului. Explică ce verificare de actionability nu trece și de ce; nu propune force, waitForTimeout sau page.pause în codul final.”* Verifică apoi ipoteza în Inspector, nu doar în chat.

**Valoarea ta pe piață:** Echipele nu caută oameni care „știu să întrebe AI-ul”, ci oameni care știu **ce dovezi să aducă**. Un raport de bug cu log-ul de actionability atașat se rezolvă în minute, nu în zile.
:::

### 5.12 Exerciții Practice

**Exercițiul 1 – Depanare după titlu.** Depanează doar testul „selectOption acceptă valoare, etichetă sau index”, doar pe Firefox, și oprește-te la fiecare `selectOption`.

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 5.13** · 📄 `Terminal`

```bash
npx playwright test -g "selectOption acceptă" --project=firefox --debug
```

`-g` (sau `--grep`) filtrează după titlu, iar `--project` alege browserul. Apeși Step over până la fiecare `selectOption` și urmărești în browser cum se schimbă valoarea afișată.

**Exercițiul 2 – Editare live.** Cu un test oprit în Inspector, scrie în câmpul de locator un locator care evidențiază **toate** etichetele de prioritate din listă. Apoi unul care evidențiază doar eticheta task-ului 4.

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

**📋 Cod 5.14** · 📄 `✅ Locatori de scris în câmpul Inspectorului`

```ts
locator('.priority-badge')          // toate cele 5 etichete
getByTestId(/^priority-/)           // aceleași 5, după test id (expresie regulată)
getByTestId('priority-4')           // doar eticheta task-ului 4
```

`getByTestId` acceptă și o expresie regulată, utilă pentru id-uri cu sufix variabil. Asta pregătește Sesiunea 11.

**Exercițiul 3 – O regulă nouă de igienă.** Extinde scriptul `check-hygiene.mjs` cu o regulă care raportează un `test.only(` uitat. De ce este utilă, deși config-ul are deja `forbidOnly: !!process.env.CI`?

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 5.15** · 📄 `scripts/check-hygiene.mjs (regula nouă, în array-ul REGULI)`

```js
  { regex: /\b(test|describe)\.only\s*\(/, mesaj: 'test.only uitat' },
```

`forbidOnly` oprește rularea doar în CI, deci afli de problemă abia după push. Scriptul o prinde **înainte** de commit, pe calculatorul tău. Sunt două plase de siguranță diferite, pentru același tip de greșeală.

---

## Capitolul 6: Tema Sesiunii 10 & Platforma QualiAdept Cloud Evaluation

### 6.1 Tema pentru Acasă (Proiect Sesiunea 10)

#### 🎯 Obiectivul Temei

Scrii **de la zero, fără Codegen**, prima suită E2E completă pentru Task Tracker v1.1, într-un singur fișier: `tests/task-tracker-e2e.spec.ts`. Suita acoperă cele trei operații de bază ale aplicației (creare cu prioritate, finalizare cu checkbox, ștergere), este organizată cu `test.describe` și `test.beforeEach` și respectă regulile de cod curat ale echipei, inclusiv noua **Inspector Hygiene Policy**.

#### 🏢 Scenariul de Business

::: info 📝 Lead QA Architect-ul echipei îți scrie pe Slack
„Felicitări pentru setup-ul din S9! Echipa de produs tocmai a publicat **Task Tracker v1.1** pe `https://tasktracker.qualiadept.eu`: task-urile au acum o **prioritate** (select în formular) și un **checkbox de finalizare** pe fiecare rând. Vreau o suită de regresie scrisă de mână, nu înregistrată, pentru cele trei fluxuri critice: un utilizator creează un task urgent, îl marchează ca finalizat și șterge un task. Grupează testele într-un `describe`, pune setup-ul comun într-un `beforeEach` și tratează pop-up-ul promoțional fără click-uri forțate. Și te rog: fără `page.pause()` uitat în cod. Data trecută ne-a blocat pipeline-ul o oră.”
:::

**Notă pentru execuție:** Lucrezi local, în proiectul `task-tracker-e2e` din S9 (config-ul tău rămâne neschimbat), unde rulezi efectiv suita cu `npx playwright test`. Codul de pornire de mai jos este și în repository-ul sesiunii (**https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**), în `tests/tema/task-tracker-e2e.spec.ts`; în proiectul tău îl salvezi ca `tests/task-tracker-e2e.spec.ts`. Pe platformă, Workspace-ul Modulului 10 are un singur fișier, `task-tracker-e2e.spec.ts`, care pornește cu exact acest cod. Atenție: starter-ul conține intenționat o pauză de debug. Cerința 10 se verifică pe tot textul fișierului, inclusiv pe comentarii.

**📋 Cod 6.01** · 📄 `tests/tema/task-tracker-e2e.spec.ts`

```ts
// Modulul 10 – Primul tău test E2E scris manual (fără Codegen!)
// Completează TODO-urile în ordine. Cerințele sunt în Capitolul 6 al materialului.
import { test, expect } from '@playwright/test';

// TODO 2: grupează toate testele într-un test.describe cu un titlu descriptiv.

// TODO 3: adaugă un test.beforeEach care:
//   - înregistrează handler-ul pentru butonul close-promo-btn;
//   - navighează relativ la pagina principală.

test('test', async ({ page }) => {
  await page.goto('/');
  await page.pause(); // TODO 10: pauza de debug trebuie ștearsă înainte de Submit

  // TODO 4: verifică faptul că submit-task-btn pornește dezactivat.
  // TODO 5: completează input-task-name și alege prioritatea high din select-task-priority.
  // TODO 4 + 6: verifică butonul activ, salvează, apoi verifică lista și câmpul golit.
});

// TODO 7: un test pentru checkbox-task-1 (bifare și debifare, cu verificarea stării).
// TODO 8: un test pentru ștergerea task-ului 1 (delete-btn-1) și dispariția lui.
// TODO 9: minimum 3 teste, fiecare cu un titlu descriptiv (nu 'test').
```

#### 📋 Cerințe Tehnice (Acceptance Criteria pentru platforma de validare)

1. **Importul runner-ului:** `import { test, expect } from '@playwright/test';`
2. **Suita:** toate testele sunt grupate într-un `test.describe('<titlu descriptiv>', () => { ... })`.
3. **Setup-ul comun:** un `test.beforeEach(async ({ page }) => { ... })` care înregistrează `page.addLocatorHandler(...)` pentru butonul `page.getByTestId('close-promo-btn')` al pop-up-ului Chaos (direct sau printr-o variabilă) și navighează relativ cu `await page.goto('/')`.
4. **Starea butonului:** verifici cu asertări web-first că `submit-task-btn` este dezactivat înainte de completare (`toBeDisabled()`) și activ după completare (`toBeEnabled()`).
5. **Acțiunile formularului:** completezi `input-task-name` cu `fill(...)`, alegi prioritatea `high` din `select-task-priority` cu `selectOption(...)` și apeși `submit-task-btn` cu `click()`.
6. **Rezultatul creării:** verifici că lista conține task-ul nou, cu `await expect(page.getByTestId('task-list')).toContainText(...)`, și că input-ul s-a golit, cu `toHaveValue('')`.
7. **Finalizarea cu checkbox:** pe `checkbox-task-1` folosești `check()` urmat de `toBeChecked()`, apoi `uncheck()` urmat de `not.toBeChecked()`.
8. **Ștergerea:** dai click pe `delete-btn-1` și confirmi eliminarea, cu una dintre asertările `not.toBeAttached()`, `toBeHidden()`, `toHaveCount(4)` sau `not.toContainText(...)`.
9. **Organizarea:** suita are cel puțin 3 teste de forma `test('...', async ({ page }) => { ... })`, fiecare cu un titlu descriptiv de minimum 8 caractere (nu `'test'`).
10. **Clean Code & Inspector Hygiene (regulă strictă QA):** în fișier sunt interzise `page.pause()`, `page.waitForTimeout(...)`, opțiunea `{ force: true }`, adresele absolute în `page.goto(...)` și asertările de tipul `expect(await ...)`. Orice apariție, **inclusiv într-un comentariu**, duce la eșuarea validării automate.

#### 💡 Analogie QA Automation (De ce este vital pentru următoarele sesiuni)

- În **Sesiunea 11**, locatorii acestei suite devin subiectul principal: vom înlocui `.locator('.task-check')` și `.locator('.task-item')` cu `getByRole('checkbox', { name })` și `filter({ hasText })`.
- În **Sesiunea 12**, adăugăm asertările de stare avansate și dialogurile native ale browserului.
- În **Sesiunea 13**, cele trei scenarii devin metodele clasei `TaskTrackerPage`: `adaugaTask(nume, prioritate)`, `finalizeaza(id)`, `sterge(id)`. Testele tale vor rămâne aproape identice, doar mai scurte.
- În **Sesiunea 19**, exact această suită rulează în GitHub Actions la fiecare push. O pauză uitată ar bloca pipeline-ul.

#### Cum te Auto-Validezi (Predarea Temei)

**Pasul 1:** Rulează local suita pe toate proiectele din config și deschide raportul.

**📋 Cod 6.02** · 📄 `Terminal`

```bash
npx playwright test tests/task-tracker-e2e.spec.ts
npx playwright show-report
```

**Pasul 2:** Rulează scriptul de igienă pe fișierul tău. Dacă lucrezi în proiectul din S9, copiază întâi `scripts/check-hygiene.mjs` din repository-ul sesiunii și adaugă în `package.json` scriptul `"check:hygiene": "node scripts/check-hygiene.mjs"`.

**📋 Cod 6.03** · 📄 `Terminal`

```bash
npm run check:hygiene -- tests/task-tracker-e2e.spec.ts
```

**Pasul 3:** Accesează platforma `certify.qualiadept.eu` și autentifică-te cu contul tău de GitHub.

**Pasul 4:** În Tabloul de Bord, localizează **Modulul 10** și apasă **Deschide Workspace**.

**Pasul 5:** Copiază conținutul fișierului `tests/task-tracker-e2e.spec.ts` în editorul `task-tracker-e2e.spec.ts` și apasă **Submit**.

**Pasul 6 (Feedback):** La 100%, primești bannerul verde și se pregătește deblocarea Modulului 11. Dacă o verificare pică, citește mesajul criteriului, corectează local, rulează din nou testele și retrimite.

### 6.2 Provocarea Bonus (Nivel Mid): validare și priorități data-driven

Adaugă în același `describe` (bonusul nu este verificat de platformă):
- un test de validare: după ce scrii un text și golești câmpul cu `clear()`, mesajul `error-message` afișează „Numele task-ului nu poate fi gol!”, iar butonul este dezactivat;
- un `describe` imbricat „prioritățile” care generează câte un test pentru fiecare prioritate (`low`, `medium`, `high`), dintr-un array de obiecte, și verifică atributul `data-priority` și eticheta rândului nou.

### 6.3 🗝️ Cheile de Rezolvare (Soluții & Explicații)

**Regula de Aur:** nu citi soluția înainte de a te lupta cu propriul cod cel puțin 30 de minute!

**Soluție – fișierul temei:**

**📋 Cod 6.04** · 📄 `tests/task-tracker-e2e.spec.ts (soluție)`

```ts
import { test, expect } from '@playwright/test';                         // Cerința 1

test.describe('Task Tracker – fluxul complet scris manual (M10)', () => { // Cerința 2
  test.beforeEach(async ({ page }) => {                                   // Cerința 3
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('utilizatorul creează un task cu prioritate ridicată', async ({ page }) => { // Cerința 9
    const input = page.getByTestId('input-task-name');
    const salveaza = page.getByTestId('submit-task-btn');

    await expect(salveaza).toBeDisabled();                                // Cerința 4
    await input.fill('Testez prioritatea manual');                        // Cerința 5
    await page.getByTestId('select-task-priority').selectOption('high');  // Cerința 5
    await expect(salveaza).toBeEnabled();                                 // Cerința 4
    await salveaza.click();                                               // Cerința 5

    await expect(page.getByTestId('task-list')).toContainText('Testez prioritatea manual'); // Cerința 6
    await expect(input).toHaveValue('');                                  // Cerința 6
    await expect(page.getByTestId('task-list').locator('.task-item').last())
      .toHaveAttribute('data-priority', 'high');
  });

  test('utilizatorul bifează și debifează primul task', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-1');
    await bifa.check();                                                   // Cerința 7
    await expect(bifa).toBeChecked();
    await expect(page.locator('.task-title').first()).toHaveClass(/completed/);
    await bifa.uncheck();
    await expect(bifa).not.toBeChecked();
  });

  test('utilizatorul șterge primul task din listă', async ({ page }) => {
    await page.getByTestId('delete-btn-1').click();                       // Cerința 8
    await expect(page.getByTestId('delete-btn-1')).not.toBeAttached();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
  });
});
// Cerința 10: cod curat, fără pauze de debug, așteptări fixe, acțiuni forțate sau adrese absolute.
```

| Cerința | De ce este scrisă așa |
|---|---|
| 3 | `toHaveCount(5)` din `beforeEach` face ordinea rândurilor deterministă: nu acționăm până nu sosesc datele. |
| 4 | Verificarea stării **înainte și după** completare este cazul de test, nu doar o precauție. |
| 6 | `toHaveValue('')` confirmă resetarea formularului; asertarea pe `data-priority` confirmă că prioritatea a ajuns pe rând. |
| 7 | `check()` și `uncheck()` exprimă intenția și sunt idempotente (4.3). |
| 8 | `not.toBeAttached()` confirmă eliminarea din DOM, iar `toHaveCount(4)` confirmă efectul asupra listei. |
| 10 | Comentariul final nu conține niciunul dintre cuvintele interzise, deci trece regula aplicată pe tot textul. |

**Soluție – Provocarea Bonus:**

**📋 Cod 6.05** · 📄 `tests/task-tracker-e2e.spec.ts (bonus, în același describe)`

```ts
  test('golirea câmpului afișează eroarea și blochează salvarea', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Text temporar');
    await input.clear();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });

  test.describe('prioritățile', () => {
    const prioritati = [
      { valoare: 'low', eticheta: 'Scăzută' },
      { valoare: 'medium', eticheta: 'Medie' },
      { valoare: 'high', eticheta: 'Ridicată' },
    ];

    for (const { valoare, eticheta } of prioritati) {
      test(`un task nou cu prioritatea ${eticheta} este afișat corect`, async ({ page }) => {
        await page.getByTestId('input-task-name').fill(`Task ${eticheta}`);
        await page.getByTestId('select-task-priority').selectOption(valoare);
        await page.getByTestId('submit-task-btn').click();

        const randNou = page.getByTestId('task-list').locator('.task-item').last();
        await expect(randNou).toContainText(`Task ${eticheta}`);
        await expect(randNou).toHaveAttribute('data-priority', valoare);
        await expect(randNou.locator('.priority-badge')).toHaveText(eticheta);
      });
    }
  });
```

Testele generate în buclă moștenesc `beforeEach`-ul describe-ului părinte (handler, navigare, 5 rânduri), deci rămân complet izolate. Cu 3 proiecte de browser, bonusul adaugă 4 × 3 = 12 execuții.

---

## Capitolul 7: Workbook – Primele teste scrise manual

Exercițiile sunt progresive. Fiecare are rezolvarea completă imediat după enunț; încearcă-l singur înainte să o citești. Exercițiile 1, 2, 5, 6 și 7 rulează pe Task Tracker v1.1, iar 3 și 4 pe aplicațiile publice de antrenament.

### 📍 Exercițiul 1: Traducătorul de cazuri de test

Echipa de testare manuală ți-a trimis trei cazuri de test în format Given / When / Then. Automatizează-le într-un singur `describe`.

| ID | Caz de test |
|---|---|
| TC-101 | **Given** aplicația este încărcată, **When** aleg prioritatea „Scăzută” și salvez task-ul „Citesc documentația”, **Then** rândul nou are eticheta „Scăzută”, iar selectul revine la „Medie”. |
| TC-102 | **Given** task-ul 2 este nefinalizat, **When** îl bifez, **Then** titlul lui este tăiat, iar celelalte task-uri rămân nefinalizate. |
| TC-103 | **Given** am scris un nume, **When** golesc câmpul, **Then** apare mesajul de eroare și nu pot salva. |

**🗝️ Rezolvare – Exercițiul 1** *(încearcă singur înainte să citești)*

**📋 Cod 7.01** · 📄 `tests/s10/07-ex1-cazuri-de-test.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Cazurile de test TC-101…TC-103', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('TC-101: prioritatea Scăzută apare pe rândul nou', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    await page.getByTestId('input-task-name').fill('Citesc documentația');
    await select.selectOption({ label: 'Scăzută' });
    await page.getByTestId('submit-task-btn').click();

    const ultimul = page.getByTestId('task-list').locator('.task-item').last();
    await expect(ultimul.locator('.priority-badge')).toHaveText('Scăzută');
    await expect(select).toHaveValue('medium');
  });

  test('TC-102: bifarea finalizează doar task-ul ales', async ({ page }) => {
    await page.getByTestId('checkbox-task-2').check();
    await expect(page.locator('.task-title').nth(1)).toHaveCSS('text-decoration-line', 'line-through');
    await expect(page.locator('.task-title.completed')).toHaveCount(1);
  });

  test('TC-103: câmpul golit nu permite salvarea', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Ceva');
    await input.clear();
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
  });
});
```

Prefixul cu ID-ul cazului de test în titlu face legătura directă cu instrumentul de test management (Jira, TestRail): din raport știi imediat ce caz a picat.

### 📍 Exercițiul 2: Detectivul de acțiuni greșite

Fiecare linie de mai jos folosește acțiunea greșită sau o folosește greșit. Explică problema și scrie varianta corectă.

**📋 Cod 7.02** · 📄 `❌ Șase linii de corectat`

```ts
await page.getByTestId('checkbox-task-1').click();                    // vreau task-ul finalizat
await page.getByTestId('select-task-priority').fill('high');
await page.getByTestId('select-task-priority').selectOption('Mare');
await page.getByTestId('input-task-name').pressSequentially('Un task foarte lung de 80 de caractere ...');
await page.getByTestId('submit-task-btn').click({ force: true });     // butonul „nu vrea”
expect(await page.getByTestId('checkbox-task-1').isChecked()).toBe(true);
```

**🗝️ Rezolvare – Exercițiul 2** *(încearcă singur înainte să citești)*

| # | Problema | Varianta corectă |
|---|---|---|
| 1 | `click()` comută: dacă task-ul era finalizat, îl redeschide | `check()` |
| 2 | `fill()` nu funcționează pe un `<select>` | `selectOption('high')` |
| 3 | „Mare” nu este nici valoare, nici etichetă: așteaptă până la timeout | `selectOption({ label: 'Ridicată' })` |
| 4 | `pressSequentially` fără motiv: lent, aplicația nu are nevoie de taste | `fill('...')` |
| 5 | Butonul e dezactivat pentru că lipsește textul; `force` ascunde cauza | Completezi câmpul, apoi `click()` |
| 6 | Valoare citită o singură dată, fără reîncercare | `await expect(...).toBeChecked()` |

**📋 Cod 7.03** · 📄 `✅ Cele șase linii, corectate`

```ts
await page.getByTestId('checkbox-task-1').check();
await page.getByTestId('select-task-priority').selectOption('high');
await page.getByTestId('select-task-priority').selectOption({ label: 'Ridicată' });
await page.getByTestId('input-task-name').fill('Un task foarte lung de 80 de caractere ...');
await page.getByTestId('submit-task-btn').click();   // după ce câmpul a fost completat
await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
```

### 📍 Exercițiul 3: Editarea în TodoMVC (dblclick, fill, Enter, Escape)

În TodoMVC, dublu-click pe un element deschide un câmp de editare (rolul `textbox`, numele „Edit”). Enter salvează modificarea, iar Escape o anulează. Scrie două teste care verifică ambele comportamente.

**🗝️ Rezolvare – Exercițiul 3** *(încearcă singur înainte să citești)*

**📋 Cod 7.04** · 📄 `tests/s10/07-ex3-todomvc-editare.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://demo.playwright.dev/todomvc/' });

test.describe('TodoMVC – editarea unui element', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    const input = page.getByPlaceholder('What needs to be done?');
    await input.fill('Text inițial');
    await input.press('Enter');
  });

  test('Enter salvează textul editat', async ({ page }) => {
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Text editat');
    await editor.press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText(['Text editat']);
  });

  test('Escape anulează editarea', async ({ page }) => {
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Nu trebuie salvat');
    await editor.press('Escape');
    await expect(page.getByTestId('todo-title')).toHaveText(['Text inițial']);
  });
});
```

### 📍 Exercițiul 4: Un checkout complet pe SauceDemo

Automatizează fluxul complet de cumpărare: login, adaugi rucsacul în coș, deschizi coșul, pornești checkout-ul, completezi formularul, continui și finalizezi comanda. Verifică adresa paginii după fiecare navigare și mesajul final.

**🗝️ Rezolvare – Exercițiul 4** *(încearcă singur înainte să citești)*

**📋 Cod 7.05** · 📄 `tests/s10/07-ex4-saucedemo-checkout.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'https://www.saucedemo.com', testIdAttribute: 'data-test' });

test('utilizatorul cumpără rucsacul de la început până la final', async ({ page }) => {
  await test.step('Login', async () => {
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('password').press('Enter');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  await test.step('Adaug produsul și deschid coșul', async () => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/cart\.html/);
  });

  await test.step('Completez datele de livrare', async () => {
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.getByTestId('firstName').fill('Ana');
    await page.getByTestId('lastName').fill('Popescu');
    await page.getByTestId('postalCode').fill('010101');
    await page.getByTestId('continue').click();
    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });

  await test.step('Finalizez comanda', async () => {
    await page.getByTestId('finish').click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
  });
});
```

Login-ul folosește aici `press('Enter')` în câmpul parolă, ca un utilizator real. Testul conține doar acțiunile din această sesiune: `goto`, `fill`, `press`, `click` și asertări web-first.

### 📍 Exercițiul 5: Inspectorul ca martor

Testul de mai jos pică. Fără să-l modifici înainte, rulează-l cu `--debug`, folosește Pick locator și log-ul ca să găsești **două** greșeli, apoi repară-l.

**📋 Cod 7.06** · 📄 `tests/debug-lab/07-ex5-martor.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('task-ul urgent apare cu eticheta corectă', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await page.getByTestId('input-task-name').fill('Martorul Inspector');
  await page.getByTestId('select-task-priority').selectOption('high');
  await page.getByTestId('submit-task-btn').click();
  const ultimul = page.getByTestId('task-list').locator('.task-item').last();
  await expect(ultimul.locator('.priority-badge')).toHaveText('Mare');
  await page.getByTestId('checkbox-task-6').check();
});
```

**🗝️ Rezolvare – Exercițiul 5** *(încearcă singur înainte să citești)*

1. **Eticheta așteptată este greșită.** Asertarea pică după 5 secunde cu `Expected: "Mare"`, `Received: "Ridicată"`. Cu Pick locator pe etichetă vezi textul real.
2. **Id-ul checkbox-ului nu există.** Task-urile noi primesc id-ul din `Date.now()`, nu 6. Log-ul arată `waiting for getByTestId('checkbox-task-6')`, fără să găsească elementul. Checkbox-ul se caută în rândul nou.

**📋 Cod 7.07** · 📄 `tests/s10/07-ex5-martor-reparat.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('task-ul urgent apare cu eticheta corectă', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  await page.getByTestId('input-task-name').fill('Martorul Inspector');
  await page.getByTestId('select-task-priority').selectOption('high');
  await page.getByTestId('submit-task-btn').click();

  const ultimul = page.getByTestId('task-list').locator('.task-item').last();
  await expect(ultimul).toContainText('Martorul Inspector');
  await expect(ultimul.locator('.priority-badge')).toHaveText('Ridicată');
  await ultimul.locator('.task-check').check();
  await expect(ultimul.locator('.task-check')).toBeChecked();
});
```

Am adăugat și `toHaveCount(5)` înainte de acțiuni: fără el, pe o rețea lentă, `last()` poate indica un rând inițial.

### 📍 Exercițiul 6: Stări multiple dintr-un set de date

Pornind de la array-ul `[true, false, true, false, true]`, setează starea checkbox-urilor task-urilor 1–5 cu `setChecked`, apoi verifică într-o singură asertare clasele tuturor celor 5 titluri.

**🗝️ Rezolvare – Exercițiul 6** *(încearcă singur înainte să citești)*

**📋 Cod 7.08** · 📄 `tests/s10/07-ex6-stari-multiple.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('starea fiecărui task urmează setul de date', async ({ page }) => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

  const stari = [true, false, true, false, true];
  for (const [i, finalizat] of stari.entries()) {
    await page.getByTestId(`checkbox-task-${i + 1}`).setChecked(finalizat);
  }

  await expect(page.locator('.task-title')).toHaveClass(
    stari.map((finalizat) => (finalizat ? /completed/ : /^task-title$/)),
  );
  await expect(page.locator('.task-title.completed')).toHaveCount(3);
});
```

`toHaveClass` primește un array cu câte o așteptare pentru fiecare element, construit cu `map` (Sesiunea 3) din același set de date. Dacă se schimbă datele, asertarea se schimbă singură.

### 📍 Exercițiul 7: Marea Finală – Suita ta completă, scrisă de la zero

Construiește fișierul `tests/s10/07-mare-finala.spec.ts`, cu un `describe` principal „Task Tracker v1.1 – regresie S10” și trei `describe`-uri imbricate:
- **navigare:** titlul, versiunea aplicației, reload-ul care readuce cele 5 task-uri;
- **formular:** validarea, salvarea cu Enter, prioritatea aleasă și resetarea formularului;
- **listă:** finalizarea cu checkbox, sincronizarea cu click pe titlu, ștergerea.
Rulează suita pe toate cele 3 browsere, deschide raportul și verifică fișierul cu scriptul de igienă.

**🗝️ Rezolvare – Exercițiul 7** *(încearcă singur înainte să citești)*

**📋 Cod 7.09** · 📄 `tests/s10/07-mare-finala.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test.describe('Task Tracker v1.1 – regresie S10', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByTestId('close-promo-btn');
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test.describe('navigare', () => {
    test('pagina are titlul corect și rulează versiunea 1.1', async ({ page }) => {
      await expect(page).toHaveTitle('QA Task Tracker Pro');
      await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
    });

    test('reload-ul readuce cele 5 task-uri de pe server', async ({ page }) => {
      await page.getByTestId('input-task-name').fill('Dispare la reload');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText('Dispare la reload');
      await page.reload();
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    });
  });

  test.describe('formular', () => {
    test('câmpul golit afișează eroarea', async ({ page }) => {
      const input = page.getByTestId('input-task-name');
      await input.fill('x');
      await input.clear();
      await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
      await expect(page.getByTestId('submit-task-btn')).toBeDisabled();
    });

    test('Enter salvează task-ul cu prioritatea aleasă', async ({ page }) => {
      const select = page.getByTestId('select-task-priority');
      await page.getByTestId('input-task-name').fill('Salvat cu Enter');
      await select.selectOption('low');
      await page.getByTestId('input-task-name').press('Enter');

      const ultimul = page.getByTestId('task-list').locator('.task-item').last();
      await expect(ultimul).toContainText('Salvat cu Enter');
      await expect(ultimul).toHaveAttribute('data-priority', 'low');
      await expect(select).toHaveValue('medium');
      await expect(page.getByTestId('input-task-name')).toHaveValue('');
    });
  });

  test.describe('listă', () => {
    test('checkbox-ul finalizează și redeschide un task', async ({ page }) => {
      const bifa = page.getByTestId('checkbox-task-3');
      await bifa.check();
      await expect(page.locator('.task-title').nth(2)).toHaveClass(/completed/);
      await bifa.uncheck();
      await expect(page.locator('.task-title').nth(2)).not.toHaveClass(/completed/);
    });

    test('click-ul pe titlu bifează checkbox-ul', async ({ page }) => {
      await page.locator('.task-title').first().click();
      await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
    });

    test('ștergerea elimină rândul din DOM', async ({ page }) => {
      await page.getByTestId('delete-btn-5').click();
      await expect(page.getByTestId('delete-btn-5')).not.toBeAttached();
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
    });
  });
});
```

**📋 Cod 7.10** · 📄 `Terminal`

```bash
npx playwright test tests/s10/07-mare-finala.spec.ts
npx playwright show-report
npm run check:hygiene -- tests/s10/07-mare-finala.spec.ts
```

**📋 Cod 7.11** · 📄 `Rezultatul așteptat`

```text
Running 21 tests using 4 workers
  21 passed (18.4s)
✅ 1 fișiere verificate, nicio problemă.
```

7 teste × 3 browsere = **21 de execuții**. Numărul de workers și durata depind de calculator și de rețea. În raportul HTML, ierarhia `describe` apare ca un arbore: `Task Tracker v1.1 – regresie S10 › listă › ștergerea elimină rândul din DOM`.

---

## Capitolul 8: Laborator E2E – Suite Playwright gata de rulat

### Obiective de învățare

::: info 🎯 Obiective de învățare
La finalul acestui capitol, vei fi capabil să:
- Clonezi și rulezi repository-ul sesiunii, cu toate exemplele și suitele de laborator.
- Citești un config cu 8 proiecte, dintre care două rulează doar la cerere (`default: false`).
- Rulezi Suita A (Task Tracker v1.1) pe trei browsere și Suitele B și C pe aplicații publice.
- Interpretezi rezultatele, numărul de execuții și cele mai frecvente erori.
- Extinzi suitele cu teste noi, scrise manual.
:::

### 8.1 Ce conține laboratorul

Laboratorul este publicat ca repository GitHub public: **https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git**. Același conținut este în `S10 - Laborator E2E.zip`.

**📋 Cod 8.01** · 📄 `Structura repository-ului`

```text
qualiadept-s10-navigare-actiuni/
├── package.json                  # scripturi npm și dependențe
├── playwright.config.ts          # 8 proiecte (vezi 8.2)
├── README.md
├── scripts/
│   └── check-hygiene.mjs         # Inspector Hygiene Policy (5.5)
├── task-tracker/                 # copia locală a aplicației v1.1 (opțională)
│   ├── index.html
│   ├── style.css
│   └── app.js
└── tests/
    ├── helpers/chaos.ts          # handler-ul pentru pop-up-ul Chaos (din S9)
    ├── s10/                      # exemplele și rezolvările din capitolele 1–7
    ├── task-tracker/             # Suita A – 5 fișiere
    ├── todomvc/                  # Suita B
    ├── saucedemo/                # Suita C
    ├── debug-lab/                # teste pentru Inspector, cu greșeli intenționate
    └── tema/                     # starter-ul temei (Modulul 10)
```

![Figura 8.1 – Proiectele din config și aplicațiile pe care rulează](/images/sessions/premium/session-10/10_laborator_structura.png)

*Figura 8.1 – Proiectele din config și aplicațiile pe care rulează*

### 8.2 Pornirea laboratorului pas cu pas

**📋 Cod 8.02** · 📄 `Terminal`

```bash
git clone https://github.com/gdatcu/qualiadept-s10-navigare-actiuni.git
cd qualiadept-s10-navigare-actiuni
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
      name: 's10-exemple',
      testDir: './tests/s10',
      use: { ...devices['Desktop Chrome'], ...TASK_TRACKER },
    },
    // Suita B – TodoMVC (baseURL cu cale: atenție la / final)
    {
      name: 'todomvc',
      testDir: './tests/todomvc',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://demo.playwright.dev/todomvc/' },
    },
    // Suita C – SauceDemo, care folosește atributul data-test
    {
      name: 'saucedemo',
      testDir: './tests/saucedemo',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://www.saucedemo.com', testIdAttribute: 'data-test' },
    },
    // Rulează doar la cerere (default: false): teste pentru Inspector și starter-ul temei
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

  // Doar în varianta locală (BASE_URL=http://localhost:3000) pornim copia din ./task-tracker
  webServer: RULARE_LOCALA
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
```

Opțiunea de proiect `default: false` (apărută în Playwright 1.64) păstrează proiectul în config, dar nu îl rulează la un simplu `npx playwright test`. Îl pornești explicit, cu `--project=debug-lab`. Așa, testele cu greșeli intenționate și starter-ul temei nu îți „înroșesc” rularea zilnică.

**📋 Cod 8.04** · 📄 `package.json`

```json
{
  "name": "qualiadept-s10-navigare-actiuni",
  "version": "1.0.0",
  "private": true,
  "description": "QualiAdept QA Automation Bootcamp – Sesiunea 10: Navigare și acțiuni de bază",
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

| Script | Ce rulează |
|---|---|
| `npm test` | Toate proiectele implicite: Suita A × 3 browsere, exemplele, TodoMVC, SauceDemo |
| `npm run test:tracker` | Doar Suita A, pe cele 3 browsere |
| `npm run test:exemple` | Exemplele din capitolele 1–7 |
| `npm run test:tema` | Starter-ul temei (după ce ai rezolvat TODO-urile) |
| `npm run debug:lab` | Testele pentru Inspector, cu `--debug` |
| `npm run check:hygiene` | Verificarea Inspector Hygiene Policy pe `tests/` |

**📋 Cod 8.05** · 📄 `tests/helpers/chaos.ts`

```ts
import type { Page } from '@playwright/test';

// Pop-up-ul Chaos (S6) apare la 2-6 secunde după încărcare și acoperă pagina.
// Handler-ul îl închide automat, oricând ar apărea, înaintea oricărei acțiuni sau asertări.
export const inchidePromoAutomat = async (page: Page): Promise<void> => {
  const promo = page.getByTestId('close-promo-btn');
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
};
```

### 8.3 Suita A – Task Tracker v1.1

| Fișier | Ce acoperă |
|---|---|
| `navigare.spec.ts` | `goto` relativ, status HTTP, parametri, `reload`, `toHaveURL`, `toHaveTitle` |
| `formular-actiuni.spec.ts` | `fill`, `clear`, `pressSequentially`, `press` (Enter, ControlOrMeta+A), `click({ trial })` |
| `crud-v11.spec.ts` | Creare cu prioritate (inclusiv cererea POST), finalizare cu checkbox, ștergere, ciclul complet |
| `check-select.spec.ts` | `check`, `uncheck`, `setChecked` din date, `selectOption` în toate formele |
| `chaos-handler.spec.ts` | Fluxul rezistă pop-up-ului în orice moment; ce acțiuni blochează overlay-ul |

#### A1. Navigare

**📋 Cod 8.06** · 📄 `tests/task-tracker/navigare.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – navigare', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
  });

  test('pagina principală se deschide relativ la baseURL', async ({ page, baseURL }) => {
    const raspuns = await page.goto('/');
    expect(raspuns?.status()).toBe(200);
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page).toHaveTitle('QA Task Tracker Pro');
    await expect(page.locator('body')).toHaveAttribute('data-app-version', '1.1');
  });

  test('parametrii din adresă nu schimbă conținutul', async ({ page }) => {
    await page.goto('/?utm_source=laborator');
    await expect(page).toHaveURL(/utm_source=laborator/);
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('reload-ul readuce lista de pe server', async ({ page }) => {
    await page.goto('/');
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await expect(randuri).toHaveCount(5);
    await page.getByTestId('input-task-name').fill('Temporar');
    await page.getByTestId('submit-task-btn').click();
    await expect(randuri).toHaveCount(6);

    await page.reload();
    await expect(randuri).toHaveCount(5);
    await expect(randuri.first()).toContainText('delectus aut autem');
  });
});
```

#### A2. Acțiunile din formular

**📋 Cod 8.07** · 📄 `tests/task-tracker/formular-actiuni.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – acțiunile din formular', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('fill activează butonul, clear îl dezactivează din nou', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    const salveaza = page.getByTestId('submit-task-btn');
    await expect(salveaza).toBeDisabled();
    await input.fill('Text');
    await expect(salveaza).toBeEnabled();
    await input.clear();
    await expect(salveaza).toBeDisabled();
    await expect(page.getByTestId('error-message')).toHaveText('Numele task-ului nu poate fi gol!');
  });

  test('pressSequentially produce același rezultat ca un om care tastează', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.pressSequentially('Tastat', { delay: 50 });
    await expect(input).toHaveValue('Tastat');
    await expect(page.getByTestId('submit-task-btn')).toBeEnabled();
  });

  test('Enter salvează, iar câmpul se golește', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('Salvat din tastatură');
    await input.press('Enter');
    await expect(page.getByTestId('task-list')).toContainText('Salvat din tastatură');
    await expect(input).toHaveValue('');
  });

  test('selectarea întregului text și Delete golesc câmpul', async ({ page }) => {
    const input = page.getByTestId('input-task-name');
    await input.fill('De șters');
    await input.press('ControlOrMeta+a');
    await input.press('Delete');
    await expect(input).toBeEmpty();
    await expect(page.getByTestId('error-message')).toBeVisible();
  });

  test('click cu trial verifică butonul fără să trimită formularul', async ({ page }) => {
    await page.getByTestId('input-task-name').fill('Doar verific');
    await page.getByTestId('submit-task-btn').click({ trial: true });
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });
});
```

#### A3. CRUD pe versiunea 1.1

Primul test verifică și cererea de rețea, ca în laboratorul S9 (A3): `waitForResponse` pornește **înainte** de click, iar `postDataJSON()` arată că aplicația trimite și prioritatea. Nu modificăm rețeaua (asta e tema Sesiunii 16), doar o observăm.

**📋 Cod 8.08** · 📄 `tests/task-tracker/crud-v11.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – CRUD v1.1', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('task-ul nou trimite prioritatea către API', { tag: '@smoke' }, async ({ page }) => {
    const raspunsPromis = page.waitForResponse(
      (raspuns) => raspuns.url().includes('/todos') && raspuns.request().method() === 'POST',
    );
    await page.getByTestId('input-task-name').fill('Task cu prioritate');
    await page.getByTestId('select-task-priority').selectOption('high');
    await page.getByTestId('submit-task-btn').click();

    const raspuns = await raspunsPromis;
    expect(raspuns.status()).toBe(201);
    expect(raspuns.request().postDataJSON()).toMatchObject({
      title: 'Task cu prioritate',
      completed: false,
      priority: 'high',
    });
    const ultimul = page.getByTestId('task-list').locator('.task-item').last();
    await expect(ultimul).toHaveAttribute('data-priority', 'high');
  });

  test('checkbox-ul finalizează task-ul', async ({ page }) => {
    await page.getByTestId('checkbox-task-1').check();
    await expect(page.getByTestId('checkbox-task-1')).toBeChecked();
    await expect(page.locator('.task-title').first()).toHaveClass(/completed/);
  });

  test('ștergerea elimină rândul', async ({ page }) => {
    await page.getByTestId('delete-btn-3').click();
    await expect(page.getByTestId('delete-btn-3')).not.toBeAttached();
    await expect(page.getByTestId('task-list')).not.toContainText('fugiat veniam minus');
  });

  test('ciclul complet: creez, finalizez, șterg', async ({ page }) => {
    const randuri = page.getByTestId('task-list').locator('.task-item');
    await page.getByTestId('input-task-name').fill('Ciclu de viață');
    await page.getByTestId('submit-task-btn').click();
    await expect(randuri).toHaveCount(6);

    const randNou = randuri.last();
    await randNou.locator('.task-check').check();
    await expect(randNou.locator('.task-title')).toHaveClass(/completed/);
    await randNou.getByRole('button', { name: 'Șterge' }).click();
    await expect(randuri).toHaveCount(5);
  });
});
```

#### A4. Checkbox și select din date

**📋 Cod 8.09** · 📄 `tests/task-tracker/check-select.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – checkbox și select', () => {
  test.beforeEach(async ({ page }) => {
    await inchidePromoAutomat(page);
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
  });

  test('setChecked aplică o configurație întreagă', async ({ page }) => {
    const stari = [false, true, true, false, true];
    for (const [i, stare] of stari.entries()) {
      await page.getByTestId(`checkbox-task-${i + 1}`).setChecked(stare);
    }
    for (const [i, stare] of stari.entries()) {
      await expect(page.getByTestId(`checkbox-task-${i + 1}`)).toBeChecked({ checked: stare });
    }
    await expect(page.locator('.task-title.completed')).toHaveCount(3);
  });

  test('check() este idempotent, click() comută', async ({ page }) => {
    const bifa = page.getByTestId('checkbox-task-4');
    await bifa.check();
    await bifa.check();
    await expect(bifa).toBeChecked();
    await bifa.click();
    await expect(bifa).not.toBeChecked();
  });

  test('selectOption acceptă toate formele', async ({ page }) => {
    const select = page.getByTestId('select-task-priority');
    const forme = [
      { optiune: 'low', asteptat: 'low' },
      { optiune: 'Ridicată', asteptat: 'high' },
      { optiune: { value: 'medium' }, asteptat: 'medium' },
      { optiune: { label: 'Scăzută' }, asteptat: 'low' },
      { optiune: { index: 2 }, asteptat: 'high' },
    ];
    for (const { optiune, asteptat } of forme) {
      await select.selectOption(optiune);
      await expect(select).toHaveValue(asteptat);
    }
  });

  test('selectOption întoarce valoarea selectată', async ({ page }) => {
    const valori = await page.getByTestId('select-task-priority').selectOption({ label: 'Medie' });
    expect(valori).toEqual(['medium']);
  });
});
```

#### A5. Pop-up-ul Chaos, în orice moment

`page.clock` ne lasă să alegem **când** apare pop-up-ul. Generăm același test pentru trei momente; fluxul trebuie să reușească în toate. Ultimul test arată ce acțiuni blochează overlay-ul, folosind tabelul de actionability din 3.1.

**📋 Cod 8.10** · 📄 `tests/task-tracker/chaos-handler.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.describe('Task Tracker – pop-up-ul Chaos', () => {
  for (const moment of [2_000, 4_000, 6_000]) {
    test(`fluxul reușește și când timpul avansează ${moment} ms`, async ({ page }) => {
      await page.clock.install();
      await inchidePromoAutomat(page);
      await page.goto('/');
      await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);

      await page.clock.fastForward(moment);
      await page.getByTestId('input-task-name').fill(`Rezist la ${moment} ms`);
      await page.getByTestId('select-task-priority').selectOption('high');
      await page.getByTestId('submit-task-btn').click();
      await expect(page.getByTestId('task-list')).toContainText(`Rezist la ${moment} ms`);
    });
  }

  test('fără handler, fill și selectOption merg, dar click-ul este blocat', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(5);
    await page.clock.fastForward(6_000);
    await expect(page.getByTestId('promo-overlay')).toBeVisible();

    await page.getByTestId('input-task-name').fill('Sub overlay');          // nu verifică „primește evenimente”
    await page.getByTestId('select-task-priority').selectOption('low');     // nici selectOption
    await expect(page.getByTestId('submit-task-btn').click({ timeout: 2_000 })).rejects.toThrow();

    await page.getByTestId('close-promo-btn').click();
    await page.getByTestId('submit-task-btn').click();
    await expect(page.getByTestId('task-list')).toContainText('Sub overlay');
  });
});
```

### 8.4 Suita B – TodoMVC (aplicație publică)

**📋 Cod 8.11** · 📄 `tests/todomvc/actiuni.spec.ts`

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
});

test.describe('TodoMVC – editare', () => {
  test('dublu-click, fill și Enter salvează textul nou', async ({ page }) => {
    await adauga(page, ['Text vechi']);
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Text nou');
    await editor.press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText(['Text nou']);
  });

  test('Escape anulează editarea', async ({ page }) => {
    await adauga(page, ['Text vechi']);
    await page.getByTestId('todo-item').dblclick();
    const editor = page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
    await editor.fill('Nu se salvează');
    await editor.press('Escape');
    await expect(page.getByTestId('todo-title')).toHaveText(['Text vechi']);
  });
});

test.describe('TodoMVC – finalizare', () => {
  test.beforeEach(async ({ page }) => {
    await adauga(page, ['Unu', 'Doi', 'Trei']);
  });

  test('Mark all as complete bifează și debifează tot', async ({ page }) => {
    const toate = page.getByLabel('Mark all as complete');
    await toate.check();
    await expect(page.getByTestId('todo-item')).toHaveClass(['completed', 'completed', 'completed']);
    await toate.uncheck();
    await expect(page.getByTestId('todo-item')).toHaveClass(['', '', '']);
  });

  test('Clear completed elimină doar elementele finalizate', async ({ page }) => {
    await page.getByTestId('todo-item').nth(1).getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByTestId('todo-title')).toHaveText(['Unu', 'Trei']);
  });

  test('filtrele și butonul Înapoi', async ({ page }) => {
    await page.getByTestId('todo-item').first().getByRole('checkbox').check();
    await page.getByRole('link', { name: 'All' }).click();
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.getByTestId('todo-title')).toHaveText(['Unu']);

    await page.goBack();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
  });
});
```

### 8.5 Suita C – SauceDemo (aplicație publică)

**📋 Cod 8.12** · 📄 `tests/saucedemo/actiuni.spec.ts`

```ts
import { test, expect, type Page } from '@playwright/test';

// SauceDemo folosește atributul data-test (vezi testIdAttribute în config)
const login = async (page: Page, utilizator: string): Promise<void> => {
  await page.goto('/');
  await page.getByTestId('username').fill(utilizator);
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('password').press('Enter');
};

test.describe('SauceDemo – autentificare', () => {
  test('login cu Enter duce la lista de produse', async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('utilizatorul blocat primește un mesaj de eroare', async ({ page }) => {
    await login(page, 'locked_out_user');
    await expect(page.getByTestId('error')).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });
});

test.describe('SauceDemo – produse și coș', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('sortarea după preț crescător', async ({ page }) => {
    await page.getByTestId('product-sort-container').selectOption('lohi');
    await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');
  });

  test('adăugarea și eliminarea din coș actualizează insigna', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).not.toBeAttached();
  });

  test('din coș, butonul Înapoi revine la produse', async ({ page }) => {
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/cart\.html/);
    await page.goBack();
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
```

::: warning ⚠️ Site-urile publice se pot schimba
TodoMVC și SauceDemo sunt întreținute de alte echipe și se pot schimba fără anunț: texte, prețuri, atribute. De aceea Suitele B și C nu intră în CI-ul echipei; rulează doar ca antrenament. Dacă un test pică, deschide întâi site-ul în browser și verifică elementul cu Pick locator.
:::

### 8.6 Rularea și interpretarea rezultatelor

**📋 Cod 8.13** · 📄 `Terminal`

```bash
npm test                                   # proiectele implicite
npm run test:tracker                       # doar Suita A, 3 browsere
npx playwright test --project=todomvc --headed
npx playwright test --grep @smoke          # doar testele marcate @smoke
npm run debug:lab                          # Inspector pe testele din debug-lab
npm run report
```

| Proiect / grup | Teste | Execuții | Observații |
|---|---|---|---|
| Suita A (task-tracker-*) | 21 | 63 | 3 browsere; include rezolvarea L1 |
| s10-exemple | 84 | 84 | Chromium; exemplele și rezolvările din capitolele 1–7 |
| todomvc | 6 | 6 | Chromium; include rezolvarea L3 |
| saucedemo | 5 | 5 | Chromium |
| **Total `npm test`** | | **158** | |
| debug-lab (la cerere) | 4 | – | Conține greșeli intenționate (5.7, 7.5) |

În repository, fișierele exemplelor conțin deja și rezolvările exercițiilor de fixare. Testele marcate cu `test.fail()` (rezolvările 3.5 și 4.3) apar în raport ca trecute: au picat exact cum ne așteptam. Numărul de workers și durata depind de calculator.

| Eroare | Cauza și soluția |
|---|---|
| `Executable doesn't exist…` | Lipsesc browserele versiunii instalate: `npx playwright install`. |
| Testele cu `select-task-priority` sau `checkbox-task-*` expiră | Rulezi pe Task Tracker v1.0 (de exemplu copia locală din S9). Verifică Exemplul 1.2 și variabila `BASE_URL`. |
| `net::ERR_CONNECTION_REFUSED` pe `localhost:3000` | `BASE_URL` indică varianta locală, dar serverul nu a pornit. Verifică folderul `task-tracker/` și blocul `webServer`. |
| TodoMVC: aplicația nu se încarcă | `goto('/')` în loc de `goto('./')` sau `baseURL` fără `/` final (2.1). |
| SauceDemo: `waiting for getByTestId('username')` | Lipsește `testIdAttribute: 'data-test'` din proiect sau din `test.use`. |
| `intercepts pointer events` | Lipsește handler-ul pentru pop-up-ul Chaos (3.6). |
| Testul stă pe loc în `--debug` | E normal: cu `--debug` testul nu are timeout. Citește log-ul acțiunii curente (5.3). |

### 8.7 💡 Știați că...?

::: tip 💡 Știați că…
- **`npx playwright test --project="*"`** rulează toate proiectele, inclusiv cele cu `default: false`. Pe acest repository, asta înseamnă și testele cu greșeli intenționate, deci nu îl folosi pentru rularea zilnică.
- **Același fișier poate rula pe mai multe proiecte, cu setări diferite.** Fișierele din `tests/task-tracker/` nu știu pe ce browser rulează; config-ul decide.
- **`test.use()` dintr-un fișier are prioritate față de proiect.** De aceea exemplele din `tests/s10/` pot rula pe TodoMVC și SauceDemo, deși proiectul `s10-exemple` are `baseURL`-ul Task Tracker.
- **Copia locală din `task-tracker/` este identică cu cea publicată.** O folosești când nu ai internet sau când vrei să schimbi aplicația, de exemplu ca să repari bug-ul CSS din 3.5 și să vezi testul marcat cu `test.fail()` raportat ca eșec neașteptat.
:::

### 8.8 📖 Poveste Aplicată: „Sala de antrenament”

::: info 📖 Laboratorul este sala de forță, nu meciul oficial.
Task Tracker este terenul echipei: îl cunoști, l-ai construit, aici se joacă meciurile (tema, CI-ul din S19). TodoMVC și SauceDemo sunt aparatele din sală: te antrenezi pe ele cu aceleași mișcări (`fill`, `check`, `selectOption`, `goBack`), dar sala se poate renova oricând și nu primești puncte pentru ea. `debug-lab` este sparring-ul cu greșeli intenționate, iar Inspectorul este antrenorul care te oprește după fiecare mișcare și îți arată ce ai făcut greșit.
:::

### 8.9 🧠 Challenge de Interviu (Întrebare Tehnică)

::: info 📝 Intervievatorul
„Proiectul vostru testează trei aplicații, fiecare cu alt URL și alt atribut de test. Cum organizezi config-ul și testele?”
:::

**Răspunsul tău de inginer:** *„Un singur `playwright.config.ts`, cu câte un proiect pentru fiecare combinație de aplicație și browser. Fiecare proiect are propriul `testDir`, `baseURL` și, dacă e nevoie, `testIdAttribute`. Setările comune (trace, screenshot, timeout-uri) le pun în `use` la nivel global. Testele rămân independente de mediu: navighează relativ și folosesc `getByTestId`, iar config-ul decide restul. Proiectele care nu trebuie să ruleze implicit (de exemplu experimente sau teste de debugging) le marchez cu `default: false`. URL-urile vin din variabile de mediu cu valori implicite, ca același cod să ruleze pe local, staging și în CI.”*

### 8.10 🤖 Mentalitatea de Inginer în Era AI: suite generate pe site-uri publice

::: warning 🛡️ QA vs. AI: „Scrie-mi 50 de teste pentru SauceDemo”
**Capcana:** SauceDemo apare în mii de tutoriale, deci un AI îți generează imediat zeci de teste. O parte folosesc selectori vechi (`#user-name`, clase CSS schimbate între timp) sau texte care nu mai există. Testele arată credibil, dar pică la prima rulare sau, mai rău, trec fără să verifice nimic.

**Cum gândește un inginer QA:** Tratează codul generat ca pe o ciornă: îl rulează, verifică fiecare locator cu Pick locator pe site-ul actual și se asigură că fiecare test are o asertare de business. Îi dă AI-ului contextul real: *„SauceDemo folosește atributul data-test; config-ul are testIdAttribute: 'data-test'. Folosește getByTestId și asertări web-first.”*

**Valoarea ta pe piață:** Pe un site public, oricine poate genera teste. Diferența o face cine le poate demonstra că rulează **astăzi** și că pică atunci când trebuie.
:::

### 8.11 Exerciții de fixare pentru laborator

::: tip ✍️ Exercițiu L1 – Un test nou în Suita A
În `crud-v11.spec.ts`, adaugă testul „un task finalizat poate fi șters”: bifezi task-ul 2, verifici clasa `completed`, apoi îl ștergi și verifici că lista are 4 rânduri.
:::

**🗝️ Rezolvare L1** *(încearcă singur înainte să citești)*

**📋 Cod 8.14** · 📄 `tests/task-tracker/crud-v11.spec.ts (test nou, în același describe)`

```ts
  test('un task finalizat poate fi șters', async ({ page }) => {
    await page.getByTestId('checkbox-task-2').check();
    await expect(page.locator('.task-title').nth(1)).toHaveClass(/completed/);
    await page.getByTestId('delete-btn-2').click();
    await expect(page.getByTestId('delete-btn-2')).not.toBeAttached();
    await expect(page.getByTestId('task-list').locator('.task-item')).toHaveCount(4);
  });
```

::: tip ✍️ Exercițiu L2 – Un proiect mobil doar pentru navigare
Adaugă în config proiectul `task-tracker-mobil`, cu profilul `devices['Pixel 7']`, care rulează doar fișierul `navigare.spec.ts` din Suita A.
:::

**🗝️ Rezolvare L2** *(încearcă singur înainte să citești)*

**📋 Cod 8.15** · 📄 `playwright.config.ts (proiect nou, în array-ul projects)`

```ts
    {
      name: 'task-tracker-mobil',
      testDir: './tests/task-tracker',
      testMatch: 'navigare.spec.ts',
      use: { ...devices['Pixel 7'], ...TASK_TRACKER },
    },
```

**📋 Cod 8.16** · 📄 `Terminal`

```bash
npx playwright test --project=task-tracker-mobil
```

`testMatch` restrânge fișierele proiectului. Rulează 3 teste, pe un viewport de telefon cu motorul Chromium.

::: tip ✍️ Exercițiu L3 – Contorul din TodoMVC
În Suita B, scrie un test care adaugă trei elemente, bifează unul și verifică faptul că `todo-count` afișează „2 items left”.
:::

**🗝️ Rezolvare L3** *(încearcă singur înainte să citești)*

**📋 Cod 8.17** · 📄 `tests/todomvc/actiuni.spec.ts (test nou, în describe-ul „TodoMVC – finalizare”)`

```ts
  test('contorul scade după bifare', async ({ page }) => {
    await expect(page.getByTestId('todo-count')).toContainText('3 items left');
    await page.getByTestId('todo-item').first().getByRole('checkbox').check();
    await expect(page.getByTestId('todo-count')).toContainText('2 items left');
  });
```

::: tip ✍️ Exercițiu L4 – Suita A pe copia locală
Rulează Suita A pe copia locală a aplicației, pe portul 3000, doar pe Chromium. Ce face config-ul diferit și cum verifici pe ce mediu ai rulat?
:::

**🗝️ Rezolvare L4** *(încearcă singur înainte să citești)*

**📋 Cod 8.18** · 📄 `PowerShell (Windows)`

```bash
$env:BASE_URL="http://localhost:3000"; npx playwright test --project=task-tracker-chromium
Remove-Item Env:BASE_URL
```

**📋 Cod 8.19** · 📄 `bash (macOS / Linux / Git Bash)`

```bash
BASE_URL=http://localhost:3000 npx playwright test --project=task-tracker-chromium
```

Variabila face ca `RULARE_LOCALA` să fie `true`, deci config-ul activează `webServer`: Playwright pornește `npx serve task-tracker -l 3000`, așteaptă să răspundă și abia apoi rulează testele. Primul test din `navigare.spec.ts` compară adresa cu fixture-ul `baseURL`, deci trece pe ambele medii; în raportul HTML, la detaliile testului, vezi adresa `http://localhost:3000/`.

::: tip ✍️ Exercițiu L5 – Igiena înaintea fiecărei rulări
Fă în așa fel încât `npm test` să ruleze automat scriptul de igienă înainte de teste și să se oprească dacă găsește o problemă.
:::

**🗝️ Rezolvare L5** *(încearcă singur înainte să citești)*

**📋 Cod 8.20** · 📄 `package.json (fragment scripts)`

```json
"pretest": "npm run check:hygiene",
"test": "playwright test",
```

npm rulează automat scriptul `pre<nume>` înaintea scriptului `<nume>`. Dacă `check-hygiene.mjs` se termină cu exit code 1, `npm test` se oprește înainte de Playwright. Scriptul ignoră implicit `tests/debug-lab/` și `tests/tema/`, care conțin intenționat greșeli. Atenție: `pretest` rulează doar pentru `npm test`, nu și pentru `npx playwright test`.
