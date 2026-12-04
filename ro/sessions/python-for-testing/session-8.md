# Sesiunea 8: Introducere în Selenium WebDriver & Strategii de Localizare

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-8-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce este Selenium, din ce componente este format și unde își are locul în piramida testării;
- descrii arhitectura Selenium 4: drumul unei comenzi Python prin protocolul **W3C WebDriver**, prin driver (de exemplu `chromedriver`) și până în browser;
- înțelegi ce face **Selenium Manager** și de ce nu mai descarci manual drivere;
- pornești Chrome din Python, normal sau *headless*, și închizi corect sesiunea (`close()` vs. `quit()`);
- folosești cele 8 strategii de localizare și alegi strategia potrivită pentru fiecare element;
- scrii **selectori CSS avansați** și **XPath relativ** (axe, `normalize-space()`, `contains()`), evitând capcanele clasice;
- recunoști selectorii fragili (atribute generate, indexuri, XPath absolut) și construiești selectori robuști pentru elemente dinamice;
- interacționezi cu elementele (`click()`, `send_keys()`, `clear()`, `text`, `get_attribute()`) și interpretezi corect excepțiile;
- scrii primele teste UI pentru pagina de login OrangeHRM, organizate după modelul Page Object.
:::

> 💡 Știai că? Toate selectorii din această sesiune au fost verificați **live**, pe aplicația demo OrangeHRM (`https://opensource-demo.orangehrmlive.com`) și pe site-ul de exerciții `https://the-internet.herokuapp.com`, în decembrie 2026. Exemplele Python care nu au nevoie de browser au fost rulate și rezultatele lor apar în comentariile `# → ...`. Codul care pornește un browser a fost verificat după documentația oficială Selenium 4 (versiunea curentă a documentației: 4.53) și compilat fără erori. Îl rulezi pe calculatorul tău.

---

## Capitolul 1: De la Click-ul Manual la Browserul Condus de Cod 🌐

::: info 🧠 Perspectivă
În Masterclass QA Manual (Sesiunea 7) ai făcut un audit GUI complet pe OrangeHRM: ai inspectat DOM-ul în DevTools, ai verificat alinieri, culori și mesaje de eroare. Apoi, în Sesiunile 5–7 ale acestui curs, ai învățat să scrii teste cu `pytest` și să verifici un API cu `requests`. Acum unim cele două lumi: îi cerem lui Python să facă exact ce făceai tu cu mouse-ul și tastatura. Deschide browserul, completează câmpurile, apasă butonul, citește mesajul. Instrumentul care face asta de peste 20 de ani este **Selenium WebDriver**.
:::


### 1.1 Ce este, de fapt, Selenium

„Selenium” nu este un singur program, ci o **familie de proiecte open-source** pentru automatizarea browserelor:

| Componentă | Ce face | Când o folosești |
|---|---|---|
| Selenium WebDriver | Biblioteca prin care codul tău (Python, Java, C#, JavaScript, Ruby) controlează un browser real | Testele automate de UI, adică subiectul Sesiunilor 8–10 |
| Selenium Grid | Rulează testele pe mai multe mașini și browsere în paralel | Suite mari, rulări cross-browser în CI |
| Selenium IDE | Extensie de browser care înregistrează și redă pașii | Prototipuri rapide, reproducerea unui bug |
| Selenium Manager | Unealtă inclusă care găsește și descarcă driverul potrivit | Automat, la fiecare pornire a browserului |

![Fig. 1 — Ecosistemul Selenium](/images/sessions/python-for-testing/py_s8/fig01_selenium_ecosystem.png)
<span class="image-caption">**Fig. 1** — Ecosistemul Selenium:</span>

- **În centru**: Selenium WebDriver, biblioteca pe care o importăm din Python (`pip install selenium`).
- **Stânga**: limbajele cu suport oficial. Același test poate fi scris în Python, Java, C#, JavaScript sau Ruby, pentru că toate vorbesc același protocol cu browserul.
- **Dreapta**: browserele majore, fiecare cu driverul său (`chromedriver`, `geckodriver`, `msedgedriver`, `safaridriver`).
- **Jos**: Grid (scalare), IDE (înregistrare) și Selenium Manager (drivere automate).
- **Pentru tester**: când spui „am un test Selenium”, de obicei te referi la un test scris cu WebDriver. Celelalte componente sunt unelte ajutătoare.

### 1.2 De ce automatizăm interfața (și de ce nu automatizăm totul)

Testele de UI sunt cele mai apropiate de experiența reală a utilizatorului: dacă butonul „Login” nu poate fi apăsat, niciun test de API nu te salvează. În același timp, sunt **cele mai lente și cele mai fragile** teste din proiect. De aceea, în piramida testării pe care ai învățat-o în QA Manual (Sesiunea 2), ele stau în vârf: puține, bine alese, pentru fluxurile critice.

| Tip de test | Viteză tipică | Fragilitate | Exemplu pe OrangeHRM |
|---|---|---|---|
| Unitar (pytest) | milisecunde | foarte mică | funcția care calculează zilele de concediu |
| API (requests) | zeci–sute de ms | mică | `POST` care creează un angajat |
| UI (Selenium) | secunde | mare | login → PIM → căutarea unui angajat |

Regula QualiAdept: **automatizează în UI doar ce nu poți verifica mai jos în piramidă.** Validările de date le testezi la nivel de API sau de bază de date (Sesiunile 7 și QA Manual 11–14). În UI păstrezi fluxurile end-to-end și verificările care țin cu adevărat de interfață: mesajul de eroare apare, butonul e dezactivat, utilizatorul ajunge pe pagina corectă.

::: tip 💡 Analogia QualiAdept: „Robotul de test drive”
Imaginează-ți un producător de mașini. Motorul, frânele și airbagurile sunt testate separat, pe bancuri de probă, de mii de ori pe zi: acestea sunt testele unitare și de API. Dar înainte ca mașina să ajungă la client, cineva trebuie să se urce la volan, să pornească motorul, să apese pedalele și să verifice că totul funcționează **împreună**. Selenium este un robot care face acest test drive pe aplicația ta web: urcă în browser, apasă pedalele și raportează ce a văzut. Nu-l pui să testeze fiecare șurub, pentru că ar dura o veșnicie. Îl pui să conducă pe traseele importante.
:::


### 1.3 Selenium, Playwright, Selene: unde ne aflăm

Probabil ai auzit și de **Playwright** sau **Cypress**. Sunt unelte moderne, foarte bune. Selenium rămâne însă standardul industriei din trei motive: este bazat pe un **standard W3C** (Capitolul 2), are suport oficial de la toți producătorii de browsere și există în aproape orice companie cu o suită de teste matură. Dacă înțelegi Selenium, înțelegi și ce fac uneltele mai noi „sub capotă”.

În Sesiunea 10 vom trece la **Selene**, o bibliotecă Python construită peste Selenium, cu o sintaxă fluentă și așteptări automate. Ca să apreciezi ce îți oferă Selene, trebuie întâi să știi să lucrezi direct cu WebDriver. Asta facem în Sesiunile 8 și 9.

![Foto 1 — O probă de seleniu, elementul chimic care a dat numele uneltei](/images/sessions/python-for-testing/photos/py_s8_selenium_element.jpg)
<span class="image-caption">**Foto 1** — O probă de seleniu (Se, numărul atomic 34). Numele uneltei de testare este o glumă: în 2004, principalul produs comercial de testare era QuickTest de la Mercury Interactive, iar seleniul este cunoscut ca un antidot în intoxicația cu mercur. Povestea completă este în Capitolul Bonus. Sursa: W. Oelen, Wikimedia Commons, licență CC BY-SA 3.0.</span>

#### 🕵️ Ochiul de Tester: un test UI pentru fiecare bug găsit manual? Nu.

Când găsești un bug în UI, instinctul este să scrii imediat un test Selenium care îl reproduce. Oprește-te și întreabă: **unde a apărut, de fapt, defectul?** Dacă mesajul „Invalid credentials” lipsea pentru că API-ul de autentificare răspundea greșit, testul potrivit este un test de API. Dacă mesajul exista în răspuns, dar nu era afișat pe ecran, atunci da: e treaba unui test UI. Un tester bun alege nivelul testului la fel de atent ca pașii lui.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul proiect la care ai lucrat (sau la OrangeHRM). Alege trei scenarii pe care le-ai testa în UI cu Selenium și trei pe care le-ai muta la nivel de API sau de bază de date. Pentru fiecare, scrie într-o propoziție de ce.

## Capitolul 2: Arhitectura Selenium 4 și Protocolul W3C WebDriver 🏗️

::: info 🧠 Perspectivă
În IT Masterclass (Sesiunea 7) ai văzut cum circulă o cerere HTTP prin rețea, iar în QA Manual (Sesiunea 8) ai trimis singur cereri din Postman. Surpriza acestui capitol: **Selenium este, în esență, tot un client HTTP.** Fiecare `driver.find_element(...)` din Python devine o cerere HTTP cu un corp JSON, trimisă unui mic server local (driverul), care o traduce în comenzi pentru browser. Dacă ai înțeles API-urile, ai înțeles deja jumătate din Selenium.
:::


### 2.1 Drumul unei comenzi: de la Python la pixel

![Fig. 2 — Arhitectura Selenium 4: de la testul Python la browser](/images/sessions/python-for-testing/py_s8/fig02_architecture.png)
<span class="image-caption">**Fig. 2** — Arhitectura Selenium 4: de la testul Python la browser:</span>

- **1. Testul tău** apelează o metodă din biblioteca `selenium` (de exemplu `driver.get(url)`).
- **2. Biblioteca client** (*language binding*) transformă apelul într-o cerere HTTP standard, definită de specificația W3C WebDriver.
- **3. Driverul** (`chromedriver.exe`) este un server HTTP care rulează pe calculatorul tău, de obicei pe un port aleator, și înțelege acest protocol.
- **4. Browserul** primește comenzile de la driver printr-un canal intern (pentru Chrome, Chrome DevTools Protocol) și execută acțiunea: navighează, caută elementul, face click.
- **5. Răspunsul** face drumul invers, ca JSON: un titlu de pagină, o referință de element sau o eroare standardizată (de exemplu `no such element`).
- **Pentru tester**: fiecare comandă este o călătorie dus-întors. De aceea un test cu 300 de comenzi mici este vizibil mai lent decât unul cu 30 de comenzi bine alese.

### 2.2 Protocolul W3C WebDriver: un „API REST” pentru browsere

Din iunie 2018, **WebDriver este un standard oficial W3C** (*W3C Recommendation*), la fel ca HTML sau CSS. Asta înseamnă că Google, Mozilla, Microsoft și Apple au implementat același contract în driverele lor. Iată cum arată câteva comenzi din specificație, pe care le-ai recunoaște imediat dintr-o colecție Postman:

| Comanda Python | Metoda și ruta W3C | Ce întoarce |
|---|---|---|
| `webdriver.Chrome()` | `POST /session` | un `sessionId` unic |
| `driver.get(url)` | `POST /session/{id}/url` | nimic (`null`) |
| `driver.title` | `GET /session/{id}/title` | titlul paginii |
| `driver.find_element(...)` | `POST /session/{id}/element` | o referință de element |
| `element.click()` | `POST /session/{id}/element/{elementId}/click` | nimic (`null`) |
| `element.text` | `GET /session/{id}/element/{elementId}/text` | textul vizibil |
| `driver.quit()` | `DELETE /session/{id}` | sesiunea se închide |

Ca să vezi că nu e nimic magic, iată cum arată corpul JSON al unei cereri „Find Element” și răspunsul driverului. Codul de mai jos nu pornește niciun browser, doar construiește mesajele, exact cum le construiește biblioteca `selenium`:

```python
import json

# Cererea pe care o trimite find_element(By.CSS_SELECTOR, "input[name='username']")
request_body = {"using": "css selector", "value": "input[name='username']"}
print("POST /session/7f3c.../element")
print(json.dumps(request_body))

# Un răspuns tipic de la chromedriver: elementul este identificat printr-o cheie standard
W3C_ELEMENT_KEY = "element-6066-11e4-a52e-4f735466cecf"
response = {"value": {W3C_ELEMENT_KEY: "f.4A1C...d.9E2B.e.12"}}
element_id = response["value"][W3C_ELEMENT_KEY]
print("Element ID:", element_id)
# → POST /session/7f3c.../element
# → {"using": "css selector", "value": "input[name='username']"}
# → Element ID: f.4A1C...d.9E2B.e.12
```

![Fig. 3 — O singură comandă find_element, văzută ca cerere HTTP](/images/sessions/python-for-testing/py_s8/fig03_w3c_request.png)
<span class="image-caption">**Fig. 3** — O singură comandă `find_element`, văzută ca cerere HTTP:</span>

- **Sus**: linia de Python pe care o scrii.
- **Mijloc**: cererea `POST /session/{id}/element`, cu strategia (`using`) și valoarea (`value`) în corpul JSON.
- **Jos**: răspunsul. Elementul nu este „trimis” în Python. Primești doar un **identificator** (o referință), sub cheia standard `element-6066-11e4-a52e-4f735466cecf`.
- **Pentru tester**: obiectul `WebElement` din Python este doar o etichetă spre un element din browser. Dacă pagina se reîncarcă și elementul este recreat, eticheta nu mai indică nimic. Aceasta este originea celebrei `StaleElementReferenceException` (Capitolul 8).

> 💡 Știai că? Cheia ciudată `element-6066-11e4-a52e-4f735466cecf` este fixată prin specificația W3C și este identică pentru toate browserele. Este, practic, un UUID ales o singură dată de autorii standardului, ca să nu se confunde niciodată cu un câmp obișnuit dintr-un răspuns JSON.

Cele opt strategii de localizare pe care le vom studia în Capitolul 4 apar în cerere exact cu aceste nume, definite de standard. În Python, constantele din clasa `By` sunt chiar aceste șiruri de caractere:

```python
# Valorile reale ale constantelor din selenium.webdriver.common.by.By
W3C_STRATEGIES = {
    "ID": "id", "NAME": "name", "CLASS_NAME": "class name", "TAG_NAME": "tag name",
    "LINK_TEXT": "link text", "PARTIAL_LINK_TEXT": "partial link text",
    "CSS_SELECTOR": "css selector", "XPATH": "xpath",
}
for const, value in W3C_STRATEGIES.items():
    print(f"By.{const:<18} -> {value!r}")
# → By.ID                 -> 'id'
# → By.NAME               -> 'name'
# → By.CLASS_NAME         -> 'class name'
# → By.TAG_NAME           -> 'tag name'
# → By.LINK_TEXT          -> 'link text'
# → By.PARTIAL_LINK_TEXT  -> 'partial link text'
# → By.CSS_SELECTOR       -> 'css selector'
# → By.XPATH              -> 'xpath'
```

> 💡 Știai că? Specificația W3C definește de fapt doar cinci strategii: `css selector`, `link text`, `partial link text`, `tag name` și `xpath`. Strategiile `id`, `name` și `class name` sunt traduse de biblioteca Selenium în selectori CSS înainte de a fi trimise (de exemplu `By.ID, "x"` devine `[id="x"]`). Pentru tine, ca utilizator, toate opt funcționează la fel.

### 2.3 Selenium 3 vs. Selenium 4: ce s-a schimbat

Selenium 4, lansat pe 13 octombrie 2021, a fost prima versiune construită **integral** pe protocolul W3C. Versiunile mai vechi foloseau un protocol propriu (*JSON Wire Protocol*), iar driverele trebuiau să traducă între cele două, ceea ce producea diferențe subtile între browsere. Câteva schimbări pe care le vei întâlni în cod vechi, de exemplu în răspunsuri generate de AI:

| Cod vechi (Selenium 3) | Cod actual (Selenium 4) |
|---|---|
| `driver.find_element_by_id("x")` | `driver.find_element(By.ID, "x")` |
| `driver.find_elements_by_css_selector("a")` | `driver.find_elements(By.CSS_SELECTOR, "a")` |
| `webdriver.Chrome(executable_path="chromedriver.exe")` | `webdriver.Chrome()`, driverul e găsit de Selenium Manager |
| `options.headless = True` | `options.add_argument("--headless=new")` |
| `DesiredCapabilities` pentru tot | obiecte `Options` specifice fiecărui browser |

Metodele `find_element_by_*` au fost **eliminate complet** în Selenium 4.3 (2022). Dacă un tutorial sau un asistent AI ți le propune, codul va eșua imediat cu `AttributeError`.

#### 🕵️ Ochiul de Tester: AI-ul și codul Selenium „din 2019”

Modelele de limbaj au învățat din milioane de tutoriale scrise înainte de Selenium 4. Când îi ceri unui asistent AI „un test de login cu Selenium”, primești adesea `find_element_by_xpath(...)` sau un `executable_path` spre un driver descărcat manual. Codul arată plauzibil, dar nu rulează. Regula ta de aur din Sesiunea 1 rămâne valabilă: **nu accepți cod pe care nu-l poți explica rând cu rând** și verifici fiecare API în documentația oficială (`selenium.dev`), nu în memoria unui model.

### 2.4 Selenium Manager: sfârșitul driverelor descărcate manual

Până în 2022, primul pas al oricărui proiect Selenium era descărcarea manuală a driverului potrivit cu versiunea browserului. Problema: Chrome se **actualizează singur** (*evergreen*). Testul care mergea luni cu Chrome 113 și `chromedriver` 113 cădea marți, după ce Chrome trecea la 114, cu mesajul `session not created: This version of ChromeDriver only supports Chrome version 113`.

Din Selenium 4.6, fiecare versiune include **Selenium Manager**, o mică unealtă scrisă în Rust, care face automat patru pași:

![Fig. 4 — Cei patru pași ai Selenium Manager](/images/sessions/python-for-testing/py_s8/fig04_selenium_manager.png)
<span class="image-caption">**Fig. 4** — Cei patru pași ai Selenium Manager:</span>

- **1. Descoperă versiunea browserului** instalat pe mașină (de exemplu Chrome 143).
- **2. Află versiunea de driver compatibilă**, din metadatele publicate de producător (pentru Chrome: *Chrome for Testing*).
- **3. Descarcă driverul** și îl dezarhivează.
- **4. Îl păstrează în cache** (`~/.cache/selenium`, pe Windows `C:\Users\<nume>\.cache\selenium`), ca la următoarea rulare să nu mai descarce nimic.
- **Bonus**: din Selenium 4.11 poate descărca și **browserul** (Chrome for Testing), dacă nu există pe mașină. Asta e foarte util pe serverele de CI.
- **Pentru tester**: Selenium Manager intervine **doar dacă** nu găsește deja un driver configurat (în `PATH` sau dat explicit). Dacă un coleg a lăsat un `chromedriver.exe` vechi în `PATH`, Selenium îl va folosi pe acela, iar eroarea de versiune revine.

```bash
# Instalarea bibliotecii (în mediul virtual al proiectului)
pip install "selenium>=4.27"

# Verifici versiunea instalată
python -c "import selenium; print(selenium.__version__)"
```

::: tip 💡 Analogia QualiAdept: „Translatorul de la ambasadă”
Gândește-te la o conferință internațională. Tu vorbești româna (Python), delegația vorbește japoneza (Chrome). Între voi stă un translator acreditat: **driverul**. Specificația W3C este regulamentul ambasadei, care spune exact cum se formulează fiecare cerere, ca orice translator acreditat să o poată înțelege. Selenium Manager este secretariatul care, înainte de ședință, verifică ce dialect vorbește delegația în acea zi și cheamă translatorul potrivit. Fără el, veneai cu translatorul de anul trecut și ședința se termina înainte să înceapă.
:::


#### 🧪 Exercițiu de reflexie

Uită-te din nou la tabelul din secțiunea 2.2. Dacă un test face, în medie, 4 comenzi pe pas și are 25 de pași, câte cereri HTTP trimite spre driver? Dacă fiecare durează în medie 40 ms, cât timp se pierde doar în comunicare? Ce ai schimba în test ca să reduci acest timp fără să pierzi din acoperire?

## Capitolul 3: Primul Script: Pornirea Browserului 🚀

::: info 🧠 Perspectivă
În Sesiunea 6 ai învățat că o resursă deschisă trebuie închisă și că *fixture*-urile cu `yield` sunt locul perfect pentru asta. Un browser pornit de Selenium este exact o astfel de resursă: un proces greu, care consumă sute de megaocteți de memorie. Un test care uită să-l închidă lasă în urmă procese „zombi” care, după o noapte de rulări în CI, pot bloca serverul. În acest capitol pornim primul browser și învățăm să-l oprim corect.
:::


### 3.1 Cel mai mic script Selenium

```python
from selenium import webdriver

driver = webdriver.Chrome()          # Selenium Manager găsește driverul automat
try:
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    print(driver.title)              # → OrangeHRM
    print(driver.current_url)        # → https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
finally:
    driver.quit()                    # închide TOATE ferestrele și procesul driverului
```

Rulează scriptul pe calculatorul tău (`python primul_script.py`). Se deschide o fereastră Chrome cu o bară informativă de tipul „Chrome is being controlled by automated test software”. Pagina se încarcă, iar după câteva secunde fereastra dispare.

Trei lucruri de observat:

1. **`driver.get()` așteaptă încărcarea paginii.** Comanda se întoarce abia când documentul ajunge în starea `complete` (strategia implicită de încărcare, `page_load_strategy = "normal"`). Atenție: asta **nu** înseamnă că aplicația a terminat de afișat totul. OrangeHRM este o aplicație Vue.js: după ce HTML-ul se încarcă, JavaScript-ul mai construiește formularul câteva sute de milisecunde. Vom trata asta cu așteptările din Sesiunea 9.
2. **`try/finally` garantează închiderea.** Chiar dacă o linie din mijloc aruncă o excepție, `driver.quit()` rulează.
3. **Titlul este „OrangeHRM” pe toate paginile aplicației.** Am verificat: titlul nu se schimbă între login, dashboard și PIM. Un test care verifică doar titlul nu dovedește că ai ajuns pe pagina corectă. Pentru asta ai nevoie de un element specific paginii (Capitolul 9).

![Fig. 5 — Ciclul de viață al unei sesiuni WebDriver](/images/sessions/python-for-testing/py_s8/fig05_session_lifecycle.png)
<span class="image-caption">**Fig. 5** — Ciclul de viață al unei sesiuni WebDriver:</span>

- **Pornire**: `webdriver.Chrome(options)` creează sesiunea (`POST /session`). Este cel mai lent pas, de obicei 1–3 secunde.
- **Navigare**: `get(url)`, `back()`, `forward()`, `refresh()`.
- **Interacțiune**: găsești elemente și acționezi asupra lor, de oricâte ori.
- **`close()`**: închide **doar fereastra curentă**. Dacă era ultima, sesiunea poate rămâne într-o stare nedefinită.
- **`quit()`**: închide **toate** ferestrele și oprește driverul (`DELETE /session/{id}`). La finalul unui test folosești **întotdeauna** `quit()`.

### 3.2 Opțiunile browserului: `ChromeOptions`

Aproape orice proiect real configurează browserul. Opțiunile se dau printr-un obiect `Options`:

```python
from selenium import webdriver

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")          # fără fereastră vizibilă (modul headless modern)
options.add_argument("--window-size=1920,1080") # aceeași rezoluție pe laptop și în CI
options.add_argument("--lang=en-US")            # limba interfeței, pentru texte previzibile
options.page_load_strategy = "normal"           # implicit; alte valori: "eager", "none"

driver = webdriver.Chrome(options=options)
try:
    driver.get("https://the-internet.herokuapp.com/checkboxes")
    print(driver.title)                          # → The Internet
    print(driver.get_window_size())              # → {'width': 1920, 'height': 1080}
finally:
    driver.quit()
```

| Opțiune | La ce folosește | Atenție |
|---|---|---|
| `--headless=new` | Rulează Chrome fără interfață grafică (servere CI, Docker) | Modul headless „vechi” a fost eliminat din Chrome 132. `--headless` și `--headless=new` pornesc acum același mod |
| `--window-size=1920,1080` | Fixează dimensiunea ferestrei | În headless, dimensiunea implicită poate fi mică. Un meniu „hamburger” ascunde atunci link-urile pe care testul le caută |
| `--lang=en-US` | Fixează limba interfeței | Fără ea, pe un laptop în română, unele texte ale browserului pot apărea în română |
| `--incognito` | Profil curat, fără istoric | Rar necesar: Selenium pornește oricum un profil temporar, curat, la fiecare sesiune |
| `page_load_strategy` | Cât așteaptă `get()`: `normal` (tot), `eager` (DOM gata), `none` | `eager` accelerează testele, dar crește nevoia de așteptări explicite |

#### 🕵️ Ochiul de Tester: „pe laptopul meu merge”, varianta Selenium

Cel mai frecvent motiv pentru care un test trece local și pică în CI nu este codul, ci **mediul**: fereastra are altă dimensiune în headless, limba e diferită, rețeaua e mai lentă. Fixează explicit dimensiunea ferestrei și limba în **toate** mediile, nu doar în CI, și citește aceste valori dintr-un singur loc (o *fixture*, Sesiunea 6). Iar când un test pică doar în headless, primul lucru pe care îl faci este o captură de ecran la eșec. Vom automatiza asta în Sesiunea 9.

### 3.3 Browserul ca *fixture* pytest

Combinăm ce ai învățat în Sesiunea 6 cu Selenium. În `conftest.py` definim o *fixture* care pornește browserul înainte de test și îl închide după, indiferent dacă testul a trecut sau nu:

```python
# conftest.py
import os
import pytest
from selenium import webdriver


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    if os.getenv("HEADLESS", "1") == "1":         # implicit headless; HEADLESS=0 ca să vezi browserul
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1920,1080")
    options.add_argument("--lang=en-US")
    drv = webdriver.Chrome(options=options)
    yield drv                                      # aici rulează testul
    drv.quit()                                     # teardown: rulează și dacă testul a picat
```

```python
# tests/ui/test_smoke.py
def test_login_page_opens(driver):
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    assert driver.title == "OrangeHRM"
    assert "/auth/login" in driver.current_url
```

```bash
# Rulare cu browserul vizibil (Windows PowerShell), apoi headless
$env:HEADLESS="0"; pytest tests/ui -v
$env:HEADLESS="1"; pytest tests/ui -v
```

> 💡 Știai că? Scope-ul implicit al unei *fixture* este `function`: fiecare test primește un browser nou. Este cea mai sigură alegere, pentru că testele nu își moștenesc cookie-urile sau starea unul de la altul. Cu `scope="session"` câștigi viteză (un singur browser pentru toată suita), dar riști exact problemele de izolare discutate în Sesiunea 6. Începe cu `function`. Optimizează doar când ai măsurat că pornirea browserului este, într-adevăr, gâtul de sticlă.

::: tip 💡 Analogia QualiAdept: „Mașina de închiriat”
Un browser pornit de Selenium seamănă cu o mașină închiriată pentru un singur drum. O ridici curată de la agenție (`webdriver.Chrome()`), o folosești pentru traseul tău (testul) și o returnezi la final (`quit()`), chiar dacă drumul s-a terminat cu o pană (testul a picat). Dacă o abandonezi în parcare, agenția îți facturează în continuare. În CI, „factura” se plătește în memorie și procese blocate. *Fixture*-ul cu `yield` este contractul care garantează returnarea.
:::


#### 🧪 Exercițiu de reflexie

Rulează scriptul din secțiunea 3.1, dar comentează linia `driver.quit()` și rulează-l de cinci ori. Deschide Task Manager (Windows) și caută procesele `chrome.exe` și `chromedriver.exe`. Ce observi? Ce s-ar întâmpla pe un server de CI care rulează 500 de teste pe noapte?

## Capitolul 4: Anatomia DOM-ului și cele 8 Strategii de Localizare 🔎

::: info 🧠 Perspectivă
Ca să apese un buton, Selenium trebuie mai întâi să-l **găsească**. Tu, ca om, vezi butonul albastru „Login”. Selenium vede un arbore de noduri HTML: **DOM-ul** (*Document Object Model*), pe care l-ai explorat deja în DevTools în QA Manual, Sesiunea 7. Un **localizator** (*locator*) este adresa poștală a unui element în acest arbore. Calitatea localizatorilor decide, mai mult decât orice altceva, dacă suita ta de teste va fi stabilă sau un coșmar de întreținere.
:::


### 4.1 DOM-ul paginii de login OrangeHRM, văzut de Selenium

Iată un extras din DOM-ul **real** al paginii de login OrangeHRM (verificat în decembrie 2026). Am păstrat structura și atributele importante:

```html
<form class="oxd-form" method="post" action="/web/index.php/auth/validate" novalidate>
  <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
    <div class="oxd-input-group__label-wrapper">
      <i class="oxd-icon bi-person oxd-input-group__label-icon"></i>
      <label class="oxd-label" data-v-30ff22b1="">Username</label>
    </div>
    <div>
      <input class="oxd-input oxd-input--active" name="username" placeholder="Username" autofocus data-v-1f99f73c="">
    </div>
  </div>
  <!-- ... grupul pentru Password are aceeași structură, cu name="password" și type="password" ... -->
  <button type="submit" class="oxd-button oxd-button--medium oxd-button--main orangehrm-login-button"> Login </button>
</form>
```

![Fig. 6 — DOM-ul formularului de login OrangeHRM, ca arbore](/images/sessions/python-for-testing/py_s8/fig06_dom_tree.png)
<span class="image-caption">**Fig. 6** — DOM-ul formularului de login OrangeHRM, ca arbore:</span>

- **Rădăcina** este `form.oxd-form`. Sub ea, fiecare câmp are propriul `div.oxd-input-group`.
- **Fiecare grup** are două ramuri: un `div` cu eticheta (`label`) și un `div` cu câmpul (`input`). Eticheta și câmpul sunt **veri**, nu frați. Asta contează enorm când construim XPath-uri (Capitolul 6).
- **Atributele stabile** (verde): `name="username"`, `type="submit"`, textul vizibil „Username”, clasa `orangehrm-login-button`.
- **Atributele instabile** (roșu): `data-v-957b4417`, `data-v-1f99f73c`. Sunt *hash*-uri generate de Vue.js la fiecare compilare a aplicației și se pot schimba la următoarea versiune.
- **Pentru tester**: un localizator bun se agață de ramurile verzi și ignoră complet ramurile roșii.

### 4.2 Cele 8 strategii

| Strategie (`By.`) | Exemplu pe aplicațiile noastre | Când e alegerea bună | Capcana |
|---|---|---|---|
| `ID` | `By.ID, "dropdown"` (the-internet) | ID-ul există, e unic și fix | OrangeHRM nu are aproape deloc ID-uri pe câmpuri. Unele framework-uri generează ID-uri (`ember1234`) |
| `NAME` | `By.NAME, "username"` (OrangeHRM) | Câmpuri de formular cu `name` | Mai multe elemente pot avea același `name` (de exemplu butoane radio) |
| `CLASS_NAME` | `By.CLASS_NAME, "orangehrm-login-button"` | O singură clasă, descriptivă | Nu acceptă clase compuse: `"oxd-button oxd-button--main"` dă eroare |
| `TAG_NAME` | `By.TAG_NAME, "h5"` | Elemente unice pe pagină, liste de copii | Rar unic. Util mai ales cu `find_elements` |
| `LINK_TEXT` | `By.LINK_TEXT, "Click Here"` (the-internet) | Link-uri `<a>` cu text fix | Doar pentru `<a>`. Se rupe la traducerea interfeței |
| `PARTIAL_LINK_TEXT` | `By.PARTIAL_LINK_TEXT, "Elemental"` | Text lung sau variabil în link | Poate potrivi mai multe link-uri. Primește primul |
| `CSS_SELECTOR` | `By.CSS_SELECTOR, "input[name='username']"` | Majoritatea cazurilor: rapid și expresiv | Nu poate căuta după text și nu poate „urca” în arbore |
| `XPATH` | `By.XPATH, "//button[normalize-space()='Login']"` | Căutare după text, relații complexe | Ușor de scris fragil. XPath-ul absolut e interzis |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
try:
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    driver.implicitly_wait(10)  # doar pentru acest prim exemplu; în Sesiunea 9 îl înlocuim cu așteptări explicite

    username = driver.find_element(By.NAME, "username")
    password = driver.find_element(By.CSS_SELECTOR, "input[type='password']")
    login_btn = driver.find_element(By.CLASS_NAME, "orangehrm-login-button")
    title = driver.find_element(By.TAG_NAME, "h5")
    forgot = driver.find_element(By.XPATH, "//p[normalize-space()='Forgot your password?']")

    print(title.text)                                # → Login
    print(username.get_attribute("placeholder"))     # → Username
    print(login_btn.text)                            # → Login
    print(forgot.text)                               # → Forgot your password?
finally:
    driver.quit()
```

![Fig. 7 — Cele 8 strategii, de la cea mai stabilă la cea mai riscantă](/images/sessions/python-for-testing/py_s8/fig07_strategies.png)
<span class="image-caption">**Fig. 7** — Cele 8 strategii, de la cea mai stabilă la cea mai riscantă:</span>

- **Stânga (verde)**: atribute create special pentru identificare: `id` fix, `name`, atribute de test (`data-testid`).
- **Centru (galben)**: CSS și XPath relativ construite pe atribute stabile și text vizibil.
- **Dreapta (roșu)**: clase de stil, indexuri de poziție, XPath absolut, atribute generate.
- **Pentru tester**: strategia nu e „bună” sau „rea” în sine. `By.ID` pe un ID generat (`ember1234`) e mai fragil decât un XPath relativ după textul unei etichete.

### 4.3 `find_element` vs. `find_elements`: excepție sau listă goală

Diferența dintre singular și plural este una dintre cele mai importante din Selenium:

| | `find_element` (singular) | `find_elements` (plural) |
|---|---|---|
| Întoarce | **primul** element găsit (`WebElement`) | o **listă** cu toate elementele (`list[WebElement]`) |
| Dacă nu găsește nimic | aruncă `NoSuchElementException` | întoarce `[]`, **fără excepție** |
| Dacă găsește mai multe | îl ia pe primul, **în tăcere** | le întoarce pe toate |
| Folosire tipică | acțiuni (click, tastare) | numărare, verificarea absenței, tabele |

Ca să vezi comportamentul fără să pornești un browser, construim un **laborator offline**: încărcăm cu biblioteca `lxml` un extras din DOM-ul real al paginii PIM › Employee List din OrangeHRM și simulăm cele două metode. Rulează exemplele local, după `pip install lxml`. Blocurile din acest capitol și din Capitolul 6 se rulează **în ordine**, în același fișier sau în aceeași sesiune Python:

```python
from lxml import html   # pip install lxml

# Extras simplificat din DOM-ul real OrangeHRM: PIM > Employee List (decembrie 2026)
PAGE = """<html><body>
<div class="oxd-table-filter">
  <h5 class="oxd-text oxd-text--h5 oxd-table-filter-title">Employee Information</h5>
  <form class="oxd-form">
    <div class="oxd-grid-item oxd-grid-item--gutters">
      <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
        <div class="oxd-input-group__label-wrapper"><label class="oxd-label">Employee Id</label></div>
        <div><input class="oxd-input oxd-input--active" data-v-1f99f73c=""></div>
      </div>
    </div>
    <div class="oxd-grid-item oxd-grid-item--gutters">
      <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
        <div class="oxd-input-group__label-wrapper"><label class="oxd-label">Employment Status</label></div>
        <div><div class="oxd-select-wrapper"><div class="oxd-select-text oxd-select-text--active">
          <div class="oxd-select-text-input" tabindex="0">-- Select --</div></div></div></div>
      </div>
    </div>
    <div class="oxd-form-actions">
      <button type="reset" class="oxd-button oxd-button--medium oxd-button--ghost"> Reset </button>
      <button type="submit" class="oxd-button oxd-button--medium oxd-button--secondary orangehrm-left-space"> Search </button>
    </div>
  </form>
</div>
<div class="oxd-table orangehrm-employee-list" role="table">
  <div class="oxd-table-header" role="rowgroup">
    <div class="oxd-table-row oxd-table-row--with-border" role="row">
      <div class="oxd-table-header-cell" role="columnheader">Id</div>
      <div class="oxd-table-header-cell" role="columnheader">First (&amp; Middle) Name</div>
      <div class="oxd-table-header-cell" role="columnheader">Last Name</div>
    </div>
  </div>
  <div class="oxd-table-body">
    <div class="oxd-table-card">
      <div class="oxd-table-row oxd-table-row--with-border oxd-table-row--clickable" role="row">
        <div class="oxd-table-cell" role="cell"><div>0420</div></div>
        <div class="oxd-table-cell" role="cell"><div>Lucas</div></div>
        <div class="oxd-table-cell" role="cell"><div>Andrade</div></div>
        <div class="oxd-table-cell" role="cell">
          <button class="oxd-icon-button"><i class="oxd-icon bi-trash"></i></button>
          <button class="oxd-icon-button"><i class="oxd-icon bi-pencil-fill"></i></button>
        </div>
      </div>
    </div>
    <div class="oxd-table-card">
      <div class="oxd-table-row oxd-table-row--with-border oxd-table-row--clickable" role="row">
        <div class="oxd-table-cell" role="cell"><div>0421</div></div>
        <div class="oxd-table-cell" role="cell"><div>John</div></div>
        <div class="oxd-table-cell" role="cell"><div>Tester2806</div></div>
        <div class="oxd-table-cell" role="cell">
          <button class="oxd-icon-button"><i class="oxd-icon bi-trash"></i></button>
          <button class="oxd-icon-button"><i class="oxd-icon bi-pencil-fill"></i></button>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>"""

doc = html.document_fromstring(PAGE)

def show(xpath):
    """Afișează câte elemente găsește un XPath în laboratorul offline."""
    found = doc.xpath(xpath)
    print(f"{len(found)} element(e)  {xpath}")
    return found

show("//h5")
show("//button")
show("//button[@type='submit']")
show("//div[@role='row']")
# → 1 element(e)  //h5
# → 6 element(e)  //button
# → 1 element(e)  //button[@type='submit']
# → 3 element(e)  //div[@role='row']
```

Acum simulăm cele două metode Selenium, cu aceeași semantică:

```python
class NoSuchElementException(Exception):
    """Aceeași idee ca selenium.common.exceptions.NoSuchElementException."""


def find_element(xpath):
    found = doc.xpath(xpath)
    if not found:
        raise NoSuchElementException(f"no such element: {xpath}")
    return found[0]            # ca în Selenium: PRIMUL element, chiar dacă sunt mai multe


def find_elements(xpath):
    return doc.xpath(xpath)    # o listă, posibil goală, NICIODATĂ o excepție


print(find_element("//button").text_content().strip())   # → Reset
print(len(find_elements("//a[@id='nu-exista']")))        # → 0
try:
    find_element("//a[@id='nu-exista']")
except NoSuchElementException as e:
    print("Excepție:", e)
# → Excepție: no such element: //a[@id='nu-exista']
```

Observă primul rând: am cerut „un buton” și am primit **Reset**, adică primul buton din document, deși probabil ne gândeam la **Search**. `find_element` nu te avertizează când localizatorul tău potrivește mai multe elemente. Pur și simplu îl alege pe primul.

#### 🕵️ Ochiul de Tester: verifică unicitatea fiecărui localizator nou

Înainte să pui un localizator într-un test, verifică în consola DevTools câte elemente găsește. Pentru CSS scrii `document.querySelectorAll("button[type='submit']").length`, iar pentru XPath scrii `$x("//button[normalize-space()='Search']").length`. Rezultatul trebuie să fie exact `1`. Dacă e `2`, testul tău va apăsa, într-o zi, butonul greșit. În laboratorul offline, aceeași verificare se face cu funcția `show()`. Mai târziu o vom automatiza chiar în Page Object (Capitolul 9).

::: tip 💡 Analogia QualiAdept: „Curierul și adresa ambiguă”
Un curier primește un colet pentru „blocul de pe strada Florilor”. Pe strada Florilor sunt trei blocuri. Curierul conștiincios (`find_elements`) se întoarce și îți spune: „am găsit trei, pe care îl vrei?”. Curierul grăbit (`find_element`) lasă coletul la primul bloc și pleacă fluierând. Nimeni nu află de greșeală până când destinatarul real sună să întrebe unde e coletul. Un localizator bun este o adresă completă: stradă, număr, bloc, scară, apartament.
:::


![Foto 2 — Un poștaș american la livrare, în prima jumătate a secolului XX](/images/sessions/python-for-testing/photos/py_s8_postman.jpg)
<span class="image-caption">**Foto 2** — Un poștaș american la livrare, în prima jumătate a secolului XX. Sistemul poștal funcționează doar dacă fiecare adresă duce la **o singură** ușă, exact ca un localizator bun. Sursa: Smithsonian Institution, Wikimedia Commons, licență CC0.</span>

#### 🧪 Exercițiu de reflexie

În laboratorul offline, `//div[@role='row']` găsește 3 elemente, deși tabelul are doar 2 angajați. De unde vine al treilea? Scrie un XPath care găsește **doar** rândurile cu angajați. Indiciu: uită-te la părintele rândurilor din antet și al celor din corpul tabelului.

## Capitolul 5: Selectori CSS Avansați 🎯

::: info 🧠 Perspectivă
CSS-ul l-ai întâlnit în QA Manual (Sesiunea 7) ca limbaj de stil: culori, margini, fonturi. Partea din CSS care spune **cui** i se aplică un stil se numește *selector*, iar browserul o folosește pentru a găsi elemente extrem de repede. Selenium refolosește exact acest motor. Un selector CSS bine scris este, de regulă, primul tău instrument: scurt, rapid și ușor de citit.
:::


### 5.1 Anatomia unui selector CSS

![Fig. 8 — Anatomia unui selector CSS](/images/sessions/python-for-testing/py_s8/fig08_css_anatomy.png)
<span class="image-caption">**Fig. 8** — Anatomia unui selector CSS:</span>

- **Tag** (`button`): tipul elementului.
- **Clasă** (`.orangehrm-login-button`): un punct urmat de numele clasei. Mai multe clase lipite (`.a.b`) înseamnă că elementul trebuie să le aibă pe toate.
- **ID** (`#dropdown`): un diez urmat de ID.
- **Atribut** (`[type='submit']`): orice atribut HTML, cu diverși operatori de comparare.
- **Combinator** (spațiu, `>`, `+`, `~`): relația dintre două elemente.
- **Pseudo-clasă** (`:nth-child(2)`, `:not(...)`, `:checked`): stare sau poziție.
- **Pentru tester**: citește selectorul de la **dreapta la stânga**. Elementul căutat este întotdeauna ultimul segment, iar restul sunt condiții despre strămoșii lui.

### 5.2 Selectori de atribut: cele cinci comparații

| Operator | Înseamnă | Exemplu verificat live | Găsește |
|---|---|---|---|
| `[attr='v']` | egal exact | `input[name='username']` | câmpul Username (1) |
| `[attr^='v']` | începe cu | `input[placeholder^='Type for']` | cele 2 câmpuri cu autocompletare din PIM |
| `[attr$='v']` | se termină cu | `a[href$='viewPimModule']` | link-ul PIM din meniu (1) |
| `[attr*='v']` | conține | `a[href*='/pim/']` | cele 2 link-uri spre modulul PIM (meniu și „My Info”) |
| `[attr~='v']` | conține **cuvântul** `v` (separat prin spații) | `div[class~='oxd-input-group']` | cele 7 grupuri de câmpuri din filtrul PIM |

Ultimul operator este mai puțin cunoscut, dar e foarte valoros. `[class~='x']` este echivalentul exact al lui `.x`: caută cuvântul întreg din lista de clase. `[class*='x']` caută **orice subșir**, inclusiv în interiorul altor clase. Pe pagina PIM reală, `div[class~='oxd-input-group']` găsește **7** elemente (grupurile de câmpuri), iar `div[class*='oxd-input-group']` găsește **14**, pentru că prinde și cele 7 `div.oxd-input-group__label-wrapper` din interiorul lor. Vei vedea în Capitolul 6 cât de scump poate fi un subșir prins din greșeală.

### 5.3 Combinatori: relațiile dintre elemente

| Combinator | Sintaxă | Înseamnă | Exemplu OrangeHRM |
|---|---|---|---|
| Descendent | `A B` | B oriunde în interiorul lui A | `.oxd-table-card .oxd-table-cell` |
| Copil direct | `A > B` | B este fiu direct al lui A | `.oxd-form-actions > button` |
| Frate imediat | `A + B` | B vine **imediat** după A, același părinte | `button[type='reset'] + button` (Search) |
| Frate general | `A ~ B` | B vine oricând după A, același părinte | `.oxd-table-header ~ .oxd-table-body` |

### 5.4 Pseudo-clase utile pentru testare

| Pseudo-clasă | Exemplu | Folosire |
|---|---|---|
| `:nth-child(n)` | `.oxd-table-card .oxd-table-cell:nth-child(2)` | a doua celulă (coloana Id) din fiecare rând |
| `:first-child` / `:last-child` | `.oxd-form-actions > button:last-child` | ultimul buton din bara de acțiuni (Search) |
| `:not(...)` | `.oxd-table-row:not(.oxd-table-row--clickable)` | rândul de antet, care nu e clickabil |
| `:checked` | `#checkboxes input:checked` (the-internet) | checkbox-urile bifate |
| `:disabled` / `:enabled` | `button:disabled` | butoane dezactivate |

```python
from selenium.webdriver.common.by import By

# Presupunem un driver deja autentificat, pe pagina PIM > Employee List
search_btn = driver.find_element(By.CSS_SELECTOR, "button[type='reset'] + button")
id_cells = driver.find_elements(By.CSS_SELECTOR, ".oxd-table-card .oxd-table-cell:nth-child(2)")
pim_link = driver.find_element(By.CSS_SELECTOR, "a[href$='viewPimModule']")

print(search_btn.text)                   # → Search
print([c.text for c in id_cells][:2])    # primele două ID-uri din tabel (se schimbă de la o oră la alta)
print(pim_link.text)                     # → PIM
```

> 💡 Știai că? Pe pagina PIM, numărul de rânduri și ID-urile se schimbă **de la o oră la alta**. Demo-ul OrangeHRM este folosit simultan de oameni din toată lumea, care adaugă și șterg angajați. În timpul verificărilor pentru acest curs, într-o seară de decembrie 2026, tabelul avea 4 angajați. Câteva minute mai târziu apăruse un al cincilea (ID `0423`), iar după încă o oră erau 15, cu ID-uri ca `00000` sau `309c3e`. Lecția: pe un mediu partajat nu verifici niciodată date exacte create de alții. Verifici structura sau datele **pe care le-a creat chiar testul tău**.

### 5.5 Ce nu poate face CSS-ul

CSS-ul are două limitări importante pentru testare:

1. **Nu poate căuta după text.** Nu există un selector CSS standard de tipul „butonul care conține textul Search”. Pseudo-clasa `:contains()` pe care o vezi uneori în tutoriale vine din jQuery și **nu** funcționează în Selenium.
2. **Nu poate „urca” în arbore în mod clasic.** Din eticheta `Username` nu poți ajunge, cu CSS clasic, la părintele ei și apoi la câmpul de lângă. Browserele moderne suportă `:has()`, care rezolvă o parte din problemă (`div.oxd-input-group:has(label)`), dar căutarea după text tot nu e posibilă.

Pentru ambele situații folosim XPath.

#### 🕵️ Ochiul de Tester: `CLASS_NAME` nu acceptă spații

Una dintre cele mai frecvente erori la început: copiezi din DevTools atributul `class="oxd-button oxd-button--medium oxd-button--main orangehrm-login-button"` și scrii `By.CLASS_NAME, "oxd-button oxd-button--main"`. Selenium răspunde cu o eroare de selector invalid, pentru că `CLASS_NAME` acceptă **o singură** clasă. Ai două variante corecte: alegi clasa cea mai descriptivă (`By.CLASS_NAME, "orangehrm-login-button"`) sau scrii un selector CSS cu clasele lipite (`By.CSS_SELECTOR, ".oxd-button.orangehrm-login-button"`).

::: tip 💡 Analogia QualiAdept: „Filtrele din magazinul online”
Un selector CSS funcționează ca filtrele din stânga unui magazin online. „Pantofi” (tag), „marca X” (clasă), „mărimea 42” (atribut), „doar cei din secțiunea Reduceri” (strămoș). Fiecare filtru adăugat micșorează lista. Ai terminat când rămâne **un singur produs**. Dacă adaugi prea multe filtre, de exemplu „al treilea produs de pe raftul al doilea” (`:nth-child`), lista devine corectă azi, dar greșită mâine, când magazinul își rearanjează rafturile.
:::


#### 🧪 Exercițiu de reflexie

Deschide pagina PIM din OrangeHRM și consola DevTools. Scrie un selector CSS pentru butonul **Reset** fără să folosești textul și fără `:nth-child`. Apoi scrie un selector pentru **toate** celulele cu nume de familie (coloana Last Name). Verifică fiecare cu `document.querySelectorAll(...)`.

## Capitolul 6: XPath Relativ, Axe și Capcane 🧭

::: info 🧠 Perspectivă
XPath (*XML Path Language*) este un limbaj de interogare pentru arbori XML și HTML, standardizat de W3C în 1999, cu mult înainte de Selenium. Are o reputație proastă printre testeri, pentru că e ușor de folosit greșit: un XPath absolut de 15 niveluri copiat din DevTools se rupe la prima schimbare de design. Folosit corect, XPath-ul relativ este însă cel mai expresiv instrument de localizare pe care îl ai. Poate căuta după text, poate urca în arbore și poate exprima relații pe care CSS-ul nu le poate exprima.
:::


### 6.1 Absolut vs. relativ

- **XPath absolut** începe cu un singur `/` de la rădăcina documentului și descrie fiecare pas: `/html/body/div[2]/div[2]/div[1]/div/div[1]/div`. Este echivalentul indicației „mergi trei străzi, faci la stânga, a doua casă”.
- **XPath relativ** începe cu `//` („oriunde în document”) și descrie elementul prin **ce este**, nu prin **unde se află**: `//div[@role='cell']/div[normalize-space()='0420']`.

Să vedem în laboratorul offline ce se întâmplă cu cele două când pagina primește o mică schimbare: un banner de mentenanță adăugat la începutul paginii.

```python
ABSOLUTE = "/html/body/div[2]/div[2]/div[1]/div/div[1]/div"
RELATIVE = "//div[@role='cell']/div[normalize-space()='0420']"

print([e.text_content() for e in doc.xpath(ABSOLUTE)])   # → ['0420']
print([e.text_content() for e in doc.xpath(RELATIVE)])   # → ['0420']

# Aceeași pagină, după ce echipa de front-end adaugă un banner sus
PAGE_V2 = PAGE.replace("<body>", '<body><div class="oxd-alert">Maintenance tonight</div>', 1)
doc_v2 = html.document_fromstring(PAGE_V2)

print([e.text_content() for e in doc_v2.xpath(ABSOLUTE)])   # → []
print([e.text_content() for e in doc_v2.xpath(RELATIVE)])   # → ['0420']
```

Un singur `div` adăugat sus și XPath-ul absolut nu mai găsește nimic. Testul ar pica fără ca aplicația să aibă vreun defect. Este exact tipul de „fals pozitiv” care distruge încrederea echipei într-o suită de teste.

### 6.2 Vocabularul esențial

| Construcție | Înseamnă | Exemplu |
|---|---|---|
| `//tag` | orice element `tag`, oriunde | `//button` |
| `[@attr='v']` | atributul are valoarea `v` | `//input[@name='username']` |
| `[text()='v']` | un nod text direct al elementului este exact `v` | `//label[text()='Username']` |
| `[normalize-space()='v']` | textul complet, fără spațiile de la capete și cu spațiile multiple reduse | `//button[normalize-space()='Search']` |
| `contains(x, 'v')` | `x` conține subșirul `v` | `//p[contains(., 'Forgot')]` |
| `starts-with(x, 'v')` | `x` începe cu `v` | `//input[starts-with(@placeholder,'Type')]` |
| `[.//x]` | are un descendent `x` (filtru) | `//div[@role='row'][.//div[text()='0420']]` |
| `and`, `or`, `not()` | combinații logice | `//button[@type='submit' and not(@disabled)]` |
| `(...)[n]` | al n-lea din **tot** rezultatul | `(//div[@role='row'])[2]` |

Diferența dintre `text()` și `normalize-space()` contează mai des decât ai crede. În OrangeHRM, textul butoanelor are spații în jur (`<button> Search </button>`), iar `text()='Search'` nu găsește nimic:

```python
show("//button[text()='Search']")
show("//button[normalize-space()='Search']")
show("//button[contains(., 'Search')]")
# → 0 element(e)  //button[text()='Search']
# → 1 element(e)  //button[normalize-space()='Search']
# → 1 element(e)  //button[contains(., 'Search')]
```

### 6.3 Axele: cum „urci” și „cobori” în arbore

Puterea specială a XPath-ului sunt **axele**: direcțiile în care te poți deplasa pornind de la un element.

![Fig. 9 — Axele XPath, pornind de la eticheta „Employee Id”](/images/sessions/python-for-testing/py_s8/fig09_xpath_axes.png)
<span class="image-caption">**Fig. 9** — Axele XPath, pornind de la eticheta „Employee Id”:</span>

- **`parent::`**: părintele direct (`div.oxd-input-group__label-wrapper`).
- **`ancestor::`**: toți strămoșii, până la rădăcină (inclusiv `div.oxd-input-group` și `form`).
- **`following-sibling::`** / **`preceding-sibling::`**: frații de după sau de dinainte, cu același părinte.
- **`descendant::`** (prescurtat `//` în interiorul unei expresii): toți urmașii.
- **Drumul tipic**: de la etichetă urci la grupul comun (`ancestor::div[...]`), apoi cobori la câmp (`//input`). Așa găsești un câmp după **textul etichetei**, cum îl găsește și un om.

```python
# De la eticheta vizibilă la câmpul de lângă ea, prin strămoșul comun
show("//label[normalize-space()='Employee Id']/parent::div/following-sibling::div//input")
show("//label[normalize-space()='Employee Id']/ancestor::div[@class='oxd-input-group oxd-input-field-bottom-space']//input")
# → 1 element(e)  //label[normalize-space()='Employee Id']/parent::div/following-sibling::div//input
# → 1 element(e)  //label[normalize-space()='Employee Id']/ancestor::div[@class='oxd-input-group oxd-input-field-bottom-space']//input
```

Ambele funcționează, dar al doilea are o problemă ascunsă: compară **tot** atributul `class` cu un șir exact. Dacă aplicația adaugă o clasă nouă grupului (de exemplu `--error` după o validare eșuată), `@class='...'` nu mai potrivește. Avem nevoie de o comparație pe **cuvinte**. Și aici apare cea mai insidioasă capcană XPath.

### 6.4 Capcana `contains(@class, ...)`: găsită live pe OrangeHRM

Soluția „evidentă” este `contains(@class, 'oxd-input-group')`. În timpul verificărilor pentru acest curs am rulat-o pe pagina PIM reală, iar rezultatul a fost **2 elemente**, nu 1. Motivul: `contains()` caută un **subșir**, iar `oxd-input-group` apare și în numele clasei `oxd-input-group__label-wrapper`, adică în părintele etichetei.

```python
TRAP = "//label[normalize-space()='Employment Status']/ancestor::div[contains(@class,'oxd-input-group')]"
for el in doc.xpath(TRAP):
    print(el.get("class"))
# → oxd-input-group oxd-input-field-bottom-space
# → oxd-input-group__label-wrapper
```

Dacă testul tău folosea `find_element` cu acest XPath și apoi căuta câmpul în interiorul rezultatului, primea **primul** element în ordinea documentului, adică grupul corect. Totul părea în regulă, din fericire. Dar orice cod care folosea `[last()]` sau numără rezultatele ar fi lucrat cu elementul greșit. Soluția clasică, folosită de profesioniști de peste 20 de ani, transformă lista de clase într-un șir mărginit de spații și caută cuvântul întreg, tot mărginit de spații:

```python
TOKEN = ("//label[normalize-space()='Employment Status']/ancestor::div"
         "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
for el in doc.xpath(TOKEN):
    print(el.get("class"))
# → oxd-input-group oxd-input-field-bottom-space
```

![Fig. 10 — De ce contains(@class) găsește prea mult](/images/sessions/python-for-testing/py_s8/fig10_contains_trap.png)
<span class="image-caption">**Fig. 10** — De ce `contains(@class)` găsește prea mult:</span>

- **Sus**: lista de clase a două elemente reale din OrangeHRM.
- **Roșu**: `contains(@class,'oxd-input-group')` găsește subșirul în **ambele**, inclusiv în `oxd-input-group__label-wrapper`.
- **Verde**: `concat(' ', normalize-space(@class), ' ')` adaugă spații la capete, iar căutarea lui `' oxd-input-group '` (cu spații) găsește doar cuvântul întreg.
- **Echivalentul CSS**: `div.oxd-input-group` sau `div[class~='oxd-input-group']`, care fac automat comparația pe cuvinte.

### 6.5 Indexuri: `//x[1]` nu este „primul x din pagină”

O altă capcană clasică, ușor de demonstrat în laborator:

```python
show("//div[@role='row'][2]")
show("(//div[@role='row'])[2]")
# → 0 element(e)  //div[@role='row'][2]
# → 1 element(e)  (//div[@role='row'])[2]
```

- `//div[@role='row'][2]` înseamnă „un rând care este **al doilea rând al părintelui său**”. În OrangeHRM, fiecare rând stă singur în propriul `div.oxd-table-card`, deci niciun părinte nu are două rânduri: rezultat **0**.
- `(//div[@role='row'])[2]` înseamnă „ia **toate** rândurile din pagină, apoi pe al doilea din listă”: rezultat **1**, adică primul rând cu date, după rândul de antet.

Indexurile sunt, oricum, o ultimă soluție. Ordinea rândurilor se schimbă la sortare, la paginare sau, pe demo-ul OrangeHRM, la fiecare angajat nou adăugat de un alt vizitator. Caută rândul după **conținutul** lui:

```python
row = doc.xpath("//div[@role='row'][.//div[normalize-space()='0421']]")[0]
cells = [c.text_content().strip() for c in row.xpath(".//div[@role='cell']")]
print(cells)
# → ['0421', 'John', 'Tester2806', '']
```

### 6.6 Localizatorii relativi din Selenium 4 (pe scurt)

Selenium 4 a introdus și **localizatori relativi** (*relative locators*), care găsesc elemente după poziția lor vizuală pe ecran: `above()`, `below()`, `to_left_of()`, `to_right_of()`, `near()`.

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support.relative_locator import locate_with

label = driver.find_element(By.XPATH, "//label[normalize-space()='Username']")
field = driver.find_elements(locate_with(By.TAG_NAME, "input").below(label))[0]
```

Sunt utile pentru formulare simple, dar depind de **așezarea în pagină**: aceeași pagină, afișată pe un ecran îngust, își poate rearanja câmpurile, iar „dedesubt” devine „alături”. Pentru testele noastre preferăm relațiile din DOM (axele XPath), care nu depind de rezoluție.

::: tip 💡 Analogia QualiAdept: „GPS-ul vs. indicațiile de la benzinărie”
XPath-ul absolut seamănă cu indicațiile primite la benzinărie: „a treia la dreapta, după aceea a doua la stânga, casa cu poarta verde”. Funcționează până când primăria deschide o stradă nouă. XPath-ul relativ seamănă cu GPS-ul: „strada Florilor numărul 12”. Nu-i pasă pe unde vii și nici câte străzi noi au apărut între timp, pentru că adresa descrie **destinația**, nu traseul.
:::


![Foto 3 — Un sistem de navigație auto](/images/sessions/python-for-testing/photos/py_s8_navigation.jpg)
<span class="image-caption">**Foto 3** — Un sistem de navigație auto. Îi dai destinația, iar el recalculează singur traseul când apare o stradă închisă, la fel cum un XPath relativ găsește elementul chiar dacă pagina s-a reorganizat. Sursa: Raimond Spekking, Wikimedia Commons, licență CC BY-SA 4.0.</span>

#### 🕵️ Ochiul de Tester: „Copy XPath” din DevTools nu e un localizator

Click dreapta pe un element în DevTools › *Copy* › *Copy full XPath* îți dă un XPath absolut, iar *Copy XPath* îți dă de multe ori ceva de tipul `//*[@id="app"]/div[1]/div[2]/div[2]/div/div[1]`. Ambele descriu **traseul**, nu elementul. Folosește-le cel mult ca punct de plecare, ca să vezi unde se află elementul, apoi rescrie localizatorul după un atribut stabil sau după textul vizibil. Același lucru este valabil pentru localizatorii generați de AI sau de instrumentele de înregistrare. Sunt o schiță, nu o soluție.

#### 🧪 Exercițiu de reflexie

Scrie, în laboratorul offline, un XPath care găsește **butonul de editare** (iconița `bi-pencil-fill`) din rândul angajatului cu ID-ul `0420`, fără niciun index numeric. Apoi gândește-te: dacă tabelul ar fi sortat după nume, ar mai funcționa? Dar dacă ar exista doi angajați cu același ID pe pagini diferite?

## Capitolul 7: Selectori Fragili vs. Robuști și Elementele Dinamice 🧱

::: info 🧠 Perspectivă
Un test UI care pică fără ca aplicația să aibă vreun defect este mai periculos decât lipsa testului: învață echipa să ignore roșul din raport. În QA Manual (Sesiunea 1) am vorbit despre *falsuri pozitive*. În automatizarea web, cea mai frecventă cauză a lor este un **localizator fragil**: unul care descrie un detaliu de implementare care se schimbă des, nu elementul pe care îl vede utilizatorul. În acest capitol învățăm să deosebim cele două tipuri și să le alegem conștient.
:::


### 7.1 Scara robusteții

![Fig. 11 — Scara robusteții localizatorilor](/images/sessions/python-for-testing/py_s8/fig11_robustness_ladder.png)
<span class="image-caption">**Fig. 11** — Scara robusteții localizatorilor, de jos (fragil) în sus (robust):</span>

- **Treapta 1, XPath absolut**: se rupe la orice element nou adăugat deasupra.
- **Treapta 2, indexuri și poziții** (`[3]`, `:nth-child(3)`): se rup la sortare, paginare sau date noi.
- **Treapta 3, atribute generate** (`data-v-1f99f73c`, `id="ember1234"`): se schimbă la fiecare compilare.
- **Treapta 4, clase de stil** (`.oxd-button--main`): se schimbă la un redesign.
- **Treapta 5, text vizibil** (`normalize-space()='Login'`): stabil cât timp nu se schimbă textul sau limba.
- **Treapta 6, atribute semantice** (`name`, `type`, `role`, `aria-label`): legate de funcționalitate, rareori schimbate.
- **Treapta 7, atribute dedicate testării** (`data-testid`, `data-qa`): create special pentru tine, cu promisiunea că nu se schimbă fără să fii anunțat.

### 7.2 Matricea de Decizie QualiAdept: ce localizator aleg?

| Situația din DOM | Alegerea recomandată | Exemplu |
|---|---|---|
| Există `data-testid` / `data-qa` | Atributul dedicat, prin CSS | `[data-testid='login-submit']` |
| Câmp de formular cu `name` unic | `By.NAME` sau CSS pe `name` | `By.NAME, "username"` |
| ID fix, scris de om | `By.ID` | `By.ID, "dropdown"` |
| Buton sau link cu text unic, aplicație într-o singură limbă | XPath după text normalizat | `//button[normalize-space()='Search']` |
| Câmp identificat doar de eticheta lui | XPath: etichetă → strămoș comun → câmp | Capitolul 6.3 |
| Rând dintr-un tabel | XPath după conținutul unei celule-cheie | `//div[@role='row'][.//div[normalize-space()='0420']]` |
| Nimic stabil | **Ceri echipei de dezvoltare un `data-testid`** | ticket Jira cu eticheta `testability` |

Ultimul rând nu este o glumă. Un tester senior nu se luptă cu un DOM ostil la nesfârșit. Deschide un ticket și cere atribute de test. Pentru un programator e o modificare de un minut, iar pentru suita de teste înseamnă ani de stabilitate.

### 7.3 Detectorul de fragilitate

Putem transforma regulile de mai sus într-o funcție Python care „citește” un localizator și semnalează problemele. Este exact tipul de verificare pe care îl poți rula automat peste toate localizatorii unui proiect, de exemplu într-un code review:

```python
import re

RED_FLAGS = [
    (r"^/html|^/body", "XPath absolut: descrie traseul, nu elementul"),
    (r"data-v-[0-9a-f]{6,}", "atribut generat de framework (hash Vue)"),
    (r"\[\d+\]", "index de poziție"),
    (r":nth-(child|of-type)\(", "poziție CSS (:nth-child)"),
    (r"(#|id=['\"]?)[A-Za-z_-]*\d{3,}", "ID cu cifre generate"),
    (r"contains\(@class", "contains(@class) potrivește subșiruri"),
]
GREEN_FLAGS = [
    (r"data-(testid|test|qa)", "atribut dedicat testării"),
    (r"@name=|\[name=", "atribut name"),
    (r"normalize-space\(\)=", "text vizibil, normalizat"),
    (r"@type=|\[type=", "atribut type"),
    (r"@role=|\[role=", "rol de accesibilitate"),
]


def rate_locator(value):
    problems = [why for pattern, why in RED_FLAGS if re.search(pattern, value)]
    strengths = [why for pattern, why in GREEN_FLAGS if re.search(pattern, value)]
    if problems:
        return "FRAGIL", problems
    if strengths:
        return "ROBUST", strengths
    return "DE VERIFICAT", ["nicio regulă aplicabilă: întreabă echipa dacă e stabil"]


EXAMPLES = [
    "/html/body/div/div[1]/div[2]/div[2]/div/div/form/div[1]/div/div[2]/input",
    "input[data-v-1f99f73c]",
    "input[name='username']",
    "//button[normalize-space()='Login']",
    ".oxd-table-card:nth-child(3) .oxd-table-cell",
    "//div[contains(@class,'oxd-input-group')]",
    "#emp_input_1739",
    "[data-testid='login-submit']",
    ".orangehrm-login-button",
]
for loc in EXAMPLES:
    verdict, reasons = rate_locator(loc)
    print(f"{verdict:<12} | {loc} | {'; '.join(reasons)}")
# → FRAGIL       | /html/body/div/div[1]/div[2]/div[2]/div/div/form/div[1]/div/div[2]/input | XPath absolut: descrie traseul, nu elementul; index de poziție
# → FRAGIL       | input[data-v-1f99f73c] | atribut generat de framework (hash Vue)
# → ROBUST       | input[name='username'] | atribut name
# → ROBUST       | //button[normalize-space()='Login'] | text vizibil, normalizat
# → FRAGIL       | .oxd-table-card:nth-child(3) .oxd-table-cell | poziție CSS (:nth-child)
# → FRAGIL       | //div[contains(@class,'oxd-input-group')] | contains(@class) potrivește subșiruri
# → FRAGIL       | #emp_input_1739 | ID cu cifre generate
# → ROBUST       | [data-testid='login-submit'] | atribut dedicat testării
# → DE VERIFICAT | .orangehrm-login-button | nicio regulă aplicabilă: întreabă echipa dacă e stabil
```

Detectorul nu este perfect, și nici nu trebuie să fie. Un regex nu înțelege intenția. Ultimul exemplu, `.orangehrm-login-button`, este în realitate o clasă destul de stabilă: descrie funcția butonului, nu stilul lui. Rolul unei astfel de unelte este să **atragă atenția**, iar decizia finală rămâne a ta.

### 7.4 Atributele generate: `data-v-…` și prietenii lor

Pe OrangeHRM, aproape fiecare element are atribute ca `data-v-957b4417` sau `data-v-1f99f73c`. Le pune acolo **Vue.js**, pentru stilurile *scoped* ale componentelor: un *hash* calculat din conținutul componentei. Modifică un singur rând de CSS în componenta „input” și, la următoarea compilare, `data-v-1f99f73c` devine altceva. Alte framework-uri au echivalentele lor: Angular (`_ngcontent-c12`), Ember (`id="ember1234"`), React cu CSS Modules (`class="Button_primary__3xK2a"`), Material UI (`id="mui-37"`).

Regula: dacă un atribut arată ca un **șir aleator de litere și cifre**, nu e pentru tine.

### 7.5 Elemente dinamice: localizatori parametrizați

Multe elemente nu au un localizator fix, pentru că depind de date: rândul angajatului `0420`, câmpul cu eticheta „Employment Status”, opțiunea „Full-Time Permanent” dintr-un dropdown. Soluția profesionistă este un **localizator-șablon**: o funcție care primește datele și construiește localizatorul. Continuăm în laboratorul offline din Capitolul 4:

```python
FIELD = ("//*[self::input or contains(concat(' ', normalize-space(@class), ' '), "
         "' oxd-select-text-input ')]")


def field_by_label(label):
    """Câmpul (input sau dropdown) din grupul cu eticheta dată, cum îl găsește un om."""
    group = (f"//label[normalize-space()='{label}']/ancestor::div"
             "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
    return group + FIELD


def row_by_cell(text):
    """Rândul de tabel care conține o celulă cu textul dat."""
    return f"//div[@role='row'][.//div[@role='cell']/div[normalize-space()='{text}']]"


for label in ["Employee Id", "Employment Status"]:
    found = doc.xpath(field_by_label(label))
    print(label, "->", len(found), found[0].tag, found[0].get("class"))
# → Employee Id -> 1 input oxd-input oxd-input--active
# → Employment Status -> 1 div oxd-select-text-input

print(len(doc.xpath(row_by_cell("0421"))), len(doc.xpath(row_by_cell("Tester2806"))))
# → 1 1
```

Funcția `field_by_label()` funcționează pentru **toate** cele 7 câmpuri din filtrul PIM, fără niciun localizator scris separat. Când echipa adaugă un câmp nou, testul îl găsește după eticheta lui. Observă și o limită: funcția pune textul direct între apostrofuri. O etichetă ca „Employee's Name” ar strica XPath-ul. Rezolvi asta în Provocarea 2.

#### 🕵️ Ochiul de Tester: AI Guardrails pentru localizatori

Când un asistent AI sau un instrument de înregistrare îți propune localizatori, verifică trei lucruri înainte să-i accepți:

1. **Există?** Modelele de limbaj inventează frecvent atribute plauzibile (`#login-button`, `[data-test='username']`) care nu există în aplicația ta. Pe OrangeHRM nu există niciun `id` pe butonul de login.
2. **Sunt unici?** Verifică numărul de rezultate în DevTools: trebuie să fie exact 1.
3. **Sunt stabili?** Trece-i prin regulile din 7.3. Un `data-v-…` sau un XPath absolut generat automat este o bombă cu ceas.

Un localizator copiat fără verificare este cod pe care nu-l poți explica, iar regula de aur din Sesiunea 1 rămâne aceeași.

::: tip 💡 Analogia QualiAdept: „Cum îți găsești prietenul la concert”
Îi spui unui prieten: „Sunt în rândul 14, al șaptelea scaun de la stânga”. Merge, până când organizatorii adaugă un rând în față. Îi spui: „Sunt lângă stâlpul cu steagul albastru”. Merge, până când cineva mută steagul. Îi spui: „Sunt cel cu tricoul pe care scrie QualiAdept”. Asta merge mereu, pentru că descrie **ce ești**, nu **unde stai**. Atributele `data-testid` sunt tricoul cu numele tău, iar indexurile sunt rândul și scaunul.
:::


#### 🧪 Exercițiu de reflexie

Deschide pagina **Admin › User Management** din OrangeHRM și alege trei elemente: un câmp de filtru, un buton și un rând din tabel. Pentru fiecare, notează localizatorul pe care l-ai folosi și treapta lui pe scara din Fig. 11. Ce ai cere echipei de dezvoltare ca să urci fiecare localizator cel puțin o treaptă?

## Capitolul 8: Interacțiunile de Bază și Excepțiile Selenium 🖱️

::: info 🧠 Perspectivă
După ce ai găsit elementul, urmează partea pe care o vede utilizatorul: click, tastare, citirea unui mesaj. Comenzile sunt simple, dar fiecare are câteva subtilități care fac diferența dintre un test stabil și unul care „uneori pică”. Tot aici învățăm să citim **excepțiile** Selenium. Fiecare îți spune exact ce s-a întâmplat, dacă știi să o asculți.
:::


### 8.1 Acțiunile fundamentale

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

username = driver.find_element(By.NAME, "username")
username.click()                       # focus pe câmp (simulează un click real)
username.send_keys("Admin")            # tastează caracter cu caracter
username.send_keys(Keys.TAB)           # taste speciale: TAB, ENTER, ESCAPE, săgeți etc.

password = driver.find_element(By.NAME, "password")
password.send_keys("admin123", Keys.ENTER)   # mai multe argumente: text, apoi ENTER (trimite formularul)
```

| Metodă / proprietate | Ce face | Observație practică |
|---|---|---|
| `click()` | Click pe centrul elementului | Elementul trebuie să fie vizibil și să nu fie acoperit de altul |
| `send_keys(*valori)` | Tastează text și/sau taste speciale | Pentru `<input type="file">`, trimiți calea fișierului (upload) |
| `clear()` | Golește un câmp editabil | În aplicațiile Vue/React poate să nu declanșeze evenimentele aplicației (vezi 8.3) |
| `submit()` | Trimite formularul elementului | Preferă click pe buton: așa testezi ce face utilizatorul |
| `text` | Textul **vizibil** al elementului | Pentru câmpuri `input` este aproape mereu gol |
| `get_attribute(nume)` | Proprietatea sau atributul cu acel nume | Comportament combinat, vezi 8.2 |
| `get_dom_attribute(nume)` | Atributul **exact** din HTML | Valoarea scrisă în cod, nu cea curentă |
| `get_property(nume)` | Proprietatea **curentă** din DOM | Ce a tastat utilizatorul, starea bifată etc. |
| `is_displayed()` / `is_enabled()` / `is_selected()` | Starea elementului | `is_selected()` pentru checkbox, radio, opțiuni |
| `value_of_css_property(nume)` | Stilul calculat | De exemplu culoarea unui mesaj de eroare |
| `screenshot(cale)` | Captură doar cu elementul | Excelentă pentru rapoartele de bug |

### 8.2 `text` vs. `value`: capcana câmpurilor de formular

Această diferență produce mai multe teste greșite decât orice altă comandă. Am verificat-o pe pagina de login OrangeHRM, al cărei câmp `username` **nu are** atributul `value` în HTML:

```python
username = driver.find_element(By.NAME, "username")
username.send_keys("Admin")

print(repr(username.text))                        # → ''        (un input nu are text vizibil)
print(username.get_attribute("value"))            # → Admin     (proprietatea curentă)
print(username.get_property("value"))             # → Admin     (proprietatea curentă, explicit)
print(username.get_dom_attribute("value"))        # → None      (atributul nu există în HTML)
print(username.get_dom_attribute("placeholder"))  # → Username
```

- **`text`** întoarce textul afișat **între** etichetele unui element, ca `<button> Login </button>`. Un `<input>` nu are conținut, deci textul e gol.
- **`get_property("value")`** întoarce ce se află **acum** în câmp, inclusiv ce a tastat utilizatorul.
- **`get_dom_attribute("value")`** întoarce valoarea **scrisă în HTML**, adică valoarea inițială, dacă există.
- **`get_attribute("value")`** încearcă întâi proprietatea, apoi atributul. E comod, dar ambiguu. În testele noi, documentația Selenium recomandă să alegi explicit una dintre celelalte două metode.

#### 🕵️ Ochiul de Tester: aserțiunea care trece mereu

`assert username.text == ""` trece **întotdeauna**, indiferent ce a tastat utilizatorul, pentru că `text` e mereu gol la un `input`. Un test care verifică așa că „formularul a fost resetat” nu verifică nimic. Aceasta este exact halucinația de aserțiune din Sesiunea 1, Capitolul 6: un test care nu poate pica. Pentru câmpuri, verifică `get_property("value")`.

### 8.3 `clear()` și aplicațiile moderne

În aplicațiile construite cu Vue sau React, valoarea unui câmp este ținută în **starea componentei**, nu doar în DOM. `clear()` golește DOM-ul direct, iar unele componente nu observă schimbarea: câmpul pare gol, dar la trimitere aplicația folosește vechea valoare. Varianta care se comportă ca un om este să selectezi tot textul și să-l ștergi de la tastatură:

```python
from selenium.webdriver.common.keys import Keys

field = driver.find_element(By.NAME, "username")
field.send_keys(Keys.CONTROL, "a")     # pe macOS: Keys.COMMAND
field.send_keys(Keys.BACKSPACE)
field.send_keys("Admin")
```

### 8.4 Excepțiile: ce îți spune fiecare

| Excepție (`selenium.common.exceptions`) | Ce s-a întâmplat | Ce verifici întâi |
|---|---|---|
| `NoSuchElementException` | Localizatorul nu a găsit nimic în DOM | Greșeală în localizator? Elementul apare mai târziu (S9)? E într-un iframe (S9)? |
| `InvalidSelectorException` | Selectorul CSS / XPath are o greșeală de sintaxă | Ghilimele, paranteze, `By.CLASS_NAME` cu spații |
| `ElementNotInteractableException` | Elementul există, dar nu poate fi folosit (ascuns, dimensiune 0) | Există mai multe elemente și l-ai prins pe cel ascuns? |
| `ElementClickInterceptedException` | Alt element acoperă punctul de click (overlay, banner de cookie) | Spinner sau modal deasupra? Fereastra e prea mică? |
| `StaleElementReferenceException` | Elementul a fost găsit, dar între timp a dispărut din DOM | Pagina s-a re-randat? Caută din nou elementul |
| `TimeoutException` | O așteptare explicită a expirat (Sesiunea 9) | Condiția e corectă? Timpul e realist? |
| `SessionNotCreatedException` | Browserul nu a putut porni | Versiune incompatibilă driver/browser, `PATH` cu un driver vechi |

### 8.5 `StaleElementReferenceException`, demonstrată

Îți amintești de Fig. 3: în Python păstrezi doar o **referință** spre un element din browser. Ce se întâmplă când aplicația re-randează pagina? Simulăm în laboratorul offline: „reîncărcăm” pagina construind un DOM nou, din același HTML.

```python
old_ref = find_element("//button[normalize-space()='Search']")
doc = html.document_fromstring(PAGE)            # pagina se re-randează: DOM nou, același conținut

print(old_ref.getroottree().getroot() is doc)   # → False
new_ref = find_element("//button[normalize-space()='Search']")
print(old_ref is new_ref)                       # → False
print(new_ref.text_content().strip())           # → Search
```

Referința veche indică spre un arbore care nu mai există. În browser, Selenium ar arunca `StaleElementReferenceException` la orice operație cu ea. Soluția corectă **nu** este un `try/except` care repetă la nesfârșit, ci un design în care **cauți elementul exact înainte să-l folosești**. Acesta este un motiv în plus pentru care Page Object-ul din Capitolul 9 păstrează localizatori (tupluri), nu elemente găsite dinainte.

::: tip 💡 Analogia QualiAdept: „Numărul de bilet de la garderobă”
Când lași haina la garderoba unui teatru, primești un bilet cu numărul 47. Biletul nu este haina, ci o referință spre ea. Dacă în pauză garderobierul mută toate hainele în altă cameră și le renumerotează, biletul 47 nu mai înseamnă nimic. Asta e o „referință expirată”. Nu insiști la ghișeu cu biletul vechi, ci descrii din nou haina: „cea neagră, cu fular roșu”. Un localizator bun este descrierea hainei, iar `WebElement`-ul este biletul.
:::


![Foto 4 — Garderoba unei săli de spectacole din Hamburg](/images/sessions/python-for-testing/photos/py_s8_cloakroom.jpg)
<span class="image-caption">**Foto 4** — Garderoba unei săli de spectacole din Hamburg. Fiecare umeraș are un număr, iar numărul de pe bilet este doar o referință, valabilă cât timp hainele nu sunt mutate. Sursa: Frank Schwichtenberg, Wikimedia Commons, licență CC BY-SA 3.0.</span>

#### 🧪 Exercițiu de reflexie

Pe pagina `https://the-internet.herokuapp.com/checkboxes`, al doilea checkbox este bifat inițial.

## Capitolul 9: Practică: Primele Teste de Login OrangeHRM 🧪

::: info 🧠 Perspectivă
Am adunat toate piesele: browserul pornit dintr-o *fixture* (Sesiunea 6), localizatori robuști (Capitolele 4–7) și interacțiuni corecte (Capitolul 8). În Sesiunea 4 ai construit o clasă `BasePage` și un `LoginPage` „de jucărie”, fără browser. Acum le dăm viață: același model **Page Object** (POM), de data aceasta cu Selenium real. În Sesiunea 10 îl vom transforma în framework-ul final, cu Selene.
:::


### 9.1 Structura proiectului

```text
qualiadept-python-for-testing/
├── pytest.ini
├── conftest.py                 # fixture-ul driver (Capitolul 3.3)
├── src/
│   └── pages/
│       ├── web_base_page.py    # WebBasePage: operațiile comune
│       ├── login_page.py       # LoginPage: localizatorii și acțiunile paginii de login
│       └── dashboard_page.py   # DashboardPage: ce verificăm după autentificare
└── tests/
    └── ui/
        └── test_login.py       # trei teste: login valid, parolă greșită, formular gol
```

```ini
# pytest.ini
[pytest]
pythonpath = src
testpaths = tests
markers =
    ui: teste care pornesc un browser real (mai lente)
```

![Fig. 12 — Page Object Model pentru pagina de login](/images/sessions/python-for-testing/py_s8/fig12_pom_login.png)
<span class="image-caption">**Fig. 12** — Page Object Model pentru pagina de login:</span>

- **Testul** vorbește limbajul utilizatorului: „autentifică-te cu Admin / admin123 și verifică titlul”. Nu conține niciun localizator.
- **`LoginPage` și `DashboardPage`** știu **unde** sunt elementele (localizatorii) și **cum** se face o acțiune (metodele).
- **`WebBasePage`** conține operațiile comune tuturor paginilor: deschidere, căutare, click, tastare.
- **Driverul** este singurul care vorbește cu browserul.
- **Pentru tester**: când OrangeHRM își schimbă butonul de login, modifici **un singur rând**, în `LoginPage`. Testele rămân neatinse.

### 9.2 Clasa de bază

```python
# src/pages/web_base_page.py
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class WebBasePage:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"
    PATH = "/"

    def __init__(self, driver, timeout=10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)   # detaliile în Sesiunea 9

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def find(self, locator):
        """Așteaptă până când elementul este vizibil, apoi îl întoarce."""
        return self.wait.until(EC.visibility_of_element_located(locator))

    def find_all(self, locator):
        return self.driver.find_elements(*locator)

    def click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator)).click()

    def type(self, locator, text):
        field = self.find(locator)
        field.send_keys(Keys.CONTROL, "a")
        field.send_keys(Keys.BACKSPACE)
        field.send_keys(text)

    def text_of(self, locator):
        return self.find(locator).text
```

Probabil ai observat `WebDriverWait`: este o **așteptare explicită**. OrangeHRM este o aplicație Vue, iar formularul apare la câteva sute de milisecunde după ce `driver.get()` se întoarce. Fără o așteptare, primul `find_element` ar căuta într-o pagină încă goală și ar pica, uneori da, alteori nu. Am inclus-o aici ca testele să fie stabile din prima zi. În Sesiunea 9 o vom studia în detaliu, împreună cu capcanele lui `time.sleep()`.

### 9.3 Paginile

```python
# src/pages/login_page.py
from selenium.webdriver.common.by import By

from pages.dashboard_page import DashboardPage
from pages.web_base_page import WebBasePage


class LoginPage(WebBasePage):
    PATH = "/web/index.php/auth/login"

    USERNAME = (By.NAME, "username")
    PASSWORD = (By.NAME, "password")
    SUBMIT = (By.CSS_SELECTOR, "button[type='submit']")
    ERROR_ALERT = (By.CSS_SELECTOR, ".oxd-alert-content-text")
    REQUIRED_MESSAGES = (By.CSS_SELECTOR, "span.oxd-input-field-error-message")

    def login(self, username, password):
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.click(self.SUBMIT)
        return DashboardPage(self.driver)

    def submit_empty(self):
        self.click(self.SUBMIT)
        return self

    def error_message(self):
        return self.text_of(self.ERROR_ALERT)

    def required_messages(self):
        self.find(self.REQUIRED_MESSAGES)              # așteaptă primul mesaj
        return [e.text for e in self.find_all(self.REQUIRED_MESSAGES)]
```

```python
# src/pages/dashboard_page.py
from selenium.webdriver.common.by import By

from pages.web_base_page import WebBasePage


class DashboardPage(WebBasePage):
    PATH = "/web/index.php/dashboard/index"
    HEADER = (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")

    def header_text(self):
        return self.text_of(self.HEADER)
```

Toți localizatorii de mai sus au fost verificați live pe OrangeHRM, în decembrie 2026:

| Localizator | Element găsit | Rezultat verificat |
|---|---|---|
| `By.NAME, "username"` | câmpul Username | 1 element |
| `By.NAME, "password"` | câmpul Password (`type="password"`) | 1 element |
| `button[type='submit']` | butonul Login | 1 element, text „Login” |
| `.oxd-alert-content-text` | mesajul de eroare | „Invalid credentials”, într-un `div` cu `role="alert"` |
| `span.oxd-input-field-error-message` | mesajele de câmp obligatoriu | 2 × „Required” la trimiterea formularului gol |
| `h6.oxd-topbar-header-breadcrumb-module` | titlul secțiunii curente | „Dashboard” după login, „PIM” pe pagina PIM |

### 9.4 Testele

```python
# tests/ui/test_login.py
import pytest

from pages.login_page import LoginPage


@pytest.mark.ui
def test_valid_login_opens_dashboard(driver):
    dashboard = LoginPage(driver).open().login("Admin", "admin123")
    assert dashboard.header_text() == "Dashboard"
    assert "/dashboard/index" in driver.current_url


@pytest.mark.ui
def test_wrong_password_shows_error(driver):
    page = LoginPage(driver).open()
    page.login("Admin", "parola_gresita")
    assert page.error_message() == "Invalid credentials"


@pytest.mark.ui
def test_empty_form_shows_required_messages(driver):
    page = LoginPage(driver).open().submit_empty()
    assert page.required_messages() == ["Required", "Required"]
```

```bash
pip install "selenium>=4.27" "pytest>=8.0"
pytest -m ui -v
```

Rulează testele pe calculatorul tău. Rezultatul așteptat este `3 passed`, de obicei în 15–30 de secunde. Durata depinde mult de viteza demo-ului OrangeHRM, care este un server public, folosit simultan de mulți vizitatori.

> 💡 Știai că? Credențialele `Admin` / `admin123` sunt afișate chiar pe pagina de login a demo-ului și sunt publice. Într-un proiect real nu scrii **niciodată** parole în cod. Le citești din variabile de mediu (`os.getenv("HRM_PASSWORD")`) sau dintr-un *secret* al serverului de CI. Vom face asta în Sesiunea 10, în GitHub Actions.

### 9.5 Logica Page Object, rulată fără browser

Ca să poți verifica logica paginilor oriunde, chiar și în compilatorul din browser, iată aceleași clase rulate peste un **driver simulat** (*FakeDriver*), ca în Sesiunea 4. Constantele sunt chiar valorile reale ale lui `By` (Capitolul 2.2), iar driverul simulat imită comportamentul paginii de login OrangeHRM pe care l-am observat:

```python
CSS, NAME = "css selector", "name"          # valorile reale din selenium.webdriver.common.by.By


class FakeElement:
    def __init__(self, text="", on_click=None):
        self.text, self.value, self._on_click = text, "", on_click

    def clear(self):
        self.value = ""

    def send_keys(self, text):
        self.value += text

    def click(self):
        if self._on_click:
            self._on_click()


class FakeOrangeHRM:
    """Imită pagina de login: credențiale corecte -> Dashboard; greșite -> alertă; goale -> Required."""

    def __init__(self):
        self.user, self.pwd = FakeElement(), FakeElement()
        self.elements = {(NAME, "username"): self.user, (NAME, "password"): self.pwd,
                         (CSS, "button[type='submit']"): FakeElement("Login", self._submit)}
        self.messages = {}

    def _submit(self):
        self.messages = {}
        if not self.user.value or not self.pwd.value:
            self.messages[(CSS, "span.oxd-input-field-error-message")] = [
                FakeElement("Required") for f in (self.user, self.pwd) if not f.value]
        elif (self.user.value, self.pwd.value) == ("Admin", "admin123"):
            self.elements[(CSS, "h6.oxd-topbar-header-breadcrumb-module")] = FakeElement("Dashboard")
        else:
            self.elements[(CSS, ".oxd-alert-content-text")] = FakeElement("Invalid credentials")

    def find_element(self, by, value):
        if (by, value) in self.messages:
            return self.messages[(by, value)][0]
        if (by, value) not in self.elements:
            raise LookupError(f"no such element: {value}")
        return self.elements[(by, value)]

    def find_elements(self, by, value):
        return self.messages.get((by, value), [])


class LoginPageModel:
    USERNAME, PASSWORD = (NAME, "username"), (NAME, "password")
    SUBMIT = (CSS, "button[type='submit']")
    ERROR_ALERT = (CSS, ".oxd-alert-content-text")
    REQUIRED = (CSS, "span.oxd-input-field-error-message")
    HEADER = (CSS, "h6.oxd-topbar-header-breadcrumb-module")

    def __init__(self, driver):
        self.driver = driver

    def type(self, locator, text):
        field = self.driver.find_element(*locator)
        field.clear()
        field.send_keys(text)

    def login(self, username, password):
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.driver.find_element(*self.SUBMIT).click()
        return self

    def text_of(self, locator):
        return self.driver.find_element(*locator).text


def check(name, condition):
    print(f"{name:<40} {'PASS' if condition else 'FAIL'}")


page = LoginPageModel(FakeOrangeHRM()).login("Admin", "admin123")
check("login valid -> Dashboard", page.text_of(page.HEADER) == "Dashboard")

page = LoginPageModel(FakeOrangeHRM()).login("Admin", "parola_gresita")
check("parolă greșită -> Invalid credentials", page.text_of(page.ERROR_ALERT) == "Invalid credentials")

page = LoginPageModel(FakeOrangeHRM()).login("", "")
check("formular gol -> 2 x Required",
      [e.text for e in page.driver.find_elements(*page.REQUIRED)] == ["Required", "Required"])
# → login valid -> Dashboard                 PASS
# → parolă greșită -> Invalid credentials    PASS
# → formular gol -> 2 x Required             PASS
```

Driverul simulat nu înlocuiește testul real. Nu verifică randarea, viteza sau JavaScript-ul aplicației. Îți permite însă să verifici în câteva milisecunde că **logica** paginilor e corectă: ordinea pașilor, localizatorii folosiți, ce întoarce fiecare metodă. Aceasta este, în mic, ideea din spatele testelor unitare pentru framework-ul de automatizare.

#### 🕵️ Ochiul de Tester: datele partajate ale demo-ului

Pe pagina de dashboard, numele utilizatorului logat apărea, în timpul verificărilor noastre, ca „!@#$% asda” și apoi ca „Lucas Aldebaran”. Alți vizitatori modificaseră profilul contului Admin. De aceea testele de mai sus verifică titlul secțiunii („Dashboard”) și URL-ul, care țin de aplicație, nu numele utilizatorului, care ține de date. Pe orice mediu partajat (demo public, staging folosit de toată echipa), aserțiunile tale trebuie să reziste la datele altora.

::: tip 💡 Analogia QualiAdept: „Meniul restaurantului”
Clientul (testul) comandă din meniu: „o supă, un desert”. Nu intră în bucătărie să caute oala de pe raftul al treilea. Bucătarul (Page Object) știe unde sunt ingredientele (localizatorii) și cum se gătește fiecare fel (metodele). Când bucătăria este reorganizată, meniul rămâne același, iar clientul nu observă nimic. Un test care conține localizatori seamănă cu un client care își gătește singur supa în bucătăria restaurantului: merge, dar la prima rearanjare a rafturilor e haos.
:::


#### 🧪 Exercițiu de reflexie

Adaugă în `LoginPage` o metodă `forgot_password()` care face click pe textul „Forgot your password?”. Ce localizator alegi? Pagina la care ajungi are titlul „Reset Password”. Scrie un test care verifică acest lucru, folosind o clasă nouă, `ResetPasswordPage`.

## Capitolul 10: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Un framework de automatizare este, în primul rând, **cod Python**: funcții care construiesc localizatori, clase care modelează pagini, transformări de date citite din tabele. Toate pot fi scrise și testate fără browser. Cele patru provocări de mai jos se rezolvă integral în compilatorul Python din browser. Fiecare are un cod de pornire, teste de verificare și o soluție de referință în Anexă. Încearcă întâi singur.
:::


### 10.1 Provocarea 1: generatorul de selectori CSS

Scrie funcția `css_attr(tag, **attrs)`, care construiește un selector CSS dintr-un tag și oricâte atribute. Reguli:

- fiecare atribut devine `[nume='valoare']`, în ordinea în care a fost dat;
- în numele atributelor, `_` devine `-` (în Python nu poți scrie `data-testid=` ca argument, așa că scrii `data_testid=`);
- un apostrof din valoare trebuie scăpat cu `\'`, altfel selectorul devine invalid;
- fără atribute, funcția întoarce doar tag-ul.

```python
# Cod de pornire – Provocarea 1
def css_attr(tag, **attrs):
    """Construiește un selector CSS de forma tag[atribut='valoare'][...]."""
    pass
```

```python
# Teste de verificare – Provocarea 1
assert css_attr("input", name="username") == "input[name='username']"
assert css_attr("button", type="submit") == "button[type='submit']"
assert css_attr("button", data_testid="login-submit") == "button[data-testid='login-submit']"
assert css_attr("input", placeholder="Type for hints...") == "input[placeholder='Type for hints...']"
assert css_attr("input", type="password", name="password") == "input[type='password'][name='password']"
assert css_attr("a", title="O'Brien") == "a[title='O\\'Brien']"
assert css_attr("div") == "div"
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

### 10.2 Provocarea 2: XPath după text, fără ghilimele stricate

XPath 1.0, versiunea folosită de browsere, **nu are caracter de escape** pentru ghilimele. Un text care conține un apostrof (`Don't save`) nu poate fi pus între apostrofuri, iar unul care conține ambele tipuri de ghilimele are nevoie de funcția `concat()`. Scrie:

- `xpath_literal(text)`: întoarce textul ca literal XPath valid: între apostrofuri dacă nu conține apostrof, între ghilimele dacă nu conține ghilimele, altfel ca `concat(...)` din bucăți, cu apostroful pus separat între ghilimele;
- `button_by_text(text)`: întoarce `//button[normalize-space()=LITERAL]`.

```python
# Cod de pornire – Provocarea 2
def xpath_literal(text):
    """Transformă un text oarecare într-un literal XPath 1.0 valid."""
    pass


def button_by_text(text):
    """XPath pentru butonul cu textul vizibil dat."""
    pass
```

```python
# Teste de verificare – Provocarea 2
assert xpath_literal("Admin") == "'Admin'"
assert xpath_literal("O'Brien") == '"O\'Brien"'
assert xpath_literal('He said "it\'s ok"') == 'concat(\'He said "it\', "\'", \'s ok"\')'
assert button_by_text("Search") == "//button[normalize-space()='Search']"
assert button_by_text("Don't save") == '//button[normalize-space()="Don\'t save"]'
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

### 10.3 Provocarea 3: citirea corectă a unui tabel

În Capitolul 8 ai văzut că `row.text` întoarce textul vizibil al unui rând, cu celulele separate prin linii noi. Problema: **celulele goale dispar** din acest text, iar coloanele se „decalează”. Varianta corectă citește fiecare celulă separat (`row.find_elements(By.CSS_SELECTOR, ".oxd-table-cell")`) și obține o listă de texte pe rând. Pornind de la aceste liste, scrie:

- `rows_to_dicts(headers, rows)`: transformă fiecare rând într-un dicționar `{antet: valoare}`. Valorile se curăță de spații, iar textul gol devine `None`. Un rând cu alt număr de celule decât antetele aruncă `ValueError`;
- `find_row(records, criteria)`: întoarce primul dicționar care respectă **toate** perechile din `criteria`, sau `None`.

```python
# Cod de pornire – Provocarea 3
def rows_to_dicts(headers, rows):
    """Listă de rânduri (liste de texte) -> listă de dicționare."""
    pass


def find_row(records, criteria):
    """Primul rând care respectă toate criteriile, altfel None."""
    pass
```

```python
# Teste de verificare – Provocarea 3
headers = ["Id", "First (& Middle) Name", "Last Name"]
rows = [["0420", "Lucas", "Andrade"], ["0421", " John ", "Tester2806"], ["0422", "John", ""]]
records = rows_to_dicts(headers, rows)
assert records[0] == {"Id": "0420", "First (& Middle) Name": "Lucas", "Last Name": "Andrade"}
assert records[1]["First (& Middle) Name"] == "John"
assert records[2]["Last Name"] is None
assert find_row(records, {"Id": "0421"})["Last Name"] == "Tester2806"
assert find_row(records, {"First (& Middle) Name": "John", "Last Name": None})["Id"] == "0422"
assert find_row(records, {"Id": "9999"}) is None
try:
    rows_to_dicts(headers, [["0423", "Ana"]])
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

### 10.4 Provocarea 4: un Page Object pentru căutarea în PIM

Codul de pornire conține un driver simulat care imită filtrul PIM din OrangeHRM: un câmp „Employee Id”, butonul „Search” și rândurile tabelului. Completează clasa `EmployeeSearchPanel`:

- `search_by_id(emp_id)`: **golește** câmpul, tastează ID-ul și apasă Search;
- `result_ids()`: întoarce lista de ID-uri afișate (textul primei celule din fiecare rând).

Atenție la al treilea test: dacă uiți să golești câmpul, a doua căutare tastează peste prima.

```python
# Cod de pornire – Provocarea 4
CSS, XPATH = "css selector", "xpath"   # valorile reale din selenium.webdriver.common.by.By
ID_FIELD = ("//label[normalize-space()='Employee Id']/ancestor::div"
            "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]//input")


# --- Driverul simulat (nu modifica) ---
class FakeElement:
    def __init__(self, text="", on_click=None, children=None):
        self.text, self.value = text, ""
        self._on_click, self._children = on_click, children or []

    def clear(self):
        self.value = ""

    def send_keys(self, text):
        self.value += text

    def click(self):
        if self._on_click:
            self._on_click()

    def find_elements(self, by, value):
        return self._children if (by, value) == (CSS, ".oxd-table-cell") else []


class FakePimDriver:
    EMPLOYEES = [("0420", "Lucas", "Andrade"), ("0421", "John", "Tester2806"), ("0422", "John", "Tester571")]

    def __init__(self):
        self.id_field = FakeElement()
        self.search_button = FakeElement("Search", on_click=self._search)
        self.rows = self._rows(self.EMPLOYEES)

    def _rows(self, employees):
        return [FakeElement(children=[FakeElement(cell) for cell in e]) for e in employees]

    def _search(self):
        wanted = self.id_field.value.strip()
        self.rows = self._rows([e for e in self.EMPLOYEES if not wanted or e[0] == wanted])

    def find_element(self, by, value):
        if (by, value) == (XPATH, ID_FIELD):
            return self.id_field
        if (by, value) == (CSS, "button[type='submit']"):
            return self.search_button
        raise LookupError(f"no such element: {value}")

    def find_elements(self, by, value):
        return self.rows if (by, value) == (CSS, ".oxd-table-card") else []


# --- Codul tău ---
class EmployeeSearchPanel:
    EMPLOYEE_ID = (XPATH, ID_FIELD)
    SEARCH = (CSS, "button[type='submit']")
    ROWS = (CSS, ".oxd-table-card")
    CELLS = (CSS, ".oxd-table-cell")

    def __init__(self, driver):
        self.driver = driver

    def search_by_id(self, emp_id):
        pass

    def result_ids(self):
        pass
```

```python
# Teste de verificare – Provocarea 4
panel = EmployeeSearchPanel(FakePimDriver())
assert panel.result_ids() == ["0420", "0421", "0422"]
panel.search_by_id("0421")
assert panel.result_ids() == ["0421"]
panel.search_by_id("0420")
assert panel.result_ids() == ["0420"]
panel.search_by_id("9999")
assert panel.result_ids() == []
panel.search_by_id("")
assert len(panel.result_ids()) == 3
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

#### 🕵️ Ochiul de Tester: driverul simulat este și el cod de test

`FakePimDriver` este o **dublură de test** (*test double*): un obiect care imită comportamentul unei dependențe reale. Testele tale sunt la fel de bune ca dublura pe care o folosesc. Dacă driverul simulat ar ignora câmpul gol sau ar trata ID-ul `" 0421 "` altfel decât OrangeHRM, testele ar trece pe un comportament care nu există în realitate. Când construiești o dublură, verifică-i comportamentul măcar o dată pe aplicația reală. Exact asta am făcut, live, pentru fiecare localizator din această sesiune.

## Capitolul 11: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Ai parcurs drumul complet: de la ce este Selenium și cum circulă o comandă prin protocolul W3C, până la primele teste reale, organizate după Page Object Model. În Sesiunea 9 rezolvăm cea mai mare sursă de teste instabile din automatizarea web, **sincronizarea**: așteptări explicite, alerte, ferestre, iframe-uri, dropdown-uri și capturi de ecran automate la eșec.
:::


### 11.1 Recapitulare

| Concept | Ce trebuie să reții |
|---|---|
| Selenium WebDriver | Bibliotecă pentru controlul unui browser real, bazată pe standardul W3C WebDriver (2018) |
| Arhitectura | Python → cerere HTTP/JSON → driver (`chromedriver`) → browser. Fiecare comandă e o călătorie dus-întors |
| Selenium Manager | Din 4.6 găsește, descarcă și păstrează în cache driverul potrivit. Din 4.11 poate descărca și browserul |
| Pornire / oprire | `webdriver.Chrome(options)` … `driver.quit()`, într-o *fixture* cu `yield` |
| Headless | `--headless=new` + `--window-size` fix. Modul vechi a fost eliminat din Chrome 132 |
| Cele 8 strategii | `ID`, `NAME`, `CLASS_NAME`, `TAG_NAME`, `LINK_TEXT`, `PARTIAL_LINK_TEXT`, `CSS_SELECTOR`, `XPATH` |
| `find_element` / `find_elements` | Primul element sau excepție / listă, posibil goală |
| CSS | Rapid și expresiv. `^=`, `$=`, `*=`, `~=`, combinatori, `:nth-child`. Nu caută după text |
| XPath relativ | Text (`normalize-space()`), axe (`ancestor::`, `following-sibling::`), filtre `[.//x]` |
| Capcane XPath | `contains(@class)` prinde subșiruri, `//x[2]` ≠ `(//x)[2]`, `text()` vs. `normalize-space()` |
| Robustețe | `data-testid` > atribute semantice > text > clase > atribute generate > indexuri > XPath absolut |
| Interacțiuni | `click`, `send_keys`, `clear` (atenție la Vue/React), `text` vs. `get_property("value")` |
| Excepții | `NoSuchElement`, `ElementNotInteractable`, `ElementClickIntercepted`, `StaleElementReference` |
| Page Object | Testul vorbește limbajul utilizatorului. Localizatorii trăiesc într-un singur loc |

### 11.2 Misiunea practică

1. **Configurează proiectul** din Capitolul 9.1 pe calculatorul tău și rulează cele trei teste de login. Rulează-le o dată cu browserul vizibil (`HEADLESS=0`) și o dată headless.
2. **Extinde `LoginPage`** cu metoda `forgot_password()` și creează `ResetPasswordPage`. Titlul paginii este un `h6` cu textul „Reset Password”, iar pagina are butoanele „Cancel” și „Reset Password”. Scrie un test care verifică titlul și un test care verifică faptul că butonul „Cancel” te întoarce pe pagina de login.
3. **Construiește `PimPage`** cu localizatori pentru: câmpul „Employee Id” (folosind `field_by_label`), butoanele „Search” și „Reset” și rândurile tabelului. Scrie un test care caută un angajat **creat de tine** în prealabil din interfață și verifică faptul că apare exact un rând.
4. **Auditează-ți localizatorii**: trece-i pe toți prin funcția `rate_locator()` din Capitolul 7.3. Pentru fiecare rezultat „FRAGIL”, rescrie localizatorul sau notează în README de ce l-ai păstrat.
5. **Livrabil**: un repository GitHub cu codul, un `README.md` cu instrucțiunile de rulare și un tabel cu localizatorii folosiți și treapta lor pe scara robusteții.

> 💡 Știai că? Demo-ul OrangeHRM este resetat periodic de echipa OrangeHRM, așa că angajații pe care îi creezi pot dispărea peste noapte. Pentru punctul 3, testul ideal **își creează singur datele** (prin interfață sau, mai bine, prin API) înainte de căutare. Aceasta este ideea de *test data setup* din Sesiunea 6.

## Capitolul Bonus: Trei Povești despre Browsere Conduse de Cod 🕰️

::: info 🧠 Perspectivă
Fiecare unealtă pe care o folosim azi are o istorie făcută din probleme reale și soluții improvizate care au devenit standarde. Cele trei povești de mai jos explică de ce Selenium arată așa cum arată: un proiect născut dintr-o glumă, unificat printr-o alianță neașteptată și salvat, în 2023, de o unealtă scrisă exact pentru problema care a blocat mii de pipeline-uri într-o singură săptămână.
:::


### B.1 O glumă despre mercur (2004)

În 2004, **Jason Huggins**, programator la compania de consultanță ThoughtWorks din Chicago, avea o problemă banală: aplicația internă de pontaj și decontări trebuia retestată manual după fiecare modificare. A scris o bibliotecă JavaScript care rula **în interiorul** paginii și apăsa singură butoanele. A numit-o, simplu, *JavaScriptTestRunner*.

Pe piață domina atunci QuickTest Professional, un produs comercial scump al companiei **Mercury Interactive**. Conform poveștii spuse de comunitate, ideea numelui a pornit de la o glumă: noua unealtă ar putea fi un „ucigaș al lui Mercury”. Huggins a observat că **seleniul** este folosit ca antidot în intoxicațiile cu mercur, iar numele a rămas. Proiectul a devenit open-source, iar prima lui formă (Selenium Core, apoi Selenium RC) avea o limitare majoră: pentru că rula ca JavaScript în pagină, se lovea de regulile de securitate ale browserului (*same-origin policy*) și avea nevoie de un server intermediar ca să ocolească aceste reguli.

**Lecția pentru tester:** multe unelte mari s-au născut din frustrarea unui singur om care a refuzat să repete manual același test pentru a zecea oară. Dacă faci ceva de mai mult de trei ori, întreabă-te dacă poate fi automatizat.

![Foto 5 — Mercur lichid](/images/sessions/python-for-testing/photos/py_s8_mercury.jpg)
<span class="image-caption">**Foto 5** — Mercur lichid, turnat într-un vas. Mercury Interactive, compania al cărei produs domina testarea automată în 2004, a dat, involuntar, numele concurentului care avea să devină standardul industriei. Sursa: Bionerd, Wikimedia Commons, licență CC BY 3.0.</span>

### B.2 Doi rivali devin un standard (2006–2021)

În paralel, **Simon Stewart**, tot de la ThoughtWorks și apoi de la Google, construia o abordare complet diferită: **WebDriver**. În loc să ruleze JavaScript în pagină, WebDriver controla browserul **din exterior**, prin mecanismele native ale fiecărui browser. Era mai stabil și nu avea problemele de securitate ale lui Selenium RC, dar acoperea mai puține browsere.

În 2009, Huggins și Stewart au **unit cele două proiecte**: Selenium 2 a adus API-ul WebDriver sub numele Selenium. Pasul următor a fost și mai ambițios: transformarea protocolului într-un **standard deschis**. După ani de lucru în grupul W3C *Browser Testing and Tools*, cu participarea producătorilor de browsere, specificația WebDriver a devenit **W3C Recommendation** pe 5 iunie 2018. Selenium 4, lansat pe 13 octombrie 2021, a fost prima versiune construită integral pe acest standard.

**Lecția pentru tester:** standardizarea este motivul pentru care testul tău scris pentru Chrome rulează, cu modificări minime, și pe Firefox, Edge sau Safari. Când alegi o unealtă, întreabă-te ce se întâmplă cu ea dacă producătorul dispare mâine. Un standard deschis supraviețuiește produselor.

![Foto 6 — Clădirea Stata Center a MIT, din Cambridge, Massachusetts](/images/sessions/python-for-testing/photos/py_s8_stata.jpg)
<span class="image-caption">**Foto 6** — Clădirea Stata Center a MIT, din Cambridge (Massachusetts). MIT a fost, timp de decenii, una dintre gazdele consorțiului W3C, organizația care a standardizat HTML, CSS, XPath și, în 2018, protocolul WebDriver. Sursa: Tony Webster, Wikimedia Commons, licență CC BY 2.0.</span>

### B.3 Săptămâna în care Chrome 115 a oprit pipeline-urile (iulie 2023)

Până în vara lui 2023, driverele pentru Chrome erau publicate într-un singur loc, `chromedriver.storage.googleapis.com`, iar biblioteci populare precum `webdriver-manager` pentru Python le descărcau automat de acolo. Odată cu **Chrome 115**, echipa Chrome a mutat distribuția driverelor în noul sistem **Chrome for Testing**, cu alte adrese. Vechiul endpoint s-a oprit la versiunea 114.

Rezultatul a apărut peste noapte, odată cu actualizarea automată a lui Chrome pe calculatoarele și serverele de CI din toată lumea: mii de suite de teste picau la pornire, cu erori de tipul `There is no such driver by url .../LATEST_RELEASE_115...`. Întrebările identice de pe Stack Overflow din a doua jumătate a lui iulie 2023 se numără cu zecile. Echipele care foloseau deja **Selenium Manager** (inclus din Selenium 4.6, cu suport pentru Chrome for Testing din 4.11) au trecut prin schimbare fără să observe nimic.

**Lecția pentru tester:** testele tale depind de mult mai mult decât de codul tău: de browser, de driver, de serverele de unde se descarcă driverul. Fixează versiunile pe care le controlezi (`requirements.txt`) și folosește unelte întreținute oficial pentru cele pe care nu le controlezi. Iar când toată suita pică în aceeași dimineață, fără nicio modificare de cod, primul suspect este **mediul**, nu aplicația.

::: tip 💡 Analogia QualiAdept: „Cheia care se schimbă singură”
Imaginează-ți că broasca ușii de la birou (browserul) își schimbă singură forma în fiecare lună, iar tu trebuie să-ți faci de fiecare dată o cheie nouă (driverul). Ani de zile, toată lumea își comanda cheile de la același lăcătuș. Într-o zi, lăcătușul se mută fără să-și anunțe toți clienții, iar jumătate din oraș rămâne pe dinafară. Selenium Manager este portarul care știe mereu unde s-a mutat lăcătușul și îți aduce cheia potrivită înainte să ajungi la ușă.
:::


## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Compară soluția ta cu cea de referință. Nu există o singură variantă corectă: dacă testele de verificare trec și poți explica fiecare rând, soluția ta e bună. Uită-te totuși la detaliile de mai jos, pentru că fiecare rezolvă o capcană reală.
:::


### A.1 Soluția Provocării 1

```python
def css_attr(tag, **attrs):
    parts = [tag]
    for name, value in attrs.items():
        name = name.replace("_", "-")
        value = str(value).replace("\\", "\\\\").replace("'", "\\'")
        parts.append(f"[{name}='{value}']")
    return "".join(parts)
```

Ordinea atributelor se păstrează, pentru că, din Python 3.7, dicționarele (inclusiv `**attrs`) rețin ordinea inserării. Backslash-ul se scapă **înaintea** apostrofului, altfel apostrofurile scăpate ar fi stricate din nou.

### A.2 Soluția Provocării 2

```python
def xpath_literal(text):
    if "'" not in text:
        return f"'{text}'"
    if '"' not in text:
        return f'"{text}"'
    parts = text.split("'")
    return "concat(" + ", \"'\", ".join(f"'{p}'" for p in parts) + ")"


def button_by_text(text):
    return f"//button[normalize-space()={xpath_literal(text)}]"
```

Ideea pentru cazul cu ambele tipuri de ghilimele: tai textul la fiecare apostrof, pui fiecare bucată între apostrofuri și reintroduci apostroful ca literal separat, între ghilimele (`"'"`). `concat()` lipește totul la loc.

### A.3 Soluția Provocării 3

```python
def rows_to_dicts(headers, rows):
    records = []
    for row in rows:
        if len(row) != len(headers):
            raise ValueError(f"rândul are {len(row)} celule, antetul are {len(headers)}")
        values = [cell.strip() or None for cell in row]
        records.append(dict(zip(headers, values)))
    return records


def find_row(records, criteria):
    for record in records:
        if all(record.get(key) == value for key, value in criteria.items()):
            return record
    return None
```

Verificarea lungimii este partea cea mai importantă: fără ea, `zip()` ar tăia în tăcere celulele în plus sau ar lăsa coloane lipsă, iar testul ar compara valori din coloane greșite fără să te avertizeze.

### A.4 Soluția Provocării 4

```python
class EmployeeSearchPanel:
    EMPLOYEE_ID = (XPATH, ID_FIELD)
    SEARCH = (CSS, "button[type='submit']")
    ROWS = (CSS, ".oxd-table-card")
    CELLS = (CSS, ".oxd-table-cell")

    def __init__(self, driver):
        self.driver = driver

    def search_by_id(self, emp_id):
        field = self.driver.find_element(*self.EMPLOYEE_ID)
        field.clear()
        field.send_keys(emp_id)
        self.driver.find_element(*self.SEARCH).click()

    def result_ids(self):
        rows = self.driver.find_elements(*self.ROWS)
        return [row.find_elements(*self.CELLS)[0].text for row in rows]
```

Pe OrangeHRM-ul real, prima celulă a fiecărui rând este checkbox-ul de selecție, iar ID-ul este în **a doua** celulă (`[1]`). Driverul simulat are doar coloanele cu date, de aceea aici folosim `[0]`. Este exact tipul de diferență dintre dublură și realitate despre care vorbeam în Capitolul 10. În `PimPage`-ul tău real, verifică indexul pe aplicație.

<script setup>
const challenge1Initial = `def score_locator(locator: str) -> int:
    # TODO: Returnează scorul de robustețe:
    # '/html...' -> 10
    # conține 'nth-child' -> 40
    # conține 'data-testid' sau începe cu '#' -> 100
    # conține 'name=' sau 'aria-label=' -> 85
    # începe cu '//' -> 70
    # altfel -> 50
    pass

print(score_locator("[data-testid='login-btn']"))
print(score_locator("/html/body/div[2]/button"))
`

const challenge1TestCases = [
  {
    "name": "data-testid (cel mai robust)",
    "call": "score_locator(\"[data-testid='login-btn']\")",
    "expected": 100
  },
  {
    "name": "Selector ID (#submit)",
    "call": "score_locator('#submit')",
    "expected": 100
  },
  {
    "name": "Selector name=",
    "call": "score_locator(\"input[name='username']\")",
    "expected": 85
  },
  {
    "name": "XPath relativ",
    "call": "score_locator(\"//button[@type='submit']\")",
    "expected": 70
  },
  {
    "name": "CSS fragil cu nth-child",
    "call": "score_locator('ul > li:nth-child(3) > a')",
    "expected": 40
  },
  {
    "name": "XPath absolut (anti-pattern)",
    "call": "score_locator('/html/body/div[1]/form/button')",
    "expected": 10
  }
]

const challenge1Solution = `def score_locator(locator: str) -> int:
    if locator.startswith("/html"):
        return 10
    if "nth-child" in locator:
        return 40
    if "data-testid" in locator or locator.startswith("#"):
        return 100
    if "name=" in locator or "aria-label=" in locator:
        return 85
    if locator.startswith("//"):
        return 70
    return 50
`

const challenge2Initial = `def find_texts_by_attr(nodes: list[dict], attr_name: str, attr_value: str) -> list[str]:
    # TODO: Returnează lista cu n['text'] pentru nodurile cu attrs[attr_name] == attr_value
    pass

dom = [
    {"tag": "button", "attrs": {"data-testid": "save"}, "text": "Save"},
    {"tag": "button", "attrs": {"data-testid": "cancel"}, "text": "Cancel"},
]
print(find_texts_by_attr(dom, "data-testid", "save"))
`

const challenge2TestCases = [
  {
    "name": "Găsește buton după data-testid",
    "call": "find_texts_by_attr([{'tag': 'button', 'attrs': {'data-testid': 'save'}, 'text': 'Save'}, {'tag': 'button', 'attrs': {'data-testid': 'cancel'}, 'text': 'Cancel'}], 'data-testid', 'save')",
    "expected": [
      "Save"
    ]
  },
  {
    "name": "Potriviri multiple pe rol",
    "call": "find_texts_by_attr([{'tag': 'a', 'attrs': {'role': 'menuitem'}, 'text': 'Admin'}, {'tag': 'a', 'attrs': {'role': 'menuitem'}, 'text': 'PIM'}], 'role', 'menuitem')",
    "expected": [
      "Admin",
      "PIM"
    ]
  },
  {
    "name": "Nicio potrivire",
    "call": "find_texts_by_attr([{'tag': 'div', 'attrs': {}, 'text': 'Hi'}], 'id', 'missing')",
    "expected": []
  }
]

const challenge2Solution = `def find_texts_by_attr(nodes: list[dict], attr_name: str, attr_value: str) -> list[str]:
    return [
        node["text"]
        for node in nodes
        if node.get("attrs", {}).get(attr_name) == attr_value
    ]
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează **evaluarea robusteții locatorilor Selenium și căutarea în DOM** direct în browser.

### Provocarea 1: Audit Automat de Robustețe pentru Locatori
**Scenariu:** Aplică scara de robustețe a locatorilor: un locator cu `data-testid` sau `id` primește **100**, un CSS cu `name` sau `aria-label` primește **85**, un XPath relativ (`//...`) primește **70**, un CSS cu `nth-child` primește **40**, iar un XPath absolut (`/html/...`) primește **10**.  
**Cerință:** Implementează `score_locator(locator: str) -> int` urmând aceste reguli (verifică în ordinea: `/html` -> 10, `nth-child` -> 40, `data-testid` sau `#` -> 100, `name=` sau `aria-label=` -> 85, `//` -> 70, altfel 50).

<PythonCompiler
  challenge-id="py-s8-c1"
  title="Provocarea 1: Audit Automat de Robustețe pentru Locatori"
  description="Clasifică automat stabilitatea locatorilor CSS și XPath într-un code review de QA."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Verifică cu .startswith('/html') pentru 10, 'nth-child' in locator pentru 40, 'data-testid' in locator or locator.startswith('#') pentru 100 etc."
/>

---

### Provocarea 2: Motor Simplificat de Căutare în DOM
**Scenariu:** Ai o listă de noduri DOM reprezentate ca dicționare (`{'tag': 'button', 'attrs': {'data-testid': 'save'}, 'text': 'Save'}`).  
**Cerință:** Implementează `find_texts_by_attr(nodes, attr_name, attr_value) -> list[str]` care returnează textele tuturor nodurilor care au atributul `attr_name == attr_value`.

<PythonCompiler
  challenge-id="py-s8-c2"
  title="Provocarea 2: Motor Simplificat de Căutare în DOM"
  description="Simulează modul în care WebDriver filtrează elemente din arborele DOM după atribute."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește o list comprehension: [n['text'] for n in nodes if n.get('attrs', {}).get(attr_name) == attr_value]."
/>
