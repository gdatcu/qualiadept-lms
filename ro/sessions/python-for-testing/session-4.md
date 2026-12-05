# Sesiunea 4: Clase, Obiecte și Relații între Ele (OOP în Testare)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-4-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce Programarea Orientată pe Obiecte (OOP) este standardul industrial pentru arhitecturile de testare automată: Page Object Model (POM), clienți de API și modele de date de test;
- definești clase Python robuste, stăpânind constructorul `__init__`, rolul parametrului `self` și diferența dintre atributele de instanță și cele de clasă;
- folosești corect decoratorii de metode `@property`, `@staticmethod` și `@classmethod`, ca să obții interfețe curate și sigure;
- scrii metode speciale (`__repr__`, `__str__`, `__eq__`, `__len__`, `__contains__`) și clase `@dataclass`, astfel încât aserțiunile pe obiecte să fie simple și rapoartele de eșec să fie lizibile;
- aplici cei 4 piloni ai OOP (încapsulare, moștenire, polimorfism, abstracție) exact acolo unde ajută un framework de testare;
- construiești o clasă `BasePage` reutilizabilă și pagini concrete care o moștenesc, cu `super().__init__()`;
- înțelegi de ce **compoziția** este adesea preferată moștenirii în automatizarea interfețelor (header, tabele, widget-uri);
- testezi logica unui Page Object **fără browser**, cu o dublură de test (`FakeDriver`), pe care o vom înlocui cu Selenium în Sesiunea 8;
- recunoști capcanele tipice din codul OOP generat de AI: ierarhii adânci, `super()` uitat, stare partajată între teste;
- rezolvi patru provocări practice direct în compilatorul Python din browser.
:::

> 💡 Știai că? Toate exemplele de cod din această sesiune au fost rulate și verificate înainte de a fi incluse în curs. Rezultatele pe care le vezi în comentarii (`# → ...`) sunt exact cele afișate de Python. Codul complet, gata de copiat, se află în pagina „Cod” a sesiunii și în arhiva cu codul sursă. Blocurile care încep cu `# (continuare)` folosesc clasele definite în blocul de dinainte: rulează-le unul după altul, în aceeași sesiune a compilatorului.

---

## Capitolul 1: De ce OOP în QA Automation? 🏛️

::: info 🧠 Perspectivă
În primele trei sesiuni am scris cod „de jos în sus”: variabile și tipuri (Sesiunea 1), colecții și bucle (Sesiunea 2), apoi funcții, excepții și fișiere (Sesiunea 3). Cu ele poți scrie deja un script de test care funcționează. Problema apare când scriptul devine o suită: zeci de teste, sute de selectori, patru oameni care modifică același cod. În IT Masterclass (Sesiunea 5) am văzut că limbajele au evoluat tocmai ca să gestioneze complexitatea; în QA Manual (Sesiunea 2) am învățat că un plan de testare bun are structură. OOP este structura pentru **codul** de test: ne permite să modelăm paginile web, utilizatorii și serviciile API ca entități inteligente, reutilizabile, cu un singur loc în care se schimbă fiecare detaliu.
:::


### 1.1 Problema scripturilor procedurale

Imaginează-ți trei teste pentru aplicația OrangeHRM, scrise procedural, cu selectorii direct în test:

```python
# Trei teste „procedurale”: fiecare repetă aceiași selectori
def test_login_admin(driver):
    driver.type("input[name='username']", "Admin")
    driver.type("input[name='password']", "admin123")
    driver.click("button[type='submit']")

def test_login_parola_gresita(driver):
    driver.type("input[name='username']", "Admin")
    driver.type("input[name='password']", "gresit")
    driver.click("button[type='submit']")

def test_login_camp_gol(driver):
    driver.type("input[name='username']", "")
    driver.click("button[type='submit']")

print("3 teste definite")   # → 3 teste definite
```

Totul pare în regulă până când echipa de dezvoltare schimbă atributul `name='username'` în `name='user'`. Acum trebuie să găsești și să modifici **fiecare** apariție a selectorului, în fiecare fișier de test. Într-un proiect real, asta înseamnă sute de locuri. Uiți unul singur și ai un test roșu care nu are nicio legătură cu un bug real.

![Fig. 1 — Script procedural vs. Page Object: unde stau selectorii](/images/sessions/python-for-testing/py_s4/fig01_procedural_vs_oop.png)
<span class="image-caption">**Fig. 1** — Script procedural vs. Page Object: unde stau selectorii:</span>

- **Stânga (procedural)**: fiecare test conține propria copie a selectorilor. O schimbare în interfață înseamnă N modificări, în N fișiere.
- **Dreapta (OOP)**: selectorii și pașii tehnici stau o singură dată, în clasa `LoginPage`. Testele cer doar „autentifică-te cu aceste date”.
- **Efectul**: când se schimbă interfața, repari **un** rând. Testele rămân neatinse, pentru că ele descriu comportamentul, nu detaliile tehnice.
- **Pentru tester**: un test care descrie intenția (`login_page.login("Admin", "admin123")`) poate fi citit și de un coleg din QA Manual, exact ca un caz de test scris în TestRail.

### 1.2 Clase vs. obiecte: planul arhitectural vs. casa construită

- **Clasa** (`class`) este șablonul (*blueprint*-ul). Ea descrie ce **date** (atribute) și ce **comportamente** (metode) vor avea toate entitățile de acel tip.
- **Obiectul** (instanța) este o realizare concretă a șablonului, în memorie, cu propriile valori.

```python
class TestUser:
    """Un utilizator de test, cu datele și acțiunile lui."""

    def __init__(self, username: str, email: str, role: str = "viewer"):
        # Atribute de instanță: fiecare utilizator are valorile lui
        self.username = username
        self.email = email
        self.role = role
        self.is_authenticated = False

    def login(self) -> None:
        """Simulează autentificarea utilizatorului."""
        self.is_authenticated = True
        print(f"Utilizatorul '{self.username}' s-a autentificat ca {self.role}.")


admin_user = TestUser(username="andrei_admin", email="admin@qa.ro", role="admin")
tester_user = TestUser(username="elena_qa", email="elena@qa.ro")

admin_user.login()                    # → Utilizatorul 'andrei_admin' s-a autentificat ca admin.
print(admin_user.is_authenticated)    # → True
print(tester_user.is_authenticated)   # → False
print(type(tester_user).__name__)     # → TestUser
print(tester_user.role)               # → viewer
```

Am creat **două** obiecte din **aceeași** clasă. Fiecare are propriile valori: autentificarea lui `admin_user` nu îl autentifică și pe `tester_user`.

![Fig. 2 — O clasă, mai multe obiecte](/images/sessions/python-for-testing/py_s4/fig02_class_vs_object.png)
<span class="image-caption">**Fig. 2** — O clasă, mai multe obiecte:</span>

- **Sus**: clasa `TestUser` definește atributele (`username`, `email`, `role`, `is_authenticated`) și metoda `login()`. Clasa nu are încă valori concrete.
- **Jos**: fiecare apel `TestUser(...)` construiește un obiect nou, cu propriile valori. Obiectele sunt independente unul de altul.
- **Metoda `login()`** este scrisă o singură dată, în clasă, dar lucrează pe datele obiectului pe care este apelată.
- **Pentru tester**: un set de date de test (un admin, un utilizator obișnuit, un utilizator blocat) devine o listă de obiecte construite din aceeași clasă, nu trei dicționare scrise de mână, fiecare cu altă greșeală de tastare.

![Foto 1 — Alan Kay, unul dintre pionierii programării orientate pe obiecte](/images/sessions/python-for-testing/photos/py_s4_alan_kay.jpg)
<span class="image-caption">**Foto 1** — Alan Kay, unul dintre pionierii programării orientate pe obiecte. La Xerox PARC, în anii 1970, echipa lui a creat limbajul Smalltalk, în care „totul este un obiect” care comunică prin mesaje. Kay este considerat, de obicei, cel care a popularizat termenul „object-oriented”. Sursa: Marcin Wichary, Wikimedia Commons, licență CC BY 2.0.</span>

> 💡 Știai că? Primul limbaj cu clase și obiecte a fost **Simula 67**, creat în Norvegia de Ole-Johan Dahl și Kristen Nygaard, la Centrul Norvegian de Calcul, pentru simulări (cozi la ghișee, trafic, procese industriale). Ideile Simula au inspirat Smalltalk, C++, Java și, mai târziu, Python. Dahl și Nygaard au primit în 2001 Premiul Turing pentru aceste idei.

![Foto 2 — Plăcuța „Simulatavla” de la Universitatea din Oslo](/images/sessions/python-for-testing/photos/py_s4_simula_tavla.jpg)
<span class="image-caption">**Foto 2** — Plăcuța „Simulatavla” („tabla Simula”) dintr-o sală a Universității din Oslo, care amintește de lucrul lui Ole-Johan Dahl și Kristen Nygaard la limbajul Simula, strămoșul tuturor limbajelor cu clase și obiecte. Sursa: Gunhild M. Haugnes/UiO, Wikimedia Commons, licență CC BY 4.0.</span>

### 1.3 Rolul lui `self` și al constructorului `__init__`

Metoda specială `__init__` este **constructorul** clasei, mai exact inițializatorul ei. Python o apelează automat la fiecare instanțiere (`TestUser(...)`), imediat după ce a creat obiectul gol. Rolul ei este să pună obiectul într-o **stare inițială validă**.

Parametrul `self` este obiectul curent. Prin `self`, o metodă știe pe datele **cărui** obiect lucrează. Python îl transmite automat ca prim argument: apelul `user.login()` este, de fapt, `TestUser.login(user)`.

```python
class TestUser:
    def __init__(self, username: str):
        self.username = username
        self.is_authenticated = False

    def login(self) -> None:
        self.is_authenticated = True


user = TestUser("elena_qa")
user.login()               # forma obișnuită
TestUser.login(user)       # exact același apel, scris „pe larg”
print(user.is_authenticated)        # → True
print(type(user).login is TestUser.login)  # → True  (metoda trăiește în clasă)
```

![Fig. 3 — Ce face Python când scrii user.login()](/images/sessions/python-for-testing/py_s4/fig03_self_binding.png)
<span class="image-caption">**Fig. 3** — Ce face Python când scrii `user.login()`:</span>

- **Pasul 1**: Python caută metoda `login` în clasa obiectului (`TestUser`).
- **Pasul 2**: o „leagă” de obiect, adică pregătește apelul cu obiectul ca prim argument.
- **Pasul 3**: execută `TestUser.login(user)`. În interiorul metodei, `self` este exact `user`.
- **Consecința**: dacă uiți `self` din semnătura metodei (`def login():`), apelul `user.login()` aruncă `TypeError`, pentru că Python trimite un argument pe care metoda nu-l așteaptă.

```python
class Broken:
    def login():            # lipsește self
        return "ok"

try:
    Broken().login()
except TypeError as error:
    print(error)   # → Broken.login() takes 0 positional arguments but 1 was given
```

> 💡 Știai că? Numele `self` este doar o convenție, nu un cuvânt rezervat. Poți scrie `def login(this):` și codul va funcționa. Nu o face totuși: toate instrumentele (editoare, linters, colegii tăi) se așteaptă la `self`, iar un cod de test trebuie să fie, înainte de toate, previzibil.

### 1.4 Atribute de instanță vs. atribute de clasă

- Un **atribut de instanță** se creează în `__init__`, prin `self.nume = ...`. Fiecare obiect are propria copie.
- Un **atribut de clasă** se declară direct în corpul clasei, în afara metodelor. Există **o singură dată** și este împărțit de toate obiectele.

Atributele de clasă sunt utile pentru **constante** comune: adresa de bază a aplicației, un timeout implicit, un selector care nu se schimbă niciodată. Devin însă o capcană periculoasă când conțin o colecție **mutabilă** (listă, dicționar, set):

```python
# ❌ PERICULOS: lista este a clasei, deci comună tuturor sesiunilor!
class BrokenSession:
    visited_urls = []

s1 = BrokenSession()
s1.visited_urls.append("/dashboard")

s2 = BrokenSession()
print(s2.visited_urls)                        # → ['/dashboard']
print(s1.visited_urls is s2.visited_urls)     # → True
```

Sesiunea `s2` „a vizitat” o pagină pe care n-a deschis-o niciodată. Într-o suită de teste, asta înseamnă că testul B vede datele lăsate de testul A. Testul B trece sau pică în funcție de **ordinea** în care rulează testele: exact definiția unui test instabil (*flaky test*).

```python
# ✅ CORECT: lista se creează în __init__, câte una pentru fiecare obiect
class SafeSession:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"   # constantă: OK ca atribut de clasă

    def __init__(self):
        self.visited_urls = []

    def visit(self, path: str) -> None:
        self.visited_urls.append(self.BASE_URL + path)


a = SafeSession()
a.visit("/web/index.php/dashboard/index")
b = SafeSession()
print(len(a.visited_urls), len(b.visited_urls))   # → 1 0
print(SafeSession.BASE_URL == a.BASE_URL)         # → True
```

![Fig. 4 — Atribut de clasă vs. atribut de instanță](/images/sessions/python-for-testing/py_s4/fig04_class_vs_instance_attrs.png)
<span class="image-caption">**Fig. 4** — Atribut de clasă vs. atribut de instanță:</span>

- **Stânga**: în `BrokenSession`, lista `visited_urls` aparține clasei. Ambele obiecte au doar o etichetă spre **aceeași** listă (exact fenomenul nume–obiect din Sesiunea 1, capitolul 2).
- **Dreapta**: în `SafeSession`, fiecare obiect primește în `__init__` propria listă. Modificarea uneia nu o atinge pe cealaltă.
- **Constanta `BASE_URL`** poate rămâne fără grijă atribut de clasă, pentru că un `str` este imutabil: nimeni nu o poate modifica „pe loc”.
- **Regula practică**: atribute de clasă doar pentru valori imutabile (texte, numere, tupluri). Tot ce se modifică în timpul testului se creează în `__init__`.

::: tip 💡 Analogia QualiAdept: „Forma de prăjituri și aluatul”
Clasa este forma de tăiat prăjituri: o singură formă, cu un contur precis. Obiectele sunt prăjiturile tăiate cu ea: au toate aceeași formă, dar fiecare are propriul aluat, propria glazură și propriile ornamente. Un atribut de instanță este glazura unei prăjituri. Un atribut de clasă mutabil este ca și cum toate prăjiturile ar împărți **aceeași** glazură: dacă muști dintr-una, dispare glazura de pe toate. Nimeni nu vrea astfel de prăjituri și niciun tester nu vrea astfel de teste.
:::


#### 🕵️ Ochiul de Tester: argumentul implicit mutabil din `__init__`

Aceeași capcană are și o variantă mai bine ascunsă: o listă folosită ca **valoare implicită** a unui parametru. Valoarea implicită se creează **o singură dată**, când Python citește definiția funcției, nu la fiecare apel.

```python
class TestUserBuggy:
    def __init__(self, username: str, roles: list = []):   # ❌ lista implicită e comună!
        self.username = username
        self.roles = roles

u1 = TestUserBuggy("ana")
u1.roles.append("admin")
u2 = TestUserBuggy("bogdan")
print(u2.roles)   # → ['admin']


class TestUserFixed:
    def __init__(self, username: str, roles: list | None = None):   # ✅
        self.username = username
        self.roles = list(roles) if roles is not None else []

f1 = TestUserFixed("ana")
f1.roles.append("admin")
f2 = TestUserFixed("bogdan")
print(f2.roles)   # → []
```

Utilizatorul `bogdan` a devenit administrator fără ca cineva să-i dea acest drept. Imaginează-ți ce înseamnă asta într-un test de permisiuni: testul „un utilizator obișnuit nu vede meniul Admin” pică doar uneori, iar raportul de bug ajunge la dezvoltatori, care pierd o zi căutând o problemă inexistentă în aplicație. Regula de aur: **valoarea implicită este `None`**, iar lista se creează în corpul metodei. Asistenții AI generează frecvent forma greșită; caut-o mereu la code review.

---

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul proiect de testare pe care l-ai văzut (sau la OrangeHRM). Ce **trei** entități ai modela ca clase? Pentru fiecare, notează două atribute și două metode. De exemplu: `LeaveRequest` cu atributele `employee` și `days`, și metodele `submit()` și `cancel()`. Care dintre atributele tale ar fi, în mod natural, atribute de clasă?

### ⚡ Mini-Lab Practic: Modelarea unui `TestCase` cu Stare (`__init__` & `self`)

<PythonCompiler
  challenge-id="py-s4-q1"
  title="Mini-Lab: Clasa TestCase cu Tranziții de Stare"
  description="Implementează clasa TestCase(name) cu status inițial &quot;PENDING&quot;, metodă mark_passed() (-> &quot;PASSED&quot;) și mark_failed(reason) (-> &quot;FAILED&quot; + salvează self.reason)."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="În __init__ setează self.name, self.status = &quot;PENDING&quot;, self.reason = &quot;&quot;."
/>

---

## Capitolul 2: Anatomia unei Clase: Metode, Decoratori și Metode Speciale 🎛️

::: info 🧠 Perspectivă
În Sesiunea 3 am învățat să scriem funcții reutilizabile, cu parametri, valori implicite și type hints. O metodă este, tehnic, tot o funcție, doar că trăiește în interiorul unei clase și primește obiectul ca prim argument. Python ne oferă însă mai multe **tipuri** de metode, fiecare cu alt rol. Le alegem după o întrebare simplă: de ce informație are nevoie metoda? De datele obiectului, de clasă în ansamblu sau de niciuna? Răspunsul corect face diferența între o clasă pe care colegii o folosesc intuitiv și una pe care o folosesc greșit.
:::


### 2.1 Metode de instanță: comportamentul obiectului

Majoritatea metodelor sunt **metode de instanță**: primesc `self`, citesc și modifică starea obiectului. Într-un Page Object, ele corespund acțiunilor utilizatorului: completează un câmp, apasă un buton, citește un mesaj.

Un truc util este ca o metodă să returneze `self`. Așa, apelurile se pot înlănțui într-o propoziție fluentă (*fluent interface*):

```python
class SearchForm:
    def __init__(self):
        self.criteria = {}

    def with_name(self, name: str) -> "SearchForm":
        self.criteria["name"] = name
        return self                      # returnăm obiectul, ca să putem continua lanțul

    def with_status(self, status: str) -> "SearchForm":
        self.criteria["status"] = status
        return self

    def build_query(self) -> str:
        return "&".join(f"{key}={value}" for key, value in sorted(self.criteria.items()))


query = SearchForm().with_name("Linda").with_status("Full-Time").build_query()
print(query)   # → name=Linda&status=Full-Time
```

### 2.2 Proprietăți cu `@property`: stare calculată, citită ca un atribut

Decoratorul `@property` transformă o metodă într-un atribut „calculat”: o citești fără paranteze, dar valoarea se calculează la fiecare citire. Este ideal pentru verificări de stare:

```python
class ApiTestClient:
    def __init__(self, base_url: str, token: str | None = None):
        self.base_url = base_url.rstrip("/")
        self.token = token

    @property
    def is_authenticated(self) -> bool:
        """Calculată la fiecare citire: avem un token suficient de lung?"""
        return bool(self.token and len(self.token) > 10)


client = ApiTestClient("https://simple-books-api.click/", token="eyJhbGciOiJIUzI1NiIsInR5cCI6")
print(client.base_url)            # → https://simple-books-api.click
print(client.is_authenticated)    # → True
client.token = None
print(client.is_authenticated)    # → False

try:
    client.is_authenticated = True    # o proprietate fără setter nu poate fi suprascrisă
except AttributeError as error:
    print(error)   # → property 'is_authenticated' of 'ApiTestClient' object has no setter
```

Ultimul bloc arată un avantaj important: o proprietate fără *setter* este **doar pentru citire**. Un test nu poate „păcăli” clientul declarându-l autentificat; poate doar să-i dea un token.

O proprietate poate avea și un *setter*, în care **validăm** valoarea înainte s-o acceptăm. O configurare greșită pică imediat, cu un mesaj clar, nu peste douăzeci de minute, în mijlocul suitei:

```python
class BrowserConfig:
    def __init__(self, timeout_s: float = 10):
        self.timeout_s = timeout_s        # trece prin setter-ul de mai jos

    @property
    def timeout_s(self) -> float:
        return self._timeout_s

    @timeout_s.setter
    def timeout_s(self, value: float) -> None:
        if value <= 0:
            raise ValueError(f"timeout_s trebuie să fie pozitiv, nu {value}")
        self._timeout_s = float(value)


config = BrowserConfig()
config.timeout_s = 30
print(config.timeout_s)    # → 30.0
try:
    BrowserConfig(timeout_s=0)
except ValueError as error:
    print(error)   # → timeout_s trebuie să fie pozitiv, nu 0
```

### 2.3 Metode statice cu `@staticmethod`

O metodă statică nu primește nici `self`, nici clasa. Este o funcție obișnuită, grupată logic în clasa de care ține. O folosim pentru utilitare fără stare:

```python
class LocatorHelper:
    @staticmethod
    def by_test_id(test_id: str) -> str:
        """Construiește selectorul standard data-testid."""
        return f"[data-testid='{test_id}']"

    @staticmethod
    def by_name(name: str) -> str:
        return f"input[name='{name}']"


print(LocatorHelper.by_test_id("submit-order-button"))   # → [data-testid='submit-order-button']
print(LocatorHelper.by_name("username"))                 # → input[name='username']
```

### 2.4 Metode de clasă cu `@classmethod`: constructori alternativi

O metodă de clasă primește **clasa** (convenția este `cls`), nu obiectul. Cea mai utilă întrebuințare în testare este **constructorul alternativ**: o metodă care construiește un obiect dintr-o altă sursă de date, de exemplu din răspunsul JSON al unui API sau dintr-un rând de fișier CSV.

```python
class TestUser:
    def __init__(self, username: str, email: str, role: str = "viewer"):
        self.username = username
        self.email = email
        self.role = role

    @classmethod
    def from_api(cls, payload: dict) -> "TestUser":
        """Construiește un TestUser din răspunsul JSON al API-ului."""
        return cls(username=payload["userName"], email=payload["email"], role=payload.get("role", "viewer"))

    @classmethod
    def admin(cls) -> "TestUser":
        """O „fabrică” pentru cel mai folosit utilizator de test."""
        return cls("Admin", "admin@orangehrm.test", "admin")


api_response = {"userName": "linda.anderson", "email": "linda@orangehrm.test"}
linda = TestUser.from_api(api_response)
print(linda.username, linda.role)   # → linda.anderson viewer
print(TestUser.admin().role)        # → admin
```

Pentru că folosește `cls(...)`, nu `TestUser(...)`, constructorul alternativ funcționează corect și în subclase: `AdminUser.from_api(...)` va construi un `AdminUser`.

![Fig. 5 — Cele patru tipuri de metode și ce primesc](/images/sessions/python-for-testing/py_s4/fig05_method_types.png)
<span class="image-caption">**Fig. 5** — Cele patru tipuri de metode și ce primesc:</span>

- **Metodă de instanță**: primește `self`, adică obiectul. Citește și modifică starea lui. Exemplu: `login_page.login(...)`.
- **`@property`**: tot o metodă de instanță, dar citită ca un atribut, fără paranteze. Exemplu: `client.is_authenticated`.
- **`@classmethod`**: primește `cls`, adică clasa. Construiește obiecte noi. Exemplu: `TestUser.from_api(payload)`.
- **`@staticmethod`**: nu primește nimic implicit. Este un utilitar grupat în clasă. Exemplu: `LocatorHelper.by_test_id("save")`.
- **Întrebarea de decizie**: de ce are nevoie codul? De obiect → metodă de instanță sau proprietate; de clasă → `@classmethod`; de nimic → `@staticmethod` (sau o simplă funcție de modul).

### 2.5 Metode speciale: `__repr__`, `__str__` și `__eq__`

Metodele speciale (*dunder methods*, de la *double underscore*) sunt apelate de Python în situații precise. Trei dintre ele schimbă radical calitatea testelor:

- `__repr__` produce reprezentarea „tehnică” a obiectului, cea afișată în consolă și în **rapoartele de eșec** ale lui pytest;
- `__str__` produce textul „prietenos”, folosit de `print()` și de f-strings;
- `__eq__` decide ce înseamnă `a == b`.

Fără `__eq__`, Python compară obiectele după **identitate**, exact ca operatorul `is` din Sesiunea 1. Două obiecte cu aceleași date sunt, așadar, „diferite”:

```python
class UserProfileNaive:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

expected = UserProfileNaive(10, "dan@qa.ro")
actual = UserProfileNaive(10, "dan@qa.ro")
print(expected == actual)   # → False
print(expected)             # afișează ceva de forma <__main__.UserProfileNaive object at 0x7f…>
```

Rezultatul `False` este surprinzător pentru un începător, iar mesajul cu adresa de memorie nu ajută pe nimeni într-un raport de bug. Iată versiunea profesionistă:

```python
class UserProfile:
    def __init__(self, user_id: int, email: str, role: str):
        self.user_id = user_id
        self.email = email
        self.role = role

    def __repr__(self) -> str:
        return f"UserProfile(user_id={self.user_id}, email={self.email!r}, role={self.role!r})"

    def __str__(self) -> str:
        return f"{self.email} ({self.role})"

    def __eq__(self, other) -> bool:
        if not isinstance(other, UserProfile):
            return NotImplemented
        return (self.user_id, self.email, self.role) == (other.user_id, other.email, other.role)


u1 = UserProfile(10, "dan@qa.ro", "admin")
u2 = UserProfile(10, "dan@qa.ro", "admin")
u3 = UserProfile(10, "dan@qa.ro", "viewer")
print(u1 == u2)       # → True
print(u1 == u3)       # → False
print(repr(u3))       # → UserProfile(user_id=10, email='dan@qa.ro', role='viewer')
print(f"Profil: {u1}")   # → Profil: dan@qa.ro (admin)
assert u1 == u2
```

Două detalii de finețe:

- `return NotImplemented` (nu `False`) când celălalt obiect este de alt tip îi permite lui Python să încerce și comparația „din partea cealaltă”. Rezultatul final este tot `False`, dar codul se comportă corect și cu alte clase.
- Când o aserțiune pică, pytest afișează `repr()`-ul ambelor obiecte. Cu `__repr__` scris bine, raportul spune imediat ce s-a schimbat: `role='viewer'` în loc de `role='admin'`. Vom vedea asta în detaliu în Sesiunea 5.

![Fig. 6 — Ce se întâmplă la assert u1 == u2](/images/sessions/python-for-testing/py_s4/fig06_dunder_assert.png)
<span class="image-caption">**Fig. 6** — Ce se întâmplă la `assert u1 == u2`:</span>

- **Pasul 1**: Python transformă `u1 == u2` în apelul `u1.__eq__(u2)`.
- **Fără `__eq__`**: se folosește comparația implicită, după identitate. Două obiecte create separat nu sunt niciodată „egale”.
- **Cu `__eq__`**: comparăm câmpurile de business pe care le alegem noi (ID, e-mail, rol).
- **La eșec**: raportul afișează `__repr__`-ul obiectelor. Un `__repr__` clar transformă un mesaj criptic într-un diagnostic de un rând.

> 💡 Știai că? Dacă o clasă definește `__eq__`, dar nu și `__hash__`, Python o face automat **nehashabilă**: obiectele ei nu mai pot fi puse într-un `set` și nu pot fi chei de dicționar. Încearcă `{u1}` și vei primi `TypeError: unhashable type: 'UserProfile'`. Este o protecție: obiectele mutabile care se compară după valoare nu ar trebui să-și schimbe „locul” într-un set după o modificare. Clasele `@dataclass(frozen=True)` din secțiunea următoare rezolvă elegant problema.

### 2.6 Containere proprii: `__len__` și `__contains__`

Două metode speciale mai puțin cunoscute fac obiectele de test să se citească natural în aserțiuni: `__len__` (pentru `len(obj)`) și `__contains__` (pentru operatorul `in`).

```python
class ShoppingCart:
    def __init__(self):
        self._items = {}          # nume produs -> cantitate

    def add(self, product: str, quantity: int = 1) -> None:
        self._items[product] = self._items.get(product, 0) + quantity

    def __len__(self) -> int:
        return sum(self._items.values())

    def __contains__(self, product: str) -> bool:
        return product in self._items


cart = ShoppingCart()
cart.add("Laptop")
cart.add("Mouse", 2)
print(len(cart))           # → 3
print("Mouse" in cart)     # → True
print("Monitor" in cart)   # → False
assert len(cart) == 3 and "Laptop" in cart
```

### 2.7 Clase de date cu `@dataclass`

Pentru obiectele care sunt, în primul rând, **pachete de date** (date de test, payload-uri, rezultate așteptate), scrierea manuală a lui `__init__`, `__repr__` și `__eq__` devine repetitivă. Modulul standard `dataclasses` le generează automat:

```python
from dataclasses import dataclass, field

@dataclass
class Employee:
    first_name: str
    last_name: str
    employee_id: str
    skills: list[str] = field(default_factory=list)   # o listă NOUĂ pentru fiecare obiect

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"


e1 = Employee("Linda", "Anderson", "0001")
e2 = Employee("Linda", "Anderson", "0001")
e1.skills.append("SQL")
print(e1)                    # → Employee(first_name='Linda', last_name='Anderson', employee_id='0001', skills=['SQL'])
print(e2.skills)             # → []
print(e1 == Employee("Linda", "Anderson", "0001", ["SQL"]))   # → True
print(e1.full_name)          # → Linda Anderson
```

`field(default_factory=list)` este varianta corectă a capcanei din capitolul 1: fiecare obiect primește propria listă. De fapt, `dataclass` refuză chiar să accepte o listă ca valoare implicită directă (`skills: list = []`) și aruncă `ValueError` la definirea clasei.

Cu `frozen=True`, obiectele devin **imutabile** și, ca bonus, hashabile. Este forma ideală pentru datele de test care **nu** trebuie să se schimbe în timpul rulării:

```python
from dataclasses import dataclass, FrozenInstanceError

@dataclass(frozen=True)
class Credentials:
    username: str
    password: str

ADMIN = Credentials("Admin", "admin123")
try:
    ADMIN.password = "altceva"
except FrozenInstanceError as error:
    print(error)                        # → cannot assign to field 'password'
print(len({ADMIN, Credentials("Admin", "admin123")}))   # → 1
```

::: tip 💡 Analogia QualiAdept: „Telecomanda televizorului”
O clasă bine proiectată este ca o telecomandă. Butoanele sunt metodele de instanță: apeși „Volum +” și televizorul își schimbă starea. Afișajul mic care arată canalul curent este o `@property`: îl citești, nu îl apeși. Butonul „Setări din fabrică” este un `@classmethod`: construiește o configurație nouă, completă. Iar lanterna mică încorporată în telecomandă este un `@staticmethod`: e utilă și stă la îndemână, dar nu are nicio legătură cu starea televizorului. Nimeni nu vrea o telecomandă la care volumul se reglează din meniul de setări din fabrică.
:::


#### 🕵️ Ochiul de Tester: ce câmpuri compară `__eq__`?

`__eq__` este, de fapt, o **decizie de testare**. Dacă un model de date include câmpuri care se schimbă la fiecare rulare (`created_at`, un ID generat de server, un token), un `__eq__` generat automat le va compara și pe ele, iar testul `assert actual == expected` va pica mereu. Ai trei opțiuni sănătoase: compari doar câmpurile de business (un `__eq__` scris de mână, ca în `UserProfile`); excluzi câmpurile volatile cu `field(compare=False)` într-un `dataclass`; sau compari explicit câmpurile importante în test. Ce nu trebuie să faci niciodată este să „repari” testul eliminând aserțiunea.

```python
from dataclasses import dataclass, field

@dataclass
class Booking:
    book_id: int
    customer: str
    created_at: str = field(compare=False)   # ignorat la ==, dar afișat în repr

expected = Booking(3, "Ana Pop", created_at="(oricare)")
actual = Booking(3, "Ana Pop", created_at="2026-12-04T19:55:01Z")
print(actual == expected)   # → True
```

---

#### 🧪 Exercițiu de reflexie

Ai primit de la un coleg clasa de mai jos. Ce tip de metodă ar trebui să fie fiecare dintre cele trei, și de ce? `def slugify(text)` (transformă „Linda Anderson” în „linda-anderson”), `def from_csv_row(row)` (construiește un angajat dintr-un rând CSV) și `def is_active(self)` (verifică dacă angajatul are contract activ). Bonus: ce ar afișa pytest la un eșec dacă clasa nu are `__repr__`?

### ⚡ Mini-Lab Practic: Rată de Succes Calculată cu `@property`

<PythonCompiler
  challenge-id="py-s4-q2"
  title="Mini-Lab: Proprietatea @property pass_rate"
  description="Adaugă proprietatea @property pass_rate pe clasa TestSuiteStats(passed, failed) care returnează procentul rotunjit la 1 zecimală (sau 0.0 dacă totalul e 0)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="total = self.passed + self.failed; return 0.0 if total == 0 else round((self.passed / total) * 100, 1)"
/>

---

## Capitolul 3: Cei 4 Piloni OOP Aplicați în QA Automation 🏛️

::: info 🧠 Perspectivă
Teoria OOP se predă de obicei prin exemple cu animale și mașini: un `Câine` care „moștenește” un `Animal` și care „latră” polimorfic. Pentru un tester, exemplele acestea sunt la fel de utile ca un plan de testare pentru o aplicație inexistentă. Cei patru piloni ai OOP au însă, fiecare, o întrebuințare foarte concretă într-un framework de testare: **încapsularea** ascunde selectorii, **moștenirea** pune comportamentul comun într-o `BasePage`, **polimorfismul** ne lasă să rulăm același test pe implementări diferite, iar **abstracția** obligă fiecare pagină nouă să respecte același contract. În QA Manual (Sesiunea 3) am vorbit despre testarea statică și despre standardele de cod; pilonii OOP sunt, în fond, standardele de arhitectură ale codului de test.
:::


![Fig. 7 — Cei 4 piloni OOP, traduși în limbajul testerului](/images/sessions/python-for-testing/py_s4/fig07_four_pillars.png)
<span class="image-caption">**Fig. 7** — Cei 4 piloni OOP, traduși în limbajul testerului:</span>

- **Încapsularea**: testul nu vede selectorii, ci doar metode de business (`login()`, `apply_coupon()`). Detaliile tehnice se schimbă într-un singur loc.
- **Moștenirea**: `BasePage` conține ce au în comun toate paginile (deschidere, click, scriere, citire de text, log). Paginile concrete adaugă doar ce le este specific.
- **Polimorfismul**: același apel (`page.is_loaded()`, `reporter.report(...)`) face lucruri diferite pentru obiecte diferite. Testul nu trebuie să știe cu ce implementare lucrează.
- **Abstracția**: o clasă de bază abstractă definește contractul. O pagină nouă care uită o metodă obligatorie nici măcar nu poate fi instanțiată.

### 3.1 Încapsularea: separarea selectorilor de scenariile de test

Încapsularea înseamnă să grupăm datele și metodele care lucrează cu ele **în aceeași clasă**, ascunzând detaliile de implementare. Testul apelează o metodă clară de business, nu un șir de selectori și click-uri:

```python
class CartComponent:
    def __init__(self):
        # Selectorii sunt detalii interne ale componentei (prefixul _ semnalează asta)
        self._promo_input = "input[name='coupon']"
        self._apply_button = "#btn-apply-coupon"
        self._applied = []

    def apply_coupon(self, coupon_code: str) -> None:
        """Testul cere „aplică cuponul”, fără să știe ce ID are câmpul."""
        print(f"Scriem cuponul '{coupon_code}' în {self._promo_input} și apăsăm {self._apply_button}")
        self._applied.append(coupon_code.upper())

    @property
    def applied_coupons(self) -> tuple:
        return tuple(self._applied)       # o copie imutabilă: testul nu poate modifica lista internă


cart = CartComponent()
cart.apply_coupon("qa20")   # → Scriem cuponul 'qa20' în input[name='coupon'] și apăsăm #btn-apply-coupon
print(cart.applied_coupons)   # → ('QA20',)
```

Python nu are cuvinte-cheie `private` sau `protected`, ca Java sau C#. Are în schimb două convenții:

- **un singur underscore** (`_promo_input`): „detaliu intern, nu-l folosi din afară”. Este o înțelegere între programatori, nu o interdicție;
- **două underscore-uri** (`__secret`): Python redenumește automat atributul (*name mangling*) în `_NumeClasa__secret`, ca să evite coliziunile de nume în subclase.

```python
class TokenStore:
    def __init__(self, token: str):
        self.__token = token

    def masked(self) -> str:
        return self.__token[:4] + "…" + self.__token[-2:]


store = TokenStore("eyJhbGciOiJIUzI1NiJ9.abc")
print(store.masked())   # → eyJh…bc
try:
    print(store.__token)
except AttributeError as error:
    print(error)   # → 'TokenStore' object has no attribute '__token'
print(store._TokenStore__token[:6])   # → eyJhbG
```

Ultimul rând arată că *name mangling* nu este securitate: oricine poate citi atributul, dacă știe numele redenumit. Pentru un framework de testare, un singur underscore este, aproape întotdeauna, suficient.

![Fig. 8 — Straturile încapsulării într-un test UI](/images/sessions/python-for-testing/py_s4/fig08_encapsulation_layers.png)
<span class="image-caption">**Fig. 8** — Straturile încapsulării într-un test UI:</span>

- **Stratul de test**: descrie scenariul în limbaj de business (`login_page.login("Admin", "admin123")`, `assert dashboard.title == "Dashboard"`).
- **Stratul de pagini**: traduce intenția în pași tehnici și știe selectorii (`input[name='username']`).
- **Stratul de driver**: vorbește cu browserul (în această sesiune, `FakeDriver`; din Sesiunea 8, Selenium WebDriver).
- **Regula**: fiecare strat vorbește doar cu stratul de dedesubt. Testul nu atinge niciodată direct driverul, iar pagina nu face aserțiuni de business.

### 3.2 Moștenirea: arhitectura `BasePage`

Moștenirea permite unei clase **fiu** (*subclass*) să preia atributele și metodele unei clase **părinte** (*superclass*) și să adauge propriile metode. În testarea UI este fundamentul claselor de tip pagină:

```python
class BasePage:
    """Clasa părinte: comportamentul comun tuturor paginilor aplicației."""

    def __init__(self, driver, base_url: str = "https://opensource-demo.orangehrmlive.com/web/index.php"):
        self.driver = driver
        self.base_url = base_url

    def navigate_to(self, path: str) -> None:
        print(f"[Driver] Navigare către {self.base_url}{path}")

    def find_element(self, locator: str) -> str:
        print(f"[Driver] Localizare element: {locator}")
        return f"Element({locator})"


class LoginPage(BasePage):
    def __init__(self, driver):
        super().__init__(driver)          # constructorul părintelui setează driver și base_url
        self.username_input = "input[name='username']"
        self.password_input = "input[name='password']"
        self.submit_button = "button[type='submit']"

    def open(self) -> None:
        self.navigate_to("/auth/login")

    def login(self, user: str, password: str) -> None:
        for locator in (self.username_input, self.password_input, self.submit_button):
            self.find_element(locator)
        print(f"[Login] Autentificare declanșată pentru {user}")


page = LoginPage(driver="driver-simulat")
page.open()   # → [Driver] Navigare către https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
page.login("Admin", "admin123")
# → [Driver] Localizare element: input[name='username']
# → [Driver] Localizare element: input[name='password']
# → [Driver] Localizare element: button[type='submit']
# → [Login] Autentificare declanșată pentru Admin
print(isinstance(page, BasePage))                  # → True
print([cls.__name__ for cls in LoginPage.mro()])   # → ['LoginPage', 'BasePage', 'object']
```

`LoginPage.mro()` (*Method Resolution Order*) arată ordinea în care Python caută o metodă: întâi în `LoginPage`, apoi în `BasePage`, apoi în `object`, rădăcina tuturor claselor. Când scrii `page.navigate_to(...)`, Python nu găsește metoda în `LoginPage`, așa că urcă la `BasePage` și o folosește pe cea de acolo.

O subclasă poate și **suprascrie** (*override*) o metodă a părintelui. Cu `super().metoda(...)` poate apela, în continuare, și versiunea părintelui, adăugând doar ce îi lipsește:

```python
# (continuare) – folosește BasePage din blocul anterior
class AuditedPage(BasePage):
    def navigate_to(self, path: str) -> None:
        print(f"[Audit] {type(self).__name__} deschide {path}")
        super().navigate_to(path)          # apoi comportamentul standard


AuditedPage(driver=None).navigate_to("/pim/viewEmployeeList")
# → [Audit] AuditedPage deschide /pim/viewEmployeeList
# → [Driver] Navigare către https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList
```

![Fig. 9 — Ierarhia de pagini: un singur nivel de moștenire](/images/sessions/python-for-testing/py_s4/fig09_inheritance_tree.png)
<span class="image-caption">**Fig. 9** — Ierarhia de pagini: un singur nivel de moștenire:</span>

- **Rădăcina**: `BasePage` conține metodele comune (`open`, `type`, `click`, `text_of`) și referința la driver.
- **Frunzele**: `LoginPage`, `DashboardPage`, `PimPage` și `LeavePage` moștenesc `BasePage` și adaugă selectorii și acțiunile lor.
- **Adâncimea**: un singur nivel. Fiecare pagină se poate înțelege citind două clase: ea însăși și `BasePage`.
- **Pentru tester**: o metodă nouă adăugată în `BasePage` (de exemplu, o captură de ecran la eșec) devine instant disponibilă pe toate paginile.

#### 🕵️ Ochiul de Tester: `super().__init__()` uitat

Dacă o subclasă își definește propriul `__init__` și **uită** să apeleze `super().__init__(...)`, constructorul părintelui nu mai rulează. Atributele pe care le seta el (aici, `driver`) nu există, iar testul cade la primul pas, cu un mesaj care pare să nu aibă legătură cu cauza:

```python
# (continuare) – folosește BasePage din blocurile anterioare
class BrokenLoginPage(BasePage):
    def __init__(self, driver):
        # lipsește: super().__init__(driver)
        self.username_input = "input[name='username']"

    def open(self) -> None:
        print(self.driver)


try:
    BrokenLoginPage(driver="driver-simulat").open()
except AttributeError as error:
    print(error)   # → 'BrokenLoginPage' object has no attribute 'driver'
```

Când vezi `object has no attribute 'driver'` (sau `'page'`, `'session'`, `'client'`) într-o subclasă, prima întrebare de pus este: „s-a apelat `super().__init__()`?”. Este una dintre cele mai frecvente erori din codul generat de AI pentru Page Objects.

---

![Foto 3 — Barbara Liskov, autoarea principiului substituției](/images/sessions/python-for-testing/photos/py_s4_liskov.jpg)
<span class="image-caption">**Foto 3** — Barbara Liskov, profesoară la MIT. Principiul care îi poartă numele (Liskov Substitution Principle, formulat în conferința „Data Abstraction and Hierarchy”, 1987) spune, pe scurt, că o subclasă trebuie să poată înlocui clasa părinte fără ca programul să se strice. A primit Premiul Turing în 2008. Sursa: Kenneth C. Zirkel, Wikimedia Commons, licență CC BY-SA 3.0.</span>

> 💡 Știai că? Principiul lui Liskov are o traducere directă în testare: **orice test scris pentru `BasePage` trebuie să treacă și pentru fiecare subclasă**. Dacă `DashboardPage.open()` returnează altceva decât promite `BasePage.open()`, sau aruncă o excepție pe care părintele nu o aruncă niciodată, ierarhia este greșită, chiar dacă fiecare clasă „funcționează” separat.

### 3.3 Polimorfismul: același apel, comportamente diferite

Polimorfismul înseamnă că obiecte de tipuri diferite răspund la **același mesaj** (același nume de metodă), fiecare în felul lui. Codul care le folosește nu trebuie să știe cu ce tip lucrează. În Python, polimorfismul este natural, prin *duck typing*: „dacă merge ca o rață și măcăne ca o rață, atunci e o rață”. Contează ce metode are obiectul, nu din ce clasă provine.

Un exemplu clasic din testare: raportarea rezultatelor. Aceleași rezultate pot fi afișate în consolă pentru un om sau exportate în JSON pentru un sistem de CI:

```python
import json

class ConsoleReporter:
    def report(self, results: dict) -> str:
        passed = sum(1 for ok in results.values() if ok)
        return f"{passed}/{len(results)} teste trecute"


class JsonReporter:
    def report(self, results: dict) -> str:
        failed = [name for name, ok in results.items() if not ok]
        return json.dumps({"total": len(results), "failed": failed})


def publish(reporter, results: dict) -> None:
    """Nu știe ce fel de reporter primește: îi cere doar să raporteze."""
    print(reporter.report(results))


results = {"test_login_valid": True, "test_login_invalid": True, "test_logout": False}
for reporter in (ConsoleReporter(), JsonReporter()):
    publish(reporter, results)
# → 2/3 teste trecute
# → {"total": 3, "failed": ["test_logout"]}
```

Funcția `publish` funcționează cu orice obiect care are o metodă `report(results)`. Mâine poți adăuga un `SlackReporter` sau un `HtmlReporter` fără să modifici un singur rând din `publish`. Acesta este și principiul din spatele **dublurilor de test**: un `FakeDriver` și un driver Selenium real au aceleași metode, deci o pagină poate lucra cu oricare dintre ele.

### 3.4 Abstracția: contractul `BasePage` cu `abc`

Abstracția înseamnă să descriem **ce** trebuie să facă o clasă, fără să spunem încă **cum**. Modulul standard `abc` (*Abstract Base Classes*) ne permite să declarăm metode obligatorii. O subclasă care nu le implementează pe toate nu poate fi instanțiată:

```python
from abc import ABC, abstractmethod

class Page(ABC):
    @abstractmethod
    def is_loaded(self) -> bool:
        """Fiecare pagină trebuie să știe să verifice dacă s-a încărcat."""


class DashboardPage(Page):
    def is_loaded(self) -> bool:
        return True


class IncompletePage(Page):
    pass                                   # a uitat să implementeze is_loaded()


print(DashboardPage().is_loaded())   # → True
try:
    IncompletePage()
except TypeError as error:
    print(error)   # → Can't instantiate abstract class IncompletePage without an implementation for abstract method 'is_loaded'
```

Eroarea apare **la construirea obiectului**, nu peste zece pași de test, când cineva ar fi apelat pentru prima dată `is_loaded()`. Este exact filosofia testării statice din QA Manual, Sesiunea 3: găsim defectul cât mai devreme, cât e ieftin de reparat.

> 💡 Știai că? Textul exact al acestei erori diferă ușor între versiuni. Python 3.12 (folosit la verificarea exemplelor) spune „without an implementation for abstract method 'is_loaded'”, iar Python 3.11 (compilatorul din browser) spune „with abstract method is_loaded”. Tipul erorii, `TypeError`, este același. De aceea, într-un test robust verificăm tipul excepției și, cel mult, un fragment stabil din mesaj (de exemplu, numele metodei), nu tot textul.

::: tip 💡 Analogia QualiAdept: „Priza standard”
Abstracția este standardul prizei din perete. Nu-i pasă ce aparat bagi în ea: un uscător de păr, un laptop sau un aspirator. Cere doar ca ștecărul să respecte forma standard. Polimorfismul este faptul că fiecare aparat face altceva cu același curent. Moștenirea este cablajul comun din spatele peretelui, făcut o singură dată pentru toată casa. Încapsularea este carcasa aparatului: nu trebuie să știi cum arată circuitele din uscătorul de păr ca să-l folosești. Un electrician care ar trage cablaje separate pentru fiecare aparat ar fi echivalentul unui framework de testare fără `BasePage`.
:::


---

#### 🧪 Exercițiu de reflexie

Gândește-te la trei pagini din OrangeHRM: Login, PIM (lista de angajați) și Leave (cererile de concediu). Ce metode ar trebui să fie în `BasePage`, pentru că le folosesc toate? Ce metodă ar merita să fie **abstractă**, ca fiecare pagină să fie obligată s-o implementeze? Și ce metodă nu are ce căuta în `BasePage`, deși două dintre pagini ar folosi-o?

### ⚡ Mini-Lab Practic: Aserțiuni Curate pe Obiecte cu `__eq__`

<PythonCompiler
  challenge-id="py-s4-q3"
  title="Mini-Lab: Comparare Entități API cu __eq__"
  description="Implementează metoda __eq__ pe clasa ApiUser(user_id, email) astfel încât două instanțe să fie egale dacă au același user_id și același email."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Verifică isinstance(other, ApiUser) and self.user_id == other.user_id and self.email == other.email."
/>

---

## Capitolul 4: Compoziție vs. Moștenire și Arhitectura Page Object Model 🧩

::: info 🧠 Perspectivă
Moștenirea este o unealtă puternică, dar și cea mai folosită greșit din tot OOP-ul. Cartea care a influențat o generație de programatori, *Design Patterns* (Gamma, Helm, Johnson și Vlissides, 1994), formula deja regula: preferă compunerea obiectelor în locul moștenirii de clase. În automatizarea UI, regula aceasta separă framework-urile care rezistă ani de zile de cele pe care echipa le rescrie la fiecare redesign. În acest capitol construim, pas cu pas, o arhitectură Page Object Model completă și o testăm **fără browser**, cu o dublură de test. În Sesiunea 8 vom păstra exact aceleași pagini și vom schimba doar driverul.
:::


### 4.1 „O pagină **are** un header”, nu „o pagină **este** un header”

O pagină de Checkout nu **este** un Header și nu **este** un Footer. Pagina **are** un header și **are** un footer. Când folosim moștenirea pentru tot, ajungem la ierarhii imposibil de întreținut, cu nume ca `CheckoutPageWithHeaderAndCartAndFooter`. Compoziția rezolvă problema: componentele devin **atribute** ale paginii.

```python
class NavigationHeader:
    def click_logo(self) -> None:
        print("Navigare către Home")

    def search(self, query: str) -> None:
        print(f"Căutare după: {query}")


class CheckoutPage:
    def __init__(self, driver):
        self.driver = driver
        self.header = NavigationHeader()          # compoziție: pagina ARE un header
        self.order_summary = "#order-summary"


checkout = CheckoutPage("driver-simulat")
checkout.header.search("iPhone 15")   # → Căutare după: iPhone 15
```

Același `NavigationHeader` poate fi pus acum pe zece pagini diferite, fără ca vreuna să-l moștenească.

![Fig. 10 — Moștenire adâncă vs. compoziție](/images/sessions/python-for-testing/py_s4/fig10_composition.png)
<span class="image-caption">**Fig. 10** — Moștenire adâncă vs. compoziție:</span>

- **Stânga (de evitat)**: un lanț de cinci clase, fiecare adăugând câte o bucată de interfață. O modificare în vârful lanțului afectează toate clasele de dedesubt, iar cine citește `CheckoutPage` trebuie să parcurgă cinci fișiere.
- **Dreapta (recomandat)**: `CheckoutPage` moștenește doar `BasePage` și **conține** componente: `Header`, `CartWidget`, `Footer`.
- **Reutilizare**: componentele pot fi folosite pe orice pagină care le afișează, independent de ierarhie.
- **Testare**: fiecare componentă poate fi testată separat, cu propriile teste, ca o piesă de Lego verificată înainte de montaj.

![Foto 4 — Piese de Lego, imaginea perfectă a compoziției](/images/sessions/python-for-testing/photos/py_s4_lego.jpg)
<span class="image-caption">**Foto 4** — Piese de Lego de toate formele și culorile. O casă de Lego nu „moștenește” de la o cărămidă: este compusă din cărămizi standard, care se potrivesc între ele pentru că respectă aceeași interfață (știfturile de sus și găurile de jos). Exact așa se construiește o pagină din componente. Sursa: Alan Chia, Wikimedia Commons, licență CC BY-SA 2.0.</span>

### 4.2 Dubluri de test: un `FakeDriver` în loc de browser

Ca să testăm logica Page Objects fără un browser real, folosim o **dublură de test** (*test double*): un obiect care se comportă suficient de asemănător cu cel real ca să ne lase să verificăm codul nostru. În literatura de testare (Gerard Meszaros, *xUnit Test Patterns*, 2007) se disting mai multe tipuri:

| Tip de dublură | Ce face | Exemplu în framework-ul nostru |
|---|---|---|
| Dummy | Este doar transmis, nu e folosit | un `driver=None` pentru un test care nu atinge browserul |
| Stub | Returnează răspunsuri fixe | un client API care returnează mereu același JSON |
| Spy | Înregistrează cum a fost folosit | lista `actions` din `FakeDriver` |
| Mock | Verifică singur așteptările despre apeluri | `unittest.mock.Mock` (Sesiunea 7) |
| Fake | O implementare simplificată, dar funcțională | `FakeDriver`, care simulează login-ul OrangeHRM |

`FakeDriver` de mai jos simulează pagina de login a aplicației demo OrangeHRM. Are doar cinci metode, aceleași pe care le vor folosi paginile noastre: `get`, `type`, `click`, `text_of` și atributul `current_url`. Selectorii sunt cei ai aplicației reale la momentul scrierii cursului; în Sesiunea 8 îi vom verifica în DevTools.

```python
class FakeDriver:
    """Dublură de test (fake + spy) pentru browser: simulează login-ul OrangeHRM, fără browser."""

    BASE = "https://opensource-demo.orangehrmlive.com/web/index.php"
    USERS = {"Admin": "admin123"}

    def __init__(self):
        self.current_url = ""
        self._fields = {}
        self._texts = {}
        self.actions = []                       # „spionul”: tot ce s-a întâmplat, în ordine

    def get(self, url: str) -> None:
        self.current_url = url
        self._fields.clear()
        self._texts.clear()
        self.actions.append("GET " + url.replace(self.BASE, ""))

    def type(self, selector: str, text: str) -> None:
        self._fields[selector] = text
        shown = "***" if "password" in selector else text      # nu scriem parole în log!
        self.actions.append(f"TYPE {selector} <- {shown!r}")

    def click(self, selector: str) -> None:
        self.actions.append(f"CLICK {selector}")
        if selector == "button[type='submit']" and self.current_url.endswith("/auth/login"):
            user = self._fields.get("input[name='username']", "")
            password = self._fields.get("input[name='password']", "")
            if not user or not password:
                self._texts[".oxd-input-field-error-message"] = "Required"
            elif self.USERS.get(user) == password:
                self.get(self.BASE + "/dashboard/index")
                self._texts["h6.oxd-topbar-header-breadcrumb-module"] = "Dashboard"
            else:
                self._texts[".oxd-alert-content-text"] = "Invalid credentials"

    def text_of(self, selector: str) -> str:
        return self._texts.get(selector, "")


driver = FakeDriver()
driver.get(FakeDriver.BASE + "/auth/login")
driver.type("input[name='username']", "Admin")
driver.type("input[name='password']", "admin123")
driver.click("button[type='submit']")
print(driver.current_url.endswith("/dashboard/index"))   # → True
for action in driver.actions:
    print(action)
# → GET /auth/login
# → TYPE input[name='username'] <- 'Admin'
# → TYPE input[name='password'] <- '***'
# → CLICK button[type='submit']
# → GET /dashboard/index
```

![Fig. 11 — Dublura de test: aceleași pagini, două drivere](/images/sessions/python-for-testing/py_s4/fig11_fake_driver.png)
<span class="image-caption">**Fig. 11** — Dublura de test: aceleași pagini, două drivere:</span>

- **Centru**: clasele de pagină (`LoginPage`, `DashboardPage`) folosesc doar metodele `get`, `type`, `click`, `text_of`.
- **Stânga (azi)**: `FakeDriver` implementează aceste metode în memorie. Testele rulează în milisecunde, oriunde, inclusiv în compilatorul din browser.
- **Dreapta (Sesiunea 8)**: un adaptor peste Selenium WebDriver implementează **aceleași** metode, dar controlează un Chrome real.
- **Polimorfism în practică**: paginile nu știu și nu trebuie să știe cu ce driver lucrează. Schimbăm driverul, nu paginile.

### 4.3 `BasePage` și primele pagini reale

Acum scriem varianta „de producție” a lui `BasePage` și a paginilor, peste `FakeDriver`:

```python
# (continuare) – folosește clasa FakeDriver din blocul anterior
class BasePage:
    """Comportamentul comun tuturor paginilor OrangeHRM."""

    BASE_URL = "https://opensource-demo.orangehrmlive.com/web/index.php"
    PATH = ""

    def __init__(self, driver):
        self.driver = driver

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def type(self, selector: str, text: str) -> None:
        self.driver.type(selector, text)

    def click(self, selector: str) -> None:
        self.driver.click(selector)

    def text_of(self, selector: str) -> str:
        return self.driver.text_of(selector)

    @property
    def url(self) -> str:
        return self.driver.current_url

    def is_loaded(self) -> bool:
        return self.url.endswith(self.PATH)


class DashboardPage(BasePage):
    PATH = "/dashboard/index"
    TITLE = "h6.oxd-topbar-header-breadcrumb-module"

    @property
    def title(self) -> str:
        return self.text_of(self.TITLE)


class LoginPage(BasePage):
    PATH = "/auth/login"
    USERNAME = "input[name='username']"
    PASSWORD = "input[name='password']"
    SUBMIT = "button[type='submit']"
    ERROR = ".oxd-alert-content-text"

    def login(self, username: str, password: str):
        """Intenția utilizatorului: „mă autentific”. Returnează pagina pe care ajungem."""
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.click(self.SUBMIT)
        dashboard = DashboardPage(self.driver)
        return dashboard if dashboard.is_loaded() else self

    @property
    def error_message(self) -> str:
        return self.text_of(self.ERROR)


driver = FakeDriver()
dashboard = LoginPage(driver).open().login("Admin", "admin123")
print(type(dashboard).__name__, "|", dashboard.title)   # → DashboardPage | Dashboard

login_page = LoginPage(FakeDriver()).open()
result = login_page.login("Admin", "parola-gresita")
print(result is login_page, "|", result.error_message)   # → True | Invalid credentials
```

Observă trei decizii de design:

- selectorii sunt **atribute de clasă** (texte imutabile, comune tuturor obiectelor), așa cum am învățat în capitolul 1;
- `open()` returnează `self`, ca să putem scrie `LoginPage(driver).open().login(...)`;
- `login()` returnează **pagina pe care ajunge utilizatorul**: `DashboardPage` la succes, aceeași `LoginPage` la eșec. Testul „navighează” prin aplicație urmând obiectele returnate.

### 4.4 Primele teste peste Page Objects

Cu paginile și `FakeDriver` gata, testele devin scurte și se citesc ca un caz de test din TestRail. Deocamdată le scriem ca funcții simple cu `assert` și le apelăm manual; din Sesiunea 5, pytest le va descoperi și rula singur.

```python
# (continuare) – folosește FakeDriver, LoginPage și DashboardPage de mai sus
def test_login_valid():
    dashboard = LoginPage(FakeDriver()).open().login("Admin", "admin123")
    assert isinstance(dashboard, DashboardPage)
    assert dashboard.title == "Dashboard"

def test_login_parola_gresita():
    page = LoginPage(FakeDriver()).open().login("Admin", "gresit")
    assert page.error_message == "Invalid credentials"

def test_parola_nu_apare_in_log():
    driver = FakeDriver()
    LoginPage(driver).open().login("Admin", "admin123")
    assert all("admin123" not in action for action in driver.actions)


for test in (test_login_valid, test_login_parola_gresita, test_parola_nu_apare_in_log):
    test()
    print("PASSED", test.__name__)
# → PASSED test_login_valid
# → PASSED test_login_parola_gresita
# → PASSED test_parola_nu_apare_in_log
```

Al treilea test merită o mențiune specială: verifică o cerință de **securitate** (parolele nu ajung în loguri), nu una funcțională. Un astfel de test nu se scrie singur; îl scrie un tester care s-a gândit că logurile de CI sunt vizibile pentru zeci de oameni.

### 4.5 Componente reutilizabile prin compoziție

Meniul principal al OrangeHRM apare pe toate paginile de după login. Îl modelăm ca o **componentă**, pe care o compunem în pagini:

```python
# (continuare)
class MainMenu:
    """Componentă: meniul din stânga, prezent pe toate paginile după login."""
    def __init__(self, driver):
        self.driver = driver

    @staticmethod
    def item(module: str) -> str:
        return f"a.oxd-main-menu-item[href*='{module}']"

    def go_to(self, module: str) -> None:
        self.driver.click(self.item(module))


class PimPage(BasePage):
    PATH = "/pim/viewEmployeeList"

    def __init__(self, driver):
        super().__init__(driver)
        self.menu = MainMenu(driver)           # compoziție


driver = FakeDriver()
pim = PimPage(driver).open()
pim.menu.go_to("leave")
print(driver.actions[-1])   # → CLICK a.oxd-main-menu-item[href*='leave']
print(pim.is_loaded())      # → True
```

### 4.6 Regulile de aur ale Page Object Model

![Fig. 12 — Arhitectura Page Object Model, de la test la browser](/images/sessions/python-for-testing/py_s4/fig12_pom_architecture.png)
<span class="image-caption">**Fig. 12** — Arhitectura Page Object Model, de la test la browser:</span>

- **Testele** (`tests/`): descriu scenarii și conțin **toate** aserțiunile de business.
- **Paginile** (`src/pages/`): oferă metode care corespund intențiilor utilizatorului și returnează următoarea pagină.
- **Componentele** (`src/pages/components/`): bucăți de interfață reutilizabile (meniu, header, tabel, paginare), compuse în pagini.
- **Driverul**: singurul strat care vorbește cu browserul. Poate fi `FakeDriver` sau Selenium, fără ca restul să se schimbe.
- **Direcția dependențelor**: doar de sus în jos. O pagină nu importă niciodată un test, iar driverul nu știe nimic despre pagini.

Cele șase reguli pe care le vom respecta în tot cursul:

1. **O metodă = o intenție a utilizatorului.** `login(user, password)`, nu `type_username()` + `type_password()` + `click_submit()` expuse separat testului.
2. **Selectorii stau într-un singur loc**: în pagina sau componenta căreia îi aparțin. Niciodată în test.
3. **Paginile nu fac aserțiuni de business.** Ele returnează informații (`title`, `error_message`), iar testul decide dacă sunt corecte. Excepție acceptată: verificări tehnice de tipul „pagina s-a încărcat”.
4. **Metodele de navigare returnează pagina următoare.** Testul urmează aplicația, nu o ghicește.
5. **Fără date de test în pagini.** Credențialele, numele de angajați și sumele vin din test sau din fișiere de date (Sesiunea 3), nu sunt scrise în clase.
6. **Moștenire cu un singur nivel, compoziție pentru rest.** `BasePage` → pagină concretă, iar elementele comune devin componente.

Codul din această sesiune își găsește locul în proiectul de portofoliu al cursului astfel:

```text
qualiadept-python-for-testing/
├── src/
│   └── pages/
│       ├── __init__.py
│       ├── fake_driver.py         # FakeDriver – dublura de test (azi)
│       ├── base_page.py           # BasePage
│       ├── login_page.py          # LoginPage
│       ├── dashboard_page.py      # DashboardPage
│       └── components/
│           └── main_menu.py       # MainMenu – componentă compusă în pagini
└── tests/
    └── unit/
        └── test_pages.py          # testele de mai sus, rulate de pytest din Sesiunea 5
```

::: tip 💡 Analogia QualiAdept: „Ghidul turistic și harta”
Un test bun este ca o excursie cu un ghid turistic. Tu spui „vreau să ajung la catedrală”, iar ghidul (Page Object-ul) știe pe ce străzi să meargă, unde să traverseze și ce autobuz să ia. Dacă primăria închide o stradă pentru lucrări (dezvoltatorii schimbă un selector), ghidul își schimbă traseul, iar tu ajungi tot la catedrală, fără să afli măcar că a existat o problemă. Un test procedural este turistul care a învățat pe de rost fiecare stradă: la prima stradă închisă, se rătăcește.
:::


#### 🕵️ Ochiul de Tester: un singur selector schimbat, zero teste atinse

Fă experimentul: în `LoginPage`, schimbă `USERNAME = "input[name='username']"` în `"input[name='user']"` și rulează din nou cele trei teste. Toate vor pica (pentru că `FakeDriver` simulează aplicația cu vechiul selector), dar vei repara **un singur rând**, nu trei teste. Acum imaginează-ți 300 de teste de login, înregistrare și resetare de parolă. Asta este diferența dintre un framework care se întreține într-o oră și unul care se întreține într-o săptămână. La un code review, întrebarea standard este: „dacă se schimbă acest element în interfață, câte fișiere trebuie modificate?”. Răspunsul corect este „unul”.

---

#### 🧪 Exercițiu de reflexie

Desenează pe o foaie arhitectura pentru pagina Leave List din OrangeHRM: ce clasă de pagină ar fi, ce componente ar conține (filtre de dată, tabel de rezultate, paginare) și ce ar returna metoda `search(from_date, to_date)`. Care dintre componente ar putea fi refolosite și pe pagina PIM?

## Capitolul 5: Matricea de Decizie QualiAdept 🧭

::: info 🧠 Perspectivă
Un începător în OOP face, de obicei, una dintre două greșeli: fie nu folosește deloc clase și rămâne la scripturi lungi, fie transformă orice în clasă, inclusiv o funcție de trei rânduri care adună două numere. Ambele extreme fac codul de test mai greu de citit. Matricea de mai jos, construită pe experiența proiectelor reale de automatizare, te ajută să alegi structura potrivită pentru fiecare problemă. Este echivalentul, pentru cod, al tabelelor de decizie din QA Manual (Sesiunea 5): o întrebare clară, un răspuns clar.
:::


### 5.1 Ce structură alegem, și când

| Structură | Când o folosim în QA | Exemplu tipic | Semnal de alarmă |
|---|---|---|---|
| Funcție simplă (`def`) | operații fără stare: parsare, transformare, calcul | `parse_price()`, `extract_token()` | o funcție cu 6 parametri care se transmit mereu împreună |
| Clasă completă (`class`) | entități cu stare și comportament | `LoginPage`, `ApiClient`, `DbSession` | o clasă cu o singură metodă și fără atribute |
| `@dataclass` | pachete de date: date de test, payload-uri, rezultate | `Employee`, `Credentials`, `Booking` | un `@dataclass` cu 15 metode de business |
| `@property` | stare calculată, citită ca un atribut | `client.is_authenticated`, `page.title` | o proprietate care face cereri HTTP lente |
| `@classmethod` | constructori alternativi | `TestUser.from_api()`, `Config.from_env()` | o metodă de clasă care modifică un atribut de clasă mutabil |
| `@staticmethod` | utilitare legate logic de clasă | `LocatorHelper.by_test_id()` | o metodă statică folosită peste tot, nu doar în clasa ei |
| Clasă abstractă (`ABC`) | contracte obligatorii pentru o familie de clase | `Page.is_loaded()`, `Reporter.report()` | o clasă abstractă cu o singură subclasă |
| Moștenire (`BasePage`) | comportament comun **tuturor** paginilor | navigare, click, scriere, captură la eșec | mai mult de un nivel de moștenire |
| Compoziție (componente) | bucăți de interfață prezente pe mai multe pagini | `MainMenu`, `DataTable`, `Pagination` | o componentă care știe pe ce pagină se află |

### 5.2 Trei întrebări înainte de a scrie o clasă

1. **Are stare care se schimbă?** Dacă nu, o funcție sau un `@staticmethod` este, probabil, suficient.
2. **Este „un fel de” sau „are un”?** „LoginPage **este** o pagină” → moștenire din `BasePage`. „Pagina **are** un meniu” → compoziție.
3. **Cine o va citi?** Un test se citește de zeci de ori mai des decât se scrie. Dacă un coleg din QA Manual nu poate înțelege numele metodelor, numele sunt greșite, oricât de elegant ar fi codul.

::: tip 💡 Analogia QualiAdept: „Trusa de scule a instalatorului”
Un instalator bun nu repară un robinet cu barosul și nu dărâmă un perete cu șurubelnița. Fiecare unealtă din trusă are o întrebuințare: cheia franceză pentru piulițe, banda de teflon pentru filete, cleștele pentru țevi subțiri. Matricea de decizie este eticheta de pe fiecare compartiment al trusei. La început o citești de fiecare dată; după câteva luni, mâna ta știe singură ce unealtă să ia.
:::


---

## Capitolul 6: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspectivă
Asistenții AI generează cod OOP foarte repede și, la prima vedere, foarte convingător: clase cu docstring-uri, type hints și nume elegante. În Sesiunea 1 am văzut că AI-ul poate scrie aserțiuni care trec și pe cod stricat. În OOP, capcanele sunt mai subtile, pentru că sunt **arhitecturale**: codul funcționează azi, dar devine fragil, instabil sau imposibil de întreținut peste trei luni. Rolul tău este cel de *AI Supervisor*: accepți viteza, dar verifici structura.
:::


### 6.1 Ierarhii adânci și fragile de moștenire

Modelele AI tind să creeze lanțuri lungi: `LoginPage` → `SecurePage` → `FormPage` → `Page` → `Base`. Fiecare nivel adaugă câte o metodă, iar o modificare în vârf poate strica zeci de pagini de dedesubt. Poți măsura problema direct:

```python
class Base: ...
class Page(Base): ...
class FormPage(Page): ...
class SecurePage(FormPage): ...
class AiGeneratedLoginPage(SecurePage): ...

class LoginPage: ...          # în realitate ar moșteni direct BasePage

depth = len(AiGeneratedLoginPage.mro()) - 1      # fără clasa însăși
print(f"Niveluri deasupra paginii generate de AI: {depth}")   # → Niveluri deasupra paginii generate de AI: 5
print(f"Niveluri deasupra paginii recomandate: {len(LoginPage.mro()) - 1}")   # → Niveluri deasupra paginii recomandate: 1
```

Regula QualiAdept: **cel mult un nivel** între `BasePage` și pagina concretă. Tot ce este comun doar unor pagini devine componentă.

### 6.2 `super().__init__()` uitat

Am văzut eroarea în capitolul 3: `AttributeError: '...' object has no attribute 'driver'`. AI-ul o produce mai ales când îi ceri să „adauge un constructor” unei pagini existente: scrie un `__init__` nou, cu atributele cerute, și uită de constructorul părintelui. Verifică întotdeauna că fiecare `__init__` dintr-o subclasă începe cu `super().__init__(...)`.

### 6.3 Starea care se scurge între teste

Pe lângă atributele de clasă mutabile din capitolul 1, AI-ul mai produce o variantă periculoasă: un obiect de pagină creat **o singură dată**, la nivel de modul, și refolosit de toate testele.

```python
class Driver:
    def __init__(self):
        self.cart = []

shared_driver = Driver()            # ❌ creat o singură dată, la importul modulului

def test_adauga_laptop():
    shared_driver.cart.append("Laptop")
    assert shared_driver.cart == ["Laptop"]

def test_cos_gol_la_inceput():
    assert shared_driver.cart == [], f"coșul nu e gol: {shared_driver.cart}"

for test in (test_cos_gol_la_inceput, test_adauga_laptop, test_cos_gol_la_inceput):
    try:
        test()
        print("PASSED", test.__name__)
    except AssertionError as error:
        print("FAILED", test.__name__, "-", error)
# → PASSED test_cos_gol_la_inceput
# → PASSED test_adauga_laptop
# → FAILED test_cos_gol_la_inceput - coșul nu e gol: ['Laptop']
```

Același test trece sau pică în funcție de ordinea rulării. În CI, unde testele pot rula în paralel sau în altă ordine, eșecul pare aleatoriu. Soluția este ca fiecare test să-și creeze propriul driver și propriile pagini; în Sesiunea 6 vom face asta elegant, cu *fixtures* pytest.

### 6.4 „Obiectul-Dumnezeu” și aserțiunile ascunse

Două semnale de alarmă apar frecvent în `BasePage`-urile generate de AI:

- **Obiectul-Dumnezeu** (*God object*): o `BasePage` cu 60–80 de metode, de la „citește un CSV” la „trimite un e-mail”. Tot ce nu ține de **toate** paginile trebuie mutat în componente sau în module utilitare.
- **Aserțiuni și pauze ascunse în pagini**: o metodă `login()` care conține `assert "Dashboard" in ...` și un `time.sleep(5)`. Aserțiunea ascunsă face testul greu de înțeles (testul pare că nu verifică nimic, dar pică), iar pauza fixă face suita lentă și tot instabilă. Aserțiunile stau în test; așteptările inteligente le vom învăța în Sesiunea 9.

### 6.5 Lista de verificare pentru codul OOP generat de AI

![Fig. 13 — Șase semnale de alarmă în codul OOP generat de AI](/images/sessions/python-for-testing/py_s4/fig13_ai_review_checklist.png)
<span class="image-caption">**Fig. 13** — Șase semnale de alarmă în codul OOP generat de AI:</span>

- **Moștenire adâncă**: mai mult de un nivel între `BasePage` și pagină.
- **`super()` lipsă**: un `__init__` în subclasă care nu apelează constructorul părintelui.
- **Stare partajată**: liste sau dicționare ca atribute de clasă, valori implicite mutabile, obiecte globale refolosite.
- **Aserțiuni în pagini**: `assert`-uri de business sau `time.sleep()` în metodele de pagină.
- **`__eq__` fără gândire**: comparații care includ câmpuri volatile (timestamp, ID generat), deci teste care pică mereu.
- **Obiect-Dumnezeu**: o clasă de bază care știe să facă orice.

| Întrebare la code review | Răspuns sănătos |
|---|---|
| Câte niveluri are ierarhia? | 1 (`BasePage` → pagină) |
| Fiecare `__init__` din subclasă apelează `super().__init__()`? | da |
| Există atribute de clasă mutabile sau `def f(x=[])`? | nu |
| Paginile conțin `assert` sau `time.sleep`? | nu |
| Dacă se schimbă un selector, câte fișiere modific? | unul |
| `__repr__` arată datele importante ale obiectului? | da |

#### 🕵️ Ochiul de Tester: testează codul de test

Un mod sigur de a verifica un Page Object generat de AI este să-l **strici intenționat**: schimbă un selector în `FakeDriver`, inversează o condiție, șterge apelul `super().__init__()`. Dacă testele tale continuă să treacă, ele nu testează ce crezi tu. Tehnica se numește *mutation testing* și am încercat-o deja, de mână, în misiunea practică din Sesiunea 1. Un test care nu poate pica nu valorează nimic, oricât de frumos ar fi scris.

---

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI: „Scrie un Page Object în Python pentru pagina de login OrangeHRM, cu o clasă de bază.” Trece răspunsul prin lista de verificare de mai sus. Câte dintre cele șase semnale de alarmă ai găsit? Rescrie apoi codul astfel încât să treacă toate verificările și să funcționeze cu `FakeDriver`.

## Capitolul 7: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Provocările de mai jos sunt construite pe situații reale dintr-un framework de automatizare: un Page Object de login, o pagină de catalog care moștenește `BasePage`, un model pentru răspunsurile unui API și o pagină de checkout compusă din widget-uri. Fiecare provocare are un **cod de pornire** și un set de **teste de verificare**. Copiază codul de pornire în compilatorul din browser, completează-l, apoi lipește testele dedesubt și rulează. Dacă apare mesajul final, ai terminat. Soluțiile complete sunt în Anexă, dar încearcă întâi singur.
:::


### 7.1 Provocarea 1: modelarea panoului de autentificare (`LoginPage`)

**Scenariu:** ai de scris Page Object-ul pentru formularul de login. Driverul simplificat `FakeLoginDriver` acceptă doar utilizatorul `Admin` cu parola `admin123`.

**Cerință:** implementează clasa `LoginPage`: selectorii ca atribute, starea `is_logged_in` și numărul de încercări `attempts`, apoi metoda `perform_login(username, password)`. O încercare cu un câmp gol aruncă `ValueError` și **nu** ajunge la driver.

```python
# Cod de pornire – Provocarea 1
class FakeLoginDriver:
    """Dublură simplificată: acceptă doar Admin / admin123."""

    def __init__(self):
        self.fields = {}
        self.clicks = []
        self.logged_in = False

    def type(self, selector: str, text: str) -> None:
        self.fields[selector] = text

    def click(self, selector: str) -> None:
        self.clicks.append(selector)
        if selector == "button[type='submit']":
            self.logged_in = (self.fields.get("input[name='username']") == "Admin"
                              and self.fields.get("input[name='password']") == "admin123")


class LoginPage:
    def __init__(self, driver):
        # 1. Salvează driverul și definește selectorii: username_input, password_input, submit_button
        # 2. Inițializează starea: is_logged_in = False, attempts = 0
        pass

    def perform_login(self, username: str, password: str) -> bool:
        # 3. Dacă username sau password sunt goale, aruncă ValueError (fără să atingi driverul)
        # 4. Completează câmpurile, apasă butonul, crește attempts
        # 5. Actualizează is_logged_in din driver.logged_in și returnează valoarea
        pass
```

```python
# Teste de verificare – Provocarea 1
driver = FakeLoginDriver()
page = LoginPage(driver)
assert page.is_logged_in is False and page.attempts == 0
assert page.perform_login("Admin", "gresit") is False
assert page.perform_login("Admin", "admin123") is True
assert page.is_logged_in is True and page.attempts == 2
assert driver.clicks == ["button[type='submit']", "button[type='submit']"]
try:
    page.perform_login("", "admin123")
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
assert page.attempts == 2                      # încercarea invalidă nu a ajuns la driver
assert LoginPage(FakeLoginDriver()).is_logged_in is False   # starea nu se scurge între obiecte
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** validează datele **înainte** de primul apel către driver. Apoi `self.is_logged_in = self.driver.logged_in`.

### 7.2 Provocarea 2: moștenirea clasei `BasePage` și gestiunea catalogului

**Scenariu:** pagina de catalog a unui magazin online trebuie să moștenească `BasePage`, care oferă deja normalizarea adresei și metoda de log `log_action`.

**Cerință:** completează `ProductCatalogPage`: apelează `super().__init__(base_url)`, păstrează produsele într-o listă proprie fiecărei pagini, adaugă produse (prețul negativ aruncă `ValueError`) și filtrează produsele în stoc, sortate alfabetic. Fiecare acțiune se înregistrează cu metoda moștenită `log_action`.

```python
# Cod de pornire – Provocarea 2
class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.logs = []

    def log_action(self, message: str) -> None:
        self.logs.append(f"[{type(self).__name__}] {message}")


class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        # 1. Apelează constructorul părintelui
        # 2. Creează lista de produse (câte una pentru fiecare pagină!)
        pass

    def add_product(self, name: str, price: float, in_stock: bool = True) -> None:
        # 3. Prețul negativ -> ValueError; altfel adaugă {"name", "price", "in_stock"}
        # 4. log_action(f"Adăugat: {name}")
        pass

    def filter_in_stock(self) -> list:
        # 5. Numele produselor în stoc, sortate alfabetic; log_action(f"Filtrat: {n} în stoc")
        pass
```

```python
# Teste de verificare – Provocarea 2
page = ProductCatalogPage("https://shop.test/")
assert page.base_url == "https://shop.test"
page.add_product("Mouse", 49.9)
page.add_product("Laptop", 4299.0)
page.add_product("Monitor", 899.0, in_stock=False)
assert page.filter_in_stock() == ["Laptop", "Mouse"]
assert page.logs == ["[ProductCatalogPage] Adăugat: Mouse", "[ProductCatalogPage] Adăugat: Laptop",
                     "[ProductCatalogPage] Adăugat: Monitor", "[ProductCatalogPage] Filtrat: 2 în stoc"]
assert ProductCatalogPage("https://shop.test").filter_in_stock() == []    # fără produse moștenite
try:
    page.add_product("Cablu", -5)
    raise AssertionError("trebuia să apară ValueError")
except ValueError:
    pass
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** observă că numele clasei din log vine din `type(self).__name__`, adică din clasa **fiu**, deși metoda este scrisă în părinte. Este polimorfism „gratuit”.

### 7.3 Provocarea 3: un model pentru răspunsurile API (`ApiResponse`)

**Scenariu:** clientul HTTP al framework-ului (Sesiunea 7) returnează dicționare brute de forma `{"status": 201, "json": {...}, "time_ms": 87}`. Vrem un obiect cu o interfață curată, ușor de folosit în aserțiuni.

**Cerință:** completează `ApiResponse`: un constructor alternativ `from_dict`, proprietatea `is_success` (orice cod 2xx), metoda `get(path, default)` care citește o valoare imbricată după o cale cu puncte (`"order.items.0.sku"`), apoi `__eq__` (contează statusul și body-ul, **nu** timpul) și `__repr__`.

```python
# Cod de pornire – Provocarea 3
class ApiResponse:
    def __init__(self, status_code: int, body: dict | None = None, elapsed_ms: float = 0.0):
        # 1. Salvează valorile; body implicit = un dicționar NOU, gol
        pass

    @classmethod
    def from_dict(cls, raw: dict) -> "ApiResponse":
        # 2. Construiește din {"status": ..., "json": ..., "time_ms": ...}
        pass

    @property
    def is_success(self) -> bool:
        # 3. True doar pentru coduri 200–299
        pass

    def get(self, path: str, default=None):
        # 4. Parcurge body-ul după cheile separate prin puncte; indicii de listă sunt numere
        pass

    def __eq__(self, other):
        # 5. Egale dacă au același status și același body
        pass

    def __repr__(self) -> str:
        # 6. ApiResponse(status=201, keys=['id', 'order'])
        pass
```

```python
# Teste de verificare – Provocarea 3
raw = {"status": 201, "json": {"id": 7, "order": {"items": [{"sku": "QA-01", "qty": 2}]}}, "time_ms": 87}
response = ApiResponse.from_dict(raw)
assert response.status_code == 201 and response.elapsed_ms == 87
assert response.is_success
assert not ApiResponse(404).is_success and not ApiResponse(302).is_success
assert response.get("order.items.0.sku") == "QA-01"
assert response.get("order.items.5.sku", "lipsă") == "lipsă"
assert response.get("id") == 7 and response.get("nu.exista") is None
same_body = {"id": 7, "order": {"items": [{"sku": "QA-01", "qty": 2}]}}
assert response == ApiResponse(201, same_body, elapsed_ms=999)      # timpul nu contează
assert response != ApiResponse(200, same_body)
assert repr(response) == "ApiResponse(status=201, keys=['id', 'order'])"
first, second = ApiResponse(200), ApiResponse(200)
first.body["x"] = 1
assert second.body == {}                                           # fără dicționar implicit comun
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** pentru `get`, parcurge `path.split(".")`; dacă valoarea curentă e listă, transformă cheia în `int`. Prinde `KeyError`, `IndexError`, `ValueError` și `TypeError` și returnează `default`.

### 7.4 Provocarea 4: o pagină de checkout compusă din widget-uri

**Scenariu:** pagina de checkout are un coș de cumpărături și un câmp de cod promoțional. Fiecare este o componentă separată, testabilă independent. `PromoWidget` este deja scris.

**Cerință:** completează `CartWidget` (adăugare, `subtotal`, `__len__` = numărul total de bucăți, `__contains__`) și `CheckoutPage`, care **conține** un coș și un widget de promoții. `total` = subtotalul minus reducerea, rotunjit la 2 zecimale.

```python
# Cod de pornire – Provocarea 4
class PromoWidget:
    CODES = {"QA10": 10, "QA20": 20}          # cod -> procent de reducere

    def __init__(self):
        self.applied = None

    def apply(self, code: str) -> bool:
        code = code.strip().upper()
        if code in self.CODES:
            self.applied = code
            return True
        return False                            # un cod invalid nu anulează un cod valid deja aplicat

    @property
    def discount_percent(self) -> int:
        return self.CODES.get(self.applied, 0)


class CartWidget:
    def __init__(self):
        # 1. O listă proprie de rânduri: (produs, preț unitar, cantitate)
        pass

    def add(self, product: str, unit_price: float, quantity: int = 1) -> None:
        pass

    @property
    def subtotal(self) -> float:
        # 2. Suma preț × cantitate, rotunjită la 2 zecimale
        pass

    def __len__(self) -> int:
        # 3. Numărul total de bucăți din coș
        pass

    def __contains__(self, product: str) -> bool:
        pass


class CheckoutPage:
    def __init__(self):
        # 4. Compoziție: self.cart (CartWidget) și self.promo (PromoWidget)
        pass

    @property
    def total(self) -> float:
        # 5. Subtotal minus reducerea promoțională, rotunjit la 2 zecimale
        pass
```

```python
# Teste de verificare – Provocarea 4
page = CheckoutPage()
assert isinstance(page.cart, CartWidget) and isinstance(page.promo, PromoWidget)
page.cart.add("Laptop", 4299.0)
page.cart.add("Mouse", 49.9, 2)
assert len(page.cart) == 3
assert "Mouse" in page.cart and "Monitor" not in page.cart
assert page.cart.subtotal == 4398.8
assert page.total == 4398.8
assert page.promo.apply(" qa10 ") is True
assert page.total == 3958.92
assert page.promo.apply("FAKE") is False and page.total == 3958.92
assert CheckoutPage().total == 0.0                       # o pagină nouă are coșul gol
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** `CheckoutPage` nu moștenește nici `CartWidget`, nici `PromoWidget`. Le creează în `__init__` și le folosește. Exact regula „are un”, nu „este un”.

#### 🕵️ Ochiul de Tester: ce verifică, de fapt, testele de mai sus?

Uită-te la ultimele rânduri ale fiecărui set de teste. Toate patru verifică aceeași categorie de defect: **starea care se scurge între obiecte** (`LoginPage(FakeLoginDriver()).is_logged_in is False`, catalogul nou fără produse, `second.body == {}`, coșul gol al paginii noi). Nu e o coincidență. Este cel mai frecvent defect al codului OOP de test și, de cele mai multe ori, trece neobservat până când suita rulează în paralel. Un test bun nu verifică doar „calea fericită”, ci și ipotezele ascunse ale designului.

## Capitolul 8: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
În această sesiune am trecut de la scripturi la **arhitectură**. Clasele, obiectele și pilonii OOP nu sunt un scop în sine: sunt felul în care facem ca o suită de 500 de teste să rămână ușor de citit, ușor de reparat și stabilă. Tot ce vom construi de acum înainte, de la fixtures pytest (Sesiunea 6) și clientul de API (Sesiunea 7) până la framework-ul final cu Selenium și Selene (Sesiunile 8–10), se sprijină pe ideile de azi.
:::


### 8.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| Clasă vs. obiect | clasa e șablonul, obiectul e instanța cu propriile valori | a crede că două obiecte „cu aceleași date” sunt același obiect |
| `self` și `__init__` | `obj.m()` înseamnă `Clasa.m(obj)`; `__init__` dă o stare inițială validă | `self` uitat din semnătura metodei |
| Atribute de clasă | doar pentru constante imutabile | liste sau dicționare comune tuturor obiectelor |
| Valori implicite | `None`, apoi creezi colecția în corpul metodei | `def __init__(self, roles=[])` |
| `@property` | stare calculată; fără setter = doar citire | proprietăți care fac operații lente |
| `@classmethod` | constructori alternativi (`from_api`, `from_csv`) | `TestUser(...)` în loc de `cls(...)` |
| `@staticmethod` | utilitar legat logic de clasă | o metodă statică care ar trebui să fie de instanță |
| `__repr__` / `__eq__` | rapoarte lizibile; egalitate pe câmpurile de business | `__eq__` care compară timestamp-uri |
| `@dataclass` | date de test fără cod repetitiv; `frozen=True` pentru imutabilitate | `field(default_factory=list)` uitat |
| Încapsulare | selectorii și pașii tehnici stau în pagini | selectori direct în teste |
| Moștenire | `BasePage` → pagină, un singur nivel | ierarhii de 4–5 niveluri |
| Polimorfism | același apel, implementări diferite (`FakeDriver` / Selenium) | `if isinstance(...)` peste tot |
| Abstracție | `ABC` + `@abstractmethod` = contract obligatoriu | clase abstracte cu o singură subclasă |
| Compoziție | pagina **are** componente reutilizabile | moștenire pentru „are un” |
| Dubluri de test | `FakeDriver` testează paginile fără browser | un fake care nu seamănă cu aplicația reală |

### 8.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 7 în compilatorul din browser, fără să te uiți la soluții. Notează unde te-ai blocat: acolo este lecția ta personală.
2. **Extinde `FakeDriver`** cu pagina PIM: după login, `click("a.oxd-main-menu-item[href*='pim']")` trebuie să ducă la `/pim/viewEmployeeList`. Scrie apoi `PimPage` și un test care verifică navigarea Login → Dashboard → PIM.
3. **Un test mutant**: în soluția Provocării 4, schimbă `round(..., 2)` cu `int(...)` sau inversează semnul reducerii. Care test pică primul? Dacă niciunul, adaugă unul care să prindă mutația.
4. **Un audit AI**: cere unui asistent AI un Page Object pentru pagina Leave a aplicației OrangeHRM și trece-l prin lista de verificare din Capitolul 6. Notează câte semnale de alarmă ai găsit.
5. **Pregătire pentru Sesiunea 5**: până acum am rulat testele „de mână”, cu un `for` și `print("PASSED")`. Gândește-te ce ți-ar trebui de la un instrument care face asta automat: descoperirea testelor, raportul de eșec, selectarea unui subset de teste. Exact asta face pytest.

> 💡 Știai că? Codul complet al acestei sesiuni (toate exemplele, codul de pornire al provocărilor, soluțiile, modulul `src/pages/` cu `FakeDriver`, `BasePage`, `LoginPage`, `DashboardPage` și `MainMenu`, plus testele din `tests/unit/test_pages.py`) se află în arhiva `QA_Python_Sesiunea_4_Cod_Sursa.zip`. Structura respectă proiectul de portofoliu al cursului, iar din Sesiunea 5 testele vor rula cu o singură comandă: `pytest -q`.

## Capitolul Bonus: Trei Incidente Despre Stare, Inițializare și Compoziție 🕰️

::: info 🧠 Perspectivă
Fiecare lecție din această sesiune are, undeva în istorie, un incident care a costat scump. O stare care trebuia să aparțină unui singur utilizator a fost servită tuturor. Un obiect a fost „inițializat” cu o valoare preluată la momentul greșit. Trei componente, fiecare corectă luată separat, au creat împreună o breșă de securitate. Niciunul dintre aceste defecte nu ar fi fost prins de un test unitar al unei singure clase. Toate ar fi putut fi prinse de un tester care se întreabă: „ce se întâmplă când **două** obiecte, sau două componente, se întâlnesc?”.
:::


### B.1 Steam: pagina ta de cont, afișată altcuiva (25 decembrie 2015)

În ziua de Crăciun din 2015, magazinul Steam al companiei Valve era deja foarte aglomerat din cauza reducerilor de iarnă. Peste traficul normal s-a adăugat un atac de tip *denial of service*: potrivit explicațiilor publicate ulterior de Valve, traficul a ajuns la aproximativ 20 de ori nivelul obișnuit. Ca să facă față, echipa a aplicat în grabă o configurație suplimentară de *cache*: copii ale paginilor, servite rapid fără să mai ajungă la serverele principale.

Configurația avea un defect: punea în cache **și paginile utilizatorilor autentificați**. Timp de aproximativ o oră și jumătate (între 11:50 și 13:20, ora Pacificului), cererile pentru paginile de cont și de checkout ale aproximativ 34.000 de utilizatori au putut fi servite altor utilizatori. În funcție de pagină, străinii puteau vedea adresa de facturare, istoricul cumpărăturilor, adresa de e-mail sau ultimele cifre ale cardului ori ale numărului de telefon. Valve a precizat că nu se puteau efectua acțiuni în numele altcuiva, ci doar vedea date.

![Fig. 14 — Stare „de instanță” tratată ca stare „de clasă”: cache-ul care nu știe cine întreabă](/images/sessions/python-for-testing/py_s4/fig14_state_leak.png)
<span class="image-caption">**Fig. 14** — Stare „de instanță” tratată ca stare „de clasă”: cache-ul care nu știe cine întreabă:</span>

- **Corect**: pagina de cont a fiecărui utilizator este calculată pentru el, ca un atribut de instanță. Cache-ul păstrează doar paginile publice, identice pentru toți.
- **Defectul**: cheia cache-ului nu includea identitatea utilizatorului. Prima pagină generată a devenit „a tuturor”, exact ca o listă declarată atribut de clasă.
- **Legătura cu sesiunea**: `BrokenSession.visited_urls` din capitolul 1 este aceeași greșeală, la scară mică. Datele unui obiect ajung la altul pentru că trăiesc într-un loc comun.
- **Testul care ar fi prins-o**: doi utilizatori diferiți, autentificați în paralel, cer aceeași pagină de cont; fiecare trebuie să-și vadă propriile date.

### B.2 Boeing Starliner: un ceas inițializat la momentul greșit (20 decembrie 2019)

Pe 20 decembrie 2019, capsula Boeing CST-100 Starliner a decolat fără echipaj, la bordul unei rachete Atlas V, pentru primul zbor de test spre Stația Spațială Internațională (*Orbital Flight Test*). La aproximativ o jumătate de oră după lansare, capsula trebuia să-și pornească motoarele pentru a intra pe orbita de transfer. Nu a făcut-o.

Cauza, confirmată de investigația comună NASA–Boeing: ceasul misiunii (*Mission Elapsed Timer*, MET) al capsulei își preluase timpul de la rachetă **cu aproximativ 11 ore mai devreme** decât trebuia, într-un moment greșit al numărătorii inverse. Capsula „credea” că se află în altă fază a misiunii. A consumat prea mult combustibil pentru corecții de orientare, iar întâlnirea cu stația a fost anulată. În timpul zborului, echipele au descoperit și corectat un al doilea defect de software, legat de separarea modulului de serviciu, care ar fi putut provoca o coliziune la revenirea în atmosferă. Capsula a aterizat în siguranță pe 22 decembrie, în deșertul White Sands. Investigația a scos la iveală și o problemă de proces: software-ul fusese testat pe bucăți, nu de la cap la coadă, într-o simulare completă a misiunii.

![Foto 5 — Capsula Starliner coborând cu parașutele deasupra deșertului White Sands, 22 decembrie 2019](/images/sessions/python-for-testing/photos/py_s4_starliner.jpg)
<span class="image-caption">**Foto 5** — Capsula Starliner coborând cu parașutele deasupra deșertului White Sands, New Mexico, pe 22 decembrie 2019, după zborul de test scurtat din cauza ceasului misiunii. Sursa: NASA/Aubrey Gemignani, Wikimedia Commons, domeniu public.</span>

Pentru un tester, lecția are două straturi. Primul ține de **inițializare**: un obiect care își citește starea inițială dintr-un alt obiect, la momentul greșit, pornește cu o stare invalidă, deși codul fiecărei componente este „corect”. Este exact rolul lui `__init__`: să pună obiectul într-o stare validă **și verificabilă**. Al doilea ține de **integrare**: componentele testate separat nu garantează că sistemul compus funcționează. Testele unitare pe clase și testele de integrare pe obiectele compuse se completează; niciunele nu le înlocuiesc pe celelalte.

### B.3 Facebook „View As”: trei componente corecte, o breșă gravă (septembrie 2018)

Funcția „View As” a Facebook îți arăta profilul **așa cum îl vede altcineva**. Era, prin definiție, o vizualizare **doar pentru citire**. Pe 28 septembrie 2018, compania a anunțat că atacatorii exploataseră o combinație de trei defecte:

1. În modul „View As” apărea, în anumite situații, componenta de publicare a unui videoclip (de exemplu, căsuța de urare de „La mulți ani”), care nu avea ce căuta într-o vizualizare doar pentru citire.
2. Noua versiune a instrumentului de încărcare video, lansată în iulie 2017, genera un *token* de acces cu drepturile aplicației mobile Facebook.
3. În modul „View As”, token-ul era generat nu pentru tine, ci pentru **persoana în numele căreia vizualizai** profilul.

Fiecare componentă, luată separat, avea o logică defendabilă. Compuse, ele le permiteau atacatorilor să obțină token-uri pentru contul altei persoane și apoi să repete procedeul din cont în cont. Facebook a deconectat preventiv aproximativ 90 de milioane de conturi. Estimarea inițială de 50 de milioane de conturi afectate a fost revizuită ulterior la aproximativ 29 de milioane de conturi ale căror token-uri au fost, efectiv, furate.

Lecția de OOP este una de **compoziție**. O pagină „doar pentru citire” compusă dintr-o componentă care **scrie** nu mai este doar pentru citire. O componentă care își ia contextul (utilizatorul curent) de la pagina-gazdă fără să-l verifice moștenește, fără să știe, toate greșelile gazdei. La testare, asta se traduce prin întrebări concrete: ce componente apar în fiecare mod al paginii? Ce drepturi are fiecare componentă? Pentru **cine** acționează ea, de fapt?

::: tip 💡 Analogia QualiAdept: „Cheia de rezervă din ghiveci”
Fiecare dintre aceste incidente seamănă cu o cheie de rezervă lăsată în ghiveciul de lângă ușă. Cheia nu e defectă, ghiveciul nu e defect, iar ușa e o ușă bună. Problema apare doar când pui cele trei lucruri împreună și cineva își dă seama unde să caute. Testerul este cel care se plimbă prin fața casei și se întreabă: „dacă aș fi un hoț, unde m-aș uita?”. Pentru codul OOP, întrebarea devine: „ce stare împart aceste obiecte, și cine mai are acces la ea?”.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte, nu singura. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările: uneori o variantă mai scurtă este și mai fragilă, iar alteori o variantă mai lungă tratează cazuri la care nu te-ai gândit. Fiecare soluție presupune că ai rulat înainte codul de pornire al provocării (de exemplu `FakeLoginDriver`, `BasePage` sau `PromoWidget`).
:::


### A.1 Soluția Provocării 1

```python
class LoginPage:
    def __init__(self, driver):
        self.driver = driver
        self.username_input = "input[name='username']"
        self.password_input = "input[name='password']"
        self.submit_button = "button[type='submit']"
        self.is_logged_in = False
        self.attempts = 0

    def perform_login(self, username: str, password: str) -> bool:
        if not username or not password:
            raise ValueError("username și password sunt obligatorii")
        self.driver.type(self.username_input, username)
        self.driver.type(self.password_input, password)
        self.driver.click(self.submit_button)
        self.attempts += 1
        self.is_logged_in = self.driver.logged_in
        return self.is_logged_in
```

### A.2 Soluția Provocării 2

```python
class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        super().__init__(base_url)
        self.products = []

    def add_product(self, name: str, price: float, in_stock: bool = True) -> None:
        if price < 0:
            raise ValueError(f"Prețul nu poate fi negativ: {price}")
        self.products.append({"name": name, "price": price, "in_stock": in_stock})
        self.log_action(f"Adăugat: {name}")

    def filter_in_stock(self) -> list:
        names = sorted(p["name"] for p in self.products if p["in_stock"])
        self.log_action(f"Filtrat: {len(names)} în stoc")
        return names
```

### A.3 Soluția Provocării 3

```python
class ApiResponse:
    def __init__(self, status_code: int, body: dict | None = None, elapsed_ms: float = 0.0):
        self.status_code = status_code
        self.body = body if body is not None else {}
        self.elapsed_ms = elapsed_ms

    @classmethod
    def from_dict(cls, raw: dict) -> "ApiResponse":
        return cls(raw["status"], raw.get("json"), raw.get("time_ms", 0.0))

    @property
    def is_success(self) -> bool:
        return 200 <= self.status_code < 300

    def get(self, path: str, default=None):
        value = self.body
        try:
            for key in path.split("."):
                value = value[int(key)] if isinstance(value, list) else value[key]
        except (KeyError, IndexError, ValueError, TypeError):
            return default
        return value

    def __eq__(self, other):
        if not isinstance(other, ApiResponse):
            return NotImplemented
        return (self.status_code, self.body) == (other.status_code, other.body)

    def __repr__(self) -> str:
        return f"ApiResponse(status={self.status_code}, keys={sorted(self.body)})"
```

### A.4 Soluția Provocării 4

```python
class CartWidget:
    def __init__(self):
        self._lines = []

    def add(self, product: str, unit_price: float, quantity: int = 1) -> None:
        self._lines.append((product, unit_price, quantity))

    @property
    def subtotal(self) -> float:
        return round(sum(price * qty for _, price, qty in self._lines), 2)

    def __len__(self) -> int:
        return sum(qty for _, _, qty in self._lines)

    def __contains__(self, product: str) -> bool:
        return any(name == product for name, _, _ in self._lines)


class CheckoutPage:
    def __init__(self):
        self.cart = CartWidget()
        self.promo = PromoWidget()

    @property
    def total(self) -> float:
        discount = self.cart.subtotal * self.promo.discount_percent / 100
        return round(self.cart.subtotal - discount, 2)
```

> 💡 Știai că? Toate soluțiile de mai sus, împreună cu testele de verificare din Capitolul 7, se află în arhiva cu codul sursă, în folderele `solutii/` și `tests/`. Tot acolo găsești modulul `src/pages/`, pe care îl vom completa în sesiunile următoare până la framework-ul final de portofoliu.

---

<script setup>
const challenge1Initial = `class LoginPage:
    def __init__(self):
        # TODO: 1. Inițializează selectorii de instanță:
        #          - self.username_selector = "#user-input"
        #          - self.password_selector = "#pass-input"
        #          - self.login_button_selector = "#submit-btn"
        # TODO: 2. Inițializează starea:
        #          - self.is_logged_in = False
        #          - self.logged_in_username = None
        pass

    def perform_login(self, username: str, password: str) -> bool:
        # TODO: 3. Dacă username nu este gol și password are lungimea minim 6 caractere:
        #          - setează self.is_logged_in = True
        #          - setează self.logged_in_username = username
        #          - returnează True
        #       Altfel:
        #          - returnează False
        pass

# Rulare demonstrativă:
page = LoginPage()
print("Autentificare reușită?:", page.perform_login("alex_qa", "Secur3Pass!"))
print("Utilizator curent:", page.logged_in_username)
`

const challenge1TestCases = [
  {
    name: "Autentificare validă cu credențiale conforme",
    call: `LoginPage().perform_login("alex_qa", "Secur3Pass!")`,
    expected: true
  },
  {
    name: "Respingere parolă prea scurtă (< 6 caractere)",
    call: `LoginPage().perform_login("maria", "123")`,
    expected: false
  },
  {
    name: "Respingere username gol",
    call: `LoginPage().perform_login("", "ValidPassword99!")`,
    expected: false
  }
]

const challenge1Solution = `class LoginPage:
    def __init__(self):
        self.username_selector = "#user-input"
        self.password_selector = "#pass-input"
        self.login_button_selector = "#submit-btn"
        self.is_logged_in = False
        self.logged_in_username = None

    def perform_login(self, username: str, password: str) -> bool:
        if username and len(password) >= 6:
            self.is_logged_in = True
            self.logged_in_username = username
            return True
        return False
`

const challenge2Initial = `class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.actions_log = []

    def log_action(self, action_name: str) -> None:
        self.actions_log.append(action_name)

class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        # TODO: 1. Apelează constructorul clasei părinte folosind super()
        # TODO: 2. Inițializează o listă de instanță: self.products_list = []
        pass

    def add_product(self, product_id: int, product_name: str, in_stock: bool) -> None:
        # TODO: 3. Adaugă un dicționar cu cele 3 proprietăți în self.products_list
        # TODO: 4. Înregistrează acțiunea apelând self.log_action(f"Adăugat {product_name}")
        pass

    def get_in_stock_products(self) -> list:
        # TODO: 5. Returnează o listă doar cu numele produselor care au in_stock == True
        pass

def check_catalog_stock(items: list) -> list:
    page = ProductCatalogPage("https://magazin.ro")
    for pid, name, in_stock in items:
        page.add_product(pid, name, in_stock)
    return page.get_in_stock_products()

# Rulare demonstrativă:
sample_items = [(1, "Laptop", True), (2, "Căști", False), (3, "Monitor", True)]
print("Produse în stoc:", check_catalog_stock(sample_items))
`

const challenge2TestCases = [
  {
    name: "Moștenire corectă și filtrare produse în stoc",
    call: `check_catalog_stock([(10, "Monitor 4K", True), (20, "Tastatură", False), (30, "Mouse", True)])`,
    expected: ["Monitor 4K", "Mouse"]
  },
  {
    name: "Catalog fără produse disponibile",
    call: `check_catalog_stock([(1, "Produs Epuizat", False)])`,
    expected: []
  },
  {
    name: "Toate produsele disponibile în stoc",
    call: `check_catalog_stock([(101, "Căști Gaming", True), (102, "Webcam HD", True)])`,
    expected: ["Căști Gaming", "Webcam HD"]
  }
]

const challenge2Solution = `class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.actions_log = []

    def log_action(self, action_name: str) -> None:
        self.actions_log.append(action_name)

class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        super().__init__(base_url)
        self.products_list = []

    def add_product(self, product_id: int, product_name: str, in_stock: bool) -> None:
        self.products_list.append({
            "id": product_id,
            "name": product_name,
            "in_stock": in_stock
        })
        self.log_action(f"Adăugat {product_name}")

    def get_in_stock_products(self) -> list:
        return [p["name"] for p in self.products_list if p["in_stock"]]

def check_catalog_stock(items: list) -> list:
    page = ProductCatalogPage("https://magazin.ro")
    for pid, name, in_stock in items:
        page.add_product(pid, name, in_stock)
    return page.get_in_stock_products()
`

const quick1Initial = `class TestCase:
    def __init__(self, name: str):
        # TODO: Inițializează self.name, self.status = "PENDING", self.reason = ""
        pass

    def mark_passed(self):
        # TODO: Setează status la "PASSED"
        pass

    def mark_failed(self, reason: str):
        # TODO: Setează status la "FAILED" și salvează reason
        pass

tc = TestCase("TC_Login")
tc.mark_passed()
print(tc.name, tc.status)
`
const quick1TestCases = [
  {
    "name": "Status inițial PENDING",
    "call": "TestCase('TC_1').status",
    "expected": "PENDING"
  },
  {
    "name": "Tranziție la PASSED",
    "call": "(lambda t: (t.mark_passed(), t.status)[1])(TestCase('TC_2'))",
    "expected": "PASSED"
  },
  {
    "name": "Tranziție la FAILED cu motiv",
    "call": "(lambda t: (t.mark_failed('Timeout'), (t.status, t.reason))[1])(TestCase('TC_3'))",
    "expected": [
      "FAILED",
      "Timeout"
    ]
  }
]
const quick1Solution = `class TestCase:
    def __init__(self, name: str):
        self.name = name
        self.status = "PENDING"
        self.reason = ""

    def mark_passed(self):
        self.status = "PASSED"

    def mark_failed(self, reason: str):
        self.status = "FAILED"
        self.reason = reason
`

const quick2Initial = `class TestSuiteStats:
    def __init__(self, passed: int, failed: int):
        self.passed = passed
        self.failed = failed

    @property
    def pass_rate(self) -> float:
        # TODO: Returnează procentul de reușită rotunjit la 1 zecimală (0.0 dacă total == 0)
        pass

print(TestSuiteStats(8, 2).pass_rate)
`
const quick2TestCases = [
  {
    "name": "8 trecute din 10 -> 80.0%",
    "call": "TestSuiteStats(8, 2).pass_rate",
    "expected": 80
  },
  {
    "name": "2 trecute din 3 -> 66.7%",
    "call": "TestSuiteStats(2, 1).pass_rate",
    "expected": 66.7
  },
  {
    "name": "Suită goală (0/0) -> 0.0%",
    "call": "TestSuiteStats(0, 0).pass_rate",
    "expected": 0
  }
]
const quick2Solution = `class TestSuiteStats:
    def __init__(self, passed: int, failed: int):
        self.passed = passed
        self.failed = failed

    @property
    def pass_rate(self) -> float:
        total = self.passed + self.failed
        return 0.0 if total == 0 else round((self.passed / total) * 100, 1)
`

const quick3Initial = `class ApiUser:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

    def __eq__(self, other) -> bool:
        # TODO: Compară user_id și email doar dacă other este ApiUser
        pass

print(ApiUser(1, "qa@test.ro") == ApiUser(1, "qa@test.ro"))
`
const quick3TestCases = [
  {
    "name": "Două instanțe cu date identice sunt egale",
    "call": "ApiUser(1, 'qa@test.ro') == ApiUser(1, 'qa@test.ro')",
    "expected": true
  },
  {
    "name": "Email diferit -> False",
    "call": "ApiUser(1, 'qa@test.ro') == ApiUser(1, 'dev@test.ro')",
    "expected": false
  },
  {
    "name": "Comparare cu alt tip -> False",
    "call": "ApiUser(1, 'qa@test.ro') == 'not-a-user'",
    "expected": false
  }
]
const quick3Solution = `class ApiUser:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

    def __eq__(self, other) -> bool:
        if not isinstance(other, ApiUser):
            return False
        return self.user_id == other.user_id and self.email == other.email
`
</script>

## Capitolul 6: 💻 Provocări Interactive în Compilator

Testează și aplică principiile OOP construind componente de testare direct în compilatorul integrat din browser.

### Provocarea 1: Modelarea Panoului de Autentificare (`LoginPage`)
**Scenariu:** Creează o clasă de Page Object dedicată formularului de login.  
**Cerință:** Implementează clasa `LoginPage` inițializând selectorii de pagină, gestionând starea de conectare (`is_logged_in`) și scriind logica din `perform_login(username, password)`.

<PythonCompiler
  challenge-id="py-s4-c1"
  title="Provocarea 1: Modelarea Panoului de Autentificare (LoginPage)"
  description="Construiește o clasă de Page Object cu atribute de instanță și logică de autentificare."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Definește în __init__ atributele self.username_selector, self.is_logged_in etc. În perform_login verifică if username and len(password) >= 6: actualizează starea și returnează True."
/>

---

### Provocarea 2: Moștenirea Clasei `BasePage` & Gestiunea Catalogului
**Scenariu:** Creează o pagină de catalog `ProductCatalogPage` care moștenește comportamentul de bază din `BasePage` și oferă metode pentru adăugarea și filtrarea produselor în stoc.  
**Cerință:** Apelează `super().__init__(base_url)`, gestionează lista de produse și apelează metoda moștenită `log_action`.

<PythonCompiler
  challenge-id="py-s4-c2"
  title="Provocarea 2: Moștenirea Clasei BasePage & Gestiunea Catalogului"
  description="Aplică moștenirea OOP cu super() și metode de filtrare pe colecții de instanță."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="În constructor folosește super().__init__(base_url). În get_in_stock_products folosește o list comprehension: [p['name'] for p in self.products_list if p['in_stock']]."
/>
