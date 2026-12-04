# **Python for Test Automation: De la Fundamente la Selenium & Selene** <Badge type="tip" text="Gratuit" />

::: tip 🎁 Curs 100% Gratuit
Toate sesiunile și laboratoarele interactive Python din browser ale acestui curs sunt **complet gratuite**, fără cont și fără card. Poți începe studiul imediat.
:::

- 🐍 **Format:** Sesiuni Teoretice & Live Coding
- 🎯 **Nivel:** Începător / Intermediar (QA Manual spre QA Automation)
- ⏱️ **Durată:** 10 Sesiuni
- 💻 **Focus:** Practică interactivă & provocări de cod direct în browser


## **🎯 Obiectivele Programului**

Acest curs este conceput specific pentru **inginerii de testare software** care doresc să stăpânească limbajul Python și să construiască framework-uri profesionale de testare automată.

Spre deosebire de cursurile teoretice generice de programare, fiecare concept din acest curs este ancorat direct în scenarii reale de QA:
- De la **manipularea string-urilor și a regex-urilor** pentru validarea log-urilor și a token-urilor API,
- La **programarea orientată pe obiecte (OOP)** gândită din prima clipă pentru arhitectura **Page Object Model (POM)**,
- Până la testarea automată a API-urilor REST cu **pytest & requests** și automatizarea fluxurilor Web UI complexe folosind **Selenium WebDriver** și **Selene** (portul Python pentru conceptul consacrat de *Selenide*).

---

## **📅 Structura Curriculei (Syllabus)**

### **Modulul 1: Fundamente Python pentru QA (Python Core Essentials)**

*3 Sesiuni | Noțiuni de Bază, Structuri de Date & Controlul Fluxului*

> * **[Sesiunea 1: Primii Pași în Python & Tipuri de Date Fundamentale](/ro/sessions/python-for-testing/session-1.html)** <SessionBadge :challenges="['py-s1-c1', 'py-s1-c2']" lang="ro" />  
>   * De ce Python în QA Automation: lizibilitate, viteză de scriere și ecosistem.  
>   * Variabile, tipuri primitive (`str`, `int`, `float`, `bool`) și tipizare dinamică.  
>   * Manipularea șirurilor de caractere (slicing, strip, split, replace, f-strings).  
>   * Introducere în Expresii Regulate (`re` module) pentru extragere de coduri de eroare, URL-uri și token-uri.  
>   * *Provocări în compiler:* Parsarea unui log de server și validarea unui format de email/CNP.
>
> * **[Sesiunea 2: Structuri de Date & Controlul Fluxului](/ro/sessions/python-for-testing/session-2.html)** <SessionBadge :challenges="['py-s2-c1', 'py-s2-c2']" lang="ro" />  
>   * Colecții esențiale: Liste (`list`), Tupluri (`tuple`), Dicționare (`dict`) și Seturi (`set`).  
>   * Când și de ce folosim fiecare structură în testare (test data tables, mapare payload-uri).  
>   * Instrucțiuni condiționale (`if`, `elif`, `else`) și operatori logici.  
>   * Bucle (`for`, `while`), `enumerate`, `zip` și noțiuni de *List Comprehensions*.  
>   * *Provocări în compiler:* Filtrarea răspunsurilor din liste de obiecte și detectarea anomaliilor de date.
>
> * **[Sesiunea 3: Funcții, Gestionarea Erorilor & Fișiere (I/O)](/ro/sessions/python-for-testing/session-3.html)** <SessionBadge :challenges="['py-s3-c1', 'py-s3-c2']" lang="ro" />  
>   * Definirea funcțiilor (`def`), parametri default, `*args` și `**kwargs`.  
>   * Returnarea valorilor și noțiuni de Type Hints (`typing`).  
>   * Tratarea excepțiilor (`try`, `except`, `finally`, `raise`) pentru a preveni căderea scripturilor de testare.  
>   * Citirea și scrierea fișierelor: Lucrul cu fișiere text, CSV și JSON (`json.loads`, `json.dumps`).  
>   * *Provocări în compiler:* Un modul reutilizabil de citire și validare a datelor de test dintr-un fișier JSON.

---

### **Modulul 2: Programare Orientată pe Obiecte (OOP) pentru Testare**

*1 Sesiune | Arhitectura Claselor & Pregătirea pentru POM*

> * **[Sesiunea 4: Clase, Obiecte și Relații între Ele](/ro/sessions/python-for-testing/session-4.html)** <SessionBadge :challenges="['py-s4-c1', 'py-s4-c2']" lang="ro" />  
>   * Paradigma OOP explicată din prisma testării automate.  
>   * Definirea claselor, instanțierea obiectelor, rolul lui `self` și constructorul `__init__`.  
>   * Metode de instanță, metode statice (`@staticmethod`) și proprietăți (`@property`).  
>   * Moștenirea (Inheritance): Crearea unei clase `BasePage` reutilizabile.  
>   * Încapsulare și compoziție versus moștenire în arhitecturile de testare.  
>   * *Provocări în compiler:* Construirea unei structuri clasă pentru un panou de login cu metode de acțiune și validare.

---

### **Modulul 3: Motorul de Testare (pytest) & Testare API**

*3 Sesiuni | Standardul Modern de Testare în Python*

> * **[Sesiunea 5: Pytest Fundamentals & Aserțiuni Native](/ro/sessions/python-for-testing/session-5.html)** <SessionBadge :challenges="['py-s5-c1', 'py-s5-c2']" lang="ro" />  
>   * De ce `pytest` domină ecosistemul Python (comparație cu `unittest`).  
>   * Convenții de numire pentru fișiere (`test_*.py`), clase și funcții de test.  
>   * Aserțiuni native `assert` și rapoartele inteligente de eșec generate de pytest.  
>   * Rularea testelor din linia de comandă, flag-uri utile (`-v`, `-s`, `-k`, `-m`).  
>   * Marcaje de test (`@pytest.mark.smoke`, `@pytest.mark.skip`, `@pytest.mark.xfail`).  
>   * *Provocări în compiler:* Calculator de preț cu prag de reducere și mini clasificator de rezultate pytest.
>
> * **[Sesiunea 6: Fixtures, Parametrizare & Fișiere de Configurare](/ro/sessions/python-for-testing/session-6.html)** <SessionBadge :challenges="['py-s6-c1', 'py-s6-c2']" lang="ro" />  
>   * Ce sunt `fixtures` și cum înlocuiesc vechiul model `setUp` / `tearDown`.  
>   * Domeniul de viață al unui fixture (`scope="function"`, `"class"`, `"module"`, `"session"`).  
>   * Organizarea fixture-urilor globale în `conftest.py`.  
>   * Teste conduse de date prin `@pytest.mark.parametrize`.  
>   * Fișierul de configurare `pytest.ini` și gestionarea dependențelor prin `requirements.txt`.  
>   * *Provocări în compiler:* Validator parametrizat de credențiale și resolver de configurare cu gardă de producție.
>
> * **[Sesiunea 7: Testarea Automată a API-urilor REST cu Python](/ro/sessions/python-for-testing/session-7.html)** <SessionBadge :challenges="['py-s7-c1', 'py-s7-c2']" lang="ro" />  
>   * Protocolul HTTP și biblioteca `requests` (GET, POST, PUT, DELETE, PATCH).  
>   * Trimiterea headerelor de autentificare (Bearer tokens, API keys).  
>   * Validarea codurilor de status HTTP, a timpilor de răspuns și a schemelor JSON.  
>   * Serializarea și deserializarea payload-urilor complexe.  
>   * Construirea unui client HTTP custom integrat cu fixtures din pytest.  
>   * *Provocări în compiler:* Validator de contract API REST și simulator de retry HTTP pentru erori tranzitorii.

---

### **Modulul 4: Testare Automată Web UI (Selenium & Selene)**

*3 Sesiuni | De la WebDriver la Sintaxă Fluentă & Raportare*

> * **[Sesiunea 8: Introducere în Selenium WebDriver & Strategii de Localizare](/ro/sessions/python-for-testing/session-8.html)** <SessionBadge :challenges="['py-s8-c1', 'py-s8-c2']" lang="ro" />  
>   * Arhitectura Selenium 4 și protocolul W3C WebDriver.  
>   * Inițializarea driverului de browser (`webdriver.Chrome`, opțiuni headless).  
>   * Strategii moderne de localizare a elementelor: CSS Selectors avansate vs. XPath relativ.  
>   * Evitarea selectoarelor fragile și identificarea corectă a elementelor dinamice.  
>   * Interacțiuni de bază: `click()`, `send_keys()`, `clear()`, `text`, `get_attribute()`.  
>   * *Provocări în compiler:* Audit automat de robustețe pentru locatori și motor simplificat de căutare în DOM.
>
> * **[Sesiunea 9: Așteptări Explicite & Interacțiuni Web Avansate](/ro/sessions/python-for-testing/session-9.html)** <SessionBadge :challenges="['py-s9-c1', 'py-s9-c2']" lang="ro" />  
>   * Capcana `time.sleep()` și pericolele `implicitly_wait()`.  
>   * Stăpânirea așteptărilor explicite: `WebDriverWait` și `expected_conditions` (EC).  
>   * Manipularea elementelor complexe: ferestre multiple, pop-ups, alerte native și iFrames.  
>   * Lucrul cu dropdown-uri (`Select`), checkboxes și scroll prin pagină cu JavaScript Executor.  
>   * Capturi de ecran automate la eșecul testelor.  
>   * *Provocări în compiler:* Motor de polling explicit (`WebDriverWait`) și navigator de context iFrame (`switch_to`).
>
> * **[Sesiunea 10: Selene, Page Object Model & Framework-ul Final (Allure + GitHub Actions)](/ro/sessions/python-for-testing/session-10.html)** <SessionBadge :challenges="['py-s10-c1', 'py-s10-c2']" lang="ro" />  
>   * Introducere în **Selene**: conceptul de "Selenide for Python" (concise, smart auto-waiting, sintaxă fluentă `browser.element('#btn').click()`).  
>   * Selenium WebDriver tradițional vs. Selene: comparație directă de cod.  
>   * Construirea framework-ului final conform arhitecturii **Page Object Model (POM)**.  
>   * Generarea de rapoarte vizuale profesionale cu **Allure Report**.  
>   * Rularea testelor în pipeline-uri de CI/CD (GitHub Actions).  
>   * *Provocări în compiler:* Evaluator de condiții fluente stil Selene și Quality Gate automat pentru GitHub Actions.

---

## **🏆 Livrabilele Finale ale Cursanților (Portofoliu GitHub)**

La finalul cursului, poți descărca proiectul complet `qualiadept-python-for-testing` (cu codul tuturor celor 10 sesiuni, `pytest`, API, Selenium, Selene, Allure și GitHub Actions) gata de publicat pe GitHub:

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.25rem 0;">
  <a href="/downloads/python-for-testing/QA_Python_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Framework-ul Final Complet (ZIP)</a>
</div>

1. **Core Automation Utilities:** Modul Python de parsare date de test (`qa_utils`) și clienți API REST.
2. **Framework de Teste E2E:** Construit cu `pytest`, `Selenium WebDriver` și `Selene`, structurat curat prin `Page Object Model`.
3. **Suport Multi-browser & Headless:** Configurat pentru rulare locală sau în GitHub Actions cu rapoarte Allure.
