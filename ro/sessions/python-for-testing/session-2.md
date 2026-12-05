# Sesiunea 2: Structuri de Date & Controlul Fluxului în Python

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-2-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- stăpânești cele patru structuri de date esențiale din Python (`list`, `tuple`, `dict`, `set`) și să știi exact când o folosești pe fiecare în arhitectura testelor automate;
- parsezi, interoghezi și manipulezi structuri JSON imbricate returnate de API-uri fără să produci erori la rulare (`KeyError`, `IndexError`);
- înțelegi diferența dintre o **copie** și un **alias** al unei colecții și să eviți bug-urile de „date de test poluate” între teste;
- folosești tuplurile ca date de test imuabile (baza lui `@pytest.mark.parametrize`) și seturile pentru verificări de unicitate și pentru aserțiuni prin diferență de mulțimi;
- scrii logică de decizie clară cu `if` / `elif` / `else`, operatori logici, `in`, `any()`, `all()` și `match`;
- parcurgi date cu `for` și `while`, cu `enumerate()`, `zip()`, `break`, `continue` și bucle de „polling” cu limită de timp;
- înlocuiești buclele stufoase cu list, dict și set comprehensions și folosești `Counter` și `defaultdict` pentru detectarea anomaliilor;
- recunoști capcanele din codul generat de AI când lucrează cu colecții;
- rezolvi patru provocări practice direct în compilatorul Python din browser.
:::

> 💡 Știai că? Toate exemplele de cod din această sesiune au fost rulate și verificate înainte de a fi incluse în curs. Rezultatele din comentariile `# → ...` sunt exact cele afișate de Python 3.11 și versiunile mai noi. Codul complet, gata de copiat, se află în pagina „Cod” a sesiunii și în arhiva cu codul sursă.

---

## Capitolul 1: Cele 4 Structuri de Date Fundamentale în QA Automation 🗄️

::: info 🧠 Perspectivă
În testarea manuală lucrezi cu tabele în Excel și cu răspunsuri JSON în Postman. În testarea automată, exact aceleași date devin **structuri în memoria scriptului Python**: liste cu rezultatele unei căutări, dicționare care descriu profilul unui utilizator, tupluri cu parametri de configurare și seturi cu permisiuni unice. În Sesiunea 1 am învățat tipurile „atomice” (`str`, `int`, `float`, `bool`). Acum le grupăm. Alegerea corectă a colecției îți dă viteză, cod curat și, mai ales, aserțiuni care nu devin instabile. Dacă ai parcurs Masterclass QA Manual, recunoști imediat „matricea de date de test” din Sesiunea 5 (EP și BVA): o listă de tupluri este exact acea matrice, scrisă în Python.
:::


```python
# O privire rapidă: cum trăiesc cele 4 colecții în testele automate
medii_testare = ["staging", "uat", "production"]                   # list: ordonată și modificabilă
coordonate_bd = ("db.test.local", 5432)                            # tuple: ordonat și imuabil
payload_utilizator = {"id": 42, "role": "admin", "activ": True}    # dict: cheie → valoare (JSON)
permisiuni = {"read:reports", "write:tests", "run:ci"}             # set: elemente unice

for nume, colectie in [("list", medii_testare), ("tuple", coordonate_bd),
                       ("dict", payload_utilizator), ("set", permisiuni)]:
    print(f"{nume:<6} {type(colectie).__name__:<6} {len(colectie)} elemente")
# → list   list   3 elemente
# → tuple  tuple  2 elemente
# → dict   dict   3 elemente
# → set    set    3 elemente
```

![Fig. 1 — Cele patru colecții din Python, pe scurt](/images/sessions/python-for-testing/py_s2/fig01_four_collections.png)
<span class="image-caption">**Fig. 1** — Cele patru colecții din Python, pe scurt:</span>

- **`list` `[ ]`**: păstrează ordinea, se poate modifica, acceptă duplicate. Gândește-te la rândurile unui tabel din pagină.
- **`tuple` `( )`**: păstrează ordinea, dar **nu** se mai poate modifica după creare. Ideal pentru un caz de test (date de intrare + rezultat așteptat).
- **`dict` `{cheie: valoare}`**: caută după cheie, nu după poziție. Este „forma Python” a unui obiect JSON.
- **`set` `{ }`**: păstrează doar elemente unice și răspunde instantaneu la întrebarea „există acest element?”. Nu are ordine.
- **Regula de buzunar**: dacă întrebarea ta este „al câtelea?”, alegi o secvență (listă sau tuplu); dacă este „care este valoarea pentru X?”, alegi un dicționar; dacă este „există X?” sau „ce lipsește?”, alegi un set.

### 1.1 Listele (`list`): secvențe ordonate și modificabile

O listă păstrează ordinea în care au fost adăugate elementele și poate fi modificată oricând. În QA Automation, listele reprezintă rândurile unui tabel HTML, ID-urile de procesat pe rând sau testele descoperite dinamic de framework.

```python
# Declararea unei liste de teste smoke
teste_smoke = ["test_login", "test_checkout", "test_logout"]

# 1. Adăugarea unui test nou la suită
teste_smoke.append("test_resetare_parola")

# 2. Accesarea elementelor: indexare de la zero și indexare negativă
print(teste_smoke[0])     # → test_login
print(teste_smoke[-1])    # → test_resetare_parola

# 3. Slicing: aceeași sintaxă ca la string-uri (Sesiunea 1)
print(teste_smoke[0:2])   # → ['test_login', 'test_checkout']

# 4. Ștergerea elementelor
teste_smoke.remove("test_logout")       # după valoare
ultimul = teste_smoke.pop()             # scoate și returnează ultimul element
print(ultimul)            # → test_resetare_parola

# 5. Sortarea pe loc (modifică lista originală)
teste_smoke.sort()
print(teste_smoke)        # → ['test_checkout', 'test_login']
```

Câteva operații pe care le vei folosi zilnic:

| Operație | Exemplu | Ce face |
|---|---|---|
| `append(x)` | `rezultate.append("PASS")` | adaugă un element la final |
| `extend(alta)` | `toate.extend(noi)` | adaugă toate elementele altei liste |
| `insert(i, x)` | `pasi.insert(0, "login")` | inserează pe poziția `i` |
| `remove(x)` | `teste.remove("t1")` | șterge prima apariție a valorii (`ValueError` dacă nu există) |
| `pop()` / `pop(i)` | `ultim = coada.pop()` | scoate și returnează un element |
| `index(x)` | `coloane.index("Status")` | poziția primei apariții |
| `count(x)` | `statusuri.count(500)` | de câte ori apare valoarea |
| `sort()` / `sorted(l)` | `sorted(preturi)` | sortează pe loc / returnează o listă nouă |
| `x in lista` | `"Admin" in roluri` | verifică apartenența (parcurge lista) |

::: tip 💡 Analogia QualiAdept: „Lista de cumpărături de pe frigider”
O listă de cumpărături are o ordine (scrii produsele cum îți vin în minte), poți tăia oricând un produs, poți adăuga altul la final și nimic nu te oprește să scrii „Lapte” de două ori. Exact așa se comportă `list`. Iar când vrei să știi „al treilea produs”, numeri de la începutul foii, adică după **poziție**.
:::


#### 🕵️ Ochiul de Tester: indexarea negativă pentru elemente dinamice

Când testezi un tabel cu paginare sau cu „infinite scrolling”, de multe ori trebuie să verifici **ultimul** rând adăugat. În loc de `randuri[len(randuri) - 1]`, scrie `randuri[-1]`. E mai scurt, mai lizibil și nu te lasă să greșești cu un `-1` uitat. Atenție însă: pe o listă **goală**, `randuri[-1]` aruncă `IndexError`. Un test robust verifică întâi că lista nu e goală (`assert randuri, "Tabelul nu are niciun rând"`), ca mesajul de eroare să spună ce s-a întâmplat de fapt.

### 1.2 Sortarea cu `key`: cum ordonezi date reale

![Foto 1 — O mașină de sortat cartele perforate IBM 82, expusă la Computer History Museum](/images/sessions/python-for-testing/photos/py_s2_card_sorter.jpg)
<span class="image-caption">**Foto 1** — O mașină de sortat cartele perforate IBM 82, expusă la Computer History Museum. Înainte de calculatoarele moderne, „sortarea după o coloană” era o operație mecanică: cartelele treceau prin mașină și cădeau în compartimentul corespunzător cifrei perforate în coloana aleasă. Parametrul `key=` din Python face același lucru, dar pentru orice criteriu și în câteva microsecunde. Sursa: leighklotz, Wikimedia Commons, licență CC BY 2.0.</span>

Datele din API-uri rareori sunt simple numere. De obicei sortezi **dicționare** după un câmp. Parametrul `key` primește o funcție care spune după ce criteriu se face comparația.

```python
comenzi = [
    {"id": "ORD-3", "total": 120.5, "creata": "2026-03-02"},
    {"id": "ORD-1", "total": 980.0, "creata": "2026-03-01"},
    {"id": "ORD-2", "total": 45.9,  "creata": "2026-03-03"},
]

# sorted() returnează o listă NOUĂ; originalul rămâne neschimbat
dupa_total = sorted(comenzi, key=lambda c: c["total"], reverse=True)
print([c["id"] for c in dupa_total])          # → ['ORD-1', 'ORD-3', 'ORD-2']

# Datele în format ISO (AAAA-LL-ZZ) se sortează corect și ca text
dupa_data = sorted(comenzi, key=lambda c: c["creata"])
print([c["id"] for c in dupa_data])           # → ['ORD-1', 'ORD-3', 'ORD-2']

# Verificarea că UI-ul afișează comenzile sortate descrescător după total
totaluri_din_ui = [980.0, 120.5, 45.9]
assert totaluri_din_ui == sorted(totaluri_din_ui, reverse=True)
print("Sortarea din UI este corectă")         # → Sortarea din UI este corectă
```

Expresia `lambda c: c["total"]` este o funcție mică, fără nume, care primește o comandă și îi returnează totalul. Funcțiile adevărate le studiem în Sesiunea 3; deocamdată reține tiparul `key=lambda element: criteriu`.

> 💡 Știai că? Sortarea din Python este **stabilă**: elementele egale după criteriu își păstrează ordinea inițială. De aceea poți sorta „în două trepte”: întâi după criteriul secundar, apoi după cel principal. Algoritmul folosit se numește **TimSort** și a fost scris în 2002 de Tim Peters, același autor al textului „The Zen of Python” din Sesiunea 1. Vom vedea în Capitolul Bonus că și el a avut un bug ascuns timp de peste un deceniu.

![Foto 2 — Tim Peters la conferința PyCon 2005, Washington DC](/images/sessions/python-for-testing/photos/py_s2_tim_peters.jpg)
<span class="image-caption">**Foto 2** — Tim Peters la conferința PyCon 2005, Washington DC. Unul dintre cei mai vechi contribuitori la Python, autorul algoritmului TimSort (folosit de `sorted()` și `list.sort()`) și al textului „The Zen of Python” (`import this`). Sursa: Jhylton610, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 1.3 Nume, alias și copie: capcana listelor partajate

În Sesiunea 1 am învățat că o variabilă este o **etichetă** lipită pe un obiect. La tipurile imuabile (`str`, `int`) asta rareori contează. La liste și dicționare, care se pot modifica, contează enorm.

```python
date_baza = ["admin", "editor"]
date_test = date_baza           # NU e o copie: e a doua etichetă pe aceeași listă
date_test.append("guest")
print(date_baza)                # → ['admin', 'editor', 'guest']
print(date_test is date_baza)   # → True

# Copie superficială (shallow): o listă nouă cu aceleași elemente
copie = date_baza.copy()        # echivalent: list(date_baza) sau date_baza[:]
copie.append("auditor")
print(date_baza)                # → ['admin', 'editor', 'guest']
print(copie)                    # → ['admin', 'editor', 'guest', 'auditor']
```

O copie superficială nu este însă suficientă pentru date **imbricate**, cum sunt payload-urile JSON. Lista nouă conține tot aceleași dicționare interioare:

```python
import copy

sablon = {"user": "ana", "roluri": ["tester"]}
superficiala = sablon.copy()
profunda = copy.deepcopy(sablon)

superficiala["roluri"].append("admin")    # modifică lista INTERIOARĂ comună
print(sablon["roluri"])                   # → ['tester', 'admin']
print(profunda["roluri"])                 # → ['tester']
```

![Fig. 2 — Alias, copie superficială și copie profundă](/images/sessions/python-for-testing/py_s2/fig02_alias_copy.png)
<span class="image-caption">**Fig. 2** — Alias, copie superficială și copie profundă:</span>

- **Alias (`b = a`)**: două nume, un singur obiect. Orice modificare se vede prin ambele nume.
- **Copie superficială (`a.copy()`)**: un container nou, dar elementele interioare sunt **aceleași** obiecte. Suficientă pentru o listă de numere sau de texte.
- **Copie profundă (`copy.deepcopy(a)`)**: copiază recursiv tot. Necesară pentru șabloane de payload JSON cu liste și dicționare în interior.
- **Pentru tester**: un șablon de date de test modificat „din greșeală” de un test face ca testul următor să pice fără motiv aparent. E una dintre cele mai frecvente cauze ale testelor care trec singure, dar pică în suită.

#### 🕵️ Ochiul de Tester: `[[]] * 3` nu creează trei liste

Un AI sau un coleg grăbit scrie uneori `rezultate = [[]] * 3` ca să obțină „trei liste goale”, câte una pentru fiecare mediu. De fapt obține **o singură** listă, referită de trei ori:

```python
gresit = [[]] * 3
gresit[0].append("FAIL")
print(gresit)                   # → [['FAIL'], ['FAIL'], ['FAIL']]

corect = [[] for _ in range(3)]
corect[0].append("FAIL")
print(corect)                   # → [['FAIL'], [], []]
```

Dacă vezi într-un code review o înmulțire de liste care conțin liste sau dicționare, oprește-te și verifică.

### 1.4 Tuplurile (`tuple`): contracte imuabile

Un tuplu este o colecție ordonată care **nu mai poate fi modificată** după creare: nu poți adăuga, șterge sau înlocui elemente. Pare o limitare, dar pentru un inginer de automatizare este o garanție.

- **Design defensiv**: o funcție utilitară nu poate altera din greșeală coordonatele de conexiune sau URL-urile de bază.
- **Parametrizare în pytest**: tuplurile sunt structura standard pentru „date de intrare + rezultat așteptat” în `@pytest.mark.parametrize` (Sesiunea 6).
- **Chei compuse**: pentru că sunt imuabile (și deci *hashable*), tuplurile pot fi chei de dicționar sau elemente de set. Listele nu pot.

```python
# Coordonate fixe de server (host, port)
SERVER_STAGING = ("10.0.4.15", 8080)

# Despachetarea (unpacking) unui tuplu în variabile
host, port = SERVER_STAGING
print(f"Ne conectăm la {host} pe portul {port}...")   # → Ne conectăm la 10.0.4.15 pe portul 8080...

# Date de test pentru un login: (email, parolă, status HTTP așteptat)
scenarii_login = [
    ("utilizator_valid@qa.com", "Parola123!", 200),
    ("utilizator_blocat@qa.com", "Parola123!", 403),
    ("utilizator_invalid@qa.com", "Gresita", 401),
]
for email, parola, status_asteptat in scenarii_login:
    print(f"Testăm {email:<28} -> ne așteptăm la HTTP {status_asteptat}")
# → Testăm utilizator_valid@qa.com      -> ne așteptăm la HTTP 200
# → Testăm utilizator_blocat@qa.com     -> ne așteptăm la HTTP 403
# → Testăm utilizator_invalid@qa.com    -> ne așteptăm la HTTP 401

# Încercarea de a modifica un tuplu
try:
    SERVER_STAGING[1] = 9090
except TypeError as e:
    print("TypeError -", e)   # → TypeError - 'tuple' object does not support item assignment
```

Despachetarea are și o formă „cu stea”, foarte utilă când primești rânduri cu număr variabil de coloane:

```python
rand_log = ("2026-03-14", "ERROR", "/api/v1/orders", "timeout", "retry=3")
data, nivel, *detalii = rand_log
print(nivel, detalii)     # → ERROR ['/api/v1/orders', 'timeout', 'retry=3']

# Un tuplu cu un singur element are nevoie de virgulă!
un_singur = ("smoke",)
nu_e_tuplu = ("smoke")
print(type(un_singur).__name__, type(nu_e_tuplu).__name__)   # → tuple str
```

::: tip 💡 Analogia QualiAdept: „Biletul de avion tipărit”
Pe biletul de avion sunt numele tău, locul și poarta de îmbarcare. Odată emis, nu mai poți modifica nimic cu pixul: dacă vrei alt loc, primești **alt bilet**. Un tuplu e la fel. Și tocmai pentru că nu se schimbă, controlul de securitate (dicționarul sau setul) îl poate verifica instantaneu.
:::


![Foto 3 — Un bilet de îmbarcare Western Airlines din 1972](/images/sessions/python-for-testing/photos/py_s2_boarding_pass.jpg)
<span class="image-caption">**Foto 3** — Un bilet de îmbarcare Western Airlines din 22 august 1972, pentru zborul 724 de la Anchorage la Seattle, locul 12F. Zborul, data și locul formează un „tuplu” tipărit: nu se mai pot modifica după emitere. Sursa: Western Airlines, Wikimedia Commons, domeniu public.</span>

### 1.5 Dicționarele (`dict`): inima datelor de API

Dicționarul este regele necontestat al testării de backend. Orice endpoint REST trimite și primește JSON, iar `json.loads()` transformă un obiect JSON direct într-un dicționar Python. Vom vedea modulul `json` în detaliu în Sesiunea 3; aici lucrăm direct cu dicționarul rezultat.

```python
# Răspunsul unui API, reprezentat ca dicționar Python
raspuns_api = {
    "status": "success",
    "data": {
        "user_id": 9921,
        "username": "qa_master",
        "email": "master@qualiadept.ro",
        "roluri": ["tester", "admin"],
    },
    "meta": {"durata_cerere_ms": 48.2},
}

# 1. Accesarea valorilor imbricate
print(raspuns_api["data"]["user_id"])          # → 9921
print(raspuns_api["data"]["roluri"][0])        # → tester

# 2. Acces defensiv cu .get(): valoare implicită în loc de KeyError
print(raspuns_api["data"].get("avatar_url", "https://default.avatar/png"))  # → https://default.avatar/png
print(raspuns_api.get("cheie_inexistenta"))    # → None

# 3. Parcurgerea cheilor și a valorilor
for cheie, valoare in raspuns_api["data"].items():
    print(f"{cheie:<9} = {valoare}")
# → user_id   = 9921
# → username  = qa_master
# → email     = master@qualiadept.ro
# → roluri    = ['tester', 'admin']
```

![Fig. 3 — Un răspuns JSON văzut ca arbore de dicționare și liste](/images/sessions/python-for-testing/py_s2/fig03_json_tree.png)
<span class="image-caption">**Fig. 3** — Un răspuns JSON văzut ca arbore de dicționare și liste:</span>

- **Fiecare `{ }` din JSON** devine un `dict`; fiecare `[ ]` devine o `list`.
- **Drumul până la o valoare** este o succesiune de chei și indici: `raspuns["data"]["roluri"][0]`.
- **Fiecare pas poate eșua**: o cheie lipsă aruncă `KeyError`, un index prea mare aruncă `IndexError`, iar un `None` neașteptat aruncă `TypeError`.
- **Pentru tester**: la un JSON adânc, verifică pe rând structura (cheile există, tipurile sunt corecte), apoi valorile. Altfel testul cade cu o eroare tehnică în loc să raporteze un defect de business.

#### ⚠️ Capcana `KeyError` în suitele automate

În testarea manuală, dacă un câmp lipsește din JSON îl observi cu ochiul liber. În Python, dacă scrii `raspuns["user"]["token"]` iar `"token"` lipsește, programul aruncă imediat `KeyError` și testul se oprește **înainte** ca aserțiunile tale să explice ce defect de business a apărut.

```python
raspuns = {"user": {"id": 7, "name": "Ana"}}     # câmpul "token" lipsește

try:
    token = raspuns["user"]["token"]
except KeyError as e:
    print("KeyError:", e)          # → KeyError: 'token'

# Varianta defensivă, cu un mesaj care spune exact ce lipsește
user = raspuns.get("user", {})
lipsa = [camp for camp in ("id", "name", "token") if camp not in user]
print("Câmpuri lipsă:", lipsa)     # → Câmpuri lipsă: ['token']
```

Regula practică: folosește `[cheie]` pentru câmpurile **obligatorii** (vrei să afli imediat dacă lipsesc, dar printr-o aserțiune cu mesaj clar) și `.get(cheie, implicit)` pentru câmpurile **opționale**.

### 1.6 Construirea și actualizarea dicționarelor

Un dicționar se poate construi treptat sau dintr-un șablon. În testele de API, asta înseamnă de obicei: pornești de la un payload valid și modifici câte un câmp pentru fiecare scenariu negativ.

```python
payload_valid = {"title": "Clean Code", "author": "R. Martin", "available": True}

# Operatorul | (Python 3.9+) combină dicționare și returnează unul NOU
payload_fara_titlu = payload_valid | {"title": ""}
print(payload_fara_titlu["title"] == "", payload_valid["title"])   # → True Clean Code

# update() modifică dicționarul pe loc
config = {"base_url": "https://staging.qualiadept.eu", "timeout": 5}
config.update({"timeout": 10, "retries": 3})
print(config)    # → {'base_url': 'https://staging.qualiadept.eu', 'timeout': 10, 'retries': 3}

# setdefault(): creează cheia doar dacă nu există, apoi o returnează
erori_pe_pagina = {}
erori_pe_pagina.setdefault("/login", []).append("buton dezactivat")
erori_pe_pagina.setdefault("/login", []).append("mesaj lipsă")
print(erori_pe_pagina)   # → {'/login': ['buton dezactivat', 'mesaj lipsă']}

# Ordinea cheilor se păstrează (Python 3.7+), dar egalitatea NU ține cont de ordine
print({"a": 1, "b": 2} == {"b": 2, "a": 1})   # → True
```

> 💡 Știai că? Începând cu Python 3.7, dicționarele păstrează garantat ordinea de inserare a cheilor. Totuși, două dicționare cu aceleași perechi cheie–valoare sunt **egale** indiferent de ordine. Pentru un test asta e o veste bună: compari un răspuns JSON cu valoarea așteptată fără să te intereseze ordinea câmpurilor trimise de server.

### 1.7 Seturile (`set`): unicitate și căutare instantanee

Un set este o colecție **neordonată** de elemente **unice**. Elimină automat duplicatele și răspunde aproape instantaneu la întrebarea „există acest element?”. Pentru un tester, seturile sunt ideale pentru detectarea duplicatelor, compararea permisiunilor așteptate cu cele reale și găsirea elementelor lipsă dintr-un meniu.

```python
# 1. Eliminarea automată a duplicatelor dintr-un dropdown
optiuni_dropdown = ["România", "Germania", "Franța", "România", "Germania", "Spania"]
tari_unice = set(optiuni_dropdown)
print(len(optiuni_dropdown), len(tari_unice))   # → 6 4
print(sorted(tari_unice))                        # → ['Franța', 'Germania', 'România', 'Spania']

# 2. Operații pe mulțimi folosite în aserțiuni
linkuri_asteptate = {"Acasă", "Cursuri", "Practică", "Profil", "Delogare"}
linkuri_afisate_ui = {"Acasă", "Cursuri", "Profil", "Delogare", "Beta"}

print(linkuri_asteptate - linkuri_afisate_ui)    # → {'Practică'}
print(linkuri_afisate_ui - linkuri_asteptate)    # → {'Beta'}
print(len(linkuri_asteptate & linkuri_afisate_ui))   # → 4
print(sorted(linkuri_asteptate ^ linkuri_afisate_ui))   # → ['Beta', 'Practică']
```

![Fig. 4 — Operațiile pe mulțimi aplicate unui meniu de navigare](/images/sessions/python-for-testing/py_s2/fig04_set_operations.png)
<span class="image-caption">**Fig. 4** — Operațiile pe mulțimi aplicate unui meniu de navigare:</span>

- **Diferența `A - B`**: ce era așteptat, dar lipsește din interfață (un defect de tip „funcționalitate lipsă”).
- **Diferența inversă `B - A`**: ce apare în interfață, dar nu era în specificație (un link „Beta” uitat în producție).
- **Intersecția `A & B`**: elementele corecte, prezente în ambele.
- **Diferența simetrică `A ^ B`**: toate neconcordanțele, în ambele direcții. O singură aserțiune `assert not (A ^ B)` verifică meniul complet.
- **Atenție**: un set nu are ordine. Ca să afișezi rezultatul identic la fiecare rulare, transformă-l cu `sorted()`.

#### 🕵️ Ochiul de Tester: de ce afișăm seturile cu `sorted()`

Ai observat că la seturile de mai sus am folosit `sorted()` aproape peste tot? Ordinea în care Python afișează elementele unui set de **texte** se poate schimba de la o rulare la alta, pentru că depinde de valoarea *hash* a fiecărui text, iar Python o „amestecă” intenționat la fiecare pornire (vom vedea de ce în Capitolul Bonus). Un test care compară `str(set_de_roluri)` cu un text fix va trece azi pe laptopul tău și va pica mâine în CI. Compară seturi cu seturi (`assert actual == asteptat`) sau liste sortate cu liste sortate, niciodată reprezentarea lor ca text.

::: tip 💡 Analogia QualiAdept: „Lista de invitați VIP”
La intrarea într-un eveniment privat, paznicul are o listă de invitați. Niciun nume nu apare de două ori, iar paznicul nu citește lista de la cap la coadă pentru fiecare om: verifică pe loc dacă numele e acolo. Ordinea numelor nu interesează pe nimeni. Asta este un `set`. Iar întrebarea „cine a fost invitat, dar n-a venit?” este pur și simplu `invitati - prezenti`.
:::


---

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul tabel pe care l-ai testat manual (o listă de comenzi, de angajați din OrangeHRM sau de cărți dintr-un catalog). Ce structură de date ai alege pentru: (1) rândurile tabelului, (2) un singur rând, (3) antetele de coloană așteptate, (4) setul de statusuri permise? Justifică fiecare alegere într-o propoziție, folosind cuvintele „ordine”, „modificare”, „unicitate” sau „căutare după cheie”.

### ⚡ Mini-Lab Practic: Extragere Sigură din JSON (`dict.get`)

<PythonCompiler
  challenge-id="py-s2-q1"
  title="Mini-Lab: Extragere Sigură din Payload JSON"
  description="Extrage rolul utilizatorului din payload[&quot;user&quot;][&quot;role&quot;] fără să arunci KeyError dacă lipsesc cheile. Returnează &quot;guest&quot; ca valoare implicită."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Folosește payload.get(&quot;user&quot;, {}).get(&quot;role&quot;, &quot;guest&quot;) sau verifică dacă user este dict."
/>

---

## Capitolul 2: Matricea de Decizie QualiAdept 🧭

::: info 🧠 Perspectivă
În testarea manuală alegi instrumentul potrivit pentru fiecare verificare: un tabel Excel pentru date de test, un checklist pentru un smoke test, o captură de ecran pentru un bug vizual. În cod, alegerea corectă a structurii de date este exact același reflex. O alegere greșită nu face neapărat codul să nu funcționeze. Îl face lent, fragil sau greu de citit, iar în automatizare cele trei se plătesc la fel de scump: teste care durează prea mult, care pică aleator sau pe care nimeni nu vrea să le întrețină.
:::


### 2.1 Matricea comparativă

| Structură | Sintaxă | Ordonată? | Modificabilă? | Duplicate? | Rol principal în QA Automation |
|---|---|---|---|---|---|
| Listă (`list`) | `[1, 2, 3]` | ✅ Da | ✅ Da | ✅ Da | rânduri de tabel web, rezultate de căutare, pașii unui scenariu |
| Tuplu (`tuple`) | `(1, 2, 3)` | ✅ Da | ❌ Nu | ✅ Da | cazuri de test parametrizate, coordonate de BD, setări imuabile |
| Dicționar (`dict`) | `{"a": 1}` | ✅ Da* | ✅ Da | chei ❌ / valori ✅ | payload-uri și răspunsuri JSON, configurări, mapări |
| Set (`set`) | `{1, 2, 3}` | ❌ Nu | ✅ Da | ❌ Nu | unicitate, permisiuni lipsă, căutări rapide |

\* Începând cu Python 3.7, dicționarele păstrează ordinea de inserare.

![Fig. 5 — Matricea de Decizie QualiAdept ca arbore de întrebări](/images/sessions/python-for-testing/py_s2/fig05_decision_tree.png)
<span class="image-caption">**Fig. 5** — Matricea de Decizie QualiAdept ca arbore de întrebări:</span>

- **Prima întrebare**: cauți după o **cheie** (un nume de câmp, un ID)? Atunci ai nevoie de un `dict`.
- **A doua**: contează doar dacă un element **există** sau ce **lipsește**, iar duplicatele nu au sens? Atunci alegi un `set`.
- **A treia**: datele trebuie să rămână **neschimbate** (un caz de test, o pereche host–port)? Atunci alegi un `tuple`.
- **Altfel**: ai o secvență care crește, se sortează sau se filtrează, deci o `list`.
- **Combinațiile sunt normale**: o listă de dicționare (răspunsul unui endpoint de tip „listă”), un dicționar de liste (erori grupate pe pagină), un set de tupluri (perechi unice email–rol).

### 2.2 De ce contează: căutarea într-o listă vs. într-un set

Operatorul `in` pare la fel pentru o listă și pentru un set, dar în spate se întâmplă lucruri complet diferite. Într-o listă, Python verifică elementele **pe rând**, de la primul la ultimul. Într-un set (și la cheile unui dicționar), Python calculează *hash*-ul valorii și sare direct în „sertarul” potrivit. În limbajul informaticii, căutarea într-o listă are complexitatea **O(n)** (crește odată cu lista), iar într-un set **O(1)** în medie (rămâne aproape constantă).

```python
import timeit

id_uri_lista = list(range(100_000))
id_uri_set = set(id_uri_lista)
cautat = 99_999                      # cel mai rău caz pentru listă: ultimul element

timp_lista = timeit.timeit(lambda: cautat in id_uri_lista, number=100)
timp_set = timeit.timeit(lambda: cautat in id_uri_set, number=100)
print(cautat in id_uri_lista, cautat in id_uri_set)   # → True True
print(timp_set < timp_lista)                          # → True
```

Am măsurat aceeași căutare pentru colecții de mărimi diferite. Rezultatele concrete depind de calculator, dar raportul spune totul:

| Elemente | Căutare în `list` | Căutare în `set` | De câte ori mai rapid |
|---|---|---|---|
| 1.000 | ≈ 6 µs | ≈ 0,05 µs | ≈ 110× |
| 10.000 | ≈ 67 µs | ≈ 0,05 µs | ≈ 1.250× |
| 100.000 | ≈ 0,6 ms | ≈ 0,05 µs | ≈ 11.000× |
| 1.000.000 | ≈ 6 ms | ≈ 0,06 µs | ≈ 100.000× |

![Fig. 6 — Timpul de căutare într-o listă crește liniar; într-un set rămâne constant](/images/sessions/python-for-testing/py_s2/fig06_membership_timing.png)
<span class="image-caption">**Fig. 6** — Timpul de căutare într-o listă crește liniar; într-un set rămâne constant:</span>

- **Axele sunt logaritmice**: fiecare diviziune înseamnă de zece ori mai mult.
- **Linia listei urcă** odată cu numărul de elemente: de zece ori mai multe date, de zece ori mai mult timp.
- **Linia setului e plată**: un milion de ID-uri se caută la fel de repede ca o mie.
- **Pentru tester**: 6 ms par nimic, dar într-o reconciliere care verifică 100.000 de comenzi față de 100.000 de facturi, diferența este între **câteva secunde** și **câteva ore**. Când compari colecții mari, transformă întâi una dintre ele în set.

![Foto 4 — Donald Knuth la Computer History Museum, 2011](/images/sessions/python-for-testing/photos/py_s2_knuth.jpg)
<span class="image-caption">**Foto 4** — Donald Knuth la deschiderea expoziției „Revolution” a Computer History Museum, în 2011. Autorul seriei „The Art of Computer Programming”, Knuth a popularizat analiza riguroasă a algoritmilor și notația O mare (O(n), O(1)) prin care comparăm astăzi eficiența căutării într-o listă și într-un set. Volumul 3 al seriei este dedicat în întregime sortării și căutării. Sursa: vonguard, Wikimedia Commons, licență CC BY-SA 2.0.</span>

::: tip 💡 Analogia QualiAdept: „Cartea de telefon vs. lista de pe frigider”
Ca să găsești un nume pe lista de cumpărături de pe frigider, citești fiecare rând până îl găsești. Într-o agendă telefonică ordonată alfabetic deschizi direct la litera potrivită. Un `dict` și un `set` sunt chiar mai bune decât agenda: funcția *hash* îți spune pagina exactă din prima, fără să mai cauți.
:::


![Foto 5 — Un telefon și un ghid telefonic la Universitatea din Alberta, 1943](/images/sessions/python-for-testing/photos/py_s2_phonebook.jpg)
<span class="image-caption">**Foto 5** — Un telefon și un ghid telefonic la Universitatea din Alberta, în aprilie 1943. Agenda telefonică este strămoșul analogic al dicționarului: cauți după nume (cheia) și găsești numărul (valoarea), fără să citești toate paginile. Sursa: University of Alberta Archives (UAA-1972-058-974), autor necunoscut, Wikimedia Commons, domeniu public.</span>

### 2.3 Ce poate fi cheie de dicționar sau element de set?

Doar obiectele **hashable** (în practică: imuabile) pot fi chei de dicționar sau elemente de set: `str`, `int`, `float`, `bool`, `None`, `tuple` (dacă și elementele lui sunt imuabile) și `frozenset`. O listă sau un dicționar nu pot.

```python
acoperire = {}
acoperire[("Chrome", "Windows")] = "PASS"        # tuplu ca cheie compusă: OK
acoperire[("Firefox", "Linux")] = "FAIL"
print(acoperire[("Chrome", "Windows")])           # → PASS

try:
    acoperire[["Safari", "macOS"]] = "PASS"       # listă ca cheie: interzis
except TypeError as e:
    print("TypeError:", e)                        # → TypeError: unhashable type: 'list'

# frozenset: un set imuabil, util ca cheie pentru o combinație de permisiuni
roluri = {frozenset({"read", "write"}): "editor", frozenset({"read"}): "viewer"}
print(roluri[frozenset({"write", "read"})])       # → editor
```

#### 🕵️ Ochiul de Tester: matricea de compatibilitate ca dicționar

O matrice de compatibilitate browser × sistem de operare este, de fapt, un dicționar cu chei-tuplu. Poți afla instantaneu ce combinații lipsesc din raportul de rulare comparând **setul** cheilor așteptate cu setul cheilor raportate. Așa transformi o verificare manuală de 30 de minute dintr-un Excel într-o aserțiune de un rând.

### ⚡ Mini-Lab Practic: Detectare ID-uri Duplicate în Suita de Teste (`set`)

<PythonCompiler
  challenge-id="py-s2-q2"
  title="Mini-Lab: Detectare ID-uri Duplicate cu Set"
  description="Primești o listă de ID-uri de teste executate. Returnează lista sortată a ID-urilor care apar de cel puțin două ori."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Păstrează două set-uri: seen și duplicates, apoi returnează sorted(duplicates)."
/>

---

## Capitolul 3: Controlul Fluxului & Operatori Logici 🔀

::: info 🧠 Perspectivă
Testarea automată este, în esență, luarea de decizii: dacă statusul este 200, validăm datele; dacă este 422, verificăm mesajul de eroare; altfel, testul pică imediat. În Masterclass QA Manual, Sesiunea 5, am construit **tabele de decizie** pentru un bancomat. Un lanț `if` / `elif` / `else` este exact o tabelă de decizie scrisă în cod: fiecare ramură este o regulă, iar ordinea regulilor contează. Înțelegerea modului în care Python evaluează condițiile te scapă de aserțiuni false și face scripturile ușor de citit.
:::


### 3.1 `if`, `elif`, `else`: rutarea unui răspuns HTTP

```python
def clasifica_status(cod: int) -> str:
    if 200 <= cod < 300:            # comparațiile se pot înlănțui, ca în matematică
        return "succes"
    elif cod in (301, 302, 307, 308):
        return "redirecționare"
    elif 400 <= cod < 500:
        return "eroare client"
    elif cod >= 500:
        return "eroare server"
    else:
        return "necunoscut"

for cod in (200, 201, 302, 404, 422, 503, 99):
    print(cod, "->", clasifica_status(cod))
# → 200 -> succes
# → 201 -> succes
# → 302 -> redirecționare
# → 404 -> eroare client
# → 422 -> eroare client
# → 503 -> eroare server
# → 99 -> necunoscut
```

![Fig. 7 — Lanțul if / elif / else ca tabelă de decizie pentru un răspuns HTTP](/images/sessions/python-for-testing/py_s2/fig07_if_elif_flow.png)
<span class="image-caption">**Fig. 7** — Lanțul if / elif / else ca tabelă de decizie pentru un răspuns HTTP:</span>

- **Condițiile se evaluează de sus în jos.** Prima condiție adevărată câștigă, iar restul nu mai sunt verificate.
- **Ordinea contează**: dacă ai pune `cod >= 400` înaintea lui `cod >= 500`, un 503 ar fi clasificat greșit drept „eroare client”.
- **Ramura `else`** prinde tot ce n-ai prevăzut. Într-un test, acolo e locul unui `raise` sau al unui `assert False` cu mesaj, nu al unui `pass` tăcut.
- **Pentru tester**: valorile-limită din BVA (199, 200, 299, 300, 399, 400, 499, 500) sunt exact cazurile care verifică dacă aceste ramuri au fost scrise corect.

### 3.2 Truthiness: Python evaluează direct colecțiile

În Sesiunea 1 am văzut valorile *truthy* și *falsy*. Pentru colecții, regula este simplă: **o colecție goală este falsă, una cu cel puțin un element este adevărată**. Nu mai e nevoie de `if len(rezultate) > 0:`.

| Valori *falsy* (evaluate la `False`) | Valori *truthy* (evaluate la `True`) |
|---|---|
| `0`, `0.0` | orice număr diferit de zero (`1`, `-5`, `3.14`) |
| `""` (text gol) | text nevid (`"admin"`, chiar și `" "`) |
| `[]`, `()` (secvențe goale) | secvențe cu cel puțin un element (`["valoare"]`) |
| `{}` (dicționar gol) | dicționar cu date (`{"id": 1}`) |
| `set()` (set gol) | set populat (`{"element"}`) |
| `None` | orice alt obiect |

```python
erori_inregistrate = []

# În loc de: if len(erori_inregistrate) == 0:
if not erori_inregistrate:
    print("Test validat: nu s-a înregistrat nicio eroare!")   # → Test validat: nu s-a înregistrat nicio eroare!
else:
    print(f"Test eșuat cu erorile: {erori_inregistrate}")

# Atenție: {} creează un dicționar gol, nu un set gol!
print(type({}).__name__, type(set()).__name__)               # → dict set
```

### 3.3 Operatorii logici `and`, `or`, `not` și apartenența `in`

```python
status_code = 200
timp_raspuns_sec = 0.45

if status_code == 200 and timp_raspuns_sec < 1.0:
    print("SLA-ul funcțional și de performanță este respectat!")
# → SLA-ul funcțional și de performanță este respectat!

banner_eroare = "Cont blocat: ai depășit numărul maxim de încercări (Cod: AUTH_09)"
if "blocat" in banner_eroare and "AUTH_09" in banner_eroare:
    print("Bannerul corect de securitate este afișat.")
# → Bannerul corect de securitate este afișat.

roluri_permise = ["admin", "super_admin", "auditor"]
rol_curent = "tester"
if rol_curent not in roluri_permise:
    print(f"Acces restricționat pentru rolul: {rol_curent}")
# → Acces restricționat pentru rolul: tester
```

Operatorul `in` are un înțeles diferit în funcție de colecție, iar diferența îi surprinde des pe începători:

| Expresie | Ce verifică |
|---|---|
| `"blocat" in text` | dacă textul conține **subșirul** `"blocat"` |
| `"admin" in lista` | dacă lista are un element **egal** cu `"admin"` |
| `"email" in dictionar` | dacă dicționarul are **cheia** `"email"` (nu valoarea!) |
| `"read" in set_permisiuni` | dacă setul conține elementul (instantaneu) |

```python
user = {"email": "ana@qa.ro", "rol": "admin"}
print("email" in user)            # → True
print("ana@qa.ro" in user)        # → False
print("ana@qa.ro" in user.values())   # → True
print("adm" in "admin", "adm" in ["admin"])   # → True False
```

### 3.4 Scurtcircuitarea: `and` și `or` returnează valori, nu doar `True`/`False`

Python evaluează `and` și `or` de la stânga la dreapta și se oprește imediat ce cunoaște rezultatul. Mai mult, expresia nu returnează neapărat `True` sau `False`, ci **ultima valoare evaluată**.

```python
print(0 or "implicit")              # → implicit
print("" or None or "ultim")        # → ultim
print("admin" and "acces permis")   # → acces permis
print([] and "nu ajunge aici")      # → []

# Protecție clasică: verificăm întâi că avem un dicționar, apoi că are cheia
raspuns = None
print(raspuns is not None and raspuns.get("token") == "abc")   # → False
```

![Fig. 8 — Scurtcircuitarea: Python se oprește la prima valoare care decide rezultatul](/images/sessions/python-for-testing/py_s2/fig08_short_circuit.png)
<span class="image-caption">**Fig. 8** — Scurtcircuitarea: Python se oprește la prima valoare care decide rezultatul:</span>

- **`A and B`**: dacă `A` e falsă, rezultatul e `A`, iar `B` **nu se mai evaluează**. Așa evităm `AttributeError` în exemplul cu `raspuns is not None and raspuns.get(...)`.
- **`A or B`**: dacă `A` e adevărată, rezultatul e `A`; altfel e `B`. De aici idiomul `valoare = din_config or "implicit"`.
- **Capcana**: `timeout = setari.get("timeout") or 30` transformă și un `0` legitim în 30, pentru că `0` este *falsy*. Pentru câmpurile unde 0 sau `""` sunt valori valide, folosește `.get("timeout", 30)` sau o comparație explicită cu `None`.

#### 🕵️ Ochiul de Tester: `or` care ascunde un defect

Un test verifică discountul aplicat la checkout: `discount = raspuns.get("discount") or 0`. Dacă serverul trimite `"discount": null` (un defect: câmpul trebuia completat), testul vede `0` și raportează „fără discount”, deci trece. Dacă serverul trimite `"discount": 0` (corect), vede tot `0`. Cele două situații, una corectă și una greșită, au devenit identice. Când absența unei valori este ea însăși un bug, verifică explicit: `assert raspuns.get("discount") is not None, "Câmpul discount lipsește"`.

### 3.5 `any()` și `all()`: aserțiuni pe o colecție întreagă

Două funcții încorporate transformă o întrebare despre o colecție într-un singur `True` sau `False`:

- `all(...)`: **toate** elementele îndeplinesc condiția? (adevărat și pentru o colecție goală!)
- `any(...)`: **măcar unul** o îndeplinește?

```python
produse = [
    {"nume": "Laptop Pro", "pret": 1200, "in_stoc": True},
    {"nume": "Mouse", "pret": 25, "in_stoc": False},
    {"nume": "Monitor 4K", "pret": 450, "in_stoc": True},
]
print(all(p["pret"] > 0 for p in produse))     # → True
print(any(not p["in_stoc"] for p in produse))  # → True
print(all(p["in_stoc"] for p in produse))      # → False

# Capcana: all() pe o listă goală este True (nu există niciun contraexemplu)
print(all(p["pret"] > 0 for p in []))          # → True
```

Ultima linie este o capcană reală: dacă API-ul returnează din greșeală o listă goală, `assert all(...)` **trece**. Un test robust verifică întâi că lista are elemente: `assert produse and all(...)`.

### 3.6 Expresia condițională și `match` (Python 3.10+)

Pentru o alegere simplă între două valori există forma scurtă `valoare_daca_da if conditie else valoare_daca_nu`:

```python
timp_ms = 850
eticheta = "LENT" if timp_ms > 500 else "OK"
print(eticheta)          # → LENT
```

Pentru mai multe variante, Python 3.10 a introdus instrucțiunea `match`, care compară o valoare cu mai multe **tipare**. Este mult mai mult decât un `switch`: poate „desface” și structura unui dicționar.

```python
def interpreteaza(raspuns: dict) -> str:
    match raspuns:
        case {"status": 200, "data": {"token": str(token)}}:
            return f"autentificat, token de {len(token)} caractere"
        case {"status": 401 | 403}:
            return "acces refuzat"
        case {"status": int(cod)} if cod >= 500:
            return f"eroare server {cod}"
        case _:
            return "răspuns neașteptat"

print(interpreteaza({"status": 200, "data": {"token": "abc123"}}))   # → autentificat, token de 6 caractere
print(interpreteaza({"status": 403}))                                # → acces refuzat
print(interpreteaza({"status": 502, "error": "bad gateway"}))        # → eroare server 502
print(interpreteaza({"status": 200, "data": {}}))                    # → răspuns neașteptat
```

Observă ultimul caz: un răspuns 200 **fără** token nu se potrivește cu primul tipar și ajunge la `case _`. Asta înseamnă că tiparul verifică simultan statusul **și** structura răspunsului, exact ce vrem într-un test de contract de API.

::: tip 💡 Analogia QualiAdept: „Triajul de la camera de gardă”
La urgențe, asistenta nu tratează pacienții în ordinea sosirii, ci după o listă de criterii verificate **în ordine**: stop cardiac, apoi hemoragie, apoi fractură, apoi restul. Primul criteriu îndeplinit decide. Un lanț `if` / `elif` sau un `match` funcționează exact așa. Dacă pui „durere de cap” înaintea lui „stop cardiac”, sistemul nu crapă, dar ia decizii periculoase. Ordinea regulilor este parte din logică.
:::


#### 🧪 Exercițiu de reflexie

Scrie (pe hârtie sau în compilator) un lanț `if` / `elif` / `else` care clasifică timpul de răspuns al unui API în „rapid” (sub 200 ms), „acceptabil” (200–999 ms) și „lent” (1000 ms sau mai mult). Apoi enumeră valorile-limită pe care le-ai testa conform BVA din QA Manual, Sesiunea 5. Câte cazuri de test ies? Ce se întâmplă cu o valoare negativă sau cu `None`?

## Capitolul 4: Bucle și List Comprehensions 🔁

::: info 🧠 Perspectivă
Un tester manual verifică 20 de rânduri dintr-un tabel și obosește. Un script verifică 20.000 și nu obosește niciodată. Diferența o face bucla. Dar tot bucla este și locul unde apar cele mai multe bug-uri subtile din codul de test: un rând sărit, o oprire prea devreme, o așteptare infinită. În acest capitol învățăm să parcurgem date în stil „pythonic”, fără contoare gestionate manual, și să scriem bucle care se opresc exact când trebuie.
:::


### 4.1 Bucla `for`: parcurgerea unei colecții

În Python, `for` nu numără de la 0 la n, ca în alte limbaje. Parcurge direct **elementele** colecției:

```python
statusuri = [200, 200, 500, 201, 404]
erori = 0
for cod in statusuri:
    if cod >= 400:
        erori += 1
print(f"{erori} erori din {len(statusuri)} cereri")   # → 2 erori din 5 cereri

# Parcurgerea unui dicționar: implicit, după chei
latente_ms = {"/login": 120, "/orders": 870, "/search": 1430}
for endpoint, ms in latente_ms.items():
    if ms > 1000:
        print(f"Endpoint lent: {endpoint} ({ms} ms)")   # → Endpoint lent: /search (1430 ms)

# range(): când chiar ai nevoie de numere
for pagina in range(1, 4):
    print(f"/api/orders?page={pagina}", end="  ")
print()
# → /api/orders?page=1  /api/orders?page=2  /api/orders?page=3
```

### 4.2 `enumerate()`: numerotarea iterațiilor

Când parcurgi rândurile unui tabel din browser, ai nevoie de numărul rândului ca să raportezi exact unde a picat testul. Nu gestiona manual un contor (`i = 0` … `i += 1`). Folosește `enumerate()`:

```python
randuri_utilizatori = ["Ion Popescu - Activ", "Maria Ionescu - Inactiv", "George Radu - Activ"]

for index, rand in enumerate(randuri_utilizatori, start=1):
    print(f"Rândul #{index}: se validează -> {rand}")
# → Rândul #1: se validează -> Ion Popescu - Activ
# → Rândul #2: se validează -> Maria Ionescu - Inactiv
# → Rândul #3: se validează -> George Radu - Activ
```

Parametrul `start=1` contează: utilizatorii și colegii din QA Manual numără rândurile de la 1, nu de la 0. Un raport „rândul 0 e greșit” creează confuzie la triaj.

### 4.3 `zip()`: compararea în paralel a două colecții

`zip()` parcurge două (sau mai multe) colecții în același timp, element cu element. Este instrumentul perfect pentru a compara antetele așteptate cu cele afișate, sau valorile din UI cu cele din API.

```python
antete_asteptate = ["ID", "Client", "Sumă", "Status"]
antete_afisate = ["ID", "Client", "Total", "Status"]

diferente = []
for pozitie, (asteptat, gasit) in enumerate(zip(antete_asteptate, antete_afisate), start=1):
    if asteptat != gasit:
        diferente.append(f"coloana {pozitie}: așteptat '{asteptat}', găsit '{gasit}'")
print(diferente)   # → ["coloana 3: așteptat 'Sumă', găsit 'Total'"]
```

Varianta din LMS folosește direct `assert asteptat == gasit` în buclă. Funcționează, dar se oprește la **prima** diferență. Colectarea tuturor diferențelor într-o listă și o singură aserțiune la final (`assert not diferente, diferente`) îți dă un raport complet dintr-o singură rulare, ceea ce scurtează mult ciclul de triaj.

#### ⚠️ Capcana: `zip()` se oprește la cea mai scurtă colecție

```python
asteptate = ["ID", "Client", "Sumă", "Status"]
afisate = ["ID", "Client", "Sumă"]          # coloana Status lipsește din UI!

print(all(a == b for a, b in zip(asteptate, afisate)))   # → True

# Python 3.10+: strict=True transformă diferența de lungime într-o eroare
try:
    list(zip(asteptate, afisate, strict=True))
except ValueError as e:
    print("ValueError:", e)   # → ValueError: zip() argument 2 is shorter than argument 1
```

Prima aserțiune **trece**, deși o coloană lipsește. Este un fals pozitiv clasic. În testele care compară colecții, folosește `zip(..., strict=True)` sau verifică întâi lungimile.

![Fig. 9 — zip() împerechează elementele; fără strict=True, surplusul dispare în tăcere](/images/sessions/python-for-testing/py_s2/fig09_zip_strict.png)
<span class="image-caption">**Fig. 9** — zip() împerechează elementele; fără strict=True, surplusul dispare în tăcere:</span>

- **Fiecare pereche** este formată din elementele de pe aceeași poziție din cele două liste.
- **Coloana „Status”** nu are pereche, așa că `zip()` obișnuit o ignoră pur și simplu.
- **`strict=True`** aruncă `ValueError` exact în momentul în care o listă se termină înaintea celeilalte.
- **Pentru tester**: orice comparație „element cu element” trebuie să verifice și că numărul de elemente este același. Altfel testezi doar „prefixul comun”.

### 4.4 `break`, `continue` și clauza `else` a buclelor

- `continue` sare la următoarea iterație (de exemplu, ignori rândurile de antet sau de total);
- `break` oprește bucla complet (de exemplu, ai găsit elementul căutat);
- `else`, pus după o buclă, rulează **doar dacă bucla s-a terminat fără `break`**. Sună ciudat, dar este perfect pentru „caută și raportează dacă n-ai găsit”.

```python
randuri = ["--- antet ---", "ORD-1 PAID", "ORD-2 PENDING", "--- total ---", "ORD-3 FAILED"]

for rand in randuri:
    if rand.startswith("---"):
        continue                       # ignorăm rândurile decorative
    if rand.endswith("FAILED"):
        print("Prima comandă eșuată:", rand.split()[0])   # → Prima comandă eșuată: ORD-3
        break
else:
    print("Nicio comandă eșuată")

# Aceeași căutare pe date fără eșecuri: ramura else rulează
for rand in ["ORD-7 PAID", "ORD-8 PAID"]:
    if rand.endswith("FAILED"):
        break
else:
    print("Nicio comandă eșuată")      # → Nicio comandă eșuată
```

### 4.5 Bucla `while`: polling cu limită de timp

`while` repetă un bloc **cât timp** o condiție este adevărată. În automatizare îl folosim mai ales pentru **polling**: întrebăm periodic un sistem dacă a terminat o operație asincronă (un export, o plată, un job de procesare). Regula de aur: orice `while` din codul de test trebuie să aibă o **limită**. Fără ea, un sistem blocat îți blochează și pipeline-ul de CI pentru ore.

```python
# Simulăm un serviciu care termină exportul la a 4-a interogare
raspunsuri_server = iter(["QUEUED", "RUNNING", "RUNNING", "DONE"])

def status_export():
    return next(raspunsuri_server, "DONE")

incercari, max_incercari = 0, 10
status = status_export()
while status != "DONE" and incercari < max_incercari:
    incercari += 1
    print(f"Încercarea {incercari}: {status}, mai așteptăm...")
    # într-un test real: time.sleep(interval)
    status = status_export()

assert status == "DONE", f"Exportul nu s-a terminat după {max_incercari} încercări"
print(f"Export finalizat după {incercari} reîncercări")
# → Încercarea 1: QUEUED, mai așteptăm...
# → Încercarea 2: RUNNING, mai așteptăm...
# → Încercarea 3: RUNNING, mai așteptăm...
# → Export finalizat după 3 reîncercări
```

![Fig. 10 — Anatomia unei bucle de polling sigure](/images/sessions/python-for-testing/py_s2/fig10_polling_loop.png)
<span class="image-caption">**Fig. 10** — Anatomia unei bucle de polling sigure:</span>

- **Condiția de succes** (`status != "DONE"`) oprește bucla când sistemul a terminat.
- **Limita** (`incercari < max_incercari` sau un termen-limită în secunde) oprește bucla și când sistemul nu mai răspunde.
- **Pauza dintre încercări** (`time.sleep`) protejează serverul de un „bombardament” de cereri.
- **Aserțiunea de după buclă** face diferența dintre „a terminat” și „am renunțat”. Fără ea, testul ar continua ca și cum exportul ar fi reușit.
- **Mai departe**: în Sesiunea 9 vom vedea că `WebDriverWait` din Selenium este exact această buclă, ambalată profesionist.

#### 🕵️ Ochiul de Tester: `time.sleep(10)` nu e o strategie

Cel mai frecvent „fix” pentru un test instabil este o pauză fixă: `time.sleep(10)`. Dacă sistemul răspunde în 2 secunde, pierzi 8 secunde la fiecare rulare. Dacă răspunde în 11, testul tot pică. Un polling cu limită așteaptă **exact cât e nevoie** și raportează clar când limita a fost depășită. Pe o suită de 300 de teste, diferența înseamnă zeci de minute pe fiecare rulare din CI.

### 4.6 List comprehensions: superputerea „pythonică”

O *list comprehension* construiește o listă nouă dintr-o altă colecție, într-o singură linie clară: `[expresie for element in colectie if conditie]`. În QA o folosești constant ca să extragi un câmp dintr-o listă de dicționare primite de la backend.

```python
produse_api = [
    {"id": 101, "nume": "Laptop Pro", "pret": 1200, "in_stoc": True},
    {"id": 102, "nume": "Mouse Wireless", "pret": 25, "in_stoc": False},
    {"id": 103, "nume": "Monitor 4K", "pret": 450, "in_stoc": True},
    {"id": 104, "nume": "Hub USB-C", "pret": 45, "in_stoc": True},
]

# 1. Varianta clasică (4 linii)
nume_disponibile = []
for p in produse_api:
    if p["in_stoc"]:
        nume_disponibile.append(p["nume"])

# 2. Aceeași logică, ca list comprehension (1 linie)
nume_disponibile = [p["nume"] for p in produse_api if p["in_stoc"]]
print(nume_disponibile)   # → ['Laptop Pro', 'Monitor 4K', 'Hub USB-C']

# 3. Prețurile mai mari de 50
print([p["pret"] for p in produse_api if p["pret"] > 50])   # → [1200, 450]

# 4. Transformare fără filtru: prețul cu TVA 19%, rotunjit la 2 zecimale
print([round(p["pret"] * 1.19, 2) for p in produse_api])    # → [1428.0, 29.75, 535.5, 53.55]
```

![Fig. 11 — Anatomia unei list comprehension](/images/sessions/python-for-testing/py_s2/fig11_comprehension_anatomy.png)
<span class="image-caption">**Fig. 11** — Anatomia unei list comprehension:</span>

- **Expresia** (`p["nume"]`): ce pui în lista nouă pentru fiecare element.
- **Sursa** (`for p in produse_api`): de unde iei elementele.
- **Filtrul** (`if p["in_stoc"]`): opțional, decide care elemente intră.
- **Echivalența**: orice comprehension se poate rescrie ca buclă `for` cu `append`. Dacă o comprehension nu mai încape lizibil pe un rând sau are două niveluri de `if`, scrie bucla clasică. Lizibilitatea bate „eleganța”.

### 4.7 Dict și set comprehensions, plus expresiile generator

Aceeași sintaxă funcționează și pentru dicționare și seturi:

```python
# Aceleași produse ca în exemplul anterior
produse_api = [
    {"id": 101, "nume": "Laptop Pro", "pret": 1200, "in_stoc": True},
    {"id": 102, "nume": "Mouse Wireless", "pret": 25, "in_stoc": False},
    {"id": 103, "nume": "Monitor 4K", "pret": 450, "in_stoc": True},
    {"id": 104, "nume": "Hub USB-C", "pret": 45, "in_stoc": True},
]

# dict comprehension: un index id -> produs, pentru căutare instantanee
index_produse = {p["id"]: p for p in produse_api}
print(index_produse[103]["nume"])      # → Monitor 4K

# dict comprehension: inversarea unei mapări cod -> mesaj
mesaje = {404: "Not Found", 500: "Server Error"}
print({text: cod for cod, text in mesaje.items()})   # → {'Not Found': 404, 'Server Error': 500}

# set comprehension: domeniile unice de e-mail din datele de test
emailuri = ["ana@qa.ro", "dan@QA.ro", "ion@test.com", "eva@qa.ro"]
print(sorted({e.split("@")[1].lower() for e in emailuri}))   # → ['qa.ro', 'test.com']

# expresie generator: ca o comprehension, dar fără să construiască lista în memorie
print(sum(p["pret"] for p in produse_api if p["in_stoc"]))   # → 1695
```

Un **generator** (parantezele rotunde, sau direct în interiorul unei funcții precum `sum`, `any`, `all`, `max`) produce valorile una câte una, la cerere. Pentru un fișier de log cu milioane de rânduri, asta face diferența dintre un script care rulează și unul care rămâne fără memorie.

### 4.8 `Counter` și `defaultdict`: detectarea anomaliilor

Modulul standard `collections` are două unelte pe care un tester le va folosi foarte des.

```python
from collections import Counter, defaultdict

# Counter: frecvența fiecărei valori
coduri = [200, 200, 500, 201, 200, 503, 500, 200]
frecvente = Counter(coduri)
print(frecvente.most_common(2))        # → [(200, 4), (500, 2)]
print(frecvente[404])                  # → 0

# Detectarea duplicatelor: elementele cu frecvență mai mare de 1
emailuri_import = ["ana@qa.ro", "dan@qa.ro", "ana@qa.ro", "eva@qa.ro", "dan@qa.ro"]
duplicate = sorted(e for e, n in Counter(emailuri_import).items() if n > 1)
print(duplicate)                       # → ['ana@qa.ro', 'dan@qa.ro']

# defaultdict: gruparea fără setdefault() și fără KeyError
cereri = [("/login", 120), ("/orders", 870), ("/login", 95), ("/orders", 1430)]
pe_endpoint = defaultdict(list)
for endpoint, ms in cereri:
    pe_endpoint[endpoint].append(ms)
print(dict(pe_endpoint))               # → {'/login': [120, 95], '/orders': [870, 1430]}
print({ep: max(v) for ep, v in pe_endpoint.items()})   # → {'/login': 120, '/orders': 1430}
```

![Fig. 12 — De la o listă brută la un raport: Counter și gruparea cu defaultdict](/images/sessions/python-for-testing/py_s2/fig12_counter_grouping.png)
<span class="image-caption">**Fig. 12** — De la o listă brută la un raport: Counter și gruparea cu defaultdict:</span>

- **Lista brută** de coduri HTTP sau de e-mailuri este greu de citit pentru un om.
- **`Counter`** o transformă într-un tabel de frecvențe: imediat vezi codul dominant și duplicatele.
- **`defaultdict(list)`** grupează valorile după o cheie (aici, endpoint-ul), creând automat lista goală la prima apariție.
- **Pentru tester**: aceste două instrumente transformă un log de 50.000 de rânduri într-un raport de cinci rânduri: câte erori, pe ce endpoint, cât de lent. Exact ce cere un raport de rulare.

::: tip 💡 Analogia QualiAdept: „Sortatorul de la oficiul poștal”
Imaginează-ți un angajat de la poștă care primește un sac cu scrisori amestecate. Nu le citește conținutul: se uită doar la codul poștal de pe plic și pune scrisoarea în căsuța potrivită. Dacă pentru un cod nu există încă o căsuță, o deschide pe loc. Asta face `defaultdict(list)`. Iar la sfârșitul zilei, colegul lui numără câte scrisori sunt în fiecare căsuță: acela este `Counter`.
:::


### ⚡ Mini-Lab Practic: Filtrare Endpoint-uri Picate cu List Comprehension

<PythonCompiler
  challenge-id="py-s2-q3"
  title="Mini-Lab: Filtrare Endpoint-uri Picate (List Comprehension)"
  description="Primești o listă de dicționare {&quot;endpoint&quot;: &quot;/pay&quot;, &quot;status&quot;: 500}. Returnează cu un list comprehension doar numele endpoint-urilor care au status >= 400."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Folosește [r[&quot;endpoint&quot;] for r in results if r[&quot;status&quot;] >= 400]."
/>

---

## Capitolul 5: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspectivă
Asistenții AI (ChatGPT, Copilot și alții) sunt excelenți la buclele de bază, dar repetă cu mare încredere câteva anti-tipare subtile, mai ales când lucrează cu colecții. Codul arată corect, rulează fără erori și produce rezultate **greșite**, ceea ce este cel mai periculos tip de bug într-un framework de testare. Ca „AI Supervisor” (Sesiunea 1, Capitolul 6), treaba ta este să le recunoști dintr-o privire.
:::


### 5.1 Capcana nr. 1: modificarea unei liste în timp ce o parcurgi

AI-ul scrie des `for x in lista: if conditie: lista.remove(x)`. Rezultatul: elemente sărite, fără niciun avertisment, pentru că indicii se decalează în timpul parcurgerii.

```python
# Vrem să eliminăm TOATE testele marcate ca "skip"
teste = ["t1:skip", "t2:skip", "t3:run", "t4:skip", "t5:skip", "t6:run"]
for t in teste:
    if t.endswith(":skip"):
        teste.remove(t)
print(teste)    # → ['t2:skip', 't3:run', 't5:skip', 't6:run']

# Corect: construim o listă NOUĂ, filtrată
teste = ["t1:skip", "t2:skip", "t3:run", "t4:skip", "t5:skip", "t6:run"]
teste = [t for t in teste if not t.endswith(":skip")]
print(teste)    # → ['t3:run', 't6:run']
```

![Fig. 13 — De ce remove() în timpul parcurgerii sare peste elemente](/images/sessions/python-for-testing/py_s2/fig13_remove_while_iterating.png)
<span class="image-caption">**Fig. 13** — De ce remove() în timpul parcurgerii sare peste elemente:</span>

- **Pasul 1**: bucla e pe poziția 0 (`t1:skip`) și îl șterge. Toate elementele se mută cu o poziție la stânga.
- **Pasul 2**: bucla trece la poziția 1, unde acum se află `t3:run`. Elementul `t2:skip` a „alunecat” pe poziția 0 și **nu mai este verificat niciodată**.
- **Rezultatul**: jumătate din elementele de șters rămân în listă. Pe date reale, asta înseamnă teste „skip” care rulează sau, invers, date curățate doar pe jumătate.
- **Regula**: nu modifica niciodată colecția pe care o parcurgi. Construiește una nouă (comprehension) sau parcurge o copie (`for t in teste[:]`).

### 5.2 Capcana nr. 2: presupunerea că cheile există mereu

AI-ul presupune că API-ul returnează întotdeauna schema ideală din documentație. Dacă backend-ul redenumește un câmp, testul se prăbușește cu `KeyError` în loc să raporteze un defect de contract.

```python
utilizatori = [
    {"id": 1, "email": "ana@qa.ro", "role": "admin"},
    {"id": 2, "mail": "dan@qa.ro", "role": "viewer"},   # câmp redenumit de backend!
]

# Varianta fragilă: emailuri = [u["email"] for u in utilizatori]  -> KeyError: 'email'
# Varianta defensivă: raportăm exact ce înregistrări încalcă schema
fara_email = [u["id"] for u in utilizatori if "email" not in u]
print(f"Înregistrări fără câmpul 'email': {fara_email}")   # → Înregistrări fără câmpul 'email': [2]
```

### 5.3 Capcana nr. 3: iluzia ordinii în seturi

AI-ul uită uneori că seturile nu au ordine și scrie `list(permisiuni)[0]` ca să ia „prima permisiune”. Testul trece azi și pică mâine, fără nicio modificare de cod: un test *flaky* clasic.

```python
permisiuni = {"write:tests", "read:reports", "run:ci"}

# Fragil: list(permisiuni)[0] poate fi oricare dintre ele, de la o rulare la alta
# Stabil: dacă ai nevoie de o ordine, o alegi explicit
print(sorted(permisiuni)[0])              # → read:reports
print("run:ci" in permisiuni)             # → True
```

### 5.4 Capcana nr. 4: `all()` și listele goale

Am văzut în Capitolul 3 că `all([])` este `True`. AI-ul generează frecvent aserțiuni de forma `assert all(p["pret"] > 0 for p in produse)`. Dacă un bug face ca endpoint-ul să returneze o listă goală, testul **trece**.

```python
def verifica_preturi(produse):
    return all(p["pret"] > 0 for p in produse)

def verifica_preturi_strict(produse):
    return len(produse) > 0 and all(p["pret"] > 0 for p in produse)

print(verifica_preturi([]), verifica_preturi_strict([]))                   # → True False
print(verifica_preturi([{"pret": 10}]), verifica_preturi_strict([{"pret": 10}]))  # → True True
```

### 5.5 Regula de aur defensivă

#### 🕵️ Ochiul de Tester: checklist-ul pentru cod cu colecții

Înainte de a accepta un fragment de cod (scris de tine, de un coleg sau de un AI), verifică:

1. **Nu modifică o colecție în bucla care o parcurge.** Folosește o comprehension pentru o copie filtrată.
2. **Câmpurile opționale se citesc cu `.get(cheie, implicit)`**; câmpurile obligatorii se verifică printr-o aserțiune cu mesaj clar.
3. **Nu se bazează pe ordinea dintr-un set**; când ordinea contează, folosește `sorted()`.
4. **Comparațiile element cu element verifică și lungimea** (`zip(..., strict=True)`).
5. **`all()` nu se aplică pe o colecție care poate fi goală** fără o verificare separată a lungimii.
6. **Orice `while` are o limită**, iar după buclă există o aserțiune care spune de ce s-a oprit.
7. **Șabloanele de date de test se copiază cu `copy.deepcopy()`** înainte de a fi modificate.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI: „Scrie o funcție Python care elimină dintr-o listă de comenzi toate comenzile anulate”. Verifică răspunsul cu checklist-ul de mai sus. Apoi rulează-l pe lista `["ANULATA", "ANULATA", "PLATITA", "ANULATA"]`. Dacă rezultatul nu este `["PLATITA"]`, ai găsit chiar capcana nr. 1.

## Capitolul 6: 💻 Provocări Interactive în Compilator

::: info 🧠 Perspectivă
Teoria devine competență doar prin exercițiu. Primele două provocări sunt cele din LMS, iar celelalte două sunt noi și seamănă cu sarcini reale dintr-un proiect de automatizare: compararea unui tabel din interfață cu datele din API și transformarea unui log de cereri într-un raport de performanță. Fiecare provocare are un **cod de pornire** și un set de **teste de verificare**. Scrie soluția în compilatorul din browser și rulează testele. Dacă toate trec, ai terminat. Soluțiile complete sunt în Anexa de la finalul sesiunii, dar încearcă întâi singur.
:::


### 6.1 Provocarea 1: filtrarea și sortarea comenzilor de valoare mare

**Scenariu:** un API de e-commerce returnează o listă de comenzi. Ai nevoie de toate comenzile **finalizate** cu valoare mare, pentru un test de raportare.

**Cerință:** completează `filter_high_value_orders(orders, min_total)` astfel încât să returneze **lista sortată** a valorilor `order_id` pentru care `status == "completed"` și `total >= min_total`.

```python
# Cod de pornire – Provocarea 1
def filter_high_value_orders(orders: list, min_total: float) -> list:
    # 1. Păstrează doar comenzile cu status "completed"
    # 2. ...și cu total mai mare sau egal cu min_total
    # 3. Extrage order_id și returnează lista sortată crescător
    pass
```

```python
# Teste de verificare – Provocarea 1
comenzi = [
    {"order_id": "ORD-104", "status": "completed", "total": 1250.0},
    {"order_id": "ORD-101", "status": "completed", "total": 499.99},
    {"order_id": "ORD-107", "status": "pending",   "total": 3000.0},
    {"order_id": "ORD-102", "status": "completed", "total": 500.0},
    {"order_id": "ORD-109", "status": "cancelled", "total": 800.0},
]
assert filter_high_value_orders(comenzi, 500) == ["ORD-102", "ORD-104"]
assert filter_high_value_orders(comenzi, 2000) == []
assert filter_high_value_orders([], 100) == []
assert filter_high_value_orders(comenzi, 0) == ["ORD-101", "ORD-102", "ORD-104"]
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** o singură list comprehension cu două condiții legate prin `and`, apoi `sorted()`. Observă testul cu `500.0`: este o **valoare-limită** (BVA), iar enunțul spune „mai mare sau egal”.

### 6.2 Provocarea 2: detectarea anomaliilor de sincronizare a datelor

**Scenariu:** validezi sincronizarea conturilor între două servicii. Serviciul secundar trebuie să conțină **toți** utilizatorii din serviciul primar, **fără duplicate**.

**Cerință:** implementează `find_user_discrepancies(primary_users, secondary_users)`, care returnează un dicționar cu două chei: `"missing_in_secondary"` (utilizatorii din primar care lipsesc din secundar) și `"duplicates_in_secondary"` (utilizatorii care apar de mai multe ori în secundar). Ambele valori sunt **liste sortate**, ca rezultatul să fie identic la fiecare rulare.

```python
# Cod de pornire – Provocarea 2
from collections import Counter

def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    # 1. Ce utilizatori din primar lipsesc din secundar? (diferență de mulțimi)
    # 2. Ce utilizatori apar de mai multe ori în secundar? (Counter)
    # 3. Returnează ambele rezultate ca liste sortate
    pass
```

```python
# Teste de verificare – Provocarea 2
primar = ["ana", "dan", "eva", "ion", "mara"]
secundar = ["dan", "eva", "dan", "ion", "zoe", "eva", "eva"]
rezultat = find_user_discrepancies(primar, secundar)
assert rezultat == {"missing_in_secondary": ["ana", "mara"], "duplicates_in_secondary": ["dan", "eva"]}
assert find_user_discrepancies(["a", "b"], ["b", "a"]) == {"missing_in_secondary": [], "duplicates_in_secondary": []}
assert find_user_discrepancies([], ["x", "x"]) == {"missing_in_secondary": [], "duplicates_in_secondary": ["x"]}
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** `set(primar) - set(secundar)` îți dă lipsurile. `Counter(secundar)` îți dă frecvențele; păstrează doar cheile cu frecvență mai mare de 1. Observă că `"zoe"` apare doar în secundar: enunțul nu cere să o raportezi, dar merită notat ca întrebare pentru echipă.

### 6.3 Provocarea 3: tabelul din interfață vs. datele din API

**Scenariu:** pagina „Comenzi” afișează un tabel. Selenium a citit rândurile ca **tupluri de texte** (așa vin datele din DOM: totul este text, uneori cu spații în plus). Același set de comenzi vine și din API, ca listă de dicționare cu tipurile corecte.

**Cerință:** implementează `compare_table_with_api(ui_rows, api_items)`. Fiecare rând din UI are forma `(id, client, status)`, cu `id` ca text. Fiecare element din API are cheile `"id"` (număr), `"client"` și `"status"`. Funcția returnează un dicționar cu:

- `"missing_in_ui"`: ID-urile (numere, sortate) din API care nu apar în tabel;
- `"extra_in_ui"`: ID-urile (numere, sortate) din tabel care nu există în API;
- `"mismatched"`: o listă de dicționare `{"id": ..., "field": ..., "ui": ..., "api": ...}` pentru fiecare câmp diferit, sortată după `id` și apoi după `field`. Înainte de comparație, textele din UI se curăță de spațiile de la capete.

```python
# Cod de pornire – Provocarea 3
def compare_table_with_api(ui_rows: list, api_items: list) -> dict:
    # 1. Transformă rândurile din UI într-un dicționar id (int) -> {"client": ..., "status": ...}
    #    (curăță spațiile cu strip())
    # 2. Construiește același tip de dicționar pentru API
    # 3. Diferențele de chei = rânduri lipsă / în plus
    # 4. Pentru ID-urile comune, compară fiecare câmp
    pass
```

```python
# Teste de verificare – Provocarea 3
ui = [
    ("1001", "Ana Pop ", "PAID"),
    ("1002", "Dan Ilie", "PENDING"),
    ("1004", "Eva Rus", "PAID"),
]
api = [
    {"id": 1001, "client": "Ana Pop", "status": "PAID"},
    {"id": 1002, "client": "Dan Ilie", "status": "PAID"},
    {"id": 1003, "client": "Ion Matei", "status": "CANCELLED"},
]
raport = compare_table_with_api(ui, api)
assert raport["missing_in_ui"] == [1003]
assert raport["extra_in_ui"] == [1004]
assert raport["mismatched"] == [{"id": 1002, "field": "status", "ui": "PENDING", "api": "PAID"}]
assert compare_table_with_api([], []) == {"missing_in_ui": [], "extra_in_ui": [], "mismatched": []}
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** o dict comprehension pentru fiecare sursă (`{int(id_): {...} for id_, client, status in ui_rows}`), apoi operații pe seturi de chei (`ui.keys() - api.keys()` funcționează direct!). Observă spațiul de după „Ana Pop ”: dacă nu îl cureți, raportezi un fals defect.

### 6.4 Provocarea 4: raportul de performanță pe endpoint

**Scenariu:** după o rulare de teste de API, ai un log cu toate cererile trimise. Managerul de test vrea un raport scurt: pentru fiecare endpoint, câte cereri au fost, câte au eșuat și câte au depășit SLA-ul de timp.

**Cerință:** implementează `summarize_requests(entries, sla_ms)`. Fiecare intrare are cheile `"endpoint"`, `"status"` (cod HTTP) și `"ms"` (durata). Funcția returnează un dicționar cu cheile **în ordine alfabetică** a endpoint-urilor; pentru fiecare endpoint valoarea este un dicționar cu `"count"` (numărul de cereri), `"errors"` (cereri cu status 500 sau mai mare), `"max_ms"` (cea mai lungă durată) și `"sla_breaches"` (cereri cu `ms` **strict mai mare** decât `sla_ms`).

```python
# Cod de pornire – Provocarea 4
from collections import defaultdict

def summarize_requests(entries: list, sla_ms: int) -> dict:
    # 1. Grupează intrările după endpoint (defaultdict(list))
    # 2. Pentru fiecare grup calculează count, errors, max_ms, sla_breaches
    # 3. Returnează un dicționar cu endpoint-urile sortate alfabetic
    pass
```

```python
# Teste de verificare – Provocarea 4
log = [
    {"endpoint": "/orders", "status": 200, "ms": 640},
    {"endpoint": "/login",  "status": 200, "ms": 95},
    {"endpoint": "/orders", "status": 503, "ms": 3010},
    {"endpoint": "/orders", "status": 201, "ms": 1000},
    {"endpoint": "/login",  "status": 401, "ms": 88},
    {"endpoint": "/books",  "status": 200, "ms": 1500},
]
rap = summarize_requests(log, sla_ms=1000)
assert list(rap) == ["/books", "/login", "/orders"]
assert rap["/orders"] == {"count": 3, "errors": 1, "max_ms": 3010, "sla_breaches": 1}
assert rap["/login"] == {"count": 2, "errors": 0, "max_ms": 95, "sla_breaches": 0}
assert rap["/books"]["sla_breaches"] == 1
assert summarize_requests([], 500) == {}
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** după grupare, `sum(1 for e in grup if conditie)` numără elementele care îndeplinesc o condiție. Observă cererea de exact `1000` ms la `/orders`: enunțul spune „strict mai mare”, deci nu e o depășire. Un 401 nu este o eroare de server, deci nu intră la `errors`.

#### 🕵️ Ochiul de Tester: fiecare test de verificare este un caz de test

Uită-te la testele de mai sus cu ochii din QA Manual. Fiecare `assert` este un caz de test: există un caz „fericit”, unul cu **valoarea-limită** (`500.0`, `1000` ms), unul cu **date goale** (`[]`) și unul cu **date murdare** (spațiul din „Ana Pop ”). Când îți scrii propriile funcții utilitare, scrie testele în aceeași ordine: întâi cazul normal, apoi limitele, apoi golul, apoi datele imperfecte. Este exact gândirea EP + BVA, aplicată codului tău.

## Capitolul 7: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
În Sesiunea 1 am învățat „cuvintele” limbajului: tipurile de bază. În această sesiune am învățat să construim „propoziții”: colecții de date și decizii luate pe baza lor. De aici înainte, fiecare răspuns de API va fi un dicționar, fiecare tabel o listă de rânduri și fiecare suită de date de test o listă de tupluri. În Sesiunea 3 vom împacheta toată această logică în **funcții** reutilizabile, vom învăța să tratăm erorile și vom citi datele de test din fișiere.
:::


### 7.1 Recapitulare

| Concept | Ce trebuie să reții | Capcana clasică |
|---|---|---|
| `list` | ordonată, modificabilă, acceptă duplicate | `randuri[-1]` pe o listă goală |
| Alias vs. copie | `b = a` nu copiază; `copy.deepcopy()` pentru date imbricate | `[[]] * 3`; șabloane de payload poluate |
| `tuple` | imuabil, despachetare `a, b = t` | `("smoke")` nu este tuplu |
| `dict` | căutare după cheie, egal indiferent de ordine | `KeyError` pe câmpuri opționale |
| `set` | unicitate, `in` instantaneu, `-`, `&`, `^` | a te baza pe ordinea elementelor |
| `in` | subșir / element / **cheie** | `valoare in dictionar` caută în chei |
| `if` / `elif` / `else` | prima condiție adevărată câștigă | ordinea greșită a ramurilor |
| `and` / `or` | scurtcircuitare, returnează valori | `x or implicit` transformă `0` în implicit |
| `any` / `all` | aserțiuni pe colecții | `all([])` este `True` |
| `match` | tipare pe structuri (3.10+) | uitarea ramurii `case _` |
| `for`, `enumerate`, `zip` | parcurgere fără contoare manuale | `zip()` fără `strict=True` |
| `while` | polling cu limită și aserțiune finală | buclă infinită, `sleep` fix |
| Comprehensions | `[expr for x in sursa if cond]` | prea multă logică pe un rând |
| `Counter`, `defaultdict` | frecvențe și grupări | modificarea listei în timpul parcurgerii |

### 7.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 6 în compilatorul din browser, fără să te uiți la soluții.
2. **Extinde Provocarea 4**: adaugă pentru fiecare endpoint și `"avg_ms"` (media duratelor, rotunjită la o zecimală) și scrie un test nou pentru ea.
3. **Matricea de compatibilitate**: construiește un dicționar cu chei-tuplu `(browser, os)` și valori `"PASS"` / `"FAIL"` pentru 6 combinații. Scrie o comprehension care listează doar combinațiile eșuate și o aserțiune care verifică, prin diferență de seturi, că nu lipsește nicio combinație din plan.
4. **Un audit AI**: cere unui asistent AI o funcție care compară două liste de utilizatori. Verifică-l cu checklist-ul din Capitolul 5. Câte capcane ai găsit?
5. **Pregătire pentru Sesiunea 3**: soluția ta de la Provocarea 3 primește date „perfecte”. Ce s-ar întâmpla dacă un ID din UI ar fi `"10O1"` (cu litera O în loc de cifra 0)? Notează ce eroare apare. În sesiunea următoare vom învăța să o tratăm elegant.

> 💡 Știai că? Codul complet al acestei sesiuni (exemplele, codul de pornire, soluțiile și testele automate) se află în arhiva `QA_Python_Sesiunea_2_Cod_Sursa.zip`. Funcțiile din provocări sunt organizate în pachetul `src/qa_utils/`, primul modul al framework-ului pe care îl construim pe parcursul cursului.

## Capitolul Bonus: Trei Bug-uri Ascunse în Colecții, Sortări și Bucle 🕰️

::: info 🧠 Perspectivă
Structurile de date par plictisitoare până în ziua în care una dintre ele cedează în producție. Mai jos sunt trei povești reale. Una a pus în pericol aproape toate platformele web populare din 2011, alta a stat ascunsă timp de peste un deceniu într-un algoritm de sortare folosit de miliarde de dispozitive, iar a treia a început de la un singur caracter într-o condiție de oprire. Toate au o legătură directă cu ce am învățat în această sesiune.
:::


### B.1 HashDoS: când dicționarul devine o armă (decembrie 2011)

În Capitolul 2 am spus că un dicționar găsește o cheie „instantaneu”, pentru că funcția *hash* îi spune exact în ce „sertar” să caute. Asta e adevărat **în medie**. Dacă multe chei diferite ajung în **același** sertar (o *coliziune*), dicționarul trebuie să le verifice pe rând, ca pe o listă, iar căutarea devine lentă.

La **28th Chaos Communication Congress** (28C3), la Berlin, în decembrie 2011, cercetătorii Alexander Klink și Julian Wälde au arătat că funcțiile *hash* folosite atunci de multe limbaje și platforme web (PHP, Java, ASP.NET, Python și altele) erau **previzibile**. Un atacator putea calcula dinainte mii de nume de parametri care cad toate în același sertar și le putea trimite într-o singură cerere HTTP POST. Serverul, care transformă automat parametrii cererii într-un dicționar, ajungea să facă miliarde de comparații pentru o singură cerere. Câteva cereri pe secundă erau suficiente ca să țină ocupat un procesor întreg: un atac de tip *denial of service* care nu cerea o rețea de calculatoare, ci doar puțină matematică.

![Foto 6 — Un colț al expoziției comunității Blinkenarea la 28C3, Berlin, decembrie 2011](/images/sessions/python-for-testing/photos/py_s2_28c3.jpg)
<span class="image-caption">**Foto 6** — Un colț al expoziției comunității Blinkenarea la 28C3, Berlin, decembrie 2011. La aceeași ediție a congresului organizat de Chaos Computer Club a fost prezentat atacul HashDoS. Sursa: Korrupt, Wikimedia Commons, licență CC BY 4.0.</span>

Python a răspuns prin **randomizarea hash-urilor**: la fiecare pornire a interpretorului, valorile *hash* pentru texte primesc un „ingredient secret” aleator. Opțiunea a fost adăugată în versiunile de întreținere din 2012 și a devenit **implicită începând cu Python 3.3**. Variabila de mediu `PYTHONHASHSEED` controlează acest comportament.

```python
# hash() pentru numere întregi mici este stabil...
print(hash(42), hash(True))     # → 42 1

# ...dar pentru texte se schimbă de la o pornire a interpretorului la alta.
# Rulează scriptul de două ori și compară:
print(f"hash('admin') în această rulare: {hash('admin')}")

# Consecința practică: ordinea elementelor dintr-un set de texte poate varia între rulări
roluri = {"admin", "editor", "viewer", "auditor"}
print(sorted(roluri))            # → ['admin', 'auditor', 'editor', 'viewer']
```

**Lecția pentru tester:** acum știi de ce, în Capitolul 1, am afișat seturile cu `sorted()`. Ordinea „aleatoare” din seturi nu este un capriciu, ci o **măsură de securitate**. Un test care se bazează pe ea este, prin definiție, instabil. Iar în testarea de performanță și securitate, întrebarea „ce se întâmplă dacă trimit 50.000 de parametri într-o singură cerere?” este un caz de test legitim, nu o paranoia.

### B.2 TimSort: bug-ul găsit de o demonstrație matematică (februarie 2015)

Algoritmul de sortare din Python, **TimSort**, a fost scris în 2002 de Tim Peters și este atât de bun încât a fost preluat și de Java (pentru sortarea obiectelor), de platforma Android și de alte limbaje. Este, foarte probabil, unul dintre cei mai folosiți algoritmi din lume.

În 2015, o echipă de cercetători de la **CWI din Amsterdam** (Stijn de Gouw și colegii săi), chiar institutul unde s-a născut Python, a încercat să **demonstreze matematic**, cu un instrument de verificare formală numit KeY, că implementarea din Java a lui TimSort este corectă. Nu au reușit, pentru că nu era. Au descoperit că o condiție internă, care trebuia să garanteze că anumite segmente de date rămân „echilibrate”, nu era verificată complet. Pentru niște intrări foarte mari și construite special, algoritmul putea să-și depășească o structură internă de dimensiune fixă și să se oprească cu o eroare de tip „index în afara limitelor”.

Bug-ul stătea acolo de peste un deceniu. Echipa a construit un exemplu concret care îl declanșa, a propus o corecție, iar implementările din Java și din Python au fost actualizate. Testele obișnuite, oricât de multe, nu îl găsiseră, pentru că intrările care îl declanșau erau extrem de improbabile în practică.

**Lecția pentru tester:** principiul ISTQB „testarea arată prezența defectelor, nu absența lor” (QA Manual, Sesiunea 1.2) nu este o teorie abstractă. Un cod folosit de miliarde de ori pe zi poate ascunde un defect pe care niciun test nu l-a atins. Testarea bazată pe date aleatoare (*property-based testing*, cu biblioteci precum Hypothesis) și analiza formală prind exact acest tip de cazuri. Iar pentru tine, ca utilizator al lui `sorted()`, regula rămâne: ai încredere în bibliotecă, dar verifică rezultatul pe datele tale.

### B.3 Cloudbleed: un `==` în loc de `>=` (februarie 2017)

Cloudflare este o companie prin ale cărei servere trece o parte importantă din traficul web mondial. Serverele sale modifică din mers paginile HTML (de exemplu, ascund adresele de e-mail de roboți). Pentru asta folosesc un parser care parcurge textul paginii cu un „pointer” care avansează caracter cu caracter, până la sfârșitul datelor.

Condiția de oprire a buclei verifica dacă pointerul a ajuns **exact** la sfârșitul datelor (`==`). Într-o anumită combinație de HTML neterminat, pointerul sărea **peste** sfârșit, verificarea „egal” nu mai era niciodată adevărată, iar parserul continua să citească memoria de după, care conținea date ale altor utilizatori: fragmente de cookie-uri, token-uri de autentificare, mesaje private. Aceste fragmente ajungeau în paginile trimise altor vizitatori, iar unele au fost indexate de motoarele de căutare.

Problema a fost descoperită în februarie 2017 de Tavis Ormandy, cercetător la Google Project Zero. Potrivit raportului publicat de Cloudflare, scurgerile au început în septembrie 2016 și au atins un vârf între 13 și 18 februarie 2017, iar funcția vinovată a fost dezactivată în mai puțin de o oră de la anunț. O verificare `>=` în loc de `==` ar fi oprit bucla la timp.

```python
def pozitii_citite(lungime_buffer: int, pas: int, opreste) -> list:
    """Simulează un parser care avansează cu `pas` caractere la fiecare iterație."""
    p, pozitii = 0, []
    for _ in range(12):                      # plasă de siguranță: maximum 12 pași
        pozitii.append(p)
        p += pas
        if opreste(p, lungime_buffer):
            break
    return pozitii

# Bufferul are 5 caractere (pozițiile 0-4); parserul sare câte 2
cu_egal = pozitii_citite(5, 2, lambda p, n: p == n)
cu_mai_mare = pozitii_citite(5, 2, lambda p, n: p >= n)
print(cu_mai_mare)                               # → [0, 2, 4]
print([p for p in cu_egal if p >= 5][:4])        # → [6, 8, 10, 12]
```

În simulare, varianta cu `==` „citește” poziții care nu mai aparțin bufferului (6, 8, 10…) și se oprește doar datorită plasei noastre de siguranță de 12 pași. Parserul real nu avea o astfel de plasă.

**Lecția pentru tester:** este exact capcana buclelor `while` din Capitolul 4. O condiție de oprire trebuie să fie **robustă** (`>=`, nu `==`), iar o buclă trebuie să aibă mereu o limită de siguranță. Și, ca în QA Manual, valorile-limită sunt locul unde se ascund defectele: aici, „sfârșitul datelor” era o limită pe care nimeni nu o testase cu un pas mai mare de 1.

::: tip 💡 Analogia QualiAdept: „Paznicul care așteaptă un număr anume”
Imaginează-ți un paznic care are ordin să închidă poarta „când intră al 100-lea vizitator”. Dacă vizitatorii intră câte doi, numărătoarea sare de la 99 la 101, iar paznicul așteaptă la nesfârșit vizitatorul 100, cu poarta deschisă. Ordinul corect era „când au intrat **cel puțin** 100”. Asta a fost Cloudbleed: o poartă care trebuia să se închidă la o limită exactă, într-o lume în care pașii nu sunt întotdeauna de 1.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte, nu singura. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările: uneori o variantă mai scurtă este și mai fragilă, iar alteori o variantă mai lungă tratează cazuri la care nu te-ai gândit.
:::


### A.1 Soluția Provocării 1

```python
def filter_high_value_orders(orders: list, min_total: float) -> list:
    return sorted(
        o["order_id"]
        for o in orders
        if o["status"] == "completed" and o["total"] >= min_total
    )

print(filter_high_value_orders([{"order_id": "B", "status": "completed", "total": 10},
                                {"order_id": "A", "status": "completed", "total": 20}], 5))   # → ['A', 'B']
```

### A.2 Soluția Provocării 2

```python
from collections import Counter

def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    missing = sorted(set(primary_users) - set(secondary_users))
    duplicates = sorted(user for user, n in Counter(secondary_users).items() if n > 1)
    return {"missing_in_secondary": missing, "duplicates_in_secondary": duplicates}

print(find_user_discrepancies(["a", "b"], ["b", "b"]))   # → {'missing_in_secondary': ['a'], 'duplicates_in_secondary': ['b']}
```

### A.3 Soluția Provocării 3

```python
def compare_table_with_api(ui_rows: list, api_items: list) -> dict:
    fields = ("client", "status")
    ui = {int(id_.strip()): {"client": client.strip(), "status": status.strip()}
          for id_, client, status in ui_rows}
    api = {item["id"]: {f: item[f] for f in fields} for item in api_items}

    mismatched = [
        {"id": id_, "field": f, "ui": ui[id_][f], "api": api[id_][f]}
        for id_ in sorted(ui.keys() & api.keys())
        for f in sorted(fields)
        if ui[id_][f] != api[id_][f]
    ]
    return {
        "missing_in_ui": sorted(api.keys() - ui.keys()),
        "extra_in_ui": sorted(ui.keys() - api.keys()),
        "mismatched": mismatched,
    }

print(compare_table_with_api([("7", "Ana", "PAID")], [{"id": 7, "client": "Ana", "status": "PAID"}]))
# → {'missing_in_ui': [], 'extra_in_ui': [], 'mismatched': []}
```

### A.4 Soluția Provocării 4

```python
from collections import defaultdict

def summarize_requests(entries: list, sla_ms: int) -> dict:
    groups = defaultdict(list)
    for e in entries:
        groups[e["endpoint"]].append(e)

    report = {}
    for endpoint in sorted(groups):
        group = groups[endpoint]
        report[endpoint] = {
            "count": len(group),
            "errors": sum(1 for e in group if e["status"] >= 500),
            "max_ms": max(e["ms"] for e in group),
            "sla_breaches": sum(1 for e in group if e["ms"] > sla_ms),
        }
    return report

print(summarize_requests([{"endpoint": "/x", "status": 500, "ms": 1200}], 1000))
# → {'/x': {'count': 1, 'errors': 1, 'max_ms': 1200, 'sla_breaches': 1}}
```

> 💡 Știai că? În proiectul din arhiva cu codul sursă, aceste patru funcții stau în fișierul `src/qa_utils/collections_checks.py`. Din Sesiunea 5 le vom testa cu pytest, iar în Sesiunea 7 le vom folosi direct pe răspunsurile reale ale unui API.

---

<script setup>
const challenge1Initial = `def filter_high_value_orders(orders: list, min_total: float) -> list:
    # TODO: 1. Filtrează comenzile care au statusul "completed" și total >= min_total
    # TODO: 2. Extrage ID-urile acestora ("order_id")
    # TODO: 3. Returnează lista de ID-uri sortată crescător numeric
    pass

# Rulare demonstrativă:
comenzi_test = [
    {"order_id": 501, "status": "completed", "total": 120.0},
    {"order_id": 502, "status": "pending", "total": 350.0},
    {"order_id": 503, "status": "completed", "total": 45.0},
    {"order_id": 504, "status": "completed", "total": 290.0},
]
print("Comenzi de valoare mare:", filter_high_value_orders(comenzi_test, 100.0))
`

const challenge1TestCases = [
  {
    name: "Filtrare comenzi finalizate peste pragul de 100 lei",
    call: `filter_high_value_orders([
      {"order_id": 1, "status": "completed", "total": 150.0},
      {"order_id": 2, "status": "pending", "total": 500.0},
      {"order_id": 3, "status": "completed", "total": 99.9},
      {"order_id": 4, "status": "completed", "total": 250.0}
    ], 100.0)`,
    expected: [1, 4]
  },
  {
    name: "Returnare listă goală dacă nicio comandă nu întrunește criteriul",
    call: `filter_high_value_orders([
      {"order_id": 10, "status": "failed", "total": 900.0},
      {"order_id": 11, "status": "cancelled", "total": 400.0}
    ], 50.0)`,
    expected: []
  },
  {
    name: "Asigurare sortare crescătoare a ID-urilor",
    call: `filter_high_value_orders([
      {"order_id": 99, "status": "completed", "total": 300.0},
      {"order_id": 12, "status": "completed", "total": 150.0},
      {"order_id": 55, "status": "completed", "total": 200.0}
    ], 100.0)`,
    expected: [12, 55, 99]
  }
]

const challenge1Solution = `def filter_high_value_orders(orders: list, min_total: float) -> list:
    matching_ids = [
        o["order_id"]
        for o in orders
        if o.get("status") == "completed" and o.get("total", 0.0) >= min_total
    ]
    return sorted(matching_ids)
`

const challenge2Initial = `def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    # TODO: 1. Identifică utilizatorii prezenți în primary_users dar absenți din secondary_users
    # TODO: 2. Identifică numele de utilizator duplicate din secondary_users
    # TODO: 3. Returnează un dicționar cu cheile:
    #          "missing_in_secondary": listă sortată cu utilizatorii lipsă
    #          "duplicates_in_secondary": listă sortată cu utilizatorii duplicați
    pass

# Rulare demonstrativă:
primary = ["alice", "bob", "charlie", "david"]
secondary = ["alice", "bob", "bob", "eve", "charlie", "charlie"]
print("Discrepanțe identificate:", find_user_discrepancies(primary, secondary))
`

const challenge2TestCases = [
  {
    name: "Detectare utilizatori lipsă și duplicate",
    call: `find_user_discrepancies(
      ["alice", "bob", "charlie", "david"],
      ["alice", "bob", "bob", "eve", "charlie", "charlie"]
    )`,
    expected: {
      "missing_in_secondary": ["david"],
      "duplicates_in_secondary": ["bob", "charlie"]
    }
  },
  {
    name: "Sincronizare perfectă fără utilizatori lipsă sau duplicate",
    call: `find_user_discrepancies(
      ["user1", "user2"],
      ["user1", "user2"]
    )`,
    expected: {
      "missing_in_secondary": [],
      "duplicates_in_secondary": []
    }
  },
  {
    name: "Discrepanță totală între microservicii",
    call: `find_user_discrepancies(
      ["alpha", "beta"],
      ["gamma", "delta", "gamma"]
    )`,
    expected: {
      "missing_in_secondary": ["alpha", "beta"],
      "duplicates_in_secondary": ["gamma"]
    }
  }
]

const challenge2Solution = `def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    primary_set = set(primary_users)
    secondary_set = set(secondary_users)
    
    missing = sorted(list(primary_set - secondary_set))
    
    seen = set()
    duplicates = set()
    for user in secondary_users:
        if user in seen:
            duplicates.add(user)
        else:
            seen.add(user)
            
    return {
        "missing_in_secondary": missing,
        "duplicates_in_secondary": sorted(list(duplicates))
    }
`

const quick1Initial = `def get_user_role(payload: dict) -> str:
    # TODO: Extrage sigur rolul din payload["user"]["role"], fallback "guest"
    pass

print(get_user_role({"user": {"role": "qa_lead"}}))
`
const quick1TestCases = [
  {
    "name": "Payload complet cu rol",
    "call": "get_user_role({'user': {'role': 'qa_lead'}})",
    "expected": "qa_lead"
  },
  {
    "name": "Lipsește cheia role",
    "call": "get_user_role({'user': {'name': 'Ana'}})",
    "expected": "guest"
  },
  {
    "name": "Payload gol fără KeyError",
    "call": "get_user_role({})",
    "expected": "guest"
  }
]
const quick1Solution = `def get_user_role(payload: dict) -> str:
    user = payload.get("user") or {}
    return user.get("role", "guest")
`

const quick2Initial = `def find_duplicate_ids(test_ids: list) -> list:
    # TODO: Găsește ID-urile duplicate și returnează-le sortate
    pass

print(find_duplicate_ids(["TC-1", "TC-2", "TC-1", "TC-3", "TC-2"]))
`
const quick2TestCases = [
  {
    "name": "Listă cu 2 duplicate",
    "call": "find_duplicate_ids(['TC-1', 'TC-2', 'TC-1', 'TC-3', 'TC-2'])",
    "expected": [
      "TC-1",
      "TC-2"
    ]
  },
  {
    "name": "Fără duplicate",
    "call": "find_duplicate_ids(['TC-1', 'TC-2', 'TC-3'])",
    "expected": []
  },
  {
    "name": "Duplicat repetat de 3 ori",
    "call": "find_duplicate_ids(['TC-9', 'TC-9', 'TC-9'])",
    "expected": [
      "TC-9"
    ]
  }
]
const quick2Solution = `def find_duplicate_ids(test_ids: list) -> list:
    seen = set()
    duplicates = set()
    for tid in test_ids:
        if tid in seen:
            duplicates.add(tid)
        else:
            seen.add(tid)
    return sorted(duplicates)
`

const quick3Initial = `def extract_failed_endpoints(results: list) -> list:
    # TODO: Returnează lista endpoint-urilor cu status >= 400
    pass

sample = [{"endpoint": "/login", "status": 200}, {"endpoint": "/pay", "status": 500}]
print(extract_failed_endpoints(sample))
`
const quick3TestCases = [
  {
    "name": "Mix de 200, 404 și 500",
    "call": "extract_failed_endpoints([{'endpoint': '/login', 'status': 200}, {'endpoint': '/cart', 'status': 404}, {'endpoint': '/pay', 'status': 500}])",
    "expected": [
      "/cart",
      "/pay"
    ]
  },
  {
    "name": "Toate trecute (200)",
    "call": "extract_failed_endpoints([{'endpoint': '/health', 'status': 200}])",
    "expected": []
  }
]
const quick3Solution = `def extract_failed_endpoints(results: list) -> list:
    return [r["endpoint"] for r in results if r["status"] >= 400]
`
</script>

## Capitolul 6: 💻 Provocări Interactive în Compilator

Testează și aprofundează structurile de date și controlul fluxului direct în compilatorul integrat din browser.

### Provocarea 1: Filtrarea și Sortarea Comenzilor de Valoare Mare
**Scenariu:** Un API de E-commerce returnează o listă de comenzi. Ai nevoie să extragi toate comenzile finalizate cu valoare mare.  
**Cerință:** Completează `filter_high_value_orders(orders, min_total)` pentru a returna o listă sortată de `order_id`-uri unde `status == "completed"` și `total >= min_total`.

<PythonCompiler
  challenge-id="py-s2-c1"
  title="Provocarea 1: Filtrarea Comenzilor de Valoare Mare"
  description="Folosește list comprehensions, filtrarea din dicționare și sortarea pentru extragerea ID-urilor valide."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Folosește o list comprehension: [o['order_id'] for o in orders if o.get('status') == 'completed' and o.get('total', 0) >= min_total], apoi aplică sorted()."
/>

---

### Provocarea 2: Detectarea Anomaliilor de Sincronizare a Datelor
**Scenariu:** Validezi sincronizarea conturilor între două servicii. Serviciul secundar trebuie să conțină toți utilizatorii din serviciul primar, fără duplicate.  
**Cerință:** Implementează `find_user_discrepancies(primary_users, secondary_users)` care returnează un dicționar cu `"missing_in_secondary"` (utilizatori din primar care lipsesc din secundar) și `"duplicates_in_secondary"` (utilizatori care apar de mai multe ori în secundar).

<PythonCompiler
  challenge-id="py-s2-c2"
  title="Provocarea 2: Detectarea Anomaliilor de Sincronizare"
  description="Aplică operații pe seturi și mecanisme de frecvență pentru detectarea anomaliilor de sincronizare."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește set(primary) - set(secondary) pentru utilizatorii lipsă. Pentru duplicate, ține evidența unui set 'seen' în timpul parcurgerii listei secundare."
/>
