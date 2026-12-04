# Sesiunea 10: Selene, Page Object Model și Framework-ul Final (Allure + GitHub Actions)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-10.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-10-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
  <a href="/downloads/python-for-testing/QA_Python_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Framework-ul Final (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce problemă rezolvă Selene peste Selenium WebDriver și de ce sintaxa „fluentă” face testele mai stabile și mai ușor de citit;
- scrii teste de interfață cu `browser.element(...)`, `browser.all(...)`, `should(...)`, `be.*` și `have.*`, fără niciun `time.sleep()`;
- compari, linie cu linie, același test scris în Selenium „pur” și în Selene și alegi instrumentul potrivit pentru proiect;
- construiești framework-ul final al cursului după arhitectura **Page Object Model**: configurare, pagini, componente reutilizabile, fixture-uri și teste;
- generezi rapoarte **Allure** cu pași, metadate, capturi de ecran și HTML-ul paginii atașate automat la eșec;
- rulezi întreaga suită (unit, API, UI) automat în **GitHub Actions**, în Chrome fără interfață grafică (headless), cu rezultatele și raportul păstrate ca artefacte;
- recunoști riscurile de securitate ale unui pipeline CI/CD și știi cum îl protejezi;
- publici pe GitHub un proiect de portofoliu pe care îl poți arăta la un interviu.
:::

> 💡 Știai că? Toate exemplele din această sesiune au fost verificate. Codul Python „pur” a fost rulat, iar rezultatele din comentariile `# → ...` sunt exact cele afișate. Codul de Selene, Selenium și Allure nu poate rula fără un browser real, așa că l-am verificat în două feluri: (1) fiecare nume de funcție și de condiție a fost confruntat cu documentația oficială a versiunilor din decembrie 2026, iar (2) întregul framework a fost rulat peste un simulator al aplicației OrangeHRM care folosește **exact selectorii verificați în aplicația reală**. Pe simulator, toate cele 26 de teste au trecut, iar cele 5 defecte introduse intenționat au fost prinse toate.

---

## Capitolul 1: De ce Selene? De la Selenium la Selenide și Selene 🧪

::: info 🧠 Perspectivă
În Sesiunile 8 și 9 am construit teste de interfață cu Selenium WebDriver: am ales selectori CSS și XPath, am învățat de ce `time.sleep()` este o capcană și am scris așteptări explicite cu `WebDriverWait` și `expected_conditions`. Testele funcționau, dar fiecare pas avea nevoie de câteva rânduri de „schelă”: găsește elementul, așteaptă-l, verifică-l, apoi acționează. Într-o suită cu sute de teste, schela aceasta devine principalul cod de întreținut. Selene pornește de la o întrebare simplă: *ce-ar fi dacă fiecare acțiune și fiecare verificare ar aștepta singură, implicit, exact cât trebuie?* Iar dacă vii din Masterclass QA Manual, vei recunoaște imediat ideea: un test bun descrie **comportamentul utilizatorului**, nu mecanica browserului.
:::


### 1.1 Problema: testele UI care pică „din senin”

Orice tester de automatizare a trăit scenariul acesta: testul trece de zece ori pe laptop, apoi pică o dată în CI, apoi trece din nou fără ca nimeni să fi schimbat ceva. Un astfel de test se numește **flaky** (instabil). Cele mai multe teste instabile de interfață au aceeași cauză: **o problemă de sincronizare** între test și pagină.

Pagina OrangeHRM pe care o testăm este o aplicație modernă: după ce apeși „Login”, browserul trimite o cerere la server, așteaptă răspunsul, apoi construiește dinamic Dashboard-ul. Între click și apariția titlului „Dashboard” trec câteva sute de milisecunde, uneori câteva secunde. Dacă testul caută titlul prea devreme, nu îl găsește. Dacă îl găsește, dar textul încă nu a fost completat, citește un șir gol. Dacă îl găsește, iar framework-ul JavaScript re-desenează pagina, elementul vechi dispare și Selenium aruncă `StaleElementReferenceException`.

Selenium îți oferă toate uneltele ca să rezolvi aceste situații, dar te lasă să le aplici **manual, la fiecare pas**. Exact aici intervine Selene.

### 1.2 O familie de unelte cu o istorie neobișnuită

![Fig. 1 — Familia Selenium: de la JavaScriptTestRunner la Selene](/images/sessions/python-for-testing/py_s10/fig01_selenium_family_timeline.png)
<span class="image-caption">**Fig. 1** — Familia Selenium: de la JavaScriptTestRunner la Selene:</span>

- **2004, ThoughtWorks, Chicago**: Jason Huggins scrie un mic instrument JavaScript, „JavaScriptTestRunner”, ca să testeze automat o aplicație internă de pontaj și decontări, scrisă, culmea, în Python (Plone). Instrumentul devine **Selenium Core**.
- **WebDriver (Simon Stewart)**: o abordare diferită, care controlează browserul „din afară”, prin driverul nativ al fiecărui browser. În 2011, cele două proiecte se unesc în **Selenium 2**.
- **Selenium 4 (2021)**: comunicarea cu browserul urmează standardul **W3C WebDriver**, pe care l-am studiat în Sesiunea 8. Începând cu Selenium 4.6 (sfârșitul lui 2022), **Selenium Manager** descarcă automat driverul potrivit pentru browserul instalat.
- **Selenide (Java)**: o bibliotecă peste Selenium, creată în jurul anilor 2011–2012 de Andrei Solntsev, cu sloganul „concise UI tests”: teste concise, cu așteptări automate.
- **Selene (Python)**: „portul” lui Selenide în Python, dezvoltat de Iakiv Kramarenko (cunoscut în comunitate ca *yashaka*). Versiunea pe care o folosim este **2.0.0rc10**, publicată în mai 2026.

![Foto 1 — Cristale de seleniu: negru sticlos și roșu amorf](/images/sessions/python-for-testing/photos/py_s10_selenium_element.jpg)
<span class="image-caption">**Foto 1** — Cristale de seleniu: negru sticlos (stânga) și roșu amorf (dreapta). Elementul chimic cu numărul 34 a dat numele celui mai folosit instrument de automatizare web din lume. Sursa: W. Oelen, Wikimedia Commons, licență CC BY-SA 3.0.</span>

> 💡 Știai că? Numele „Selenium” a pornit de la o glumă. Pe piața instrumentelor de testare domina pe atunci compania **Mercury Interactive**. Conform poveștii spuse chiar de oamenii din proiect, Jason Huggins a observat într-un e-mail că seleniul este folosit ca antidot în intoxicațiile cu mercur, iar numele a rămas. Mercury a fost cumpărată de HP în 2006; Selenium a devenit standardul industriei.

![Foto 2 — Mercur lichid turnat într-o cutie Petri](/images/sessions/python-for-testing/photos/py_s10_mercury.jpg)
<span class="image-caption">**Foto 2** — Mercur lichid turnat într-o cutie Petri. „Mercurul” cu care glumea Jason Huggins era o companie de software, nu metalul. Sursa: Bionerd, Wikimedia Commons, licență CC BY 3.0.</span>

### 1.3 Ce aduce Selene peste Selenium

Selene nu înlocuiește Selenium. Îl folosește pe dedesubt: fiecare click din Selene ajunge, în final, la un click Selenium, iar driverul WebDriver controlează browserul exact ca în Sesiunile 8 și 9.

![Fig. 2 — Unde stă Selene în arhitectura unui test](/images/sessions/python-for-testing/py_s10/fig02_selene_architecture.png)
<span class="image-caption">**Fig. 2** — Unde stă Selene în arhitectura unui test:</span>

- **Testul tău (pytest)** descrie scenariul: „deschid login, completez, verific titlul”.
- **Selene** traduce fiecare pas într-o comandă Selenium și o **repetă automat** până reușește sau până expiră timpul configurat (`config.timeout`, implicit 4 secunde).
- **Selenium WebDriver** trimite comanda către driver prin protocolul W3C.
- **Driverul** (chromedriver, geckodriver, msedgedriver), descărcat automat de Selenium Manager, controlează browserul.
- **Pentru tester**: când un test pică, Selene îți spune exact *ce* aștepta și *cât* a așteptat, nu doar că un element „nu a fost găsit”.

Principalele avantaje, pe scurt:

| Ce face Selene | Cum ar arăta în Selenium „pur” | De ce contează pentru tester |
|---|---|---|
| Așteaptă implicit la fiecare acțiune și verificare | `WebDriverWait(...).until(EC...)` la fiecare pas | Mai puțin cod, mai puține teste instabile |
| Elemente „leneșe” (lazy), căutate abia când le folosești | Elementul este căutat imediat, la `find_element` | Poți defini elementele în Page Object înainte să existe pagina |
| Recaută elementul la fiecare încercare | `StaleElementReferenceException` după re-desenare | Teste stabile pe aplicații React, Vue, Angular |
| Condiții lizibile: `be.visible`, `have.exact_text(...)` | Funcții `EC.*` și `assert` separate | Testul se citește ca o specificație |
| Mesaje de eroare detaliate, cu captură de ecran | Excepții generice | Diagnostic mai rapid în CI |
| Gestionarea automată a browserului | Creezi și închizi manual driverul | Configurare minimă |

### 1.4 Instalarea și versiunile

Selene 2 este, oficial, încă o versiune „release candidate” (`rc`), deși comunitatea o folosește de ani buni în producție. De aceea, pip nu o instalează implicit: ai nevoie de opțiunea `--pre` sau de versiunea exactă.

```bash
python -m venv .venv
.venv\Scripts\activate             # Windows (macOS/Linux: source .venv/bin/activate)
pip install "selene==2.0.0rc10" "allure-pytest==2.16.2" pytest
pip show selene selenium           # verifici ce versiuni s-au instalat
```

| Componentă | Versiunea folosită în curs | Observație |
|---|---|---|
| Python | 3.10 sau mai nou (recomandat 3.12) | Selene 2.0.0rc10 suportă Python 3.10–3.14 |
| Selene | 2.0.0rc10 (mai 2026) | Versiune *pre-release*: fixeaz-o exact în `requirements.txt` |
| Selenium | 4.43 sau mai nou, dar sub 5 | Selene rc10 a reparat compatibilitatea cu Selenium 4.40+ |
| allure-pytest | 2.16.2 (septembrie 2026) | Integrarea Allure cu pytest |
| Browser | Chrome, Firefox sau Edge | Driverul este descărcat automat de Selenium Manager |

::: tip 💡 Analogia QualiAdept: „Cutia de viteze automată”
Selenium este ca o mașină cu schimbător manual: poți face absolut orice, dar trebuie să apeși ambreiajul și să schimbi treapta la fiecare semafor. Un șofer experimentat o face fără să se gândească; un începător o calează exact în intersecție. Selene este cutia de viteze automată: motorul și roțile sunt aceleași (Selenium și WebDriver), dar schimbarea treptelor, adică așteptarea, se face singură, la momentul potrivit. Te poți concentra pe drum, adică pe scenariul de test. Iar dacă ai nevoie de control fin, poți oricând trece pe „manual” prin `browser.driver`.
:::


#### 🕵️ Ochiul de Tester: o dependență *pre-release* în proiect

Un tester atent observă imediat litera `rc` din versiune. „Release candidate” înseamnă că API-ul poate încă suferi mici schimbări între versiuni. Concluzia practică nu este „nu folosi Selene”, ci **fixează exact versiunea** (`selene==2.0.0rc10`, nu `selene>=2.0.0rc1`). Altfel, o actualizare automată făcută într-o luni dimineață poate schimba comportamentul suitei fără ca nimeni să fi modificat codul testelor. Același principiu îl vei vedea aplicat, în Capitolul 6, acțiunilor GitHub.

![Foto 3 — Sala principală la Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_audience.jpg)
<span class="image-caption">**Foto 3** — Sala principală la Selenium Conference 2013. Comunitatea Selenium se întâlnește anual la SeConf, unde se discută exact temele acestei sesiuni: Page Objects, teste instabile, rulare în CI. Sursa: Zeljko.filipin, Wikimedia Commons, licență CC BY-SA 3.0.</span>

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul test de interfață care ți-a picat „fără motiv”, la tine sau într-un proiect pe care l-ai urmărit. Era o problemă de sincronizare (elementul nu apăruse încă), de selector (elementul se schimbase) sau un defect real al aplicației? Cum ai fi putut afla diferența **din raportul testului**, fără să-l rulezi din nou?

## Capitolul 2: Selene în Practică: Browser, Elemente și Condiții 🎯

::: info 🧠 Perspectivă
În Sesiunea 4 am învățat că un obiect are stare și comportament, iar în Sesiunile 5 și 6 am văzut cum pytest transformă aserțiunile simple în rapoarte clare. Selene aplică aceleași idei browserului: `browser` este un obiect cu configurare și comportament, fiecare element este un obiect „leneș”, iar fiecare verificare este o **condiție** care se repetă până devine adevărată. Odată ce înțelegi aceste trei piese, poți citi orice test Selene.
:::


### 2.1 Primul test: autentificarea în OrangeHRM

Aplicația noastră de antrenament este demo-ul public OrangeHRM (versiunea 5.9.1 la momentul verificării), cu utilizatorul `Admin` și parola `admin123`, afișate chiar pe pagina de login. Iată întregul scenariu de autentificare:

```python
from selene import browser, be, have

browser.config.base_url = "https://opensource-demo.orangehrmlive.com"
browser.config.timeout = 6

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").should(be.visible).type("Admin")
browser.element("[name=password]").type("admin123").press_enter()
browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("Dashboard"))
print("Autentificare reușită")   # → Autentificare reușită
```

Citește codul cu voce tare și vei observa că sună aproape ca un caz de test din Jira: *deschid pagina de login; câmpul username este vizibil, scriu „Admin”; în câmpul password scriu „admin123” și apăs Enter; titlul trebuie să fie exact „Dashboard”*. Nu există niciun `sleep`, niciun `WebDriverWait`, nicio creare manuală de driver. Primul `browser.open(...)` pornește automat Chrome.

Selectorii nu sunt aleși la întâmplare. I-am verificat direct în aplicație, cu DevTools, exact ca în Sesiunea 7:

| Element | Selector | Ce conține |
|---|---|---|
| Câmpul utilizator | `[name=username]` | `<input name="username">` |
| Câmpul parolă | `[name=password]` | `<input name="password" type="password">` |
| Butonul Login | `button[type=submit]` | textul „Login” |
| Mesajul de eroare | `.oxd-alert-content-text` | „Invalid credentials” |
| Erorile de câmp | `.oxd-input-field-error-message` | „Required” |
| Titlul modulului | `h6.oxd-topbar-header-breadcrumb-module` | „Dashboard”, „PIM”, „Admin”, ... |
| Elementele meniului | `.oxd-main-menu-item` | „Admin”, „PIM”, „Leave”, ... |

### 2.2 Elementele sunt „leneșe”

Când scrii `browser.element("[name=username]")`, Selene **nu caută încă nimic** în pagină. Creează doar o „rețetă” pentru găsirea elementului. Căutarea reală are loc abia când îi ceri ceva elementului: un click, un text, o verificare. Și, foarte important, căutarea se face **din nou la fiecare încercare**.

```python
from selene import browser, have

header = browser.element("h6.oxd-topbar-header-breadcrumb-module")   # încă nu caută nimic

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").type("Admin")
browser.element("[name=password]").type("admin123")
browser.element("button[type=submit]").click()

header.should(have.exact_text("Dashboard"))   # abia acum caută titlul, cu răbdare
print("Titlul a apărut")   # → Titlul a apărut
```

Am definit variabila `header` **înainte** să existe pagina de Dashboard și chiar înainte să deschidem browserul. În Selenium „pur”, `driver.find_element(...)` ar fi aruncat imediat `NoSuchElementException`. Exact această proprietate face posibil Page Object Model-ul din Capitolul 4: putem declara toate elementele unei pagini în constructor, fără să ne pese când se încarcă pagina.

### 2.3 Așteptarea inteligentă: cum funcționează `should`

![Fig. 3 — Așteptarea automată din Selene, pas cu pas](/images/sessions/python-for-testing/py_s10/fig03_auto_wait_timeline.png)
<span class="image-caption">**Fig. 3** — Așteptarea automată din Selene, pas cu pas:</span>

- **Momentul 0**: testul apasă „Login”; pagina începe să se schimbe.
- **Încercările**: Selene caută titlul și verifică textul în mod repetat, la intervale scurte. Dacă elementul lipsește sau textul nu este încă „Dashboard”, nu se oprește: așteaptă puțin și reîncearcă.
- **Succes**: prima încercare în care condiția este adevărată încheie așteptarea. Testul merge mai departe **imediat**, fără să piardă timp.
- **Eșec**: dacă după `config.timeout` secunde condiția tot nu este îndeplinită, Selene aruncă o eroare `TimeoutException` care descrie elementul, condiția și ultima stare văzută, apoi salvează o captură de ecran și sursa paginii.
- **Comparație**: `time.sleep(5)` așteaptă **mereu** 5 secunde, chiar dacă pagina era gata după 0,3 secunde, și tot poate pica dacă pagina are nevoie de 6.

Poți modifica timpul de așteptare la trei niveluri:

```python
from selene import browser, have

browser.config.timeout = 4                        # global: pentru toate așteptările

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").type("Admin")
browser.element("[name=password]").type("admin123").press_enter()

header = browser.element("h6.oxd-topbar-header-breadcrumb-module")
header.with_(timeout=10).should(have.exact_text("Dashboard"))   # doar pentru această verificare
print("Gata")   # → Gata
```

> 💡 Știai că? `with_(timeout=...)` nu modifică elementul original, ci creează o **copie** cu altă configurare. Este același principiu al obiectelor imutabile pe care l-am întâlnit la string-uri în Sesiunea 1: o operație întoarce un obiect nou, iar originalul rămâne neschimbat.

### 2.4 Condițiile: `be` și `have`

![Fig. 4 — Anatomia unei verificări Selene](/images/sessions/python-for-testing/py_s10/fig04_selene_anatomy.png)
<span class="image-caption">**Fig. 4** — Anatomia unei verificări Selene:</span>

- **`browser.element(selector)`**: ce verificăm (un element leneș).
- **`.should(...)`**: cum verificăm: repetat, până la `timeout`.
- **`be.*`**: o stare a elementului („să fie vizibil”, „să fie activ”).
- **`have.*`**: o proprietate cu valoare („să aibă textul exact...”, „să aibă dimensiunea...”).
- **Lanțul**: `should` întoarce același element, deci poți continua cu o acțiune: `.should(be.visible).type("Admin")`.

Cele mai folosite condiții, toate verificate în codul sursă al Selene 2.0.0rc10:

| Condiție | Se aplică pe | Ce verifică |
|---|---|---|
| `be.visible` / `be.hidden` | element | elementul este (sau nu este) afișat |
| `be.enabled` / `be.disabled` | element | elementul poate primi interacțiune |
| `be.blank` | element | câmpul este gol (fără text și fără valoare) |
| `be.present_in_dom` | element | elementul există în DOM, chiar dacă e ascuns |
| `have.exact_text("...")` | element | textul este exact cel dat |
| `have.text("...")` | element | textul **conține** fragmentul dat |
| `have.value("...")` | element | valoarea unui câmp `<input>` |
| `have.attribute("href").value("...")` | element | valoarea unui atribut |
| `have.css_class("...")` | element | elementul are clasa CSS dată |
| `have.size(n)` | colecție | colecția are exact `n` elemente |
| `have.size_greater_than(n)` | colecție | are mai mult de `n` elemente |
| `have.exact_texts("a", "b")` | colecție | textele exacte, în ordine |
| `have.url_containing("...")` | browser | URL-ul curent conține fragmentul |
| `have.title("...")` | browser | titlul paginii (tab-ului) |

Negația se scrie cu `.not_`: `browser.element(".oxd-alert").should(be.visible.not_)`.

#### 🕵️ Ochiul de Tester: `have.text` vs. `have.exact_text`

`have.text("Dash")` trece și pentru „Dashboard”, și pentru „Dashboard (vechi)”, și pentru „Dash”. Este o verificare de **conținere**, la fel ca operatorul `in` din Python. Pentru titluri, mesaje de eroare sau etichete, folosește `have.exact_text`. O aserțiune prea permisivă este un test care nu poate pica, iar un test care nu poate pica nu testează nimic. Am văzut asta în Sesiunea 5, la mutation testing: o aserțiune slabă lasă „mutanții” să supraviețuiască.

### 2.5 Colecții: `browser.all`

Multe verificări privesc **liste** de elemente: rândurile unui tabel, opțiunile unui meniu, mesajele de eroare. Pentru ele folosim `browser.all(selector)`, care întoarce o colecție, la fel de leneșă ca elementele.

```python
from selene import browser, be, have

menu = browser.all(".oxd-main-menu-item")
menu.should(have.size_greater_than(5))
menu.element_by(have.exact_text("PIM")).click()

browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("PIM"))
browser.all(".oxd-table-card").first.should(be.visible)
print("Lista de angajați este afișată")   # → Lista de angajați este afișată
```

![Fig. 5 — Filtrarea unei colecții cu element_by](/images/sessions/python-for-testing/py_s10/fig05_collection_filter.png)
<span class="image-caption">**Fig. 5** — Filtrarea unei colecții cu element_by:</span>

- **`browser.all(".oxd-main-menu-item")`**: toate cele 12 module din meniul lateral.
- **`.element_by(have.exact_text("PIM"))`**: primul element din colecție care îndeplinește condiția.
- **Avantajul față de XPath**: în loc de un singur selector lung, de tipul `//a[contains(@class,'oxd-main-menu-item')][normalize-space()='PIM']`, scrii doi pași simpli. Dacă testul pică, mesajul îți spune exact care pas nu a reușit: „nu există colecția” sau „există colecția, dar niciun element nu are textul PIM”.
- **`.first`**: primul element, util pentru „tabelul are măcar un rând”.

### 2.6 Configurarea browserului

Toate setările stau într-un singur obiect, `browser.config`. În framework-ul final le vom citi din variabile de mediu, ca să putem rula aceleași teste local, cu fereastră, și în CI, fără fereastră.

```python
from selene import browser
from selenium import webdriver

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")           # fără fereastră, ca în CI
options.add_argument("--window-size=1440,900")

browser.config.driver_options = options
browser.config.base_url = "https://opensource-demo.orangehrmlive.com"
browser.config.timeout = 8
browser.config.save_screenshot_on_failure = True  # implicit: True
print(options.arguments)   # → ['--headless=new', '--window-size=1440,900']
```

| Opțiune `browser.config` | Implicit | La ce folosește |
|---|---|---|
| `base_url` | `""` | prefixul pentru `browser.open("/cale")` |
| `timeout` | 4 secunde | timpul maxim al fiecărei așteptări |
| `driver_options` | `None` | opțiunile Selenium: browser, headless, mărimea ferestrei |
| `driver_remote_url` | `None` | rulare pe Selenium Grid sau în cloud |
| `window_width`, `window_height` | `None` | dimensiunea ferestrei la `browser.open` |
| `save_screenshot_on_failure` | `True` | salvează captura de ecran la eșec |
| `save_page_source_on_failure` | `True` | salvează HTML-ul paginii la eșec |
| `reports_folder` | `~/.selene/screenshots/...` | unde se salvează capturile |
| `hold_driver_at_exit` | `False` | lasă browserul deschis după test (util la depanare) |

::: tip 💡 Analogia QualiAdept: „Ospătarul care nu te grăbește”
Un ospătar bun nu vine la masă la fiecare trei secunde ca să întrebe dacă ai ales, dar nici nu dispare o oră. Trece pe lângă masă din când în când și vine exact când închizi meniul. Dacă după o vreme rezonabilă tot nu te-ai hotărât, te întreabă politicos dacă ai nevoie de ajutor. `should()` este ospătarul acesta: verifică discret, la intervale scurte, reacționează în clipa în care ești gata, iar după `timeout` îți spune clar ce nu s-a întâmplat. `time.sleep(5)` este ospătarul care stă nemișcat lângă masă exact cinci secunde, indiferent dacă ai ales după una sau după zece.
:::


#### 🧪 Exercițiu de reflexie

În pagina PIM, tabelul se încarcă după ce apare titlul „PIM”. Scrie (pe hârtie sau în editor) două verificări: una care confirmă că tabelul are **cel puțin un rând** și una care confirmă că **niciun** mesaj de eroare (`.oxd-toast--error`) nu este afișat. Ce condiții `be`/`have` ai folosit? Ce s-ar întâmpla dacă ai verifica numărul exact de rânduri, într-un mediu demo în care alți utilizatori adaugă angajați în fiecare zi?

## Capitolul 3: Selenium vs. Selene: Același Test, Două Stiluri ⚖️

::: info 🧠 Perspectivă
O comparație corectă se face pe același scenariu, cu aceleași date și aceeași aplicație. În acest capitol scriem testul de autentificare din Capitolul 2 de două ori: o dată cu Selenium WebDriver „pur”, exact în stilul din Sesiunea 9, și o dată cu Selene. Scopul nu este să declarăm un câștigător, ci să vezi concret ce face fiecare unealtă în locul tău și ce îți lasă ție de făcut. Un tester bun alege instrumentul după context, nu după modă.
:::


### 3.1 Testul în Selenium „pur”

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE = "https://opensource-demo.orangehrmlive.com"

driver = webdriver.Chrome()                      # Selenium Manager descarcă singur chromedriver
wait = WebDriverWait(driver, 10)
try:
    driver.get(BASE + "/web/index.php/auth/login")
    wait.until(EC.visibility_of_element_located((By.NAME, "username"))).send_keys("Admin")
    driver.find_element(By.NAME, "password").send_keys("admin123")
    driver.find_element(By.CSS_SELECTOR, "button[type=submit]").click()
    wait.until(EC.url_contains("/dashboard"))
    header = wait.until(EC.visibility_of_element_located(
        (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")))
    assert header.text == "Dashboard", f"Titlu neașteptat: {header.text!r}"
finally:
    driver.quit()
```

Codul este corect și, pentru Selenium, chiar elegant. Observă însă câte decizii a trebuit să ia autorul: unde se așteaptă și unde nu (câmpul `password` nu are `wait`, pentru că „apare odată cu username”), ce condiție `EC` se potrivește fiecărui pas, cum se închide browserul și în caz de eroare (`try/finally`). Mai există și o capcană ascunsă: `header.text` este citit **o singură dată**, imediat ce elementul devine vizibil. Dacă aplicația afișează titlul gol și îl completează după 200 de milisecunde, aserțiunea pică, deși aplicația funcționează corect.

### 3.2 Același test în Selene

```python
from selene import browser, be, have

browser.config.base_url = "https://opensource-demo.orangehrmlive.com"

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").should(be.visible).type("Admin")
browser.element("[name=password]").type("admin123")
browser.element("button[type=submit]").click()
browser.should(have.url_containing("/dashboard"))
browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("Dashboard"))
print("Același scenariu, în stil Selene")   # → Același scenariu, în stil Selene
```

![Fig. 6 — Același scenariu, în cele două stiluri](/images/sessions/python-for-testing/py_s10/fig06_selenium_vs_selene.png)
<span class="image-caption">**Fig. 6** — Același scenariu, în cele două stiluri:</span>

- **Linii de cod**: aproximativ jumătate, pentru exact aceeași acoperire. Graficul numără rândurile efective din cele două exemple de mai sus, fără importuri și rânduri goale.
- **Așteptări explicite**: în Selenium, 3 apeluri `wait.until(...)` scrise de mână; în Selene, niciunul scris de mână, dar **fiecare** pas așteaptă implicit.
- **Capcana textului citit o singură dată** dispare: `have.exact_text` reverifică textul până la `timeout`.
- **Închiderea browserului** este gestionată automat (la ieșirea din proces) sau de fixture-ul din Capitolul 4.

### 3.3 Dicționarul de traducere Selenium → Selene

| Selenium WebDriver | Selene | Observație |
|---|---|---|
| `driver = webdriver.Chrome()` | automat, la primul `browser.open()` | sau `browser.config.driver_options = ...` |
| `driver.get(BASE + "/login")` | `browser.open("/login")` | cu `config.base_url` |
| `driver.find_element(By.CSS_SELECTOR, "x")` | `browser.element("x")` | leneș; XPath detectat automat |
| `driver.find_elements(...)` | `browser.all("x")` | colecție leneșă |
| `WebDriverWait(driver, 10).until(EC.visibility_of_element_located(...))` | `.should(be.visible)` | implicit la fiecare acțiune |
| `element.send_keys("text")` | `.type("text")` / `.set_value("text")` | `set_value` golește întâi câmpul |
| `element.text == "x"` | `.should(have.exact_text("x"))` | cu reîncercare |
| `EC.url_contains("x")` | `browser.should(have.url_containing("x"))` | |
| `len(driver.find_elements(...)) == 3` | `browser.all("x").should(have.size(3))` | |
| `driver.quit()` | `browser.quit()` | sau automat |
| obiectul `driver` | `browser.driver` | pentru orice API Selenium |

### 3.4 Mesajele de eroare: unde câștigi cel mai mult timp

Când o verificare eșuează, Selene raportează **ce element**, **ce condiție**, **cât a așteptat** și **ce a găsit de fapt**, apoi salvează captura de ecran și sursa paginii. Un mesaj tipic arată aproximativ așa (formatul exact diferă puțin între versiuni):

```text
selene.core.exceptions.TimeoutException: Message:

Timed out after 4s, while waiting for:
browser.element(('css selector', '.oxd-alert-content-text')).has exact text 'Invalid login'

Reason: ConditionMismatch: actual text: Invalid credentials
Screenshot: file:///home/runner/.selene/screenshots/1733313123456/1733313123456.png
PageSource: file:///home/runner/.selene/screenshots/1733313123456/1733313123456.html
```

Doar din aceste rânduri știi că pagina a afișat un mesaj de eroare, dar **alt** mesaj decât cel așteptat. Nu e o problemă de sincronizare, ci fie un defect, fie o cerință schimbată. Comparativ, Selenium „pur” ar fi raportat un `AssertionError` sau un `TimeoutException` fără context, iar tu ar fi trebuit să rulezi testul din nou, cu ochii pe ecran.

### 3.5 Când rămâi totuși la Selenium

Selene nu este alegerea potrivită pentru orice proiect. Câteva situații în care merită să rămâi la Selenium „pur” sau să le combini:

- **Echipe poliglote**: dacă restul companiei scrie teste în Java sau C#, unele echipe preferă același API Selenium în toate limbajele, ca să împartă cunoștințele.
- **Control fin al protocolului**: interceptarea rețelei prin BiDi, profilarea performanței, comenzi specifice unui browser. Le poți folosi oricând prin `browser.driver`, fără să renunți la Selene.
- **Dependențe stricte**: unele organizații nu acceptă biblioteci *pre-release* în proiecte reglementate. Atunci un strat propriu, subțire, peste Selenium (cu o funcție `wait_until`, ca în Provocarea 1 din Capitolul 7) este un compromis bun.

```python
from selene import browser

driver = browser.driver                  # obiectul Selenium WebDriver de sub Selene
png = driver.get_screenshot_as_png()     # orice metodă Selenium rămâne disponibilă
print(png[:4] == b"\x89PNG")             # → True
```

::: tip 💡 Analogia QualiAdept: „Rețeta bunicii și robotul de bucătărie”
Rețeta bunicii (Selenium) îți spune fiecare gest: „bați albușurile până fac vârfuri, adaugi zahărul treptat, verifici consistența cu degetul”. Robotul de bucătărie (Selene) are un program „bezea”: pornește, verifică singur consistența și se oprește la momentul potrivit. Ingredientele și chimia sunt aceleași. Un cofetar bun știe să folosească robotul în 95% din zile, dar își amintește rețeta când robotul nu are programul de care are nevoie.
:::


#### 🕵️ Ochiul de Tester: verifică întotdeauna efectul, nu doar acțiunea

Ambele variante verifică două lucruri după click: **URL-ul** (`/dashboard`) și **titlul** („Dashboard”). Un singur indicator nu ajunge. URL-ul se poate schimba înainte ca pagina să fie utilizabilă. Titlul poate apărea și pe o pagină de eroare cu același antet. Combinarea a doi indicatori independenți este o tehnică din testarea manuală, pe care am discutat-o la condițiile de ieșire din Sesiunea 2 a cursului QA Manual: dovezile se confirmă reciproc.

#### 🧪 Exercițiu de reflexie

Rescrie în stil Selene, pe hârtie, testul de „login invalid” din Sesiunea 9: utilizator `Admin`, parolă greșită, verificarea mesajului „Invalid credentials”. Câte rânduri ai economisit? Ce verificare ai adăuga ca să te asiguri că utilizatorul a rămas pe pagina de login și nu a ajuns pe Dashboard?

## Capitolul 4: Framework-ul Final: Page Object Model 🏗️

::: info 🧠 Perspectivă
În Sesiunea 4 am construit clasa `BasePage` și o pagină de login „pe hârtie”, cu un browser simulat, ca să învățăm moștenirea și compoziția. În Sesiunile 5–7 am adăugat pytest, fixture-uri, parametrizare și testare de API. În Sesiunile 8–9 am atins browserul real. Acum unim toate piesele într-un singur proiect, organizat ca în industrie. Este proiectul pe care îl vei publica pe GitHub și îl vei arăta la interviu, așa că fiecare decizie de structură contează.
:::


### 4.1 De ce Page Object Model

Imaginează-ți 80 de teste de interfață care folosesc selectorul `[name=username]`. Echipa de front-end redenumește câmpul în `[name=login]`. Fără o structură, modifici 80 de fișiere. Cu **Page Object Model (POM)**, modifici **un singur rând**, în clasa `LoginPage`.

Regula de bază a POM este o separare clară a responsabilităților:

- **Testele** spun **ce** verificăm, în limbajul business-ului: „utilizatorul valid ajunge pe Dashboard”.
- **Paginile** spun **cum** se face, în limbajul interfeței: ce selectori, ce câmpuri, ce butoane.
- **Componentele** sunt bucăți de interfață care se repetă pe mai multe pagini: bara de sus, meniul lateral, un tabel, un dialog.
- **Configurarea** și **datele** stau separat de cod, ca aceleași teste să ruleze pe medii diferite.

![Fig. 7 — Straturile framework-ului final](/images/sessions/python-for-testing/py_s10/fig07_pom_layers.png)
<span class="image-caption">**Fig. 7** — Straturile framework-ului final:</span>

- **Teste** (`tests/ui`, `tests/api`, `tests/unit`): scenarii scurte, fără selectori, fără `sleep`.
- **Fixture-uri** (`conftest.py`): pregătesc browserul, setările și datele; curăță la final.
- **Page Objects** (`src/pages`): o clasă pe pagină; metode de acțiune (`login_as`) și de verificare (`should_show_error`).
- **Componente** (`src/pages/components`): `TopBar` și `SideMenu`, folosite de toate paginile după autentificare.
- **Selene + Selenium**: singurul strat care „vorbește” cu browserul.
- **Configurare și date** (`src/config.py`, `data/`): URL, utilizatori, timeout-uri, cazuri de test.

![Foto 4 — Panoul cu programul sesiunilor la Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_pageobjects.jpg)
<span class="image-caption">**Foto 4** — Panoul cu programul sesiunilor la Selenium Conference 2013. Printre titluri apar „Improve Your Page Objects” și „A highly configurable Page Object generator”: de peste un deceniu, Page Object Model este una dintre temele centrale ale comunității de automatizare. Sursa: Zeljko.filipin, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 4.2 Structura proiectului

![Fig. 8 — Structura repository-ului de portofoliu](/images/sessions/python-for-testing/py_s10/fig08_repo_tree.png)
<span class="image-caption">**Fig. 8** — Structura repository-ului de portofoliu:</span>

- **`src/`** conține tot codul reutilizabil. `pytest.ini` îl adaugă automat în calea de import (`pythonpath = src`), așa că testele scriu simplu `from pages.login_page import LoginPage`.
- **`src/qa_utils/`** (Sesiunile 1–3), **`src/api/`** (Sesiunea 7) și **`src/pages/`** (Sesiunile 4 și 8–10) sunt construite pe parcursul cursului și unite în arhiva finală.
- **`tests/`** este împărțit pe niveluri: `unit`, `api`, `ui`. Așa poți rula separat fiecare nivel: `pytest -m unit`, `pytest -m ui`.
- **`.github/workflows/tests.yml`** este pipeline-ul de CI din Capitolul 6.
- **`allure-results/`** și **`allure-report/`** sunt generate la rulare și **nu** intră în Git (vezi `.gitignore`).

Fișierele de configurare ale proiectului:

`requirements.txt`

```text
# Versiuni verificate în decembrie 2026 (vezi README)
pytest>=8.3,<10
requests>=2.32
jsonschema>=4.23
selenium>=4.43,<5
selene==2.0.0rc10
allure-pytest==2.16.2
```
`pytest.ini`

```ini
[pytest]
pythonpath = src
testpaths = tests
addopts = -ra --strict-markers
markers =
    unit: teste unitare rapide, fără browser și fără rețea
    api: teste de API (Simple Books API)
    ui: teste de interfață în browser (OrangeHRM)
    smoke: setul minim, rulat la fiecare commit
```
Opțiunea `--strict-markers` transformă o greșeală de tastare (`@pytest.mark.smoek`) într-o eroare imediată, în loc de un marcaj ignorat în tăcere. Am văzut în Sesiunea 5 de ce contează: un test „marcat greșit” nu rulează niciodată în setul de smoke și nimeni nu observă.

### 4.3 Configurarea: o singură sursă de adevăr

`src/config.py`

```python
"""Configurația framework-ului, citită din variabile de mediu.

Valorile implicite țintesc aplicația demo publică OrangeHRM, așa că testele
rulează „din cutie”. În CI, aceleași valori vin din secretele repository-ului.
"""
from __future__ import annotations

import os
from dataclasses import dataclass

TRUE_VALUES = {"1", "true", "yes", "on", "da"}


def as_bool(value: str | None, default: bool) -> bool:
    """Transformă textul unei variabile de mediu în bool."""
    if value is None or value.strip() == "":
        return default
    return value.strip().lower() in TRUE_VALUES


@dataclass(frozen=True)
class Settings:
    base_url: str = "https://opensource-demo.orangehrmlive.com"
    username: str = "Admin"
    password: str = "admin123"
    headless: bool = True
    timeout: float = 8.0
    window_width: int = 1440
    window_height: int = 900

    @classmethod
    def from_env(cls, env: dict | None = None) -> Settings:
        env = os.environ if env is None else env
        return cls(
            base_url=env.get("HRM_BASE_URL", cls.base_url).rstrip("/"),
            username=env.get("HRM_USER", cls.username),
            password=env.get("HRM_PASS", cls.password),
            headless=as_bool(env.get("HEADLESS"), True),
            timeout=float(env.get("UI_TIMEOUT", cls.timeout)),
        )
```
Câteva decizii importante:

- **`@dataclass(frozen=True)`**: setările nu pot fi modificate accidental în timpul rulării (Sesiunea 4).
- **Valori implicite pentru demo**: oricine clonează proiectul poate rula testele imediat, fără configurare.
- **`from_env(env)` primește opțional un dicționar**: îl putem testa unitar, fără să modificăm variabilele de mediu reale. Testele unitare din `tests/unit/test_framework_units.py` fac exact asta.
- **`rstrip("/")`**: un `HRM_BASE_URL` scris cu „/” la final nu va produce URL-uri de tipul `...com//web/index.php`.

### 4.4 Pagina de bază și pagina de login

`src/pages/base_page.py`

```python
"""Clasa de bază pentru toate paginile OrangeHRM."""
from __future__ import annotations

import allure
from selene import browser, have


class BasePage:
    URL = "/"

    def open(self):
        with allure.step(f"Deschid pagina {self.URL}"):
            browser.open(self.URL)
        return self

    def should_have_url(self, fragment: str):
        browser.should(have.url_containing(fragment))
        return self
```
`src/pages/login_page.py`

```python
"""Pagina de autentificare OrangeHRM."""
from __future__ import annotations

import allure
from selene import browser, be, have

from pages.base_page import BasePage
from pages.dashboard_page import DashboardPage


class LoginPage(BasePage):
    URL = "/web/index.php/auth/login"

    def __init__(self):
        self.username = browser.element("[name=username]")
        self.password = browser.element("[name=password]")
        self.submit = browser.element("button[type=submit]")
        self.error = browser.element(".oxd-alert-content-text")
        self.field_errors = browser.all(".oxd-input-field-error-message")

    def should_be_opened(self):
        self.should_have_url("/auth/login")
        self.username.should(be.visible)
        return self

    @allure.step("Mă autentific ca {username}")
    def login_as(self, username: str, password: str) -> DashboardPage:
        self._submit_credentials(username, password)
        return DashboardPage().should_be_opened()

    @allure.step("Încerc autentificarea cu: {username!r}")
    def login_expecting_error(self, username: str, password: str) -> LoginPage:
        self._submit_credentials(username, password)
        return self

    def _submit_credentials(self, username: str, password: str) -> None:
        self.username.should(be.visible).set_value(username)
        self.password.set_value(password)
        self.submit.click()

    @allure.step("Verific mesajul de eroare: {message}")
    def should_show_error(self, message: str = "Invalid credentials"):
        self.error.should(have.exact_text(message))
        return self

    def should_show_required_errors(self, count: int = 2):
        self.field_errors.should(have.exact_texts(*["Required"] * count))
        return self
```
Observă tiparul metodelor:

- **Metodele de acțiune întorc o pagină**. `login_as` întoarce `DashboardPage`, iar `login_expecting_error` întoarce tot `LoginPage`. Așa, testul poate „înlănțui” pașii (stil *fluent*) și, mai important, **tipul întors documentează rezultatul așteptat**.
- **`login_as` verifică singură că a ajuns pe Dashboard** (`should_be_opened()`). Dacă login-ul eșuează, testul pică exact în pasul de login, cu un mesaj clar, nu trei pași mai târziu, pe un element negăsit din Dashboard.
- **`set_value` în loc de `type`**: `type` adaugă text la ce există deja în câmp, iar `set_value` golește întâi câmpul. Pentru formulare, aproape întotdeauna vrei `set_value`.
- **`@allure.step`**: fiecare metodă apare ca pas în raportul Allure. `{username}` este înlocuit automat cu valoarea argumentului.
- **Metodele de verificare încep cu `should_`**. Paginile pot conține verificări *specifice paginii* („mesajul de eroare este...”); deciziile de business („acest utilizator are voie”) rămân în teste.

### 4.5 Componentele: bara de sus și meniul lateral

`src/pages/components/top_bar.py`

```python
"""Bara de sus: titlul modulului și meniul utilizatorului."""
from __future__ import annotations

import allure
from selene import browser, have


class TopBar:
    def __init__(self):
        self.header = browser.element("h6.oxd-topbar-header-breadcrumb-module")
        self.user_menu = browser.element(".oxd-userdropdown-tab")
        self.logout_link = browser.element("a[href$='/auth/logout']")

    @allure.step("Verific titlul modulului: {title}")
    def should_show_module(self, title: str):
        self.header.should(have.exact_text(title))
        return self

    @allure.step("Mă deloghez")
    def logout(self):
        from pages.login_page import LoginPage  # import local: evită importul circular

        self.user_menu.click()
        self.logout_link.click()
        return LoginPage()
```
`src/pages/components/side_menu.py`

```python
"""Meniul lateral cu modulele aplicației."""
from __future__ import annotations

import allure
from selene import browser, be, have


class SideMenu:
    def __init__(self):
        self.items = browser.all(".oxd-main-menu-item")

    @allure.step("Navighez la modulul {module}")
    def open_module(self, module: str):
        self.items.element_by(have.exact_text(module)).click()
        return self

    def should_have_modules(self, *modules: str):
        self.items.should(have.size_greater_than_or_equal(len(modules)))
        for module in modules:
            self.items.element_by(have.exact_text(module)).should(be.visible)
        return self
```
Bara de sus și meniul apar pe **toate** paginile de după autentificare. Dacă le-am fi copiat în fiecare Page Object, am fi încălcat principiul DRY (*Don't Repeat Yourself*). Prin **compoziție** (Sesiunea 4), `DashboardPage` și `PimPage` *au* o bară de sus, în loc să *fie* o bară de sus.

Importul `LoginPage` din interiorul metodei `logout` nu este o neglijență. `login_page.py` importă `dashboard_page.py`, care importă `top_bar.py`. Dacă `top_bar.py` ar importa la rândul lui `login_page.py` la început, am avea un **import circular**. Importul local amână încărcarea până în momentul apelului, când toate modulele există deja.

### 4.6 Dashboard și lista de angajați (PIM)

`src/pages/dashboard_page.py`

```python
"""Pagina Dashboard, prima pagină după autentificare."""
from __future__ import annotations

from pages.base_page import BasePage
from pages.components.side_menu import SideMenu
from pages.components.top_bar import TopBar
from pages.pim_page import PimPage


class DashboardPage(BasePage):
    URL = "/web/index.php/dashboard/index"

    def __init__(self):
        self.top_bar = TopBar()
        self.menu = SideMenu()

    def should_be_opened(self):
        self.should_have_url("/dashboard")
        self.top_bar.should_show_module("Dashboard")
        return self

    def go_to_pim(self) -> PimPage:
        self.menu.open_module("PIM")
        return PimPage().should_be_opened()
```
`src/pages/pim_page.py`

```python
"""Lista de angajați din modulul PIM."""
from __future__ import annotations

import re

import allure
from selene import browser, be, have

from pages.base_page import BasePage
from pages.components.top_bar import TopBar

RECORDS = re.compile(r"\((\d+)\) Records? Found")
PAGE_SIZE = 50  # OrangeHRM afișează cel mult 50 de rânduri pe pagină


def parse_records(label: str) -> int:
    """'(8) Records Found' -> 8, 'No Records Found' -> 0."""
    if "No Records" in label:
        return 0
    match = RECORDS.search(label)
    if match is None:
        raise AssertionError(f"Format neașteptat al etichetei: {label!r}")
    return int(match.group(1))


class PimPage(BasePage):
    URL = "/web/index.php/pim/viewEmployeeList"

    def __init__(self):
        self.top_bar = TopBar()
        self.rows = browser.all(".oxd-table-card")
        self.records_label = browser.element("//span[contains(normalize-space(.), 'Record')]")

    def should_be_opened(self):
        self.should_have_url("/pim/")
        self.top_bar.should_show_module("PIM")
        return self

    def records_found(self) -> int:
        label = self.records_label.should(be.visible).locate().text
        return parse_records(label)

    @allure.step("Verific că tabelul are atâtea rânduri câte anunță eticheta")
    def should_list_as_many_rows_as_records(self):
        expected = min(self.records_found(), PAGE_SIZE)
        self.rows.should(have.size(expected))
        return self
```
![Fig. 9 — Navigarea între Page Objects](/images/sessions/python-for-testing/py_s10/fig09_page_flow.png)
<span class="image-caption">**Fig. 9** — Navigarea între Page Objects:</span>

- **Săgețile** sunt metode: `login_as()` duce de la `LoginPage` la `DashboardPage`, `go_to_pim()` duce la `PimPage`, `top_bar.logout()` readuce la `LoginPage`.
- **Fiecare pagină se verifică singură** la sosire (`should_be_opened()`): URL plus titlu.
- **Bucla roșie**: `login_expecting_error()` rămâne pe `LoginPage`, pentru că pentru date invalide asta este comportamentul corect.
- **Pentru tester**: diagrama este, de fapt, o **diagramă de tranziții de stare**, exact tehnica din Sesiunea 5 a cursului QA Manual. Fiecare săgeată poate deveni un caz de test.

Funcția `parse_records` este separată intenționat de clasă: este logică pură, fără browser, deci o putem testa unitar, în milisecunde, pentru toate formatele etichetei („(8) Records Found”, „(1) Record Found”, „No Records Found”). Este testul `test_parse_records` din suită.

### 4.7 Fixture-urile și testele

`conftest.py`

```python
"""Fixture-uri și hook-uri comune pentru toată suita."""
from __future__ import annotations

import platform
from pathlib import Path

import allure
import pytest
from selene import browser
from selenium import webdriver

from config import Settings


@pytest.fixture(scope="session")
def settings() -> Settings:
    return Settings.from_env()


@pytest.fixture
def app(settings: Settings):
    """Configurează browserul Selene pentru un test de UI și îl închide la final."""
    options = webdriver.ChromeOptions()
    if settings.headless:
        options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    browser.config.driver_options = options
    browser.config.base_url = settings.base_url
    browser.config.timeout = settings.timeout
    browser.config.window_width = settings.window_width
    browser.config.window_height = settings.window_height
    yield browser
    browser.quit()


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """La un test de UI picat, atașează în Allure captura de ecran și HTML-ul paginii."""
    outcome = yield
    report = outcome.get_result()
    if report.when == "call" and report.failed and "app" in item.fixturenames:
        driver = browser.driver
        allure.attach(driver.get_screenshot_as_png(), name="screenshot",
                      attachment_type=allure.attachment_type.PNG)
        allure.attach(driver.page_source, name="page-source",
                      attachment_type=allure.attachment_type.HTML)
        allure.attach(driver.current_url, name="url",
                      attachment_type=allure.attachment_type.TEXT)


def allure_environment(**values) -> str:
    """Conținutul fișierului environment.properties afișat pe prima pagină a raportului."""
    return "".join(f"{key}={value}\n" for key, value in values.items())


def pytest_sessionfinish(session):
    """La finalul rulării, scrie mediul de test în folderul Allure (dacă a fost cerut)."""
    results_dir = session.config.getoption("--alluredir", default=None)
    if not results_dir:
        return
    path = Path(results_dir)
    path.mkdir(parents=True, exist_ok=True)
    s = Settings.from_env()
    (path / "environment.properties").write_text(allure_environment(
        Base_URL=s.base_url,
        Browser="Chrome (headless)" if s.headless else "Chrome",
        Python=platform.python_version(),
    ), encoding="utf-8")
```
Fixture-ul `app` este singurul loc din proiect care știe că folosim Chrome. Dacă mâine trecem la Firefox sau la un Selenium Grid din cloud, modificăm doar aici. Hook-ul `pytest_runtest_makereport` rulează după fiecare test: dacă un test de UI a picat, atașează în raportul Allure captura de ecran, HTML-ul paginii și URL-ul curent. Despre Allure vorbim pe larg în Capitolul 5.

Datele de test stau într-un fișier JSON, ca în Sesiunea 3:

`data/invalid_logins.json`

```json
[
  {"id": "wrong-password", "username": "Admin", "password": "wrong-password-123"},
  {"id": "unknown-user", "username": "qa-unknown-user", "password": "admin123"},
  {"id": "username-case", "username": "ADMIN-X", "password": "admin123"}
]
```
`tests/ui/test_login.py`

```python
"""Teste de UI pentru autentificare."""
import json
from pathlib import Path

import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui
INVALID = json.loads((Path(__file__).parents[2] / "data" / "invalid_logins.json").read_text(encoding="utf-8"))


@allure.epic("OrangeHRM")
@allure.feature("Autentificare")
class TestLogin:

    @pytest.mark.smoke
    @allure.title("Login valid deschide Dashboard-ul")
    @allure.severity(allure.severity_level.BLOCKER)
    def test_valid_login_opens_dashboard(self, app, settings):
        LoginPage().open().login_as(settings.username, settings.password)

    @allure.title("Date invalide: {case[id]}")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize("case", INVALID, ids=[c["id"] for c in INVALID])
    def test_invalid_credentials_show_error(self, app, case):
        (LoginPage().open()
            .login_expecting_error(case["username"], case["password"])
            .should_show_error("Invalid credentials"))

    @allure.title("Formular gol: ambele câmpuri sunt obligatorii")
    def test_empty_form_shows_required(self, app):
        LoginPage().open().login_expecting_error("", "").should_show_required_errors(2)

    @allure.title("Logout readuce utilizatorul la pagina de login")
    def test_logout_returns_to_login(self, app, settings):
        dashboard = LoginPage().open().login_as(settings.username, settings.password)
        dashboard.top_bar.logout().should_be_opened()
```
`tests/ui/test_navigation.py`

```python
"""Teste de UI pentru meniul lateral."""
import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui


@pytest.fixture
def dashboard(app, settings):
    """Fiecare test de navigare pornește autentificat, de pe Dashboard."""
    return LoginPage().open().login_as(settings.username, settings.password)


@allure.feature("Navigare")
def test_side_menu_shows_main_modules(dashboard):
    dashboard.menu.should_have_modules("Admin", "PIM", "Leave", "Time", "Recruitment")


@allure.feature("Navigare")
@pytest.mark.parametrize("module", ["Admin", "PIM", "Leave", "Directory"])
def test_each_module_opens_with_its_title(dashboard, module):
    dashboard.menu.open_module(module)
    dashboard.top_bar.should_show_module(module)
```
`tests/ui/test_pim.py`

```python
"""Teste de UI pentru lista de angajați (PIM)."""
import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui


@allure.feature("PIM")
@allure.title("Eticheta „Records Found” corespunde rândurilor din tabel")
def test_records_label_matches_table_rows(app, settings):
    pim = LoginPage().open().login_as(settings.username, settings.password).go_to_pim()
    pim.should_list_as_many_rows_as_records()
```
Și testele unitare ale framework-ului, care rulează fără browser și fără rețea:

`tests/unit/test_framework_units.py`

```python
"""Teste unitare pentru piesele framework-ului care nu au nevoie de browser."""
import pytest

from config import Settings, as_bool
from pages.pim_page import parse_records

pytestmark = pytest.mark.unit


@pytest.mark.parametrize("text, default, expected", [
    (None, True, True), ("", False, False), ("true", False, True), ("DA", False, True),
    ("0", True, False), ("no", True, False), ("  Yes ", False, True),
])
def test_as_bool(text, default, expected):
    assert as_bool(text, default) is expected


def test_settings_defaults_target_the_public_demo():
    s = Settings.from_env({})
    assert s.base_url == "https://opensource-demo.orangehrmlive.com"
    assert (s.username, s.password, s.headless) == ("Admin", "admin123", True)


def test_settings_read_and_clean_environment():
    s = Settings.from_env({"HRM_BASE_URL": "http://localhost:8080/", "HEADLESS": "false", "UI_TIMEOUT": "2.5"})
    assert s.base_url == "http://localhost:8080"      # fără „/” final
    assert s.headless is False and s.timeout == 2.5


@pytest.mark.parametrize("label, expected", [
    ("(8) Records Found", 8), ("(1) Record Found", 1), ("No Records Found", 0), ("(120) Records Found", 120),
])
def test_parse_records(label, expected):
    assert parse_records(label) == expected


def test_parse_records_rejects_unknown_format():
    with pytest.raises(AssertionError):
        parse_records("Showing 1-8")
```
Rularea pe nivele, din terminal:

```bash
pytest -m unit -q                          # câteva milisecunde, fără browser
pytest -m "ui and smoke" -q                # testul minim de UI
HEADLESS=false pytest -m ui -k login -v    # pe Windows: set HEADLESS=false  apoi pytest ...
pytest --alluredir=allure-results          # toată suita, cu rezultate pentru Allure
```

### 4.8 Regulile de aur ale unui framework POM

| Regula | De ce | Cum arată greșeala |
|---|---|---|
| Niciun selector în teste | o schimbare de UI se repară într-un singur loc | `browser.element("#btn")` direct în `test_*.py` |
| Niciun `time.sleep()` | așteptările implicite sunt mai rapide și mai sigure | `sleep(3)` „ca să fie” |
| Metodele de acțiune întorc pagina următoare | testul documentează fluxul | metode care întorc `None` |
| O pagină se verifică la sosire | eșecul apare exact unde e cauza | testul pică trei pași mai târziu |
| Datele în afara codului | aceleași teste pe date și medii diferite | parole scrise în teste |
| Testele sunt independente | pot rula în orice ordine, în paralel | testul B depinde de ce a creat testul A |
| Verificările de business stau în teste | paginile rămân reutilizabile | `LoginPage` decide ce utilizator „are voie” |

::: tip 💡 Analogia QualiAdept: „Telecomanda televizorului”
Un Page Object este o telecomandă. Tu apeși „Canalul 5” și nu te interesează ce semnal infraroșu trimite telecomanda, nici cum îl decodează televizorul. Dacă producătorul schimbă codurile, primești o telecomandă nouă, dar degetul tău apasă tot „Canalul 5”. Testele sunt degetul: apasă `login_as("Admin", ...)`. Page Object-ul este telecomanda, care știe selectorii. Televizorul este aplicația. Când apare o versiune nouă de interfață, schimbi telecomanda, nu degetul.
:::


#### 🕵️ Ochiul de Tester: ce am găsit verificând aplicația reală

Pregătind acest capitol, am verificat fiecare selector direct în demo-ul OrangeHRM. Două observații merită notate:

1. **Datele demo se schimbă constant.** Numărul de angajați din PIM a fost 4, apoi 5, apoi 8, în aceeași oră, pentru că mii de cursanți din toată lumea folosesc același server. De aceea testul nostru nu verifică un număr fix, ci o **regulă de consistență**: eticheta „(N) Records Found” trebuie să corespundă rândurilor din tabel. Este o verificare care rămâne adevărată indiferent de date.
2. **O posibilă problemă de validare.** Când am introdus textul `QA-NOPE-999` în câmpul „Employee Id” și am apăsat „Search”, aplicația a afișat notificarea „Error – Invalid Parameter”, în loc de „No Records Found”. Pentru un tester, aceasta este o observație de raportat: un mesaj tehnic, intern, ajunge la utilizator. Formulează-l ca în Sesiunea 4 a cursului QA Manual: pași, rezultat așteptat, rezultat obținut, mediu (OrangeHRM OS 5.9.1, demo public, decembrie 2026).

Am verificat apoi framework-ul cu **5 defecte introduse intenționat** (un selector greșit, un alt mesaj de eroare, un rând lipsă din tabel, o pagină care se încarcă prea lent, un logout care nu funcționează). Toate cele 5 au fost prinse de teste, iar la fiecare eșec de UI raportul a primit automat captura de ecran, sursa paginii și URL-ul.

#### 🧪 Exercițiu de reflexie

Adaugă, pe hârtie, o pagină nouă: `AddEmployeePage` (meniul PIM → „Add Employee”). Ce elemente declari în constructor? Ce întoarce metoda `save_employee(first, last)`: tot `AddEmployeePage` sau pagina profilului noului angajat? Ce verificare pui în `should_be_opened()`? Și ce test ai scrie ca să te asiguri că angajatul nou apare apoi în lista din `PimPage`?

## Capitolul 5: Allure Report: Rapoarte pe Care le Înțelege Oricine 📊

::: info 🧠 Perspectivă
În cursul QA Manual (Sesiunea 10) am generat cu Newman un raport HTML pentru testele de API. Ideea era aceeași: rezultatul unei rulări automate trebuie să poată fi citit de un Product Owner, de un dezvoltator sau de un coleg din QA manual, nu doar de autorul testelor. Pentru pytest, standardul industriei este **Allure Report**. Allure nu schimbă felul în care rulează testele, ci felul în care sunt *povestite*: pași, capturi de ecran, istoric, categorii de defecte.
:::


### 5.1 Cum funcționează Allure

![Fig. 10 — Drumul datelor: de la pytest la raportul Allure](/images/sessions/python-for-testing/py_s10/fig10_allure_flow.png)
<span class="image-caption">**Fig. 10** — Drumul datelor: de la pytest la raportul Allure:</span>

- **Faza 1, colectarea**: în timpul rulării, plugin-ul `allure-pytest` scrie câte un fișier JSON pentru fiecare test în folderul `allure-results/`. Rezultatele se adună: poți rula mai multe suite (unit, API, UI) în același folder.
- **Faza 2, vizualizarea**: utilitarul de linie de comandă Allure citește fișierele și construiește un site HTML static, în `allure-report/`.
- **Separarea fazelor** este marele avantaj: în CI, joburi diferite produc rezultate, iar la final un singur job generează un singur raport.
- **Allure Report 3** (actual) este scris în TypeScript și se instalează cu `npm`. **Allure 2**, versiunea anterioară, avea nevoie de Java. Plugin-ul pentru pytest și fișierele `allure-results` sunt aceleași pentru ambele.

```bash
pip install allure-pytest==2.16.2           # plugin-ul pentru pytest
pytest --alluredir=allure-results           # faza 1: rezultatele brute (JSON)

# faza 2: Allure Report 3 are nevoie de Node.js
npx --yes allure generate ./allure-results  # creează ./allure-report
npx --yes allure open                       # deschide raportul în browser
```

### 5.2 Metadate: titluri, severitate, ierarhii

Implicit, Allure afișează numele funcției de test (`test_invalid_credentials_show_error`). Cu decoratori, testul primește un titlu omenesc, o severitate și un loc într-o ierarhie de funcționalități:

```python
import allure
import pytest


@allure.epic("OrangeHRM")
@allure.feature("Autentificare")
@allure.story("Utilizator blocat")
@allure.title("Un cont blocat primește un mesaj clar")
@allure.severity(allure.severity_level.CRITICAL)
@allure.link("https://lms.qualiadept.eu", name="Cerința în LMS")
@allure.issue("HRM-142")
@pytest.mark.ui
def test_blocked_account_message(app):
    allure.dynamic.description("Exemplu de metadate Allure; corpul testului este omis.")
    ...  # pașii testului, ca în tests/ui/test_login.py
```

| Decorator | Unde apare în raport | Exemplu |
|---|---|---|
| `@allure.title` | numele testului | „Date invalide: wrong-password” |
| `@allure.severity` | filtru și grafic de severitate | `BLOCKER`, `CRITICAL`, `NORMAL`, `MINOR`, `TRIVIAL` |
| `@allure.epic` / `feature` / `story` | arborele „Behaviors” | OrangeHRM → Autentificare → Login invalid |
| `@allure.link` / `issue` / `testcase` | legături în detaliile testului | ticketul Jira, cazul din TestRail |
| `@allure.tag` | etichete | „smoke”, „regression” |
| `allure.dynamic.*` | aceleași câmpuri, setate la rulare | titlu construit din date |

În testele parametrizate, Allure afișează automat valorile parametrilor. Titlul `"Date invalide: {case[id]}"` din `test_login.py` devine, pentru fiecare rând din JSON, „Date invalide: wrong-password”, „Date invalide: unknown-user” etc.

### 5.3 Pașii: povestea testului

Pașii sunt cea mai valoroasă funcție Allure pentru un tester. Ai două variante, iar framework-ul nostru le folosește pe amândouă:

```python
import allure


@allure.step("Mă autentific ca {username}")          # 1. decorator pe o metodă
def login(username, password):
    with allure.step("Completez formularul"):         # 2. bloc with, pentru un pas ad-hoc
        pass
    with allure.step("Apăs butonul Login"):
        pass
    return "dashboard"


print(login("Admin", "admin123"))   # → dashboard
```

În raport, un test de UI din framework arată ca un mic caz de test manual:

![Fig. 11 — Un test din framework, așa cum apare în raportul Allure](/images/sessions/python-for-testing/py_s10/fig11_allure_report_mock.png)
<span class="image-caption">**Fig. 11** — Un test din framework, așa cum apare în raportul Allure:</span>

- **Antetul**: titlul omenesc, severitatea, durata și statusul (verde = trecut, roșu = picat, galben = *broken*, adică eroare neașteptată, nu aserțiune).
- **Pașii**: vin direct din `@allure.step` de pe metodele Page Object. Pasul picat este marcat cu roșu, iar sub el apare mesajul Selene.
- **Atașamentele**: captura de ecran, HTML-ul paginii și URL-ul, adăugate automat de hook-ul din `conftest.py`.
- **Parametrii**: valorile cazului parametrizat (`case = wrong-password`).
- **Pentru tester**: un coleg care nu a scris testul poate înțelege ce s-a întâmplat **fără să deschidă codul**. Este, de fapt, un raport de defect gata de atașat în Jira.

> 💡 Știai că? Diferența dintre **failed** și **broken** este utilă la triere. *Failed* înseamnă că o aserțiune nu a trecut: aplicația probabil are un defect. *Broken* înseamnă o excepție neașteptată (selector greșit, eroare de rețea, cod de test stricat): problema e probabil în test sau în mediu. Allure le colorează diferit, ca să știi de unde începi investigația.

### 5.4 Atașamentele: captura de ecran la eșec

Hook-ul din `conftest.py` (Capitolul 4) folosește `allure.attach`. Poți atașa orice: JSON-ul unei cereri de API, un fișier CSV, un log.

```python
import json
import allure

payload = {"bookId": 1, "customerName": "QualiAdept"}
allure.attach(json.dumps(payload, indent=2), name="request-body",
              attachment_type=allure.attachment_type.JSON)
print("Atașat")   # → Atașat
```

| Tip (`allure.attachment_type`) | Folosit pentru |
|---|---|
| `PNG` | capturi de ecran (`browser.driver.get_screenshot_as_png()`) |
| `HTML` | sursa paginii (`browser.driver.page_source`) |
| `JSON` | corpul cererilor și răspunsurilor de API (Sesiunea 7) |
| `TEXT` | URL-uri, loguri, mesaje |
| `CSV` | date de test |

### 5.5 Mediul de rulare pe prima pagină a raportului

Allure afișează pe pagina principală conținutul fișierului `allure-results/environment.properties`. Îl scriem automat la finalul rulării, din hook-ul `pytest_sessionfinish` din `conftest.py`. Logica de construire a textului este o funcție pură, ușor de verificat:

```python
def allure_environment(**values) -> str:
    """Conținutul fișierului environment.properties."""
    return "".join(f"{key}={value}\n" for key, value in values.items())


text = allure_environment(Browser="Chrome (headless)",
                          Base_URL="https://opensource-demo.orangehrmlive.com",
                          Python="3.12")
print(text, end="")
# → Browser=Chrome (headless)
# → Base_URL=https://opensource-demo.orangehrmlive.com
# → Python=3.12
```

::: tip 💡 Analogia QualiAdept: „Cutia neagră a avionului”
După un incident aviatic, anchetatorii nu pornesc de la ce își amintește echipajul, ci de la cutia neagră: parametrii de zbor, secundă cu secundă, și înregistrarea din cabină. Raportul Allure este cutia neagră a suitei de teste. Pașii sunt parametrii de zbor, captura de ecran și HTML-ul sunt înregistrarea din cabină, iar `environment.properties` spune în ce avion și pe ce vreme s-a zburat. Fără ea, după un eșec în CI la ora 5 dimineața, ai doar un „FAILED” și multe presupuneri.
:::


#### 🕵️ Ochiul de Tester: un raport nu înlocuiește un raport de defect

Un raport Allure arată **că** un test a picat și oferă dovezi. Nu spune **de ce** contează pentru utilizator și nici cât de urgent e. Când găsești un defect real, creezi tichetul în Jira (Sesiunea 4 din QA Manual) cu severitate, prioritate și pași de reproducere, iar raportul Allure devine **atașamentul** sau linkul din tichet. Invers, un test picat din cauza mediului (*broken*) nu e un defect al aplicației: repară testul sau mediul, nu deschide tichete false.

#### 🧪 Exercițiu de reflexie

Pe care dintre cele 26 de teste ale framework-ului le-ai marca `BLOCKER`, pe care `CRITICAL` și pe care `NORMAL`? Gândește-te la întrebarea pe care o pune un Release Manager: „Dacă acest test pică, oprim lansarea?”. Ce legătură are răspunsul cu analiza de risc din Sesiunea 1 a cursului QA Manual?

## Capitolul 6: CI/CD cu GitHub Actions: Testele Care Rulează Singure 🚀

::: info 🧠 Perspectivă
În Sesiunea 10 a cursului QA Manual am rulat colecțiile Postman cu Newman într-un pipeline CI. Acum facem același pas pentru întregul framework Python: la fiecare `push`, la fiecare Pull Request și în fiecare dimineață, un server GitHub pornește o mașină virtuală Linux curată, instalează Python și dependențele, rulează testele unitare și de API, apoi testele de UI într-un Chrome fără fereastră, și păstrează rezultatele și raportul Allure. Nimeni nu trebuie să-și amintească să ruleze testele, iar un defect introdus azi este semnalat în câteva minute, nu peste o lună.
:::


### 6.1 Anatomia workflow-ului

![Fig. 12 — Pipeline-ul framework-ului în GitHub Actions](/images/sessions/python-for-testing/py_s10/fig12_github_actions_pipeline.png)
<span class="image-caption">**Fig. 12** — Pipeline-ul framework-ului în GitHub Actions:</span>

- **Declanșatoare (`on`)**: `push` pe `main`, orice `pull_request`, rulare manuală (`workflow_dispatch`) și programată (`schedule`, de luni până vineri).
- **Jobul `unit-api`**: rapid, fără browser. Rulează primul. Dacă pică, nu mai pierdem timp cu testele de UI.
- **Jobul `ui`**: depinde de primul (`needs: unit-api`). Rulează testele de UI în Chrome headless.
- **Jobul `report`**: rulează mereu (`if: always()`), chiar dacă testele au picat. Adună rezultatele ambelor joburi și generează un singur raport Allure.
- **Artefactele**: rezultatele brute și raportul HTML, păstrate 14, respectiv 30 de zile, descărcabile din pagina rulării.

`.github/workflows/tests.yml`

```yaml
name: tests

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:
  schedule:
    - cron: "0 5 * * 1-5"   # luni–vineri, 05:00 UTC (07:00/08:00 ora României)

permissions:
  contents: read

concurrency:
  group: tests-${{ github.ref }}
  cancel-in-progress: true

jobs:
  unit-api:
    name: Unit + API
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - name: Teste unitare și de API
        run: pytest -m "unit or api" --alluredir=allure-results
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-results-unit-api
          path: allure-results
          retention-days: 14

  ui:
    name: UI (headless Chrome)
    runs-on: ubuntu-latest
    needs: unit-api
    timeout-minutes: 30
    env:
      HEADLESS: "true"
      HRM_USER: ${{ secrets.HRM_USER || 'Admin' }}
      HRM_PASS: ${{ secrets.HRM_PASS || 'admin123' }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - name: Teste de interfață
        run: pytest -m ui --alluredir=allure-results
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-results-ui
          path: allure-results
          retention-days: 14

  report:
    name: Allure report
    runs-on: ubuntu-latest
    needs: [unit-api, ui]
    if: always()
    steps:
      - uses: actions/checkout@v7
      - uses: actions/download-artifact@v8
        with:
          pattern: allure-results-*
          path: allure-results
          merge-multiple: true
      - uses: actions/setup-node@v7
        with:
          node-version: "24"
      - name: Generez raportul Allure
        run: npx --yes allure generate ./allure-results
      - uses: actions/upload-artifact@v7
        with:
          name: allure-report
          path: allure-report
          retention-days: 30
```
Explicațiile principalelor blocuri:

| Bloc | Ce face | De ce |
|---|---|---|
| `permissions: contents: read` | token-ul automat al jobului poate doar citi codul | principiul privilegiului minim: un pas compromis nu poate modifica repository-ul |
| `concurrency` | o rulare nouă pe aceeași ramură o anulează pe cea veche | nu plătim minute pentru rezultate deja depășite |
| `timeout-minutes` | oprește un job blocat | un test agățat nu ține runner-ul ocupat 6 ore |
| `actions/setup-python@v7` cu `cache: pip` | instalează Python 3.12 și refolosește pachetele descărcate | rulări mai rapide |
| `secrets.HRM_USER \|\| 'Admin'` | folosește secretul dacă există, altfel valoarea demo | același workflow pentru demo și pentru un mediu real |
| `if: always()` la încărcarea rezultatelor | rezultatele se păstrează și când testele pică | exact atunci ai nevoie de ele |
| `download-artifact@v8` cu `pattern` și `merge-multiple` | adună `allure-results-*` într-un singur folder | un singur raport pentru toată suita |

> 💡 Știai că? Versiunile acțiunilor din workflow (`checkout@v7`, `setup-python@v7`, `upload-artifact@v7`, `download-artifact@v8`, `setup-node@v7`) sunt cele curente în decembrie 2026. GitHub a mutat acțiunile oficiale pe Node.js 24, iar versiunile vechi, bazate pe Node.js 20, sunt depreciate. Un workflow copiat dintr-un tutorial din 2023, cu `@v3`, poate să nu mai ruleze deloc.

### 6.2 Testele de UI într-un Chrome fără fereastră

Runner-ul `ubuntu-latest` vine cu Google Chrome preinstalat. Selenium Manager descarcă automat chromedriver-ul potrivit, deci nu instalăm nimic în plus. Singura diferență față de laptopul tău este variabila `HEADLESS: "true"`, citită de `Settings.from_env()` și transformată de fixture-ul `app` în opțiunea `--headless=new`. Opțiunile `--no-sandbox` și `--disable-dev-shm-usage` evită două probleme clasice ale Chrome în containere Linux: restricțiile de sandbox și memoria partajată prea mică.

### 6.3 Verificăm și workflow-ul, ca pe orice cod

Un fișier YAML greșit nu dă erori la commit. Le dă abia pe GitHub, după `push`. Pentru că workflow-ul este și el cod, îl putem verifica automat, cu Python:

```python
import yaml   # pip install pyyaml

with open(".github/workflows/tests.yml", encoding="utf-8") as f:
    wf = yaml.safe_load(f)

triggers = wf.get("on", wf.get(True))   # capcana YAML 1.1: cheia „on” e citită ca True!
print(sorted(triggers))                 # → ['pull_request', 'push', 'schedule', 'workflow_dispatch']
print(list(wf["jobs"]))                 # → ['unit-api', 'ui', 'report']
print(wf["jobs"]["ui"]["needs"])        # → unit-api
print(wf["jobs"]["report"]["if"])       # → always()
```

#### 🕵️ Ochiul de Tester: capcana cuvântului „on”

Biblioteca PyYAML urmează specificația YAML 1.1, în care `on`, `off`, `yes` și `no` sunt valori booleene. Cheia `on:` din workflow devine, după `yaml.safe_load`, cheia `True`. GitHub nu are problema asta, pentru că își citește singur fișierele, dar orice script propriu care verifică workflow-ul o are. De aceea codul de mai sus caută ambele variante. Este exact genul de „caz-limită” pe care l-am învățat în Sesiunea 5 a cursului QA Manual: datele arată la fel pentru om, dar nu și pentru mașină.

### 6.4 Testele instabile (flaky) în CI

În CI, testele de UI pică mai des decât pe laptop: mașina e mai lentă, rețeaua mai variabilă, iar serverul demo e folosit de mii de oameni simultan.

![Fig. 13 — Cauzele testelor instabile și remediile lor](/images/sessions/python-for-testing/py_s10/fig13_flaky_causes.png)
<span class="image-caption">**Fig. 13** — Cauzele testelor instabile și remediile lor:</span>

- **Sincronizarea** (cea mai frecventă): elementul nu e gata. Remediu: condiții `should` în loc de `sleep`, `timeout` mai mare doar unde e nevoie.
- **Datele partajate**: alt test sau alt utilizator a schimbat datele. Remediu: date unice per test, verificări de consistență (ca în `test_pim.py`), curățare în fixture-uri.
- **Ordinea testelor**: un test depinde de efectul altuia. Remediu: teste independente, cu fixture-uri cu `scope="function"`.
- **Mediul**: rezoluția ferestrei, fusul orar, limba browserului. Remediu: configurare explicită (`window_width`, `window_height`) și `environment.properties` în raport.
- **Selectori fragili**: XPath absolut, clase generate automat. Remediu: atribute stabile (`name`, `data-testid`), discutate cu dezvoltatorii.

Un plugin precum `pytest-rerunfailures` poate reporni automat un test picat (`pytest --reruns 2`). Folosește-l cu grijă: o re-rulare ascunde simptomul, nu vindecă boala. Regula bună este ca orice test care a avut nevoie de re-rulare să fie marcat în raport și investigat săptămânal.

![Fig. 14 — Piramida testelor în framework-ul final](/images/sessions/python-for-testing/py_s10/fig14_test_pyramid.png)
<span class="image-caption">**Fig. 14** — Piramida testelor în framework-ul final:</span>

- **Baza, testele unitare**: multe, rapide, fără browser. Prind defectele de logică (parsare, configurare, validări) în milisecunde.
- **Mijlocul, testele de API**: verifică regulile de business direct pe server (Sesiunea 7), fără fragilitatea interfeței.
- **Vârful, testele de UI**: puține, lente, dar singurele care confirmă că utilizatorul chiar poate face ce trebuie.
- **Pentru tester**: dacă suita ta are mai multe teste de UI decât unitare, piramida s-a întors. Pipeline-ul va fi lent și instabil. Este exact principiul din Sesiunea 2 a cursului QA Manual, aplicat acum în cod.

### 6.5 Securitatea pipeline-ului

Un pipeline CI are acces la codul sursă, la secrete (parole, token-uri) și, adesea, la medii de producție. Pentru atacatori, este o țintă la fel de valoroasă ca aplicația însăși. Patru reguli simple:

1. **Privilegiu minim**: `permissions: contents: read` la nivel de workflow; drepturi suplimentare doar pe jobul care chiar are nevoie de ele.
2. **Secretele nu se afișează niciodată**: niciun `echo ${{ secrets.X }}`. GitHub maschează valorile cunoscute, dar o valoare transformată (de exemplu codificată în base64) poate scăpa.
3. **Acțiunile terților se fixează pe SHA-ul complet al commit-ului**, nu doar pe un tag (`@v7`). Un tag poate fi mutat pe alt cod; un SHA de 40 de caractere nu poate fi mutat. Pentru acțiunile oficiale `actions/*`, tag-ul major este un compromis acceptat de multe echipe; pentru acțiuni ale unor terți, SHA-ul este obligatoriu. De ce contează atât de mult vei vedea în Capitolul Bonus.
4. **Dependențele Python se fixează** în `requirements.txt` (Capitolul 1), iar actualizările se fac deliberat, de exemplu cu Dependabot, prin Pull Request-uri care trec și ele prin teste.

![Foto 5 — Roboți industriali pe o linie de asamblare auto (BMW Leipzig)](/images/sessions/python-for-testing/photos/py_s10_robots.jpg)
<span class="image-caption">**Foto 5** — Roboți industriali KUKA sudând caroserii BMW Seria 3 la uzina din Leipzig. Un pipeline CI/CD este o linie de asamblare pentru software: fiecare commit trece prin aceleași stații de control, în aceeași ordine, de fiecare dată. Sursa: BMW Werk Leipzig, Wikimedia Commons, licență CC BY-SA 2.0 de.</span>

::: tip 💡 Analogia QualiAdept: „Controlul de calitate la capătul benzii”
Într-o fabrică de mașini, nicio caroserie nu iese pe poartă fără să treacă prin aceleași stații de control: sudură, vopsea, etanșare, electronică. Nimeni nu „își amintește” să verifice. Banda nu se mișcă fără verificare. GitHub Actions este banda: fiecare `push` trece prin aceleași stații (unit, API, UI, raport). Iar dacă o stație dă alarma, caroseria nu merge mai departe, ci ajunge la atelierul de reparații, adică la Pull Request-ul cu bifa roșie.
:::


#### 🧪 Exercițiu de reflexie

Workflow-ul nostru rulează testele de UI pe demo-ul public, cu datele altor mii de utilizatori. Ce s-ar schimba dacă ai avea propriul mediu de test (de exemplu OrangeHRM într-un container Docker pornit chiar în pipeline)? Ce teste ai putea adăuga atunci și pe care nu le poți scrie acum? Gândește-te la datele create și șterse de teste, ca în Sesiunea 13 a cursului QA Manual.

## Capitolul 7: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Selene, Allure și GitHub Actions par „magie” până când construiești singur o versiune mică a fiecăruia. Provocările de mai jos fac exact asta, în Python pur, fără browser și fără internet, așa că rulează direct în compilatorul din pagina cursului. Vei scrie motorul de așteptare din spatele lui `should()`, un Page Object peste un browser simulat, un înregistrator de pași în stil Allure și un auditor de workflow-uri GitHub Actions. Fiecare provocare are un **cod de pornire** și **teste de verificare**. Soluțiile sunt în Anexă, dar încearcă întâi singur.
:::


### 7.1 Provocarea 1: motorul de așteptare din spatele lui `should()`

**Scenariu:** echipa ta nu are voie să folosească o bibliotecă *pre-release* și îți cere un utilitar propriu de așteptare, peste Selenium.

**Cerință:** scrie `wait_until(condition, timeout, poll, clock, sleep)`, care apelează `condition()` în mod repetat până întoarce `True`. Funcția întoarce numărul de încercări. Dacă `condition()` aruncă o excepție (de exemplu, elementul nu e încă în DOM), excepția este tratată ca „încă nu” și se reîncearcă. La expirarea timpului, funcția aruncă `TimeoutError` cu un mesaj care conține valoarea timeout-ului. Parametrii `clock` și `sleep` permit testarea fără așteptări reale.

```python
# Cod de pornire – Provocarea 1
def wait_until(condition, timeout=4.0, poll=0.1, clock=None, sleep=None):
    """Repetă condition() până întoarce True sau expiră timpul.
    Întoarce numărul de încercări; la expirare aruncă TimeoutError."""
    pass
```

```python
# Teste de verificare – Provocarea 1
class FakeClock:
    def __init__(self):
        self.now = 0.0

    def time(self):
        return self.now

    def sleep(self, seconds):
        self.now += seconds


clock = FakeClock()
attempts = wait_until(lambda: clock.time() >= 1.0, timeout=4, poll=0.25, clock=clock.time, sleep=clock.sleep)
assert attempts == 5            # încercări la 0; 0,25; 0,5; 0,75; 1,0 secunde
assert clock.now == 1.0         # nu a așteptat nicio clipă în plus

clock2 = FakeClock()
try:
    wait_until(lambda: False, timeout=1, poll=0.25, clock=clock2.time, sleep=clock2.sleep)
    raise RuntimeError("trebuia să apară TimeoutError")
except TimeoutError as error:
    assert "1" in str(error)
assert clock2.now >= 1.0

calls = []
def appears_on_third_try():
    calls.append(1)
    if len(calls) < 3:
        raise LookupError("elementul nu e încă în DOM")
    return True

clock3 = FakeClock()
assert wait_until(appears_on_third_try, timeout=2, poll=0.1, clock=clock3.time, sleep=clock3.sleep) == 3
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** calculează la început momentul-limită: `deadline = clock() + timeout`. Verifică depășirea **după** fiecare încercare, ca ultima încercare să aibă loc exact la limită.

### 7.2 Provocarea 2: un Page Object peste un browser simulat

**Scenariu:** vrei să exersezi Page Object Model fără Chrome. Codul de pornire conține `FakeBrowser`, un „browser” care imită pagina de login OrangeHRM.

**Cerință:** scrie clasele `LoginPage` și `DashboardPage`:

- `LoginPage(browser).open()` deschide `/web/index.php/auth/login` și întoarce pagina;
- `login_as(username, password)` completează formularul, apasă butonul și întoarce un `DashboardPage`. Dacă nu s-a ajuns pe Dashboard, aruncă `AssertionError` cu un mesaj care conține cuvântul „Dashboard”;
- `login_expecting_error(username, password)` întoarce textul mesajului de eroare;
- `DashboardPage(browser).title()` întoarce titlul modulului.

```python
# Date de test pentru Provocarea 2 – un „browser” simplificat, fără Selenium
class FakeBrowser:
    VALID = ("Admin", "admin123")

    def __init__(self):
        self.url, self.fields, self.alert, self.log = None, {}, None, []

    def open(self, path):
        self.url, self.fields, self.alert = path, {}, None
        self.log.append(f"open {path}")

    def fill(self, selector, text):
        self.fields[selector] = text
        self.log.append(f"fill {selector}")

    def click(self, selector):
        self.log.append(f"click {selector}")
        if selector == "button[type=submit]" and self.url.endswith("/auth/login"):
            creds = (self.fields.get("[name=username]", ""), self.fields.get("[name=password]", ""))
            if creds == self.VALID:
                self.url = "/web/index.php/dashboard/index"
            else:
                self.alert = "Invalid credentials"

    def text_of(self, selector):
        if selector == ".oxd-alert-content-text":
            return self.alert
        if selector == "h6.oxd-topbar-header-breadcrumb-module" and "/dashboard" in self.url:
            return "Dashboard"
        return None


# Cod de pornire – Provocarea 2
class DashboardPage:
    def __init__(self, browser):
        self.browser = browser

    def title(self):
        pass


class LoginPage:
    URL = "/web/index.php/auth/login"

    def __init__(self, browser):
        self.browser = browser

    def open(self):
        pass

    def login_as(self, username, password):
        pass

    def login_expecting_error(self, username, password):
        pass
```

```python
# Teste de verificare – Provocarea 2
b = FakeBrowser()
dashboard = LoginPage(b).open().login_as("Admin", "admin123")
assert isinstance(dashboard, DashboardPage)
assert dashboard.title() == "Dashboard"
assert b.log[0] == "open /web/index.php/auth/login"

assert LoginPage(b).open().login_expecting_error("Admin", "parola-gresita") == "Invalid credentials"

failed_clearly = False
try:
    LoginPage(b).open().login_as("Admin", "parola-gresita")
except AssertionError as error:
    failed_clearly = "dashboard" in str(error).lower()
assert failed_clearly, "login_as trebuie să ridice AssertionError când nu ajunge pe Dashboard"

filled = {entry.split(" ", 1)[1] for entry in b.log if entry.startswith("fill")}
assert filled == {"[name=username]", "[name=password]"}
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

### 7.3 Provocarea 3: un înregistrator de pași în stil Allure

**Scenariu:** vrei să înțelegi cum construiește `@allure.step` arborele de pași din raport.

**Cerință:** scrie decoratorul `step(title)`, care adaugă în `REPORT` câte un dicționar `{"title", "status", "children"}` pentru fiecare apel:

- `{nume}` din titlu se completează din **argumentele cu nume** ale apelului;
- un pas apelat din interiorul altui pas devine „copilul” acestuia (`children`);
- `status` este `"passed"` sau `"failed"`; dacă funcția aruncă o excepție, pasul devine `"failed"`, iar excepția este aruncată mai departe.

```python
# Cod de pornire – Provocarea 3
REPORT = []   # pașii de nivel 0; fiecare pas: {"title": ..., "status": ..., "children": [...]}

def step(title):
    """Decorator care înregistrează un pas, ca @allure.step."""
    pass
```

```python
# Teste de verificare – Provocarea 3
REPORT.clear()

@step("Deschid {path}")
def open_page(path):
    return path

@step("Mă autentific ca {user}")
def login(user, password):
    open_page(path="/auth/login")
    return "dashboard"

@step("Verific titlul {expected}")
def check_title(expected, actual):
    assert actual == expected, f"{actual!r} != {expected!r}"

assert login(user="Admin", password="admin123") == "dashboard"
try:
    check_title(expected="Dashboard", actual="PIM")
except AssertionError:
    pass
else:
    raise RuntimeError("excepția trebuia aruncată mai departe")

assert [s["title"] for s in REPORT] == ["Mă autentific ca Admin", "Verific titlul Dashboard"]
assert REPORT[0]["status"] == "passed" and REPORT[1]["status"] == "failed"
assert REPORT[0]["children"][0]["title"] == "Deschid /auth/login"
assert REPORT[0]["children"][0]["children"] == []
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** ține o **stivă** (o listă) cu pașii în curs. Pasul nou se adaugă la copiii vârfului stivei sau, dacă stiva e goală, direct în `REPORT`. Folosește `try/except/finally` ca pasul să fie scos din stivă și când funcția pică.

### 7.4 Provocarea 4: auditorul de workflow-uri GitHub Actions

**Scenariu:** echipa are zeci de repository-uri și vrei să verifici automat că toate workflow-urile respectă regulile din Capitolul 6.

**Cerință:** scrie `audit_workflow(wf)`, care primește workflow-ul ca dicționar (rezultatul lui `yaml.safe_load`) și întoarce lista problemelor. Fiecare problemă începe cu codul regulii:

- **R1**: fiecare job conține `actions/checkout`;
- **R2**: acțiunile din `MIN_MAJOR` au cel puțin versiunea majoră cerută; o referință fixată pe SHA-ul complet (40 de caractere hexazecimale) este acceptată;
- **R3**: un pas `actions/upload-artifact` care încarcă rezultate (`results` în `path`) are `if: always()`;
- **R4**: workflow-ul declară blocul `permissions`;
- **R5**: niciun pas `run` nu afișează un secret cu `echo`.

```python
# Cod de pornire – Provocarea 4
MIN_MAJOR = {"actions/checkout": 5, "actions/setup-python": 6,
             "actions/upload-artifact": 5, "actions/download-artifact": 5}

def audit_workflow(wf: dict) -> list:
    """Întoarce lista problemelor găsite, fiecare începând cu R1..R5."""
    pass
```

```python
# Teste de verificare – Provocarea 4
GOOD = {
    "permissions": {"contents": "read"},
    "jobs": {"ui": {"steps": [
        {"uses": "actions/checkout@v7"},
        {"uses": "actions/setup-python@v7", "with": {"python-version": "3.12"}},
        {"run": "pytest -m ui --alluredir=allure-results"},
        {"uses": "actions/upload-artifact@v7", "if": "always()", "with": {"path": "allure-results"}},
    ]}},
}
assert audit_workflow(GOOD) == []

BAD = {"jobs": {
    "ui": {"steps": [
        {"uses": "actions/setup-python@v4"},
        {"run": "echo ${{ secrets.HRM_PASS }}"},
        {"uses": "actions/upload-artifact@v3", "with": {"path": "allure-results"}},
    ]},
    "lint": {"steps": [{"uses": "actions/checkout@v4.2.2"}, {"run": "ruff check ."}]},
}}
problems = audit_workflow(BAD)
assert sorted({p.split()[0] for p in problems}) == ["R1", "R2", "R3", "R4", "R5"], problems
assert any(p.startswith("R1") and "ui" in p for p in problems)
assert sum(p.startswith("R2") for p in problems) == 3

PINNED = {"permissions": {}, "jobs": {"x": {"steps": [
    {"uses": "actions/checkout@0123456789abcdef0123456789abcdef01234567"}]}}}
assert audit_workflow(PINNED) == []
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** `"actions/checkout@v4.2.2".partition("@")` întoarce `("actions/checkout", "@", "v4.2.2")`. Pentru versiunea majoră, `re.match(r"v?(\d+)", ref)`.

#### 🕵️ Ochiul de Tester: testele de verificare sunt și ele cod

Testele Provocării 2 conțin o capcană clasică pe care am evitat-o intenționat. Un test scris „naiv”, de forma `try: login_as(...); raise AssertionError("trebuia să pice") except AssertionError: pass`, **trece mereu**: propriul `AssertionError` este prins de același `except`. Am folosit în schimb o variabilă (`failed_clearly`) și am verificat-o după bloc. Testează-ți testele: strică intenționat soluția și confirmă că testul pică.

## Capitolul 8: Recapitulare, Concluzii și Misiunea Finală 🎯

::: info 🧠 Perspectivă
Ai ajuns la finalul cursului „Python for Test Automation”. Ai pornit, în Sesiunea 1, de la variabile, string-uri și expresii regulate, iar acum ai un framework complet, cu teste unitare, de API și de interfață, rapoarte Allure și integrare continuă. Mai important decât orice bibliotecă este modul de gândire: fiecare test trebuie să poată pica, fiecare eșec trebuie să spună o poveste clară, iar fiecare rulare trebuie să fie reproductibilă. Uneltele se vor schimba; principiile acestea rămân.
:::


### 8.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| Selene | strat peste Selenium: așteptări implicite, elemente leneșe, condiții lizibile | a amesteca `time.sleep()` cu `should()` |
| Versiuni | Selene 2.0.0rc10 este *pre-release* | dependențe nefixate în `requirements.txt` |
| `should` + `be`/`have` | verificare repetată până la `timeout` | `have.text` (conține) în loc de `have.exact_text` |
| Colecții | `browser.all(...)`, `element_by`, `have.size` | XPath-uri lungi, greu de diagnosticat |
| Selenium vs. Selene | aceeași mașină, altă „cutie de viteze” | `header.text` citit o singură dată |
| Page Object Model | teste = *ce*, pagini = *cum*, componente reutilizabile | selectori direct în teste |
| Fixture-uri | `app` configurează și închide browserul | browser deschis și neînchis după eșec |
| Allure | pași, metadate, atașamente, mediu | rapoarte fără capturi de ecran |
| GitHub Actions | unit → UI → raport, `if: always()` | rezultate pierdute exact când testele pică |
| Securitatea CI | `permissions` minime, secrete ascunse, acțiuni fixate | `echo ${{ secrets.X }}`, tag-uri mutabile |
| Teste instabile | sincronizare, date, ordine, mediu, selectori | re-rulări care ascund problema |

### 8.2 Misiunea finală: proiectul de portofoliu

1. **Creează repository-ul** `qualiadept-python-for-testing` pe contul tău GitHub, public, și urcă arhiva `QA_Python_Framework_Final.zip` (despachetată).
2. **Rulează local** `pytest -m unit`, apoi `pytest -m ui -k login` cu `HEADLESS=false`, ca să vezi browserul lucrând.
3. **Activează GitHub Actions** și verifică prima rulare. Descarcă artefactul `allure-report` și deschide raportul.
4. **Adaugă insigna (badge)** de status în README: `![tests](https://github.com/<utilizator>/qualiadept-python-for-testing/actions/workflows/tests.yml/badge.svg)`.
5. **Extinde framework-ul** cu `AddEmployeePage` (exercițiul din Capitolul 4) și cu un test de API care creează o comandă în Simple Books API (Sesiunea 7).
6. **Strică intenționat** un selector într-un Pull Request și confirmă că pipeline-ul devine roșu, iar raportul Allure conține captura de ecran.
7. **Scrie un README de portofoliu**: ce testează proiectul, cum se rulează, ce ai învățat, ce ai face diferit. Un recrutor citește README-ul înainte de cod.

![Foto 6 — Panoul „Is your company hiring?” de la Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_hiring.jpg)
<span class="image-caption">**Foto 6** — Panoul „Is your company hiring?” de la Selenium Conference 2013, pe care companiile își notau pozițiile deschise pentru specialiști în automatizare. Un repository public, cu teste care rulează și un raport clar, este cea mai bună carte de vizită la un astfel de panou. Sursa: Zeljko.filipin, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 8.3 Ce urmează

- **Playwright pentru Python**: același mod de gândire (așteptări automate, locatori leneși), cu un motor diferit. Vei recunoaște imediat conceptele din această sesiune.
- **Teste în paralel** cu `pytest-xdist`: doar dacă testele sunt cu adevărat independente.
- **Contract testing** și **testare de performanță**, pe baza testelor de API din Sesiunea 7.
- **Certificarea ISTQB Advanced Test Automation Engineer**, care formalizează exact arhitectura construită aici: stratul de testare, adaptoarele, raportarea.

> 💡 Știai că? Arhiva `QA_Python_Sesiunea_10_Cod_Sursa.zip` conține framework-ul acestei sesiuni, provocările, soluțiile și testele lor. Arhiva `QA_Python_Framework_Final.zip` reunește codul tuturor celor 10 sesiuni într-un singur repository, gata de publicat pe GitHub.

## Capitolul Bonus: Când Pipeline-ul Devine Ținta 🛡️

::: info 🧠 Perspectivă
În toată sesiunea am tratat pipeline-ul CI ca pe un aliat: rulează testele, păstrează rapoartele, ne avertizează. Cele trei povești de mai jos arată cealaltă față: un pipeline, o acțiune GitHub sau un sistem de monitorizare compromis ori „orb” poate face mai mult rău decât orice defect din aplicație. Pentru un QA Automation Engineer, lecția este dublă: protejează-ți propria infrastructură de test și testează și ce *nu* se vede, nu doar ce se vede.
:::


### B.1 tj-actions/changed-files: tag-ul care a fost mutat (martie 2025)

`tj-actions/changed-files` era o acțiune GitHub populară, folosită, conform avizului de securitate GitHub, în **peste 23.000 de repository-uri**, ca să afle ce fișiere s-au schimbat într-un commit. Pe 14 martie 2025, atacatorii au obținut acces la repository-ul acțiunii și au **mutat retroactiv tag-urile de versiune** (inclusiv cele „majore”, de tipul `@v45`) pe un commit malițios.

Codul malițios citea memoria procesului runner-ului și **scria secretele în logurile workflow-ului**: token-uri, chei de acces, parole. Pentru repository-urile publice, logurile erau vizibile oricui. Incidentul a primit identificatorul **CVE-2025-30066**, iar fereastra de expunere a fost estimată la aproximativ 15 ore.

Cine fixase acțiunea pe SHA-ul complet al unui commit sigur nu a fost afectat: un SHA nu poate fi mutat. Cine folosea un tag, chiar și unul „exact”, a rulat automat codul atacatorului.

**Lecția pentru tester:** referința `@v7` dintr-un workflow este o promisiune, nu o garanție. Pentru acțiunile terților, fixează SHA-ul și lasă un instrument (Dependabot, Renovate) să propună actualizările prin Pull Request. Regula R2 din Provocarea 4 acceptă exact acest caz.

![Fig. 15 — Tag vs. SHA: de ce contează cum fixezi o acțiune GitHub](/images/sessions/python-for-testing/py_s10/fig15_tag_vs_sha.png)
<span class="image-caption">**Fig. 15** — Tag vs. SHA: de ce contează cum fixezi o acțiune GitHub:</span>

- **Stânga**: un tag (`@v45`) este doar o etichetă. Cine are drept de scriere în repository-ul acțiunii o poate muta pe alt commit, iar toate workflow-urile care o folosesc vor rula, din acel moment, codul nou.
- **Dreapta**: un SHA complet identifică un singur commit, pentru totdeauna. Codul rulat azi este exact codul revizuit ieri.
- **Compromisul**: SHA-urile sunt greu de citit, așa că adaugă un comentariu cu versiunea (`# v45.0.6`) și lasă Dependabot să propună actualizările, care trec apoi prin aceleași teste.

![Foto 7 — Cutia poștală a biroului GitHub din Amsterdam](/images/sessions/python-for-testing/photos/py_s10_github_letterbox.jpg)
<span class="image-caption">**Foto 7** — Cutia poștală a biroului GitHub din Spuistraat, Amsterdam. Platforma pe care rulează milioane de pipeline-uri este, în același timp, o țintă pentru atacurile asupra „lanțului de aprovizionare” software. Sursa: Rrustema, Wikimedia Commons, licență CC0.</span>

### B.2 SolarWinds: când build-ul semnează codul atacatorului (2020)

SolarWinds produce Orion, o platformă de monitorizare a rețelelor folosită de mii de companii și instituții guvernamentale. În 2020, atacatorii au plasat pe serverul de build al companiei un program numit **SUNSPOT**. Acesta urmărea procesul de compilare și, exact în momentul potrivit, înlocuia un fișier sursă cu o variantă care conținea backdoor-ul **SUNBURST**, apoi punea fișierul original la loc.

Rezultatul: între martie și iunie 2020, actualizări Orion **perfect legitime**, compilate de pipeline-ul oficial și **semnate digital** de SolarWinds, conțineau codul atacatorului. Conform companiei, până la aproximativ **18.000 de clienți** au descărcat versiunile afectate, deși activitatea ulterioară a atacatorilor s-a concentrat pe un număr mult mai mic de ținte. Atacul a devenit public în decembrie 2020.

**Lecția pentru tester:** codul sursă poate fi corect, iar testele pot trece, și totuși produsul livrat poate fi compromis, dacă **procesul de build** nu este protejat. Pipeline-ul este și el producție: acces restrâns, joburi izolate, verificarea integrității artefactelor. Un test util, adesea uitat, compară ce s-a construit cu ce s-a revizuit.

![Foto 8 — Rânduri de servere într-un centru de date](/images/sessions/python-for-testing/photos/py_s10_datacenter.jpg)
<span class="image-caption">**Foto 8** — Rânduri de servere într-un centru de date. Serverele de build și runner-ele CI arată exact ca acestea și au, adesea, acces la cele mai sensibile secrete ale unei organizații. Sursa: Carl Lender, Wikimedia Commons, licență CC BY 2.0.</span>

### B.3 Equifax: sistemul de monitorizare care nu mai vedea nimic (2017)

În 2017, atacatorii au pătruns în rețeaua Equifax, una dintre cele trei mari agenții de raportare a creditelor din SUA, printr-o vulnerabilitate a framework-ului Apache Struts (**CVE-2017-5638**). Corecția era disponibilă de aproximativ două luni, dar nu fusese aplicată pe serverul afectat. Datele a aproximativ **147 de milioane de persoane** au fost expuse.

Partea cea mai instructivă pentru un tester vine din rapoartele oficiale ulterioare: dispozitivul care inspecta traficul de rețea și care ar fi trebuit să observe volumele mari de date ieșite din rețea **nu mai funcționa de aproximativ 19 luni**, pentru că un certificat digital de care avea nevoie **expirase**. Sistemul de supraveghere exista, părea în regulă, dar nu mai vedea nimic. Când certificatul a fost reînnoit, în iulie 2017, traficul suspect a fost observat aproape imediat.

**Lecția pentru tester:** un pipeline verde nu înseamnă neapărat că testele au rulat. O suită în care `pytest` colectează 0 teste, un marcaj greșit care exclude toate testele de UI sau un job sărit în tăcere arată la fel de „verde” ca o suită perfectă. Verifică și **instrumentele de verificare**: numărul de teste rulate trebuie să apară în raport (Allure îl arată pe prima pagină), iar o scădere bruscă trebuie să fie o alarmă, nu un motiv de bucurie.

::: tip 💡 Analogia QualiAdept: „Detectorul de fum fără baterie”
Un detector de fum cu bateria descărcată arată exact ca unul funcțional: e pe tavan, are beculețul, e „acolo”. Abia când e nevoie de el descoperi că tăcerea nu însemna siguranță. De aceea detectoarele au un buton de test și emit un semnal când bateria e slabă. Suita ta de teste are nevoie de același buton: un test care pică intenționat (Capitolul 4), numărul de teste în raport, o alarmă când pipeline-ul nu a rulat de două zile.
:::


## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările: unde ai tratat altfel excepțiile, ce mesaje de eroare ai ales, cât de ușor de citit este codul pentru un coleg.
:::


### A.1 Soluția Provocării 1

```python
import time


def wait_until(condition, timeout=4.0, poll=0.1, clock=None, sleep=None):
    clock = clock or time.monotonic
    sleep = sleep or time.sleep
    deadline = clock() + timeout
    attempts, last_error = 0, None
    while True:
        attempts += 1
        try:
            if condition():
                return attempts
            last_error = None
        except Exception as error:          # elementul lipsește încă: mai încercăm
            last_error = error
        if clock() >= deadline:
            reason = f"; ultima eroare: {last_error!r}" if last_error else ""
            raise TimeoutError(f"Condiția nu s-a îndeplinit în {timeout} s ({attempts} încercări){reason}")
        sleep(poll)
```

### A.2 Soluția Provocării 2

```python
class DashboardPage:
    HEADER = "h6.oxd-topbar-header-breadcrumb-module"

    def __init__(self, browser):
        self.browser = browser

    def title(self):
        return self.browser.text_of(self.HEADER)


class LoginPage:
    URL = "/web/index.php/auth/login"
    USERNAME, PASSWORD = "[name=username]", "[name=password]"
    SUBMIT, ERROR = "button[type=submit]", ".oxd-alert-content-text"

    def __init__(self, browser):
        self.browser = browser

    def open(self):
        self.browser.open(self.URL)
        return self

    def _submit(self, username, password):
        self.browser.fill(self.USERNAME, username)
        self.browser.fill(self.PASSWORD, password)
        self.browser.click(self.SUBMIT)

    def login_as(self, username, password):
        self._submit(username, password)
        if "/dashboard" not in (self.browser.url or ""):
            raise AssertionError(f"Nu am ajuns pe Dashboard după login ca {username!r}; URL: {self.browser.url}")
        return DashboardPage(self.browser)

    def login_expecting_error(self, username, password):
        self._submit(username, password)
        error = self.browser.text_of(self.ERROR)
        if error is None:
            raise AssertionError("Mă așteptam la un mesaj de eroare, dar nu a apărut")
        return error
```

### A.3 Soluția Provocării 3

```python
import re

REPORT = []
_STACK = []
_PLACEHOLDER = re.compile(r"\{(\w+)\}")


def step(title):
    def decorator(func):
        def wrapper(*args, **kwargs):
            name = _PLACEHOLDER.sub(lambda m: str(kwargs.get(m.group(1), m.group(0))), title)
            node = {"title": name, "status": "passed", "children": []}
            (_STACK[-1]["children"] if _STACK else REPORT).append(node)
            _STACK.append(node)
            try:
                return func(*args, **kwargs)
            except Exception:
                node["status"] = "failed"
                raise
            finally:
                _STACK.pop()
        return wrapper
    return decorator
```

### A.4 Soluția Provocării 4

```python
import re

MIN_MAJOR = {"actions/checkout": 5, "actions/setup-python": 6,
             "actions/upload-artifact": 5, "actions/download-artifact": 5}
FULL_SHA = re.compile(r"^[0-9a-f]{40}$")
SECRET_ECHO = re.compile(r"echo\s+.*\$\{\{\s*secrets\.", re.IGNORECASE)


def audit_workflow(wf: dict) -> list:
    problems = []
    if "permissions" not in wf:
        problems.append("R4 workflow: lipsește blocul permissions (privilegiu minim)")
    for job_name, job in wf.get("jobs", {}).items():
        steps = job.get("steps", [])
        if not any(s.get("uses", "").startswith("actions/checkout@") for s in steps):
            problems.append(f"R1 {job_name}: lipsește actions/checkout")
        for s in steps:
            action, _, ref = s.get("uses", "").partition("@")
            if action in MIN_MAJOR and not FULL_SHA.match(ref):
                match = re.match(r"v?(\d+)", ref)
                if match is None or int(match.group(1)) < MIN_MAJOR[action]:
                    problems.append(f"R2 {job_name}: {action}@{ref} este prea veche (minim v{MIN_MAJOR[action]})")
            path = str(s.get("with", {}).get("path", ""))
            if action == "actions/upload-artifact" and "results" in path and "always()" not in str(s.get("if", "")):
                problems.append(f"R3 {job_name}: rezultatele se păstrează doar dacă testele trec (lipsește if: always())")
            if SECRET_ECHO.search(s.get("run", "")):
                problems.append(f"R5 {job_name}: un pas afișează un secret în log")
    return problems
```

<script setup>
const challenge1Initial = `def evaluate_selene_checks(element: dict, checks: list[str]) -> str:
    # TODO: Verifică fiecare condiție din checks în ordine:
    # 'be.visible' -> element['visible']
    # 'be.enabled' -> element['enabled']
    # 'have.exact_text:<txt>' -> element['text'] == <txt>
    # 'have.text:<txt>' -> <txt> in element['text']
    # Returnează 'OK' sau prima condiție care pică
    pass

el = {"visible": True, "enabled": True, "text": "Dashboard"}
print(evaluate_selene_checks(el, ["be.visible", "have.exact_text:Dashboard"]))
`

const challenge1TestCases = [
  {
    "name": "Toate condițiile trec",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': True, 'text': 'Dashboard'}, ['be.visible', 'be.enabled', 'have.exact_text:Dashboard'])",
    "expected": "OK"
  },
  {
    "name": "Pică la exact_text",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': True, 'text': 'Dashboard v2'}, ['be.visible', 'have.exact_text:Dashboard'])",
    "expected": "have.exact_text:Dashboard"
  },
  {
    "name": "Trece la have.text (substring)",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': False, 'text': 'Welcome Admin'}, ['be.visible', 'have.text:Admin'])",
    "expected": "OK"
  },
  {
    "name": "Element ascuns pică prima condiție",
    "call": "evaluate_selene_checks({'visible': False, 'enabled': True, 'text': 'OK'}, ['be.visible', 'be.enabled'])",
    "expected": "be.visible"
  }
]

const challenge1Solution = `def evaluate_selene_checks(element: dict, checks: list[str]) -> str:
    for check in checks:
        if check == "be.visible":
            if not element.get("visible"):
                return check
        elif check == "be.enabled":
            if not element.get("enabled"):
                return check
        elif check.startswith("have.exact_text:"):
            expected = check.split(":", 1)[1]
            if element.get("text") != expected:
                return check
        elif check.startswith("have.text:"):
            expected = check.split(":", 1)[1]
            if expected not in element.get("text", ""):
                return check
    return "OK"
`

const challenge2Initial = `def evaluate_ci_gate(report: dict) -> str:
    # TODO: 'FAIL' dacă total == 0 sau failed > 0 sau duration_sec > 600
    # TODO: 'WARN' dacă flaky > 0
    # TODO: 'PASS' în rest
    pass

print(evaluate_ci_gate({"total": 26, "passed": 26, "failed": 0, "flaky": 0, "duration_sec": 140}))
`

const challenge2TestCases = [
  {
    "name": "Pipeline verde curat (PASS)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 0, 'duration_sec': 140})",
    "expected": "PASS"
  },
  {
    "name": "Fără eșecuri dar cu teste flaky (WARN)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 2, 'duration_sec': 180})",
    "expected": "WARN"
  },
  {
    "name": "Un test picat (FAIL)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 25, 'failed': 1, 'flaky': 0, 'duration_sec': 120})",
    "expected": "FAIL"
  },
  {
    "name": "Suită prea lentă > 600s (FAIL)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 0, 'duration_sec': 650})",
    "expected": "FAIL"
  },
  {
    "name": "Zero teste rulate (FAIL)",
    "call": "evaluate_ci_gate({'total': 0, 'passed': 0, 'failed': 0, 'flaky': 0, 'duration_sec': 5})",
    "expected": "FAIL"
  }
]

const challenge2Solution = `def evaluate_ci_gate(report: dict) -> str:
    if report["total"] == 0 or report["failed"] > 0 or report["duration_sec"] > 600:
        return "FAIL"
    if report["flaky"] > 0:
        return "WARN"
    return "PASS"
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează **condițiile fluente de tip Selene (`be.*` / `have.*`) și evaluarea unui Quality Gate CI/CD** direct în browser.

### Provocarea 1: Evaluator de Condiții Fluente (Stil Selene)
**Scenariu:** În Selene scrii lanțuri lizibile: `be.visible`, `be.enabled`, `have.exact_text:Dashboard` sau `have.text:Dash`. Când o condiție pică, Selene se oprește și raportează exact ce nu s-a îndeplinit.  
**Cerință:** Implementează `evaluate_selene_checks(element: dict, checks: list[str]) -> str` care verifică condițiile pe rând și returnează `'OK'` dacă toate trec, sau prima condiție care pică (ex: `'have.exact_text:Dashboard'`).

<PythonCompiler
  challenge-id="py-s10-c1"
  title="Provocarea 1: Evaluator de Condiții Fluente (Stil Selene)"
  description="Simulează evaluarea lanțurilor de condiții `be.*` și `have.*` din Selene."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Iterează prin checks: pentru 'be.visible' verifică element['visible'], pentru 'have.exact_text:X' verifică element['text'] == X, pentru 'have.text:X' verifică X in element['text']."
/>

---

### Provocarea 2: Evaluator Quality Gate pentru GitHub Actions
**Scenariu:** La finalul rulării în GitHub Actions, un quality gate analizează raportul Allure (`{'total': int, 'passed': int, 'failed': int, 'flaky': int, 'duration_sec': int}`).  
**Cerință:** Implementează `evaluate_ci_gate(report: dict) -> str`: returnează `'FAIL'` dacă `total == 0`, `failed > 0` sau `duration_sec > 600`; returnează `'WARN'` dacă `failed == 0` dar `flaky > 0`; altfel returnează `'PASS'`.

<PythonCompiler
  challenge-id="py-s10-c2"
  title="Provocarea 2: Evaluator Quality Gate pentru GitHub Actions"
  description="Implementează decizia automată PASS / WARN / FAIL pentru un pipeline CI/CD."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Verifică întâi condițiile de FAIL (total == 0 or failed &gt; 0 or duration_sec &gt; 600), apoi flaky &gt; 0 pentru WARN, altfel PASS."
/>
