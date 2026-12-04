# Sesiunea 7: Testarea Automată a API-urilor REST cu Python

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/python-for-testing/session-7-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- legi ce ai învățat despre HTTP și Postman în QA Manual (Sesiunile 8–9) de testele automate scrise în Python;
- trimiți cereri **GET, POST, PATCH, PUT și DELETE** cu biblioteca **`requests`** și citești corect obiectul `Response`;
- folosești **headere de autentificare**: token-uri **Bearer**, chei de API, fără să pui vreun secret în cod;
- verifici un răspuns pe toate straturile: **codul de stare**, headerele, **timpul de răspuns**, structura (**JSON Schema**, cu `jsonschema`) și regulile de business;
- **serializezi** și **deserializezi** datele: din obiecte Python în JSON și înapoi, fără capcanele clasice (date calendaristice, `None`, `True`, tipuri numerice);
- construiești un **`ApiClient` propriu**, integrat cu fixture-urile pytest din Sesiunea 6, și scrii un test **end-to-end** (creare – citire – modificare – ștergere);
- simulezi erorile greu de reprodus (503, timeout) cu **`unittest.mock`** și cu un server de antrenament local;
- rezolvi patru provocări practice inspirate din proiecte reale de testare a API-urilor.
:::

> 💡 Știai că? Tot codul din această sesiune face parte din proiectul cursului, `qualiadept-python-for-testing`, și a fost rulat înainte de a fi inclus aici. Ieșirile din terminal (`$ pytest ...`) sunt cele produse de rularea efectivă a testelor. Testele de API rulează implicit pe un **server de antrenament local** (Capitolul 7), construit după răspunsurile reale ale Simple Books API, verificate în decembrie 2026. Cu opțiunea `--api-mode live` aceleași teste rulează pe API-ul real, pe internet.

---

## Capitolul 1: De la Postman la Python – Recapitulare HTTP 🌐

::: info 🧠 Perspectivă
În QA Manual (Sesiunile 8–9) ai testat API-uri cu Postman: ai trimis cereri, ai citit răspunsuri JSON, ai scris primele teste în tab-ul *Tests* și ai rulat colecții întregi cu Newman. Postman rămâne un instrument excelent pentru explorare și pentru testarea manuală a unui API. Când însă testele de API devin sute, rulează la fiecare commit și au nevoie de date pregătite, curățenie după fiecare test și integrare cu restul framework-ului (fixtures, parametrizare, configurare pe medii), codul Python devine instrumentul natural. Nu învățăm un subiect nou: luăm aceleași concepte HTTP și le scriem în cod, cu tot ce am construit în Sesiunile 5 și 6.
:::


### 1.1 De ce testăm API-ul și de ce în cod

În piramida testelor (QA Manual, Sesiunea 3), testele de API stau la mijloc: sub testele de interfață (UI), deasupra testelor unitare. Motivele pentru care o echipă investește mult în acest strat sunt practice:

- **Viteza**: un test de API durează zeci de milisecunde, unul de UI durează secunde. O suită de 500 de teste de API rulează în câteva minute.
- **Stabilitatea**: nu depinde de butoane mutate, animații sau încărcarea paginii. Dacă testul pică, de obicei e un defect real.
- **Logica de business**: aproape toate regulile importante (prețuri, stoc, drepturi de acces) se aplică în backend. Interfața doar le afișează.
- **Precizia**: poți trimite exact datele care în UI sunt imposibil de introdus (un `bookId` negativ, un câmp lipsă, un token expirat).

| Criteriu | Postman (QA Manual) | Python + pytest (acest curs) |
|---|---|---|
| Explorarea unui API nou | excelent: vizual, rapid | posibil, dar mai lent |
| Teste repetabile, la fiecare commit | Newman, în CI | `pytest`, în CI |
| Date pregătite și curățate automat | scripturi pre-request, limitate | fixtures cu `yield` (Sesiunea 6) |
| Zeci de scenarii pentru același endpoint | fișiere de date în Collection Runner | `@pytest.mark.parametrize` |
| Logică complexă, reutilizare de cod | JavaScript în fiecare request | module, clase, un `ApiClient` comun |
| Combinarea API + UI + bază de date | dificilă | naturală: același limbaj, același proiect |

![Foto 1 — Roy Fielding](/images/sessions/python-for-testing/photos/py_s7_roy_fielding.jpg)
<span class="image-caption">**Foto 1** — Roy Fielding, vorbind la conferința OSCON, unul dintre autorii specificației HTTP/1.1. În teza sa de doctorat din anul 2000 a descris stilul arhitectural **REST** (Representational State Transfer), pe care se bazează astăzi majoritatea API-urilor web: resurse identificate prin URL-uri, operații exprimate prin metodele HTTP și răspunsuri fără stare (stateless). Sursa: Phil Whitehouse, Wikimedia Commons, licență CC BY 2.0.</span>

### 1.2 Anatomia unei cereri și a unui răspuns

Fiecare interacțiune cu un API REST este o pereche: o **cerere** (request) trimisă de client și un **răspuns** (response) trimis de server.

![Fig. 1 — Anatomia unei cereri și a unui răspuns HTTP](/images/sessions/python-for-testing/py_s7/fig01_http_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomia unei cereri și a unui răspuns HTTP:</span>

- **Cererea** are o **metodă** (`POST`), un **URL** (adresa resursei, eventual cu parametri de query după `?`), **headere** (metadate: tipul conținutului, autentificarea) și, opțional, un **corp** (body), de obicei JSON.
- **Răspunsul** are un **cod de stare** (`201 Created`), **headere** (de exemplu `Content-Type: application/json`) și, opțional, un corp.
- **Un test bun verifică toate cele trei părți ale răspunsului**, nu doar codul de stare (Capitolul 4).

API-ul pe care îl folosim în această sesiune este **Simple Books API** (`https://simple-books-api.click`), un API public, creat special pentru exersarea testării: o librărie online cu cărți și comenzi. Este același tip de API pe care l-ai explorat cu Postman. Endpoint-urile lui, verificate în decembrie 2026:

| Metodă și cale | Ce face | Autentificare |
|---|---|---|
| `GET /status` | starea API-ului: `{"status": "OK"}` | nu |
| `GET /books` | lista cărților; filtre opționale `type` (`fiction` / `non-fiction`) și `limit` (1–20) | nu |
| `GET /books/{id}` | detaliile unei cărți | nu |
| `POST /api-clients/` | înregistrează un client (`clientName`, `clientEmail`) și primește un `accessToken` | nu |
| `POST /orders` | plasează o comandă (`bookId`, `customerName`) | da (Bearer) |
| `GET /orders` | comenzile clientului autentificat | da |
| `GET /orders/{orderId}` | o comandă | da |
| `PATCH /orders/{orderId}` | modifică numele clientului din comandă | da |
| `DELETE /orders/{orderId}` | șterge comanda | da |

### 1.3 Codurile de stare: ce ne spune serverul

Codul de stare este primul lucru pe care îl verifici, dar și cel mai ușor de verificat greșit. Cifra de la început spune **clasa** răspunsului.

![Fig. 2 — Clasele de coduri de stare HTTP, cu exemple din Simple Books API](/images/sessions/python-for-testing/py_s7/fig02_status_codes.png)
<span class="image-caption">**Fig. 2** — Clasele de coduri de stare HTTP, cu exemple din Simple Books API:</span>

- **2xx – succes**: `200 OK` (citire), `201 Created` (comandă creată), `204 No Content` (modificare sau ștergere reușită, fără corp în răspuns).
- **3xx – redirecționare**: resursa e în altă parte. `requests` urmează automat redirecționările (cu excepția cererilor `HEAD`); lista lor rămâne în `response.history`.
- **4xx – eroarea clientului**: cererea e greșită. `400` (date invalide), `401` (lipsește autentificarea sau e invalidă), `403` (autentificat, dar fără drept), `404` (resursa nu există), `409` (conflict: emailul e deja înregistrat).
- **5xx – eroarea serverului**: cererea poate fi corectă, dar serverul a eșuat. `500`, `502`, `503`, `504`. Acestea sunt singurele pe care uneori merită să le **reîncerci** (Capitolul 7).

Răspunsurile reale ale Simple Books API pentru câteva situații tipice, pe care le vom transforma în teste:

| Cerere | Cod | Corpul răspunsului |
|---|---|---|
| `GET /books?limit=21` | 400 | `{"error": "Invalid value for query parameter 'limit'. Cannot be greater than 20."}` |
| `GET /books/999` | 404 | `{"error": "No book with id 999"}` |
| `GET /orders` fără token | 401 | `{"error": "Missing Authorization header."}` |
| `POST /api-clients/` cu un email deja folosit | 409 | `{"error": "API client already registered. Try a different email."}` |
| `POST /orders` pentru cartea 2 (fără stoc) | 404 | `{"error": "This book is not in stock. Try again later."}` |
| `DELETE /orders/{id}` reușit | 204 | (fără corp) |

### 1.4 Metodele HTTP și operațiile CRUD

Cele patru operații de bază asupra datelor (**C**reate, **R**ead, **U**pdate, **D**elete) au corespondent direct în metodele HTTP.

![Fig. 3 — Operațiile CRUD și metodele HTTP în Simple Books API](/images/sessions/python-for-testing/py_s7/fig03_crud_methods.png)
<span class="image-caption">**Fig. 3** — Operațiile CRUD și metodele HTTP în Simple Books API:</span>

- **`POST` creează** o resursă nouă: `POST /orders` → `201` și `orderId`.
- **`GET` citește**, fără să modifice nimic. Este **sigur** (safe) și **idempotent**: îl poți repeta de oricâte ori.
- **`PUT` înlocuiește** resursa întreagă, **`PATCH` modifică** doar câmpurile trimise. Simple Books API acceptă doar `PATCH` pe comenzi; un `PUT` primește `404` („The resource could not be found. Check your endpoint and request method.”), lucru pe care îl vom verifica într-un test.
- **`DELETE` șterge**. Este idempotent ca efect: după prima ștergere, comanda nu mai există, oricâte cereri ai trimite. Răspunsul se schimbă totuși: prima cerere primește `204`, următoarele `404`.

> 💡 Știai că? **Idempotența** contează enorm în testare. O cerere idempotentă (`GET`, `PUT`, `DELETE`) poate fi reîncercată în siguranță după o eroare de rețea. Un `POST` repetat poate crea **două** comenzi. De aceea, în Capitolul 7, mecanismul de reîncercare se folosește cu grijă pentru `POST`.

### 1.5 De la Postman la pytest: aceleași concepte, alt instrument

![Fig. 4 — De la Postman la pytest: corespondența conceptelor](/images/sessions/python-for-testing/py_s7/fig04_postman_vs_python.png)
<span class="image-caption">**Fig. 4** — De la Postman la pytest: corespondența conceptelor:</span>

- **Colecția** Postman devine un **modul de teste** (`tests/api/test_orders_e2e.py`); fiecare request cu testele lui devine o funcție `test_...`.
- **Environment-ul** Postman (`{{baseUrl}}`, `{{token}}`) devine **configurația pe medii** din Sesiunea 6 (`config/staging.json`) și **variabilele de mediu** pentru secrete.
- **Scripturile pre-request** devin **fixture-uri**: înregistrarea clientului, obținerea token-ului, crearea unei comenzi.
- **Tab-ul Tests** (`pm.expect(...)`) devine **`assert`**.
- **Newman în CI** devine **`pytest` în CI** (Sesiunea 10).

**Matricea de Decizie QualiAdept: Postman sau Python?**

| Situația | Alegerea recomandată | De ce |
|---|---|---|
| Explorezi un API nou, documentația e incompletă | Postman | vezi imediat răspunsurile, fără cod |
| Reproduci rapid un defect raportat | Postman (sau `curl`) | o singură cerere, salvată în colecție |
| Suita de regresie a API-ului, rulată la fiecare commit | Python + pytest | fixtures, parametrizare, rapoarte, CI |
| Testul are nevoie de date pregătite și curățate | Python + pytest | fixture-uri cu `yield` |
| Testul combină API, UI și baza de date | Python + pytest | același limbaj și același proiect |
| Echipa nu scrie cod, dar vrea teste repetabile | Postman + Newman | barieră mai mică la început |

::: tip 💡 Analogia QualiAdept: „Chelnerul din restaurant”
Un API seamănă cu chelnerul dintr-un restaurant. Tu (clientul) nu intri în bucătărie: îi spui chelnerului ce vrei, într-un format pe care amândoi îl înțelegeți (meniul = documentația API-ului). Chelnerul duce comanda la bucătărie (serverul) și îți aduce fie farfuria (`200`), fie o veste (`404`: „nu mai avem supa zilei”). Testerul de API verifică chelnerul: aduce exact ce s-a comandat? Spune clar când ceva lipsește? Refuză comenzile celor care nu au rezervare (`401`)? Nu îi dă unui client nota de plată a altei mese?
:::


#### 🕵️ Ochiul de Tester: documentația versus realitate

Când am verificat Simple Books API pentru acest curs, două comportamente nu apăreau în documentație: `GET /books?limit=abc` nu este respins, ci ignorat (API-ul returnează toate cărțile, cu `200`), iar un `bookId` trimis ca text (`"1"` în loc de `1`) este acceptat. Nu sunt neapărat defecte, dar sunt **comportamente nedocumentate**. Un tester bun le notează și întreabă echipa: este intenționat? Testele automate care fixează comportamentul actual ar trebui să existe doar după ce răspunsul e clar.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul API pe care l-ai testat în Postman. Care dintre testele tale verificau **doar** codul de stare? Ce ar fi trebuit să mai verifice pentru a prinde un răspuns `200 OK` cu un corp greșit?

---

## Capitolul 2: Biblioteca requests – Primele Cereri din Python 📡

::: info 🧠 Perspectivă
`requests` este biblioteca HTTP standard de facto a ecosistemului Python: simplă, bine documentată și folosită peste tot, de la scripturi mici până la framework-uri de testare mari. Motto-ul ei este „HTTP for Humans”. Am fixat versiunea în `requirements.txt` încă din Sesiunea 6 (`requests==2.34.2`). În acest capitol trimitem primele cereri și învățăm să citim un răspuns ca un tester: nu „a mers?”, ci „ce anume a răspuns serverul?”.
:::


### 2.1 Primul GET

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/status", timeout=10)
print(response.status_code)               # → 200
print(response.json())                    # → {'status': 'OK'}
print(response.headers["Content-Type"])   # → application/json
```

- **`requests.get(url, timeout=10)`** trimite cererea și **așteaptă** răspunsul (cel mult 10 secunde).
- **`response.status_code`** este un număr întreg: îl compari cu `==`, nu cu text.
- **`response.json()`** transformă corpul JSON într-un dicționar sau o listă Python (deserializare, Capitolul 5).
- **`response.headers`** este un dicționar care **nu ține cont de majuscule**: `headers["content-type"]` și `headers["Content-Type"]` returnează aceeași valoare.

### 2.2 Obiectul Response, pe îndelete

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books/1", timeout=10)
book = response.json()
print(response.ok, response.reason)                   # → True OK
print(type(book).__name__, len(book), "câmpuri")      # → dict 15 câmpuri
print(book["name"], "|", book["author"])              # → The Russian | James Patterson and James O. Born
print(book["price"], type(book["price"]).__name__)    # → 12.98 float
print(book["current-stock"] >= 0)                     # → True
print(response.elapsed.total_seconds() < 5)           # → True
```

| Atribut / metodă | Ce conține | Atenție |
|---|---|---|
| `status_code` | codul de stare (`200`, `404`) | verifică-l mereu cu valoarea **exactă** |
| `ok` | `True` pentru orice cod sub 400 | prea permisiv pentru o aserțiune: și `302` este `ok` |
| `reason` | textul codului (`OK`, `Not Found`) | util în mesajele de eroare |
| `headers` | headerele răspunsului | dicționar insensibil la majuscule |
| `json()` | corpul, deserializat | aruncă o eroare dacă corpul nu e JSON (de exemplu la `204`) |
| `text` / `content` | corpul ca text / ca bytes | util când răspunsul nu e JSON |
| `elapsed` | timpul până la primirea headerelor | un `timedelta`: `.total_seconds()` |
| `url` | URL-ul final, cu parametrii | arată exact ce s-a trimis |
| `request` | cererea trimisă (metodă, URL, headere, corp) | indispensabil la depanare |

> 💡 Știai că? Cheia `current-stock` conține o cratimă, deci nu poate fi atribut Python (`book.current-stock` ar însemna o scădere). Din acest motiv, răspunsurile JSON se citesc cu paranteze pătrate: `book["current-stock"]`. În Capitolul 5 vom transforma aceste dicționare în obiecte cu nume Python curate.

### 2.3 Parametrii de query: `params=`

Nu construi URL-uri lipind text. `requests` construiește corect șirul de query, inclusiv codificarea caracterelor speciale:

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books", params={"type": "fiction", "limit": 2}, timeout=10)
print(response.url)                              # → https://simple-books-api.click/books?type=fiction&limit=2
print([b["name"] for b in response.json()])      # → ['The Russian', 'The Vanishing Half']
print({b["type"] for b in response.json()})      # → {'fiction'}
```

### 2.4 Timeout-ul: nu este opțional

Fără parametrul `timeout`, `requests` așteaptă **la nesfârșit** un server care nu răspunde. În testare, asta înseamnă un pipeline CI blocat ore întregi, fără niciun mesaj de eroare. Regula QualiAdept este simplă: **orice cerere are timeout**. Valoarea poate fi un număr (aceeași limită pentru conectare și pentru citire) sau o pereche `(conectare, citire)`, de exemplu `timeout=(3.05, 10)`. În framework-ul nostru, timeout-ul vine din configurația mediului (`config.timeout`, Sesiunea 6) și este aplicat automat de `ApiClient` (Capitolul 6).

### 2.5 Erorile: codul de stare nu este o excepție

Un aspect care surprinde mulți începători: un răspuns `404` sau `500` **nu** aruncă o excepție în `requests`. Cererea a reușit din punct de vedere tehnic (serverul a răspuns), iar decizia îți aparține:

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books/999", timeout=10)
print(response.status_code, response.json())    # → 404 {'error': 'No book with id 999'}
try:
    response.raise_for_status()
except requests.HTTPError as error:
    print("HTTPError:", error)
# → HTTPError: 404 Client Error: Not Found for url: https://simple-books-api.click/books/999
```

| Situația | Ce se întâmplă în `requests` |
|---|---|
| Serverul răspunde cu orice cod (inclusiv 4xx, 5xx) | primești un `Response` normal |
| Apelezi `raise_for_status()` pe un 4xx/5xx | `requests.HTTPError` |
| Serverul nu există sau refuză conexiunea | `requests.ConnectionError` |
| Serverul nu răspunde în timpul dat | `requests.Timeout` |
| Corpul nu este JSON și apelezi `.json()` | `requests.JSONDecodeError` |

În **testele** de API, de regulă **nu** folosim `raise_for_status()`: vrem să verificăm explicit codul așteptat, inclusiv pentru scenariile negative (`assert response.status_code == 404`). În **fixture-uri** și în codul de pregătire a datelor, în schimb, o eroare trebuie să oprească imediat testul, cu un mesaj clar.

### 2.6 `requests.Session`: conexiuni refolosite și setări comune

Fiecare apel `requests.get(...)` deschide o conexiune nouă. Un obiect `Session` păstrează conexiunea deschisă între cereri (keep-alive) și permite setări comune, aplicate tuturor cererilor:

```python
import requests

BASE_URL = "https://simple-books-api.click"

with requests.Session() as session:
    session.headers.update({"Accept": "application/json"})
    for book_id in (1, 3, 4):
        response = session.get(f"{BASE_URL}/books/{book_id}", timeout=10)
        print(book_id, response.status_code, response.json()["name"])
# → 1 200 The Russian
# → 3 200 The Vanishing Half
# → 4 200 The Midnight Library
```

![Foto 2 — O centrală telefonică manuală, cu operatoare](/images/sessions/python-for-testing/photos/py_s7_switchboard.jpg)
<span class="image-caption">**Foto 2** — O centrală telefonică manuală, cu operatoare. Fiecare apel cerea stabilirea unei conexiuni fizice, cu un cablu. Și în HTTP, stabilirea conexiunii (inclusiv negocierea TLS pentru HTTPS) costă timp; o `Session` o păstrează deschisă și o refolosește pentru cererile următoare, de aceea o suită care folosește o sesiune comună rulează vizibil mai repede. Sursa: U.S. National Archives, Wikimedia Commons, domeniu public.</span>

::: tip 💡 Analogia QualiAdept: „Abonamentul la sală”
Fără sesiune, fiecare cerere e ca o intrare cu bilet la sală: stai la coadă, arăți actul, primești cheia de la vestiar. Cu o sesiune ai abonament: te recunosc la intrare și mergi direct la aparate. Rezultatul antrenamentului e același, dar pierzi mult mai puțin timp la recepție.
:::


#### 🕵️ Ochiul de Tester: `response.ok` și `json()` pe un răspuns gol

Două aserțiuni care par corecte, dar nu sunt. `assert response.ok` acceptă și un `201` acolo unde te așteptai la `200`, și chiar un `302` către o pagină de login. Iar `response.json()` pe un `204 No Content` aruncă o eroare de decodare, care face testul să pice cu un mesaj derutant. Verifică întâi codul exact, apoi, doar dacă există un corp, citește JSON-ul.

#### 🧪 Exercițiu de reflexie

Rulează pe calculatorul tău primul exemplu de la 2.1 de trei ori și notează `response.elapsed`. Variază? Ce prag de timp ai pune într-un test automat ca să nu pice din cauza unei variații normale de rețea?

---

## Capitolul 3: Autentificarea – Token-uri, Headere și Chei de API 🔑

::: info 🧠 Perspectivă
Endpoint-urile publice sunt rare în aplicațiile reale. Aproape orice operație care modifică date cere ca serverul să știe **cine** face cererea (autentificare) și **ce are voie** să facă (autorizare). Pentru un tester, autentificarea are două fețe: este o **precondiție** a testelor funcționale (fără token nu poți plasa o comandă) și este o **zonă de testare în sine**, una dintre cele mai sensibile din perspectiva securității. Incidentele din Capitolul Bonus arată ce se întâmplă când a doua față este ignorată.
:::


### 3.1 Fluxul de autentificare din Simple Books API

![Fig. 5 — Fluxul de autentificare cu token Bearer în Simple Books API](/images/sessions/python-for-testing/py_s7/fig05_auth_flow.png)
<span class="image-caption">**Fig. 5** — Fluxul de autentificare cu token Bearer în Simple Books API:</span>

- **Pasul 1**: clientul se înregistrează cu `POST /api-clients/` și primește un `accessToken` (valabil 7 zile, conform documentației).
- **Pasul 2**: fiecare cerere protejată trimite headerul `Authorization: Bearer <token>`.
- **Fără header** răspunsul este `401` („Missing Authorization header.”), cu un **token greșit** tot `401` („Invalid bearer token.”).
- **Același email nu se poate înregistra de două ori** (`409`). În teste generăm de aceea un email unic la fiecare rulare.

Tot fluxul, în Python, cu `requests`:

```python
import uuid

import requests

BASE_URL = "https://simple-books-api.click"

email = f"qa.{uuid.uuid4().hex[:8]}@example.com"          # unic la fiecare rulare
r = requests.post(f"{BASE_URL}/api-clients/", json={"clientName": "QualiAdept Python", "clientEmail": email}, timeout=10)
print(r.status_code, list(r.json()))                       # → 201 ['accessToken']
headers = {"Authorization": f"Bearer {r.json()['accessToken']}"}

r = requests.post(f"{BASE_URL}/orders", json={"bookId": 1, "customerName": "Ana Popescu"}, headers=headers, timeout=10)
print(r.status_code, r.json()["created"])                  # → 201 True
order_id = r.json()["orderId"]

r = requests.get(f"{BASE_URL}/orders/{order_id}", headers=headers, timeout=10)
print(r.json()["customerName"], r.json()["quantity"])      # → Ana Popescu 1

r = requests.delete(f"{BASE_URL}/orders/{order_id}", headers=headers, timeout=10)
print(r.status_code, repr(r.text))                         # → 204 ''

r = requests.get(f"{BASE_URL}/orders", timeout=10)         # fără token
print(r.status_code, r.json())                             # → 401 {'error': 'Missing Authorization header.'}
```

Observă că **nu afișăm niciodată token-ul**. Un token tipărit în consolă ajunge în logurile CI, iar logurile CI sunt citite de mult mai mulți oameni decât codul.

### 3.2 Headerul `Authorization` și celelalte forme de autentificare

| Mecanism | Cum arată cererea | Unde îl întâlnești | Atenție la testare |
|---|---|---|---|
| **Bearer token** | `Authorization: Bearer eyJhbGciOi...` | API-uri moderne, OAuth 2.0, JWT | expirarea, token-ul altui utilizator, token-ul revocat |
| **Basic auth** | `Authorization: Basic YWRtaW46cGFyb2xh` (utilizator:parolă în Base64) | sisteme interne, mai vechi | Base64 **nu** este criptare: doar prin HTTPS |
| **Cheie de API în header** | `X-API-Key: 3f9a...` | servicii publice, integrări între sisteme | cheia este, practic, o parolă permanentă |
| **Cheie de API în URL** | `GET /data?api_key=3f9a...` | API-uri vechi | URL-urile ajung în loguri și în istoricul browserului: de evitat |
| **Cookie de sesiune** | `Cookie: session=abc...` | aplicații web cu login în pagină | Sesiunea 8, cu Selenium |

Cu `requests`, varianta Basic are o scurtătură: `requests.get(url, auth=("utilizator", "parola"), timeout=10)`. Pentru Bearer și cheile de API construim noi headerul, exact ca mai sus.

### 3.3 Token-ul nu stă în cod

În Sesiunea 6 am stabilit regula: **niciun secret în Git**. Pentru API, fixture-ul care furnizează token-ul o aplică astfel: dacă variabila de mediu `QA_API_TOKEN` există (pusă de pipeline-ul CI din „secrets”), o folosește; dacă nu, înregistrează un client nou, **o singură dată pe rulare** (scope `session`, Sesiunea 6):

```python
# fișier: tests/api/conftest.py
@pytest.fixture(scope="session")
def api_token(api):
    """Token-ul de acces: din QA_API_TOKEN sau, dacă lipsește, un client nou, înregistrat o dată pe sesiune."""
    token = os.environ.get("QA_API_TOKEN")
    if token:
        return token
    response = api.register_client("QualiAdept Python", f"qa.{uuid.uuid4().hex[:12]}@example.com")
    assert response.status_code == 201, response.text
    return response.json()["accessToken"]
```

- **`scope="session"`**: token-ul e valabil 7 zile, deci nu are sens să înregistrăm un client nou pentru fiecare test.
- **`uuid.uuid4().hex[:12]`** generează un email unic, ca să evităm `409` la rulările următoare.
- **`assert ... , response.text`**: dacă înregistrarea eșuează, mesajul arată exact ce a răspuns serverul. Un fixture care eșuează **tăcut** produce zeci de teste roșii fără nicio explicație.

### 3.4 Testele negative de autentificare

Testele de autentificare sunt, în mare parte, **teste negative**: verificăm că serverul **refuză** ce trebuie refuzat, cu codul și mesajul corecte.

```python
# fișier: tests/api/test_auth.py
"""Autentificarea: înregistrarea clientului și token-ul Bearer (Sesiunea 7, Capitolul 3)."""
import uuid

import pytest

pytestmark = pytest.mark.api


def unique_email():
    return f"qa.{uuid.uuid4().hex[:12]}@example.com"


@pytest.mark.security
def test_orders_require_a_token(api):
    response = api.list_orders()
    assert response.status_code == 401
    assert response.json() == {"error": "Missing Authorization header."}


@pytest.mark.security
def test_invalid_token_is_rejected(api):
    response = api.request("GET", "/orders", headers={"Authorization": "Bearer token-inventat"})
    assert response.status_code == 401
    assert response.json() == {"error": "Invalid bearer token."}


def test_register_returns_a_token(api):
    response = api.register_client("QualiAdept Python", unique_email())
    assert response.status_code == 201
    token = response.json()["accessToken"]
    assert isinstance(token, str) and len(token) >= 32


def test_same_email_cannot_register_twice(api):
    email = unique_email()
    assert api.register_client("QualiAdept Python", email).status_code == 201
    second = api.register_client("QualiAdept Python", email)
    assert second.status_code == 409
    assert "already registered" in second.json()["error"]


@pytest.mark.parametrize(
    "name, email, message",
    [
        ("Q", unique_email(), "Invalid or missing client name."),
        ("QualiAdept Python", "nu-e-email", "Invalid or missing client email."),
    ],
    ids=["nume-prea-scurt", "email-invalid"],
)
def test_register_validation(api, name, email, message):
    response = api.register_client(name, email)
    assert response.status_code == 400
    assert response.json()["error"] == message


@pytest.mark.security
def test_orders_are_private_to_each_client(api, auth_api, order_factory):
    order_id = order_factory(book_id=3, customer_name="Ion Pop")
    other_token = api.register_client("Alt client", unique_email()).json()["accessToken"]
    response = api.request("GET", f"/orders/{order_id}", headers={"Authorization": f"Bearer {other_token}"})
    assert response.status_code == 404            # nu 200: comanda altui client nu „există” pentru el
    assert auth_api.get_order(order_id).status_code == 200
```

```text
$ pytest -v tests/api/test_auth.py
======================== test session starts =========================
collected 7 items

tests/api/test_auth.py::test_orders_require_a_token PASSED      [ 14%]
tests/api/test_auth.py::test_invalid_token_is_rejected PASSED   [ 28%]
tests/api/test_auth.py::test_register_returns_a_token PASSED    [ 42%]
tests/api/test_auth.py::test_same_email_cannot_register_twice PASSED [ 57%]
tests/api/test_auth.py::test_register_validation[nume-prea-scurt] PASSED [ 71%]
tests/api/test_auth.py::test_register_validation[email-invalid] PASSED [ 85%]
tests/api/test_auth.py::test_orders_are_private_to_each_client PASSED [100%]

========================= 7 passed in 0.15s ==========================
```

- **`test_orders_require_a_token`** și **`test_invalid_token_is_rejected`** verifică ambele forme de `401`, inclusiv mesajul exact.
- **`test_same_email_cannot_register_twice`** verifică regula de unicitate (`409`).
- **`test_register_validation`** este parametrizat (Sesiunea 6) cu ID-uri lizibile: un nume de un singur caracter și un email invalid. Ambele reguli au fost verificate pe API-ul real.
- **`test_orders_are_private_to_each_client`** este cel mai important test din fișier, explicat mai jos.

### 3.5 Autentificare nu înseamnă autorizare

Autentificarea răspunde la întrebarea „cine ești?”, autorizarea la „ai voie să faci asta?”. Un API poate avea o autentificare impecabilă și totuși să permită oricărui utilizator autentificat să citească datele **altui** utilizator, doar schimbând un ID în URL. Defectul are un nume consacrat: **IDOR** (Insecure Direct Object Reference), iar în clasamentul OWASP API Security Top 10 apare pe primul loc, ca **Broken Object Level Authorization**.

În `test_orders_are_private_to_each_client`, clientul A creează o comandă, iar clientul B, cu propriul token valid, încearcă să o citească. Simple Books API răspunde `404`, nu `200` și nici `403`. Alegerea lui `404` este deliberată și corectă din punct de vedere al securității: un `403` ar confirma că o comandă cu acel ID **există**, deci ar oferi o informație unui atacator.

![Foto 3 — Un card de acces pentru o cameră de hotel](/images/sessions/python-for-testing/photos/py_s7_hotel_keycard.jpg)
<span class="image-caption">**Foto 3** — Un card de acces pentru o cameră de hotel. Cardul dovedește că ești oaspete al hotelului (autentificare), dar deschide doar camera ta (autorizare) și expiră la data plecării. Un token Bearer funcționează la fel. Sursa: Jackie, Wikimedia Commons, licență CC BY-SA 3.0.</span>

::: tip 💡 Analogia QualiAdept: „Cardul de hotel”
La recepție îți arăți buletinul o singură dată și primești un card (token-ul). De acum înainte, nimeni nu-ți mai cere buletinul: ușa citește cardul. Un hotel bun are trei reguli pe care le verifică și testerul: cardul deschide **doar** camera ta, nu și camera vecinului; cardul **expiră** la plecare; un card pierdut se poate **anula**. Dacă oricare cameră se deschide cu orice card valid, hotelul are o problemă gravă, chiar dacă recepția verifică impecabil buletinele.
:::


#### 🕵️ Ochiul de Tester: 401, 403 sau 404?

Confuzia dintre aceste coduri este frecventă și în API-uri, și în rapoartele de defecte. **401 Unauthorized** înseamnă, de fapt, „neautentificat”: lipsește token-ul sau e invalid. **403 Forbidden** înseamnă „știu cine ești, dar nu ai voie”. **404** poate ascunde intenționat existența unei resurse private, ca în Simple Books API. Ce contează pentru tester: comportamentul trebuie să fie **documentat și consecvent**, iar datele altui utilizator nu trebuie să apară niciodată în răspuns, oricare ar fi codul.

#### 🧪 Exercițiu de reflexie

Pentru o aplicație pe care o cunoști (un magazin online, o aplicație bancară), scrie trei scenarii de tip IDOR: ce ID-uri apar în URL-uri sau în corpul cererilor și ce s-ar întâmpla dacă un utilizator le-ar schimba?

---


## Capitolul 4: Validarea Răspunsurilor – Mai Mult decât Codul de Stare ✅

::: info 🧠 Perspectivă
„Testul verifică doar că întoarce 200” este, probabil, cea mai frecventă slăbiciune a suitelor de teste de API. Un server poate răspunde `200 OK` cu un corp gol, cu un mesaj de eroare, cu prețul `0` sau cu datele altui client. Tot ce am învățat în QA Manual despre rezultatul așteptat (Sesiunea 2) se aplică aici: un caz de test bun descrie **complet** ce înseamnă un răspuns corect. În acest capitol construim verificările strat cu strat, de la cele mai simple la cele mai valoroase.
:::


### 4.1 Straturile verificării

![Fig. 6 — Straturile verificării unui răspuns de API](/images/sessions/python-for-testing/py_s7/fig06_validation_layers.png)
<span class="image-caption">**Fig. 6** — Straturile verificării unui răspuns de API:</span>

- **Codul de stare**: valoarea exactă (`== 201`), nu „orice succes”.
- **Headerele**: în primul rând `Content-Type`; uneori headerele de cache, de securitate sau de paginare.
- **Timpul de răspuns**: un prag rezonabil, care prinde degradările evidente.
- **Structura**: câmpurile obligatorii, tipurile lor, valorile permise; aici intervine **JSON Schema**.
- **Valorile**: datele concrete (numele cărții, numele clientului din comandă).
- **Regulile de business**: stocul, drepturile de acces, consecvența între endpoint-uri (comanda creată apare în listă).

Cu cât urci mai sus, cu atât verificarea e mai valoroasă, dar și mai specifică. O suită bună le combină: fiecare test verifică codul și structura, iar testele dedicate verifică regulile.

### 4.2 Codul de stare și headerele

```python
# fișier: tests/api/test_books.py
@pytest.mark.smoke
def test_status_is_ok(api):
    response = api.status()
    assert response.status_code == 200
    assert response.json() == {"status": "OK"}


def test_books_list_is_json(api):
    response = api.list_books()
    assert response.status_code == 200
    assert response.headers["Content-Type"].startswith("application/json")
    books = response.json()
    assert isinstance(books, list) and books, "lista de cărți nu trebuie să fie goală"
```

- **`startswith("application/json")`**, nu `==`: unele servere adaugă setul de caractere (`application/json; charset=utf-8`), iar testul nu trebuie să pice din cauza asta.
- **`isinstance(books, list) and books`**: verificăm și tipul, și faptul că lista nu e goală. O listă goală ar trece multe alte verificări fără să observăm.

### 4.3 Timpul de răspuns

```python
# fișier: tests/api/test_books.py
def test_response_time_is_acceptable(api):
    response = api.list_books()
    assert response.elapsed.total_seconds() < 2.0, f"răspuns lent: {response.elapsed.total_seconds():.2f} s"
```

`response.elapsed` măsoară timpul de la trimiterea cererii până la primirea headerelor răspunsului. Un astfel de test **nu este un test de performanță**: nu măsoară comportamentul sub încărcare și nu înlocuiește instrumente precum JMeter sau Locust. Este o **plasă de siguranță**: dacă un endpoint care răspundea în 300 ms începe brusc să răspundă în 5 secunde, vrei să afli la următorul commit, nu de la clienți. Pragul se alege cu marjă (aici 2 secunde, pentru un API care răspunde de obicei în 300–700 ms), altfel testul devine instabil (flaky).

### 4.4 Valorile și regulile: parametrizarea din Sesiunea 6, aplicată pe API

Filtrele și limitele sunt terenul ideal pentru analiza valorilor-limită (QA Manual, Sesiunea 5): `limit` acceptă valori de la 1 la 20, deci testăm 1, 2, 20 (valide) și 0, 21 (invalide).

```python
# fișier: tests/api/test_books.py
@pytest.mark.parametrize("book_type", ["fiction", "non-fiction"])
def test_filter_by_type(api, book_type):
    books = api.list_books(book_type=book_type).json()
    assert books, f"nicio carte de tipul {book_type}"
    assert {b["type"] for b in books} == {book_type}


@pytest.mark.parametrize("limit, expected_count", [(1, 1), (2, 2), (20, 6)], ids=["limita-1", "limita-2", "limita-max-20"])
def test_valid_limit(api, limit, expected_count):
    response = api.list_books(limit=limit)
    assert response.status_code == 200
    assert len(response.json()) == expected_count


@pytest.mark.parametrize(
    "params, message",
    [
        ({"limit": 0}, "Must be greater than 0"),
        ({"limit": 21}, "Cannot be greater than 20"),
        ({"book_type": "poetry"}, "Must be one of: fiction, non-fiction"),
    ],
    ids=["limita-0", "limita-21", "tip-necunoscut"],
)
def test_invalid_query_is_rejected(api, params, message):
    response = api.list_books(**params)
    assert response.status_code == 400
    assert message in response.json()["error"]


@pytest.mark.parametrize(
    "book_id, status, message",
    [(999, 404, "No book with id 999"), ("abc", 400, "The book id must be a number.")],
    ids=["inexistent", "nenumeric"],
)
def test_book_errors(api, book_id, status, message):
    response = api.get_book(book_id)
    assert response.status_code == status
    assert response.json() == {"error": message}
```

```text
$ pytest -v tests/api/test_books.py
======================== test session starts =========================
collected 14 items

tests/api/test_books.py::test_status_is_ok PASSED               [  7%]
tests/api/test_books.py::test_books_list_is_json PASSED         [ 14%]
tests/api/test_books.py::test_filter_by_type[fiction] PASSED    [ 21%]
tests/api/test_books.py::test_filter_by_type[non-fiction] PASSED [ 28%]
tests/api/test_books.py::test_valid_limit[limita-1] PASSED      [ 35%]
tests/api/test_books.py::test_valid_limit[limita-2] PASSED      [ 42%]
tests/api/test_books.py::test_valid_limit[limita-max-20] PASSED [ 50%]
tests/api/test_books.py::test_invalid_query_is_rejected[limita-0] PASSED [ 57%]
tests/api/test_books.py::test_invalid_query_is_rejected[limita-21] PASSED [ 64%]
tests/api/test_books.py::test_invalid_query_is_rejected[tip-necunoscut] PASSED [ 71%]
tests/api/test_books.py::test_book_detail PASSED                [ 78%]
tests/api/test_books.py::test_book_errors[inexistent] PASSED    [ 85%]
tests/api/test_books.py::test_book_errors[nenumeric] PASSED     [ 92%]
tests/api/test_books.py::test_response_time_is_acceptable PASSED [100%]

========================= 14 passed in 0.09s =========================
```

- **`test_valid_limit[limita-max-20]`** așteaptă 6 cărți: limita maximă nu este numărul de rezultate, ci un plafon. Catalogul are în prezent 6 cărți.
- **Mesajele de eroare sunt verificate** (`"Cannot be greater than 20" in ...`). Un `400` cu mesajul greșit este tot un defect: clientul API-ului nu va ști ce să corecteze.
- **`test_book_errors[nenumeric]`** descoperă o diferență subtilă: un ID care nu e număr primește `400`, nu `404`. Ambele sunt rezonabile, dar testul fixează comportamentul ales.

> 💡 Știai că? Aserțiunea `assert {b["type"] for b in books} == {book_type}` verifică **două** lucruri dintr-odată: că toate cărțile au tipul cerut și că lista nu e goală (o mulțime goală nu ar fi egală cu `{"fiction"}`). Mulțimile Python sunt un instrument excelent pentru aserțiunile pe colecții.

### 4.5 JSON Schema: contractul structurii

Să verifici câmp cu câmp, cu `assert`, fiecare răspuns este obositor și ușor de uitat. **JSON Schema** este un standard pentru descrierea structurii unui document JSON: ce câmpuri sunt obligatorii, ce tip are fiecare, ce valori sunt permise. Schema devine un **contract** scris, pe care îl validează biblioteca `jsonschema`.

![Fig. 7 — O schemă JSON și documentul pe care îl validează](/images/sessions/python-for-testing/py_s7/fig07_json_schema.png)
<span class="image-caption">**Fig. 7** — O schemă JSON și documentul pe care îl validează:</span>

- **`required`** listează câmpurile obligatorii; un câmp lipsă produce eroarea „... is a required property”.
- **`properties`** descrie fiecare câmp: tipul (`integer`, `string`, `number`, `boolean`), valorile permise (`enum`), limitele (`minimum`, `exclusiveMinimum`), formatul (`pattern`).
- **`additionalProperties: false`** interzice câmpurile nedeclarate. E util pentru răspunsurile mici și stabile, dar prea strict pentru cele mari, care evoluează.
- **Validarea** returnează prima eroare găsită (`validate`) sau toate erorile (`iter_errors`).

Schema detaliilor unei cărți, din proiectul cursului:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Book detail (GET /books/{id})",
  "type": "object",
  "required": [
    "id",
    "name",
    "type",
    "available",
    "author",
    "isbn",
    "price",
    "current-stock"
  ],
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "name": {
      "type": "string",
      "minLength": 1
    },
    "type": {
      "enum": [
        "fiction",
        "non-fiction"
      ]
    },
    "available": {
      "type": "boolean"
    },
    "author": {
      "type": "string",
      "minLength": 1
    },
    "isbn": {
      "type": "string",
      "pattern": "^[0-9]{9}[0-9X]$"
    },
    "price": {
      "type": "number",
      "exclusiveMinimum": 0
    },
    "current-stock": {
      "type": "integer",
      "minimum": 0
    }
  }
}
```

Și validarea, direct din Python:

```python
import jsonschema
import requests

BASE_URL = "https://simple-books-api.click"

schema = {
    "type": "object",
    "required": ["id", "name", "isbn", "price"],
    "properties": {"id": {"type": "integer"}, "isbn": {"type": "string"}, "price": {"type": "number"}},
}
jsonschema.validate(requests.get(f"{BASE_URL}/books/1", timeout=10).json(), schema)
print("cartea 1: validă")                                  # → cartea 1: validă

book2 = requests.get(f"{BASE_URL}/books/2", timeout=10).json()
try:
    jsonschema.validate(book2, schema)
except jsonschema.ValidationError as error:
    print("ValidationError:", error.message)               # → ValidationError: 'isbn' is a required property
    print("regula încălcată:", error.validator)            # → regula încălcată: required

wrong = {"id": 1, "name": "The Russian", "isbn": "1780899475", "price": "12.98"}
errors = list(jsonschema.Draft202012Validator(schema).iter_errors(wrong))
print([(list(e.path), e.message) for e in errors])         # → [(['price'], "'12.98' is not of type 'number'")]
```

- **`error.message`** explică problema în cuvinte; **`error.path`** arată unde se află (aici, câmpul `price`).
- **`iter_errors`** adună **toate** erorile, nu doar prima: util în rapoarte.
- **Un preț trimis ca text (`"12.98"`)** este o eroare clasică de serializare, pe care un `assert book["price"] > 0` nu ar prinde-o (ar arunca `TypeError`, nu un mesaj clar).

### 4.6 Schemele în pytest și un defect real

În proiect, schemele stau în folderul `schemas/`, iar un fixture le încarcă după nume:

```python
# fișier: tests/api/conftest.py
@pytest.fixture(scope="session")
def schema():
    """Încarcă o schemă JSON din folderul schemas/, după nume."""
    def _load(name):
        return json.loads((SCHEMAS_DIR / f"{name}.json").read_text(encoding="utf-8"))
    return _load
```

```python
# fișier: tests/api/test_schemas.py
"""Validarea structurii răspunsurilor cu JSON Schema (Sesiunea 7, Capitolul 4)."""
import jsonschema
import pytest

pytestmark = pytest.mark.api


def test_every_book_in_the_list_matches_the_schema(api, schema):
    book_schema = schema("book_summary")
    for book in api.list_books().json():
        jsonschema.validate(book, book_schema)


MISSING_ISBN = pytest.mark.xfail(reason="BUG-API-7: lipsește câmpul isbn")


@pytest.mark.parametrize("book_id", [1, *[pytest.param(i, marks=MISSING_ISBN) for i in (2, 3, 4, 5, 6)]])
def test_book_detail_matches_the_schema(api, schema, book_id):
    jsonschema.validate(api.get_book(book_id).json(), schema("book_detail"))


def test_order_matches_the_schema(auth_api, order_factory, schema):
    order_id = order_factory()
    jsonschema.validate(auth_api.get_order(order_id).json(), schema("order"))


def test_errors_have_a_consistent_shape(api, schema):
    for response in (api.get_book(999), api.list_books(limit=0), api.list_orders()):
        jsonschema.validate(response.json(), schema("error"))
```

```text
$ pytest -v tests/api/test_schemas.py
======================== test session starts =========================
collected 9 items

tests/api/test_schemas.py::test_every_book_in_the_list_matches_the_schema PASSED [ 11%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[1] PASSED [ 22%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[2] XFAIL [ 33%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[3] XFAIL [ 44%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[4] XFAIL [ 55%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[5] XFAIL [ 66%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[6] XFAIL [ 77%]
tests/api/test_schemas.py::test_order_matches_the_schema PASSED [ 88%]
tests/api/test_schemas.py::test_errors_have_a_consistent_shape PASSED [100%]

==================== 4 passed, 5 xfailed in 0.17s ====================
```

Rezultatul merită citit cu atenție: **doar cartea 1 respectă schema**. Pentru cărțile 2–6, API-ul real (verificat în decembrie 2026) nu trimite câmpul `isbn`. Am găsit, așadar, un defect de date real, cu un singur test parametrizat. L-am marcat `xfail` cu un identificator de defect (`BUG-API-7`), exact ca în Sesiunea 6. Iar pentru că proiectul are `xfail_strict = true`, în ziua în care API-ul va fi corectat, testele vor deveni `XPASS`, deci vor pica, iar cineva va trebui să scoată marcajul. Defectul cunoscut nu rămâne uitat în suită.

![Foto 4 — Un catalog cu fișe dintr-o bibliotecă](/images/sessions/python-for-testing/photos/py_s7_card_catalog.jpg)
<span class="image-caption">**Foto 4** — Un catalog cu fișe dintr-o bibliotecă. Fiecare fișă are aceleași rubrici, în aceeași ordine: autor, titlu, cotă. Bibliotecarul poate găsi orice carte tocmai pentru că toate fișele respectă același „schema”. O fișă fără cotă este o carte pierdută în raft. Sursa: TBurmeister (WMF), Wikimedia Commons, licență CC BY-SA 4.0.</span>

::: tip 💡 Analogia QualiAdept: „Formularul tipizat”
O schemă JSON este ca un formular tipizat de la ghișeu: rubricile obligatorii sunt marcate cu asterisc, la „data nașterii” se scrie o dată, nu un nume, la „sex” se bifează una dintre opțiuni. Funcționarul nu citește conținutul formularului ca să vadă dacă e complet: verifică întâi rubricile. Validarea cu schemă face același lucru, automat, pentru fiecare răspuns.
:::


#### 🕵️ Ochiul de Tester: câmpurile care nu ar trebui să existe

Uită-te încă o dată la detaliile cărții 1 din Capitolul 2: răspunsul are 15 câmpuri, printre care `PK`, `SK`, `GSI1PK` și `GSI1SK`. Acestea sunt **chei interne ale bazei de date** (sunt specifice Amazon DynamoDB), scăpate în răspunsul public. Nu sunt un risc grav aici, dar în alt context ar putea dezvălui structura internă a sistemului, iar orice client care începe să depindă de ele va avea probleme la prima schimbare a bazei de date. O schemă cu `additionalProperties: false` le-ar semnala imediat. În Provocarea 2 vei scrie exact această verificare.

#### 🧪 Exercițiu de reflexie

Scrie (pe hârtie) schema JSON pentru răspunsul `POST /orders` (`{"created": true, "orderId": "..."}`). Ce tip are `created`? Ce regulă ai pune pentru `orderId`, știind că API-ul generează ID-uri de 21 de caractere?

---

## Capitolul 5: Serializare și Deserializare – Din Python în JSON și Înapoi 🔄

::: info 🧠 Perspectivă
Orice test de API traduce în permanență între două lumi: obiectele Python din test (dicționare, liste, `True`, `None`, `datetime`) și textul JSON care circulă pe rețea. Traducerea Python → JSON se numește **serializare**, iar JSON → Python **deserializare**. Cele mai multe defecte de integrare dintre sisteme apar exact aici: un preț trimis ca text, o dată în alt fus orar, un câmp `camelCase` scris `snake_case`.
:::


### 5.1 Corespondența tipurilor

![Fig. 8 — Drumul datelor: de la obiectul Python la cererea HTTP și înapoi](/images/sessions/python-for-testing/py_s7/fig08_serialization.png)
<span class="image-caption">**Fig. 8** — Drumul datelor: de la obiectul Python la cererea HTTP și înapoi:</span>

- **Serializarea** (`json.dumps`, sau `json=` în `requests`) transformă dicționarul în text JSON, trimis în corpul cererii.
- **Deserializarea** (`json.loads`, sau `response.json()`) transformă textul primit înapoi în dicționare și liste.
- **Modelele** (dataclasses) sunt un strat opțional, dar foarte util: dau nume Python curate câmpurilor și centralizează conversiile.

```python
import json

order = {"bookId": 1, "customerName": "Ana Popescu", "gift": True, "note": None, "tags": ("cadou", "urgent")}
text = json.dumps(order)
print(text)
# → {"bookId": 1, "customerName": "Ana Popescu", "gift": true, "note": null, "tags": ["cadou", "urgent"]}
back = json.loads(text)
print(back == order)                                       # → False
print(back["tags"], type(back["tags"]).__name__)           # → ['cadou', 'urgent'] list
print(json.dumps({"nume": "Ștefan"}))                      # → {"nume": "\u0218tefan"}
print(json.dumps({"nume": "Ștefan"}, ensure_ascii=False))  # → {"nume": "Ștefan"}
```

| Python | JSON | Observație |
|---|---|---|
| `dict` | object `{}` | cheile devin întotdeauna text: `{1: "a"}` → `{"1": "a"}` |
| `list`, `tuple` | array `[]` | un tuplu revine ca **listă**, de aici `back == order` → `False` |
| `str` | string | diacriticele devin `\uXXXX`, dacă nu folosești `ensure_ascii=False` |
| `int`, `float` | number | JSON nu are tipuri separate pentru întregi și zecimale |
| `True` / `False` | `true` / `false` | litere mici în JSON |
| `None` | `null` | |
| `datetime`, `Decimal`, `set` | (niciunul) | `TypeError`: trebuie convertite explicit |

### 5.2 Datele calendaristice

JSON nu are un tip pentru date. API-urile folosesc, de obicei, fie un text în format ISO 8601, fie un număr (secunde sau milisecunde de la 1 ianuarie 1970). Simple Books API le folosește pe amândouă în același răspuns: `"created": "2025-07-11T13:11:30.804Z"` și `"timestamp": 1752239490804`.

```python
import json
from datetime import datetime, timezone

try:
    json.dumps({"created": datetime(2026, 12, 4, tzinfo=timezone.utc)})
except TypeError as error:
    print("TypeError:", error)          # → TypeError: Object of type datetime is not JSON serializable
print(json.dumps({"created": datetime(2026, 12, 4, tzinfo=timezone.utc).isoformat()}))
# → {"created": "2026-12-04T00:00:00+00:00"}

timestamp_ms = 1752239490804
print(datetime.fromtimestamp(timestamp_ms / 1000, tz=timezone.utc).isoformat())
# → 2025-07-11T13:11:30.804000+00:00
```

Ultimul rând confirmă că cele două câmpuri ale API-ului descriu același moment: `timestamp` este în **milisecunde** (de aceea împărțim la 1000), iar `Z` din `created` înseamnă UTC. Fără `tz=timezone.utc`, Python ar folosi fusul orar al calculatorului, iar testul ar da rezultate diferite pe laptopul tău (București, UTC+2) și pe serverul CI (de obicei UTC).

### 5.3 `json=` versus `data=` în `requests`

```python
import requests

payload = {"bookId": 1, "customerName": "Ana Popescu"}
as_json = requests.Request("POST", "https://simple-books-api.click/orders", json=payload).prepare()
as_form = requests.Request("POST", "https://simple-books-api.click/orders", data=payload).prepare()
print(as_json.headers["Content-Type"], "|", as_json.body)
# → application/json | b'{"bookId": 1, "customerName": "Ana Popescu"}'
print(as_form.headers["Content-Type"], "|", as_form.body)
# → application/x-www-form-urlencoded | bookId=1&customerName=Ana+Popescu
```

- **`json=payload`** serializează dicționarul în JSON **și** pune headerul `Content-Type: application/json`. Pentru API-urile REST, aproape întotdeauna asta vrei.
- **`data=payload`** trimite datele ca formular HTML. Un API JSON le respinge, de obicei cu `400`, iar greșeala e greu de observat: în cod, cele două variante diferă prin patru litere.
- **`requests.Request(...).prepare()`** construiește cererea **fără să o trimită**: un instrument excelent pentru a înțelege (și a testa) exact ce pleacă pe rețea.

### 5.4 Modelele: dataclasses pentru cereri și răspunsuri

```python
# fișier: src/api/models.py
"""Modelele de date ale API-ului: serializare (Python → JSON) și deserializare (JSON → Python)."""
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class OrderRequest:
    book_id: int
    customer_name: str

    def to_json(self) -> dict:
        """Numele câmpurilor din Python (snake_case) devin cele din API (camelCase)."""
        return {"bookId": self.book_id, "customerName": self.customer_name}


@dataclass(frozen=True)
class Order:
    id: str
    book_id: int
    customer_name: str
    quantity: int
    created_at: datetime

    @classmethod
    def from_json(cls, data: dict) -> "Order":
        return cls(
            id=data["id"],
            book_id=int(data["bookId"]),
            customer_name=data["customerName"],
            quantity=data["quantity"],
            created_at=datetime.fromtimestamp(data["timestamp"] / 1000, tz=timezone.utc),
        )
```

- **`OrderRequest.to_json()`** face traducerea numelor: în Python scriem `customer_name` (convenția PEP 8, Sesiunea 1), API-ul așteaptă `customerName`. Traducerea stă într-un singur loc.
- **`Order.from_json()`** face deserializarea completă: `int(...)` pentru `bookId`, conversia `timestamp` → `datetime` în UTC.
- **`frozen=True`**: un obiect primit de la server nu ar trebui modificat de test din greșeală (Sesiunea 6, `EnvConfig`).

```python
# fișier: tests/api/test_models.py
"""Serializare și deserializare: din Python în JSON și înapoi (Sesiunea 7, Capitolul 5)."""
from datetime import timezone

import pytest

from src.api.models import Order, OrderRequest

pytestmark = pytest.mark.api


def test_order_request_uses_the_api_field_names():
    assert OrderRequest(1, "Ana Popescu").to_json() == {"bookId": 1, "customerName": "Ana Popescu"}


def test_order_round_trip(auth_api, order_factory):
    payload = OrderRequest(5, "Ioana Marin").to_json()
    response = auth_api.request("POST", "/orders", json=payload)
    order = Order.from_json(auth_api.get_order(response.json()["orderId"]).json())
    auth_api.delete_order(order.id)
    assert (order.book_id, order.customer_name) == (5, "Ioana Marin")
    assert order.created_at.tzinfo is timezone.utc
```

::: tip 💡 Analogia QualiAdept: „Valiza la aeroport”
Serializarea este felul în care îți faci valiza: hainele (obiectele Python) nu pot călători așa cum stau în dulap, trebuie împachetate după regulile companiei aeriene (formatul JSON). La destinație, despachetezi (deserializare). Problemele apar exact la reguli: lichidele (`datetime`) nu trec de control fără o pungă specială (`isoformat()`), iar ce era împăturit într-un fel poate ieși altfel din valiză (un tuplu devine listă).
:::


#### 🕵️ Ochiul de Tester: tipurile „îngăduitoare”

Am observat în Capitolul 1 că Simple Books API acceptă `"bookId": "1"` (text) la fel ca `1` (număr). Pentru un client e comod, dar pentru tester este o întrebare: ce se întâmplă cu `"1.5"`, cu `" 1"`, cu `"1e3"`? Un API îngăduitor are, de regulă, mai multe cazuri-limită decât unul strict. Notează-le ca scenarii de explorat și discută-le cu echipa înainte de a le transforma în teste.

#### 🧪 Exercițiu de reflexie

Un API returnează prețul `12.98`. În Python, `0.1 + 0.2 == 0.3` este `False`, din cauza felului în care calculatorul reprezintă numerele zecimale. Cum ai compara, într-un test, totalul unei comenzi de trei cărți (`12.98 + 16.2 + 15.6`) cu valoarea așteptată `44.78`? Ce unealtă din pytest ai folosi? (Indiciu: `pytest.approx`.)

---

## Capitolul 6: Un ApiClient Propriu, Integrat cu Fixtures 🏗️

::: info 🧠 Perspectivă
Până acum fiecare exemplu repeta aceleași lucruri: URL-ul de bază, timeout-ul, headerul de autentificare. Într-o suită de 300 de teste, repetiția devine o problemă reală: dacă se schimbă adresa mediului sau formatul token-ului, modifici 300 de locuri. Soluția este un **client API** propriu, un strat subțire peste `requests`, care ține aceste detalii într-un singur loc. Combinat cu fixture-urile din Sesiunea 6, transformă un test de API într-o poveste scurtă și lizibilă.
:::


### 6.1 Straturile unui framework de testare a API-ului

![Fig. 9 — Straturile framework-ului: de la test la rețea](/images/sessions/python-for-testing/py_s7/fig09_client_layers.png)
<span class="image-caption">**Fig. 9** — Straturile framework-ului: de la test la rețea:</span>

- **Testul** descrie **ce** se verifică, în limbajul domeniului: „creez o comandă, o citesc, o șterg”.
- **Fixture-urile** pregătesc contextul: clientul, token-ul, datele de test.
- **`SimpleBooksClient`** știe **cum** se vorbește cu API-ul: căi, metode, headere, timeout.
- **`requests.Session`** se ocupă de transport: conexiuni, TLS, cookie-uri.
- **La capăt** se află fie API-ul real, pe internet, fie serverul de antrenament local (Capitolul 7). Testul nu știe și nici nu trebuie să știe care dintre ele.

### 6.2 Clientul

```python
# fișier: src/api/client.py
"""Clientul HTTP al framework-ului pentru Simple Books API (Sesiunea 7)."""
import requests

DEFAULT_TIMEOUT = 10


class SimpleBooksClient:
    """Un strat subțire peste requests: URL-ul de bază, timeout-ul și token-ul stau într-un singur loc."""

    def __init__(self, base_url: str, token: str | None = None, timeout: float = DEFAULT_TIMEOUT,
                 session: requests.Session | None = None):
        self.base_url = base_url.rstrip("/")
        self.token = token
        self.timeout = timeout
        self.session = session or requests.Session()

    def request(self, method: str, path: str, **kwargs) -> requests.Response:
        kwargs.setdefault("timeout", self.timeout)
        headers = {"Accept": "application/json", **kwargs.pop("headers", {})}
        if self.token and "Authorization" not in headers:
            headers["Authorization"] = f"Bearer {self.token}"
        return self.session.request(method, f"{self.base_url}{path}", headers=headers, **kwargs)

    # --- endpoint-uri publice
    def status(self):
        return self.request("GET", "/status")

    def list_books(self, book_type=None, limit=None):
        params = {k: v for k, v in {"type": book_type, "limit": limit}.items() if v is not None}
        return self.request("GET", "/books", params=params)

    def get_book(self, book_id):
        return self.request("GET", f"/books/{book_id}")

    def register_client(self, name: str, email: str):
        return self.request("POST", "/api-clients/", json={"clientName": name, "clientEmail": email})

    # --- endpoint-uri care cer autentificare
    def create_order(self, book_id, customer_name):
        return self.request("POST", "/orders", json={"bookId": book_id, "customerName": customer_name})

    def list_orders(self):
        return self.request("GET", "/orders")

    def get_order(self, order_id):
        return self.request("GET", f"/orders/{order_id}")

    def update_order(self, order_id, customer_name):
        return self.request("PATCH", f"/orders/{order_id}", json={"customerName": customer_name})

    def delete_order(self, order_id):
        return self.request("DELETE", f"/orders/{order_id}")
```

- **`request()`** este singurul loc prin care trece orice cerere: aplică `timeout`-ul implicit, headerul `Accept` și token-ul. Testele pot trimite totuși orice cerere „brută” (`api.request("PUT", ...)`), pentru scenariile negative.
- **Metodele de domeniu** (`create_order`, `get_book`) returnează obiectul `Response` **întreg**, nu doar JSON-ul. Pentru un client de producție ai alege altfel, dar un client de **testare** trebuie să lase testul să verifice codul de stare, headerele și timpul.
- **Token-ul este al clientului, nu al sesiunii**: este adăugat fiecărei cereri a clientului autentificat, fără să fie scris în `session.headers`. Motivul îl vedem la 6.5.

### 6.3 Fixture-urile de API

Fixture-urile stau în `tests/api/conftest.py`, deci sunt vizibile doar testelor de API (ierarhia `conftest.py`, Sesiunea 6). Opțiunea de linie de comandă `--api-mode` stă însă în `conftest.py` de la rădăcina proiectului, pentru că pytest citește hook-ul `pytest_addoption` doar din fișierele `conftest.py` de la rădăcină:

```python
# fișier: conftest.py
def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Mediul de test: dev, staging sau prod (implicit: QA_ENV sau staging)",
    )
    parser.addoption(
        "--api-mode", action="store", default="fake", choices=("fake", "live"),
        help="fake = API-ul simulat local, fără rețea (implicit); live = Simple Books API real",
    )
```

```python
# fișier: tests/api/conftest.py
"""Fixture-urile pentru testele de API REST (Sesiunea 7)."""
import json
import os
import uuid
from pathlib import Path

import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.fake_simple_books import FakeSimpleBooksAPI

SCHEMAS_DIR = Path(__file__).resolve().parents[2] / "schemas"


@pytest.fixture(scope="session")
def api_session(request, config):
    """O singură sesiune HTTP pentru toată rularea (conexiuni refolosite)."""
    session = requests.Session()
    if request.config.getoption("--api-mode") == "fake":
        session.mount(config.api_base_url, FakeSimpleBooksAPI())
    yield session
    session.close()


@pytest.fixture(scope="session")
def api(api_session, config):
    """Client FĂRĂ autentificare, pentru endpoint-urile publice."""
    return SimpleBooksClient(config.api_base_url, timeout=config.timeout, session=api_session)


@pytest.fixture(scope="session")
def api_token(api):
    """Token-ul de acces: din QA_API_TOKEN sau, dacă lipsește, un client nou, înregistrat o dată pe sesiune."""
    token = os.environ.get("QA_API_TOKEN")
    if token:
        return token
    response = api.register_client("QualiAdept Python", f"qa.{uuid.uuid4().hex[:12]}@example.com")
    assert response.status_code == 201, response.text
    return response.json()["accessToken"]


@pytest.fixture(scope="session")
def auth_api(api_session, config, api_token):
    """Client autentificat (Bearer token), pe aceeași sesiune HTTP."""
    return SimpleBooksClient(config.api_base_url, token=api_token, timeout=config.timeout, session=api_session)


@pytest.fixture
def order_factory(auth_api):
    """Fabrică de comenzi: le șterge prin API pe toate la finalul testului."""
    created = []

    def _create(book_id=1, customer_name="Ana Popescu"):
        response = auth_api.create_order(book_id, customer_name)
        assert response.status_code == 201, response.text
        order_id = response.json()["orderId"]
        created.append(order_id)
        return order_id

    yield _create
    for order_id in created:
        auth_api.delete_order(order_id)      # 204 sau 404, dacă testul a șters-o deja


@pytest.fixture(scope="session")
def schema():
    """Încarcă o schemă JSON din folderul schemas/, după nume."""
    def _load(name):
        return json.loads((SCHEMAS_DIR / f"{name}.json").read_text(encoding="utf-8"))
    return _load
```

![Fig. 10 — Graful fixture-urilor de API](/images/sessions/python-for-testing/py_s7/fig10_api_fixture_graph.png)
<span class="image-caption">**Fig. 10** — Graful fixture-urilor de API:</span>

- **`config`** (Sesiunea 6) dă URL-ul de bază și timeout-ul mediului ales cu `--env`.
- **`api_session`** creează o singură sesiune HTTP pe rulare; în modul `fake` montează serverul de antrenament local pe adresa API-ului.
- **`api`** (fără token) și **`auth_api`** (cu token) folosesc aceeași sesiune, deci aceleași conexiuni.
- **`order_factory`** este un **fixture fabrică** (Sesiunea 6): creează câte comenzi îi cere testul și le **șterge prin API** la final, chiar dacă testul pică.

### 6.4 Testul end-to-end: creare – citire – modificare – ștergere

![Fig. 11 — Ciclul de viață al unei comenzi, verificat de testul E2E](/images/sessions/python-for-testing/py_s7/fig11_e2e_lifecycle.png)
<span class="image-caption">**Fig. 11** — Ciclul de viață al unei comenzi, verificat de testul E2E:</span>

- **Fiecare pas verifică** și codul de stare, și efectul: după `PATCH`, un `GET` confirmă noul nume.
- **Ultimul pas este la fel de important ca primul**: după `DELETE`, comanda trebuie să **nu mai existe** (`404`). Un `204` fără verificarea dispariției nu demonstrează nimic.
- **Testul E2E nu folosește `order_factory`**: ștergerea face parte din ce testăm. Celelalte teste, care doar au nevoie de o comandă, o primesc de la fabrică.

```python
# fișier: tests/api/test_orders_e2e.py
"""Fluxul complet al unei comenzi: creare, citire, modificare, ștergere (Sesiunea 7, Capitolul 6)."""
import pytest

pytestmark = pytest.mark.api


@pytest.mark.smoke
def test_order_lifecycle(auth_api):
    created = auth_api.create_order(1, "Ana Popescu")
    assert created.status_code == 201
    order_id = created.json()["orderId"]

    order = auth_api.get_order(order_id).json()
    assert (order["bookId"], order["customerName"], order["quantity"]) == (1, "Ana Popescu", 1)

    assert auth_api.update_order(order_id, "Ana Ionescu").status_code == 204
    assert auth_api.get_order(order_id).json()["customerName"] == "Ana Ionescu"

    deleted = auth_api.delete_order(order_id)
    assert deleted.status_code == 204
    assert deleted.text == ""                       # 204 No Content: fără corp

    missing = auth_api.get_order(order_id)
    assert missing.status_code == 404
    assert missing.json() == {"error": f"No order with id {order_id}."}


def test_new_order_appears_in_the_list(auth_api, order_factory):
    order_id = order_factory(book_id=4, customer_name="Maria Ionescu")
    ids = [o["id"] for o in auth_api.list_orders().json()]
    assert order_id in ids


@pytest.mark.parametrize(
    "payload, status, message",
    [
        ({"customerName": "Ana Popescu"}, 400, "Invalid or missing bookId."),
        ({"bookId": 999, "customerName": "Ana Popescu"}, 400, "Invalid or missing bookId."),
        ({"bookId": 1}, 400, "Invalid or missing customer name."),
        ({"bookId": 1, "customerName": "A"}, 400, "Invalid or missing customer name."),
        ({"bookId": 2, "customerName": "Ana Popescu"}, 404, "This book is not in stock. Try again later."),
    ],
    ids=["fara-bookId", "carte-inexistenta", "fara-nume", "nume-1-caracter", "carte-indisponibila"],
)
def test_order_validation(auth_api, payload, status, message):
    response = auth_api.request("POST", "/orders", json=payload)
    assert response.status_code == status
    assert response.json() == {"error": message}


def test_put_is_not_supported(auth_api, order_factory):
    order_id = order_factory()
    response = auth_api.request("PUT", f"/orders/{order_id}", json={"customerName": "Alt Nume"})
    assert response.status_code == 404
```

```text
$ pytest -v tests/api/test_orders_e2e.py
======================== test session starts =========================
collected 8 items

tests/api/test_orders_e2e.py::test_order_lifecycle PASSED       [ 12%]
tests/api/test_orders_e2e.py::test_new_order_appears_in_the_list PASSED [ 25%]
tests/api/test_orders_e2e.py::test_order_validation[fara-bookId] PASSED [ 37%]
tests/api/test_orders_e2e.py::test_order_validation[carte-inexistenta] PASSED [ 50%]
tests/api/test_orders_e2e.py::test_order_validation[fara-nume] PASSED [ 62%]
tests/api/test_orders_e2e.py::test_order_validation[nume-1-caracter] PASSED [ 75%]
tests/api/test_orders_e2e.py::test_order_validation[carte-indisponibila] PASSED [ 87%]
tests/api/test_orders_e2e.py::test_put_is_not_supported PASSED  [100%]

========================= 8 passed in 0.10s ==========================
```

- **`test_order_validation`** acoperă, cu cinci rânduri de parametri, toate regulile de validare pe care le-am verificat pe API-ul real: lipsa `bookId`, o carte inexistentă, lipsa numelui, un nume de un singur caracter, o carte fără stoc.
- **`test_put_is_not_supported`** documentează că API-ul acceptă doar `PATCH`. Dacă într-o zi echipa adaugă `PUT`, testul pică și obligă la o decizie conștientă: actualizăm testul și documentația.

### 6.5 Capcana token-ului „lipit” de sesiune

O scurtătură tentantă: scrii token-ul o singură dată în `session.headers` și toate cererile îl vor trimite automat. Problema este exact cuvântul „toate”:

```python
# fișier: examples/s7/test_header_leak.py
"""Demonstrație (Capitolul 6): token-ul pus în sesiunea comună ajunge și în cererile „publice”."""
from src.api.client import SimpleBooksClient


def test_naive_shared_session_leaks_the_token(fake_api):
    token = fake_api.register_client("QualiAdept", "leak.demo@example.com").json()["accessToken"]
    fake_api.session.headers["Authorization"] = f"Bearer {token}"     # scurtătura „comodă”
    response = fake_api.status()                                      # o cerere publică
    leaked = "Authorization" in response.request.headers
    assert not leaked, "cererea publică a trimis token-ul!"


def test_token_per_client_does_not_leak(fake_api):
    token = fake_api.register_client("QualiAdept", "safe.demo@example.com").json()["accessToken"]
    private = SimpleBooksClient(fake_api.base_url, token=token, session=fake_api.session)
    assert private.list_orders().status_code == 200                   # clientul privat are acces
    response = fake_api.status()                                      # clientul public, aceeași sesiune
    leaked = "Authorization" in response.request.headers
    assert not leaked
```

```text
$ pytest -v examples/s7/test_header_leak.py
======================== test session starts =========================
collected 2 items

examples/s7/test_header_leak.py::test_naive_shared_session_leaks_the_token FAILED [ 50%]
examples/s7/test_header_leak.py::test_token_per_client_does_not_leak PASSED [100%]

============================== FAILURES ==============================
_____________ test_naive_shared_session_leaks_the_token ______________
AssertionError: cererea publică a trimis token-ul!
====================== short test summary info =======================
FAILED examples/s7/test_header_leak.py::test_naive_shared_session_leaks_the_token - AssertionError: cererea publică a trimis token-ul!

==================== 1 failed, 1 passed in 0.09s =====================
```

Primul test pică intenționat: după scurtătură, și cererile clientului **public** trimit token-ul. Într-o suită reală, consecințele sunt două. Testele negative (cele care verifică `401` fără token) **trec din greșeală**, pentru că token-ul ajunge oricum în cerere, iar testul de securitate nu mai verifică nimic. Iar token-ul ajunge la orice adresă contactată prin acea sesiune. Al doilea test arată soluția din `SimpleBooksClient`: token-ul este atașat de **client**, iar sesiunea rămâne curată.

### 6.6 Rularea pe API-ul real

Toate testele de API rulează implicit pe serverul de antrenament local, fără rețea. Pe calculatorul tău, aceleași teste rulează pe Simple Books API real cu o singură opțiune:

```bash
pytest tests/api --api-mode live                # API-ul real, pe internet
pytest tests/api --api-mode live -m smoke       # doar testele smoke, pe API-ul real
set QA_API_TOKEN=...                            # Windows (macOS/Linux: export QA_API_TOKEN=...)
pytest tests/api --api-mode live                # folosește token-ul existent, fără înregistrare nouă
```

Structura proiectului la finalul Sesiunii 7 (fișierele noi sunt marcate cu `← S7`):

```text
qualiadept-python-for-testing/
├── conftest.py                  ← S7: opțiunea --api-mode
├── pytest.ini                   ← S7: markerul api
├── requirements.txt
├── config/                      dev.json, staging.json, prod.json
├── data/                        users.json, login_cases.json
├── schemas/                     ← S7: book_summary, book_detail, order, error (.json)
├── src/
│   ├── qa_utils/                auth.py, config.py
│   └── api/                     ← S7
│       ├── client.py            SimpleBooksClient
│       ├── models.py            OrderRequest, Order
│       ├── retry.py             call_with_retry
│       └── fake_simple_books.py serverul de antrenament local
├── tests/
│   ├── unit/                    testele din Sesiunea 6
│   └── api/                     ← S7: conftest.py + 6 fișiere de teste
└── examples/s7/                 ← S7: demonstrațiile și variantele pytest ale provocărilor
```

::: tip 💡 Analogia QualiAdept: „Telecomanda universală”
Fără client API, fiecare test e ca un om care deschide televizorul și leagă firele cu mâna ca să schimbe canalul. Cu un client, are o telecomandă: un buton „Comandă nouă”, un buton „Șterge comanda”. Dacă se schimbă televizorul (adresa mediului, formatul token-ului), schimbi telecomanda, nu reînveți fiecare om să lege fire.
:::


#### 🕵️ Ochiul de Tester: un client care „ajută” prea mult

Tentația, când scrii un client, este să-l faci „inteligent”: reîncearcă automat orice eroare, transformă orice `404` în `None`, aruncă excepții pentru orice `4xx`. Într-un client de producție poate fi bine; într-un client de **testare** ascunde exact ce vrei să vezi. Clientul nostru este intenționat „prost”: trimite cererea și returnează răspunsul așa cum este. Deciziile rămân în test, unde se văd.

#### 🧪 Exercițiu de reflexie

Adaugă (pe hârtie) în `SimpleBooksClient` o metodă pentru un endpoint nou, `GET /orders?customerName=...`. Ce teste ai scrie pentru ea și care ar fi primul test negativ?

---

## Capitolul 7: Mock-uri și Dubluri de Test – Când Serverul Nu E Disponibil 🎭

::: info 🧠 Perspectivă
Un test care depinde de un server extern moștenește toate problemele acelui server: rețea lentă, mentenanță, date schimbate de alți utilizatori, limite de cereri. Și unele situații pur și simplu nu pot fi provocate la cerere pe un server real: un `503` exact la a doua cerere, un timeout, un răspuns corupt. Pentru acestea folosim **dubluri de test** (test doubles): obiecte care iau locul serverului real în test. Termenul vine de la cascadorii din filme (stunt doubles), care iau locul actorului în scenele periculoase.
:::


### 7.1 Spectrul dublurilor de test

![Fig. 12 — Spectrul dublurilor de test: mock, fake, API real](/images/sessions/python-for-testing/py_s7/fig12_test_doubles.png)
<span class="image-caption">**Fig. 12** — Spectrul dublurilor de test: mock, fake, API real:</span>

- **Mock** (`unittest.mock`): un obiect programat pentru un singur test („la primul apel răspunde 503, la al doilea 200”). Foarte rapid și precis, dar nu știe nimic despre API.
- **Fake** (`FakeSimpleBooksAPI`): o implementare simplificată, dar funcțională, a serverului: păstrează comenzile în memorie, aplică regulile de validare, returnează aceleași mesaje de eroare.
- **API-ul real**: cel mai realist, dar lent, dependent de rețea și imposibil de controlat.
- **Strategia QualiAdept**: majoritatea testelor rulează pe fake, la fiecare commit; aceleași teste rulează periodic (de exemplu, noaptea) pe API-ul real, cu `--api-mode live`; mock-urile se folosesc doar pentru situațiile imposibil de reprodus altfel.

![Foto 5 — Manechine de test pentru impact (crash test dummies)](/images/sessions/python-for-testing/photos/py_s7_crash_test_dummy.jpg)
<span class="image-caption">**Foto 5** — Manechine de test pentru impact (crash test dummies). Inginerii nu testează centura de siguranță cu un om real: folosesc un manechin cu aceeași greutate și aceleași articulații, plin de senzori. Un fake de API este manechinul nostru: suficient de asemănător cu originalul ca testul să fie relevant, dar sigur, repetabil și ieftin. Sursa: National Institute of Standards and Technology (NIST), Wikimedia Commons, domeniu public.</span>

### 7.2 Serverul de antrenament local: `FakeSimpleBooksAPI`

Fișierul `src/api/fake_simple_books.py` din proiect este un **adaptor de transport** pentru `requests`: se montează pe o sesiune cu `session.mount("https://simple-books-api.click", FakeSimpleBooksAPI())`, iar de atunci toate cererile către acea adresă primesc răspuns din memorie, fără rețea. Codul nu e complicat (aproximativ 200 de rânduri) și merită citit în întregime în arhiva cu codul sursă. Ideile principale:

- **Datele de pornire** sunt cele 6 cărți ale API-ului real, cu exact aceleași câmpuri, inclusiv defectul (lipsa `isbn` la cărțile 2–6) și cheile interne (`PK`, `SK`).
- **Regulile și mesajele de eroare** au fost verificate una câte una pe API-ul real, în decembrie 2026: limitele lui `limit`, numele de minimum 2 caractere, `409` la email duplicat, comenzile private fiecărui client.
- **Jurnalul de cereri** (`calls`) permite unui test să verifice și ce cereri **a trimis** clientul, nu doar ce a primit.
- **`latency`** poate simula un server lent, pentru testele de timp de răspuns.

### 7.3 `unittest.mock`: situațiile imposibil de reprodus

`unittest.mock` face parte din biblioteca standard Python. Trei unelte acoperă aproape tot ce ai nevoie în testarea API-urilor:

| Unealtă | Ce face | Exemplu |
|---|---|---|
| `mock.Mock(spec=requests.Session)` | un obiect fals, cu aceleași metode ca originalul | o sesiune care nu trimite nimic pe rețea |
| `side_effect` | ce face mock-ul la apel: o excepție sau o listă de valori succesive | `[503, 503, 200]`, `requests.Timeout(...)` |
| `call_args`, `call_count` | cum și de câte ori a fost apelat | „clientul a trimis `timeout=7`?” |

```python
# fișier: tests/api/test_mocking.py
"""Simularea situațiilor greu de reprodus: erori 503 și timeout-uri (Sesiunea 7, Capitolul 7)."""
from unittest import mock

import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.retry import call_with_retry

pytestmark = pytest.mark.api


def fake_response(status):
    response = requests.Response()
    response.status_code = status
    return response


def test_client_always_sends_a_timeout():
    session = mock.Mock(spec=requests.Session)
    SimpleBooksClient("https://simple-books-api.click", timeout=7, session=session).status()
    assert session.request.call_args.kwargs["timeout"] == 7


def test_timeout_reaches_the_test():
    session = mock.Mock(spec=requests.Session)
    session.request.side_effect = requests.Timeout("serverul nu a răspuns")
    client = SimpleBooksClient("https://simple-books-api.click", session=session)
    with pytest.raises(requests.Timeout):
        client.status()


def test_retry_recovers_after_temporary_errors():
    send = mock.Mock(side_effect=[fake_response(503), fake_response(503), fake_response(200)])
    pauses = []
    response = call_with_retry(send, attempts=3, delay=0.5, sleep=pauses.append)
    assert response.status_code == 200
    assert send.call_count == 3
    assert pauses == [0.5, 1.0]


def test_client_errors_are_not_retried():
    send = mock.Mock(return_value=fake_response(400))
    assert call_with_retry(send, attempts=3, sleep=lambda s: None).status_code == 400
    assert send.call_count == 1
```

```text
$ pytest -v tests/api/test_mocking.py
======================== test session starts =========================
collected 4 items

tests/api/test_mocking.py::test_client_always_sends_a_timeout PASSED [ 25%]
tests/api/test_mocking.py::test_timeout_reaches_the_test PASSED [ 50%]
tests/api/test_mocking.py::test_retry_recovers_after_temporary_errors PASSED [ 75%]
tests/api/test_mocking.py::test_client_errors_are_not_retried PASSED [100%]

========================= 4 passed in 0.09s ==========================
```

- **`test_client_always_sends_a_timeout`** verifică o regulă de design (Capitolul 2.4) fără nicio cerere reală: ne uităm doar la argumentele cu care a fost apelată sesiunea.
- **`test_timeout_reaches_the_test`** simulează un server care nu răspunde. Pe un server real, ai aștepta 10 secunde și ai depinde de noroc; cu mock, durează o milisecundă și e determinist.
- **`spec=requests.Session`** face mock-ul strict: un apel greșit (o metodă care nu există, scrisă cu o greșeală de tipar) aruncă imediat `AttributeError`, în loc să „meargă” în tăcere.

### 7.4 Reîncercarea controlată

Erorile `502`, `503` și `504` sunt adesea temporare: un server repornește, un load balancer schimbă instanța. Un client poate reîncerca, dar cu reguli stricte:

```python
# fișier: src/api/retry.py
"""Reîncercarea controlată a unei cereri, pentru erorile temporare ale serverului (502, 503, 504)."""
import time

RETRY_ON = (502, 503, 504)


def call_with_retry(send, attempts=3, delay=0.5, retry_on=RETRY_ON, sleep=time.sleep):
    """Apelează send() de cel mult `attempts` ori; așteaptă delay, 2*delay, ... între încercări.
    Returnează ultimul răspuns. Nu reîncearcă erorile clientului (4xx): acelea sunt defecte reale."""
    if attempts < 1:
        raise ValueError("attempts trebuie să fie cel puțin 1")
    response = None
    for attempt in range(1, attempts + 1):
        response = send()
        if response.status_code not in retry_on:
            return response
        if attempt < attempts:
            sleep(delay * 2 ** (attempt - 1))
    return response
```

![Fig. 13 — Reîncercarea cu pauză crescătoare (exponential backoff)](/images/sessions/python-for-testing/py_s7/fig13_retry_backoff.png)
<span class="image-caption">**Fig. 13** — Reîncercarea cu pauză crescătoare (exponential backoff):</span>

- **Pauzele cresc** (0,5 s, apoi 1 s, apoi 2 s): un server suprasolicitat are nevoie de timp, nu de și mai multe cereri.
- **Nu se așteaptă după ultima încercare**: nu are rost.
- **`4xx` nu se reîncearcă niciodată**: o cerere greșită rămâne greșită oricâte ori ai trimite-o, iar reîncercarea ar ascunde un defect real.
- **Funcția `sleep` este un parametru**: în teste îi dăm `pauses.append` și verificăm pauzele fără să așteptăm efectiv. Această tehnică se numește **injectarea dependențelor** și face codul testabil.

> 💡 Știai că? Reîncercările pot transforma o problemă mică într-una mare. Dacă 10.000 de clienți reîncearcă simultan, la intervale fixe, un server care tocmai își revine primește valuri de cereri sincronizate și cade din nou. Din acest motiv, clienții de producție adaugă și o componentă aleatorie pauzelor (jitter). Am văzut un mecanism asemănător de amplificare în incidentul Azure din Sesiunea 6.

::: tip 💡 Analogia QualiAdept: „Simulatorul de zbor”
Piloții exersează pana de motor în simulator, nu în avion. Simulatorul nu e avionul, dar reproduce fidel instrumentele și reacțiile, iar instructorul poate provoca orice defecțiune, oricând, de câte ori vrea. Totuși, niciun pilot nu primește licența fără ore de zbor real. Fake-ul și mock-urile sunt simulatorul; rularea periodică cu `--api-mode live` sunt orele de zbor.
:::


#### 🕵️ Ochiul de Tester: fake-ul care minte

Cel mai mare risc al unui fake este să se îndepărteze, încet, de API-ul real. Echipa API-ului schimbă un mesaj de eroare, fake-ul rămâne cu cel vechi, iar suita rămâne verde luni de zile, testând un API care nu mai există. Două reguli: fake-ul se construiește din **răspunsuri reale, verificate**, așa cum am făcut pentru acest curs; iar **aceleași teste** rulează periodic și pe API-ul real. Dacă o rulare `live` pică și cea `fake` nu, fie API-ul are un defect nou, fie fake-ul trebuie actualizat. Ambele sunt informații valoroase.

#### 🧪 Exercițiu de reflexie

Care dintre testele din `tests/api/` ai vrea să le rulezi **și** pe API-ul real, în fiecare noapte, și care ar fi suficiente doar pe fake? Ce ai face cu testele care creează date pe un API public, folosit de mulți alți cursanți?

---


## Capitolul 8: 🛡️ The Tester's Eye & AI Guardrails – Teste de API Generate de AI

::: info 🧠 Perspectivă
Testele de API sunt printre cele mai ușor de generat cu un asistent AI: dai documentația unui endpoint și primești în câteva secunde zece teste care „merg”. Tocmai de aceea sunt și printre cele mai periculoase: un test de API slab trece **mereu**, inclusiv atunci când API-ul e stricat. În Sesiunea 1 am auditat aserțiunile generate, în Sesiunea 6 fixture-urile. Acum audităm teste întregi și vedem, cu o demonstrație rulată, de ce contează.
:::


### 8.1 Un test „verde” pe un API stricat

În demonstrația următoare, serverul de antrenament este modificat intenționat: `GET /books/1` răspunde `200 OK`, dar în corp trimite o eroare (`{"error": "database timeout"}`). Situația nu e teoretică: multe API-uri reale, mai ales cele construite în grabă, răspund `200` cu un mesaj de eroare în corp. Primul test este tipic pentru ce generează un asistent AI la cererea „scrie un test pentru GET /books/{id}”; al doilea este varianta corectă:

```python
# fișier: examples/s7/test_weak_assertions.py
"""Demonstrație (Capitolul 8): aserțiuni slabe care trec chiar și când API-ul este stricat."""
import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.fake_simple_books import FakeSimpleBooksAPI


class BrokenBooksAPI(FakeSimpleBooksAPI):
    """Un API „stricat”: răspunde 200 OK, dar în corp trimite o eroare."""

    def _get_book(self, raw_id):
        return 200, {"error": "database timeout"}


@pytest.fixture
def broken_api(config):
    session = requests.Session()
    session.mount(config.api_base_url, BrokenBooksAPI())
    return SimpleBooksClient(config.api_base_url, session=session)


def test_weak_ai_generated(broken_api):
    response = broken_api.get_book(1)
    assert response.status_code in (200, 201, 404)
    assert response.json() is not None


def test_strong(broken_api):
    response = broken_api.get_book(1)
    assert response.status_code == 200
    book = response.json()
    assert book.get("id") == 1, f"răspuns neașteptat: {book}"
    assert book.get("name") == "The Russian"
```

```text
$ pytest -v examples/s7/test_weak_assertions.py
======================== test session starts =========================
collected 2 items

examples/s7/test_weak_assertions.py::test_weak_ai_generated PASSED [ 50%]
examples/s7/test_weak_assertions.py::test_strong FAILED         [100%]

============================== FAILURES ==============================
____________________________ test_strong _____________________________
AssertionError: răspuns neașteptat: {'error': 'database timeout'}
assert None == 1
====================== short test summary info =======================
FAILED examples/s7/test_weak_assertions.py::test_strong - AssertionError: răspuns neașteptat: {'error': 'database timeout'}

==================== 1 failed, 1 passed in 0.10s =====================
```

Testul slab **trece** pe un API stricat. Are două aserțiuni, deci pare serios, dar niciuna nu verifică nimic util: `status_code in (200, 201, 404)` acceptă și succesul, și eșecul, iar `response.json() is not None` este adevărat pentru orice JSON, inclusiv pentru un mesaj de eroare.

### 8.2 Tiparele de evitat

| # | Tiparul (frecvent în codul generat) | De ce e o problemă | Varianta corectă |
|---|---|---|---|
| 1 | `assert response.status_code in (200, 201, 404)` | acceptă și succesul, și eșecul | codul exact: `== 200` |
| 2 | `assert response.json()` sau `is not None` | adevărat și pentru un mesaj de eroare | verifică valori concrete sau schema |
| 3 | `requests.get(url)` fără `timeout` | un server blocat blochează tot CI-ul | `timeout` mereu, ideal din client |
| 4 | token-ul sau cheia de API scrise în test | ajung în Git, în istoric, în loguri | variabilă de mediu + fixture (3.3) |
| 5 | testele depind unele de altele (`test_2` folosește comanda din `test_1`) | ordinea schimbată sau un singur eșec strică totul | fiecare test își creează datele (`order_factory`) |
| 6 | datele create nu sunt șterse | mediul comun se umple de „gunoi” | fixture cu `yield` și curățenie |
| 7 | doar „happy path” | defectele stau în scenariile negative | 401, 404, 400, limite, IDOR |
| 8 | `except Exception: pass` în test | ascunde exact eroarea care contează | lasă excepția să ajungă la pytest |

### 8.3 Checklist-ul QualiAdept pentru teste de API (generate sau scrise de mână)

1. **Codul exact**: fiecare test verifică un singur cod de stare așteptat.
2. **Corpul**: verifică măcar un câmp concret sau validează schema. Pentru erori: mesajul.
3. **Timeout**: orice cerere are timeout (clientul o garantează).
4. **Secrete**: niciun token, nicio cheie, nicio parolă în cod sau în output.
5. **Independența**: testul poate rula singur, în orice ordine (`pytest -k nume_test`).
6. **Curățenia**: tot ce creează testul este șters, chiar dacă testul pică.
7. **Negativele**: pentru fiecare endpoint, măcar un test de autentificare și unul de validare.
8. **Verificarea testului**: ai văzut testul **picând** măcar o dată, pe un răspuns greșit? Un test pe care nu l-ai văzut niciodată roșu nu e încă un test verificat.

#### 🕵️ Ochiul de Tester: cere-i AI-ului să-și strice propriul test

O tehnică eficientă: după ce asistentul generează un test, cere-i „Dă-mi trei răspunsuri greșite ale API-ului pentru care acest test ar trece totuși”. Dacă găsește vreunul (și de obicei găsește), testul trebuie întărit. Apoi verifică tu, pe fake, cu un server modificat intenționat, exact ca în demonstrația de la 8.1.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI cinci teste pentru `POST /orders` din Simple Books API. Trece-le prin checklist-ul de mai sus. Câte verifică mesajul de eroare? Câte șterg comanda creată? Câte ar trece pe API-ul stricat de la 8.1?

---

## Capitolul 9: 💻 Provocări Practice de Cod (Compiler Challenges)

::: info 🧠 Perspectivă
Provocările acestei sesiuni exersează **logica** testării API-urilor: construirea corectă a unei cereri, validarea unui răspuns, un flux E2E cu curățenie garantată, reîncercarea controlată. Sunt scrise astfel încât să ruleze în compilatorul din browser, fără rețea și fără `requests`: API-ul este înlocuit de obiecte simple, în memorie. În arhiva cu codul sursă găsești, pentru fiecare provocare, și varianta pytest (`examples/s7/test_challenge_*.py`), care rulează aceeași logică prin clientul real al framework-ului. Soluțiile complete sunt în Anexă, dar încearcă întâi singur.
:::


### 9.1 Provocarea 1: cererea pentru o comandă

**Scenariu:** înainte de a trimite o comandă, framework-ul construiește cererea și validează datele, ca o greșeală din test să fie raportată clar, nu ca un `400` misterios de la server.

**Sarcina:** completează funcția `build_order_request(book_id, customer_name, token)`. Ea returnează un dicționar cu cheile `method`, `url`, `headers` și `json`, și aruncă `ValueError` dacă: `book_id` nu este un număr întreg pozitiv (atenție: `True` nu este un ID valid, deși în Python `True == 1`), numele clientului are mai puțin de 2 caractere după eliminarea spațiilor de la capete, sau token-ul lipsește ori conține spații.

```python
# Cod de pornire – Provocarea 1
BASE_URL = "https://simple-books-api.click"


def build_order_request(book_id, customer_name, token):
    """Returnează cererea HTTP pentru plasarea unei comenzi:
    {"method": ..., "url": ..., "headers": {...}, "json": {...}}.
    Aruncă ValueError pentru date invalide, înainte de a trimite ceva pe rețea."""
    pass
```

```python
# Teste de verificare – Provocarea 1
request = build_order_request(1, "  Ana Popescu ", "abc123")
assert request == {
    "method": "POST",
    "url": "https://simple-books-api.click/orders",
    "headers": {"Authorization": "Bearer abc123", "Content-Type": "application/json", "Accept": "application/json"},
    "json": {"bookId": 1, "customerName": "Ana Popescu"},
}, f"cerere greșită: {request}"
assert build_order_request(6, "Ion", "t0k3n")["json"] == {"bookId": 6, "customerName": "Ion"}
invalid = [(0, "Ana", "t"), (-3, "Ana", "t"), (True, "Ana", "t"), ("1", "Ana", "t"), (1, "A", "t"),
           (1, "   ", "t"), (1, None, "t"), (1, "Ana", ""), (1, "Ana", "ab c"), (1, "Ana", None)]
for args in invalid:
    try:
        build_order_request(*args)
        raise RuntimeError(f"ValueError așteptat pentru {args}")
    except ValueError:
        pass
print("Provocarea 1: toate testele au trecut")   # → Provocarea 1: toate testele au trecut
```

**Indiciu:** `isinstance(True, int)` este `True`, pentru că în Python `bool` este o subclasă a lui `int`. Verifică întâi `isinstance(book_id, bool)`.

### 9.2 Provocarea 2: validarea unei cărți, fără bibliotecă

**Scenariu:** în Capitolul 4 am validat cărțile cu `jsonschema`. Uneori, însă, vrei un raport mai prietenos, cu toate problemele unei cărți, în limba echipei. Îl scrii chiar tu.

**Sarcina:** completează `validate_book(book)`. Funcția returnează lista problemelor găsite (o listă goală înseamnă o carte validă), cu mesajele exacte:

- `"lipsește câmpul X"` pentru fiecare câmp obligatoriu lipsă (cheile din `REQUIRED`);
- `"tip greșit pentru X"` dacă un câmp există, dar are alt tip decât cel cerut (și aici `True` nu este un `int` valid);
- `"preț invalid"` dacă prețul este un număr mai mic sau egal cu 0;
- `"tip de carte necunoscut"` dacă `type` nu este `fiction` sau `non-fiction`;
- `"câmp intern expus: X"` pentru fiecare cheie internă din `INTERNAL` prezentă în răspuns.

```python
# Cod de pornire – Provocarea 2
REQUIRED = {"id": int, "name": str, "type": str, "available": bool, "author": str,
            "isbn": str, "price": (int, float), "current-stock": int}
INTERNAL = ("PK", "SK", "GSI1PK", "GSI1SK", "entityType")


def validate_book(book):
    """Returnează lista problemelor găsite în dicționarul `book` (listă goală = carte validă)."""
    pass
```

```python
# Teste de verificare – Provocarea 2
book_1 = {"id": 1, "entityType": "BOOK", "available": True, "timestamp": 1752239490804,
          "created": "2025-07-11T13:11:30.804Z", "isbn": "1780899475", "GSI1SK": "BOOK#1",
          "name": "The Russian", "current-stock": 12, "GSI1PK": "TYPE#fiction", "price": 12.98,
          "PK": "BOOK#1", "author": "James Patterson and James O. Born", "type": "fiction", "SK": "METADATA"}
book_2 = {k: v for k, v in book_1.items() if k != "isbn"}
book_2.update({"id": 2, "name": "Just as I Am", "author": "Cicely Tyson", "available": False,
               "current-stock": 0, "price": 20.33, "type": "non-fiction"})
internal = {f"câmp intern expus: {k}" for k in INTERNAL}
assert set(validate_book(book_1)) == internal, validate_book(book_1)
assert set(validate_book(book_2)) == internal | {"lipsește câmpul isbn"}, validate_book(book_2)
clean = {k: v for k, v in book_1.items() if k in REQUIRED}
assert validate_book(clean) == [], validate_book(clean)
assert set(validate_book({**clean, "id": True, "price": "12.98"})) == {"tip greșit pentru id", "tip greșit pentru price"}
assert validate_book({**clean, "price": 0}) == ["preț invalid"]
assert validate_book({**clean, "type": "poetry"}) == ["tip de carte necunoscut"]
assert len(validate_book({})) == len(REQUIRED)
print("Provocarea 2: toate testele au trecut")   # → Provocarea 2: toate testele au trecut
```

**Indiciu:** parcurge `REQUIRED.items()`; pentru fiecare cheie, întâi „lipsește?”, apoi „are tipul corect?”. Regulile pentru preț și tip se aplică doar dacă valoarea are tipul corect.

### 9.3 Provocarea 3: fluxul E2E creare – citire – ștergere

**Scenariu:** testul E2E al comenzilor trebuie să lase mediul curat **în orice situație**: dacă o verificare pică după ce comanda a fost creată, comanda trebuie ștearsă înainte ca eroarea să ajungă la pytest.

**Sarcina:** completează `order_lifecycle(api, token, book_id, customer_name)`. Funcția folosește `api.send(method, path, token, json)`, care returnează perechea `(status, body)`, și:

1. creează comanda (`POST /orders`), așteaptă `201`;
2. o citește (`GET /orders/{id}`), așteaptă `200` și verifică `bookId` și `customerName`;
3. o șterge (`DELETE /orders/{id}`), așteaptă `204`;
4. o citește din nou, așteaptă `404`.

Returnează lista pașilor, `[("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)]`. La orice abatere aruncă `AssertionError`, dar o comandă deja creată trebuie ștearsă **înainte**.

```python
# Cod de pornire – Provocarea 3
class OrdersApi:
    """Un API de comenzi în memorie, cu aceleași coduri de stare ca Simple Books API."""

    def __init__(self, stock):
        self.stock = dict(stock)          # book_id -> True / False (în stoc)
        self.orders = {}
        self.next_id = 1

    def send(self, method, path, token=None, json=None):
        if token != "token-valid":
            return 401, {"error": "Invalid bearer token."}
        if method == "POST" and path == "/orders":
            if not self.stock.get(json.get("bookId")):
                return 404, {"error": "This book is not in stock. Try again later."}
            order_id = f"ord-{self.next_id}"
            self.next_id += 1
            self.orders[order_id] = {"id": order_id, **json, "quantity": 1}
            return 201, {"created": True, "orderId": order_id}
        order_id = path.rsplit("/", 1)[-1]
        if order_id not in self.orders:
            return 404, {"error": f"No order with id {order_id}."}
        if method == "GET":
            return 200, dict(self.orders[order_id])
        if method == "DELETE":
            del self.orders[order_id]
            return 204, None
        return 404, {"error": "The resource could not be found."}


def order_lifecycle(api, token, book_id, customer_name):
    """Creează, citește, șterge și verifică dispariția unei comenzi. Returnează lista pașilor."""
    pass
```

```python
# Teste de verificare – Provocarea 3
api = OrdersApi({1: True, 2: False})
steps = order_lifecycle(api, "token-valid", 1, "Ana Popescu")
assert steps == [("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)], steps
assert api.orders == {}
for token, book_id in [("token-valid", 2), ("alt-token", 1)]:          # fără stoc / token greșit
    try:
        order_lifecycle(api, token, book_id, "Ana Popescu")
        raise RuntimeError("AssertionError așteptat")
    except AssertionError:
        pass


class ForgetfulApi(OrdersApi):
    """Un API cu defect: „uită” numele clientului la citire."""

    def send(self, method, path, token=None, json=None):
        status, body = super().send(method, path, token, json)
        if method == "GET" and status == 200:
            body["customerName"] = "???"
        return status, body


broken = ForgetfulApi({1: True})
try:
    order_lifecycle(broken, "token-valid", 1, "Ana Popescu")
    raise RuntimeError("AssertionError așteptat")
except AssertionError:
    pass
assert broken.orders == {}, "comanda trebuie ștearsă chiar dacă verificarea a picat"
print("Provocarea 3: toate testele au trecut")   # → Provocarea 3: toate testele au trecut
```

**Indiciu:** după ce ai primit `orderId`, pune restul pașilor într-un bloc `try` / `finally`. În `finally`, șterge comanda doar dacă nu a fost deja ștearsă (ține minte asta într-o variabilă `deleted`).

### 9.4 Provocarea 4: reîncercarea controlată

**Scenariu:** API-ul de plăți al unui client răspunde uneori `503` câteva secunde, la redeployment. Framework-ul trebuie să reîncerce, dar fără să ascundă defectele reale și fără să suprasolicite serverul.

**Sarcina:** completează `call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep)`. Funcția apelează `send()` (care returnează un obiect cu atributul `status_code`) de cel mult `attempts` ori și se oprește la primul cod care nu e în `retry_on`. Între încercări așteaptă `delay`, apoi `2 * delay`, apoi `4 * delay` (dar nu și după ultima încercare). Returnează ultimul răspuns. Pentru `attempts < 1` aruncă `ValueError`.

```python
# Cod de pornire – Provocarea 4
import time


def call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep):
    """Reîncearcă send() pentru erorile temporare; returnează ultimul răspuns."""
    pass
```

```python
# Teste de verificare – Provocarea 4
class Resp:
    def __init__(self, status_code):
        self.status_code = status_code


def scripted(*codes):
    calls = []
    answers = iter(codes)

    def send():
        calls.append(1)
        return Resp(next(answers))
    return send, calls


send, calls = scripted(503, 503, 200)
pauses = []
assert call_with_retry(send, attempts=3, delay=0.5, sleep=pauses.append).status_code == 200
assert len(calls) == 3 and pauses == [0.5, 1.0], (calls, pauses)
send, calls = scripted(503, 503, 503)
pauses = []
assert call_with_retry(send, attempts=3, delay=1, sleep=pauses.append).status_code == 503
assert len(calls) == 3 and pauses == [1, 2], "fără pauză după ultima încercare"
send, calls = scripted(404)
assert call_with_retry(send, sleep=pauses.append).status_code == 404 and len(calls) == 1, "4xx nu se reîncearcă"
send, calls = scripted(200)
pauses = []
call_with_retry(send, sleep=pauses.append)
assert pauses == []
try:
    call_with_retry(scripted(200)[0], attempts=0)
    raise RuntimeError("ValueError așteptat")
except ValueError:
    pass
print("Provocarea 4: toate testele au trecut")   # → Provocarea 4: toate testele au trecut
```

**Indiciu:** `delay * 2 ** (attempt - 1)` dă șirul 0,5; 1; 2 pentru `attempt` = 1, 2, 3. Testele îi dau funcției `sleep=pauses.append`: în loc să aștepte, funcția doar notează cât ar fi așteptat.

#### 🕵️ Ochiul de Tester: și testele de verificare au fost testate

Toate testele de verificare de mai sus au fost rulate de două ori la pregătirea cursului: o dată cu soluția (trebuie să treacă) și o dată cu codul de pornire (trebuie să **pice**). Un test care trece și pe codul neterminat nu verifică nimic. Este exact principiul de la 8.3, punctul 8: un test pe care nu l-ai văzut niciodată roșu nu e încă un test verificat.

---

## Capitolul 10: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Framework-ul cursului a primit primul strat de testare a unei aplicații „reale”: API-ul REST. Are un client care ține detaliile de transport într-un singur loc, fixture-uri care pregătesc și curăță datele, scheme care descriu contractul, un server de antrenament care face suita rapidă și independentă de rețea, iar cu o singură opțiune rulează pe API-ul real. În Sesiunea 8 adăugăm al doilea strat: interfața web, cu Selenium.
:::


### 10.1 Recapitulare

| Concept | Ce reții | Capcana clasică |
|---|---|---|
| Cerere / răspuns | metodă, URL, headere, corp / cod, headere, corp | verifici doar codul de stare |
| Coduri de stare | 2xx succes, 4xx eroarea clientului, 5xx eroarea serverului | `status_code in (200, 404)` |
| CRUD | POST, GET, PUT/PATCH, DELETE | un `PUT` pe un API care acceptă doar `PATCH` |
| `requests` | `get/post/patch/delete`, `params=`, `json=`, `headers=` | `data=` în loc de `json=` |
| Timeout | obligatoriu, la fiecare cerere | CI blocat de un server care nu răspunde |
| `Session` | conexiuni refolosite, setări comune | token-ul pus în `session.headers` |
| Autentificare | Bearer, Basic, cheie de API; token din variabilă de mediu | token în cod sau în loguri |
| Autorizare | fiecare client vede doar datele lui (IDOR) | testezi doar „cu token / fără token” |
| Validare | cod, headere, timp, schemă, valori, reguli | `assert response.json()` |
| JSON Schema | contractul structurii, validat cu `jsonschema` | o schemă prea permisivă sau prea strictă |
| Serializare | `json.dumps/loads`, `json=`, `response.json()` | `datetime`, tupluri, fusuri orare |
| `ApiClient` | un singur loc pentru URL, timeout, token | un client care ascunde erorile |
| Fixtures de API | sesiune, token pe sesiune, fabrică de comenzi cu ștergere | date de test lăsate pe mediu |
| Dubluri de test | mock pentru situații rare, fake pentru viteză, real pentru încredere | un fake care s-a îndepărtat de API |
| Reîncercare | doar 5xx temporare, pauze crescătoare | reîncercarea unui 4xx sau a unui `POST` |

### 10.2 Misiunea practică

1. **Rezolvă cele patru provocări** din Capitolul 9 în compilatorul din browser, apoi rulează local variantele pytest: `pytest -q examples/s7`.
2. **Rulează suita pe API-ul real**: `pytest tests/api --api-mode live -v`. Compară rezultatele cu cele din curs. Dacă apar diferențe, ce s-a schimbat: API-ul sau testele?
3. **Un endpoint nou în fake și în teste**: adaugă în `FakeSimpleBooksAPI` și în `SimpleBooksClient` endpoint-ul `GET /` (mesajul de bun venit). Scrie un test și rulează-l în ambele moduri.
4. **Schema pentru `POST /orders`**: adaugă `schemas/order_created.json` (exercițiul de reflexie de la 4.6) și un test care o folosește.
5. **Un test IDOR pentru `PATCH` și `DELETE`**: extinde `test_orders_are_private_to_each_client` astfel încât clientul B să nu poată nici modifica, nici șterge comanda clientului A. Ce coduri te aștepți să primești?
6. **Audit AI**: generează cu un asistent AI cinci teste pentru `GET /books` și trece-le prin checklist-ul de la 8.3. Corectează-le și păstrează varianta finală în `tests/api/`.
7. **Pregătire pentru Sesiunea 8**: instalează Google Chrome (dacă nu îl ai) și deschide `https://opensource-demo.orangehrmlive.com`. Notează trei acțiuni din interfață pe care le-ai putea verifica **mai repede** printr-un API.

> 💡 Știai că? Tot codul acestei sesiuni (proiectul complet, cu clientul, schemele, serverul de antrenament, testele, demonstrațiile din `examples/s7/`, provocările și soluțiile lor) se află în arhiva `QA_Python_Sesiunea_7_Cod_Sursa.zip`. Rulat cu `pytest -q`, proiectul raportează toate testele drept trecute, plus cele 6 `xfailed` documentate: BUG-142 din Sesiunea 6 și BUG-API-7 (lipsa ISBN) din această sesiune.

---

## Capitolul Bonus: Trei Incidente despre Autentificare și Autorizare în API-uri 🗓️

::: info 🧠 Perspectivă
Cele trei incidente de mai jos au un numitor comun: niciunul nu a fost un atac sofisticat. Într-unul, un defect de cod a dezactivat verificarea parolei. În altul, un API făcea exact ce i se cerea, pentru oricine îl întreba. În al treilea, identificatorii previzibili și lipsa autentificării au permis descărcarea unei platforme întregi. Fiecare ar fi putut fi prins de un test automat de tipul celor scrise în Capitolul 3.
:::


### B.1 Dropbox: patru ore în care orice parolă era corectă (19 iunie 2011)

Pe 19 iunie 2011, o actualizare de cod a serviciului Dropbox a introdus un defect în mecanismul de autentificare: timp de aproximativ **patru ore**, conturile puteau fi accesate cu **orice parolă**. Compania a descoperit problema, a corectat-o în câteva minute de la descoperire și a închis toate sesiunile deschise în acel interval. Conform comunicării oficiale, un număr foarte mic de utilizatori (sub 1%) s-au autentificat în perioada respectivă, iar compania i-a contactat direct pe cei ale căror conturi prezentau activitate.

**Lecția pentru testeri:** testul `test_invalid_token_is_rejected` din Capitolul 3 pare banal: „o parolă greșită e respinsă”. Tocmai de aceea e testul pe care echipele îl scriu o dată și apoi nu se mai gândesc la el. Testele negative de autentificare trebuie să ruleze la **fiecare** schimbare de cod, nu doar la lansarea inițială a funcționalității, iar o schimbare în modulul de autentificare trebuie să declanșeze automat toată suita de securitate.

### B.2 T-Mobile: un API care răspundea oricui (noiembrie 2022 – ianuarie 2023)

În ianuarie 2023, operatorul american T-Mobile a anunțat, într-un raport oficial către autoritatea bursieră SEC (19 ianuarie 2023), că un atacator obținuse date despre aproximativ **37 de milioane** de conturi de clienți prin abuzarea unui singur API. Accesul începuse în jurul datei de 25 noiembrie 2022 și a fost descoperit pe 5 ianuarie 2023. Datele expuse includeau nume, adrese de facturare, adrese de email, numere de telefon și date de naștere; conform companiei, nu și parole sau date de plată.

**Lecția pentru testeri:** detaliile tehnice nu au fost publicate, dar tiparul descris (un API care returnează date despre clienți fără verificări suficiente ale drepturilor celui care întreabă, folosit timp de șase săptămâni fără să fie observat) corespunde riscurilor de tip **Broken Object Level Authorization** și **Unrestricted Resource Consumption** din OWASP API Security Top 10. Testele de tipul `test_orders_are_private_to_each_client` sunt prima linie de apărare. A doua sunt testele care verifică limitele: ce se întâmplă dacă un singur client cere date despre 10.000 de conturi într-o oră?

### B.3 Parler: ID-uri secvențiale și nicio autentificare (ianuarie 2021)

În ianuarie 2021, înainte ca rețeaua socială Parler să fie scoasă temporar offline, un grup de cercetători și arhiviști a descărcat aproximativ **70 TB** de date de pe platformă: postări, imagini și videoclipuri, multe cu metadate de localizare. Analizele publicate ulterior au arătat că acest lucru a fost posibil pentru că API-ul platformei expunea conținutul prin **identificatori secvențiali** (previzibili: 1, 2, 3...), **fără autentificare** și **fără limitarea numărului de cereri**. Conținutul marcat ca șters era, în multe cazuri, încă accesibil. Un simplu script putea parcurge toate ID-urile, unul câte unul.

**Lecția pentru testeri:** trei teste ar fi semnalat fiecare dintre probleme. Un test de autentificare (Capitolul 3.4): conținutul cere un token? Un test de autorizare (3.5): conținutul șters sau privat mai este accesibil prin ID? Și o observație de explorare, de tipul celor de la 1.5: ID-urile sunt previzibile? Simple Books API folosește ID-uri de comandă aleatorii, de 21 de caractere (`EjTgDMMVOaN2RFovu_1rG`); schema `order.json` din proiect verifică exact acest format.

![Foto 6 — Un lacăt pe o ușă](/images/sessions/python-for-testing/photos/py_s7_padlock.jpg)
<span class="image-caption">**Foto 6** — Un lacăt pe o ușă. Un lacăt bun nu ajută dacă ușa de alături este deschisă sau dacă aceeași cheie deschide toate ușile. Securitatea unui API se măsoară la fel: după cel mai slab endpoint, nu după cel mai bine protejat. Sursa: Quim Gil, Wikimedia Commons, licență CC0.</span>

::: tip 💡 Analogia QualiAdept: „Garderoba de la teatru”
La garderobă primești un jeton cu un număr. Dacă numerele sunt la rând (1, 2, 3...) și garderobiera dă haina oricui arată un jeton, oricine își poate face un jeton cu alt număr și pleacă cu haina altcuiva. O garderobă sigură are jetoane greu de ghicit (ID-uri aleatorii), verifică jetonul (autentificarea) și dă haina doar celui care a lăsat-o (autorizarea). Testerul este cel care încearcă, în mod controlat, să ia haina altcuiva înainte să o facă altcineva.
:::


---

## Anexă: Soluțiile Provocărilor 🔑

::: info 🧠 Perspectivă
Soluțiile de mai jos sunt **una** dintre variantele corecte. Dacă soluția ta trece toate testele de verificare, este o soluție bună. Compară totuși abordările, mai ales la Provocarea 3: blocul `try` / `finally`, care garantează curățenia, este exact tiparul din fixture-urile cu `yield` din Sesiunea 6, aplicat în interiorul unui test.
:::


### A.1 Soluția Provocării 1

```python
# Soluția Provocării 1
def build_order_request(book_id, customer_name, token):
    if isinstance(book_id, bool) or not isinstance(book_id, int) or book_id < 1:
        raise ValueError(f"bookId invalid: {book_id!r}")
    if not isinstance(customer_name, str) or len(customer_name.strip()) < 2:
        raise ValueError(f"nume de client invalid: {customer_name!r}")
    if not isinstance(token, str) or not token or " " in token:
        raise ValueError("token lipsă sau invalid")
    return {
        "method": "POST",
        "url": f"{BASE_URL}/orders",
        "headers": {"Authorization": f"Bearer {token}", "Content-Type": "application/json", "Accept": "application/json"},
        "json": {"bookId": book_id, "customerName": customer_name.strip()},
    }
```

Mesajul de eroare pentru token nu repetă valoarea token-ului: chiar și un token greșit poate fi un secret real, lipit din greșeală în alt câmp.

### A.2 Soluția Provocării 2

```python
# Soluția Provocării 2
def validate_book(book):
    problems = []
    for key, expected in REQUIRED.items():
        if key not in book:
            problems.append(f"lipsește câmpul {key}")
            continue
        value = book[key]
        if (isinstance(value, bool) and expected is not bool) or not isinstance(value, expected):
            problems.append(f"tip greșit pentru {key}")
    price = book.get("price")
    if isinstance(price, (int, float)) and not isinstance(price, bool) and price <= 0:
        problems.append("preț invalid")
    if isinstance(book.get("type"), str) and book["type"] not in ("fiction", "non-fiction"):
        problems.append("tip de carte necunoscut")
    problems += [f"câmp intern expus: {key}" for key in INTERNAL if key in book]
    return problems
```

Varianta pytest din arhivă (`examples/s7/test_challenge_2_book_validation.py`) aplică aceeași funcție pe răspunsurile serverului de antrenament și confirmă ce am văzut în Capitolul 4: doar cartea 1 are ISBN, iar toate cărțile expun cheile interne.

### A.3 Soluția Provocării 3

```python
# Soluția Provocării 3
def order_lifecycle(api, token, book_id, customer_name):
    steps = []
    status, body = api.send("POST", "/orders", token, {"bookId": book_id, "customerName": customer_name})
    steps.append(("create", status))
    assert status == 201, f"create: {status} {body}"
    order_id = body["orderId"]
    deleted = False
    try:
        status, order = api.send("GET", f"/orders/{order_id}", token)
        steps.append(("read", status))
        assert status == 200, f"read: {status}"
        assert (order["bookId"], order["customerName"]) == (book_id, customer_name), f"date greșite: {order}"
        status, _ = api.send("DELETE", f"/orders/{order_id}", token)
        steps.append(("delete", status))
        assert status == 204, f"delete: {status}"
        deleted = True
        status, _ = api.send("GET", f"/orders/{order_id}", token)
        steps.append(("read-after-delete", status))
        assert status == 404, f"comanda încă există: {status}"
    finally:
        if not deleted:
            api.send("DELETE", f"/orders/{order_id}", token)
    return steps
```

Aceeași funcție, rulată prin `SimpleBooksClient`, cu un mic adaptor care oferă interfața `send(...)`:

```python
# fișier: examples/s7/test_challenge_3_order_lifecycle.py
class ClientAdapter:
    """Aceeași interfață send(...) ca în provocare, peste SimpleBooksClient."""

    def __init__(self, client):
        self.client = client

    def send(self, method, path, token=None, json=None):
        response = self.client.request(method, path, json=json, headers={"Authorization": f"Bearer {token}"})
        return response.status_code, (response.json() if response.content else None)


def test_lifecycle_through_the_api(fake_api):
    token = fake_api.register_client("QualiAdept", "e2e.demo@example.com").json()["accessToken"]
    steps = order_lifecycle(ClientAdapter(fake_api), token, 1, "Ana Popescu")
    assert steps == [("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)]
    assert fake_api.request("GET", "/orders", headers={"Authorization": f"Bearer {token}"}).json() == []
```

### A.4 Soluția Provocării 4

```python
# Soluția Provocării 4
def call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep):
    if attempts < 1:
        raise ValueError("attempts trebuie să fie cel puțin 1")
    response = None
    for attempt in range(1, attempts + 1):
        response = send()
        if response.status_code not in retry_on:
            return response
        if attempt < attempts:
            sleep(delay * 2 ** (attempt - 1))
    return response
```

Varianta pytest (`examples/s7/test_challenge_4_retry.py`) verifică aceeași logică, cu `unittest.mock` și cu răspunsuri `requests.Response` reale, într-un singur test parametrizat cu cinci scenarii:

```text
$ pytest -v examples/s7/test_challenge_4_retry.py
======================== test session starts =========================
collected 6 items

examples/s7/test_challenge_4_retry.py::test_retry[direct-ok] PASSED [ 16%]
examples/s7/test_challenge_4_retry.py::test_retry[o-reincercare] PASSED [ 33%]
examples/s7/test_challenge_4_retry.py::test_retry[doua-reincercari] PASSED [ 50%]
examples/s7/test_challenge_4_retry.py::test_retry[renunta-dupa-3] PASSED [ 66%]
examples/s7/test_challenge_4_retry.py::test_retry[4xx-fara-reincercare] PASSED [ 83%]
examples/s7/test_challenge_4_retry.py::test_zero_attempts_is_a_configuration_error PASSED [100%]

========================= 6 passed in 0.09s ==========================
```

> 💡 Știai că? Biblioteca `requests` are și un mecanism de reîncercare încorporat, prin `urllib3.util.Retry`, montat pe un `HTTPAdapter`. În proiectele reale merită folosit. Am scris totuși propria funcție, din două motive: e un exercițiu excelent de design testabil (funcția `sleep` injectată) și ne permite să decidem explicit, în cod vizibil, ce se reîncearcă și ce nu.

<script setup>
const challenge1Initial = `def validate_order_response(status_code: int, payload: dict) -> list[str]:
    # TODO: Verifică status_code == 201 -> altfel adaugă 'BAD_STATUS'
    # TODO: Verifică prezența cheilor {'id', 'status', 'total'} -> altfel adaugă 'MISSING_KEYS' și returnează
    # TODO: Verifică id (int > 0, nu bool) -> 'INVALID_ID'
    # TODO: Verifică status in {'NEW', 'PAID'} -> 'INVALID_STATUS'
    # TODO: Verifică total (int/float > 0) -> 'INVALID_TOTAL'
    pass

print(validate_order_response(201, {"id": 42, "status": "NEW", "total": 120.5}))
`

const challenge1TestCases = [
  {
    "name": "Răspuns 201 valid",
    "call": "validate_order_response(201, {'id': 42, 'status': 'NEW', 'total': 120.5})",
    "expected": []
  },
  {
    "name": "Status greșit (200 în loc de 201)",
    "call": "validate_order_response(200, {'id': 42, 'status': 'PAID', 'total': 50})",
    "expected": [
      "BAD_STATUS"
    ]
  },
  {
    "name": "Chei lipsă în payload",
    "call": "validate_order_response(201, {'id': 42})",
    "expected": [
      "MISSING_KEYS"
    ]
  },
  {
    "name": "Valori invalide (total negativ + status greșit)",
    "call": "validate_order_response(201, {'id': 1, 'status': 'DELETED', 'total': -5})",
    "expected": [
      "INVALID_STATUS",
      "INVALID_TOTAL"
    ]
  }
]

const challenge1Solution = `def validate_order_response(status_code: int, payload: dict) -> list[str]:
    errors = []
    if status_code != 201:
        errors.append("BAD_STATUS")
    if not {"id", "status", "total"}.issubset(payload.keys()):
        errors.append("MISSING_KEYS")
        return errors
    order_id = payload["id"]
    if isinstance(order_id, bool) or not isinstance(order_id, int) or order_id <= 0:
        errors.append("INVALID_ID")
    if payload["status"] not in {"NEW", "PAID"}:
        errors.append("INVALID_STATUS")
    total = payload["total"]
    if isinstance(total, bool) or not isinstance(total, (int, float)) or total <= 0:
        errors.append("INVALID_TOTAL")
    return errors
`

const challenge2Initial = `def simulate_http_retry(statuses: list[int], max_attempts: int = 3) -> dict:
    # TODO: Reîncearcă doar pentru {429, 500, 502, 503, 504}, până la max_attempts
    # TODO: Returnează {'final_status': ..., 'attempts': ..., 'succeeded': ...}
    pass

print(simulate_http_retry([503, 429, 200], max_attempts=3))
print(simulate_http_retry([401, 200], max_attempts=3))
`

const challenge2TestCases = [
  {
    "name": "Reușește la a 3-a încercare după 503 și 429",
    "call": "simulate_http_retry([503, 429, 200], 3)",
    "expected": {
      "final_status": 200,
      "attempts": 3,
      "succeeded": true
    }
  },
  {
    "name": "Nu face retry la 401 Unauthorized",
    "call": "simulate_http_retry([401, 200], 3)",
    "expected": {
      "final_status": 401,
      "attempts": 1,
      "succeeded": false
    }
  },
  {
    "name": "Epuizează toate încercările pe 502",
    "call": "simulate_http_retry([502, 502, 502, 200], 3)",
    "expected": {
      "final_status": 502,
      "attempts": 3,
      "succeeded": false
    }
  }
]

const challenge2Solution = `def simulate_http_retry(statuses: list[int], max_attempts: int = 3) -> dict:
    transient = {429, 500, 502, 503, 504}
    attempts = 0
    final_status = 0
    for code in statuses[:max_attempts]:
        attempts += 1
        final_status = code
        if code not in transient:
            break
    return {
        "final_status": final_status,
        "attempts": attempts,
        "succeeded": 200 <= final_status < 300,
    }
`
</script>

---

## 💻 Provocări Practice de Cod (Compiler Challenges)

Exersează **validarea pe straturi a răspunsurilor REST API și mecanismul de retry** direct în browser.

### Provocarea 1: Validator de Contract API pentru Creare Comandă
**Scenariu:** Un endpoint `POST /orders` trebuie să returneze status `201` și un payload JSON care conține cheile `'id'` (int pozitiv), `'status'` (`'NEW'` sau `'PAID'`) și `'total'` (număr `> 0`).  
**Cerință:** Implementează `validate_order_response(status_code, payload) -> list[str]` care returnează lista de erori găsite (listă goală `[]` dacă răspunsul este valid). Coduri de eroare: `'BAD_STATUS'`, `'MISSING_KEYS'`, `'INVALID_ID'`, `'INVALID_STATUS'`, `'INVALID_TOTAL'`.

<PythonCompiler
  challenge-id="py-s7-c1"
  title="Provocarea 1: Validator de Contract API pentru Creare Comandă"
  description="Validează statusul HTTP și contractul JSON al unui răspuns REST API pe mai multe straturi."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Verifică status_code != 201, apoi cheile lipsă; dacă toate cheile există, verifică tipul/valoarea pentru id (exclus bool!), status și total."
/>

---

### Provocarea 2: Simulator de Retry HTTP pentru Erori Tranzitorii
**Scenariu:** Un client HTTP profesionist reîncearcă cererea **doar** la coduri tranzitorii (`429, 500, 502, 503, 504`), niciodată la `400` sau `401`!  
**Cerință:** Implementează `simulate_http_retry(statuses, max_attempts=3)` care parcurge lista de coduri simulate (până la `max_attempts`), se oprește la primul cod care NU e tranzitoriu (sau când atinge limita) și returnează `{'final_status': int, 'attempts': int, 'succeeded': bool}` (`succeeded` e `True` pentru `200 <= final_status < 300`).

<PythonCompiler
  challenge-id="py-s7-c2"
  title="Provocarea 2: Simulator de Retry HTTP pentru Erori Tranzitorii"
  description="Implementează logica de retry selectiv doar pentru erori HTTP tranzitorii."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Iterează până la min(len(statuses), max_attempts). Dacă statusul nu este în {429, 500, 502, 503, 504}, oprește bucla imediat."
/>
