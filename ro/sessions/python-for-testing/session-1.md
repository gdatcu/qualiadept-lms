# Sesiunea 1: Primii Pași în Python & Tipuri de Date Fundamentale

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-1-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce Python a devenit limbajul preferat pentru framework-urile moderne de testare automată și cum rulează, de fapt, un script Python;
- lucrezi cu tipurile primitive (`str`, `int`, `float`, `bool`) și cu `None`, fără să cazi în capcanele tipizării dinamice din aserțiuni;
- înțelegi diferența dintre **nume** și **obiect**, dintre `==` și `is`, și de ce unele valori sunt imutabile;
- aplici tehnici „chirurgicale” de manipulare a textului (indexare, slicing, `strip`, `split`, `replace`, f-strings) pe date extrase din DOM și din API-uri;
- folosești expresii regulate (modulul `re`) pentru a extrage token-uri, coduri de stare și ID-uri din loguri și răspunsuri;
- validezi formate reale: e-mail și CNP românesc, inclusiv cifra de control;
- aplici gândirea critică de tester pentru a depista capcanele din codul generat de AI;
- rezolvi patru provocări practice direct în compilatorul Python din browser.
:::

> 💡 Știai că? Toate exemplele de cod din această sesiune au fost rulate și verificate înainte de a fi incluse în curs. Rezultatele pe care le vezi în comentarii (`# → ...`) sunt exact cele afișate de Python. Codul complet, gata de copiat, se află în pagina „Cod” a sesiunii și în arhiva cu codul sursă.

---

## Capitolul 1: De ce Python în QA Automation? 🐍

::: info 🧠 Perspectivă
În ingineria calității, timpul necesar pentru a scrie, a citi și a întreține un test este la fel de important ca viteza cu care rulează. Un test scris într-un limbaj stufos, plin de „zgomot” sintactic, devine repede o povară pe care nimeni nu mai vrea s-o atingă. Python a cucerit lumea QA tocmai pentru că micșorează distanța dintre **ideea de test** și **execuția ei**. Dacă ai parcurs IT Masterclass, știi deja de la Sesiunea 5 ce face un interpretor; dacă vii din Masterclass QA Manual, știi ce este un caz de test bun. Acum unim cele două lumi: scriem teste pe care mașina le poate rula singură.
:::


### 1.1 Codul „Pythonic”: de ce se citește aproape ca limba engleză

În timp ce alte limbaje cer mult cod de „schelă” (declarații de tipuri, clase obligatorii, configurări rigide chiar și pentru un script de trei rânduri), Python pornește de la câteva principii simple, adunate în **The Zen of Python** (PEP 20). Le poți afișa oricând scriind `import this` în consolă. Două dintre ele sunt fundamentale pentru un tester:

- **„Readability counts”**: lizibilitatea contează;
- **„Simple is better than complex”**: simplu este mai bun decât complicat.

Un test Python se poate citi aproape ca o propoziție. Asta înseamnă că scenariile de testare pot fi verificate nu doar de programatori, ci și de colegii din QA Manual, de Product Owner sau de Business Analyst. Iată un test de API complet, de patru rânduri:

```python
# Verificarea unui endpoint de API (necesită conexiune la internet și biblioteca requests)
import requests

response = requests.get("https://api.github.com")
assert response.status_code == 200
print("API-ul răspunde corect!")
```

Exemplul are nevoie de biblioteca `requests` (`pip install requests`) și de acces la internet, așa că rulează-l pe calculatorul tău; compilatorul din browser nu poate face, de regulă, cereri HTTP directe. Îl vom relua în detaliu în Sesiunea 7.

Același test în Java ar avea nevoie de o clasă, de o metodă, de importuri pentru clientul HTTP și de declararea tipurilor fiecărei variabile. Nu e o problemă de „limbaj bun” sau „limbaj rău”: Java este excelent pentru aplicații mari. Pentru un tester însă, fiecare rând în plus este un rând care trebuie citit, înțeles și întreținut.

![Fig. 1 — Python în stiva de automatizare a testării](/images/sessions/python-for-testing/py_s1/fig01_python_in_stack.png)
<span class="image-caption">**Fig. 1** — Python în stiva de automatizare a testării:</span>

- **Limbajul**: Python, cu biblioteca standard (`re`, `json`, `datetime`, `pathlib`), pe care o folosim chiar din această sesiune.
- **Motorul de testare**: `pytest`, standardul de facto în ecosistemul Python (Sesiunile 5–6).
- **Bibliotecile de automatizare**: `requests` pentru API-uri (Sesiunea 7), Selenium WebDriver și Selene pentru interfețe web (Sesiunile 8–10). Playwright are și el un client Python excelent.
- **Raportarea și CI/CD**: Allure Report și GitHub Actions, care rulează testele automat la fiecare modificare de cod (Sesiunea 10).

### 1.2 Ecosistemul de aur pentru testare

1. **Un test runner de clasă mondială.** `pytest` este considerat standardul industriei datorită sistemului modular de *fixtures*, parametrizării elegante și aserțiunilor native: scrii simplu `assert a == b`, iar pytest îți arată exact ce a fost diferit.
2. **Automatizare web modernă.** Selenium WebDriver are suport oficial pentru Python, iar Selene adaugă o sintaxă fluentă, cu așteptări inteligente. Playwright pentru Python este o alternativă rapidă și stabilă.
3. **Automatizare API și mocking.** Cu `requests` sau `httpx`, verificarea unui răspuns JSON devine o chestiune de câteva rânduri. Biblioteci precum `responses` sau `unittest.mock` permit simularea serviciilor externe.
4. **Date și raportare.** `csv`, `json` și, la nevoie, `pandas` îți permit să generezi și să compari seturi mari de date de test.

### 1.3 Cum rulează, de fapt, un script Python

Când scrii `python test_login.py`, se întâmplă mai mult decât pare. Implementarea standard a limbajului, **CPython**, nu execută direct textul tău. Mai întâi îl transformă într-o formă intermediară numită **bytecode**, apoi o „mașină virtuală” execută acel bytecode instrucțiune cu instrucțiune.

![Fig. 2 — Drumul unui script Python, de la fișierul .py la execuție](/images/sessions/python-for-testing/py_s1/fig02_interpreter_flow.png)
<span class="image-caption">**Fig. 2** — Drumul unui script Python, de la fișierul .py la execuție:</span>

- **Codul sursă (`.py`)**: textul scris de tine, lizibil pentru oameni.
- **Compilatorul de bytecode**: verifică sintaxa și traduce codul în instrucțiuni simple. O greșeală de sintaxă (`SyntaxError`) este prinsă aici, **înainte** să ruleze vreun rând.
- **Bytecode (`.pyc`)**: instrucțiuni pentru mașina virtuală, păstrate în folderul `__pycache__` ca să nu fie regenerate la fiecare rulare.
- **Python Virtual Machine (PVM)**: execută bytecode-ul. Erorile de tip `TypeError` sau `ValueError` apar abia aici, **la rulare**, pe rândul care le produce.
- **Pentru tester**: diferența contează. Un test cu o greșeală de sintaxă nu pornește deloc; un test cu o greșeală de tip pornește, trece de primii pași și cade exact în mijlocul scenariului.

Poți vedea singur bytecode-ul unei funcții cu modulul `dis`:

```python
import dis

def is_success(status):
    return 200 <= status < 300

dis.dis(is_success)  # afișează instrucțiunile de bytecode ale funcției
print(is_success(201))  # → True
```

Nu trebuie să înțelegi fiecare instrucțiune afișată. Important este să știi că Python este un limbaj **interpretat cu compilare în bytecode**, exact ca modelul hibrid din IT Masterclass, Sesiunea 5.

> 💡 Știai că? Compilatorul Python din pagina acestui curs rulează **complet în browserul tău**, fără server. Este CPython 3.11 compilat în WebAssembly (WASM). Toate exemplele din această sesiune funcționează identic în Python 3.11 și în versiunile mai noi.

### 1.4 Mediul de lucru: unde scriem cod

Pentru această sesiune îți ajunge compilatorul din browser. Din Sesiunea 5 vom lucra și local, așa că e bine să știi de pe acum cum arată un mediu profesional:

| Element | Ce este | De ce contează pentru un tester |
|---|---|---|
| Python 3.11+ | Interpretorul, de pe python.org | Versiunile vechi (2.x) nu mai primesc actualizări din 2020 |
| Mediu virtual (`venv`) | Un folder izolat cu bibliotecile proiectului | Testele rulează la fel pe laptopul tău și în CI |
| `requirements.txt` | Lista bibliotecilor și a versiunilor | Oricine poate reproduce exact mediul tău |
| Editor (VS Code, PyCharm) | Scrii, rulezi și depanezi codul | Evidențiere de sintaxă, autocompletare, debugger |
| Terminal | Rulezi `python` și `pytest` | Exact așa rulează și serverul de CI |

```bash
# Crearea și activarea unui mediu virtual (Windows / macOS / Linux)
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
```

::: tip 💡 Analogia QualiAdept: „Engleza colocvială vs. latina medievală”
Gândește-te cum ai cere o cafea. În Java, ca să verifici un simplu text, trebuie să construiești o mică catedrală: o clasă publică, o metodă statică, tipul fiecărei variabile și câteva importuri. E ca și cum ai redacta un act notarial în latină medievală doar ca să comanzi un espresso. În Python spui pur și simplu `if "Success" in response.text: print("Valid!")`. E engleza de zi cu zi: oricine înțelege intenția din prima, iar riscul de a introduce bug-uri chiar în codul de test scade vizibil.
:::


---

![Foto 1 — Guido van Rossum, creatorul limbajului Python](/images/sessions/python-for-testing/photos/py_s1_guido.jpg)
<span class="image-caption">**Foto 1** — Guido van Rossum, creatorul limbajului Python. A început lucrul la limbaj în decembrie 1989, la institutul CWI din Amsterdam, ca „proiect de hobby” pentru vacanța de Crăciun. Prima versiune publică (0.9.0) a apărut în februarie 1991. Sursa: Daniel Stroud (retușare: Deedub1983, HarJIT), Wikimedia Commons, licență CC BY-SA 4.0.</span>

> 💡 Știai că? Numele limbajului nu vine de la reptilă, ci de la trupa britanică de comedie **Monty Python's Flying Circus**, pe care Guido o urmărea în perioada în care scria primele versiuni. De aici și tradiția exemplelor cu „spam” și „eggs” din documentația oficială. Python este folosit astăzi pe scară largă în companii precum Google, Netflix, Instagram sau Dropbox și în agenții precum NASA, pentru automatizare, analiză de date și instrumente interne.

![Foto 2 — Plăcuța „World Origin Site” care marchează, în stil umoristic, locul din Londra unde s-ar fi născut Monty Python's Flying Circus](/images/sessions/python-for-testing/photos/py_s1_monty_plaque.jpg)
<span class="image-caption">**Foto 2** — Plăcuța „World Origin Site” care marchează, în stil umoristic, locul din Londra unde s-ar fi născut Monty Python's Flying Circus, în mai 1969. Fără această trupă de comedie, limbajul preferat al testerilor de azi ar fi avut, probabil, alt nume. Sursa: Matt Brown, Wikimedia Commons, licență CC BY 4.0.</span>

![Foto 3 — Clădirea CWI (Centrum Wiskunde & Informatica) din Amsterdam](/images/sessions/python-for-testing/photos/py_s1_cwi.jpg)
<span class="image-caption">**Foto 3** — Clădirea CWI (Centrum Wiskunde & Informatica) din Amsterdam, institutul național olandez de cercetare în matematică și informatică unde s-a născut Python. Tot aici a fost dezvoltat limbajul ABC, din care Python a moștenit indentarea ca parte a sintaxei. Sursa: Robvanroo, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 1.5 Indentarea: regula care surprinde pe toată lumea

În Python, **spațiile de la începutul rândului fac parte din sintaxă**. Nu există acolade `{ }` care să delimiteze blocurile, ca în Java sau JavaScript. Blocul unui `if`, al unei funcții sau al unei bucle este format din rândurile indentate la același nivel (convenția este 4 spații).

```python
status = 503
if status >= 500:
    print("Eroare de server")      # face parte din blocul if
    print("Trimitem alertă în Slack")
print("Sfârșitul verificării")      # rulează mereu, nu face parte din if
# → Eroare de server
# → Trimitem alertă în Slack
# → Sfârșitul verificării
```

#### 🕵️ Ochiul de Tester: tab-uri și spații amestecate

Un script copiat dintr-un e-mail, dintr-un ticket Jira sau dintr-un chat poate conține un amestec invizibil de tab-uri și spații. Python 3 refuză să ruleze un astfel de cod și aruncă `TabError` sau `IndentationError`. Configurează-ți editorul să transforme automat tab-urile în 4 spații și să afișeze caracterele invizibile. Ca tester, ai învățat deja în QA Manual că detaliile invizibile produc cele mai frustrante bug-uri. În Python, primul astfel de detaliu este chiar indentarea.

---

#### 🧪 Exercițiu de reflexie

Rulează `import this` în compilatorul din browser și citește cele 19 aforisme. Alege trei care ți se par cele mai importante pentru **codul de test** (nu pentru codul aplicației) și explică, în câte o propoziție, de ce. De exemplu: de ce ar fi „Errors should never pass silently” o regulă de aur pentru un framework de testare?

## Capitolul 2: Variabile, Memorie și Tipurile Primitive de Date 🧱

::: info 🧠 Perspectivă
La baza oricărui sistem stau datele brute: prețul unui abonament, un ID de sesiune, un timp de răspuns, un indicator că utilizatorul este autentificat. În IT Masterclass (Sesiunea 3) am văzut că în memorie totul este, până la urmă, o secvență de biți. Python ne ascunde acești biți în spatele unor **obiecte** cu tip. A înțelege cum stochează și cum compară Python aceste obiecte este primul pas spre aserțiuni corecte, adică spre teste care pică doar atunci când aplicația chiar are o problemă.
:::


### 2.1 Nume și obiecte: ce este, de fapt, o variabilă

În multe limbaje, o variabilă este o „cutie” de o anumită mărime, în care pui o valoare. În Python, o variabilă este un **nume** (o etichetă) legat de un **obiect** din memorie. Obiectul are un tip, o valoare și o identitate; numele doar arată spre el.

```python
expected_status = 200
actual_status = expected_status         # al doilea nume, ACELAȘI obiect

print(actual_status is expected_status)  # → True
print(type(expected_status).__name__)    # → int

expected_status = 404                    # mutăm eticheta pe alt obiect
print(actual_status, expected_status)    # → 200 404
```

![Fig. 3 — Nume și obiecte: variabila ca etichetă](/images/sessions/python-for-testing/py_s1/fig03_names_objects.png)
<span class="image-caption">**Fig. 3** — Nume și obiecte: variabila ca etichetă:</span>

- **Stânga**: două nume, `expected_status` și `actual_status`, arată spre același obiect `200`.
- **Mijloc**: după `expected_status = 404`, eticheta se mută pe un obiect nou. Obiectul `200` nu se modifică.
- **Dreapta**: cu o listă (obiect **mutabil**), două nume pot modifica **același** obiect. O schimbare făcută prin `b` se vede și prin `a`.
- **Pentru tester**: când împarți aceleași date de test între mai multe teste, un test poate „murdări” datele altuia fără să-ți dai seama. Revenim la asta în Sesiunea 2 și la fixtures în Sesiunea 6.

```python
default_roles = ["employee"]
admin_roles = default_roles        # NU este o copie, este același obiect
admin_roles.append("admin")
print(default_roles)               # → ['employee', 'admin']

safe_roles = default_roles.copy()  # o copie reală
safe_roles.append("auditor")
print(default_roles)               # → ['employee', 'admin']
print(safe_roles)                  # → ['employee', 'admin', 'auditor']
```

### 2.2 `==` versus `is`: valoare sau identitate?

- `==` întreabă: **au aceeași valoare?**
- `is` întreabă: **sunt exact același obiect din memorie?**

În aserțiuni folosești aproape întotdeauna `==`. Operatorul `is` are un singur loc consacrat: comparația cu `None` (`if token is None:`), pentru că `None` există o singură dată în tot programul.

```python
expected = [200, 201]
actual = [200, 201]
print(expected == actual)   # → True   (aceeași valoare)
print(expected is actual)   # → False  (două liste diferite în memorie)

token = None
print(token is None)        # → True   (forma recomandată pentru None)
```

> 💡 Știai că? Din motive de performanță, CPython păstrează în memorie o singură copie pentru numerele întregi mici (aproximativ între -5 și 256) și pentru unele șiruri scurte. De aceea `x is 200` poate „funcționa” uneori din întâmplare. Nu te baza pe asta: Python 3.8+ afișează chiar un avertisment (`SyntaxWarning`) dacă folosești `is` cu o valoare literală.

### 2.3 Tipizare dinamică, dar puternică

Python are o **tipizare dinamică** și **puternică** (*strong typing*):

- **Dinamică**: nu declari tipul variabilei (`int status = 200` nu există în Python). Interpretorul îl află la rulare, din obiectul spre care arată numele.
- **Puternică**: Python refuză conversiile riscante între tipuri incompatibile. `"200" + 5` aruncă imediat `TypeError`, în timp ce JavaScript, un limbaj cu tipizare slabă, ar produce în tăcere textul `"2005"`.

```python
try:
    result = "200" + 5
except TypeError as error:
    print(type(error).__name__, "-", error)
# → TypeError - can only concatenate str (not "int") to str
```

![Fig. 4 — Harta tipizării: static/dinamic și puternic/slab](/images/sessions/python-for-testing/py_s1/fig04_typing_map.png)
<span class="image-caption">**Fig. 4** — Harta tipizării: static/dinamic și puternic/slab:</span>

- **Axa orizontală**: când se verifică tipul. *Static* înseamnă la compilare (Java, C#, TypeScript), *dinamic* înseamnă la rulare (Python, JavaScript, Ruby).
- **Axa verticală**: cât de strict este limbajul cu amestecul de tipuri. *Puternic* înseamnă că refuză (Python, Java), *slab* înseamnă că face conversii implicite (JavaScript, PHP, C).
- **Python** stă în cadranul „dinamic + puternic”: scrii repede, fără declarații, dar greșelile de tip ies la suprafață, nu se ascund.
- **Pentru tester**: tipizarea dinamică înseamnă că o greșeală de tip apare abia la rulare. De aceea testele automate sunt cu atât mai valoroase în proiectele Python.

### 2.4 Cele patru tipuri primitive și `None`

```python
# 1. Șiruri de caractere (str)
endpoint = "/api/v1/orders"
auth_scheme = "Bearer"

# 2. Numere întregi (int) – fără limită de mărime în Python
expected_status = 200
retry_count = 3
big_id = 2**63            # nu „dă pe dinafară”, ca în alte limbaje

# 3. Numere cu virgulă mobilă (float)
response_time_seconds = 0.425
threshold_limit = 1.50

# 4. Valori booleene (bool)
is_authenticated = True
has_errors = False

# Absența unei valori
session_token = None

for value in (endpoint, expected_status, response_time_seconds, is_authenticated, session_token):
    print(type(value).__name__, repr(value))
# → str '/api/v1/orders'
# → int 200
# → float 0.425
# → bool True
# → NoneType None
```

![Fig. 5 — Tipurile de bază din Python, pe scurt](/images/sessions/python-for-testing/py_s1/fig05_types_table.png)
<span class="image-caption">**Fig. 5** — Tipurile de bază din Python, pe scurt:</span>

- **`str`**: text Unicode, imutabil. Tot ce vine din DOM, din CSV sau din headerele HTTP sosește ca `str`.
- **`int`**: întregi de orice mărime. Codurile HTTP, ID-urile și numărătorile.
- **`float`**: numere reale în format IEEE 754 (64 de biți). Timpi de răspuns, procente. **Nu** pentru bani (vezi 2.7).
- **`bool`**: `True` sau `False`. În Python, `bool` este de fapt o subclasă a lui `int`: `True + True` este `2`.
- **`None`**: „nicio valoare”. Un câmp lipsă, un token negenerat, o funcție care nu returnează nimic.

### 2.5 Valori „truthy” și „falsy”

Orice valoare poate fi evaluată într-un context boolean, de exemplu într-un `if`. Câteva valori sunt considerate automat **falsy**:

- `None` și `False`;
- zero, în orice formă: `0`, `0.0`;
- colecțiile și textele goale: `""`, `[]`, `()`, `{}`, `set()`.

Orice altceva este **truthy**, inclusiv textul care conține doar un spațiu (`" "`), numărul `-1` sau șirul `"False"`.

```python
for value in [None, False, 0, 0.0, "", [], {}, " ", -1, "False", "0", [0]]:
    print(f"{value!r:>7} -> {bool(value)}")
# →    None -> False
# →   False -> False
# →       0 -> False
# →     0.0 -> False
# →      '' -> False
# →      [] -> False
# →      {} -> False
# →     ' ' -> True
# →      -1 -> True
# → 'False' -> True
# →     '0' -> True
# →     [0] -> True
```

### 2.6 Conversii de tip (type casting)

În testare, datele extrase din interfață (DOM), din fișiere CSV sau din parametrii unui URL sosesc **întotdeauna ca text**, chiar dacă reprezintă numere sau valori logice. Le convertim explicit:

```python
raw_price = "149.99"
raw_quantity = "3"

unit_price = float(raw_price)   # 149.99
quantity = int(raw_quantity)    # 3
total = unit_price * quantity

print(total)                    # → 449.97
print(int("  42 \n"))           # → 42      (int() ignoră spațiile de la capete)
print(float("1e3"))             # → 1000.0  (notația științifică e acceptată)
print(int("1F", 16))            # → 31      (conversie din hexazecimal)
```

Conversiile pot eșua, iar un tester trebuie să știe exact **cum**:

```python
for raw in ["3.5", "1,450", "", "abc"]:
    try:
        print(int(raw))
    except ValueError as error:
        print("ValueError:", error)
# → ValueError: invalid literal for int() with base 10: '3.5'
# → ValueError: invalid literal for int() with base 10: '1,450'
# → ValueError: invalid literal for int() with base 10: ''
# → ValueError: invalid literal for int() with base 10: 'abc'
```

::: tip 💡 Analogia QualiAdept: „Cutia de unelte cu etichete mobile”
În limbajele statice, precum C++ sau Java, o variabilă este o cutie turnată din fontă: dacă a fost ștanțată cu eticheta „Numere întregi”, nu poți pune niciodată un text în ea fără să spargi cutia. În Python, o variabilă este doar o **etichetă de hârtie** lipită temporar pe un obiect. Numele `status` este lipit acum pe obiectul `200`; mâine îl poți dezlipi și lipi pe textul `"OK"`. Obiectul însă își cunoaște foarte bine natura: un număr nu se va comporta niciodată ca un text fără o transformare conștientă, făcută de tine.
:::


---

### 2.7 Capcana numerelor cu virgulă mobilă

Încearcă în compilator: `0.1 + 0.2 == 0.3`. Rezultatul este `False`. Nu e un bug al lui Python, ci o consecință a modului în care procesorul reprezintă fracțiile zecimale **în baza 2**, după standardul IEEE 754. Numărul `0.1` nu are o reprezentare binară exactă, la fel cum `1/3` nu are o reprezentare zecimală exactă (`0.3333...`).

```python
import math
from decimal import Decimal, ROUND_HALF_UP

print(0.1 + 0.2)                          # → 0.30000000000000004
print(0.1 + 0.2 == 0.3)                   # → False
print(math.isclose(0.1 + 0.2, 0.3))       # → True
print(round(0.1 + 0.2, 2) == 0.3)         # → True

# Pentru bani: Decimal, construit din TEXT, nu din float
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))  # → True

# Rotunjirea „bancherului”: round() rotunjește la cel mai apropiat număr PAR
print(round(0.5), round(1.5), round(2.5))  # → 0 2 2
print(round(2.675, 2))                     # → 2.67  (2.675 e stocat ca 2.67499999...)
print(Decimal("2.675").quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # → 2.68
```

![Fig. 6 — De ce 0.1 + 0.2 nu este exact 0.3](/images/sessions/python-for-testing/py_s1/fig06_float_trap.png)
<span class="image-caption">**Fig. 6** — De ce 0.1 + 0.2 nu este exact 0.3:</span>

- **Sus**: valoarea zecimală 0.1 devine în binar o fracție periodică infinită, tăiată după 52 de biți de mantisă.
- **Mijloc**: eroarea minusculă de la 0.1 și cea de la 0.2 se adună: rezultatul este 0.30000000000000004.
- **Jos**: cele trei feluri corecte de a compara valori reale în teste: `math.isclose()` cu o toleranță, `round()` la numărul de zecimale din cerință și `Decimal` pentru sume de bani.
- **Pentru tester**: cere întotdeauna, în cerințe, **precizia** așteptată (2 zecimale pentru lei, 4 pentru cursuri valutare) și **regula de rotunjire**. Fără ele, testul nu are un rezultat așteptat clar.

#### 🕵️ Ochiul de Tester: capcanele tipizării dinamice și iluzia egalității

Cele mai periculoase bug-uri din testele automate se nasc din presupuneri greșite despre tipuri:

- **Iluzia egalității `"200" == 200`.** Expresia returnează `False`. Dacă extragi statusul dintr-un atribut HTML (care vine ca `"200"`) și scrii `assert actual_status == 200`, testul pică pe nedrept (*false failure*), iar echipa pierde o oră căutând un bug care nu există. Convertește explicit: `int(actual_status) == 200`.
- **Capcana `float` la bani.** Nu folosi niciodată `==` pe valori `float` când verifici prețuri, comisioane sau TVA. Folosește `round()` la precizia din cerință, `math.isclose()` cu o toleranță explicită sau `Decimal`.
- **Capcana `bool("False")`.** Orice text nevid este `True`, inclusiv `"False"`, `"false"`, `"0"` și `"no"`. Singurul text care devine `False` este cel gol, `""`.
- **Capcana `round()`.** `round(2.5)` este `2`, nu `3`. Dacă cerința spune „rotunjire la jumătate în sus” (cum se face de obicei la facturi), `round()` nu este funcția potrivită.

---

#### 🧪 Exercițiu de reflexie: capcana lui `bool()` în API-uri

Testezi un API de plăți. Un parametru opțional din URL este `?is_discount_applied=false`. Un programator junior a scris în backend:

```python
query_params = {"is_discount_applied": "false"}   # așa sosește parametrul din URL

is_discount = bool(query_params.get("is_discount_applied"))
print(is_discount)   # → True  ← toți clienții primesc reducere!

# Varianta corectă: comparăm explicit textul
is_discount = str(query_params.get("is_discount_applied", "")).strip().lower() in ("true", "1", "yes")
print(is_discount)   # → False
```

De ce primesc toți clienții reducerea, chiar dacă parametrul a fost trimis explicit cu valoarea `false`? Scrie cel puțin **șase** cazuri de test pentru acest parametru (gândește-te la `true`, `True`, `TRUE`, `1`, `0`, `false`, `""`, parametru lipsă, `"da"`, spații în plus) și, pentru fiecare, rezultatul așteptat conform cerinței.

### ⚡ Mini-Lab Practic: Normalizare Preț & Verificare Buget (`float`)

<PythonCompiler
  challenge-id="py-s1-q1"
  title="Mini-Lab: Normalizare Preț & Verificare Buget"
  description="Primești prețul unui produs ca text (ex: &quot;199.90&quot;) și un buget maxim. Convertește prețul la float și verifică dacă se încadrează în buget (<=)."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Folosește float(price_str.strip()) <= max_budget."
/>

---

## Capitolul 3: Manipularea Textului (Strings) în Testarea Reală 🔍

::: info 🧠 Perspectivă
O mare parte din munca unui inginer de automatizare înseamnă, de fapt, prelucrare de text: curățarea textelor extrase din pagini web, izolarea token-urilor din headerele HTTP, construirea selectorilor dinamici și citirea logurilor. În IT Masterclass (Sesiunea 3) am văzut cum devin literele biți, prin ASCII și Unicode. În QA Manual (Sesiunile 7–9) am inspectat DOM-ul și răspunsurile JSON. Acum învățăm să „operăm” textul cu precizie de chirurg, ca aserțiunile noastre să compare exact ce trebuie, nici mai mult, nici mai puțin.
:::


### 3.1 Indexare și slicing

Un șir de caractere (`str`) este o **secvență ordonată și imutabilă**. Fiecare caracter are un index de la `0` la `len(text) - 1`, dar și un **index negativ**, numărat de la dreapta (`-1` este ultimul caracter).

```python
status_raw = "STATUS:503_SERVICE_UNAVAILABLE"

print(len(status_raw))    # → 30
print(status_raw[0])      # → S
print(status_raw[-1])     # → E
print(status_raw[7:10])   # → 503
print(status_raw[:6])     # → STATUS
print(status_raw[-11:])   # → UNAVAILABLE
print(status_raw[::-1][:5])  # → ELBAL   (pasul -1 inversează textul)
```

![Fig. 7 — Indici pozitivi și negativi într-un șir de caractere](/images/sessions/python-for-testing/py_s1/fig07_string_indexing.png)
<span class="image-caption">**Fig. 7** — Indici pozitivi și negativi într-un șir de caractere:</span>

- **Rândul de sus**: indicii pozitivi, de la `0` la stânga. Sunt utili când formatul are un **prefix fix** (`STATUS:`).
- **Rândul de jos**: indicii negativi, de la `-1` la dreapta. Sunt utili când formatul are un **sufix fix** (o extensie de fișier, o monedă).
- **Slicing-ul `[start:stop]`**: include `start`, dar **exclude** `stop`. `[7:10]` returnează caracterele de la pozițiile 7, 8 și 9.
- **Pentru tester**: slicing-ul pe poziții fixe este fragil. Dacă mâine mesajul devine `STATUS: 503` (cu un spațiu), `[7:10]` returnează `" 50"`. Pentru formate care se pot schimba folosim `split()` sau expresii regulate.

Un slice nu aruncă niciodată eroare dacă depășește lungimea textului; un index simplu, da:

```python
code = "503"
print(code[1:100])   # → 03   (slice-ul se oprește singur la final)
try:
    print(code[10])
except IndexError as error:
    print("IndexError:", error)
# → IndexError: string index out of range
```

### 3.2 Imutabilitatea: metodele returnează un text NOU

Un `str` nu poate fi modificat pe loc. Metode precum `strip()`, `upper()` sau `replace()` **nu schimbă** textul original, ci returnează unul nou. Este una dintre cele mai frecvente greșeli în primele scripturi de test:

```python
label = "  Salvare  "
label.strip()              # rezultatul este aruncat!
print(repr(label))         # → '  Salvare  '

label = label.strip()      # corect: păstrăm rezultatul
print(repr(label))         # → 'Salvare'

try:
    label[0] = "s"
except TypeError as error:
    print("TypeError:", error)
# → TypeError: 'str' object does not support item assignment
```

### 3.3 Metodele esențiale pentru un tester

| Metodă | Ce face | Exemplu tipic în testare |
|---|---|---|
| `strip()`, `lstrip()`, `rstrip()` | elimină spațiile albe (și `\n`, `\t`) de la capete | textul unui buton extras din DOM |
| `lower()`, `upper()`, `casefold()` | schimbă litera mare/mică | comparații care nu țin cont de majuscule |
| `replace(a, b)` | înlocuiește toate aparițiile lui `a` cu `b` | eliminarea simbolului monedei |
| `split(sep)` | împarte textul într-o listă | headerul `Authorization: Bearer <token>` |
| `join(listă)` | lipește elementele unei liste cu un separator | construirea unui CSV sau a unui path |
| `startswith()`, `endswith()` | verifică începutul sau sfârșitul | URL-ul începe cu `https://` |
| `in` | verifică dacă un text conține altul | mesajul de succes apare în pagină |
| `find()`, `index()` | poziția unui subșir (`find` returnează -1 dacă lipsește) | localizarea unui marcaj în log |
| `count()` | de câte ori apare un subșir | numărul de `ERROR` dintr-un log |
| `isdigit()`, `isalpha()` | verifică natura caracterelor | un câmp „cod poștal” conține doar cifre |

```python
header = "Authorization: Bearer abc.def.ghi"
scheme, token = header.split(": ", 1)[1].split(" ", 1)
print(scheme, "|", token)                 # → Bearer | abc.def.ghi

url = "https://staging.qualiadept.eu/api/v1/orders?page=2"
print(url.startswith("https://"))         # → True
print(url.split("?")[0].rstrip("/").split("/")[-1])   # → orders

log = "INFO ok\nERROR db timeout\nINFO ok\nERROR 503"
print(log.count("ERROR"))                 # → 2
print(", ".join(["smoke", "api", "ui"]))  # → smoke, api, ui
```

### 3.4 f-strings: formatarea modernă

**f-strings** (prefixul `f` înaintea ghilimelelor) sunt modul recomandat de a construi mesaje, URL-uri și selectori dinamici. Expresiile din acolade `{ }` sunt evaluate și introduse direct în text.

```python
env = "staging"
user_id = 9481
test_run_id = "RUN-2026-X"

target_url = f"https://{env}.qualiadept.eu/api/users/{user_id}/orders"
log_entry = f"[{test_run_id}] Trimitere request către {target_url}"
print(log_entry)
# → [RUN-2026-X] Trimitere request către https://staging.qualiadept.eu/api/users/9481/orders
```

După `:` poți adăuga un **specificator de format**, extrem de util în rapoarte:

```python
response_time = 0.42567
pass_rate = 0.873
print(f"{response_time:.2f}s | {response_time * 1000:.0f} ms")   # → 0.43s | 426 ms
print(f"Rata de succes: {pass_rate:.1%}")                        # → Rata de succes: 87.3%
print(f"TC-{7:03d} | {'PASS':<6}| {1450.5:,.2f} RON")            # → TC-007 | PASS  | 1,450.50 RON

status = 503
print(f"{status=}")       # → status=503   (forma „debug”, din Python 3.8)
```

![Fig. 8 — Anatomia unui f-string cu specificator de format](/images/sessions/python-for-testing/py_s1/fig08_fstring_anatomy.png)
<span class="image-caption">**Fig. 8** — Anatomia unui f-string cu specificator de format:</span>

- **Prefixul `f`**: îi spune lui Python să evalueze expresiile din acolade.
- **Expresia**: orice expresie Python validă: o variabilă, un calcul, un apel de funcție.
- **Specificatorul după `:`**: alinierea (`<`, `>`, `^`), lățimea, separatorul de mii (`,`), numărul de zecimale (`.2f`) sau procentul (`%`).
- **`{variabila=}`**: afișează și numele, și valoarea. Ideal pentru mesajele de eroare din aserțiuni.
- **Pentru tester**: formatul `:,.2f` produce separatorul englezesc (`1,450.50`). Dacă aplicația afișează formatul românesc (`1.450,50`), nu compara textul generat de f-string cu cel din UI fără o conversie explicită.

### 3.5 Curățarea datelor din DOM: `strip()`, `replace()`, `split()`

Textul extras din paginile web cu Selenium sau Playwright conține frecvent spații albe, caractere de rând nou, tab-uri sau simboluri monetare care încurcă aserțiunile:

```python
raw_dom_text = "   \n Total Plată: $1,450.00 RON \t "

trimmed = raw_dom_text.strip()
print(repr(trimmed))      # → 'Total Plată: $1,450.00 RON'

numeric_part = trimmed.replace("Total Plată: $", "").replace(" RON", "").replace(",", "")
print(float(numeric_part))   # → 1450.0

print(trimmed.split(": "))   # → ['Total Plată', '$1,450.00 RON']
```

![Fig. 9 — Pipeline-ul de curățare a unui text extras din DOM](/images/sessions/python-for-testing/py_s1/fig09_cleaning_pipeline.png)
<span class="image-caption">**Fig. 9** — Pipeline-ul de curățare a unui text extras din DOM:</span>

- **Pasul 1 – normalizează caracterele invizibile**: înlocuiește spațiul „non-breaking” `\u00a0` cu un spațiu obișnuit.
- **Pasul 2 – `strip()`**: elimină spațiile, `\n` și `\t` de la capete.
- **Pasul 3 – izolează partea utilă**: `split()` sau o expresie regulată, nu poziții fixe.
- **Pasul 4 – normalizează separatorii**: în formatul românesc (`2.450,50`), punctul este separator de mii, iar virgula marchează zecimalele.
- **Pasul 5 – convertește și compară**: `float()` sau `Decimal()`, apoi aserțiunea, cu toleranța potrivită.

::: tip 💡 Analogia QualiAdept: „Banda de bagaje din aeroport”
Imaginează-ți un șir de caractere ca pe banda rulantă de la aeroport. Indexul `[0]` este prima valiză care apare pe bandă; indexul `[-1]` este ultima, la coadă, fără să le numeri pe toate cele dinaintea ei. Slicing-ul `[2:5]` este inspectorul vamal care oprește pentru scanare doar valizele de pe pozițiile 2, 3 și 4. Iar `.strip()` este echipa de curățenie care strânge praful și etichetele rupte de la capetele benzii, ca valizele să ajungă curate la proprietari.
:::


---

### 3.6 Unicode, diacritice și caractere invizibile

![Foto 4 — Un teleimprimator Teletype Model 33 ASR din 1968](/images/sessions/python-for-testing/photos/py_s1_teletype.jpg)
<span class="image-caption">**Foto 4** — Un teleimprimator Teletype Model 33 ASR din 1968, unul dintre terminalele care au răspândit codul ASCII pe 7 biți. Caracterele „invizibile” \r (întoarcerea carului) și \n (rând nou), pe care le curățăm azi cu strip(), comandau la origine mișcări mecanice reale ale acestei mașini. Sursa: Dennis van Zuijlekom, Wikimedia Commons, licență CC BY-SA 2.0.</span>

În Python 3, `str` înseamnă **text Unicode**. Fiecare caracter este un singur element al șirului, indiferent câți octeți ocupă când este salvat în UTF-8. Asta a rezolvat o mare parte din coșmarul numit **mojibake** (textul „stricat” de forma `È˜tefan`), atât de frecvent în era Python 2.

```python
name = "Ștefan Țăranu"
print(len(name))                   # → 13   (caractere)
print(len(name.encode("utf-8")))   # → 16   (octeți: Ș, Ț și ă ocupă câte 2)
```

Sunt însă două capcane de care un tester român se lovește garantat:

```python
import unicodedata

name = "Ștefan Țăranu"

# 1. Ș cu virgulă (corect) vs. Ş cu sedilă (vechi, din codificările anilor '90)
print("Ș" == "Ş")                  # → False
print(unicodedata.name("Ș"))       # → LATIN CAPITAL LETTER S WITH COMMA BELOW
print(unicodedata.name("Ş"))       # → LATIN CAPITAL LETTER S WITH CEDILLA

# 2. Aceeași literă, două reprezentări: precompusă (NFC) vs. literă + semn (NFD)
decomposed = unicodedata.normalize("NFD", name)
print(len(decomposed), decomposed == name)                   # → 16 False
print(unicodedata.normalize("NFC", decomposed) == name)      # → True

# 3. Spațiul non-breaking din HTML (&nbsp;)
dom_value = "100\u00a0RON"
print(dom_value == "100 RON", repr(dom_value))               # → False '100\xa0RON'
print(dom_value.replace("\u00a0", " ") == "100 RON")         # → True
```

#### 🕵️ Ochiul de Tester: capcanele caracterelor invizibile din DOM

De ce pică un test în CI/CD când, pe ecran, totul pare perfect?

- **Spațiul non-breaking (`\u00a0`)**: în HTML, spațiul dintre o sumă și monedă (`100 RON`) este adesea scris ca `&nbsp;`, ca textul să nu se rupă pe două rânduri. Este caracterul Unicode U+00A0 (cod 160), diferit de spațiul obișnuit de la tastatură (cod 32). `assert element.text == "100 RON"` pică, cu un mesaj de eroare în care cele două texte arată identic. Soluție: `element.text.replace("\u00a0", " ").strip()`.
- **Ș și Ț cu sedilă**: baze de date vechi, importuri din Excel sau tastaturi configurate greșit produc `Ş` și `Ţ` (cu sedilă) în loc de `Ș` și `Ț` (cu virgulă). Pentru om sunt aceeași literă; pentru `==`, nu. Când un test de căutare după nume „nu găsește” un angajat existent în OrangeHRM, verifică întâi diacriticele.
- **NFC vs. NFD**: macOS și unele browsere pot trimite textul descompus (literă + semn diacritic). Normalizează ambele părți ale aserțiunii cu `unicodedata.normalize("NFC", text)`.
- **Caractere de lățime zero** (`\u200b`, `\ufeff`): apar la copy-paste din documente sau la începutul fișierelor CSV salvate „cu BOM”. Afișează textul cu `repr()` ca să le vezi.

---

#### 🧪 Exercițiu de reflexie: diacritice și encoding

Un sistem de raportare extrage numele unui utilizator, „Ștefan Țăranu”, și verifică faptul că nu depășește limita de 15 caractere a unui câmp. Calculul în Python 3 dă 13 caractere, deci testul trece. Baza de date are însă o coloană definită în **octeți**, nu în caractere, iar textul salvat în UTF-8 are 16 octeți. Ce rezultat așteptat ar trebui să scrii în cazul de test? Ce întrebare ar trebui să pui echipei de dezvoltare înainte să scrii testul? (Revenim la limitele câmpurilor în QA Manual, Sesiunea 12.)

### ⚡ Mini-Lab Practic: Formatare Tag de Bug cu F-Strings

<PythonCompiler
  challenge-id="py-s1-q2"
  title="Mini-Lab: Formatare Tag de Bug cu F-Strings"
  description="Construiește funcția format_bug_tag(env, ticket_id) care returnează un string standardizat: &quot;[STAGING] #QA-1042&quot; (mediul în majuscule, fără spații)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Folosește un f-string: f&quot;[{env.strip().upper()}] #QA-{ticket_id}&quot;"
/>

---

## Capitolul 4: Expresii Regulate (re) pentru Validarea Răspunsurilor 🧩

::: info 🧠 Perspectivă
`split()` și slicing-ul funcționează excelent când formatul este fix. În lumea reală însă, ID-urile au lungimi variabile, logurile conțin zeci de câmpuri, iar token-urile sunt generate aleatoriu. Pentru astfel de texte avem nevoie de un limbaj de **tipare**: expresiile regulate (*regular expressions*, pe scurt *regex*). Ideea vine din anii '50, din teoria automatelor (Stephen Kleene), iar Ken Thompson a adus-o în programarea de zi cu zi la sfârșitul anilor '60, în editoarele QED și ed. Astăzi există în aproape orice limbaj, inclusiv în Python, prin modulul `re`.
:::


![Foto 5 — Stephen Cole Kleene, matematicianul american care a definit în anii '50 „expresiile regulate”](/images/sessions/python-for-testing/photos/py_s1_kleene.jpg)
<span class="image-caption">**Foto 5** — Stephen Cole Kleene, matematicianul american care a definit în anii '50 „expresiile regulate”, ca limbaj pentru descrierea tiparelor recunoscute de automatele finite. Steluța din orice regex poartă și azi numele lui: „steaua lui Kleene”. Sursa: Konrad Jacobs, Erlangen (© MFO, Mathematisches Forschungsinstitut Oberwolfach), Wikimedia Commons, licență CC BY-SA 2.0 de.</span>

### 4.1 Primul tipar: extragerea unui ID de tranzacție

```python
import re

log_message = "2026-10-11 [INFO] Utilizatorul 741 a generat tranzacția TXN-984211 cu succes."

match = re.search(r"TXN-\d+", log_message)
if match:
    print(match.group(0))   # → TXN-984211
    print(match.span())     # → (56, 66)
```

- `r"..."` este un **raw string**: backslash-ul `\` nu mai este interpretat de Python, ci ajunge neschimbat la motorul de regex. Folosește **întotdeauna** raw strings pentru tipare.
- `\d` înseamnă „o cifră”, iar `+` înseamnă „una sau mai multe”.
- `re.search()` returnează un obiect `Match` sau `None` dacă tiparul nu apare. De aceea verificăm `if match:` înainte să citim rezultatul.

### 4.2 Vocabularul de bază

| Simbol | Înseamnă | Exemplu | Potrivește |
|---|---|---|---|
| `\d` | o cifră (0–9) | `\d{3}` | `503` |
| `\w` | literă, cifră sau `_` | `\w+` | `order_id` |
| `\s` | spațiu alb (spațiu, tab, `\n`) | `\s+` | spații multiple |
| `.` | orice caracter, cu excepția `\n` | `a.c` | `abc`, `a-c` |
| `[abc]`, `[A-Z]` | un caracter din set / interval | `[45]\d\d` | `404`, `503` |
| `[^...]` | un caracter care NU este în set | `[^\]]+` | tot până la `]` |
| `*`, `+`, `?` | 0 sau mai multe / 1 sau mai multe / 0 sau 1 | `colou?r` | `color`, `colour` |
| `{n}`, `{n,m}` | exact n / între n și m repetări | `\d{2,4}` | `12`, `2026` |
| `^`, `$` | începutul / sfârșitul textului | `^HTTP` | text care începe cu HTTP |
| `\b` | granița unui cuvânt | `\b404\b` | `404`, dar nu `14042` |
| `( )` | grup de captură | `(\d{3}) ms` | extrage doar numărul |
| `(?P<nume>...)` | grup cu nume | `(?P<status>\d{3})` | `m["status"]` |

Lista mai are un simbol important, pe care îl vei vedea des: **bara verticală**, care înseamnă „sau”. Tiparul `GET|POST|DELETE` potrivește oricare dintre cele trei metode HTTP. Îl folosim în exemplul de log de mai jos.

### 4.3 Funcțiile modulului `re`

```python
import re

print(re.match(r"\d{4}", "2026-10-11 [INFO]").group())   # → 2026   (doar de la ÎNCEPUT)
print(re.match(r"INFO", "2026-10-11 [INFO]"))             # → None
print(re.search(r"INFO", "2026-10-11 [INFO]").group())    # → INFO   (oriunde în text)
print(bool(re.fullmatch(r"\d{3}", "503")))                # → True   (TOT textul)
print(bool(re.fullmatch(r"\d{3}", "5034")))               # → False

print(re.findall(r"\b[45]\d{2}\b", "coduri: 200 404 503 201 418 5000"))   # → ['404', '503', '418']
print(re.split(r"\s*[,;]\s*", "smoke , regression;api ,ui"))              # → ['smoke', 'regression', 'api', 'ui']
print(re.sub(r"\d{4}-\d{4}-\d{4}-(\d{4})", r"****-****-****-\1", "card 4111-1111-1111-1234 ok"))
# → card ****-****-****-1234 ok
print(re.search(r"error", "Fatal ERROR here", re.IGNORECASE).group())     # → ERROR
```

- **`re.match`** caută doar la **începutul** textului; **`re.search`** caută **oriunde**; **`re.fullmatch`** cere ca **tot** textul să respecte tiparul. Pentru validări de format (e-mail, CNP, cod poștal) folosește aproape întotdeauna `fullmatch`.
- **`re.findall`** returnează toate potrivirile; **`re.sub`** le înlocuiește. `re.sub` este ideal pentru **mascarea datelor sensibile** în loguri și rapoarte.
- **`re.compile`** pregătește tiparul o singură dată, când îl folosești de multe ori (de exemplu, pe fiecare rând dintr-un log de 100.000 de rânduri).

### 4.4 Grupuri cu nume: parsarea unui rând de log

Un rând real de log are multe câmpuri. Grupurile cu nume transformă rândul direct într-un dicționar:

```python
import re

LOG_PATTERN = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}),\d{3} "
    r"(?P<level>[A-Z]+) \[(?P<service>[\w-]+)\] "
    r"HTTP (?P<status>\d{3}) (?P<method>GET|POST|PUT|PATCH|DELETE) (?P<path>\S+) "
    r"took (?P<ms>\d+)ms"
)

line = "2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms req_id=7f3a9c"
m = LOG_PATTERN.match(line)
print(m["level"], m["status"], m["path"], int(m["ms"]))   # → ERROR 503 /api/v1/orders 2350
print(m.groupdict()["service"])                            # → order-service
```

![Fig. 10 — Anatomia unui tipar regex pentru un rând de log](/images/sessions/python-for-testing/py_s1/fig10_regex_anatomy.png)
<span class="image-caption">**Fig. 10** — Anatomia unui tipar regex pentru un rând de log:</span>

- **Ancora `^`**: tiparul trebuie să se potrivească de la începutul rândului.
- **Grupurile cu nume** (`date`, `level`, `service`, `status`, `ms`): fiecare câmp devine o cheie din dicționar.
- **Alternativa `GET|POST|...`**: acceptă doar metodele HTTP valide. Un rând cu o metodă necunoscută nu se potrivește, iar asta este, în sine, o informație pentru tester.
- **`\S+` pentru path**: „orice în afară de spațiu”, ca să nu depindem de structura exactă a URL-ului.
- **Pentru tester**: scrie tiparul pe mai multe rânduri și testează-l pe rânduri reale, inclusiv pe rânduri **care nu ar trebui** să se potrivească.

### 4.5 Lacom vs. modest (greedy vs. lazy)

Cuantificatorii `*` și `+` sunt **lacomi**: încearcă să ia cât mai mult text posibil. Adaugă `?` după ei (`*?`, `+?`) și devin **modești**: iau cât mai puțin.

```python
import re

text = "[TAG: A] alt text [TAG: B]"
print(re.search(r"\[TAG: (.*)\]", text).group(1))    # → A] alt text [TAG: B
print(re.search(r"\[TAG: (.*?)\]", text).group(1))   # → A
print(re.findall(r"\[TAG: ([^\]]+)\]", text))        # → ['A', 'B']
```

![Fig. 11 — Lacom vs. modest: ce „înghite” fiecare tipar](/images/sessions/python-for-testing/py_s1/fig11_greedy_lazy.png)
<span class="image-caption">**Fig. 11** — Lacom vs. modest: ce „înghite” fiecare tipar:</span>

- **`.*` (lacom)**: pornește de la primul `[TAG: ` și merge până la **ultima** paranteză `]` din tot textul.
- **`.*?` (modest)**: se oprește la **prima** paranteză `]` întâlnită.
- **`[^\]]+` (set negat)**: „orice caracter care nu este `]`”. Este varianta cea mai explicită și, de obicei, cea mai rapidă.
- **Pentru tester**: când un regex extrage „prea mult”, aproape întotdeauna vinovatul este un `.*` lacom.

### 4.6 Validarea unui e-mail: realism, nu perfecțiune

Standardul oficial al adreselor de e-mail (RFC 5322) este atât de permisiv încât un regex „complet” are sute de caractere. În testare avem nevoie de ceva mai simplu: un tipar care respinge greșelile **evidente** și pe care îl putem citi.

```python
import re

EMAIL_PATTERN = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")

def is_valid_email(email: str) -> bool:
    return EMAIL_PATTERN.fullmatch(email) is not None

for email in ["ana.pop@qualiadept.eu", "qa+test@mail.co.uk", "ana@@x.ro",
              "fara-arond.ro", "a@b.c", "x@domeniu", ".x@y.ro"]:
    print(f"{email:<22} {is_valid_email(email)}")
# → ana.pop@qualiadept.eu  True
# → qa+test@mail.co.uk     True
# → ana@@x.ro              False
# → fara-arond.ro          False
# → a@b.c                  False
# → x@domeniu              False
# → .x@y.ro                True
```

Ultimul rând este important: `.x@y.ro` începe cu un punct, ceea ce standardul nu permite, dar tiparul nostru simplu îl acceptă. Nu e o greșeală de neiertat, ci o **limitare documentată**. Un tester bun știe exact ce verifică tiparul lui și ce nu.

### 4.7 Validarea unui CNP românesc

Codul Numeric Personal are 13 cifre cu o structură precisă și o **cifră de control** calculată cu un algoritm cunoscut. Este un exemplu perfect pentru combinația „regex pentru format + logică pentru reguli”.

![Fig. 12 — Structura unui CNP și calculul cifrei de control](/images/sessions/python-for-testing/py_s1/fig12_cnp_structure.png)
<span class="image-caption">**Fig. 12** — Structura unui CNP și calculul cifrei de control:</span>

- **S (1 cifră)**: sexul și secolul nașterii: 1/2 pentru 1900–1999, 3/4 pentru 1800–1899, 5/6 pentru 2000–2099; 7/8 pentru rezidenții străini, 9 pentru persoanele străine.
- **AA LL ZZ**: anul (ultimele două cifre), luna și ziua nașterii. Data trebuie să existe în calendar (29 februarie doar în anii bisecți).
- **JJ**: codul județului: 01–46 (40 = București, 41–46 = sectoarele 1–6), 51 = Călărași, 52 = Giurgiu. Codurile 47 și 48 (fostele sectoare 7 și 8) sunt istorice, iar codul 70 se folosește pentru unele categorii de rezidenți străini. Exemplul nostru le respinge, pentru simplitate.
- **NNN**: un număr de ordine.
- **C**: cifra de control. Fiecare dintre primele 12 cifre se înmulțește cu cifra corespunzătoare din constanta `279146358279`, produsele se adună, iar suma se împarte la 11. Restul este cifra de control; dacă restul este 10, cifra de control este 1.

```python
import re
from datetime import date

CONTROL_KEY = "279146358279"
CENTURY = {"1": 1900, "2": 1900, "3": 1800, "4": 1800, "5": 2000, "6": 2000}
VALID_COUNTIES = {f"{i:02d}" for i in range(1, 47)} | {"51", "52"}

def cnp_control_digit(first12: str) -> int:
    total = sum(int(digit) * int(key) for digit, key in zip(first12, CONTROL_KEY))
    rest = total % 11
    return 1 if rest == 10 else rest

def is_valid_cnp(cnp: str) -> bool:
    if not re.fullmatch(r"[1-9]\d{12}", cnp):
        return False
    s, yy, mm, dd, county = cnp[0], cnp[1:3], cnp[3:5], cnp[5:7], cnp[7:9]
    if s in CENTURY:
        try:
            date(CENTURY[s] + int(yy), int(mm), int(dd))
        except ValueError:
            return False
    if county not in VALID_COUNTIES:
        return False
    return int(cnp[12]) == cnp_control_digit(cnp[:12])

def make_test_cnp(s, yy, mm, dd, county, serial):
    """Generează un CNP FICTIV, valid structural, pentru datele de test."""
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

cnp = make_test_cnp(1, 90, 5, 15, "40", 123)
print(cnp, is_valid_cnp(cnp))                     # → 1900515401234 True
print(is_valid_cnp(cnp[:12] + "5"))               # → False   (cifră de control greșită)
print(is_valid_cnp(make_test_cnp(6, 5, 2, 29, "12", 11)))   # → False   (29.02.2005 nu există)
print(is_valid_cnp(make_test_cnp(5, 4, 2, 29, "52", 501)))  # → True    (2004 este bisect)
print(is_valid_cnp("123"))                        # → False
```

Pentru primul CNP, calculul arată așa: produsele cifrelor `1 9 0 0 5 1 5 4 0 1 2 3` cu `2 7 9 1 4 6 3 5 8 2 7 9` sunt `2 63 0 0 20 6 15 20 0 2 14 27`, suma lor este 169, iar 169 împărțit la 11 dă restul **4**. Cifra de control este 4, deci CNP-ul este valid structural.

> 💡 Știai că? CNP-urile din acest curs sunt **generate artificial** de funcția `make_test_cnp()`, nu aparțin unor persoane reale cunoscute. Un CNP este o dată cu caracter personal: în testare nu copia niciodată CNP-uri reale din producție în mediile de test, în tichete Jira sau în capturi de ecran. Generează-le.

#### 🕵️ Ochiul de Tester: un regex corect poate „ucide” un server

Regex-urile sunt puternice, dar au o capcană de performanță numită **catastrophic backtracking**. Un tipar aparent inofensiv, precum `\s+$` (spații albe la sfârșitul textului), are nevoie de un timp care crește **cu pătratul lungimii** atunci când textul conține multe spații urmate de alt caracter. Pe calculatorul nostru de test, 2.000 de spații s-au verificat în mai puțin de 20 de milisecunde, dar 20.000 de spații au durat aproximativ o secundă și jumătate. Metoda `rstrip()` face același lucru în microsecunde. În Capitolul Bonus vei vedea cum exact acest tipar a oprit Stack Overflow în 2016.

---

![Fig. 13 — Timpul de căutare pentru \s+$ crește cu pătratul lungimii textului](/images/sessions/python-for-testing/py_s1/fig13_backtracking.png)
<span class="image-caption">**Fig. 13** — Timpul de căutare pentru `\s+$` crește cu pătratul lungimii textului:</span>

- **Curba portocalie**: timpul măsurat pentru `re.search(r"\s+$", text)`, unde textul are N spații urmate de litera `x`.
- **Curba verde**: timpul pentru `text.rstrip()`, practic zero la această scară.
- **De ce**: motorul încearcă potrivirea pornind de la fiecare spațiu, merge până la capătul secvenței, constată că urmează un `x` și o ia de la capăt de la spațiul următor: N + (N-1) + ... + 1 încercări.
- **Pentru tester**: un câmp de formular care acceptă text liber este un loc bun pentru un test de performanță cu **date lungi și patologice** (zeci de mii de spații, caractere repetate).

---

#### 🧪 Exercițiu de reflexie

Ai primit cerința: „Codul unei comenzi are formatul `ORD-` urmat de anul cu 4 cifre, o cratimă și un număr de 6 cifre (de exemplu `ORD-2026-004521`).” Scrie tiparul cu `re.fullmatch()`. Apoi scrie **cinci** texte care ar trebui respinse și verifică că tiparul tău chiar le respinge: un an cu 3 cifre, un număr cu 7 cifre, litere mici (`ord-`), un spațiu la final, o cratimă lipsă. Ce faci cu anul `0000`? Este o întrebare pentru tester sau pentru Product Owner?

### ⚡ Mini-Lab Practic: Validare Email de Test cu Regex (`re.match`)

<PythonCompiler
  challenge-id="py-s1-q3"
  title="Mini-Lab: Validare Email de Test cu Regex"
  description="Verifică dacă un email generat pentru testare are format valid (ex: &quot;qa.user@qualiadept.eu&quot;) folosind modulul re."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Folosește bool(re.match(r'^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$', email.strip()))"
/>

---

## Capitolul 5: 📖 Povestea Aplicată: Când o Conversie de Tip Costă Milioane 💸

::: info 🧠 Perspectivă
Programatorii tind să presupună scenariul ideal: datele sunt întotdeauna valide, numerele nu depășesc limitele, iar formatele sunt respectate. În lumea reală, calitatea unui software se măsoară la contactul cu haosul. Cele două povești de mai jos nu sunt despre Python, ci despre exact conceptele din această sesiune: **o valoare care înseamnă altceva decât credem** și **o limită de format ignorată în tăcere**. În QA Manual le-am analizat din perspectiva tehnicilor de testare; aici le privim prin ochii unui automation engineer.
:::


### 5.1 Knight Capital: același flag, alt înțeles (2012)

Pe 1 august 2012, compania americană de tranzacționare Knight Capital a pus în producție un software nou de rutare a ordinelor. Codul nou **refolosea un flag** care, în versiunea veche, activa o funcționalitate scoasă din uz de ani de zile. Pe unul dintre cele opt servere, codul nou nu a fost instalat. Când flag-ul a fost activat, acel server a interpretat valoarea „în sensul vechi” și a pornit vechea logică, care trimitea ordine de cumpărare și vânzare în buclă.

În aproximativ 45 de minute, sistemul a executat milioane de tranzacții nedorite, iar pierderea a fost estimată la circa 440 de milioane de dolari. Compania a supraviețuit doar după o injecție urgentă de capital, iar în anul următor a fost preluată de un concurent.

**Lecția pentru automation:** o valoare (un flag, un cod de stare, un `"1"` sau `"true"`) nu are sens în sine, ci doar **în contextul** în care este interpretată. Un test automat de regresie care verifică, după fiecare deploy, că **toate** instanțele rulează aceeași versiune și că un flag produce efectul documentat ar fi semnalat problema înainte de deschiderea bursei.

### 5.2 Cazurile COVID pierdute într-un fișier Excel (Marea Britanie, 2020)

În toamna anului 2020, autoritățile sanitare britanice au descoperit că aproape **16.000** de rezultate pozitive nu fuseseră raportate la timp, iar persoanele de contact nu fuseseră anunțate. Laboratoarele trimiteau datele ca fișiere CSV, însă un pas automat al procesului le importa într-un fișier Excel în vechiul format `.xls`. Acest format acceptă cel mult **65.536 de rânduri** (2 la puterea 16). Rândurile care depășeau limita au fost **ignorate în tăcere**, fără nicio eroare.

**Lecția pentru automation:** un script de import care nu verifică la final că **numărul de înregistrări intrate este egal cu numărul de înregistrări ieșite** este o bombă cu ceas. Este exact tipul de aserțiune pe care îl vom scrie în Sesiunea 3, când vom citi fișiere CSV și JSON: `assert len(rows_out) == len(rows_in)`.

![Fig. 14 — Două defecte, același tipar: datele schimbă înțelesul sau dispar în tăcere](/images/sessions/python-for-testing/py_s1/fig14_two_stories.png)
<span class="image-caption">**Fig. 14** — Două defecte, același tipar: datele schimbă înțelesul sau dispar în tăcere:</span>

- **Stânga – Knight Capital**: aceeași valoare a unui flag, două interpretări (codul vechi și codul nou), pentru că un server nu a fost actualizat.
- **Dreapta – fișierul `.xls`**: datele de intrare depășesc limita formatului, iar surplusul dispare fără nicio eroare.
- **Jos – verificările care ar fi prins problemele**: compararea versiunilor după deploy, verificarea efectului unui flag și reconcilierea numărului de înregistrări (intrare = ieșire).
- **Pentru tester**: „nicio eroare” nu înseamnă „niciun defect”. Cele mai scumpe bug-uri sunt adesea cele **tăcute**.

#### 🕵️ Ochiul de Tester: testul de reconciliere

Ori de câte ori un sistem mută date dintr-un loc în altul (import, export, migrare, sincronizare), scrie trei aserțiuni: **numărul** de înregistrări este același, **suma de control** pe o coloană numerică este aceeași (de exemplu, totalul sumelor) și **un eșantion** de înregistrări, alese inclusiv de la începutul, mijlocul și **sfârșitul** fișierului, este identic. Bug-ul cu limita de rânduri se ascunde întotdeauna la sfârșit.

---

## Capitolul 6: 🤖 Cum Supraviețuim AI-ului? (AI vs. QA Automation) 🛡️

::: info 🧠 Perspectivă
Astăzi oricine poate deschide ChatGPT, Copilot sau Claude și poate scrie: „Scrie-mi un script Python care testează un formular de autentificare.” În câteva secunde primește un cod cu o sintaxă impecabilă, frumos indentat și comentat. Dacă AI-ul scrie cod atât de repede, de ce mai are nevoie o echipă de un automation engineer? Pentru că AI-ul produce **sintaxă**, dar nu înțelege **realitatea** aplicației tale și nu răspunde pentru ce intră în repository. Toate noțiunile din această sesiune (tipuri, `==` vs. `is`, `bool("False")`, `float`, regex lacom) sunt exact lucrurile pe care trebuie să le verifici în codul generat.
:::


### 6.1 Halucinația de aserțiune (capcana „false positive”)

Modelele de limbaj sunt antrenate să ofere răspunsuri plauzibile. Când generează teste, produc adesea **aserțiuni banale sau tautologice**, care trec indiferent de ce face aplicația:

```python
# Cod tipic generat neglijent:
# response = client.post("/api/login", json=payload)
# assert response.status_code is not None   # trece ÎNTOTDEAUNA, chiar dacă serverul a căzut
# assert "token" in response.text           # trece și pentru textul "token invalid"!

# Demonstrație, fără server: o funcție de reducere și două teste
def apply_discount(price, percent):
    return round(price * (1 - percent / 100), 2)

def broken_apply_discount(price, percent):        # „mutantul”: semnul a fost inversat
    return round(price * (1 + percent / 100), 2)

def weak_test(fn):
    result = fn(100, 20)
    assert result is not None and isinstance(result, float)

def strict_test(fn):
    assert fn(100, 20) == 80.0
    assert fn(149.99, 0) == 149.99

for fn in (apply_discount, broken_apply_discount):
    for test in (weak_test, strict_test):
        try:
            test(fn)
            verdict = "PASS"
        except AssertionError:
            verdict = "FAIL"
        print(f"{fn.__name__:<22} {test.__name__:<12} {verdict}")
# → apply_discount         weak_test    PASS
# → apply_discount         strict_test  PASS
# → broken_apply_discount  weak_test    PASS
# → broken_apply_discount  strict_test  FAIL
```

Testul slab **trece și pe codul stricat**. Asta e definiția unui test inutil: el nu protejează pe nimeni, dar creează o iluzie de siguranță.

### 6.2 Lipsa instinctului adversar

AI-ul a fost antrenat pe milioane de exemple convenționale, adică pe „happy path”: utilizatorul model, care introduce un e-mail corect și o parolă sigură. Un tester bun este plătit tocmai pentru că gândește ca un atacator și ca haosul:

- Ce se întâmplă dacă parola are 10.000 de caractere sau conține caractere chinezești și emoji?
- Ce se întâmplă dacă utilizatorul apasă de două ori pe „Plătește” la 5 milisecunde distanță?
- Ce se întâmplă dacă se pierde conexiunea la baza de date la jumătatea tranzacției?
- Ce se întâmplă dacă un câmp „opțional” lipsește complet din JSON, nu doar este gol?

### 6.3 Formula supraviețuirii: devino „AI Supervisor”

![Fig. 15 — Bucla de lucru cu AI: generează, auditează, provoacă, aprobă](/images/sessions/python-for-testing/py_s1/fig15_ai_supervisor.png)
<span class="image-caption">**Fig. 15** — Bucla de lucru cu AI: generează, auditează, provoacă, aprobă:</span>

- **Generează**: AI-ul este un asistent junior foarte rapid. Lasă-l să scrie schița.
- **Auditează aserțiunile**: fiecare aserțiune trebuie să fie **deterministă** și **strictă**: o valoare exactă, un tip exact, o toleranță explicită.
- **Provoacă testul (mutation testing)**: strică intenționat aplicația (sau o copie a funcției) și verifică dacă testul pică. Dacă nu pică, testul nu valorează nimic.
- **Aprobă**: doar codul pe care îl poți explica rând cu rând ajunge în repository.

#### 🕵️ Ochiul de Tester: regula de aur a codului asistat de AI

„Dacă nu poți explica fără ezitare fiecare rând de cod generat de AI, nu ai voie să-l incluzi în repository-ul de teste al echipei.” Un test automat pe care nu îl stăpânești până la ultimul caracter este mai periculos decât lipsa oricărui test, pentru că oferă întregii echipe o **siguranță falsă**.

---

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI să scrie o funcție Python care validează un CNP. Apoi auditează rezultatul folosind Capitolul 4: verifică dacă funcția calculează cifra de control, dacă respinge datele inexistente (31 aprilie, 29 februarie într-un an nebisect), dacă tratează restul 10 și dacă folosește `fullmatch` sau doar `match`. Scrie trei CNP-uri fictive, generate cu `make_test_cnp()`, care „păcălesc” funcția generată. Câte ai găsit?

## Capitolul 7: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Teoria devine competență doar prin exercițiu. Provocările de mai jos sunt construite pe situații reale din proiectele de automatizare: un preț în format românesc extras din coșul de cumpărături, un token dintr-un e-mail de activare, un log de server și validarea datelor unui formular de înregistrare. Fiecare provocare are un **cod de pornire** și un set de **teste de verificare**. Scrie soluția în compilatorul din browser și rulează testele. Dacă toate trec, ai terminat. Soluțiile complete sunt în Anexa de la finalul sesiunii, dar încearcă întâi singur.
:::


### 7.1 Provocarea 1: curățarea și validarea prețului din coș

**Scenariu:** un test Selenium a extras din coșul de cumpărături textul brut `" Preț Total: 2.450,50 RON \n"`. Prețul folosește formatul românesc: punctul separă miile, iar virgula marchează zecimalele.

**Cerință:** completează funcția `parse_cart_price(raw_text)` astfel încât să returneze valoarea numerică de tip `float` (`2450.5`). Dacă textul nu conține un preț, funcția aruncă `ValueError`.

```python
# Cod de pornire
import re

def parse_cart_price(raw_text: str) -> float:
    # 1. Înlocuiește spațiile non-breaking și elimină spațiile de la capete
    # 2. Găsește suma în format românesc (ex.: 2.450,50)
    # 3. Elimină punctele (separatorul de mii), transformă virgula în punct
    # 4. Returnează float; dacă nu găsești o sumă, aruncă ValueError
    pass
```

```python
# Teste de verificare – Provocarea 1
assert parse_cart_price(" Preț Total: 2.450,50 RON \n") == 2450.5
assert parse_cart_price("Preț Total: 99,90 RON") == 99.9
assert parse_cart_price("Preț Total:\u00a01.234.567,00\u00a0RON") == 1234567.0
try:
    parse_cart_price("Coșul este gol")
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** tiparul `(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})` găsește partea întreagă (cu sau fără puncte) și cele două zecimale. `(?:...)` este un grup care **nu** capturează.

### 7.2 Provocarea 2: extragerea token-ului de confirmare

**Scenariu:** la înregistrarea unui utilizator, serverul de test trimite un e-mail simulat:
`"Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."`

**Cerință:** scrie funcția `extract_auth_token(email_body)`, care returnează codul curat (`"894-321-AB"`) sau `None` dacă e-mailul nu conține niciun token.

```python
# Cod de pornire
import re

def extract_auth_token(email_body: str):
    # Caută tiparul [AUTH-TOKEN: ...] și returnează doar codul din interior
    pass
```

```python
# Teste de verificare – Provocarea 2
body = "Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."
assert extract_auth_token(body) == "894-321-AB"
assert extract_auth_token("[AUTH-TOKEN:   777-000-ZZ]") == "777-000-ZZ"
assert extract_auth_token("Bine ai venit! Nu ai nevoie de cod.") is None
assert extract_auth_token("[AUTH-TOKEN: 111-222-AA] și [AUTH-TOKEN: 333-444-BB]") == "111-222-AA"
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

### 7.3 Provocarea 3: parsarea unui log de server

**Scenariu:** după o rulare de teste de încărcare, primești un fragment din logul serviciului de comenzi. Echipa vrea un rezumat: câte cereri au fost, câte au primit erori de server (5xx), care a fost cea mai lentă cerere și câte rânduri nu respectă formatul.

```python
# Date de test pentru Provocarea 3
SERVER_LOG = """\
2026-10-11 14:03:21,118 INFO [order-service] HTTP 200 GET /api/v1/orders took 182ms req_id=a1
2026-10-11 14:03:22,904 INFO [order-service] HTTP 201 POST /api/v1/orders took 410ms req_id=a2
2026-10-11 14:03:25,377 WARN [order-service] HTTP 404 GET /api/v1/orders/999 took 35ms req_id=a3
2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms req_id=a4
### heartbeat ok ###
2026-10-11 14:03:29,006 INFO [order-service] HTTP 200 GET /api/v1/orders/12 took 97ms req_id=a5
2026-10-11 14:03:31,640 ERROR [order-service] HTTP 500 DELETE /api/v1/orders/12 took 1210ms req_id=a6
"""

# Cod de pornire
import re

def parse_log_line(line: str):
    # Returnează un dicționar cu cheile level, status (int), method, path, ms (int)
    # sau None dacă rândul nu respectă formatul
    pass

def summarize_log(text: str) -> dict:
    # Returnează {"requests": ..., "server_errors": ..., "slowest": {"path": ..., "ms": ...}, "invalid_lines": ...}
    pass
```

```python
# Teste de verificare – Provocarea 3
summary = summarize_log(SERVER_LOG)
assert summary["requests"] == 6
assert summary["server_errors"] == 2
assert summary["slowest"] == {"path": "/api/v1/orders", "ms": 2350}
assert summary["invalid_lines"] == 1
assert parse_log_line("### heartbeat ok ###") is None
assert parse_log_line(SERVER_LOG.splitlines()[0])["status"] == 200
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

### 7.4 Provocarea 4: validarea unui formular de înregistrare (e-mail și CNP)

**Scenariu:** formularul de înregistrare al unei aplicații HR cere adresa de e-mail și CNP-ul. Echipa de QA vrea o funcție care validează datele de test **înainte** ca ele să fie trimise spre aplicație, ca un test care pică să indice un defect al aplicației, nu date de test greșite.

**Cerință:** scrie `is_valid_email(email)` și `is_valid_cnp(cnp)`, conform regulilor din Capitolul 4 (inclusiv data calendaristică și cifra de control). Folosește `make_test_cnp()` pentru a genera date de test.

```python
# Cod de pornire
import re
from datetime import date

CONTROL_KEY = "279146358279"

def cnp_control_digit(first12: str) -> int:
    pass

def make_test_cnp(s, yy, mm, dd, county, serial):
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

def is_valid_email(email: str) -> bool:
    pass

def is_valid_cnp(cnp: str) -> bool:
    pass
```

```python
# Teste de verificare – Provocarea 4
assert is_valid_email("ana.pop@qualiadept.eu")
assert not is_valid_email("ana@@qualiadept.eu")
assert not is_valid_email("ana.pop@qualiadept")
valid = make_test_cnp(2, 1, 2, 28, "12", 7)
assert valid == "2010228120079" and is_valid_cnp(valid)
assert not is_valid_cnp(valid[:12] + "0")                    # cifră de control greșită
assert not is_valid_cnp(make_test_cnp(1, 85, 4, 31, "40", 1))  # 31 aprilie nu există
assert not is_valid_cnp(make_test_cnp(1, 85, 4, 30, "49", 1))  # județ inexistent
assert not is_valid_cnp("19005154012")                       # prea scurt
assert cnp_control_digit("190051540003") == 1                # restul 10 devine 1
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

#### 🕵️ Ochiul de Tester: testele de verificare sunt și ele cod

Uită-te din nou la testele de mai sus. Fiecare **acoperă o clasă de echivalență sau o valoare-limită** (QA Manual, Sesiunea 5): un caz valid, o cifră de control greșită, o dată inexistentă, un județ inexistent, un text prea scurt și cazul special al restului 10. Testele bune pentru o funcție de validare nu se scriu la întâmplare: se proiectează exact ca testele manuale, doar că rulează în milisecunde.

---

## Capitolul 8: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
În această sesiune am construit fundația pe care se sprijină tot restul cursului: fiecare test din pytest, fiecare cerere `requests` și fiecare interacțiune Selenium va manipula exact tipurile de date, textele și tiparele pe care le-am învățat azi. Înainte de a merge mai departe, să fixăm ideile principale.
:::


### 8.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| Python în QA | lizibil, ecosistem matur: pytest, requests, Selenium, Selene | a judeca un limbaj doar după viteza de execuție |
| Execuția | cod sursă → bytecode → PVM; erorile de tip apar la rulare | a crede că „a pornit” înseamnă „e corect” |
| Variabile | nume (etichete) legate de obiecte | a modifica o listă comună prin al doilea nume |
| `==` vs. `is` | valoare vs. identitate; `is` doar cu `None` | `x is 200` care „merge” din întâmplare |
| Tipizare | dinamică, dar puternică | `"200" == 200` este `False` |
| Truthy / falsy | gol și zero sunt falsy | `bool("False")` este `True` |
| `float` | aproximare binară IEEE 754 | `==` pe prețuri; `round(2.5)` este `2` |
| Strings | imutabile; metodele returnează text nou | `label.strip()` fără atribuire |
| f-strings | `{valoare:format}`, `{x=}` pentru depanare | format englezesc vs. format românesc |
| Unicode | `len()` numără caractere, nu octeți | Ș/Ț cu sedilă, `\u00a0`, NFC vs. NFD |
| Regex | `fullmatch` pentru validare, grupuri cu nume | `.*` lacom, backtracking catastrofal |
| AI | asistent, nu autoritate | aserțiuni care trec și pe cod stricat |

### 8.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 7 în compilatorul din browser, fără să te uiți la soluții. Notează cât timp ți-a luat fiecare.
2. **Extinde Provocarea 3**: adaugă în rezumat procentul de cereri reușite (2xx), formatat cu un f-string cu o zecimală (de exemplu `Rata de succes: 50.0%`).
3. **Un test „mutant”**: alege una dintre soluțiile tale și strică-o intenționat (de exemplu, schimbă `>` în `>=` sau o cifră din `CONTROL_KEY`). Rulează testele. Dacă niciun test nu pică, adaugă unul care să prindă mutația.
4. **Un audit AI**: cere unui asistent AI o funcție care curăță prețurile în format românesc. Rulează pe ea testele din Provocarea 1 și notează ce a greșit.
5. **Pregătire pentru Sesiunea 2**: gândește-te cum ai stoca *mai multe* rânduri de log parsate, ca să poți filtra doar erorile sau să grupezi cererile după endpoint. Răspunsul ține de liste și dicționare, subiectul sesiunii următoare.

> 💡 Știai că? Codul complet al acestei sesiuni (toate exemplele, codul de pornire al provocărilor, soluțiile și testele automate) se află în arhiva `QA_Python_Sesiunea_1_Cod_Sursa.zip`. Testele din `tests/test_s1.py` rulează cu `pytest -q`, comanda pe care o vom învăța în detaliu în Sesiunea 5.

## Capitolul Bonus: Trei Bug-uri Ascunse în Text, Numere și Tipare 🕰️

::: info 🧠 Perspectivă
Fiecare concept din această sesiune are, undeva în istorie, un incident care l-a făcut celebru. Un regex de o linie a oprit unul dintre cele mai vizitate site-uri ale programatorilor. O rotunjire „inofensivă” a înjumătățit un indice bursier. Un șir de caractere a repornit milioane de telefoane. Niciunul dintre aceste defecte nu a fost spectaculos în cod; toate au fost spectaculoase în efecte. Exact asta înseamnă să fii tester: să vezi efectul înainte să se întâmple.
:::


### B.1 Regex-ul care a oprit Stack Overflow (20 iulie 2016)

Stack Overflow, site-ul pe care aproape orice programator l-a folosit măcar o dată, a fost indisponibil timp de aproximativ **34 de minute**. Cauza nu a fost un atac sau o pană de hardware, ci o postare care conținea un comentariu cu circa **20.000 de spații albe consecutive**.

Pentru a afișa textul postărilor, site-ul elimina spațiile de la începutul și sfârșitul liniilor cu o expresie regulată de tipul `\s+$`. Pe acel text, motorul de regex a făcut, conform analizei publicate de echipă, aproape **200 de milioane** de verificări, exact mecanismul din Fig. 13. Postarea apărea pe pagina principală, iar pagina principală era folosită de load balancer pentru a verifica dacă serverele „sunt sănătoase”. Serverele au răspuns prea încet, load balancer-ul le-a scos pe rând din rotație și site-ul a căzut.

Soluția finală a fost înlocuirea regex-ului cu o funcție simplă de eliminare a spațiilor, de felul lui `rstrip()`.

**Lecția pentru tester:** testele de performanță nu înseamnă doar „mulți utilizatori”. Un singur utilizator cu un **input patologic** (foarte lung, repetitiv, cu caractere speciale) poate fi la fel de periculos. Include în setul de date de test texte de zeci de mii de caractere pentru orice câmp de text liber.

### B.2 Indicele bursei din Vancouver care se „topea” singur (1982–1983)

În ianuarie 1982, Bursa din Vancouver a lansat un indice nou, cu valoarea de pornire **1.000,000** de puncte. Indicele era recalculat de mii de ori pe zi, la fiecare schimbare de preț, iar după fiecare recalculare rezultatul era **trunchiat** (nu rotunjit) la trei zecimale.

Fiecare trunchiere pierdea o fracțiune minusculă, de cel mult o miime de punct. Înmulțită însă cu mii de recalculări pe zi, timp de aproape doi ani, eroarea a devenit uriașă. În noiembrie 1983, indicele ajunsese în jurul valorii de **524** de puncte, deși piața crescuse între timp. După recalcularea corectă, valoarea „adevărată” a trecut de **1.000** de puncte (sursele indică aproximativ 1.098).

**Lecția pentru tester:** o operație de rotunjire sau trunchiere nu se testează o singură dată, ci **în cumul**. Pentru orice valoare calculată repetat (dobânzi, solduri, puncte de fidelitate, timpi agregați), scrie un test care rulează calculul de mii de ori și compară rezultatul cu o referință calculată exact, de exemplu cu `Decimal`.

```python
from decimal import Decimal
import math

index_float = 1000.0
index_exact = Decimal("1000")
for _ in range(10_000):
    change = 1.0001                                       # o mică creștere la fiecare pas
    index_float = math.floor(index_float * change * 1000) / 1000   # trunchiere la 3 zecimale
    index_exact = index_exact * Decimal("1.0001")

print(round(index_float, 3), round(float(index_exact), 3))   # → 2709.573 2718.146
```

În doar 10.000 de pași, diferența este deja vizibilă; la Vancouver, pașii au fost de ordinul milioanelor, iar o parte din schimbări au fost scăderi, care accentuau efectul.

![Foto 6 — Clădirea fostei Burse din Vancouver (Vancouver Stock Exchange)](/images/sessions/python-for-testing/photos/py_s1_vse.jpg)
<span class="image-caption">**Foto 6** — Clădirea fostei Burse din Vancouver (Vancouver Stock Exchange). Indicele bursei a pierdut aproape jumătate din valoare fără ca piața să scadă, doar din cauza unei trunchieri repetate la trei zecimale. Sursa: mafue, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### B.3 „Effective Power”: mesajul care repornea iPhone-urile (mai 2015)

În mai 2015, utilizatorii de iPhone au descoperit că un anumit mesaj text, care conținea cuvintele în engleză „effective power” urmate de o secvență de caractere arabe și de alte scrieri complexe, făcea ca telefonul care îl primea să se **repornească**. Nu era nevoie ca destinatarul să deschidă mesajul: era suficient ca notificarea să apară pe ecran.

Analizele publicate atunci au arătat că problema apărea când sistemul încerca să **scurteze** textul pentru afișarea în notificare, iar punctul de tăiere cădea în mijlocul unei secvențe de caractere care, în scrierea arabă, trebuie desenate împreună. Componenta de desenare a textului cădea, iar interfața telefonului se repornea. Apple a publicat o soluție temporară și a corectat definitiv problema într-o actualizare de sistem de la sfârșitul lunii iunie 2015.

**Lecția pentru tester:** `len()`, slicing-ul și „tăierea” unui text la N caractere par operații banale, dar Unicode are caractere compuse, semne combinate și scrieri de la dreapta la stânga. Orice funcție care **scurtează** text (notificări, previzualizări, câmpuri cu limită de lungime) trebuie testată cu diacritice, emoji, arabă, ebraică și caractere combinate, nu doar cu `"abc"`.

```python
import unicodedata

text = "Notificare: Ștefan a trimis 👍🏽"
print(len(text))                         # → 30
print(text[:29])                         # → Notificare: Ștefan a trimis 👍
print(unicodedata.name(text[-1]))        # → EMOJI MODIFIER FITZPATRICK TYPE-4
```

Tăierea textului la 29 de caractere a separat emoji-ul „👍” de modificatorul lui de culoare. Python nu a căzut, dar rezultatul este altul decât ce a vrut utilizatorul să trimită. Într-un sistem mai fragil, exact acest tip de tăiere poate produce un crash.

![Foto 7 — Un iPhone 6, unul dintre modelele afectate de bug-ul „Effective Power” din 2015](/images/sessions/python-for-testing/photos/py_s1_iphone6.jpg)
<span class="image-caption">**Foto 7** — Un iPhone 6, unul dintre modelele care puteau fi repornite de bug-ul „Effective Power” din 2015 doar prin primirea unui mesaj. Sursa: Beamish4, Wikimedia Commons, licență CC BY-SA 4.0.</span>



::: tip 💡 Analogia QualiAdept: „Robinetul care picură”
O picătură pe secundă dintr-un robinet stricat pare nesemnificativă. După un an însă, înseamnă mii de litri de apă. Trunchierea de la Vancouver, regex-ul de la Stack Overflow și tăierea textului de pe iPhone sunt exact astfel de picături: un efect minuscul pentru un singur caz, devastator când cazul se repetă de milioane de ori sau când primește input-ul „potrivit”. Testerul este instalatorul care ascultă robinetul **înainte** de factura la apă.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte, nu singura. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările: uneori o variantă mai scurtă este și mai fragilă, iar alteori o variantă mai lungă tratează cazuri la care nu te-ai gândit.
:::


### A.1 Soluția Provocării 1

```python
import re

PRICE_RO = re.compile(r"(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})")

def parse_cart_price(raw_text: str) -> float:
    text = raw_text.replace("\u00a0", " ").strip()
    match = PRICE_RO.search(text)
    if match is None:
        raise ValueError(f"Nu am găsit un preț în textul {raw_text!r}")
    integer_part = match.group(1).replace(".", "")
    return float(f"{integer_part}.{match.group(2)}")

print(parse_cart_price(" Preț Total: 2.450,50 RON \n"))   # → 2450.5
```

### A.2 Soluția Provocării 2

```python
import re

TOKEN_PATTERN = re.compile(r"\[AUTH-TOKEN:\s*([A-Z0-9-]+)\]")

def extract_auth_token(email_body: str):
    match = TOKEN_PATTERN.search(email_body)
    return match.group(1) if match else None

print(extract_auth_token("Codul: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."))   # → 894-321-AB
```

### A.3 Soluția Provocării 3

```python
import re

LOG_PATTERN = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}),\d{3} "
    r"(?P<level>[A-Z]+) \[(?P<service>[\w-]+)\] "
    r"HTTP (?P<status>\d{3}) (?P<method>GET|POST|PUT|PATCH|DELETE) (?P<path>\S+) "
    r"took (?P<ms>\d+)ms"
)

def parse_log_line(line: str):
    match = LOG_PATTERN.match(line.strip())
    if match is None:
        return None
    return {
        "level": match["level"],
        "status": int(match["status"]),
        "method": match["method"],
        "path": match["path"],
        "ms": int(match["ms"]),
    }

def summarize_log(text: str) -> dict:
    requests_count = server_errors = invalid_lines = 0
    slowest = None
    for line in text.splitlines():
        if not line.strip():
            continue
        entry = parse_log_line(line)
        if entry is None:
            invalid_lines += 1
            continue
        requests_count += 1
        if entry["status"] >= 500:
            server_errors += 1
        if slowest is None or entry["ms"] > slowest["ms"]:
            slowest = {"path": entry["path"], "ms": entry["ms"]}
    return {"requests": requests_count, "server_errors": server_errors,
            "slowest": slowest, "invalid_lines": invalid_lines}

print(summarize_log("2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms"))
# → {'requests': 1, 'server_errors': 1, 'slowest': {'path': '/api/v1/orders', 'ms': 2350}, 'invalid_lines': 0}
```

### A.4 Soluția Provocării 4

```python
import re
from datetime import date

CONTROL_KEY = "279146358279"
CENTURY = {"1": 1900, "2": 1900, "3": 1800, "4": 1800, "5": 2000, "6": 2000}
VALID_COUNTIES = {f"{i:02d}" for i in range(1, 47)} | {"51", "52"}
EMAIL_PATTERN = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")

def cnp_control_digit(first12: str) -> int:
    total = sum(int(digit) * int(key) for digit, key in zip(first12, CONTROL_KEY))
    rest = total % 11
    return 1 if rest == 10 else rest

def make_test_cnp(s, yy, mm, dd, county, serial):
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

def is_valid_email(email: str) -> bool:
    return EMAIL_PATTERN.fullmatch(email) is not None

def is_valid_cnp(cnp: str) -> bool:
    if not re.fullmatch(r"[1-9]\d{12}", cnp):
        return False
    s, yy, mm, dd, county = cnp[0], cnp[1:3], cnp[3:5], cnp[5:7], cnp[7:9]
    if s in CENTURY:
        try:
            date(CENTURY[s] + int(yy), int(mm), int(dd))
        except ValueError:
            return False
    if county not in VALID_COUNTIES:
        return False
    return int(cnp[12]) == cnp_control_digit(cnp[:12])

print(make_test_cnp(2, 1, 2, 28, "12", 7), is_valid_cnp("2010228120079"))   # → 2010228120079 True
```

> 💡 Știai că? Toate soluțiile de mai sus, împreună cu testele de verificare din Capitolul 7, se află în arhiva cu codul sursă, în folderele `solutions/` și `tests/`. Comanda `pytest -q` le rulează pe toate în mai puțin de o secundă.

---

<script setup>
const challenge1Initial = `def parse_cart_price(raw_text: str) -> float:
    # TODO: 1. Curăță spațiile cu strip()
    # TODO: 2. Elimină prefixul "Preț Total: " și sufixul " RON"
    # TODO: 3. Înlocuiește separatorul de mii "." și schimbă virgula "," în punct "."
    # TODO: 4. Convertește și returnează ca float
    pass

# Rulare de verificare:
test_sample = "  Preț Total: 2.450,50 RON \\n"
print("Rezultatul funcției tale:", parse_cart_price(test_sample))
`

const challenge1TestCases = [
  {
    name: "Preț cu mii și zecimale",
    call: "parse_cart_price('  Preț Total: 2.450,50 RON \\n')",
    expected: 2450.50
  },
  {
    name: "Preț simplu fără mii",
    call: "parse_cart_price('Preț Total: 99,99 RON')",
    expected: 99.99
  },
  {
    name: "Sumă mare rotunjită",
    call: "parse_cart_price('   Preț Total: 10.000,00 RON  ')",
    expected: 10000.0
  }
]

const challenge1Solution = `def parse_cart_price(raw_text: str) -> float:
    cleaned = raw_text.strip().replace("Preț Total: ", "").replace(" RON", "")
    normalized = cleaned.replace(".", "").replace(",", ".")
    return float(normalized)
`

const challenge2Initial = `import re

def extract_auth_token(email_body: str) -> str:
    # TODO: Folosește re.search() pentru a găsi pattern-ul [AUTH-TOKEN: ...]
    # TODO: Extrage și returnează doar codul din interior
    pass

sample_email = "Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."
print("Token extras:", extract_auth_token(sample_email))
`

const challenge2TestCases = [
  {
    name: "Extragere token standard",
    call: "extract_auth_token('Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute.')",
    expected: "894-321-AB"
  },
  {
    name: "Token cu spații suplimentare",
    call: "extract_auth_token('Codul tău de autentificare este [AUTH-TOKEN:  XYZ-999-QA  ]. Nu îl împărtăși.')",
    expected: "XYZ-999-QA"
  },
  {
    name: "Mesaj fără token (caz negativ)",
    call: "extract_auth_token('Mesaj de confirmare fără niciun token atașat.')",
    expected: ""
  }
]

const challenge2Solution = `import re

def extract_auth_token(email_body: str) -> str:
    match = re.search(r"\\[AUTH-TOKEN:\\s*([^\\]]+)\\]", email_body)
    if match:
        return match.group(1).strip()
    return ""
`

const quick1Initial = `def is_within_budget(price_str: str, max_budget: float) -> bool:
    # TODO: Convertește price_str la float și compară cu max_budget (<=)
    pass

print(is_within_budget("199.90", 200.0))
`
const quick1TestCases = [
  {
    "name": "Preț sub buget",
    "call": "is_within_budget('199.90', 200.0)",
    "expected": true
  },
  {
    "name": "Preț egal cu bugetul (valoare limită BVA)",
    "call": "is_within_budget(' 200.00 ', 200.0)",
    "expected": true
  },
  {
    "name": "Preț peste buget",
    "call": "is_within_budget('200.01', 200.0)",
    "expected": false
  }
]
const quick1Solution = `def is_within_budget(price_str: str, max_budget: float) -> bool:
    return float(price_str.strip()) <= max_budget
`

const quick2Initial = `def format_bug_tag(env: str, ticket_id: int) -> str:
    # TODO: Returnează formatul "[ENV] #QA-ticket_id" cu env în MAJUSCULE
    pass

print(format_bug_tag("staging", 1042))
`
const quick2TestCases = [
  {
    "name": "Mediu staging standard",
    "call": "format_bug_tag('staging', 1042)",
    "expected": "[STAGING] #QA-1042"
  },
  {
    "name": "Mediu cu spații și litere mixte",
    "call": "format_bug_tag('  Prod ', 7)",
    "expected": "[PROD] #QA-7"
  }
]
const quick2Solution = `def format_bug_tag(env: str, ticket_id: int) -> str:
    return f"[{env.strip().upper()}] #QA-{ticket_id}"
`

const quick3Initial = `import re

def is_valid_qa_email(email: str) -> bool:
    # TODO: Validează formatul de email cu re.match și returnează True/False
    pass

print(is_valid_qa_email("qa.tester@qualiadept.eu"))
`
const quick3TestCases = [
  {
    "name": "Email valid cu punct",
    "call": "is_valid_qa_email('qa.tester@qualiadept.eu')",
    "expected": true
  },
  {
    "name": "Email invalid fără domeniu",
    "call": "is_valid_qa_email('qa.tester@')",
    "expected": false
  },
  {
    "name": "Email invalid fără @",
    "call": "is_valid_qa_email('invalid.email.ro')",
    "expected": false
  }
]
const quick3Solution = `import re

def is_valid_qa_email(email: str) -> bool:
    return bool(re.match(r'^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$', email.strip()))
`
</script>

## Capitolul 6: 💻 Provocări Practice de Cod (Compiler Challenges)

Poți scrie, rula și verifica soluția **direct în browser** folosind compilatorul interactiv de mai jos. Codul tău și starea de finalizare se salvează automat.

### Provocarea 1: Curățarea și Validarea Prețului din Coș
**Scenariu:** Un test Selenium a extras din coșul de cumpărături textul brut `"  Preț Total: 2.450,50 RON \n"`.  
**Cerință:** Completează funcția Python `parse_cart_price(raw_text)` pentru a returna valoarea numerică de tip `float` (`2450.50`).

<PythonCompiler
  challenge-id="py-s1-c1"
  title="Provocarea 1: Curățarea și Validarea Prețului din Coș"
  description="Scrie logica pentru curățarea textului extras din DOM și conversia lui la tip float pentru asertări automate."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Folosește .strip(), elimină prefixul și sufixul, apoi elimină punctele '.' și înlocuiește virgula ',' cu punct '.' înainte de float()."
/>

---

### Provocarea 2: Extragerea Token-ului de Confirmare
**Scenariu:** La înregistrarea unui utilizator, serverul trimite un email simulat cu conținutul:  
`"Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."`  
**Cerință:** Scrie o funcție `extract_auth_token(email_body)` care returnează codul curat (`"894-321-AB"`).

<PythonCompiler
  challenge-id="py-s1-c2"
  title="Provocarea 2: Extragerea Token-ului de Confirmare"
  description="Folosește modulul re pentru a extrage token-ul din interiorul marcajului [AUTH-TOKEN: ...]."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește re.search cu un grup de captură: r'\\[AUTH-TOKEN:\\s*([^\\]]+)\\]' și apelează .strip() pe grupul extras."
/>
