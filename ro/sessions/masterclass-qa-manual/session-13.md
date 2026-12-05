# Sesiunea 13: Practică DML – Popularea și Modificarea Datelor

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-13.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Descarcă baza de date SQL (SAMPLE_DB.sql)</a>
</div>

În Sesiunea 12 am construit „casa”: baze de date, tabele, coloane și constrângeri. Azi o mobilăm și o locuim. Comenzile **DML** (*Data Manipulation Language*) sunt cele care adaugă, modifică și șterg **datele** din tabele: `INSERT`, `UPDATE` și `DELETE`. Le vom completa cu instrumentele care fac aceste modificări sigure: **tranzacțiile**, cu `COMMIT` și `ROLLBACK`.

Pentru un tester, DML nu înseamnă doar „a scrie în baza de date”. Înseamnă a **pregăti scenarii** care altfel ar dura ore în UI (un angajat cu 15 ani vechime, o cerere de concediu expirată, un proiect cu 50 de membri), a **verifica** ce lasă aplicația în urmă după fiecare acțiune și a **curăța** mediul de test după fiecare rulare. Iar la final vom intra într-unul dintre cele mai importante subiecte ale testării bazelor de date: **integritatea datelor**.

---

## Capitolul 1: DML – viața de zi cu zi a datelor ✍️

::: info 🧠 Perspectivă
În Sesiunea 9 am trimis cereri `POST`, `PUT`, `PATCH` și `DELETE` către Simple Books API și am văzut cum se schimbă starea serverului. Aceste cereri HTTP nu ajung niciodată „direct” în tabele: undeva, în back-end, fiecare dintre ele este transformată într-o comandă DML. Când înțelegi această corespondență, poți urmări un defect pe tot drumul lui, de la butonul din UI până la rândul din tabel.
:::

### 1.1 CRUD: aceleași patru operații, în patru limbaje

Toate aplicațiile de business se reduc, în esență, la patru operații asupra datelor, cunoscute sub acronimul **CRUD**: *Create*, *Read*, *Update*, *Delete*. Fiecare nivel al aplicației le exprimă în limbajul lui:

![Fig. 1 — CRUD în UI, în API și în SQL](/images/sessions/masterclass-qa-manual/qa_s13/fig01_crud_mapping.png)
<span class="image-caption">**Fig. 1** — CRUD în UI, în API și în SQL:</span>

- **Create:** Butonul „Add” din UI → cererea `POST` în API → comanda `INSERT` în baza de date.
- **Read:** Lista sau pagina de detalii → `GET` → `SELECT` (Sesiunea 14).
- **Update:** Butonul „Edit/Save” → `PUT` sau `PATCH` → `UPDATE`.
- **Delete:** Butonul „Delete” → `DELETE` → `DELETE` (sau, adesea, un `UPDATE` care marchează rândul ca șters).
- **Pentru tester:** Un defect poate apărea la oricare dintre traduceri. De exemplu, un `PATCH` care modifică un singur câmp poate genera în spate un `UPDATE` care rescrie toate coloanele, inclusiv cu valori goale.

### 1.2 De ce folosește un tester DML

| Situație | Fără DML | Cu DML |
|---|---|---|
| Ai nevoie de 200 de angajați pentru un test de paginare | 200 de formulare completate manual (ore) | Un `INSERT ... SELECT` sau un script (secunde) |
| Vrei să testezi un angajat cu 15 ani vechime | Imposibil din UI, data angajării nu poate fi în trecut | `UPDATE employees SET hire_date = '2010-03-01' WHERE ...` |
| Vrei să vezi cum arată o cerere de concediu „REJECTED” | Ai nevoie de un manager care să o respingă | `UPDATE leave_requests SET status = 'REJECTED' ...` |
| Datele de test s-au acumulat după 10 rulări | Ștergere manuală, înregistrare cu înregistrare | `DELETE ... WHERE email LIKE '%@test.qualiadept.eu'` |
| Verifici ce a salvat un formular | Ai încredere în mesajul „Saved” | `SELECT` și compari cu valorile introduse |

### 1.3 Regula de aur: știi întotdeauna unde ești conectat

Înainte de orice comandă DML, un tester profesionist verifică **în ce mediu** se află. O comandă `UPDATE` corectă, rulată pe baza de date greșită, este un incident de producție.

```sql
SELECT DATABASE();            -- în ce bază de date sunt?
SELECT @@hostname, USER();    -- pe ce server și cu ce utilizator?
SELECT @@autocommit;          -- 1 = fiecare comandă se salvează imediat
```

::: tip 💡 Analogia QualiAdept: „Registrul contabil”
Pe vremuri, fiecare magazin avea un **registru contabil**: un caiet gros în care contabilul scria cu cerneală fiecare intrare și ieșire de bani. `INSERT` înseamnă să scrii un rând nou. `UPDATE` înseamnă să corectezi un rând existent, iar un contabil corect nu șterge cu radiera, ci tăie cu o linie și scrie alături valoarea nouă, cu data și semnătura. `DELETE` înseamnă să scoți o pagină din registru, ceea ce un auditor nu ar accepta niciodată fără explicații. Bazele de date moderne au păstrat această disciplină: jurnale de modificări (*audit logs*), ștergere logică (*soft delete*) și tranzacții care se închid cu „semnătura” `COMMIT`.
:::

---

![Foto 1 — Registru contabil din secolul al XIX-lea](/images/sessions/masterclass-qa-manual/photos/qa_s13_ledger.jpg)
<span class="image-caption">**Foto 1** — O pagină dintr-un registru comercial din secolul al XIX-lea: fiecare rând este o „înregistrare”, fiecare coloană un „câmp”, iar corecturile se fac vizibil, nu prin ștergere. Sursa: DPLA / autor necunoscut, Wikimedia Commons, domeniu public</span>

::: warning 🕵️ Ochiul de Tester: „Același rezultat, altă comandă”
În OrangeHRM, dacă ștergi un angajat din PIM, aplicația nu face neapărat un `DELETE` în tabelul de angajați. Multe aplicații de business marchează doar rândul ca „șters” (de exemplu, completează o coloană `deleted_at` sau `purged_at`), pentru a păstra istoricul pentru audit și pentru rapoartele de salarizare. Ca tester, întreabă echipa ce strategie se folosește, pentru că ea schimbă complet cazurile de test: dacă ștergerea este logică, angajatul nu trebuie să mai apară în **nicio** listă, căutare sau raport, dar trebuie să existe încă în baza de date.
:::

---

## Capitolul 2: INSERT – adăugarea datelor 📥

::: info 🧠 Perspectivă
În Sesiunea 12 am văzut că structura unui tabel definește ce date sunt permise. `INSERT` este momentul în care structura este pusă la încercare: fiecare rând nou trebuie să treacă de toate constrângerile. Asta face din `INSERT` un instrument excelent pentru teste negative: poți încerca direct valori pe care UI-ul nu te-ar lăsa niciodată să le introduci.
:::

### 2.1 Inserarea unui singur rând

Forma recomandată a comenzii specifică **explicit lista de coloane**:

```sql
USE qualiadept_hr;

INSERT INTO departments (name, location)
VALUES ('Data Analytics', 'Brașov');
```

De ce lista de coloane? Pentru că există și o formă scurtă, fără coloane (`INSERT INTO departments VALUES (6, 'Data Analytics', 'Brașov', NOW());`), care depinde de **ordinea** coloanelor din tabel. Dacă mâine cineva adaugă o coloană nouă, scriptul cu forma scurtă se strică. Forma cu coloane explicite este mai robustă și mai ușor de citit.

Coloanele care nu apar în listă primesc valoarea lor implicită (`DEFAULT`) sau `NULL`. În exemplul de mai sus, `dept_id` este generat automat de `AUTO_INCREMENT`, iar `created_at` primește data și ora curentă.

### 2.2 Inserarea mai multor rânduri deodată

```sql
INSERT INTO employees
    (first_name, last_name, email, phone, hire_date, salary, dept_id, manager_id, status)
VALUES
    ('Ioana',  'Radu',    'ioana.radu@test.qualiadept.eu',   '0722111001', '2026-01-12', 7400.00, 2, 2, 'ACTIVE'),
    ('Mihnea', 'Sârbu',   'mihnea.sarbu@test.qualiadept.eu', NULL,         '2026-01-12', 7400.00, 2, 2, 'ACTIVE'),
    ('Ștefan', 'Țurcanu', 'stefan.turcanu@test.qualiadept.eu','0722111003', '2026-02-02', 8100.00, 1, 1, 'ACTIVE');
```

Observă domeniul de e-mail `@test.qualiadept.eu`. Este o convenție simplă și foarte utilă: **toate datele create de testeri sunt marcate**, astfel încât să poată fi găsite și șterse ușor la final, fără riscul de a atinge datele „reale” ale mediului.

### 2.3 Ce ID a primit rândul meu?

După o inserare într-un tabel cu `AUTO_INCREMENT`, funcția `LAST_INSERT_ID()` întoarce ID-ul generat în **sesiunea curentă**. Este exact ce ai nevoie pentru a insera apoi rânduri dependente:

```sql
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Alina', 'Voicu', 'alina.voicu@test.qualiadept.eu', '2026-03-02', 7900.00, 2);

SET @new_emp = LAST_INSERT_ID();          -- salvăm ID-ul într-o variabilă de sesiune

INSERT INTO employee_details (emp_id, national_id, birth_date, address)
VALUES (@new_emp, '2950505400999', '1995-05-05', 'Str. Testului 1, București');

INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (@new_emp, 1, 'QA Engineer', 100, '2026-03-02');
```

> 💡 **Știai că?** `LAST_INSERT_ID()` este sigur chiar dacă alte sute de utilizatori inserează în același tabel în același timp: valoarea este ținută separat pentru fiecare conexiune. Folosirea lui `SELECT MAX(emp_id) FROM employees` în schimb este o greșeală clasică, pentru că poți primi ID-ul inserat de altcineva între timp.

### 2.4 Ordinea contează: întâi părinții, apoi copiii

Cheile străine impun o ordine strictă la inserare. Nu poți insera o cerere de concediu pentru un angajat care nu există încă, iar angajatul nu poate trimite către un departament care nu există încă.

![Fig. 2 — Ordinea inserărilor impusă de cheile străine](/images/sessions/masterclass-qa-manual/qa_s13/fig02_ordine_insert.png)
<span class="image-caption">**Fig. 2** — Ordinea inserărilor impusă de cheile străine:</span>

- **Nivelul 1:** Tabelele fără chei străine (`departments`, `projects`) se populează primele.
- **Nivelul 2:** `employees`, care trimite către `departments` (și către el însuși, pentru manageri, așa că managerii se inserează înaintea subordonaților).
- **Nivelul 3:** Tabelele care trimit către `employees`: `employee_details`, `employee_projects`, `leave_requests`.
- **La ștergere:** Ordinea se inversează, de jos în sus, cu excepția cazurilor în care `ON DELETE CASCADE` face treaba automat.
- **Eroarea tipică:** Ordinea greșită produce `Error 1452: Cannot add or update a child row: a foreign key constraint fails`.

### 2.5 INSERT ... SELECT: copierea datelor dintr-un tabel în altul

Uneori vrei să creezi date de test pe baza datelor existente. `INSERT ... SELECT` inserează rezultatul unei interogări:

```sql
-- Arhivăm toate cererile de concediu din 2025 într-un tabel separat
CREATE TABLE leave_requests_archive LIKE leave_requests;

INSERT INTO leave_requests_archive
SELECT * FROM leave_requests
WHERE YEAR(start_date) = 2025;

-- Câte rânduri am copiat? Trebuie să coincidă cu numărul de la sursă
SELECT COUNT(*) FROM leave_requests_archive;
SELECT COUNT(*) FROM leave_requests WHERE YEAR(start_date) = 2025;
```

Cele două numere de la final reprezintă cel mai simplu **test de reconciliere** (despre care am vorbit în Capitolul Bonus din Sesiunea 11): sursa și destinația trebuie să aibă același număr de rânduri.

### 2.6 INSERT IGNORE și „upsert”: comode, dar periculoase

MySQL oferă două variante care tratează automat duplicatele:

```sql
-- INSERT IGNORE: dacă rândul ar încălca o cheie unică, este ignorat în tăcere
INSERT IGNORE INTO departments (name, location) VALUES ('Sales', 'Constanța');
-- 0 rows affected, 1 warning (Duplicate entry 'Sales')

-- Upsert: inserează dacă nu există, actualizează dacă există
INSERT INTO departments (name, location) VALUES ('Sales', 'Constanța')
ON DUPLICATE KEY UPDATE location = VALUES(location);
-- 2 rows affected: rândul existent a fost actualizat
```

Ambele sunt utile în scripturi de import, dar ascund erori. `INSERT IGNORE` poate ignora și alte probleme (de exemplu, conversii de date), nu doar duplicatele. Când testezi un import CSV, verifică dacă aplicația folosește aceste variante și ce raportează utilizatorului: un import care spune „1.000 de rânduri importate cu succes” când, de fapt, 37 au fost ignorate în tăcere este un defect grav.

![Foto 2 — Perforatorul de cartele IBM 029](/images/sessions/masterclass-qa-manual/photos/qa_s13_keypunch.jpg)
<span class="image-caption">**Foto 2** — Perforatorul de cartele IBM 029 (1964): timp de decenii, „INSERT”-ul se făcea la o tastatură ca aceasta, câte o cartelă pentru fiecare înregistrare. O greșeală de tastare însemna o cartelă refăcută de la zero. Sursa: Joe Mabel, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: warning 🕵️ Ochiul de Tester: „Setul de date-limită, gata de rulat”
Păstrează un script SQL cu „angajații incomozi” pentru testele tale: un nume de 50 de caractere (exact limita `VARCHAR(50)`), un nume cu diacritice și apostrof (`D'Ăngelo-Țepeș`), un angajat cu salariul minim permis (0,01), unul cu data angajării 29 februarie 2024, unul fără telefon, unul fără departament și unul fără detalii personale. Rulat la începutul unei sesiuni de testare exploratorie, acest script îți dă în câteva secunde o mulțime de cazuri-limită pe care le poți observa apoi în fiecare ecran al aplicației: liste, căutări, rapoarte, exporturi.
:::

---

::: info 🧪 Exercițiu de reflexie
Scrie un script care adaugă un proiect nou, „Mobile App QA”, și apoi alocă pe el doi angajați existenți și un angajat nou creat de tine, folosind `LAST_INSERT_ID()`. În ce ordine trebuie rulate comenzile? Ce eroare primești dacă încerci să aloci același angajat de două ori pe același proiect? Ce constrângere a fost încălcată?
:::

---


<InteractiveChallenge id="qa-s13-1" />

## Capitolul 3: UPDATE – modificarea datelor existente ✏️

::: info 🧠 Perspectivă
Dacă `INSERT` adaugă ceva nou, `UPDATE` schimbă ceva ce există deja, deci ceva pe care cineva se bazează. De aceea `UPDATE` este comanda DML cu cel mai mare potențial de dezastru. Un singur cuvânt lipsă, `WHERE`, transformă o corectură punctuală într-o modificare a întregului tabel.
:::

### 3.1 Sintaxa și rolul vital al lui WHERE

```sql
UPDATE nume_tabel
SET coloana1 = valoare1,
    coloana2 = valoare2
WHERE conditie;
```

![Fig. 3 — UPDATE cu WHERE vs. UPDATE fără WHERE](/images/sessions/masterclass-qa-manual/qa_s13/fig03_update_where.png)
<span class="image-caption">**Fig. 3** — UPDATE cu WHERE vs. UPDATE fără WHERE:</span>

- **Cu `WHERE emp_id = 9`:** Se modifică exact un rând, salariul lui George Tudor.
- **Fără `WHERE`:** Se modifică **toate** rândurile din tabel. Toți cei 15 angajați primesc același salariu.
- **Mesajul serverului:** `Rows matched: 15  Changed: 15`. Citește întotdeauna acest mesaj după un `UPDATE`.
- **Protecția:** Modul `SQL_SAFE_UPDATES` refuză un `UPDATE` sau `DELETE` fără o condiție pe o coloană cheie.

```sql
-- Un singur angajat primește o mărire de 10%
UPDATE employees
SET salary = salary * 1.10
WHERE emp_id = 9;

-- Mai multe coloane deodată: angajatul pleacă în concediu de maternitate
UPDATE employees
SET status = 'ON_LEAVE',
    phone  = '0722000077'
WHERE emp_id = 7;

-- Toți angajații departamentului QA primesc o mărire de 5%
UPDATE employees
SET salary = ROUND(salary * 1.05, 2)
WHERE dept_id = 2
  AND status = 'ACTIVE';
```

### 3.2 Tehnica „SELECT înainte de UPDATE”

Testerii și administratorii de baze de date cu experiență folosesc un obicei simplu, care previne aproape toate accidentele: **înainte de orice `UPDATE` sau `DELETE`, rulează un `SELECT` cu exact aceeași condiție `WHERE`.**

![Fig. 4 — Fluxul sigur: SELECT → verifici → UPDATE → verifici](/images/sessions/masterclass-qa-manual/qa_s13/fig04_select_inainte.png)
<span class="image-caption">**Fig. 4** — Fluxul sigur: SELECT → verifici → UPDATE → verifici:</span>

- **Pasul 1:** Scrii condiția într-un `SELECT` și vezi exact ce rânduri vor fi afectate.
- **Pasul 2:** Verifici numărul de rânduri. Te așteptai la 3 și vezi 3? Continui. Vezi 300? Te oprești.
- **Pasul 3:** Transformi `SELECT`-ul în `UPDATE`, păstrând condiția identică (copy-paste, nu rescriere).
- **Pasul 4:** Compari mesajul `Rows matched` cu numărul de la pasul 2, apoi verifici rezultatul cu un nou `SELECT`.
- **Bonus:** Rulează totul într-o tranzacție (Capitolul 5), ca să poți face `ROLLBACK` dacă ceva nu arată bine.

```sql
-- Pasul 1-2: ce rânduri vor fi afectate?
SELECT emp_id, first_name, last_name, salary
FROM employees
WHERE dept_id = 2 AND status = 'ACTIVE';     -- 5 rânduri în baza inițială

-- Pasul 3: aceeași condiție, acum cu UPDATE
UPDATE employees
SET salary = ROUND(salary * 1.05, 2)
WHERE dept_id = 2 AND status = 'ACTIVE';     -- Rows matched: 5  Changed: 5

-- Pasul 4: verificare
SELECT ROW_COUNT();                           -- câte rânduri a modificat ultima comandă
```

### 3.3 UPDATE pe baza altor tabele

Uneori valoarea nouă depinde de date din alt tabel. MySQL permite un `UPDATE` cu `JOIN`:

```sql
-- Toți angajații din departamentele din Iași trec în statusul ON_LEAVE (exercițiu)
UPDATE employees e
JOIN departments d ON d.dept_id = e.dept_id
SET e.status = 'ON_LEAVE'
WHERE d.location = 'Iași';
```

Vom înțelege complet `JOIN`-ul în Sesiunea 14. Pentru moment, reține ideea: condiția se poate referi la coloane din mai multe tabele legate.

::: tip 💡 Analogia QualiAdept: „Vopsitorul cu lista greșită”
Un administrator de bloc îi cere unui vopsitor: „Vopsește ușa apartamentului 9 în verde.” Asta este un `UPDATE ... WHERE apartament = 9`. Dacă administratorul spune doar „Vopsește ușile în verde”, vopsitorul, foarte conștiincios, va vopsi **toate** ușile din bloc. Nu a greșit el, a executat exact ce i s-a cerut. SGBD-ul este acest vopsitor perfect de ascultător: nu te întreabă niciodată „ești sigur că ai vrut toate ușile?”. Tehnica „SELECT înainte” înseamnă să mergi întâi pe hol și să numeri ușile pe care urmează să le vopsești.
:::

---

::: warning 🕵️ Ochiul de Tester: „UPDATE ca mașină a timpului”
Multe funcționalități depind de **timp**: o cerere de concediu care expiră după 30 de zile, un contract care trebuie reînnoit, o notificare pentru aniversarea a 5 ani în firmă. Nu poți aștepta cinci ani ca să testezi notificarea. Cu `UPDATE` poți „muta” datele în timp: `UPDATE employees SET hire_date = DATE_SUB(CURDATE(), INTERVAL 5 YEAR) WHERE emp_id = @test_emp;`. Apoi rulezi job-ul de notificări și verifici rezultatul. Atenție: notează în raportul de test că datele au fost pregătite prin SQL, pentru ca un eventual defect să poată fi reprodus de dezvoltatori.
:::

---

::: info 🧪 Exercițiu de reflexie
Scrie, folosind tehnica „SELECT înainte de UPDATE”, comenzile care aprobă toate cererile de concediu `PENDING` ale angajaților din departamentul „Quality Assurance”, cu aprobarea făcută de managerul departamentului (Elena Ionescu, `emp_id = 2`). Câte rânduri te aștepți să fie modificate? Verifică în datele din `SAMPLE_DB.sql` înainte să rulezi.
:::

---

## Capitolul 4: DELETE – ștergerea datelor 🗑️

::: info 🧠 Perspectivă
În Sesiunea 12 am comparat `DELETE`, `TRUNCATE` și `DROP`. Acum ne concentrăm pe `DELETE`, singura dintre ele care face parte din DML și singura care poate fi anulată într-o tranzacție. Tot aici vom vedea concret ce înseamnă acțiunile referențiale `CASCADE` și `SET NULL` pe care le-am definit în Sesiunea 11.
:::

### 4.1 Sintaxa și aceleași reguli de siguranță

```sql
DELETE FROM nume_tabel
WHERE conditie;
```

Toate regulile de la `UPDATE` se aplică și aici, poate chiar mai strict: **`SELECT` înainte**, condiție pe o cheie, verificarea numărului de rânduri și, ideal, o tranzacție deschisă.

```sql
-- Pasul 1: ce vom șterge?
SELECT emp_id, email FROM employees
WHERE email LIKE '%@test.qualiadept.eu';

-- Pasul 2: ștergem exact aceleași rânduri
DELETE FROM employees
WHERE email LIKE '%@test.qualiadept.eu';
```

### 4.2 Efectul cheilor străine: CASCADE, SET NULL și RESTRICT în acțiune

Să urmărim ce se întâmplă în baza `qualiadept_hr` când ștergem rânduri „părinte”. Rulează exemplele într-o tranzacție (`START TRANSACTION;` înainte și `ROLLBACK;` după), ca baza să rămână neschimbată.

```sql
START TRANSACTION;

-- Câte cereri de concediu și câte alocări pe proiecte are Cristian Stoica (emp_id = 5)?
SELECT COUNT(*) FROM leave_requests    WHERE emp_id = 5;   -- 2
SELECT COUNT(*) FROM employee_projects WHERE emp_id = 5;   -- 2

DELETE FROM employees WHERE emp_id = 5;                    -- 1 row affected

-- ON DELETE CASCADE: cererile și alocările au dispărut automat
SELECT COUNT(*) FROM leave_requests    WHERE emp_id = 5;   -- 0
SELECT COUNT(*) FROM employee_projects WHERE emp_id = 5;   -- 0
SELECT COUNT(*) FROM employee_details  WHERE emp_id = 5;   -- 0

-- ON DELETE SET NULL: ștergem departamentul Sales (4); angajații rămân, fără departament
DELETE FROM departments WHERE dept_id = 4;
SELECT emp_id, first_name, dept_id FROM employees WHERE emp_id IN (4, 12, 13);  -- dept_id = NULL

ROLLBACK;   -- totul revine la starea inițială
```

![Fig. 5 — Ce declanșează un singur DELETE în qualiadept_hr](/images/sessions/masterclass-qa-manual/qa_s13/fig05_efect_cascada.png)
<span class="image-caption">**Fig. 5** — Ce declanșează un singur DELETE în qualiadept_hr:</span>

- **Comanda:** `DELETE FROM employees WHERE emp_id = 5` afectează aparent un singur rând.
- **CASCADE (roșu):** Rândul din `employee_details`, cele 2 cereri din `leave_requests` și cele 2 alocări din `employee_projects` sunt șterse automat.
- **SET NULL (mov):** Cererile pe care Cristian **le-ar fi aprobat** (`approved_by = 5`) rămân, dar fără aprobator. La fel, subordonații lui ar rămâne fără manager.
- **Mesajul serverului:** Spune doar „1 row affected”. Efectele în cascadă **nu sunt raportate**, de aceea trebuie verificate explicit.

### 4.3 Ștergere fizică vs. ștergere logică (soft delete)

În aplicațiile reale, multe ștergeri nu sunt `DELETE`-uri. Este important să știi ce strategie folosește aplicația testată:

![Fig. 6 — Ștergere fizică (hard delete) vs. ștergere logică (soft delete)](/images/sessions/masterclass-qa-manual/qa_s13/fig06_soft_hard_delete.png)
<span class="image-caption">**Fig. 6** — Ștergere fizică (hard delete) vs. ștergere logică (soft delete):</span>

- **Hard delete:** Rândul dispare fizic din tabel (`DELETE`). Simplu, dar istoricul se pierde.
- **Soft delete:** Rândul rămâne, dar este marcat (`UPDATE ... SET deleted_at = NOW()` sau `status = 'TERMINATED'`). Toate interogările aplicației trebuie să filtreze rândurile marcate.
- **Riscul soft delete:** O singură interogare care „uită” filtrul afișează angajați șterși, de exemplu într-un raport sau într-o listă derulantă.
- **GDPR:** Dreptul la ștergere („dreptul de a fi uitat”) poate cere ștergerea fizică sau anonimizarea datelor personale. Soft delete-ul singur nu este suficient.

În baza noastră, angajatul Bogdan Lungu (`emp_id = 13`) are `status = 'TERMINATED'`: este o formă de ștergere logică. Nu a fost șters, dar nu ar trebui să apară, de exemplu, în lista de angajați pe care un manager îi poate aloca pe un proiect nou.

::: warning 🕵️ Ochiul de Tester: „Fantomele din dropdown”
Un bug foarte frecvent în aplicațiile cu soft delete: după ce un angajat este marcat ca plecat, el dispare din lista principală de angajați (filtrul a fost aplicat acolo), dar apare în continuare în lista derulantă „Assign to” dintr-un alt modul, în sugestiile de autocompletare sau într-un export CSV. Cazul de test: marchează un angajat ca `TERMINATED` (sau șterge-l din UI), apoi verifică **fiecare** loc din aplicație în care apar liste de angajați. Iar în baza de date verifică ce s-a întâmplat de fapt cu rândul: a fost șters sau doar marcat?
:::

---

::: info 🧪 Exercițiu de reflexie
Într-o tranzacție pe care o vei anula la final, șterge proiectul „Mobile Banking QA” (`project_id = 2`). Câte rânduri din `employee_projects` dispar? De ce? Ce s-ar fi întâmplat dacă cheia străină `fk_ep_project` ar fi fost definită cu `ON DELETE RESTRICT`? Scrie mesajul de eroare pe care te-ai aștepta să îl primești.
:::

---

## Capitolul 5: Tranzacțiile – totul sau nimic 🔄

::: info 🧠 Perspectivă
În Sesiunea 11 am enumerat garanțiile ACID. Acum le vedem în acțiune. O **tranzacție** este un grup de comenzi DML tratate ca o singură unitate: fie se aplică **toate**, fie **niciuna**. Fără tranzacții, o pană de curent între două comenzi ar lăsa datele într-o stare imposibilă: banii retrași dintr-un cont, dar neajunși în celălalt.
:::

### 5.1 START TRANSACTION, COMMIT, ROLLBACK

![Fig. 7 — Fluxul unei tranzacții](/images/sessions/masterclass-qa-manual/qa_s13/fig07_tranzactie.png)
<span class="image-caption">**Fig. 7** — Fluxul unei tranzacții:</span>

- **`START TRANSACTION`:** Deschide tranzacția. De acum, modificările sunt vizibile doar pentru sesiunea ta.
- **Comenzile DML:** `INSERT`, `UPDATE`, `DELETE`, executate una după alta.
- **`COMMIT`:** Confirmă toate modificările. Devin permanente și vizibile pentru toți.
- **`ROLLBACK`:** Anulează toate modificările de la `START TRANSACTION` încoace, ca și cum nu s-ar fi întâmplat niciodată.
- **Eroare sau pană:** Dacă sesiunea se întrerupe înainte de `COMMIT`, SGBD-ul face automat `ROLLBACK`.

În MySQL, implicit, **`autocommit` este activat**: fiecare comandă DML este propria ei tranzacție și este confirmată imediat. `START TRANSACTION` suspendă acest comportament până la următorul `COMMIT` sau `ROLLBACK`.

Să luăm un scenariu de business real din modulul „Leave”: un manager aprobă o cerere de concediu. În aplicație, aprobarea înseamnă două modificări care **trebuie** să se întâmple împreună: cererea trece în `APPROVED`, iar angajatul trece în statusul `ON_LEAVE`.

```sql
START TRANSACTION;

UPDATE leave_requests
SET status = 'APPROVED', approved_by = 2
WHERE leave_id = 5 AND status = 'PENDING';     -- 1 row affected

UPDATE employees
SET status = 'ON_LEAVE'
WHERE emp_id = 9;                               -- 1 row affected

-- Verificăm înainte de confirmare
SELECT l.leave_id, l.status, e.status AS emp_status
FROM leave_requests l JOIN employees e ON e.emp_id = l.emp_id
WHERE l.leave_id = 5;

COMMIT;      -- sau ROLLBACK; dacă rezultatul nu este cel așteptat
```

### 5.2 SAVEPOINT: puncte de revenire în interiorul tranzacției

Într-o tranzacție lungă poți marca puncte intermediare și reveni doar până la ele:

```sql
START TRANSACTION;
INSERT INTO projects (name, client, start_date, budget)
VALUES ('Payroll Audit', 'Intern', '2026-04-01', 90000);
SAVEPOINT dupa_proiect;

INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (99, LAST_INSERT_ID(), 'QA Engineer', 100, '2026-04-01');   -- eroare 1452: angajatul 99 nu există

ROLLBACK TO SAVEPOINT dupa_proiect;   -- anulăm doar alocarea greșită, proiectul rămâne
COMMIT;
```

### 5.3 Ce comenzi „închid” singure tranzacția

Atenție la o capcană legată de Sesiunea 12: comenzile **DDL** (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) fac în MySQL un **commit implicit**. Dacă rulezi în mijlocul unei tranzacții un `TRUNCATE`, toate modificările de dinainte sunt confirmate automat, iar `ROLLBACK`-ul de după nu mai are ce anula.

| Comandă | Poate fi anulată cu ROLLBACK? | Observație |
|---|---|---|
| `INSERT`, `UPDATE`, `DELETE` | Da | Doar dacă autocommit este oprit sau ești într-o tranzacție |
| `TRUNCATE`, `DROP`, `CREATE`, `ALTER` | Nu (MySQL) | Commit implicit, inclusiv pentru tot ce era înainte |
| `COMMIT` | Nu | Este, prin definiție, definitiv |
| Deconectare / pană înainte de `COMMIT` | – | SGBD-ul face automat ROLLBACK |

### 5.4 Concurența: când doi utilizatori modifică aceleași date

Proprietatea **I** din ACID, **izolarea**, este cea mai subtilă. Ce se întâmplă când doi operatori HR modifică același angajat în același timp?

![Fig. 8 — Problema „actualizării pierdute” (lost update)](/images/sessions/masterclass-qa-manual/qa_s13/fig08_lost_update.png)
<span class="image-caption">**Fig. 8** — Problema „actualizării pierdute” (lost update):</span>

- **Ora 10:00:** Operatorul A și operatorul B deschid fișa lui George Tudor, care are salariul 8.200.
- **Ora 10:01:** A calculează în aplicație o mărire de 10% și salvează 9.020.
- **Ora 10:02:** B, care vede încă 8.200 pe ecran, adaugă un bonus de 500 și salvează 8.700.
- **Rezultatul:** Mărirea lui A s-a pierdut complet. Nicio eroare, niciun mesaj.
- **Soluțiile:** Calculul făcut în SQL (`SET salary = salary + 500`), blocarea rândului (`SELECT ... FOR UPDATE`) sau verificarea versiunii (*optimistic locking*, cu o coloană `version` sau `updated_at`).

SGBD-urile oferă mai multe **niveluri de izolare**, care stabilesc cât de mult „se văd” între ele tranzacțiile simultane:

| Nivel de izolare | Dirty read (citești date necomise) | Non-repeatable read (aceeași citire, alt rezultat) | Phantom read (apar rânduri noi) |
|---|---|---|---|
| `READ UNCOMMITTED` | Posibil | Posibil | Posibil |
| `READ COMMITTED` (implicit în PostgreSQL, SQL Server, Oracle) | Nu | Posibil | Posibil |
| `REPEATABLE READ` (implicit în MySQL InnoDB) | Nu | Nu | Posibil teoretic (InnoDB îl previne în majoritatea cazurilor) |
| `SERIALIZABLE` | Nu | Nu | Nu |

```sql
-- Verifică nivelul curent de izolare
SELECT @@transaction_isolation;      -- REPEATABLE-READ (MySQL implicit)

-- Blochează rândul pentru citire și modificare (ceilalți așteaptă până la COMMIT)
START TRANSACTION;
SELECT salary FROM employees WHERE emp_id = 9 FOR UPDATE;
UPDATE employees SET salary = salary + 500 WHERE emp_id = 9;
COMMIT;
```

::: tip 💡 Analogia QualiAdept: „Seiful cu două chei”
O tranzacție seamănă cu deschiderea unui seif bancar. Funcționarul intră, numără banii, mută un teanc dintr-un compartiment în altul și abia la final închide ușa și semnează registrul (`COMMIT`). Dacă alarma sună în timpul operațiunii, procedura cere ca totul să fie pus înapoi exact cum era (`ROLLBACK`). Iar cât timp un funcționar este înăuntru, al doilea așteaptă la ușă (blocarea rândului): dacă ar intra amândoi și ar număra simultan aceiași bani, fiecare ar trage altă concluzie despre totalul din seif.
:::

---

![Foto 3 — Ușă de seif bancar](/images/sessions/masterclass-qa-manual/photos/qa_s13_vault.jpg)
<span class="image-caption">**Foto 3** — Ușa unui seif bancar: o metaforă bună pentru tranzacții. Ușa se deschide, operațiunile se fac în izolare, iar la final se confirmă sau se anulează totul. Sursa: Hallsafe, Wikimedia Commons, licență CC BY-SA 4.0</span>

![Foto 4 — Jim Gray](/images/sessions/masterclass-qa-manual/photos/qa_s13_jim_gray.jpg)
<span class="image-caption">**Foto 4** — Jim Gray (1944–dispărut pe mare în 2007), cercetătorul care a formalizat conceptul de tranzacție. A primit Premiul Turing în 1998 pentru contribuțiile la bazele de date și procesarea tranzacțiilor. Sursa: Microsoft Research, Wikimedia Commons, licență CC BY-SA 3.0 US</span>

::: warning 🕵️ Ochiul de Tester: „Testul cu două browsere”
Defectele de concurență nu apar niciodată când testezi singur, într-un singur tab. Pentru a le provoca, deschide aplicația în **două browsere diferite** (sau într-o fereastră normală și una privată), autentificat cu doi utilizatori. Scenarii clasice: doi manageri aprobă și resping simultan aceeași cerere de concediu, doi operatori editează aceeași fișă de angajat și apasă „Save” la câteva secunde distanță, iar un utilizator apasă de două ori rapid pe „Submit”. După fiecare scenariu, verifică în baza de date: ce stare finală a rămas? Există rânduri duplicate? A fost pierdută vreo modificare fără niciun avertisment?
:::

---

::: info 🧪 Exercițiu de reflexie
Deschide două ferestre de interogare în MySQL Workbench (două conexiuni separate). În prima, pornește o tranzacție și modifică salariul angajatului 10, fără `COMMIT`. În a doua, citește salariul aceluiași angajat. Ce vezi? Apoi încearcă să îl modifici și din a doua fereastră. Ce se întâmplă și de ce? Ce se schimbă după ce dai `COMMIT` în prima fereastră?
:::

---


<InteractiveChallenge id="qa-s13-2" />

## Capitolul 6: Testarea integrității datelor 🔍

::: info 🧠 Perspectivă
Am învățat să scriem date. Acum ajungem la motivul principal pentru care un tester învață SQL: **verificarea** datelor. Testarea integrității datelor (*data integrity testing*) răspunde la întrebarea: „După toate operațiile făcute de aplicație, datele sunt încă corecte, complete și coerente?”. Este testarea care prinde defectele pe care niciun ecran nu le arată.
:::

### 6.1 Cele patru tipuri de integritate

![Fig. 9 — Cele patru tipuri de integritate a datelor](/images/sessions/masterclass-qa-manual/qa_s13/fig09_tipuri_integritate.png)
<span class="image-caption">**Fig. 9** — Cele patru tipuri de integritate a datelor:</span>

- **Integritatea entității:** Fiecare rând este unic și identificabil (cheie primară, fără duplicate logice).
- **Integritatea referențială:** Fiecare trimitere duce la un rând existent (chei străine, fără orfani).
- **Integritatea domeniului:** Fiecare valoare este validă pentru coloana ei (tip, interval, listă permisă, format).
- **Integritatea de business:** Datele respectă regulile specifice aplicației, care adesea **nu** pot fi exprimate prin constrângeri (de exemplu: „numărul de zile al unui concediu corespunde intervalului de date”).

### 6.2 Fluxul de verificare UI → baza de date

![Fig. 10 — Fluxul de verificare: acțiune în UI, interogare în baza de date, comparație](/images/sessions/masterclass-qa-manual/qa_s13/fig10_ui_db_verificare.png)
<span class="image-caption">**Fig. 10** — Fluxul de verificare: acțiune în UI, interogare în baza de date, comparație:</span>

- **1. Starea inițială:** Rulezi interogările de bază („câte cereri are angajatul 8?”) și notezi rezultatele.
- **2. Acțiunea:** Execuți pasul de test în UI sau prin API (de exemplu, creezi o cerere de concediu).
- **3. Verificarea:** Rulezi din nou interogările și compari rezultatele cu **rezultatul așteptat**, scris în cazul de test.
- **4. Efectele secundare:** Verifici și tabelele care **nu** ar fi trebuit să se schimbe.
- **Rezultatul:** Testul trece doar dacă și UI-ul, și baza de date arată starea corectă.

### 6.3 Biblioteca de interogări de integritate

Iată un set de verificări pe care le poți rula pe `qualiadept_hr` (și, adaptate, pe orice proiect). Fiecare interogare ar trebui să întoarcă **0 rânduri** într-o bază de date sănătoasă:

```sql
-- 1. Duplicate logice: același e-mail scris cu litere mari/mici diferite
SELECT LOWER(email) AS email_normalizat, COUNT(*) AS aparitii
FROM employees
GROUP BY LOWER(email)
HAVING COUNT(*) > 1;

-- 2. Orfani: cereri de concediu ale unor angajați inexistenți
SELECT l.leave_id, l.emp_id
FROM leave_requests l
LEFT JOIN employees e ON e.emp_id = l.emp_id
WHERE e.emp_id IS NULL;

-- 3. Regulă de business: o cerere aprobată trebuie să aibă un aprobator
SELECT leave_id, status, approved_by
FROM leave_requests
WHERE status = 'APPROVED' AND approved_by IS NULL;

-- 4. Regulă de business: nimeni nu își aprobă singur concediul
SELECT leave_id, emp_id, approved_by
FROM leave_requests
WHERE approved_by = emp_id;

-- 5. Regulă de business: alocarea totală a unui angajat nu depășește 100%
SELECT emp_id, SUM(allocation_pct) AS alocare_totala
FROM employee_projects
GROUP BY emp_id
HAVING SUM(allocation_pct) > 100;

-- 6. Consistență: numărul de zile nu poate depăși intervalul calendaristic
SELECT leave_id, start_date, end_date, days,
       DATEDIFF(end_date, start_date) + 1 AS zile_calendaristice
FROM leave_requests
WHERE days > DATEDIFF(end_date, start_date) + 1;

-- 7. Angajați plecați care sunt încă alocați pe proiecte active
SELECT e.emp_id, e.first_name, e.last_name, ep.project_id
FROM employees e
JOIN employee_projects ep ON ep.emp_id = e.emp_id
JOIN projects p ON p.project_id = ep.project_id
WHERE e.status = 'TERMINATED'
  AND (p.end_date IS NULL OR p.end_date >= CURDATE());
```

> 💡 **Știai că?** Pe datele din `SAMPLE_DB.sql`, interogarea 5 nu întoarce niciun rând, dar dacă aloci încă un proiect angajatului 8 (Ana Marin are deja 50% + 50%), regula se încalcă. Baza de date nu te oprește, pentru că o constrângere `CHECK` nu poate verifica sume pe mai multe rânduri. Asemenea reguli trebuie implementate în aplicație și, deci, testate explicit.

### 6.4 Gestionarea datelor de test: pregătire, execuție, verificare, curățare

![Fig. 11 — Ciclul de viață al datelor de test](/images/sessions/masterclass-qa-manual/qa_s13/fig11_ciclu_date_test.png)
<span class="image-caption">**Fig. 11** — Ciclul de viață al datelor de test:</span>

- **Setup (pregătire):** Un script inserează exact datele necesare testului, marcate clar (domeniul `@test.qualiadept.eu`, prefixul `QA_` în nume).
- **Execute (execuție):** Rulezi testul, manual sau automat.
- **Verify (verificare):** Interogările de integritate compară starea finală cu cea așteptată.
- **Teardown (curățare):** Un script șterge datele de test, în ordinea corectă (copiii întâi), lăsând mediul curat pentru următorul tester.
- **Regula:** Fiecare test își creează propriile date și nu depinde de datele lăsate de alt test.

```sql
-- TEARDOWN: ștergem tot ce au creat testele, în ordine sigură
START TRANSACTION;
DELETE lr FROM leave_requests lr
JOIN employees e ON e.emp_id = lr.emp_id
WHERE e.email LIKE '%@test.qualiadept.eu';

DELETE FROM employees WHERE email LIKE '%@test.qualiadept.eu';   -- detaliile și alocările pleacă în cascadă
DELETE FROM projects  WHERE name LIKE 'QA\_%';

SELECT COUNT(*) FROM employees WHERE email LIKE '%@test.qualiadept.eu';   -- așteptat: 0
COMMIT;
```

### 6.5 Când datele introduse devin cod: SQL injection

Ultimul subiect de integritate este și o problemă de securitate. Dacă aplicația construiește comenzile SQL prin **lipirea textului introdus de utilizator**, un text special construit poate schimba sensul comenzii.

![Fig. 12 — SQL injection: textul utilizatorului devine parte din comandă](/images/sessions/masterclass-qa-manual/qa_s13/fig12_sql_injection.png)
<span class="image-caption">**Fig. 12** — SQL injection: textul utilizatorului devine parte din comandă:</span>

- **Codul vulnerabil:** `"SELECT * FROM employees WHERE last_name = '" + input + "'"`.
- **Input normal:** `Marin` → interogarea caută angajatul Marin.
- **Input malițios:** `' OR '1'='1` → condiția devine mereu adevărată, iar interogarea întoarce **toți** angajații.
- **Soluția:** Interogări parametrizate (*prepared statements*): valoarea este trimisă separat de comandă și nu poate fi interpretată niciodată ca SQL.
- **Pentru tester:** Încearcă în câmpurile de căutare și în formulare caractere precum `'`, `"`, `;` și `--`. O eroare SQL afișată în pagină este deja un semnal de alarmă.

::: warning 🕵️ Ochiul de Tester: „Apostroful care a stricat căutarea”
Cel mai simplu test de securitate pe care îl poate face orice tester manual: caută în OrangeHRM un angajat cu numele `O'Brien` (sau adaugă unul). Dacă aplicația afișează o eroare, nu găsește nimic deși angajatul există sau, mai grav, afișează un mesaj care conține fragmente de SQL, ai găsit un defect care trebuie raportat imediat, cu prioritate ridicată și etichetat ca problemă de securitate. Este exact defectul din spatele unuia dintre cele mai mari furturi de date din istorie, despre care vorbim în Capitolul Bonus.
:::

---

::: info 🧪 Exercițiu de reflexie
Alege un scenariu din modulul „Leave” al OrangeHRM (de exemplu: „un angajat anulează o cerere de concediu aprobată”). Scrie pentru el: (1) interogările pentru starea inițială, (2) pașii din UI, (3) rezultatul așteptat în fiecare tabel afectat și (4) cel puțin o verificare pentru un tabel care **nu** ar trebui să se schimbe.
:::

---

## Capitolul 7: Laboratorul complet și recapitularea 🧪

::: info 🧠 Perspectivă
Punem acum totul cap la cap într-un scenariu de business complet: angajarea unui nou tester în echipa QA, de la crearea fișei până la prima cerere de concediu, totul într-o tranzacție verificată pas cu pas. Este exact tipul de scenariu pe care îl vei pregăti și verifica în proiectul final al cursului.
:::

### 7.1 Scenariul „Bun venit în echipă!”

```sql
USE qualiadept_hr;
START TRANSACTION;

-- 1. Fișa angajatului
INSERT INTO employees (first_name, last_name, email, phone, hire_date, salary, dept_id, manager_id)
VALUES ('Teodora', 'Mureșan', 'teodora.muresan@test.qualiadept.eu', '0722999001',
        '2026-12-01', 7800.00, 2, 2);
SET @emp = LAST_INSERT_ID();

-- 2. Datele personale (relația 1:1)
INSERT INTO employee_details (emp_id, national_id, birth_date, address, emergency_contact)
VALUES (@emp, '2990101400777', '1999-01-01', 'Str. Calității 15, București', 'Dan Mureșan 0733999001');

-- 3. Alocarea pe un proiect (relația N:N)
INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (@emp, 1, 'QA Engineer', 100, '2026-12-01');

-- 4. Prima cerere de concediu (relația 1:N)
INSERT INTO leave_requests (emp_id, leave_type, start_date, end_date, days)
VALUES (@emp, 'ANNUAL', '2026-12-28', '2026-12-31', 4);

-- 5. Verificarea completă înainte de COMMIT
SELECT e.emp_id, e.first_name, e.status, d.national_id,
       ep.project_id, ep.allocation_pct, l.status AS leave_status, l.approved_by
FROM employees e
JOIN employee_details  d  ON d.emp_id  = e.emp_id
JOIN employee_projects ep ON ep.emp_id = e.emp_id
JOIN leave_requests    l  ON l.emp_id  = e.emp_id
WHERE e.emp_id = @emp;
-- Așteptat: status ACTIVE (DEFAULT), leave_status PENDING (DEFAULT), approved_by NULL

COMMIT;   -- sau ROLLBACK, dacă ai rulat doar ca exercițiu
```

### 7.2 Diferențe față de PostgreSQL

| Aspect | MySQL 8 | PostgreSQL |
|---|---|---|
| Începutul tranzacției | `START TRANSACTION` sau `BEGIN` | `BEGIN` sau `START TRANSACTION` |
| ID-ul inserat | `LAST_INSERT_ID()` | `INSERT ... RETURNING emp_id` |
| Upsert | `ON DUPLICATE KEY UPDATE` | `ON CONFLICT (col) DO UPDATE` |
| Ignorarea duplicatelor | `INSERT IGNORE` | `ON CONFLICT DO NOTHING` |
| UPDATE cu alt tabel | `UPDATE t1 JOIN t2 ON ... SET ...` | `UPDATE t1 SET ... FROM t2 WHERE ...` |
| Izolare implicită | `REPEATABLE READ` | `READ COMMITTED` |
| `TRUNCATE` în tranzacție | Commit implicit | Poate fi anulat cu `ROLLBACK` |

### 7.3 Recapitulare

| Comandă / concept | Ce reții | Ce testezi |
|---|---|---|
| `INSERT` | Listă explicită de coloane, părinții întâi | Constrângeri, valori implicite, date-limită |
| `LAST_INSERT_ID()` | ID-ul generat în sesiunea curentă | Inserarea corectă a rândurilor dependente |
| `UPDATE` | `WHERE` obligatoriu, „SELECT înainte” | Rândurile afectate, efectele secundare |
| `DELETE` | Efecte în cascadă nevăzute | CASCADE / SET NULL, soft vs. hard delete |
| Tranzacții | `START`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Atomicitatea scenariilor din mai mulți pași |
| Concurență | Lost update, niveluri de izolare | Testul cu două browsere, dublu-click |
| Integritatea datelor | Entitate, referențială, domeniu, business | Biblioteca de interogări „0 rânduri” |
| Date de test | Setup, execute, verify, teardown | Date marcate, curățare completă |
| SQL injection | Textul utilizatorului nu este cod | Apostrof, ghilimele, `--` în formulare |

**🎯 Misiunea practică a Sesiunii 13:**

1. Rulează scenariul din 7.1 cu `ROLLBACK` la final și verifică după aceea că nu a rămas niciun rând cu e-mailul `@test.qualiadept.eu`.
2. Rulează biblioteca de interogări din 6.3 pe baza inițială și notează rezultatele. Apoi introdu intenționat, prin DML, câte o încălcare pentru fiecare regulă și verifică dacă interogarea o detectează.
3. Reproduce problema „lost update” din Fig. 8 cu două conexiuni în MySQL Workbench, apoi rezolv-o cu `SELECT ... FOR UPDATE`.
4. Scrie **șase cazuri de test** pentru aprobarea unei cereri de concediu în OrangeHRM, fiecare cu verificarea în baza de date: aprobare normală, respingere, aprobare dublă simultană, aprobarea propriei cereri, aprobarea unei cereri anulate și aprobarea de către un utilizator fără drepturi.

---

## Capitolul Bonus: Când o singură comandă a schimbat totul 📜

::: info 🧠 Perspectivă
Cele trei povești de mai jos au în comun o singură comandă care a modificat sau a șters date: o valoare introdusă în câmpul greșit, o ștergere recursivă rulată în locul greșit și un text care a devenit cod. Fiecare dintre ele a costat milioane și a schimbat felul în care industria se gândește la siguranța datelor.
:::

### B.1 Samsung Securities: 2,8 miliarde de „acțiuni fantomă” (2018)

Pe 6 aprilie 2018, un angajat al companiei de brokeraj Samsung Securities din Coreea de Sud trebuia să înregistreze plata unui dividend pentru acțiunile deținute de angajați prin planul intern al firmei: **1.000 de woni pe acțiune**. Din greșeală, a introdus valoarea în câmpul care emitea **acțiuni**, nu bani. Sistemul a creat aproximativ **2,8 miliarde de acțiuni noi**, de peste 30 de ori mai multe decât numărul total de acțiuni emise de companie, cu o valoare teoretică de peste 100 de miliarde de dolari.

Mai grav, acțiunile „fantomă” au putut fi tranzacționate imediat. În aproximativ o jumătate de oră, câteva zeci de angajați au vândut milioane de acțiuni pe piață, iar prețul acțiunii a scăzut puternic în acea zi. Incidentul a dus la demisii, amenzi și o revizuire a controalelor interne de către autoritățile de reglementare.

**Lecția pentru QA:** o singură operație de tip `INSERT`/`UPDATE`, fără validări de bun-simț, poate crea date imposibile. Cazurile de test derivate sunt de tip „plauzibilitate”: poate o operație să creeze mai multe acțiuni decât există? Poate un singur angajat să primească un salariu de 1.000 de ori mai mare decât media? Există o aprobare în doi pași (principiul „patru ochi”) pentru operațiile cu impact mare? Iar interogările de integritate de business din Capitolul 6 sunt exact instrumentul care ar fi semnalat anomalia.

### B.2 „Toy Story 2” și comanda care a șters filmul (1998)

În 1998, în timpul producției filmului „Toy Story 2”, cineva de la Pixar a rulat accidental, pe serverul cu fișierele filmului, o comandă de ștergere recursivă (`rm -r -f *`) într-un director foarte apropiat de rădăcină. Personajele, decorurile și scenele animate au început să dispară sub ochii echipei. Până când serverul a fost oprit, conform relatărilor membrilor echipei, **aproximativ 90%** din munca la film fusese ștearsă.

Copiile de siguranță ar fi trebuit să rezolve problema, dar echipa a descoperit atunci că sistemul de backup **nu funcționa corect de o vreme**. Filmul a fost salvat de o întâmplare: directoarea tehnică Galyn Susman lucra de acasă, după nașterea copilului ei, și avea pe calculatorul personal o copie aproape completă a fișierelor. Calculatorul a fost înfășurat în pături și adus cu grijă la studio, iar datele au fost restaurate.

**Lecția pentru QA:** un backup care nu a fost niciodată **restaurat** este doar o speranță. Testarea procedurilor de recuperare face parte din testarea unui sistem: cât durează restaurarea, ce date se pierd (*RPO, Recovery Point Objective*), cât timp este sistemul indisponibil (*RTO, Recovery Time Objective*)? Iar regula „SELECT înainte de DELETE” are un echivalent în orice context: verifică întotdeauna **unde** ești înainte să ștergi.

![Foto 5 — Arhivă de cartele perforate IBM](/images/sessions/masterclass-qa-manual/photos/qa_s13_card_storage.jpg)
<span class="image-caption">**Foto 5** — O arhivă de cartele perforate IBM: înainte de discuri și benzi, „backup-ul” însemna rafturi întregi de cartele, păstrate în dublu exemplar. Sursa: NARA, Wikimedia Commons, domeniu public</span>

### B.3 Heartland Payment Systems și „Little Bobby Tables” (2007–2008)

În 2007, desenul satiric xkcd numărul 327, „Exploits of a Mom”, a făcut celebră o mamă care și-a botezat fiul `Robert'); DROP TABLE Students;--`. Când școala a introdus numele copilului în baza de date, textul a fost interpretat ca o comandă SQL și tabelul cu elevi a fost șters. Gluma a devenit atât de populară încât „Bobby Tables” este și astăzi numele folosit în industrie pentru SQL injection.

Doar un an mai târziu, în 2008, realitatea a depășit gluma. Atacatorii au pătruns în rețeaua companiei americane **Heartland Payment Systems**, unul dintre cei mai mari procesatori de plăți cu cardul din SUA, folosind inițial o vulnerabilitate de tip **SQL injection** într-o aplicație web. De acolo, au instalat programe care interceptau datele cardurilor în timpul procesării. Incidentul, făcut public în ianuarie 2009, a expus datele a aproximativ **130 de milioane de carduri** și a costat compania sute de milioane de dolari în despăgubiri și amenzi.

**Lecția pentru QA:** orice câmp în care utilizatorul poate scrie este o „ușă” către baza de date. Testele cu apostrof, ghilimele, punct și virgulă și comentarii SQL (`--`) trebuie să facă parte din setul standard de date de test al oricărui formular, alături de diacritice și emoji. Iar un mesaj de eroare care expune fragmente de SQL nu este „doar un mesaj urât”: este o hartă oferită gratuit unui atacator.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei povești, scrie un singur caz de test care, rulat la momentul potrivit, ar fi putut semnala problema înainte să devină un incident. Ce date de test ai folosi? Ce verificare ai face în baza de date?
:::


<InteractiveChallenge id="qa-s13-3" />
