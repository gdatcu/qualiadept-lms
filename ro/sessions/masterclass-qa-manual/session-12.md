# Sesiunea 12: Practică DDL – Construim Structura Bazei de Date

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-12.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Descarcă baza de date SQL (SAMPLE_DB.sql)</a>
</div>

În Sesiunea 11 am învățat să **citim** o bază de date relațională: tabele, chei, relații, normalizare. Azi trecem de partea cealaltă a mesei și devenim, pentru câteva ore, **arhitecții** bazei de date. Vom scrie comenzi **DDL** (*Data Definition Language*) care creează, modifică și șterg structura: baze de date, tabele, coloane, constrângeri și indecși.

Poate te întrebi: „De ce ar avea nevoie un tester manual să creeze tabele? Asta e treaba dezvoltatorilor!”. Răspunsul are trei părți. Întâi, ca tester vei avea nevoie des de **propriile date și tabele de test**, de exemplu pentru a pregăti un scenariu sau a reseta un mediu. Apoi, fiecare *release* al unei aplicații vine adesea cu **modificări de schemă** (o coloană nouă, o constrângere nouă), iar acestea trebuie testate ca orice altă funcționalitate. În sfârșit, cine înțelege cum este construit un tabel înțelege și **unde se ascund valorile-limită**: lungimea maximă a unui câmp, intervalul unui număr, formatul unei date. Iar valorile-limită, după cum știi din Sesiunea 5, sunt locul preferat al bug-urilor.

---

## Capitolul 1: DDL – limbajul arhitectului 🏗️

::: info 🧠 Perspectivă
În Sesiunea 2 am scris un Plan de Testare: un document care definește structura întregii activități de testare înainte de execuție. DDL joacă același rol pentru date: definește „scheletul” în care datele vor trăi. Dacă scheletul este greșit (un câmp prea scurt, o constrângere lipsă, un tip de date nepotrivit), nicio cantitate de cod bine scris nu va salva calitatea datelor.
:::

### 1.1 Ce face DDL și ce nu face

Comenzile DDL lucrează cu **obiectele** bazei de date, nu cu datele din ele. Cele patru comenzi principale sunt:

| Comandă | Ce face | Exemplu | Reversibilă? |
|---|---|---|---|
| `CREATE` | Creează un obiect nou (bază de date, tabel, index, view) | `CREATE TABLE departments (...)` | Da, cu `DROP` |
| `ALTER` | Modifică structura unui obiect existent | `ALTER TABLE employees ADD COLUMN ...` | Uneori, cu un alt `ALTER` |
| `DROP` | Șterge complet un obiect, cu tot cu datele lui | `DROP TABLE projects` | Nu (doar din backup) |
| `TRUNCATE` | Golește un tabel, păstrând structura | `TRUNCATE TABLE leave_requests` | Nu, în MySQL |

![Fig. 1 — Ciclul de viață al unui tabel prin comenzile DDL](/images/sessions/masterclass-qa-manual/qa_s12/fig01_ciclul_ddl.png)
<span class="image-caption">**Fig. 1** — Ciclul de viață al unui tabel prin comenzile DDL:</span>

- **CREATE:** Tabelul se naște, cu coloane, tipuri de date și constrângeri.
- **ALTER:** Tabelul evoluează odată cu aplicația: coloane noi, reguli noi, indecși noi.
- **TRUNCATE:** Tabelul este golit de date, dar structura rămâne.
- **DROP:** Tabelul dispare complet. Datele se pot recupera doar dintr-o copie de siguranță.
- **Zona roșie:** `DROP` și `TRUNCATE` sunt operațiile cu cel mai mare risc. În MySQL nu pot fi anulate cu `ROLLBACK`.

Un detaliu tehnic important în MySQL: **fiecare comandă DDL face automat un `COMMIT` implicit** (*implicit commit*). Asta înseamnă că o comandă DDL nu poate fi „anulată” în cadrul unei tranzacții, spre deosebire de comenzile DML pe care le vom studia în Sesiunea 13. PostgreSQL este o excepție plăcută: acolo multe comenzi DDL sunt tranzacționale și pot fi anulate.

### 1.2 Unde și cum rulezi comenzile DDL

În proiectele reale, comenzile DDL ajung în baza de date pe trei căi:

1. **Manual, dintr-un client grafic** (MySQL Workbench, DBeaver): util pentru învățare, pentru mediile locale și pentru teste rapide.
2. **Din scripturi SQL** (fișiere `.sql`, precum `SAMPLE_DB.sql`): un set de comenzi rulate împreună, de exemplu pentru a crea un mediu de test de la zero.
3. **Prin instrumente de migrare** (*database migrations*): **Flyway**, **Liquibase** sau mecanismele framework-urilor (Django, Rails, Entity Framework). Fiecare modificare de schemă este un fișier versionat, de exemplu `V7__add_phone_to_employees.sql`, aplicat automat în fiecare mediu, în ordine.

![Fig. 2 — Migrațiile de schemă: aceeași structură, în aceeași ordine, în fiecare mediu](/images/sessions/masterclass-qa-manual/qa_s12/fig02_migratii.png)
<span class="image-caption">**Fig. 2** — Migrațiile de schemă: aceeași structură, în aceeași ordine, în fiecare mediu:</span>

- **Fișierele V1…V4:** Fiecare modificare de schemă este un pas numerotat, păstrat în Git alături de cod.
- **Mediile DEV → TEST → STAGING → PROD:** Aceleași migrații sunt aplicate în aceeași ordine.
- **Tabelul de istoric:** Instrumentul ține minte ce versiune s-a aplicat deja (Flyway folosește tabelul `flyway_schema_history`).
- **Riscul semnalat cu roșu:** Un mediu „rămas în urmă” (de exemplu, TEST la V3, când codul are nevoie de V4) produce erori greu de înțeles.

::: tip 💡 Analogia QualiAdept: „Arhitectul și planurile casei”
Un arhitect nu construiește casa cu mâinile lui. El desenează **planurile**: câte camere, ce dimensiuni, unde sunt ușile, ce grosime au pereții de rezistență. Constructorii (aplicația) umplu apoi casa cu mobilă și oameni (datele). **DDL este planul casei.** `CREATE` este planul inițial, `ALTER` este renovarea (adaugi o cameră, muți un perete), `TRUNCATE` înseamnă să scoți toată mobila, iar `DROP` înseamnă să demolezi casa. Un inspector în construcții (testerul) verifică planurile înainte de mutare: dacă ușa e prea îngustă pentru canapea, e mult mai ieftin să afli pe hârtie.
:::

---

![Foto 1 — Plan arhitectural original](/images/sessions/masterclass-qa-manual/photos/qa_s12_blueprint.jpg)
<span class="image-caption">**Foto 1** — Planul original al clădirii Bibliotecii Naționale de Agricultură a SUA: o schemă DDL „pe hârtie”, care definește structura înainte să existe conținutul. Sursa: Warner, Burns, Toan, and Lunde, Wikimedia Commons, domeniu public</span>

### 1.3 Convenții de denumire: o formă de calitate

Numele obiectelor din baza de date sunt citite de zeci de oameni, ani la rând. Convențiile folosite în baza noastră, și în multe echipe profesioniste, sunt:

- **`snake_case`, litere mici:** `employee_details`, `hire_date`. Evită spațiile, diacriticele și literele mari: pe Linux, MySQL face distincție între `Employees` și `employees` în numele tabelelor.
- **Tabele la plural** (`employees`), **coloane la singular** (`email`). Contează mai puțin ce alegi și mai mult să fii **consecvent**.
- **Chei:** `<tabel_singular>_id` pentru cheia primară (`emp_id`, `dept_id`), același nume pentru cheia străină care o referă.
- **Constrângeri cu prefix:** `pk_` (primary key), `fk_` (foreign key), `uq_` (unique), `chk_` (check), `idx_` (index). Un mesaj de eroare care spune `uq_employees_email` îți spune instant ce regulă a fost încălcată.

::: warning 🕵️ Ochiul de Tester: „Citește migrațiile înainte de release”
În multe echipe, migrațiile de schemă sunt revizuite doar de dezvoltatori. Un tester care citește lista de migrații dintr-un *release* găsește rapid cazuri de test pe care nu le-ar fi bănuit din cerințe: „`V12__alter_employees_email_varchar_150.sql`, deci câmpul de e-mail acceptă acum 150 de caractere; UI-ul a fost actualizat?”, „`V13__add_not_null_to_phone.sql`, deci ce se întâmplă cu cei 2.000 de angajați existenți fără telefon?”. Cere echipei acces la folderul de migrații. Este una dintre cele mai valoroase surse de testare statică (Sesiunea 3).
:::

---

## Capitolul 2: CREATE – nașterea bazei de date și a tabelelor 🧱

::: info 🧠 Perspectivă
Am văzut în Sesiunea 11 diagrama ER a bazei qualiadept_hr. Acum o vom transforma, pas cu pas, din desen în realitate. Vei scrie de mână comenzile care se află în fișierul `SAMPLE_DB.sql`, ca să înțelegi fiecare cuvânt din ele. La final vei putea citi orice script DDL primit de la o echipă de dezvoltare.
:::

### 2.1 CREATE DATABASE: casa în care stau tabelele

Prima comandă creează baza de date propriu-zisă. Pentru exercițiile de azi vom folosi o bază separată, `qa_lab`, ca să nu stricăm baza de referință `qualiadept_hr`.

```sql
-- Creează o bază de date nouă pentru laborator
CREATE DATABASE IF NOT EXISTS qa_lab
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- Spune serverului că de acum lucrăm în această bază
USE qa_lab;

-- Verifică ce baze de date există pe server
SHOW DATABASES;
```

Două detalii merită explicate, pentru că sunt surse frecvente de bug-uri:

- **`CHARACTER SET utf8mb4`** stabilește **setul de caractere**, adică ce caractere pot fi stocate. `utf8mb4` acceptă orice caracter Unicode: diacriticele românești (ă, â, î, ș, ț), alfabetele chirilic și grecesc, ideogramele chinezești și emoji. Vom vedea în Capitolul Bonus de ce „utf8” simplu, în MySQL, **nu** este suficient.
- **`COLLATE utf8mb4_0900_ai_ci`** stabilește **regula de comparare și sortare** (*collation*). Sufixul `ai` înseamnă *accent-insensitive* (ă = a la căutare), iar `ci` înseamnă *case-insensitive* (A = a). Așadar, o căutare după „stefan” îl va găsi și pe „Ștefan”. Acest comportament poate fi exact ce dorește business-ul sau poate fi un bug, în funcție de cerințe.

> 💡 **Știai că?** Collation-ul influențează și constrângerea `UNIQUE`. Cu un collation `_ci`, adresele `Ana.Marin@qualiadept.eu` și `ana.marin@qualiadept.eu` sunt considerate **identice**, deci a doua va fi respinsă ca duplicat. Cu un collation `_bin` (binar), ar fi considerate diferite, iar aplicația ar putea crea doi utilizatori pentru aceeași persoană.

### 2.2 Anatomia comenzii CREATE TABLE

Comanda `CREATE TABLE` are o structură fixă, pe care o vei recunoaște în orice SGBD:

![Fig. 3 — Anatomia comenzii CREATE TABLE](/images/sessions/masterclass-qa-manual/qa_s12/fig03_anatomia_create_table.png)
<span class="image-caption">**Fig. 3** — Anatomia comenzii CREATE TABLE:</span>

- **Numele tabelului:** `departments`, urmat de o paranteză care conține toate definițiile.
- **Definițiile de coloană:** Fiecare are un **nume**, un **tip de date** și, opțional, **atribute** (`NOT NULL`, `DEFAULT`, `AUTO_INCREMENT`).
- **Constrângerile de tabel:** Declarate după coloane, cu nume explicit (`CONSTRAINT pk_departments PRIMARY KEY (dept_id)`).
- **Opțiunile tabelului:** După paranteză, de exemplu `ENGINE = InnoDB`, motorul de stocare care suportă tranzacții și chei străine.
- **Virgulele:** Separă elementele. O virgulă în plus înainte de paranteza de închidere este cea mai frecventă eroare de sintaxă a începătorilor.

### 2.3 Primul tabel, pas cu pas: departments

Să construim tabelul `departments` exact ca în baza de referință:

```sql
CREATE TABLE departments (
    dept_id     INT          NOT NULL AUTO_INCREMENT,
    name        VARCHAR(60)  NOT NULL,
    location    VARCHAR(60)  NOT NULL DEFAULT 'București',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_departments PRIMARY KEY (dept_id),
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE = InnoDB;
```

Citit „pe românește”, scriptul spune: *„Creează tabelul departments cu patru coloane. `dept_id` este un număr întreg, obligatoriu, generat automat. `name` este un text de maximum 60 de caractere, obligatoriu și unic. `location` este obligatorie, iar dacă nu e specificată primește automat valoarea «București». `created_at` primește automat data și ora inserării.”*

### 2.4 Inspectarea structurii: DESCRIBE și SHOW CREATE TABLE

După ce ai creat un tabel, ai la dispoziție mai multe comenzi pentru a-l „inspecta”. Sunt extrem de utile testerilor, pentru că permit verificarea structurii **față de specificație**:

```sql
SHOW TABLES;                      -- ce tabele există în baza curentă
DESCRIBE departments;             -- coloane, tipuri, NULL, chei, valori implicite
SHOW CREATE TABLE departments;    -- comanda completă care ar recrea tabelul
SHOW INDEX FROM departments;      -- indecșii (inclusiv cei creați de PK și UNIQUE)
```

Rezultatul comenzii `DESCRIBE departments` arată astfel:

| Field | Type | Null | Key | Default | Extra |
|---|---|---|---|---|---|
| dept_id | int | NO | PRI | NULL | auto_increment |
| name | varchar(60) | NO | UNI | NULL | |
| location | varchar(60) | NO | | București | |
| created_at | datetime | NO | | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

::: warning 🕵️ Ochiul de Tester: „Specificația spune 100, baza spune 60”
Cerința de business pentru modulul „Organization → Structure” spune: *„Numele unui departament poate avea maximum 100 de caractere.”* UI-ul are un câmp cu `maxlength="100"`. Rulezi `DESCRIBE departments` și vezi `varchar(60)`. Ai găsit un defect **fără să rulezi niciun test funcțional**: un nume de 61–100 de caractere va trece de UI, dar va fi respins de baza de date (eroarea MySQL `1406 Data too long for column 'name'`). Sau, mai rău, într-o bază configurată permisiv, va fi **trunchiat în tăcere** la 60 de caractere. Verificarea structurii față de cerințe este o formă excelentă de testare statică.
:::

---

::: info 🧪 Exercițiu de reflexie
Scrie comanda `CREATE TABLE` pentru un tabel `training_courses` cu: un ID generat automat, un titlu obligatoriu și unic (maximum 120 de caractere), o durată în ore (obligatorie), un nivel (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`, implicit `BEGINNER`) și data creării (completată automat). Verifică apoi rezultatul cu `DESCRIBE`.
:::

---


<InteractiveChallenge id="qa-s12-1" />

## Capitolul 3: Tipurile de date în detaliu – unde se ascund valorile-limită 🔢

::: info 🧠 Perspectivă
În Sesiunea 5 am învățat că bug-urile se adună la margini: la 17 și 18 ani, la 0 și 1, la ultima zi a lunii. Fiecare tip de date din SQL are propriile margini, definite precis în documentația SGBD-ului. Un tester care le cunoaște poate deriva instantaneu valorile pentru Boundary Value Analysis, fără să ghicească.
:::

### 3.1 Numere întregi: alege mărimea cutiei

| Tip MySQL | Spațiu | Interval cu semn (SIGNED) | Interval fără semn (UNSIGNED) | Folosit în qualiadept_hr |
|---|---|---|---|---|
| `TINYINT` | 1 octet | −128 … 127 | 0 … 255 | `allocation_pct` |
| `SMALLINT` | 2 octeți | −32.768 … 32.767 | 0 … 65.535 | `days` |
| `MEDIUMINT` | 3 octeți | −8.388.608 … 8.388.607 | 0 … 16.777.215 | – |
| `INT` | 4 octeți | −2.147.483.648 … 2.147.483.647 | 0 … 4.294.967.295 | `emp_id`, `dept_id` |
| `BIGINT` | 8 octeți | aprox. −9,2 × 10^18 … 9,2 × 10^18 | 0 … aprox. 1,8 × 10^19 | ID-uri foarte mari |

![Fig. 4 — Intervalele tipurilor întregi și valorile-limită de testat](/images/sessions/masterclass-qa-manual/qa_s12/fig04_tipuri_intregi.png)
<span class="image-caption">**Fig. 4** — Intervalele tipurilor întregi și valorile-limită de testat:</span>

- **Barele:** Fiecare tip acoperă un interval mult mai mare decât precedentul (scara este logaritmică).
- **Punctele portocalii:** Valorile-limită clasice pentru BVA: minimul, maximul și maximul + 1.
- **Exemplul din dreapta:** Coloana `allocation_pct TINYINT` acceptă tehnic până la 127, dar constrângerea `CHECK (allocation_pct BETWEEN 1 AND 100)` restrânge intervalul de business. Testezi **ambele** limite: 0, 1, 100, 101, dar și 127, 128.
- **Depășirea:** Peste maxim, MySQL în mod strict întoarce eroarea `1264 Out of range value`.

Ce se întâmplă când un ID depășește limita? Nu este o problemă teoretică. Un tabel care primește 100 de rânduri pe secundă atinge limita unui `INT SIGNED` (2,1 miliarde) în aproximativ 8 luni. În Capitolul Bonus vom vedea cum a „lovit” această limită o rețea de socializare celebră.

### 3.2 Numere zecimale: DECIMAL vs. FLOAT

Pentru bani, salarii, prețuri și orice valoare care trebuie să fie **exactă**, folosește întotdeauna `DECIMAL(p, s)`, unde `p` este numărul total de cifre (precizia), iar `s` numărul de zecimale (scala). `salary DECIMAL(10,2)` poate stoca valori până la 99.999.999,99.

Tipurile `FLOAT` și `DOUBLE` stochează numerele în format binar aproximativ (standardul IEEE 754). Sunt rapide și potrivite pentru măsurători științifice, dar **nu pot reprezenta exact** multe valori zecimale banale, cum ar fi 0,1.

![Fig. 5 — DECIMAL vs. FLOAT: de ce banii nu se țin în FLOAT](/images/sessions/masterclass-qa-manual/qa_s12/fig05_decimal_vs_float.png)
<span class="image-caption">**Fig. 5** — DECIMAL vs. FLOAT: de ce banii nu se țin în FLOAT:</span>

- **Stânga (`DECIMAL`):** 0,10 + 0,20 = 0,30, exact, pentru că valoarea este stocată ca cifre zecimale.
- **Dreapta (`FLOAT`/`DOUBLE`):** 0,1 + 0,2 = 0,30000000000000004, pentru că 0,1 nu are o reprezentare binară finită.
- **Efectul cumulat:** Adunând un milion de tranzacții de 0,10 lei, eroarea devine vizibilă în rapoarte.
- **Pentru tester:** Un total de factură care diferă cu un ban de suma liniilor este un simptom clasic al tipului greșit.

```sql
-- Experiment de rulat în laborator
CREATE TABLE money_test (
    as_decimal DECIMAL(10,2),
    as_double  DOUBLE
);
INSERT INTO money_test VALUES (0.10, 0.10), (0.20, 0.20);

SELECT SUM(as_decimal) AS total_decimal,     -- 0.30
       SUM(as_double)  AS total_double,      -- 0.30000000000000004
       SUM(as_double) = 0.3 AS double_egal   -- 0 (FALSE!)
FROM money_test;
```

> 💡 **Știai că?** Același lucru se întâmplă în JavaScript, limbajul în care ai scris testele Postman în Sesiunea 9: expresia `0.1 + 0.2 === 0.3` întoarce `false`. Când compari sume într-un `pm.test`, rotunjește explicit (`toFixed(2)`) sau compară cu o toleranță.

### 3.3 Text: CHAR, VARCHAR și TEXT

| Tip | Lungime | Cum stochează | Când îl folosești |
|---|---|---|---|
| `CHAR(n)` | Fixă, exact `n` caractere (max. 255) | Completează cu spații la dreapta | Coduri de lungime fixă: CNP (`CHAR(13)`), cod de țară (`CHAR(2)`) |
| `VARCHAR(n)` | Variabilă, până la `n` caractere | Doar cât e nevoie, plus 1–2 octeți pentru lungime | Nume, e-mailuri, adrese: majoritatea textelor |
| `TEXT` | Până la aprox. 64 KB | Separat de rând, cu limitări la indexare | Descrieri lungi, comentarii |
| `MEDIUMTEXT` / `LONGTEXT` | Până la 16 MB / 4 GB | Ca `TEXT` | Documente mari, JSON-uri voluminoase |

![Fig. 6 — CHAR vs. VARCHAR: cum ocupă spațiul același text](/images/sessions/masterclass-qa-manual/qa_s12/fig06_char_varchar.png)
<span class="image-caption">**Fig. 6** — CHAR vs. VARCHAR: cum ocupă spațiul același text:</span>

- **`CHAR(10)`:** Textul „Ana” ocupă mereu 10 poziții, iar restul sunt completate cu spații (eliminate la citire).
- **`VARCHAR(10)`:** Textul „Ana” ocupă 3 caractere plus un octet care memorează lungimea.
- **Limita:** Ambele refuză al 11-lea caracter. Aceasta este valoarea-limită de testat.
- **Atenție la `n`:** În MySQL, `n` înseamnă **caractere**, nu octeți. Cu `utf8mb4`, un caracter poate ocupa până la 4 octeți (un emoji ocupă 4).

### 3.4 Date calendaristice și ore

| Tip | Format | Interval MySQL | Particularitate |
|---|---|---|---|
| `DATE` | `YYYY-MM-DD` | 1000-01-01 … 9999-12-31 | Fără oră |
| `TIME` | `HH:MM:SS` | −838:59:59 … 838:59:59 | Poate reprezenta durate |
| `DATETIME` | `YYYY-MM-DD HH:MM:SS` | 1000-01-01 00:00:00 … 9999-12-31 23:59:59 | Stochează exact ce primește, fără fus orar |
| `TIMESTAMP` | `YYYY-MM-DD HH:MM:SS` | 1970-01-01 00:00:01 UTC … 2038-01-19 03:14:07 UTC | Convertit în UTC la salvare și înapoi la citire |
| `YEAR` | `YYYY` | 1901 … 2155 | Rar folosit |

![Fig. 7 — DATETIME vs. TIMESTAMP și „problema anului 2038”](/images/sessions/masterclass-qa-manual/qa_s12/fig07_date_time.png)
<span class="image-caption">**Fig. 7** — DATETIME vs. TIMESTAMP și „problema anului 2038”:</span>

- **`DATETIME`:** Este ca o fotografie a ceasului de pe perete. Dacă salvezi „14:00”, citești „14:00”, oriunde ai fi.
- **`TIMESTAMP`:** Este convertit automat în UTC la salvare și înapoi în fusul orar al sesiunii la citire. Un utilizator din București și unul din Londra văd ore diferite pentru același moment.
- **Limita din 2038:** `TIMESTAMP` este stocat intern ca număr de secunde pe 32 de biți. Nu poate depăși 19 ianuarie 2038, ora 03:14:07 UTC.
- **Pentru tester:** Testează datele de expirare și planificările de după 2038, mai ales la contracte pe 15–20 de ani și credite ipotecare.

::: warning 🕵️ Ochiul de Tester: „Concediul care începe cu o zi mai devreme”
Un bug clasic în modulul „Leave”: angajatul cere concediu de pe **1 august**, iar în baza de date apare **31 iulie**. Cauza tipică: front-end-ul trimite data ca moment UTC (`2025-07-31T21:00:00Z`, adică miezul nopții ora României), iar back-end-ul o salvează într-o coloană `DATE` tăind ora. Cazurile de test care prind acest defect: cereri care încep pe 1 ale lunii, cereri în zilele de trecere la ora de vară sau de iarnă și verificarea directă în baza de date a valorii din `leave_requests.start_date`.
:::

---

### 3.5 ENUM și BOOLEAN: liste închise și adevărat/fals

`ENUM` restricționează valorile la o listă fixă, de exemplu `status ENUM('ACTIVE','ON_LEAVE','TERMINATED')`. Este comod, dar are capcane pe care un tester trebuie să le cunoască:

- Adăugarea unei valori noi în listă necesită un `ALTER TABLE`, deci o migrație.
- Ordinea de sortare a unui `ENUM` urmează **ordinea din definiție**, nu ordinea alfabetică.
- În modul non-strict, MySQL salvează o valoare invalidă ca șir gol `''`, fără eroare.
- Multe echipe preferă un tabel separat de valori (de exemplu `employee_statuses`), legat prin cheie străină, sau un `VARCHAR` cu `CHECK`.

MySQL nu are un tip `BOOLEAN` real: `BOOLEAN` este doar un alias pentru `TINYINT(1)`, unde 0 înseamnă fals și orice altă valoare înseamnă adevărat. Așadar, coloana poate conține tehnic și valoarea 7. Ce afișează UI-ul pentru un „boolean” egal cu 7? Merită testat.

::: tip 💡 Analogia QualiAdept: „Cutiile de mutare”
Când te muți, nu pui o linguriță într-o cutie de frigider și nici frigiderul într-o cutie de pantofi. Tipurile de date sunt **cutii de mărimi și forme diferite**: `TINYINT` e o cutie de chibrituri, `BIGINT` e un container de vapor, `CHAR(13)` e un plic exact pe măsura unui CNP, iar `TEXT` e un sac fără fund. Dacă alegi o cutie prea mică, obiectul nu încape (eroare) sau, mai rău, este tăiat ca să încapă (trunchiere). Dacă alegi una prea mare, irosești spațiu în camion. Testerul verifică un singur lucru: **încap toate obiectele reale în cutiile alese?**
:::

---

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre următoarele câmpuri ale unei aplicații bancare, alege tipul de date potrivit și scrie trei valori-limită de testat: soldul unui cont, codul IBAN, data nașterii clientului, numărul de tranzacții dintr-o zi, ora exactă a unei plăți internaționale, statusul unui card (activ, blocat, expirat).
:::

---

## Capitolul 4: Constrângerile în practică – regulile care nu pot fi ocolite 🛡️

::: info 🧠 Perspectivă
În Sesiunea 11 am definit constrângerile în teorie. Acum le vom scrie și, mai ales, le vom **încălca intenționat**, ca să vedem cum reacționează baza de date. Pentru un tester, mesajul de eroare al bazei de date este o informație prețioasă: îți spune exact ce regulă a fost încălcată, iar comparația dintre acest mesaj și ce afișează UI-ul este, adesea, un caz de test în sine.
:::

### 4.1 Construim tabelul employees, cu toate constrângerile

Tabelul `employees` din baza noastră folosește aproape toate tipurile de constrângeri. Să îl recreăm în `qa_lab`, comentat linie cu linie:

```sql
CREATE TABLE employees (
    emp_id      INT            NOT NULL AUTO_INCREMENT,      -- identificator generat automat
    first_name  VARCHAR(50)    NOT NULL,                     -- obligatoriu
    last_name   VARCHAR(50)    NOT NULL,
    email       VARCHAR(100)   NOT NULL,
    phone       VARCHAR(20)    NULL,                         -- opțional
    hire_date   DATE           NOT NULL,
    salary      DECIMAL(10,2)  NOT NULL,
    dept_id     INT            NULL,                         -- un angajat poate fi fără departament
    manager_id  INT            NULL,
    status      ENUM('ACTIVE','ON_LEAVE','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT pk_employees        PRIMARY KEY (emp_id),
    CONSTRAINT uq_employees_email  UNIQUE (email),
    CONSTRAINT chk_employees_salary CHECK (salary > 0),
    CONSTRAINT fk_employees_dept   FOREIGN KEY (dept_id)
        REFERENCES departments (dept_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id)
        REFERENCES employees (emp_id)                        -- relație recursivă
        ON DELETE SET NULL
) ENGINE = InnoDB;
```

Observă **ordinea** în care se creează tabelele: `departments` trebuie să existe **înaintea** lui `employees`, pentru că cheia străină `fk_employees_dept` face trimitere la el. Un script care creează tabelele în ordinea greșită eșuează cu eroarea `1824 Failed to open the referenced table`. La ștergere ordinea se inversează: întâi copiii, apoi părinții.

### 4.2 Constrângerile ca straturi de apărare

![Fig. 8 — Validarea pe trei niveluri: UI, API și baza de date](/images/sessions/masterclass-qa-manual/qa_s12/fig08_straturi_validare.png)
<span class="image-caption">**Fig. 8** — Validarea pe trei niveluri: UI, API și baza de date:</span>

- **Stratul 1 (UI):** Validează pentru confortul utilizatorului: câmpuri obligatorii marcate cu roșu, `maxlength`, formate. Poate fi ocolit ușor (DevTools, Sesiunea 7).
- **Stratul 2 (API):** Validează regulile de business, indiferent de unde vine cererea. Poate fi ocolit de un script care scrie direct în baza de date.
- **Stratul 3 (baza de date):** Constrângerile `NOT NULL`, `UNIQUE`, `CHECK` și `FOREIGN KEY` sunt **ultima linie de apărare**. Nu pot fi ocolite de nicio aplicație.
- **Săgeata roșie:** Un import CSV sau un script de migrare scrie direct în baza de date, fără să treacă prin UI sau API. Aici contează doar constrângerile.

### 4.3 Încălcăm regulile intenționat: catalogul erorilor MySQL

Rulează pe rând fiecare comandă de mai jos în `qa_lab`, după ce ai creat `departments` și `employees` și ai inserat un departament și un angajat valid. Fiecare comandă încalcă o constrângere diferită. Notează mesajul de eroare.

```sql
-- Pregătire: date valide
INSERT INTO departments (name) VALUES ('Quality Assurance');           -- primește dept_id = 1
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Ana', 'Marin', 'ana.marin@qualiadept.eu', '2022-01-03', 9800.00, 1);

-- 1. NOT NULL încălcat
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES (NULL, 'Test', 'null.test@qualiadept.eu', '2025-01-01', 5000);
-- Error 1048: Column 'first_name' cannot be null

-- 2. UNIQUE încălcat (același e-mail)
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES ('Ana', 'Dublura', 'ana.marin@qualiadept.eu', '2025-01-01', 5000);
-- Error 1062: Duplicate entry 'ana.marin@qualiadept.eu' for key 'employees.uq_employees_email'

-- 3. CHECK încălcat (salariu negativ)
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES ('Ion', 'Minus', 'ion.minus@qualiadept.eu', '2025-01-01', -100);
-- Error 3819: Check constraint 'chk_employees_salary' is violated.

-- 4. FOREIGN KEY încălcat (departament inexistent)
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Dan', 'Orfan', 'dan.orfan@qualiadept.eu', '2025-01-01', 5000, 99);
-- Error 1452: Cannot add or update a child row: a foreign key constraint fails (...)

-- 5. Text prea lung (VARCHAR(50))
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES (REPEAT('A', 51), 'Lung', 'lung@qualiadept.eu', '2025-01-01', 5000);
-- Error 1406: Data too long for column 'first_name' at row 1

-- 6. Valoare ENUM nepermisă
INSERT INTO employees (first_name, last_name, email, hire_date, salary, status)
VALUES ('Eva', 'Enum', 'eva.enum@qualiadept.eu', '2025-01-01', 5000, 'RETIRED');
-- Error 1265: Data truncated for column 'status' at row 1
```

| Cod MySQL | Mesaj (prescurtat) | Constrângere | Ce ar trebui să vadă utilizatorul în UI |
|---|---|---|---|
| 1048 | Column cannot be null | `NOT NULL` | „Câmpul X este obligatoriu” |
| 1062 | Duplicate entry | `UNIQUE` / `PRIMARY KEY` | „Există deja un angajat cu acest e-mail” |
| 3819 | Check constraint is violated | `CHECK` | „Salariul trebuie să fie mai mare decât 0” |
| 1452 | A foreign key constraint fails (child) | `FOREIGN KEY` | „Departamentul selectat nu mai există” |
| 1451 | Cannot delete or update a parent row | `FOREIGN KEY` (RESTRICT) | „Departamentul are angajați și nu poate fi șters” |
| 1406 | Data too long for column | Lungimea tipului | „Maximum 50 de caractere” |
| 1264 | Out of range value | Intervalul tipului numeric | „Valoarea este prea mare” |

::: warning 🕵️ Ochiul de Tester: „Eroarea 500 este un bug, chiar dacă datele sunt protejate”
Testezi formularul „Add Employee” prin API, în Postman, și trimiți un e-mail deja existent. Baza de date refuză corect inserarea (eroarea 1062), deci **datele sunt protejate**. Dar API-ul răspunde cu `500 Internal Server Error` și un mesaj care conține textul brut al erorii SQL, inclusiv numele tabelului. Acesta este un bug dublu: (1) codul de răspuns corect ar fi `409 Conflict` sau `400 Bad Request`, cu un mesaj prietenos, și (2) expunerea detaliilor interne ale bazei de date este o **vulnerabilitate de securitate**, pentru că oferă informații unui atacator. Raportează-l în Jira cu ambele aspecte, cu cererea, răspunsul și eroarea SQL din log atașate.
:::

---

### 4.4 Cum găsești constrângerile unui tabel existent

Când primești o bază de date necunoscută, poți afla toate constrângerile ei din **`information_schema`**, un set de tabele speciale în care SGBD-ul își descrie propria structură (un fel de „cuprins” al bazei de date):

```sql
-- Toate constrângerile tabelului employees din qualiadept_hr
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'qualiadept_hr'
  AND table_name   = 'employees';

-- Toate cheile străine din bază, cu tabelul și coloana referite
SELECT table_name, column_name, constraint_name,
       referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'qualiadept_hr'
  AND referenced_table_name IS NOT NULL;

-- Toate condițiile CHECK
SELECT constraint_name, check_clause
FROM information_schema.check_constraints
WHERE constraint_schema = 'qualiadept_hr';
```

![Fig. 9 — information_schema: baza de date care descrie baza de date](/images/sessions/masterclass-qa-manual/qa_s12/fig09_information_schema.png)
<span class="image-caption">**Fig. 9** — information_schema: baza de date care descrie baza de date:</span>

- **`tables`:** Lista tuturor tabelelor, cu numărul estimat de rânduri.
- **`columns`:** Fiecare coloană, cu tipul, lungimea maximă, dacă acceptă NULL și valoarea implicită.
- **`table_constraints` și `key_column_usage`:** Cheile primare, cheile unice și cheile străine.
- **`check_constraints`:** Condițiile `CHECK` (disponibile din MySQL 8.0.16).
- **Pentru tester:** Poți genera automat o listă de valori-limită pentru toate câmpurile text dintr-o singură interogare pe `information_schema.columns`.

::: info 🧪 Exercițiu de reflexie
Scrie o interogare pe `information_schema.columns` care afișează, pentru toate coloanele de tip `varchar` din `qualiadept_hr`, numele tabelului, numele coloanei și lungimea maximă (`character_maximum_length`). Apoi folosește rezultatul pentru a scrie cazurile de test de lungime maximă pentru formularul „Add Employee”.
:::

---

## Capitolul 5: ALTER TABLE – evoluția fără pierderi de date 🔧

::: info 🧠 Perspectivă
O aplicație nu este niciodată „terminată”. Cerințele se schimbă, iar odată cu ele se schimbă și structura bazei de date. `ALTER TABLE` este instrumentul renovării: adaugi, modifici sau elimini coloane și reguli **într-un tabel care conține deja date reale**. Tocmai acest „deja” face ca fiecare `ALTER` să fie un risc pe care testerul trebuie să îl înțeleagă.
:::

### 5.1 Operațiile ALTER TABLE

![Fig. 10 — Cele mai frecvente operații ALTER TABLE și riscul lor](/images/sessions/masterclass-qa-manual/qa_s12/fig10_alter_operatii.png)
<span class="image-caption">**Fig. 10** — Cele mai frecvente operații ALTER TABLE și riscul lor:</span>

- **Verde (risc mic):** Adăugarea unei coloane opționale sau a unui index.
- **Galben (risc mediu):** Redenumirea unei coloane (codul care o folosește trebuie actualizat) sau mărirea lungimii unui câmp.
- **Roșu (risc mare):** Micșorarea unui câmp, schimbarea tipului, adăugarea unui `NOT NULL` pe date existente sau ștergerea unei coloane.
- **Regula de aur:** Orice operație din zona roșie are nevoie de o copie de siguranță și de un test pe o copie a datelor de producție.

```sql
USE qa_lab;

-- 1. Adaugă o coloană nouă (opțională)
ALTER TABLE employees ADD COLUMN middle_name VARCHAR(50) NULL AFTER first_name;

-- 2. Mărește lungimea unei coloane (sigur)
ALTER TABLE employees MODIFY COLUMN email VARCHAR(150) NOT NULL;

-- 3. Redenumește o coloană
ALTER TABLE employees RENAME COLUMN phone TO phone_number;

-- 4. Adaugă o valoare implicită
ALTER TABLE departments ALTER COLUMN location SET DEFAULT 'Cluj-Napoca';

-- 5. Adaugă o constrângere nouă
ALTER TABLE employees ADD CONSTRAINT chk_employees_hire_date
    CHECK (hire_date >= '2000-01-01');

-- 6. Elimină o constrângere (cheile străine se elimină cu DROP FOREIGN KEY)
ALTER TABLE employees DROP CHECK chk_employees_hire_date;
ALTER TABLE employees DROP FOREIGN KEY fk_employees_manager;

-- 7. Șterge o coloană (DATELE DIN EA SE PIERD!)
ALTER TABLE employees DROP COLUMN middle_name;

-- 8. Redenumește tabelul
RENAME TABLE employees TO staff;
RENAME TABLE staff TO employees;
```

### 5.2 Capcanele ALTER pe date existente

Să vedem ce se întâmplă în situațiile riscante. Presupunem că `employees` din `qa_lab` conține deja angajați:

```sql
-- Capcana 1: micșorezi un câmp sub lungimea datelor existente
ALTER TABLE employees MODIFY COLUMN last_name VARCHAR(5) NOT NULL;
-- În modul strict: Error 1265: Data truncated for column 'last_name' at row 1
-- În modul non-strict: "Constantin" devine "Const" (pierdere de date, doar cu un warning!)

-- Capcana 2: faci obligatorie o coloană care are deja valori NULL
ALTER TABLE employees MODIFY COLUMN phone_number VARCHAR(20) NOT NULL;
-- În modul strict: Error 1138: Invalid use of NULL value

-- Verificarea modului curent:
SELECT @@sql_mode;
-- Ar trebui să conțină STRICT_TRANS_TABLES (implicit în MySQL 8)
```

Concluzia pentru testare: **o migrație care trece pe o bază de date goală poate eșua (sau, mai rău, poate distruge date) pe o bază de date cu date reale**. De aceea migrațiile trebuie testate pe o copie realistă a datelor, cu volume și cazuri-limită asemănătoare producției: valori NULL, texte foarte lungi, caractere speciale.

::: tip 💡 Analogia QualiAdept: „Renovarea cu chiriașii înăuntru”
Să construiești o casă nouă e simplu: terenul e gol. Să renovezi un bloc locuit e cu totul altceva. Dacă vrei să micșorezi apartamentele (micșorezi un `VARCHAR`), ce faci cu mobila care nu mai încape? Dacă vrei ca fiecare apartament să aibă obligatoriu o cutie poștală (`NOT NULL`), ce faci cu apartamentele care nu au? `ALTER TABLE` este o renovare **cu chiriașii înăuntru**. Constructorul trebuie să aibă un plan pentru fiecare chiriaș, iar inspectorul (testerul) verifică după renovare că nimeni nu a rămas pe drumuri.
:::

---

### 5.3 Indecșii: cuprinsul cărții

Un **index** este o structură auxiliară care permite găsirea rapidă a rândurilor, fără citirea întregului tabel. Cheile primare și constrângerile `UNIQUE` creează automat indecși. Pentru alte coloane căutate des, îi creezi explicit:

```sql
CREATE INDEX idx_employees_last_name ON employees (last_name);
CREATE INDEX idx_leave_status        ON leave_requests (status);

-- Ce index folosește o interogare? EXPLAIN arată planul de execuție
EXPLAIN SELECT * FROM employees WHERE last_name = 'Marin';

DROP INDEX idx_employees_last_name ON employees;
```

![Fig. 11 — Căutarea fără index vs. cu index](/images/sessions/masterclass-qa-manual/qa_s12/fig11_index.png)
<span class="image-caption">**Fig. 11** — Căutarea fără index vs. cu index:</span>

- **Fără index (*full table scan*):** SGBD-ul citește toate rândurile, unul câte unul. La un milion de rânduri înseamnă un milion de citiri.
- **Cu index (arbore B+):** SGBD-ul coboară într-un arbore sortat, iar la un milion de rânduri ajunge la rezultat în câțiva pași.
- **Costul:** Fiecare index ocupă spațiu și încetinește puțin `INSERT`, `UPDATE` și `DELETE`, pentru că trebuie actualizat și el.
- **Pentru tester:** Indecșii nu schimbă **rezultatul** unei interogări, doar **viteza**. Un raport care durează 40 de secunde pe un volum mare de date poate fi un defect de performanță cauzat de un index lipsă.

> 💡 **Știai că?** Indexul unei baze de date funcționează exact ca indexul de la sfârșitul unei cărți tehnice: în loc să citești toate cele 600 de pagini ca să găsești cuvântul „normalizare”, te uiți în index și afli că apare la paginile 112 și 340. Catalogul cu fișe din Sesiunea 11 era, de fapt, un index fizic.

::: warning 🕵️ Ochiul de Tester: „Lista de verificare pentru o migrație”
Când un *release* conține modificări de schemă, adaugă în planul de testare (Sesiunea 2) verificările următoare:

1. Migrația rulează fără erori pe o **copie a datelor de producție** (nu doar pe o bază goală).
2. Numărul de rânduri din fiecare tabel afectat este **același** înainte și după migrație.
3. Valorile din coloanele modificate nu au fost **trunchiate** (compară lungimea maximă înainte și după).
4. Constrângerile noi sunt **active** (încearcă să le încalci intenționat).
5. Aplicația funcționează atât cu datele vechi, cât și cu datele noi (de exemplu, angajații creați înainte de introducerea unei coloane noi).
6. Există un **plan de revenire** (*rollback plan*) testat: scriptul care readuce schema la versiunea anterioară.
:::

---


<InteractiveChallenge id="qa-s12-2" />

## Capitolul 6: DROP, TRUNCATE și DELETE – trei feluri de a „șterge” 🧨

::: info 🧠 Perspectivă
În limbajul de zi cu zi, „a șterge” înseamnă un singur lucru. În SQL există trei operații diferite, cu efecte complet diferite. Confuzia dintre ele a produs unele dintre cele mai dramatice incidente din istoria IT. Un tester care lucrează cu baze de date, chiar și doar în medii de test, trebuie să le deosebească fără ezitare.
:::

![Fig. 12 — DROP vs. TRUNCATE vs. DELETE](/images/sessions/masterclass-qa-manual/qa_s12/fig12_drop_truncate_delete.png)
<span class="image-caption">**Fig. 12** — DROP vs. TRUNCATE vs. DELETE:</span>

- **`DELETE` (DML):** Scoate rânduri, toate sau doar cele care respectă un `WHERE`. Structura rămâne. Poate fi anulat cu `ROLLBACK` într-o tranzacție.
- **`TRUNCATE` (DDL):** Golește complet tabelul, foarte rapid, și resetează contorul `AUTO_INCREMENT`. Structura rămâne. În MySQL nu poate fi anulat.
- **`DROP` (DDL):** Șterge tabelul cu totul: structură, date, indecși, constrângeri. Nu poate fi anulat.
- **Analogia:** `DELETE` scoate câteva scaune din casă, `TRUNCATE` scoate toată mobila, iar `DROP` demolează casa.

| Criteriu | `DELETE` | `TRUNCATE` | `DROP` |
|---|---|---|---|
| Familia SQL | DML | DDL | DDL |
| Ce elimină | Rânduri (toate sau filtrate cu `WHERE`) | Toate rândurile | Tabelul întreg |
| Structura rămâne? | Da | Da | Nu |
| Acceptă `WHERE`? | Da | Nu | Nu |
| Poate fi anulat (MySQL)? | Da, în tranzacție | Nu (commit implicit) | Nu (commit implicit) |
| Resetează `AUTO_INCREMENT`? | Nu | Da | Nu se aplică |
| Viteza pe tabele mari | Lentă (rând cu rând) | Foarte rapidă | Foarte rapidă |
| Respectă cheile străine? | Da (CASCADE, RESTRICT…) | Refuză dacă tabelul e referit de un FK | Refuză dacă tabelul e referit de un FK |
| Declanșează triggerele `DELETE`? | Da | Nu | Nu |

Comenzile, cu formele lor sigure:

```sql
-- DELETE: doar rândurile de test, cu WHERE (detaliem în Sesiunea 13)
DELETE FROM employees WHERE email LIKE '%@test.qualiadept.eu';

-- TRUNCATE: golește complet tabelul de cereri de concediu din qa_lab
TRUNCATE TABLE leave_requests;

-- DROP: șterge tabelul, doar dacă există (evită eroarea dacă nu există)
DROP TABLE IF EXISTS money_test;

-- DROP DATABASE: șterge TOATĂ baza de date. Folosește-l doar în laborator!
DROP DATABASE IF EXISTS qa_lab;
```

Un detaliu care surprinde mulți începători: în MySQL, `TRUNCATE TABLE departments` **eșuează** dacă alt tabel (`employees`) are o cheie străină către `departments`, **chiar dacă** tabelul copil este gol. Eroarea este `1701 Cannot truncate a table referenced in a foreign key constraint`. Scripturile de resetare a mediilor de test ocolesc uneori această regulă cu `SET FOREIGN_KEY_CHECKS = 0;`, o practică acceptabilă doar în laborator, niciodată în producție.

::: tip 💡 Analogia QualiAdept: „Trei feluri de a face curat în casă”
`DELETE ... WHERE` înseamnă să scoți din casă **scaunele stricate**: alegi exact ce pleacă, iar dacă te răzgândești înainte să ajungă la groapa de gunoi (înainte de `COMMIT`), le poți aduce înapoi. `TRUNCATE` înseamnă să chemi o firmă de mutări care scoate **toată mobila** într-o oră: rapid, eficient, dar camionul a plecat deja și nu se mai întoarce. `DROP` înseamnă **buldozerul**: nu mai există nici mobila, nici pereții, nici adresa. Iar `DROP DATABASE` dărâmă tot cartierul.
:::

---

::: warning 🕵️ Ochiul de Tester: „Scriptul de resetare a mediului de test”
Multe echipe au un script care readuce baza de date de test într-o stare cunoscută înaintea fiecărei rulări de regresie (de exemplu, din pipeline-ul CI/CD discutat în Sesiunea 10). Când revizuiești un astfel de script, verifică trei lucruri: (1) că se conectează **explicit** la baza de test (o linie `USE qualiadept_hr_test;` la început, nu „baza curentă”), (2) că folosește `IF EXISTS` pentru a nu eșua la prima rulare și (3) că reactivează verificările de chei străine la final (`SET FOREIGN_KEY_CHECKS = 1;`). Un script de resetare rulat din greșeală pe baza de producție este unul dintre cele mai scumpe accidente posibile.
:::

---

![Foto 2 — Sală de servere](/images/sessions/masterclass-qa-manual/photos/qa_s12_server_room.jpg)
<span class="image-caption">**Foto 2** — O sală de servere: aici rulează bazele de date de producție. O comandă `DROP` sau `TRUNCATE` trimisă din greșeală către unul dintre aceste servere afectează imediat toți utilizatorii aplicației. Sursa: Esquilo, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: info 🧪 Exercițiu de reflexie
Ai nevoie să golești tabelul `leave_requests` din mediul de test, dar vrei ca următoarea cerere inserată să primească din nou `leave_id = 1`. Ce comandă folosești și de ce? Ce s-ar întâmpla dacă ai folosi `DELETE FROM leave_requests;` în schimb? Verifică-ți răspunsul în laborator, cu `SELECT MAX(leave_id)` și o inserare nouă.
:::

---

## Capitolul 7: Laboratorul complet și recapitularea 🧪

::: info 🧠 Perspectivă
Am parcurs fiecare comandă DDL separat. Acum le punem cap la cap într-un laborator complet, care reconstruiește de la zero o variantă a bazei qualiadept_hr și o verifică automat. Este exact tipul de script pe care îl vei întâlni, citi și testa în proiectele reale.
:::

### 7.1 Scriptul complet de laborator

```sql
-- ============================================
-- Laborator S12: reconstruim structura, pas cu pas
-- ============================================
DROP DATABASE IF EXISTS qa_lab;
CREATE DATABASE qa_lab CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE qa_lab;

-- 1) Tabelele părinte
CREATE TABLE departments (
    dept_id    INT          NOT NULL AUTO_INCREMENT,
    name       VARCHAR(60)  NOT NULL,
    location   VARCHAR(60)  NOT NULL DEFAULT 'București',
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_departments PRIMARY KEY (dept_id),
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE = InnoDB;

CREATE TABLE projects (
    project_id INT           NOT NULL AUTO_INCREMENT,
    name       VARCHAR(80)   NOT NULL,
    client     VARCHAR(80)   NOT NULL,
    start_date DATE          NOT NULL,
    end_date   DATE          NULL,
    budget     DECIMAL(12,2) NOT NULL DEFAULT 0,
    CONSTRAINT pk_projects PRIMARY KEY (project_id),
    CONSTRAINT uq_projects_name UNIQUE (name),
    CONSTRAINT chk_projects_dates  CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_projects_budget CHECK (budget >= 0)
) ENGINE = InnoDB;

-- 2) employees (vezi Capitolul 4.1 pentru definiția completă)
-- 3) Tabelul de legătură N:N
CREATE TABLE employee_projects (
    emp_id         INT         NOT NULL,
    project_id     INT         NOT NULL,
    role           VARCHAR(40) NOT NULL,
    allocation_pct TINYINT     NOT NULL DEFAULT 100,
    assigned_on    DATE        NOT NULL,
    CONSTRAINT pk_employee_projects PRIMARY KEY (emp_id, project_id),
    CONSTRAINT chk_ep_allocation CHECK (allocation_pct BETWEEN 1 AND 100),
    CONSTRAINT fk_ep_emp     FOREIGN KEY (emp_id)     REFERENCES employees (emp_id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_project FOREIGN KEY (project_id) REFERENCES projects (project_id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 4) Verificarea automată a structurii
SELECT table_name, COUNT(*) AS nr_coloane
FROM information_schema.columns
WHERE table_schema = 'qa_lab'
GROUP BY table_name
ORDER BY table_name;

SELECT table_name, constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'qa_lab'
ORDER BY table_name, constraint_type;
```

### 7.2 Diferențe față de PostgreSQL

Dacă proiectul tău folosește PostgreSQL, majoritatea comenzilor de azi funcționează identic. Diferențele principale sunt:

| Aspect | MySQL 8 | PostgreSQL |
|---|---|---|
| ID generat automat | `INT AUTO_INCREMENT` | `INT GENERATED ALWAYS AS IDENTITY` (sau `SERIAL`) |
| Liste fixe | `ENUM('A','B')` în coloană | `CREATE TYPE ... AS ENUM` sau `VARCHAR` + `CHECK` |
| Întreg mic | `TINYINT` | `SMALLINT` (nu există `TINYINT`) |
| Dată și oră | `DATETIME` | `TIMESTAMP` (`TIMESTAMPTZ` cu fus orar) |
| Motor de stocare | `ENGINE = InnoDB` | Nu există această opțiune |
| DDL în tranzacții | Commit implicit, nu poate fi anulat | Majoritatea DDL pot fi anulate cu `ROLLBACK` |
| Redenumire coloană | `ALTER TABLE t RENAME COLUMN a TO b` | Identic |
| Inspectare structură | `DESCRIBE t`, `SHOW CREATE TABLE t` | `\d t` în psql, sau `information_schema` |

### 7.3 Recapitulare

| Comandă / concept | Ce reții | Ce testezi |
|---|---|---|
| `CREATE DATABASE` | Setul de caractere `utf8mb4` și collation-ul | Diacritice, emoji, căutări case/accent-insensitive |
| `CREATE TABLE` | Coloane + tipuri + constrângeri cu nume | Structura față de specificație (`DESCRIBE`) |
| Tipuri numerice | `INT`, `DECIMAL` pentru bani, intervale fixe | Valorile-limită, rotunjirile |
| Tipuri text | `VARCHAR(n)`: `n` caractere | Lungimea maximă, trunchierea |
| Tipuri dată | `DATE`, `DATETIME`, `TIMESTAMP` (2038!) | Fusuri orare, ani bisecți, date viitoare |
| Constrângeri | `NOT NULL`, `UNIQUE`, `CHECK`, `FK` | Încălcări intenționate, mesajele din UI/API |
| `ALTER TABLE` | Renovare pe date existente | Migrații pe copii realiste ale datelor |
| Indecși | Viteză, nu rezultat | Performanța rapoartelor pe volume mari |
| `DROP` / `TRUNCATE` / `DELETE` | Demolare / golire / eliminare selectivă | Scripturile de resetare, mediul corect |

**🎯 Misiunea practică a Sesiunii 12:**

1. Rulează scriptul de laborator din 7.1, completat cu tabelul `employees` din 4.1 și cu tabelul `leave_requests` (scris de tine, după `SAMPLE_DB.sql`).
2. Rulează cele șase comenzi care încalcă constrângeri din 4.3 și completează un tabel cu codul de eroare primit pentru fiecare.
3. Adaugă în `employees` o coloană `linkedin_url VARCHAR(200) NULL`, apoi încearcă să o faci `NOT NULL`. Explică ce se întâmplă și de ce.
4. Pentru formularul „Add Employee” din OrangeHRM, scrie **opt cazuri de test** derivate direct din structura tabelului `employees` (lungimi, tipuri, unicitate, valori implicite).

---

## Capitolul Bonus: Când structura nu a ținut pasul cu realitatea 📜

::: info 🧠 Perspectivă
Toate cele trei povești de mai jos au același vinovat: o decizie DDL care părea rezonabilă în ziua în care a fost luată. Un câmp „suficient de mare”, un număr „suficient de lung”, un set de caractere „suficient de complet”. Realitatea a demonstrat, de fiecare dată, că „suficient” are o dată de expirare.
:::

### B.1 „Twitpocalypse”: când ID-urile au depășit 2.147.483.647 (2009)

În 2009, Twitter creștea exploziv. Fiecare tweet primea un ID numeric unic, iar ID-urile se apropiau de **2.147.483.647**, valoarea maximă a unui întreg cu semn pe 32 de biți (`INT` în MySQL). Problema nu era neapărat la Twitter, ci în **aplicațiile externe** care foloseau API-ul Twitter și stocau ID-urile în variabile sau coloane de tip `INT`. Când ID-ul ar fi depășit limita, aceste aplicații ar fi „văzut” numere negative sau ar fi încetat să funcționeze.

Comunitatea a botezat momentul „Twitpocalypse”. Twitter a anunțat din timp problema, iar în iunie 2009 a forțat chiar depășirea pragului mai devreme decât ar fi venit natural, ca dezvoltatorii să o descopere într-un moment controlat. Mai multe aplicații populare au afișat erori sau tweet-uri lipsă până au fost actualizate pentru a folosi întregi pe 64 de biți (`BIGINT`).

**Lecția pentru QA:** fiecare coloană numerică are o limită superioară, iar o limită care pare imposibil de atins azi poate fi atinsă peste un an. În planul de testare, include întrebarea: „Cât de repede crește acest contor și când atinge limita tipului de date?”. Pentru testele cu valori-limită, inserează intenționat rânduri cu ID-uri apropiate de maxim (`2147483646`, `2147483647`) și verifică ce se întâmplă la următoarea inserare.

![Foto 3 — Unitate de disc IBM 2311](/images/sessions/masterclass-qa-manual/photos/qa_s12_ibm2311.jpg)
<span class="image-caption">**Foto 3** — Unitatea de disc IBM 2311 (1964), cu o capacitate de aproximativ 7 MB. Pe vremea ei, fiecare octet economisit în definiția unui câmp conta. Multe limite de tip „câmpul are maximum N caractere” au rămas de atunci în sisteme. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY-SA 3.0</span>

### B.2 Numele care nu încăpea pe permisul de conducere (Hawaii, 2013)

O locuitoare din Hawaii, Janice „Lokelani” Keihanaikukauakahihulihe'ekahaunaele, avea un nume de familie de **36 de caractere** (inclusiv semnul ʻokina, specific limbii hawaiene). Sistemul care emitea permisele de conducere și actele de identitate ale statului accepta însă maximum **35 de caractere**. Pe documentul ei, numele apărea trunchiat, cu ultima literă tăiată. Situația i-a creat probleme reale, de exemplu la controalele polițiștilor, care o întrebau de ce numele de pe act nu corespunde.

După ce povestea a apărut în presa locală, în 2013, autoritățile din Hawaii au promis actualizarea sistemului, iar ulterior limita a fost mărită, astfel încât numele să poată fi tipărit complet.

**Lecția pentru QA:** lungimea unui câmp `VARCHAR(n)` este o **decizie de business**, nu doar una tehnică. Testează întotdeauna cu date reale „extreme”: nume lungi (hawaiene, portugheze, spaniole cu mai multe prenume), nume foarte scurte („Li”, „O”), nume cu apostrof (O'Brien), cratimă (Popescu-Tăriceanu) sau diacritice multiple. Iar dacă aplicația trunchiază în tăcere, ai găsit un bug mai grav decât o eroare vizibilă.

### B.3 MySQL „utf8” care nu era UTF-8 complet (2010–prezent)

Pentru mulți ani, setul de caractere numit `utf8` în MySQL a fost, de fapt, o variantă limitată, numită oficial astăzi **`utf8mb3`**: stochează maximum **3 octeți** pe caracter. Standardul UTF-8 real folosește până la **4 octeți**, necesari pentru emoji (😀), pentru unele ideograme chinezești rare și pentru multe simboluri matematice. Varianta completă, **`utf8mb4`**, a fost introdusă în MySQL 5.5.3 (2010) și a devenit implicită abia în MySQL 8.0 (2018).

Consecința: o mulțime de aplicații create în anii 2000–2010 cu `CHARACTER SET utf8` nu pot stoca emoji. În modul strict, o inserare cu emoji eșuează cu eroarea `1366 Incorrect string value`. În modul non-strict, textul este **trunchiat în tăcere** chiar în locul unde apare primul emoji: comentariul „Super curs 😀 recomand!” devine „Super curs ”.

**Lecția pentru QA:** în fiecare formular care acceptă text liber (nume, comentarii, descrieri, mesaje), include în setul de date de test: diacritice românești, caractere chirilice și grecești, ideograme și **cel puțin un emoji**. Apoi verifică **în baza de date**, nu doar în UI, că textul s-a salvat complet. Iar pentru o bază de date existentă, o simplă interogare pe `information_schema.columns` (coloana `character_set_name`) îți arată câte coloane folosesc încă vechiul `utf8mb3`.

![Foto 4 — Fondatorii MySQL](/images/sessions/masterclass-qa-manual/photos/qa_s12_mysql_founders.jpg)
<span class="image-caption">**Foto 4** — Michael „Monty” Widenius și David Axmark, doi dintre fondatorii MySQL AB, în 2003, perioada în care setul de caractere „utf8” (3 octeți) era încă implicit. Sursa: Werner Popken, Wikimedia Commons, licență CC BY-SA 2.5</span>

![Foto 5 — Michael „Monty” Widenius](/images/sessions/masterclass-qa-manual/photos/qa_s12_widenius.jpg)
<span class="image-caption">**Foto 5** — Michael „Monty” Widenius, co-fondatorul MySQL și creatorul MariaDB, la o conferință din 2019. MySQL își trage numele de la fiica lui, My, iar MariaDB de la a doua fiică, Maria. Sursa: SofiaEk, Wikimedia Commons, licență CC BY-SA 4.0</span>

![Foto 6 — Michael Stonebraker](/images/sessions/masterclass-qa-manual/photos/qa_s12_stonebraker.jpg)
<span class="image-caption">**Foto 6** — Michael Stonebraker, creatorul sistemelor Ingres și Postgres (strămoșul PostgreSQL), laureat al Premiului Turing în 2014. Sursa: Dcoetzee, Wikimedia Commons, licență CC0</span>

::: info 🧪 Exercițiu de reflexie
Alcătuiește un set de 10 valori de test „incomode” pentru câmpul „Last Name” al unui formular de înregistrare, gândindu-te la cele trei povești de mai sus. Pentru fiecare valoare, notează ce ar trebui să se întâmple în UI și ce ar trebui să găsești în baza de date.
:::


<InteractiveChallenge id="qa-s12-3" />
