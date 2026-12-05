# Sesiunea 9: Testare Avansată în Postman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-9.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ciclul complet CRUD – POST, GET, PATCH, PUT și DELETE 🔄

::: info 🧠 Perspectivă
În Sesiunea 8 am învățat „gramatica” HTTP și am trimis primele cereri către Simple Books API, verificând răspunsurile cu ochiul liber. Am obținut un token, am plasat o comandă și am văzut coduri precum 201, 401 și 409. Acum facem trei pași mari înainte: parcurgem **întreg ciclul de viață** al unei resurse, transformăm verificările manuale în **teste automate scrise în JavaScript** și legăm cererile într-un **flux** care rulează singur. La finalul sesiunii, colecția ta va fi pregătită să ruleze din linia de comandă, cu Newman, în Sesiunea 10.
:::

### 1.1 Viața unei comenzi, de la naștere la ștergere

O resursă REST are un ciclu de viață previzibil. Pentru o comandă din Simple Books API, el arată astfel:

![Fig. 1 — Ciclul de viață al unei comenzi și verificările de la fiecare pas](/images/sessions/masterclass-qa-manual/qa_s9/fig01_crud_lifecycle.png)
<span class="image-caption">**Fig. 1** — Ciclul de viață al unei comenzi și verificările de la fiecare pas:</span>

- **Create (POST /orders)**: comanda se naște. Verificăm `201`, `created: true` și un `orderId` nevid.
- **Read (GET /orders/:orderId)**: comanda există și are exact datele trimise (`bookId`, `customerName`).
- **Update (PATCH /orders/:orderId)**: modificăm numele clientului. Verificăm `204`, apoi citim din nou ca să confirmăm schimbarea.
- **Delete (DELETE /orders/:orderId)**: comanda este ștearsă. Verificăm `204`.
- **Verificarea „post-mortem” (GET după DELETE)**: aceeași cerere GET trebuie să întoarcă acum `404`. Abia acum știm sigur că ștergerea a funcționat.

Ultimul pas este cel care face diferența dintre un tester începător și unul experimentat. Un `204` după DELETE înseamnă doar că serverul **spune** că a șters. Un `404` la citirea ulterioară **dovedește** că resursa a dispărut. Este nivelul 6 din Sesiunea 8, cel al efectelor secundare.

### 1.2 PATCH în practică

Simple Books API permite modificarea numelui clientului unei comenzi:

```http
PATCH https://simple-books-api.click/orders/{{orderId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "customerName": "Maria Popescu-Ionescu"
}
```

Răspunsul așteptat este `204 No Content`, adică succes fără body. Observă două lucruri:

- **Nu poți verifica modificarea din răspuns**, pentru că nu există body. Ai nevoie de un `GET` ulterior.
- Doar `customerName` poate fi modificat, conform documentației. Ce se întâmplă dacă trimiți și `bookId`? Este ignorat în tăcere, este respins cu 400 sau este modificat, deși documentația spune altceva? Oricare ar fi răspunsul, trebuie să fie **consecvent cu documentația**.

### 1.3 PUT vs. PATCH – o diferență care contează

Simple Books API folosește doar PATCH pentru modificări, dar în proiectele reale vei întâlni frecvent ambele metode. Diferența este importantă pentru testare:

![Fig. 2 — PUT înlocuiește, PATCH modifică](/images/sessions/masterclass-qa-manual/qa_s9/fig02_put_vs_patch.png)
<span class="image-caption">**Fig. 2** — PUT înlocuiește, PATCH modifică:</span>

- **Starea inițială**: un angajat cu `firstName`, `lastName`, `email` și `department`.
- **PUT cu un body incomplet** (doar `firstName` și `email`): resursa este **înlocuită complet**. Câmpurile netrimise pot fi șterse sau resetate la valori implicite.
- **PATCH cu același body**: sunt modificate **doar** câmpurile trimise. Restul rămân neatinse.
- **Pentru tester**: la fiecare endpoint PUT, testează explicit ce se întâmplă cu câmpurile omise. Este una dintre cele mai frecvente surse de pierdere accidentală de date.

::: tip 💡 Analogia QualiAdept: „Renovarea apartamentului”
**PUT** este ca atunci când îi spui constructorului: „Iată planul complet al apartamentului. Fă-l exact așa.” Dacă ai uitat să desenezi bucătăria în plan, constructorul o va demola, pentru că nu apare în noul plan. **PATCH** este ca atunci când îi spui: „Schimbă doar faianța din baie.” Restul apartamentului rămâne neatins. Testerul este persoana care verifică, după fiecare intervenție, că bucătăria mai există.
:::

---

### 1.4 DELETE și idempotența

DELETE este, teoretic, **idempotent**: dacă ștergi aceeași comandă de două ori, starea finală a serverului este aceeași (comanda nu există). Răspunsul la a doua ștergere poate însă diferi: unele API-uri întorc din nou `204`, altele `404`. Ambele variante sunt acceptabile **dacă sunt documentate și consecvente**.

| Pas | Cerere | Rezultat așteptat (Simple Books API) | Ce verificăm |
|---|---|---|---|
| 1 | `DELETE /orders/{{orderId}}` | 204 No Content | Ștergerea este acceptată |
| 2 | `GET /orders/{{orderId}}` | 404 Not Found | Comanda chiar a dispărut |
| 3 | `DELETE /orders/{{orderId}}` (din nou) | 404 sau 204, conform documentației | Comportament consecvent, nu 500 |
| 4 | `GET /orders` | Lista nu conține `{{orderId}}` | Efect secundar în colecție |

::: warning 🕵️ Ochiul de Tester: cine are voie să șteargă?
Creează **doi** clienți API diferiți, A și B, fiecare cu token-ul lui. Cu token-ul lui A, plasează o comandă. Apoi încearcă să citești, să modifici și să ștergi acea comandă folosind token-ul lui B. Răspunsul corect este `404` (comanda „nu există” pentru B) sau `403` (comanda există, dar B nu are drepturi). Dacă B poate șterge comanda lui A, ai găsit exact tipul de defect din Capitolul Bonus al Sesiunii 8 (*Broken Object Level Authorization*). Acesta este primul test de securitate pe care îl automatizăm în acest curs.
:::

---

::: info 🧪 Exercițiu de reflexie
Desenează pe hârtie ciclul de viață al unei resurse **Employee** din OrangeHRM (creare, citire, modificare, ștergere) și, pentru fiecare pas, scrie trei verificări: una pentru codul de stare, una pentru conținutul răspunsului și una pentru efectul secundar. Gândește-te apoi la cazuri speciale: ce se întâmplă dacă ștergi un angajat care are deja cereri de concediu aprobate? Sau dacă modifici e-mailul unui angajat cu o adresă deja folosită de altcineva?
:::

---

## Capitolul 2: Variabile și medii (environments) 🧩

::: info 🧠 Perspectivă
În Sesiunea 8 am copiat manual token-ul dintr-un răspuns și l-am lipit în tab-ul Authorization. Am scris același URL de bază, `https://simple-books-api.click`, în fiecare cerere. Funcționează pentru zece cereri. Pentru o sută de cereri, rulate pe trei medii diferite (Test, Staging, Producție), devine un coșmar. Variabilele rezolvă această problemă: scrii valoarea o singură dată și o folosești peste tot.
:::

### 2.1 Sintaxa de bază

În Postman, o variabilă se folosește scriind numele ei între **acolade duble**: `{{numeVariabila}}`. Poate apărea aproape oriunde: în URL, în parametri, în headere, în body și în setările de autentificare.

```http
POST {{baseUrl}}/orders
Authorization: Bearer {{accessToken}}

{
  "bookId": {{bookId}},
  "customerName": "{{customerName}}"
}
```

Când trimiți cererea, Postman înlocuiește fiecare `{{...}}` cu valoarea curentă. Dacă o variabilă nu este definită, textul rămâne exact cum este scris, iar URL-ul devine invalid (`{{baseUrl}}/orders`). Este o eroare clasică de începător, ușor de recunoscut: variabila apare **roșie** în editor.

### 2.2 Cele cinci niveluri (scope-uri) de variabile

Postman are mai multe „niveluri” la care poți defini o variabilă, de la cel mai larg la cel mai restrâns:

![Fig. 3 — Nivelurile variabilelor în Postman și ordinea de prioritate](/images/sessions/masterclass-qa-manual/qa_s9/fig03_variable_scopes.png)
<span class="image-caption">**Fig. 3** — Nivelurile variabilelor în Postman și ordinea de prioritate:</span>

- **Global**: disponibile în tot workspace-ul. Sunt utile pentru valori de test rapide, dar ușor de folosit greșit.
- **Collection**: aparțin unei colecții și călătoresc împreună cu ea la export. Locul potrivit pentru valori comune tuturor mediilor.
- **Environment**: aparțin unui mediu (Test, Staging, Producție). Schimbi mediul și se schimbă toate valorile deodată.
- **Data**: provin dintr-un fișier CSV sau JSON folosit la rularea colecției (vom folosi acest nivel în Sesiunea 10).
- **Local**: create din scripturi, cu `pm.variables.set()`. Trăiesc doar pe durata unei cereri sau a unei rulări.
- **Regula de prioritate**: dacă aceeași variabilă există la mai multe niveluri, **câștigă nivelul cel mai restrâns** (local → data → environment → collection → global).

| Scope | Unde o definești | Cine o vede | Exemplu potrivit |
|---|---|---|---|
| Global | Environments → Globals | Toate colecțiile din workspace | `tempDebugFlag` |
| Collection | Colecție → tab-ul Variables | Toate cererile din colecție | `bookId` implicit, `apiVersion` |
| Environment | Environments → mediu nou | Toate cererile, când mediul este activ | `baseUrl`, `accessToken`, `clientEmail` |
| Data | Fișier CSV/JSON la rulare | Doar rularea respectivă | `customerName` pentru 50 de iterații |
| Local | Script, `pm.variables.set()` | Doar cererea sau rularea curentă | O valoare intermediară calculată |

::: tip 💡 Analogia QualiAdept: „Etichetele din bucătăria restaurantului”
Gândește-te la un lanț de restaurante. **Rețeta oficială** a lanțului (global) spune că supa are 5 g de sare. **Meniul unui restaurant anume** (collection) poate spune 6 g. **Bucătăria de la Cluj** (environment) are propria etichetă lipită pe frigider: 4 g, pentru gustul local. **Comanda clientului** de la masa 7 (data) cere „fără sare”. Bucătarul respectă întotdeauna instrucțiunea **cea mai specifică**. Exact așa decide și Postman ce valoare să folosească.
:::

---

![Foto 1 — Memorie cu inele de ferită, tehnologia dominantă pentru memoria calculatoarelor între anii '50 și '70](/images/sessions/masterclass-qa-manual/photos/qa_s9_core.jpg)
<span class="image-caption">**Foto 1** — Memorie cu inele de ferită, tehnologia dominantă pentru memoria calculatoarelor între anii '50 și '70. O variabilă este, în esență, un loc cu nume în memorie. În Postman, același nume poate avea valori diferite, în funcție de nivelul (scope-ul) la care este definit. Sursa: José Luis Briz Velasco / Museo de Informática Histórica (UNIZAR), Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 2.3 Mediile: aceeași colecție, mai multe servere

Un **environment** este un set de variabile care descrie un anumit server sau context. În proiectele reale ai, de obicei, cel puțin trei:

![Fig. 4 — Aceeași colecție rulată pe trei medii](/images/sessions/masterclass-qa-manual/qa_s9/fig04_environments.png)
<span class="image-caption">**Fig. 4** — Aceeași colecție rulată pe trei medii:</span>

- **Colecția** conține doar `{{baseUrl}}`, `{{accessToken}}` și celelalte variabile, niciodată valori fixe.
- **Mediul Test**: serverul echipei de QA, cu date de test care pot fi șterse oricând.
- **Mediul Staging**: o copie cât mai fidelă a producției, folosită pentru verificarea finală înainte de release.
- **Mediul Producție**: serverul real. Pe el rulezi, de regulă, doar teste **de citire**, sigure (*smoke tests*), niciodată teste care creează sau șterg date reale.
- **Selectorul de mediu** din colțul din dreapta-sus al Postman decide care set de valori este activ.

Pentru Simple Books API avem un singur server, dar putem simula conceptul creând mediul „Simple Books – Public”:

| Variabilă | Tip | Valoare inițială | Observații |
|---|---|---|---|
| `baseUrl` | default | `https://simple-books-api.click` | Fără `/` la final |
| `clientName` | default | `QualiAdept Student` | |
| `clientEmail` | default | (gol) | Va fi generat automat din script |
| `accessToken` | **secret** | (gol) | Completat automat după înregistrare; ascuns pe ecran |
| `orderId` | default | (gol) | Completat automat după crearea comenzii |

> 💡 **Știai că?** Postman face diferența între **valoarea inițială** (*initial value*), care se sincronizează cu serverele Postman și se partajează cu colegii din workspace, și **valoarea curentă** (*current value*), care rămâne doar pe calculatorul tău. În versiunile recente, denumirile pot apărea ușor diferit, dar principiul rămâne același. Regula de aur: **nu pune niciodată token-uri, parole sau chei reale în valoarea inițială**. Marchează-le ca tip *secret* și păstrează-le doar în valoarea curentă sau într-un seif de secrete (*Postman Vault*).

### 2.4 Variabile dinamice: date unice la fiecare rulare

Postman are un set de **variabile dinamice** predefinite, care generează automat o valoare nouă la fiecare utilizare. Le recunoști după semnul `$`:

| Variabilă | Exemplu de valoare | Utilizare tipică |
|---|---|---|
| `{{$guid}}` | `611c2e81-2ccb-42d8-9ddc-2d0bfa65c1b4` | Identificatori unici |
| `{{$timestamp}}` | `1764232200` | Marcaj de timp Unix (secunde) |
| `{{$isoTimestamp}}` | `2026-11-27T08:30:00.000Z` | Date în format ISO |
| `{{$randomInt}}` | `427` | Numere între 0 și 1000 |
| `{{$randomFullName}}` | `Jane Doe` | Nume de test |
| `{{$randomEmail}}` | `Kory.Hilpert@yahoo.com` | E-mailuri de test |
| `{{$randomUUID}}` | `6929bb52-3ab2-448a-9796-d6480ecad36b` | Identificatori unici |

Pentru înregistrarea la Simple Books API, problema codului `409 Conflict` de la e-mailurile repetate se rezolvă elegant:

```json
{
  "clientName": "QA {{$randomFullName}}",
  "clientEmail": "qa.{{$timestamp}}.{{$randomInt}}@example.com"
}
```

::: warning 🕵️ Ochiul de Tester: datele aleatoare au două fețe
Datele generate aleator rezolvă coliziunile, dar fac testele **mai greu de reprodus**. Dacă un test pică o dată la 50 de rulări pentru că `$randomFullName` a generat un nume cu apostrof („O'Connor”), cum reproduci defectul? Două reguli practice: salvează în log (cu `console.log`) valorile generate, ca să poți relua exact cazul care a picat, și folosește date aleatoare doar unde unicitatea contează. Pentru cazurile-limită (nume cu apostrof, diacritice, 255 de caractere), folosește **date fixe și intenționate**, alese cu tehnicile din Sesiunea 5.
:::

---

::: info 🧪 Exercițiu de reflexie
Creează în Postman mediul „Simple Books – Public” cu variabilele din tabelul de la 2.3. Înlocuiește în toate cererile din colecția ta URL-ul complet cu `{{baseUrl}}`. Duplică apoi mediul sub numele „Simple Books – Greșit” și schimbă `baseUrl` într-o adresă inexistentă. Rulează o cerere cu fiecare mediu. Ce eroare primești în al doilea caz și în ce zonă a Postman o vezi? Ai observat că nu este un cod de stare HTTP, ci o eroare de conexiune?
:::

---


<InteractiveChallenge id="qa-s9-1" />

## Capitolul 3: Scripturi și teste automate în Postman ⚙️

::: info 🧠 Perspectivă
Până acum, Postman a fost un „poștaș” care duce scrisori și aduce răspunsuri, iar tu ai citit fiecare răspuns ca să decizi dacă testul a trecut. Din acest capitol, Postman devine și **inspectorul** care citește răspunsul în locul tău. Scrii o singură dată, în JavaScript, ce înseamnă „corect”, iar Postman verifică automat la fiecare rulare. Este primul tău contact real cu automatizarea testelor. Vei vedea că nu este nevoie să fii programator ca să scrii teste solide.
:::

### 3.1 Cele două momente în care rulează un script

Fiecare cerere, folder sau colecție din Postman are un tab **Scripts**, cu două secțiuni:

- **Pre-request**: rulează **înainte** de trimiterea cererii. Îl folosești pentru a pregăti date: generezi un e-mail unic, calculezi o dată, setezi o variabilă.
- **Post-response**: rulează **după** primirea răspunsului. Aici scrii testele (verificările) și extragi date pentru cererile următoare. În versiunile mai vechi ale Postman, această secțiune se numea **Tests**.

![Fig. 5 — Ordinea de execuție a scripturilor în Postman](/images/sessions/masterclass-qa-manual/qa_s9/fig05_script_order.png)
<span class="image-caption">**Fig. 5** — Ordinea de execuție a scripturilor în Postman:</span>

- **Înainte de cerere**: rulează mai întâi scriptul pre-request al **colecției**, apoi cel al **folderului**, apoi cel al **cererii**.
- **Cererea** este trimisă la server.
- **După răspuns**: rulează scriptul post-response al colecției, apoi al folderului, apoi al cererii.
- **Pentru tester**: verificările comune tuturor cererilor (de exemplu „timpul de răspuns este sub 2 secunde”) se pun **o singură dată**, la nivel de colecție. Verificările specifice se pun la nivel de cerere.

### 3.2 Anatomia unui test Postman

Un test Postman folosește funcția `pm.test()`, care primește un **nume** (ce verificăm, în limbaj natural) și o **funcție** cu verificarea propriu-zisă:

```javascript
pm.test("Codul de stare este 201 Created", function () {
    pm.response.to.have.status(201);
});
```

![Fig. 6 — Anatomia unui test Postman](/images/sessions/masterclass-qa-manual/qa_s9/fig06_test_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomia unui test Postman:</span>

- **`pm`**: obiectul principal al Postman, prin care accesezi răspunsul, variabilele și cererea.
- **`pm.test("…")`**: definește un test cu un nume lizibil. Numele apare în tab-ul *Test Results* și, mai târziu, în rapoartele Newman.
- **Funcția de verificare**: conține una sau mai multe **aserțiuni**. Dacă oricare aserțiune eșuează, testul este marcat **FAIL**.
- **`pm.expect(...)`**: aserțiunile în stil BDD (biblioteca Chai), care se citesc aproape ca o propoziție în engleză: „expect value to equal 5”.
- **Regula de denumire**: numele testului descrie **comportamentul așteptat**, nu acțiunea („Comanda nouă are un orderId nevid”, nu „Test 3”).

### 3.3 Rețetele de bază: 12 teste pe care le vei scrie mereu

```javascript
// 1. Codul de stare exact
pm.test("Status 200 OK", () => pm.response.to.have.status(200));

// 2. Codul face parte dintr-o listă de valori acceptate
pm.test("Status de succes (200 sau 204)", () => {
    pm.expect(pm.response.code).to.be.oneOf([200, 204]);
});

// 3. Timpul de răspuns
pm.test("Răspuns în mai puțin de 1000 ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(1000);
});

// 4. Header-ul Content-Type
pm.test("Răspunsul este JSON", () => {
    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
});

// 5. Body-ul este JSON valid și îl citim
const body = pm.response.json();

// 6. Un câmp există
pm.test("Răspunsul conține orderId", () => {
    pm.expect(body).to.have.property("orderId");
});

// 7. Tipul unui câmp
pm.test("orderId este text nevid", () => {
    pm.expect(body.orderId).to.be.a("string").and.not.be.empty;
});

// 8. Valoarea exactă
pm.test("created este true", () => {
    pm.expect(body.created).to.eql(true);
});

// 9. Un text conține o valoare
pm.test("Mesajul de eroare menționează limita", () => {
    pm.expect(body.error).to.include("20");
});

// 10. O listă are dimensiunea așteptată
pm.test("Cel mult 5 cărți", () => {
    pm.expect(body.length).to.be.within(1, 5);
});

// 11. Un număr într-un interval
pm.test("Prețul este pozitiv", () => {
    pm.expect(body.price).to.be.above(0);
});

// 12. Un câmp NU există (de exemplu date sensibile)
pm.test("Răspunsul nu expune e-mailul clientului", () => {
    pm.expect(body).to.not.have.property("clientEmail");
});
```

> 💡 **Știai că?** În editorul de scripturi Postman există o listă de **snippets** (fragmente de cod gata scrise): „Status code: Code is 200”, „Response body: JSON value check”, „Response time is less than 200ms”, „Set an environment variable” și altele. Un click pe snippet inserează codul în editor. Este cel mai bun mod de a învăța sintaxa: pornești de la snippet și îl adaptezi. În versiunile recente, Postman oferă și un asistent AI (Postbot), care poate propune teste pornind de la răspuns. Tratează propunerile lui ca pe un punct de plecare: verifică întotdeauna dacă testează **comportamentul cerut**, nu doar ce a întors serverul azi.

### 3.4 Aserțiunile Chai pe scurt

| Aserțiune | Ce verifică | Exemplu |
|---|---|---|
| `.to.eql(x)` | Egalitate profundă (inclusiv obiecte și liste) | `pm.expect(body.type).to.eql("fiction")` |
| `.to.equal(x)` | Egalitate strictă (`===`) | `pm.expect(body.id).to.equal(1)` |
| `.to.be.a("tip")` | Tipul valorii | `.to.be.a("number")`, `.to.be.an("array")` |
| `.to.have.property("k")` | Existența unei chei | `pm.expect(body).to.have.property("name")` |
| `.to.include(x)` | Text sau listă care conține x | `pm.expect(body.error).to.include("limit")` |
| `.to.be.oneOf([...])` | Valoare dintr-o listă | `.to.be.oneOf(["fiction", "non-fiction"])` |
| `.to.be.above(n)` / `.below(n)` | Mai mare / mai mic | `.to.be.below(500)` |
| `.to.be.within(a, b)` | Interval închis | `.to.be.within(1, 20)` |
| `.to.be.true` / `.false` / `.null` | Valori speciale | `pm.expect(body.available).to.be.true` |
| `.to.not...` | Negația oricărei aserțiuni | `.to.not.be.empty` |
| `.to.match(/regex/)` | Expresie regulată | `.to.match(/^[A-Za-z0-9_-]{21}$/)` |

::: warning 🕵️ Ochiul de Tester: un test care nu poate pica nu este un test
O greșeală frecventă la început este scrierea unor teste care trec întotdeauna. De exemplu, `pm.expect(body.orderId)` fără nicio aserțiune la final nu verifică nimic. Alt exemplu este o verificare pusă într-o buclă `forEach` peste o listă **goală**: bucla nu rulează niciodată, iar testul „trece”. Practica profesionistă se numește **„vezi-l picând”**: după ce scrii un test, modifică temporar rezultatul așteptat (de exemplu `status(201)` → `status(299)`) și verifică dacă testul chiar pică. Abia apoi readu-l la valoarea corectă. Un test pe care nu l-ai văzut niciodată picând este o presupunere, nu o dovadă.
:::

---

![Foto 2 — O cartelă perforată cu o singură instrucțiune FORTRAN](/images/sessions/masterclass-qa-manual/photos/qa_s9_fortran.jpg)
<span class="image-caption">**Foto 2** — O cartelă perforată cu o singură instrucțiune FORTRAN. Acum 60 de ani, fiecare linie de cod era o cartelă de carton. Astăzi, un test Postman de câteva rânduri de JavaScript rulează în milisecunde, de mii de ori pe zi. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY-SA 2.5.</span>

### 3.5 Scripturile pre-request: pregătirea datelor

Scriptul pre-request rulează înainte de cerere și este locul ideal pentru generarea de date. Exemplu pentru cererea de înregistrare:

```javascript
// Pre-request pentru POST /api-clients
const stamp = Date.now();
pm.environment.set("clientName", `QualiAdept Student ${stamp}`);
pm.environment.set("clientEmail", `qa.student.${stamp}@example.com`);
console.log("Înregistrăm clientul:", pm.environment.get("clientEmail"));
```

Body-ul cererii folosește apoi variabilele:

```json
{
  "clientName": "{{clientName}}",
  "clientEmail": "{{clientEmail}}"
}
```

Mesajele `console.log` apar în **Postman Console** (meniul *View → Show Postman Console* sau butonul *Console* din bara de jos). Consola arată și cererea exactă trimisă, cu toate variabilele deja înlocuite. Este primul loc în care te uiți când un test pică „inexplicabil”.

::: info 🧪 Exercițiu de reflexie
Adaugă la cererea „List books” (`GET {{baseUrl}}/books?type=fiction&limit=5`) cel puțin cinci teste: codul de stare, timpul de răspuns, tipul conținutului, numărul maxim de cărți și faptul că toate cărțile au `type = "fiction"`. Aplică apoi regula „vezi-l picând”: schimbă temporar `type=fiction` în `type=non-fiction` în URL și verifică dacă testul pentru tipul cărților pică. Dacă nu pică, testul tău are o problemă. Află care.
:::

---

## Capitolul 4: Parsarea răspunsurilor JSON 🔍

::: info 🧠 Perspectivă
În Sesiunea 8 am învățat structura JSON: obiecte, liste, tipuri de valori. Acum învățăm să **navigăm** prin ea din cod. Un răspuns API real poate avea sute de câmpuri, pe mai multe niveluri. Ca să scrii teste precise, trebuie să poți spune exact ce vrei să verifici: „al treilea element din listă”, „toate cărțile disponibile”, „câmpul `city` din obiectul `address` al primului angajat”.
:::

### 4.1 Calea către o valoare

![Fig. 7 — Navigarea într-un răspuns JSON](/images/sessions/masterclass-qa-manual/qa_s9/fig07_json_navigation.png)
<span class="image-caption">**Fig. 7** — Navigarea într-un răspuns JSON:</span>

- **`pm.response.json()`** transformă textul răspunsului într-un obiect JavaScript pe care îl poți explora.
- **Punctul (`.`)** coboară într-un obiect: `body.address.city`.
- **Parantezele drepte cu index** aleg un element dintr-o listă, numărând de la **0**: `body[0]` este primul element.
- **Parantezele drepte cu text** sunt obligatorii când numele cheii conține caractere speciale: `body["current-stock"]`. Scrierea `body.current-stock` ar fi interpretată ca o scădere.
- **Combinarea**: `body.employees[2].address.city` înseamnă „orașul din adresa celui de-al treilea angajat”.

Exemplu pe răspunsul la `GET /books/1`:

```javascript
const book = pm.response.json();

pm.test("Cartea 1 are datele de bază", () => {
    pm.expect(book.id).to.eql(1);
    pm.expect(book.name).to.be.a("string").and.not.be.empty;
    pm.expect(book.type).to.be.oneOf(["fiction", "non-fiction"]);
    pm.expect(book.price).to.be.a("number").and.to.be.above(0);
    pm.expect(book["current-stock"]).to.be.a("number").and.to.be.at.least(0);
    pm.expect(book.available).to.be.a("boolean");
});
```

![Foto 3 — Douglas Crockford, programatorul american care a popularizat și a specificat formatul JSON la începutul anilor 2000](/images/sessions/masterclass-qa-manual/photos/qa_s9_crockford.jpg)
<span class="image-caption">**Foto 3** — Douglas Crockford, programatorul american care a popularizat și a specificat formatul JSON la începutul anilor 2000. Crockford spune adesea că nu a „inventat” JSON, ci l-a „descoperit”, pentru că sintaxa exista deja în JavaScript. Sursa: Robert Claypool, Wikimedia Commons, CC0.</span>

### 4.2 Lucrul cu liste: verificări pe toate elementele

Cele mai valoroase teste verifică **fiecare** element dintr-o listă, nu doar primul. JavaScript oferă câteva metode foarte utile pentru tester:

| Metodă | Ce face | Exemplu de utilizare în teste |
|---|---|---|
| `array.length` | Numărul de elemente | Lista nu este goală, respectă limita |
| `array.every(fn)` | `true` dacă **toate** elementele respectă condiția | Toate cărțile sunt de tip fiction |
| `array.some(fn)` | `true` dacă **măcar un** element respectă condiția | Există măcar o carte disponibilă |
| `array.find(fn)` | Primul element care respectă condiția | Găsește cartea cu un anumit nume |
| `array.filter(fn)` | Toate elementele care respectă condiția | Doar cărțile disponibile |
| `array.map(fn)` | O listă nouă, transformată | Lista tuturor id-urilor |

```javascript
const books = pm.response.json();

pm.test("Lista nu este goală și respectă limita", () => {
    pm.expect(books).to.be.an("array").that.is.not.empty;
    pm.expect(books.length).to.be.at.most(5);
});

pm.test("Toate cărțile sunt de ficțiune", () => {
    pm.expect(books.every(b => b.type === "fiction")).to.be.true;
});

pm.test("Fiecare carte are câmpurile obligatorii", () => {
    books.forEach(b => {
        pm.expect(b).to.have.all.keys("id", "name", "type", "available");
    });
});

pm.test("Id-urile sunt unice", () => {
    const ids = books.map(b => b.id);
    pm.expect(new Set(ids).size).to.eql(ids.length);
});

// Salvăm id-ul primei cărți disponibile pentru comanda următoare
const firstAvailable = books.find(b => b.available === true);
pm.test("Există cel puțin o carte disponibilă", () => {
    pm.expect(firstAvailable, "nicio carte disponibilă").to.exist;
});
if (firstAvailable) pm.environment.set("bookId", firstAvailable.id);
```

::: warning 🕵️ Ochiul de Tester: mesajul de eroare al testului este pentru colegul tău
Când un test pică la 3 dimineața într-un pipeline CI, persoana care citește raportul nu are contextul tău. Diferența dintre `expected false to be true` și `AssertionError: cartea cu id 7 are type "non-fiction"` este diferența dintre o oră de investigații și un minut. Folosește al doilea parametru al `pm.expect(valoare, "mesaj")` sau construiește numele testului dinamic: `pm.test("Cartea " + b.id + " are tipul fiction", ...)`. Un test bun eșuează **explicând de ce**.
:::

---

### 4.3 Validarea schemei JSON

Verificarea câmp cu câmp devine lungă când răspunsul are zeci de câmpuri. O alternativă profesionistă este **validarea pe bază de schemă** (*JSON Schema*): descrii o singură dată forma corectă a răspunsului (ce câmpuri există, ce tipuri au, care sunt obligatorii), iar Postman verifică automat orice răspuns față de ea.

![Fig. 8 — Validarea răspunsului față de o schemă JSON](/images/sessions/masterclass-qa-manual/qa_s9/fig08_json_schema.png)
<span class="image-caption">**Fig. 8** — Validarea răspunsului față de o schemă JSON:</span>

- **Schema** este contractul: tipurile, câmpurile obligatorii, valorile permise (`enum`) și limitele (`minimum`).
- **Răspunsul real** este comparat automat cu schema.
- **Rezultatul**: testul trece doar dacă **toate** regulile sunt respectate. Mesajul de eroare spune exact ce câmp a încălcat contractul.
- **Avantaj**: când un developer schimbă din greșeală `price` din număr în text, testul de schemă pică imediat, chiar dacă nimeni nu a scris un test special pentru `price`.

```javascript
const bookSchema = {
    type: "object",
    required: ["id", "name", "author", "type", "price", "current-stock", "available"],
    properties: {
        id:              { type: "integer", minimum: 1 },
        name:            { type: "string", minLength: 1 },
        author:          { type: "string" },
        isbn:            { type: "string" },
        type:            { type: "string", enum: ["fiction", "non-fiction"] },
        price:           { type: "number", minimum: 0 },
        "current-stock": { type: "integer", minimum: 0 },
        available:       { type: "boolean" }
    }
};

pm.test("Răspunsul respectă schema cărții", () => {
    pm.response.to.have.jsonSchema(bookSchema);
});
```

> 💡 **Știai că?** Versiunile mai vechi ale Postman foloseau pentru validarea schemelor o bibliotecă numită `tv4`, care este acum depreciată. Vei găsi încă mult cod de forma `tv4.validate(...)` în tutoriale vechi. Varianta recomandată astăzi este `pm.response.to.have.jsonSchema(schema)`, care folosește în spate biblioteca modernă Ajv.

![Foto 4 — Sir Tony Hoare, informaticianul care a introdus referința null în 1965 și care a numit-o mai târziu „greșeala mea de un miliard de dolari”](/images/sessions/masterclass-qa-manual/photos/qa_s9_hoare.jpg)
<span class="image-caption">**Foto 4** — Sir Tony Hoare, informaticianul care a introdus referința null în 1965 și care a numit-o mai târziu „greșeala mea de un miliard de dolari”. Valorile null, câmpurile lipsă și textele goale rămân și azi una dintre cele mai frecvente surse de defecte în API-uri. Sursa: Rama, Wikimedia Commons, licență CC BY-SA 2.0 FR.</span>

### 4.4 Valori speciale: `null`, câmp lipsă și text gol

Trei situații care arată la fel pentru un om, dar sunt foarte diferite pentru un program:

| Situație | JSON | `body.discount` | Verificare potrivită |
|---|---|---|---|
| Câmpul are o valoare | `{"discount": 10}` | `10` | `.to.eql(10)` |
| Câmpul este explicit gol | `{"discount": null}` | `null` | `.to.be.null` |
| Câmpul lipsește | `{}` | `undefined` | `.to.not.have.property("discount")` |
| Text gol | `{"discount": ""}` | `""` | `.to.be.empty` |

Contractul API trebuie să spună clar care dintre aceste variante este corectă. Dacă documentația spune „`discount` este opțional”, un client poate primi oricare dintre ultimele trei variante, iar aplicația mobilă trebuie să le trateze pe toate. Testele tale verifică ce promite contractul.

::: info 🧪 Exercițiu de reflexie
Scrie o schemă JSON pentru răspunsul la `GET /orders/{{orderId}}` (observă mai întâi răspunsul real în Postman: ce câmpuri are, ce tipuri). Adaugă testul de schemă la cerere. Apoi aplică regula „vezi-l picând”: modifică temporar schema, de exemplu cerând ca `quantity` să fie text, și verifică mesajul de eroare. Este suficient de clar pentru cineva care nu a văzut niciodată schema?
:::

---

## Capitolul 5: Înlănțuirea cererilor (chaining) – un flux care rulează singur 🔗

::: info 🧠 Perspectivă
Am învățat să extragem valori din răspunsuri și să le salvăm în variabile. Acum folosim această abilitate ca să construim un **flux complet**: înregistrare → listare cărți → comandă → verificare → modificare → ștergere → confirmare. Fiecare cerere preia de la cea anterioară exact ce îi trebuie, fără copiere manuală. Exact așa lucrează și utilizatorii reali: aplicația mobilă obține un token la login și îl folosește apoi la fiecare acțiune.
:::

### 5.1 Principiul ștafetei

![Fig. 9 — Fluxul înlănțuit pentru Simple Books API](/images/sessions/masterclass-qa-manual/qa_s9/fig09_chaining_flow.png)
<span class="image-caption">**Fig. 9** — Fluxul înlănțuit pentru Simple Books API:</span>

- **Pasul 1 – Register**: scriptul post-response salvează `accessToken` în mediu.
- **Pasul 2 – List books**: salvează `bookId`-ul primei cărți disponibile.
- **Pasul 3 – Submit order**: folosește `{{accessToken}}` și `{{bookId}}` și salvează `orderId`.
- **Pașii 4–6 – Get / Patch / Get**: folosesc `{{orderId}}` și verifică modificarea.
- **Pașii 7–8 – Delete / Get**: șterg comanda și confirmă că a dispărut (404).
- **Săgețile portocalii** sunt variabilele care trec de la un pas la altul, ca ștafeta într-o cursă.

::: tip 💡 Analogia QualiAdept: „Ștafeta”
Într-o cursă de ștafetă, fiecare alergător primește bățul de la cel dinainte și i-l predă celui de după. Dacă un alergător scapă bățul, cursa se oprește, oricât de rapizi ar fi ceilalți. Variabilele sunt bățul de ștafetă al fluxului tău de teste. Un test bun verifică, la fiecare predare, că bățul există (`orderId` nu este gol) înainte ca următorul alergător să pornească. Altfel, vei primi zeci de erori confuze („404 pentru orderId undefined”) în loc de una singură, clară: „Comanda nu a fost creată”.
:::

---

### 5.2 Scripturile post-response care predau ștafeta

**Pasul 1 – Register (`POST {{baseUrl}}/api-clients`)**

```javascript
pm.test("Client înregistrat: 201 Created", () => pm.response.to.have.status(201));

const res = pm.response.json();
pm.test("Răspunsul conține un accessToken", () => {
    pm.expect(res.accessToken).to.be.a("string").and.not.be.empty;
});
pm.environment.set("accessToken", res.accessToken);
```

**Pasul 3 – Submit order (`POST {{baseUrl}}/orders`)**

Body:

```json
{
  "bookId": {{bookId}},
  "customerName": "{{$randomFullName}}"
}
```

Post-response:

```javascript
pm.test("Comandă creată: 201 Created", () => pm.response.to.have.status(201));

const order = pm.response.json();
pm.test("created = true și orderId nevid", () => {
    pm.expect(order.created).to.eql(true);
    pm.expect(order.orderId).to.be.a("string").and.not.be.empty;
});
pm.environment.set("orderId", order.orderId);

// Salvăm și numele trimis, ca să-l comparăm la pasul următor
const sent = JSON.parse(pm.request.body.raw);
pm.environment.set("customerName", sent.customerName);
```

Observă ultima parte: citim **body-ul cererii trimise** (`pm.request.body.raw`) ca să știm ce nume a generat `$randomFullName`. Fără acest pas, nu am putea verifica la `GET` că numele salvat este cel trimis.

**Pasul 4 – Get order (`GET {{baseUrl}}/orders/{{orderId}}`)**

```javascript
pm.test("Comanda există: 200 OK", () => pm.response.to.have.status(200));

const o = pm.response.json();
pm.test("Comanda are datele trimise", () => {
    pm.expect(o.id).to.eql(pm.environment.get("orderId"));
    pm.expect(o.bookId).to.eql(Number(pm.environment.get("bookId")));
    pm.expect(o.customerName).to.eql(pm.environment.get("customerName"));
});
```

Atenție la `Number(...)`: variabilele de mediu sunt stocate ca **text**, iar `bookId` din răspuns este **număr**. `"1"` nu este egal cu `1` în aserțiunea `.eql`. Este o capcană în care cade aproape oricine la început.

**Pasul 7 – Delete și pasul 8 – Get după ștergere**

```javascript
// Post-response la DELETE {{baseUrl}}/orders/{{orderId}}
pm.test("Comandă ștearsă: 204 No Content", () => pm.response.to.have.status(204));

// Post-response la GET {{baseUrl}}/orders/{{orderId}} (după DELETE)
pm.test("Comanda ștearsă nu mai există: 404", () => pm.response.to.have.status(404));
pm.environment.unset("orderId");   // facem curat după noi
```

### 5.3 Teste negative și de securitate în același flux

Un flux complet nu verifică doar „drumul fericit” (*happy path*). Adaugă în folderul **Security** al colecției câteva cereri dedicate:

| Cerere | Ce schimbăm | Rezultat așteptat | Test Postman |
|---|---|---|---|
| Order – no token | Authorization: *No Auth* | 401 | `pm.response.to.have.status(401)` |
| Order – invalid token | `Bearer abc123` | 401 | idem, plus mesaj de eroare nevid |
| Order – other client | Token-ul unui al doilea client API | 404 (sau 403) | `pm.expect(pm.response.code).to.be.oneOf([403, 404])` |
| Order – invalid body | `{"bookId": "unu"}` | 400 | 400 + `body.error` există |
| Order – unavailable book | `bookId` al unei cărți cu `available: false` | 4xx | `pm.expect(pm.response.code).to.be.within(400, 499)` |

Pentru testul „other client”, ai nevoie de un al doilea token. Îl poți obține direct dintr-un script, fără o cerere separată în colecție, cu `pm.sendRequest`:

```javascript
// Pre-request la cererea "Order – other client"
pm.sendRequest({
    url: pm.environment.get("baseUrl") + "/api-clients",
    method: "POST",
    header: { "Content-Type": "application/json" },
    body: {
        mode: "raw",
        raw: JSON.stringify({
            clientName: "Intrus " + Date.now(),
            clientEmail: "intrus." + Date.now() + "@example.com"
        })
    }
}, (err, res) => {
    if (err) { console.error(err); return; }
    pm.variables.set("otherToken", res.json().accessToken);
});
```

În tab-ul Authorization al cererii folosești apoi `{{otherToken}}`. Variabila este de nivel **local** (`pm.variables`), deci dispare după rulare și nu „poluează” mediul.

::: warning 🕵️ Ochiul de Tester: dependențele ascunse dintre teste
Fluxurile înlănțuite sunt puternice, dar au un risc: dacă pasul 3 pică, pașii 4–8 pică și ei, în cascadă. Raportul arată atunci 6 eșecuri în loc de unul. Două practici te protejează. Prima: **verifică precondițiile** la începutul fiecărui pas dependent și oprește fluxul elegant dacă lipsesc. A doua: păstrează testele independente (de exemplu „GET /books/1”) **separat** de fluxurile înlănțuite, ca să poată rula și când fluxul este stricat.

```javascript
// Pre-request la "Get order": nu are sens să rulăm fără orderId
if (!pm.environment.get("orderId")) {
    console.warn("Lipsește orderId – sar peste cerere");
    pm.execution.skipRequest();
}
```
:::

---

### 5.4 Controlul ordinii de execuție

În mod implicit, Collection Runner rulează cererile **în ordinea din colecție**, de sus în jos. Poți schimba ordinea din scripturi:

```javascript
// Sari direct la o anumită cerere (după nume)
pm.execution.setNextRequest("Delete order");

// Oprește rularea după cererea curentă
pm.execution.setNextRequest(null);
```

În cod mai vechi vei întâlni forma `postman.setNextRequest(...)`, care funcționează în continuare. Folosește aceste comenzi cu moderație. O colecție a cărei ordine reală este ascunsă în scripturi devine greu de înțeles și de întreținut. De cele mai multe ori, este suficient să ordonezi corect cererile în folder.

::: info 🧪 Exercițiu de reflexie
Construiește folderul **E2E Order Flow** cu cele 8 pași din Fig. 9 și scrie pentru fiecare cel puțin două teste. Rulează folderul de trei ori la rând. Trec toate testele de fiecare dată? Dacă nu, ce date se repetă între rulări și cum le faci unice? Apoi „strică” intenționat pasul 3 (de exemplu cu un `bookId` inexistent) și observă cum se propagă eroarea. Adaugă verificările de precondiții din 5.3 și compară raportul înainte și după.
:::

---


<InteractiveChallenge id="qa-s9-2" />

## Capitolul 6: Collection Runner și organizarea unei colecții profesioniste 🏃

::: info 🧠 Perspectivă
Am construit cereri, teste și fluxuri. Acum avem nevoie de un mod de a le rula **pe toate odată**, cu un singur click, și de a citi rezultatul ca pe un raport. Postman are pentru asta **Collection Runner**. Este și ultima etapă înainte de Sesiunea 10, unde aceeași colecție va rula fără interfață grafică, din terminal și din pipeline-uri CI/CD.
:::

### 6.1 Structura unei colecții care poate fi întreținută

![Fig. 10 — Structura recomandată a colecției Simple Books API](/images/sessions/masterclass-qa-manual/qa_s9/fig10_collection_structure.png)
<span class="image-caption">**Fig. 10** — Structura recomandată a colecției Simple Books API:</span>

- **Nivelul colecției**: variabile comune, autentificare implicită (Bearer `{{accessToken}}`) și teste generale (timp de răspuns, Content-Type).
- **00 – Setup**: înregistrarea clientului și pregătirea datelor.
- **01 – Books**: teste independente pe catalog (pozitive și negative).
- **02 – E2E Order Flow**: fluxul înlănțuit din capitolul 5.
- **03 – Security**: cererile fără token, cu token greșit și cu token străin.
- **99 – Teardown**: curățenie (ștergerea comenzilor create, dacă au rămas).
- **Prefixele numerice** păstrează ordinea de execuție vizibilă și previzibilă.

Teste comune la nivel de colecție (tab-ul Scripts al colecției → Post-response):

```javascript
pm.test("[Global] Timp de răspuns sub 2000 ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

if (pm.response.code !== 204) {
    pm.test("[Global] Răspunsul are Content-Type JSON", () => {
        pm.expect(pm.response.headers.get("Content-Type") || "").to.include("application/json");
    });
}

pm.test("[Global] Nu există erori de server (5xx)", () => {
    pm.expect(pm.response.code).to.be.below(500);
});
```

Aceste trei teste se aplică automat **fiecărei** cereri din colecție, fără să le copiezi de 30 de ori. Condiția pentru `204` este importantă: un răspuns fără body nu are, de obicei, Content-Type JSON, iar testul ar pica fără motiv.

### 6.2 Rularea cu Collection Runner

1. Dă click dreapta pe colecție (sau pe un folder) → **Run collection**.
2. Alege **mediul** (de exemplu „Simple Books – Public”).
3. Setează **numărul de iterații** (de câte ori se rulează tot setul) și, opțional, o **întârziere** între cereri (de exemplu 200 ms, ca să nu suprasoliciți un API public).
4. Bifează sau debifează cererile pe care vrei să le rulezi și reordonează-le prin tragere, dacă e nevoie.
5. Apasă **Run Simple Books API**.

![Fig. 11 — Cum citești rezultatele din Collection Runner](/images/sessions/masterclass-qa-manual/qa_s9/fig11_runner_results.png)
<span class="image-caption">**Fig. 11** — Cum citești rezultatele din Collection Runner:</span>

- **Sumarul**: totalul testelor trecute (*Passed*) și picate (*Failed*), durata totală și durata medie a unei cereri.
- **Lista cererilor**: pentru fiecare, metoda, URL-ul, codul de stare, durata și testele cu PASS sau FAIL.
- **Filtrul Failed**: arată doar testele picate. Este primul click după fiecare rulare.
- **Detaliile unei cereri**: un click pe cerere arată cererea exactă trimisă și răspunsul primit. Folosește-le în bug report.

> 💡 **Știai că?** Collection Runner poate rula colecția și cu un **fișier de date** (CSV sau JSON): fiecare rând din fișier devine o iterație, iar coloanele devin variabile de nivel *data*. Este baza testării **data-driven**: aceeași comandă, testată automat cu 50 de nume de clienți diferite (cu diacritice, apostrofuri, 255 de caractere). Vom folosi intens această funcție din linia de comandă în Sesiunea 10.

![Foto 5 — Mecanismul unității IBM 350 RAMAC (1956), primul hard disk comercial, cu o capacitate de aproximativ 5 MB](/images/sessions/masterclass-qa-manual/photos/qa_s9_ramac.jpg)
<span class="image-caption">**Foto 5** — Mecanismul unității IBM 350 RAMAC (1956), primul hard disk comercial, cu o capacitate de aproximativ 5 MB. Un fișier de date pentru testarea data-driven, cu mii de rânduri, ar fi umplut atunci un dulap întreg. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 6.3 Bune practici pentru o colecție profesionistă

| Practică | De ce contează |
|---|---|
| Niciun URL, token sau id scris fix în cereri | Colecția rulează pe orice mediu și nu expune secrete |
| Nume de cereri clare („Submit order – no token”) | Rapoartele se citesc fără să deschizi colecția |
| Nume de teste care descriu comportamentul | Un test picat explică singur ce nu funcționează |
| Fiecare test „văzut picând” cel puțin o dată | Eviți testele care trec întotdeauna |
| Teste independente separate de fluxurile înlănțuite | Un singur eșec nu ascunde restul rezultatelor |
| Date unice generate automat | Rulările repetate nu se blochează în 409 Conflict |
| Curățenie după teste (teardown) | Mediul de test nu se umple de date „gunoi” |
| Descrieri (*documentation*) pe colecție, foldere și cereri | Colegii înțeleg ce testează fiecare cerere |
| Colecția salvată în Git (export JSON) | Istoric, review și rulare în CI (Sesiunea 10) |

::: warning 🕵️ Ochiul de Tester: o colecție este și documentație vie
O colecție Postman bine organizată, cu descrieri, exemple de răspuns salvate (*Examples*) și teste clare, devine adesea **cea mai actuală documentație** a unui API. Documentația scrisă de mână se învechește. Colecția rulată zilnic nu, pentru că, dacă API-ul se schimbă, testele pică și te obligă să o actualizezi. Mulți testeri profesioniști publică colecția (fără secrete) pentru echipă, ca punct comun de referință între dezvoltatori, testeri și analiști.
:::

---

::: info 🧪 Exercițiu de reflexie
Reorganizează colecția ta după structura din Fig. 10. Mută testele generale la nivel de colecție, adaugă folderele Security și Teardown și rulează întreaga colecție în Collection Runner, cu 3 iterații și 200 ms întârziere. Notează: câte teste au rulat în total, câte au trecut, câte au picat și care a fost durata medie a unei cereri. Exportă apoi colecția și mediul ca fișiere JSON (click dreapta → *Export*). Le vei folosi în Sesiunea 10.
:::

---

## Capitolul Bonus: Când datele au fost interpretate greșit – trei povești reale 📜

::: info 🧠 Perspectivă
În această sesiune am văzut cât de important este să tratăm corect tipurile de date: `null` față de câmp lipsă, text față de număr, limitele unei liste. Poveștile de mai jos arată ce se întâmplă în lumea reală când un sistem interpretează greșit o valoare: amenzi trimise unui om nevinovat, mii de cazuri de COVID-19 pierdute și o comunitate științifică întreagă obligată să redenumească gene umane.
:::

### B.1 Plăcuța de înmatriculare „NULL” (California, prezentată la DEF CON în 2019)

Joseph Tartaro, un cercetător în securitate informatică, și-a ales în California o plăcuță de înmatriculare personalizată cu textul **NULL**. Ideea i s-a părut amuzantă: în multe sisteme informatice, `NULL` înseamnă „nicio valoare”. Poate, se gândea el, sistemele de amenzi nu îl vor putea identifica.

S-a întâmplat exact invers. Când agenții introduceau în sistem amenzi pentru mașini **fără plăcuță** sau cu plăcuța necompletată, câmpul rămânea gol, iar undeva pe traseul datelor, valoarea goală era stocată sau afișată ca textul „NULL”. Sistemul a asociat apoi toate aceste amenzi cu singura plăcuță reală care se numea „NULL”: cea a lui Tartaro. A primit amenzi de **mii de dolari** pentru mașini pe care nu le condusese niciodată, din orașe în care nu fusese. Povestea a fost prezentată la conferința de securitate DEF CON 27, în august 2019.

**Lecția pentru tester**: diferența dintre `null`, câmp lipsă și textul `"NULL"` din capitolul 4 nu este o subtilitate tehnică. Testează explicit câmpurile de text cu valori „periculoase” care seamănă cu valorile speciale: `NULL`, `null`, `undefined`, `None`, `N/A`, șirul gol. Un nume de familie real precum „Null” trebuie salvat și afișat corect, nu transformat într-o valoare lipsă.

### B.2 Public Health England și limita de rânduri din Excel (octombrie 2020)

La începutul lui octombrie 2020, în plină pandemie, agenția britanică Public Health England a descoperit că aproximativ **16.000 de cazuri pozitive de COVID-19** (15.841, conform cifrelor oficiale) nu fuseseră raportate în statisticile zilnice și, mai grav, nu fuseseră transmise la timp echipelor care urmăreau contactele persoanelor infectate.

Cauza: rezultatele testelor de laborator soseau ca fișiere CSV și erau importate automat într-un șablon Excel în format vechi, **XLS**. Acest format are o limită de **65.536 de rânduri** pe foaie. Pentru că fiecare rezultat ocupa mai multe rânduri, fiecare fișier putea conține doar aproximativ 1.400 de cazuri. Rândurile care depășeau limita au fost **pur și simplu ignorate, fără niciun mesaj de eroare**. Procesul „a funcționat”, dar a pierdut date în tăcere.

**Lecția pentru tester**: testează întotdeauna limitele cantitative ale unui sistem (rânduri, elemente într-o listă, dimensiunea fișierelor) și, mai ales, **ce se întâmplă când sunt depășite**. Testul `pm.expect(books.length).to.be.at.most(20)` din această sesiune verifică o limită. Testul complementar este la fel de important: când există mai multe date decât limita, sistemul anunță clar (eroare, paginare) sau le pierde în tăcere?

### B.3 Excel și genele umane redenumite (2016–2020)

Genele umane au denumiri standardizate de un comitet internațional (HGNC). Unele dintre ele arătau ca niște date calendaristice: **SEPT1** (*septin 1*) sau **MARCH1** (*membrane-associated ring-CH-type finger 1*). Când cercetătorii deschideau liste de gene în Excel, programul le transforma automat în date: „SEPT1” devenea „1 septembrie”, iar „MARCH1” devenea „1 martie”. Conversia era ireversibilă, iar fișierele corupte ajungeau în publicații științifice.

Un studiu publicat în 2016 a constatat că aproximativ **o cincime** dintre articolele științifice analizate, care conțineau liste de gene în fișiere Excel, aveau astfel de erori. În 2020, după ani de probleme, comitetul HGNC a luat o decizie fără precedent: a **redenumit** genele afectate (de exemplu SEPT1 → **SEPTIN1**, MARCH1 → **MARCHF1**), ca să nu mai poată fi confundate cu date calendaristice. Practic, oamenii de știință și-au schimbat nomenclatura ca să se adapteze la comportamentul unui program.

**Lecția pentru tester**: conversiile automate de tip („ghicirea” tipului unei valori) sunt o sursă clasică de defecte. În API-uri le întâlnești când `"00123"` devine `123` (zerourile pierdute din coduri poștale sau numere de telefon), când `"1e5"` devine `100000` sau când o dată calendaristică este interpretată în alt fus orar. Testele de tip din capitolul 4 (`.to.be.a("string")`) și validarea pe schemă sunt apărarea ta.

> 💡 **Știai că?** În sesiunea următoare scoatem colecția din Postman și o rulăm cu **Newman**, direct din terminal: o singură comandă, rapoarte HTML profesionale și rulare automată la fiecare modificare de cod, într-un pipeline CI/CD. Testele pe care le-ai scris azi vor deveni o „plasă de siguranță” care rulează singură, zi și noapte.


<InteractiveChallenge id="qa-s9-3" />
