# Sesiunea 5: Pytest Fundamentals & Aserțiuni Native

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-5-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce pytest a devenit standardul de facto pentru testarea în Python și prin ce diferă de modulul standard `unittest`;
- instalezi pytest într-un mediu virtual și organizezi un proiect de testare cu `src/`, `tests/` și un fișier de configurare `pytest.ini`;
- aplici convențiile de numire prin care pytest **descoperă** singur testele (fișiere, funcții, clase) și să eviți testele care nu rulează niciodată;
- scrii aserțiuni native cu `assert` și să citești rapoartele de eșec produse de pytest, rând cu rând;
- verifici excepțiile cu `pytest.raises` și numerele zecimale cu `pytest.approx`, fără capcanele din Sesiunea 1;
- rulezi testele din linia de comandă și să alegi exact ce rulezi, cu `-v`, `-q`, `-s`, `-k`, `-m`, `-x`, `--lf` și `--co`;
- etichetezi testele cu marcaje (`smoke`, `regression`, `skip`, `skipif`, `xfail`) și să le înregistrezi corect;
- recunoști testele generate de AI care **nu pot pica** și să le repari;
- rezolvi patru provocări practice pe o componentă reală de calcul al prețurilor cu reduceri.
:::

> 💡 Știai că? Toate exemplele de cod Python din această sesiune au fost rulate și verificate înainte de a fi incluse în curs. Rezultatele din comentarii (`# → ...`) sunt exact cele afișate de Python. Ieșirile de consolă `pytest` din blocurile marcate cu `$ pytest ...` au fost obținute din rulări ale acelorași teste; câteva detalii ale antetului (versiunile, calea proiectului, timpul de rulare) diferă, firesc, de la un calculator la altul. Din această sesiune lucrăm **local**, în editorul tău și în terminal: compilatorul din browser rămâne util pentru exemplele scurte.

---

## Capitolul 1: De ce pytest? 🧪

::: info 🧠 Perspectivă
În Sesiunea 4 am scris primele teste peste Page Objects și le-am rulat „de mână”: o buclă `for`, un apel pentru fiecare funcție și câte un `print("PASSED")`. Funcționează pentru trei teste. Pentru trei sute nu mai funcționează: cineva trebuie să găsească toate funcțiile de test, să le ruleze pe fiecare izolat, să prindă eșecurile fără ca primul să le oprească pe celelalte, să explice **de ce** a picat fiecare și să permită rularea doar a unei părți. În QA Manual (Sesiunea 4) am văzut cum un instrument de test management, ca TestRail sau Zephyr, organizează cazurile de test manuale. Un *test runner* face același lucru pentru testele automate, iar în lumea Python acesta este, aproape întotdeauna, pytest.
:::


### 1.1 Ce îi lipsește rulării „de mână”

![Fig. 1 — Rularea manuală din Sesiunea 4 vs. pytest](/images/sessions/python-for-testing/py_s5/fig01_manual_vs_pytest.png)
<span class="image-caption">**Fig. 1** — Rularea manuală din Sesiunea 4 vs. pytest:</span>

- **Stânga (rularea manuală)**: tu alegi lista de teste, tu le apelezi, tu scrii mesajele. Dacă uiți să adaugi un test nou în listă, el nu rulează niciodată, iar nimeni nu observă.
- **Dreapta (pytest)**: pytest **descoperă** singur testele după nume, le rulează izolat, adună rezultatele și produce un raport cu motivul fiecărui eșec.
- **Selecția**: cu pytest poți rula doar testele care conțin un cuvânt în nume (`-k`), doar pe cele etichetate „smoke” (`-m`) sau doar pe cele picate data trecută (`--lf`).
- **Pentru tester**: un runner nu doar „execută” teste. Este infrastructura care face suita **de încredere**: un test uitat sau un eșec înghițit este, pentru calitate, la fel de grav ca un bug în aplicație.

### 1.2 Componenta pe care o testăm: calculul prețurilor cu reduceri

În toată sesiunea vom testa un modul real din proiectul de portofoliu, `src/qa_utils/pricing.py`. Are trei funcții: o reducere procentuală, totalul unei comenzi cu cupon și TVA, și formatarea unui preț în stil românesc. Ultima are, intenționat, un bug cunoscut, pe care îl vom folosi în capitolul despre marcaje.

```python
"""Calculul prețurilor cu reduceri – componenta testată în Sesiunea 5 (src/qa_utils/pricing.py)."""

VAT_RATE = 0.21                       # cota standard de TVA din România, din 1 august 2025
COUPONS = {"QA10": 10, "QA20": 20}    # cod -> procent de reducere


def apply_discount(price: float, percent: float) -> float:
    """Prețul după o reducere procentuală, rotunjit la 2 zecimale."""
    if price < 0:
        raise ValueError(f"Prețul nu poate fi negativ: {price}")
    if not 0 <= percent <= 100:
        raise ValueError(f"Procentul trebuie să fie între 0 și 100, nu {percent}")
    return round(price * (100 - percent) / 100, 2)


def order_total(items: list, coupon: str | None = None, vat_rate: float = VAT_RATE) -> float:
    """Totalul comenzii: subtotal, minus cupon, plus TVA, rotunjit la 2 zecimale."""
    subtotal = 0.0
    for price, quantity in items:
        if not isinstance(quantity, int) or quantity < 1:
            raise ValueError(f"Cantitate invalidă: {quantity!r}")
        subtotal += price * quantity
    if coupon is not None:
        code = coupon.strip().upper()
        if code not in COUPONS:
            raise ValueError(f"Cupon invalid: {coupon}")
        subtotal = subtotal * (100 - COUPONS[code]) / 100
    return round(subtotal * (1 + vat_rate), 2)


def format_price_ro(value: float) -> str:
    """Prețul în format românesc, de exemplu 1.234,50 lei (are un bug cunoscut: BUG-217)."""
    return f"{value:.2f}".replace(".", ",") + " lei"
```

```python
# (continuare) – folosește funcțiile din pricing.py de mai sus
print(apply_discount(200.0, 10))                         # → 180.0
print(order_total([(100.0, 2)], coupon="qa10"))          # → 217.8
print(order_total([(19.99, 3)]))                         # → 72.56
print(format_price_ro(1234.5))                           # → 1234,50 lei
```

Ultimul rezultat ar trebui să fie `1.234,50 lei`: lipsește separatorul de mii. Este exact genul de bug pe care un tester îl raportează în Jira (să-i spunem `BUG-217`) și pe care, până la reparare, vrem să-l urmărim fără să ne „înroșească” toată suita. Vom vedea cum în capitolul 5.

> 💡 Știai că? Cota standard de TVA din România a crescut de la 19% la 21% începând cu 1 august 2025 (Legea nr. 141/2025). Pentru un tester, o astfel de modificare legislativă este un scenariu clasic de regresie: toate testele care aveau „19%” scris direct în valoarea așteptată devin greșite peste noapte. De aceea modulul nostru ține cota într-o singură constantă, `VAT_RATE`.

### 1.3 Familia xUnit și modulul standard unittest

Python vine, din fabrică, cu un framework de testare: modulul `unittest`. El aparține familiei **xUnit**, inspirată de SUnit, framework-ul scris de Kent Beck pentru Smalltalk, și de JUnit, varianta pentru Java scrisă de Kent Beck și Erich Gamma în 1997. În stilul xUnit, testele sunt **metode** ale unei clase care moștenește `TestCase`, iar verificările se fac prin metode speciale (`assertEqual`, `assertRaises`, `assertAlmostEqual`):

```python
# (continuare) – folosește funcțiile din pricing.py
import io
import unittest


class TestApplyDiscount(unittest.TestCase):
    def test_reducere_10_la_suta(self):
        self.assertEqual(apply_discount(200.0, 10), 180.0)

    def test_pret_negativ(self):
        with self.assertRaises(ValueError):
            apply_discount(-1.0, 10)

    def test_total_cu_cupon(self):
        self.assertAlmostEqual(order_total([(100.0, 2)], coupon="qa10"), 217.8, places=2)


suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestApplyDiscount)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(result.testsRun, "teste rulate, reușită:", result.wasSuccessful())   # → 3 teste rulate, reușită: True
```

Codul funcționează și este perfect valabil. Observă însă cât de mult „schelet” cere: o clasă, moștenirea din `TestCase`, `self` peste tot și câte o metodă diferită pentru fiecare tip de verificare (`assertEqual`, `assertRaises`, `assertAlmostEqual` și încă vreo treizeci).

### 1.4 Aceleași teste, în stilul pytest

În pytest, un test este o simplă **funcție** al cărei nume începe cu `test`, iar verificarea se face cu instrucțiunea `assert` a limbajului:

```python
# (continuare) – folosește funcțiile din pricing.py
import pytest


def test_reducere_10_la_suta():
    assert apply_discount(200.0, 10) == 180.0


def test_pret_negativ():
    with pytest.raises(ValueError):
        apply_discount(-1.0, 10)


def test_total_cu_cupon():
    assert order_total([(100.0, 2)], coupon="qa10") == pytest.approx(217.8)
```

![Fig. 2 — Același test în unittest și în pytest](/images/sessions/python-for-testing/py_s5/fig02_unittest_vs_pytest.png)
<span class="image-caption">**Fig. 2** — Același test în `unittest` și în pytest:</span>

- **Stânga (`unittest`)**: clasă obligatorie, moștenire din `TestCase`, metode de aserțiune specializate. Stilul vine din Java și din Smalltalk.
- **Dreapta (pytest)**: o funcție și un `assert`. Testul se citește ca o propoziție: „reducerea de 10% din 200 este 180”.
- **Raportul de eșec**: `unittest` îți spune ce a comparat `assertEqual`; pytest îți arată **toate** valorile intermediare din expresia `assert`, inclusiv rezultatul apelului de funcție.
- **Compatibilitate**: pytest rulează fără probleme și testele scrise cu `unittest`. Poți migra o suită veche treptat, fișier cu fișier.

| Criteriu | `unittest` | pytest |
|---|---|---|
| Instalare | inclus în Python | `pip install pytest` |
| Forma unui test | metodă într-o clasă `TestCase` | funcție simplă (sau metodă într-o clasă `Test…`) |
| Aserțiuni | `self.assertEqual`, `self.assertTrue` etc. | `assert` obișnuit, cu raport detaliat |
| Excepții | `self.assertRaises(...)` | `pytest.raises(..., match=...)` |
| Numere zecimale | `assertAlmostEqual(places=...)` | `pytest.approx(...)` |
| Pregătirea datelor | `setUp` / `tearDown` | *fixtures* (Sesiunea 6) |
| Teste cu date multiple | `subTest` | `@pytest.mark.parametrize` (Sesiunea 6) |
| Selecție și etichete | limitată | `-k`, `-m`, marcaje proprii |
| Extensii | puține | sute de plugin-uri (rapoarte HTML, Allure, rulare paralelă) |

### 1.5 Pe scurt, istoria

![Fig. 3 — Familia xUnit și drumul până la pytest](/images/sessions/python-for-testing/py_s5/fig03_xunit_timeline.png)
<span class="image-caption">**Fig. 3** — Familia xUnit și drumul până la pytest:</span>

- **SUnit (anii 1990)**: Kent Beck formalizează, în Smalltalk, ideea de test automat scris de programator, cu clase de test și aserțiuni.
- **JUnit (1997)**: Kent Beck și Erich Gamma portează ideea în Java. JUnit devine modelul pentru zeci de framework-uri „xUnit”.
- **PyUnit / `unittest` (2001)**: varianta Python, scrisă de Steve Purcell, intră în biblioteca standard odată cu Python 2.1.
- **py.test (mijlocul anilor 2000)**: Holger Krekel îl creează în cadrul proiectului PyPy, ca alternativă mai simplă și mai puțin „ceremonioasă” la `unittest`.
- **pytest (azi)**: proiect independent, întreținut de comunitate; seria 9 a apărut în noiembrie 2025 și a adus, printre altele, configurare nativă în TOML și un „mod strict”.

![Foto 1 — Kent Beck, unul dintre părinții testelor unitare automate](/images/sessions/python-for-testing/photos/py_s5_kent_beck.jpg)
<span class="image-caption">**Foto 1** — Kent Beck în 2006. Autor al framework-ului SUnit, coautor al lui JUnit (alături de Erich Gamma) și unul dintre creatorii Extreme Programming și ai dezvoltării ghidate de teste (Test-Driven Development). Aproape orice framework modern de testare unitară, inclusiv pytest, poartă ceva din ideile lui. Sursa: Improve It, Wikimedia Commons, licență CC BY-SA 2.0.</span>

![Foto 2 — Logoul proiectului pytest](/images/sessions/python-for-testing/photos/py_s5_pytest_logo.jpg)
<span class="image-caption">**Foto 2** — Logoul proiectului pytest, creat de Holger Krekel, autorul inițial al framework-ului. Barele colorate amintesc de o suită de teste care rulează. Sursa: Holger Krekel, Wikimedia Commons, licență CC BY 2.5.</span>

### 1.6 Instalarea și prima rulare

Din această sesiune lucrăm local, în proiectul de portofoliu. Mediul virtual (pe care l-am pregătit teoretic în Sesiunea 1) devine acum obligatoriu:

```bash
# în folderul proiectului qualiadept-python-for-testing
python -m venv .venv
.venv\Scripts\activate            # Windows
source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt   # conține: pytest>=9.1
pytest --version                  # de exemplu: pytest 9.2.0
pytest -q                         # rulează toate testele din tests/
```

> 💡 Știai că? pytest 9 a renunțat la Python 3.9, așa că are nevoie de Python 3.10 sau mai nou. Cursul folosește Python 3.11 sau 3.12, deci ești acoperit. Dacă lucrezi pe un proiect mai vechi, cu pytest 8, aproape tot ce învățăm azi funcționează identic; diferențele de configurare le semnalăm pe parcurs.

::: tip 💡 Analogia QualiAdept: „Dirijorul orchestrei”
Fiecare test este un muzician bun, care își știe partitura. Fără dirijor însă, nimeni nu știe cine intră primul, cine a greșit o notă și dacă toată lumea a ajuns la final. pytest este dirijorul: își face apelul (descoperirea testelor), dă tonul (rulează fiecare test izolat), aude imediat nota falsă (raportul de eșec) și poate cere doar secțiunii de viori să repete un pasaj (`-k`, `-m`). Un dirijor bun nu cântă el însuși, dar fără el concertul nu ține două minute.
:::


#### 🕵️ Ochiul de Tester: suitele vechi unittest nu trebuie rescrise

În proiectele reale vei întâlni des suite scrise cu `unittest`, uneori de mai mulți ani. Tentația este să le rescrii pe toate „în stil pytest” înainte de orice altceva. Nu e nevoie: pytest le descoperă și le rulează exact așa cum sunt, iar raportul unificat îți arată totul într-un singur loc. Migrezi treptat, test cu test, atunci când oricum atingi codul. Un tester cu experiență prețuiește o suită veche care **rulează** mai mult decât o suită nouă și elegantă, dar neterminată.

---

#### 🧪 Exercițiu de reflexie

Gândește-te la rularea „de mână” din Sesiunea 4. Ce s-ar fi întâmplat dacă primul test ar fi aruncat o excepție neprinsă? Ce informații ți-ar fi lipsit ca să scrii un raport de bug despre al doilea test? Notează trei lucruri pe care te aștepți să le facă un *test runner*, apoi verifică, pe parcursul sesiunii, dacă pytest le face pe toate.

## Capitolul 2: Convenții de Numire și Descoperirea Testelor 🔎

::: info 🧠 Perspectivă
pytest nu citește documentația proiectului și nu ghicește ce funcții sunt teste. Le **descoperă** (*test discovery*) după un set de reguli simple, aplicate numelor de fișiere, de funcții și de clase. Regulile sunt ușor de respectat, dar și ușor de încălcat din neatenție. Iar un test care nu respectă convenția nu pică: pur și simplu nu rulează. În QA Manual (Sesiunea 2) am vorbit despre trasabilitate: fiecare cerință trebuie să aibă un test. Aici problema este inversă și mai insidioasă: un test scris, revizuit și comis în repository, dar pe care runner-ul nu îl vede niciodată.
:::


### 2.1 Regulile implicite de descoperire

| Ce caută pytest | Regula implicită | Exemplu colectat | Exemplu ignorat |
|---|---|---|---|
| Fișiere | `test_*.py` sau `*_test.py` | `test_pricing.py`, `pricing_test.py` | `tests_pricing.py`, `pricing.py` |
| Funcții | numele începe cu `test` | `test_reducere()` | `check_reducere()` |
| Clase | numele începe cu `Test` și clasa **nu** are `__init__` | `class TestCheckout:` | `class CheckoutTests:` |
| Metode | în clasele colectate, numele începe cu `test` | `def test_total(self):` | `def verifica_total(self):` |

Le putem simula într-un mic program, ca să le vedem la lucru pe nume concrete. Funcțiile de mai jos aplică exact regulile implicite din tabel (pytest folosește tipare de tip *glob*, configurabile prin opțiunile `python_files`, `python_functions` și `python_classes`):

```python
def is_test_file(filename: str) -> bool:
    return filename.endswith(".py") and (filename.startswith("test_") or filename.endswith("_test.py"))

def is_test_function(name: str) -> bool:
    return name.startswith("test")

def is_test_class(name: str, has_init: bool) -> bool:
    return name.startswith("Test") and not has_init


for f in ["test_pricing.py", "pricing_test.py", "tests_pricing.py", "testpricing.py", "pricing.py"]:
    print(f"{f:<18} {'colectat' if is_test_file(f) else 'ignorat'}")
# → test_pricing.py    colectat
# → pricing_test.py    colectat
# → tests_pricing.py   ignorat
# → testpricing.py     ignorat
# → pricing.py         ignorat
print([n for n in ["test_total", "testTotal", "check_total", "Test_total"] if is_test_function(n)])   # → ['test_total', 'testTotal']
print(is_test_class("TestCheckout", has_init=False), is_test_class("TestCheckout", has_init=True))   # → True False
```

Două detalii merită reținute: `testTotal` este colectat (prefixul este `test`, fără underscore obligatoriu), iar `Test_total` nu (regula pentru funcții este sensibilă la majuscule). Convenția echipei QualiAdept este simplă și fără excepții: `test_` + o descriere în cuvinte separate prin underscore.

![Fig. 4 — Cum își găsește pytest testele](/images/sessions/python-for-testing/py_s5/fig04_discovery.png)
<span class="image-caption">**Fig. 4** — Cum își găsește pytest testele:</span>

- **Pasul 1**: pytest stabilește directorul rădăcină (`rootdir`) și fișierul de configurare (`pytest.ini`), apoi folderele de căutat (`testpaths = tests`).
- **Pasul 2**: parcurge recursiv folderele și păstrează doar fișierele care respectă tiparul `test_*.py` / `*_test.py`.
- **Pasul 3**: importă fiecare fișier și caută în el funcțiile `test*` și clasele `Test*` (fără `__init__`), cu metodele lor `test*`.
- **Pasul 4**: fiecare test găsit primește un **identificator unic** (*node ID*), de forma `tests/unit/test_pricing.py::test_fara_reducere`.
- **Pentru tester**: dacă un test nu apare în lista colectată, nu va rula niciodată. `pytest --co` îți arată lista înainte de rulare.

### 2.2 Structura proiectului și fișierul pytest.ini

Codul aplicației și codul testelor stau în foldere separate. Această separare (numită adesea *src layout*) împiedică testele să „vadă” accidental fișiere care nu fac parte din aplicație:

```text
qualiadept-python-for-testing/
├── pytest.ini                  # configurarea pytest
├── requirements.txt            # pytest>=9.1
├── src/
│   ├── qa_utils/
│   │   └── pricing.py          # componenta testată în această sesiune
│   └── pages/                  # Page Objects din Sesiunea 4
└── tests/
    └── unit/
        ├── test_pricing.py     # testele pentru prețuri
        ├── test_checkout.py    # testele de checkout, cu marcaje
        └── test_pages.py       # testele Page Objects din Sesiunea 4
```

![Fig. 5 — Structura proiectului de portofoliu, după Sesiunea 5](/images/sessions/python-for-testing/py_s5/fig05_project_layout.png)
<span class="image-caption">**Fig. 5** — Structura proiectului de portofoliu, după Sesiunea 5:</span>

- **`src/`**: codul „de producție” al framework-ului: utilitare (`qa_utils`), pagini (`pages`), iar din Sesiunea 7 și clientul de API (`api`).
- **`tests/`**: doar teste, organizate pe niveluri (`unit/` azi, `api/` și `ui/` în sesiunile următoare).
- **`pytest.ini`**: un singur loc pentru reguli: unde sunt testele, ce opțiuni se aplică mereu și ce marcaje sunt permise.
- **Importurile**: testele importă codul cu `from src.qa_utils.pricing import ...`, datorită opțiunii `pythonpath = .` din `pytest.ini`.

Iată fișierul de configurare complet, pe care îl vom folosi și în sesiunile următoare:

```ini
[pytest]
pythonpath = .
testpaths = tests
addopts = -ra
strict_markers = true
markers =
    smoke: teste critice, rulate la fiecare commit
    regression: suita completă de regresie
    slow: teste lente (peste o secundă)
```

- `pythonpath = .` adaugă rădăcina proiectului la căile de import, astfel încât `import src...` funcționează din orice test;
- `testpaths = tests` spune unde să caute testele când rulezi simplu `pytest`, fără argumente;
- `addopts = -ra` adaugă opțiunea `-ra` la fiecare rulare: un rezumat final pentru tot ce nu a trecut normal (sărite, eșuate așteptat etc.);
- `strict_markers = true` transformă orice marcaj neînregistrat într-o eroare (Capitolul 5);
- `markers =` înregistrează marcajele proprii ale echipei, fiecare cu o descriere.

> 💡 Știai că? De la pytest 9, configurarea se poate scrie și în format TOML, într-un fișier `pytest.toml` sau în secțiunea `[tool.pytest]` din `pyproject.toml`. `pytest.ini` rămâne pe deplin suportat și este cel mai simplu de citit pentru un începător. Important este să ai **un singur** fișier de configurare: dacă pytest găsește mai multe, folosește doar unul și afișează un avertisment. Pe un proiect cu pytest 8, opțiunea `strict_markers = true` se scrie ca `addopts = -ra --strict-markers`.

### 2.3 Lista testelor descoperite și identificatorii lor

Înainte de a rula ceva, poți cere pytest să-ți arate **doar** ce a descoperit, cu opțiunea `--collect-only` (prescurtat `--co`):

```text
$ pytest --co -q
tests/unit/test_checkout.py::test_total_simplu
tests/unit/test_checkout.py::test_cupon_qa20
tests/unit/test_checkout.py::test_cupon_invalid
tests/unit/test_checkout.py::test_comanda_mare
tests/unit/test_checkout.py::test_format_pret_cu_mii
tests/unit/test_checkout.py::test_plata_cu_cardul
tests/unit/test_pricing.py::test_fara_reducere
tests/unit/test_pricing.py::test_reducere_10_la_suta
tests/unit/test_pricing.py::test_reducere_totala
tests/unit/test_pricing.py::test_rotunjire_la_doua_zecimale
tests/unit/test_pricing.py::test_total_cu_cupon
tests/unit/test_pricing.py::test_total_cu_tva_standard

12 tests collected in 0.02s
```

Fiecare rând este un *node ID*: calea fișierului, apoi `::` și numele testului (iar dacă testul e într-o clasă, `::NumeClasă::nume_test`). Cu un node ID poți rula exact un test, de exemplu când repari un bug și vrei să verifici rapid:

```bash
pytest tests/unit/test_pricing.py::test_reducere_10_la_suta        # un singur test
pytest tests/unit/test_pricing.py                                  # un singur fișier
pytest tests/unit                                                  # un folder întreg
```

::: tip 💡 Analogia QualiAdept: „Recensământul”
Descoperirea testelor seamănă cu un recensământ. Recenzorul bate la fiecare ușă de pe stradă (fișierele din `tests/`), dar trece doar pe lista celor care răspund cu formula corectă („test_…”). Cine răspunde „verifică_…” sau „check_…” nu există, oficial, pentru statistică, oricât de real ar fi. `pytest --co` este lista finală a recensământului: dacă testul tău nu e pe ea, pentru pytest nu există.
:::


#### 🕵️ Ochiul de Tester: trei feluri în care un test „dispare”

1. **Numele greșit**: `def check_reducere():` sau un fișier `tests/reducere.py`. Nu apare nicio eroare, doar un test lipsă din raport. Verifică periodic numărul de teste colectate; dacă scade după un commit, întreabă de ce.
2. **Clasa cu `__init__`**: `class TestCheckout:` cu un constructor nu este colectată. pytest afișează un avertisment de tipul `PytestCollectionWarning: cannot collect test class 'TestCheckout' because it has a __init__ constructor`, ușor de ratat într-un log lung. Pregătirea datelor se face cu *fixtures* (Sesiunea 6), nu în `__init__`.
3. **Testul care returnează o valoare**: o funcție de test care face `return apply_discount(200, 10) == 180` în loc de `assert` nu verifică nimic. Din pytest 8.4, un astfel de test **pică**, cu un mesaj care îți sugerează să folosești `assert`. Este o protecție bună, dar o vei întâlni des în codul generat de AI.

---

#### 🧪 Exercițiu de reflexie

În proiectul tău, redenumește temporar `test_reducere_totala` în `verifica_reducere_totala` și rulează `pytest --co -q`. Câte teste apar acum? Ce mesaj de avertizare ai primit? Gândește-te apoi la o regulă pe care ai putea-o adăuga în CI (Sesiunea 10) ca să prinzi automat situația în care numărul de teste colectate scade brusc.

## Capitolul 3: Aserțiuni Native și Rapoartele de Eșec ✅

::: info 🧠 Perspectivă
Un test valorează exact cât aserțiunea lui. Dacă aserțiunea e prea slabă, testul trece și pe cod stricat; dacă raportul de eșec e greu de citit, pierzi minute (sau ore) ca să înțelegi ce s-a întâmplat. În QA Manual (Sesiunea 4) am învățat că un raport de bug bun conține rezultatul așteptat, rezultatul obținut și pașii de reproducere. Un raport de eșec pytest bine citit îți dă exact aceste trei lucruri, generate automat. În Sesiunea 4 am pregătit terenul cu `__repr__` și `__eq__`; acum vedem ce face pytest cu ele.
:::


### 3.1 Instrucțiunea assert în Python „simplu”

`assert condiție` aruncă `AssertionError` dacă expresia este falsă. În afara lui pytest însă, eroarea este „mută”: nu spune ce valori au fost comparate.

```python
# (continuare) – folosește funcțiile din pricing.py
try:
    assert apply_discount(100.0, 10) == 91.0
except AssertionError as error:
    print(repr(error))           # → AssertionError()

try:
    assert apply_discount(100.0, 10) == 91.0, "reducerea de 10% din 100 trebuie să fie 91"
except AssertionError as error:
    print(error)                 # → reducerea de 10% din 100 trebuie să fie 91
```

Un mesaj scris de mână ajută, dar tot nu spune **cât** a returnat funcția. Pentru asta aveai nevoie, în trecut, de `print`-uri peste tot sau de metode speciale ca `assertEqual`. pytest rezolvă problema altfel.

### 3.2 Rescrierea aserțiunilor (assertion rewriting)

Când importă un fișier de test, pytest îi **rescrie** instrucțiunile `assert` înainte să le execute: le transformă astfel încât, la eșec, să păstreze și să afișeze valorile fiecărei sub-expresii. Tu scrii un `assert` obișnuit; pytest îți dă un raport complet.

![Fig. 6 — Ce face pytest cu un assert obișnuit](/images/sessions/python-for-testing/py_s5/fig06_assert_rewriting.png)
<span class="image-caption">**Fig. 6** — Ce face pytest cu un `assert` obișnuit:</span>

- **Pasul 1**: tu scrii `assert order_total([(100.0, 2)]) == 238.0` într-un fișier `test_*.py`.
- **Pasul 2**: la import, pytest rescrie instrucțiunea astfel încât să rețină rezultatul apelului (`242.0`) și valoarea așteptată (`238.0`).
- **Pasul 3**: dacă aserțiunea pică, raportul afișează ambele valori și de unde vine fiecare (`+  where 242.0 = order_total(...)`).
- **Atenție**: rescrierea se aplică doar fișierelor de test colectate (și fișierelor `conftest.py`). Un `assert` dintr-un modul ajutător din `src/` nu primește raportul detaliat; încă un motiv să ții aserțiunile în teste, nu în pagini (Sesiunea 4, capitolul 6).

Iată fișierul de teste pentru componenta noastră. Ultimul test conține, intenționat, o greșeală reală: a fost scris înainte de august 2025, cu TVA de 19%.

```python
"""Testele unitare pentru src/qa_utils/pricing.py (tests/unit/test_pricing.py)."""
import pytest
from src.qa_utils.pricing import apply_discount, order_total


def test_fara_reducere():
    assert apply_discount(250.0, 0) == 250.0


def test_reducere_10_la_suta():
    assert apply_discount(200.0, 10) == 180.0


def test_reducere_totala():
    assert apply_discount(99.99, 100) == 0.0


def test_rotunjire_la_doua_zecimale():
    assert apply_discount(19.99, 15) == 16.99


def test_total_cu_cupon():
    assert order_total([(100.0, 2)], coupon="qa10") == pytest.approx(217.8)


def test_total_cu_tva_standard():
    assert order_total([(100.0, 2)]) == 238.0
```

Rularea lui arată așa:

```text
$ pytest -q tests/unit/test_pricing.py
.....F                                                                    [100%]
=================================== FAILURES ===================================
__________________________ test_total_cu_tva_standard __________________________

    def test_total_cu_tva_standard():
>       assert order_total([(100.0, 2)]) == 238.0
E       assert 242.0 == 238.0
E        +  where 242.0 = order_total([(100.0, 2)])

tests/unit/test_pricing.py:27: AssertionError
=========================== short test summary info ============================
FAILED tests/unit/test_pricing.py::test_total_cu_tva_standard - assert 242.0 ...
1 failed, 5 passed in 0.05s
```

Citește raportul de sus în jos, ca pe un raport de bug:

- **Rândul de progres** (`.....F`): cinci teste trecute (`.`) și unul picat (`F`), în ordinea din fișier.
- **Secțiunea `FAILURES`**: câte un bloc pentru fiecare test picat, cu numele lui în titlu.
- **Rândul cu `>`**: exact instrucțiunea care a picat.
- **Rândurile cu `E`**: explicația. `assert 242.0 == 238.0` este comparația cu valorile reale, iar `+  where 242.0 = order_total([(100.0, 2)])` spune de unde vine `242.0`.
- **`tests/unit/test_pricing.py:27`**: fișierul și rândul, pe care editorul le transformă, de obicei, într-un link.
- **`short test summary info`**: rezumatul, câte un rând pentru fiecare test care nu a trecut, util când ai zeci de eșecuri. Pe un terminal îngust (80 de coloane, ca în multe medii de CI), pytest scurtează mesajul și pune `...` la final; cu `-vv` îl vezi complet.

Diagnosticul durează zece secunde: aplicația calculează corect TVA de 21%, iar **testul** este învechit. Nu orice test roșu înseamnă un bug în aplicație; uneori bug-ul este în test. A distinge între cele două este o competență de bază a testerului de automatizare.

![Fig. 7 — Anatomia unui raport de eșec pytest](/images/sessions/python-for-testing/py_s5/fig07_failure_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomia unui raport de eșec pytest:</span>

- **Titlul blocului**: numele testului picat, adică ce cerință nu e îndeplinită.
- **Codul cu `>`**: unde s-a oprit testul.
- **Rândurile `E`**: rezultatul așteptat vs. rezultatul obținut, plus proveniența fiecărei valori.
- **Locația**: fișierul și rândul, ca să ajungi direct la cod.
- **Rezumatul**: o listă scurtă, pe care o poți copia direct într-un ticket Jira.

### 3.3 Comparații între colecții

Pentru liste, dicționare și texte lungi, pytest nu se mulțumește să spună „sunt diferite”: îți arată **unde** diferă. Pentru un răspuns de API comparat cu valoarea așteptată, raportul arată aproximativ așa (formatul exact variază puțin între versiunile pytest):

```text
>       assert response == {"id": 7, "status": "confirmed", "total": 217.8}
E       AssertionError: assert {'id': 7, 'status': 'pending', 'total': 217.8} == {'id': 7, 'status': 'confirmed', 'total': 217.8}
E
E         Omitting 2 identical items, use -vv to show
E         Differing items:
E         {'status': 'pending'} != {'status': 'confirmed'}
E         Use -v to get more diff
```

Raportul ignoră cheile identice și îți arată doar cheia problematică: comanda a rămas în starea `pending`. Cu `-vv` primești diferența completă, rând cu rând.

### 3.4 Excepții așteptate: pytest.raises

Un test negativ verifică faptul că aplicația **refuză** corect datele invalide. Cu `pytest.raises` verificăm atât tipul excepției, cât și (cu `match`) textul mesajului:

```python
# (continuare) – folosește funcțiile din pricing.py
import pytest

with pytest.raises(ValueError, match="negativ") as excinfo:
    apply_discount(-5.0, 10)
print(excinfo.type.__name__)   # → ValueError
print(excinfo.value)           # → Prețul nu poate fi negativ: -5.0

with pytest.raises(ValueError, match=r"între 0 și 100, nu 120"):
    apply_discount(100.0, 120)
print("mesajul conține valoarea greșită")   # → mesajul conține valoarea greșită
```

Două reguli importante:

- `match` este o **expresie regulată** (Sesiunea 1) căutată cu `re.search` în textul excepției. Caracterele speciale (`.`, `(`, `+`, `?`) trebuie escapate sau folosite cu `re.escape(...)`.
- Dacă blocul **nu** aruncă excepția, testul pică cu mesajul `DID NOT RAISE ValueError`. Asta e exact comportamentul dorit: aplicația a acceptat o valoare pe care trebuia s-o refuze.

```python
# (continuare)
try:
    with pytest.raises(ValueError):
        apply_discount(100.0, 10)          # date valide: nu aruncă nimic
except BaseException as outcome:           # demonstrativ: în teste NU prinzi niciodată acest rezultat
    print(type(outcome).__name__, "-", outcome)   # → Failed - DID NOT RAISE ValueError
```

### 3.5 Numere zecimale: pytest.approx

În Sesiunea 1 am văzut că `0.1 + 0.2` nu este exact `0.3`, pentru că numerele `float` sunt aproximări binare. `pytest.approx` compară cu o **toleranță**: implicit, o diferență relativă de cel mult o milionime (`1e-6`) din valoarea așteptată.

```python
# (continuare)
print(0.1 + 0.2 == 0.3)                                       # → False
print(0.1 + 0.2 == pytest.approx(0.3))                        # → True
print(0.3001 == pytest.approx(0.3))                           # → False
print(0.3001 == pytest.approx(0.3, rel=1e-3))                 # → True
print([0.1 + 0.2, 0.2 + 0.4] == pytest.approx([0.3, 0.6]))    # → True
print(order_total([(19.99, 3)]) == pytest.approx(72.56, abs=0.01))   # → True
```

- `rel` stabilește toleranța relativă (procentuală), `abs` pe cea absolută (de exemplu, un ban: `abs=0.01`).
- Dacă dai doar `abs`, pytest nu mai ia în calcul toleranța relativă implicită.
- `approx` funcționează și pe liste, tupluri și dicționare cu valori numerice.

> 💡 Știai că? În aplicațiile financiare reale, sumele se calculează de obicei cu `decimal.Decimal`, nu cu `float`, tocmai ca să evite erorile de rotunjire. `pytest.approx` nu repară un calcul greșit: îți permite doar să compari corect rezultate care sunt, prin natura lor, aproximative. Dacă aplicația ta lucrează cu `Decimal`, compară valori `Decimal` exacte.

### 3.6 Aserțiuni care nu pot pica

Cea mai periculoasă aserțiune este cea care **trece mereu**. Iată capcana clasică a parantezelor:

```python
# (continuare)
assert (apply_discount(100.0, 10) == 91.0, "reducere greșită")   # un tuplu nevid: mereu „adevărat”
print("aserțiunea a „trecut” deși rezultatul e greșit")   # → aserțiunea a „trecut” deși rezultatul e greșit
```

Parantezele transformă expresia într-un **tuplu** cu două elemente, iar un tuplu nevid este întotdeauna *truthy* (Sesiunea 1). Python afișează, ce-i drept, un avertisment la compilare (`SyntaxWarning: assertion is always true, perhaps remove parentheses?`), dar într-un log de CI lung trece ușor neobservat. Forma corectă nu are paranteze: `assert apply_discount(100.0, 10) == 91.0, "reducere greșită"`.

::: tip 💡 Analogia QualiAdept: „Arbitrul și VAR-ul”
Un `assert` simplu, fără pytest, este arbitrul care fluieră și atât: știi că ceva n-a fost în regulă, dar nu știi ce. Un `assert` rescris de pytest este VAR-ul: reia faza cu încetinitorul, îți arată poziția fiecărui jucător (valorile intermediare) și linia de ofsaid (diferența exactă). Nimeni nu mai acceptă azi un meci important fără VAR. Nu accepta nici tu o suită de teste fără rapoarte de eșec pe care să le poți citi în zece secunde.
:::


#### 🕵️ Ochiul de Tester: aserțiuni vagi

`assert result`, `assert len(items) > 0` sau `assert response.status_code != 500` sunt aserțiuni care trec pentru aproape orice rezultat. Prima trece pentru orice număr diferit de zero, a doua pentru orice listă nevidă, a treia pentru un 404 sau un 401. Întreabă-te mereu: „ce valoare **exactă** aștept?”. Dacă nu o știi, nu ai înțeles încă cerința, iar testul tău este, în cel mai bun caz, un test de fum (*smoke test*). Excepția legitimă: când valoarea exactă nu se poate ști (un ID generat, un timestamp), verifici forma ei (tip, lungime, un regex), nu doar existența.

---

#### 🧪 Exercițiu de reflexie

Scrie pe hârtie raportul de eșec pe care te aștepți să-l vezi pentru `assert apply_discount(19.99, 15) == 17.0`. Ce valoare va apărea în rândul `+  where`? Rulează apoi testul și compară. Bonus: ce test ai scrie ca să verifici că `apply_discount` rotunjește **corect**, nu doar că returnează „ceva apropiat”?

## Capitolul 4: Rularea Testelor din Linia de Comandă ⌨️

::: info 🧠 Perspectivă
În QA Manual (Sesiunea 4) am învățat să filtrăm tichetele din Jira cu JQL: „toate bug-urile critice din sprintul curent, nerezolvate”. Linia de comandă pytest este JQL-ul testelor automate. Aceeași suită poate fi rulată complet, înainte de o lansare, sau doar parțial: testele de checkout, testele critice, testele picate ieri. Un tester de automatizare eficient petrece mai mult timp în terminal decât în orice altă unealtă, iar stăpânirea câtorva opțiuni îi economisește ore întregi pe săptămână.
:::


### 4.1 Rezultatele posibile ale unui test

![Fig. 8 — Rezultatele posibile ale unui test pytest](/images/sessions/python-for-testing/py_s5/fig08_outcomes.png)
<span class="image-caption">**Fig. 8** — Rezultatele posibile ale unui test pytest:</span>

- **`.` passed**: testul a trecut.
- **`F` failed**: o aserțiune a picat sau testul a aruncat o excepție neașteptată.
- **`E` error**: eroare în afara testului propriu-zis, de exemplu la pregătirea datelor (*fixture*, Sesiunea 6).
- **`s` skipped**: testul a fost sărit intenționat (marcajele `skip`/`skipif`).
- **`x` xfailed**: testul a picat, dar **era așteptat** să pice (un bug cunoscut, marcajul `xfail`).
- **`X` xpassed**: testul marcat ca „așteptat să pice” a trecut. De obicei înseamnă că bug-ul a fost reparat și marcajul trebuie scos.

### 4.2 Mai mult sau mai puțin detaliu: -q și -v

`-q` (*quiet*) afișează doar rândul de progres și rezumatul, cum am văzut mai sus. `-v` (*verbose*) afișează câte un rând pentru fiecare test, cu numele complet și rezultatul:

```text
$ pytest -v tests/unit/test_pricing.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items

tests/unit/test_pricing.py::test_fara_reducere PASSED                     [ 17%]
tests/unit/test_pricing.py::test_reducere_10_la_suta PASSED               [ 33%]
tests/unit/test_pricing.py::test_reducere_totala PASSED                   [ 50%]
tests/unit/test_pricing.py::test_rotunjire_la_doua_zecimale PASSED        [ 67%]
tests/unit/test_pricing.py::test_total_cu_cupon PASSED                    [ 83%]
tests/unit/test_pricing.py::test_total_cu_tva_standard FAILED             [100%]

=================================== FAILURES ===================================
__________________________ test_total_cu_tva_standard __________________________

    def test_total_cu_tva_standard():
>       assert order_total([(100.0, 2)]) == 238.0
E       assert 242.0 == 238.0
E        +  where 242.0 = order_total([(100.0, 2)])

tests/unit/test_pricing.py:27: AssertionError
=========================== short test summary info ============================
FAILED tests/unit/test_pricing.py::test_total_cu_tva_standard - assert 242.0 ...
========================= 1 failed, 5 passed in 0.05s ==========================
```

În CI, `-q` ține logurile scurte. Local, când investighezi, `-v` (sau `-vv`, pentru diferențe complete) îți arată exact ce a rulat.

### 4.3 Ieșirea programului: -s

Implicit, pytest **capturează** tot ce scriu testele cu `print()` și îl afișează doar pentru testele picate, într-o secțiune `Captured stdout call`. Astfel, logurile testelor reușite nu îți aglomerează terminalul. Cu `-s` (prescurtare pentru `--capture=no`), mesajele apar imediat, în timp real, ceea ce e util când depanezi un test lent sau urmărești pașii unui test UI.

```bash
pytest -s tests/unit/test_pricing.py::test_total_cu_cupon     # vezi print-urile în timp real
```

### 4.4 Selecție după nume: -k

Opțiunea `-k` primește o **expresie** și rulează doar testele ale căror nume se potrivesc. Potrivirea se face pe bucăți de text (*substring*), fără să conteze majusculele, și se aplică numelui testului, al clasei și al fișierului (precum și numelor marcajelor). Expresiile pot combina cuvinte cu `and`, `or`, `not` și paranteze:

```text
$ pytest -v -k "reducere and not totala" tests/unit/test_pricing.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items / 4 deselected / 2 selected

tests/unit/test_pricing.py::test_fara_reducere PASSED                     [ 50%]
tests/unit/test_pricing.py::test_reducere_10_la_suta PASSED               [100%]

======================= 2 passed, 4 deselected in 0.02s ========================
```

![Fig. 9 — Cum alege -k testele care rulează](/images/sessions/python-for-testing/py_s5/fig09_k_selection.png)
<span class="image-caption">**Fig. 9** — Cum alege `-k` testele care rulează:</span>

- **Toate testele colectate**: cele șase teste din `test_pricing.py`.
- **`reducere`**: păstrează testele care conțin cuvântul „reducere” în nume (trei teste).
- **`and not totala`**: elimină din ele testul `test_reducere_totala`.
- **Rezultatul**: două teste selectate, patru deselectate (*deselected*). Testele deselectate nu sunt „sărite”: pur și simplu nu fac parte din această rulare.
- **Capcana**: potrivirea pe bucăți de text poate prinde mai mult decât vrei. `-k "act"` selectează și `test_actualizare_cont`, și `test_activare_cont`. Alege cuvinte suficient de specifice și verifică selecția cu `--co` înainte de a rula.

### 4.5 Oprire și reluare: -x, --maxfail, --lf, --ff

| Opțiune | Ce face | Când o folosești |
|---|---|---|
| `-x` | se oprește la primul test picat | un eșec în lanț (de exemplu, aplicația nu pornește) ar produce sute de erori identice |
| `--maxfail=3` | se oprește după 3 eșecuri | vrei câteva exemple, nu tot raportul |
| `--lf` (*last failed*) | rulează doar testele picate la rularea anterioară | repari un bug și vrei să verifici rapid doar acele teste |
| `--ff` (*failed first*) | rulează întâi testele picate data trecută, apoi restul | vrei feedback rapid, dar și rularea completă |
| `--co` | doar listează testele, nu le rulează | verifici ce ar rula o expresie `-k` sau `-m` |

pytest își amintește rezultatele în folderul `.pytest_cache` din rădăcina proiectului. Adaugă-l în `.gitignore`: este o memorie locală, nu cod.

### 4.6 Rapoarte în terminal: -r, --durations, --tb

- `-r` + litere alege ce apare în rezumatul final: `f` eșecuri, `E` erori, `s` teste sărite, `x` xfail, `X` xpass, `a` toate cu excepția celor trecute, `A` absolut toate. Proiectul nostru are `-ra` în `pytest.ini`.
- `--durations=5` afișează cele mai lente 5 teste. Un test unitar care durează o secundă e, aproape sigur, un test prost scris.
- `--tb=short`, `--tb=line` și `--tb=no` scurtează (sau elimină) blocurile de *traceback*, util când ai zeci de eșecuri și vrei întâi imaginea de ansamblu.

![Fig. 10 — Harta opțiunilor din linia de comandă](/images/sessions/python-for-testing/py_s5/fig10_cli_map.png)
<span class="image-caption">**Fig. 10** — Harta opțiunilor din linia de comandă:</span>

- **Detaliu**: `-q`, `-v`, `-vv`, `-s`.
- **Selecție**: căi și node ID-uri, `-k`, `-m`, `--co`.
- **Oprire și reluare**: `-x`, `--maxfail`, `--lf`, `--ff`.
- **Rapoarte**: `-r`, `--durations`, `--tb`, iar din Sesiunea 10 rapoarte HTML și Allure.

::: tip 💡 Analogia QualiAdept: „Filtrele din Jira”
Gândește-te la `-k` și `-m` ca la filtrele salvate din Jira. „Toate bug-urile critice din modulul Plăți” este o interogare JQL; „toate testele smoke de checkout” este `pytest -m smoke -k checkout`. Ca și în Jira, puterea nu stă în a le ști pe toate pe de rost, ci în a avea trei-patru filtre bune, folosite zilnic, și a ști exact ce returnează fiecare.
:::


#### 🕵️ Ochiul de Tester: opțiunile locale nu ajung în CI

`-k`, `--lf`, `-x` și `-s` sunt unelte de lucru **local**. Dacă una dintre ele ajunge, din greșeală, în `addopts` din `pytest.ini` sau în scriptul de CI, suita rulează doar o parte din teste, iar raportul rămâne verde. Am văzut proiecte în care un `-k smoke` uitat în configurare a făcut ca, timp de luni de zile, să ruleze doar 8 teste din 600. Regula: în CI rulezi **totul** (sau seturi de marcaje documentate explicit, ca în Capitolul 5), iar numărul de teste rulate apare în raport și este urmărit.

---

#### 🧪 Exercițiu de reflexie

Scrie comenzile pytest pentru trei situații reale: (1) ai reparat un bug și vrei să rulezi doar testele care au picat ieri; (2) vrei toate testele de cupon, cu numele complet al fiecăruia; (3) aplicația pare să nu mai pornească deloc și nu vrei 300 de erori identice. Verifică fiecare comandă cu `--co` înainte de a o rula.

## Capitolul 5: Marcaje: smoke, skip, skipif și xfail 🏷️

::: info 🧠 Perspectivă
O suită matură are sute de teste, dar nu toate au aceeași importanță și nu toate pot rula oricând. Unele sunt critice și trebuie să ruleze la fiecare commit (*smoke*), altele formează regresia completă de dinaintea unei lansări, câteva sunt lente, iar altele depind de un mediu care nu e mereu disponibil. În QA Manual (Sesiunea 2) am discutat despre prioritizarea testelor în planul de testare. Marcajele (*markers*) sunt felul în care scriem această prioritizare **direct în cod**, astfel încât pytest să o poată aplica singur.
:::


### 5.1 Marcaje proprii: smoke, regression, slow

Un marcaj este un decorator de forma `@pytest.mark.nume`. Un test poate avea mai multe marcaje. Iată testele de checkout ale proiectului, etichetate:

```python
"""Testele de checkout, etichetate cu marcaje (tests/unit/test_checkout.py)."""
import pytest
from src.qa_utils.pricing import apply_discount, order_total, format_price_ro

PAYMENT_SANDBOX_URL = None      # adresa mediului de test pentru plăți; aici nu este configurată


@pytest.mark.smoke
def test_total_simplu():
    assert order_total([(10.0, 1)]) == 12.1


@pytest.mark.smoke
@pytest.mark.regression
def test_cupon_qa20():
    assert order_total([(100.0, 1)], coupon="QA20") == 96.8


@pytest.mark.regression
def test_cupon_invalid():
    with pytest.raises(ValueError, match="Cupon invalid"):
        order_total([(100.0, 1)], coupon="FAKE")


@pytest.mark.regression
@pytest.mark.slow
def test_comanda_mare():
    items = [(0.99, 1)] * 10_000
    assert order_total(items) == pytest.approx(11979.0)


@pytest.mark.xfail(reason="BUG-217: lipsește separatorul de mii", strict=True)
def test_format_pret_cu_mii():
    assert format_price_ro(1234.5) == "1.234,50 lei"


@pytest.mark.skipif(PAYMENT_SANDBOX_URL is None, reason="mediul de plăți de test nu este configurat")
def test_plata_cu_cardul():
    assert False, "nu ar trebui să ruleze fără PAYMENT_SANDBOX_URL"
```

Marcajele proprii (`smoke`, `regression`, `slow`) trebuie **înregistrate** în `pytest.ini`, în secțiunea `markers`, cu o descriere. Cu `strict_markers = true`, un marcaj scris greșit (`@pytest.mark.smok`) nu mai trece neobservat: colectarea se oprește cu o eroare de tipul `'smok' not found in markers configuration option`. Fără această opțiune, pytest doar afișează un avertisment, iar testul tău „smoke” dispare, pe tăcute, din rularea de smoke.

### 5.2 Selecția după marcaje: -m

Opțiunea `-m` primește o expresie cu **numele marcajelor**, combinate cu `and`, `or` și `not`:

```text
$ pytest -v -m smoke tests/unit/test_checkout.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items / 4 deselected / 2 selected

tests/unit/test_checkout.py::test_total_simplu PASSED                     [ 50%]
tests/unit/test_checkout.py::test_cupon_qa20 PASSED                       [100%]

======================= 2 passed, 4 deselected in 0.02s ========================
```

```text
$ pytest -q -m "regression and not slow" tests/unit/test_checkout.py
..                                                                        [100%]
2 passed, 4 deselected in 0.02s
```

Diferența față de `-k`: `-m` se uită **doar** la marcaje, iar potrivirea este exactă (`smoke`, nu „smo”). Pentru seturi de teste stabile, documentate (ce rulăm la fiecare commit, ce rulăm noaptea), folosește marcaje. Pentru selecții rapide, de moment, folosește `-k`.

![Fig. 11 — Cum alegem între skip, skipif și xfail](/images/sessions/python-for-testing/py_s5/fig11_markers_decision.png)
<span class="image-caption">**Fig. 11** — Cum alegem între `skip`, `skipif` și `xfail`:</span>

- **Testul nu are sens acum, oriunde ar rula?** (funcționalitate neimplementată, test temporar dezactivat) → `skip`, obligatoriu cu un motiv.
- **Testul nu are sens doar în anumite condiții?** (alt sistem de operare, lipsește un serviciu de test, versiune de Python) → `skipif(condiție, reason=...)`.
- **Testul descrie corect cerința, dar aplicația are un bug cunoscut?** → `xfail(reason="BUG-...", strict=True)`.
- **Altfel**: testul rulează normal. Un marcaj nu repară nimic; doar documentează o decizie.

### 5.3 skip și skipif: teste sărite, dar vizibile

Testul `test_plata_cu_cardul` are nevoie de mediul de test al procesatorului de plăți, care aici nu este configurat. Cu `skipif`, testul este sărit **cu un motiv**, iar motivul apare în rezumat datorită opțiunii `-ra`:

```text
$ pytest -q tests/unit/test_checkout.py
....xs                                                                    [100%]
=========================== short test summary info ============================
SKIPPED [1] tests/unit/test_checkout.py:37: mediul de plăți de test nu este configurat
XFAIL tests/unit/test_checkout.py::test_format_pret_cu_mii - BUG-217: lipsește separatorul de mii
4 passed, 1 skipped, 1 xfailed in 0.04s
```

Rândul `SKIPPED` spune ce test a fost sărit și de ce; rândul `XFAIL` spune că un test a picat, așa cum era de așteptat, din cauza bug-ului `BUG-217`. Niciunul dintre ele nu „înroșește” suita, dar niciunul nu e ascuns.

### 5.4 xfail: urmărirea unui bug cunoscut

`test_format_pret_cu_mii` descrie corect cerința (`1.234,50 lei`), dar aplicația are încă bug-ul `BUG-217`. Avem trei opțiuni proaste și una bună:

- să **ștergem** testul: pierdem cerința din suită și uităm de bug;
- să **modificăm** valoarea așteptată în `1234,50 lei`: testul devine o minciună;
- să-l lăsăm **roșu**: toată suita e roșie, iar echipa se obișnuiește să ignore roșul;
- să-l marcăm **`xfail` cu `strict=True`**: testul rulează, eșecul lui este așteptat și raportat separat, iar în ziua în care bug-ul e reparat, testul **trece** și, pentru că marcajul este strict, rularea pică cu un mesaj clar.

Să presupunem că un dezvoltator repară funcția:

```python
def format_price_ro(value: float) -> str:
    """Prețul în format românesc, de exemplu 1.234,50 lei (BUG-217 reparat)."""
    return f"{value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") + " lei"

print(format_price_ro(1234.5))       # → 1.234,50 lei
print(format_price_ro(1234567.891))  # → 1.234.567,89 lei
print(format_price_ro(5))            # → 5,00 lei
```

La următoarea rulare, testul marcat `xfail` trece, iar pytest raportează acest lucru ca eșec, tocmai ca să nu rămână un marcaj învechit în cod:

```text
$ pytest -q tests/unit/test_checkout.py
....Fs                                                                    [100%]
=================================== FAILURES ===================================
___________________________ test_format_pret_cu_mii ____________________________
[XPASS(strict)] BUG-217: lipsește separatorul de mii
=========================== short test summary info ============================
SKIPPED [1] tests/unit/test_checkout.py:37: mediul de plăți de test nu este configurat
FAILED tests/unit/test_checkout.py::test_format_pret_cu_mii
1 failed, 4 passed, 1 skipped in 0.04s
```

Mesajul `[XPASS(strict)]` înseamnă: „testul pe care l-ai marcat ca bug cunoscut a trecut”. Acțiunea corectă este să scoți marcajul `xfail` și să închizi tichetul `BUG-217` în Jira. Exact acesta este rolul lui `strict=True`: să transforme marcajul într-un memento care nu poate fi ignorat.

> 💡 Știai că? De la pytest 9, poți face toate marcajele `xfail` stricte implicit, cu opțiunea `strict_xfail = true` în fișierul de configurare, sau poți activa „modul strict” complet (`strict = true`), care pornește deodată `strict_config`, `strict_markers`, `strict_parametrization_ids` și `strict_xfail`. Modul strict complet este recomandat doar dacă fixezi exact versiunea de pytest folosită, pentru că versiunile viitoare pot adăuga reguli noi.

::: tip 💡 Analogia QualiAdept: „Triajul de la camera de gardă”
La urgențe, fiecare pacient primește o culoare: roșu, galben, verde. Medicul nu tratează pacienții „mai puțin”, ci în altă ordine. Marcajele sunt triajul suitei tale: `smoke` sunt cazurile roșii, verificate la fiecare commit; `regression` sunt toate cazurile, verificate înainte de lansare; `skip` este pacientul trimis la altă clinică, cu bilet de trimitere (motivul); iar `xfail` este pacientul cu un diagnostic cunoscut, aflat sub observație, care trebuie reevaluat de îndată ce starea lui se schimbă.
:::


#### 🕵️ Ochiul de Tester: xfail nu e un covor sub care măturăm bug-urile

Cel mai rapid mod de a avea o suită „verde” este să marchezi cu `skip` sau `xfail` tot ce pică. Câteva reguli de igienă, pe care le aplicăm în toate proiectele:

- orice `skip` și orice `xfail` are un `reason`, iar orice `xfail` are **ID-ul tichetului** (`BUG-217`) în motiv;
- `xfail` se folosește cu `strict=True` (sau global, cu `strict_xfail = true`);
- numărul de teste `skipped` și `xfailed` se urmărește în timp, ca orice alt indicator de calitate; dacă doar crește, suita se degradează;
- un `xfail` fără tichet asociat, mai vechi de un sprint, se discută la retrospectivă.

---

#### 🧪 Exercițiu de reflexie

Uită-te la ultimele trei bug-uri raportate în proiectul tău (sau inventează trei pentru OrangeHRM). Pentru fiecare, decide: scrii un test nou marcat `xfail(strict=True)`, un test `skipif`, sau un test normal care trebuie să pice până la reparare? Justifică alegerea într-o propoziție, ca într-un comentariu la tichetul din Jira.

## Capitolul 6: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspectivă
Asistenții AI scriu teste pytest foarte repede: zeci de funcții `test_...`, cu nume frumoase și docstring-uri. Problema este că un test generat automat poate fi **verde din motive greșite**. În Sesiunea 1 am văzut aserțiuni care trec și pe cod stricat; în Sesiunea 4, testele care nu observă starea partajată. Aici adunăm toate tiparele într-o listă de verificare și învățăm tehnica prin care orice tester poate demonstra, în câteva minute, că o suită chiar testează ceva: *mutation testing*.
:::


### 6.1 Teste care nu pot pica

Patru tipare apar iar și iar în testele generate de AI:

```python
# (continuare) – patru teste care trec mereu, indiferent de cod
def test_reducere_ai_1():
    assert (apply_discount(200.0, 10) == 999, "reducere")     # tuplu: mereu adevărat

def test_reducere_ai_2():
    result = apply_discount(200.0, 10)                         # lipsește aserțiunea

def test_reducere_ai_3():
    assert apply_discount(200.0, 10)                           # orice număr diferit de 0 trece

def test_reducere_ai_4():
    try:
        assert apply_discount(200.0, 10) == 999
    except AssertionError:
        pass                                                   # eșecul este „înghițit”


for test in (test_reducere_ai_1, test_reducere_ai_2, test_reducere_ai_3, test_reducere_ai_4):
    test()
print("toate patru au „trecut”, deși 999 este greșit")   # → toate patru au „trecut”, deși 999 este greșit
```

Un al cincilea tipar este mai subtil: testul care **recalculează** rezultatul așteptat cu aceeași formulă ca aplicația (`expected = round(price * (100 - percent) / 100, 2)`). Dacă formula aplicației e greșită, testul o copiază, iar greșeala trece neobservată. Valoarea așteptată trebuie să vină din **cerință** (un tabel de prețuri, un exemplu de la Product Owner, un calcul făcut separat), nu din cod.

### 6.2 Mutation testing: testăm testele

Ideea este simplă: introducem intenționat un defect mic în cod (un **mutant**) și rulăm suita. Dacă măcar un test pică, mutantul a fost „ucis”, iar suita a făcut ce trebuia. Dacă toate testele trec, mutantul „supraviețuiește”: am găsit o zonă a codului pe care testele nu o verifică, de fapt.

Să încercăm pe `apply_discount`, cu o suită slabă, de doar două teste:

```python
# (continuare) – folosește apply_discount din pricing.py
original = apply_discount

def m_fara_rotunjire(price, percent):
    if price < 0: raise ValueError("negativ")
    if not 0 <= percent <= 100: raise ValueError("procent")
    return price * (100 - percent) / 100

def m_limita_100(price, percent):
    if price < 0: raise ValueError("negativ")
    if not 0 <= percent < 100: raise ValueError("procent")      # < în loc de <=
    return round(price * (100 - percent) / 100, 2)

def m_pret_negativ_acceptat(price, percent):
    if not 0 <= percent <= 100: raise ValueError("procent")
    return round(price * (100 - percent) / 100, 2)

def m_scadere_absoluta(price, percent):
    if price < 0: raise ValueError("negativ")
    if not 0 <= percent <= 100: raise ValueError("procent")
    return round(price - percent, 2)

MUTANTS = {"fără rotunjire": m_fara_rotunjire, "limita 100%": m_limita_100,
           "preț negativ acceptat": m_pret_negativ_acceptat, "scădere absolută": m_scadere_absoluta}

def is_killed(mutant, tests):
    """Rulează suita pe mutant: True dacă măcar un test pică."""
    globals()["apply_discount"] = mutant
    try:
        for test in tests:
            try:
                test()
            except BaseException:        # include și rezultatul „DID NOT RAISE” al lui pytest.raises
                return True
        return False
    finally:
        globals()["apply_discount"] = original

def test_reducere_10():
    assert apply_discount(200.0, 10) == 180.0

def test_fara_reducere():
    assert apply_discount(250.0, 0) == 250.0

weak_suite = [test_reducere_10, test_fara_reducere]
for name, mutant in MUTANTS.items():
    print(f"{name:<23} {'ucis' if is_killed(mutant, weak_suite) else 'SUPRAVIEȚUIEȘTE'}")
# → fără rotunjire          SUPRAVIEȚUIEȘTE
# → limita 100%             SUPRAVIEȚUIEȘTE
# → preț negativ acceptat   SUPRAVIEȚUIEȘTE
# → scădere absolută        ucis
```

Trei mutanți din patru supraviețuiesc. Suita „trece”, dar nu ar prinde nici lipsa rotunjirii, nici o eroare la valoarea-limită de 100%, nici acceptarea unui preț negativ. Adăugăm trei teste, gândite exact ca în QA Manual (Sesiunea 5): o valoare care cere rotunjire, valoarea-limită și o clasă de echivalență invalidă:

```python
# (continuare) – folosește MUTANTS, is_killed și weak_suite de mai sus
import pytest

def test_rotunjire_la_doua_zecimale():
    assert apply_discount(19.99, 15) == 16.99

def test_reducere_totala():
    assert apply_discount(99.99, 100) == 0.0

def test_pret_negativ():
    with pytest.raises(ValueError):
        apply_discount(-1.0, 10)

strong_suite = weak_suite + [test_rotunjire_la_doua_zecimale, test_reducere_totala, test_pret_negativ]
killed = sum(is_killed(m, strong_suite) for m in MUTANTS.values())
print(f"Mutanți uciși: {killed}/{len(MUTANTS)}")   # → Mutanți uciși: 4/4
```

![Fig. 12 — Matricea de mutanți: suita slabă vs. suita întărită](/images/sessions/python-for-testing/py_s5/fig12_mutation_matrix.png)
<span class="image-caption">**Fig. 12** — Matricea de mutanți: suita slabă vs. suita întărită:</span>

- **Rândurile**: cei patru mutanți ai funcției `apply_discount`.
- **Coloanele**: testele. O celulă roșie înseamnă că testul respectiv a prins (a „ucis”) mutantul.
- **Suita slabă**: doar testul cu 10% ucide un mutant; trei supraviețuiesc.
- **Suita întărită**: fiecare mutant e ucis de cel puțin un test nou, gândit pe o valoare-limită sau pe o clasă de echivalență.
- **În practică**: instrumente precum `mutmut` generează și rulează automat sute de mutanți. Principiul rămâne cel de aici.

### 6.3 Lista de verificare pentru testele generate de AI

| Întrebare | Semnal de alarmă |
|---|---|
| Fiecare test are măcar un `assert` sau `pytest.raises`? | teste fără nicio verificare |
| Aserțiunea compară cu o valoare **exactă**, venită din cerință? | `assert result`, `assert len(x) > 0`, valoare recalculată cu formula din cod |
| Există paranteze în jurul aserțiunii? | `assert (a == b, "mesaj")` |
| Există `try/except` în test? | eșecul poate fi „înghițit” |
| Testele acoperă valorile-limită și datele invalide? | doar „calea fericită” |
| Dacă stric intenționat codul, pică măcar un test? | mutanți care supraviețuiesc |
| Testele sărite sau `xfail` au motiv și tichet? | `skip` fără `reason`, `xfail` fără ID de bug |

#### 🕵️ Ochiul de Tester: regula celor cinci minute

Înainte să accepți un set de teste generat de AI, dă-i cinci minute de „sabotaj”: schimbă un `<=` în `<`, șterge o rotunjire, inversează o condiție. Rulează testele după fiecare modificare. Dacă nimic nu pică, ai găsit o gaură și știi exact unde să adaugi testul care lipsește. Cinci minute de sabotaj valorează mai mult decât o oră de citit cod.

---

#### 🧪 Exercițiu de reflexie

Gândește-te la un al cincilea mutant pentru `apply_discount`, care să supraviețuiască **și** suitei întărite de mai sus (indiciu: ce se întâmplă cu un procent între 100 și 101, sau cu un preț de exact 0?). Ce test ai adăuga ca să-l ucizi?

## Capitolul 7: 💻 Provocări Practice de Cod

::: info 🧠 Perspectivă
Provocările din această sesiune sunt diferite de cele de până acum: în două dintre ele **tu scrii testele**, iar codul de verificare îți testează... testele, rulându-le pe variante stricate ale aplicației. Asta este munca reală a unui inginer de automatizare. Lucrează local: creează câte un fișier `test_provocare_N.py`, copiază în el codul de pornire, completează-l, apoi adaugă la final testele de verificare și rulează fișierul cu `python test_provocare_N.py` (sau cu `pytest -q test_provocare_N.py`, ca să-ți ruleze și propriile teste). Soluțiile complete sunt în Anexă.
:::


### 7.1 Provocarea 1: suita de teste pentru apply_discount

**Scenariu:** ai primit funcția `apply_discount` și trebuie să-i scrii suita de teste unitare.

**Cerință:** scrie **cel puțin șase** funcții de test (`test_...`) care trec pe implementarea corectă și care, împreună, ucid toți cei cinci mutanți din testele de verificare. Folosește `pytest.raises` pentru datele invalide.

```python
# Cod de pornire – Provocarea 1
import pytest


def apply_discount(price: float, percent: float) -> float:
    """Prețul după o reducere procentuală, rotunjit la 2 zecimale."""
    if price < 0:
        raise ValueError(f"Prețul nu poate fi negativ: {price}")
    if not 0 <= percent <= 100:
        raise ValueError(f"Procentul trebuie să fie între 0 și 100, nu {percent}")
    return round(price * (100 - percent) / 100, 2)


# Scrie aici testele tale: test_..., test_..., (cel puțin 6)
def test_exemplu():
    pass
```

```python
# Teste de verificare – Provocarea 1
_REAL = apply_discount

def _m_fara_rotunjire(price, percent):
    if price < 0 or not 0 <= percent <= 100:
        return _REAL(price, percent)
    return price * (100 - percent) / 100

def _m_100_respins(price, percent):
    if percent == 100:
        raise ValueError("procent")
    return _REAL(price, percent)

def _m_peste_100_acceptat(price, percent):
    if 100 < percent <= 200:
        return 0.0
    return _REAL(price, percent)

def _m_pret_negativ_acceptat(price, percent):
    if price < 0 and 0 <= percent <= 100:
        return round(price * (100 - percent) / 100, 2)
    return _REAL(price, percent)

def _m_scadere_absoluta(price, percent):
    if price < 0 or not 0 <= percent <= 100:
        return _REAL(price, percent)
    return round(price - percent, 2)

_MUTANTS = {"fără rotunjire": _m_fara_rotunjire, "100% respins": _m_100_respins,
            "procent peste 100 acceptat": _m_peste_100_acceptat,
            "preț negativ acceptat": _m_pret_negativ_acceptat, "scădere absolută": _m_scadere_absoluta}
_tests = [f for n, f in list(globals().items()) if n.startswith("test_") and callable(f)]
assert len(_tests) >= 6, f"ai doar {len(_tests)} teste; scrie cel puțin 6"
def _suite_passes(impl):
    globals()["apply_discount"] = impl
    try:
        for t in _tests:
            try:
                t()
            except BaseException:
                return False
        return True
    finally:
        globals()["apply_discount"] = _REAL
assert _suite_passes(_REAL), "testele trebuie să treacă pe implementarea corectă"
_survivors = [name for name, m in _MUTANTS.items() if _suite_passes(m)]
assert not _survivors, f"mutanți care supraviețuiesc: {_survivors}"
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** gândește-te la fiecare mutant în parte: ce valoare de intrare ar da un rezultat diferit? Ai nevoie de o valoare care cere rotunjire, de limitele 0% și 100%, de un procent puțin peste 100 și de un preț negativ.

### 7.2 Provocarea 2: implementează după teste (TDD)

**Scenariu:** echipa de produs a definit regulile de livrare, iar un coleg a scris deja testele. Tu scrii funcția, până când testele trec. Este ciclul clasic din *Test-Driven Development*: întâi testul (roșu), apoi codul (verde).

**Reguli pentru `shipping_cost(weight_kg, country="RO", express=False)`:**

- România (`RO`): 15 lei pentru cel mult 2 kg, plus 5 lei pentru fiecare kilogram suplimentar **început**;
- țări UE livrabile (`DE`, `FR`, `IT`, `HU`, `BG`): 45 lei pentru cel mult 2 kg, plus 10 lei pentru fiecare kilogram suplimentar început;
- `express=True` înmulțește costul cu 1,5; rezultatul se rotunjește la 2 zecimale;
- codul țării nu ține cont de majuscule și de spațiile de la capete;
- o greutate mai mică sau egală cu 0 aruncă `ValueError` cu mesajul „Greutatea trebuie să fie pozitivă”; o țară nelivrabilă aruncă `ValueError` cu mesajul „Țară nelivrabilă: XX”.

```python
# Cod de pornire – Provocarea 2
import math
import pytest


def shipping_cost(weight_kg: float, country: str = "RO", express: bool = False) -> float:
    # 1. Validează greutatea și normalizează codul țării
    # 2. Alege tariful de bază și tariful pe kilogram suplimentar
    # 3. Kilogramele suplimentare începute: math.ceil(weight_kg - 2), dacă weight_kg > 2
    # 4. Aplică express și rotunjește la 2 zecimale
    pass
```

```python
# Teste de verificare – Provocarea 2
assert shipping_cost(1.5) == 15.0
assert shipping_cost(2) == 15.0                       # valoarea-limită: exact 2 kg
assert shipping_cost(2.01) == 20.0                    # un kilogram suplimentar început
assert shipping_cost(4.5) == 30.0                     # 2,5 kg suplimentare -> 3 kg începute
assert shipping_cost(3, "de") == 55.0
assert shipping_cost(2, express=True) == pytest.approx(22.5)
assert shipping_cost(5, " fr ", express=True) == pytest.approx(112.5)
with pytest.raises(ValueError, match="pozitivă"):
    shipping_cost(0)
with pytest.raises(ValueError, match="Țară nelivrabilă: US"):
    shipping_cost(1, "us")
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** ține tarifele într-un dicționar, de exemplu `RATES = {"RO": (15.0, 5.0), "DE": (45.0, 10.0), ...}`. Așa, o țară nouă se adaugă cu un rând, iar testele nu se schimbă.

### 7.3 Provocarea 3: repară testele generate de AI

**Scenariu:** un asistent AI a scris patru teste pentru funcția `apply_coupon`. Toate trec. Problema este că ar trece și pe o implementare complet greșită.

**Cerință:** rescrie cele patru teste astfel încât să verifice corect cerința (QA10 = 10% reducere, QA20 = 20%, codul nu ține cont de majuscule, un cod necunoscut aruncă `ValueError`). Testele de verificare le rulează pe implementarea corectă (trebuie să treacă) și pe patru implementări stricate (trebuie să pice).

```python
# Cod de pornire – Provocarea 3
import pytest

COUPONS = {"QA10": 10, "QA20": 20}


def apply_coupon(total: float, code: str) -> float:
    key = code.strip().upper()
    if key not in COUPONS:
        raise ValueError(f"Cupon invalid: {code}")
    return round(total * (100 - COUPONS[key]) / 100, 2)


# Testele generate de AI – repară-le pe toate patru, păstrând numele
def test_qa10():
    assert (apply_coupon(100.0, "QA10") == 90.0, "QA10 trebuie să dea 10%")

def test_qa20():
    result = apply_coupon(100.0, "QA20")

def test_cupon_invalid():
    try:
        apply_coupon(100.0, "FAKE")
    except ValueError:
        pass

def test_majuscule():
    assert apply_coupon(100.0, "qa10")
```

```python
# Teste de verificare – Provocarea 3
_REAL = apply_coupon
_BROKEN = {
    "QA10 fără reducere": lambda t, c: t if c.strip().upper() == "QA10" else _REAL(t, c),
    "QA20 dă doar 10%": lambda t, c: _REAL(t, "QA10") if c.strip().upper() == "QA20" else _REAL(t, c),
    "cod necunoscut acceptat": lambda t, c: _REAL(t, c) if c.strip().upper() in COUPONS else t,
    "litere mici ignorate": lambda t, c: t if c != c.upper() else _REAL(t, c),
}
_tests = [test_qa10, test_qa20, test_cupon_invalid, test_majuscule]
def _all_pass(impl):
    globals()["apply_coupon"] = impl
    try:
        for t in _tests:
            try:
                t()
            except BaseException:
                return False
        return True
    finally:
        globals()["apply_coupon"] = _REAL
assert _all_pass(_REAL), "testele reparate trebuie să treacă pe implementarea corectă"
_survivors = [name for name, impl in _BROKEN.items() if _all_pass(impl)]
assert not _survivors, f"implementări greșite nedetectate: {_survivors}"
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** fiecare test original are câte unul dintre tiparele din Capitolul 6: tuplu, aserțiune lipsă, eșec „înghițit”, aserțiune vagă.

### 7.4 Provocarea 4: etichetează suita cu marcaje

**Scenariu:** suita de checkout a crescut, iar echipa vrea s-o poată rula pe bucăți. Testele sunt scrise; lipsesc marcajele și configurarea.

**Cerință:**

- `test_login_admin` și `test_plata_card` → marcajele `smoke` **și** `regression`;
- `test_istoric_comenzi` → doar `regression`;
- `test_export_factura_pdf` → `xfail` strict, cu motivul „BUG-342: PDF-ul nu conține TVA”;
- `test_plata_paypal` → `skip`, cu un motiv (PayPal nu este configurat în mediul de test);
- textul `PYTEST_INI` trebuie să înregistreze marcajele `smoke` și `regression` și să activeze `strict_markers = true`.

```python
# Cod de pornire – Provocarea 4
import pytest

PYTEST_INI = """
[pytest]
testpaths = tests
"""


def test_login_admin():
    assert "Admin".lower() == "admin"

def test_plata_card():
    assert round(100 * 1.21, 2) == 121.0

def test_istoric_comenzi():
    assert sorted([3, 1, 2]) == [1, 2, 3]

def test_export_factura_pdf():
    assert "TVA" in "Factura nr. 17 - total 121,00 lei"

def test_plata_paypal():
    raise RuntimeError("PayPal nu este disponibil")
```

```python
# Teste de verificare – Provocarea 4
def _names(func):
    return sorted(m.name for m in getattr(func, "pytestmark", []))
def _mark(func, name):
    return [m for m in getattr(func, "pytestmark", []) if m.name == name][0]
assert _names(test_login_admin) == ["regression", "smoke"]
assert _names(test_plata_card) == ["regression", "smoke"]
assert _names(test_istoric_comenzi) == ["regression"]
xf = _mark(test_export_factura_pdf, "xfail")
assert xf.kwargs.get("strict") is True and "BUG-342" in xf.kwargs.get("reason", "")
assert _mark(test_plata_paypal, "skip").kwargs.get("reason")
assert "strict_markers = true" in PYTEST_INI
assert "smoke:" in PYTEST_INI and "regression:" in PYTEST_INI
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** marcajele se citesc de jos în sus, dar ordinea lor nu contează pentru pytest. Rulează apoi local `pytest -m smoke -v` și `pytest -m "regression and not smoke" -v` și verifică singur ce teste se selectează.

#### 🕵️ Ochiul de Tester: verificarea de la Provocarea 1 este, ea însăși, un mic framework

Uită-te încă o dată la testele de verificare ale Provocării 1. Ele fac, pe scurt, ce face un instrument de *mutation testing*: înlocuiesc funcția testată cu variante stricate, rulează suita ta și numără supraviețuitorii. Nu ai nevoie de un instrument special ca să aplici ideea: câteva funcții mici și o buclă sunt suficiente pentru a demonstra, unui coleg sceptic, că o suită este bună sau că are găuri.

## Capitolul 8: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Din această sesiune, testele tale nu mai sunt scripturi pe care le pornești de mână: sunt o **suită** pe care un instrument o descoperă, o rulează, o filtrează și o raportează. Tot ce urmează în curs se bazează pe asta: în Sesiunea 6 vom pregăti datele de test cu *fixtures* și vom rula același test pe zeci de combinații cu `parametrize`, în Sesiunea 7 vom testa API-uri reale, iar din Sesiunea 8 vom controla browserul. Toate vor fi teste pytest.
:::


### 8.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| pytest vs. `unittest` | funcții simple și `assert`; pytest rulează și teste `unittest` | rescrierea unei suite vechi care funcționează |
| Descoperirea testelor | `test_*.py`, funcții `test*`, clase `Test*` fără `__init__` | teste cu nume greșit, care nu rulează niciodată |
| Structura proiectului | `src/` + `tests/` + `pytest.ini` | mai multe fișiere de configurare în paralel |
| `pytest.ini` | `pythonpath`, `testpaths`, `addopts`, `strict_markers`, `markers` | opțiuni de lucru local (`-k`, `-x`) uitate în `addopts` |
| Aserțiuni native | `assert` rescris de pytest, cu valori intermediare | `assert (a == b, "mesaj")` |
| Rapoarte de eșec | `>` instrucțiunea, `E` explicația, fișier:rând, rezumat | a crede că orice test roșu e un bug în aplicație |
| `pytest.raises` | tipul excepției + `match` (regex) | `try/except` care înghite eșecul |
| `pytest.approx` | toleranță relativă `1e-6` implicit; `rel` și `abs` | `==` pe `float` |
| Linia de comandă | `-q`, `-v`, `-s`, `-k`, `-m`, `-x`, `--lf`, `--co`, `-ra` | selecții „parțiale” în CI |
| Marcaje | `smoke`, `regression`, `slow`, înregistrate și stricte | marcaje scrise greșit, ignorate pe tăcute |
| `skip` / `skipif` | mereu cu `reason` | teste sărite fără motiv, uitate ani de zile |
| `xfail` | bug cunoscut, cu ID de tichet și `strict=True` | `xfail` ca loc de ascuns eșecurile |
| *Mutation testing* | strici codul intenționat și verifici că testele pică | suite verzi care nu testează nimic |

### 8.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 7, local, în proiectul de portofoliu. Pune fiecare soluție într-un fișier separat din `tests/unit/`.
2. **Repară testul învechit** `test_total_cu_tva_standard` din `test_pricing.py`, astfel încât să nu mai depindă de o cotă de TVA scrisă direct în valoarea așteptată (indiciu: folosește `VAT_RATE` sau calculează valoarea din cerință, explicit, în test).
3. **Fă suita stabilă în CI**: activează `strict_markers` și verifică, cu `pytest --co -q | tail -1` (sau `Select-Object -Last 1` în PowerShell), câte teste sunt colectate. Notează numărul: din Sesiunea 10 îl vom urmări automat.
4. **Un audit AI**: cere unui asistent AI „teste pytest pentru `order_total`”. Trece rezultatul prin lista de verificare din Capitolul 6 și rulează-l pe trei mutanți scriși de tine. Câți supraviețuiesc?
5. **Pregătire pentru Sesiunea 6**: uită-te la testele tale. Câte dintre ele repetă aceleași trei rânduri de pregătire? Câte sunt practic același test, cu alte date? Exact aceste probleme le vom rezolva cu *fixtures* și `@pytest.mark.parametrize`.

> 💡 Știai că? Codul complet al acestei sesiuni (modulul `src/qa_utils/pricing.py`, testele `tests/unit/test_pricing.py` și `tests/unit/test_checkout.py`, `pytest.ini`, codul de pornire al provocărilor, soluțiile și testele de verificare) se află în arhiva `QA_Python_Sesiunea_5_Cod_Sursa.zip`. După `pip install -r requirements.txt`, comanda `pytest` rulează totul. Atenție: testul `test_total_cu_tva_standard` pică intenționat, ca să poți exersa citirea raportului.

## Capitolul Bonus: Trei Bug-uri de Preț pe Care Un Test Le-ar Fi Prins 💸

::: info 🧠 Perspectivă
Prețurile sunt, poate, cel mai sensibil tip de date dintr-o aplicație: o greșeală de o zecimală înseamnă bani reali, pierduți sau dați înapoi, în câteva minute. Cele trei incidente de mai jos au în comun faptul că fiecare încalcă o regulă de business simplă, care putea fi scrisă ca un test: un preț nu scade sub un prag, o valoare afișată este egală cu valoarea calculată, un bilet de clasa întâi nu costă mai puțin decât unul de clasa economică. Testerii le numesc **invarianți**: adevăruri care trebuie să rămână valabile oricare ar fi datele de intrare.
:::


### B.1 Amazon UK: o oră de produse la un penny (12 decembrie 2014)

Pe 12 decembrie 2014, cu două săptămâni înainte de Crăciun, prețurile a mii de produse vândute de comercianți independenți pe Amazon UK au scăzut, pentru aproximativ o oră, la **1 penny**. De vină nu era Amazon, ci un program de *repricing* al unei firme din Londonderry (Derry), RepricerExpress, pe care comercianții îl foloseau ca să-și ajusteze automat prețurile în funcție de concurență. Un defect al programului a împins prețurile la valoarea minimă posibilă.

Comenzile au fost procesate automat, iar, potrivit relatărilor din presa britanică, multe produse fuseseră deja preluate pentru livrare înainte ca greșeala să fie oprită. Unii comercianți mici, afaceri de familie, au relatat pierderi de zeci de mii de lire sterline. Compania producătoare și-a cerut public scuze.

![Foto 3 — Moneda de un penny, prețul la care au ajuns mii de produse](/images/sessions/python-for-testing/photos/py_s5_penny.jpg)
<span class="image-caption">**Foto 3** — Moneda britanică de un penny (aici, versiunea din 1971, primul an al sistemului zecimal). În decembrie 2014, pentru aproximativ o oră, aceasta a fost valoarea afișată pentru mii de produse de pe Amazon UK. Sursa: brismike (Numista), Wikimedia Commons, domeniu public.</span>

Pentru un tester, lecția este una de **valori-limită și invarianți**. Un algoritm de repricing are, prin natura lui, o direcție periculoasă: „scade prețul cât timp concurența e mai ieftină”. Testul care ar fi prins problema este banal: „prețul calculat nu coboară niciodată sub pragul minim configurat de vânzător”, verificat atât pe cazuri obișnuite, cât și pe cazuri extreme (concurent cu preț 0, concurent cu preț negativ, lipsa datelor despre concurență).

### B.2 Excel 2007: 850 × 77,1 = 100.000 (septembrie 2007)

În septembrie 2007, utilizatorii au observat că Excel 2007 afișa, pentru formula `=850*77.1`, rezultatul **100.000**, în loc de 65.535. Ciudățenia a devenit și mai interesantă când cineva a înmulțit rezultatul cu 2: Excel a afișat corect 131.070. Valoarea **calculată** era, deci, corectă; greșită era doar **afișarea** ei.

Microsoft a confirmat că era o eroare de **afișare**: defectul se afla în codul care transformă numărul binar în text, pentru ecran, și apărea doar pentru câteva valori extrem de apropiate de 65.535 și 65.536, adică de 2¹⁶. Corecția a fost publicată la câteva săptămâni după descoperire, în toamna lui 2007.

Lecția este dublă. Întâi, **stratul de calcul și stratul de afișare se testează separat**, exact cum am separat `order_total` (calculul) de `format_price_ro` (afișarea) în această sesiune. Apoi, valorile din jurul puterilor lui 2 (255/256, 65.535/65.536, 2.147.483.647) sunt valori-limită clasice pentru software și merită mereu un test, chiar dacă cerința nu le menționează.

### B.3 Cathay Pacific: clasa întâi la preț de clasa economică (1 ianuarie 2019)

În noaptea de Revelion dintre 2018 și 2019, compania aeriană Cathay Pacific a pus în vânzare, din greșeală, bilete de clasa întâi și de clasa business din Vietnam către orașe din America de Nord la prețuri de aproximativ **675 de dolari** dus-întors, în condițiile în care tariful obișnuit putea ajunge, potrivit presei, la aproximativ 16.000 de dolari. Vânzătorii de „chilipiruri” din comunitățile de călătorii au observat rapid tariful și au cumpărat bilete înainte ca acesta să fie retras.

Compania a anunțat ulterior că va onora biletele deja emise, transformând, cu eleganță, o greșeală costisitoare într-un gest de imagine.

![Foto 4 — Un Airbus A350 al companiei Cathay Pacific](/images/sessions/python-for-testing/photos/py_s5_cathay.jpg)
<span class="image-caption">**Foto 4** — Un Airbus A350-900 al companiei Cathay Pacific, la aeroportul din Düsseldorf, în decembrie 2017. Un an mai târziu, compania avea să vândă, din greșeală, locuri de clasa întâi la prețul unor bilete economice. Sursa: BriYYZ, Wikimedia Commons, licență CC BY-SA 2.0.</span>

Pentru testare, cazul ilustrează puterea **testelor de invariant de business**: indiferent de rută, dată sau promoție, un bilet de clasa întâi nu trebuie să coste mai puțin decât unul de clasa business, iar acesta nu trebuie să coste mai puțin decât unul economic. Un astfel de test nu are nevoie să știe prețul „corect”; are nevoie doar de o relație care trebuie să fie mereu adevărată.

![Fig. 13 — Trei invarianți care ar fi prins trei incidente](/images/sessions/python-for-testing/py_s5/fig13_price_invariants.png)
<span class="image-caption">**Fig. 13** — Trei invarianți care ar fi prins trei incidente:</span>

- **Pragul minim (Amazon, 2014)**: `price >= min_price`, pentru orice combinație de prețuri ale concurenței.
- **Afișare = calcul (Excel, 2007)**: `parse(format(value)) == value`, inclusiv pentru valorile din jurul lui 2¹⁶.
- **Ordinea claselor (Cathay Pacific, 2019)**: `first >= business >= economy`, pentru fiecare rută și fiecare dată.
- **Pentru tester**: invarianții sunt teste ieftine, care nu depind de un rezultat exact și care prind clase întregi de defecte. În Sesiunea 6 îi vom rula pe zeci de combinații de date, cu `parametrize`.

::: tip 💡 Analogia QualiAdept: „Bunul-simț al casierului”
Un casier cu experiență nu calculează în minte fiecare bon, dar observă imediat când un televizor costă un leu sau când un bon de 50 de lei are rest de 200. Nu știe valoarea exactă, dar știe ce **nu** poate fi adevărat. Testele de invariant sunt bunul-simț al casierului, pus în cod: nu înlocuiesc testele exacte, dar prind absurditățile pe care testele exacte, scrise doar pentru cazurile „normale”, le ratează.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte. La Provocările 1 și 3, mai ales, există multe suite bune: important este ca testele tale să treacă pe codul corect și să pice pe fiecare variantă stricată. Fiecare soluție presupune că ai rulat înainte codul de pornire al provocării.
:::


### A.1 Soluția Provocării 1

```python
def test_fara_reducere():
    assert apply_discount(250.0, 0) == 250.0

def test_reducere_10_la_suta():
    assert apply_discount(200.0, 10) == 180.0

def test_rotunjire_la_doua_zecimale():
    assert apply_discount(19.99, 15) == 16.99

def test_reducere_totala():
    assert apply_discount(99.99, 100) == 0.0

def test_procent_peste_100():
    with pytest.raises(ValueError, match="între 0 și 100"):
        apply_discount(100.0, 100.5)

def test_procent_negativ():
    with pytest.raises(ValueError):
        apply_discount(100.0, -1)

def test_pret_negativ():
    with pytest.raises(ValueError, match="negativ"):
        apply_discount(-0.01, 10)
```

### A.2 Soluția Provocării 2

```python
RATES = {"RO": (15.0, 5.0), "DE": (45.0, 10.0), "FR": (45.0, 10.0),
         "IT": (45.0, 10.0), "HU": (45.0, 10.0), "BG": (45.0, 10.0)}


def shipping_cost(weight_kg: float, country: str = "RO", express: bool = False) -> float:
    if weight_kg <= 0:
        raise ValueError("Greutatea trebuie să fie pozitivă")
    code = country.strip().upper()
    if code not in RATES:
        raise ValueError(f"Țară nelivrabilă: {code}")
    base, per_kg = RATES[code]
    extra_kg = math.ceil(weight_kg - 2) if weight_kg > 2 else 0
    cost = base + extra_kg * per_kg
    if express:
        cost *= 1.5
    return round(cost, 2)
```

### A.3 Soluția Provocării 3

```python
def test_qa10():
    assert apply_coupon(100.0, "QA10") == 90.0, "QA10 trebuie să dea 10%"

def test_qa20():
    assert apply_coupon(100.0, "QA20") == 80.0

def test_cupon_invalid():
    with pytest.raises(ValueError, match="Cupon invalid"):
        apply_coupon(100.0, "FAKE")

def test_majuscule():
    assert apply_coupon(100.0, "qa10") == 90.0
```

### A.4 Soluția Provocării 4

```python
PYTEST_INI = """
[pytest]
testpaths = tests
strict_markers = true
markers =
    smoke: teste critice, rulate la fiecare commit
    regression: suita completă de regresie
"""


@pytest.mark.smoke
@pytest.mark.regression
def test_login_admin():
    assert "Admin".lower() == "admin"

@pytest.mark.smoke
@pytest.mark.regression
def test_plata_card():
    assert round(100 * 1.21, 2) == 121.0

@pytest.mark.regression
def test_istoric_comenzi():
    assert sorted([3, 1, 2]) == [1, 2, 3]

@pytest.mark.xfail(reason="BUG-342: PDF-ul nu conține TVA", strict=True)
def test_export_factura_pdf():
    assert "TVA" in "Factura nr. 17 - total 121,00 lei"

@pytest.mark.skip(reason="PayPal nu este configurat în mediul de test")
def test_plata_paypal():
    raise RuntimeError("PayPal nu este disponibil")
```

> 💡 Știai că? Toate soluțiile de mai sus, împreună cu testele de verificare din Capitolul 7, se află în arhiva cu codul sursă, în folderele `solutii/` și `tests/`. În proiectul de portofoliu, Provocarea 4 este și un exemplu de lucru pentru marcajele pe care le vom folosi în CI, în Sesiunea 10.

<script setup>
const challenge1Initial = `def calculate_final_price(subtotal: float, coupon: str | None = None) -> float:
    # TODO: Dacă subtotal < 0, aruncă ValueError("Subtotal invalid")
    # TODO: Dacă subtotal >= 100.0, aplică 10% reducere (* 0.90)
    # TODO: Dacă coupon == "VIP20", aplică încă 20% reducere (* 0.80)
    # TODO: Returnează rezultatul rotunjit la 2 zecimale
    pass

print("La 100.0:", calculate_final_price(100.0))
print("La 150.0 + VIP20:", calculate_final_price(150.0, "VIP20"))
`

const challenge1TestCases = [
  {
    "name": "Prag exact 100.0 (boundary >=)",
    "call": "calculate_final_price(100.0)",
    "expected": 90.0
  },
  {
    "name": "Sub prag 99.99 (fără reducere)",
    "call": "calculate_final_price(99.99)",
    "expected": 99.99
  },
  {
    "name": "Peste prag + cupon VIP20",
    "call": "calculate_final_price(150.0, 'VIP20')",
    "expected": 108.0
  },
  {
    "name": "Cupon necunoscut ignorat",
    "call": "calculate_final_price(200.0, 'INVALID')",
    "expected": 180.0
  }
]

const challenge1Solution = `def calculate_final_price(subtotal: float, coupon: str | None = None) -> float:
    if subtotal < 0:
        raise ValueError("Subtotal invalid")
    price = subtotal
    if subtotal >= 100.0:
        price *= 0.90
    if coupon == "VIP20":
        price *= 0.80
    return round(price, 2)
`

const challenge2Initial = `def classify_test_outcomes(results: list[str]) -> dict[str, int]:
    # TODO: Mapează:
    # 'pass' -> 'passed'
    # 'assert_fail' -> 'failed'
    # 'exception' -> 'errors'
    # 'skip' -> 'skipped'
    pass

sample = ['pass', 'pass', 'assert_fail', 'exception', 'skip']
print(classify_test_outcomes(sample))
`

const challenge2TestCases = [
  {
    "name": "Mix complet de rezultate",
    "call": "classify_test_outcomes(['pass', 'pass', 'assert_fail', 'exception', 'skip'])",
    "expected": {
      "passed": 2,
      "failed": 1,
      "errors": 1,
      "skipped": 1
    }
  },
  {
    "name": "Suită 100% verde",
    "call": "classify_test_outcomes(['pass', 'pass', 'pass'])",
    "expected": {
      "passed": 3,
      "failed": 0,
      "errors": 0,
      "skipped": 0
    }
  },
  {
    "name": "Listă goală",
    "call": "classify_test_outcomes([])",
    "expected": {
      "passed": 0,
      "failed": 0,
      "errors": 0,
      "skipped": 0
    }
  }
]

const challenge2Solution = `def classify_test_outcomes(results: list[str]) -> dict[str, int]:
    mapping = {
        "pass": "passed",
        "assert_fail": "failed",
        "exception": "errors",
        "skip": "skipped",
    }
    counts = {"passed": 0, "failed": 0, "errors": 0, "skipped": 0}
    for item in results:
        if item in mapping:
            counts[mapping[item]] += 1
    return counts
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează conceptele de **pytest, aserțiuni și cazuri-limită** direct în browser folosind compilatorul interactiv de mai jos. Codul și progresul tău se salvează automat.

### Provocarea 1: Calculator de Preț cu Prag de Reducere & Cupon
**Scenariu:** Specificația spune: comenzile cu `subtotal >= 100.0` primesc automat **10% reducere**. Dacă se aplică și cuponul `"VIP20"`, se scade încă **20%** din prețul rămas. Pentru `subtotal < 0` se aruncă `ValueError`.  
**Cerință:** Implementează `calculate_final_price(subtotal, coupon=None)` și returnează prețul rotunjit la 2 zecimale (`round(..., 2)`).

<PythonCompiler
  challenge-id="py-s5-c1"
  title="Provocarea 1: Calculator de Preț cu Prag de Reducere &amp; Cupon"
  description="Implementează logica de preț respectând exact pragul-limită &gt;= 100.0 și rotunjirea la 2 zecimale."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Verifică întâi subtotal &lt; 0 -&gt; raise ValueError. Aplică * 0.90 dacă subtotal &gt;= 100.0, apoi * 0.80 dacă coupon == 'VIP20', și returnează round(price, 2)."
/>

---

### Provocarea 2: Mini Test Runner cu Clasificare Pass / Fail / Error
**Scenariu:** Un runner precum `pytest` face diferența între un test care **trece** (`passed`), un test care **pică o aserțiune** (`AssertionError` -> `failed`) și un test care **crapă cu altă excepție** (`errors`).  
**Cerință:** Completează `classify_test_outcomes(results)` care primește o listă de string-uri de stare (`'pass'`, `'assert_fail'`, `'exception'`, `'skip'`) și returnează un dicționar cu numărul fiecărei categorii (`passed`, `failed`, `errors`, `skipped`).

<PythonCompiler
  challenge-id="py-s5-c2"
  title="Provocarea 2: Mini Test Runner cu Clasificare Pass / Fail / Error"
  description="Agregă rezultatele unei rulări pytest în categorii standard: passed, failed, errors, skipped."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Inițializează counts = {'passed': 0, 'failed': 0, 'errors': 0, 'skipped': 0} și mapează fiecare status din listă."
/>
