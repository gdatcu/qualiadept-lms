# Sesiunea 14: Practică DQL – Interogarea Datelor cu SELECT

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-14.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Descarcă baza de date SQL (SAMPLE_DB.sql)</a>
</div>

Bine ai venit la ultima sesiune practică a Modulului 4! În Sesiunea 11 am învățat teoria bazelor de date relaționale, în Sesiunea 12 am construit structura cu DDL, iar în Sesiunea 13 am populat-o și am modificat-o cu DML. Acum ajungem la cea mai folosită comandă din viața unui tester: **SELECT**. Dacă DDL este „arhitectura casei” și DML este „mutatul mobilei”, DQL (Data Query Language) este momentul în care intri în casă cu lanterna și verifici dacă totul este exact acolo unde trebuie să fie.

În această sesiune nu învățăm SQL ca programatori, ci ca **detectivi ai datelor**. Fiecare interogare pe care o scriem răspunde la o întrebare de test: „Ce a salvat de fapt aplicația?”, „Există înregistrări orfane?”, „Se potrivește totalul din dashboard cu realitatea din tabele?”. Vom lucra pe baza de date de exercițiu **qualiadept_hr**, inspirată din OrangeHRM, pe care ai creat-o în sesiunile anterioare. Toate rezultatele din acest material au fost verificate pe datele din scriptul de laborator, deci poți compara rând cu rând ce obții tu.

---

## Capitolul 1: DQL și mentalitatea de „detectiv al datelor” 🔎

::: info 🧠 Perspectivă
În Sesiunea 1 am spus că testerul este un detectiv, iar dezvoltatorul un arhitect. Până acum, detectivul nostru a interogat martorii vizibili: interfața grafică (Sesiunea 7) și API-ul (Sesiunile 8–10). Dar martorul care nu minte niciodată este baza de date. Interfața poate afișa „Salvat cu succes!” chiar dacă rândul nu a ajuns în tabel, iar API-ul poate răspunde `201 Created` cu un câmp lipsă. SELECT-ul este interogatoriul final: îi cerem bazei de date să ne arate dovezile.
:::

### 1.1 Ce este DQL și unde se încadrează

SQL (Structured Query Language) este împărțit, didactic, în mai multe sublimbaje. În Sesiunea 11 le-am văzut pe toate pe o singură hartă: **DDL** (CREATE, ALTER, DROP, TRUNCATE) definește structura, **DML** (INSERT, UPDATE, DELETE) modifică datele, **DCL** (GRANT, REVOKE) gestionează drepturile, iar **TCL** (COMMIT, ROLLBACK) controlează tranzacțiile. **DQL** are o singură comandă vedetă, **SELECT**, dar această comandă este atât de bogată încât poate umple, singură, un curs întreg.

O particularitate importantă pentru tester: **SELECT nu modifică nimic**. Este o operație de citire. Din acest motiv, în majoritatea companiilor, testerii primesc un utilizator de bază de date cu drept doar de citire (*read-only*), exact pentru a putea investiga fără riscul de a strica datele altora. Unele manuale includ SELECT în DML (standardul SQL îl tratează ca parte a manipulării datelor), altele îl separă ca DQL. Ambele clasificări le vei întâlni la interviuri, iar răspunsul matur este să le cunoști pe amândouă.

### 1.2 De ce are nevoie un tester manual de SELECT?

Să ne imaginăm un scenariu tipic din OrangeHRM. Un utilizator HR adaugă un angajat nou, îi completează departamentul și salariul, apoi apasă **Save**. Pe ecran apare un mesaj verde. Testul „black-box” clasic se oprește aici. Un tester care știe SQL merge mai departe și verifică trei straturi:

1. **Stratul de prezentare (UI):** mesajul de succes apare, angajatul este vizibil în listă.
2. **Stratul de comunicare (API):** request-ul `POST` a trimis corect câmpurile, răspunsul conține ID-ul nou.
3. **Stratul de date (DB):** în tabelul `employees` există exact un rând nou, cu valorile corecte, cu departamentul corect și fără duplicate.

![Fig. 1 — Cele trei straturi pe care le verifică un tester complet](/images/sessions/masterclass-qa-manual/qa_s14/fig01_layers.png)
<span class="image-caption">**Fig. 1** — Cele trei straturi pe care le verifică un tester complet:</span>

- **UI:** ce vede utilizatorul. Poate fi „cosmetizat”, de exemplu un mesaj de succes afișat înainte ca salvarea să fie confirmată.
- **API:** contractul dintre front-end și back-end. Îl verificăm cu Postman și Newman.
- **Baza de date:** sursa de adevăr. Doar aici putem vedea efectele secundare: rânduri duplicate, valori NULL neașteptate, date salvate în alt fus orar, înregistrări orfane.
- **Săgeata de verificare:** testerul pornește de la acțiunea din UI și coboară până la date, comparând la fiecare nivel ce s-a promis cu ce s-a livrat.

Există trei tipuri de defecte pe care doar SELECT-ul le poate găsi rapid:

- **Defecte „invizibile”:** datele sunt salvate greșit, dar interfața le afișează corect pentru că le formatează din nou (de exemplu, un telefon salvat cu spații, dar afișat fără).
- **Defecte de integritate:** rânduri orfane, duplicate, relații rupte. Interfața nu le arată pentru că nu are un ecran dedicat lor.
- **Defecte de agregare:** totalurile din rapoarte și dashboard-uri nu se potrivesc cu suma reală a rândurilor.

::: tip 💡 Analogia QualiAdept: „Arhiva de la subsol”
Imaginează-ți o primărie mare. La ghișeu (UI), funcționara îți spune zâmbind: „Cererea dumneavoastră a fost înregistrată!”. La telefon (API), colegul ei îți confirmă numărul de înregistrare. Dar adevărul este jos, la subsol, în arhivă: acolo se află dosarul fizic. Un detectiv experimentat nu se mulțumește cu zâmbetul de la ghișeu și coboară în arhivă cu o listă precisă de întrebări. SELECT este exact acea listă: „Arată-mi dosarul cu numărul X”, „Arată-mi toate dosarele depuse azi”, „Câte dosare nu au semnătura șefului?”. Arhivarul (motorul bazei de date) nu îți răspunde la întrebări vagi; trebuie să fii precis. Cu cât întrebarea este mai bine formulată, cu atât răspunsul este mai util.
:::

### 1.3 Pregătirea laboratorului

Pentru această sesiune ai nevoie de baza de date **qualiadept_hr**, creată cu scriptul de laborator din Sesiunea 12 (fișierul `SAMPLE_DB.sql`). Dacă ai modificat datele în exercițiile de DML din Sesiunea 13, rulează scriptul din nou: el începe cu `DROP DATABASE IF EXISTS`, deci reconstruiește totul de la zero. Rezultatele din acest material presupun datele originale.

Ca instrument, poți folosi **MySQL Workbench**, **DBeaver** (gratuit, funcționează cu aproape orice bază de date) sau clientul din linia de comandă `mysql`. Pentru o verificare rapidă că totul este în regulă, rulează:

```sql
USE qualiadept_hr;

SELECT 'departments' AS tabel, COUNT(*) AS randuri FROM departments
UNION ALL SELECT 'employees',         COUNT(*) FROM employees
UNION ALL SELECT 'employee_details',  COUNT(*) FROM employee_details
UNION ALL SELECT 'projects',          COUNT(*) FROM projects
UNION ALL SELECT 'employee_projects', COUNT(*) FROM employee_projects
UNION ALL SELECT 'leave_requests',    COUNT(*) FROM leave_requests;
```

Rezultatul corect este: 5 departamente, 15 angajați, 14 rânduri de detalii, 4 proiecte, 17 alocări pe proiecte și 12 cereri de concediu. Dacă vezi alte cifre, nu treci mai departe: în testare, **un mediu de test necontrolat produce concluzii false**.

![Fig. 2 — Schema bazei de date qualiadept_hr](/images/sessions/masterclass-qa-manual/qa_s14/fig02_schema.png)
<span class="image-caption">**Fig. 2** — Schema bazei de date qualiadept_hr:</span>

- **departments → employees (1:N):** un departament are mai mulți angajați; coloana `employees.dept_id` este cheia străină.
- **employees → employees (1:N recursiv):** coloana `manager_id` arată spre alt angajat din același tabel. Vom folosi această relație pentru SELF JOIN.
- **employees — employee_details (1:1):** datele personale sensibile sunt ținute separat.
- **employees >─< projects (N:N):** relația este rezolvată prin tabelul de legătură `employee_projects`.
- **employees → leave_requests (1:N):** cererile de concediu, cu aprobatorul în coloana `approved_by`.
- **Cazuri-limită intenționate:** departamentul *Research* nu are angajați, angajatul *Radu Stan* nu are departament, proiectul *Legacy Migration* nu are membri, iar angajata *Simona Pavel* nu are rând în `employee_details`. Aceste „găuri” sunt puse acolo special, ca să vedem diferența dintre tipurile de JOIN.

::: warning 🕵️ Ochiul de Tester: verificarea unui angajat nou
Ai testat în OrangeHRM formularul **PIM → Add Employee** și ai adăugat angajatul „Ion Test” cu emailul `ion.test@qualiadept.eu`. Interfața spune „Successfully Saved”. Verificarea în baza de date are trei întrebări:

```sql
-- 1. Rândul există și o singură dată?
SELECT COUNT(*) AS aparitii
FROM employees
WHERE email = 'ion.test@qualiadept.eu';          -- așteptat: 1

-- 2. Valorile sunt cele introduse în formular?
SELECT emp_id, first_name, last_name, hire_date, salary, dept_id, status
FROM employees
WHERE email = 'ion.test@qualiadept.eu';

-- 3. Rândurile dependente au fost create (de ex. detaliile personale)?
SELECT e.emp_id, d.national_id
FROM employees e
LEFT JOIN employee_details d ON d.emp_id = e.emp_id
WHERE e.email = 'ion.test@qualiadept.eu';        -- national_id NULL = defect?
```

Dacă prima interogare întoarce 2, ai găsit un defect de dublă salvare (de exemplu, butonul **Save** apăsat de două ori trimite două request-uri). Dacă a doua arată `status = 'TERMINATED'` pentru un angajat nou, valoarea implicită este greșită. Toate acestea trec neobservate dacă te uiți doar la ecran.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultima aplicație pe care ai testat-o (sau la un magazin online pe care îl folosești). Notează trei acțiuni din interfață și, pentru fiecare, ce rânduri te-ai aștepta să apară, să se modifice sau să dispară în baza de date. Care dintre aceste efecte nu sunt vizibile deloc în interfață?
:::

---

## Capitolul 2: Anatomia unei interogări SELECT 🧱

::: info 🧠 Perspectivă
În Sesiunea 8 am descompus un request HTTP în părțile sale: metodă, URL, headere, body. O interogare SELECT are și ea o anatomie fixă, cu „organe” care au fiecare un rol precis. Diferența este că, spre deosebire de request-ul HTTP, ordinea în care **scrii** clauzele nu este ordinea în care motorul le **execută**. Înțelegerea acestei diferențe este secretul prin care un tester citește o interogare greșită și vede imediat de ce întoarce rezultate ciudate.
:::

### 2.1 Forma generală

Iată forma completă a unei interogări SELECT, cu toate clauzele pe care le vom învăța în această sesiune:

```sql
SELECT   coloane, expresii, agregări        -- 5. ce afișez
FROM     tabel1                             -- 1. de unde citesc
JOIN     tabel2 ON condiție_de_legătură     -- 1. ce leg
WHERE    filtru_pe_rânduri                  -- 2. ce rânduri păstrez
GROUP BY coloane_de_grupare                 -- 3. cum grupez
HAVING   filtru_pe_grupuri                  -- 4. ce grupuri păstrez
ORDER BY coloane_de_sortare                 -- 6. în ce ordine
LIMIT    n OFFSET m;                        -- 7. câte rânduri
```

Singurele clauze obligatorii sunt `SELECT` și (aproape întotdeauna) `FROM`. Restul se adaugă după nevoie, dar **mereu în această ordine scrisă**. Dacă pui `WHERE` după `GROUP BY`, primești o eroare de sintaxă.

![Fig. 3 — Anatomia unei interogări SELECT](/images/sessions/masterclass-qa-manual/qa_s14/fig03_anatomy.png)
<span class="image-caption">**Fig. 3** — Anatomia unei interogări SELECT:</span>

- **Partea de proiecție (SELECT):** alege coloanele, adică „ce vrei să vezi”. Este echivalentul unei selecții pe verticală.
- **Partea de sursă (FROM / JOIN):** stabilește tabelele și felul în care se leagă.
- **Partea de filtrare (WHERE / HAVING):** elimină rânduri, respectiv grupuri. Este o selecție pe orizontală.
- **Partea de prezentare (ORDER BY / LIMIT):** ordonează și taie rezultatul final.

### 2.2 Primul SELECT: coloane, alias-uri și expresii

Cea mai simplă interogare cere toate coloanele unui tabel:

```sql
SELECT * FROM departments;
```

Steluța (`*`) este utilă pentru explorare, dar este un obicei prost în interogările pe care le salvezi sau le pui într-un bug report. Motivul: dacă cineva adaugă o coloană nouă în tabel, rezultatul tău se schimbă fără să fi schimbat tu nimic. Mai bine numești explicit coloanele:

```sql
SELECT first_name, last_name, salary
FROM employees;
```

Poți redenumi coloanele în rezultat cu **alias-uri** (`AS`) și poți calcula expresii direct în SELECT:

```sql
SELECT CONCAT(first_name, ' ', last_name)   AS angajat,
       salary                               AS salariu_lunar,
       salary * 12                          AS salariu_anual,
       ROUND(salary * 0.10, 2)              AS bonus_10_la_suta
FROM employees;
```

Alias-ul nu schimbă nimic în tabel. Este doar eticheta coloanei în rezultat, exact cum un raport poate afișa „Salariu lunar” pentru coloana `salary`.

#### DISTINCT: elimină dublurile din rezultat

```sql
SELECT DISTINCT location FROM departments;
```

Rezultatul are 4 rânduri (București, Cluj-Napoca, Iași, Timișoara), deși tabelul are 5 departamente, pentru că două departamente sunt în București. `DISTINCT` se aplică pe **combinația** tuturor coloanelor din SELECT: `SELECT DISTINCT location, name` ar întoarce din nou 5 rânduri, pentru că fiecare pereche este unică.

### 2.3 Ordinea logică de execuție

Aceasta este, probabil, cea mai importantă idee din toată sesiunea. Motorul bazei de date nu citește interogarea de sus în jos. El o procesează în această ordine logică:

1. **FROM / JOIN:** adună rândurile din tabele și le leagă.
2. **WHERE:** păstrează doar rândurile care respectă condiția.
3. **GROUP BY:** împarte rândurile rămase în grupuri.
4. **HAVING:** păstrează doar grupurile care respectă condiția.
5. **SELECT:** calculează coloanele și alias-urile afișate.
6. **ORDER BY:** sortează rezultatul.
7. **LIMIT / OFFSET:** taie rezultatul la numărul cerut de rânduri.

![Fig. 4 — Ordinea scrisă vs. ordinea logică de execuție](/images/sessions/masterclass-qa-manual/qa_s14/fig04_logical_order.png)
<span class="image-caption">**Fig. 4** — Ordinea scrisă vs. ordinea logică de execuție:</span>

- **Coloana din stânga:** ordinea în care scrii clauzele, impusă de sintaxă.
- **Coloana din dreapta:** ordinea în care motorul le evaluează (ordinea logică; optimizatorul poate schimba fizic pașii, dar rezultatul trebuie să fie același).
- **Consecința 1:** în `WHERE` nu poți folosi un alias definit în `SELECT`, pentru că, la momentul lui `WHERE`, alias-ul încă nu există.
- **Consecința 2:** în `WHERE` nu poți folosi funcții agregate (`COUNT`, `SUM`), pentru că grupurile încă nu au fost formate. Pentru asta există `HAVING`.
- **Consecința 3:** în `ORDER BY` poți folosi alias-uri, pentru că sortarea vine după `SELECT`.

Iată eroarea clasică pe care o vei vedea la colegii începători:

```sql
-- GREȘIT: alias-ul salariu_anual nu există încă în WHERE
SELECT first_name, salary * 12 AS salariu_anual
FROM employees
WHERE salariu_anual > 150000;

-- CORECT: repetă expresia (sau folosește o subinterogare / CTE)
SELECT first_name, salary * 12 AS salariu_anual
FROM employees
WHERE salary * 12 > 150000
ORDER BY salariu_anual DESC;     -- aici alias-ul este permis
```

> 💡 **Știai că?** Limbajul SQL a fost creat la IBM, la începutul anilor '70, de Donald D. Chamberlin și Raymond F. Boyce, pornind de la modelul relațional al lui Edgar F. Codd. Numele inițial era SEQUEL (Structured English Query Language), schimbat ulterior în SQL din cauza unei mărci înregistrate deja existente. De aceea mulți oameni pronunță și astăzi „sequel”.

![Foto 1 — Donald D. Chamberlin, care a creat la IBM, împreună cu Raymond F. Boyce, limbajul SEQUEL, devenit ulterior SQL.](/images/sessions/masterclass-qa-manual/photos/qa_s14_chamberlin.jpg)
<span class="image-caption">**Foto 1** — Donald D. Chamberlin, care a creat la IBM, împreună cu Raymond F. Boyce, limbajul SEQUEL, devenit ulterior SQL. Sursa: Dicklyon, Wikimedia Commons, licență CC BY-SA 4.0</span>

![Foto 2 — Centrul de cercetare IBM Almaden din San Jose, California. Laboratorul de cercetare IBM din San Jose, unde au fost dezvoltate System R și SQL, s-a mutat aici în 1986.](/images/sessions/masterclass-qa-manual/photos/qa_s14_almaden.jpg)
<span class="image-caption">**Foto 2** — Centrul de cercetare IBM Almaden din San Jose, California. Laboratorul de cercetare IBM din San Jose, unde au fost dezvoltate System R și SQL, s-a mutat aici în 1986. Sursa: Dicklyon, Wikimedia Commons, licență CC BY-SA 4.0</span>

### 2.4 Sortarea cu ORDER BY și paginarea cu LIMIT

`ORDER BY` sortează crescător (`ASC`, implicit) sau descrescător (`DESC`). Poți sorta după mai multe coloane; a doua coloană decide doar în caz de egalitate pe prima:

```sql
SELECT dept_id, last_name, first_name, salary
FROM employees
ORDER BY dept_id ASC, salary DESC;
```

**Atenție, tester!** Fără `ORDER BY`, ordinea rândurilor **nu este garantată**. Faptul că azi rândurile vin în ordinea ID-ului este o coincidență a implementării, nu o promisiune. Dacă un test automat compară rezultatul unei interogări fără `ORDER BY` cu o listă fixă, testul va deveni instabil (*flaky*) mai devreme sau mai târziu.

Unde ajung valorile `NULL` la sortare? În MySQL, `NULL` este considerat mai mic decât orice valoare, deci apare primul la `ASC` și ultimul la `DESC`. În PostgreSQL este invers implicit (apare ultimul la `ASC`), iar acolo poți controla explicit cu `NULLS FIRST` / `NULLS LAST`. Diferența aceasta este o sursă clasică de bug-uri la migrarea între motoare.

`LIMIT` taie rezultatul, iar `OFFSET` sare peste un număr de rânduri. Împreună implementează **paginarea**, exact mecanismul din spatele listelor cu „Pagina 1, 2, 3...” din OrangeHRM sau din parametrii `?page=2&limit=10` ai unui API:

```sql
-- pagina 2, câte 5 angajați pe pagină, ordonați după nume
SELECT emp_id, last_name, first_name
FROM employees
ORDER BY last_name, first_name
LIMIT 5 OFFSET 5;
```

::: warning 🕵️ Ochiul de Tester: paginarea care „pierde” un angajat
Lista de angajați din aplicație este sortată după nume, 5 pe pagină. Testerul observă că un angajat apare și pe pagina 2, și pe pagina 3, iar altul nu apare nicăieri. Cauza: sortarea doar după `last_name`, unde doi angajați au același nume de familie. Fără un criteriu de departajare unic (de exemplu `emp_id`), baza de date poate returna egalitățile într-o ordine diferită la fiecare request. Interogarea corectă adaugă cheia primară la final: `ORDER BY last_name, first_name, emp_id`. Defectul se reproduce rar și pare aleator, deci este exact tipul de bug pe care îl găsește doar un tester care știe SQL.
:::

### 2.5 Funcții utile în SELECT

Câteva funcții scalare (care lucrează pe fiecare rând în parte) apar constant în verificările QA:

| Funcție (MySQL) | Ce face | Exemplu de verificare |
|---|---|---|
| `CONCAT(a, b)` | lipește texte | numele complet afișat în UI |
| `UPPER()`, `LOWER()`, `TRIM()` | normalizează textul | emailuri salvate cu majuscule sau spații |
| `LENGTH()`, `CHAR_LENGTH()` | lungimea în octeți / caractere | câmpuri trunchiate, diacritice (Ș = 2 octeți) |
| `COALESCE(a, b)` | prima valoare care nu e NULL | afișarea „N/A” în loc de gol |
| `DATE_FORMAT(d, '%d.%m.%Y')` | formatează data | compararea cu formatul din UI |
| `TIMESTAMPDIFF(YEAR, d1, d2)` | diferența dintre date | vechimea, vârsta |
| `DATEDIFF(d2, d1)` | diferența în zile | durata unui concediu |
| `CASE WHEN ... THEN ... END` | logică condițională | clasificarea salariilor pe trepte |

Un exemplu care combină câteva dintre ele:

```sql
SELECT CONCAT(first_name, ' ', last_name)            AS angajat,
       COALESCE(phone, 'fără telefon')                AS telefon,
       TIMESTAMPDIFF(YEAR, hire_date, '2026-01-01')   AS vechime_ani,
       CASE
         WHEN salary >= 15000 THEN 'Senior'
         WHEN salary >= 10000 THEN 'Mid'
         ELSE 'Junior'
       END                                            AS treapta
FROM employees
ORDER BY vechime_ani DESC;
```

> 💡 **Știai că?** `LENGTH('Ștefan')` întoarce 7 în MySQL cu utf8mb4, pentru că litera „Ș” ocupă 2 octeți, în timp ce `CHAR_LENGTH('Ștefan')` întoarce 6. Dacă o coloană este limitată în octeți, un nume cu diacritice poate fi respins deși „pare” suficient de scurt. Este un test excelent de valori-limită pentru aplicațiile românești.

::: info 🧪 Exercițiu de reflexie
Scrie o interogare care afișează pentru fiecare angajat numele complet, salariul anual și treapta („Senior” / „Mid” / „Junior”), sortată descrescător după salariul anual. Apoi întreabă-te: dacă aplicația afișează treapta calculată în UI, iar regula de business se schimbă (de exemplu „Senior” de la 16.000), câte locuri din sistem ar trebui să se schimbe? Ce test ai scrie ca să prinzi o neconcordanță între UI și regulă?
:::

---


<InteractiveChallenge id="qa-s14-1" />

## Capitolul 3: Filtrarea rândurilor cu WHERE 🎯

::: info 🧠 Perspectivă
În Sesiunea 5 am învățat partiționarea în clase de echivalență (EP) și analiza valorilor-limită (BVA). Am desenat axe numerice, am marcat limite și ne-am întrebat ce se întâmplă exact pe „graniță”. Clauza WHERE este locul în care aceste concepte devin cod: fiecare condiție din WHERE definește o partiție, iar fiecare operator (`>`, `>=`, `BETWEEN`) are propriile limite. Un tester care înțelege WHERE poate citi interogarea din spatele unui filtru din UI și poate ghici imediat unde se ascunde defectul.
:::

### 3.1 Operatori de comparație și operatori logici

WHERE primește o condiție care, pentru fiecare rând, este evaluată la adevărat, fals sau necunoscut. Doar rândurile pentru care condiția este **adevărată** trec mai departe.

| Operator | Semnificație | Exemplu |
|---|---|---|
| `=` , `<>` (sau `!=`) | egal, diferit | `status = 'ACTIVE'` |
| `>` , `>=` , `<` , `<=` | comparații | `salary >= 10000` |
| `BETWEEN a AND b` | interval **închis** [a, b] | `salary BETWEEN 9000 AND 12000` |
| `IN (...)` | apartenența la o listă | `status IN ('ON_LEAVE','TERMINATED')` |
| `LIKE` | potrivire de tipar | `last_name LIKE '%escu'` |
| `IS NULL` , `IS NOT NULL` | testarea lipsei valorii | `phone IS NULL` |
| `AND` , `OR` , `NOT` | combinarea condițiilor | `dept_id = 2 AND salary > 8000` |

Primul exemplu: toți angajații din departamentul QA (dept_id = 2), de la cel mai bine plătit la cel mai puțin plătit.

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE dept_id = 2
ORDER BY salary DESC;
```

Rezultat: Elena Ionescu (16.000), Ana Marin (9.800), George Tudor (8.200), Diana Barbu (7.600), Simona Pavel (7.200), adică 5 rânduri.

### 3.2 BETWEEN, IN și LIKE

**BETWEEN** include ambele capete. Interogarea de mai jos întoarce 5 angajați, de la Vlad Munteanu (9.500) la Maria Constantin (11.800). Un angajat cu salariul exact 9.000 sau exact 12.000 ar fi fost inclus.

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE salary BETWEEN 9000 AND 12000
ORDER BY salary;
```

**IN** înlocuiește un șir de `OR`-uri și face interogarea mult mai lizibilă:

```sql
SELECT first_name, last_name, status
FROM employees
WHERE status IN ('ON_LEAVE', 'TERMINATED');   -- Vlad Munteanu, Bogdan Lungu
```

**LIKE** caută tipare de text, folosind două caractere speciale: `%` înseamnă „orice șir de caractere, inclusiv niciunul”, iar `_` înseamnă „exact un caracter”.

```sql
SELECT first_name, last_name
FROM employees
WHERE last_name LIKE '%escu'       -- se termină în „escu”
ORDER BY last_name;                -- Dumitrescu, Georgescu, Ionescu, Popescu

SELECT email FROM employees WHERE email LIKE '_n%';   -- a doua literă este „n”
```

> 💡 **Știai că?** În MySQL, comparațiile de text depind de *collation* (regula de comparare). Cu colația implicită `utf8mb4_0900_ai_ci` a bazei noastre, sufixul `_ci` înseamnă *case-insensitive*, iar `_ai` înseamnă *accent-insensitive*. Așadar `WHERE location = 'bucuresti'` găsește și „București”. În PostgreSQL, aceeași comparație este sensibilă la majuscule în mod implicit. Un filtru de căutare care „merge pe MySQL” poate pica după o migrare.

### 3.3 Precedența operatorilor: capcana AND/OR

`AND` are prioritate mai mare decât `OR`, la fel cum înmulțirea are prioritate față de adunare. Să presupunem că cerința de business este: *„Afișează angajații din Engineering sau QA care câștigă peste 12.000”*. Un dezvoltator grăbit scrie:

```sql
-- GREȘIT: AND se evaluează înaintea lui OR
SELECT first_name, last_name, salary
FROM employees
WHERE dept_id = 1 OR dept_id = 2 AND salary > 12000;
```

Motorul înțelege `dept_id = 1 OR (dept_id = 2 AND salary > 12000)` și întoarce **5 rânduri**: toți cei 4 angajați din Engineering, indiferent de salariu (inclusiv Vlad Munteanu cu 9.500 și Maria Constantin cu 11.800), plus Elena Ionescu din QA. Versiunea corectă folosește paranteze:

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE (dept_id = 1 OR dept_id = 2) AND salary > 12000;   -- 3 rânduri
```

Rezultatul corect are 3 rânduri: Andrei Popescu, Elena Ionescu și Cristian Stoica. Diferența de două rânduri este exact tipul de defect care trece de review dacă nimeni nu numără rezultatele.

![Fig. 5 — Precedența AND/OR: aceeași condiție, două interpretări](/images/sessions/masterclass-qa-manual/qa_s14/fig05_precedence.png)
<span class="image-caption">**Fig. 5** — Precedența AND/OR: aceeași condiție, două interpretări:</span>

- **Stânga:** fără paranteze, `AND` „lipește” doar ultimele două condiții. Toți angajații din Engineering trec, oricât ar câștiga.
- **Dreapta:** cu paranteze, filtrul de salariu se aplică ambelor departamente.
- **Lecția pentru tester:** când citești o cerință cu „și” și „sau” în aceeași frază, cere clarificare scrisă. Ambiguitatea limbajului natural devine, foarte des, un bug de precedență în cod.

::: warning 🕵️ Ochiul de Tester: filtrul combinat din OrangeHRM
În modulul **PIM → Employee List**, aplicația permite filtrarea după *Employment Status* și *Sub Unit*. Un test bun combină filtrele și numără rezultatele în UI, apoi rulează interogarea echivalentă în DB. Dacă UI-ul afișează 5 rânduri, iar interogarea corectă cu paranteze întoarce 3, ai un bug de precedență în back-end. În bug report, include **ambele** interogări: pe cea corectă (rezultatul așteptat) și, dacă o poți obține din log-uri, pe cea generată de aplicație (rezultatul actual).
:::

### 3.4 NULL: valoarea care nu este o valoare

`NULL` înseamnă „necunoscut” sau „lipsă”. Nu este zero, nu este un șir gol și, cel mai important, **nu este egal cu nimic, nici măcar cu el însuși**. Din acest motiv, SQL folosește o **logică cu trei valori**: o condiție poate fi `TRUE`, `FALSE` sau `UNKNOWN`. Iar WHERE păstrează doar rândurile cu `TRUE`.

```sql
-- GREȘIT: nu întoarce niciodată nimic
SELECT * FROM employees WHERE phone = NULL;

-- CORECT
SELECT emp_id, first_name, last_name FROM employees WHERE phone IS NULL;   -- Vlad Munteanu
```

Acum capcana subtilă. Câți angajați au alt număr de telefon decât `0722000001` (al lui Andrei Popescu)? Intuitiv: 15 − 1 = 14. Realitatea:

```sql
SELECT COUNT(*) FROM employees WHERE phone <> '0722000001';    -- 13, nu 14!
```

Vlad Munteanu are `phone = NULL`, iar comparația `NULL <> '0722000001'` dă `UNKNOWN`, nu `TRUE`. Rândul lui dispare din rezultat. Dacă vrei să-l incluzi, trebuie să o spui explicit:

```sql
SELECT COUNT(*) FROM employees
WHERE phone <> '0722000001' OR phone IS NULL;                  -- 14
```

![Fig. 6 — Logica cu trei valori în SQL](/images/sessions/masterclass-qa-manual/qa_s14/fig06_null_logic.png)
<span class="image-caption">**Fig. 6** — Logica cu trei valori în SQL:</span>

- **Tabelul AND:** `FALSE AND UNKNOWN` dă `FALSE` (un singur fals ajunge), dar `TRUE AND UNKNOWN` dă `UNKNOWN`.
- **Tabelul OR:** `TRUE OR UNKNOWN` dă `TRUE` (un singur adevăr ajunge), dar `FALSE OR UNKNOWN` dă `UNKNOWN`.
- **NOT UNKNOWN** rămâne `UNKNOWN`: negarea nu „repară” necunoscutul.
- **Regula de aur:** orice comparație cu `NULL` (`=`, `<>`, `>`, `<`) dă `UNKNOWN`. Pentru `NULL` folosește doar `IS NULL` / `IS NOT NULL` sau funcția `COALESCE`.

> 💡 **Știai că?** Același efect apare și la `NOT IN`. Dacă lista din `NOT IN (...)` conține un singur `NULL`, interogarea întoarce zero rânduri, oricât de multe date ar fi în tabel. Este unul dintre cele mai cunoscute „bug-uri fantomă” în rapoartele SQL. Varianta sigură este `NOT EXISTS`, pe care o vom vedea în Capitolul 6.

### 3.5 WHERE și valorile-limită: EP + BVA aplicate în SQL

Să presupunem că regula de business din aplicația de HR spune: *„Un angajat este eligibil pentru programul de mentorat dacă are o vechime de cel puțin 2 ani și cel mult 5 ani (inclusiv)”*. Interogarea din back-end ar putea fi:

```sql
SELECT emp_id, first_name, last_name, hire_date
FROM employees
WHERE TIMESTAMPDIFF(YEAR, hire_date, CURDATE()) BETWEEN 2 AND 5;
```

Ca testeri, aplicăm imediat BVA din Sesiunea 5: limitele sunt 2 și 5, deci testăm angajați cu vechime de exact 1 an și 364 de zile, 2 ani, 5 ani și 5 ani și o zi. Ne punem și întrebări pe care doar SQL-ul le ridică:

- `TIMESTAMPDIFF(YEAR, ...)` numără **ani întregi împliniți**. Un angajat cu 5 ani și 11 luni are tot „5”, deci este inclus. Asta voia business-ul?
- Ce se întâmplă cu un angajat angajat pe 29 februarie?
- Interogarea folosește `CURDATE()`, deci rezultatul depinde de ziua în care rulezi testul. Pentru teste reproductibile, folosește o dată fixă (`'2026-01-01'`) sau date de test generate relativ la ziua curentă.

![Fig. 7 — Valorile-limită ale unui filtru WHERE cu BETWEEN](/images/sessions/masterclass-qa-manual/qa_s14/fig07_where_bva.png)
<span class="image-caption">**Fig. 7** — Valorile-limită ale unui filtru WHERE cu BETWEEN:</span>

- **Partiția validă:** vechime de la 2 la 5 ani, cu ambele capete incluse, pentru că `BETWEEN` este interval închis.
- **Partițiile invalide:** sub 2 ani și peste 5 ani.
- **Punctele BVA:** 1, 2, 5 și 6 ani (BVA cu două valori), plus 3 și 4 pentru BVA cu trei valori.
- **Capcana „> vs >=”:** dacă dezvoltatorul scrie `> 2 AND < 5` în loc de `BETWEEN 2 AND 5`, angajații cu exact 2 și exact 5 ani dispar. Este cel mai frecvent defect de limită în SQL.

::: info 🧪 Exercițiu de reflexie
Scrie interogarea care găsește angajații activi angajați în 2021 (inclusiv 1 ianuarie și 31 decembrie). Ai două variante: `YEAR(hire_date) = 2021` și `hire_date >= '2021-01-01' AND hire_date < '2022-01-01'`. Ambele întorc aceleași rânduri (Cristian Stoica, Maria Constantin, Bogdan Lungu, dacă nu filtrezi după status). Care variantă este mai sigură dacă `hire_date` ar fi de tip `DATETIME`? Care poate folosi un index? Gândește-te și la varianta greșită `hire_date BETWEEN '2021-01-01' AND '2021-12-31'` pe o coloană `DATETIME`: ce se întâmplă cu un angajat înregistrat pe 31 decembrie la ora 14:00?
:::

---

## Capitolul 4: Agregare – COUNT, SUM, AVG, GROUP BY și HAVING 📊

::: info 🧠 Perspectivă
În Sesiunea 4 am construit dashboard-uri în Jira: câte bug-uri sunt deschise, câte au prioritate mare, câte sunt per componentă. Fiecare widget dintr-un dashboard este, în spate, o interogare de agregare. Când managerul te întreabă „Câți angajați activi avem pe fiecare departament?”, răspunsul nu este o listă de rânduri, ci un **rezumat**. Funcțiile agregate și GROUP BY transformă mii de rânduri într-un tabel scurt de cifre. Pentru un tester, aceste cifre sunt cele care trebuie să se potrivească perfect cu rapoartele afișate în aplicație.
:::

### 4.1 Funcțiile agregate

Funcțiile agregate primesc **mai multe rânduri** și întorc **o singură valoare**:

| Funcție | Ce calculează | Cum tratează NULL |
|---|---|---|
| `COUNT(*)` | numărul de rânduri | numără toate rândurile |
| `COUNT(col)` | numărul de valori non-NULL | ignoră NULL |
| `COUNT(DISTINCT col)` | numărul de valori distincte | ignoră NULL |
| `SUM(col)` | suma | ignoră NULL |
| `AVG(col)` | media | ignoră NULL (și la numărător, și la numitor) |
| `MIN(col)` , `MAX(col)` | minimul, maximul | ignoră NULL |

Diferența dintre cele trei forme de COUNT se vede imediat pe datele noastre:

```sql
SELECT COUNT(*)                AS total_angajati,       -- 15
       COUNT(phone)            AS cu_telefon,           -- 14 (Vlad nu are)
       COUNT(dept_id)          AS cu_departament,       -- 14 (Radu nu are)
       COUNT(DISTINCT dept_id) AS departamente_folosite -- 4  (Research nu are pe nimeni)
FROM employees;
```

Această singură interogare spune deja o poveste de calitate a datelor: un angajat fără telefon, unul fără departament și un departament gol. Fără să fi văzut vreun rând individual, ai găsit trei potențiale probleme de investigat.

**Capcana mediei cu NULL.** `AVG` ignoră valorile NULL. Dacă o coloană `bonus` are valorile 1000, 2000 și NULL, `AVG(bonus)` dă 1500, nu 1000. Uneori asta este corect (bonusul nu este cunoscut), alteori este un defect (bonusul lipsă înseamnă de fapt 0). Pentru a trata lipsa ca zero, scrii `AVG(COALESCE(bonus, 0))`. Ca tester, întreabă mereu: *ce înseamnă NULL în acest câmp, din punctul de vedere al business-ului?*

### 4.2 GROUP BY: împărțirea în grupuri

`GROUP BY` împarte rândurile în „găleți” după valoarea uneia sau mai multor coloane, iar funcția agregată se calculează separat pentru fiecare găleată.

```sql
SELECT dept_id,
       COUNT(*)              AS angajati,
       ROUND(AVG(salary), 2) AS salariu_mediu,
       MIN(salary)           AS minim,
       MAX(salary)           AS maxim
FROM employees
GROUP BY dept_id
ORDER BY dept_id;
```

| dept_id | angajati | salariu_mediu | minim | maxim |
|---|---|---|---|---|
| NULL | 1 | 6900.00 | 6900.00 | 6900.00 |
| 1 | 4 | 13075.00 | 9500.00 | 18500.00 |
| 2 | 5 | 9760.00 | 7200.00 | 16000.00 |
| 3 | 2 | 11450.00 | 8900.00 | 14000.00 |
| 4 | 3 | 11866.67 | 9900.00 | 15500.00 |

Observă rândul cu `dept_id = NULL`: în GROUP BY, toate valorile NULL ajung **în același grup**. Este singurul loc din SQL în care NULL-urile sunt tratate ca „egale”. În MySQL, rândul NULL apare primul la sortarea crescătoare.

![Fig. 8 — Cum funcționează GROUP BY](/images/sessions/masterclass-qa-manual/qa_s14/fig08_group_by.png)
<span class="image-caption">**Fig. 8** — Cum funcționează GROUP BY:</span>

- **Pasul 1 (stânga):** rândurile tabelului `employees`, fiecare cu `dept_id` și salariu.
- **Pasul 2 (mijloc):** rândurile sunt sortate în găleți după `dept_id`. Radu Stan, fără departament, are propria găleată NULL.
- **Pasul 3 (dreapta):** fiecare găleată devine **un singur rând** în rezultat, cu `COUNT` și `AVG` calculate doar pe rândurile din ea.
- **Regula:** orice coloană din SELECT care nu este în GROUP BY trebuie să fie într-o funcție agregată. Altfel motorul nu știe ce valoare să aleagă din găleată.

Această ultimă regulă este impusă în MySQL 8 de modul `ONLY_FULL_GROUP_BY` (activ implicit). Interogarea de mai jos dă eroare, pentru că un departament are mai mulți angajați și nu este clar al cui `first_name` trebuie afișat:

```sql
-- EROARE în MySQL 8 (ONLY_FULL_GROUP_BY)
SELECT dept_id, first_name, COUNT(*)
FROM employees
GROUP BY dept_id;
```

În versiunile mai vechi de MySQL, sau cu acest mod dezactivat, interogarea „mergea” și întorcea un nume oarecare din grup. Rapoartele construite pe astfel de interogări afișau date nedeterministe, care se puteau schimba de la o rulare la alta.

### 4.3 HAVING: filtrarea grupurilor

`WHERE` filtrează **rândurile înainte** de grupare. `HAVING` filtrează **grupurile după** grupare. Cerința: *„Departamentele care au cel puțin 3 angajați activi, cu salariul mediu al acestora”*:

```sql
SELECT dept_id,
       COUNT(*)              AS angajati_activi,
       ROUND(AVG(salary), 2) AS salariu_mediu
FROM employees
WHERE status = 'ACTIVE'           -- 1. elimină rândurile inactive
GROUP BY dept_id                  -- 2. grupează
HAVING COUNT(*) >= 3              -- 3. elimină grupurile mici
ORDER BY angajati_activi DESC;
```

Rezultatul are 2 rânduri: QA (dept_id 2) cu 5 angajați activi și media 9.760, apoi Engineering (dept_id 1) cu 3 angajați activi și media 14.266,67. Engineering avea 4 angajați în total, dar Vlad Munteanu este în concediu (`ON_LEAVE`) și a fost eliminat de WHERE **înainte** de numărare. Sales are 3 angajați, dar unul este `TERMINATED`, așa că rămân 2 și grupul este eliminat de HAVING.

![Fig. 9 — WHERE vs. HAVING](/images/sessions/masterclass-qa-manual/qa_s14/fig09_where_having.png)
<span class="image-caption">**Fig. 9** — WHERE vs. HAVING:</span>

- **WHERE (filtrul de la intrare):** lucrează pe rânduri individuale și nu poate folosi funcții agregate.
- **GROUP BY (sortatorul):** formează grupurile din rândurile care au trecut de WHERE.
- **HAVING (filtrul de la ieșire):** lucrează pe grupuri și poate folosi funcții agregate (`COUNT(*) >= 3`).
- **Regula practică:** dacă o condiție se poate pune în WHERE, pune-o acolo. Filtrarea timpurie reduce numărul de rânduri procesate și face interogarea mai rapidă și mai ușor de citit.

::: tip 💡 Analogia QualiAdept: „Triajul de la vamă”
Imaginează-ți un punct de vamă la care sosesc colete din toată lumea. Primul vameș (**WHERE**) verifică fiecare colet în parte și dă deoparte tot ce este interzis. Coletele acceptate ajung la un sortator (**GROUP BY**), care le pune în containere în funcție de țara de destinație. La final, un supervizor (**HAVING**) se uită la containere, nu la colete: „Containerele cu mai puțin de trei colete nu pleacă azi.” Supervizorul nu poate deschide coletele individuale, iar primul vameș nu știe încă ce containere vor exista. Fiecare are informația de la momentul lui din flux, exact ca în ordinea logică de execuție.
:::

### 4.4 Gruparea pe mai multe coloane

Poți grupa după mai multe coloane simultan. Fiecare combinație unică devine un grup:

```sql
SELECT leave_type, status, COUNT(*) AS cereri, SUM(days) AS zile
FROM leave_requests
GROUP BY leave_type, status
ORDER BY leave_type, status;
```

| leave_type | status | cereri | zile |
|---|---|---|---|
| ANNUAL | APPROVED | 3 | 25 |
| ANNUAL | CANCELLED | 1 | 2 |
| ANNUAL | PENDING | 3 | 15 |
| MATERNITY | APPROVED | 1 | 200 |
| SICK | APPROVED | 3 | 8 |
| UNPAID | REJECTED | 1 | 5 |

Acest tabel este exact sursa de date pentru un widget de tip „matrice” într-un dashboard HR. Testul de reconciliere este simplu: suma coloanei `cereri` trebuie să fie 12 (totalul din `leave_requests`), iar orice cifră afișată în dashboard trebuie să se regăsească în acest tabel.

::: warning 🕵️ Ochiul de Tester: dashboard-ul care „pierde” un angajat
Dashboard-ul din aplicație arată „Angajați pe departament”: Engineering 4, QA 5, HR 2, Sales 3. Total: 14. Dar `SELECT COUNT(*) FROM employees` întoarce 15. Unde este al 15-lea angajat? Interogarea de grupare din spatele widget-ului face probabil un `INNER JOIN` cu `departments`, iar Radu Stan, care nu are departament, dispare. Nu este neapărat un bug, dar este o **decizie de business nedocumentată**: dashboard-ul ar trebui să afișeze un grup „Fără departament”? Raportezi observația ca întrebare (sau ca defect de cerință) și atașezi ambele interogări. În capitolul următor vom vedea exact de ce dispare acest rând.
:::

::: info 🧪 Exercițiu de reflexie
Scrie o interogare care afișează, pentru fiecare tip de concediu, numărul de cereri aprobate și totalul zilelor aprobate, dar doar pentru tipurile cu peste 10 zile aprobate. Pe ce clauză pui condiția „aprobate” și pe ce clauză pui condiția „peste 10 zile”? Rezultatul așteptat are 2 rânduri: ANNUAL (3 cereri, 25 de zile) și MATERNITY (1 cerere, 200 de zile).
:::

---

## Capitolul 5: JOIN-uri – legarea tabelelor 🔗

::: info 🧠 Perspectivă
În Sesiunea 11 am învățat de ce datele sunt „sparte” în mai multe tabele: normalizarea elimină redundanța și protejează integritatea. Numele departamentului nu se repetă în fiecare rând de angajat; în locul lui avem doar `dept_id`. Prețul acestei elegante este că, atunci când vrei să vezi „angajatul și numele departamentului său” pe același rând, trebuie să **reconstitui** informația. JOIN-ul este operația de reconstituire. Iar pentru tester, tipul de JOIN ales decide ce rânduri apar și, mai ales, ce rânduri dispar fără niciun avertisment.
:::

### 5.1 INNER JOIN: doar perechile care se potrivesc

`INNER JOIN` (sau simplu `JOIN`) păstrează doar rândurile care au corespondent în **ambele** tabele:

```sql
SELECT e.first_name, e.last_name, d.name AS departament
FROM employees e
INNER JOIN departments d ON d.dept_id = e.dept_id
ORDER BY d.name, e.last_name;
```

Literele `e` și `d` sunt **alias-uri de tabel**: scurtează scrierea și elimină ambiguitatea când două tabele au coloane cu același nume (ambele au `dept_id`, iar `departments.name` ar putea fi confundat cu alte coloane `name`, de exemplu `projects.name`). Condiția din `ON` spune cum se leagă rândurile: cheia străină `e.dept_id` trebuie să fie egală cu cheia primară `d.dept_id`.

Rezultatul are **14 rânduri**, nu 15. Radu Stan are `dept_id = NULL`, iar `NULL = orice` dă `UNKNOWN`, deci nu există pereche pentru el. La fel, departamentul *Research* nu apare deloc, pentru că niciun angajat nu arată spre el. INNER JOIN-ul a „înghițit” în tăcere două informații. Acesta este mecanismul din spatele dashboard-ului cu 14 angajați din capitolul anterior.

![Fig. 10 — Tipurile de JOIN, ca diagrame de mulțimi](/images/sessions/masterclass-qa-manual/qa_s14/fig10_join_venn.png)
<span class="image-caption">**Fig. 10** — Tipurile de JOIN, ca diagrame de mulțimi:</span>

- **INNER JOIN:** doar intersecția, adică angajații care au un departament existent.
- **LEFT JOIN:** tot tabelul din stânga, plus potrivirile din dreapta. Unde nu există potrivire, coloanele din dreapta sunt NULL.
- **RIGHT JOIN:** oglinda lui LEFT JOIN, adică tot tabelul din dreapta.
- **FULL OUTER JOIN:** totul din ambele părți. MySQL nu îl are nativ; îl emulăm cu `UNION`.
- **LEFT JOIN + `WHERE dreapta IS NULL` (anti-join):** doar rândurile din stânga fără pereche. Este interogarea preferată a testerului pentru găsirea „orfanilor”.
- **Notă:** diagramele de mulțimi sunt o simplificare utilă. Un JOIN poate și **multiplica** rânduri (vezi secțiunea 5.6), lucru pe care un cerc nu îl poate arăta.

### 5.2 LEFT JOIN: păstrează tot din stânga

```sql
SELECT d.name AS departament, e.first_name, e.last_name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
ORDER BY d.name;
```

Acum *Research* apare, cu `first_name` și `last_name` NULL. Rezultatul are 15 rânduri: 14 perechi plus departamentul gol. Ordinea tabelelor contează: la LEFT JOIN, tabelul scris primul (în stânga) este cel păstrat integral.

Adăugând un filtru `IS NULL` pe cheia din dreapta, obținem un **anti-join**: elementele din stânga care nu au pereche.

```sql
-- Departamente fără niciun angajat
SELECT d.dept_id, d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;                    -- Research

-- Angajați fără departament
SELECT e.emp_id, e.first_name, e.last_name
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
WHERE d.dept_id IS NULL;                   -- Radu Stan

-- Angajați fără rând în employee_details (relația 1:1 incompletă)
SELECT e.emp_id, e.first_name, e.last_name
FROM employees e
LEFT JOIN employee_details ed ON ed.emp_id = e.emp_id
WHERE ed.emp_id IS NULL;                   -- Simona Pavel
```

Aceste trei interogări sunt, în sine, trei teste de integritate a datelor. Rezultatul gol înseamnă „PASS”. Orice rând returnat trebuie explicat: este o situație de business legitimă sau un defect?

![Fig. 11 — INNER vs. LEFT JOIN pe datele reale](/images/sessions/masterclass-qa-manual/qa_s14/fig11_join_example.png)
<span class="image-caption">**Fig. 11** — INNER vs. LEFT JOIN pe datele reale:</span>

- **Stânga:** tabelul `departments`, cu Research (5) marcat ca „fără angajați”.
- **Dreapta:** extras din `employees`, cu Radu Stan (`dept_id = NULL`) marcat.
- **Rezultatul INNER JOIN:** doar liniile verzi, cele cu pereche. Research și Radu dispar.
- **Rezultatul LEFT JOIN (departments în stânga):** Research apare cu NULL în coloanele angajatului. Radu tot nu apare, pentru că el ar fi în tabelul din dreapta, fără pereche.

::: tip 💡 Analogia QualiAdept: „Lista de invitați la nuntă”
Ai două liste: lista invitaților (stânga) și lista de așezare la mese (dreapta). **INNER JOIN** îți arată doar invitații care au primit și o masă. **LEFT JOIN** îți arată toți invitații; cei fără masă apar cu „masa: ?”, adică exact oamenii pe care trebuie să-i suni urgent. **RIGHT JOIN** îți arată toate locurile de la mese; scaunele fără nume sunt locuri goale. Organizatorul cu experiență nu se uită niciodată doar la INNER JOIN, pentru că problemele sunt tocmai în ce lipsește.
:::

### 5.3 RIGHT JOIN și FULL OUTER JOIN

`RIGHT JOIN` este simetricul lui LEFT JOIN. Orice RIGHT JOIN poate fi rescris ca LEFT JOIN inversând ordinea tabelelor, iar majoritatea echipelor preferă să folosească doar LEFT JOIN, pentru lizibilitate:

```sql
-- echivalente
SELECT e.first_name, d.name FROM employees e RIGHT JOIN departments d ON d.dept_id = e.dept_id;
SELECT e.first_name, d.name FROM departments d LEFT JOIN employees e ON e.dept_id = d.dept_id;
```

`FULL OUTER JOIN` păstrează tot din ambele părți. PostgreSQL, SQL Server și Oracle îl suportă direct. MySQL nu îl suportă, așa că îl emulăm prin reuniunea unui LEFT și a unui RIGHT JOIN:

```sql
SELECT e.first_name, e.last_name, d.name AS departament
FROM employees e LEFT JOIN departments d ON d.dept_id = e.dept_id
UNION
SELECT e.first_name, e.last_name, d.name
FROM employees e RIGHT JOIN departments d ON d.dept_id = e.dept_id;
```

Rezultatul are **16 rânduri**: cele 14 perechi, plus Radu Stan fără departament, plus Research fără angajați. `UNION` elimină duplicatele (perechile care apar în ambele jumătăți), iar `UNION ALL` le-ar păstra pe toate.

### 5.4 SELF JOIN: un tabel legat de el însuși

Coloana `manager_id` din `employees` arată spre un alt rând din **același** tabel. Ca să afișăm „angajat – manager”, folosim tabelul de două ori, cu două alias-uri diferite:

```sql
SELECT CONCAT(e.first_name, ' ', e.last_name) AS angajat,
       CONCAT(m.first_name, ' ', m.last_name) AS manager
FROM employees e
LEFT JOIN employees m ON m.emp_id = e.manager_id
ORDER BY e.emp_id;
```

Cu LEFT JOIN apar toți cei 15 angajați; cei 4 manageri de departament și Radu Stan au managerul NULL. Câți subordonați are fiecare manager?

```sql
SELECT CONCAT(m.first_name, ' ', m.last_name) AS manager,
       COUNT(*)                               AS subordonati
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
GROUP BY m.emp_id, m.first_name, m.last_name
ORDER BY subordonati DESC;
-- Elena Ionescu 4, Andrei Popescu 3, Ioana Dumitrescu 2, Mihai Georgescu 1
```

> 💡 **Știai că?** În OrangeHRM, relația „Supervisor / Subordinate” din modulul PIM este exact o astfel de relație recursivă. Un test interesant este „ciclul”: poate un angajat să devină managerul propriului manager? Interogarea `SELECT * FROM employees e JOIN employees m ON m.emp_id = e.manager_id WHERE m.manager_id = e.emp_id` găsește ciclurile de lungime 2. Pe datele noastre întoarce zero rânduri, deci testul trece.

### 5.5 JOIN multiplu: relația N:N

Relația dintre angajați și proiecte trece prin tabelul de legătură `employee_projects`. Pentru a vedea echipa unui proiect avem nevoie de trei tabele:

```sql
SELECT CONCAT(e.first_name, ' ', e.last_name) AS membru,
       ep.role                                AS rol,
       ep.allocation_pct                      AS alocare
FROM projects p
JOIN employee_projects ep ON ep.project_id = p.project_id
JOIN employees e          ON e.emp_id      = ep.emp_id
WHERE p.name = 'Mobile Banking QA'
ORDER BY ep.allocation_pct DESC, e.last_name;
```

Rezultatul are 7 membri: Vlad Munteanu (Developer, 100%), George Tudor (QA Engineer, 100%), Elena Ionescu (QA Lead, 60%), Ana Marin și Andrei Popescu (50%), Maria Constantin (40%) și Raluca Enache (Account Manager, 30%). Cu LEFT JOIN și GROUP BY putem verifica și proiectele fără echipă:

```sql
SELECT p.name, COUNT(ep.emp_id) AS membri
FROM projects p
LEFT JOIN employee_projects ep ON ep.project_id = p.project_id
GROUP BY p.project_id, p.name
ORDER BY membri DESC;
-- Mobile Banking QA 7, HR Portal Revamp 5, E-commerce Checkout 5, Legacy Migration 0
```

Observă `COUNT(ep.emp_id)` în loc de `COUNT(*)`. Pentru *Legacy Migration*, LEFT JOIN-ul produce un rând cu coloanele din dreapta NULL. `COUNT(*)` l-ar număra și ar afișa 1 membru (fals!), în timp ce `COUNT(ep.emp_id)` ignoră NULL-ul și afișează corect 0. Este una dintre cele mai frecvente greșeli din rapoarte.

### 5.6 Capcana „exploziei de rânduri” (fan-out)

Un JOIN nu doar filtrează rânduri; le poate și **multiplica**. Dacă un angajat lucrează pe 3 proiecte, după JOIN-ul cu `employee_projects` rândul lui apare de 3 ori. Orice `SUM` pe coloanele angajatului va fi atunci de 3 ori mai mare.

Cerința: *„Suma salariilor pe departament”*. Varianta corectă:

```sql
SELECT d.name, SUM(e.salary) AS fond_salarii
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.name
ORDER BY d.name;
-- Engineering 52.300 · Human Resources 22.900 · Quality Assurance 48.800 · Sales 35.600
```

Acum un coleg „îmbunătățește” raportul adăugând un JOIN cu proiectele, ca să poată filtra ulterior după proiect:

```sql
-- GREȘIT: fiecare salariu se adună o dată pentru FIECARE proiect al angajatului
SELECT d.name, SUM(e.salary) AS fond_salarii
FROM departments d
JOIN employees e          ON e.dept_id = d.dept_id
JOIN employee_projects ep ON ep.emp_id = e.emp_id
GROUP BY d.name
ORDER BY d.name;
-- Engineering 95.100 · Quality Assurance 74.600 · Sales 35.900  (Human Resources a dispărut!)
```

Două defecte într-o singură interogare: Engineering apare cu 95.100 în loc de 52.300 (Andrei Popescu, Cristian Stoica și Maria Constantin sunt pe câte 2 proiecte, deci salariile lor se adună de două ori), iar Human Resources dispare complet, pentru că niciun angajat din HR nu este pe vreun proiect (INNER JOIN-ul i-a eliminat).

![Fig. 12 — Explozia de rânduri după un JOIN 1:N](/images/sessions/masterclass-qa-manual/qa_s14/fig12_fanout.png)
<span class="image-caption">**Fig. 12** — Explozia de rânduri după un JOIN 1:N:</span>

- **Înainte de JOIN:** fiecare angajat apare o singură dată, cu salariul său.
- **După JOIN cu employee_projects:** Andrei apare de 2 ori (HR Portal, Mobile Banking), deci salariul lui intră de 2 ori în SUM.
- **Simptomul:** totalurile „umflate” într-un raport, fără nicio eroare de sintaxă.
- **Testul de detectare:** compară `COUNT(*)` înainte și după JOIN. Dacă numărul de rânduri crește, orice agregare pe tabelul „părinte” este suspectă.

::: warning 🕵️ Ochiul de Tester: raportul financiar care crește singur
Un raport „Cost lunar per departament” din aplicație afișează valori care cresc de fiecare dată când un angajat este alocat pe încă un proiect, deși niciun salariu nu s-a schimbat. Ai deja ipoteza: fan-out. Pași de investigare:

1. Rulează `SELECT COUNT(*) FROM employees` (15) și `SELECT COUNT(*) FROM employees e JOIN employee_projects ep ON ep.emp_id = e.emp_id` (17). Numărul de rânduri crește, deci JOIN-ul multiplică.
2. Calculează totalul corect fără JOIN-ul cu proiectele și compară-l cu cel din raport.
3. În bug report, la „Pași de reproducere”, include alocarea unui angajat pe un proiect nou. La „Rezultat actual” pui totalul înainte și după; la „Rezultat așteptat” pui totalul neschimbat.
:::

### 5.7 CROSS JOIN: produsul cartezian

`CROSS JOIN` combină fiecare rând din stânga cu fiecare rând din dreapta, fără nicio condiție. `employees CROSS JOIN departments` produce 15 × 5 = **75 de rânduri**. Pare inutil, dar are o utilizare practică în testare: generarea combinațiilor pentru date de test (de exemplu, toate combinațiile de tip de concediu × status, ca să verifici că fiecare combinație este tratată în aplicație). Cel mai des însă, un CROSS JOIN apare **din greșeală**, când cineva uită condiția `ON`. Dacă un raport întoarce brusc un număr de rânduri egal cu produsul a două tabele, ai găsit cauza.

::: info 🧪 Exercițiu de reflexie
Scrie interogarea care afișează, pentru fiecare angajat, numărul de proiecte pe care lucrează, inclusiv angajații cu 0 proiecte. Rezultatul are 15 rânduri; patru angajați au 0 proiecte (Mihai Georgescu, Alexandru Nistor, Bogdan Lungu și Radu Stan). Ce JOIN folosești? Pe ce coloană aplici COUNT? Ce s-ar întâmpla dacă ai scrie `COUNT(*)`?
:::

---


<InteractiveChallenge id="qa-s14-2" />

## Capitolul 6: Subinterogări, CTE și biblioteca de verificări QA 🧪

::: info 🧠 Perspectivă
În Sesiunea 9 am învățat să înlănțuim request-uri în Postman: rezultatul unui request (de exemplu, un token sau un ID) devine intrarea următorului. Subinterogările fac același lucru în SQL: rezultatul unei interogări devine intrarea alteia. Iar CTE-urile (Common Table Expressions) sunt echivalentul variabilelor din Postman: dai un nume unui rezultat intermediar și îl refolosești. În acest capitol strângem tot ce am învățat într-o **bibliotecă de interogări de verificare**, pe care o poți lua cu tine în orice proiect.
:::

### 6.1 Subinterogări scalare și în WHERE

O **subinterogare scalară** întoarce o singură valoare și poate fi folosită oriunde ai folosi o constantă:

```sql
-- Angajații cu salariul peste media firmei (media = 11.100)
SELECT first_name, last_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
-- Andrei Popescu, Elena Ionescu, Ioana Dumitrescu, Mihai Georgescu, Cristian Stoica, Maria Constantin
```

O subinterogare care întoarce **o listă** se folosește cu `IN`:

```sql
-- Angajații care lucrează pe cel puțin un proiect al clientului „Intern”
SELECT first_name, last_name
FROM employees
WHERE emp_id IN (SELECT ep.emp_id
                 FROM employee_projects ep
                 JOIN projects p ON p.project_id = ep.project_id
                 WHERE p.client = 'Intern');
```

### 6.2 EXISTS și NOT EXISTS

`EXISTS` întreabă doar dacă subinterogarea întoarce **măcar un rând**. Este forma cea mai clară și cea mai sigură pentru verificări de tip „are / nu are”:

```sql
-- Angajații care nu sunt alocați pe niciun proiect
SELECT e.first_name, e.last_name
FROM employees e
WHERE NOT EXISTS (SELECT 1
                  FROM employee_projects ep
                  WHERE ep.emp_id = e.emp_id)
ORDER BY e.emp_id;
-- Mihai Georgescu, Alexandru Nistor, Bogdan Lungu, Radu Stan
```

Aceasta este o **subinterogare corelată**: condiția din interior (`ep.emp_id = e.emp_id`) face referire la rândul curent din interogarea exterioară. Spre deosebire de `NOT IN`, `NOT EXISTS` nu este afectat de valorile NULL (vezi nota din Capitolul 3), motiv pentru care este varianta recomandată.

### 6.3 Subinterogări în FROM (tabele derivate)

O subinterogare poate juca rolul unui tabel temporar. Cerința: *„Angajații care câștigă peste media propriului departament”*:

```sql
SELECT e.first_name, e.last_name, e.salary, ROUND(x.medie_dept, 2) AS medie_dept
FROM employees e
JOIN (SELECT dept_id, AVG(salary) AS medie_dept
      FROM employees
      GROUP BY dept_id) AS x
  ON x.dept_id = e.dept_id
WHERE e.salary > x.medie_dept
ORDER BY e.salary DESC;
```

Rezultatul are 5 rânduri: cei patru șefi de departament și Ana Marin (9.800, peste media QA de 9.760). Radu Stan nu apare: grupul lui are `dept_id = NULL`, iar condiția `x.dept_id = e.dept_id` nu este niciodată adevărată pentru NULL.

### 6.4 CTE: interogări care se citesc ca o poveste

Din MySQL 8.0, poți folosi clauza `WITH` pentru a da nume rezultatelor intermediare. Aceeași interogare ca mai sus, dar mult mai lizibilă:

```sql
WITH medii AS (
    SELECT dept_id, AVG(salary) AS medie_dept
    FROM employees
    GROUP BY dept_id
)
SELECT e.first_name, e.last_name, e.salary, ROUND(m.medie_dept, 2) AS medie_dept
FROM employees e
JOIN medii m ON m.dept_id = e.dept_id
WHERE e.salary > m.medie_dept
ORDER BY e.salary DESC;
```

CTE-urile sunt foarte utile în verificări complexe, pentru că poți construi pas cu pas: un CTE cu „ce ar trebui să fie”, unul cu „ce este” și o interogare finală care le compară. Iată și un exemplu cu o **funcție fereastră** (*window function*), disponibilă tot din MySQL 8, care clasează angajații în interiorul fiecărui departament fără să le comprime rândurile:

```sql
SELECT d.name AS departament, e.first_name, e.salary,
       RANK() OVER (PARTITION BY d.dept_id ORDER BY e.salary DESC) AS loc_in_dept
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
ORDER BY d.name, loc_in_dept;
```

> 💡 **Știai că?** Funcțiile fereastră (RANK, ROW_NUMBER, LAG, LEAD, SUM OVER) au fost adăugate în standardul SQL în 2003, dar MySQL le-a primit abia în versiunea 8.0 (2018). Dacă proiectul tău rulează încă pe MySQL 5.7, interogările din această secțiune vor da eroare de sintaxă. Verifică întotdeauna versiunea cu `SELECT VERSION();` înainte de a raporta un bug „de sintaxă”.

### 6.5 Biblioteca de verificări QA

Am ajuns la partea cea mai practică a sesiunii. Interogările de mai jos sunt **șabloane de test**: fiecare corespunde unei reguli de integritate sau de business. Rulate după un scenariu de test (sau periodic, pe un mediu de staging), ele găsesc defecte pe care niciun test de interfață nu le vede.

![Fig. 13 — Harta verificărilor de date pentru un tester](/images/sessions/masterclass-qa-manual/qa_s14/fig13_qa_checks.png)
<span class="image-caption">**Fig. 13** — Harta verificărilor de date pentru un tester:</span>

- **Existență și unicitate:** rândul a fost salvat o singură dată? Există duplicate pe coloane care ar trebui să fie unice?
- **Integritate referențială:** există orfani, adică rânduri care arată spre părinți inexistenți sau părinți fără copii obligatorii?
- **Reguli de business:** sunt respectate regulile care nu pot fi exprimate ca simple constrângeri (alocare totală ≤ 100%, aprobator obligatoriu pentru cereri aprobate)?
- **Consistență între câmpuri:** se potrivesc câmpurile calculate cu cele din care provin (zile de concediu vs. interval)?
- **Reconciliere:** se potrivesc totalurile din rapoarte cu sumele din tabele?

**Verificarea 1: duplicate pe o coloană care ar trebui să fie unică.**

```sql
SELECT email, COUNT(*) AS aparitii
FROM employees
GROUP BY email
HAVING COUNT(*) > 1;              -- așteptat: 0 rânduri
```

Pe datele noastre, rezultatul este gol (și constrângerea `UNIQUE` garantează acest lucru). Testul devine însă valoros pe coloane fără constrângere, de exemplu combinația `first_name + last_name + birth_date`, care poate indica aceeași persoană introdusă de două ori cu emailuri diferite.

**Verificarea 2: reguli de business pe alocări.** Un angajat nu ar trebui să fie alocat peste 100% din timp:

```sql
SELECT e.emp_id, e.first_name, e.last_name, SUM(ep.allocation_pct) AS alocare_totala
FROM employees e
JOIN employee_projects ep ON ep.emp_id = e.emp_id
GROUP BY e.emp_id, e.first_name, e.last_name
HAVING SUM(ep.allocation_pct) > 100;
-- Cristian Stoica: 120% (100% pe HR Portal Revamp + 20% pe E-commerce Checkout)
```

Ai găsit un defect real în datele de laborator. Constrângerea `CHECK (allocation_pct BETWEEN 1 AND 100)` protejează fiecare rând în parte, dar nu poate verifica **suma** pe mai multe rânduri. Aici intervine testerul.

**Verificarea 3: consistența statusului cu aprobatorul.**

```sql
SELECT leave_id, status, approved_by
FROM leave_requests
WHERE (status IN ('APPROVED','REJECTED') AND approved_by IS NULL)
   OR (status IN ('PENDING','CANCELLED') AND approved_by IS NOT NULL);
-- așteptat: 0 rânduri (pe datele noastre: PASS)
```

**Verificarea 4: zile de concediu vs. intervalul de date.**

```sql
SELECT leave_id, emp_id, start_date, end_date, days,
       DATEDIFF(end_date, start_date) + 1 AS zile_calendaristice
FROM leave_requests
WHERE days > DATEDIFF(end_date, start_date) + 1;     -- imposibil: mai multe zile decât în interval
```

Interogarea întoarce zero rânduri, deci nicio cerere nu are mai multe zile decât intervalul. Dar o analiză mai fină ridică o întrebare: cererea 12 (Ana Marin, 29.12.2025 – 02.01.2026) are `days = 4`. Intervalul are 5 zile lucrătoare de luni până vineri, dar 1 și 2 ianuarie sunt sărbători legale în România, deci rămân doar 3 zile lucrătoare. Valoarea 4 nu se potrivește cu niciuna dintre regulile plauzibile. Pentru a testa riguros, ai nevoie de o tabelă-calendar cu zilele libere legale, iar regula exactă trebuie confirmată cu business-ul. Fără specificație, nu poți declara bug-ul cu certitudine, dar poți (și trebuie) să ridici întrebarea.

**Verificarea 5: reconcilierea cu raportul.** Dashboard-ul afișează „Cereri în așteptare: 3”. Verifici:

```sql
SELECT l.leave_id, CONCAT(e.first_name, ' ', e.last_name) AS angajat, l.created_at
FROM leave_requests l
JOIN employees e ON e.emp_id = l.emp_id
WHERE l.status = 'PENDING'
ORDER BY l.created_at;
-- 5 George Tudor · 9 Simona Pavel · 12 Ana Marin  → 3 rânduri: PASS
```

| Verificare | Interogare (idee) | Rezultat pe qualiadept_hr | Verdict |
|---|---|---|---|
| Email duplicat | GROUP BY email HAVING COUNT(*) > 1 | 0 rânduri | PASS |
| Angajat fără departament | LEFT JOIN departments … IS NULL | Radu Stan | De clarificat |
| Departament gol | LEFT JOIN employees … IS NULL | Research | De clarificat |
| Detalii 1:1 lipsă | LEFT JOIN employee_details … IS NULL | Simona Pavel | Defect probabil |
| Alocare > 100% | SUM(allocation_pct) > 100 | Cristian Stoica, 120% | Defect |
| Status vs. aprobator | condiție combinată | 0 rânduri | PASS |
| Zile vs. interval | days vs. DATEDIFF + calendar | cererea 12 | Întrebare de business |

### 6.6 Bune practici: SQL-ul responsabil al unui tester

- **Lucrează cu un utilizator read-only.** Dacă ai drept de scriere, nu rula niciodată `UPDATE` sau `DELETE` pe un mediu comun fără `WHERE` și fără tranzacție (Sesiunea 13).
- **Pune `LIMIT` la explorare.** Un `SELECT *` pe un tabel de 50 de milioane de rânduri dintr-un mediu de producție poate încetini aplicația pentru toți utilizatorii.
- **Numește coloanele și sortează explicit.** Interogările din bug report trebuie să producă același rezultat oricui le rulează.
- **Atașează interogarea la bug.** Un bug report cu interogarea de reproducere și cu rezultatul ei este de zece ori mai ușor de analizat de către dezvoltator.
- **Respectă datele personale.** Coloane precum `national_id` (CNP) sunt date personale protejate de GDPR. Nu le copia în tichete Jira, în capturi de ecran sau în chat-uri. Folosește `emp_id` ca identificator.
- **Notează versiunea motorului.** Diferențele MySQL / PostgreSQL / SQL Server explică multe „bug-uri” care sunt, de fapt, diferențe de dialect.

Iată un șablon de bug report care folosește SQL ca dovadă:

| Câmp | Conținut |
|---|---|
| Titlu | [DB] Angajatul poate fi alocat peste 100% pe proiecte |
| Mediu | Staging, MySQL 8.0, build 2.14.3 |
| Pași de reproducere | 1. Alocă angajatul 5 pe HR Portal Revamp cu 100%. 2. Alocă același angajat pe E-commerce Checkout cu 20%. 3. Salvează. |
| Rezultat așteptat | Aplicația respinge a doua alocare (totalul ar depăși 100%). |
| Rezultat actual | Alocarea este salvată; totalul angajatului este 120%. |
| Dovadă SQL | `SELECT emp_id, SUM(allocation_pct) FROM employee_projects WHERE emp_id = 5 GROUP BY emp_id;` → 120 |
| Severitate / Prioritate | Major / P2 (afectează planificarea și costurile proiectelor) |

::: info 🧪 Exercițiu de reflexie
Scrie un CTE care calculează costul lunar al fiecărui proiect ca sumă de `salary × allocation_pct / 100` pentru membrii lui, apoi compară-l cu bugetul proiectului. Rezultat de referință: Mobile Banking QA 49.230, HR Portal Revamp 40.930, E-commerce Checkout 20.090. Câte luni de buget acoperă fiecare proiect la acest ritm? Ce proiect lipsește din rezultat dacă folosești INNER JOIN și de ce?
:::

---

## Capitolul 7: Recapitulare, Concluzii și Misiunea Practică 🎓

::: info 🧠 Perspectivă
Cu această sesiune încheiem Modulul 4. În patru sesiuni ai parcurs drumul complet al datelor: ai înțeles modelul relațional (S11), ai construit structura (S12), ai populat și modificat datele (S13), iar acum le poți interoga cu precizie (S14). În Proiectul Final vei folosi exact aceste interogări pentru a demonstra că aplicația testată salvează corect ce promite interfața. În Sesiunea 15 vei găsi întrebări ISTQB despre testarea bazată pe date și despre tehnicile de design al testelor, pe care acum le poți aplica direct în SQL.
:::

### 7.1 Ce am învățat

| Concept | Ideea-cheie | Capcana de reținut |
|---|---|---|
| SELECT / FROM | proiecție: alegi coloanele | `SELECT *` în teste salvate |
| Ordinea logică | FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT | alias din SELECT folosit în WHERE |
| ORDER BY | singura garanție a ordinii | sortare fără departajare unică la paginare |
| WHERE | filtru pe rânduri | precedența AND/OR fără paranteze |
| NULL | necunoscut; logica cu trei valori | `= NULL`, `<>` care ascunde NULL, `NOT IN` cu NULL |
| Agregări | COUNT, SUM, AVG, MIN, MAX | `COUNT(*)` vs `COUNT(col)`; AVG ignoră NULL |
| GROUP BY / HAVING | rezumat pe grupuri; filtru pe grupuri | coloană negrupată (ONLY_FULL_GROUP_BY) |
| INNER JOIN | doar perechile | rânduri care dispar în tăcere |
| LEFT JOIN + IS NULL | găsirea orfanilor | condiție pe tabelul din dreapta pusă în WHERE |
| Fan-out | JOIN 1:N multiplică rânduri | SUM umflat în rapoarte |
| Subinterogări / CTE | rezultat folosit ca intrare | `NOT IN` vs `NOT EXISTS` |
| Verificări QA | duplicate, orfani, reguli, reconciliere | interogări fără `ORDER BY` și fără dovadă în bug report |

O ultimă capcană merită subliniată separat, pentru că apare foarte des: **condiția pe tabelul din dreapta al unui LEFT JOIN, pusă în WHERE, transformă LEFT JOIN-ul înapoi în INNER JOIN.**

```sql
-- Vrem toate departamentele, cu numărul de angajați ACTIVI (inclusiv 0)
-- GREȘIT: WHERE elimină rândurile cu e.status NULL, deci Research dispare
SELECT d.name, COUNT(e.emp_id) AS activi
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.status = 'ACTIVE'
GROUP BY d.name;

-- CORECT: condiția pe tabelul din dreapta stă în ON
SELECT d.name, COUNT(e.emp_id) AS activi
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id AND e.status = 'ACTIVE'
GROUP BY d.name;
-- Engineering 3 · Human Resources 2 · Quality Assurance 5 · Research 0 · Sales 2
```

### 7.2 Fișa de buzunar a testerului

```sql
-- EXISTĂ?            SELECT COUNT(*) FROM t WHERE cheie = 'x';
-- DUPLICATE?         SELECT col, COUNT(*) FROM t GROUP BY col HAVING COUNT(*) > 1;
-- ORFANI (copii)?    SELECT c.* FROM copil c LEFT JOIN parinte p ON p.id = c.parinte_id
--                    WHERE c.parinte_id IS NOT NULL AND p.id IS NULL;
-- PĂRINȚI FĂRĂ COPII? SELECT p.* FROM parinte p
--                    WHERE NOT EXISTS (SELECT 1 FROM copil c WHERE c.parinte_id = p.id);
-- LIPSĂ VALORI?      SELECT COUNT(*) - COUNT(col) AS lipsa FROM t;
-- RECONCILIERE?      SELECT grup, COUNT(*), SUM(valoare) FROM t GROUP BY grup;  -- vs raport
-- FAN-OUT?           comparați COUNT(*) înainte și după JOIN
-- ULTIMELE ÎNREG.?   SELECT * FROM t ORDER BY created_at DESC, id DESC LIMIT 10;
```

![Fig. 14 — Arborele de decizie: ce JOIN aleg?](/images/sessions/masterclass-qa-manual/qa_s14/fig14_join_decision.png)
<span class="image-caption">**Fig. 14** — Arborele de decizie: ce JOIN aleg?:</span>

- **Întrebarea 1:** am nevoie doar de rândurile care au pereche? Dacă da, folosesc INNER JOIN.
- **Întrebarea 2:** trebuie să păstrez toate rândurile dintr-un tabel principal? Dacă da, folosesc LEFT JOIN, cu tabelul principal în stânga.
- **Întrebarea 3:** caut doar rândurile **fără** pereche? Folosesc LEFT JOIN + `IS NULL` sau `NOT EXISTS`.
- **Întrebarea 4:** am nevoie de toate rândurile din ambele părți? Folosesc FULL OUTER JOIN (în MySQL, `UNION` între LEFT și RIGHT).
- **Verificarea finală:** a crescut numărul de rânduri față de tabelul principal? Dacă da, verific fan-out-ul înainte de orice SUM.

### 7.3 Misiunea Practică

Rulează scriptul de laborator pe o bază curată și rezolvă exercițiile de mai jos. Pentru fiecare exercițiu ai rezultatul de referință, ca să te poți autoevalua. Scrie interogările într-un fișier `S14_misiune.sql`, cu un comentariu deasupra fiecăreia (numărul exercițiului și cerința).

1. Afișează angajații din departamentele situate în Cluj-Napoca. **Referință:** Mihai Georgescu, Alexandru Nistor.
2. Numără angajările pe ani, în ordine cronologică. **Referință:** 8 ani, de la 2017 (1) la 2024 (2); anul 2021 are cele mai multe angajări (3).
3. Afișează primii 3 angajați după salariu. **Referință:** Andrei Popescu 18.500, Elena Ionescu 16.000, Ioana Dumitrescu 15.500.
4. Pentru fiecare locație, afișează numărul de angajați și salariul mediu, inclusiv locațiile fără angajați. **Referință:** Iași 3 / 11.866,67; Cluj-Napoca 2 / 11.450; București 9 / 11.233,33; Timișoara 0 / NULL.
5. Total zile de concediu **aprobate** în 2025, pe angajat, descrescător. **Referință:** Cristian Stoica 13, Alexandru Nistor 10, Ana Marin 5, Maria Constantin 3, Raluca Enache 2.
6. Ce manageri au subordonați cu cereri de concediu în așteptare? **Referință:** doar Elena Ionescu.
7. Câți membri cu rol de QA (rolul începe cu „QA”) are fiecare proiect? **Referință:** Mobile Banking QA 3, HR Portal Revamp 2, E-commerce Checkout 2.
8. Afișează angajații care lucrează pe mai mult de un proiect. **Referință:** 6 angajați, fiecare cu câte 2 proiecte.
9. Afișează departamentele cu salariul mediu peste media firmei (11.100). **Referință:** Engineering 13.075, Sales 11.866,67, Human Resources 11.450.
10. Găsește cererile de concediu care includ ziua de 1 ianuarie 2026. **Referință:** cererea 12 (Ana Marin).
11. Pentru fiecare departament, afișează angajații activi și totalul angajaților. **Referință:** Engineering 3/4, HR 2/2, QA 5/5, Sales 2/3.
12. Găsește proiectele cu data de final trecută (înainte de 2026-01-01) care au încă membri alocați. **Referință:** Mobile Banking QA, E-commerce Checkout. Este un defect de date sau o regulă lipsă?
13. **Provocare:** scrie un singur raport de calitate a datelor (un CTE pentru fiecare verificare din secțiunea 6.5, combinate cu `UNION ALL`) care întoarce un rând pentru fiecare problemă găsită, cu coloanele `verificare`, `entitate`, `id`, `detalii`.

::: info 🧪 Exercițiu de reflexie
Alege trei interogări din misiune și scrie, pentru fiecare, un **caz de test** complet (ID, precondiții, pași, rezultat așteptat), ca în Sesiunea 2. Unde este pasul „rulează interogarea”: înainte de acțiunea din UI, după ea sau în ambele momente? De ce compararea stării bazei de date **înainte** și **după** este adesea mai puternică decât o singură verificare finală?
:::

---

## Capitolul Bonus: Când datele mint (sau când nimeni nu le verifică) 🕰️

::: info 🧠 Perspectivă
Toate cele trei povești de mai jos au același personaj principal: o **agregare** sau un **raport** în care oamenii au avut încredere fără să verifice rândurile din spatele cifrei. Niciuna nu este despre o eroare de sintaxă. Toate sunt despre întrebarea pe care un tester o pune din reflex: *„Pe ce rânduri a fost calculat acest total?”*
:::

### B.1 Reinhart și Rogoff: media calculată pe un interval incomplet (2010–2013)

În 2010, economiștii Carmen Reinhart și Kenneth Rogoff, de la Harvard, au publicat studiul *„Growth in a Time of Debt”*. Concluzia lui principală a devenit celebră în dezbaterile politice: țările cu o datorie publică de peste 90% din PIB ar avea o creștere economică medie ușor negativă. Studiul a fost citat intens în anii de austeritate de după criza financiară.

În 2013, Thomas Herndon, student doctorand la University of Massachusetts Amherst, a primit de la autori foaia de calcul Excel originală, ca temă pentru un curs. A descoperit că o formulă de medie acoperea un interval de celule incomplet: cinci țări (Australia, Austria, Belgia, Canada și Danemarca) fuseseră lăsate în afara calculului. Alături de alte alegeri metodologice discutabile (excluderea unor ani, felul în care erau ponderate țările), corecția publicată de Herndon, Ash și Pollin a schimbat media de creștere pentru grupul „peste 90%” de la aproximativ −0,1% la aproximativ +2,2%. Autorii au recunoscut eroarea din foaia de calcul, dar au susținut că, în ansamblu, concluziile lor rămân valabile. Dezbaterea economică a continuat.

**Lecția pentru tester:** o formulă `AVERAGE(L30:L44)` în loc de `AVERAGE(L30:L49)` este echivalentul exact al unui `WHERE` prea restrictiv sau al unui `INNER JOIN` care elimină rânduri în tăcere. Verificarea care ar fi prins-o este banală: `COUNT(*)` pe grupul agregat. Câte țări ar fi trebuit să intre în medie? Câte au intrat de fapt?

![Foto 3 — Kenneth Rogoff, profesor la Harvard și fost economist-șef al FMI, co-autor al studiului „Growth in a Time of Debt” (2010).](/images/sessions/masterclass-qa-manual/photos/qa_s14_rogoff.jpg)
<span class="image-caption">**Foto 3** — Kenneth Rogoff, profesor la Harvard și fost economist-șef al FMI, co-autor al studiului „Growth in a Time of Debt” (2010). Sursa: International Monetary Fund, Wikimedia Commons, domeniu public</span>

![Foto 4 — Carmen M. Reinhart, co-autoarea studiului, la World Economic Forum 2011. Ulterior a fost economist-șef al Băncii Mondiale.](/images/sessions/masterclass-qa-manual/photos/qa_s14_reinhart.jpg)
<span class="image-caption">**Foto 4** — Carmen M. Reinhart, co-autoarea studiului, la World Economic Forum 2011. Ulterior a fost economist-șef al Băncii Mondiale. Sursa: World Economic Forum, Wikimedia Commons, licență CC BY-SA 2.0</span>

### B.2 Facebook și metrica „timpului mediu de vizionare” (2016)

În septembrie 2016, Facebook a anunțat partenerii de publicitate că o metrică importantă din panoul lor de statistici, **durata medie de vizionare a unui video**, fusese supraestimată timp de aproximativ doi ani. Compania a estimat că valoarea fusese umflată cu 60–80%. Cauza: suma timpului de vizionare era împărțită doar la vizionările de **cel puțin 3 secunde**, nu la toate vizionările. Vizionările foarte scurte, care ar fi scăzut media, lipseau de la numitor. Ulterior, într-un proces intentat de agenții de publicitate, reclamanții au susținut că supraestimarea fusese și mai mare, iar cazul s-a încheiat printr-o înțelegere în 2019.

**Lecția pentru tester:** este capcana din secțiunea 4.1, la scară industrială. O medie depinde de ce intră la numărător **și** de ce intră la numitor. Când testezi o metrică, cere definiția ei exactă (ce rânduri sunt numărate, ce filtre se aplică) și calculeaz-o independent, din datele brute. Dacă numărul de rânduri de la numitor diferă de numărul total de evenimente, filtrul trebuie documentat și aprobat de business.

![Foto 5 — Semnul de la intrarea în sediul Meta (fostul Facebook) din Menlo Park, California.](/images/sessions/masterclass-qa-manual/photos/qa_s14_facebook.jpg)
<span class="image-caption">**Foto 5** — Semnul de la intrarea în sediul Meta (fostul Facebook) din Menlo Park, California. Sursa: Nokia621, Wikimedia Commons, licență CC BY-SA 4.0</span>

### B.3 Post Office Horizon: încrederea oarbă în date (1999–2024)

Începând din 1999, oficiile poștale din Marea Britanie au folosit sistemul contabil **Horizon**, dezvoltat de Fujitsu. În anii care au urmat, sistemul a raportat lipsuri de bani în casieriile a numeroși *subpostmasters* (operatori independenți ai oficiilor poștale). Post Office Ltd. a tratat cifrele din sistem ca pe un adevăr incontestabil: operatorii au fost obligați să acopere lipsurile din banii proprii, mulți au fost concediați, iar între 1999 și 2015 peste 900 au fost condamnați pentru furt, fals sau fraudă, pe baza datelor din Horizon.

În 2019, procesul colectiv *Bates and Others v Post Office Ltd* a stabilit în instanța superioară că Horizon conținea erori, defecte și bug-uri care puteau produce lipsurile raportate. Au urmat anularea a zeci de condamnări la Curtea de Apel (2021), o anchetă publică și, în 2024, după un serial TV care a readus cazul în atenția publicului, o lege specială prin care condamnările din dosarele Horizon au fost anulate în bloc. Cazul este considerat una dintre cele mai grave erori judiciare din istoria britanică.

**Lecția pentru tester:** datele dintr-un sistem nu sunt adevărate doar pentru că sunt „în sistem”. Reconcilierea dintre surse independente (casa fizică vs. raportul din aplicație), investigarea discrepanțelor și raportarea lor fără teamă sunt exact munca testerului. O interogare de reconciliere ignorată, sau un bug „cunoscut” pe care nimeni nu l-a comunicat, poate avea consecințe asupra vieților unor oameni reali.

![Foto 6 — Magazin sătesc și furgonul unui oficiu poștal mobil în Beadnell, Anglia. Rețeaua britanică Post Office a folosit sistemul contabil Horizon din 1999.](/images/sessions/masterclass-qa-manual/photos/qa_s14_postoffice.jpg)
<span class="image-caption">**Foto 6** — Magazin sătesc și furgonul unui oficiu poștal mobil în Beadnell, Anglia. Rețeaua britanică Post Office a folosit sistemul contabil Horizon din 1999. Sursa: Martin Dawes (geograph.org.uk), Wikimedia Commons, licență CC BY-SA 2.0</span>

> 💡 **Știai că?** În dreptul englez exista o prezumție că un computer „funcționa corect” dacă nu se dovedea contrariul. Cazul Horizon a reaprins dezbaterea despre această prezumție. Pentru noi, testerii, întrebarea este una de zi cu zi: cine dovedește că sistemul calculează corect? Răspunsul ar trebui să fie: testele noastre, înainte ca sistemul să ajungă la utilizatori.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei povești, scrie interogarea SQL (sau verificarea) care ar fi semnalat problema cel mai devreme. Indiciu: în primul caz, un `COUNT`; în al doilea, compararea a două numitoare; în al treilea, o reconciliere între două surse. Ce au în comun cele trei verificări?
:::

---

**Felicitări!** Ai terminat Modulul 4. Acum poți coborî de la ecran până la date și poți dovedi, cu interogări precise, ce face cu adevărat o aplicație. În Sesiunea 15 ne pregătim pentru examenul ISTQB Foundation Level, iar în Proiectul Final vei pune cap la cap tot ce ai învățat: plan de testare, bug-uri în Jira, teste API în Postman și verificări SQL.


<InteractiveChallenge id="qa-s14-3" />
