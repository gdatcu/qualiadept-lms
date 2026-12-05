# Sesiunea 11: Teoria Bazelor de Date Relaționale

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-11.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Descarcă baza de date SQL (SAMPLE_DB.sql)</a>
</div>

Bine ai venit în **Modulul 4: Testarea Bazelor de Date – SQL**! Până acum am privit aplicația din față, prin interfața grafică (Sesiunea 7), și din mijloc, prin API-uri testate cu Postman și Newman (Sesiunile 8–10). În acest modul coborâm până la ultimul etaj al clădirii: **locul unde datele rămân după ce utilizatorul închide browserul**. Un tester care știe să citească o bază de date nu mai trebuie să „creadă pe cuvânt” mesajul verde „Salvat cu succes!”. Poate verifica singur dacă datele au ajuns acolo unde trebuie, în forma corectă și fără să strice nimic în jur.

Această sesiune este una de **teorie**, dar o teorie pe care o vei folosi în fiecare zi. Vom învăța limbajul comun al bazelor de date relaționale: tabele, rânduri, coloane, chei primare și străine, relații și normalizare. În Sesiunile 12, 13 și 14 vom transforma această teorie în practică, scriind comenzi SQL reale pe aceeași bază de date de exercițiu, **qualiadept_hr**, inspirată din aplicația OrangeHRM pe care ai testat-o deja în Sesiunea 2.

---

## Capitolul 1: De ce are nevoie un tester de baze de date? 🗄️

::: info 🧠 Perspectivă
În Sesiunea 8 am învățat că o aplicație modernă este împărțită în straturi: interfața trimite cereri, API-ul le procesează, iar la final datele sunt scrise undeva. Acel „undeva” este aproape întotdeauna o bază de date. Dacă API-ul este „chelnerul” care preia comanda, baza de date este „cămara” restaurantului: dacă ingredientele sunt puse pe raftul greșit, niciun chelner, oricât de amabil, nu va putea servi felul de mâncare corect a doua zi.
:::

### 1.1 Unde trăiesc datele: arhitectura pe trei niveluri

Majoritatea aplicațiilor web cu care vei lucra ca QA respectă o arhitectură pe trei niveluri (*three-tier architecture*). Fiecare nivel are responsabilitatea lui și, foarte important pentru noi, fiecare nivel poate ascunde defecte diferite.

![Fig. 1 — Arhitectura pe trei niveluri și punctele de verificare ale testerului](/images/sessions/masterclass-qa-manual/qa_s11/fig01_arhitectura_3tier.png)
<span class="image-caption">**Fig. 1** — Arhitectura pe trei niveluri și punctele de verificare ale testerului:</span>

- **Nivelul de prezentare (UI):** Ce vede utilizatorul în browser sau în aplicația mobilă. Aici facem testare GUI (Sesiunea 7).
- **Nivelul logic (API / back-end):** Regulile de business, validările și calculele. Aici testăm cu Postman și Newman (Sesiunile 8–10).
- **Nivelul de date (baza de date):** Locul unde informația este stocată permanent. Aici verificăm cu SQL (Sesiunile 11–14).
- **Săgețile portocalii:** Arată că un tester complet verifică fiecare nivel. Un defect poate fi invizibil în UI, dar foarte vizibil în baza de date.

Gândește-te la un scenariu simplu din OrangeHRM: un administrator adaugă un angajat nou. Interfața afișează mesajul „Successfully Saved”. Ca tester începător, ai putea bifa testul ca „Passed”. Ca tester de nivel avansat, te întrebi: *s-a salvat numele cu diacritice? data angajării a fost stocată corect, sau a fost decalată cu o zi din cauza fusului orar? s-a creat oare și un rând în tabelul de detalii personale? sau poate angajatul a fost salvat de două ori, pentru că am apăsat butonul de două ori?* La toate aceste întrebări răspunde baza de date.

### 1.2 Ce este o bază de date și ce este un SGBD?

O **bază de date** (*database*) este o colecție organizată de date, structurată astfel încât să poată fi stocată, căutată, modificată și protejată eficient. Cuvântul-cheie este **organizată**: un dosar plin de fișiere Excel aruncate la întâmplare pe un disc nu este o bază de date, chiar dacă conține date.

Programul care administrează această colecție se numește **Sistem de Gestiune a Bazelor de Date** – **SGBD** (în engleză *DBMS – Database Management System*). Când datele sunt organizate după modelul relațional, vorbim de un **SGBDR** (*RDBMS – Relational DBMS*). Exemple pe care le vei întâlni în proiecte: **MySQL**, **PostgreSQL**, **Microsoft SQL Server**, **Oracle Database**, **SQLite** sau **MariaDB**.

SGBD-ul nu este doar un „depozit”. El face mult mai multe lucruri, iar fiecare dintre ele este o zonă potențială de testare:

- **Stocarea și regăsirea rapidă** a datelor, chiar și atunci când avem milioane de rânduri (prin indecși).
- **Impunerea regulilor de integritate**: nu poți avea doi angajați cu același e-mail, nu poți atribui un angajat unui departament inexistent.
- **Controlul accesului concurent**: doi operatori HR care modifică în același timp aceeași fișă nu trebuie să își strice reciproc munca.
- **Tranzacțiile**: un transfer de bani fie se face complet, fie deloc (vom detalia în Sesiunea 13).
- **Securitatea**: cine are voie să citească salariile și cine nu.
- **Recuperarea după dezastre**: jurnale (*logs*), copii de siguranță (*backups*) și restaurare.

> 💡 **Știai că?** Termenul „database” a apărut în documentele armatei americane la începutul anilor '60, în legătură cu sistemele de comandă și control. Primele SGBD-uri comerciale, precum IBM IMS (creat pentru programul Apollo), nu erau relaționale, ci ierarhice: datele erau organizate ca un arbore genealogic.

### 1.3 De la fișe de carton la modelul relațional

Pentru a înțelege de ce modelul relațional a câștigat, merită să privim scurt în urmă. Istoria bazelor de date este, de fapt, istoria încercării de a găsi rapid o informație într-o mare de informații.

![Fig. 2 — Scurtă istorie a stocării datelor](/images/sessions/masterclass-qa-manual/qa_s11/fig02_istoria_bd.png)
<span class="image-caption">**Fig. 2** — Scurtă istorie a stocării datelor:</span>

- **Fișele de carton și cartelele perforate (până în anii '50):** Bibliotecile foloseau cataloage cu fișe, iar recensămintele foloseau cartele perforate citite de mașinile lui Herman Hollerith.
- **Fișierele plate (anii '50–'60):** Programele citeau secvențial benzi magnetice. Pentru a găsi un client, citeai banda de la început.
- **Modelul ierarhic și modelul rețea (anii '60–'70):** IBM IMS și standardul CODASYL. Rapide, dar rigide: programatorul trebuia să știe exact „drumul” prin structură.
- **Modelul relațional (1970):** Edgar F. Codd propune organizarea datelor în tabele simple, legate prin valori, nu prin pointeri fizici.
- **SQL și SGBDR-urile comerciale (anii '70–'80):** System R (IBM), Oracle, DB2, apoi Microsoft SQL Server, MySQL și PostgreSQL.
- **NoSQL și cloud (anii 2000–prezent):** MongoDB, Cassandra, Redis, plus baze de date gestionate în cloud. Modelul relațional rămâne însă coloana vertebrală a majorității aplicațiilor de business.

Momentul decisiv a venit în 1970, când matematicianul britanic **Edgar Frank „Ted” Codd**, cercetător la IBM, a publicat articolul *„A Relational Model of Data for Large Shared Data Banks”*. Ideea lui revoluționară a fost **independența datelor**: utilizatorul spune **ce** date vrea, nu **cum** să le găsească fizic pe disc. SGBD-ul se ocupă de „drum”. Pe această idee se sprijină astăzi limbajul SQL pe care îl vei învăța.

![Foto 1 — Mașina de tabulat a lui Herman Hollerith](/images/sessions/masterclass-qa-manual/photos/qa_s11_hollerith.jpg)
<span class="image-caption">**Foto 1** — Mașina de tabulat electrică a lui Herman Hollerith, folosită la recensământul SUA din 1890: primul „sistem de procesare a datelor” la scară mare. Compania lui Hollerith a devenit, prin fuziuni, IBM. Sursa: Tomwsulcer, Wikimedia Commons, licență CC0</span>

![Foto 2 — Catalog de bibliotecă cu fișe](/images/sessions/masterclass-qa-manual/photos/qa_s11_card_catalog.jpg)
<span class="image-caption">**Foto 2** — Un catalog de bibliotecă cu fișe: strămoșul fizic al tabelului și al indexului. Fiecare sertar este ordonat după o cheie (autor sau titlu). Sursa: MarkBuckawicki, Wikimedia Commons, licență CC0</span>

::: tip 💡 Analogia QualiAdept: „Biblioteca și bibliotecarul”
Imaginează-ți o bibliotecă uriașă. Cărțile sunt **datele**. Rafturile, etichetele și ordinea lor sunt **structura (schema)**. Catalogul cu fișe este **indexul**, care te ajută să găsești o carte fără să cauți raft cu raft. Bibliotecarul este **SGBD-ul**: tu îi spui „vreau toate cărțile lui Mircea Eliade apărute după 1950”, iar el știe unde să caute. Nu trebuie să cunoști tu culoarul și raftul. Asta este exact ideea lui Codd: **spui ce vrei, nu cum să ajungi acolo**. Iar testerul? Testerul este inspectorul care verifică dacă fișa din catalog corespunde cu adevărat cărții de pe raft.
:::

---

::: warning 🕵️ Ochiul de Tester: „Mesajul verde nu este o dovadă”
În OrangeHRM, adaugi angajatul *Ștefan Țurcanu* și primești mesajul „Successfully Saved”. Un test complet nu se oprește aici. După ce vei învăța SQL (Sesiunea 14), vei rula o interogare de verificare de tipul:

```sql
-- Ce s-a salvat cu adevărat?
SELECT emp_id, first_name, last_name, hire_date, status
FROM employees
WHERE email = 'stefan.turcanu@qualiadept.eu';
```

Scenarii reale de defecte pe care doar baza de date le dezvăluie: numele salvat ca „Stefan Turcanu” (diacritice pierdute din cauza codificării), data angajării salvată cu o zi mai devreme (problemă de fus orar), statusul gol în loc de „ACTIVE” sau **două rânduri identice**, pentru că butonul „Save” nu a fost dezactivat după primul click.
:::

---

::: info 🧪 Exercițiu de reflexie
Alege o aplicație pe care o folosești zilnic (o aplicație bancară, un magazin online, platforma de cursuri). Notează trei informații pe care aplicația **trebuie** să le țină minte după ce închizi aplicația. Pentru fiecare, gândește-te: ce s-ar întâmpla dacă informația ar fi salvată greșit, dar ecranul ar arăta totul corect?
:::

---

## Capitolul 2: Anatomia unui tabel 📋

::: info 🧠 Perspectivă
În Sesiunea 9 am lucrat cu răspunsuri JSON: obiecte cu chei și valori, uneori imbricate unele în altele. Bazele de date relaționale aleg o formă mai simplă și mai disciplinată: totul este un **tabel** cu rânduri și coloane. Această simplitate este și marea lor putere, pentru că orice informație, oricât de complexă, poate fi descompusă în tabele simple legate între ele.
:::

### 2.1 Tabel, rând, coloană, celulă

În modelul relațional, unitatea de bază este **relația**, pe care o numim în mod curent **tabel** (*table*). Atenție la o capcană de vocabular: în teoria lui Codd, „relație” înseamnă *tabel*, nu *legătură între tabele*. Legăturile le vom numi „relații între tabele” sau „asocieri”.

![Fig. 3 — Anatomia unui tabel relațional: tabelul employees](/images/sessions/masterclass-qa-manual/qa_s11/fig03_anatomia_tabel.png)
<span class="image-caption">**Fig. 3** — Anatomia unui tabel relațional: tabelul employees:</span>

- **Tabelul (relația):** O colecție de date despre **un singur tip de entitate**, aici angajații.
- **Coloana (atributul, câmpul):** O proprietate a entității, de exemplu `email` sau `hire_date`. Fiecare coloană are un nume unic în tabel și un **tip de date**.
- **Rândul (tuplul, înregistrarea):** Un exemplar concret al entității, adică un angajat anume.
- **Celula (valoarea):** Intersecția dintre un rând și o coloană. În modelul relațional pur, fiecare celulă conține **o singură valoare atomică**.
- **Cheia primară (PK):** Coloana `emp_id`, care identifică în mod unic fiecare rând (o detaliem în Capitolul 3).
- **Valoarea NULL:** Celula goală din coloana `phone`, care înseamnă „valoare necunoscută sau inexistentă”.

Ca să vorbești aceeași limbă cu dezvoltatorii și cu administratorii de baze de date (DBA), reține echivalențele din tabelul de mai jos:

| Teorie (Codd) | Limbaj SQL | Limbaj de zi cu zi | Exemplu în qualiadept_hr |
|---|---|---|---|
| Relație | Table | Tabel | `employees` |
| Tuplu | Row | Rând / Înregistrare | Angajatul cu `emp_id = 8` (Ana Marin) |
| Atribut | Column | Coloană / Câmp | `last_name` |
| Domeniu | Data type + constraints | Tipul valorilor permise | `DECIMAL(10,2)` cu `salary > 0` |
| Cardinalitate (a relației) | Row count | Numărul de rânduri | 15 angajați |
| Grad (al relației) | Column count | Numărul de coloane | 10 coloane |

Câteva reguli fundamentale ale unui tabel relațional, pe care este bine să le știi, pentru că încălcarea lor produce bug-uri:

1. **Fiecare coloană are un nume unic** în cadrul tabelului.
2. **Toate valorile dintr-o coloană sunt de același tip** (nu poți avea text într-o coloană de date calendaristice).
3. **Fiecare rând este unic**: nu există două rânduri complet identice (garantat de cheia primară).
4. **Ordinea rândurilor nu are semnificație**: un tabel nu este o listă ordonată. Dacă vrei o anumită ordine, o ceri explicit cu `ORDER BY`.
5. **Ordinea coloanelor nu are semnificație logică**: le accesezi după nume, nu după poziție.

> 💡 **Știai că?** Regula numărul 4 produce un bug clasic de automatizare: un test care verifică „primul angajat din listă” poate trece ani de zile și apoi să pice brusc, după o actualizare a serverului de baze de date. Ordinea în care SGBD-ul întoarce rândurile fără `ORDER BY` nu este garantată și se poate schimba oricând.

### 2.2 Tipuri de date: ce fel de valori acceptă o coloană

Fiecare coloană are un **tip de date** (*data type*) care definește ce valori sunt permise. În Sesiunea 12 vom crea tabele și vom alege tipurile cu grijă. Acum ne ajunge o hartă generală:

| Categorie | Tipuri frecvente (MySQL) | Exemplu în qualiadept_hr | Ce testăm |
|---|---|---|---|
| Numere întregi | `INT`, `SMALLINT`, `TINYINT`, `BIGINT` | `emp_id`, `days` | Valori-limită, depășire (*overflow*) |
| Numere zecimale exacte | `DECIMAL(p,s)` | `salary DECIMAL(10,2)` | Rotunjiri, număr de zecimale |
| Text | `CHAR(n)`, `VARCHAR(n)`, `TEXT` | `email VARCHAR(100)` | Lungime maximă, diacritice, emoji |
| Dată și oră | `DATE`, `DATETIME`, `TIMESTAMP` | `hire_date DATE` | Formate, fusuri orare, ani bisecți |
| Liste fixe | `ENUM(...)` | `status ENUM('ACTIVE', ...)` | Valori nepermise, majuscule/minuscule |
| Logic | `BOOLEAN` (în MySQL e un alias pentru `TINYINT(1)`) | – | 0/1 vs. true/false |

Observă coloana „Ce testăm”: fiecare tip de date vine la pachet cu propriile valori-limită. Tehnica *Boundary Value Analysis* din Sesiunea 5 se aplică perfect aici. Un câmp `VARCHAR(50)` are o limită clară: 50 de caractere. Ce se întâmplă în UI când introduci 51?

### 2.3 NULL: valoarea care nu este valoare

`NULL` este, probabil, cel mai prost înțeles concept din lumea bazelor de date și o sursă inepuizabilă de bug-uri. `NULL` **nu** înseamnă zero, **nu** înseamnă text gol și **nu** înseamnă cuvântul „NULL”. Înseamnă **„valoare necunoscută sau inaplicabilă”**.

![Fig. 4 — NULL vs. zero vs. text gol și logica cu trei valori](/images/sessions/masterclass-qa-manual/qa_s11/fig04_null_logica.png)
<span class="image-caption">**Fig. 4** — NULL vs. zero vs. text gol și logica cu trei valori:</span>

- **Cele trei „goluri” diferite:** `0` este un număr cunoscut, `''` este un text cunoscut, dar fără caractere, iar `NULL` este absența oricărei valori.
- **Logica cu trei valori:** În SQL, o comparație poate fi `TRUE`, `FALSE` sau **`UNKNOWN`**. Orice comparație cu `NULL` dă `UNKNOWN`.
- **Consecința practică:** `phone = NULL` nu găsește niciun rând. Corect se scrie `phone IS NULL`.
- **Agregări:** Funcții precum `AVG()` ignoră valorile `NULL`, ceea ce poate schimba rezultatul unui raport.

Exemplu din baza noastră: angajatul Vlad Munteanu (`emp_id = 7`) nu are telefon, deci coloana `phone` este `NULL`. Iată diferența, pe care o vom exersa în Sesiunea 14:

```sql
-- GREȘIT: întoarce 0 rânduri, pentru că NULL = NULL dă UNKNOWN
SELECT first_name, last_name FROM employees WHERE phone = NULL;

-- CORECT: întoarce angajatul 7, Vlad Munteanu
SELECT first_name, last_name FROM employees WHERE phone IS NULL;
```

::: tip 💡 Analogia QualiAdept: „Formularul de la medic”
Un formular medical are rubrica „Număr de copii”. Dacă scrii **0**, medicul știe sigur că nu ai copii. Dacă lași rubrica **necompletată**, medicul nu știe nimic: poate ai uitat, poate nu ai vrut să răspunzi. Aceasta este diferența dintre `0` și `NULL`. Iar dacă la rubrica „Nume” scrie cineva literal cuvântul „NULL”, acela nu e un gol, e un text, iar sistemele prost scrise îl confundă cu absența valorii (vom vedea în Capitolul Bonus din Sesiunea 9 povestea plăcuței de înmatriculare „NULL”).
:::

---

::: warning 🕵️ Ochiul de Tester: „Trei feluri de gol în același formular”
În OrangeHRM, câmpul „Other Id” este opțional. Testează trei scenarii și verifică apoi în baza de date ce s-a salvat: (1) lași câmpul neatins, (2) scrii ceva și apoi ștergi textul, (3) introduci doar spații. Ideal, aplicația ar trebui să trateze consecvent toate cele trei cazuri (de exemplu, să salveze `NULL` de fiecare dată). În practică vei găsi des combinații de `NULL`, `''` și `'   '`. Acestea creează bug-uri ulterioare: căutarea „angajați fără Other Id” va găsi doar o parte dintre ei.
:::

---

### 2.4 Schema vs. instanță: structura și conținutul

Mai avem nevoie de o distincție importantă:

- **Schema** (*schema*) este **structura**: ce tabele există, ce coloane au, ce tipuri de date și ce reguli. Schema se schimbă rar și controlat, prin comenzi **DDL** (Sesiunea 12).
- **Instanța** (sau **starea**) bazei de date reprezintă **datele** din tabele la un anumit moment. Ea se schimbă tot timpul, prin comenzi **DML** (Sesiunea 13).

O analogie simplă: schema este **formularul tipizat** (rubricile), iar instanța este **teancul de formulare completate**. Ca tester, vei testa ambele: o modificare de schemă (de exemplu, o coloană nouă adăugată într-un *release*) poate strica aplicația la fel de ușor ca datele greșite.

> 💡 **Știai că?** În MySQL, cuvintele „schema” și „database” sunt sinonime: `CREATE SCHEMA` și `CREATE DATABASE` fac același lucru. În PostgreSQL și SQL Server, o bază de date poate conține mai multe scheme, care funcționează ca niște „dosare” de tabele.

::: info 🧪 Exercițiu de reflexie
Privește pagina „PIM → Employee List” din OrangeHRM. Încearcă să desenezi pe hârtie tabelul care ar putea sta în spatele ei: ce coloane ar avea, ce tip de date ar avea fiecare și care coloane pot fi `NULL`. Care coloană ar putea identifica unic un angajat?
:::

---


<InteractiveChallenge id="qa-s11-1" />

## Capitolul 3: Cheile – identitatea datelor 🔑

::: info 🧠 Perspectivă
În Sesiunea 9, ca să modifici sau să ștergi o carte în Simple Books API, aveai nevoie de un identificator: `PATCH /orders/{orderId}`. Fără acel ID, serverul nu ar fi știut despre ce comandă vorbești. Bazele de date funcționează la fel: fiecare rând are nevoie de o „carte de identitate”. Această carte de identitate se numește **cheie**, iar felul în care cheile leagă tabelele între ele este secretul întregului model relațional.
:::

### 3.1 Cheia primară (Primary Key)

**Cheia primară** (*primary key*, prescurtat **PK**) este coloana sau combinația de coloane care **identifică în mod unic** fiecare rând dintr-un tabel. Orice cheie primară respectă trei reguli:

1. **Unicitate:** Nu pot exista două rânduri cu aceeași valoare a cheii primare.
2. **Obligativitate:** Cheia primară nu poate fi `NULL`. Un angajat fără identitate nu poate exista în tabel.
3. **Stabilitate:** Valoarea nu ar trebui să se schimbe în timp. Dacă se schimbă, toate legăturile către acel rând trebuie actualizate.

Un tabel are **o singură** cheie primară, chiar dacă aceasta poate fi formată din mai multe coloane. În baza noastră, `departments` are cheia primară `dept_id`, iar `employees` are cheia primară `emp_id`.

### 3.2 Chei naturale, chei surogat, chei candidat și chei compuse

Nu orice coloană unică e o alegere bună pentru cheia primară. Iată vocabularul complet:

| Tip de cheie | Definiție | Exemplu în qualiadept_hr |
|---|---|---|
| Cheie candidat | Orice coloană (sau combinație) care ar putea identifica unic un rând | `emp_id`, `email`, `national_id` |
| Cheie primară | Candidatul ales oficial ca identificator principal | `employees.emp_id` |
| Cheie alternativă | Un candidat care nu a fost ales, dar e protejat cu `UNIQUE` | `employees.email` |
| Cheie naturală | O valoare cu sens în lumea reală | CNP-ul (`national_id`), codul ISBN al unei cărți |
| Cheie surogat | Un număr artificial, fără sens în afara sistemului | `emp_id` generat cu `AUTO_INCREMENT` |
| Cheie compusă | Cheie formată din două sau mai multe coloane | `employee_projects (emp_id, project_id)` |

De ce preferă majoritatea sistemelor **cheile surogat**? Pentru că lumea reală este mai haotică decât pare. Un e-mail se poate schimba când o angajată își schimbă numele după căsătorie. CNP-ul pare perfect, dar există cetățeni străini fără CNP, iar unele CNP-uri au fost emise eronat. Un număr generat de sistem nu se schimbă niciodată și nu are „excepții”. În Capitolul Bonus vom vedea un caz celebru în care o cheie „naturală” presupus unică a fost folosită de zeci de mii de oameni.

**Cheia compusă** merită o atenție specială. În tabelul `employee_projects`, niciuna dintre coloanele `emp_id` sau `project_id` nu este unică singură: același angajat lucrează la mai multe proiecte, iar același proiect are mai mulți angajați. **Combinația** lor este însă unică: un angajat apare o singură dată pe un anumit proiect.

::: tip 💡 Analogia QualiAdept: „CNP-ul și numărul de pe bonul de ordine”
Când mergi la o bancă, primești un bon de ordine cu numărul **147**. Acel număr este o **cheie surogat**: nu spune nimic despre tine, dar te identifică unic în coada de azi și nimeni altcineva nu îl are. **CNP-ul** tău este o **cheie naturală**: are sens (data nașterii, sexul, județul) și te identifică în lumea reală. Banca le folosește pe amândouă: CNP-ul ca să te recunoască, bonul ca să știe al cui e rândul. Bazele de date fac la fel: cheia surogat (`emp_id`) pentru legăturile interne, cheia naturală (`national_id`) protejată cu `UNIQUE` pentru a preveni duplicatele.
:::

---

### 3.3 Cheia străină (Foreign Key) și integritatea referențială

Dacă cheia primară este cartea de identitate a unui rând, **cheia străină** (*foreign key*, **FK**) este o **trimitere** către cartea de identitate a unui rând din alt tabel (sau din același tabel). Prin cheile străine, tabelele devin un sistem coerent.

![Fig. 5 — Cheia primară și cheia străină: cum se leagă departments și employees](/images/sessions/masterclass-qa-manual/qa_s11/fig05_pk_fk.png)
<span class="image-caption">**Fig. 5** — Cheia primară și cheia străină: cum se leagă departments și employees:</span>

- **În stânga:** Tabelul „părinte” `departments`, cu cheia primară `dept_id`.
- **În dreapta:** Tabelul „copil” `employees`, unde coloana `dept_id` este o **cheie străină** care indică un departament.
- **Săgețile:** Fiecare valoare din `employees.dept_id` trebuie să existe în `departments.dept_id` (sau să fie `NULL`, dacă regula o permite).
- **Rândul marcat cu roșu:** Un angajat cu `dept_id = 9` ar fi un **orfan** (*orphan record*), pentru că departamentul 9 nu există. Cheia străină împiedică acest lucru.

Regula impusă de cheile străine se numește **integritate referențială** (*referential integrity*): o trimitere trebuie să ducă întotdeauna către ceva care există. În schema noastră, constrângerea arată astfel (o vom scrie singuri în Sesiunea 12):

```sql
CONSTRAINT fk_employees_dept FOREIGN KEY (dept_id)
    REFERENCES departments (dept_id)
    ON UPDATE CASCADE ON DELETE SET NULL
```

### 3.4 Ce se întâmplă cu „copiii” când ștergi „părintele”?

Să presupunem că firma desființează departamentul „Sales”. Ce se întâmplă cu cei trei angajați din `employees` care au `dept_id = 4`? Proiectantul bazei de date alege comportamentul prin **acțiunile referențiale**:

![Fig. 6 — Acțiunile referențiale ON DELETE: CASCADE, SET NULL, RESTRICT](/images/sessions/masterclass-qa-manual/qa_s11/fig06_on_delete.png)
<span class="image-caption">**Fig. 6** — Acțiunile referențiale ON DELETE: CASCADE, SET NULL, RESTRICT:</span>

- **CASCADE:** Ștergerea părintelui șterge automat și copiii. În baza noastră, ștergerea unui angajat șterge automat cererile lui de concediu (`leave_requests`) și rândul lui din `employee_details`.
- **SET NULL:** Copiii rămân, dar legătura lor devine `NULL`. Ștergerea unui departament lasă angajații „fără departament”.
- **RESTRICT / NO ACTION:** Ștergerea părintelui este **refuzată** cât timp are copii. Este comportamentul implicit în MySQL.
- **Atenția testerului:** Fiecare variantă este corectă doar dacă așa prevăd cerințele. `CASCADE` pus din greșeală poate șterge mii de înregistrări cu un singur click.

| Acțiune | Ce face | Când are sens | Riscul tipic |
|---|---|---|---|
| `CASCADE` | Șterge/actualizează automat copiii | Date care nu au sens fără părinte (detaliile personale ale unui angajat) | Ștergeri masive neintenționate |
| `SET NULL` | Pune `NULL` în coloana FK a copiilor | Legături opționale (departamentul unui angajat) | Date „orfane logic”, rapoarte incomplete |
| `RESTRICT` / `NO ACTION` | Refuză operația | Date valoroase care nu trebuie pierdute | Utilizatorul primește erori criptice în UI |
| `SET DEFAULT` | Pune valoarea implicită | Rar folosit (nu e suportat de InnoDB în MySQL) | Comportament diferit între SGBD-uri |

::: warning 🕵️ Ochiul de Tester: „Vânătoarea de orfani”
Nu toate bazele de date reale au chei străine definite. Unele echipe le omit „pentru performanță”, iar altele moștenesc baze de date vechi, migrate de mai multe ori. În aceste cazuri, aplicația trebuie să păstreze singură integritatea, iar acolo apar bug-urile. Interogarea de mai jos (pe care o vei înțelege complet în Sesiunea 14) caută angajați care trimit către departamente inexistente:

```sql
-- Angajați "orfani": au dept_id completat, dar departamentul nu există
SELECT e.emp_id, e.first_name, e.last_name, e.dept_id
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
WHERE e.dept_id IS NOT NULL
  AND d.dept_id IS NULL;
```

Pe baza noastră, rezultatul așteptat este **0 rânduri**, pentru că cheia străină ne protejează. Dacă găsești rânduri într-un proiect real, ai descoperit un defect de integritate a datelor, de obicei cauzat de o ștergere făcută „pe la spate” sau de un script de migrare.
:::

---

### 3.5 Celelalte constrângeri: NOT NULL, UNIQUE, CHECK, DEFAULT

Cheile sunt doar o parte din **constrângerile de integritate** (*integrity constraints*), adică regulile pe care SGBD-ul le impune automat, indiferent ce aplicație scrie datele:

| Constrângere | Ce garantează | Exemplu în qualiadept_hr |
|---|---|---|
| `PRIMARY KEY` | Identificare unică, fără NULL | `pk_employees (emp_id)` |
| `FOREIGN KEY` | Trimiterea duce la un rând existent | `fk_employees_dept` |
| `NOT NULL` | Coloana trebuie completată | `first_name NOT NULL` |
| `UNIQUE` | Nu există două valori identice | `uq_employees_email` |
| `CHECK` | Valoarea respectă o condiție | `chk_employees_salary CHECK (salary > 0)` |
| `DEFAULT` | Valoare implicită dacă nu e specificată | `status DEFAULT 'ACTIVE'` |

O idee esențială pentru testare: **validările trebuie să existe pe mai multe niveluri**. UI-ul validează pentru confortul utilizatorului (mesaj imediat, câmp roșu). API-ul validează pentru că poate fi apelat direct, ocolind UI-ul (cum am făcut în Postman). Baza de date validează ca **ultimă linie de apărare**. Un tester bun verifică fiecare nivel: introduce un salariu negativ în UI, apoi trimite aceeași valoare direct prin API, ca să vadă dacă baza de date o respinge sau dacă aplicația o salvează fără nicio problemă.

> 💡 **Știai că?** Până la versiunea 8.0.16 (2019), MySQL accepta sintaxa `CHECK`, dar o **ignora complet**: constrângerea nu era aplicată. Multe baze de date create înainte de acea versiune au „reguli” care nu au funcționat niciodată. Când testezi un sistem vechi, nu presupune că o constrângere scrisă în script este și activă.

::: info 🧪 Exercițiu de reflexie
Pentru tabelul `projects` din baza noastră, identifică: cheia primară, o cheie alternativă și două constrângeri `CHECK`. Apoi gândește-te la trei teste negative pe care le-ai face în UI-ul unei aplicații de management al proiectelor pentru a verifica aceste reguli. (Indiciu: uită-te la `end_date` și `budget` în fișierul SAMPLE_DB.sql.)
:::

---

## Capitolul 4: Relațiile dintre tabele și diagramele ER 🔗

::: info 🧠 Perspectivă
Am văzut că o cheie străină leagă două tabele. Dar nu toate legăturile sunt la fel: un angajat are **un singur** set de date personale, un departament are **mulți** angajați, iar un angajat poate lucra la **mai multe** proiecte, în timp ce fiecare proiect are **mai mulți** angajați. Aceste tipuri de legături se numesc **cardinalități**, iar a le recunoaște rapid este o abilitate care te ajută să scrii teste mai bune și interogări corecte.
:::

### 4.1 Relația unu-la-unu (1:1)

Într-o relație **1:1**, un rând din tabelul A corespunde cu cel mult un rând din tabelul B, și invers. În baza noastră, fiecare angajat are cel mult un rând în `employee_details`, care conține date sensibile: CNP, data nașterii, adresa.

De ce nu punem aceste coloane direct în `employees`? Motive frecvente: **securitatea** (datele sensibile pot avea drepturi de acces separate, conform GDPR), **performanța** (tabelul principal rămâne mic și rapid) și **opționalitatea** (nu toți angajații au completat încă aceste detalii). Tehnic, relația 1:1 se implementează punând cheia primară a tabelului copil să fie, în același timp, și cheie străină: `employee_details.emp_id` este și PK, și FK.

### 4.2 Relația unu-la-mulți (1:N)

Relația **1:N** este cea mai frecventă: un rând din tabelul părinte corespunde cu mai multe rânduri din tabelul copil. Un departament are mai mulți angajați, dar un angajat aparține unui singur departament. Un angajat are mai multe cereri de concediu, dar o cerere aparține unui singur angajat.

Regula de implementare este simplă și merită memorată: **cheia străină stă întotdeauna pe partea „mulți”**. Coloana `dept_id` este în `employees`, nu invers. Nu am putea pune o listă de angajați într-o singură celulă din `departments`, pentru că ar încălca regula valorilor atomice.

### 4.3 Relația mulți-la-mulți (N:N)

Într-o relație **N:N**, un rând din A corespunde cu mai multe rânduri din B, **și invers**. Un angajat lucrează la mai multe proiecte, iar un proiect are mai mulți angajați. Bazele de date relaționale nu pot reprezenta direct această relație. Soluția este un **tabel de legătură** (*junction table*, numit și *associative* sau *bridge table*), care transformă relația N:N în două relații 1:N.

În baza noastră, tabelul de legătură este `employee_projects`. Fiecare rând spune: „angajatul X lucrează la proiectul Y, cu rolul Z și alocarea W%”. Observă că tabelul de legătură poate avea **propriile atribute**: rolul și procentul de alocare nu aparțin nici angajatului, nici proiectului, ci **legăturii** dintre ei.

### 4.4 Relația recursivă (auto-referențială)

Un caz special apare atunci când un tabel se leagă de el însuși. În `employees`, coloana `manager_id` este o cheie străină care indică tot un rând din `employees`. Andrei Popescu (`emp_id = 1`) este managerul lui Cristian, Maria și Vlad. Așa se modelează ierarhii: organigrame, categorii și subcategorii de produse, comentarii și răspunsuri la comentarii.

![Fig. 7 — Cele trei tipuri de relații în baza qualiadept_hr](/images/sessions/masterclass-qa-manual/qa_s11/fig07_tipuri_relatii.png)
<span class="image-caption">**Fig. 7** — Cele trei tipuri de relații în baza qualiadept_hr:</span>

- **1:1 (sus):** Un angajat are cel mult un rând de detalii personale. Angajatul 14, Simona Pavel, nu are încă detalii completate.
- **1:N (mijloc):** Un departament are mai mulți angajați. Departamentul „Research” nu are niciun angajat, iar Radu Stan nu are departament.
- **N:N (jos):** Angajații și proiectele sunt legați prin tabelul `employee_projects`. Proiectul „Legacy Migration” nu are încă membri.
- **Cazurile-limită:** Sunt intenționate. Le vom folosi în Sesiunea 14 pentru a înțelege diferența dintre `INNER JOIN` și `LEFT JOIN`.

::: tip 💡 Analogia QualiAdept: „Viața de familie a datelor”
Relațiile dintre tabele seamănă cu relațiile dintre oameni. **1:1** este ca relația dintre o persoană și pașaportul ei valabil: un om are cel mult un pașaport valabil, iar un pașaport aparține unui singur om. **1:N** este ca relația dintre o mamă și copiii ei: o mamă poate avea mai mulți copii, dar fiecare copil are o singură mamă biologică. **N:N** este ca relația dintre studenți și cursuri: un student urmează mai multe cursuri, iar un curs are mai mulți studenți. Iar „catalogul” care spune cine la ce curs e înscris și ce notă are este exact **tabelul de legătură**.
:::

---

### 4.5 Cardinalitate și opționalitate: notația Crow's Foot

Pentru a desena relațiile, echipele folosesc **diagrame entitate-relație** (*ER diagrams* sau *ERD*). Cea mai populară notație în industrie este **Crow's Foot** („piciorul de cioară”), numită așa după simbolul de la capătul „mulți”, care seamănă cu laba unei păsări.

Fiecare capăt al unei linii are **două informații**: **cardinalitatea maximă** (unu sau mulți) și **opționalitatea**, adică cardinalitatea minimă (zero sau unu, adică opțional sau obligatoriu).

![Fig. 8 — Legenda notației Crow's Foot](/images/sessions/masterclass-qa-manual/qa_s11/fig08_crows_foot.png)
<span class="image-caption">**Fig. 8** — Legenda notației Crow's Foot:</span>

- **Linia verticală (|):** Înseamnă „unu”.
- **Cercul (○):** Înseamnă „zero”, deci relația este opțională.
- **Piciorul de cioară (<):** Înseamnă „mulți”.
- **Combinațiile:** „|| ” = exact unu, „○|” = zero sau unu, „|<” = unu sau mai mulți, „○<” = zero sau mai mulți.
- **Cum citești:** Simbolul de lângă o entitate descrie **câte rânduri din acea entitate** corespund unui rând din entitatea de la celălalt capăt.

Cu această notație putem desena acum întreaga bază de date de exercițiu, pe care o vom folosi până la finalul cursului:

![Fig. 9 — Diagrama ER a bazei de date qualiadept_hr](/images/sessions/masterclass-qa-manual/qa_s11/fig09_er_qualiadept_hr.png)
<span class="image-caption">**Fig. 9** — Diagrama ER a bazei de date qualiadept_hr:</span>

- **Șase tabele:** `departments`, `employees`, `employee_details`, `projects`, `employee_projects` și `leave_requests`.
- **PK și FK:** Cheile primare sunt marcate cu ► (PK), cheile străine cu FK.
- **Relația recursivă:** Bucla de pe `employees` reprezintă legătura manager–subordonat.
- **Două legături între aceleași tabele:** `leave_requests` are două chei străine spre `employees`: cine **cere** concediul (`emp_id`) și cine îl **aprobă** (`approved_by`).

> 💡 **Știai că?** Diagramele ER au fost propuse în 1976 de informaticianul taiwanez-american **Peter Chen**, în articolul *„The Entity-Relationship Model – Toward a Unified View of Data”*. Notația lui originală folosea romburi pentru relații. Notația Crow's Foot, mai compactă, a fost popularizată ulterior de Gordon Everest și de instrumentele CASE din anii '80.

::: warning 🕵️ Ochiul de Tester: „Diagrama ER ca sursă de cazuri de test”
O diagramă ER este o mină de aur pentru designul testelor, pentru că fiecare simbol se traduce direct într-un caz de test. Exemple pentru relația dintre `employees` și `leave_requests`:

- **Capătul „○<” (zero sau mai multe cereri):** Testează un angajat **fără** nicio cerere de concediu. Pagina „My Leave” trebuie să afișeze „No Records Found”, nu o eroare.
- **Capătul „||” (exact un angajat):** O cerere nu poate exista fără angajat. Încearcă prin API să creezi o cerere pentru `emp_id = 999`. Te aștepți la un răspuns `400` sau `404`, nu la `500 Internal Server Error`.
- **Relația `approved_by` (opțională):** O cerere `PENDING` are `approved_by = NULL`. Ce afișează UI-ul la coloana „Approved by”? Un gol, un text „—” sau, greșit, textul „null”?
- **Ștergerea în cascadă:** Șterge un angajat de test și verifică în baza de date că i-au dispărut și cererile de concediu, așa cum prevede `ON DELETE CASCADE`.
:::

---

::: info 🧪 Exercițiu de reflexie
Desenează diagrama ER (cu notația Crow's Foot) pentru o aplicație de bibliotecă cu entitățile: `Cititor`, `Carte`, `Autor`, `Împrumut`. Întrebări care te ajută: o carte poate avea mai mulți autori? Un cititor poate avea mai multe împrumuturi active? Un împrumut poate conține mai multe cărți? Unde ai nevoie de un tabel de legătură?
:::

---

## Capitolul 5: Normalizarea – ordinea care previne haosul 🧹

::: info 🧠 Perspectivă
În Sesiunea 3 am învățat că testarea statică găsește defecte **înainte** ca acestea să ajungă în cod. Normalizarea este echivalentul testării statice pentru structura datelor: un set de reguli care, aplicate la proiectarea tabelelor, previn o întreagă familie de bug-uri înainte ca prima linie de cod să fie scrisă. Un tester care recunoaște o schemă nenormalizată poate anticipa unde vor apărea date contradictorii.
:::

### 5.1 Problema: tabelul „Excel” care le știe pe toate

Să presupunem că un dezvoltator grăbit a creat un singur tabel pentru tot modulul de proiecte, exact cum ar arăta o foaie Excel:

| emp_id | angajat | departament | locatie_dept | proiecte |
|---|---|---|---|---|
| 5 | Cristian Stoica | Engineering | București | HR Portal Revamp, E-commerce Checkout |
| 6 | Maria Constantin | Engineering | București | HR Portal Revamp, Mobile Banking QA |
| 8 | Ana Marin | Quality Assurance | București | HR Portal Revamp, Mobile Banking QA |
| 11 | Alexandru Nistor | Human Resources | Cluj-Napoca | – |

Pare comod: toată informația este într-un singur loc. În realitate, această structură produce trei tipuri de **anomalii**, care sunt de fapt bug-uri programate să apară:

![Fig. 10 — Cele trei anomalii ale unui tabel nenormalizat](/images/sessions/masterclass-qa-manual/qa_s11/fig10_anomalii.png)
<span class="image-caption">**Fig. 10** — Cele trei anomalii ale unui tabel nenormalizat:</span>

- **Anomalia de actualizare (*update anomaly*):** Locația departamentului „Engineering” apare de mai multe ori. Dacă departamentul se mută la Brașov și actualizăm doar un rând, baza de date va conține două adevăruri contradictorii.
- **Anomalia de inserare (*insert anomaly*):** Nu putem adăuga departamentul nou „Research” fără să inventăm un angajat fictiv, pentru că fiecare rând trebuie să descrie un angajat.
- **Anomalia de ștergere (*delete anomaly*):** Dacă Alexandru Nistor pleacă din firmă și îi ștergem rândul, pierdem complet informația că departamentul „Human Resources” se află la Cluj-Napoca.
- **Celula cu mai multe valori:** Coloana `proiecte` conține o listă, ceea ce face imposibilă o întrebare simplă precum „câți oameni lucrează la Mobile Banking QA?”.

**Normalizarea** este procesul de reorganizare a tabelelor pentru a elimina redundanța și aceste anomalii. A fost formalizată tot de Codd, prin așa-numitele **forme normale** (*normal forms*). În practică, majoritatea bazelor de date de business țintesc **a treia formă normală (3NF)**.

### 5.2 Prima formă normală (1NF): valori atomice

**Regula:** Fiecare celulă conține **o singură valoare**, nu liste și nici grupuri repetitive (de exemplu, coloanele `proiect1`, `proiect2`, `proiect3`). Fiecare rând este unic.

**Aplicare:** Coloana `proiecte` se „desface”: în loc de un rând cu „HR Portal Revamp, E-commerce Checkout”, avem două rânduri pentru Cristian Stoica, câte unul pentru fiecare proiect. Cheia devine combinația `(emp_id, proiect)`.

### 5.3 A doua formă normală (2NF): totul depinde de întreaga cheie

**Regula:** Tabelul este în 1NF și **fiecare coloană care nu face parte din cheie depinde de cheia întreagă**, nu doar de o parte a ei. Regula contează doar pentru tabelele cu chei compuse.

**Aplicare:** În tabelul rezultat după 1NF, cu cheia `(emp_id, proiect)`, coloana `angajat` (numele) depinde doar de `emp_id`, nu și de proiect. Este o **dependență parțială**. Soluția: numele angajatului merge într-un tabel separat, `employees`, iar în tabelul de legătură rămân doar cheile și atributele legăturii (rolul, alocarea). Exact așa arată tabelul nostru `employee_projects`.

### 5.4 A treia formă normală (3NF): nicio dependență „prin intermediar”

**Regula:** Tabelul este în 2NF și **nicio coloană care nu face parte din cheie nu depinde de o altă coloană care nu face parte din cheie**. Acest tip de dependență se numește **dependență tranzitivă**.

**Aplicare:** În `employees`, dacă am păstra și coloana `locatie_dept`, aceasta ar depinde de `departament`, nu direct de `emp_id`. Lanțul este `emp_id → departament → locatie_dept`. Soluția: locația merge în tabelul `departments`, iar angajatul păstrează doar `dept_id`.

![Fig. 11 — De la tabelul „Excel” la 3NF, pas cu pas](/images/sessions/masterclass-qa-manual/qa_s11/fig11_normalizare.png)
<span class="image-caption">**Fig. 11** — De la tabelul „Excel” la 3NF, pas cu pas:</span>

- **0NF (nenormalizat):** Un singur tabel, cu liste în celule și date repetate.
- **1NF:** Listele sunt desfăcute în rânduri separate, iar fiecare celulă are o singură valoare.
- **2NF:** Datele despre angajat sunt mutate într-un tabel propriu. Tabelul de legătură păstrează doar ce ține de legătură.
- **3NF:** Datele despre departament sunt mutate în tabelul `departments`, iar fiecare informație este stocată **o singură dată**.
- **Rezultatul:** Exact structura bazei de date qualiadept_hr.

O formulare celebră, atribuită informaticianului Bill Kent, rezumă primele trei forme normale într-o singură frază: fiecare coloană trebuie să depindă de **cheie** (1NF), de **toată cheia** (2NF) și de **nimic altceva decât cheia** (3NF).

::: tip 💡 Analogia QualiAdept: „Agenda de telefon a familiei”
Imaginează-ți că fiecare membru al familiei își notează în agenda proprie adresa bunicii. Când bunica se mută, mama își actualizează agenda, dar tata uită. De Crăciun, jumătate din familie ajunge la adresa veche. Aceasta este o **anomalie de actualizare**. Soluția normalizată: adresa bunicii este scrisă **într-un singur loc** (agenda comună de pe frigider), iar fiecare agendă personală spune doar „vezi agenda de pe frigider”. Asta face o cheie străină: în loc să copiezi informația, păstrezi **o trimitere** către ea.
:::

---

### 5.5 Denormalizarea: când încălcăm regulile cu bună știință

Normalizarea nu este o religie. Uneori echipele **denormalizează** intenționat: copiază anumite date pentru a face citirile mai rapide. Exemple tipice sunt rapoartele, depozitele de date (*data warehouses*) și cache-urile. De exemplu, un magazin online poate salva în tabelul `orders` **prețul produsului de la momentul comenzii**, chiar dacă prețul există deja în tabelul `products`. Aceasta nu este o greșeală: prețul se poate schimba mâine, iar factura de ieri trebuie să rămână corectă.

Pentru tester, regula de aur este: **oriunde există date copiate, există riscul ca acestea să nu mai coincidă**. Fiecare copie este un caz de test: modifici sursa și verifici dacă (și când) se actualizează copia, sau verifici că, intenționat, **nu** se actualizează.

::: warning 🕵️ Ochiul de Tester: „Același nume, două versiuni”
Un bug real, foarte frecvent, în aplicațiile HR: în OrangeHRM redenumești departamentul „Quality Assurance” în „QA & Testing”. Pagina de administrare afișează noul nume, dar raportul PDF generat noaptea, lista de la pontaj și e-mailurile automate folosesc încă numele vechi. Cauza: undeva, numele departamentului a fost **copiat** ca text, nu referit prin `dept_id`. Cazul de test pe care îl derivi: „După redenumirea unui departament, toate ecranele, rapoartele și notificările afișează noul nume”. Iar verificarea în baza de date ar fi o interogare care caută textul vechi în toate tabelele unde ar putea apărea.
:::

---

::: info 🧪 Exercițiu de reflexie
Ai primit un tabel `comenzi` cu coloanele: `id_comanda`, `data`, `nume_client`, `telefon_client`, `oras_client`, `produse` (de exemplu „Laptop x1, Mouse x2”), `total`. Identifică cel puțin o anomalie de fiecare tip (actualizare, inserare, ștergere). Apoi propune o structură în 3NF, cu tabelele `clienti`, `comenzi`, `produse` și `detalii_comanda`. Ce coloane ar avea fiecare și unde ar sta cheile străine?
:::

---


<InteractiveChallenge id="qa-s11-2" />

## Capitolul 6: SGBD-uri, limbajul SQL și laboratorul tău 🛠️

::: info 🧠 Perspectivă
Am construit până acum vocabularul și modelul mental. Înainte de a scrie primele comenzi în Sesiunea 12, ai nevoie de trei lucruri: să știi ce sisteme de baze de date vei întâlni în proiecte, să înțelegi cum este organizat limbajul SQL și să ai propriul laborator funcțional, cu baza qualiadept_hr instalată pe calculator.
:::

### 6.1 Cele mai populare SGBD-uri relaționale

| SGBD | Tip licență | Unde îl întâlnești | Particularitate utilă testerului |
|---|---|---|---|
| MySQL | Open source (GPL) + ediții comerciale Oracle | Aplicații web, OrangeHRM, WordPress | Comportament permisiv în anumite moduri SQL (verifică `sql_mode`) |
| PostgreSQL | Open source (licență PostgreSQL) | Start-up-uri, aplicații complexe, GIS | Foarte strict cu tipurile de date, conform cu standardul SQL |
| Microsoft SQL Server | Comercial (+ ediția gratuită Express) | Corporații, aplicații .NET, bănci | Unealta SSMS, dialectul T-SQL (`TOP` în loc de `LIMIT`) |
| Oracle Database | Comercial | Bănci, telecom, sectorul public | Dialectul PL/SQL, `ROWNUM`/`FETCH FIRST` |
| SQLite | Domeniu public | Aplicații mobile, browsere, teste automate | Un singur fișier, fără server; tipizare flexibilă |
| MariaDB | Open source (GPL) | Distribuții Linux, alternativă la MySQL | Fork MySQL, foarte compatibil |

Vestea bună: **nucleul limbajului SQL este standardizat** (ISO/IEC 9075), așa că 80–90% din ce vei învăța funcționează la fel peste tot. Diferențele apar la detalii: tipuri de date, funcții pentru date calendaristice, limitarea numărului de rânduri sau generarea automată a ID-urilor. În acest curs folosim **MySQL 8**, iar acolo unde PostgreSQL diferă semnificativ, vom face o notă.

### 6.2 Cele cinci „sub-limbaje” ale SQL

**SQL** (*Structured Query Language*), pronunțat „es-kiu-el” sau „sicuel”, este limbajul prin care vorbim cu orice SGBD relațional. Comenzile lui se împart în cinci familii, iar structura Modulului 4 urmează exact această împărțire:

![Fig. 12 — Cele cinci familii de comenzi SQL și sesiunile în care le studiem](/images/sessions/masterclass-qa-manual/qa_s11/fig12_sql_sublimbaje.png)
<span class="image-caption">**Fig. 12** — Cele cinci familii de comenzi SQL și sesiunile în care le studiem:</span>

- **DDL (*Data Definition Language*):** Definește structura: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`. Sesiunea 12.
- **DML (*Data Manipulation Language*):** Modifică datele: `INSERT`, `UPDATE`, `DELETE`. Sesiunea 13.
- **DQL (*Data Query Language*):** Citește datele: `SELECT` cu toate clauzele sale. Sesiunea 14, cea mai folosită de testeri.
- **TCL (*Transaction Control Language*):** Controlează tranzacțiile: `COMMIT`, `ROLLBACK`, `SAVEPOINT`. Sesiunea 13.
- **DCL (*Data Control Language*):** Gestionează drepturile: `GRANT`, `REVOKE`. Îl vom atinge pe scurt.
- **Frecvența de utilizare:** Pentru un tester manual, `SELECT` reprezintă de departe majoritatea comenzilor zilnice.

> 💡 **Știai că?** Limbajul a fost creat la IBM, în 1974, de **Donald Chamberlin** și **Raymond Boyce**, sub numele **SEQUEL** (*Structured English Query Language*). Numele a fost scurtat în SQL din cauza unei mărci comerciale deja înregistrate de o companie aeronautică britanică. De aici vine și faptul că mulți îl pronunță în continuare „sicuel”.

![Foto 3 — Donald Chamberlin](/images/sessions/masterclass-qa-manual/photos/qa_s11_chamberlin.jpg)
<span class="image-caption">**Foto 3** — Donald D. Chamberlin, co-creatorul limbajului SQL (SEQUEL) la IBM, împreună cu Raymond Boyce. Sursa: Dicklyon, Wikimedia Commons, licență CC BY-SA 4.0</span>

### 6.3 Ce garantează o bază de date relațională: ACID pe scurt

O bază de date relațională serioasă oferă patru garanții, cunoscute sub acronimul **ACID**. Le vom testa în detaliu în Sesiunea 13, dar e bine să le cunoști de acum:

| Proprietate | Ce înseamnă | Exemplu din viața reală |
|---|---|---|
| **A**tomicitate (*Atomicity*) | O tranzacție se execută complet sau deloc | Transferul bancar: banii nu dispar „pe drum” |
| **C**onsistență (*Consistency*) | După tranzacție, toate regulile sunt respectate | Nu poți ajunge cu un sold negativ, dacă regula îl interzice |
| **I**zolare (*Isolation*) | Tranzacțiile simultane nu se încurcă reciproc | Două persoane rezervă ultimul loc din avion: doar una îl primește |
| **D**urabilitate (*Durability*) | Ce a fost confirmat rămâne salvat, chiar și după o pană de curent | Plata confirmată nu dispare după repornirea serverului |

### 6.4 Laboratorul tău: instalarea bazei qualiadept_hr

Pentru Sesiunile 12–14 ai nevoie de un server MySQL și de un client grafic. Recomandarea QualiAdept:

1. **Instalează MySQL Community Server 8.x** de pe site-ul oficial (pe Windows, folosește *MySQL Installer*). Notează parola utilizatorului `root`.
2. **Instalează un client grafic:** *MySQL Workbench* (oficial, gratuit) sau *DBeaver Community* (gratuit, funcționează cu aproape orice SGBD, inclusiv PostgreSQL).
3. **Conectează-te** la serverul local: host `localhost`, port `3306`, utilizator `root`.
4. **Deschide fișierul `SAMPLE_DB.sql`**, primit împreună cu materialele cursului, și rulează-l integral (în Workbench: *File → Open SQL Script*, apoi butonul cu fulger ⚡).
5. **Verifică instalarea** cu interogările de mai jos. Rezultatele trebuie să coincidă exact.

```sql
USE qualiadept_hr;

SELECT 'departments'       AS tabel, COUNT(*) AS randuri FROM departments
UNION ALL SELECT 'employees',         COUNT(*) FROM employees
UNION ALL SELECT 'employee_details',  COUNT(*) FROM employee_details
UNION ALL SELECT 'projects',          COUNT(*) FROM projects
UNION ALL SELECT 'employee_projects', COUNT(*) FROM employee_projects
UNION ALL SELECT 'leave_requests',    COUNT(*) FROM leave_requests;
-- Rezultat așteptat: 5, 15, 14, 4, 17, 12
```

Dacă numerele coincid, felicitări: ai propriul mediu de testare a bazelor de date. Dacă nu, nu te speria. Și aceasta este o situație de testare: citește mesajul de eroare, identifică linia din script care a eșuat și caută cauza (cel mai des: o versiune MySQL mai veche de 8.0.16 sau un script rulat de două ori fără `DROP DATABASE`).

### 6.5 Dar NoSQL? O privire scurtă

Vei auzi des și despre bazele de date **NoSQL** (*Not only SQL*): MongoDB (documente JSON), Redis (cheie–valoare, în memorie), Cassandra (coloane distribuite) sau Neo4j (grafuri). Ele sacrifică o parte din rigoarea modelului relațional în schimbul flexibilității sau al scalării pe sute de servere.

![Fig. 13 — Relațional vs. NoSQL: aceeași informație, două modele](/images/sessions/masterclass-qa-manual/qa_s11/fig13_relational_vs_nosql.png)
<span class="image-caption">**Fig. 13** — Relațional vs. NoSQL: aceeași informație, două modele:</span>

- **În stânga (relațional):** Angajatul și departamentul sunt în tabele separate, legate prin cheie străină. Fiecare informație este scrisă o singură dată.
- **În dreapta (document, de exemplu MongoDB):** Totul este într-un singur document JSON, cu departamentul „încorporat”. Citirea e rapidă, dar numele departamentului este copiat în fiecare document.
- **Pentru tester:** În NoSQL, multe reguli de integritate (chei străine, `CHECK`) **nu există la nivelul bazei de date** și trebuie verificate în aplicație, deci și în testele tale.

Pentru majoritatea aplicațiilor de business (HR, bănci, magazine online, ERP), datele critice rămân în baze de date relaționale. Iar conceptele învățate azi (identitate, relații, integritate, redundanță) se aplică și în lumea NoSQL, doar că responsabilitatea se mută din baza de date în cod.

### 6.6 Recapitulare și misiunea practică

| Concept | Definiție pe scurt | Unde îl folosești ca tester |
|---|---|---|
| Tabel / rând / coloană | Entitate / exemplar / proprietate | Citirea rezultatelor interogărilor |
| NULL | Valoare necunoscută sau inexistentă | Testarea câmpurilor opționale, `IS NULL` |
| Cheie primară | Identificator unic, obligatoriu, stabil | Găsirea exactă a înregistrării testate |
| Cheie străină | Trimitere către un rând existent | Teste de integritate, „vânătoarea de orfani” |
| 1:1, 1:N, N:N | Tipurile de relații | Cazuri de test pentru zero / unu / mulți |
| Diagrama ER | Harta bazei de date | Design de teste, înțelegerea sistemului |
| Normalizare (3NF) | Fiecare informație într-un singur loc | Detectarea riscului de date contradictorii |
| SQL: DDL, DML, DQL, TCL, DCL | Familiile de comenzi | Sesiunile 12, 13 și 14 |

**🎯 Misiunea practică a Sesiunii 11:**

1. Instalează MySQL 8 și un client grafic, apoi rulează `SAMPLE_DB.sql` și verifică numărul de rânduri din fiecare tabel.
2. În MySQL Workbench, folosește *Database → Reverse Engineer* pentru a genera automat diagrama ER a bazei `qualiadept_hr`. Compar-o cu Fig. 9 și notează diferențele de notație.
3. Răspunde, doar privind datele din tabele (cu un simplu `SELECT * FROM nume_tabel;`): Cine este managerul Dianei Barbu? Câte proiecte are Ana Marin? Ce departament nu are niciun angajat?
4. Scrie **cinci cazuri de test** pentru modulul „Leave” din OrangeHRM, derivate din constrângerile tabelului `leave_requests` (indiciu: `chk_leave_dates`, `chk_leave_days`, valorile `ENUM`, `approved_by`).

---

## Capitolul Bonus: Povești adevărate din lumea datelor 📜

::: info 🧠 Perspectivă
Fiecare concept din această sesiune are în spate o poveste reală. Unele sunt povești de succes care au schimbat industria, altele sunt avertismente scumpe despre ce se întâmplă când identitatea sau integritatea datelor sunt tratate cu superficialitate.
:::

### B.1 Articolul pe care IBM nu l-a crezut și compania care l-a citit (1970–1979)

În 1970, Edgar F. Codd publica modelul relațional. Paradoxal, angajatorul lui, IBM, nu s-a grăbit să îl transforme într-un produs. Compania avea deja un succes comercial uriaș cu **IMS**, baza de date ierarhică, și nu dorea să își concureze propriul produs. Abia în 1974 a pornit, în laboratorul din San Jose, proiectul de cercetare **System R**, care avea să demonstreze că modelul relațional poate fi și performant. Tot acolo s-a născut limbajul SEQUEL, viitorul SQL.

Cercetătorii IBM au publicat deschis rezultatele în reviste științifice. Un tânăr antreprenor din California, **Larry Ellison**, împreună cu Bob Miner și Ed Oates, a citit aceste articole și a înțeles potențialul lor. Firma lor, Software Development Laboratories, a lansat în 1979 **Oracle V2**, considerat primul SGBD relațional comercial bazat pe SQL. Nu a existat niciodată un „Oracle V1”: numărul 2 a fost ales ca să inspire încredere clienților. IBM a lansat propriile produse SQL abia în 1981 (SQL/DS) și 1983 (DB2).

**Lecția pentru QA:** o specificație bine scrisă și publică (articolele System R) a permis ca mai multe implementări independente să vorbească „aceeași limbă”. De aici a apărut nevoia de **teste de conformitate** (*conformance testing*): verificarea că un produs respectă un standard. Când testezi o migrare de la Oracle la PostgreSQL, testezi exact diferențele dintre două „dialecte” ale aceleiași idei.

![Foto 4 — Larry Ellison](/images/sessions/masterclass-qa-manual/photos/qa_s11_ellison.jpg)
<span class="image-caption">**Foto 4** — Larry Ellison, co-fondatorul Oracle, compania care a lansat în 1979 primul SGBD relațional comercial bazat pe SQL. Sursa: Oracle Corporate Communications, Wikimedia Commons, licență CC BY 2.0</span>

![Foto 5 — Modul de disc IBM 3380](/images/sessions/masterclass-qa-manual/photos/qa_s11_ibm_disk.jpg)
<span class="image-caption">**Foto 5** — Modul de disc IBM 3380 (anii '80), generația de hardware pe care au rulat primele versiuni comerciale ale DB2 și Oracle. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY 2.5</span>

### B.2 Numărul de asigurare socială pe care l-au folosit 40.000 de oameni (1938)

În 1938, compania americană E. H. Ferree, producătoare de portofele din Lockport, New York, a avut o idee de marketing: să pună în fiecare portofel un card de asigurare socială (*Social Security card*) de exemplu, ca să arate cum încape acesta în buzunarul dedicat. Vicepreședintele companiei a folosit, pentru realism, **numărul real** al secretarei sale, Hilda Schrader Whitcher: **078-05-1120**.

Portofelele s-au vândut în toată țara prin magazinele Woolworth. Mii de cumpărători au crezut că numărul tipărit este al lor și au început să îl folosească în declarațiile oficiale. În anii următori, Administrația de Asigurări Sociale a SUA a înregistrat zeci de mii de persoane care raportau același număr. Instituția l-a anulat și i-a dat Hildei un număr nou, dar numărul „fantomă” a continuat să apară în documente decenii la rând.

**Lecția pentru QA:** o **cheie naturală** care „sigur e unică” (un număr oficial, un CNP, un e-mail) poate să nu fie unică în lumea reală. Un sistem care folosește o asemenea valoare drept cheie primară, fără constrângere `UNIQUE` și fără tratarea duplicatelor, va amesteca istoricul a mii de oameni. Cazurile de test derivate: ce se întâmplă când doi utilizatori introduc același CNP? Dar același e-mail cu litere mari și mici diferite (`Ana.Marin@...` vs. `ana.marin@...`)?

### B.3 „London Whale” și foaia de calcul de 6 miliarde de dolari (2012)

În 2012, divizia de investiții a băncii JPMorgan Chase a pierdut aproximativ **6,2 miliarde de dolari** din tranzacții cu derivate de credit, într-un episod numit de presă „London Whale” (după poreclea traderului principal). Raportul intern publicat de bancă în ianuarie 2013 a scos la iveală un detaliu tehnic stânjenitor: noul model de calcul al riscului (*Value at Risk*) funcționa printr-o serie de **foi de calcul Excel**, în care datele erau copiate manual dintr-o foaie în alta. Într-una dintre formule, o valoare era împărțită la **suma** a două rate în loc de **media** lor, ceea ce a redus artificial riscul raportat, aproximativ la jumătate.

**Lecția pentru QA:** datele critice ținute în fișiere copiate manual nu beneficiază de niciuna dintre garanțiile discutate azi: nu există chei, nu există constrângeri, nu există o sursă unică de adevăr și nu există o istorie a modificărilor. Fiecare pas manual de „copy-paste” este un punct de defect. Ori de câte ori un proces de business mută date între sisteme (export, import, migrare), testează **reconcilierea**: numărul de rânduri și totalurile de la sursă trebuie să coincidă cu cele de la destinație.

![Foto 6 — Dulap de arhivă cu sertare](/images/sessions/masterclass-qa-manual/photos/qa_s11_filing_cabinets.jpg)
<span class="image-caption">**Foto 6** — Un dulap de documente cu 36 de sertare (sec. XIX): înainte de bazele de date, „normalizarea” însemna să știi în ce sertar pui o fișă și să nu o copiezi în trei sertare. Sursa: Higinbotham (semnat), Wikimedia Commons, domeniu public</span>

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultimul proiect (sau la ultima aplicație) cu care ai lucrat. Unde existau date copiate manual dintr-un loc în altul (un export Excel, un raport, o listă trimisă pe e-mail)? Ce test de reconciliere ai putea propune echipei pentru a te asigura că nicio informație nu se pierde sau nu se modifică pe drum?
:::


<InteractiveChallenge id="qa-s11-3" />
