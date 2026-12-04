# Sesiunea 6: Fixtures, Parametrizare & Fișiere de Configurare

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-6-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce este un **fixture** în pytest și de ce a înlocuit modelul clasic `setUp` / `tearDown`;
- scrii fixture-uri cu `yield`, care pregătesc datele **și** fac curățenie după test, chiar dacă testul pică;
- alegi corect **scope-ul** unui fixture (`function`, `class`, `module`, `session`) și eviți capcana stării comune între teste;
- organizezi fixture-urile comune ale echipei în fișiere **`conftest.py`** și adaugi opțiuni proprii în linia de comandă (`--env`);
- transformi un singur test în zeci de scenarii cu **`@pytest.mark.parametrize`**, cu ID-uri lizibile și cazuri cunoscute marcate `xfail`;
- construiești **teste conduse de date** (data-driven), cu scenariile citite dintr-un fișier JSON;
- configurezi proiectul cu **`pytest.ini`**, fișiere de mediu (`dev`, `staging`, `prod`) și **`requirements.txt`**, fără să pui parole în cod;
- rezolvi patru provocări practice inspirate din proiecte reale de automatizare.
:::

> 💡 Știai că? Tot codul din această sesiune face parte din proiectul cursului, `qualiadept-python-for-testing`, și a fost rulat înainte de a fi inclus aici. Ieșirile din terminal pe care le vezi (`$ pytest ...`) sunt cele produse de rularea efectivă a testelor. Pe calculatorul tău, antetul cu versiunile (platformă, Python, pytest) și duratele vor arăta puțin altfel; rezultatele (`passed`, `failed`, `xfailed`) trebuie să fie aceleași.

---

## Capitolul 1: De la setUp/tearDown la Fixtures – Cum Pregătim Terenul pentru un Test 🧰

::: info 🧠 Perspectivă
În Sesiunea 5 am scris primele teste cu pytest: funcții simple, care încep cu `test_`, cu aserțiuni native `assert`. Testele acelea aveau un lux pe care testele reale rareori îl au: nu aveau nevoie de nimic înainte să ruleze. Un test real de login are nevoie de o aplicație pornită, de utilizatori de test, poate de o sesiune deschisă, iar la final cineva trebuie să șteargă datele create. În QA Manual (Sesiunea 2) am numit asta **precondiții** și **postcondiții** ale unui caz de test. În automatizare, partea aceasta se numește **test fixture**, iar felul în care pytest o rezolvă este, probabil, cel mai important motiv pentru care a devenit standardul industriei.
:::


### 1.1 Problema: aceeași pregătire, copiată în fiecare test

Să pornim de la un exemplu pe care îl vei întâlni des în proiectele începătorilor. Aplicația de testat este un serviciu de autentificare simplificat, `AuthService`, care imită regulile unui modul de login real (OrangeHRM, de exemplu): numele de utilizator nu ține cont de majuscule, parola da, iar după trei parole greșite contul se blochează. Fiecare test își construiește singur serviciul și utilizatorii:

```python
# fișier: examples/s6/test_without_fixtures.py
"""Anti-exemplu: aceeași pregătire, copiată în fiecare test (Sesiunea 6, Capitolul 1)."""
import pytest

from src.qa_utils.auth import AuthError, AuthService


def test_admin_can_log_in():
    service = AuthService()
    service.register("Admin", "QaAdmin#2026", role="Admin")
    token = service.login("Admin", "QaAdmin#2026")
    assert service.whoami(token) == "admin"


def test_wrong_password_is_rejected():
    service = AuthService()
    service.register("Admin", "QaAdmin#2026", role="Admin")
    with pytest.raises(AuthError):
        service.login("Admin", "parola-gresita")


def test_inactive_user_is_rejected():
    service = AuthService()
    service.register("fost.angajat", "Plecat#2024", active=False)
    with pytest.raises(AuthError):
        service.login("fost.angajat", "Plecat#2024")
```

Testele trec, dar uită-te la ele cu ochi de tester:

- **Codul de pregătire se repetă** în fiecare test. Dacă mâine parola adminului din mediul de test se schimbă, o modifici în trei locuri (sau în trei sute).
- **Intenția testului se pierde.** Din cinci rânduri, doar două spun ce verificăm. Restul e „schelă”.
- **Nu există curățenie.** Dacă serviciul ar fi o bază de date reală, fiecare rulare ar lăsa în urmă utilizatori de test.

### 1.2 Cele patru faze ale unui test automat

Orice test bine scris, indiferent de limbaj, trece prin aceleași patru faze. Literatura de specialitate (Gerard Meszaros, *xUnit Test Patterns*) le numește **four-phase test**:

![Fig. 1 — Cele patru faze ale unui test automat](/images/sessions/python-for-testing/py_s6/fig02_four_phases.png)
<span class="image-caption">**Fig. 1** — Cele patru faze ale unui test automat:</span>

- **Setup**: pregătim „lumea” de care are nevoie testul: aplicația, utilizatorii, datele, o sesiune deschisă.
- **Exercise**: executăm acțiunea pe care o testăm, de exemplu `login("Admin", ...)`.
- **Verify**: comparăm rezultatul obținut cu cel așteptat, cu `assert`.
- **Teardown**: curățăm ce am creat, ca următorul test să pornească de la zero.
- **Arrange – Act – Assert (AAA)**, tiparul pe care l-ai văzut în Sesiunea 5, este același lucru, cu teardown-ul subînțeles.

Fazele **Exercise** și **Verify** sunt unice pentru fiecare test. **Setup** și **Teardown**, în schimb, se repetă aproape identic de la un test la altul. Exact pe ele vrem să le scoatem din test și să le punem într-un loc comun.

### 1.3 Modelul clasic xUnit: `setUp()` și `tearDown()`

Prima soluție larg răspândită a venit de la **Kent Beck**, care a scris în anii '90 framework-ul de testare SUnit pentru limbajul Smalltalk și apoi, împreună cu Erich Gamma, JUnit pentru Java. Familia aceasta de framework-uri se numește **xUnit**, iar modulul `unittest` din biblioteca standard Python face parte din ea. Ideea: testele stau într-o clasă, iar clasa are două metode speciale, `setUp()` (rulată înaintea fiecărui test) și `tearDown()` (rulată după fiecare test).

```python
import io
import unittest


class TestLoginUnittest(unittest.TestCase):
    def setUp(self):
        self.users = {"admin": "QaAdmin#2026"}
        print("setUp")

    def tearDown(self):
        self.users.clear()
        print("tearDown")

    def test_admin_password(self):
        print("  test_admin_password")
        self.assertEqual(self.users["admin"], "QaAdmin#2026")

    def test_unknown_user(self):
        print("  test_unknown_user")
        self.assertNotIn("nimeni", self.users)


suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestLoginUnittest)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(result.testsRun, "teste,", len(result.failures), "eșecuri")
# → setUp
# →   test_admin_password
# → tearDown
# → setUp
# →   test_unknown_user
# → tearDown
# → 2 teste, 0 eșecuri
```

Modelul funcționează, iar `unittest` este și azi folosit în multe proiecte. Are însă trei limitări care se simt pe măsură ce suita crește:

1. **Totul sau nimic.** `setUp()` pregătește *tot* ce ar putea avea nevoie *orice* test din clasă, chiar dacă un test folosește doar o parte.
2. **Moștenire în loc de compunere.** Ca să refolosești pregătirea, creezi clase de bază (`BaseApiTest`, `BaseUiTest`), iar ierarhiile acestea devin greu de urmărit.
3. **Un singur nivel de durată.** Vrei o conexiune creată o singură dată pentru toată rularea și un utilizator nou pentru fiecare test? În `unittest` ai `setUpClass` și `setUpModule`, dar combinarea lor devine repede incomodă.

![Foto 1 — Kent Beck, creatorul SUnit și co-autorul JUnit, vorbind în public în 2005](/images/sessions/python-for-testing/photos/py_s6_kent_beck.jpg)
<span class="image-caption">**Foto 1** — Kent Beck, creatorul SUnit și co-autorul JUnit, vorbind în public în 2005. Modelul `setUp` / `tearDown` propus de el stă la baza aproape tuturor framework-urilor de testare moderne, inclusiv `unittest` din Python. Beck este și unul dintre semnatarii *Agile Manifesto* (2001) și cel care a popularizat Test-Driven Development (TDD). Sursa: Barry Mulling, Wikimedia Commons, licență CC BY-SA 2.0.</span>

### 1.4 Ideea pytest: fixture = dependență cerută după nume

pytest a răsturnat modelul. În loc ca o clasă să pregătească totul, **fiecare test își declară dependențele ca parametri**. Dacă un test are un parametru numit `auth_service`, pytest caută un fixture cu acel nume, îl execută, iar valoarea returnată devine argumentul testului. Mecanismul se numește *dependency injection* (injectarea dependențelor), iar pentru tine ca tester înseamnă un lucru simplu: **testul cere ce îi trebuie, iar pytest i-l aduce**.

![Fig. 2 — De la setUp/tearDown la fixtures](/images/sessions/python-for-testing/py_s6/fig01_setup_vs_fixtures.png)
<span class="image-caption">**Fig. 2** — De la setUp/tearDown la fixtures:</span>

- **În stânga**, modelul xUnit: o singură metodă `setUp()` pregătește tot pentru toate testele clasei, iar `tearDown()` curăță tot.
- **În dreapta**, modelul pytest: fixture-uri mici, independente (`config`, `auth_service`, `admin_session`, `make_user`), fiecare cu o singură responsabilitate.
- **Fiecare test alege** exact fixture-urile de care are nevoie, după nume. Un test de login cere doar `auth_service`; un test de raport cere `admin_session`.
- **Fixture-urile se pot combina**: `admin_session` folosește la rândul lui `auth_service`. Vom vedea graful complet în Capitolul 2.

Iată aceleași teste din 1.1, rescrise cu un fixture. Fixture-ul `auth_service` stă în fișierul `conftest.py` de la rădăcina proiectului (despre care vorbim în Capitolul 4), iar testele doar îl cer:

```python
# fișier: conftest.py
@pytest.fixture(scope="session")
def users_data():
    """Utilizatorii de test, citiți din data/users.json."""
    with open(DATA_DIR / "users.json", encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture
def auth_service(users_data):
    """Un serviciu de autentificare NOU pentru fiecare test, cu utilizatorii de test."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service
```

```python
# fișier: tests/unit/test_auth_basic.py
@pytest.mark.smoke
def test_admin_can_log_in(auth_service):
    token = auth_service.login("Admin", "QaAdmin#2026")
    assert auth_service.whoami(token) == "admin"


@pytest.mark.smoke
def test_wrong_password_is_rejected(auth_service):
    with pytest.raises(AuthError) as exc_info:
        auth_service.login("Admin", "parola-gresita")
    assert exc_info.value.code == "INVALID_CREDENTIALS"
```

Testele au rămas cu esențialul: acțiunea și verificarea. Pregătirea are acum **un singur loc** în tot proiectul, iar fiecare test primește un serviciu **nou**, curat, deci nu se pot influența unul pe altul.

::: tip 💡 Analogia QualiAdept: „Mise en place”
În bucătăriile profesionale există o regulă sfântă numită *mise en place* („totul la locul lui”): înainte de serviciu, fiecare bucătar își pregătește ingredientele tăiate, cântărite și așezate în boluri, exact cum îi trebuie. Când vine comanda, gătește, nu mai caută ceapa prin cămară. Fixture-urile sunt *mise en place*-ul testelor: pregătirea se face o dată, într-un loc cunoscut, iar testul „gătește” doar scenariul. Iar la final, cineva spală bolurile: acela este teardown-ul.
:::


![Foto 2 — Mise en place într-o bucătărie profesională: ingredientele pregătite în boluri, înainte de serviciu](/images/sessions/python-for-testing/photos/py_s6_mise_en_place.jpg)
<span class="image-caption">**Foto 2** — Mise en place într-o bucătărie profesională: ingredientele pregătite în boluri, înainte de serviciu. Exact asta fac fixture-urile pentru testele tale: pregătesc datele, utilizatorii și sesiunile, ca testul să se ocupe doar de scenariu. Sursa: Charles Haynes, Wikimedia Commons, licență CC BY-SA 2.0.</span>

#### 🕵️ Ochiul de Tester: pregătirea ascunsă este un risc de calitate

Când pregătirea stă în fiecare test, apar două tipuri de defecte în suita de teste însăși. Primul: **copii care diverg**. Într-un test cineva actualizează parola adminului, în altul uită, iar testul „vechi” pică dintr-un motiv care nu are legătură cu aplicația. Al doilea: **teste care trec din motive greșite**. Dacă un test își creează singur utilizatorul cu alte drepturi decât cel real (de exemplu, uită să-l facă inactiv), testul poate trece fără să verifice nimic util. Un fixture comun înseamnă că toată echipa testează pe *aceleași* date de pornire, documentate într-un singur loc.

#### 🧪 Exercițiu de reflexie

Gândește-te la un caz de test manual pe care l-ai scris pentru OrangeHRM (de exemplu, „Un angajat ESS își poate trimite o cerere de concediu”). Scrie pe o foaie: care sunt precondițiile (ce trebuie să existe înainte), care este acțiunea, care este verificarea și ce ar trebui șters la final. Precondițiile și curățenia sunt candidații tăi pentru fixture-uri.

---

## Capitolul 2: Primul Fixture – Anatomie, yield și Curățenie 🧹

::: info 🧠 Perspectivă
Un fixture este, tehnic, o funcție Python obișnuită decorată cu `@pytest.fixture`. Tot ce ai învățat în Sesiunea 3 despre funcții (parametri, valori returnate, excepții) și în Sesiunea 4 despre obiecte se aplică direct. În acest capitol învățăm cele trei forme de bază: fixture-ul care **returnează** o valoare, fixture-ul care face **curățenie** cu `yield` și fixture-ul **fabrică**, care creează oricâte obiecte are nevoie testul.
:::


### 2.1 Anatomia unui fixture

```python
# fișier: conftest.py
@pytest.fixture
def auth_service(users_data):
    """Un serviciu de autentificare NOU pentru fiecare test, cu utilizatorii de test."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service
```

- **`@pytest.fixture`** transformă funcția într-un fixture. Fără decorator, pytest ar trata-o ca pe o funcție obișnuită.
- **Numele funcției** (`auth_service`) este numele după care testele cer fixture-ul. Alege-l ca pe numele unei variabile: substantiv, clar, fără prefixul `test_`.
- **Parametrii fixture-ului** (`users_data`) sunt, la rândul lor, alte fixture-uri. pytest le rezolvă recursiv.
- **Valoarea returnată** (`service`) este exact obiectul pe care îl primește testul.
- **Docstring-ul** apare în `pytest --fixtures`, comanda care listează toate fixture-urile disponibile. Merită scris.

> 💡 Știai că? Nu apelezi niciodată un fixture direct, ca pe o funcție (`auth_service()`). pytest îl apelează pentru tine. Dacă încerci să-l apelezi direct, pytest oprește testul cu o eroare care îți spune exact asta: fixture-urile se cer prin parametri.

### 2.2 `yield`: setup înainte, teardown după

Multe fixture-uri trebuie să facă și curățenie: să închidă o sesiune, să șteargă un fișier, să închidă un browser (Sesiunea 8). Pentru asta, în loc de `return`, folosim **`yield`**. Tot ce este *înainte* de `yield` este setup; valoarea de după `yield` ajunge la test; tot ce este *după* `yield` este teardown.

```python
# fișier: conftest.py
@pytest.fixture
def admin_session(auth_service):
    """Un administrator logat: setup = login, teardown = logout."""
    token = auth_service.login("Admin", "QaAdmin#2026")
    yield token
    auth_service.logout(token)
```

Ca să înțelegi ce face pytest „în culise”, iată același mecanism cu un generator Python simplu, fără pytest. `yield` oprește funcția la jumătate, iar `next()` o pornește mai departe:

```python
def admin_session():
    print("SETUP: login")
    token = "tok-0001"
    yield token
    print("TEARDOWN: logout")


gen = admin_session()
token = next(gen)          # pytest: rulează partea de SETUP și ia valoarea
print("TEST folosește", token)
next(gen, None)            # pytest: reia funcția după yield, adică TEARDOWN
# → SETUP: login
# → TEST folosește tok-0001
# → TEARDOWN: logout
```

![Fig. 3 — Viața unui fixture cu yield](/images/sessions/python-for-testing/py_s6/fig03_yield_lifecycle.png)
<span class="image-caption">**Fig. 3** — Viața unui fixture cu yield:</span>

- **SETUP**: pytest rulează codul fixture-ului până la `yield`. Aici logăm adminul.
- **TEST**: valoarea de la `yield` (token-ul) devine argumentul testului.
- **TEARDOWN**: după test, pytest reia fixture-ul exact de unde s-a oprit și rulează codul de după `yield`. Aici facem logout.
- **Testul pică?** Teardown-ul rulează oricum. Acesta este marele avantaj față de un `logout()` scris la finalul testului, care nu s-ar mai executa după un `assert` eșuat.
- **Setup-ul pică (excepție înainte de `yield`)?** Teardown-ul **nu** rulează, pentru că fixture-ul nu a ajuns la `yield`. De aceea, ce e înainte de `yield` trebuie să fie scurt și sigur. Revenim la asta în Provocarea 2.

### 2.3 Vezi singur ordinea: `pytest --setup-show`

pytest are o opțiune extrem de utilă pentru învățare și depanare: **`--setup-show`** afișează, pentru fiecare test, ce fixture-uri au fost create (`SETUP`) și distruse (`TEARDOWN`), cu scope-ul lor (`S` = session, `F` = function):

```text
$ pytest --setup-show tests/unit/test_auth_basic.py
======================== test session starts =========================
collected 5 items

tests/unit/test_auth_basic.py 
SETUP    S users_data
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_admin_can_log_in (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_wrong_password_is_rejected (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        SETUP    F admin_session (fixtures used: auth_service)
        tests/unit/test_auth_basic.py::test_admin_session_is_active (fixtures used: admin_session, auth_service, users_data).
        TEARDOWN F admin_session
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        SETUP    F make_user (fixtures used: auth_service)
        tests/unit/test_auth_basic.py::test_temporary_user_can_log_in (fixtures used: auth_service, make_user, users_data).
        TEARDOWN F make_user
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_account_locks_after_three_failures (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
TEARDOWN S users_data


========================= 5 passed in 0.07s ==========================
```

Citește ieșirea de sus în jos și vei vedea tot ce am discutat:

- **`users_data`** (scope `S`, sesiune) este creat **o singură dată**, la început, și distrus la final.
- **`auth_service`** (scope `F`, funcție) este creat și distrus **pentru fiecare test**: cinci teste, cinci servicii noi.
- **`admin_session`** apare doar la testul care îl cere și este distrus **înaintea** lui `auth_service`, de care depinde. Teardown-ul se face în ordinea inversă a creării, exact ca la un teanc de farfurii.
- **Punctul de la finalul fiecărei linii de test** înseamnă `PASSED`.

### 2.4 Fixture-uri care folosesc alte fixture-uri

Pentru că un fixture își poate cere dependențele prin parametri, fixture-urile formează un **graf**. pytest îl parcurge automat și creează fiecare fixture o singură dată pe durata lui de viață, chiar dacă mai mulți îl cer.

![Fig. 4 — Graful de fixtures din conftest.py](/images/sessions/python-for-testing/py_s6/fig04_fixture_graph.png)
<span class="image-caption">**Fig. 4** — Graful de fixtures din conftest.py:</span>

- **Săgețile** arată „cine pe cine folosește”: `admin_session` și `make_user` depind de `auth_service`, care depinde de `users_data`.
- **`request`** este un fixture special, oferit de pytest, prin care un fixture află detalii despre testul curent și despre opțiunile din linia de comandă. Îl folosește `config`.
- **O singură instanță pe test**: testul `test_admin_session_is_active` cere și `auth_service`, și `admin_session`. Ambele primesc **același** obiect `auth_service`, deci token-ul creat de `admin_session` este valid în serviciul folosit de test.

```python
# fișier: tests/unit/test_auth_basic.py
def test_admin_session_is_active(auth_service, admin_session):
    assert auth_service.whoami(admin_session) == "admin"
```

### 2.5 Fixture-ul fabrică: „factory as fixture”

Uneori testul nu știe dinainte câți utilizatori îi trebuie sau cu ce date. Soluția elegantă este un fixture care returnează **o funcție**: testul o apelează de câte ori vrea, iar fixture-ul ține minte tot ce a creat, ca să curețe la final.

```python
# fișier: conftest.py
@pytest.fixture
def make_user(auth_service):
    """Fabrică de utilizatori temporari: îi șterge pe toți la finalul testului."""
    created = []

    def _make_user(username, password="Temporar#123", role="ESS"):
        user = auth_service.register(username, password, role)
        created.append(user.username)
        return user

    yield _make_user
    for username in created:
        auth_service.delete_user(username)
```

```python
# fișier: tests/unit/test_auth_basic.py
def test_temporary_user_can_log_in(auth_service, make_user):
    user = make_user("tester.temporar")
    token = auth_service.login(user.username, "Temporar#123")
    assert auth_service.whoami(token) == "tester.temporar"
```

![Fig. 5 — Fixture-fabrică: „factory as fixture”](/images/sessions/python-for-testing/py_s6/fig08_factory_fixture.png)
<span class="image-caption">**Fig. 5** — Fixture-fabrică: „factory as fixture”:</span>

- **`make_user`** nu creează nimic la pornire. Returnează funcția internă `_make_user`.
- **Testul decide** câți utilizatori creează și cu ce date (`username`, `password`, `role`).
- **Lista `created`** ține minte fiecare utilizator, iar teardown-ul îi șterge pe toți, chiar dacă testul a picat la jumătate.
- **Tiparul acesta** îl vei folosi constant în testarea API (Sesiunea 7): o fabrică de comenzi, de cărți, de clienți, care șterge prin API tot ce a creat.

### 2.6 Fixture-urile incluse în pytest

pytest vine cu câteva fixture-uri gata făcute. Le ceri exact ca pe ale tale, după nume:

| Fixture | Ce oferă | Exemplu de folosire în QA |
|---|---|---|
| `tmp_path` | un folder temporar nou, unic pentru fiecare test (`pathlib.Path`) | fișiere de configurare sau de export generate în test |
| `tmp_path_factory` | creează foldere temporare din fixture-uri cu scope mai mare | un set de date comun pentru toată sesiunea |
| `monkeypatch` | modifică temporar variabile de mediu, atribute, dicționare; refacerea e automată | `QA_ENV=dev` doar pentru un test |
| `capsys` | capturează ce afișează codul cu `print()` | verificarea mesajelor unui script CLI |
| `request` | informații despre testul curent, opțiunile din linia de comandă, parametrii unui fixture | `request.config.getoption("--env")` |

Le vom folosi pe toate în Capitolul 6, când testăm configurația proiectului.

### 2.7 Ce se întâmplă când testul pică? Teardown-ul rulează oricum

Să verificăm afirmația din Fig. 3 cu un test care pică **intenționat**. Fixture-ul creează un cont temporar, iar testul face o aserțiune greșită:

```python
# fișier: examples/s6/test_teardown_on_failure.py
"""Demonstrație: teardown-ul rulează și atunci când testul pică (testul pică INTENȚIONAT)."""
import pytest

from src.qa_utils.auth import AuthService


@pytest.fixture
def temp_account():
    service = AuthService()
    service.register("demo.user", "Demo#2026")
    yield service
    service.delete_user("demo.user")          # rulează și după un test picat


def test_intentionally_failing(temp_account):
    token = temp_account.login("demo.user", "Demo#2026")
    assert temp_account.whoami(token) == "alt.user", "testul pică intenționat"
```

```text
$ pytest --setup-show --tb=no examples/s6/test_teardown_on_failure.py
======================== test session starts =========================
collected 1 item

examples/s6/test_teardown_on_failure.py 
        SETUP    F temp_account
        examples/s6/test_teardown_on_failure.py::test_intentionally_failing (fixtures used: temp_account)F
        TEARDOWN F temp_account

====================== short test summary info =======================
FAILED examples/s6/test_teardown_on_failure.py::test_intentionally_failing - AssertionError: testul pică intenționat

========================= 1 failed in 0.04s ==========================
```

- **`F` de la finalul liniei de test** înseamnă `FAILED`.
- **`TEARDOWN F temp_account` apare după eșec**: contul temporar a fost șters, deci următorul test nu găsește „gunoi”.
- **`--tb=no`** ascunde traceback-ul complet, ca să se vadă doar ordinea. În lucrul de zi cu zi vei vrea traceback-ul: pytest îți arată exact rândul și valorile comparate.

![Foto 3 — Pinii unui „test fixture” din industria electronică](/images/sessions/python-for-testing/photos/py_s6_test_fixture.jpg)
<span class="image-caption">**Foto 3** — Pinii unui „test fixture” din industria electronică. Termenul vine de aici: în fabricile de electronice, un fixture este dispozitivul mecanic în care se fixează placa de circuit, ca pinii cu arc să atingă exact punctele de măsură. Placa se poate testa numai după ce a fost „prinsă” corect, iar la final se scoate din fixture. În software, ideea a rămas aceeași: pregătim contextul exact în care testul poate rula. Sursa: Test wiz, Wikimedia Commons, licență CC BY-SA 4.0.</span>

::: tip 💡 Analogia QualiAdept: „Camera de hotel”
Când ajungi la hotel, camera e pregătită: patul făcut, prosoape curate, minibarul plin. Asta este setup-ul. Tu o folosești cum vrei (testul). Când pleci, personalul de curățenie vine **indiferent** dacă ți-a plăcut sejurul sau nu și readuce camera la starea inițială (teardown). Următorul oaspete nu află niciodată că ai fost acolo. Un fixture cu `yield` este exact acest contract: fiecare test primește o „cameră” curată și o lasă curată, oricum s-ar termina.
:::


#### 🕵️ Ochiul de Tester: teardown-ul care nu rulează niciodată

Cel mai frecvent defect în fixture-urile scrise de începători este un setup lung, cu mai mulți pași, înainte de `yield`. Dacă pasul trei din cinci aruncă o excepție, fixture-ul nu ajunge la `yield`, deci teardown-ul nu rulează, iar pașii unu și doi rămân „orfani”: un utilizator creat, o comandă plasată. Pe un mediu de staging folosit de toată echipa, mizeria se adună de la o zi la alta. Două reguli simple: **fă setup-ul cât mai scurt** (un fixture, o resursă) și, dacă nu se poate, **curăță manual ce ai creat deja** când setup-ul eșuează, exact cum vei face în Provocarea 2.

#### 🧪 Exercițiu de reflexie

Rulează mental `pytest --setup-show` pentru un test care cere `make_user` și `admin_session`. În ce ordine apar liniile `SETUP`? Dar liniile `TEARDOWN`? Care fixture este creat o singură dată, chiar dacă două fixture-uri depind de el?

---

## Capitolul 3: Scope – Cât Trăiește un Fixture ⏳

::: info 🧠 Perspectivă
Până acum toate fixture-urile noastre de tip `function` erau create și distruse la fiecare test. E sigur, dar nu întotdeauna eficient. Să ne imaginăm că un fixture pornește un browser (Sesiunea 8) sau se conectează la o bază de date (QA Manual, Sesiunile 11–14): nu vrem să facem asta de 500 de ori într-o rulare. **Scope-ul** spune cât trăiește un fixture și este cea mai importantă decizie de design pe care o iei când scrii un fixture: o alegere greșită face suita fie prea lentă, fie nesigură.
:::


### 3.1 Cele cinci niveluri de scope

| Scope | Când e creat | Când e distrus | Exemplu tipic |
|---|---|---|---|
| `function` (implicit) | înaintea fiecărui test | după fiecare test | un utilizator nou, un coș de cumpărături gol |
| `class` | înaintea primului test din clasă | după ultimul test din clasă | o pagină deschisă pentru un grup de teste înrudite |
| `module` | înaintea primului test din fișier | după ultimul test din fișier | un set de date încărcat pentru un fișier de teste |
| `package` | la primul test din pachet (folder) | după ultimul test din pachet | rar folosit; resurse pentru un folder întreg |
| `session` | o singură dată, la începutul rulării | la finalul rulării | configurația mediului, un token de API, un browser |

Scope-ul se declară în decorator: `@pytest.fixture(scope="session")`.

### 3.2 Demonstrația: de câte ori rulează fiecare fixture?

Fișierul următor are trei fixture-uri cu scope-uri diferite. Fiecare numără de câte ori a fost apelat, iar cele trei teste verifică numărătoarea:

```python
# fișier: tests/unit/test_scopes.py
"""Cât de des rulează un fixture? Demonstrație pentru scope (Sesiunea 6, Capitolul 3)."""
import pytest

CALLS = {"function": 0, "module": 0, "session": 0}


@pytest.fixture
def per_test():
    CALLS["function"] += 1
    return CALLS["function"]


@pytest.fixture(scope="module")
def per_module():
    CALLS["module"] += 1
    return CALLS["module"]


@pytest.fixture(scope="session")
def per_session():
    CALLS["session"] += 1
    return CALLS["session"]


def test_first(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (1, 1, 1)


def test_second(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (2, 1, 1)   # doar fixture-ul function a rulat din nou


def test_third(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (3, 1, 1)
```

```text
$ pytest --setup-show tests/unit/test_scopes.py
======================== test session starts =========================
collected 3 items

tests/unit/test_scopes.py 
SETUP    S per_session
    SETUP    M per_module
        SETUP    F per_test
        tests/unit/test_scopes.py::test_first (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
        SETUP    F per_test
        tests/unit/test_scopes.py::test_second (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
        SETUP    F per_test
        tests/unit/test_scopes.py::test_third (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
    TEARDOWN M per_module
TEARDOWN S per_session


========================= 3 passed in 0.12s ==========================
```

![Fig. 6 — Scope: cât trăiește un fixture](/images/sessions/python-for-testing/py_s6/fig05_scope_timeline.png)
<span class="image-caption">**Fig. 6** — Scope: cât trăiește un fixture:</span>

- **`per_session`** (S) este creat o dată, înaintea tuturor, și distrus ultimul.
- **`per_module`** (M) este creat o dată pentru tot fișierul `test_scopes.py`.
- **`per_test`** (F) este creat și distrus de trei ori, câte o dată pentru fiecare test.
- **Indentarea** din ieșirea `--setup-show` reflectă același lucru: cu cât scope-ul e mai mare, cu atât linia e mai la stânga.

### 3.3 Compromisul: viteză versus izolare

![Fig. 7 — Compromisul: viteză vs. izolare](/images/sessions/python-for-testing/py_s6/fig06_speed_vs_isolation.png)
<span class="image-caption">**Fig. 7** — Compromisul: viteză vs. izolare:</span>

- **Spre `session`**: resursa scumpă se creează o singură dată, deci suita rulează mai repede.
- **Spre `function`**: fiecare test primește o resursă proaspătă, deci testele nu se pot influența.
- **Regula QualiAdept**: pornește întotdeauna de la `function`. Mărește scope-ul doar pentru resurse **scumpe** și **pe care testele nu le modifică** (configurație, conexiuni, token-uri de citire).

**Matricea de Decizie QualiAdept: ce scope aleg?**

| Resursa | Testele o modifică? | Cât costă crearea ei? | Scope recomandat |
|---|---|---|---|
| Configurația mediului (`config`) | nu | mic, dar e aceeași pentru toți | `session` |
| Datele de test citite dintr-un fișier (`users_data`) | nu (doar citire) | mic | `session` |
| Serviciul / aplicația de testat (`auth_service`) | **da** (login, blocare cont) | mic | `function` |
| Un utilizator sau o comandă creată în test | **da** | mic | `function` (+ teardown) |
| Un token de API pentru citire | nu | mediu (o cerere HTTP) | `session` |
| Un browser Selenium | da (navigare, cookies) | mare (secunde) | `session` pentru browser + `function` pentru o pagină / un context curat |
| O conexiune la baza de date | nu, dar datele din ea da | mare | `session` pentru conexiune + `function` pentru o tranzacție anulată la final |

### 3.4 Capcana stării comune

Ce se întâmplă dacă un fixture cu scope mare returnează un obiect **mutabil** (o listă, un dicționar) și testele îl modifică? Fișierul următor este un exemplu intenționat **greșit**:

```python
# fișier: tests/unit/test_shared_state.py
"""Capcana stării comune: un fixture de tip class, folosit GREȘIT (Sesiunea 6, Capitolul 3)."""
import pytest


@pytest.fixture(scope="class")
def shared_cart():
    return []


class TestSharedCart:
    def test_add_one_book(self, shared_cart):
        shared_cart.append("carte")
        assert shared_cart == ["carte"]

    def test_second_test_sees_the_same_cart(self, shared_cart):
        # ⚠️ Testul depinde de cel de dinainte: trece doar dacă rulează în această ordine.
        assert shared_cart == ["carte"]
```

Rulată în ordinea normală, suita trece:

```text
$ pytest -v tests/unit/test_shared_state.py
======================== test session starts =========================
collected 2 items

tests/unit/test_shared_state.py::TestSharedCart::test_add_one_book PASSED [ 50%]
tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart PASSED [100%]

========================= 2 passed in 0.04s ==========================
```

Dar al doilea test depinde de primul. Rulează-l singur, cum ar face un coleg care vrea să verifice rapid doar acel test, și pică:

```text
$ pytest -v --tb=no tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart
======================== test session starts =========================
collected 1 item

tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart FAILED [100%]
====================== short test summary info =======================
FAILED tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart - AssertionError: assert [] == ['carte']

========================= 1 failed in 0.04s ==========================
```

- **Testele care depind de ordine** sunt una dintre principalele cauze ale testelor „flaky” (instabile): trec azi, pică mâine, fără nicio modificare în aplicație.
- **De unde vine problema**: fixture-ul `shared_cart` are scope `class`, deci ambele teste primesc **aceeași** listă. Primul o modifică, al doilea se bazează pe modificare.
- **Soluția**: scope `function` pentru tot ce testele modifică. Dacă resursa e scumpă, păstreaz-o la scope mare, dar adaugă un fixture `function` care o readuce la starea inițială înaintea fiecărui test.

> 💡 Știai că? Există plugin-uri pytest care rulează testele într-o ordine aleatorie la fiecare rulare (de exemplu `pytest-randomly`), tocmai ca să scoată la iveală dependențele ascunse dintre teste. Multe echipe le folosesc în CI, iar un test care pică doar într-o anumită ordine este tratat ca un defect al suitei, nu ca „ghinion”.

### 3.5 `autouse`: fixture-uri care rulează singure

Un fixture cu `autouse=True` rulează pentru fiecare test din zona lui de vizibilitate, **fără să fie cerut**. Folosește-l pentru pregătiri care trebuie să se întâmple întotdeauna, de exemplu izolarea testelor de setările calculatorului pe care rulează:

```python
# fișier: examples/s6/test_autouse.py
"""Demonstrație: un fixture autouse izolează testele de setările calculatorului tău."""
import pytest

from src.qa_utils.config import resolve_env


@pytest.fixture(autouse=True)
def no_env_from_my_machine(monkeypatch):
    monkeypatch.delenv("QA_ENV", raising=False)


def test_default_env_is_staging():
    assert resolve_env() == "staging"


def test_cli_value_still_wins():
    assert resolve_env("dev") == "dev"
```

```text
$ pytest -v examples/s6/test_autouse.py
======================== test session starts =========================
collected 2 items

examples/s6/test_autouse.py::test_default_env_is_staging PASSED [ 50%]
examples/s6/test_autouse.py::test_cli_value_still_wins PASSED   [100%]

========================= 2 passed in 0.04s ==========================
```

Fără fixture-ul autouse, un coleg care are `QA_ENV=dev` setat permanent pe laptop ar vedea primul test picând, deși codul e corect. Folosește însă `autouse` cu măsură: un fixture care rulează „invizibil” pentru sute de teste este greu de descoperit când cineva depanează un test.

::: tip 💡 Analogia QualiAdept: „Apa de la robinet și sticla deschisă”
Un pahar cu apă turnată acum de la robinet este scope `function`: fiecare primește apă proaspătă. O sticlă de apă deschisă dimineață și pusă pe masa întregii echipe este scope `session`: e practic, toată lumea se servește repede. Dar dacă cineva bea direct din sticlă (modifică obiectul comun), toți ceilalți beau „după el”. Pentru apă care nu se schimbă (configurația, datele de citire), sticla e perfectă. Pentru ce se schimbă, fiecare cu paharul lui.
:::


#### 🕵️ Ochiul de Tester: semnele unui scope greșit

Trei simptome trebuie să te pună pe gânduri. **Un test trece singur, dar pică în suită** (sau invers): stare comună între teste. **Rezultatele diferă între rularea locală și CI**: ordinea sau paralelizarea testelor e diferită. **Suita durează de zece ori mai mult decât ar trebui**: o resursă scumpă (browser, conexiune) are scope `function` fără motiv. Rulează `pytest --setup-show` pe testul suspect și uită-te de câte ori apare `SETUP` pentru fiecare fixture.

#### 🧪 Exercițiu de reflexie

Ai un fixture care deschide un browser (2–3 secunde) și un fixture care creează un angajat nou în OrangeHRM prin API. Ce scope alegi pentru fiecare? Ce s-ar întâmpla dacă ai pune angajatul la scope `session`?

---

## Capitolul 4: conftest.py – Fixture-urile Împărțite cu Toată Echipa 🗂️

::: info 🧠 Perspectivă
Un fixture definit într-un fișier de teste este vizibil doar în acel fișier. Într-un proiect real, însă, aceleași fixture-uri (configurația, clientul de API, browserul, utilizatorii de test) sunt folosite de zeci de fișiere. Copierea lor ar readuce exact problema din Capitolul 1. pytest rezolvă asta cu un fișier cu nume special, **`conftest.py`**, care devine „biblioteca de fixture-uri” a unui folder întreg. În proiectul nostru de curs, `conftest.py` de la rădăcină va crește de la o sesiune la alta: azi conține configurația și autentificarea, în Sesiunea 7 primește clientul de API, iar în Sesiunile 8–10, browserul.
:::


### 4.1 Ce este `conftest.py`

- **Un fișier Python obișnuit**, cu un nume pe care pytest îl recunoaște automat.
- **Nu se importă niciodată.** pytest îl găsește și îl încarcă singur înaintea testelor. Dacă scrii `from conftest import auth_service`, faci o greșeală: fixture-urile se cer prin parametri, nu prin import.
- **Fixture-urile din el sunt vizibile** pentru toate testele din folderul lui și din subfoldere.
- **Poate conține și hook-uri**, funcții speciale prin care personalizezi pytest (de exemplu, opțiuni noi în linia de comandă).

Iată `conftest.py`-ul proiectului nostru, complet:

```python
# fișier: conftest.py
"""Fixture-urile comune ale întregii suite de teste (Sesiunea 6)."""
import json
from pathlib import Path

import pytest

from src.qa_utils.auth import AuthService
from src.qa_utils.config import load_config

DATA_DIR = Path(__file__).parent / "data"


def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Mediul de test: dev, staging sau prod (implicit: QA_ENV sau staging)",
    )


@pytest.fixture(scope="session")
def config(request):
    """Configurația mediului, încărcată O SINGURĂ DATĂ pe sesiune."""
    return load_config(env=request.config.getoption("--env"))


@pytest.fixture(scope="session")
def users_data():
    """Utilizatorii de test, citiți din data/users.json."""
    with open(DATA_DIR / "users.json", encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture
def writable_env(config):
    """Oprește testele care modifică date pe mediile protejate (prod sau read_only)."""
    if config.is_production or config.read_only:
        pytest.skip(f"Mediul {config.name!r} este protejat: aici nu rulăm teste care modifică date")
    return config


@pytest.fixture
def auth_service(users_data):
    """Un serviciu de autentificare NOU pentru fiecare test, cu utilizatorii de test."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service


@pytest.fixture
def admin_session(auth_service):
    """Un administrator logat: setup = login, teardown = logout."""
    token = auth_service.login("Admin", "QaAdmin#2026")
    yield token
    auth_service.logout(token)


@pytest.fixture
def make_user(auth_service):
    """Fabrică de utilizatori temporari: îi șterge pe toți la finalul testului."""
    created = []

    def _make_user(username, password="Temporar#123", role="ESS"):
        user = auth_service.register(username, password, role)
        created.append(user.username)
        return user

    yield _make_user
    for username in created:
        auth_service.delete_user(username)
```

### 4.2 Ierarhia: un `conftest.py` pe fiecare nivel

![Fig. 8 — Vizibilitatea fixture-urilor din conftest.py](/images/sessions/python-for-testing/py_s6/fig07_conftest_visibility.png)
<span class="image-caption">**Fig. 8** — Vizibilitatea fixture-urilor din conftest.py:</span>

- **`conftest.py` de la rădăcină** conține fixture-urile folosite de toată suita: `config`, `auth_service`, `make_user`, `writable_env`.
- **`tests/api/conftest.py`** (Sesiunea 7) va adăuga `api_client`, vizibil doar testelor de API.
- **`tests/ui/conftest.py`** (Sesiunile 8–10) va adăuga browserul, vizibil doar testelor de interfață.
- **Suprascrierea**: dacă un `conftest.py` mai adânc definește un fixture cu același nume ca unul de mai sus, testele din acel folder îl primesc pe cel mai apropiat. Așa poți avea, de exemplu, un `config` special pentru testele de performanță.

### 4.3 Structura proiectului la finalul Sesiunii 6

```text
qualiadept-python-for-testing/
├── conftest.py                  ← fixture-urile comune + opțiunea --env
├── pytest.ini                   ← configurația pytest (Capitolul 6)
├── requirements.txt             ← dependențele cu versiuni fixate
├── config/
│   ├── dev.json
│   ├── staging.json
│   └── prod.json
├── data/
│   ├── users.json               ← utilizatorii de test
│   └── login_cases.json         ← scenariile de login (Capitolul 5)
├── src/
│   └── qa_utils/
│       ├── auth.py              ← aplicația de testat: AuthService
│       └── config.py            ← încărcarea configurației de mediu
├── tests/
│   └── unit/
│       ├── test_auth_basic.py
│       ├── test_config.py
│       ├── test_login_data_driven.py
│       ├── test_login_parametrize.py
│       ├── test_scopes.py
│       └── test_shared_state.py
└── examples/s6/                 ← demonstrațiile din curs (unele pică intenționat)
```

### 4.4 Hook-uri: o opțiune nouă în linia de comandă

Prima funcție din `conftest.py` nu este un fixture, ci un **hook**: `pytest_addoption`. pytest o apelează la pornire și îi dă un obiect `parser`, prin care adăugăm opțiuni noi, exact ca opțiunile native `-v` sau `-k`:

```python
# fișier: conftest.py
def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Mediul de test: dev, staging sau prod (implicit: QA_ENV sau staging)",
    )


@pytest.fixture(scope="session")
def config(request):
    """Configurația mediului, încărcată O SINGURĂ DATĂ pe sesiune."""
    return load_config(env=request.config.getoption("--env"))
```

- **`parser.addoption("--env", ...)`** declară opțiunea. `default=None` înseamnă „dacă nu o dai, decide altcineva” (variabila de mediu sau valoarea implicită, vezi Capitolul 6).
- **`request.config.getoption("--env")`** citește valoarea în fixture.
- **Rularea** devine `pytest --env dev` sau `pytest --env staging`, iar aceiași teste rulează pe medii diferite fără nicio modificare de cod.
- **`pytest --help`** îți afișează opțiunea nouă, împreună cu textul din `help=`, în secțiunea „custom options”. Un coleg nou o descoperă singur.

> 💡 Știai că? Comanda **`pytest --fixtures`** listează toate fixture-urile disponibile pentru un folder (ale tale și cele incluse în pytest), împreună cu docstring-ul fiecăruia. Este cel mai rapid mod de a afla „ce pot cere într-un test” când intri într-un proiect nou.

::: tip 💡 Analogia QualiAdept: „Avizierul de pe hol”
Într-un birou, informațiile pentru toată lumea (programul, numerele de urgență, parola Wi-Fi pentru oaspeți) nu se trimit fiecăruia pe e-mail, ci se pun pe avizierul de pe hol. Fiecare departament are și un avizier al lui, cu informații doar pentru el. `conftest.py` de la rădăcină este avizierul de pe hol; `tests/api/conftest.py` este avizierul echipei de API. Nimeni nu „importă” avizierul: treci pe lângă el și îl citești.
:::


#### 🕵️ Ochiul de Tester: `conftest.py`-ul de 2.000 de rânduri

În proiectele mari, `conftest.py` de la rădăcină tinde să devină o ladă de vechituri: fixture-uri nefolosite, duplicate cu nume ușor diferite (`admin`, `admin_user`, `logged_admin`), fixture-uri autouse pe care nu le mai înțelege nimeni. Trei reguli de igienă: **mută fixture-urile specifice** în `conftest.py`-ul folderului care le folosește; **dă-le nume consecvente** (substantive: `admin_session`, nu `login_admin`); **șterge** ce nu mai apare în `pytest --fixtures` ca folosit. Un fixture este tot cod de producție al echipei de QA și merită aceeași atenție la code review.

#### 🧪 Exercițiu de reflexie

Proiectul tău are teste de API pentru Simple Books API și teste UI pentru OrangeHRM. Unde ai pune un fixture `api_token`? Dar un fixture `browser`? Dar `config`? Desenează arborele de foldere cu fișierele `conftest.py` necesare.

---

## Capitolul 5: Parametrizarea – Un Test, Zeci de Scenarii 🔁

::: info 🧠 Perspectivă
În QA Manual (Sesiunea 5) am învățat tehnicile de design: **partiționarea în clase de echivalență** și **analiza valorilor-limită**. Rezultatul lor este un *tabel* de cazuri de test: aceeași acțiune, cu date diferite și rezultate așteptate diferite. Scrierea unui test separat pentru fiecare rând ar fi o risipă și o sursă de copy-paste. **Parametrizarea** traduce tabelul direct în cod: scrii logica testului o singură dată, iar pytest o rulează pentru fiecare rând, ca un test independent.
:::


### 5.1 `@pytest.mark.parametrize`: primul exemplu

Regula: numele de utilizator nu ține cont de majuscule și de spațiile de la capete. Patru variante, același rezultat așteptat:

```python
# fișier: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize("username", ["Admin", "admin", "ADMIN", "  Admin  "])
def test_username_ignores_case_and_spaces(auth_service, username):
    token = auth_service.login(username, "QaAdmin#2026")
    assert auth_service.whoami(token) == "admin"
```

- **Primul argument** (`"username"`) este numele parametrului, exact cum apare în semnătura testului.
- **Al doilea argument** este lista de valori. pytest creează câte un test pentru fiecare.
- **Fixture-urile și parametrii se combină liber**: testul primește atât `auth_service` (fixture), cât și `username` (parametru).

![Fig. 9 — @pytest.mark.parametrize: o funcție, mai multe teste](/images/sessions/python-for-testing/py_s6/fig09_parametrize_expansion.png)
<span class="image-caption">**Fig. 9** — @pytest.mark.parametrize: o funcție, mai multe teste:</span>

- **O funcție, patru teste**: fiecare valoare devine un test separat, cu ID-ul ei între paranteze drepte.
- **Independență**: dacă varianta `[  Admin  ]` pică, celelalte trei rulează și raportează în continuare. Într-o buclă `for` din interiorul unui singur test, primul eșec le-ar fi ascuns pe celelalte.
- **ID-ul cazului** apare în raport și în CI, deci știi exact ce scenariu a picat fără să deschizi codul.

### 5.2 Mai mulți parametri și ID-uri lizibile

Când un scenariu are mai multe date (utilizator, parolă, rezultat așteptat), le dăm ca tupluri. Pentru că ID-urile generate automat devin greu de citit, le dăm explicit cu `ids=[...]`:

```python
# fișier: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize(
    "username, password, expected_code",
    [
        ("Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
        ("nimeni", "Oricare#123", "INVALID_CREDENTIALS"),
        ("", "QaAdmin#2026", "REQUIRED"),
        ("Admin", "", "REQUIRED"),
        ("fost.angajat", "Plecat#2024", "INACTIVE"),
    ],
    ids=["parola-alt-caz", "user-inexistent", "user-gol", "parola-goala", "cont-inactiv"],
)
def test_login_is_rejected(auth_service, username, password, expected_code):
    with pytest.raises(AuthError) as exc_info:
        auth_service.login(username, password)
    assert exc_info.value.code == expected_code
```

Fără `ids`, pytest ar construi ID-urile din valori, legate cu cratimă. Iată cum arată ID-urile automate pentru un test asemănător:

```text
$ pytest -q --collect-only examples/s6/test_default_ids.py
examples/s6/test_default_ids.py::test_ids_without_names[Admin-qaadmin#2026-INVALID_CREDENTIALS]
examples/s6/test_default_ids.py::test_ids_without_names[-QaAdmin#2026-REQUIRED]
examples/s6/test_default_ids.py::test_ids_without_names[ana.popescu-parol\u0103-INVALID_CREDENTIALS]

3 tests collected in 0.04s
```

- **`[-QaAdmin#2026-REQUIRED]`**: un text gol devine „nimic” între cratime, greu de observat.
- **`[ana.popescu-parol\u0103-INVALID_CREDENTIALS]`**: caracterele non-ASCII (ă, ș, ț) sunt afișate implicit cu coduri `\u....`. Încă un motiv să alegi **ID-uri scurte, fără diacritice**, care descriu *scenariul*, nu datele: `parola-goala`, `cont-inactiv`.
- **Parola apare în ID**: în rapoartele de CI, ID-urile sunt publice pentru toată echipa. Nu pune date sensibile în parametri care ajung în ID.

Rezultatul rulării fișierului complet:

```text
$ pytest -v tests/unit/test_login_parametrize.py
======================== test session starts =========================
collected 15 items

tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[Admin] PASSED [  6%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[admin] PASSED [ 13%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[ADMIN] PASSED [ 20%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[  Admin  ] PASSED [ 26%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[parola-alt-caz] PASSED [ 33%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[user-inexistent] PASSED [ 40%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[user-gol] PASSED [ 46%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[parola-goala] PASSED [ 53%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[cont-inactiv] PASSED [ 60%]
tests/unit/test_login_parametrize.py::test_password_rules[exact-8-caractere] PASSED [ 66%]
tests/unit/test_login_parametrize.py::test_password_rules[7-caractere] PASSED [ 73%]
tests/unit/test_login_parametrize.py::test_password_rules[fara-majuscula] PASSED [ 80%]
tests/unit/test_login_parametrize.py::test_password_rules[fara-minuscula] PASSED [ 86%]
tests/unit/test_login_parametrize.py::test_password_rules[fara-cifra] PASSED [ 93%]
tests/unit/test_login_parametrize.py::test_password_rules[cu-diacritice] XFAIL [100%]

=================== 14 passed, 1 xfailed in 0.05s ====================
```

### 5.3 `pytest.param`: un caz cu ID și marker propriu

Ultimul test din fișier folosește **`pytest.param(...)`**, care îți permite să dai fiecărui caz un ID și, la nevoie, un **marker**. Cazul `cu-diacritice` documentează un defect cunoscut: aplicația respinge parolele cu diacritice, deși politica de securitate le permite. În loc să ștergem testul sau să-l lăsăm să pice zilnic, îl marcăm `xfail` („expected to fail”), cu referința defectului:

```python
# fișier: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize(
    "password, is_valid",
    [
        pytest.param("Scurta#1", True, id="exact-8-caractere"),
        pytest.param("Scurt#1", False, id="7-caractere"),
        pytest.param("faramajuscula#1", False, id="fara-majuscula"),
        pytest.param("FARAMINUSCULA#1", False, id="fara-minuscula"),
        pytest.param("FaraCifra#", False, id="fara-cifra"),
        pytest.param("Parolă#2026", True, id="cu-diacritice",
                     marks=pytest.mark.xfail(reason="BUG-142: parolele cu diacritice sunt respinse")),
    ],
)
def test_password_rules(password, is_valid):
    if is_valid:
        validate_password(password)        # nu trebuie să arunce nicio excepție
    else:
        with pytest.raises(ValueError):
            validate_password(password)
```

- **`XFAIL`** în raport înseamnă: testul a picat, exact cum ne așteptam, iar suita rămâne verde.
- **Cazurile de lângă** (`exact-8-caractere`, `7-caractere`) sunt valorile-limită ale regulii „minimum 8 caractere”, direct din QA Manual, Sesiunea 5.
- **`xfail_strict = true`** din `pytest.ini` (Capitolul 6) face ca, în ziua în care programatorii repară defectul, testul să devină **FAILED** cu mesajul `XPASS(strict)`. Astfel afli imediat că defectul s-a închis și scoți marcajul. Fără modul strict, testul ar trece neobservat ca `XPASS`, iar marcajul vechi ar rămâne acolo luni de zile.

> 💡 Știai că? Poți combina mai mulți decoratori `@pytest.mark.parametrize` pe același test. pytest construiește atunci **produsul cartezian**: 3 valori × 2 valori = 6 teste. Este util pentru combinații de tipul „rol × mediu”, dar crește rapid. Pentru sute de combinații, tehnicile de reducere din QA Manual (de exemplu, testarea pe perechi, *pairwise*) sunt mai potrivite.

### 5.4 Fixture-uri parametrizate

Parametrizarea poate sta și într-un fixture, cu argumentul `params`. Orice test care cere fixture-ul rulează automat o dată pentru fiecare valoare, iar valoarea curentă se citește din `request.param`. Exemplul de mai jos validează toate cele trei fișiere de configurare, fără să scriem trei teste:

```python
# fișier: tests/unit/test_config.py
@pytest.fixture(params=VALID_ENVS)
def env_config(request):
    """Fixture parametrizat: fiecare test care îl cere rulează o dată pentru fiecare mediu."""
    return load_config(request.param, environ={})


def test_every_env_has_a_valid_base_url(env_config):
    assert env_config.base_url.startswith(("https://", "http://localhost"))


def test_every_env_has_a_reasonable_timeout(env_config):
    assert 0 < env_config.timeout <= 30
```

Două teste × trei medii = șase teste. Când cineva adaugă un mediu nou în `VALID_ENVS`, testele îl acoperă automat.

### 5.5 Teste conduse de date: scenariile într-un fișier JSON

Uneori scenariile nu ar trebui să stea deloc în cod: le întreține un analist de business, vin dintr-un export din Jira sau din TestRail (Sesiunea 4), sau sunt pur și simplu multe. Le punem într-un fișier de date:

```json
[
  {
    "id": "admin-valid",
    "username": "Admin",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "username-majuscule",
    "username": "ADMIN",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "username-cu-spatii",
    "username": "  Admin ",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "parola-alt-caz",
    "username": "Admin",
    "password": "qaadmin#2026",
    "expected": "INVALID_CREDENTIALS"
  },
  {
    "id": "utilizator-inexistent",
    "username": "nimeni",
    "password": "Oricare#123",
    "expected": "INVALID_CREDENTIALS"
  },
  {
    "id": "parola-goala",
    "username": "Admin",
    "password": "",
    "expected": "REQUIRED"
  },
  {
    "id": "cont-inactiv",
    "username": "fost.angajat",
    "password": "Plecat#2024",
    "expected": "INACTIVE"
  }
]
```

Testul le citește la colectare și le transformă în `pytest.param`, cu ID-ul din fișier:

```python
# fișier: tests/unit/test_login_data_driven.py
"""Teste conduse de date: cazurile de login vin din data/login_cases.json (Capitolul 5)."""
import json
from pathlib import Path

import pytest

from src.qa_utils.auth import AuthError

CASES_FILE = Path(__file__).resolve().parents[2] / "data" / "login_cases.json"


def load_login_cases():
    cases = json.loads(CASES_FILE.read_text(encoding="utf-8"))
    return [
        pytest.param(c["username"], c["password"], c["expected"], id=c["id"])
        for c in cases
    ]


@pytest.mark.regression
@pytest.mark.parametrize("username, password, expected", load_login_cases())
def test_login_from_data_file(auth_service, username, password, expected):
    if expected == "OK":
        token = auth_service.login(username, password)
        assert auth_service.whoami(token) == username.strip().lower()
    else:
        with pytest.raises(AuthError) as exc_info:
            auth_service.login(username, password)
        assert exc_info.value.code == expected
```

```text
$ pytest -q --collect-only tests/unit/test_login_data_driven.py
tests/unit/test_login_data_driven.py::test_login_from_data_file[admin-valid]
tests/unit/test_login_data_driven.py::test_login_from_data_file[username-majuscule]
tests/unit/test_login_data_driven.py::test_login_from_data_file[username-cu-spatii]
tests/unit/test_login_data_driven.py::test_login_from_data_file[parola-alt-caz]
tests/unit/test_login_data_driven.py::test_login_from_data_file[utilizator-inexistent]
tests/unit/test_login_data_driven.py::test_login_from_data_file[parola-goala]
tests/unit/test_login_data_driven.py::test_login_from_data_file[cont-inactiv]

7 tests collected in 0.04s
```

![Fig. 10 — Teste conduse de date: din JSON în pytest](/images/sessions/python-for-testing/py_s6/fig10_data_driven.png)
<span class="image-caption">**Fig. 10** — Teste conduse de date: din JSON în pytest:</span>

- **Fișierul JSON** conține doar date: ID, utilizator, parolă, rezultat așteptat.
- **`load_login_cases()`** rulează o singură dată, când pytest colectează testele, și creează câte un `pytest.param` pentru fiecare caz.
- **Fiecare rând devine un test**, cu ID-ul din fișier.
- **Un caz nou** înseamnă un rând nou în JSON. Codul Python nu se schimbă, deci riscul de a strica testul scade.

### 5.6 Parametrizarea este designul de teste din QA Manual, scris în cod

| Tehnica din QA Manual (Sesiunea 5) | Cum apare în pytest |
|---|---|
| Clase de echivalență (EP) | câte un caz `pytest.param` pentru fiecare clasă: valid, utilizator inexistent, parolă greșită, câmp gol, cont inactiv |
| Valori-limită (BVA) | `7-caractere` (invalid) și `exact-8-caractere` (valid) pentru regula „minimum 8” |
| Tabele de decizie | fiecare coloană a tabelului devine un rând în lista de parametri |
| Defecte cunoscute | `pytest.param(..., marks=pytest.mark.xfail(reason="BUG-142: ..."))` |
| Trasabilitatea cerințelor | ID-ul cazului (`cont-inactiv`) sau numele testului legat de cerința din Jira |

![Foto 4 — Forme de prăjituri vechi](/images/sessions/python-for-testing/photos/py_s6_cookie_cutters.jpg)
<span class="image-caption">**Foto 4** — O formă veche de tăiat prăjituri. Cu aceeași formă tai zeci de prăjituri din aluaturi diferite; cu același test parametrizat verifici zeci de scenarii cu date diferite. Sursa: ktk17028, Wikimedia Commons, licență CC BY 2.0.</span>

::: tip 💡 Analogia QualiAdept: „Forma de prăjituri”
Nu sculptezi fiecare prăjitură cu cuțitul. Faci o formă bună, o dată, și apoi o apeși în aluat de câte ori vrei: aluat simplu, cu cacao, cu nucă. Testul parametrizat este forma: logica verificării, scrisă cu grijă o singură dată. Parametrii sunt aluaturile. Dacă forma e strâmbă, toate prăjiturile ies strâmbe: de aceea un test parametrizat merită o atenție dublă la code review.
:::


#### 🕵️ Ochiul de Tester: zece teste verzi pot verifica nimic

Parametrizarea înmulțește tot ce e în test, inclusiv slăbiciunile. Un test cu `assert response is not None` parametrizat pe 50 de cazuri raportează 50 de teste verzi care nu verifică aproape nimic. Înainte să adaugi cazuri, verifică testul pe un singur caz și **strică intenționat aplicația** (de exemplu, inversează condiția de blocare a contului). Dacă testul nu pică, nu-l parametriza: repară întâi aserțiunea. Și verifică ID-urile: două cazuri cu același ID în raport înseamnă, aproape întotdeauna, un caz copiat și nemodificat.

#### 🧪 Exercițiu de reflexie

Câmpul „Număr de zile de concediu” din OrangeHRM acceptă valori între 0,5 și 30. Scrie tabelul de cazuri (EP + BVA) ca listă de `pytest.param`, cu ID-uri lizibile. Câte teste rezultă? Care dintre ele ar merita un marcaj `xfail` dacă aplicația respinge astăzi valoarea 0,5?

---

## Capitolul 6: Fișierele de Configurare – pytest.ini, Medii și requirements.txt ⚙️

::: info 🧠 Perspectivă
Un framework de testare profesionist rulează la fel pe laptopul tău, pe laptopul colegului și pe serverul de CI (Sesiunea 10). Pentru asta, toate „setările” trebuie să fie scrise în fișiere versionate în Git, nu în capul cuiva: ce foldere conțin teste, ce markeri sunt permiși, pe ce mediu rulăm, ce versiuni de biblioteci folosim. Iar secretele (parole, token-uri) trebuie să stea **în afara** acelor fișiere. În acest capitol construim cele trei straturi: configurația pytest, configurația mediilor de test și dependențele proiectului.
:::


### 6.1 `pytest.ini`, rând cu rând

```ini
[pytest]
testpaths = tests
pythonpath = .
addopts = --strict-markers
markers =
    smoke: teste rapide și critice, rulate la fiecare commit
    regression: suita completă de regresie
    security: teste de securitate (blocarea contului, mesaje de eroare)
    slow: teste lente, rulate doar în build-ul de noapte
xfail_strict = true
```

| Opțiune | Ce face | De ce o vrem |
|---|---|---|
| `[pytest]` | secțiunea citită de pytest | fără ea, fișierul e ignorat |
| `testpaths = tests` | unde caută pytest teste când rulezi doar `pytest` | colectare rapidă, fără să intre în `examples/` sau `.venv/` |
| `pythonpath = .` | adaugă rădăcina proiectului în calea de import | `from src.qa_utils.auth import ...` funcționează din orice test |
| `addopts = --strict-markers` | opțiuni adăugate automat la fiecare rulare | toată echipa rulează cu aceleași reguli |
| `markers = ...` | lista markerilor permiși, cu descriere | documentație vie: `pytest --markers` îi afișează |
| `xfail_strict = true` | un test `xfail` care trece devine FAILED | aflăm imediat când un defect cunoscut a fost reparat |

### 6.2 Markerii înregistrați și `--strict-markers`

Markerii (`@pytest.mark.smoke`, `@pytest.mark.regression`, `@pytest.mark.security`) îți permit să rulezi doar o parte a suitei, cu opțiunea **`-m`**, pe care ai văzut-o în Sesiunea 5:

```text
$ pytest -v -m smoke
======================== test session starts =========================
collected 46 items / 44 deselected / 2 selected

tests/unit/test_auth_basic.py::test_admin_can_log_in PASSED     [ 50%]
tests/unit/test_auth_basic.py::test_wrong_password_is_rejected PASSED [100%]

================== 2 passed, 44 deselected in 0.09s ==================
```

Ce se întâmplă însă dacă cineva scrie greșit numele unui marker?

```python
# fișier: examples/s6/test_marker_typo.py
"""Demonstrație: o greșeală de scriere într-un marker, prinsă de --strict-markers."""
import pytest


@pytest.mark.smok          # trebuia: smoke
def test_login_page_opens():
    assert True
```

Fără `--strict-markers`, pytest ar afișa doar un avertisment (warning), iar testul n-ar fi niciodată selectat de `-m smoke`: un test de smoke care, în tăcere, nu rulează în pipeline. Cu `--strict-markers`, rularea se oprește cu o eroare clară:

```text
$ pytest -q examples/s6/test_marker_typo.py
=============================== ERRORS ===============================
__________ ERROR collecting examples/s6/test_marker_typo.py __________
'smok' not found in `markers` configuration option
====================== short test summary info =======================
ERROR examples/s6/test_marker_typo.py - Failed: 'smok' not found in `markers` configuration option
!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!
1 error in 0.04s
```

> 💡 Știai că? Începând cu **pytest 9.0**, configurația poate sta și într-un fișier **`pytest.toml`** sau în secțiunea **`[tool.pytest]`** din `pyproject.toml`, cu tipuri TOML native (liste, numere, valori booleene). Tot din versiunea 9 există o opțiune `strict` care pornește dintr-o singură mișcare toate verificările stricte. Tot atunci, opțiunea `xfail_strict` a primit un nume nou, `strict_xfail`, pentru consecvență; numele vechi rămâne acceptat. `pytest.ini` rămâne pe deplin suportat; îl folosim în curs pentru că funcționează identic pe toate versiunile recente de pytest. Dacă echipa ta folosește deja `pyproject.toml`, poți muta configurația acolo.

```toml
# pyproject.toml – echivalentul pytest.ini în format TOML nativ (pytest 9+)
[tool.pytest]
testpaths = ["tests"]
pythonpath = ["."]
addopts = ["--strict-markers"]
xfail_strict = true
markers = [
    "smoke: teste rapide și critice, rulate la fiecare commit",
    "regression: suita completă de regresie",
]
```

### 6.3 Configurația pe medii: dev, staging, prod

Aceleași teste trebuie să ruleze pe mai multe medii: local (`dev`), pe mediul de test comun al echipei (`staging`) și, uneori, doar pentru verificări de citire, pe producție (`prod`). Diferențele dintre medii (adrese, timeout-uri, ce e voie să faci) stau în fișiere JSON separate:

```json
{
  "base_url": "https://opensource-demo.orangehrmlive.com",
  "api_base_url": "https://simple-books-api.click",
  "timeout": 10,
  "read_only": false,
  "admin_user": "Admin"
}
```

```json
{
  "base_url": "https://hr.qualiadept.example",
  "api_base_url": "https://api.qualiadept.example",
  "timeout": 15,
  "read_only": true,
  "admin_user": "qa.readonly"
}
```

Codul care le încarcă, `src/qa_utils/config.py`:

```python
# fișier: src/qa_utils/config.py
"""Configurația de mediu (dev / staging / prod) a framework-ului de teste.

Ordinea de prioritate pentru alegerea mediului:
1. opțiunea din linia de comandă:   pytest --env dev
2. variabila de mediu:             QA_ENV=dev
3. valoarea implicită:             staging
Secretele (parole, token-uri) NU stau în fișierele JSON, ci în variabile de mediu.
"""
import json
import os
from dataclasses import dataclass
from pathlib import Path

CONFIG_DIR = Path(__file__).resolve().parents[2] / "config"
VALID_ENVS = ("dev", "staging", "prod")
DEFAULT_ENV = "staging"


@dataclass(frozen=True)
class EnvConfig:
    name: str
    base_url: str
    api_base_url: str
    timeout: float
    read_only: bool
    admin_user: str
    admin_password: str | None

    @property
    def is_production(self) -> bool:
        return self.name == "prod"


def resolve_env(cli_value=None, environ=None) -> str:
    environ = os.environ if environ is None else environ
    env = (cli_value or environ.get("QA_ENV") or DEFAULT_ENV).strip().lower()
    if env not in VALID_ENVS:
        raise ValueError(f"Mediu necunoscut: {env!r}. Valori permise: {', '.join(VALID_ENVS)}")
    return env


def load_config(env=None, environ=None, config_dir=CONFIG_DIR) -> EnvConfig:
    environ = os.environ if environ is None else environ
    name = resolve_env(env, environ)
    data = json.loads((Path(config_dir) / f"{name}.json").read_text(encoding="utf-8"))
    return EnvConfig(
        name=name,
        base_url=data["base_url"].rstrip("/"),
        api_base_url=data["api_base_url"].rstrip("/"),
        timeout=float(environ.get("QA_TIMEOUT", data.get("timeout", 10))),
        read_only=bool(data.get("read_only", False)),
        admin_user=data.get("admin_user", "Admin"),
        admin_password=environ.get("QA_ADMIN_PASSWORD"),   # secretul vine din mediu, nu din fișier
    )
```

![Fig. 11 — Ce mediu rulăm? Ordinea de prioritate](/images/sessions/python-for-testing/py_s6/fig11_env_priority.png)
<span class="image-caption">**Fig. 11** — Ce mediu rulăm? Ordinea de prioritate:</span>

- **1. Linia de comandă** (`pytest --env dev`) are prioritate maximă: o decizie explicită, pentru o rulare.
- **2. Variabila de mediu** `QA_ENV` este setată de obicei în pipeline-ul de CI sau, permanent, pe calculatorul unui tester.
- **3. Valoarea implicită** (`staging`) se folosește când nimeni nu a spus nimic. Alege ca implicit mediul cel mai sigur pentru teste, niciodată producția.
- **Secretele** nu stau în JSON. `admin_password` vine **doar** din variabila de mediu `QA_ADMIN_PASSWORD`, setată local sau în „secrets” din sistemul de CI.
- **`EnvConfig` este `frozen=True`**: un test nu poate modifica accidental configurația comună a sesiunii (Capitolul 3, capcana stării comune).

### 6.4 Secretele nu intră niciodată în Git

O parolă scrisă într-un fișier versionat rămâne în istoricul Git pentru totdeauna, chiar dacă o ștergi în commit-ul următor. Practica standard:

- **Local**: setezi variabila în terminal sau într-un fișier `.env`, trecut în `.gitignore`.
- **În CI** (Sesiunea 10): o definești ca *secret* în GitHub Actions, iar sistemul o injectează ca variabilă de mediu, mascată în log-uri.
- **În cod**: o citești din mediu și verifici că există, cu un mesaj clar dacă lipsește.

```bash
# Windows (PowerShell)
$env:QA_ENV = "dev"
$env:QA_ADMIN_PASSWORD = "parola-ta-locala"
pytest -m smoke

# macOS / Linux
QA_ENV=dev QA_ADMIN_PASSWORD="parola-ta-locala" pytest -m smoke
```

### 6.5 Testăm și configurația: `monkeypatch` și `tmp_path`

Logica de configurare este cod, deci are nevoie de teste. Fixture-urile incluse în pytest ne permit să simulăm variabile de mediu și fișiere fără să atingem calculatorul sau proiectul real:

```python
# fișier: tests/unit/test_config.py
@pytest.mark.parametrize(
    "cli_value, env_var, expected",
    [
        (None, None, "staging"),
        (None, "dev", "dev"),
        ("prod", "dev", "prod"),
        ("  STAGING ", None, "staging"),
    ],
    ids=["implicit", "din-QA_ENV", "linia-de-comanda-castiga", "normalizat"],
)
def test_resolve_env_priority(monkeypatch, cli_value, env_var, expected):
    if env_var is None:
        monkeypatch.delenv("QA_ENV", raising=False)
    else:
        monkeypatch.setenv("QA_ENV", env_var)
    assert resolve_env(cli_value) == expected


def test_unknown_env_is_rejected():
    with pytest.raises(ValueError, match="Mediu necunoscut"):
        resolve_env("productie", environ={})


def test_secret_comes_from_environment(tmp_path, monkeypatch):
    (tmp_path / "dev.json").write_text(json.dumps({
        "base_url": "http://localhost:8080/",
        "api_base_url": "http://localhost:3000",
    }), encoding="utf-8")
    monkeypatch.setenv("QA_ADMIN_PASSWORD", "Secret#2026")
    cfg = load_config("dev", config_dir=tmp_path)
    assert cfg.base_url == "http://localhost:8080"     # slash-ul final a fost eliminat
    assert cfg.admin_password == "Secret#2026"
    assert cfg.timeout == 10.0                         # valoarea implicită din cod


def test_session_config_is_staging_by_default(config):
    assert config.name == "staging"
    assert config.read_only is False
```

- **`monkeypatch.setenv` / `delenv`** schimbă variabila `QA_ENV` doar pe durata testului. La final, pytest readuce valoarea originală.
- **`tmp_path`** oferă un folder temporar în care scriem un `dev.json` de test. Proiectul real rămâne neatins.
- **`pytest.raises(..., match=...)`** verifică și textul erorii, nu doar tipul ei: un mesaj clar este și el o cerință.
- **`test_session_config_is_staging_by_default`** folosește fixture-ul de sesiune `config` din `conftest.py`.

```text
$ pytest -v tests/unit/test_config.py
======================== test session starts =========================
collected 14 items

tests/unit/test_config.py::test_resolve_env_priority[implicit] PASSED [  7%]
tests/unit/test_config.py::test_resolve_env_priority[din-QA_ENV] PASSED [ 14%]
tests/unit/test_config.py::test_resolve_env_priority[linia-de-comanda-castiga] PASSED [ 21%]
tests/unit/test_config.py::test_resolve_env_priority[normalizat] PASSED [ 28%]
tests/unit/test_config.py::test_unknown_env_is_rejected PASSED  [ 35%]
tests/unit/test_config.py::test_secret_comes_from_environment PASSED [ 42%]
tests/unit/test_config.py::test_session_config_is_staging_by_default PASSED [ 50%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[dev] PASSED [ 57%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[staging] PASSED [ 64%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[prod] PASSED [ 71%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[dev] PASSED [ 78%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[staging] PASSED [ 85%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[prod] PASSED [ 92%]
tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env PASSED [100%]

========================= 14 passed in 0.27s =========================
```

### 6.6 Gardul de siguranță pentru producție

Configurația are un câmp `read_only`. Fixture-ul `writable_env` din `conftest.py` îl folosește ca să oprească testele care modifică date pe mediile protejate:

```python
# fișier: conftest.py
@pytest.fixture
def writable_env(config):
    """Oprește testele care modifică date pe mediile protejate (prod sau read_only)."""
    if config.is_production or config.read_only:
        pytest.skip(f"Mediul {config.name!r} este protejat: aici nu rulăm teste care modifică date")
    return config
```

```python
# fișier: tests/unit/test_config.py
@pytest.mark.regression
def test_destructive_flow_runs_only_on_writable_env(writable_env, make_user, auth_service):
    make_user("qa.cleanup.check")
    assert auth_service.exists("qa.cleanup.check")
```

Pe `staging` testul rulează (îl vezi `PASSED` în rularea de mai sus). Pe `prod`, este sărit automat, cu motivul afișat:

```text
$ pytest -v --env prod tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env
======================== test session starts =========================
collected 1 item

tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env SKIPPED [100%]

========================= 1 skipped in 0.05s =========================
```

![Fig. 12 — Gardul de siguranță pentru mediile de producție](/images/sessions/python-for-testing/py_s6/fig13_production_guard.png)
<span class="image-caption">**Fig. 12** — Gardul de siguranță pentru mediile de producție:</span>

- **Testele distructive** (care creează sau șterg date) cer fixture-ul `writable_env`.
- **Pe `dev` și `staging`** fixture-ul returnează configurația, iar testul rulează normal.
- **Pe `prod` sau pe orice mediu marcat `read_only`**, fixture-ul apelează `pytest.skip(...)`, iar testul nu ajunge să atingă nimic.
- **Decizia e centralizată**: nu depinde de atenția fiecărui tester, ci de un singur fixture, verificat la code review. Capitolul Bonus arată de ce contează.

### 6.7 `requirements.txt`: aceleași versiuni, peste tot

```text
# Dependențele proiectului – versiuni fixate, pentru rulări identice local și în CI
pytest==9.2.0
requests==2.34.2
jsonschema==4.26.0
```

![Fig. 13 — requirements.txt: cât de strict fixăm versiunile?](/images/sessions/python-for-testing/py_s6/fig12_version_pinning.png)
<span class="image-caption">**Fig. 13** — requirements.txt: cât de strict fixăm versiunile?:</span>

- **`==`** fixează exact versiunea. Rulările sunt identice pe orice calculator, iar actualizarea se face conștient, într-un commit separat.
- **`~=9.2.0`** acceptă doar versiunile de corecție (9.2.1, 9.2.2), nu și 9.3.
- **`>=9.0`** acceptă orice versiune nouă, inclusiv o viitoare versiune 10, cu posibile schimbări incompatibile.
- **Fără versiune**, fiecare instalare ia ultima versiune disponibilă în acel moment: sursa clasică a frazei „la mine merge”.

Fluxul complet, recapitulat din Sesiunea 1, plus cele două comenzi de întreținere:

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
pytest -q

pip list --outdated             # ce biblioteci au versiuni mai noi
pip freeze > requirements-lock.txt   # instantaneu complet, cu toate dependențele indirecte
```

> 💡 Știai că? `pip freeze` scrie **toate** pachetele instalate, inclusiv dependențele indirecte (de exemplu `pluggy` și `iniconfig`, de care are nevoie pytest). Multe echipe păstrează un `requirements.txt` scurt, scris de mână, cu bibliotecile folosite direct, și un fișier „lock” generat automat, pentru rulări 100% reproductibile în CI.

![Foto 5 — Panoul de comandă de deasupra piloților într-un Airbus A320](/images/sessions/python-for-testing/photos/py_s6_overhead_panel.jpg)
<span class="image-caption">**Foto 5** — Panoul de comandă de deasupra piloților într-un Airbus A320, în zbor de croazieră. Fiecare comutator are o poziție documentată pentru fiecare fază a zborului, iar piloții le verifică după o listă scrisă (checklist), nu din memorie. Fișierele de configurare joacă același rol pentru suita de teste. Sursa: Olivier Cleynen, Wikimedia Commons, licență CC BY-SA 3.0.</span>

::: tip 💡 Analogia QualiAdept: „Checklist-ul pilotului”
Un pilot cu 20.000 de ore de zbor tot citește checklist-ul înainte de decolare. Nu pentru că nu știe meseria, ci pentru că o setare uitată nu iartă. `pytest.ini`, `config/*.json` și `requirements.txt` sunt checklist-ul suitei tale: spun, în scris, cum se rulează, pe ce mediu și cu ce versiuni. Un tester nou din echipă nu trebuie să întrebe pe nimeni „cum pornesc testele?”: citește fișierele și rulează `pytest`.
:::


#### 🕵️ Ochiul de Tester: unde se ascund secretele

Caută în proiectele pe care le preiei, înainte de orice altceva: `password`, `token`, `secret`, `apikey` în fișierele `.py`, `.json`, `.ini` și în istoricul Git. Un token real găsit într-un repository de teste este un incident de securitate, chiar dacă „era doar pentru staging”: mediile de staging conțin adesea copii ale datelor reale. Iar dacă găsești unul, nu ajunge să-l ștergi din fișier: token-ul trebuie **revocat** și înlocuit, pentru că rămâne în istoric.

#### 🧪 Exercițiu de reflexie

Colegul tău propune să pună `admin_password` direct în `config/staging.json`, „ca să nu mai setăm variabile de fiecare dată”. Ce trei argumente îi aduci? Ce alternativă comodă îi propui pentru lucrul local?

---

## Capitolul 7: 🛡️ The Tester's Eye & AI Guardrails – Fixtures Generate de AI

::: info 🧠 Perspectivă
Asistenții AI scriu fixture-uri foarte repede și, de cele mai multe ori, „merg”. Problema e că un fixture greșit nu pică el: face să pice, sau mai rău, să treacă, zeci de teste care îl folosesc. Pentru că un fixture stă la baza a zeci de teste, o greșeală în el se propagă peste tot. În Sesiunea 1 am învățat să auditezi aserțiunile generate de AI; acum auditezi infrastructura pe care stau testele.
:::


### 7.1 Un fixture „care merge”, cu cinci probleme

Iată un exemplu tipic de cod pe care un asistent AI îl poate genera la cererea „scrie-mi un fixture pytest pentru login în OrangeHRM”. **Nu îl folosi așa**:

```python
# ⚠️ Exemplu de cod generat de AI, cu probleme intenționate – NU îl folosi așa
import pytest
from src.qa_utils.auth import AuthService

USERS = [{"username": "Admin", "password": "admin123", "role": "Admin"}]

@pytest.fixture(scope="session")
def logged_in_admin():
    service = AuthService()
    for u in USERS:
        service.register(**u)
    token = service.login("Admin", "admin123")
    return service, token
```

| # | Problema | De ce contează | Cum o repari |
|---|---|---|---|
| 1 | `scope="session"` pentru un obiect pe care testele îl modifică | un test care blochează contul îl blochează pentru toate testele următoare | `scope="function"` pentru serviciu; `session` doar pentru date de citire |
| 2 | `return` în loc de `yield` | nu există logout, sesiunile se adună | `yield token`, apoi `service.logout(token)` |
| 3 | parola scrisă în cod | ajunge în Git și în istoricul lui | citire din `config` / variabila de mediu |
| 4 | returnează un tuplu `(service, token)` | testele scriu `logged_in_admin[0]`, greu de citit | două fixture-uri: `auth_service` și `admin_session` |
| 5 | lista `USERS` duplicată | diverge de `data/users.json` | refolosirea fixture-ului `users_data` |

### 7.2 Checklist-ul QualiAdept pentru fixture-uri (generate sau scrise de mână)

1. **Scope**: obiectul returnat este modificat de vreun test? Dacă da, `function`.
2. **Curățenie**: creează ceva? Atunci are `yield` și teardown. Setup-ul e destul de scurt ca să nu lase resurse orfane?
3. **Secrete**: există vreo parolă, cheie sau token scris în cod?
4. **Responsabilitate unică**: fixture-ul face un singur lucru? Numele lui spune exact ce face?
5. **Duplicare**: există deja un fixture care face același lucru (`pytest --fixtures`)?
6. **Mediu**: poate rula pe producție? Dacă modifică date, cere `writable_env`.
7. **Verificare**: ai rulat `pytest --setup-show` și ai văzut de câte ori se creează?

#### 🕵️ Ochiul de Tester: întreabă AI-ul despre teardown

Un truc simplu și eficient: după ce asistentul îți generează un fixture, întreabă-l explicit „Ce se întâmplă cu datele create dacă testul pică? Dar dacă pică setup-ul la jumătate?”. De multe ori, răspunsul îl face să-și corecteze singur codul. Dar decizia finală rămâne a ta: rulează testul cu o aserțiune stricată intenționat și verifică cu `--setup-show` că teardown-ul chiar se execută.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI un fixture care „creează un angajat nou în OrangeHRM prin API și îl șterge după test”. Trece-l prin checklist-ul de mai sus. Câte dintre cele șapte puncte respectă din prima?

---

## Capitolul 8: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Provocările din această sesiune exersează **gândirea** din spatele fixture-urilor și al parametrizării, nu doar sintaxa pytest. De aceea sunt scrise astfel încât să ruleze și în compilatorul din browser, fără pytest instalat: tabelele de scenarii se verifică cu o buclă, iar fixture-urile cu `yield` se „pornesc” manual cu `next()`, exact cum face pytest în culise (Capitolul 2). În arhiva cu codul sursă găsești, pentru fiecare provocare, și varianta „pytest” a testelor, gata de rulat local cu `pytest -q`. Soluțiile complete sunt în Anexă, dar încearcă întâi singur.
:::


### 8.1 Provocarea 1: tabelul de scenarii pentru login

**Scenariu:** ai primit funcția `login_result(username, password)`, o versiune simplificată a serviciului de autentificare din curs. Returnează `"OK"` sau un cod de eroare.

**Cerință:** completează lista `LOGIN_CASES` cu **cel puțin 8 scenarii**, sub forma `(id, username, password, rezultat_așteptat)`, astfel încât să acoperi toate rezultatele posibile, un nume de utilizator scris cu majuscule, unul cu spații la capete și o parolă cu alte majuscule decât cea corectă. ID-urile trebuie să fie unice.

```python
# Cod de pornire – Provocarea 1
USERS = {
    "admin": {"password": "QaAdmin#2026", "active": True},
    "ana.popescu": {"password": "Parola#Ana1", "active": True},
    "fost.angajat": {"password": "Plecat#2024", "active": False},
}


def login_result(username, password):
    """Returnează "OK" sau codul de eroare: REQUIRED, INVALID_CREDENTIALS, INACTIVE."""
    key = (username or "").strip().lower()
    if not key or not password:
        return "REQUIRED"
    user = USERS.get(key)
    if user is None:
        return "INVALID_CREDENTIALS"
    if not user["active"]:
        return "INACTIVE"
    if user["password"] != password:
        return "INVALID_CREDENTIALS"
    return "OK"


# Completează tabelul de scenarii: (id, username, password, rezultat_așteptat)
LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    # adaugă cel puțin încă 7 scenarii
]
```

```python
# Teste de verificare – Provocarea 1
ids = [case[0] for case in LOGIN_CASES]
assert len(LOGIN_CASES) >= 8, "ai nevoie de cel puțin 8 scenarii"
assert len(ids) == len(set(ids)), "ID-urile trebuie să fie unice"
assert all(case_id.isascii() and " " not in case_id for case_id in ids), "ID-uri scurte, fără diacritice și spații"
assert {case[3] for case in LOGIN_CASES} >= {"OK", "REQUIRED", "INVALID_CREDENTIALS", "INACTIVE"}, "acoperă toate rezultatele"
assert any(case[1].strip().isupper() and case[3] == "OK" for case in LOGIN_CASES), "lipsește un username cu majuscule"
assert any(case[1] != case[1].strip() and case[3] == "OK" for case in LOGIN_CASES), "lipsește un username cu spații"
assert any(case[2].lower() == "qaadmin#2026" and case[2] != "QaAdmin#2026" for case in LOGIN_CASES), "lipsește parola cu alte majuscule"
for case_id, username, password, expected in LOGIN_CASES:
    actual = login_result(username, password)
    assert actual == expected, f"{case_id}: așteptat {expected}, primit {actual}"
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** gândește în clase de echivalență (QA Manual, Sesiunea 5): un caz valid de bază, variantele valide „ciudate” (majuscule, spații), apoi câte un caz pentru fiecare cod de eroare. Ce se întâmplă dacă și utilizatorul, și parola sunt goale?

### 8.2 Provocarea 2: fixture cu curățenie garantată

**Scenariu:** testele de API creează utilizatori temporari într-un depozit (`UserStore`). La finalul fiecărui test, utilizatorii trebuie șterși, **în ordinea inversă creării**, chiar dacă testul pică. Mai mult: dacă setup-ul eșuează la jumătate (al doilea utilizator există deja), primul utilizator, deja creat, trebuie șters imediat, pentru că pytest nu rulează teardown-ul unui fixture care nu a ajuns la `yield`.

**Cerință:** completează funcția-generator `temporary_users(store, usernames)`. Ea va fi folosită ca fixture: creează utilizatorii, face `yield` cu lista lor, apoi îi șterge.

```python
# Cod de pornire – Provocarea 2
class UserStore:
    def __init__(self):
        self.users = {}
        self.log = []

    def create(self, username):
        if username in self.users:
            raise ValueError(f"{username} există deja")
        self.users[username] = {"username": username}
        self.log.append(f"create {username}")

    def delete(self, username):
        self.users.pop(username, None)
        self.log.append(f"delete {username}")


def temporary_users(store, usernames):
    """Fixture-generator: creează utilizatorii, îi dă testului, apoi îi șterge în ordine inversă."""
    # 1. creează fiecare utilizator din `usernames` și ține minte ce ai creat
    # 2. dacă o creare eșuează, șterge ce ai creat deja și aruncă eroarea mai departe
    # 3. yield lista utilizatorilor creați
    # 4. după yield: șterge-i în ordinea INVERSĂ creării
    pass
```

```python
# Teste de verificare – Provocarea 2
store = UserStore()
gen = temporary_users(store, ["ana", "ion"])
created = next(gen)                               # SETUP, exact ca pytest
assert created == ["ana", "ion"]
assert set(store.users) == {"ana", "ion"}
next(gen, None)                                   # TEARDOWN
assert store.users == {}
assert store.log == ["create ana", "create ion", "delete ion", "delete ana"]

store2 = UserStore()
gen2 = temporary_users(store2, ["tester"])
next(gen2)
try:
    raise AssertionError("testul a picat")         # simulăm un test picat
except AssertionError:
    pass
finally:
    next(gen2, None)                              # pytest rulează teardown-ul oricum
assert store2.users == {}

store3 = UserStore()
store3.create("ion")                              # „ion” există deja
gen3 = temporary_users(store3, ["ana", "ion"])
try:
    next(gen3)
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
assert set(store3.users) == {"ion"}, "ana trebuie ștearsă când setup-ul eșuează la jumătate"
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** o listă `created` și un bloc `try` / `except` în jurul buclei de creare. În `except`, parcurge `reversed(created)`, șterge, apoi scrie `raise` simplu, ca eroarea să ajungă la pytest.

### 8.3 Provocarea 3: scenariile vin dintr-un fișier JSON

**Scenariu:** analistul de business întreține scenariile de login într-un fișier JSON. Înainte ca ele să devină teste, framework-ul trebuie să le valideze: un fișier greșit trebuie să oprească rularea cu un mesaj clar, nu să producă teste „ciudate”.

**Cerință:** completează `load_cases(json_text)`. Funcția returnează o listă de tupluri `(id, username, password, expected)`, în ordinea din fișier, și aruncă `ValueError` dacă: lipsește o cheie obligatorie, un ID se repetă, un ID are diacritice sau spații, ori `expected` nu este un rezultat permis.

```python
# Cod de pornire – Provocarea 3
import json

ALLOWED_RESULTS = {"OK", "REQUIRED", "INVALID_CREDENTIALS", "INACTIVE", "LOCKED"}
REQUIRED_KEYS = ("id", "username", "password", "expected")


def load_cases(json_text):
    """Returnează [(id, username, password, expected), ...] sau aruncă ValueError."""
    pass
```

```python
# Teste de verificare – Provocarea 3
good = '[{"id": "admin-valid", "username": "Admin", "password": "QaAdmin#2026", "expected": "OK"},' \
       ' {"id": "parola-goala", "username": "Admin", "password": "", "expected": "REQUIRED"}]'
assert load_cases(good) == [("admin-valid", "Admin", "QaAdmin#2026", "OK"),
                            ("parola-goala", "Admin", "", "REQUIRED")]
bad_files = {
    "cheie lipsă": '[{"id": "x", "username": "Admin", "expected": "OK"}]',
    "id dublat": '[{"id": "x", "username": "a", "password": "b", "expected": "OK"},'
                 ' {"id": "x", "username": "c", "password": "d", "expected": "OK"}]',
    "id cu diacritice": '[{"id": "parolă-goală", "username": "a", "password": "", "expected": "REQUIRED"}]',
    "rezultat necunoscut": '[{"id": "x", "username": "a", "password": "b", "expected": "SUCCES"}]',
}
for problem, text in bad_files.items():
    try:
        load_cases(text)
        raise AssertionError(f"trebuia să apară ValueError pentru: {problem}")
    except ValueError:
        pass
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** `json.loads()` transformă textul în listă de dicționare. Ține ID-urile într-un `set`, ca să detectezi repetițiile. `str.isascii()` te ajută la diacritice.

### 8.4 Provocarea 4: mediul potrivit, la momentul potrivit

**Scenariu:** framework-ul trebuie să decidă pe ce mediu rulează și să refuze testele distructive pe mediile protejate (lecția HBO Max din Capitolul Bonus).

**Cerință:** completează două funcții:

- `resolve_env(cli_value=None, environ=None)` returnează mediul, cu prioritatea: valoarea din linia de comandă, apoi `environ["QA_ENV"]`, apoi `"staging"`. Normalizează valoarea (fără spații la capete, litere mici) și aruncă `ValueError` pentru un mediu necunoscut.
- `ensure_writable(env_name, read_only=False)` aruncă `PermissionError` dacă mediul este protejat (`prod`) sau `read_only` este `True`; altfel returnează numele mediului.

```python
# Cod de pornire – Provocarea 4
VALID_ENVS = ("dev", "staging", "prod")
PROTECTED_ENVS = {"prod"}


def resolve_env(cli_value=None, environ=None):
    """Prioritate: cli_value > environ["QA_ENV"] > "staging"."""
    pass


def ensure_writable(env_name, read_only=False):
    """Aruncă PermissionError pentru mediile protejate sau read_only."""
    pass
```

```python
# Teste de verificare – Provocarea 4
assert resolve_env() == "staging"
assert resolve_env(environ={}) == "staging"
assert resolve_env(environ={"QA_ENV": "dev"}) == "dev"
assert resolve_env("prod", environ={"QA_ENV": "dev"}) == "prod"
assert resolve_env("  STAGING ") == "staging"
assert resolve_env(None, environ={"QA_ENV": ""}) == "staging"
try:
    resolve_env("productie")
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
assert ensure_writable("dev") == "dev"
assert ensure_writable("staging") == "staging"
for env_name, read_only in [("prod", False), ("staging", True)]:
    try:
        ensure_writable(env_name, read_only)
        raise AssertionError(f"trebuia să apară PermissionError pentru {env_name}")
    except PermissionError:
        pass
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** expresia `a or b or c` returnează prima valoare „truthy” (Sesiunea 1, valori truthy și falsy). Un text gol `""` este falsy, deci trece automat la următoarea variantă.

#### 🕵️ Ochiul de Tester: testele de verificare sunt tot tabele de scenarii

Uită-te la testele Provocării 4: fiecare rând acoperă o regulă de prioritate sau o valoare-limită (text gol, spații, majuscule, mediu necunoscut). Sunt exact rândurile pe care le-ai pune într-un `@pytest.mark.parametrize`. În arhiva cu codul sursă, fișierele din `examples/s6/` conțin aceleași teste scrise cu parametrizare, ca să vezi diferența de lizibilitate.

---

## Capitolul 9: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Cu fixture-uri, parametrizare și configurare, proiectul nostru de curs a încetat să fie o colecție de scripturi și a devenit un **framework**: are un singur loc pentru pregătirea datelor, rulează pe mai multe medii, refuză să strice producția și își fixează dependențele. În Sesiunea 7 îl folosim pentru primul strat „real” al aplicației: API-ul REST.
:::


### 9.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| Fixture | o dependență cerută după nume, ca parametru al testului | apelarea directă a fixture-ului, ca funcție |
| `yield` | înainte = setup, după = teardown; teardown rulează și după un test picat | setup lung care lasă resurse orfane când pică |
| Graf de fixtures | un fixture poate cere alte fixture-uri; o instanță pe durata de viață | dependențe circulare, nume ambigue |
| Fabrică | fixture care returnează o funcție și curăță tot ce a creat | uitarea listei `created` |
| Scope | `function` < `class` < `module` < `session` | obiect mutabil la scope mare: teste dependente de ordine |
| `autouse` | rulează fără să fie cerut | magie invizibilă, greu de depanat |
| `conftest.py` | fixture-uri comune unui folder, fără import | `conftest.py` uriaș, cu fixture-uri duplicate |
| `pytest_addoption` | opțiuni proprii: `--env` | valoare implicită periculoasă (`prod`) |
| `parametrize` | un test, N scenarii independente | ID-uri automate, ilizibile sau cu date sensibile |
| `pytest.param` + `xfail` | defect cunoscut, documentat în suită | `xfail` uitat după repararea defectului (de aceea `xfail_strict`) |
| Data-driven | scenariile în JSON, testul le citește | date nevalidate, care produc teste fără sens |
| `pytest.ini` | `testpaths`, `addopts`, `markers`, `xfail_strict` | markeri neînregistrați, fără `--strict-markers` |
| Medii | CLI > `QA_ENV` > implicit; secretele din mediu | parole în Git, teste distructive pe producție |
| `requirements.txt` | versiuni fixate cu `==` | „la mine merge” |

### 9.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 8 în compilatorul din browser, apoi rulează varianta lor pytest local, cu `pytest -q`.
2. **Un fixture nou**: adaugă în `conftest.py` un fixture `locked_user`, care creează un utilizator și îl blochează (trei parole greșite). Scrie un test care verifică faptul că un utilizator blocat primește codul `LOCKED` chiar și cu parola corectă.
3. **Parametrizare cu cap**: transformă testul `test_account_locks_after_three_failures` într-un test parametrizat după numărul de încercări greșite (1, 2, 3, 4), cu rezultatul așteptat pentru fiecare. Care sunt valorile-limită?
4. **Un mediu nou**: adaugă un mediu `qa` în `VALID_ENVS` și fișierul `config/qa.json`. Câte teste noi apar automat, fără să scrii niciunul? (Indiciu: Capitolul 5.4.)
5. **Audit de configurare**: caută în proiectele tale (sau în proiectul de curs) orice parolă scrisă în cod. Mut-o într-o variabilă de mediu și verifică, cu un test și `monkeypatch`, că mesajul de eroare e clar când variabila lipsește.
6. **Pregătire pentru Sesiunea 7**: citește documentația Simple Books API (`https://simple-books-api.click`) și gândește-te ce fixture-uri ți-ar trebui ca să testezi plasarea unei comenzi: ce date se creează și ce trebuie șters la final?

> 💡 Știai că? Tot codul acestei sesiuni (proiectul complet, demonstrațiile din `examples/s6/`, provocările cu soluțiile lor și variantele pytest ale testelor) se află în arhiva `QA_Python_Sesiunea_6_Cod_Sursa.zip`. Rulat cu `pytest -q`, proiectul raportează toate testele din `tests/` ca trecute, plus un `xfailed`: defectul cunoscut BUG-142.

---

## Capitolul Bonus: Trei Incidente despre Medii, Date de Test și Configurare 🗓️

::: info 🧠 Perspectivă
Fixture-urile, parametrizarea și configurarea par subiecte „tehnice”, interne echipei de QA. Incidentele de mai jos arată că nu sunt. Un mediu de test legat la datele reale a trimis un e-mail ciudat către clienții unei platforme de streaming. O dată calendaristică, pe care nimeni nu a pus-o într-un set de date de test, a oprit o platformă cloud. O valoare de configurare greșită a blocat autentificarea în serviciile Google pentru aproape o oră. Niciunul dintre aceste defecte nu ar fi fost spectaculos de reparat. Toate au fost spectaculos de vizibile.
:::


### B.1 „Integration Test Email #1” – HBO Max (17 iunie 2021)

Într-o seară de joi, o parte dintre abonații HBO Max au primit un e-mail cu subiectul **„Integration Test Email #1”** și un singur rând de conținut, din care reieșea că șablonul este folosit doar de testele de integrare. Mesajul a devenit viral pe rețelele sociale în câteva ore. Compania și-a cerut scuze public a doua zi, a confirmat că e-mailul de test a fost trimis din greșeală către o parte din lista de abonați și a precizat, cu umor, că vina îi aparține unui intern, căruia echipa îi este alături.

Detaliile tehnice nu au fost publicate, dar tiparul este unul pe care orice tester îl recunoaște: **un test de integrare care, în acel moment, avea acces la date reale**, fie printr-o configurare de mediu greșită, fie printr-o listă de destinatari de producție folosită într-un context de test.

**Lecția pentru tester:** testele care trimit e-mailuri, SMS-uri, plăți sau notificări trebuie să ruleze pe medii izolate, cu destinatari de test (de exemplu, un server SMTP de test sau adrese dintr-un domeniu propriu). Protecția nu trebuie să depindă de atenția unei persoane, ci de cod: un fixture ca `writable_env`, o listă albă de domenii de e-mail permise în teste, o verificare automată că mediul nu este `prod`. Iar dacă totuși se întâmplă, felul în care a reacționat HBO Max (asumarea publică, fără vânătoare de vrăjitoare) este un exemplu de cultură sănătoasă a calității.

### B.2 Ziua bisectă care a oprit Azure (29 februarie 2012)

Pe 29 februarie 2012, platforma cloud Windows Azure a avut o întrerupere care a afectat mai multe regiuni timp de multe ore. Analiza publicată ulterior de Microsoft a arătat cauza: o componentă care rula în fiecare mașină virtuală genera un certificat valabil un an, calculând data de expirare **simplu: anul curent plus unu, aceeași zi și aceeași lună**. Pe 29 februarie 2012, rezultatul era 29 februarie 2013, o dată care nu există. Crearea certificatului eșua, mașinile virtuale nu puteau porni corect, iar mecanismele automate de recuperare au amplificat problema, propagând-o pe tot mai multe servere.

Iată logica naivă și o variantă corectă, în Python:

```python
from datetime import date


def cert_valid_to_naive(created: date) -> date:
    return created.replace(year=created.year + 1)        # logica din incident


def cert_valid_to_safe(created: date) -> date:
    try:
        return created.replace(year=created.year + 1)
    except ValueError:                                    # 29 februarie → 28 februarie
        return created.replace(year=created.year + 1, day=28)


for d in [date(2026, 3, 15), date(2028, 2, 28), date(2028, 2, 29)]:
    try:
        naive = cert_valid_to_naive(d)
    except ValueError as e:
        naive = f"ValueError: {e}"
    print(d, "|", naive, "|", cert_valid_to_safe(d))
# → 2026-03-15 | 2027-03-15 | 2027-03-15
# → 2028-02-28 | 2029-02-28 | 2029-02-28
# → 2028-02-29 | ValueError: day is out of range for month | 2029-02-28
```

Testul parametrizat care ar fi prins defectul, cu ID-uri care spun exact ce verifică:

```python
# fișier: examples/s6/test_leap_day.py
"""Capitolul Bonus: incidentul Azure din 29 februarie 2012, transformat în teste parametrizate."""
from datetime import date

import pytest


def cert_valid_to(created: date) -> date:
    """Data de expirare a unui certificat valabil un an, corectă și în anii bisecți."""
    try:
        return created.replace(year=created.year + 1)
    except ValueError:                       # 29 februarie nu există în anul următor
        return created.replace(year=created.year + 1, day=28)


@pytest.mark.parametrize(
    "created, expected",
    [
        (date(2026, 3, 15), date(2027, 3, 15)),
        (date(2028, 2, 28), date(2029, 2, 28)),
        (date(2028, 2, 29), date(2029, 2, 28)),
        (date(2027, 12, 31), date(2028, 12, 31)),
    ],
    ids=["zi-obisnuita", "28-februarie", "29-februarie-an-bisect", "sfarsit-de-an"],
)
def test_certificate_valid_for_one_year(created, expected):
    assert cert_valid_to(created) == expected
```

```text
$ pytest -v examples/s6/test_leap_day.py
======================== test session starts =========================
collected 4 items

examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[zi-obisnuita] PASSED [ 25%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[28-februarie] PASSED [ 50%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[29-februarie-an-bisect] PASSED [ 75%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[sfarsit-de-an] PASSED [100%]

========================= 4 passed in 0.04s ==========================
```

![Foto 6 — O pagină de agendă la sfârșitul lui februarie, într-un an bisect](/images/sessions/python-for-testing/photos/py_s6_leap_calendar.jpg)
<span class="image-caption">**Foto 6** — O pagină de agendă la sfârșitul lui februarie, într-un an bisect. Ziua de 29 februarie apare o dată la patru ani, deci un defect legat de ea poate sta ascuns ani întregi în cod, până când calendarul îl „activează”. Sursa: Fluff, Wikimedia Commons, licență CC BY-SA 3.0.</span>

**Lecția pentru tester:** datele calendaristice sunt un câmp clasic pentru analiza valorilor-limită: 29 februarie, 31 decembrie, 1 ianuarie, trecerea la ora de vară, fusurile orare. Pune-le **explicit** în tabelele de parametrizare. Un test care rulează doar cu „data de azi” verifică un singur caz, iar acela se schimbă de la o zi la alta.

### B.3 Cota de stocare care a blocat autentificarea Google (14 decembrie 2020)

Într-o dimineață de luni, timp de aproximativ **47 de minute**, utilizatorii din toată lumea nu au putut folosi serviciile Google care cer autentificare: Gmail, YouTube, Google Drive, Google Workspace și o parte din Google Cloud. Raportul publicat ulterior de Google a explicat lanțul: sistemul care gestionează identitatea utilizatorilor fusese mutat, cu câteva luni înainte, pe un sistem nou de gestionare a cotelor de stocare, dar părți din vechiul sistem au rămas active și raportau pentru acest serviciu un consum de **zero**. După expirarea unei perioade de grație, sistemul automat a redus cota de stocare a serviciului de identitate pe baza acestei valori greșite. Serviciul nu a mai putut scrie date, iar cererile autentificate au început să eșueze.

**Lecția pentru tester:** configurația este cod și are nevoie de teste: de la `pytest.ini` până la cotele unui sistem distribuit. Întrebările de pus în fiecare test de configurare sunt aceleași ca în Capitolul 6: ce se întâmplă cu valoarea implicită? Ce se întâmplă când o sursă de configurare raportează o valoare imposibilă (zero, gol, negativă)? Cine câștigă când două surse se contrazic? O singură aserțiune de tipul „cota nu poate scădea sub consumul real” ar fi transformat incidentul într-un test picat.

::: tip 💡 Analogia QualiAdept: „Exercițiul de evacuare”
Clădirile serioase fac exerciții de evacuare nu pentru că se așteaptă la incendiu mâine, ci pentru că, în ziua în care vine, nimeni nu mai are timp să citească instrucțiunile. Data de 29 februarie, mediul de producție, valoarea de configurare egală cu zero sunt „incendiile” rare ale software-ului. Fixture-urile care păzesc mediile, parametrii care includ zilele ciudate și testele de configurare sunt exercițiile de evacuare: costă puțin, se repetă automat și fac diferența în ziua care contează.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările, mai ales la Provocarea 2: tratarea unui setup eșuat la jumătate este exact detaliul care face diferența într-un framework folosit de o echipă întreagă.
:::


### A.1 Soluția Provocării 1

```python
# Soluția Provocării 1
LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    ("username-majuscule", "ADMIN", "QaAdmin#2026", "OK"),
    ("username-cu-spatii", "  admin  ", "QaAdmin#2026", "OK"),
    ("ess-valid", "ana.popescu", "Parola#Ana1", "OK"),
    ("parola-alt-caz", "Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
    ("utilizator-inexistent", "nimeni", "Oricare#123", "INVALID_CREDENTIALS"),
    ("username-gol", "", "QaAdmin#2026", "REQUIRED"),
    ("parola-goala", "Admin", "", "REQUIRED"),
    ("ambele-goale", "", "", "REQUIRED"),
    ("cont-inactiv", "fost.angajat", "Plecat#2024", "INACTIVE"),
]
print(len(LOGIN_CASES), "scenarii")   # → 10 scenarii
```

Varianta pytest a aceluiași tabel, din arhiva cu codul sursă:

```python
# fișier: examples/s6/test_challenge_1_login_cases.py
"""Provocarea 1, varianta pytest: tabelul de scenarii devine o listă de pytest.param."""
import pytest

USERS = {
    "admin": {"password": "QaAdmin#2026", "active": True},
    "ana.popescu": {"password": "Parola#Ana1", "active": True},
    "fost.angajat": {"password": "Plecat#2024", "active": False},
}


def login_result(username, password):
    key = (username or "").strip().lower()
    if not key or not password:
        return "REQUIRED"
    user = USERS.get(key)
    if user is None:
        return "INVALID_CREDENTIALS"
    if not user["active"]:
        return "INACTIVE"
    if user["password"] != password:
        return "INVALID_CREDENTIALS"
    return "OK"


LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    ("username-majuscule", "ADMIN", "QaAdmin#2026", "OK"),
    ("username-cu-spatii", "  admin  ", "QaAdmin#2026", "OK"),
    ("ess-valid", "ana.popescu", "Parola#Ana1", "OK"),
    ("parola-alt-caz", "Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
    ("utilizator-inexistent", "nimeni", "Oricare#123", "INVALID_CREDENTIALS"),
    ("username-gol", "", "QaAdmin#2026", "REQUIRED"),
    ("parola-goala", "Admin", "", "REQUIRED"),
    ("ambele-goale", "", "", "REQUIRED"),
    ("cont-inactiv", "fost.angajat", "Plecat#2024", "INACTIVE"),
]


@pytest.mark.parametrize(
    "username, password, expected",
    [pytest.param(u, p, e, id=case_id) for case_id, u, p, e in LOGIN_CASES],
)
def test_login_result(username, password, expected):
    assert login_result(username, password) == expected
```

### A.2 Soluția Provocării 2

```python
# Soluția Provocării 2
def temporary_users(store, usernames):
    created = []
    try:
        for name in usernames:
            store.create(name)
            created.append(name)
    except Exception:
        for name in reversed(created):     # setup eșuat la jumătate: curățăm ce am apucat să creăm
            store.delete(name)
        raise
    yield list(created)
    for name in reversed(created):         # teardown: în ordinea inversă creării
        store.delete(name)
```

Folosit ca fixture pytest, generatorul devine:

```python
# fișier: examples/s6/test_challenge_2_temporary_users.py
@pytest.fixture
def temp_users(store):
    yield from temporary_users(store, ["ana", "ion"])


def test_temporary_users_exist_during_the_test(store, temp_users):
    assert temp_users == ["ana", "ion"]
    assert set(store.users) == {"ana", "ion"}
```

### A.3 Soluția Provocării 3

```python
# Soluția Provocării 3
def load_cases(json_text):
    data = json.loads(json_text)
    cases, seen = [], set()
    for i, item in enumerate(data, start=1):
        missing = [k for k in REQUIRED_KEYS if k not in item]
        if missing:
            raise ValueError(f"cazul {i}: lipsește cheia {missing[0]!r}")
        case_id = item["id"]
        if case_id in seen:
            raise ValueError(f"cazul {i}: ID-ul {case_id!r} se repetă")
        if not case_id.isascii() or " " in case_id:
            raise ValueError(f"cazul {i}: ID-ul {case_id!r} trebuie să fie ASCII, fără spații")
        if item["expected"] not in ALLOWED_RESULTS:
            raise ValueError(f"cazul {i}: rezultat necunoscut {item['expected']!r}")
        seen.add(case_id)
        cases.append((case_id, item["username"], item["password"], item["expected"]))
    return cases
```

### A.4 Soluția Provocării 4

```python
# Soluția Provocării 4
def resolve_env(cli_value=None, environ=None):
    environ = {} if environ is None else environ
    env = (cli_value or environ.get("QA_ENV") or "staging").strip().lower()
    if env not in VALID_ENVS:
        raise ValueError(f"Mediu necunoscut: {env!r}")
    return env


def ensure_writable(env_name, read_only=False):
    if env_name in PROTECTED_ENVS or read_only:
        raise PermissionError(f"Mediul {env_name!r} este protejat: testele distructive nu rulează aici")
    return env_name


print(resolve_env("  DEV "), ensure_writable("staging"))   # → dev staging
```

> 💡 Știai că? În soluția Provocării 4, `environ` are valoarea implicită `{}`, nu `os.environ`. Așa, funcția este **deterministă**: rezultatul depinde doar de argumente, nu de calculatorul pe care rulează. În proiectul de curs (`src/qa_utils/config.py`) valoarea implicită este `os.environ`, pentru comoditate, iar testele folosesc `monkeypatch` ca să controleze mediul. Ambele abordări sunt corecte; important este ca testul să știe exact ce intră în funcție.

<script setup>
const challenge1Initial = `def is_valid_credentials(username: str, password: str) -> bool:
    # TODO: username nevid și fără spații
    # TODO: password >= 8 caractere, fără spații, cel puțin o cifră
    pass

print(is_valid_credentials("qa_user", "Secure123"))
print(is_valid_credentials("qa user", "Secure123"))
`

const challenge1TestCases = [
  {
    "name": "Credențiale valide",
    "call": "is_valid_credentials('qa_user', 'Secure123')",
    "expected": true
  },
  {
    "name": "Parolă prea scurtă (7 caractere)",
    "call": "is_valid_credentials('qa_user', 'Pass123')",
    "expected": false
  },
  {
    "name": "Parolă fără cifră",
    "call": "is_valid_credentials('qa_user', 'PasswordOnly')",
    "expected": false
  },
  {
    "name": "Username cu spațiu",
    "call": "is_valid_credentials('qa user', 'Secure123')",
    "expected": false
  },
  {
    "name": "Username gol",
    "call": "is_valid_credentials('', 'Secure123')",
    "expected": false
  }
]

const challenge1Solution = `def is_valid_credentials(username: str, password: str) -> bool:
    if not username or " " in username:
        return False
    if len(password) < 8 or " " in password:
        return False
    return any(ch.isdigit() for ch in password)
`

const challenge2Initial = `def resolve_test_config(defaults: dict, file_cfg: dict, env_vars: dict) -> dict:
    # TODO: Combină defaults < file_cfg < env_vars
    # TODO: Adaugă cheia 'blocked' = True dacă env == 'prod' și allow_destructive este True
    pass

print(resolve_test_config({"env": "dev", "timeout": 5}, {"env": "staging"}, {"timeout": 15}))
`

const challenge2TestCases = [
  {
    "name": "Prioritate env_vars > file_cfg > defaults",
    "call": "resolve_test_config({'env': 'dev', 'timeout': 5, 'allow_destructive': False}, {'env': 'staging'}, {'timeout': 15})",
    "expected": {
      "env": "staging",
      "timeout": 15,
      "allow_destructive": false,
      "blocked": false
    }
  },
  {
    "name": "Gardă activată pe prod cu destructive=True",
    "call": "resolve_test_config({'env': 'dev', 'allow_destructive': False}, {'env': 'prod'}, {'allow_destructive': True})",
    "expected": {
      "env": "prod",
      "allow_destructive": true,
      "blocked": true
    }
  },
  {
    "name": "Prod read-only permis (blocked=False)",
    "call": "resolve_test_config({'env': 'dev', 'allow_destructive': False}, {'env': 'prod'}, {})",
    "expected": {
      "env": "prod",
      "allow_destructive": false,
      "blocked": false
    }
  }
]

const challenge2Solution = `def resolve_test_config(defaults: dict, file_cfg: dict, env_vars: dict) -> dict:
    merged = {**defaults, **file_cfg, **env_vars}
    merged["blocked"] = merged.get("env") == "prod" and bool(merged.get("allow_destructive"))
    return merged
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează **parametrized data-driven testing și prioritatea configurărilor** direct în browser.

### Provocarea 1: Validator Parametrizat de Credențiale
**Scenariu:** Pentru un set de date de tip `@pytest.mark.parametrize`, trebuie să verifici dacă un `(username, password)` respectă politica de securitate: `username` nevid fără spații, `password` de minimum 8 caractere, fără spații, și conținând cel puțin o cifră.  
**Cerință:** Implementează `is_valid_credentials(username, password) -> bool`.

<PythonCompiler
  challenge-id="py-s6-c1"
  title="Provocarea 1: Validator Parametrizat de Credențiale"
  description="Validează combinațiile de credențiale după reguli stricte pentru teste data-driven."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Verifică bool(username) and ' ' not in username, len(password) &gt;= 8, ' ' not in password și any(c.isdigit() for c in password)."
/>

---

### Provocarea 2: Resolver de Configurare cu Gardă de Producție
**Scenariu:** În framework-urile profesionale, configurarea se combină în ordinea priorității: `env_vars` suprascrie `file_cfg`, care suprascrie `defaults`. Dacă rezultatul final are `env == 'prod'` și `allow_destructive` este `True`, trebuie blocat (`blocked: True`).  
**Cerință:** Implementează `resolve_test_config(defaults, file_cfg, env_vars)` care returnează dicționarul combinat plus cheia `'blocked'` (`True` dacă `env == 'prod'` și `allow_destructive` este `True`, altfel `False`).

<PythonCompiler
  challenge-id="py-s6-c2"
  title="Provocarea 2: Resolver de Configurare cu Gardă de Producție"
  description="Combină straturile de configurare și activează garda de protecție pentru mediul de producție."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Combină cu merged = {**defaults, **file_cfg, **env_vars} și setează merged['blocked'] = (merged.get('env') == 'prod' and bool(merged.get('allow_destructive')))."
/>
