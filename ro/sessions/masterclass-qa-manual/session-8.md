# Sesiunea 8: Bazele API Testing și Postman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este un API și de ce îl testăm direct 🔌

::: info 🧠 Perspectivă
În Sesiunea 7 am testat „vitrina” aplicației, adică interfața grafică. Spre final am deschis tab-ul *Network* din DevTools și am observat că, în spatele fiecărui click, browserul poartă conversații discrete cu serverul. Astăzi intrăm în acele conversații. Ele se desfășoară printr-un **API**, iar un tester care știe să le asculte și să le provoace direct poate găsi defecte mai devreme, mai rapid și mai precis decât prin interfață. Este momentul în care coborâm un etaj în piramida testării din Sesiunea 2.
:::

### 1.1 Definiția pe înțelesul tuturor

**API** vine de la *Application Programming Interface*, adică „interfață de programare a aplicațiilor”. Dacă interfața grafică este modul în care un **om** vorbește cu o aplicație, API-ul este modul în care **o aplicație vorbește cu altă aplicație**.

Un API definește un **contract**:

- **Ce poți cere** (de exemplu „lista de cărți”, „detaliile comenzii 42”, „creează o comandă nouă”).
- **Cum trebuie să formulezi cererea** (adresa, metoda, parametrii, formatul datelor, autentificarea).
- **Ce vei primi înapoi** (structura răspunsului, codurile de stare, mesajele de eroare).

Când deschizi aplicația băncii pe telefon, aplicația nu are în ea soldul contului tău. Ea trimite o cerere prin API către serverele băncii, primește un răspuns cu datele și le afișează frumos pe ecran. Aceeași bancă are probabil un site web, o aplicație de tabletă și un serviciu de plăți pentru magazine. Toate folosesc, în spate, **aceleași API-uri**.

![Fig. 1 — API-ul ca strat comun între interfețe și backend](/images/sessions/masterclass-qa-manual/qa_s8/fig01_api_layers.png)
<span class="image-caption">**Fig. 1** — API-ul ca strat comun între interfețe și backend:</span>

- **Sus**: mai multe „fețe” ale aceluiași produs, adică site-ul web, aplicația mobilă și integrările partenerilor.
- **Mijloc**: stratul API, singura poartă de intrare către logică și date.
- **Jos**: serviciile de business și baza de date, pe care le vom testa direct în Modulul 4 (SQL).
- **Pentru tester**: un defect în API afectează **toate** interfețele deodată. Un test bun la nivel de API protejează simultan site-ul, aplicația și partenerii.

::: tip 💡 Analogia QualiAdept: „Ospătarul din restaurant”
Într-un restaurant, tu (clientul) nu intri în bucătărie ca să-ți gătești singur. Te uiți în **meniu**, care îți spune ce poți comanda și cum, apoi îi transmiți comanda **ospătarului**. Ospătarul o duce la **bucătărie**, iar bucătăria pregătește mâncarea. Apoi ospătarul îți aduce farfuria sau, dacă un fel de mâncare s-a terminat, vine cu un mesaj: „Ne pare rău, nu mai avem somon.”

- **Clientul** este aplicația care face cererea (browserul, aplicația mobilă, Postman).
- **Meniul** este **documentația API-ului**.
- **Ospătarul** este **API-ul**.
- **Bucătăria** este **serverul** cu logica de business și baza de date.
- **Farfuria** este **răspunsul**, iar „nu mai avem somon” este un **cod de eroare**.

Testerul de API este un client exigent. Comandă exact ce scrie în meniu și verifică dacă primește exact ce s-a promis. Apoi comandă lucruri care **nu** sunt în meniu și verifică dacă ospătarul refuză politicos, în loc să intre în panică sau să aducă altceva.
:::

---

![Foto 1 — Un ospătar într-o cafenea din Paris](/images/sessions/masterclass-qa-manual/photos/qa_s8_waiter.jpg)
<span class="image-caption">**Foto 1** — Un ospătar într-o cafenea din Paris. În analogia QualiAdept, ospătarul este API-ul: preia comanda clientului, o duce la bucătărie și aduce înapoi exact ce s-a cerut sau un mesaj clar când ceva nu este disponibil. Sursa: Florian Plag, Wikimedia Commons, licență CC BY 2.0.</span>

### 1.2 De ce testăm la nivel de API și nu doar prin interfață

| Criteriu | Testare prin GUI | Testare prin API |
|---|---|---|
| **Viteză** | Secunde sau minute per test (încărcare pagini, animații) | Milisecunde per cerere |
| **Stabilitate** | Fragilă la schimbări de design | Stabilă cât timp contractul nu se schimbă |
| **Momentul în ciclul de dezvoltare** | Doar după ce interfața este gata | Imediat ce endpoint-ul există, adesea înainte de interfață |
| **Acoperirea cazurilor negative** | Limitată de ce permite interfața (câmpuri validate în browser) | Completă: poți trimite orice date, inclusiv invalide |
| **Precizia diagnosticului** | „Nu merge salvarea” | „POST /orders întoarce 500 când `customerName` are peste 255 de caractere” |
| **Ce NU poate verifica** | — | Aspectul vizual, experiența utilizatorului |

Un argument foarte important este cel al **validărilor ocolite**. Interfața din browser poate bloca introducerea unei vârste negative într-un formular, dar un atacator (sau un alt client al API-ului) poate trimite direct cererea către server, fără să treacă prin formular. Dacă serverul nu validează la rândul lui datele, ai găsit un defect serios, posibil de securitate. Acest tip de defect **nu poate fi găsit prin GUI**, pentru că interfața „ascunde” problema.

::: warning 🕵️ Ochiul de Tester: validarea din browser nu este o validare
În OrangeHRM, câmpul „Employee Id” acceptă cel mult 10 caractere în interfață. Deschide DevTools, tab-ul *Network*, adaugă un angajat și observă cererea `POST` trimisă către API (un URL care conține `/api/v2/pim/employees`). Ai acolo exact ce a trimis browserul. Întrebarea de tester este: **ce s-ar întâmpla dacă aceeași cerere ar conține un id de 500 de caractere?** Interfața nu te lasă să-l introduci, dar un instrument ca Postman te lasă. Dacă serverul răspunde cu o eroare de validare clară (de exemplu un cod din familia 4xx), totul este în regulă. Dacă răspunde cu 500 sau, mai grav, salvează datele trunchiate fără să anunțe, ai găsit un defect pe care niciun test GUI nu l-ar fi găsit.
:::

---

### 1.3 Tipuri de API-uri pe care le vei întâlni

![Fig. 2 — Cele mai frecvente stiluri de API](/images/sessions/masterclass-qa-manual/qa_s8/fig02_api_types.png)
<span class="image-caption">**Fig. 2** — Cele mai frecvente stiluri de API:</span>

- **REST**: cel mai răspândit stil pentru aplicațiile web. Folosește URL-uri pentru resurse, metode HTTP pentru acțiuni și, de obicei, JSON pentru date. Este stilul pe care îl învățăm în acest modul.
- **SOAP**: un protocol mai vechi și mai formal, bazat pe XML și pe un contract strict (WSDL). Este încă frecvent în bănci, asigurări și sistemele guvernamentale.
- **GraphQL**: clientul trimite o interogare și cere exact câmpurile de care are nevoie, de obicei printr-un singur endpoint. Este popular în aplicațiile cu interfețe complexe.
- **gRPC**: comunicare binară foarte rapidă între servicii interne (microservicii), bazată pe contracte Protocol Buffers.

> 💡 **Știai că?** Postman, instrumentul pe care îl folosim în acest modul, a pornit în 2012 ca o mică extensie de Chrome creată de un inginer indian, Abhinav Asthana, care voia o metodă mai simplă de a testa API-urile la care lucra. Astăzi este folosit de zeci de milioane de dezvoltatori și testeri și suportă REST, SOAP, GraphQL, gRPC și WebSocket.

### 1.4 Ce înseamnă, concret, „testare API”

Testarea API verifică patru lucruri mari:

1. **Funcționalitatea**: endpoint-ul face ce promite documentația? Lista de cărți conține doar cărți de ficțiune când filtrăm după `type=fiction`?
2. **Validarea și tratarea erorilor**: datele invalide sunt respinse cu un cod și un mesaj corect, nu cu o eroare de server?
3. **Securitatea de bază**: endpoint-urile protejate refuză cererile fără autentificare? Un utilizator poate vedea comenzile altui utilizator?
4. **Performanța de bază**: timpii de răspuns sunt rezonabili (de exemplu sub 500 ms pentru o listă simplă)?

Contractul (documentația) este **sursa de adevăr**, exact ca macheta Figma în testarea GUI. Fără documentație, testarea API devine ghicitoare. Cu documentație, devine o verificare sistematică a promisiunilor.

::: info 🧪 Exercițiu de reflexie
Gândește-te la o aplicație pe care o folosești zilnic, de exemplu o aplicație de livrare mâncare. Enumeră cel puțin cinci „întrebări” pe care aplicația de pe telefon trebuie să le pună serverului prin API, de la deschidere până la plasarea comenzii. Pentru fiecare întrebare, imaginează-ți un răspuns de eroare posibil („restaurantul este închis”, „adresa nu este în zona de livrare”). Felicitări: tocmai ai schițat primele cazuri de test negative pentru un API.
:::

---

## Capitolul 2: Modelul client–server și protocolul HTTP 🌐

::: info 🧠 Perspectivă
În IT Masterclass (Sesiunea 7) am urmărit drumul unui pachet de date prin rețea, de la cablu până la protocolul TCP/IP. Acum ne uităm la același drum de la nivelul la care lucrează testerul de API: **HTTP**, „limba” în care browserele, aplicațiile și serverele își formulează cererile și răspunsurile. Nu mai ne interesează cum ajung biții pe fibră optică, ci ce spun mesajele.
:::

### 2.1 Clientul și serverul

Modelul **client–server** împarte rolurile în mod clar:

- **Clientul** inițiază conversația: browserul, aplicația mobilă, Postman sau un alt server.
- **Serverul** ascultă, procesează cererea și trimite un răspuns.

Conversația are mereu aceeași formă: **o cerere (request) → un răspuns (response)**. Serverul nu „sună” niciodată clientul din proprie inițiativă în HTTP-ul clasic. Răspunde doar când este întrebat.

![Fig. 3 — Ciclul cerere–răspuns HTTP](/images/sessions/masterclass-qa-manual/qa_s8/fig03_request_response.png)
<span class="image-caption">**Fig. 3** — Ciclul cerere–răspuns HTTP:</span>

- **1. Rezolvarea numelui (DNS)**: `simple-books-api.click` este tradus într-o adresă IP.
- **2. Conexiunea securizată (TCP + TLS)**: clientul și serverul stabilesc un canal criptat (HTTPS).
- **3. Cererea**: clientul trimite metoda, adresa, headerele și, eventual, un body.
- **4. Procesarea**: serverul validează cererea, aplică logica de business și citește sau scrie în baza de date.
- **5. Răspunsul**: serverul trimite codul de stare, headerele și body-ul (de obicei JSON).
- **Pentru tester**: Postman îți arată la final **durata totală** și, la cerere, descompunerea ei pe aceste etape. Așa afli dacă lentoarea vine din rețea sau din server.

![Foto 2 — Tim Berners-Lee, care a creat la CERN, între 1989 și 1991, primele versiuni ale HTTP, HTML și URL, cele trei fundamente ale Web-ului](/images/sessions/masterclass-qa-manual/photos/qa_s8_tbl.jpg)
<span class="image-caption">**Foto 2** — Tim Berners-Lee, care a creat la CERN, între 1989 și 1991, primele versiuni ale HTTP, HTML și URL, cele trei fundamente ale Web-ului. Fiecare cerere pe care o trimiți din Postman folosește, în esență, ideile lui. Sursa: Internet Archive, Wikimedia Commons, domeniu public.</span>

### 2.2 HTTP este „fără stare” (stateless)

O proprietate esențială a HTTP este că fiecare cerere este **independentă**. Serverul nu își amintește, de la sine, cine ai fost la cererea anterioară. Dacă te-ai autentificat acum o secundă, cererea următoare trebuie să dovedească din nou cine ești, de obicei printr-un **token** trimis într-un header (`Authorization: Bearer ...`) sau printr-un **cookie** de sesiune.

Consecințele pentru tester sunt practice:

- În Postman, după ce obții un token, trebuie să îl atașezi **la fiecare cerere** care cere autentificare (vom automatiza acest lucru în Sesiunea 9).
- Un test bun verifică ce se întâmplă cu un token **lipsă**, **greșit** sau **expirat**.
- Pentru că fiecare cerere este independentă, testele API pot fi rulate în orice ordine. Excepție fac cele pe care le legăm intenționat într-un flux (*chaining*).

::: tip 💡 Analogia QualiAdept: „Ghișeul cu memorie de pește”
Imaginează-ți un ghișeu de bancă unde funcționarul uită complet fiecare client imediat ce acesta pleacă. De fiecare dată când revii, chiar și după zece secunde, trebuie să arăți din nou buletinul. Pare incomod, dar are un avantaj uriaș: oricare dintre cei 50 de funcționari te poate servi, pentru că nu depinzi de memoria unuia singur. Așa scalează serverele moderne. Biletul de ordine pe care îl arăți de fiecare dată este **token-ul**.
:::

---

![Foto 3 — Un switch de rețea într-un dulap de comunicații](/images/sessions/masterclass-qa-manual/photos/qa_s8_switch.jpg)
<span class="image-caption">**Foto 3** — Un switch de rețea într-un dulap de comunicații. Fiecare cerere HTTP trece prin zeci de astfel de echipamente până la server. Pentru testerul de API, toată această infrastructură se reduce la o singură cifră: durata cererii. Sursa: J.smith, Wikimedia Commons, licență CC BY-SA 2.5.</span>

### 2.3 HTTP și HTTPS

**HTTPS** este HTTP transportat printr-un canal criptat cu **TLS**. Pentru tester, două lucruri contează:

- Orice API care manipulează date personale sau autentificare **trebuie** să folosească HTTPS. Un endpoint care funcționează și pe `http://` simplu, fără redirecționare către `https://`, este o problemă de securitate de raportat.
- Certificatele expirate sau invalide produc erori de conexiune. Postman are opțiunea de a dezactiva verificarea certificatului SSL. Este utilă în mediile de test cu certificate auto-semnate, dar **nu trebuie folosită** ca să „treci peste” o problemă reală din producție.

![Foto 4 — Centrul de date de la CERN, locul în care s-a născut Web-ul](/images/sessions/masterclass-qa-manual/photos/qa_s8_cern_dc.jpg)
<span class="image-caption">**Foto 4** — Centrul de date de la CERN, locul în care s-a născut Web-ul. Serverele de azi răspund la miliarde de cereri HTTP pe zi, după aceleași reguli de bază definite acum peste trei decenii. Sursa: Hugovanmeijeren, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.4 Versiunile HTTP pe scurt

| Versiune | Anul | Ce aduce | Ce înseamnă pentru tester |
|---|---|---|---|
| HTTP/0.9 și 1.0 | 1991–1996 | O cerere per conexiune, headere de bază | Doar istorie |
| HTTP/1.1 | 1997–1999 | Conexiuni persistente, header-ul `Host`, chunked transfer | Formatul text pe care îl vezi în Postman și în cărți |
| HTTP/2 | 2015 | Multiplexare binară, compresie de headere | Același „limbaj” (metode, coduri, headere), transport mai rapid |
| HTTP/3 | 2022 | Rulează peste QUIC (UDP), conexiuni mai rapide pe rețele mobile | Transparent pentru testele funcționale |

Vestea bună: **semantica** HTTP (metodele, codurile de stare, headerele) a rămas aceeași, iar specificația de referință curentă pentru ea este **RFC 9110** (2022). Ce înveți azi este valabil indiferent de versiunea folosită de server.

::: info 🧪 Exercițiu de reflexie
Deschide DevTools pe `https://simple-books-api.click/books`, direct în browser, și urmărește tab-ul *Network*. Dă click pe cerere și găsește: metoda folosită, codul de stare, headerul `content-type` al răspunsului și durata totală. Apoi deschide tab-ul *Timing* al cererii. Cât a durat conexiunea și cât a durat așteptarea răspunsului de la server (*Waiting for server response*)? Notează valorile. Le vei compara cu cele din Postman în capitolul 6.
:::

---


<InteractiveChallenge id="qa-s8-1" />

## Capitolul 3: Anatomia unei cereri – URL, metodă, headere și body ✉️

::: info 🧠 Perspectivă
În Sesiunea 7 am desfăcut o pagină web în HTML, CSS și JavaScript. Acum desfacem o cerere HTTP în cele patru componente ale ei. Fiecare componentă este un loc în care pot apărea defecte și, deci, un loc în care testerul trebuie să se uite. Gândește-te la o scrisoare: plicul are o adresă (URL-ul), un tip de serviciu (metoda), ștampile și instrucțiuni de livrare (headerele) și conținutul propriu-zis (body-ul).
:::

![Fig. 4 — Cele patru componente ale unei cereri HTTP](/images/sessions/masterclass-qa-manual/qa_s8/fig04_request_anatomy.png)
<span class="image-caption">**Fig. 4** — Cele patru componente ale unei cereri HTTP:</span>

- **Linia de start**: metoda (`POST`), calea (`/orders`) și versiunea protocolului.
- **Headerele**: perechi `Nume: valoare` cu metadate despre cerere (tipul conținutului, autentificarea, limba).
- **Linia goală**: separă headerele de body. Este obligatorie.
- **Body-ul**: datele trimise, aici un obiect JSON cu `bookId` și `customerName`. Cererile `GET` nu au, de regulă, body.

### 3.1 URL-ul – adresa resursei

Un URL (*Uniform Resource Locator*) are mai multe părți, fiecare cu rolul ei:

![Fig. 5 — Anatomia unui URL de API](/images/sessions/masterclass-qa-manual/qa_s8/fig05_url_anatomy.png)
<span class="image-caption">**Fig. 5** — Anatomia unui URL de API:</span>

- **Schema** (`https://`): protocolul folosit.
- **Gazda** (*host*, `simple-books-api.click`): serverul. Împreună cu schema formează **URL-ul de bază** (*base URL*), pe care în Sesiunea 9 îl vom pune într-o variabilă.
- **Calea** (*path*, `/books/1`): resursa cerută. Partea `1` este un **parametru de cale** (*path parameter*), adică identificatorul unei resurse anume.
- **Parametrii de interogare** (*query parameters*, `?type=fiction&limit=5`): filtre și opțiuni, sub formă de perechi `cheie=valoare` separate prin `&`.
- **Fragmentul** (`#section`): folosit doar de browser. Nu se trimite niciodată la server.

| Tip de parametru | Exemplu | Folosit pentru | Idei de test |
|---|---|---|---|
| Path parameter | `/books/1`, `/orders/PF6Mfl...` | Identificarea unei resurse | Id inexistent, id negativ, id text, id foarte mare |
| Query parameter | `?type=fiction&limit=5` | Filtrare, sortare, paginare | Valoare lipsă, valoare invalidă, limite (0, 1, 20, 21), parametru necunoscut |

::: warning 🕵️ Ochiul de Tester: tehnicile blackbox se aplică perfect pe parametri
Documentația Simple Books API spune că parametrul `limit` acceptă valori între 1 și 20. Este exact situația din Sesiunea 5. Aplică **Boundary Value Analysis**: testează 0, 1, 2, 19, 20 și 21. Aplică apoi **Equivalence Partitioning**: o valoare validă (10), o valoare text (`abc`), o valoare zecimală (`5.5`), o valoare negativă (`-1`) și parametrul trimis fără valoare (`limit=`). Pentru parametrul `type` există două clase valide (`fiction`, `non-fiction`) și o infinitate de clase invalide (`poetry`, `FICTION`, gol). Ai deja zece cazuri de test bine fundamentate pentru un singur endpoint.
:::

---

### 3.2 Metodele HTTP – verbul cererii

Metoda spune serverului **ce vrei să faci** cu resursa:

![Fig. 6 — Metodele HTTP și operațiile CRUD](/images/sessions/masterclass-qa-manual/qa_s8/fig06_http_methods.png)
<span class="image-caption">**Fig. 6** — Metodele HTTP și operațiile CRUD:</span>

- **GET – Read**: citește o resursă sau o listă. Nu trebuie să modifice nimic pe server.
- **POST – Create**: creează o resursă nouă (o comandă, un client API).
- **PUT – Replace**: înlocuiește complet o resursă existentă.
- **PATCH – Update**: modifică parțial o resursă (doar câmpurile trimise).
- **DELETE – Delete**: șterge o resursă.
- **Sigur (*safe*)**: nu modifică starea serverului (GET, HEAD, OPTIONS).
- **Idempotent**: dacă repeți cererea de mai multe ori, efectul final pe server este același ca după prima cerere (GET, PUT, DELETE). POST nu este idempotent: două POST-uri identice creează, de obicei, două comenzi.

| Metodă | Are body? | Sigură | Idempotentă | Cod de succes tipic |
|---|---|---|---|---|
| GET | Nu (de regulă) | Da | Da | 200 OK |
| POST | Da | Nu | Nu | 201 Created |
| PUT | Da | Nu | Da | 200 OK sau 204 No Content |
| PATCH | Da | Nu | Nu neapărat | 200 OK sau 204 No Content |
| DELETE | De regulă nu | Nu | Da | 204 No Content sau 200 OK |
| HEAD | Nu | Da | Da | 200 OK (doar headere) |
| OPTIONS | Nu | Da | Da | 204 sau 200 (metode permise, CORS) |

> 💡 **Știai că?** Idempotența nu este un detaliu academic. Imaginează-ți o aplicație de plăți pe o conexiune mobilă instabilă: utilizatorul apasă „Plătește”, cererea ajunge la server, dar răspunsul se pierde pe drum. Aplicația reîncearcă automat. Dacă operația nu este protejată împotriva repetării, clientul plătește de două ori. De aceea, multe API-uri de plăți acceptă un header special, de tipul `Idempotency-Key`, care permite serverului să recunoască o cerere repetată. Ca tester, întreabă întotdeauna: **ce se întâmplă dacă trimit aceeași cerere de două ori?**

### 3.3 Headerele – instrucțiunile de pe plic

Headerele sunt metadate: nu sunt datele propriu-zise, ci informații **despre** cerere. Cele mai importante pentru tester:

| Header | Exemplu | Ce înseamnă | Idei de test |
|---|---|---|---|
| `Content-Type` | `application/json` | Formatul body-ului trimis | Trimite JSON cu `text/plain`: răspunde serverul cu 415 sau 400? |
| `Accept` | `application/json` | Formatul dorit al răspunsului | Cere `application/xml`: ce primești? |
| `Authorization` | `Bearer eyJhbGciOi...` | Dovada identității | Lipsă, greșit, expirat, al altui utilizator |
| `User-Agent` | `PostmanRuntime/7.x` | Cine face cererea | De regulă nu influențează logica |
| `Accept-Language` | `ro-RO` | Limba preferată | Mesajele de eroare sunt traduse? |
| `Cache-Control` | `no-cache` | Reguli de cache | Datele vechi sunt servite din cache? |

Răspunsul are și el headere proprii, la fel de importante: `Content-Type` (este JSON-ul anunțat?), `Content-Length`, `Location` (după un POST, adresa resursei nou create), `Set-Cookie`, headerele de securitate (`Strict-Transport-Security`, `X-Content-Type-Options`) și headerele de limitare a traficului (*rate limiting*), cum ar fi `Retry-After`.

### 3.4 Body-ul și formatul JSON

Body-ul conține datele propriu-zise. În API-urile REST moderne, formatul dominant este **JSON** (*JavaScript Object Notation*), un format text simplu, ușor de citit atât pentru oameni, cât și pentru programe.

![Fig. 7 — Structura unui document JSON](/images/sessions/masterclass-qa-manual/qa_s8/fig07_json_structure.png)
<span class="image-caption">**Fig. 7** — Structura unui document JSON:</span>

- **Obiect** `{ }`: o colecție de perechi `"cheie": valoare`, separate prin virgulă. Cheile sunt **întotdeauna** între ghilimele duble.
- **Listă** (*array*) `[ ]`: o secvență ordonată de valori, de exemplu o listă de cărți.
- **Tipuri de valori**: text (`"fiction"`), număr (`12.98`), boolean (`true`/`false`), `null`, obiect sau listă.
- **Imbricare**: obiectele pot conține liste, iar listele pot conține obiecte, pe oricâte niveluri.
- **Greșeli frecvente**: ghilimele simple, virgulă după ultimul element, chei fără ghilimele, comentarii. Toate fac JSON-ul **invalid**.

Exemplu de răspuns pentru detaliile unei cărți (valorile din aplicația reală pot diferi):

```json
{
  "id": 1,
  "name": "The Russian",
  "author": "James Patterson and James O. Born",
  "isbn": "1780899475",
  "type": "fiction",
  "price": 12.98,
  "current-stock": 12,
  "available": true
}
```

::: warning 🕵️ Ochiul de Tester: tipul de date este parte din contract
Uită-te atent la valorile din JSON. `"price": 12.98` este un **număr**, dar `"price": "12.98"` este un **text**. Pentru un om sunt identice. Pentru aplicația mobilă care face calcule cu prețul, diferența poate însemna un crash sau un total greșit în coș. Același lucru este valabil pentru `"available": true` (boolean) față de `"available": "true"` (text) și pentru `"id": 1` față de `"id": "1"`. Un tester de API verifică nu doar **valorile**, ci și **tipurile** și **prezența câmpurilor**. Un câmp care lipsește brusc dintr-un răspuns poate „strica” toți clienții care se bazau pe el, chiar dacă serverul răspunde cu 200 OK.
:::

---

::: info 🧪 Exercițiu de reflexie
Scrie pe hârtie cererea HTTP completă (linie de start, headere, linie goală, body) pentru plasarea unei comenzi la Simple Books API: cartea cu id-ul 3, pentru clientul „Ana Ionescu”, cu un token de acces imaginar. Identifică apoi trei locuri din cerere în care ai putea introduce intenționat o eroare și spune ce cod de stare te-ai aștepta să primești în fiecare caz. Vei verifica răspunsurile tale în capitolul 6.
:::

---

## Capitolul 4: Răspunsul și codurile de stare HTTP 🚦

::: info 🧠 Perspectivă
O cerere fără răspuns este ca o scrisoare fără confirmare de primire. În acest capitol învățăm să „citim” răspunsul serverului. Primul lucru la care se uită orice tester este un număr de trei cifre: **codul de stare** (*status code*). El spune, într-o singură privire, dacă cererea a reușit, dacă clientul a greșit ceva sau dacă serverul a avut o problemă. În Sesiunea 7 am văzut deja codurile 200, 404 și 500 în tab-ul *Network*. Acum le dăm sens complet.
:::

### 4.1 Structura răspunsului

Un răspuns HTTP are, ca și cererea, patru părți:

1. **Linia de stare**: versiunea protocolului, codul de stare și un text scurt (de exemplu `HTTP/1.1 201 Created`).
2. **Headerele răspunsului**: `Content-Type`, `Content-Length`, `Date`, `Location` etc.
3. **Linia goală**.
4. **Body-ul răspunsului**: datele cerute sau un mesaj de eroare, de obicei în JSON.

### 4.2 Cele cinci familii de coduri de stare

![Fig. 8 — Harta codurilor de stare HTTP](/images/sessions/masterclass-qa-manual/qa_s8/fig08_status_map.png)
<span class="image-caption">**Fig. 8** — Harta codurilor de stare HTTP:</span>

- **1xx – Informaționale**: „am primit, continuă”. Rar întâlnite în testarea de zi cu zi.
- **2xx – Succes**: cererea a fost primită, înțeleasă și procesată.
- **3xx – Redirecționare**: resursa se află în altă parte sau nu s-a schimbat de la ultima cerere.
- **4xx – Eroare a clientului**: cererea are o problemă: date invalide, lipsa autentificării, resursă inexistentă.
- **5xx – Eroare a serverului**: cererea părea validă, dar serverul nu a reușit să o proceseze.

Codurile pe care le vei folosi zilnic:

| Cod | Nume | Când apare | Exemplu în Simple Books API |
|---|---|---|---|
| **200** | OK | Cerere reușită, cu date în răspuns | `GET /books` |
| **201** | Created | Resursă nouă creată | `POST /orders`, `POST /api-clients` |
| **204** | No Content | Succes, fără body în răspuns | `PATCH /orders/:id`, `DELETE /orders/:id` |
| **301 / 308** | Moved Permanently / Permanent Redirect | Resursa s-a mutat definitiv | `http://` redirecționat spre `https://` |
| **304** | Not Modified | Resursa nu s-a schimbat (cache) | Cereri repetate cu `If-None-Match` |
| **400** | Bad Request | Date invalide sau lipsă | `GET /books?limit=21` |
| **401** | Unauthorized | Lipsește autentificarea sau este invalidă | `GET /orders` fără token |
| **403** | Forbidden | Ești autentificat, dar nu ai drepturi | Un utilizator obișnuit accesează un endpoint de admin |
| **404** | Not Found | Resursa nu există | `GET /books/9999` |
| **405** | Method Not Allowed | Metoda nu este suportată pe acea cale | O metodă de scriere trimisă pe o resursă doar de citire (comportamentul exact depinde de API) |
| **409** | Conflict | Conflict cu starea curentă | `POST /api-clients` cu un e-mail deja înregistrat |
| **415** | Unsupported Media Type | Format de body neacceptat | JSON trimis cu `Content-Type: text/plain` |
| **422** | Unprocessable Content | Sintaxă corectă, dar date care nu respectă regulile | Folosit de multe API-uri pentru validări de business |
| **429** | Too Many Requests | Ai depășit limita de cereri | Rularea unui test de încărcare pe un API public |
| **500** | Internal Server Error | Eroare neprevăzută în server | Un defect de cod, o excepție netratată |
| **502 / 503 / 504** | Bad Gateway / Service Unavailable / Gateway Timeout | Probleme de infrastructură, server supraîncărcat sau oprit | Un serviciu intern a căzut |

> 💡 **Știai că?** Există și un cod de stare „glumă”: **418 I'm a teapot** („Sunt un ceainic”). A fost definit în 1998, într-un document publicat de 1 aprilie despre un protocol imaginar de control al cafetierelor. Deși nu are utilitate practică, este recunoscut de multe biblioteci și servere, iar o încercare din 2017 de a-l elimina a fost abandonată în urma protestelor comunității.

### 4.3 Cine este de vină? 4xx vs. 5xx

Distincția dintre 4xx și 5xx este fundamentală pentru tester, pentru că îți spune **cum să interpretezi** rezultatul:

![Fig. 9 — Arbore de decizie: cum interpretezi un cod de eroare](/images/sessions/masterclass-qa-manual/qa_s8/fig09_who_guilty.png)
<span class="image-caption">**Fig. 9** — Arbore de decizie: cum interpretezi un cod de eroare:</span>

- **Ai trimis intenționat date invalide și ai primit 4xx**: comportament **corect**. Verifică totuși că mesajul de eroare este clar și corect.
- **Ai trimis date valide și ai primit 4xx**: posibil **defect** în validare sau în documentație. Ori serverul respinge date corecte, ori documentația este greșită.
- **Ai primit 5xx, indiferent de date**: aproape întotdeauna un **defect**. Un server bine construit nu „cade” niciodată din cauza datelor primite. Le respinge politicos, cu 4xx.
- **Ai trimis date invalide și ai primit 2xx**: **defect grav**. Serverul a acceptat ceva ce ar fi trebuit să refuze.

::: warning 🕵️ Ochiul de Tester: regula de aur a testerului de API
**Un 500 este întotdeauna un defect, până la proba contrarie.** Dacă trimiți un JSON stricat, cu o acoladă lipsă, serverul ar trebui să răspundă cu 400 Bad Request și un mesaj de tipul „Invalid JSON body”. Dacă răspunde cu 500 Internal Server Error, înseamnă că nimeni nu a tratat acest caz și că, foarte probabil, eroarea a ajuns în logurile serverului ca excepție neprevăzută. În unele cazuri, mesajul de eroare 500 dezvăluie chiar detalii interne (căi de fișiere, versiuni de biblioteci, fragmente de interogări SQL). Este o problemă de securitate care merită raportată separat.
:::

---

### 4.4 Ce verificăm într-un răspuns – dincolo de codul de stare

Un cod 200 nu garantează că răspunsul este corect. Gândește-te la el ca la un plic sosit la timp: încă nu știi ce conține. Lista completă a verificărilor:

![Fig. 10 — Cele șase niveluri de verificare a unui răspuns API](/images/sessions/masterclass-qa-manual/qa_s8/fig10_response_checks.png)
<span class="image-caption">**Fig. 10** — Cele șase niveluri de verificare a unui răspuns API:</span>

- **1. Codul de stare**: este exact cel așteptat (201, nu 200, după un POST)?
- **2. Timpul de răspuns**: se încadrează în limita acceptată?
- **3. Headerele**: `Content-Type` este `application/json`? Există headerele de securitate?
- **4. Structura body-ului (schema)**: există toate câmpurile, cu tipurile corecte?
- **5. Valorile**: datele sunt corecte din punct de vedere business (cartea cu id 1 are numele așteptat, filtrul `type=fiction` întoarce doar ficțiune)?
- **6. Efectele secundare**: după un POST, resursa chiar există? După un DELETE, chiar a dispărut? Aici, în Modulul 4, vom folosi și SQL.

| Nivel | Exemplu de defect care trece de niveluri anterioare |
|---|---|
| Timp | Răspunsul este corect, dar durează 9 secunde |
| Headere | Răspunsul JSON vine cu `Content-Type: text/html`, iar aplicația mobilă nu îl poate interpreta |
| Schema | Câmpul `price` vine ca text („12.98”) în loc de număr |
| Valori | `GET /books?type=fiction` întoarce și o carte `non-fiction` |
| Efecte secundare | `DELETE /orders/:id` întoarce 204, dar comanda apare în continuare la `GET /orders` |

::: tip 💡 Analogia QualiAdept: „Coletul de la curier”
Când primești un colet, nu te mulțumești că a sosit (codul 200). Te uiți dacă a sosit la timp (timpul de răspuns), dacă eticheta este a ta (headerele), dacă cutia are compartimentele promise (schema), dacă produsul din cutie este exact cel comandat, în mărimea și culoarea corectă (valorile), și dacă, după ce ai plătit, comanda apare ca livrată în contul tău (efectele secundare). Un tester de API desface fiecare colet și îl verifică pe toate cele șase niveluri.
:::

---

## Capitolul 5: REST și API-ul nostru de antrenament – Simple Books API 📚

::: info 🧠 Perspectivă
Am învățat „gramatica” HTTP: metode, adrese, headere, coduri. REST este un **stil** de a folosi această gramatică, adică un set de convenții care fac API-urile previzibile. Odată ce înțelegi convențiile REST, poți ghici cum funcționează un API nou chiar înainte să citești documentația, iar abaterile de la convenții devin primele candidate la defecte.
:::

### 5.1 Principiile REST, pe scurt

**REST** (*Representational State Transfer*) a fost descris de informaticianul **Roy Fielding** în teza sa de doctorat din anul 2000, la Universitatea din California, Irvine. Fielding a fost și unul dintre autorii principali ai specificației HTTP/1.1. Principiile esențiale pentru tester:

- **Totul este o resursă**, identificată printr-un URL: `/books`, `/books/1`, `/orders/abc123`.
- **Metodele HTTP exprimă acțiunile** asupra resurselor. Acțiunea nu este scrisă în URL: corect este `DELETE /orders/42`, nu `GET /deleteOrder?id=42`.
- **Comunicare fără stare**: fiecare cerere conține tot ce trebuie pentru a fi procesată (inclusiv autentificarea).
- **Reprezentări**: resursa poate fi transmisă în formate diferite (JSON, XML). În practică, aproape întotdeauna JSON.
- **Interfață uniformă și previzibilă**: aceleași reguli pentru toate resursele.

![Foto 5 — Roy Fielding la conferința OSCON](/images/sessions/masterclass-qa-manual/photos/qa_s8_fielding.jpg)
<span class="image-caption">**Foto 5** — Roy Fielding la conferința OSCON. În teza sa de doctorat din anul 2000, Fielding a descris stilul arhitectural REST, pe care se bazează astăzi majoritatea API-urilor web, inclusiv Simple Books API. Sursa: Phil Whitehouse, Wikimedia Commons, licență CC BY 2.0.</span>

![Fig. 11 — Resurse REST și operații CRUD](/images/sessions/masterclass-qa-manual/qa_s8/fig11_rest_resources.png)
<span class="image-caption">**Fig. 11** — Resurse REST și operații CRUD:</span>

- **Colecția** (`/orders`): `GET` pentru listă, `POST` pentru crearea unui element nou.
- **Elementul** (`/orders/{orderId}`): `GET` pentru detalii, `PUT`/`PATCH` pentru modificare, `DELETE` pentru ștergere.
- **Convenții de denumire**: substantive la plural, litere mici, fără verbe în cale.
- **Pentru tester**: când un API nou respectă tiparul, poți proiecta rapid matricea completă de teste (fiecare metodă × fiecare resursă × cazuri pozitive și negative).

### 5.2 Simple Books API – harta terenului de antrenament

Pe parcursul Modulului 3 vom folosi **Simple Books API**, un API public creat special pentru învățarea testării cu Postman. Simulează o mică bibliotecă: poți consulta cărțile, te poți înregistra ca „client API” și poți plasa, modifica și șterge comenzi.

- **URL de bază**: `https://simple-books-api.click`
- **Documentație**: disponibilă public, inclusiv în materialele de curs Postman de pe GitHub.

![Fig. 12 — Harta endpoint-urilor Simple Books API](/images/sessions/masterclass-qa-manual/qa_s8/fig12_simple_books_map.png)
<span class="image-caption">**Fig. 12** — Harta endpoint-urilor Simple Books API:</span>

- **Zona publică** (fără autentificare): starea API-ului și catalogul de cărți.
- **Înregistrarea**: `POST /api-clients` întoarce un **token de acces** (*access token*), valabil 7 zile conform documentației.
- **Zona protejată** (lacătul): toate operațiile pe comenzi cer headerul `Authorization: Bearer <token>`.
- **Fluxul complet**: înregistrare → listare cărți → comandă → verificare → modificare → ștergere. Îl vom automatiza în Sesiunea 9.

| Metodă | Endpoint | Autentificare | Descriere | Răspuns de succes |
|---|---|---|---|---|
| GET | `/status` | Nu | Starea API-ului | 200, `{"status": "OK"}` |
| GET | `/books` | Nu | Lista cărților; opțional `type` (fiction / non-fiction) și `limit` (1–20) | 200, listă de cărți |
| GET | `/books/:bookId` | Nu | Detaliile unei cărți | 200, obiect carte |
| POST | `/api-clients` | Nu | Înregistrare client API (`clientName`, `clientEmail`) | 201, `accessToken` |
| POST | `/orders` | Da | Plasare comandă (`bookId`, `customerName`) | 201, `orderId` |
| GET | `/orders` | Da | Toate comenzile clientului | 200, listă de comenzi |
| GET | `/orders/:orderId` | Da | Detaliile unei comenzi | 200, obiect comandă |
| PATCH | `/orders/:orderId` | Da | Modificare `customerName` | 204, fără body |
| DELETE | `/orders/:orderId` | Da | Ștergerea unei comenzi | 204, fără body |

> 💡 **Știai că?** Fiind un API public de antrenament, Simple Books API este folosit simultan de foarte mulți cursanți. Dacă primești `409 Conflict` la înregistrare, înseamnă că perechea nume–e-mail este deja folosită. Folosește un e-mail unic, de exemplu cu data și ora în el (`ana.20261127.1030@example.com`). În Sesiunea 9 vom genera automat e-mailuri unice cu variabile dinamice.

![Foto 6 — Un centru de date modern văzut de sus (Google, Council Bluffs, Iowa)](/images/sessions/masterclass-qa-manual/photos/qa_s8_google_dc.jpg)
<span class="image-caption">**Foto 6** — Un centru de date modern văzut de sus (Google, Council Bluffs, Iowa). API-urile publice rulează pe infrastructuri de acest tip, unde fiecare cerere poate fi procesată de oricare dintre mii de servere. Este încă un motiv pentru care HTTP este „fără stare”. Sursa: Chad Davis, Wikimedia Commons, licență CC BY 2.0.</span>

### 5.3 Matricea de teste pentru Simple Books API

Pe baza documentației și a tehnicilor din Sesiunea 5, putem construi o matrice de teste înainte să deschidem Postman:

| ID | Endpoint | Scenariu | Tehnică | Rezultat așteptat |
|---|---|---|---|---|
| API-BOOKS-01 | GET `/books` | Fără parametri | Pozitiv | 200, listă nevidă, fiecare carte are `id`, `name`, `type`, `available` |
| API-BOOKS-02 | GET `/books?type=fiction` | Filtru valid | EP | 200, toate cărțile au `type = "fiction"` |
| API-BOOKS-03 | GET `/books?type=poetry` | Filtru invalid | EP | 400, mesaj de eroare despre valorile permise |
| API-BOOKS-04 | GET `/books?limit=1` | Limita minimă | BVA | 200, exact 1 carte |
| API-BOOKS-05 | GET `/books?limit=20` | Limita maximă | BVA | 200, cel mult 20 de cărți |
| API-BOOKS-06 | GET `/books?limit=21` | Peste limită | BVA | 400, mesaj că valoarea nu poate depăși 20 |
| API-BOOKS-07 | GET `/books?limit=0` | Sub limită | BVA | 400 |
| API-BOOKS-08 | GET `/books/1` | Carte existentă | Pozitiv | 200, `id = 1`, câmpuri complete |
| API-BOOKS-09 | GET `/books/9999` | Carte inexistentă | Negativ | 404, mesaj „No book with id 9999” sau echivalent |
| API-AUTH-01 | POST `/api-clients` | Date valide, e-mail nou | Pozitiv | 201, `accessToken` nevid |
| API-AUTH-02 | POST `/api-clients` | Același e-mail a doua oară | Negativ | 409, „API client already registered” |
| API-ORD-01 | POST `/orders` | Fără token | Securitate | 401 |
| API-ORD-02 | POST `/orders` | Token valid, carte disponibilă | Pozitiv | 201, `orderId` nevid |
| API-ORD-03 | POST `/orders` | Carte indisponibilă (`available: false`) | Negativ | Eroare 4xx cu mesaj clar |
| API-ORD-04 | POST `/orders` | Fără `customerName` | EP | 400 |

::: info 🧪 Exercițiu de reflexie
Completează matricea de mai sus cu cel puțin cinci cazuri noi pentru endpoint-urile `GET /orders/:orderId`, `PATCH /orders/:orderId` și `DELETE /orders/:orderId`. Gândește-te la: comanda altui client, o comandă deja ștearsă, un id inventat, un `customerName` gol, un `customerName` de 1.000 de caractere și ștergerea de două ori a aceleiași comenzi (idempotență). Pentru fiecare caz, notează codul de stare pe care îl aștepți și motivul.
:::

---


<InteractiveChallenge id="qa-s8-2" />

## Capitolul 6: Primii pași în Postman 🚀

::: info 🧠 Perspectivă
Până acum am făcut teorie și am testat „cu creionul pe hârtie”. Este momentul să deschidem instrumentul cu care vom lucra în următoarele trei sesiuni. Postman este pentru testerul de API ce este DevTools pentru testerul GUI: un laborator în care construiești cereri, le trimiți, inspectezi răspunsurile și, din Sesiunea 9, scrii verificări automate. Tot ce construim azi în Postman va fi rulat din linia de comandă în Sesiunea 10, cu Newman.
:::

### 6.1 Instalare și primul workspace

1. Descarcă aplicația desktop Postman de pe site-ul oficial (`postman.com/downloads`), pentru Windows, macOS sau Linux.
2. Creează un cont gratuit sau autentifică-te. Contul permite sincronizarea colecțiilor între calculatoare și lucrul în echipă.
3. Creează un **workspace** nou, de exemplu „QualiAdept – API Testing”. Workspace-ul este un spațiu de lucru care grupează colecții, medii și istoricul cererilor.
4. Creează o **colecție** nouă, „Simple Books API”. Colecția este un dosar de cereri salvate, organizate pe subfoldere.

> 💡 **Știai că?** Există și o versiune web a Postman, care rulează în browser. Pentru API-uri publice funcționează direct. Pentru API-uri care rulează local pe calculatorul tău (de exemplu `localhost:3000`), versiunea web are nevoie de o mică aplicație de legătură numită *Postman Agent*. Pentru acest curs recomandăm aplicația desktop.

### 6.2 Interfața Postman, pe zone

![Fig. 13 — Zonele principale ale interfeței Postman](/images/sessions/masterclass-qa-manual/qa_s8/fig13_postman_ui.png)
<span class="image-caption">**Fig. 13** — Zonele principale ale interfeței Postman:</span>

- **1. Bara laterală**: colecții, medii (*environments*), istoric.
- **2. Bara cererii**: metoda (listă derulantă), URL-ul și butonul **Send**.
- **3. Tab-urile cererii**: *Params* (parametrii de interogare, ca tabel), *Authorization*, *Headers*, *Body*, *Scripts* (pre-request și post-response) și *Settings*.
- **4. Zona răspunsului**: body-ul (Pretty, Raw, Preview), headerele, cookie-urile și rezultatele testelor.
- **5. Bara de stare a răspunsului**: codul de stare, durata (ms) și dimensiunea (B/KB). Sunt primele trei lucruri la care te uiți după fiecare Send.
- **6. Selectorul de mediu**: alegi setul de variabile activ (Local, Test, Staging). Îl folosim intens în Sesiunea 9.

### 6.3 Prima cerere: este API-ul în viață?

Primul test, în orice proiect, este un test de fum (*smoke test*): răspunde serverul?

1. În colecție, adaugă o cerere nouă numită „Status”.
2. Metoda: **GET**. URL: `https://simple-books-api.click/status`.
3. Apasă **Send**.

Răspunsul așteptat este `200 OK`, cu un body de forma:

```json
{
  "status": "OK"
}
```

Uită-te la bara de stare: durata ar trebui să fie de ordinul zecilor sau sutelor de milisecunde. Dacă este de câteva secunde, notează asta. Primul răspuns poate fi mai lent dacă serverul „se trezește” după o perioadă de inactivitate (*cold start*). Repetă cererea și compară.

### 6.4 Parametri de interogare și parametri de cale

**Lista de cărți, filtrată.** Creează cererea „List books”:

- Metoda **GET**, URL `https://simple-books-api.click/books`.
- În tab-ul **Params** adaugă `type` = `fiction` și `limit` = `5`. Observă cum Postman actualizează automat URL-ul: `/books?type=fiction&limit=5`.
- Apasă **Send** și verifică manual: sunt cel mult 5 cărți? Toate au `"type": "fiction"`?

Poți dezactiva temporar un parametru debifându-l, fără să-l ștergi. Este foarte util pentru testele negative: păstrezi `limit=21` în tabel și îl activezi doar când ai nevoie de el.

**Detaliile unei cărți.** Creează cererea „Get single book”:

- URL `https://simple-books-api.click/books/:bookId`. Postman recunoaște sintaxa `:bookId` ca **parametru de cale** și îl afișează în tab-ul Params, în secțiunea *Path Variables*.
- Setează `bookId` = `1` și trimite cererea. Încearcă apoi `9999`, `0`, `-1` și `abc`. Notează codul de stare și mesajul pentru fiecare.

::: warning 🕵️ Ochiul de Tester: citește mesajele de eroare ca pe niște cerințe
Când trimiți `limit=21`, Simple Books API răspunde cu `400 Bad Request` și un mesaj care explică faptul că valoarea nu poate fi mai mare de 20. Verifică trei lucruri la orice mesaj de eroare: **este corect** (descrie problema reală)? **Este util** (spune utilizatorului ce să facă)? **Este sigur** (nu dezvăluie detalii interne, cum ar fi numele tabelelor, căile de pe server sau stack trace-ul)? Un mesaj „Something went wrong” la o eroare de validare este un defect de calitate, chiar dacă codul de stare este corect.
:::

---

### 6.5 Înregistrarea și obținerea token-ului

Pentru operațiile cu comenzi avem nevoie de un token.

1. Creează cererea „Register API client”, metoda **POST**, URL `https://simple-books-api.click/api-clients`.
2. În tab-ul **Body** alege **raw** și formatul **JSON**. Postman adaugă automat headerul `Content-Type: application/json`.
3. Scrie body-ul, cu un e-mail unic:

```json
{
  "clientName": "Ana Ionescu QA",
  "clientEmail": "ana.ionescu.qa.20261127@example.com"
}
```

4. Apasă **Send**. Răspunsul așteptat este `201 Created`, cu un body de forma:

```json
{
  "accessToken": "a1b2c3d4e5f6..."
}
```

5. Copiază valoarea token-ului. Trimite apoi aceeași cerere a doua oară. Ar trebui să primești `409 Conflict`, cu mesajul că clientul este deja înregistrat. Felicitări: tocmai ai executat primul caz de test negativ pe un API real.

### 6.6 Prima comandă: o cerere autentificată

1. Creează cererea „Submit order”, metoda **POST**, URL `https://simple-books-api.click/orders`.
2. În tab-ul **Authorization** alege tipul **Bearer Token** și lipește token-ul. Postman va trimite automat headerul `Authorization: Bearer <token>`.
3. Body (raw, JSON):

```json
{
  "bookId": 1,
  "customerName": "Maria Popescu"
}
```

4. Apasă **Send**. Răspunsul așteptat este `201 Created`:

```json
{
  "created": true,
  "orderId": "PF6MflPDcuhWobZcgmJy5"
}
```

5. Testează acum **negativ**: dezactivează autentificarea (*No Auth*) și trimite din nou. Ar trebui să primești `401` și un mesaj despre lipsa headerului `Authorization`. Apoi încearcă un `bookId` inexistent și o carte indisponibilă. Ce coduri și mesaje primești?

> 💡 **Știai că?** Token-ul de acces este, practic, o parolă temporară. Nu îl lipi în capturi de ecran, în tichete Jira sau în mesaje pe chat. În Sesiunea 9 îl vom salva într-o variabilă de mediu de tip *secret*, iar în Sesiunea 10 îl vom transmite pipeline-ului CI printr-un mecanism de secrete, fără să apară vreodată în cod.

### 6.7 De la cerere salvată la caz de test documentat

Fiecare cerere din colecție poate deveni un caz de test reutilizabil. În acest stadiu, verificările sunt încă **manuale**: tu te uiți la răspuns și compari cu rezultatul așteptat. Un caz de test API documentat în Zephyr Scale sau TestRail arată astfel:

| Câmp | Conținut |
|---|---|
| **ID** | API-ORD-01 |
| **Titlu** | POST /orders fără token de acces este respins cu 401 |
| **Precondiții** | API disponibil (`GET /status` întoarce 200) |
| **Date de test** | Body: `{"bookId": 1, "customerName": "Test"}`; fără headerul Authorization |
| **Pași** | 1. Trimite cererea POST `/orders` cu body-ul de mai sus, fără autentificare. |
| **Rezultat așteptat** | Cod 401; body JSON cu un câmp `error` care explică lipsa autentificării; nu se creează nicio comandă |
| **Verificare suplimentară** | Cu un token valid, `GET /orders` nu conține o comandă nouă pentru „Test” |
| **Prioritate** | High (securitate) |

Observă ultima verificare: nu ne mulțumim cu codul 401. Verificăm și **efectul secundar**, adică faptul că nu s-a creat comanda. Este nivelul 6 din Fig. 10.

::: info 🧪 Exercițiu de reflexie
Construiește în Postman, în colecția „Simple Books API”, câte o cerere pentru fiecare dintre cele 15 cazuri din matricea de la 5.3. Organizează-le în trei foldere: **Books**, **Auth** și **Orders**. Execută-le manual, una câte una, și completează pentru fiecare rezultatul real (cod, mesaj, durată). Marchează cu roșu orice diferență față de rezultatul așteptat. Discută diferențele cu un coleg: este un defect al API-ului, o greșeală a documentației sau o așteptare greșită din partea ta? În Sesiunea 9 vom transforma toate aceste verificări manuale în teste automate.
:::

---

## Capitolul Bonus: Când API-urile au vorbit prea mult – trei incidente reale 📜

::: info 🧠 Perspectivă
Am spus în capitolul 1 că un API este o poartă de intrare către date. Poveștile de mai jos arată ce se întâmplă când poarta rămâne deschisă: milioane de date personale expuse nu prin atacuri sofisticate, ci prin cereri HTTP banale, pe care orice cursant la finalul acestei sesiuni le-ar putea trimite din Postman. Toate trei ar fi putut fi descoperite de un tester care pune întrebarea simplă: **„ce se întâmplă dacă trimit cererea fără token sau cu id-ul altcuiva?”**
:::

### B.1 Optus – un endpoint fără autentificare (Australia, septembrie 2022)

Optus, al doilea cel mai mare operator de telecomunicații din Australia, a anunțat în septembrie 2022 că datele a aproximativ **9,8 milioane** de clienți actuali și foști au fost accesate de un atacator. Printre ele se aflau nume, date de naștere, adrese, numere de telefon și, pentru aproximativ 2,1 milioane de oameni, numere de documente de identitate.

Conform investigațiilor publice și acțiunii în instanță inițiate ulterior de autoritatea australiană de reglementare în comunicații, atacatorul a folosit un **API expus public, care nu cerea autentificare**. Controlul de acces ar fi fost dezactivat accidental printr-o eroare de cod rămasă nedescoperită ani la rând. În plus, identificatorii clienților erau **ușor de ghicit** (secvențiali), așa că atacatorul putea parcurge înregistrările una după alta.

**Lecția pentru tester**: testul API-ORD-01 din această sesiune („cererea fără token este respinsă cu 401”) trebuie aplicat **fiecărui** endpoint care întoarce date personale, nu doar celor „importante”. Iar identificatorii previzibili (1, 2, 3…) sunt un semnal pentru un test suplimentar: pot accesa resursa cu id-ul următor?

### B.2 Peloton – profiluri private disponibile prin API (2021)

Peloton, compania americană de biciclete de fitness conectate la internet, avea în 2021 câteva milioane de utilizatori. Un cercetător în securitate de la firma Pen Test Partners a descoperit că API-ul folosit de aplicațiile Peloton răspundea la cereri **neautentificate** cu date despre conturile utilizatorilor: vârstă, sex, oraș, greutate, statistici de antrenament și, în unele cazuri, ziua de naștere. Asta se întâmpla **inclusiv pentru utilizatorii care își setaseră profilul ca privat** în aplicație.

Cercetătorul a raportat problema în ianuarie 2021. Conform relatărilor publicate, o primă remediere a fost doar parțială: compania a cerut autentificare, dar orice utilizator autentificat putea vedea în continuare datele altor utilizatori. Problema a fost rezolvată complet abia după ce a devenit publică, în mai 2021.

**Lecția pentru tester**: setarea „profil privat” din interfață nu înseamnă nimic dacă API-ul nu o respectă. Testează **autorizarea**, nu doar autentificarea. Creează doi utilizatori de test, A și B, și verifică dacă A poate citi, modifica sau șterge resursele lui B. Această categorie de defecte, numită în limbajul de securitate *Broken Object Level Authorization*, este de ani buni pe primul loc în clasamentul OWASP al riscurilor de securitate pentru API-uri.

### B.3 USPS „Informed Visibility” – 60 de milioane de conturi la vedere (noiembrie 2018)

În noiembrie 2018, jurnalistul de securitate Brian Krebs a dezvăluit o problemă gravă pe site-ul Serviciului Poștal al Statelor Unite (USPS). Un API folosit de serviciul „Informed Visibility”, destinat urmăririi coletelor de către companii, permitea **oricărui utilizator autentificat** pe usps.com să interogheze datele **altor utilizatori**: adrese de e-mail, nume de utilizator, adrese poștale, numere de telefon și alte detalii. Erau expuse datele a aproximativ **60 de milioane** de conturi.

API-ul accepta chiar și **căutări cu caractere wildcard**, prin care se puteau obține liste întregi de înregistrări dintr-o singură cerere. Conform relatărilor, un cercetător semnalase problema cu aproximativ un an mai devreme, fără ca aceasta să fie remediată.

**Lecția pentru tester**: parametrii de căutare și de filtrare sunt și ei date de intrare și trebuie testați cu tehnicile din Sesiunea 5. Ce se întâmplă cu un filtru gol, cu `*`, cu `%` sau cu o valoare foarte generală? Primești doar datele tale sau ale tuturor? Iar un defect raportat și ignorat rămâne un risc. Urmărirea defectelor până la închidere (Sesiunea 4) este la fel de importantă ca găsirea lor.

> 💡 **Știai că?** În sesiunea următoare transformăm verificările manuale în **teste automate scrise în JavaScript**, direct în Postman. Vom lega cererile între ele, astfel încât token-ul obținut la înregistrare să fie folosit automat de comanda următoare. Vom testa și scenariile de securitate din acest Capitol Bonus: fără token, cu token greșit și cu resursele altui client.


<InteractiveChallenge id="qa-s8-3" />
