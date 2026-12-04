# Sesiunea 9: Așteptări Explicite & Interacțiuni Web Avansate

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-9.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-9-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea:

- explica de ce testele UI pică „uneori” și ce înseamnă o problemă de **sincronizare** între test și browser;
- recunoaște capcana `time.sleep()` și calcula cât timp și câtă stabilitate pierzi din cauza ei;
- înțelege ce face `implicitly_wait()`, de ce nu se amestecă niciodată cu așteptările explicite și de ce valoarea ei recomandată este 0;
- folosi `WebDriverWait` cu `expected_conditions` și scrie condiții proprii, inclusiv pentru tabelul PIM din OrangeHRM;
- lucra cu **ferestre și tab-uri multiple**, cu **alerte native** (alert, confirm, prompt) și cu **iFrame-uri**, inclusiv imbricate;
- alege corect între clasa `Select` (dropdown-uri native) și un Page Object pentru dropdown-urile construite din `div`-uri, ca în OrangeHRM;
- seta checkbox-uri într-un mod idempotent, derula pagina cu **JavaScript Executor** și ști când un click prin JavaScript ascunde un bug;
- salva automat o **captură de ecran** și codul HTML al paginii pentru fiecare test picat, cu un *hook* pytest în `conftest.py`.
:::

> 💡 Știai că? Fiecare comportament descris în această sesiune a fost verificat **live**, în decembrie 2026, pe demo-ul OrangeHRM și pe site-ul de exerciții `https://the-internet.herokuapp.com`. API-urile Selenium au fost verificate pe documentația oficială (versiunea curentă: 4.53), iar hook-ul pytest pe documentația oficială pytest. Exemplele care nu au nevoie de browser au fost rulate, cu rezultatele în comentariile `# → ...`. Ele folosesc un **ceas simulat**, așa că rulează instantaneu, chiar dacă „așteaptă” zeci de secunde.

---

## Capitolul 1: De ce Pică Testele „Uneori”: Sincronizarea 🕰️

::: info 🧠 Perspectivă
În Sesiunea 8 am pus în `WebBasePage` un `WebDriverWait` și am promis că îl explicăm mai târziu. Acum e momentul. Cea mai frecventă plângere despre testele UI nu este „testul a găsit un bug”, ci „testul pică din când în când, fără motiv”. Aproape de fiecare dată, motivul există și are un nume: **sincronizare**. Testul și browserul sunt doi alergători care nu se văd unul pe altul. Dacă testul ajunge la linia de sosire înaintea paginii, pică. În această sesiune învățăm să-l facem să aștepte exact cât trebuie, nici mai mult, nici mai puțin.
:::


### 1.1 Pagina nu e gata când `get()` se întoarce

În Sesiunea 8 ai văzut că `driver.get()` așteaptă încărcarea documentului. O aplicație modernă, precum OrangeHRM (construită cu Vue.js), își continuă însă viața mult după acel moment:

![Fig. 1 — Ce se întâmplă după ce driver.get() se întoarce](/images/sessions/python-for-testing/py_s9/fig01_page_timeline.png)
<span class="image-caption">**Fig. 1** — Ce se întâmplă după ce `driver.get()` se întoarce:</span>

- **0 ms, `get()` se întoarce**: documentul HTML e încărcat (`document.readyState == "complete"`), dar formularul poate fi încă gol.
- **Câteva sute de ms, JavaScript construiește interfața**: Vue creează câmpurile, butoanele și meniul.
- **Cereri către server (AJAX)**: tabelul PIM își cere datele printr-un API. Până vine răspunsul, pe ecran apare un indicator de încărcare (`.oxd-table-loader`, verificat live).
- **Randare finală**: rândurile apar, animațiile se termină, butoanele devin clicabile.
- **Pentru tester**: între „documentul s-a încărcat” și „elementul meu e gata de folosit” trec, de regulă, între zeci de milisecunde și câteva secunde, iar durata **variază la fiecare rulare**.

Pe demo-ul OrangeHRM am văzut live exact acest film: după ce apeși **Search** în PIM, rândurile vechi ale tabelului dispar din DOM, apare `.oxd-table-loader` cu un `.oxd-loading-spinner`, iar după o fracțiune de secundă apar rândurile noi și textul „(2) Records Found”. Un test care citește tabelul imediat după click vede, după caz, rândurile vechi, un tabel gol sau rândurile noi. Rezultatul depinde de cât de repede a răspuns serverul în acea secundă.

### 1.2 Testul *flaky*: când același cod dă rezultate diferite

Un test **instabil** (*flaky*) este un test care, pe **același cod** și în **același mediu**, uneori trece și alteori pică. În Capitolul Bonus vei vedea cât de mare este problema la scara Google: aproximativ 16% dintre teste aveau un anumit grad de instabilitate. Cauzele tipice în testele UI:

| Cauză | Exemplu pe aplicațiile noastre | Soluția din această sesiune |
|---|---|---|
| Elementul nu există încă | Formularul de login Vue, imediat după `get()` | Așteptare explicită de prezență/vizibilitate (Cap. 4) |
| Elementul există, dar e ascuns | `#finish` pe `/dynamic_loading/1`, cu `display:none` | Așteptare de vizibilitate, nu de prezență (Cap. 4.4) |
| Elementul e acoperit | Un spinner peste tabel | `element_to_be_clickable` / `invisibility_of_element_located` |
| Datele sunt vechi | Rândurile PIM de dinaintea căutării | Așteptarea „învechirii” (`staleness_of`) rândului vechi (Cap. 11) |
| Contextul greșit | Elementul e într-un iFrame sau în altă fereastră | `switch_to.frame()` / `switch_to.window()` (Cap. 5 și 7) |
| Un dialog blochează pagina | Alerta JavaScript nativă | `switch_to.alert` (Cap. 6) |

### 1.3 Cursa dintre test și browser, simulată

Ca să vedem fenomenul fără browser, construim o **pagină simulată** în care butonul de login apare abia după 350 ms, și un **ceas simulat**: timpul trece doar când cineva „doarme”. Așa, exemplele rulează instantaneu și dau de fiecare dată același rezultat. Blocurile offline din această sesiune se rulează **în ordine**, în același fișier sau în aceeași sesiune Python.

```python
class FakeClock:
    """Un ceas simulat: timpul trece doar când cineva „doarme”. Exemplele rulează instantaneu."""

    def __init__(self):
        self.now = 0.0

    def sleep(self, seconds):
        self.now += seconds


class NoSuchElementException(Exception):
    """Aceeași idee ca selenium.common.exceptions.NoSuchElementException."""


class FakeVuePage:
    """Imită o pagină Vue: elementul căutat apare abia după `render_ms` milisecunde."""

    def __init__(self, clock, render_ms):
        self.clock, self.render_ms = clock, render_ms

    def find_element(self, by, value):
        if self.clock.now * 1000 < self.render_ms:
            raise NoSuchElementException(f"no such element: {value} (t={self.clock.now:.2f}s)")
        return f"<button {value}>"


clock = FakeClock()
page = FakeVuePage(clock, render_ms=350)
try:
    page.find_element("css selector", "button[type='submit']")
except NoSuchElementException as e:
    print("Imediat după get():", e)
clock.sleep(0.5)
print("După 0,5 s:", page.find_element("css selector", "button[type='submit']"))
# → Imediat după get(): no such element: button[type='submit'] (t=0.00s)
# → După 0,5 s: <button button[type='submit']>
```

Același cod, două rezultate diferite, în funcție de un singur lucru: **momentul** în care întrebăm. În browserul real, `render_ms` nu e fix. E 200 ms pe laptopul tău, 900 ms pe serverul de CI încărcat, 3 secunde în ziua în care demo-ul OrangeHRM e aglomerat.

::: tip 💡 Analogia QualiAdept: „Trenul și peronul”
Pe panoul gării scrie: „Trenul spre Brașov, ora 12:44, linia 7”. Ora de pe panou este o **estimare**, nu o garanție. Călătorul neatent sare din vagonul în care stă exact la 12:44, fie că trenul a ajuns în gară, fie că nu. Călătorul atent se uită pe geam și coboară **când trenul a oprit și ușile s-au deschis**. Un test bun este călătorul atent: nu coboară la o oră anume, ci atunci când condiția este îndeplinită.
:::


![Foto 1 — Panoul de plecări din gara Berlin Ostbahnhof](/images/sessions/python-for-testing/photos/py_s9_departure_board.jpg)
<span class="image-caption">**Foto 1** — Panoul de plecări din gara Berlin Ostbahnhof. Orele afișate sunt o promisiune, iar întârzierile apar chiar alături, în dreapta, în coloana de observații. La fel, o pagină web nu are o oră fixă la care „e gata”. Sursa: Tony Webster, Wikimedia Commons, licență CC BY-SA 4.0.</span>

#### 🕵️ Ochiul de Tester: „rulează-l din nou până iese verde” nu e o soluție

Când un test pică în CI și trece la a doua rulare, tentația este să adaugi o reîncercare automată (*retry*) și să mergi mai departe. Reîncercarea ascunde problema, dar nu o rezolvă, ba mai rău, poate ascunde un bug real de performanță sau de concurență din aplicație. Regula QualiAdept: un test *flaky* se tratează ca un **defect al testului**. Îl analizezi (captura de ecran de la eșec, Capitolul 10, te ajută enorm), găsești condiția pe care o aștepta implicit și o transformi într-o așteptare explicită.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultima aplicație web pe care ai testat-o manual. Enumeră trei momente în care, ca om, ai așteptat ceva fără să-ți dai seama: un spinner, o listă care se încarcă, un buton care devine activ. Pentru fiecare, scrie ce element sau ce stare ar putea verifica un test ca să știe că poate merge mai departe.

## Capitolul 2: Capcana `time.sleep()` ⏳

::: info 🧠 Perspectivă
Prima soluție la care se gândește oricine este o pauză: „pun `time.sleep(2)` după click și gata”. Funcționează azi, pe laptopul tău. Este, de fapt, cea mai scumpă linie de cod dintr-un framework de automatizare, pentru că eșuează în ambele direcții: e **prea scurtă** în zilele lente și **prea lungă** în toate celelalte.
:::


### 2.1 De ce o pauză fixă eșuează în ambele direcții

- **Prea scurtă**: dacă pagina are nevoie de 2,1 secunde, iar tu aștepți 2, testul pică. Pe CI, sub sarcină, se întâmplă des.
- **Prea lungă**: dacă pagina are nevoie de 0,4 secunde, ai pierdut 1,6 secunde. Înmulțește cu fiecare pas al fiecărui test, la fiecare rulare.

Să măsurăm, pe 1000 de rulări simulate, în care pagina are nevoie de un timp aleator între 0,3 și 1,6 secunde (am fixat „sămânța” generatorului ca să obții exact aceleași numere):

```python
import random

rng = random.Random(2026)                                   # sămânță fixă: rezultate reproductibile
load_times = [rng.uniform(0.3, 1.6) for _ in range(1000)]   # 1000 de rulări, încărcare între 0,3 și 1,6 s


def with_sleep(seconds):
    failures = sum(1 for t in load_times if t > seconds)
    return failures, seconds * len(load_times)


def with_polling(poll=0.25):
    total = 0.0
    for t in load_times:
        waited = 0.0
        while waited < t:          # verificăm din 0,25 în 0,25 s, până apare elementul
            waited += poll
        total += waited
    return 0, total


for label, (fail, total) in [("sleep(1)", with_sleep(1)), ("sleep(2)", with_sleep(2)),
                             ("polling 0,25 s", with_polling())]:
    print(f"{label:<15} eșecuri: {fail:>3} / 1000   timp total de așteptare: {total / 60:5.1f} min")
# → sleep(1)        eșecuri: 457 / 1000   timp total de așteptare:  16.7 min
# → sleep(2)        eșecuri:   0 / 1000   timp total de așteptare:  33.3 min
# → polling 0,25 s  eșecuri:   0 / 1000   timp total de așteptare:  17.9 min
```

Concluzia e brutală. `sleep(1)` pică aproape în jumătate din rulări. `sleep(2)` nu pică, dar te costă aproape dublu față de o așteptare care verifică periodic condiția. Iar așteptarea periodică (*polling*) are ambele avantaje: nu pică și pierde, în medie, cel mult un interval de verificare.

![Fig. 2 — time.sleep() vs. așteptarea cu verificare periodică](/images/sessions/python-for-testing/py_s9/fig02_sleep_vs_polling.png)
<span class="image-caption">**Fig. 2** — `time.sleep()` vs. așteptarea cu verificare periodică:</span>

- **Sus, `sleep(2)` într-o zi rapidă**: elementul apare la 0,4 s, dar testul doarme până la 2 s. Timpul gri e pierdut.
- **Mijloc, `sleep(2)` într-o zi lentă**: elementul apare la 2,3 s, testul se trezește la 2 s și pică.
- **Jos, așteptarea explicită**: testul verifică la fiecare 0,5 s și merge mai departe la prima verificare reușită. Limita de 10 s este doar o plasă de siguranță, nu timpul normal de așteptare.
- **Pentru tester**: în așteptarea explicită, *timeout*-ul mare nu încetinește testele care trec. Contează doar pentru cele care pică.

### 2.2 Costul real, la scara unei suite

Un calcul de birou, pentru o suită modestă: 300 de teste UI, fiecare cu 4 pauze de câte 2 secunde.

```python
tests, sleeps_per_test, seconds = 300, 4, 2
per_run = tests * sleeps_per_test * seconds
runs_per_day = 6                     # la fiecare push important + rularea de noapte
print(f"Pe rulare: {per_run / 60:.0f} min de somn; pe zi: {per_run * runs_per_day / 3600:.0f} h; "
      f"pe an (250 de zile lucrătoare): {per_run * runs_per_day * 250 / 3600:.0f} h")
# → Pe rulare: 40 min de somn; pe zi: 4 h; pe an (250 de zile lucrătoare): 1000 h
```

O mie de ore pe an în care serverele de CI nu fac nimic altceva decât să aștepte, iar dezvoltatorii așteaptă și ei rezultatul ca să-și poată livra codul.

> 💡 Știai că? Există o singură situație în care `time.sleep()` e acceptabil într-un test: când **chiar** testezi trecerea timpului. De exemplu, verifici că o sesiune expiră după exact 30 de secunde de inactivitate. Chiar și atunci, într-un proiect matur, preferi un ceas controlabil (exact ca `FakeClock` din exemplele noastre) în locul așteptării reale.

::: tip 💡 Analogia QualiAdept: „Clepsidra de la bucătărie”
Rețeta spune „fierbe pastele 8 minute”. Bucătarul începător întoarce clepsidra și scoate pastele când s-a scurs nisipul, fie că sunt fierte, fie că nu. Bucătarul cu experiență **gustă** din minut în minut, începând cu minutul 6, și le scoate exact când sunt *al dente*. Clepsidra e `time.sleep()`: măsoară timpul, nu starea. Gustatul este așteptarea explicită: verifică starea, la intervale scurte.
:::


![Foto 2 — O clepsidră cu nisip](/images/sessions/python-for-testing/photos/py_s9_hourglass.jpg)
<span class="image-caption">**Foto 2** — O clepsidră cu nisip. Măsoară perfect trecerea timpului, dar nu știe nimic despre ce se întâmplă în oală. Sursa: John Morgan, Wikimedia Commons, licență CC BY 2.0.</span>

#### 🕵️ Ochiul de Tester: `sleep` în codul generat de AI

Cereți unui asistent AI „un test Selenium care așteaptă încărcarea paginii” și veți primi, foarte des, `time.sleep(3)`. Codul trece la prima rulare, deci pare corect. Este exact tipul de cod pe care regula de aur din Sesiunea 1 te învață să nu-l accepți: nu e greșit sintactic, e greșit **conceptual**. La code review, caută `time.sleep` în testele UI ca pe o greșeală gravă. Fiecare apariție trebuie justificată sau înlocuită cu o așteptare explicită.

#### 🧪 Exercițiu de reflexie

Rulează din nou simularea din 2.1, dar cu încărcări între 0,3 și **3** secunde (`rng.uniform(0.3, 3.0)`). Ce valoare de `sleep` ar trebui să alegi ca să nu ai niciun eșec? Cât timp pierzi în acest caz, față de varianta cu verificare periodică?

## Capitolul 3: Așteptarea Implicită și Capcanele Ei ⚠️

::: info 🧠 Perspectivă
Selenium oferă două mecanisme de așteptare, cu nume asemănătoare și comportamente foarte diferite. **Așteptarea implicită** este o setare globală a driverului: „când cauți un element și nu-l găsești, mai încearcă un timp”. Pare comodă, pentru că o setezi o dată și „merge peste tot”. Tocmai de aceea e periculoasă: ascunde sincronizarea în loc s-o facă vizibilă și interacționează imprevizibil cu așteptările explicite.
:::


### 3.1 Ce face `implicitly_wait()`

```python
from selenium import webdriver

driver = webdriver.Chrome()
driver.implicitly_wait(10)       # se aplică TUTUROR apelurilor find_element / find_elements din sesiune
```

| Proprietate | Comportament |
|---|---|
| Valoarea implicită | **0**: fără setare, `find_element` caută o singură dată și aruncă imediat `NoSuchElementException` |
| Unde se aplică | Pe toată sesiunea driverului, pentru fiecare `find_element` / `find_elements` |
| Ce așteaptă | Doar ca elementul să **existe în DOM**. Nu și să fie vizibil, activ sau clicabil |
| Ce nu acoperă | Alerte, ferestre noi, texte care se schimbă, URL-uri, elemente care trebuie să **dispară** |

### 3.2 Capcana nr. 1: verificarea absenței devine lentă

Un test verifică frecvent că ceva **nu** apare. De exemplu, după un login reușit, mesajul „Invalid credentials” nu trebuie să existe. Cu `implicitly_wait(10)`, `find_elements` care nu găsește nimic **așteaptă toate cele 10 secunde** înainte să întoarcă lista goală. Simulăm, cu ceasul din Capitolul 1:

```python
class ImplicitWaitDriver:
    """Imită find_elements cu implicitly_wait: dacă nu găsește nimic, mai încearcă până la timeout."""

    def __init__(self, clock, implicit, appears_at=None):
        self.clock, self.implicit, self.appears_at = clock, implicit, appears_at

    def find_elements(self, by, value):
        deadline = self.clock.now + self.implicit
        while True:
            if self.appears_at is not None and self.clock.now >= self.appears_at:
                return ["<div class='oxd-alert'>"]
            if self.clock.now >= deadline:
                return []
            self.clock.sleep(0.25)


clock = FakeClock()
driver_sim = ImplicitWaitDriver(clock, implicit=10)        # alerta nu apare niciodată: login reușit
start = clock.now
assert driver_sim.find_elements("css selector", ".oxd-alert") == []
print(f"Verificarea absenței a durat {clock.now - start:.1f} s")
# → Verificarea absenței a durat 10.0 s
```

Zece secunde pentru o verificare care, corect scrisă, durează câteva milisecunde. Înmulțit cu toate verificările de absență dintr-o suită, rezultatul e o suită „misterios de lentă”.

### 3.3 Capcana nr. 2: amestecul implicit + explicit

Documentația oficială Selenium dă un avertisment explicit: **nu amesteca așteptările implicite cu cele explicite**. Exemplul din documentație: cu o așteptare implicită de 10 secunde și una explicită de 15, un element care nu apare produce *timeout* abia după aproximativ 20 de secunde. Motivul: la fiecare verificare, așteptarea explicită apelează `find_element`, iar acesta „înghite” până la 10 secunde din cauza așteptării implicite. Simulăm aceeași logică:

```python
class TimeoutException(Exception):
    """Aceeași idee ca selenium.common.exceptions.TimeoutException."""


def explicit_wait(clock, condition, timeout, poll=0.5):
    """O buclă simplificată, cu aceeași logică precum WebDriverWait.until()."""
    end = clock.now + timeout
    while True:
        try:
            value = condition()
            if value:
                return value
        except NoSuchElementException:
            pass
        if clock.now > end:
            raise TimeoutException(f"timeout după {clock.now:.1f} s")
        clock.sleep(poll)


class SlowFindDriver:
    """find_element cu implicitly_wait: caută cât permite așteptarea implicită, apoi renunță."""

    def __init__(self, clock, implicit):
        self.clock, self.implicit = clock, implicit

    def find_element(self, by, value):
        self.clock.sleep(self.implicit)
        raise NoSuchElementException(value)


clock = FakeClock()
slow = SlowFindDriver(clock, implicit=10)
try:
    explicit_wait(clock, lambda: slow.find_element("css selector", "#missing"), timeout=15)
except TimeoutException as e:
    print("Ne-am așteptat la 15 s ->", e)
# → Ne-am așteptat la 15 s -> timeout după 20.5 s
```

![Fig. 3 — Ce se întâmplă când amesteci implicit (10 s) cu explicit (15 s)](/images/sessions/python-for-testing/py_s9/fig03_implicit_explicit_mix.png)
<span class="image-caption">**Fig. 3** — Ce se întâmplă când amesteci implicit (10 s) cu explicit (15 s):</span>

- **Prima verificare** a așteptării explicite pornește la 0 s. `find_element` caută timp de 10 s, apoi renunță.
- **La 10 s**, așteptarea explicită vede că mai are timp (limita e la 15 s) și face o pauză de 0,5 s.
- **A doua verificare** pornește la 10,5 s și „înghite” încă 10 s. Se termină la 20,5 s, mult după limita de 15 s.
- **Rezultatul**: *timeout* după aproximativ 20 de secunde în loc de 15. Cu alte valori sau alte drivere, întârzierea poate fi și mai greu de prezis.
- **Pentru tester**: un test care „ar trebui” să pice în 15 secunde și pică în 20 nu e o problemă cosmetică. Pe o suită întreagă, astfel de întârzieri se adună și fac imposibilă estimarea duratei unei rulări.

### 3.4 Regula QualiAdept

| Situație | Alegerea |
|---|---|
| Proiect nou | `implicitly_wait` rămâne la **0** (valoarea implicită). Toate așteptările sunt explicite, în Page Objects |
| Proiect moștenit cu `implicitly_wait(10)` peste tot | Nu adaugi așteptări explicite peste ea. Planifici migrarea: o elimini și pui așteptări explicite în `WebBasePage` |
| Verificarea absenței unui element | `find_elements(...) == []` **cu** implicit 0, sau `EC.invisibility_of_element_located` |
| Exemplu demonstrativ rapid (ca în Sesiunea 8, 4.2) | Acceptabil, cu condiția să nu ajungă în framework |

#### 🕵️ Ochiul de Tester: cine a setat așteptarea implicită?

Într-un proiect mare, `implicitly_wait` poate fi setat într-un loc la care nu te-ai gândi: o *fixture* veche, o clasă de bază, o funcție utilitară apelată o singură dată. Efectul lui persistă pe toată sesiunea driverului. Dacă vezi *timeout*-uri mai lungi decât cele scrise în cod, caută în tot proiectul `implicitly_wait` și `timeouts`. Poți citi valoarea curentă cu `driver.timeouts.implicit_wait` (proprietate disponibilă în Selenium 4).

::: tip 💡 Analogia QualiAdept: „Asistentul care așteaptă la fiecare ușă”
Ai un asistent căruia i-ai spus, în prima zi: „dacă nu găsești pe cineva, mai așteaptă 10 minute”. Regula sună rezonabil, până îl trimiți să verifice că sala de ședințe e **goală**. Asistentul stă cuminte 10 minute în fața sălii goale, pentru că așa i-ai spus. O regulă generală, aplicată fără context, transformă o verificare de o secundă într-una de zece minute.
:::


#### 🧪 Exercițiu de reflexie

Rulează simularea din 3.3 cu `implicit=3` și `timeout=15`. După câte secunde apare *timeout*-ul? Explică rezultatul pas cu pas, cu o foaie de hârtie și o axă a timpului, apoi compară-l cu varianta corectă, în care așteptarea implicită este 0.

## Capitolul 4: `WebDriverWait` și `expected_conditions` 🎯

::: info 🧠 Perspectivă
Așteptarea explicită formulează sincronizarea ca o **întrebare**: „așteaptă **până când** butonul Login e clicabil, dar cel mult 10 secunde”. E locală (o folosești exact unde e nevoie), e lizibilă (condiția are un nume) și e rapidă (merge mai departe la prima verificare reușită). Este unealta principală a acestei sesiuni și fundamentul pe care Selene (Sesiunea 10) îl automatizează complet.
:::


### 4.1 Anatomia unei așteptări explicite

```python
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

wait = WebDriverWait(driver, timeout=10, poll_frequency=0.5)
login = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']")),
                   "Butonul Login nu a devenit clicabil în 10 s")
login.click()
```

| Parametru / metodă | Ce înseamnă | Valoare implicită |
|---|---|---|
| `timeout` | Durata maximă a așteptării, în secunde | obligatoriu |
| `poll_frequency` | Pauza dintre două verificări | 0,5 s |
| `ignored_exceptions` | Excepții tratate ca „încă nu”, nu ca eroare | `NoSuchElementException` |
| `until(method, message)` | Repetă `method(driver)` până întoarce o valoare „adevărată” și **întoarce acea valoare** | — |
| `until_not(method, message)` | Opusul: așteaptă până când condiția devine falsă | — |
| La expirare | Aruncă `TimeoutException`, cu mesajul tău | — |

Două detalii care fac diferența în practică:

1. **`until()` întoarce rezultatul condiției.** Pentru `element_to_be_clickable` primești chiar elementul, așa că nu mai e nevoie de un `find_element` separat.
2. **Mesajul este pentru omul care citește raportul.** „TimeoutException” singur nu spune nimic, pe când „Butonul Login nu a devenit clicabil în 10 s” spune exact ce s-a întâmplat.

### 4.2 Cum funcționează pe dinăuntru

`WebDriverWait` nu are nimic magic: este o buclă care apelează o funcție, prinde anumite excepții și face pauze. Construim o versiune didactică, cu același contract, pe ceasul simulat:

```python
class MiniWait:
    """O versiune didactică a WebDriverWait: aceeași idee, pe un ceas simulat."""

    def __init__(self, driver, timeout, clock, poll_frequency=0.5,
                 ignored_exceptions=(NoSuchElementException,)):
        self.driver, self.timeout, self.clock = driver, timeout, clock
        self.poll, self.ignored = poll_frequency, tuple(ignored_exceptions)
        self.calls = 0

    def until(self, method, message=""):
        end = self.clock.now + self.timeout
        while True:
            self.calls += 1
            try:
                value = method(self.driver)
                if value:
                    return value
            except self.ignored:
                pass
            if self.clock.now > end:
                raise TimeoutException(message or f"timeout după {self.timeout} s")
            self.clock.sleep(self.poll)


def presence_of_element_located(locator):
    """Aceeași formă ca EC.presence_of_element_located: o funcție care primește driverul."""
    def _predicate(driver):
        return driver.find_element(*locator)
    return _predicate


clock = FakeClock()
page = FakeVuePage(clock, render_ms=1200)
wait = MiniWait(page, timeout=10, clock=clock)
button = wait.until(presence_of_element_located(("css selector", "button[type='submit']")))
print(button, f"| găsit după {clock.now:.1f} s, din {wait.calls} încercări")
# → <button button[type='submit']> | găsit după 1.5 s, din 4 încercări
```

Și cazul în care condiția nu se îndeplinește niciodată:

```python
clock = FakeClock()
never = FakeVuePage(clock, render_ms=60_000)                  # pagina nu se mai termină de încărcat
try:
    MiniWait(never, timeout=2, clock=clock).until(
        presence_of_element_located(("css selector", "#welcome")), "Dashboard-ul nu s-a încărcat")
except TimeoutException as e:
    print(f"TimeoutException: {e} (după {clock.now:.1f} s)")
# → TimeoutException: Dashboard-ul nu s-a încărcat (după 2.5 s)
```

![Fig. 4 — Bucla unei așteptări explicite](/images/sessions/python-for-testing/py_s9/fig04_wait_loop.png)
<span class="image-caption">**Fig. 4** — Bucla unei așteptări explicite:</span>

- **Verifică**: apelează condiția, de exemplu „există butonul?”.
- **Reușit**: întoarce imediat valoarea condiției (elementul, textul, alerta), fără nicio pauză în plus.
- **Excepție ignorată** (`NoSuchElementException`): o tratează ca „încă nu”, nu ca eroare.
- **Timpul a expirat?**: dacă da, aruncă `TimeoutException` cu mesajul tău. Dacă nu, face o pauză de `poll_frequency` și reia bucla.
- **Pentru tester**: o așteptare explicită costă cât durează efectiv condiția, plus cel mult o pauză. *Timeout*-ul e doar limita de siguranță.

::: tip 💡 Analogia QualiAdept: „Chelnerul atent”
Un chelner prost vine la masă la fiecare zece secunde și întreabă dacă ați ales (*polling* prea agresiv, care încarcă inutil sistemul). Alt chelner prost vă lasă meniul și revine după o oră (`time.sleep(3600)`). Chelnerul bun aruncă o privire spre masă la câteva minute, vine imediat ce închideți meniul și, dacă după o vreme nu v-ați hotărât, vă întreabă politicos dacă aveți nevoie de ajutor (`TimeoutException` cu un mesaj clar).
:::


![Foto 3 — Un chelner într-un restaurant din Paris](/images/sessions/python-for-testing/photos/py_s9_waiter.jpg)
<span class="image-caption">**Foto 3** — Un chelner într-un restaurant din Paris. Meseria lui este, în fond, o așteptare explicită bine calibrată: observă discret starea mesei și intervine exact când condiția e îndeplinită. Sursa: Florian Plag, Wikimedia Commons, licență CC BY 2.0.</span>

### 4.3 Condițiile cele mai folosite

![Fig. 5 — Prezent, vizibil, clicabil: trei condiții diferite](/images/sessions/python-for-testing/py_s9/fig05_ec_ladder.png)
<span class="image-caption">**Fig. 5** — Prezent, vizibil, clicabil: trei condiții diferite:</span>

- **`presence_of_element_located`**: elementul există în DOM. Poate fi încă ascuns (`display:none`) sau acoperit.
- **`visibility_of_element_located`**: există **și** e afișat, cu dimensiune mai mare decât zero. E condiția potrivită pentru a citi un text.
- **`element_to_be_clickable`**: e vizibil **și** activ (nu are `disabled`). E condiția potrivită înainte de un click.
- **Pentru tester**: alege condiția care descrie exact ce urmează să faci. Pentru a citi un text, aștepți vizibilitatea. Pentru a da click, aștepți să fie clicabil. Prezența singură e suficientă doar pentru elemente pe care nu le atingi (de exemplu, numărarea rândurilor).

| Condiție (`EC.`) | Așteaptă până când... | Întoarce |
|---|---|---|
| `presence_of_element_located(loc)` | elementul există în DOM | elementul |
| `visibility_of_element_located(loc)` | elementul e vizibil | elementul |
| `element_to_be_clickable(loc)` | elementul e vizibil și activ | elementul |
| `invisibility_of_element_located(loc)` | elementul a dispărut sau e ascuns | `True` / elementul |
| `presence_of_all_elements_located(loc)` | există cel puțin un element | lista |
| `text_to_be_present_in_element(loc, text)` | textul elementului conține `text` | `True` |
| `url_contains(fragment)` / `title_is(t)` | URL-ul conține fragmentul / titlul e exact `t` | `True` |
| `staleness_of(element)` | elementul vechi a fost scos din DOM | `True` |
| `number_of_windows_to_be(n)` | sunt deschise exact `n` ferestre | `True` |
| `alert_is_present()` | a apărut o alertă nativă | alerta |
| `frame_to_be_available_and_switch_to_it(loc)` | iFrame-ul există, și driverul a intrat în el | `True` |
| `any_of(c1, c2, ...)` / `all_of(...)` / `none_of(...)` | combină condiții (Selenium 4) | rezultatul primei / lista / `True` |

![Foto 4 — Un semafor LED pe roșu](/images/sessions/python-for-testing/photos/py_s9_traffic_light.jpg)
<span class="image-caption">**Foto 4** — Un semafor LED pe roșu. Un șofer nu pornește „după 30 de secunde”, ci când lumina devine verde. Fiecare `expected_condition` este un astfel de semafor: o stare precisă, verificată, nu o durată. Sursa: Kevin Payravi, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 4.4 Practică: cele două tipuri de încărcare dinamică

Site-ul the-internet are două pagini create exact pentru acest subiect. Le-am verificat live: amândouă au un buton **Start**, iar după câteva secunde de încărcare apare textul „Hello World!”. Diferența e subtilă și foarte instructivă:

| Pagina | Starea inițială a lui `#finish` | Condiția corectă |
|---|---|---|
| `/dynamic_loading/1` | există în DOM, dar e **ascuns** (`display:none`) | `visibility_of_element_located` |
| `/dynamic_loading/2` | **nu există** în DOM până la finalul încărcării | `visibility_of_element_located` (sau `presence_...` dacă doar numeri) |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/dynamic_loading/1")
    driver.find_element(By.CSS_SELECTOR, "#start button").click()

    # Greșit: elementul există deja (ascuns), deci „prezența” e îndeplinită imediat
    hidden = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "#finish h4")))
    print(repr(hidden.text))         # → ''  (textul unui element ascuns este gol)

    # Corect: așteptăm să devină vizibil
    shown = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "#finish h4")))
    print(shown.text)                # → Hello World!
finally:
    driver.quit()
```

Prima așteptare „reușește” instantaneu, pentru că elementul ascuns există de la început, iar `text` întoarce un șir gol, deoarece Selenium raportează doar textul **vizibil**. Un test care ar verifica `hidden.text == "Hello World!"` ar pica, iar unul care verifică doar că elementul „există” ar trece fără să fi testat nimic.

### 4.5 Condiții proprii

Orice obiect care poate fi apelat cu driverul și întoarce o valoare „adevărată” când e gata poate fi o condiție: o funcție, un `lambda` sau o clasă cu metoda `__call__`. Pentru tabelul PIM, de exemplu, vrem „cel puțin N rânduri”:

```python
class rows_at_least:
    """Condiție proprie: cel puțin `n` rânduri în tabel. Întoarce lista, ca s-o poți folosi direct."""

    def __init__(self, locator, n):
        self.locator, self.n = locator, n

    def __call__(self, driver):
        rows = driver.find_elements(*self.locator)
        return rows if len(rows) >= self.n else False


class FakeTableDriver:
    """Tabelul se umple treptat: un rând nou la fiecare 0,5 s, maximum 5."""

    def __init__(self, clock):
        self.clock = clock

    def find_elements(self, by, value):
        return ["row"] * min(5, int(self.clock.now / 0.5))


clock = FakeClock()
rows = MiniWait(FakeTableDriver(clock), timeout=10, clock=clock).until(
    rows_at_least(("css selector", ".oxd-table-card"), 3))
print(len(rows), "rânduri după", clock.now, "s")
# → 3 rânduri după 1.5 s
```

Cu Selenium real, aceeași clasă se folosește identic: `WebDriverWait(driver, 10).until(rows_at_least((By.CSS_SELECTOR, ".oxd-table-card"), 3))`. Pentru condiții scurte, un `lambda` e suficient:

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support.wait import WebDriverWait

wait = WebDriverWait(driver, 10)
# Textul „(N) Records Found” de deasupra tabelului PIM, verificat live: „(2) Records Found”
records = wait.until(lambda d: d.find_element(
    By.CSS_SELECTOR, ".orangehrm-horizontal-padding span.oxd-text").text)
print(records)
```

#### 🕵️ Ochiul de Tester: prezent nu înseamnă gata

Cea mai frecventă eroare cu așteptările explicite nu este lipsa lor, ci **condiția greșită**. `presence_of_element_located` înaintea unui click duce la `ElementClickInterceptedException` când peste buton e încă un spinner, iar înaintea citirii unui text duce la un șir gol. Când un test pică „uneori” deși are așteptări, verifică întâi dacă așteaptă starea potrivită pentru acțiunea care urmează.

#### 🧪 Exercițiu de reflexie

Pe `/dynamic_loading/2`, elementul `#finish` nu există până la finalul încărcării. Ce se întâmplă dacă folosești `presence_of_element_located` acolo? E suficient? În ce situație ar deveni o problemă? Gândește-te la o pagină în care elementul apare în DOM înainte ca animația lui de intrare să se termine.

## Capitolul 5: Ferestre și Tab-uri Multiple 🖥️

::: info 🧠 Perspectivă
Un link cu `target="_blank"`, un buton „Deschide raportul”, o autentificare prin Google sau Microsoft: toate deschid o fereastră nouă. Utilizatorul vede imediat fereastra nouă în față. Selenium, în schimb, **rămâne în fereastra veche** până când îi spui explicit să treacă în cea nouă. Majoritatea erorilor de tipul „elementul există clar pe ecran, dar Selenium nu-l găsește” vin de aici sau din iFrame-uri (Capitolul 7).
:::


### 5.1 Identificatorii de fereastră (*window handles*)

WebDriver nu face diferența între ferestre și tab-uri: pentru el, ambele sunt „ferestre”, fiecare cu un **identificator unic** (*handle*), un șir de caractere valabil pe toată durata sesiunii.

| Comandă | Ce face |
|---|---|
| `driver.current_window_handle` | Identificatorul ferestrei în care se află driverul **acum** |
| `driver.window_handles` | Lista identificatorilor tuturor ferestrelor deschise |
| `driver.switch_to.window(handle)` | Mută driverul în fereastra cu acel identificator |
| `driver.switch_to.new_window("tab")` / `("window")` | Deschide un tab sau o fereastră nouă și mută driverul acolo (Selenium 4) |
| `driver.close()` | Închide fereastra **curentă**. Driverul rămâne „nicăieri” până faci `switch_to.window` |
| `driver.quit()` | Închide toate ferestrele și sesiunea |

![Fig. 6 — Driverul rămâne în fereastra veche până îl muți explicit](/images/sessions/python-for-testing/py_s9/fig06_window_handles.png)
<span class="image-caption">**Fig. 6** — Driverul rămâne în fereastra veche până îl muți explicit:</span>

- **Pasul 1**: pe `/windows`, driverul e în fereastra originală (identificatorul `A`).
- **Pasul 2**: click pe „Click Here”. Browserul deschide `/windows/new` în fereastra `B` și o aduce în față, **dar driverul e tot în `A`**.
- **Pasul 3**: așteptăm `number_of_windows_to_be(2)`, calculăm fereastra nouă ca **diferență de mulțimi** și apelăm `switch_to.window(B)`.
- **Pasul 4**: după verificări, `close()` închide `B`, iar `switch_to.window(A)` ne întoarce acasă.
- **Pentru tester**: niciodată nu presupune ordinea din `window_handles`. Calculează fereastra nouă ca „ce n-a existat înainte de click”.

### 5.2 Practică pe the-internet: `/windows`

Pe pagina `/windows` (verificată live), titlul `h3` este „Opening a new window”, iar linkul „Click Here” are `target="_blank"` și deschide `/windows/new`, o pagină cu titlul și `h3` „New Window”:

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/windows")
    original = driver.current_window_handle
    known = set(driver.window_handles)

    driver.find_element(By.LINK_TEXT, "Click Here").click()
    wait.until(EC.number_of_windows_to_be(len(known) + 1))
    new_handle = (set(driver.window_handles) - known).pop()
    driver.switch_to.window(new_handle)

    wait.until(EC.title_is("New Window"))
    print(driver.find_element(By.TAG_NAME, "h3").text)    # → New Window

    driver.close()                                         # închide DOAR fereastra nouă
    driver.switch_to.window(original)
    print(driver.find_element(By.TAG_NAME, "h3").text)    # → Opening a new window
finally:
    driver.quit()
```

### 5.3 Logica de comutare, testată fără browser

Logica „găsește fereastra nouă și treci în ea” merită o funcție proprie, cu verificări stricte. O testăm cu un browser simulat:

```python
class FakeSwitchTo:
    def __init__(self, browser):
        self.browser = browser

    def window(self, handle):
        if handle not in self.browser.windows:
            raise LookupError(f"no such window: {handle}")
        self.browser.current_window_handle = handle


class FakeBrowser:
    def __init__(self):
        self.windows = {"A": "The Internet"}
        self.current_window_handle = "A"
        self.switch_to = FakeSwitchTo(self)

    @property
    def window_handles(self):
        return list(self.windows)

    @property
    def title(self):
        return self.windows[self.current_window_handle]

    def click_open_link(self):                        # imită linkul „Click Here” (target=_blank)
        self.windows["B"] = "New Window"


def switch_to_new_window(driver, known_handles):
    """Trece în singura fereastră apărută după `known_handles`. Altfel, eroare clară."""
    new = set(driver.window_handles) - set(known_handles)
    if len(new) != 1:
        raise RuntimeError(f"aștept exact o fereastră nouă, am găsit {len(new)}")
    handle = new.pop()
    driver.switch_to.window(handle)
    return handle


browser = FakeBrowser()
before = browser.window_handles
browser.click_open_link()
print(switch_to_new_window(browser, before), "->", browser.title)
try:
    switch_to_new_window(browser, browser.window_handles)   # nicio fereastră nouă
except RuntimeError as e:
    print("Eroare:", e)
# → B -> New Window
# → Eroare: aștept exact o fereastră nouă, am găsit 0
```

#### 🕵️ Ochiul de Tester: `window_handles[1]` funcționează... până nu mai funcționează

Multe tutoriale (și chiar exemplul Java din documentația Selenium) folosesc `window_handles[1]` ca „fereastra nouă”. Pe un test cu două ferestre, de obicei merge. Pe un test care deschide a treia fereastră sau care rulează într-un browser cu un tab de extensie deschis, indexul arată spre altă fereastră. Exemplul Python din documentația oficială folosește, corect, diferența de mulțimi: `set(driver.window_handles) - {original}`. Fă la fel.

::: tip 💡 Analogia QualiAdept: „Recepția hotelului”
Fiecare cameră de hotel are un număr, iar tu ai cheia camerei 214. Dacă te muți în camera 305, nu ajunge să intre bagajul în 305. Trebuie să mergi **tu** acolo, cu cheia nouă. Și când pleci din 305, nu te întorci automat în 214: trebuie să ceri explicit cheia înapoi. `switch_to.window()` este drumul pe hol cu cheia potrivită în mână.
:::


#### 🧪 Exercițiu de reflexie

Ce se întâmplă dacă, după `driver.close()`, apelezi direct `driver.title`, fără `switch_to.window(original)`? Formulează o ipoteză, apoi verific-o pe calculatorul tău. Ce excepție primești și cum ai descrie-o într-un raport de bug pentru colegul care a scris testul?

## Capitolul 6: Alerte Native și Pop-up-uri 🔔

::: info 🧠 Perspectivă
Există două feluri de „ferestre care apar peste pagină”, iar pentru Selenium sunt lucruri complet diferite. **Alertele native** (`alert()`, `confirm()`, `prompt()` din JavaScript) sunt desenate de browser, nu fac parte din DOM și blochează orice altă interacțiune până le închizi. **Dialogurile HTML** (modale, bannere de cookie-uri, ferestrele de confirmare din OrangeHRM) sunt elemente obișnuite din DOM, pe care le găsești cu localizatori normali.
:::


### 6.1 Trei tipuri de alerte native

![Fig. 7 — Alert, confirm, prompt și ce poți face cu fiecare](/images/sessions/python-for-testing/py_s9/fig07_alert_types.png)
<span class="image-caption">**Fig. 7** — Alert, confirm, prompt și ce poți face cu fiecare:</span>

- **`alert()`**: un mesaj și un singur buton OK. Îl citești (`text`) și îl accepți (`accept()`).
- **`confirm()`**: un mesaj, cu OK și Cancel. `accept()` = OK, `dismiss()` = Cancel.
- **`prompt()`**: un mesaj și un câmp de text. `send_keys("...")`, apoi `accept()` sau `dismiss()`.
- **Toate trei** se obțin cu `driver.switch_to.alert` (sau, mai sigur, cu `WebDriverWait(...).until(EC.alert_is_present())`, care întoarce chiar alerta).
- **Pentru tester**: cât timp o alertă nativă e deschisă, orice altă comandă poate arunca `UnexpectedAlertPresentException`. Iar dacă ceri o alertă care nu există, primești `NoAlertPresentException`.

Pe pagina `/javascript_alerts` (verificată live) sunt trei butoane: „Click for JS Alert”, „Click for JS Confirm” și „Click for JS Prompt”. Textele alertelor sunt „I am a JS Alert”, „I am a JS Confirm” și „I am a JS prompt”, iar rezultatul acțiunii apare în paragraful `p#result`:

| Acțiune | Text în `#result` |
|---|---|
| Alert → OK | You successfully clicked an alert |
| Confirm → OK / Cancel | You clicked: Ok / You clicked: Cancel |
| Prompt → text „QualiAdept” + OK | You entered: QualiAdept |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/javascript_alerts")
    result = (By.ID, "result")

    driver.find_element(By.XPATH, "//button[normalize-space()='Click for JS Confirm']").click()
    alert = wait.until(EC.alert_is_present())
    print(alert.text)                                      # → I am a JS Confirm
    alert.dismiss()                                        # Cancel
    print(driver.find_element(*result).text)               # → You clicked: Cancel

    driver.find_element(By.XPATH, "//button[normalize-space()='Click for JS Prompt']").click()
    alert = wait.until(EC.alert_is_present())
    alert.send_keys("QualiAdept")
    alert.accept()
    print(driver.find_element(*result).text)               # → You entered: QualiAdept
finally:
    driver.quit()
```

### 6.2 Fluxul alertelor, testat fără browser

Simulăm pagina `/javascript_alerts` cu aceleași texte și o funcție ajutătoare care tratează orice tip de alertă:

```python
class NoAlertPresentException(Exception):
    """Aceeași idee ca selenium.common.exceptions.NoAlertPresentException."""


class FakeAlert:
    def __init__(self, page, kind, text):
        self.page, self.kind, self.text, self.typed = page, kind, text, None

    def send_keys(self, value):
        self.typed = value

    def accept(self):
        self.page.close_alert(self, ok=True)

    def dismiss(self):
        self.page.close_alert(self, ok=False)


class FakeAlertsPage:
    TEXTS = {"alert": "I am a JS Alert", "confirm": "I am a JS Confirm", "prompt": "I am a JS prompt"}

    def __init__(self):
        self.open_alert, self.result = None, ""

    def click(self, kind):
        self.open_alert = FakeAlert(self, kind, self.TEXTS[kind])

    @property
    def alert(self):                                   # ca driver.switch_to.alert
        if self.open_alert is None:
            raise NoAlertPresentException("no such alert")
        return self.open_alert

    def close_alert(self, alert, ok):
        if alert.kind == "alert":
            self.result = "You successfully clicked an alert"
        elif alert.kind == "confirm":
            self.result = f"You clicked: {'Ok' if ok else 'Cancel'}"
        else:
            self.result = f"You entered: {alert.typed}" if ok else "You entered: null"
        self.open_alert = None


def handle_alert(page, accept=True, text=None):
    """Citește alerta, opțional tastează text, apoi o acceptă sau o respinge. Întoarce textul alertei."""
    alert = page.alert
    message = alert.text
    if text is not None:
        alert.send_keys(text)
    if accept:
        alert.accept()
    else:
        alert.dismiss()
    return message


page = FakeAlertsPage()
for kind, accept, text in [("alert", True, None), ("confirm", False, None), ("prompt", True, "QualiAdept")]:
    page.click(kind)
    print(f"{handle_alert(page, accept, text):<18} -> {page.result}")
try:
    page.alert
except NoAlertPresentException as e:
    print("După închidere:", e)
# → I am a JS Alert    -> You successfully clicked an alert
# → I am a JS Confirm  -> You clicked: Cancel
# → I am a JS prompt   -> You entered: QualiAdept
# → După închidere: no such alert
```

> 💡 Știai că? Când utilizatorul apasă Cancel, funcția JavaScript `prompt()` întoarce `null`, nu un șir gol. În simulare am presupus că pagina afișează această valoare așa cum este („You entered: null”). Pe site-ul real, verifică presupunerea în exercițiul de la finalul capitolului: este exact genul de detaliu pe care un tester bun nu-l ia de bun fără să-l vadă.

### 6.3 Pop-up-urile HTML: nu sunt alerte

Bannerul de cookie-uri, fereastra de confirmare „Are you sure?” a unei aplicații sau un *toast* de notificare sunt **elemente HTML**. Pe ele `switch_to.alert` aruncă `NoAlertPresentException`, pentru că browserul nu are nicio alertă deschisă. Le tratezi ca pe orice element: aștepți să fie vizibile, dai click pe butonul potrivit, apoi aștepți să dispară. Pe OrangeHRM am văzut live un astfel de element: containerul de notificări `div.oxd-toast-container`, prezent permanent în pagină, în care aplicația afișează mesajele scurte de succes sau de eroare.

| | Alertă nativă | Pop-up HTML (modal, banner, toast) |
|---|---|---|
| Cine îl desenează | Browserul | Aplicația, în DOM |
| Cum îl găsești | `driver.switch_to.alert` / `EC.alert_is_present()` | Localizatori obișnuiți |
| Blochează pagina | Da, complet | Uneori vizual (overlay), nu și pentru WebDriver |
| Eroarea tipică | `UnexpectedAlertPresentException` | `ElementClickInterceptedException` |
| Se poate inspecta în DevTools | Nu | Da |

::: tip 💡 Analogia QualiAdept: „Portarul de la intrare”
O alertă nativă e ca portarul care te oprește la intrarea în clădire: până nu-i răspunzi, nu treci mai departe, oricât ai insista. Un pop-up HTML e un afiș lipit pe ușa biroului: îl vezi, îl poți citi, îl poți da la o parte, dar face parte din clădire. Selenium vorbește cu portarul printr-un canal special (`switch_to.alert`), iar afișul îl citește ca pe orice alt obiect din cameră.
:::


#### 🕵️ Ochiul de Tester: alerta care „nu apare” în CI

Unele alerte apar cu o mică întârziere, după o cerere către server. Un test care face `driver.switch_to.alert` imediat după click poate primi `NoAlertPresentException` doar pe serverul de CI, mai lent. Soluția nu e un `sleep`, ci `wait.until(EC.alert_is_present())`. Documentația oficială Selenium folosește exact acest tipar în toate exemplele cu alerte.

#### 🧪 Exercițiu de reflexie

Pe `/javascript_alerts`, deschide promptul și apasă **Cancel** (`dismiss()`). Ce text apare în `#result`? Compară-l cu simularea noastră. Apoi scrie un test care verifică acest caz și gândește-te: e un bug al paginii sau un comportament acceptabil? Cum l-ai raporta?

## Capitolul 7: iFrame-uri: Pagini în Pagini 🧩

::: info 🧠 Perspectivă
Un `<iframe>` este un document HTML complet, cu propriul DOM, încorporat într-o altă pagină: un editor de text (TinyMCE, CKEditor), o hartă, un formular de plată, un widget de chat. Pentru browser sunt două documente separate. Selenium caută **doar în documentul curent**, așa că un element dintr-un iFrame e invizibil pentru `find_element` până când „intri” în acel iFrame.
:::


### 7.1 Comenzile de bază

| Comandă | Ce face |
|---|---|
| `driver.switch_to.frame(element)` | Intră în iFrame-ul dat ca `WebElement` (varianta recomandată) |
| `driver.switch_to.frame("nume_sau_id")` | Intră după atributul `name` sau `id` |
| `driver.switch_to.frame(0)` | Intră după index (fragil, de evitat) |
| `driver.switch_to.parent_frame()` | Urcă un singur nivel |
| `driver.switch_to.default_content()` | Se întoarce în documentul principal, de oriunde |
| `EC.frame_to_be_available_and_switch_to_it(loc)` | Așteaptă iFrame-ul **și** intră în el |

![Fig. 8 — Arborele de frame-uri de pe /nested_frames](/images/sessions/python-for-testing/py_s9/fig08_frame_tree.png)
<span class="image-caption">**Fig. 8** — Arborele de frame-uri de pe `/nested_frames` (verificat live):</span>

- **Documentul principal** conține două frame-uri: `frame-top` și `frame-bottom` (textul „BOTTOM”).
- **`frame-top`** conține, la rândul lui, trei frame-uri: `frame-left`, `frame-middle` (cu `div#content` „MIDDLE”) și `frame-right`.
- **Ca să citești „MIDDLE”**: intri în `frame-top`, apoi în `frame-middle`. Ca să ajungi la „BOTTOM”, ieși în documentul principal (`default_content()`) și intri în `frame-bottom`.
- **Pentru tester**: în DevTools, un iFrame apare ca un nod `#document` nou în arbore. Dacă elementul tău e sub un astfel de nod, ai nevoie de `switch_to.frame`.

### 7.2 Practică: editorul TinyMCE de pe `/iframe`

Pe `/iframe` (verificat live), editorul este iFrame-ul `iframe#mce_0_ifr` (cu titlul „Rich Text Area”), care apare după încărcarea paginii. În interiorul lui, conținutul editabil este `body#tinymce`, cu paragraful „Your content goes here.”:

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/iframe")
    print(driver.find_elements(By.ID, "tinymce"))           # → []  (suntem în afara iFrame-ului)

    wait.until(EC.frame_to_be_available_and_switch_to_it((By.ID, "mce_0_ifr")))
    print(driver.find_element(By.ID, "tinymce").text)       # → Your content goes here.

    driver.switch_to.default_content()
    print(driver.find_element(By.TAG_NAME, "h3").text)      # → An iFrame containing the TinyMCE WYSIWYG Editor

    driver.get("https://the-internet.herokuapp.com/nested_frames")
    driver.switch_to.frame("frame-top")
    driver.switch_to.frame("frame-middle")
    print(driver.find_element(By.ID, "content").text)       # → MIDDLE
    driver.switch_to.default_content()
    driver.switch_to.frame("frame-bottom")
    print(driver.find_element(By.TAG_NAME, "body").text)    # → BOTTOM
finally:
    driver.quit()
```

### 7.3 Ieșirea garantată din iFrame: un *context manager*

Cea mai frecventă eroare cu iFrame-urile nu e intrarea, ci **uitarea ieșirii**: un pas pică în interiorul iFrame-ului, iar următoarea comandă caută în documentul greșit. În Sesiunea 6 ai văzut cum `yield` garantează curățenia într-o *fixture*. Același mecanism, cu `contextlib.contextmanager`, garantează ieșirea din iFrame:

```python
from contextlib import contextmanager


class FakeFrameSwitch:
    def __init__(self, driver):
        self.driver = driver

    def frame(self, ref):
        self.driver.context.append(ref)

    def default_content(self):
        self.driver.context.clear()


class FakeFrameDriver:
    def __init__(self):
        self.context = []                     # lista goală = documentul principal
        self.switch_to = FakeFrameSwitch(self)

    def where(self):
        return " > ".join(["document"] + self.context)


@contextmanager
def inside_frame(driver, frame_ref):
    """Intră în iFrame și garantează întoarcerea în documentul principal, chiar dacă blocul eșuează."""
    driver.switch_to.frame(frame_ref)
    try:
        yield driver
    finally:
        driver.switch_to.default_content()


drv = FakeFrameDriver()
with inside_frame(drv, "mce_0_ifr"):
    print("În bloc:  ", drv.where())
try:
    with inside_frame(drv, "frame-top"):
        drv.switch_to.frame("frame-middle")
        print("În bloc:  ", drv.where())
        raise AssertionError("verificare picată în iFrame")
except AssertionError:
    pass
print("După bloc:", drv.where())
# → În bloc:   document > mce_0_ifr
# → În bloc:   document > frame-top > frame-middle
# → După bloc: document
```

![Foto 5 — Păpuși Matrioșka](/images/sessions/python-for-testing/photos/py_s9_matryoshka.jpg)
<span class="image-caption">**Foto 5** — Păpuși Matrioșka. Fiecare păpușă conține o alta, la fel cum un iFrame conține un document întreg, care poate conține la rândul lui alte iFrame-uri. Ca s-o atingi pe cea mică, le deschizi pe rând pe toate cele din jurul ei. Sursa: Wilfredo Rodríguez (Wilfredor), Wikimedia Commons, licență CC0.</span>

::: tip 💡 Analogia QualiAdept: „Matrioșka”
Păpușa cea mică există, o știi, dar nu o poți atinge cât timp e închisă în celelalte. Le deschizi pe rând, de la exterior spre interior (`switch_to.frame`), iar când termini, le închizi la loc ca să poți lua altă păpușă de pe raft (`default_content()`). Dacă uiți una deschisă, data viitoare cauți păpușa greșită în locul greșit.
:::


#### 🕵️ Ochiul de Tester: `NoSuchElementException` pe un element pe care îl vezi

Când DevTools îți arată clar elementul, localizatorul e corect, iar Selenium tot aruncă `NoSuchElementException`, verifică în ordinea aceasta: 1) Elementul e într-un iFrame? Urcă în arborele DOM și caută `#document`. 2) E în altă fereastră sau în alt tab? 3) Abia apare, deci ai nevoie de o așteptare? În auditurile QualiAdept, primele două cauze explică majoritatea cazurilor de „Selenium nu vede ce văd eu”.

#### 🧪 Exercițiu de reflexie

Rescrie partea cu `/nested_frames` din 7.2 folosind `inside_frame`. Ai nevoie de un `with` imbricat? Ce s-ar întâmpla dacă, în loc de `default_content()`, context managerul ar folosi `parent_frame()`? Când ar fi preferabilă fiecare variantă?

## Capitolul 8: Dropdown-uri, Checkbox-uri și Radio 🗂️

::: info 🧠 Perspectivă
Formularele sunt locul unde testele UI petrec cel mai mult timp. Pentru câmpurile text, `send_keys` e suficient. Pentru listele de opțiuni, însă, există două lumi: elementul HTML nativ `<select>`, pentru care Selenium oferă o clasă dedicată, și dropdown-urile „construite” din `div`-uri, cum are OrangeHRM, pentru care clasa respectivă nu funcționează deloc.
:::


### 8.1 Dropdown-ul nativ: clasa `Select`

Pe `/dropdown` (verificat live) există un `select#dropdown` cu trei opțiuni: „Please select an option” (dezactivată, selectată inițial, `value=""`), „Option 1” (`value="1"`) și „Option 2” (`value="2"`).

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.select import Select

driver = webdriver.Chrome()
try:
    driver.get("https://the-internet.herokuapp.com/dropdown")
    dropdown = Select(driver.find_element(By.ID, "dropdown"))

    print([o.text for o in dropdown.options])        # → ['Please select an option', 'Option 1', 'Option 2']
    print(dropdown.first_selected_option.text)       # → Please select an option

    dropdown.select_by_visible_text("Option 2")
    print(dropdown.first_selected_option.text)       # → Option 2
    dropdown.select_by_value("1")
    print(dropdown.first_selected_option.get_attribute("value"))   # → 1
    print(dropdown.is_multiple)                      # → None (nu e un select multiplu)
finally:
    driver.quit()
```

| Metodă / proprietate | Ce face | Când o folosești |
|---|---|---|
| `select_by_visible_text(text)` | Selectează după textul afișat | Cea mai apropiată de utilizator |
| `select_by_value(value)` | Selectează după atributul `value` | Când textul e tradus sau se schimbă |
| `select_by_index(i)` | Selectează după poziție | Rar: fragil, ca orice index |
| `options` / `first_selected_option` / `all_selected_options` | Citește opțiunile și selecția | Verificări |
| `deselect_by_*` / `deselect_all()` | Deselectează | Doar pentru `<select multiple>` |
| `is_multiple` | Spune dacă selectul acceptă selecție multiplă | — |

Documentația oficială mai face două precizări utile. Din Selenium 4.5, nu poți crea un obiect `Select` pe un `<select>` dezactivat, iar o încercare de a selecta o **opțiune** dezactivată aruncă o excepție.

### 8.2 Dropdown-ul construit din `div`-uri: OrangeHRM

Filtrul PIM din OrangeHRM are patru liste (Employment Status, Include, Job Title, Sub Unit) și **niciun element `<select>`**. Am verificat live structura: un `div.oxd-select-text-input`, care, la un click real, deschide un `div[role=listbox].oxd-select-dropdown` cu opțiuni `div[role=option]`: „-- Select --”, „Freelance”, „Full-Time Contract”, „Full-Time Permanent”, „Full-Time Probation”. După alegerea unei opțiuni, lista se închide, iar câmpul afișează textul ales.

![Fig. 9 — Dropdown nativ vs. dropdown construit din div-uri](/images/sessions/python-for-testing/py_s9/fig09_native_vs_custom_dropdown.png)
<span class="image-caption">**Fig. 9** — Dropdown nativ vs. dropdown construit din `div`-uri:</span>

- **Stânga, `<select>` nativ**: opțiunile sunt mereu în DOM, ca elemente `<option>`. Clasa `Select` le alege direct, fără să deschidă lista.
- **Dreapta, OrangeHRM**: opțiunile **nu există** în DOM până la click. Lista e creată de JavaScript, poziționată peste pagină și distrusă la închidere.
- **Pașii pentru varianta din dreapta**: click pe câmp → aștepți lista (`role=listbox`) → click pe opțiunea cu textul dorit → aștepți închiderea listei → verifici textul afișat în câmp.
- **Pentru tester**: `Select(div)` aruncă `UnexpectedTagNameException`, pentru că clasa funcționează doar pe elemente `<select>`. Pentru restul ai nevoie de un Page Object propriu (Provocarea 4).

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

# Presupunem un driver logat, pe pagina PIM > Employee List
wait = WebDriverWait(driver, 10)
group = ("//label[normalize-space()='Employment Status']/ancestor::div"
         "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
field = (By.XPATH, group + "//div[contains(concat(' ', normalize-space(@class), ' '), ' oxd-select-text-input ')]")
option = (By.XPATH, "//div[@role='listbox']//div[@role='option'][normalize-space()='Full-Time Permanent']")

wait.until(EC.element_to_be_clickable(field)).click()            # deschide lista
wait.until(EC.element_to_be_clickable(option)).click()           # alege opțiunea
wait.until(EC.invisibility_of_element_located((By.CSS_SELECTOR, "div[role='listbox']")))
print(driver.find_element(*field).text)                          # → Full-Time Permanent
```

> 💡 Știai că? În timpul verificărilor pentru acest curs am încercat să deschidem dropdown-ul OrangeHRM cu un click „sintetic” din JavaScript (`element.click()`), și lista **nu** s-a deschis. Cu un click real, de mouse, s-a deschis imediat. Componenta ascultă evenimente de mouse pe care un click din JavaScript nu le produce. Selenium trimite click-uri reale, prin protocolul WebDriver, de aceea codul de mai sus funcționează. Reține acest detaliu pentru Capitolul 9.

### 8.3 Checkbox-uri și butoane radio: setare idempotentă

Pe `/checkboxes` (verificat live) sunt două checkbox-uri, iar al doilea e bifat inițial. Un click **inversează** starea, deci un test care „dă click pe checkbox ca să-l bifeze” îl debifează dacă era deja bifat. Soluția este o funcție **idempotentă**: o poți apela de oricâte ori, cu același rezultat.

```python
class FakeCheckbox:
    def __init__(self, checked):
        self.checked, self.clicks = checked, 0

    def is_selected(self):
        return self.checked

    def click(self):
        self.checked, self.clicks = not self.checked, self.clicks + 1


def set_checkbox(element, wanted):
    """Aduce checkbox-ul în starea dorită. Dă click doar dacă e nevoie."""
    if element.is_selected() != wanted:
        element.click()
    return element.is_selected()


boxes = [FakeCheckbox(False), FakeCheckbox(True)]          # ca pe /checkboxes: al doilea e bifat
print([set_checkbox(b, True) for b in boxes], [b.clicks for b in boxes])
print([set_checkbox(b, True) for b in boxes], [b.clicks for b in boxes])
# → [True, True] [1, 0]
# → [True, True] [1, 0]
```

A doua apelare nu mai dă niciun click, pentru că starea e deja cea dorită. Aceeași funcție merge neschimbată cu elementele Selenium reale, care au exact metodele `is_selected()` și `click()`. Butoanele radio se tratează la fel, cu o diferență: un radio nu se poate debifa printr-un click, ci doar alegând alt radio din același grup.

#### 🕵️ Ochiul de Tester: checkbox-ul ascuns

În multe biblioteci de componente (inclusiv cea folosită de OrangeHRM), `<input type="checkbox">` real e ascuns vizual, iar pe ecran vezi o etichetă stilizată. Un click direct pe `input` poate da `ElementNotInteractableException`, iar unul prin JavaScript „reușește” fără ca utilizatorul să fi putut face vreodată același lucru. Dai click pe elementul **vizibil**, pe care l-ar folosi omul, și verifici starea pe `input` cu `is_selected()`.

::: tip 💡 Analogia QualiAdept: „Întrerupătorul cu două poziții”
Ți se cere: „asigură-te că lumina e aprinsă”. Nu apeși orbește pe întrerupător, pentru că, dacă era deja aprinsă, ai stins-o. Te uiți întâi la bec. Asta face `set_checkbox`: se uită la stare, apoi acționează doar dacă e cazul.
:::


#### 🧪 Exercițiu de reflexie

Scrie o variantă a lui `set_checkbox` pentru un grup de butoane radio, `choose_radio(radios, value)`, care alege radio-ul cu atributul `value` dat și verifică apoi că **doar** el e selectat. Ce ar trebui să facă funcția dacă valoarea nu există în grup?

## Capitolul 9: JavaScript Executor: Scroll și Alte Trucuri 📜

::: info 🧠 Perspectivă
`driver.execute_script()` rulează cod JavaScript direct în pagină și îți întoarce rezultatul în Python. E o unealtă puternică, utilă pentru derulare, pentru citirea unor informații pe care WebDriver nu le expune și pentru diagnostic. Folosită greșit, e o scurtătură care face testele să treacă acolo unde utilizatorul real s-ar bloca.
:::


### 9.1 `execute_script`: argumente și valori întoarse

```python
from selenium.webdriver.common.by import By

# Valori întoarse: numere, șiruri, liste, dicționare, chiar elemente
print(driver.execute_script("return document.readyState"))            # → complete
print(driver.execute_script("return window.innerWidth > 1000"))        # → True (cu --window-size=1920,1080)

# Argumentele ajung în JavaScript ca arguments[0], arguments[1], ...
button = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
print(driver.execute_script("return arguments[0].innerText.trim()", button))   # → Login
```

![Fig. 10 — Drumul unui apel execute_script](/images/sessions/python-for-testing/py_s9/fig10_js_executor.png)
<span class="image-caption">**Fig. 10** — Drumul unui apel `execute_script`:</span>

- **Python** trimite scriptul și argumentele. Un `WebElement` e transmis ca referință (aceeași cheie W3C din Sesiunea 8).
- **Browserul** rulează scriptul ca o funcție. Elementele devin noduri DOM reale în `arguments[...]`.
- **Valoarea `return`** se întoarce ca JSON și devine în Python `int`, `str`, `list`, `dict` sau `WebElement`.
- **Pentru tester**: fără `return`, rezultatul e `None`. E cea mai frecventă greșeală la primul contact cu `execute_script`.

### 9.2 Derularea paginii

Selenium derulează automat până la element înainte de `click()` și `send_keys()`. Ai nevoie de derulare explicită în trei situații: elemente încărcate „leneș” (*lazy loading*) la derulare, capturi de ecran ale unei anumite zone și pagini cu bare de navigare fixe care acoperă elementul după derularea automată.

```python
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By

footer = driver.find_element(By.TAG_NAME, "footer")

# Varianta 1: JavaScript, elementul ajunge în mijlocul ecranului
driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", footer)

# Varianta 2: derulare cu un anumit număr de pixeli
driver.execute_script("window.scrollBy(0, 600);")
print(driver.execute_script("return window.pageYOffset"))

# Varianta 3: Actions API (Selenium 4), derulare „ca rotița mouse-ului”
ActionChains(driver).scroll_to_element(footer).perform()
```

Documentația oficială precizează un detaliu important pentru Varianta 3: Actions API **nu** derulează automat înaintea acțiunilor, deci `scroll_to_element` e necesar când elementul e în afara ecranului. Varianta 1 e mai precisă (alegi unde ajunge elementul), iar Varianta 3 seamănă cel mai mult cu un utilizator real.

### 9.3 Click-ul prin JavaScript: când e trișat

`driver.execute_script("arguments[0].click()", element)` „reușește” chiar și când elementul e ascuns, acoperit de un spinner sau dezactivat vizual. Exact de aceea e periculos: testul trece, iar utilizatorul real, care **nu** poate apăsa butonul, rămâne blocat. Mai mult, ai văzut în Capitolul 8 că unele componente (dropdown-ul OrangeHRM) **nu reacționează** la un click sintetic, așa că testul poate pica din motive care nu au nicio legătură cu aplicația.

| Situație | Click real (`element.click()`) | Click prin JavaScript |
|---|---|---|
| Buton acoperit de un spinner | `ElementClickInterceptedException`: **semnal corect** | Trece: ascunde problema |
| Buton ascuns (`display:none`) | `ElementNotInteractableException`: **semnal corect** | Trece: testează ceva imposibil pentru om |
| Dropdown OrangeHRM | Funcționează (verificat live) | Lista nu se deschide (verificat live) |
| Element sub o bară fixă după derulare | Poate fi interceptat | Trece |
| Recomandare QualiAdept | **Implicit** | Doar documentat, cu un comentariu care explică de ce |

::: tip 💡 Analogia QualiAdept: „Cheia universală a administratorului”
Administratorul clădirii are o cheie care deschide orice ușă, chiar și pe cele blocate de mobilă sau de o pană de curent. Dacă testezi accesul în birouri cu cheia lui, raportul spune „toate ușile se deschid”, iar a doua zi angajații nu pot intra. Click-ul prin JavaScript este cheia universală: utilă pentru întreținere, dar o minciună când pretinzi că testezi experiența utilizatorului.
:::


#### 🕵️ Ochiul de Tester: `execute_script` în sugestiile AI

Când un test pică cu `ElementClickInterceptedException`, asistenții AI propun foarte des „soluția” `driver.execute_script("arguments[0].click();", el)`. Eroarea dispare, iar testul devine verde. De fapt, testul tocmai **a găsit** o problemă (un overlay, un spinner care nu dispare, un layout stricat la o anumită rezoluție) și i-ai cerut să tacă. Întreabă-te întâi: ce acoperă butonul și de ce?

#### 🧪 Exercițiu de reflexie

Pe pagina de login OrangeHRM, rulează `driver.execute_script("return document.title")` și `driver.title`. Sunt identice? Apoi scrie un script care întoarce, dintr-un singur apel, un dicționar cu lățimea ferestrei, poziția derulării și numărul de butoane de pe pagină. Ce tip are rezultatul în Python?

## Capitolul 10: Capturi de Ecran Automate la Eșec 📸

::: info 🧠 Perspectivă
Un test UI care pică la 3 noaptea pe serverul de CI lasă în urmă doar un mesaj: `TimeoutException: Butonul Login nu a devenit clicabil`. Ce era pe ecran în acel moment? Un banner de mentenanță, o eroare 500, o pagină pe jumătate încărcată, un pop-up neașteptat? Fără o captură de ecran, încerci să reproduci un moment care nu se mai repetă. Cu un *hook* pytest de 20 de rânduri, fiecare eșec își salvează singur dovezile.
:::


### 10.1 Metodele de captură

| Metodă | Ce salvează |
|---|---|
| `driver.save_screenshot("cale.png")` | Zona vizibilă a ferestrei, ca fișier PNG. Întoarce `True` sau `False` |
| `driver.get_screenshot_as_png()` | Aceeași imagine, ca `bytes` (utilă pentru rapoarte HTML sau Allure) |
| `element.screenshot("cale.png")` | Doar elementul |
| `driver.page_source` | Codul HTML al paginii, în momentul apelului |

### 10.2 Cum află o *fixture* că testul a picat

O *fixture* (Sesiunea 6) nu știe implicit dacă testul pe care l-a servit a trecut sau a picat. Documentația oficială pytest descrie, în secțiunea „Making test result information available in fixtures”, un tipar exact pentru asta: un *hook* `pytest_runtest_makereport` care salvează rezultatul fiecărei faze (`setup`, `call`, `teardown`) în `item.stash`, de unde *fixture*-ul îl citește după `yield`.

![Fig. 11 — Cum ajunge rezultatul testului în fixture-ul driver](/images/sessions/python-for-testing/py_s9/fig11_screenshot_hook.png)
<span class="image-caption">**Fig. 11** — Cum ajunge rezultatul testului în fixture-ul `driver`:</span>

- **1. Setup**: *fixture*-ul pornește browserul și face `yield`.
- **2. Call**: testul rulează. La final, pytest construiește un raport (`passed` / `failed` / `skipped`).
- **3. Hook-ul `pytest_runtest_makereport`** primește raportul și îl salvează în `item.stash[phase_report_key]["call"]`.
- **4. Teardown**: codul de după `yield` citește raportul. Dacă faza `call` a picat, salvează captura de ecran și HTML-ul, **apoi** închide browserul.
- **Pentru tester**: ordinea contează. Captura trebuie făcută **înainte** de `driver.quit()`, altfel nu mai ai ce fotografia.

### 10.3 `conftest.py` complet

```python
# conftest.py  (versiunea din Sesiunea 9)
import os
import re
from datetime import datetime
from pathlib import Path

import pytest
from pytest import CollectReport, StashKey
from selenium import webdriver

ARTIFACTS = Path("artifacts")
phase_report_key = StashKey[dict[str, CollectReport]]()


@pytest.hookimpl(wrapper=True, tryfirst=True)
def pytest_runtest_makereport(item, call):
    rep = yield                                        # lasă celelalte hook-uri să construiască raportul
    item.stash.setdefault(phase_report_key, {})[rep.when] = rep
    return rep


def _safe_name(nodeid):
    """tests/ui/test_login.py::test_x[chrome] -> test_login__test_x_chrome"""
    path, _, test = nodeid.replace("\\", "/").partition("::")
    module = path.rsplit("/", 1)[-1].removesuffix(".py")
    base = f"{module}__{test.replace('::', '__')}" if test else module
    return re.sub(r"[^A-Za-z0-9_-]", "_", base).rstrip("_")[:80]


@pytest.fixture
def driver(request):
    options = webdriver.ChromeOptions()
    if os.getenv("HEADLESS", "1") == "1":
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1920,1080")
    options.add_argument("--lang=en-US")
    drv = webdriver.Chrome(options=options)
    yield drv

    report = request.node.stash.get(phase_report_key, {})
    if "call" in report and report["call"].failed:
        ARTIFACTS.mkdir(exist_ok=True)
        stem = ARTIFACTS / f"{_safe_name(request.node.nodeid)}__{datetime.now():%Y%m%d-%H%M%S}"
        drv.save_screenshot(f"{stem}.png")
        Path(f"{stem}.html").write_text(drv.page_source, encoding="utf-8")
        print(f"\n[QualiAdept] Dovezi salvate: {stem}.png / .html")
    drv.quit()
```

Câteva detalii, toate verificate pe documentația pytest:

- `@pytest.hookimpl(wrapper=True)` este forma modernă a *hook*-urilor „înfășurătoare”: `yield` întoarce raportul construit de pytest, pe care tu îl salvezi și îl dai mai departe cu `return`.
- `StashKey` este mecanismul oficial prin care pluginurile și `conftest.py` atașează date la un test, fără să inventeze atribute noi pe obiect.
- Folosim `stash.get(..., {})`, nu `stash[...]`, ca *fixture*-ul să nu pice dacă, dintr-un motiv neprevăzut, raportul lipsește.

Logica de decizie din *fixture* poate fi testată fără pytest și fără browser:

```python
class Report:
    """Un raport minimal: în pytest, obiectul real are mult mai multe câmpuri."""

    def __init__(self, failed):
        self.failed = failed


def should_capture(reports):
    """Captură doar dacă testul însuși (faza `call`) a picat."""
    return "call" in reports and reports["call"].failed


print(should_capture({"setup": Report(failed=False), "call": Report(failed=True)}))    # test picat
print(should_capture({"setup": Report(failed=False), "call": Report(failed=False)}))   # test trecut
print(should_capture({"setup": Report(failed=True)}))                                  # a picat setup-ul
# → True
# → False
# → False
```

În ultimul caz, testul nici n-a început: a picat pregătirea (de exemplu, browserul nu a pornit). Captura de ecran n-ar avea ce să arate, iar dacă `driver` nu a fost creat, nici nu ai cu ce s-o faci.

### 10.4 Rularea și rezultatul

```bash
pytest -m ui -v
# La un test picat, în consolă:
# [QualiAdept] Dovezi salvate: artifacts/test_login__test_wrong_password_shows_error__20261204-101500.png / .html
```

Adaugă `artifacts/` în `.gitignore`. În Sesiunea 10, pipeline-ul GitHub Actions va încărca automat acest folder ca *artifact* al rulării, ca să poți descărca dovezile direct din interfața GitHub.

#### 🕵️ Ochiul de Tester: captura care nu arată nimic

O captură făcută în modul headless, la o fereastră de 800×600, poate arăta doar meniul „hamburger” și jumătate de formular. Fixează dimensiunea ferestrei (`--window-size`, Sesiunea 8) și salvează **și** `page_source`: HTML-ul îți arată elementele ascunse, mesajele de eroare din DOM și starea exactă a câmpurilor, pe care imaginea nu le poate arăta.

::: tip 💡 Analogia QualiAdept: „Cutia neagră a avionului”
Un avion nu înregistrează parametrii zborului doar atunci când crede că va avea un incident. Îi înregistrează mereu, iar după un incident cutia neagră e primul lucru căutat. *Hook*-ul de captură e cutia neagră a suitei tale: nu te costă nimic când testele trec și îți spune exact ce s-a întâmplat când pică.
:::


#### 🧪 Exercițiu de reflexie

Modifică *fixture*-ul astfel încât să salveze dovezile și atunci când pică faza `setup` a unui test care folosește deja driverul (de exemplu, o altă *fixture* care se loghează în OrangeHRM). Ce verificare suplimentară trebuie să adaugi? Ce se întâmplă dacă `webdriver.Chrome()` însuși a aruncat excepția?

## Capitolul 11: Practică: Un Framework care Știe să Aștepte 🧪

::: info 🧠 Perspectivă
Am adunat toate piesele: așteptări explicite, ferestre, alerte, iFrame-uri, dropdown-uri, derulare și dovezi automate la eșec. Acum le punem acolo unde le e locul: în Page Objects. Testele rămân scurte și scrise în limbajul utilizatorului. Toată sincronizarea stă într-un singur loc, `WebBasePage`, iar fiecare pagină știe singură cum se așteaptă pe ea.
:::


### 11.1 Matricea de Decizie QualiAdept: ce așteptare aleg?

| Ce urmează să faci | Condiția potrivită | Exemplu în framework |
|---|---|---|
| Click pe un buton sau link | `element_to_be_clickable` | `WebBasePage.click()` |
| Citești un text | `visibility_of_element_located` | `WebBasePage.text_of()` |
| Tastezi într-un câmp | `visibility_of_element_located` | `WebBasePage.type()` |
| Aștepți să dispară un spinner sau o listă | `invisibility_of_element_located` | `WebBasePage.wait_gone()` |
| Aștepți reîncărcarea unui tabel | `staleness_of(rând_vechi)` + dispariția loader-ului | `PimPage.search()` |
| Aștepți o fereastră nouă | `number_of_windows_to_be(n)` | `WindowsPage.open_new_window()` |
| Aștepți o alertă nativă | `alert_is_present()` | `AlertsPage._trigger()` |
| Intri într-un iFrame | `frame_to_be_available_and_switch_to_it` | `IframePage.editor_text()` |
| Verifici navigarea | `url_contains` / `title_is` | `WebBasePage.wait_url_contains()` |
| Nimic din cele de mai sus | O condiție proprie (clasă cu `__call__` sau `lambda`) | `rows_at_least` (Cap. 4.5) |

### 11.2 Structura proiectului

```text
qualiadept-python-for-testing/
├── pytest.ini
├── conftest.py                       # driver + hook-ul de captură la eșec (Cap. 10.3)
├── src/
│   └── pages/
│       ├── web_base_page.py          # WebBasePage v2: așteptări pentru fiecare acțiune
│       ├── login_page.py             # din Sesiunea 8, neschimbat
│       ├── dashboard_page.py         # din Sesiunea 8, neschimbat
│       ├── pim_page.py               # PimPage: dropdown-uri div, căutare cu reîncărcarea tabelului
│       └── internet_pages.py         # the-internet: alerte, ferestre, iFrame, dropdown, checkbox, încărcare dinamică
└── tests/
    └── ui/
        ├── test_login.py             # din Sesiunea 8
        ├── test_advanced_interactions.py
        └── test_pim_filters.py
```

![Fig. 12 — Framework-ul după Sesiunea 9](/images/sessions/python-for-testing/py_s9/fig12_pom_s9.png)
<span class="image-caption">**Fig. 12** — Framework-ul după Sesiunea 9:</span>

- **Testele** rămân scurte și descriu doar ce face utilizatorul și ce trebuie să vadă.
- **Paginile** știu unde sunt elementele și cum se așteaptă pe fiecare pagină: alerte, ferestre, iFrame-uri, dropdown-uri.
- **`WebBasePage` v2** pune o așteptare explicită, cu mesaj, înaintea fiecărei acțiuni.
- **`conftest.py`** pornește browserul și, la eșec, salvează captura de ecran și HTML-ul în `artifacts/`.
- **Pentru tester**: când o pagină devine mai lentă sau își schimbă structura, modifici o singură clasă, iar testele rămân neatinse.

```ini
# pytest.ini
[pytest]
pythonpath = src
testpaths = tests
markers =
    ui: tests that start a real browser (slower)
```

### 11.3 `WebBasePage`, versiunea 2

```python
# src/pages/web_base_page.py  (versiunea din Sesiunea 9)
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait


class WebBasePage:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"
    PATH = "/"

    def __init__(self, driver, timeout=10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def find(self, locator):
        return self.wait.until(EC.visibility_of_element_located(locator), f"{locator} nu a devenit vizibil")

    def find_all(self, locator):
        return self.driver.find_elements(*locator)

    def click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator), f"{locator} nu a devenit clicabil").click()

    def type(self, locator, text):
        field = self.find(locator)
        field.send_keys(Keys.CONTROL, "a")
        field.send_keys(Keys.BACKSPACE)
        field.send_keys(text)

    def text_of(self, locator):
        return self.find(locator).text

    def wait_gone(self, locator):
        self.wait.until(EC.invisibility_of_element_located(locator), f"{locator} nu a dispărut")

    def wait_url_contains(self, fragment):
        self.wait.until(EC.url_contains(fragment), f"URL-ul nu conține {fragment!r}")

    def scroll_into_view(self, element):
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", element)
        return element
```

Față de Sesiunea 8 s-au schimbat trei lucruri. Fiecare așteptare are acum un **mesaj** care apare în raport. Au apărut metodele `wait_gone()` și `wait_url_contains()`. Iar derularea are o singură implementare, folosită de toate paginile. `LoginPage` și `DashboardPage` din Sesiunea 8 funcționează neschimbate peste această versiune.

### 11.4 Paginile de pe the-internet

```python
# src/pages/internet_pages.py
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.select import Select

from pages.web_base_page import WebBasePage


class InternetPage(WebBasePage):
    BASE_URL = "https://the-internet.herokuapp.com"


class AlertsPage(InternetPage):
    PATH = "/javascript_alerts"
    RESULT = (By.ID, "result")

    def _trigger(self, button_text):
        self.click((By.XPATH, f"//button[normalize-space()='{button_text}']"))
        return self.wait.until(EC.alert_is_present(), "alerta nu a apărut")

    def accept_alert(self):
        alert = self._trigger("Click for JS Alert")
        text = alert.text
        alert.accept()
        return text

    def answer_confirm(self, accept):
        alert = self._trigger("Click for JS Confirm")
        text = alert.text
        if accept:
            alert.accept()
        else:
            alert.dismiss()
        return text

    def answer_prompt(self, answer):
        alert = self._trigger("Click for JS Prompt")
        alert.send_keys(answer)
        alert.accept()

    def result(self):
        return self.text_of(self.RESULT)


class WindowsPage(InternetPage):
    PATH = "/windows"
    LINK = (By.LINK_TEXT, "Click Here")
    HEADING = (By.TAG_NAME, "h3")

    def open_new_window(self):
        original = self.driver.current_window_handle
        known = set(self.driver.window_handles)
        self.click(self.LINK)
        self.wait.until(EC.number_of_windows_to_be(len(known) + 1), "fereastra nouă nu s-a deschis")
        new_handle = (set(self.driver.window_handles) - known).pop()
        self.driver.switch_to.window(new_handle)
        return original, new_handle

    def heading(self):
        return self.text_of(self.HEADING)


class IframePage(InternetPage):
    PATH = "/iframe"
    FRAME = (By.ID, "mce_0_ifr")
    BODY = (By.ID, "tinymce")

    def editor_text(self):
        self.wait.until(EC.frame_to_be_available_and_switch_to_it(self.FRAME), "iFrame-ul editorului lipsește")
        try:
            return self.text_of(self.BODY)
        finally:
            self.driver.switch_to.default_content()


class DropdownPage(InternetPage):
    PATH = "/dropdown"
    SELECT = (By.ID, "dropdown")

    def choose(self, visible_text):
        Select(self.find(self.SELECT)).select_by_visible_text(visible_text)

    def selected(self):
        return Select(self.find(self.SELECT)).first_selected_option.text


class CheckboxesPage(InternetPage):
    PATH = "/checkboxes"
    BOXES = (By.CSS_SELECTOR, "#checkboxes input[type='checkbox']")

    def states(self):
        self.find(self.BOXES)
        return [box.is_selected() for box in self.find_all(self.BOXES)]

    def set_state(self, index, wanted):
        box = self.find_all(self.BOXES)[index]
        if box.is_selected() != wanted:
            box.click()


class DynamicLoadingPage(InternetPage):
    PATH = "/dynamic_loading/1"
    START = (By.CSS_SELECTOR, "#start button")
    FINISH = (By.CSS_SELECTOR, "#finish h4")

    def start_and_read(self):
        self.click(self.START)
        return self.text_of(self.FINISH)              # text_of() așteaptă vizibilitatea, nu doar prezența
```

### 11.5 `PimPage`: dropdown-uri construite din `div`-uri și un tabel care se reîncarcă

Toți localizatorii de mai jos au fost verificați live. Antetul tabelului are coloanele `["", "Id", "First (& Middle) Name", "Last Name", "Job Title", "Employment Status", "Sub Unit", "Supervisor", "Actions"]`, deci „Employment Status” este coloana cu indexul 5. După **Search**, rândurile vechi sunt scoase din DOM, apare `.oxd-table-loader`, iar apoi rândurile noi.

```python
# src/pages/pim_page.py
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from pages.web_base_page import WebBasePage


def has_class(name):
    """Predicat XPath pentru o clasă întreagă (Sesiunea 8, Cap. 6.4)."""
    return f"contains(concat(' ', normalize-space(@class), ' '), ' {name} ')"


class PimPage(WebBasePage):
    PATH = "/web/index.php/pim/viewEmployeeList"
    HEADER = (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")
    SEARCH = (By.CSS_SELECTOR, "button[type='submit']")
    ROWS = (By.CSS_SELECTOR, ".oxd-table-card")
    CELLS = (By.CSS_SELECTOR, ".oxd-table-cell")
    LOADER = (By.CSS_SELECTOR, ".oxd-table-loader")
    LISTBOX = (By.CSS_SELECTOR, "div[role='listbox']")
    RECORDS = (By.CSS_SELECTOR, ".orangehrm-horizontal-padding span.oxd-text")
    STATUS_COLUMN = 5

    def _select_field(self, label):
        return (By.XPATH, f"//label[normalize-space()='{label}']/ancestor::div[{has_class('oxd-input-group')}]"
                          f"//div[{has_class('oxd-select-text-input')}]")

    def is_loaded(self):
        return self.text_of(self.HEADER) == "PIM"

    def choose_option(self, label, option):
        field = self._select_field(label)
        self.click(field)
        self.click((By.XPATH, f"//div[@role='listbox']//div[@role='option'][normalize-space()='{option}']"))
        self.wait_gone(self.LISTBOX)
        return self.text_of(field)

    def search(self):
        old_rows = self.find_all(self.ROWS)
        self.click(self.SEARCH)
        if old_rows:
            self.wait.until(EC.staleness_of(old_rows[0]), "tabelul nu s-a reîncărcat după Search")
        self.wait_gone(self.LOADER)
        return self

    def records_text(self):
        return self.text_of(self.RECORDS)

    def column(self, index):
        return [row.find_elements(*self.CELLS)[index].text for row in self.find_all(self.ROWS)]
```

Metoda `search()` merită citită de două ori. Înainte de click, păstrează o referință la primul rând vechi. După click, așteaptă ca acesta să devină „învechit” (`staleness_of`), adică să fie scos din DOM, apoi așteaptă dispariția indicatorului de încărcare. Abia apoi rândurile citite sunt sigur cele noi. Este exact `StaleElementReferenceException` din Sesiunea 8, folosită de data aceasta **în favoarea** noastră.

### 11.6 Testele

```python
# tests/ui/test_advanced_interactions.py
import os

import pytest

from pages.internet_pages import (AlertsPage, CheckboxesPage, DropdownPage, DynamicLoadingPage,
                                  IframePage, WindowsPage)

pytestmark = pytest.mark.ui


def test_dynamic_loading_shows_hello_world(driver):
    assert DynamicLoadingPage(driver).open().start_and_read() == "Hello World!"


def test_js_alert_is_accepted(driver):
    page = AlertsPage(driver).open()
    assert page.accept_alert() == "I am a JS Alert"
    assert page.result() == "You successfully clicked an alert"


@pytest.mark.parametrize("accept, expected", [(True, "You clicked: Ok"), (False, "You clicked: Cancel")])
def test_js_confirm(driver, accept, expected):
    page = AlertsPage(driver).open()
    assert page.answer_confirm(accept) == "I am a JS Confirm"
    assert page.result() == expected


def test_js_prompt_echoes_text(driver):
    page = AlertsPage(driver).open()
    page.answer_prompt("QualiAdept")
    assert page.result() == "You entered: QualiAdept"


def test_new_window_and_back(driver):
    page = WindowsPage(driver).open()
    original, _ = page.open_new_window()
    assert page.heading() == "New Window"
    driver.close()
    driver.switch_to.window(original)
    assert page.heading() == "Opening a new window"


def test_text_inside_iframe(driver):
    assert IframePage(driver).open().editor_text() == "Your content goes here."


def test_native_dropdown(driver):
    page = DropdownPage(driver).open()
    page.choose("Option 2")
    assert page.selected() == "Option 2"


def test_checkboxes_are_set_idempotently(driver):
    page = CheckboxesPage(driver).open()
    assert page.states() == [False, True]
    for _ in range(2):                                   # a doua trecere nu trebuie să schimbe nimic
        page.set_state(0, True)
        page.set_state(1, True)
    assert page.states() == [True, True]


@pytest.mark.skipif(os.getenv("DEMO_FAIL") != "1", reason="demo: setează DEMO_FAIL=1 ca să vezi captura")
def test_demo_failure_creates_screenshot(driver):
    AlertsPage(driver).open()
    assert driver.title == "Un titlu greșit, intenționat"
```

```python
# tests/ui/test_pim_filters.py
import pytest

from pages.login_page import LoginPage
from pages.pim_page import PimPage

pytestmark = pytest.mark.ui


@pytest.fixture
def pim(driver):
    LoginPage(driver).open().login("Admin", "admin123").header_text()
    page = PimPage(driver).open()
    assert page.is_loaded()
    return page


def test_employment_status_dropdown_shows_choice(pim):
    assert pim.choose_option("Employment Status", "Full-Time Permanent") == "Full-Time Permanent"


def test_filter_returns_only_matching_status(pim):
    pim.choose_option("Employment Status", "Full-Time Permanent")
    statuses = pim.search().column(PimPage.STATUS_COLUMN)
    assert all(status == "Full-Time Permanent" for status in statuses)
```

```bash
pip install "selenium>=4.27" "pytest>=8.0"
pytest -m ui -v                                    # toate testele UI
$env:DEMO_FAIL="1"; pytest -k demo -v              # vezi o captură de ecran în artifacts/
```

Ultimul test PIM nu verifică un număr fix de rezultate. Pe demo-ul partajat, la verificarea noastră, filtrul „Full-Time Permanent” a întors 2 angajați, dar mâine pot fi 0 sau 20. Testul verifică regula de business, valabilă indiferent de date: **fiecare** rând afișat are statusul cerut.

#### 🕵️ Ochiul de Tester: AI Guardrails pentru sincronizare

Înainte să accepți cod de sincronizare generat de un asistent AI, verifică cinci lucruri:

1. **Nu există `time.sleep()`** în teste sau în Page Objects (Capitolul 2).
2. **Nu există `implicitly_wait()`** combinat cu `WebDriverWait` (Capitolul 3).
3. **Condiția se potrivește cu acțiunea**: clicabil înainte de click, vizibil înainte de citire (Capitolul 4).
4. **Nu există click-uri prin JavaScript** fără o justificare scrisă (Capitolul 9).
5. **Fiecare `switch_to` are drum de întoarcere**: `default_content()` după iFrame, `switch_to.window(original)` după o fereastră nouă (Capitolele 5 și 7).

Modelele de limbaj au învățat din milioane de exemple scrise în grabă, iar aceste cinci greșeli sunt printre cele mai frecvente în ele.

::: tip 💡 Analogia QualiAdept: „Dirijorul orchestrei”
Muzicienii unei orchestre nu numără secundele ca să știe când să intre. Se uită la dirijor, care le dă semnalul exact când muzica a ajuns acolo. `WebBasePage` este dirijorul suitei tale: fiecare test „intră” doar când pagina i-a dat semnalul. Iar dacă semnalul nu vine, dirijorul oprește piesa cu un mesaj clar, nu lasă orchestra să cânte pe ghicite.
:::


#### 🧪 Exercițiu de reflexie

Adaugă la `PimPage` o metodă `reset()`, care apasă butonul **Reset** și așteaptă ca dropdown-ul „Employment Status” să revină la „-- Select --”. Ce condiție folosești? Există în `expected_conditions` una potrivită, sau scrii o condiție proprie?

## Capitolul 12: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Toate cele patru provocări se rezolvă integral în compilatorul Python din browser, fără Selenium: un mecanism de așteptare pe un ceas simulat, două funcții de interpretare a textelor pe care testele le citesc din pagină și un Page Object pentru dropdown-ul OrangeHRM, cu un driver simulat. Fiecare are cod de pornire, teste de verificare și o soluție de referință în Anexă.
:::


### 12.1 Provocarea 1: propria ta așteptare explicită

Scrie `poll_until(condition, timeout, interval=0.5, clock=None, ignored=())`:

- apelează `condition()` imediat; dacă întoarce o valoare „adevărată”, o întoarce;
- excepțiile din `ignored` înseamnă „încă nu”; orice altă excepție trece mai departe, nemodificată;
- după o încercare nereușită, dacă au trecut cel puțin `timeout` secunde de la start, aruncă `TimeoutError` cu un mesaj care conține durata (de exemplu „... în 2 s”); altfel face `clock.sleep(interval)` și reîncearcă;
- fără `clock`, folosește timpul real (`time.monotonic()` și `time.sleep()`).

```python
# Cod de pornire – Provocarea 1
class FakeClock:
    def __init__(self):
        self.now = 0.0

    def sleep(self, seconds):
        self.now += seconds


def poll_until(condition, timeout, interval=0.5, clock=None, ignored=()):
    """Apelează condition() până întoarce o valoare adevărată sau expiră timpul."""
    pass
```

```python
# Teste de verificare – Provocarea 1
clock = FakeClock()
calls = []


def ready_after_1_2s():
    calls.append(clock.now)
    return "OK" if clock.now >= 1.2 else None


assert poll_until(ready_after_1_2s, timeout=5, interval=0.5, clock=clock) == "OK"
assert calls == [0.0, 0.5, 1.0, 1.5]

clock = FakeClock()
try:
    poll_until(lambda: False, timeout=2, interval=0.5, clock=clock)
    raise AssertionError("trebuia să apară TimeoutError")
except TimeoutError as e:
    assert "2 s" in str(e)
assert clock.now == 2.0

clock = FakeClock()
attempts = iter([LookupError("încă nu"), LookupError("încă nu"), "gata"])


def flaky():
    value = next(attempts)
    if isinstance(value, Exception):
        raise value
    return value


assert poll_until(flaky, timeout=5, clock=clock, ignored=(LookupError,)) == "gata"
try:
    poll_until(lambda: 1 / 0, timeout=5, clock=FakeClock())
    raise AssertionError("ZeroDivisionError trebuia să treacă mai departe")
except ZeroDivisionError:
    pass
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

### 12.2 Provocarea 2: interpretarea rezultatului de pe `/javascript_alerts`

Scrie `parse_alert_result(text)`, care transformă textul din `p#result` într-un dicționar:

- „You successfully clicked an alert” → `{"type": "alert", "value": None}`;
- „You clicked: Ok” / „You clicked: Cancel” → `{"type": "confirm", "value": True}` / `False`;
- „You entered: X” → `{"type": "prompt", "value": "X"}` (inclusiv valoarea goală);
- spațiile de la început și de la final se ignoră; orice alt text aruncă `ValueError`.

```python
# Cod de pornire – Provocarea 2
def parse_alert_result(text):
    """Textul din p#result -> {'type': ..., 'value': ...}."""
    pass
```

```python
# Teste de verificare – Provocarea 2
assert parse_alert_result("You successfully clicked an alert") == {"type": "alert", "value": None}
assert parse_alert_result("You clicked: Ok") == {"type": "confirm", "value": True}
assert parse_alert_result(" You clicked: Cancel \n") == {"type": "confirm", "value": False}
assert parse_alert_result("You entered: QualiAdept") == {"type": "prompt", "value": "QualiAdept"}
assert parse_alert_result("You entered: Ana Pop") == {"type": "prompt", "value": "Ana Pop"}
assert parse_alert_result("You entered:") == {"type": "prompt", "value": ""}
for bad in ["You clicked: Maybe", "", "Hello World!"]:
    try:
        parse_alert_result(bad)
        raise AssertionError(f"trebuia să apară ValueError pentru {bad!r}")
    except ValueError:
        pass
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

### 12.3 Provocarea 3: câte înregistrări spune OrangeHRM că a găsit?

Deasupra tabelului PIM apare un text de forma „(12) Records Found” (verificat live: „(12) Records Found”, apoi „(2) Records Found” după filtrare). Scrie `records_found(text)`, care întoarce numărul:

- „(12) Records Found” → `12`; acceptă și forma la singular, „(1) Record Found” → `1`;
- „No Records Found” → `0`;
- spațiile de la capete și diferențele de majuscule se ignoră; orice alt format aruncă `ValueError`.

```python
# Cod de pornire – Provocarea 3
def records_found(text):
    """'(12) Records Found' -> 12; 'No Records Found' -> 0."""
    pass
```

```python
# Teste de verificare – Provocarea 3
assert records_found("(12) Records Found") == 12
assert records_found("(2) Records Found") == 2
assert records_found("  (1) Record Found ") == 1
assert records_found("No Records Found") == 0
assert records_found("(0) records found") == 0
for bad in ["12 Records Found", "(abc) Records Found", "Records Found", ""]:
    try:
        records_found(bad)
        raise AssertionError(f"trebuia să apară ValueError pentru {bad!r}")
    except ValueError:
        pass
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

### 12.4 Provocarea 4: Page Object pentru dropdown-ul OrangeHRM

Codul de pornire conține un driver simulat care imită exact comportamentul verificat live: opțiunile (`div[role=option]`) există doar cât timp lista e deschisă, un click pe câmp o deschide sau o închide, iar un click pe o opțiune o alege și închide lista. Completează clasa `CustomSelect`:

- `selected_text()`: textul afișat în câmp;
- `options()`: textele opțiunilor, **fără** „-- Select --”, lăsând lista **închisă** la final;
- `choose(text)`: deschide lista, alege opțiunea și întoarce textul afișat după alegere; dacă opțiunea nu există, închide lista și aruncă `ValueError` cu lista opțiunilor disponibile în mesaj.

```python
# Cod de pornire – Provocarea 4
CSS, XPATH = "css selector", "xpath"   # valorile reale din selenium.webdriver.common.by.By
STATUS_FIELD = (XPATH, "//label[normalize-space()='Employment Status']/ancestor::div"
                       "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]"
                       "//div[contains(concat(' ', normalize-space(@class), ' '), ' oxd-select-text-input ')]")
OPTIONS = (XPATH, "//div[@role='listbox']//div[@role='option']")


# --- Driverul simulat (nu modifica) ---
class FakeElement:
    def __init__(self, text="", on_click=None):
        self.text, self._on_click = text, on_click

    def click(self):
        if self._on_click:
            self._on_click(self)


class FakeOrangeSelectDriver:
    CHOICES = ["-- Select --", "Freelance", "Full-Time Contract", "Full-Time Permanent", "Full-Time Probation"]

    def __init__(self):
        self.is_open = False
        self.field = FakeElement("-- Select --", on_click=self._toggle)

    def _toggle(self, _):
        self.is_open = not self.is_open

    def _pick(self, option):
        self.field.text = option.text
        self.is_open = False

    def find_element(self, by, value):
        if (by, value) == STATUS_FIELD:
            return self.field
        raise LookupError(f"no such element: {value}")

    def find_elements(self, by, value):
        if (by, value) == OPTIONS and self.is_open:
            return [FakeElement(text, on_click=self._pick) for text in self.CHOICES]
        return []


# --- Codul tău ---
class CustomSelect:
    PLACEHOLDER = "-- Select --"

    def __init__(self, driver, field_locator):
        self.driver, self.field_locator = driver, field_locator

    def selected_text(self):
        pass

    def options(self):
        pass

    def choose(self, text):
        pass
```

```python
# Teste de verificare – Provocarea 4
drv = FakeOrangeSelectDriver()
status = CustomSelect(drv, STATUS_FIELD)
assert status.selected_text() == "-- Select --"
assert status.options() == ["Freelance", "Full-Time Contract", "Full-Time Permanent", "Full-Time Probation"]
assert drv.is_open is False
assert status.choose("Full-Time Permanent") == "Full-Time Permanent"
assert drv.is_open is False
try:
    status.choose("Part-Time")
    raise AssertionError("trebuia să apară ValueError")
except ValueError as e:
    assert "Freelance" in str(e)
assert drv.is_open is False
assert status.selected_text() == "Full-Time Permanent"
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

#### 🕵️ Ochiul de Tester: ce nu știe driverul simulat

Driverul simulat deschide lista **instantaneu**, pe când cel real are nevoie de câteva zeci de milisecunde. Peste Selenium, fiecare `find_elements(OPTIONS)` de după click devine o așteptare, ca în `PimPage.choose_option()`. Dublura testează logica, iar sincronizarea o testează doar aplicația reală.

## Capitolul 13: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Ai învățat să faci testele să aștepte **condiții**, nu **secunde**, și să lucrezi cu tot ce iese din fluxul obișnuit al unei pagini: ferestre noi, alerte, documente încorporate, liste care există doar cât sunt deschise. Framework-ul tău are acum dovezi automate la fiecare eșec. În Sesiunea 10 îl transformăm în forma finală: Selene, cu așteptări automate pentru fiecare acțiune, configurare centralizată și rulare în GitHub Actions.
:::


### 13.1 Recapitulare

| Concept | Ce trebuie să reții |
|---|---|
| Sincronizare | Pagina nu e gata când `get()` se întoarce. Durata variază la fiecare rulare |
| Test *flaky* | Același cod, rezultate diferite. Se tratează ca defect, nu cu reîncercări |
| `time.sleep()` | Prea scurt în zilele lente, prea lung în rest. Interzis în framework |
| `implicitly_wait()` | Valoarea implicită 0. Doar prezența în DOM. Nu se amestecă cu explicitul (≈ 20 s în loc de 15) |
| `WebDriverWait` | `until(condiție, mesaj)`, întoarce rezultatul condiției, `poll_frequency` 0,5 s, `TimeoutException` |
| Condiții | Prezent ≠ vizibil ≠ clicabil. `invisibility_of`, `staleness_of`, `alert_is_present`, `frame_to_be_...`, `any_of` |
| Condiții proprii | Orice funcție sau clasă cu `__call__(driver)` care întoarce o valoare adevărată |
| Ferestre | `window_handles`, diferență de mulțimi, `switch_to.window()`, `close()` + întoarcere |
| Alerte native | `EC.alert_is_present()`, `text`, `accept()`, `dismiss()`, `send_keys()`. Pop-up-urile HTML nu sunt alerte |
| iFrame-uri | `switch_to.frame()`, `parent_frame()`, `default_content()`, context manager pentru ieșire garantată |
| Dropdown-uri | `Select` doar pentru `<select>`. Pentru `div`-uri: click → listă → opțiune → închidere |
| Checkbox | Setare idempotentă: click doar dacă starea diferă |
| JavaScript | `execute_script` + `return`, `scrollIntoView`, `ActionChains.scroll_to_element`. Click prin JS = ultima soluție |
| Dovezi la eșec | `pytest_runtest_makereport` + `StashKey` + captură și HTML înainte de `quit()` |

### 13.2 Misiunea practică

1. **Rulează suita** din Capitolul 11 pe calculatorul tău: o dată cu browserul vizibil și o dată headless. Apoi rulează testul demonstrativ cu `DEMO_FAIL=1` și deschide captura din `artifacts/`.
2. **Elimină orice `time.sleep()`** din proiectul tău din Sesiunea 8 și înlocuiește-l cu o condiție potrivită, folosind Matricea de Decizie din 11.1. Notează în README fiecare înlocuire.
3. **Extinde `PimPage`**: metoda `reset()` (exercițiul din Capitolul 11) și o metodă `records_count()`, care folosește `records_found()` din Provocarea 3. Scrie un test care verifică faptul că numărul afișat deasupra tabelului este cel puțin numărul de rânduri de pe prima pagină.
4. **Pagina `/nested_frames`**: scrie un Page Object `NestedFramesPage` cu o metodă `text_of_frame(*path)`, de exemplu `text_of_frame("frame-top", "frame-middle")` → „MIDDLE”, care folosește `inside_frame` și lasă mereu driverul în documentul principal.
5. **Livrabil**: un *pull request* în repository-ul tău, cu testele noi, capturi de ecran demonstrative și o secțiune în README cu tabelul condițiilor folosite.

> 💡 Știai că? Selene, biblioteca din Sesiunea 10, face automat ce ai scris manual în această sesiune: fiecare `browser.element(...).click()` așteaptă implicit ca elementul să fie vizibil și clicabil, cu un *timeout* configurabil o singură dată. După Sesiunea 9 vei ști exact ce face Selene „în spate”, iar când ceva nu merge, vei ști unde să cauți.

## Capitolul Bonus: Trei Povești despre Timp și Concurență ⏱️

::: info 🧠 Perspectivă
Problemele de sincronizare nu sunt o curiozitate a testelor UI. Ele apar oriunde două procese citesc și modifică aceeași stare fără să se coordoneze: un test și un browser, o bursă și mii de ordine, un server și două cereri trimise în aceeași milisecundă. Cele trei povești de mai jos arată costul lor, de la timpul pierdut de inginerii Google până la cea mai mare amendă primită vreodată de o bursă americană.
:::


### B.1 Google și costul testelor instabile (2016)

În mai 2016, John Micco, de la echipa de infrastructură de testare Google, a publicat pe Google Testing Blog un articol despre testele instabile din sistemul intern de integrare continuă. Cifrele erau surprinzătoare pentru o companie cu o cultură de testare atât de matură: aproximativ **1,5%** din toate rulările de teste raportau un rezultat instabil, aproape **16%** dintre teste aveau un anumit grad de instabilitate, iar aproximativ **84%** dintre tranzițiile unui test de la „trecut” la „picat” implicau un test instabil, nu un bug nou.

Altfel spus: când un test trecea brusc pe roșu, în majoritatea cazurilor nu se stricase nimic în cod. Inginerii pierdeau timp investigând alarme false, iar încrederea în semnalele roșii scădea. Google a răspuns cu unelte care reîncercau automat doar testele picate, care marcau și izolau testele instabile și care raportau statistici de instabilitate fiecărei echipe. Un articol ulterior, din 2017, vorbea despre aproximativ 4,2 milioane de teste și circa 63.000 de teste instabile pe săptămână, sub 2%, dar suficiente ca problema să rămână una de prim rang.

**Lecția pentru tester:** la scară mare, chiar și un procent mic de instabilitate produce zilnic sute de alarme false. Fiecare `time.sleep()` și fiecare condiție de așteptare greșită este o mică sursă de zgomot. Suita ta e utilă doar cât timp roșu înseamnă, cu adevărat, „s-a stricat ceva”.

### B.2 Listarea Facebook și cursa din sistemul NASDAQ (18 mai 2012)

Listarea Facebook la bursa NASDAQ, pe 18 mai 2012, era una dintre cele mai așteptate oferte publice inițiale din istorie. Prețul de deschidere urma să fie stabilit printr-un calcul special, numit *cross*, care adună toate ordinele de cumpărare și de vânzare primite până într-un anumit moment. În timpul calculului, investitorii au continuat să-și modifice și să-și anuleze ordinele. Sistemul verifica dacă registrul de ordine se schimbase între timp și, de fiecare dată când găsea o schimbare, relua calculul. A intrat într-o buclă din care nu mai ieșea.

Ca să deblocheze situația, inginerii NASDAQ au eliminat **câteva linii de cod**, adică exact verificarea care oprea calculul, fără să înțeleagă pe deplin cauza. Tranzacționarea a pornit cu aproximativ 19 minute întârziere, iar calculul a luat în considerare doar ordinele primite până la 11:11. Peste 38.000 de ordine au fost lăsate deoparte: aproximativ 8.000 au fost introduse abia la 11:30, iar circa 30.000 au rămas blocate mai mult de două ore. Confirmările către brokeri au întârziat, iar contul de erori al NASDAQ a ajuns cu o poziție scurtă de peste 3 milioane de acțiuni, pe care bursa a închis-o ulterior cu un profit de aproximativ 10,8 milioane de dolari. Pe 29 mai 2013, autoritatea americană de reglementare, SEC, a amendat NASDAQ cu **10 milioane de dolari**, cea mai mare amendă aplicată până atunci unei burse.

**Lecția pentru tester:** o problemă de sincronizare (o stare citită în timp ce se schimbă) a fost „rezolvată” prin eliminarea verificării care o semnala, exact cum un test care pică cu `ElementClickInterceptedException` e „reparat” cu un click prin JavaScript. Când o verificare se plânge, întâi afli de ce.

![Foto 6 — Studioul NASDAQ MarketSite din Times Square, New York](/images/sessions/python-for-testing/photos/py_s9_nasdaq.jpg)
<span class="image-caption">**Foto 6** — Studioul NASDAQ MarketSite din Times Square, New York. În spatele ecranelor cu cotații rulează sisteme care procesează milioane de ordine, iar o fracțiune de secundă de nesincronizare poate costa milioane de dolari. Sursa: Luca Marfè, Wikimedia Commons, licență CC BY 2.0.</span>

### B.3 Cardurile cadou Starbucks și cererile simultane (mai 2015)

În mai 2015, cercetătorul în securitate Egor Homakov, de la firma Sakurity, a testat funcția de transfer de sold între cardurile cadou Starbucks. A cumpărat trei carduri de câte 5 dolari și a observat că transferul de bani de pe un card pe altul nu era protejat împotriva cererilor **simultane**. Trimițând aceeași cerere de transfer de mai multe ori, în paralel, a reușit ca transferul să fie executat de două ori, deși soldul cardului sursă acoperea doar unul. Așa, din nimic, a apărut credit suplimentar. Homakov a raportat problema companiei și a pus înapoi banii obținuți astfel.

Acest tip de defect se numește *race condition* (condiție de cursă): rezultatul depinde de ordinea în care se execută două operații care se suprapun în timp. Un test care trimite cererile una câte una, frumos, în ordine, nu îl va găsi niciodată.

**Lecția pentru tester:** sincronizarea e o problemă a testelor, dar și a aplicațiilor. Testele UI din această sesiune învață să aștepte aplicația. Testele de concurență (Sesiunea 7, prin API) o provoacă intenționat, cu cereri simultane, ca să vadă dacă își păstrează consistența. Un tester complet le stăpânește pe amândouă.

::: tip 💡 Analogia QualiAdept: „Doi casieri și un singur seif”
Doi casieri primesc în aceeași secundă două cereri de retragere de 100 de lei din același cont cu 100 de lei. Amândoi se uită în registru, văd 100 de lei, aprobă și dau banii. Registrul ajunge la minus 100. Fiecare casier a lucrat corect, luat separat, dar niciunul n-a „așteptat” ca celălalt să termine. Asta e o condiție de cursă, iar soluția, la bancă și în cod, este aceeași: **o regulă clară despre cine așteaptă pe cine**.
:::


## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Compară soluția ta cu cea de referință. Dacă testele de verificare trec și poți explica fiecare rând, soluția ta e bună. Uită-te totuși la detalii: fiecare rezolvă o capcană reală din lucrul cu Selenium.
:::


### A.1 Soluția Provocării 1

```python
import time


class _RealClock:
    @property
    def now(self):
        return time.monotonic()

    def sleep(self, seconds):
        time.sleep(seconds)


def poll_until(condition, timeout, interval=0.5, clock=None, ignored=()):
    clock = clock or _RealClock()
    start = clock.now
    while True:
        try:
            value = condition()
            if value:
                return value
        except ignored:
            pass
        if clock.now - start >= timeout:
            raise TimeoutError(f"condiția nu s-a îndeplinit în {timeout} s")
        clock.sleep(interval)
```

`except ignored:` funcționează și cu un tuplu gol: `except ():` nu prinde nimic, deci orice excepție trece mai departe. Verificarea timpului se face **după** încercare, ca ultima încercare să aibă loc chiar la limită. Ceasul injectat (`clock`) este tehnica prin care testezi cod dependent de timp fără să aștepți cu adevărat.

### A.2 Soluția Provocării 2

```python
import re


def parse_alert_result(text):
    t = text.strip()
    if t == "You successfully clicked an alert":
        return {"type": "alert", "value": None}
    m = re.fullmatch(r"You clicked: (Ok|Cancel)", t)
    if m:
        return {"type": "confirm", "value": m.group(1) == "Ok"}
    m = re.fullmatch(r"You entered: ?(.*)", t, re.DOTALL)
    if m:
        return {"type": "prompt", "value": m.group(1)}
    raise ValueError(f"rezultat necunoscut: {text!r}")
```

`re.fullmatch` cere ca **tot** textul să respecte modelul, deci „You clicked: Maybe” nu trece. Spațiul opțional (` ?`) din ultimul model acceptă și varianta goală „You entered:”, rămasă după `strip()`.

### A.3 Soluția Provocării 3

```python
import re


def records_found(text):
    t = text.strip()
    if re.fullmatch(r"No Records? Found", t, re.IGNORECASE):
        return 0
    m = re.fullmatch(r"\((\d+)\) Records? Found", t, re.IGNORECASE)
    if not m:
        raise ValueError(f"text neașteptat: {text!r}")
    return int(m.group(1))
```

`Records?` acceptă și singularul, iar `re.IGNORECASE` acceptă diferențele de majuscule. Parantezele sunt scăpate (`\(` și `\)`), pentru că, nescăpate, ar forma un grup și nu ar mai căuta caracterul „(” în text.

### A.4 Soluția Provocării 4

```python
class CustomSelect:
    PLACEHOLDER = "-- Select --"

    def __init__(self, driver, field_locator):
        self.driver, self.field_locator = driver, field_locator

    def _field(self):
        return self.driver.find_element(*self.field_locator)

    def _open(self):
        if not self.driver.find_elements(*OPTIONS):
            self._field().click()
        return self.driver.find_elements(*OPTIONS)

    def _close(self):
        if self.driver.find_elements(*OPTIONS):
            self._field().click()

    def selected_text(self):
        return self._field().text

    def options(self):
        texts = [o.text for o in self._open() if o.text != self.PLACEHOLDER]
        self._close()
        return texts

    def choose(self, text):
        opts = self._open()
        for option in opts:
            if option.text == text:
                option.click()
                return self.selected_text()
        available = [o.text for o in opts if o.text != self.PLACEHOLDER]
        self._close()
        raise ValueError(f"Opțiunea {text!r} nu există. Disponibile: {available}")
```

`_open()` și `_close()` verifică starea înainte să dea click, din același motiv ca `set_checkbox()` din Capitolul 8: un click pe câmp **inversează** starea listei. Mesajul de eroare include opțiunile disponibile, astfel încât raportul unui test picat spune direct „Part-Time nu există, iată ce există”, fără să mai fie nevoie de o investigație.

<script setup>
const challenge1Initial = `def poll_until(timeline: list[dict], condition: str, max_polls: int) -> int:
    # TODO: Iterează cu index 1-based prin primele max_polls stări
    # TODO: 'visible' -> state['visible']
    # TODO: 'clickable' -> state['visible'] and state['enabled']
    # TODO: 'has_text' -> bool(state['text'].strip())
    # TODO: Returnează indexul (1-based) sau -1 dacă expiră timeout-ul
    pass

states = [
    {"visible": False, "enabled": False, "text": ""},
    {"visible": True, "enabled": False, "text": "Loading"},
    {"visible": True, "enabled": True, "text": "Submit"},
]
print("Clickable la poll:", poll_until(states, "clickable", 5))
`

const challenge1TestCases = [
  {
    "name": "Devine clickable la poll-ul 3",
    "call": "poll_until([{'visible': False, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': True, 'text': 'OK'}], 'clickable', 5)",
    "expected": 3
  },
  {
    "name": "Timeout înainte de a deveni clickable",
    "call": "poll_until([{'visible': False, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': True, 'text': 'OK'}], 'clickable', 2)",
    "expected": -1
  },
  {
    "name": "Condiția has_text ignoră spațiile",
    "call": "poll_until([{'visible': True, 'enabled': True, 'text': '   '}, {'visible': True, 'enabled': True, 'text': 'Dashboard'}], 'has_text', 3)",
    "expected": 2
  }
]

const challenge1Solution = `def poll_until(timeline: list[dict], condition: str, max_polls: int) -> int:
    for idx, state in enumerate(timeline[:max_polls], start=1):
        if condition == "visible" and state["visible"]:
            return idx
        if condition == "clickable" and state["visible"] and state["enabled"]:
            return idx
        if condition == "has_text" and bool(state["text"].strip()):
            return idx
    return -1
`

const challenge2Initial = `def resolve_frame_path(commands: list[str]) -> str:
    # TODO: Pornește cu stack = ["root"]
    # TODO: "frame:<name>" -> push <name>
    # TODO: "parent" -> pop (fără a elimina "root")
    # TODO: "default" -> resetează la ["root"]
    # TODO: Returnează "/".join(stack)
    pass

print(resolve_frame_path(["frame:checkout", "frame:card", "parent"]))
`

const challenge2TestCases = [
  {
    "name": "Coborâre 2 niveluri + parent_frame",
    "call": "resolve_frame_path(['frame:checkout', 'frame:card', 'parent'])",
    "expected": "root/checkout"
  },
  {
    "name": "Reset complet cu default_content",
    "call": "resolve_frame_path(['frame:a', 'frame:b', 'default', 'frame:c'])",
    "expected": "root/c"
  },
  {
    "name": "Parent apelat în root rămâne în root",
    "call": "resolve_frame_path(['parent', 'parent'])",
    "expected": "root"
  }
]

const challenge2Solution = `def resolve_frame_path(commands: list[str]) -> str:
    stack = ["root"]
    for cmd in commands:
        if cmd.startswith("frame:"):
            stack.append(cmd.split(":", 1)[1])
        elif cmd == "parent":
            if len(stack) > 1:
                stack.pop()
        elif cmd == "default":
            stack = ["root"]
    return "/".join(stack)
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează **bucla de polling din `WebDriverWait` și navigarea între iFrame-uri** direct în browser.

### Provocarea 1: Motor de Polling Explicit (`WebDriverWait`)
**Scenariu:** O așteptare explicită verifică periodic starea unui element (`{'visible': bool, 'enabled': bool, 'text': str}`) până când condiția este îndeplinită sau expiră numărul maxim de verificări (`max_polls`).  
**Cerință:** Implementează `poll_until(timeline, condition, max_polls) -> int` care returnează indexul (1-based) primei stări care satisface `condition` (`'visible'` -> `visible`, `'clickable'` -> `visible and enabled`, `'has_text'` -> `bool(text.strip())`), sau `-1` la timeout.

<PythonCompiler
  challenge-id="py-s9-c1"
  title="Provocarea 1: Motor de Polling Explicit (`WebDriverWait`)"
  description="Simulează comportamentul exact al buclei de polling din Selenium WebDriverWait."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Folosește enumerate(timeline[:max_polls], start=1) și verifică condiția pentru fiecare stare."
/>

---

### Provocarea 2: Navigator de Context iFrame (`switch_to`)
**Scenariu:** Când lucrezi cu iFrame-uri imbricate în Selenium, navighezi cu `frame:<nume>`, urci un nivel cu `parent`, sau revii la pagina principală cu `default`.  
**Cerință:** Implementează `resolve_frame_path(commands: list[str]) -> str` pornind din `'root'`. Returnează calea curentă separată prin `'/'` (ex: `'root/checkout/card'`). Dacă `parent` e apelat deja în `'root'`, rămâne în `'root'`.

<PythonCompiler
  challenge-id="py-s9-c2"
  title="Provocarea 2: Navigator de Context iFrame (`switch_to`)"
  description="Urmărește stiva de iFrame-uri exact ca `driver.switch_to.frame / parent_frame / default_content`."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește o listă stack = ['root']. La 'frame:X' adaugi X, la 'parent' faci pop dacă len(stack) &gt; 1, la 'default' resetezi la ['root']."
/>
