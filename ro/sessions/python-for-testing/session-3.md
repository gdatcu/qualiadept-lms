# Sesiunea 3: Funcții, Gestionarea Erorilor & Fișiere (I/O) în Testare

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-3-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- structurezi cod modular și reutilizabil prin funcții Python (`def`), cu parametri poziționali, numiți, valori implicite, `*args` și `**kwargs`;
- folosești *type hints* ca să clarifici „contractul” fiecărei funcții utilitare și să primești autocompletare completă în IDE;
- înțelegi și eviți capcana argumentelor implicite mutabile, un bug subtil care compromite des suitele de testare;
- citești corect un *traceback* și construiești cod rezilient cu `try`, `except`, `else`, `finally` și `raise`;
- creezi excepții personalizate care despart **defectele aplicației** de **problemele de infrastructură** din rapoartele de rulare;
- scrii o logică de reîncercare (*retry*) cu limită, care nu ascunde defectele reale;
- lucrezi cu fișiere text, CSV și JSON prin `with open(...)`, cu `encoding="utf-8"` și cu `pathlib.Path`, ca testele să ruleze identic pe Windows, macOS și în containerele Linux din CI;
- recunoști capcanele din codul generat de AI pentru funcții, excepții și fișiere;
- rezolvi patru provocări practice direct în compilatorul Python din browser.
:::

> 💡 Știai că? Toate exemplele de cod din această sesiune au fost rulate și verificate înainte de a fi incluse în curs. Rezultatele din comentariile `# → ...` sunt exact cele afișate de Python 3.11 și versiunile mai noi. Exemplele care lucrează cu fișiere folosesc un **folder temporar**, creat și șters automat, ca să le poți rula oriunde, inclusiv în compilatorul din browser.

---

## Capitolul 1: Anatomia Funcțiilor Reutilizabile în Testare ⚙️

::: info 🧠 Perspectivă
În testarea manuală, dacă trebuie să parcurgi zece pași repetitivi ca să creezi un cont de utilizator înaintea fiecărui caz de test, pierzi timp prețios. În testarea automată, dacă copiezi aceleași 15 linii de cod în fiecare test, creezi o bombă cu ceas: în momentul în care un selector sau un câmp din API se schimbă, va trebui să corectezi zeci de fișiere. **Funcțiile** sunt cărămizile care transformă pașii manuali în acțiuni modulare, sigure și ușor de întreținut. În Sesiunea 2 am scris deja funcții simple pentru provocări; acum le studiem pe îndelete. Dacă ai parcurs IT Masterclass, Sesiunea 5, recunoști ideea de **stivă de apeluri** (*call stack*): fiecare apel de funcție primește propriul „cadru” în memorie, cu variabilele lui.
:::


O funcție se definește cu `def`, urmat de nume, de lista de parametri între paranteze și de două puncte. Corpul funcției este indentat, exact ca la `if` și `for`.

```python
def assert_response_sla(duration_seconds: float, max_threshold: float = 1.0) -> None:
    """Validează dacă durata unei cereri se încadrează în SLA-ul de performanță."""
    assert duration_seconds <= max_threshold, (
        f"SLA depășit! Răspunsul a durat {duration_seconds:.2f}s "
        f"(limita admisă: {max_threshold:.2f}s)"
    )

assert_response_sla(0.42)           # folosește pragul implicit de 1.0 s
assert_response_sla(1.85, 2.0)      # suprascrie pragul la 2.0 s
try:
    assert_response_sla(1.20)
except AssertionError as e:
    print(e)    # → SLA depășit! Răspunsul a durat 1.20s (limita admisă: 1.00s)
```

![Fig. 1 — Anatomia unei funcții Python](/images/sessions/python-for-testing/py_s3/fig01_function_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomia unei funcții Python:</span>

- **`def` și numele**: numele descrie o acțiune (`assert_response_sla`, `build_auth_header`, `load_users`). Convenția în Python este *snake_case*.
- **Parametrii**: datele de intrare. Cei cu valoare implicită (`max_threshold=1.0`) pot lipsi la apel.
- **Type hints** (`: float`, `-> None`): spun ce tip se așteaptă și ce se returnează. Python nu le verifică la rulare, dar IDE-ul și unelte precum `mypy` le folosesc.
- **Docstring-ul** (`"""..."""`): documentația funcției. Apare în IDE când treci cu mouse-ul peste apel și în `help(functie)`.
- **Corpul**: blocul indentat. Se termină cu `return valoare` sau, dacă lipsește, funcția returnează implicit `None`.

### 1.1 `return` vs. `print`: cea mai frecventă confuzie

`print()` **afișează** un text pentru om. `return` **predă** o valoare codului care a apelat funcția. O funcție de test care doar afișează rezultatul nu poate fi folosită într-o aserțiune.

```python
def status_text_print(code):
    print(f"HTTP {code}")

def status_text_return(code):
    return f"HTTP {code}"

rezultat = status_text_print(404)         # → HTTP 404
print(rezultat)                           # → None
print(status_text_return(404) == "HTTP 404")   # → True
```

Funcția fără `return` a afișat textul, dar a returnat `None`. Dacă ai fi scris `assert status_text_print(404) == "HTTP 404"`, aserțiunea ar fi picat cu un mesaj confuz. Regula: funcțiile utilitare **returnează** valori; doar codul de la marginea programului (un raport, un log) le afișează.

### 1.2 Parametri poziționali vs. parametri numiți

Parametrii pot fi transmiși fie în funcție de **poziție**, fie specificând explicit **numele** (`nume_parametru=valoare`).

```python
def build_auth_header(token: str, token_type: str = "Bearer", prefix_env: str = "PROD") -> dict:
    return {"Authorization": f"{token_type} {token}", "X-Environment-Tag": prefix_env}

# 1. Apel pozițional (ordinea contează)
print(build_auth_header("xyz-secret-token", "ApiKey", "STAGING"))
# → {'Authorization': 'ApiKey xyz-secret-token', 'X-Environment-Tag': 'STAGING'}

# 2. Apel prin nume (lizibil; ordinea nu mai contează)
print(build_auth_header(prefix_env="DEV", token="abc-admin-key"))
# → {'Authorization': 'Bearer abc-admin-key', 'X-Environment-Tag': 'DEV'}

# 3. Valorile implicite
print(build_auth_header("standard-token"))
# → {'Authorization': 'Bearer standard-token', 'X-Environment-Tag': 'PROD'}

# 4. Un parametru obligatoriu lipsă
try:
    build_auth_header(prefix_env="DEV")
except TypeError as e:
    print("TypeError:", e)   # → TypeError: build_auth_header() missing 1 required positional argument: 'token'
```

#### 🕵️ Ochiul de Tester: numește explicit parametrii în teste

Când citești un raport de rulare sau revizuiești un Pull Request, o linie precum `create_order("cart_99", 5, True, False, 120.0)` este obscură. Ce înseamnă `True`? Dar `False`? Varianta `create_order(cart_id="cart_99", items_count=5, apply_discount=True, express_delivery=False, total_price=120.0)` face scenariul **auto-documentat**, transparent pentru toată echipa. Poți chiar să **obligi** apelanții să folosească nume, punând o steluță `*` în lista de parametri: tot ce urmează după ea este *keyword-only*.

```python
def create_order(cart_id: str, *, apply_discount: bool = False, express: bool = False) -> str:
    return f"{cart_id}: discount={apply_discount}, express={express}"

print(create_order("cart_99", apply_discount=True))   # → cart_99: discount=True, express=False
try:
    create_order("cart_99", True, False)               # booleeni „anonimi”: interzis
except TypeError as e:
    print("TypeError:", e)   # → TypeError: create_order() takes 1 positional argument but 3 were given
```

### 1.3 Capcana mortală: argumentele implicite mutabile

Aceasta este una dintre cele mai frecvente erori din codul scris de testeri începători și, des, din codul generat de asistenți AI neatenți. În Python, **valorile implicite se evaluează o singură dată**, în momentul în care funcția este definită, **nu** la fiecare apel. Dacă folosești o listă `[]` sau un dicționar `{}` ca valoare implicită, toate apelurile care omit parametrul **împart același obiect**.

```python
# ❌ GREȘIT: toate testele poluează aceeași listă partajată!
def register_test_log(message: str, log_collector: list = []) -> list:
    log_collector.append(message)
    return log_collector

test_1_logs = register_test_log("Eroare la pasul 1: buton indisponibil")
print(test_1_logs)   # → ['Eroare la pasul 1: buton indisponibil']

test_2_logs = register_test_log("Eroare la pasul 2: timeout API")
print(test_2_logs)   # → ['Eroare la pasul 1: buton indisponibil', 'Eroare la pasul 2: timeout API']
print(test_1_logs is test_2_logs)   # → True
```

Surpriză neplăcută: log-ul testului 2 conține și erorile testului 1. Varianta corectă folosește `None` ca „santinelă” și creează colecția **în interiorul** funcției:

```python
# ✅ CORECT: None ca santinelă, lista se creează la fiecare apel
def register_test_log(message: str, log_collector: list | None = None) -> list:
    if log_collector is None:
        log_collector = []
    log_collector.append(message)
    return log_collector

print(register_test_log("Eroare la pasul 1: buton indisponibil"))   # → ['Eroare la pasul 1: buton indisponibil']
print(register_test_log("Eroare la pasul 2: timeout API"))          # → ['Eroare la pasul 2: timeout API']
```

![Fig. 2 — Capcana argumentului implicit mutabil](/images/sessions/python-for-testing/py_s3/fig02_mutable_default.png)
<span class="image-caption">**Fig. 2** — Capcana argumentului implicit mutabil:</span>

- **La definire**, Python creează o singură listă goală și o „lipește” de funcție, ca valoare implicită.
- **Primul apel** fără al doilea argument scrie în acea listă.
- **Al doilea apel** primește **aceeași** listă, deja populată. Datele „curg” dintr-un test în altul.
- **Varianta cu `None`** creează o listă nouă la fiecare apel, deci fiecare test are log-ul lui curat.
- **Legătura cu Sesiunea 2**: este exact capcana alias-ului (`b = a`), doar că ascunsă în semnătura funcției.

### 1.4 Parametri dinamici: `*args` și `**kwargs`

Când construiești utilitare flexibile pentru framework, nu știi întotdeauna dinainte câte argumente va trimite fiecare test.

- `*args` adună argumentele poziționale suplimentare într-un **tuplu**;
- `**kwargs` adună argumentele numite suplimentare într-un **dicționar**.

```python
def assert_all_tags_present(page_title: str, *required_tags: str) -> bool:
    print(f"Verificăm pagina '{page_title}' pentru tag-urile: {required_tags}")
    for tag in required_tags:
        assert len(tag) > 0, "Tag-ul nu poate fi gol!"
    return True

assert_all_tags_present("Pagina Plată", "checkout", "payment", "v2")
# → Verificăm pagina 'Pagina Plată' pentru tag-urile: ('checkout', 'payment', 'v2')

def build_request_payload(endpoint: str, **custom_fields) -> dict:
    payload = {"target": endpoint, "timestamp_utc": "2026-10-31T20:00:00Z", "client": "QA_Automation_Core"}
    payload.update(custom_fields)          # custom_fields este un dicționar
    return payload

print(build_request_payload("/api/users", username="alex_qa", role="admin", quota_limit=500))
# → {'target': '/api/users', 'timestamp_utc': '2026-10-31T20:00:00Z', 'client': 'QA_Automation_Core', 'username': 'alex_qa', 'role': 'admin', 'quota_limit': 500}
```

Stelele funcționează și **invers**, la apel: `*lista` despachetează o listă în argumente poziționale, iar `**dictionar` despachetează un dicționar în argumente numite. Asta îți permite să păstrezi datele de test în structuri (Sesiunea 2) și să le trimiți direct funcțiilor:

```python
def build_auth_header(token: str, token_type: str = "Bearer", prefix_env: str = "PROD") -> dict:
    return {"Authorization": f"{token_type} {token}", "X-Environment-Tag": prefix_env}

date_test = {"token": "t-123", "prefix_env": "UAT"}
print(build_auth_header(**date_test))
# → {'Authorization': 'Bearer t-123', 'X-Environment-Tag': 'UAT'}

coduri = [200, 201, 204]
print(max(*coduri), min(coduri))   # → 204 200
```

![Fig. 3 — Cum împachetează și despachetează Python argumentele cu * și **](/images/sessions/python-for-testing/py_s3/fig03_args_kwargs.png)
<span class="image-caption">**Fig. 3** — Cum împachetează și despachetează Python argumentele cu * și **:</span>

- **La definire, `*args`** strânge toate argumentele poziționale „în plus” într-un tuplu.
- **La definire, `**kwargs`** strânge toate argumentele numite „în plus” într-un dicționar.
- **La apel, `*lista`** desface o listă sau un tuplu în argumente poziționale separate.
- **La apel, `**dictionar`** desface un dicționar în argumente numite: cheile devin numele parametrilor.
- **Pentru tester**: `**kwargs` este baza oricărui „constructor de payload” flexibil, iar `**date_test` este puntea dintre fișierele de date de test și funcțiile tale.

### 1.5 Returnarea mai multor valori și „clauzele de gardă”

O funcție poate returna mai multe valori deodată: de fapt, returnează un **tuplu**, pe care îl despachetezi la apel. Iar verificările de validitate se pun cel mai clar **la începutul** funcției, ca „gărzi” care ies devreme.

```python
def validate_password(password: str) -> tuple[bool, str]:
    if not password:
        return False, "parola este goală"
    if len(password) < 8:
        return False, "parola are mai puțin de 8 caractere"
    if not any(ch.isdigit() for ch in password):
        return False, "parola nu conține nicio cifră"
    return True, "ok"

for p in ["", "abc", "abcdefgh", "abcdefg1"]:
    valid, motiv = validate_password(p)
    print(f"{p!r:<12} {valid!s:<5} {motiv}")
# → ''           False parola este goală
# → 'abc'        False parola are mai puțin de 8 caractere
# → 'abcdefgh'   False parola nu conține nicio cifră
# → 'abcdefg1'   True  ok
```

Fiecare `return` timpuriu elimină un nivel de indentare. Comparat cu o „piramidă” de `if`-uri imbricate, codul se citește de sus în jos, ca o listă de reguli. Exact ca tabelele de decizie din QA Manual.

### 1.6 Domeniul de vizibilitate (scope): unde „trăiește” o variabilă

O variabilă creată **în** funcție este **locală**: există doar cât durează apelul. Python caută un nume în patru locuri, în ordine: **L**ocal, **E**nclosing (funcția care o conține), **G**lobal (modulul), **B**uilt-in (`len`, `print`...). Regula se numește **LEGB**.

```python
MEDIU = "staging"                      # global

def url_de_baza():
    prefix = "https://"                # local
    return f"{prefix}{MEDIU}.qualiadept.eu"

print(url_de_baza())                   # → https://staging.qualiadept.eu
try:
    print(prefix)
except NameError as e:
    print("NameError:", e)             # → NameError: name 'prefix' is not defined
```

![Fig. 4 — Regula LEGB: unde caută Python un nume](/images/sessions/python-for-testing/py_s3/fig04_scope_legb.png)
<span class="image-caption">**Fig. 4** — Regula LEGB: unde caută Python un nume:</span>

- **Local**: variabilele create în funcția curentă. Dispar la sfârșitul apelului.
- **Enclosing**: variabilele funcției „părinte”, dacă funcția este definită în altă funcție.
- **Global**: variabilele de la nivelul fișierului (al modulului), de exemplu constantele de configurare.
- **Built-in**: numele oferite de Python (`len`, `print`, `sorted`).
- **Pentru tester**: o funcție care citește sau, mai rău, **modifică** variabile globale are un comportament care depinde de ordinea în care rulează testele. Transmite datele ca parametri și returnează rezultatele: funcțiile „pure” sunt cele mai ușor de testat.

::: tip 💡 Analogia QualiAdept: „Rețeta din caietul bucătarului”
O funcție este o rețetă. Parametrii sunt ingredientele pe care le aduci de fiecare dată (făină, ouă), valorile implicite sunt cele pe care rețeta le presupune dacă nu spui altfel („un praf de sare”), iar `return` este prăjitura pe care o scoți din cuptor. Un bucătar bun nu scrie rețeta din nou pentru fiecare prăjitură și nu ia ingredientele „de pe masa vecinului” (variabilele globale). Iar dacă rețeta spune „folosește castronul de pe raft” (argumentul implicit mutabil), toți bucătarii vor amesteca în același castron.
:::


### 1.7 Type hints: contracte clare între pașii de testare

Python este un limbaj cu tipizare dinamică (Sesiunea 1), dar adnotările de tip aduc trei avantaje mari într-un proiect de automatizare:

1. **Autocompletare în IDE**: când scrii `user.`, editorul știe ce metode și chei există.
2. **Validare statică** cu `mypy` sau verificatorul din IDE: erorile de tip sunt prinse **înainte** ca testul să ruleze în pipeline.
3. **Claritate**: colegii înțeleg imediat ce primește și ce returnează o funcție utilitară.

```python
def parse_http_codes(raw_codes: list[int | str]) -> dict[str, int]:
    """Transformă o listă mixtă de coduri HTTP într-un raport statistic."""
    summary = {"success": 0, "client_error": 0, "server_error": 0}
    for item in raw_codes:
        code = int(item)
        if 200 <= code < 300:
            summary["success"] += 1
        elif 400 <= code < 500:
            summary["client_error"] += 1
        elif code >= 500:
            summary["server_error"] += 1
    return summary

print(parse_http_codes([200, "201", 404, "503", 500]))
# → {'success': 2, 'client_error': 1, 'server_error': 2}

# Python NU verifică tipurile la rulare: adnotarea este doar o promisiune.
# Un tuplu în loc de listă funcționează fără nicio eroare:
print(parse_http_codes(("200", 500)))
# → {'success': 1, 'client_error': 0, 'server_error': 1}

# Adnotările pot fi citite din cod (așa le folosesc IDE-ul și mypy)
from typing import get_type_hints
print(get_type_hints(parse_http_codes)["return"])   # → dict[str, int]
```

> 💡 Știai că? Sintaxa modernă `list[int]`, `dict[str, int]` și `int | str` funcționează direct din Python 3.10. În codul mai vechi vei întâlni aceleași idei scrise cu modulul `typing`: `List[int]`, `Dict[str, int]`, `Union[int, str]` și `Optional[str]` (adică `str | None`). Înseamnă exact același lucru; varianta nouă e doar mai scurtă.

#### 🧪 Exercițiu de reflexie

Alege trei pași pe care îi repeți des în testarea manuală (de exemplu: autentificarea, crearea unui angajat în OrangeHRM, căutarea unei comenzi). Scrie pentru fiecare **doar semnătura** unei funcții Python: numele, parametrii cu tipuri și valori implicite și tipul returnat. Ce parametri ai făcut obligatorii și de ce? Ce parametri ai pus după `*`, ca să fie folosiți doar prin nume?

### ⚡ Mini-Lab Practic: Constructor URL de Test cu `**kwargs`

<PythonCompiler
  challenge-id="py-s3-q1"
  title="Mini-Lab: Constructor URL API cu **kwargs"
  description="Scrie funcția build_api_url(base_url, **params) care adaugă parametrii query (sortați alfabetic după cheie). Dacă nu există parametri, returnează base_url nemodificat."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Dacă params e gol returnează base_url; altfel &quot;&&quot;.join(f&quot;{k}={params[k]}&quot; for k in sorted(params))."
/>

---

## Capitolul 2: Robustețe & Gestionarea Defensivă a Erorilor 🛡️

::: info 🧠 Perspectivă
În lumea reală a testării, mediile pică, serverele au latență, conexiunile la baza de date expiră, iar paginile web își încarcă componentele asincron. Un script naiv, care se prăbușește necontrolat la prima problemă, produce teste *flaky* și erodează încrederea echipei în automatizare. Un script care, dimpotrivă, „înghite” orice eroare raportează verde când aplicația e stricată, ceea ce e și mai grav. Un inginer de automatizare matur știe să facă diferența: ce erori tratează (o rețea instabilă), ce erori lasă să se vadă (un defect real) și cum eliberează resursele indiferent ce s-a întâmplat. În QA Manual, Sesiunea 1, am învățat lanțul **eroare → defect → eșec**; aici învățăm cum îl „vede” codul.
:::


### 2.1 Cum citești un traceback

Când o excepție nu este tratată, Python oprește programul și afișează un **traceback**: lista apelurilor, de la cel mai vechi la cel mai recent, și, pe **ultimul rând**, tipul și mesajul erorii. Începătorii citesc de sus în jos și se pierd. Profesioniștii citesc **de jos în sus**.

```text
Traceback (most recent call last):
  File "tests/test_orders.py", line 14, in test_order_total
    total = get_order_total(response)
  File "src/qa_utils/orders.py", line 6, in get_order_total
    return float(response["data"]["total"])
KeyError: 'total'
```

- **Ultimul rând** spune *ce* s-a întâmplat: lipsește cheia `"total"`.
- **Rândul de deasupra** spune *unde*: în `orders.py`, linia 6.
- **Rândurile de sus** spun *cum* s-a ajuns acolo: testul `test_order_total` a apelat funcția.
- **Pentru tester**: un `KeyError` în codul de test nu este (încă) un defect al aplicației. Poate fi un contract de API schimbat, o eroare în test sau un răspuns de eroare al serverului citit ca răspuns de succes. Traceback-ul îți spune de unde să începi investigația.

### 2.2 Ierarhia excepțiilor din Python

Toate erorile din Python sunt clase derivate din `BaseException`. În codul de zi cu zi interceptăm subclasele lui `Exception`.

```python
for exc in (KeyError, IndexError, ValueError, FileNotFoundError, TimeoutError, AssertionError):
    parinti = exc.mro()[1:-1]          # lanțul de clase-părinte, fără `object`
    print(f"{exc.__name__:<18} ->", " -> ".join(c.__name__ for c in parinti))
# → KeyError           -> LookupError -> Exception -> BaseException
# → IndexError         -> LookupError -> Exception -> BaseException
# → ValueError         -> Exception -> BaseException
# → FileNotFoundError  -> OSError -> Exception -> BaseException
# → TimeoutError       -> OSError -> Exception -> BaseException
# → AssertionError     -> Exception -> BaseException
```

![Fig. 5 — Ierarhia excepțiilor pe care le întâlnește cel mai des un tester](/images/sessions/python-for-testing/py_s3/fig05_exception_hierarchy.png)
<span class="image-caption">**Fig. 5** — Ierarhia excepțiilor pe care le întâlnește cel mai des un tester:</span>

- **`BaseException`** este rădăcina. Sub ea stau și `KeyboardInterrupt` (Ctrl+C) și `SystemExit`, pe care **nu** vrei să le prinzi niciodată.
- **`Exception`** este baza erorilor „obișnuite”, cele pe care le tratăm în cod.
- **`LookupError`** grupează `KeyError` (cheie lipsă) și `IndexError` (index în afara listei): un singur `except LookupError` le prinde pe amândouă.
- **`OSError`** grupează erorile de sistem: `FileNotFoundError`, `PermissionError`, `TimeoutError`, `ConnectionError`.
- **`AssertionError`** este „eșecul unui test”. Dacă un `except Exception` îl înghite, testul nu mai poate pica niciodată.

#### ⚠️ Regula de aur: niciodată `except:` fără tip

Nu intercepta niciodată `except:` fără să specifici tipul erorii și nu folosi niciodată `except Exception: pass` ca să „ascunzi” problema. Un `except:` gol prinde și `KeyboardInterrupt` (nu mai poți opri scriptul cu Ctrl+C) și chiar `AssertionError`, așa că testele continuă să ruleze și raportează **verde fals**, ascunzând bug-uri grave.

```python
def verifica_total(raspuns):
    try:
        assert raspuns["total"] > 0, "totalul trebuie să fie pozitiv"
        return "PASS"
    except:                      # ❌ prinde ORICE, inclusiv eșecul aserțiunii
        return "PASS"            #    (așa arată codul generat „ca să nu crape”)

print(verifica_total({"total": -50}))      # → PASS
print(verifica_total({}))                  # → PASS
```

Un total negativ și un răspuns fără total trec amândouă. Testul nu mai testează nimic.

### 2.3 Arhitectura completă: `try`, `except`, `else`, `finally`

Python oferă o structură cu patru părți pentru tratarea sigură a fluxurilor:

```python
class FakeApiClient:
    """Un client simulat: întoarce răspunsuri pregătite dinainte, fără rețea."""
    def __init__(self, responses):
        self.responses = responses
    def get_user(self, user_id):
        return self.responses[user_id]

def fetch_user_balance_safe(api_client, user_id: int) -> float:
    try:
        response = api_client.get_user(user_id)            # 1. blocul riscant
        balance = float(response["account"]["balance"])
    except KeyError as err:                                # 2. câmp lipsă în JSON
        print(f"[EROARE SCHEMĂ API] Câmpul {err} lipsește din răspuns!")
        raise
    except ValueError as err:                              # 3. conversie eșuată
        print(f"[EROARE FORMAT] Soldul nu poate fi convertit la număr: {err}")
        return 0.0
    else:                                                  # 4. DOAR dacă nu a apărut nicio excepție
        print(f"[SUCCES] Soldul utilizatorului {user_id} a fost validat: {balance} RON")
        return balance
    finally:                                               # 5. ÎNTOTDEAUNA
        print(f"[CLEANUP] Interogarea pentru user #{user_id} a fost închisă.")

client = FakeApiClient({
    1: {"account": {"balance": "1250.50"}},
    2: {"account": {"balance": "N/A"}},
    3: {"account": {}},
})
print(fetch_user_balance_safe(client, 1))
# → [SUCCES] Soldul utilizatorului 1 a fost validat: 1250.5 RON
# → [CLEANUP] Interogarea pentru user #1 a fost închisă.
# → 1250.5
print(fetch_user_balance_safe(client, 2))
# → [EROARE FORMAT] Soldul nu poate fi convertit la număr: could not convert string to float: 'N/A'
# → [CLEANUP] Interogarea pentru user #2 a fost închisă.
# → 0.0
try:
    fetch_user_balance_safe(client, 3)
except KeyError:
    print("Testul pică, iar cauza este clară în log.")
# → [EROARE SCHEMĂ API] Câmpul 'balance' lipsește din răspuns!
# → [CLEANUP] Interogarea pentru user #3 a fost închisă.
# → Testul pică, iar cauza este clară în log.
```

![Fig. 6 — Drumurile prin try / except / else / finally](/images/sessions/python-for-testing/py_s3/fig06_try_flow.png)
<span class="image-caption">**Fig. 6** — Drumurile prin try / except / else / finally:</span>

- **Drumul verde** (fără excepție): `try` → `else` → `finally`. Valoarea din `else` este returnată.
- **Drumul portocaliu** (excepție tratată): `try` se oprește la linia care a eșuat → `except`-ul potrivit → `finally`.
- **Drumul roșu** (excepție relansată cu `raise`): `except` scrie în log, apoi excepția „urcă” mai departe, iar `finally` rulează **înainte** ca ea să plece din funcție.
- **`finally`** rulează pe toate drumurile, inclusiv după un `return`. Este locul pentru *teardown*: închiderea conexiunii, ștergerea datelor de test, salvarea unei capturi de ecran.
- **De ce `else`?** Codul din `else` nu este protejat de `except`. Dacă l-ai pune în `try`, o eroare apărută acolo ar fi prinsă din greșeală de un `except` scris pentru altceva.

::: tip 💡 Analogia QualiAdept: „Siguranțele din tabloul electric”
Un tablou electric are câte o siguranță pentru fiecare circuit: bucătărie, dormitor, birou. Când un aparat defect provoacă un scurtcircuit în bucătărie, sare **doar** siguranța bucătăriei; restul casei are în continuare curent, iar tu știi exact unde să cauți problema. Un `except` specific este o astfel de siguranță. Un `except:` gol este echivalentul unei sârme groase pusă în locul tuturor siguranțelor: nimic nu mai sare vreodată, până în ziua în care ia foc instalația.
:::


![Foto 1 — Un tablou electric deschis, cu siguranțe automate pentru fiecare circuit](/images/sessions/python-for-testing/photos/py_s3_breaker.jpg)
<span class="image-caption">**Foto 1** — Un tablou electric deschis, cu siguranțe automate pentru fiecare circuit. Fiecare siguranță izolează o problemă într-un singur loc, exact ca un `except` care prinde un singur tip de eroare. Sursa: BrokenSphere, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.4 `raise`: semnalează tu problema, cu un mesaj bun

`raise` aruncă o excepție. În codul de test îl folosești ca să oprești execuția **cu un mesaj care explică** ce condiție a fost încălcată. Iar `raise ... from err` păstrează excepția originală ca „cauză”, ca traceback-ul să arate ambele niveluri, legate prin mesajul *„The above exception was the direct cause of the following exception”*.

```python
def parse_quantity(raw: str) -> int:
    try:
        value = int(raw)
    except ValueError as err:
        raise ValueError(f"Cantitatea {raw!r} din coș nu este un număr întreg") from err
    if value <= 0:
        raise ValueError(f"Cantitatea trebuie să fie pozitivă, nu {value}")
    return value

import traceback

print(parse_quantity("3"))          # → 3
for raw in ["0", "doi"]:
    try:
        parse_quantity(raw)
    except ValueError as e:
        tb = "".join(traceback.format_exception(e))
        print("ValueError:", e)
        print("   traceback-ul păstrează cauza originală:", "direct cause" in tb)
# → ValueError: Cantitatea trebuie să fie pozitivă, nu 0
# →    traceback-ul păstrează cauza originală: False
# → ValueError: Cantitatea 'doi' din coș nu este un număr întreg
# →    traceback-ul păstrează cauza originală: True
```

> 💡 Știai că? Python încurajează stilul **EAFP** („Easier to Ask for Forgiveness than Permission”): încerci operația și tratezi excepția, în loc să verifici dinainte toate condițiile (**LBYL**, „Look Before You Leap”). De exemplu, `try: int(text) except ValueError:` în loc de `if text.isdigit():`. Ambele stiluri sunt corecte; EAFP tratează automat și cazurile la care nu te-ai gândit (un minus, spații, cifre Unicode).

### 2.5 Excepții personalizate pentru framework-ul de testare

Când o precondiție eșuează, un `ValueError` generic nu oferă destul context în rapoartele din CI. Diferența dintre „**aplicația are un defect**” și „**mediul de test e picat**” contează enorm: în primul caz deschizi un bug, în al doilea anunți echipa de infrastructură și reîncerci. Poți crea propriile clase de excepții, organizate într-o ierarhie:

```python
class AutomationFrameworkError(Exception):
    """Baza tuturor erorilor din framework-ul de testare."""

class TestDataCorruptedError(AutomationFrameworkError):
    """Datele de test citite din fișier sau din baza de date sunt invalide."""

class EnvironmentUnavailableError(AutomationFrameworkError):
    """Mediul de test nu răspunde (502/503/504): nu este un defect al aplicației."""

def verify_test_environment(status_code: int) -> None:
    if status_code in (502, 503, 504):
        raise EnvironmentUnavailableError(
            f"Mediul UAT este indisponibil (HTTP {status_code}). Rularea a fost oprită."
        )

for cod in (200, 503):
    try:
        verify_test_environment(cod)
        print(cod, "-> mediu disponibil")
    except EnvironmentUnavailableError as e:
        print(cod, "->", type(e).__name__, "-", e)
    except AutomationFrameworkError:
        print(cod, "-> altă problemă de framework")
# → 200 -> mediu disponibil
# → 503 -> EnvironmentUnavailableError - Mediul UAT este indisponibil (HTTP 503). Rularea a fost oprită.

print(issubclass(EnvironmentUnavailableError, AutomationFrameworkError))   # → True
```

![Fig. 7 — O ierarhie de excepții care separă defectele de problemele de infrastructură](/images/sessions/python-for-testing/py_s3/fig07_custom_exceptions.png)
<span class="image-caption">**Fig. 7** — O ierarhie de excepții care separă defectele de problemele de infrastructură:</span>

- **`AutomationFrameworkError`** este baza: un singur `except` o prinde, împreună cu toate subclasele ei.
- **`EnvironmentUnavailableError`** înseamnă „nu e vina aplicației”. În CI, testul poate fi marcat ca blocat (*blocked*), nu ca picat, iar echipa de infrastructură primește alerta.
- **`TestDataCorruptedError`** înseamnă „datele de test sunt greșite”. Testul nu trebuie să ruleze pe ele.
- **`AssertionError`** rămâne rezervat **defectelor reale** ale aplicației: un rezultat diferit de cel așteptat.
- **Pentru tester**: în raportul de rulare vezi imediat câte eșecuri sunt bug-uri și câte sunt zgomot de infrastructură. Exact distincția dintre „eșec” și „incident de mediu” din QA Manual.

![Foto 2 — Barbara Liskov, profesoară la MIT, în 2010](/images/sessions/python-for-testing/photos/py_s3_liskov.jpg)
<span class="image-caption">**Foto 2** — Barbara Liskov, profesoară la MIT, în 2010. Limbajul CLU, creat de echipa ei în anii '70, a fost printre primele care au tratat excepțiile ca parte firească a limbajului, cu semnalare și tratare explicită, idei moștenite apoi de limbaje precum Python, Java și C#. Liskov a primit Premiul Turing în 2008. Sursa: Kenneth C. Zirkel, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.6 Reîncercări (retry) cu limită: tratăm instabilitatea, nu defectele

O rețea instabilă poate produce o eroare tranzitorie: un `TimeoutError` sau un `ConnectionError` care dispare la a doua încercare. Pentru acestea, o **reîncercare cu limită** este legitimă. Pentru un `AssertionError` sau un `KeyError`, reîncercarea doar ascunde problema.

```python
def call_with_retry(action, max_attempts: int = 3, retry_on=(TimeoutError, ConnectionError)):
    """Execută action(); reîncearcă DOAR pe erorile tranzitorii, de cel mult max_attempts ori."""
    for attempt in range(1, max_attempts + 1):
        try:
            return action()
        except retry_on as err:
            print(f"Încercarea {attempt}/{max_attempts} a eșuat: {type(err).__name__}")
            if attempt == max_attempts:
                raise
            # într-un test real: time.sleep(0.5 * 2 ** (attempt - 1))   (backoff exponențial)

raspunsuri = iter([TimeoutError("timeout"), ConnectionError("reset"), {"status": 200}])
def apel_instabil():
    r = next(raspunsuri)
    if isinstance(r, Exception):
        raise r
    return r

print(call_with_retry(apel_instabil))
# → Încercarea 1/3 a eșuat: TimeoutError
# → Încercarea 2/3 a eșuat: ConnectionError
# → {'status': 200}

def apel_cu_defect():
    raise KeyError("total")          # un defect real: nu se reîncearcă
try:
    call_with_retry(apel_cu_defect)
except KeyError as e:
    print("Defectul a ieșit la suprafață imediat:", e)   # → Defectul a ieșit la suprafață imediat: 'total'
```

![Fig. 8 — Reîncercarea cu limită și backoff exponențial](/images/sessions/python-for-testing/py_s3/fig08_retry_backoff.png)
<span class="image-caption">**Fig. 8** — Reîncercarea cu limită și backoff exponențial:</span>

- **Doar erorile tranzitorii** (`TimeoutError`, `ConnectionError`, un 503) intră în bucla de reîncercare.
- **Pauza crește** la fiecare încercare (0,5 s, 1 s, 2 s...), ca un server suprasolicitat să aibă timp să-și revină.
- **După ultima încercare**, eroarea este relansată cu `raise`, ca testul să pice cu cauza reală.
- **Orice altă eroare** (`KeyError`, `AssertionError`) trece direct, fără reîncercare: este un defect, nu instabilitate.
- **Pentru tester**: notează în raport câte reîncercări au fost necesare. Un test care trece mereu „abia la a treia încercare” semnalează o problemă de performanță sau de stabilitate care merită un bug separat.

### 2.7 `assert` vs. `raise`: când folosești fiecare

| Situație | Folosește | De ce |
|---|---|---|
| Verifici **rezultatul** aplicației în test | `assert actual == asteptat, "mesaj"` | este un caz de test; pytest raportează frumos diferența |
| Validezi **intrarea** unei funcții utilitare | `raise ValueError(...)` / `TypeError(...)` | `assert` poate fi dezactivat cu `python -O`; validarea trebuie să ruleze mereu |
| Precondiție de mediu încălcată | `raise EnvironmentUnavailableError(...)` | separă incidentul de mediu de un defect |
| Date de test invalide | `raise TestDataCorruptedError(...)` | testul nu trebuie să ruleze pe date greșite |
| Eroare tranzitorie de rețea | `try/except` + retry cu limită | instabilitatea nu este un defect al funcționalității |

#### 🕵️ Ochiul de Tester: mesajele de eroare sunt pentru omul de la ora 3 noaptea

Un pipeline pică noaptea, iar colegul de gardă vede doar ultimul rând din log. `AssertionError` fără mesaj nu îi spune nimic. `AssertionError: Comanda ORD-1042 are status 'PENDING' după 30 s; se aștepta 'PAID' (mediu: UAT, user: qa_buyer_7)` îi spune ce, unde, cu ce date și pe ce mediu. Fiecare `assert` și fiecare `raise` din codul tău trebuie să aibă un mesaj care răspunde la întrebările de bază ale unui raport de defect din QA Manual, Sesiunea 4.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimele trei teste care au picat în proiectul tău (sau în exercițiile din QA Manual). Pentru fiecare, decide: era un **defect** al aplicației, o **problemă de mediu** sau **date de test greșite**? Ce excepție personalizată ai fi folosit pentru fiecare caz, ca raportul să arate diferența fără să mai investighezi manual?

### ⚡ Mini-Lab Practic: Parsare Defensivă Status HTTP (`try / except`)

<PythonCompiler
  challenge-id="py-s3-q2"
  title="Mini-Lab: Parsare Defensivă Status HTTP"
  description="Convertește raw_status la int. Dacă valoarea este coruptă (ex: &quot;ERR&quot; sau None), prinde ValueError/TypeError și returnează -1."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Folosește un bloc try: return int(raw_status) / except (ValueError, TypeError): return -1."
/>

---

## Capitolul 3: Lucrul cu Fișiere & Date Externe (File I/O) 📂

::: info 🧠 Perspectivă
Testarea bazată pe date (*Data-Driven Testing*) este piatra de temelie a automatizării scalabile. În loc să scrii 50 de teste aproape identice pentru 50 de combinații de date, scrii **un singur** test care citește combinațiile dintr-un fișier extern (JSON, CSV) și verifică aplicația pentru fiecare. Avantajul nu este doar tehnic: un fișier CSV poate fi completat de un coleg din QA Manual sau de un analist de business, fără să atingă codul. În Sesiunea 2 am pregătit datele în liste și dicționare; acum învățăm să le citim de pe disc și să scriem rezultatele înapoi, în siguranță.
:::


### 3.1 Managerul de context `with open(...)`

Când lucrezi cu fișiere, nu apela niciodată `f = open(...)` urmat manual de `f.close()`. Dacă o aserțiune aruncă o eroare înainte de `close()`, fișierul rămâne deschis, iar pe Windows rămâne chiar **blocat**: următorul test nu-l mai poate șterge sau rescrie. Folosește întotdeauna `with open(...) as f:`. Blocul `with` închide fișierul automat, **orice s-ar întâmpla**, chiar dacă apare o excepție.

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:          # un folder temporar, șters automat la final
    log_file = Path(tmp) / "run.log"

    with open(log_file, mode="w", encoding="utf-8") as f:     # "w" = scriere (suprascrie)
        for line in ["PASS test_login", "FAIL test_checkout"]:
            f.write(f"{line}\n")

    with open(log_file, mode="a", encoding="utf-8") as f:     # "a" = adăugare la final
        f.write("[AUDIT] rulare terminată\n")

    with open(log_file, encoding="utf-8") as f:               # implicit "r" = citire
        for nr, line in enumerate(f, start=1):
            print(nr, line.rstrip("\n"))
    print("Fișierul este închis:", f.closed)
# → 1 PASS test_login
# → 2 FAIL test_checkout
# → 3 [AUDIT] rulare terminată
# → Fișierul este închis: True
```

| Mod | Ce face | Dacă fișierul nu există | Dacă fișierul există |
|---|---|---|---|
| `"r"` (implicit) | citire | `FileNotFoundError` | citește de la început |
| `"w"` | scriere | îl creează | **îl golește** și scrie de la zero |
| `"a"` | adăugare (*append*) | îl creează | scrie la final, păstrează conținutul |
| `"x"` | creare exclusivă | îl creează | `FileExistsError` (protecție la suprascriere) |
| `"rb"` / `"wb"` | citire / scriere binară | ca mai sus | pentru imagini, PDF-uri, arhive |

![Fig. 9 — Ce garantează blocul with: fișierul se închide pe orice drum](/images/sessions/python-for-testing/py_s3/fig09_with_context_manager.png)
<span class="image-caption">**Fig. 9** — Ce garantează blocul with: fișierul se închide pe orice drum:</span>

- **Intrarea în `with`** deschide fișierul și îl leagă de numele `f`.
- **Corpul blocului** citește sau scrie. Dacă totul merge bine, la ieșire fișierul se închide.
- **Dacă apare o excepție** în corp, Python închide fișierul **înainte** ca excepția să plece mai departe, exact ca un `finally` scris automat.
- **Fără `with`**, excepția „sare” peste `close()`, iar fișierul rămâne deschis (și blocat pe Windows) până la terminarea procesului.
- **Același tipar** îl vei întâlni la conexiuni de bază de date, sesiuni HTTP (`requests.Session`) și drivere de browser: orice resursă care trebuie eliberată.

### 3.2 Codificarea caracterelor: de ce `encoding="utf-8"` nu este opțional

În IT Masterclass, Sesiunea 3, și în Sesiunea 1 a acestui curs am văzut că un text este stocat ca octeți după o anumită **codificare**. Pe Windows, dacă nu specifici `encoding`, Python a folosit istoric codificarea regională a sistemului (de exemplu, `cp1252`), nu UTF-8. Un nume ca „Ștefan” sau „Timișoara” poate produce atunci o eroare sau, mai rău, un text stricat în tăcere.

```python
nume = "Ștefan din Timișoara"

# 1. cp1252 (codificarea occidentală veche din Windows) nu are litera Ș
try:
    nume.encode("cp1252")
except UnicodeEncodeError as e:
    print("UnicodeEncodeError:", e.reason)     # → UnicodeEncodeError: character maps to <undefined>

# 2. Octeți UTF-8 citiți greșit ca cp1252: „mojibake”
octeti = nume.encode("utf-8")
print(octeti.decode("cp1252", errors="replace"))   # → È˜tefan din TimiÈ™oara

# 3. Varianta corectă: aceeași codificare la scriere și la citire
print(octeti.decode("utf-8"))                      # → Ștefan din Timișoara
```

#### 🕵️ Ochiul de Tester: „merge pe laptopul meu” și diacriticele

Un test care citește un fișier JSON cu nume românești trece pe laptopul tău cu macOS (unde UTF-8 este implicit) și pică pe agentul Windows din CI cu `UnicodeDecodeError`. Sau, mai rău, nu pică, dar compară „È˜tefan” cu „Ștefan” și raportează un fals defect. Regula este simplă: **orice** `open()` pe un fișier text primește `encoding="utf-8"`. Este primul lucru pe care îl verifici într-un code review.

### 3.3 Fișiere JSON: modulul `json`

JSON este limbajul comun al API-urilor moderne. Modulul `json` din biblioteca standard are patru funcții esențiale:

| Funcție | Direcție | Sursă / Destinație |
|---|---|---|
| `json.loads(text)` | text JSON → obiect Python | un răspuns primit de la server, un șir din consolă |
| `json.load(f)` | fișier → obiect Python | un fișier `.json` deschis cu `open()` |
| `json.dumps(obj)` | obiect Python → text JSON | un payload de trimis, un text de afișat |
| `json.dump(obj, f)` | obiect Python → fișier | salvarea datelor de test sau a rezultatelor |

O regulă de memorare: funcțiile cu **s** la final (`loads`, `dumps`) lucrează cu un **string**.

```python
import json, tempfile
from pathlib import Path

# 1. json.loads(): parsarea unui răspuns primit de la server
raw = '{"status": 200, "user": {"id": 101, "email": "alex@qa.ro", "activ": true, "telefon": null}}'
data = json.loads(raw)
print(data["user"]["email"], data["user"]["activ"], data["user"]["telefon"])   # → alex@qa.ro True None

# 2. json.dumps(): serializarea unui payload, cu sau fără escapare a diacriticelor
payload = {"name": "Maria Pop", "oras": "Brașov", "roles": ["tester"]}
print(json.dumps(payload))
# → {"name": "Maria Pop", "oras": "Bra\u0219ov", "roles": ["tester"]}
print(json.dumps(payload, ensure_ascii=False))
# → {"name": "Maria Pop", "oras": "Brașov", "roles": ["tester"]}

# 3. json.dump() și json.load(): salvarea și încărcarea datelor de test
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "test_credentials.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    with open(path, encoding="utf-8") as f:
        loaded = json.load(f)
assert loaded == payload
print("Datele au fost salvate și reîncărcate identic")   # → Datele au fost salvate și reîncărcate identic
```

![Fig. 10 — Cele patru funcții json și maparea tipurilor JSON ↔ Python](/images/sessions/python-for-testing/py_s3/fig10_json_functions.png)
<span class="image-caption">**Fig. 10** — Cele patru funcții json și maparea tipurilor JSON ↔ Python:</span>

- **`loads` / `dumps`** lucrează cu text; **`load` / `dump`** lucrează direct cu un fișier deschis.
- **Obiect JSON `{}`** ↔ `dict`; **tablou `[]`** ↔ `list`; **text** ↔ `str`; **număr** ↔ `int` sau `float`.
- **`true` / `false`** din JSON devin `True` / `False`, iar **`null`** devine `None`.
- **Capcana tuplurilor**: un tuplu salvat cu `json.dump` revine la citire ca **listă** (JSON nu are tupluri), deci `assert incarcat == original` poate pica fără ca datele să fie greșite.
- **`ensure_ascii=False`** păstrează diacriticele lizibile în fișier; `indent=2` îl face ușor de citit într-un code review.

Când textul nu este JSON valid, `json.loads` aruncă `json.JSONDecodeError`, care spune și **unde** a găsit problema. E o subclasă a lui `ValueError`, deci un `except ValueError` o prinde și pe ea.

```python
import json

raspuns_stricat = '{\n  "id": 7,\n  "email": "ana@qa.ro",\n}'      # virgulă în plus înainte de }
try:
    json.loads(raspuns_stricat)
except json.JSONDecodeError as e:
    print(f"JSON invalid la linia {e.lineno}, coloana {e.colno}: {e.msg}")
# → JSON invalid la linia 4, coloana 1: Expecting property name enclosed in double quotes
print(issubclass(json.JSONDecodeError, ValueError))      # → True
```

### 3.4 Fișiere CSV: `csv.DictReader` și `csv.DictWriter`

Pentru tabele mari de date de test (utilizatori, coduri poștale, produse), fișierele CSV sunt foarte populare, pentru că pot fi editate în Excel sau Google Sheets de oricine din echipă. `csv.DictReader` transformă fiecare rând într-un dicționar cu cheile din antet.

```python
import csv, tempfile
from pathlib import Path

continut = """username,password,expected_status
admin_qa,Pass123!,200
standard_user,User987!,200
blocked_user,WrongPass,401
"""

with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "users_test_data.csv"
    path.write_text(continut, encoding="utf-8")

    with open(path, newline="", encoding="utf-8") as f:
        cazuri = list(csv.DictReader(f))

print(cazuri[0])
# → {'username': 'admin_qa', 'password': 'Pass123!', 'expected_status': '200'}
print(type(cazuri[0]["expected_status"]).__name__)    # → str
print(cazuri[0]["expected_status"] == 200)            # → False
print(int(cazuri[0]["expected_status"]) == 200)       # → True
```

Observă rândurile din mijloc: **toate valorile citite dintr-un CSV sunt texte**. `"200" == 200` este `False` (Sesiunea 1), deci o aserțiune care compară direct statusul HTTP cu valoarea din CSV pică mereu. Conversia tipurilor este responsabilitatea ta. Parametrul `newline=""` este recomandat de documentația oficială ca modulul `csv` să trateze singur sfârșiturile de rând (altfel, pe Windows pot apărea rânduri goale în plus la scriere).

![Fig. 11 — csv.DictReader: fiecare rând devine un dicționar, iar fiecare valoare este text](/images/sessions/python-for-testing/py_s3/fig11_csv_dictreader.png)
<span class="image-caption">**Fig. 11** — csv.DictReader: fiecare rând devine un dicționar, iar fiecare valoare este text:</span>

- **Primul rând** al fișierului devine lista de chei (antetul).
- **Fiecare rând următor** devine un dicționar: `{"username": "admin_qa", ...}`.
- **Toate valorile sunt `str`**, inclusiv `"200"` și `"true"`. Conversia (`int()`, comparația cu `"true"`) se face explicit.
- **Un rând cu mai puține coloane** primește `None` pentru coloanele lipsă; o celulă goală devine `""`.
- **Pentru tester**: validează fișierul de date **înainte** de rulare (antet complet, tipuri convertibile), altfel 50 de teste pică cu aceeași eroare de date, iar raportul arată ca un dezastru al aplicației.

Scrierea rezultatelor înapoi într-un CSV, de exemplu ca raport pentru managerul de test, se face cu `csv.DictWriter`:

```python
import csv, io

rezultate = [
    {"test": "test_login", "status": "PASS", "durata_ms": 412},
    {"test": "test_checkout", "status": "FAIL", "durata_ms": 1830},
]
buffer = io.StringIO()                     # un „fișier” în memorie, ca să vedem rezultatul
writer = csv.DictWriter(buffer, fieldnames=["test", "status", "durata_ms"], lineterminator="\n")
writer.writeheader()
writer.writerows(rezultate)
print(buffer.getvalue(), end="")
# → test,status,durata_ms
# → test_login,PASS,412
# → test_checkout,FAIL,1830
```

### 3.5 Căi moderne cu `pathlib.Path` (cross-platform)

Una dintre cele mai frecvente dureri de cap în echipele de QA apare când un script scris pe Windows (`C:\tests\data\file.json`) rulează în containerul Linux din GitHub Actions (`/tests/data/file.json`) și pică cu `FileNotFoundError`. Biblioteca standard `pathlib` rezolvă problema cu obiecte de tip cale, compuse cu operatorul `/`:

```python
from pathlib import Path

DATA_DIR = Path("tests") / "data"
DATA_FILE = DATA_DIR / "users.json"

print(DATA_FILE.as_posix())          # → tests/data/users.json
print(DATA_FILE.name)                # → users.json
print(DATA_FILE.stem, DATA_FILE.suffix)   # → users .json
print(DATA_FILE.parent.as_posix())   # → tests/data
print(DATA_FILE.with_suffix(".csv").name)   # → users.csv
```

![Fig. 12 — Anatomia unei căi pathlib și de ce operatorul / este portabil](/images/sessions/python-for-testing/py_s3/fig12_pathlib.png)
<span class="image-caption">**Fig. 12** — Anatomia unei căi pathlib și de ce operatorul / este portabil:</span>

- **`Path("tests") / "data" / "users.json"`** construiește calea cu separatorul corect pentru sistemul pe care rulează (`\` pe Windows, `/` pe Linux și macOS).
- **`.name`, `.stem`, `.suffix`, `.parent`** extrag componentele fără `split()` pe text.
- **`.exists()`, `.is_file()`, `.glob("*.json")`** verifică și caută fișiere.
- **`.read_text(encoding="utf-8")` și `.write_text(...)`** citesc sau scriu un fișier mic într-un singur rând.
- **Ancora proiectului**: într-un fișier `.py`, `Path(__file__).resolve().parent` este folderul fișierului curent, indiferent din ce director rulezi testele.

Ultimul punct este esențial. Căile **relative** (`Path("tests/data")`) se calculează față de directorul din care rulezi comanda, nu față de fișierul de test. Dacă rulezi `pytest` din alt folder, calea nu mai e bună. Într-un fișier de test real scrii:

```python
from pathlib import Path

# Într-un fișier .py, __file__ este calea fișierului curent.
# În compilatorul din browser sau în consolă nu există, așa că avem o rezervă.
BASE_DIR = Path(__file__).resolve().parent if "__file__" in globals() else Path.cwd()
DATA_FILE = BASE_DIR / "data" / "user_data.json"

print(BASE_DIR.is_dir())             # → True
print(DATA_FILE.name)                # → user_data.json
```

::: tip 💡 Analogia QualiAdept: „Adresa poștală vs. «a treia casă după brutărie»”
Să descrii o cale cu `"C:\\Users\\Ana\\Desktop\\date.json"` este ca și cum i-ai spune curierului „a treia casă după brutăria de lângă mine”. Funcționează doar dacă pleacă de lângă tine. `Path(__file__).parent / "data"` este o adresă completă, cu stradă și număr, relativă la proiect: orice curier (orice calculator, orice server de CI) ajunge la aceeași ușă.
:::


### 3.6 Fișiere temporare în teste

Ai observat că exemplele de mai sus folosesc `tempfile.TemporaryDirectory()`. Un test care scrie fișiere în folderul proiectului lasă „gunoi” în urmă și poate interfera cu alte teste care rulează în paralel. Un folder temporar este creat curat pentru fiecare test și **șters automat** la ieșirea din `with`, chiar dacă testul a picat.

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    raport = Path(tmp) / "raport.txt"
    raport.write_text("3 PASS, 1 FAIL\n", encoding="utf-8")
    print(raport.exists(), raport.read_text(encoding="utf-8").strip())   # → True 3 PASS, 1 FAIL
print(raport.exists())                                                   # → False
```

În Sesiunea 6 vom vedea că pytest oferă exact acest mecanism, gata făcut, prin *fixture*-ul `tmp_path`.

### ⚡ Mini-Lab Practic: Validare Contract JSON (`json.loads`)

<PythonCompiler
  challenge-id="py-s3-q3"
  title="Mini-Lab: Validare Câmpuri Obligatorii în JSON"
  description="Parsează json_str cu json.loads() și returnează lista sortată a cheilor din required_keys care lipsesc din obiectul JSON."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="data = json.loads(json_str); return sorted([k for k in required_keys if k not in data])"
/>

---

## Capitolul 4: Matricea de Decizie QualiAdept 🧭

::: info 🧠 Perspectivă
Ca în Sesiunea 2, matricea de mai jos nu este o listă de reguli de memorat, ci un instrument de decizie rapidă. Când scrii o funcție utilitară nouă pentru framework, uită-te la scenariul tău și alege abordarea potrivită din prima, în loc să o descoperi după trei teste instabile.
:::


| Scenariu QA | Abordarea recomandată | De ce? |
|---|---|---|
| Payload-uri de API cu câmpuri opționale | funcție cu `**kwargs` sau parametri cu `None` | fiecare test suprascrie doar câmpurile relevante |
| Funcție cu mulți parametri booleeni | parametri *keyword-only* (după `*`) | apelurile devin auto-documentate |
| Colecție ca valoare implicită | `param=None`, apoi `if param is None: param = []` | evită capcana obiectului partajat între apeluri |
| Server instabil (timeout aleator) | `try/except (TimeoutError, ConnectionError)` + retry cu limită | previne falsele eșecuri cauzate de rețea |
| Mediu de test picat (502/503/504) | excepție personalizată `EnvironmentUnavailableError` | separă incidentul de mediu de un defect real |
| Validarea intrării unei funcții utilitare | `raise ValueError` / `TypeError` cu mesaj clar | rulează mereu, spre deosebire de `assert` |
| Date de test tabulare, editate de colegi | `csv.DictReader` + conversie explicită de tipuri | ușor de editat în Excel; tipurile sunt sub control |
| Date ierarhice (contracte de API) | fișiere `.json` cu `json.load()` | păstrează structura, numerele și booleenii |
| Localizarea fișierelor de date în CI | `Path(__file__).resolve().parent / "data"` | funcționează indiferent de directorul curent și de sistem |
| Fișiere create de test | `tempfile.TemporaryDirectory()` (pytest: `tmp_path`) | curățenie automată, fără interferențe între teste |

![Foto 3 — Concept artistic al unui rover Mars Exploration Rover pe suprafața planetei Marte](/images/sessions/python-for-testing/photos/py_s3_mer_rover.jpg)
<span class="image-caption">**Foto 3** — Concept artistic al unui rover Mars Exploration Rover pe suprafața planetei Marte. Roverele gemene Spirit și Opportunity au aterizat în ianuarie 2004. Vom vedea în Capitolul Bonus cum prea multe fișiere uitate în memoria lui Spirit au fost cât pe ce să încheie misiunea după doar 18 zile. Sursa: NASA/JPL/Cornell University, Maas Digital LLC, Wikimedia Commons, domeniu public.</span>

## Capitolul 5: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspectivă
Asistenții AI produc des cod „superficial” când li se cere o funcție utilitară de testare: arată profesionist, rulează pe exemplul din cerere și cedează la primul caz real. În Sesiunea 1 am învățat să fim „AI Supervisor”, iar în Sesiunea 2 am văzut capcanele colecțiilor. Iată capcanele specifice funcțiilor, excepțiilor și fișierelor.
:::


### 5.1 Capcana nr. 1: `except Exception: pass`

Cel mai distructiv anti-tipar din QA. Dacă API-ul dă eroare sau fișierul lipsește, funcția continuă în tăcere, iar testul validează date nule sau inexistente. Am văzut în Capitolul 2 cum un `except:` gol transformă un total negativ într-un „PASS”. Varianta generată de AI arată de obicei așa:

```python
import json

def load_config_ai(text):
    try:
        return json.loads(text)
    except Exception:
        pass                         # ❌ eroarea dispare, funcția returnează None

def load_config_safe(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError as err:
        raise ValueError(f"Configurația nu este JSON valid: {err.msg} (linia {err.lineno})") from err

print(load_config_ai("{timeout: 5}"))          # → None
try:
    load_config_safe("{timeout: 5}")
except ValueError as e:
    print(e)    # → Configurația nu este JSON valid: Expecting property name enclosed in double quotes (linia 1)
```

Cu prima variantă, testul primește `None`, iar următoarea linie (`config["timeout"]`) pică cu un `TypeError` fără legătură aparentă cu cauza. Cu a doua, mesajul spune exact ce e greșit și unde.

### 5.2 Capcana nr. 2: ignorarea codificării (`encoding="utf-8"`)

Pe Windows, fără `encoding`, Python poate folosi codificarea regională a sistemului. AI-ul omite aproape mereu parametrul, pentru că exemplele din care a învățat rulau pe Linux. Rezultatul: `UnicodeDecodeError` pe agentul de CI sau diacritice stricate în tăcere (Capitolul 3.2).

### 5.3 Capcana nr. 3: căi absolute „hardcodate”

AI-ul generează des `open("C:/Users/tester/Documents/data.json")`. Codul este nefuncțional pe calculatoarele colegilor și pe orice agent din cloud.

```python
from pathlib import Path

cale_ai = Path("C:/Users/tester/Documents/data.json")
print(cale_ai.exists())                      # → False
cale_buna = Path("data") / "data.json"        # relativă la proiect (ancorată cu __file__ în fișierul real)
print(cale_buna.as_posix())                  # → data/data.json
```

### 5.4 Capcana nr. 4: fișiere deschise fără `with`

`f = open(...)` fără `with` lasă fișierul deschis dacă apare o excepție înainte de `close()`. Pe Windows, fișierele deschise sunt blocate, iar curățarea folderului temporar la finalul rulării eșuează.

### 5.5 Capcana nr. 5: argumentul implicit mutabil

`def add_step(step, steps=[])` apare surprinzător de des în codul generat. Primul test trece, al doilea „moștenește” pașii primului (Capitolul 1.3).

### 5.6 Checklist-ul de revizuire a codului

#### 🕵️ Ochiul de Tester: checklist-ul pentru funcții, excepții și fișiere

Înainte să incluzi o funcție în suita de automatizare, verifică:

- [ ] Are parametri cu valori implicite mutabile (`[]` sau `{}`)? Dacă da, refactorizează cu `None`.
- [ ] Are adnotări de tip pentru parametri și pentru valoarea returnată?
- [ ] Returnează valori (nu doar le afișează cu `print`)?
- [ ] Excepțiile interceptate sunt **specifice** (`KeyError`, `ValueError`, `json.JSONDecodeError`), nu un `except Exception` generos?
- [ ] Niciun `except` nu „înghite” un `AssertionError`?
- [ ] Erorile relansate păstrează cauza (`raise ... from err`) și au un mesaj util?
- [ ] Reîncercările au o limită și se aplică doar erorilor tranzitorii?
- [ ] Fișierele sunt deschise exclusiv cu `with open(..., encoding="utf-8")`?
- [ ] Căile sunt construite cu `pathlib.Path`, relativ la fișierul curent?
- [ ] Fișierele create de test ajung într-un folder temporar?

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI: „Scrie o funcție Python care citește utilizatorii de test dintr-un fișier JSON”. Trece răspunsul prin checklist-ul de mai sus și numără bifele lipsă. Apoi testează funcția cu trei fișiere: unul corect, unul cu o virgulă în plus și unul cu un nume cu diacritice salvat în UTF-8. Câte dintre ele produc un mesaj de eroare care te ajută?

## Capitolul 6: 💻 Provocări Interactive în Compilator

::: info 🧠 Perspectivă
Primele două provocări sunt cele din LMS, iar celelalte două construiesc piesa care lipsea din framework-ul nostru: un **încărcător de date de test** robust, care citește fișiere JSON și CSV și explică clar ce e greșit în ele. Fiecare provocare are un **cod de pornire** și un set de **teste de verificare**. Testele care lucrează cu fișiere își creează singure datele într-un folder temporar, deci rulează la fel în compilatorul din browser și pe calculatorul tău. Soluțiile sunt în Anexă, dar încearcă întâi singur.
:::


### 6.1 Provocarea 1: parsarea defensivă și validarea unui payload JSON

**Scenariu:** un modul de import primește răspunsuri brute în format JSON de la un serviciu extern. Ai nevoie de o funcție defensivă care să parseze payload-ul și să verifice integritatea datelor **înainte** de aserțiuni.

**Cerință:** implementează `parse_and_validate_user(raw_payload)`:

- dacă textul nu este JSON valid, aruncă `InvalidPayloadError` cu un mesaj care începe cu `"JSON invalid"`;
- dacă JSON-ul nu este un obiect (dicționar), aruncă `InvalidPayloadError("Payload-ul trebuie să fie un obiect JSON")`;
- dacă lipsesc câmpurile obligatorii `user_id`, `email` sau `role`, aruncă `InvalidPayloadError` cu mesajul `"Câmpuri lipsă: "` urmat de câmpurile lipsă, sortate alfabetic și separate prin virgulă;
- dacă `user_id` nu este un număr întreg (atenție: `True` nu contează ca număr!), aruncă `InvalidPayloadError("user_id trebuie să fie un număr întreg")`;
- altfel, returnează un dicționar cu `user_id`, `email` (fără spații la capete și cu litere mici) și `role`.

```python
# Cod de pornire – Provocarea 1
import json

class InvalidPayloadError(ValueError):
    """Payload-ul primit nu respectă contractul așteptat."""

def parse_and_validate_user(raw_payload: str) -> dict:
    # 1. json.loads într-un try/except json.JSONDecodeError
    # 2. Verifică tipul (dict) și câmpurile obligatorii
    # 3. Verifică tipul lui user_id (int, dar nu bool)
    # 4. Returnează datele normalizate
    pass
```

```python
# Teste de verificare – Provocarea 1
user = parse_and_validate_user('{"user_id": 7, "email": "  Ana.Pop@QA.ro ", "role": "admin", "extra": 1}')
assert user == {"user_id": 7, "email": "ana.pop@qa.ro", "role": "admin"}

def mesaj_eroare(raw):
    try:
        parse_and_validate_user(raw)
    except InvalidPayloadError as e:
        return str(e)
    return "nicio eroare"

assert mesaj_eroare('{"user_id": 7,}').startswith("JSON invalid")
assert mesaj_eroare('[1, 2, 3]') == "Payload-ul trebuie să fie un obiect JSON"
assert mesaj_eroare('{"user_id": 7}') == "Câmpuri lipsă: email, role"
assert mesaj_eroare('{"user_id": "7", "email": "a@b.ro", "role": "x"}') == "user_id trebuie să fie un număr întreg"
assert mesaj_eroare('{"user_id": true, "email": "a@b.ro", "role": "x"}') == "user_id trebuie să fie un număr întreg"
assert issubclass(InvalidPayloadError, ValueError)
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** `isinstance(True, int)` este `True` în Python, pentru că `bool` este o subclasă a lui `int`. Verifică explicit: `isinstance(x, int) and not isinstance(x, bool)`.

### 6.2 Provocarea 2: metrici de execuție cu `*args`

**Scenariu:** după fiecare rulare, rezultatele individuale ale testelor sunt colectate pentru raportul trimis echipei.

**Cerință:** implementează `build_execution_metrics(*test_results)`. Fiecare rezultat este un dicționar cu `"name"`, `"status"` (`"passed"` sau `"failed"`) și `"duration_ms"`. Funcția returnează un dicționar cu `total_tests`, `passed_tests`, `failed_tests` și `average_duration_ms` (media, rotunjită la o zecimală; `0.0` dacă nu există rezultate). Dacă un rezultat are alt status, aruncă `ValueError` cu numele testului în mesaj.

```python
# Cod de pornire – Provocarea 2
def build_execution_metrics(*test_results: dict) -> dict:
    # 1. test_results este un tuplu de dicționare
    # 2. Numără statusurile; validează că sunt doar "passed" / "failed"
    # 3. Calculează media duratelor (atenție la împărțirea la zero!)
    pass
```

```python
# Teste de verificare – Provocarea 2
r1 = {"name": "test_login", "status": "passed", "duration_ms": 420}
r2 = {"name": "test_checkout", "status": "failed", "duration_ms": 1830}
r3 = {"name": "test_logout", "status": "passed", "duration_ms": 95}
assert build_execution_metrics(r1, r2, r3) == {
    "total_tests": 3, "passed_tests": 2, "failed_tests": 1, "average_duration_ms": 781.7}
assert build_execution_metrics() == {
    "total_tests": 0, "passed_tests": 0, "failed_tests": 0, "average_duration_ms": 0.0}
rezultate = [r1, r3]
assert build_execution_metrics(*rezultate)["passed_tests"] == 2
try:
    build_execution_metrics({"name": "test_x", "status": "PASS", "duration_ms": 1})
    raise AssertionError("trebuia să apară ValueError")
except ValueError as e:
    assert "test_x" in str(e)
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** `build_execution_metrics()` fără argumente trebuie să funcționeze: verifică întâi dacă tuplul `test_results` este gol, înainte de a împărți la `len(test_results)`.

### 6.3 Provocarea 3: încărcătorul reutilizabil de date de test JSON

**Scenariu:** suita ta citește utilizatorii de test dintr-un fișier `users.json`. Când fișierul lipsește sau e stricat, vrei un mesaj **clar** încă de la încărcare, nu 50 de teste picate cu `KeyError`.

**Cerință:** implementează `load_test_data(path, required_fields)`. Funcția primește calea fișierului (text sau `Path`) și un tuplu de câmpuri obligatorii. Toate erorile se semnalează cu `InvalidTestDataError`, cu mesajul care începe cu **numele fișierului** urmat de `": "`:

- fișierul nu există → `"users.json: fișierul nu există"`;
- JSON invalid → `"users.json: JSON invalid la linia N"`;
- conținutul nu este o listă → `"users.json: se aștepta o listă de înregistrări"`;
- una sau mai multe înregistrări au câmpuri lipsă → `"users.json: câmpuri lipsă -> #2: email; #3: email, role"` (numerotare de la 1, câmpuri sortate alfabetic).

Altfel, returnează lista de înregistrări.

```python
# Cod de pornire – Provocarea 3
import json
from pathlib import Path

class InvalidTestDataError(Exception):
    """Fișierul de date de test lipsește sau nu respectă formatul așteptat."""

def load_test_data(path, required_fields: tuple) -> list:
    # 1. Transformă path în Path și verifică .exists()
    # 2. Citește cu encoding="utf-8" și json.loads, prinde json.JSONDecodeError (e.lineno)
    # 3. Verifică tipul (list) și câmpurile obligatorii din fiecare înregistrare
    pass
```

```python
# Teste de verificare – Provocarea 3
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    bun = folder / "users.json"
    bun.write_text('[{"email": "ana@qa.ro", "role": "admin"}, {"email": "Ștefan@qa.ro", "role": "viewer"}]', encoding="utf-8")
    assert load_test_data(bun, ("email", "role"))[1]["email"] == "Ștefan@qa.ro"
    assert load_test_data(str(bun), ()) == load_test_data(bun, ())

    def mesaj(nume_fisier, continut=None, campuri=("email", "role")):
        p = folder / nume_fisier
        if continut is not None:
            p.write_text(continut, encoding="utf-8")
        try:
            load_test_data(p, campuri)
        except InvalidTestDataError as e:
            return str(e)
        return "nicio eroare"

    assert mesaj("lipsa.json") == "lipsa.json: fișierul nu există"
    assert mesaj("stricat.json", '[\n  {"email": "a@b.ro",}\n]') == "stricat.json: JSON invalid la linia 2"
    assert mesaj("obiect.json", '{"email": "a@b.ro"}') == "obiect.json: se aștepta o listă de înregistrări"
    assert mesaj("incomplet.json", '[{"email": "a", "role": "x"}, {"role": "y"}, {}]') == \
        "incomplet.json: câmpuri lipsă -> #2: email; #3: email, role"
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** `Path(path)` acceptă și un text, și un `Path`, deci rezolvă singur primul test. Pentru mesaje folosește `p.name` (doar numele fișierului), nu calea completă: calea temporară e diferită la fiecare rulare, iar numele nu.

### 6.4 Provocarea 4: cazuri de test dintr-un fișier CSV, cu raport de erori

**Scenariu:** colegii din QA Manual completează într-un CSV combinațiile de login de testat. Unii scriu din greșeală `"OK"` în loc de `200` la statusul așteptat. Nu vrei ca o singură celulă greșită să oprească toată suita, dar vrei să știi exact unde e problema.

**Cerință:** implementează `load_csv_cases(path)`. Fișierul are antetul `username,password,expected_status`. Funcția returnează un **tuplu** `(cases, errors)`:

- `cases`: lista rândurilor valide, ca dicționare, cu `expected_status` convertit la `int`;
- `errors`: lista de mesaje pentru rândurile invalide, de forma `"linia 4: expected_status 'OK' nu este un număr"` (numărul liniei din fișier, cu antetul pe linia 1);
- dacă antetul nu conține toate cele trei coloane, aruncă `ValueError` cu mesajul `"Antet incomplet, lipsesc: "` urmat de coloanele lipsă, sortate și separate prin virgulă.

```python
# Cod de pornire – Provocarea 4
import csv
from pathlib import Path

REQUIRED_COLUMNS = ("username", "password", "expected_status")

def load_csv_cases(path) -> tuple:
    # 1. Deschide cu newline="" și encoding="utf-8", folosește csv.DictReader
    # 2. Verifică reader.fieldnames față de REQUIRED_COLUMNS
    # 3. Pentru fiecare rând: încearcă int(...) pe expected_status; la ValueError adaugă un mesaj
    #    (reader.line_num este linia curentă din fișier)
    pass
```

```python
# Teste de verificare – Provocarea 4
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / "login_cases.csv"
    f.write_text("username,password,expected_status\n"
                 "admin_qa,Pass123!,200\n"
                 "blocked_user,Pass123!,403\n"
                 "typo_user,x,OK\n"
                 "ion.ștefan,Parolă1!, 401 \n", encoding="utf-8")
    cases, errors = load_csv_cases(f)
    assert [c["username"] for c in cases] == ["admin_qa", "blocked_user", "ion.ștefan"]
    assert cases[2]["expected_status"] == 401
    assert errors == ["linia 4: expected_status 'OK' nu este un număr"]

    g = Path(tmp) / "fara_status.csv"
    g.write_text("username,parola\nana,x\n", encoding="utf-8")
    try:
        load_csv_cases(g)
        raise AssertionError("trebuia să apară ValueError")
    except ValueError as e:
        assert str(e) == "Antet incomplet, lipsesc: expected_status, password"
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** `int(" 401 ")` funcționează (Python ignoră spațiile de la capete), deci rândul cu diacritice și spații este valid. `reader.fieldnames` este `None` doar pentru un fișier complet gol; tratează și acest caz.

#### 🕵️ Ochiul de Tester: un încărcător bun este primul test al suitei

Provocările 3 și 4 fac ceva ce merită reținut: validează **datele de test** înainte ca **aplicația** să fie testată. În CI, asta înseamnă că un fișier de date stricat produce **un singur** mesaj clar („`users.json: câmpuri lipsă -> #3: email`”), nu 50 de teste roșii care par un dezastru al aplicației. Este diferența dintre un raport care trimite echipa de dezvoltare după un bug inexistent și unul care spune exact ce de corectat, și cui.

## Capitolul 7: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Cu această sesiune încheiem **Modulul 1: Fundamente Python pentru QA**. Știi acum tipurile de bază (Sesiunea 1), colecțiile și controlul fluxului (Sesiunea 2) și modul de a împacheta logica în funcții robuste care citesc date din fișiere (Sesiunea 3). În Sesiunea 4 vom face pasul spre programarea orientată pe obiecte: vom grupa funcțiile și datele în **clase**, primul pas spre arhitectura Page Object Model folosită în testarea web.
:::


### 7.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| `def` și `return` | funcțiile returnează valori | o funcție care doar afișează (`None`) |
| Parametri numiți și `*` | apeluri auto-documentate | `create_order("c", True, False)` |
| Valori implicite | se evaluează **o singură dată** | `param=[]` partajat între teste |
| `*args`, `**kwargs` | tuplu / dicționar de argumente suplimentare | uitarea despachetării `**date` la apel |
| Scope (LEGB) | variabilele locale dispar după apel | funcții care modifică variabile globale |
| Type hints | contracte clare, verificate de IDE / mypy | a crede că Python le verifică la rulare |
| Traceback | se citește de jos în sus | a citi doar primul rând |
| `try/except/else/finally` | `finally` rulează mereu | `except:` gol, care prinde și `AssertionError` |
| `raise ... from err` | mesaj nou, cauză păstrată | a pierde excepția originală |
| Excepții personalizate | defect vs. mediu vs. date | un `ValueError` generic pentru orice |
| Retry | doar erori tranzitorii, cu limită | a reîncerca un `AssertionError` |
| `with open(...)` | fișierul se închide pe orice drum | `f = open()` fără `close()` |
| `encoding="utf-8"` | obligatoriu pentru texte | diacritice stricate pe Windows |
| JSON | `loads`/`dumps` (text), `load`/`dump` (fișier) | tuplurile revin ca liste |
| CSV | `DictReader`, `newline=""` | toate valorile sunt `str` |
| `pathlib.Path` | căi portabile, ancorate cu `__file__` | căi absolute „hardcodate” |

### 7.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 6 în compilatorul din browser, fără să te uiți la soluții.
2. **Un raport JSON de rulare**: folosește `build_execution_metrics` din Provocarea 2 și salvează rezultatul într-un fișier `run_report.json` (cu `indent=2`), apoi reîncarcă-l și verifică cu o aserțiune că este identic.
3. **Excepții în acțiune**: modifică `load_test_data` astfel încât să arunce un mesaj diferit pentru un fișier **gol** (0 octeți). Scrie testul pentru acest caz înainte să scrii codul.
4. **Un audit AI**: cere unui asistent AI o funcție de retry pentru cereri HTTP. Verifică: are limită? Reîncearcă și pe `AssertionError`? Păstrează cauza la ultima eroare?
5. **Pregătire pentru Sesiunea 4**: privește funcțiile din Provocările 3 și 4. Ambele primesc o cale, citesc un fișier și validează date. Cum le-ai grupa într-o singură „unealtă” cu o configurare comună (folderul de date, câmpurile obligatorii)? Răspunsul se numește **clasă**.

> 💡 Știai că? Codul complet al acestei sesiuni se află în arhiva `QA_Python_Sesiunea_3_Cod_Sursa.zip`. Funcțiile din provocări sunt în `src/qa_utils/data_loaders.py`, iar fișierele de date de test de exemplu (`users.json`, `login_cases.csv`) sunt în folderul `data/`, gata de folosit în sesiunile următoare.

## Capitolul Bonus: Trei Incidente cu Fișiere, Erori Ascunse și Căi Goale 🕰️

::: info 🧠 Perspectivă
Fiecare dintre poveștile de mai jos corespunde unei capcane din această sesiune. Un rover de pe Marte a fost cât pe ce să fie pierdut din cauza unor **fișiere** uitate. O pană de curent care a lăsat în întuneric zeci de milioane de oameni a fost agravată de o **eroare care nu a anunțat pe nimeni**. Iar un script de curățenie a șters fișierele utilizatorilor pentru că o **cale** era goală. În toate trei, codul „a funcționat” exact cum fusese scris.
:::


### B.1 Roverul Spirit și fișierele care nu mai încăpeau (ianuarie 2004)

Roverul **Spirit** al NASA a aterizat pe Marte pe 4 ianuarie 2004. Pe 21 ianuarie, în a 18-a zi marțiană a misiunii (*sol 18*), a încetat să mai trimită date utile. Calculatorul de bord intrase într-o buclă de reporniri: pornea, încerca să-și monteze sistemul de fișiere din memoria flash, nu reușea și repornea din nou.

Cauza, explicată ulterior de NASA, a fost acumularea unui număr foarte mare de **fișiere**: mii de fișiere rămase din cele șapte luni de zbor și din calibrarea instrumentelor, plus fișierele noi ale misiunii. Structura care descria sistemul de fișiere ajunsese să ceară mai multă memorie de lucru decât era disponibilă. Iar pentru că memoria flash păstrează datele și după repornire, problema se reproducea la fiecare pornire.

Echipa de la Jet Propulsion Laboratory a reușit să pornească roverul fără să monteze memoria flash, apoi a **șters mii de fișiere** inutile și a reformatat memoria. Spirit a revenit în funcțiune la începutul lui februarie și a lucrat apoi încă **șase ani**. Ulterior, software-ul de zbor a fost actualizat, iar procedurile au inclus curățarea regulată a fișierelor și folderelor goale.

![Foto 4 — Prima fotografie color a planetei Marte trimisă de roverul Spirit, în ianuarie 2004](/images/sessions/python-for-testing/photos/py_s3_spirit_first_photo.jpg)
<span class="image-caption">**Foto 4** — Prima fotografie color a planetei Marte trimisă de roverul Spirit, în ianuarie 2004, cu camera panoramică. La câteva zile după această imagine, prea multe fișiere uitate în memoria flash au blocat roverul într-o buclă de reporniri. Sursa: NASA/JPL/Cornell, Wikimedia Commons, domeniu public.</span>

Un framework de testare care salvează capturi de ecran, log-uri și rapoarte la fiecare rulare are exact aceeași problemă, la scară mică: discul agentului de CI se umple, iar rulările încep să pice „fără motiv”. Curățenia trebuie să facă parte din cod:

```python
import tempfile
from pathlib import Path

def keep_latest_reports(folder: Path, keep: int = 3) -> list[str]:
    """Păstrează doar cele mai noi `keep` rapoarte (numele conțin data ISO) și le șterge pe celelalte."""
    reports = sorted(folder.glob("report_*.html"))
    for old in reports[:-keep]:
        old.unlink()
    return [p.name for p in sorted(folder.glob("report_*.html"))]

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    for zi in range(1, 8):
        (folder / f"report_2026-03-0{zi}.html").write_text("<html></html>", encoding="utf-8")
    print(keep_latest_reports(folder))
# → ['report_2026-03-05.html', 'report_2026-03-06.html', 'report_2026-03-07.html']
```

**Lecția pentru tester:** fișierele generate de teste (capturi, log-uri, rapoarte) au nevoie de o politică de **retenție**, la fel ca datele din producție. Iar un test care verifică „ce se întâmplă când discul sau o cotă de fișiere se umple” este un caz de test legitim, rareori scris.

### B.2 Pana de curent din 2003 și alarma care a tăcut (august 2003)

Pe 14 august 2003, o pană de curent a lăsat fără electricitate aproximativ **55 de milioane** de oameni din nord-estul Statelor Unite și din provincia canadiană Ontario, unele zone până la câteva zile. Investigația comisiei americano-canadiene a arătat un lanț de cauze: linii de înaltă tensiune care au atins copaci netăiați, o rețea suprasolicitată și operatori care nu au reacționat la timp.

O verigă esențială a lanțului a fost **sistemul de alarmă** din camera de control a companiei FirstEnergy, din Ohio. O eroare software în procesorul de alarme al sistemului XA/21 (un defect de tip *race condition*, găsit ulterior la un audit de cod) a făcut ca acesta să se blocheze. Alarmele noi au încetat să mai apară pe ecrane, iar **nimeni nu a fost anunțat că alarmele nu mai funcționează**. Timp de peste o oră, operatorii au privit ecrane „liniștite”, crezând că situația e sub control, în timp ce liniile cădeau una după alta.

![Foto 5 — Imagine din satelit a luminilor din nord-estul Americii de Nord în noaptea dinaintea penei din 2003](/images/sessions/python-for-testing/photos/py_s3_blackout_before.jpg)
<span class="image-caption">**Foto 5** — Imagine din satelit a luminilor din nord-estul Americii de Nord în noaptea de 13 august 2003, înaintea penei de curent. Sursa: National Oceanic and Atmospheric Administration (NOAA) / Defense Meteorological Satellite Program, Wikimedia Commons, domeniu public.</span>

![Foto 6 — Aceeași regiune, în noaptea de 14 august 2003, în timpul penei de curent](/images/sessions/python-for-testing/photos/py_s3_blackout_after.jpg)
<span class="image-caption">**Foto 6** — Aceeași regiune, în noaptea de 14 august 2003, la ora 21:03, în timpul penei de curent. Zone întinse din jurul New York-ului, Detroit-ului, Clevelandului și Toronto-ului au rămas în întuneric. Sursa: National Oceanic and Atmospheric Administration (NOAA) / Defense Meteorological Satellite Program, Wikimedia Commons, domeniu public.</span>

Problema nu a fost doar defectul, ci faptul că a **eșuat în tăcere**. Exact ce face un `except: pass`. Antidotul se numește *heartbeat*: o componentă critică raportează periodic că este în viață, iar lipsa raportului este ea însăși o alarmă.

```python
def alarm_status(last_heartbeat_s: float, now_s: float, max_silence_s: float = 30) -> str:
    """Un sistem de alarmă care nu a mai raportat de prea mult timp este considerat CĂZUT."""
    tacere = now_s - last_heartbeat_s
    if tacere > max_silence_s:
        return f"ALERTĂ: procesorul de alarme nu a mai raportat de {tacere:.0f} s"
    return "OK"

print(alarm_status(last_heartbeat_s=1000, now_s=1012))    # → OK
print(alarm_status(last_heartbeat_s=1000, now_s=4600))    # → ALERTĂ: procesorul de alarme nu a mai raportat de 3600 s
```

**Lecția pentru tester:** „Errors should never pass silently” (Zen of Python, Sesiunea 1) nu este o figură de stil. Un monitor, un test sau o alarmă care nu mai raportează nimic nu înseamnă „totul e bine”. Testează și scenariul în care **componenta de monitorizare** cade: sistemul îți spune asta, sau doar tace?

### B.3 Steam pentru Linux și variabila goală (ianuarie 2015)

În ianuarie 2015, utilizatori ai clientului **Steam pentru Linux** au raportat că, după ce au mutat folderul aplicației și au repornit-o, Steam le-a **șters toate fișierele** la care avea acces utilizatorul: documente, poze, uneori chiar și discuri externe montate.

Cauza era o linie din scriptul de pornire `steam.sh`, folosită la resetarea aplicației: `rm -rf "$STEAMROOT/"*`, adică „șterge tot conținutul folderului Steam”. Variabila `STEAMROOT` se calcula pe baza locației scriptului. După mutarea folderului, calculul eșua, iar variabila rămânea **goală**. Comanda devenea `rm -rf "/"*`, adică „șterge tot ce se poate șterge, pornind de la rădăcina sistemului”. Ironic, chiar lângă acea linie, autorul scriptului lăsase comentariul `# Scary!` („Înfricoșător!”): riscul fusese observat, dar nu și tratat în cod. Valve a corectat scriptul prin verificări suplimentare ale variabilei.

```python
from pathlib import Path

def cleanup_target_naiv(root: str) -> str:
    return f"{root}/*"                       # ce primește comanda de ștergere

print(cleanup_target_naiv("/home/ana/.local/share/Steam"))   # → /home/ana/.local/share/Steam/*
print(cleanup_target_naiv(""))                                # → /*

def cleanup_target_sigur(root: str) -> Path:
    if not root or not root.strip():
        raise ValueError("Refuz ștergerea: variabila cu folderul aplicației este goală")
    path = Path(root)
    if path == Path(path.anchor):
        raise ValueError(f"Refuz ștergerea rădăcinii sistemului: {path}")
    return path

for valoare in ["/home/ana/.local/share/Steam", "", "/"]:
    try:
        print("OK:", cleanup_target_sigur(valoare).as_posix())
    except ValueError as e:
        print("ValueError:", e)
# → OK: /home/ana/.local/share/Steam
# → ValueError: Refuz ștergerea: variabila cu folderul aplicației este goală
# → ValueError: Refuz ștergerea rădăcinii sistemului: /
```

**Lecția pentru tester:** orice funcție care șterge, mută sau suprascrie fișiere trebuie să-și valideze intrarea cu `raise`, nu să presupună că „variabila sigur are o valoare”. Cazurile de test evidente, dar rareori scrise, sunt exact valorile-limită ale unei căi: **goală**, **rădăcina sistemului**, **folderul utilizatorului**, **o cale cu spații**. Iar scripturile de curățenie din pipeline-urile de CI (care șterg rapoarte, capturi, foldere temporare) sunt cod la fel de periculos ca acela din Steam.

::: tip 💡 Analogia QualiAdept: „Instrucțiunea dată femeii de serviciu”
Imaginează-ți că îi lași femeii de serviciu un bilet: „Aruncă tot ce e în camera ___”. Dacă uiți să scrii numele camerei, un om ar întreba. Un script nu întreabă: aruncă tot ce găsește, din toată casa. Validarea intrării (`if not root: raise ...`) este întrebarea pe care scriptul trebuie să o pună în locul omului.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte, nu singura. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși mesajele de eroare: într-un framework de testare, calitatea unui mesaj contează la fel de mult ca logica.
:::


### A.1 Soluția Provocării 1

```python
import json

class InvalidPayloadError(ValueError):
    """Payload-ul primit nu respectă contractul așteptat."""

REQUIRED_USER_FIELDS = ("user_id", "email", "role")

def parse_and_validate_user(raw_payload: str) -> dict:
    try:
        data = json.loads(raw_payload)
    except json.JSONDecodeError as err:
        raise InvalidPayloadError(f"JSON invalid: {err.msg} (linia {err.lineno})") from err
    if not isinstance(data, dict):
        raise InvalidPayloadError("Payload-ul trebuie să fie un obiect JSON")
    missing = sorted(f for f in REQUIRED_USER_FIELDS if f not in data)
    if missing:
        raise InvalidPayloadError("Câmpuri lipsă: " + ", ".join(missing))
    user_id = data["user_id"]
    if not isinstance(user_id, int) or isinstance(user_id, bool):
        raise InvalidPayloadError("user_id trebuie să fie un număr întreg")
    return {"user_id": user_id, "email": str(data["email"]).strip().lower(), "role": data["role"]}

print(parse_and_validate_user('{"user_id": 1, "email": "A@B.RO", "role": "qa"}'))
# → {'user_id': 1, 'email': 'a@b.ro', 'role': 'qa'}
```

### A.2 Soluția Provocării 2

```python
def build_execution_metrics(*test_results: dict) -> dict:
    passed = failed = 0
    for result in test_results:
        status = result.get("status")
        if status == "passed":
            passed += 1
        elif status == "failed":
            failed += 1
        else:
            raise ValueError(f"Status necunoscut {status!r} pentru testul {result.get('name')!r}")
    total = len(test_results)
    average = round(sum(r["duration_ms"] for r in test_results) / total, 1) if total else 0.0
    return {"total_tests": total, "passed_tests": passed, "failed_tests": failed, "average_duration_ms": average}

print(build_execution_metrics({"name": "t", "status": "passed", "duration_ms": 10}))
# → {'total_tests': 1, 'passed_tests': 1, 'failed_tests': 0, 'average_duration_ms': 10.0}
```

### A.3 Soluția Provocării 3

```python
import json
from pathlib import Path

class InvalidTestDataError(Exception):
    """Fișierul de date de test lipsește sau nu respectă formatul așteptat."""

def load_test_data(path, required_fields: tuple) -> list:
    path = Path(path)
    if not path.exists():
        raise InvalidTestDataError(f"{path.name}: fișierul nu există")
    try:
        records = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as err:
        raise InvalidTestDataError(f"{path.name}: JSON invalid la linia {err.lineno}") from err
    if not isinstance(records, list):
        raise InvalidTestDataError(f"{path.name}: se aștepta o listă de înregistrări")
    problems = []
    for index, record in enumerate(records, start=1):
        missing = sorted(f for f in required_fields if f not in record)
        if missing:
            problems.append(f"#{index}: " + ", ".join(missing))
    if problems:
        raise InvalidTestDataError(f"{path.name}: câmpuri lipsă -> " + "; ".join(problems))
    return records
```

### A.4 Soluția Provocării 4

```python
import csv
from pathlib import Path

REQUIRED_COLUMNS = ("username", "password", "expected_status")

def load_csv_cases(path) -> tuple:
    cases, errors = [], []
    with open(Path(path), newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        missing = sorted(set(REQUIRED_COLUMNS) - set(reader.fieldnames or []))
        if missing:
            raise ValueError("Antet incomplet, lipsesc: " + ", ".join(missing))
        for row in reader:
            raw = row["expected_status"]
            try:
                status = int(raw)
            except (TypeError, ValueError):
                errors.append(f"linia {reader.line_num}: expected_status {raw!r} nu este un număr")
                continue
            cases.append({**row, "expected_status": status})
    return cases, errors
```

> 💡 Știai că? În proiectul din arhiva cu codul sursă, aceste funcții stau în `src/qa_utils/data_loaders.py`, alături de funcțiile din Sesiunea 2 (`collections_checks.py`). Din Sesiunea 5 le vom testa cu pytest, iar în Sesiunea 6 le vom folosi ca să încărcăm datele pentru testele parametrizate.

---

<script setup>
const challenge1Initial = `import json

def parse_and_validate_user(raw_payload: str) -> dict:
    # TODO: 1. Parsează șirul raw_payload folosind json.loads()
    #       Dacă JSON-ul este invalid (aruncă json.JSONDecodeError),
    #       returnează dicționarul: {"valid": False, "error": "Invalid JSON format"}
    #
    # TODO: 2. Verifică prezența cheilor obligatorii: "user_id", "email" și "role"
    #       Dacă oricare dintre ele lipsește,
    #       returnează: {"valid": False, "error": "Missing mandatory keys"}
    #
    # TODO: 3. Dacă totul este valid, returnează:
    #       {"valid": True, "user_id": user_id, "email": email, "role": role}
    pass

# Rulare demonstrativă:
sample_good = '{"user_id": 404, "email": "tester@qa.ro", "role": "admin"}'
print("Rezultat payload valid:", parse_and_validate_user(sample_good))
`

const challenge1TestCases = [
  {
    name: "Validare cu succes a unui payload corect",
    call: `parse_and_validate_user('{"user_id": 101, "email": "ana@test.ro", "role": "tester"}')`,
    expected: {
      "valid": true,
      "user_id": 101,
      "email": "ana@test.ro",
      "role": "tester"
    }
  },
  {
    name: "Capturare format JSON invalid (syntax error)",
    call: `parse_and_validate_user('{"user_id": 102, "email": invalid_no_quotes}')`,
    expected: {
      "valid": false,
      "error": "Invalid JSON format"
    }
  },
  {
    name: "Detectare cheie obligatorie lipsă ('role')",
    call: `parse_and_validate_user('{"user_id": 103, "email": "george@qa.com"}')`,
    expected: {
      "valid": false,
      "error": "Missing mandatory keys"
    }
  },
  {
    name: "Payload gol sau corupt",
    call: `parse_and_validate_user('')`,
    expected: {
      "valid": false,
      "error": "Invalid JSON format"
    }
  }
]

const challenge1Solution = `import json

def parse_and_validate_user(raw_payload: str) -> dict:
    try:
        data = json.loads(raw_payload)
    except (json.JSONDecodeError, TypeError):
        return {"valid": False, "error": "Invalid JSON format"}
        
    required_keys = {"user_id", "email", "role"}
    if not required_keys.issubset(data.keys()):
        return {"valid": False, "error": "Missing mandatory keys"}
        
    return {
        "valid": True,
        "user_id": data["user_id"],
        "email": data["email"],
        "role": data["role"]
    }
`

const challenge2Initial = `def build_execution_metrics(*test_results: dict) -> dict:
    # TODO: Primește un număr variabil de dicționare cu rezultate de teste (*args).
    # Fiecare dicționar are structura: {"test_name": str, "passed": bool, "duration_ms": float}
    #
    # Calculează și returnează un dicționar cu:
    # - "total_tests": numărul total de teste procesate (int)
    # - "passed_tests": numărul de teste unde passed == True (int)
    # - "failed_tests": numărul de teste unde passed == False (int)
    # - "average_duration_ms": durata medie a testelor rotunjită la 2 zecimale (float)
    #
    # Dacă nu este transmis niciun test (*test_results este gol), returnează:
    # {"total_tests": 0, "passed_tests": 0, "failed_tests": 0, "average_duration_ms": 0.0}
    pass

# Rulare demonstrativă:
t1 = {"test_name": "test_login", "passed": True, "duration_ms": 120.5}
t2 = {"test_name": "test_checkout", "passed": False, "duration_ms": 340.0}
print("Metrice calculate:", build_execution_metrics(t1, t2))
`

const challenge2TestCases = [
  {
    name: "Calcul metrice pentru o suită mixtă de teste",
    call: `build_execution_metrics(
      {"test_name": "t1", "passed": True, "duration_ms": 100.0},
      {"test_name": "t2", "passed": True, "duration_ms": 200.0},
      {"test_name": "t3", "passed": False, "duration_ms": 300.0}
    )`,
    expected: {
      "total_tests": 3,
      "passed_tests": 2,
      "failed_tests": 1,
      "average_duration_ms": 200.0
    }
  },
  {
    name: "Gestionare caz limită cu listă goală de argumente",
    call: `build_execution_metrics()`,
    expected: {
      "total_tests": 0,
      "passed_tests": 0,
      "failed_tests": 0,
      "average_duration_ms": 0.0
    }
  },
  {
    name: "Toate testele trecute cu durate precise",
    call: `build_execution_metrics(
      {"test_name": "smoke_1", "passed": True, "duration_ms": 45.25},
      {"test_name": "smoke_2", "passed": True, "duration_ms": 54.75}
    )`,
    expected: {
      "total_tests": 2,
      "passed_tests": 2,
      "failed_tests": 0,
      "average_duration_ms": 50.0
    }
  }
]

const challenge2Solution = `def build_execution_metrics(*test_results: dict) -> dict:
    total = len(test_results)
    if total == 0:
        return {
            "total_tests": 0,
            "passed_tests": 0,
            "failed_tests": 0,
            "average_duration_ms": 0.0
        }
        
    passed = sum(1 for t in test_results if t.get("passed") is True)
    failed = total - passed
    total_duration = sum(t.get("duration_ms", 0.0) for t in test_results)
    avg_duration = round(total_duration / total, 2)
    
    return {
        "total_tests": total,
        "passed_tests": passed,
        "failed_tests": failed,
        "average_duration_ms": avg_duration
    }
`

const quick1Initial = `def build_api_url(base_url: str, **params) -> str:
    # TODO: Construiește URL-ul cu query params sortați alfabetic după cheie
    pass

print(build_api_url("https://api.test/orders", status="paid", limit=10))
`
const quick1TestCases = [
  {
    "name": "URL cu 2 parametri sortați",
    "call": "build_api_url('https://api.test/orders', status='paid', limit=10)",
    "expected": "https://api.test/orders?limit=10&status=paid"
  },
  {
    "name": "URL fără parametri",
    "call": "build_api_url('https://api.test/health')",
    "expected": "https://api.test/health"
  }
]
const quick1Solution = `def build_api_url(base_url: str, **params) -> str:
    if not params:
        return base_url
    query = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return f"{base_url}?{query}"
`

const quick2Initial = `def safe_parse_status(raw_status) -> int:
    # TODO: Convertește la int și returnează -1 în caz de ValueError sau TypeError
    pass

print(safe_parse_status("201"), safe_parse_status("TIMEOUT"))
`
const quick2TestCases = [
  {
    "name": "Cod numeric string valid",
    "call": "safe_parse_status('201')",
    "expected": 201
  },
  {
    "name": "Text corupt returnează -1",
    "call": "safe_parse_status('TIMEOUT')",
    "expected": -1
  },
  {
    "name": "None returnează -1",
    "call": "safe_parse_status(None)",
    "expected": -1
  }
]
const quick2Solution = `def safe_parse_status(raw_status) -> int:
    try:
        return int(raw_status)
    except (ValueError, TypeError):
        return -1
`

const quick3Initial = `import json

def find_missing_keys(json_str: str, required_keys: list) -> list:
    # TODO: Parsează JSON-ul și returnează cheile lipsă, sortate alfabetic
    pass

print(find_missing_keys('{"id": 1}', ["id", "email", "token"]))
`
const quick3TestCases = [
  {
    "name": "2 câmpuri lipsă",
    "call": "find_missing_keys('{\"id\": 1}', ['id', 'email', 'token'])",
    "expected": [
      "email",
      "token"
    ]
  },
  {
    "name": "Contract complet respectat",
    "call": "find_missing_keys('{\"id\": 1, \"email\": \"a@b.ro\"}', ['id', 'email'])",
    "expected": []
  }
]
const quick3Solution = `import json

def find_missing_keys(json_str: str, required_keys: list) -> list:
    data = json.loads(json_str)
    return sorted([k for k in required_keys if k not in data])
`
</script>

## Capitolul 6: 💻 Provocări Interactive în Compilator

Testează și aprofundează lucrul cu funcții, tratarea erorilor și datele structurate direct în compilatorul integrat din browser.

### Provocarea 1: Parsarea Defensivă și Validarea Datelor de Test JSON
**Scenariu:** Un modul de import primește răspunsuri brute de tip JSON de la un serviciu extern. Ai nevoie de o funcție defensivă care să parseze payload-ul și să verifice integritatea datelor înainte de rularea aserțiunilor.  
**Cerință:** Implementează funcția `parse_and_validate_user(raw_payload)` conform instrucțiunilor din comentarii, gestionând excepțiile `json.JSONDecodeError` și verificând cheile esențiale (`user_id`, `email`, `role`).

<PythonCompiler
  challenge-id="py-s3-c1"
  title="Provocarea 1: Parsarea Defensivă și Validarea Datelor JSON"
  description="Tratează excepțiile de decodare JSON și validează schema de date pentru a preveni erorile de tip KeyError."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Folosește try: data = json.loads(raw_payload) except json.JSONDecodeError: return {'valid': False, 'error': 'Invalid JSON format'}. Apoi verifică {'user_id', 'email', 'role'}.issubset(data.keys())."
/>

---

### Provocarea 2: Generator Dinamic de Metrice de Execuție cu `*args`
**Scenariu:** După fiecare rulare a unei suite de teste automate, rezultatele individuale ale cazurilor de test sunt colectate pentru raportul de sumar către echipă.  
**Cerință:** Implementează funcția `build_execution_metrics(*test_results)` care primește un număr variabil de dicționare de rezultate și generează statisticile agregate (`total_tests`, `passed_tests`, `failed_tests`, `average_duration_ms`).

<PythonCompiler
  challenge-id="py-s3-c2"
  title="Provocarea 2: Generator Dinamic de Metrice de Execuție (*args)"
  description="Construiește o funcție flexibilă cu *args pentru agregarea rezultatelor și calculul indicatorilor de performanță."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Verifică if not test_results pentru cazul fără argumente. Altfel calculează numărul de teste trecute/eșuate și durata medie cu sum() și len()."
/>
