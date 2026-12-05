# Session 13: DML Practice – Populating and Modifying Data

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-13-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Download SQL Database (SAMPLE_DB.sql)</a>
</div>

In Session 12 we built the "house": databases, tables, columns and constraints. Today we furnish it and move in. **DML** (*Data Manipulation Language*) statements are the ones that add, modify and delete the **data** in tables: `INSERT`, `UPDATE` and `DELETE`. We will complement them with the tools that make these changes safe: **transactions**, with `COMMIT` and `ROLLBACK`.

For a tester, DML is not just "writing to the database". It means **preparing scenarios** that would otherwise take hours in the UI (an employee with 15 years of service, an expired leave request, a project with 50 members), **checking** what the application leaves behind after each action and **cleaning up** the test environment after each run. And at the end we will tackle one of the most important topics of database testing: **data integrity**.

---

## Chapter 1: DML – the everyday life of data ✍️

::: info 🧠 Perspective
In Session 9 we sent `POST`, `PUT`, `PATCH` and `DELETE` requests to the Simple Books API and watched the server state change. These HTTP requests never reach the tables "directly": somewhere in the back-end, each of them is turned into a DML statement. Once you understand this correspondence, you can follow a defect all the way, from the button in the UI to the row in the table.
:::

### 1.1 CRUD: the same four operations, in four languages

All business applications boil down, essentially, to four operations on data, known by the acronym **CRUD**: *Create*, *Read*, *Update*, *Delete*. Each tier of the application expresses them in its own language:

![Fig. 1 — CRUD in the UI, the API and SQL](/images/sessions/masterclass-qa-manual/qa_s13_en/fig01_crud_mapping.png)
<span class="image-caption">**Fig. 1** — CRUD in the UI, the API and SQL:</span>

- **Create:** The "Add" button in the UI → the `POST` request in the API → the `INSERT` statement in the database.
- **Read:** The list or the details page → `GET` → `SELECT` (Session 14).
- **Update:** The "Edit/Save" button → `PUT` or `PATCH` → `UPDATE`.
- **Delete:** The "Delete" button → `DELETE` → `DELETE` (or, often, an `UPDATE` that marks the row as deleted).
- **For the tester:** A defect can appear in any of the translations. For example, a `PATCH` that changes a single field may generate behind the scenes an `UPDATE` that rewrites all the columns, including with empty values.

### 1.2 Why a tester uses DML

| Situation | Without DML | With DML |
|---|---|---|
| You need 200 employees for a pagination test | 200 forms filled in by hand (hours) | An `INSERT ... SELECT` or a script (seconds) |
| You want to test an employee with 15 years of service | Impossible from the UI, the hire date cannot be in the past | `UPDATE employees SET hire_date = '2010-03-01' WHERE ...` |
| You want to see what a "REJECTED" leave request looks like | You need a manager to reject it | `UPDATE leave_requests SET status = 'REJECTED' ...` |
| Test data has piled up after 10 runs | Manual deletion, record by record | `DELETE ... WHERE email LIKE '%@test.qualiadept.eu'` |
| You check what a form saved | You trust the "Saved" message | `SELECT` and compare with the values entered |

### 1.3 The golden rule: always know where you are connected

Before any DML statement, a professional tester checks **which environment** they are in. A correct `UPDATE` statement run against the wrong database is a production incident.

```sql
SELECT DATABASE();            -- which database am I in?
SELECT @@hostname, USER();    -- on which server and as which user?
SELECT @@autocommit;          -- 1 = every statement is saved immediately
```

::: tip 💡 QualiAdept Analogy: "The account ledger"
In the old days, every shop had an **account ledger**: a thick notebook in which the bookkeeper wrote every incoming and outgoing payment in ink. `INSERT` means writing a new line. `UPDATE` means correcting an existing line, and an honest bookkeeper doesn't use an eraser, but strikes through with a line and writes the new value next to it, with the date and a signature. `DELETE` means tearing a page out of the ledger, which an auditor would never accept without an explanation. Modern databases have kept this discipline: change logs (*audit logs*), logical deletion (*soft delete*) and transactions closed with the "signature" `COMMIT`.
:::

---

![Photo 1 — A 19th-century business ledger](/images/sessions/masterclass-qa-manual/photos/qa_s13_ledger.jpg)
<span class="image-caption">**Photo 1** — A page from a 19th-century business ledger: each line is a "record", each column a "field", and corrections are made visibly, not by erasing. Source: DPLA / unknown author, Wikimedia Commons, public domain</span>

::: warning 🕵️ The Tester's Eye: "Same result, different statement"
In OrangeHRM, when you delete an employee from PIM, the application does not necessarily run a `DELETE` on the employees table. Many business applications only mark the row as "deleted" (for example, by filling in a `deleted_at` or `purged_at` column), to keep the history for audits and payroll reports. As a tester, ask the team which strategy is used, because it completely changes the test cases: if deletion is logical, the employee must no longer appear in **any** list, search or report, but must still exist in the database.
:::

---

## Chapter 2: INSERT – adding data 📥

::: info 🧠 Perspective
In Session 12 we saw that a table's structure defines which data is allowed. `INSERT` is the moment the structure is put to the test: every new row must pass all the constraints. This makes `INSERT` an excellent tool for negative tests: you can directly try values the UI would never let you enter.
:::

### 2.1 Inserting a single row

The recommended form of the statement specifies **the list of columns explicitly**:

```sql
USE qualiadept_hr;

INSERT INTO departments (name, location)
VALUES ('Data Analytics', 'Brașov');
```

Why the column list? Because there is also a short form, without columns (`INSERT INTO departments VALUES (6, 'Data Analytics', 'Brașov', NOW());`), which depends on the **order** of the columns in the table. If tomorrow someone adds a new column, the script using the short form breaks. The explicit-column form is more robust and easier to read.

Columns not in the list receive their default value (`DEFAULT`) or `NULL`. In the example above, `dept_id` is generated automatically by `AUTO_INCREMENT`, and `created_at` receives the current date and time.

### 2.2 Inserting several rows at once

```sql
INSERT INTO employees
    (first_name, last_name, email, phone, hire_date, salary, dept_id, manager_id, status)
VALUES
    ('Ioana',  'Radu',    'ioana.radu@test.qualiadept.eu',   '0722111001', '2026-01-12', 7400.00, 2, 2, 'ACTIVE'),
    ('Mihnea', 'Sârbu',   'mihnea.sarbu@test.qualiadept.eu', NULL,         '2026-01-12', 7400.00, 2, 2, 'ACTIVE'),
    ('Ștefan', 'Țurcanu', 'stefan.turcanu@test.qualiadept.eu','0722111003', '2026-02-02', 8100.00, 1, 1, 'ACTIVE');
```

Note the e-mail domain `@test.qualiadept.eu`. It is a simple and very useful convention: **all data created by testers is tagged**, so it can be found and deleted easily at the end, without the risk of touching the environment's "real" data.

### 2.3 Which ID did my row get?

After inserting into a table with `AUTO_INCREMENT`, the `LAST_INSERT_ID()` function returns the ID generated in **the current session**. It is exactly what you need to then insert dependent rows:

```sql
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Alina', 'Voicu', 'alina.voicu@test.qualiadept.eu', '2026-03-02', 7900.00, 2);

SET @new_emp = LAST_INSERT_ID();          -- store the ID in a session variable

INSERT INTO employee_details (emp_id, national_id, birth_date, address)
VALUES (@new_emp, '2950505400999', '1995-05-05', 'Str. Testului 1, București');

INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (@new_emp, 1, 'QA Engineer', 100, '2026-03-02');
```

> 💡 **Did you know?** `LAST_INSERT_ID()` is safe even if hundreds of other users insert into the same table at the same time: the value is kept separately for each connection. Using `SELECT MAX(emp_id) FROM employees` instead is a classic mistake, because you may get the ID inserted by someone else in the meantime.

### 2.4 Order matters: parents first, then children

Foreign keys impose a strict order on inserts. You cannot insert a leave request for an employee who does not exist yet, and the employee cannot point to a department that does not exist yet.

![Fig. 2 — The insert order imposed by foreign keys](/images/sessions/masterclass-qa-manual/qa_s13_en/fig02_ordine_insert.png)
<span class="image-caption">**Fig. 2** — The insert order imposed by foreign keys:</span>

- **Level 1:** Tables without foreign keys (`departments`, `projects`) are populated first.
- **Level 2:** `employees`, which points to `departments` (and to itself, for managers, so managers are inserted before their subordinates).
- **Level 3:** Tables pointing to `employees`: `employee_details`, `employee_projects`, `leave_requests`.
- **When deleting:** The order is reversed, from the bottom up, except where `ON DELETE CASCADE` does the job automatically.
- **The typical error:** The wrong order produces `Error 1452: Cannot add or update a child row: a foreign key constraint fails`.

### 2.5 INSERT ... SELECT: copying data from one table to another

Sometimes you want to create test data based on existing data. `INSERT ... SELECT` inserts the result of a query:

```sql
-- Archive all leave requests from 2025 into a separate table
CREATE TABLE leave_requests_archive LIKE leave_requests;

INSERT INTO leave_requests_archive
SELECT * FROM leave_requests
WHERE YEAR(start_date) = 2025;

-- How many rows did we copy? It must match the number at the source
SELECT COUNT(*) FROM leave_requests_archive;
SELECT COUNT(*) FROM leave_requests WHERE YEAR(start_date) = 2025;
```

The two numbers at the end are the simplest **reconciliation test** (which we discussed in the Bonus Chapter of Session 11): the source and the destination must have the same number of rows.

### 2.6 INSERT IGNORE and "upsert": convenient but dangerous

MySQL offers two variants that handle duplicates automatically:

```sql
-- INSERT IGNORE: if the row would break a unique key, it is silently ignored
INSERT IGNORE INTO departments (name, location) VALUES ('Sales', 'Constanța');
-- 0 rows affected, 1 warning (Duplicate entry 'Sales')

-- Upsert: insert if it doesn't exist, update if it does
INSERT INTO departments (name, location) VALUES ('Sales', 'Constanța')
ON DUPLICATE KEY UPDATE location = VALUES(location);
-- 2 rows affected: the existing row was updated
```

Both are useful in import scripts, but they hide errors. `INSERT IGNORE` can also ignore other problems (for example, data conversions), not just duplicates. When you test a CSV import, check whether the application uses these variants and what it reports to the user: an import that says "1,000 rows imported successfully" when, in fact, 37 were silently ignored is a serious defect.

![Photo 2 — The IBM 029 card punch](/images/sessions/masterclass-qa-manual/photos/qa_s13_keypunch.jpg)
<span class="image-caption">**Photo 2** — The IBM 029 card punch (1964): for decades, "INSERT" was done at a keyboard like this one, one card per record. A typo meant redoing the card from scratch. Source: Joe Mabel, Wikimedia Commons, licence CC BY-SA 3.0</span>

::: warning 🕵️ The Tester's Eye: "The boundary data set, ready to run"
Keep a SQL script with "awkward employees" for your tests: a 50-character name (exactly the `VARCHAR(50)` limit), a name with diacritics and an apostrophe (`D'Ăngelo-Țepeș`), an employee with the minimum allowed salary (0.01), one with a hire date of 29 February 2024, one without a phone, one without a department and one without personal details. Run at the start of an exploratory testing session, this script gives you, within seconds, a lot of edge cases that you can then observe on every screen of the application: lists, searches, reports, exports.
:::

---

::: info 🧪 Reflection Exercise
Write a script that adds a new project, "Mobile App QA", and then assigns to it two existing employees and a new employee you create, using `LAST_INSERT_ID()`. In what order must the statements run? What error do you get if you try to assign the same employee twice to the same project? Which constraint was broken?
:::

---


<InteractiveChallenge id="qa-s13-1" />

## Chapter 3: UPDATE – modifying existing data ✏️

::: info 🧠 Perspective
If `INSERT` adds something new, `UPDATE` changes something that already exists, and therefore something someone relies on. That is why `UPDATE` is the DML statement with the greatest potential for disaster. A single missing word, `WHERE`, turns a targeted correction into a change to the whole table.
:::

### 3.1 The syntax and the vital role of WHERE

```sql
UPDATE table_name
SET column1 = value1,
    column2 = value2
WHERE condition;
```

![Fig. 3 — UPDATE with WHERE vs. UPDATE without WHERE](/images/sessions/masterclass-qa-manual/qa_s13_en/fig03_update_where.png)
<span class="image-caption">**Fig. 3** — UPDATE with WHERE vs. UPDATE without WHERE:</span>

- **With `WHERE emp_id = 9`:** Exactly one row changes, George Tudor's salary.
- **Without `WHERE`:** **All** the rows in the table change. All 15 employees get the same salary.
- **The server message:** `Rows matched: 15  Changed: 15`. Always read this message after an `UPDATE`.
- **The protection:** `SQL_SAFE_UPDATES` mode refuses an `UPDATE` or `DELETE` without a condition on a key column.

```sql
-- A single employee gets a 10% raise
UPDATE employees
SET salary = salary * 1.10
WHERE emp_id = 9;

-- Several columns at once: the employee goes on maternity leave
UPDATE employees
SET status = 'ON_LEAVE',
    phone  = '0722000077'
WHERE emp_id = 7;

-- All employees in the QA department get a 5% raise
UPDATE employees
SET salary = ROUND(salary * 1.05, 2)
WHERE dept_id = 2
  AND status = 'ACTIVE';
```

### 3.2 The "SELECT before UPDATE" technique

Experienced testers and database administrators use a simple habit that prevents almost every accident: **before any `UPDATE` or `DELETE`, run a `SELECT` with exactly the same `WHERE` condition.**

![Fig. 4 — The safe flow: SELECT → check → UPDATE → check](/images/sessions/masterclass-qa-manual/qa_s13_en/fig04_select_inainte.png)
<span class="image-caption">**Fig. 4** — The safe flow: SELECT → check → UPDATE → check:</span>

- **Step 1:** You write the condition in a `SELECT` and see exactly which rows will be affected.
- **Step 2:** You check the number of rows. Did you expect 3 and see 3? Carry on. Do you see 300? Stop.
- **Step 3:** You turn the `SELECT` into an `UPDATE`, keeping the condition identical (copy-paste, not retyping).
- **Step 4:** You compare the `Rows matched` message with the number from step 2, then check the result with a new `SELECT`.
- **Bonus:** Run everything inside a transaction (Chapter 5), so you can `ROLLBACK` if something doesn't look right.

```sql
-- Steps 1-2: which rows will be affected?
SELECT emp_id, first_name, last_name, salary
FROM employees
WHERE dept_id = 2 AND status = 'ACTIVE';     -- 5 rows in the initial database

-- Step 3: the same condition, now with UPDATE
UPDATE employees
SET salary = ROUND(salary * 1.05, 2)
WHERE dept_id = 2 AND status = 'ACTIVE';     -- Rows matched: 5  Changed: 5

-- Step 4: verification
SELECT ROW_COUNT();                           -- how many rows the last statement changed
```

### 3.3 UPDATE based on other tables

Sometimes the new value depends on data in another table. MySQL allows an `UPDATE` with a `JOIN`:

```sql
-- All employees in departments located in Iași move to ON_LEAVE status (exercise)
UPDATE employees e
JOIN departments d ON d.dept_id = e.dept_id
SET e.status = 'ON_LEAVE'
WHERE d.location = 'Iași';
```

We will fully understand `JOIN` in Session 14. For now, remember the idea: the condition can refer to columns in several linked tables.

::: tip 💡 QualiAdept Analogy: "The painter with the wrong list"
A building manager asks a painter: "Paint the door of flat 9 green." That is an `UPDATE ... WHERE flat = 9`. If the manager just says "Paint the doors green", the very conscientious painter will paint **every** door in the building. He didn't make a mistake; he did exactly what he was asked. The DBMS is this perfectly obedient painter: it never asks "are you sure you meant all the doors?". The "SELECT before" technique means walking down the corridor first and counting the doors you are about to paint.
:::

---

::: warning 🕵️ The Tester's Eye: "UPDATE as a time machine"
Many features depend on **time**: a leave request that expires after 30 days, a contract that must be renewed, a notification for a 5-year work anniversary. You can't wait five years to test the notification. With `UPDATE` you can "move" data in time: `UPDATE employees SET hire_date = DATE_SUB(CURDATE(), INTERVAL 5 YEAR) WHERE emp_id = @test_emp;`. Then you run the notifications job and check the result. Careful: note in the test report that the data was prepared via SQL, so that any defect can be reproduced by the developers.
:::

---

::: info 🧪 Reflection Exercise
Using the "SELECT before UPDATE" technique, write the statements that approve all `PENDING` leave requests of employees in the "Quality Assurance" department, with the approval given by the department manager (Elena Ionescu, `emp_id = 2`). How many rows do you expect to be changed? Check the data in `SAMPLE_DB.sql` before running.
:::

---

## Chapter 4: DELETE – deleting data 🗑️

::: info 🧠 Perspective
In Session 12 we compared `DELETE`, `TRUNCATE` and `DROP`. Now we focus on `DELETE`, the only one of them that belongs to DML and the only one that can be undone within a transaction. This is also where we will see concretely what the `CASCADE` and `SET NULL` referential actions defined in Session 11 mean.
:::

### 4.1 The syntax and the same safety rules

```sql
DELETE FROM table_name
WHERE condition;
```

All the `UPDATE` rules apply here too, perhaps even more strictly: **`SELECT` first**, a condition on a key, checking the number of rows and, ideally, an open transaction.

```sql
-- Step 1: what will we delete?
SELECT emp_id, email FROM employees
WHERE email LIKE '%@test.qualiadept.eu';

-- Step 2: delete exactly the same rows
DELETE FROM employees
WHERE email LIKE '%@test.qualiadept.eu';
```

### 4.2 The effect of foreign keys: CASCADE, SET NULL and RESTRICT in action

Let's follow what happens in the `qualiadept_hr` database when we delete "parent" rows. Run the examples inside a transaction (`START TRANSACTION;` before and `ROLLBACK;` after), so the database stays unchanged.

```sql
START TRANSACTION;

-- How many leave requests and project allocations does Cristian Stoica (emp_id = 5) have?
SELECT COUNT(*) FROM leave_requests    WHERE emp_id = 5;   -- 2
SELECT COUNT(*) FROM employee_projects WHERE emp_id = 5;   -- 2

DELETE FROM employees WHERE emp_id = 5;                    -- 1 row affected

-- ON DELETE CASCADE: the requests and allocations disappeared automatically
SELECT COUNT(*) FROM leave_requests    WHERE emp_id = 5;   -- 0
SELECT COUNT(*) FROM employee_projects WHERE emp_id = 5;   -- 0
SELECT COUNT(*) FROM employee_details  WHERE emp_id = 5;   -- 0

-- ON DELETE SET NULL: we delete the Sales department (4); employees remain, without a department
DELETE FROM departments WHERE dept_id = 4;
SELECT emp_id, first_name, dept_id FROM employees WHERE emp_id IN (4, 12, 13);  -- dept_id = NULL

ROLLBACK;   -- everything returns to the initial state
```

![Fig. 5 — What a single DELETE sets off in qualiadept_hr](/images/sessions/masterclass-qa-manual/qa_s13_en/fig05_efect_cascada.png)
<span class="image-caption">**Fig. 5** — What a single DELETE sets off in qualiadept_hr:</span>

- **The statement:** `DELETE FROM employees WHERE emp_id = 5` apparently affects a single row.
- **CASCADE (red):** The row in `employee_details`, the 2 requests in `leave_requests` and the 2 allocations in `employee_projects` are deleted automatically.
- **SET NULL (purple):** Requests Cristian **would have approved** (`approved_by = 5`) remain, but without an approver. Likewise, his subordinates would be left without a manager.
- **The server message:** It only says "1 row affected". Cascading effects **are not reported**, which is why they must be checked explicitly.

### 4.3 Hard delete vs. soft delete

In real applications, many deletions are not `DELETE`s. It is important to know which strategy the application under test uses:

![Fig. 6 — Hard delete vs. soft delete](/images/sessions/masterclass-qa-manual/qa_s13_en/fig06_soft_hard_delete.png)
<span class="image-caption">**Fig. 6** — Hard delete vs. soft delete:</span>

- **Hard delete:** The row physically disappears from the table (`DELETE`). Simple, but the history is lost.
- **Soft delete:** The row remains, but is marked (`UPDATE ... SET deleted_at = NOW()` or `status = 'TERMINATED'`). Every query in the application must filter out the marked rows.
- **The risk of soft delete:** A single query that "forgets" the filter shows deleted employees, for example in a report or a dropdown list.
- **GDPR:** The right to erasure (the "right to be forgotten") may require physical deletion or anonymisation of personal data. Soft delete alone is not enough.

In our database, employee Bogdan Lungu (`emp_id = 13`) has `status = 'TERMINATED'`: this is a form of logical deletion. He has not been deleted, but he should not appear, for example, in the list of employees a manager can assign to a new project.

::: warning 🕵️ The Tester's Eye: "Ghosts in the dropdown"
A very common bug in applications with soft delete: after an employee is marked as having left, they disappear from the main employee list (the filter was applied there), but still appear in the "Assign to" dropdown of another module, in autocomplete suggestions or in a CSV export. The test case: mark an employee as `TERMINATED` (or delete them from the UI), then check **every** place in the application where employee lists appear. And in the database, check what actually happened to the row: was it deleted or just marked?
:::

---

::: info 🧪 Reflection Exercise
In a transaction that you will roll back at the end, delete the "Mobile Banking QA" project (`project_id = 2`). How many rows disappear from `employee_projects`? Why? What would have happened if the foreign key `fk_ep_project` had been defined with `ON DELETE RESTRICT`? Write down the error message you would expect to get.
:::

---

## Chapter 5: Transactions – all or nothing 🔄

::: info 🧠 Perspective
In Session 11 we listed the ACID guarantees. Now we see them in action. A **transaction** is a group of DML statements treated as a single unit: either **all** of them are applied, or **none**. Without transactions, a power cut between two statements would leave the data in an impossible state: money withdrawn from one account but never arriving in the other.
:::

### 5.1 START TRANSACTION, COMMIT, ROLLBACK

![Fig. 7 — The flow of a transaction](/images/sessions/masterclass-qa-manual/qa_s13_en/fig07_tranzactie.png)
<span class="image-caption">**Fig. 7** — The flow of a transaction:</span>

- **`START TRANSACTION`:** Opens the transaction. From now on, changes are visible only to your session.
- **The DML statements:** `INSERT`, `UPDATE`, `DELETE`, executed one after another.
- **`COMMIT`:** Confirms all the changes. They become permanent and visible to everyone.
- **`ROLLBACK`:** Undoes all the changes since `START TRANSACTION`, as if they had never happened.
- **Error or crash:** If the session is interrupted before `COMMIT`, the DBMS automatically performs a `ROLLBACK`.

In MySQL, by default, **`autocommit` is enabled**: each DML statement is its own transaction and is committed immediately. `START TRANSACTION` suspends this behaviour until the next `COMMIT` or `ROLLBACK`.

Let's take a real business scenario from the "Leave" module: a manager approves a leave request. In the application, approval means two changes that **must** happen together: the request moves to `APPROVED`, and the employee moves to `ON_LEAVE` status.

```sql
START TRANSACTION;

UPDATE leave_requests
SET status = 'APPROVED', approved_by = 2
WHERE leave_id = 5 AND status = 'PENDING';     -- 1 row affected

UPDATE employees
SET status = 'ON_LEAVE'
WHERE emp_id = 9;                               -- 1 row affected

-- Check before confirming
SELECT l.leave_id, l.status, e.status AS emp_status
FROM leave_requests l JOIN employees e ON e.emp_id = l.emp_id
WHERE l.leave_id = 5;

COMMIT;      -- or ROLLBACK; if the result is not what you expected
```

### 5.2 SAVEPOINT: return points inside a transaction

In a long transaction you can mark intermediate points and roll back only to them:

```sql
START TRANSACTION;
INSERT INTO projects (name, client, start_date, budget)
VALUES ('Payroll Audit', 'Intern', '2026-04-01', 90000);
SAVEPOINT after_project;

INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (99, LAST_INSERT_ID(), 'QA Engineer', 100, '2026-04-01');   -- error 1452: employee 99 doesn't exist

ROLLBACK TO SAVEPOINT after_project;   -- undo only the wrong allocation, the project stays
COMMIT;
```

### 5.3 Statements that "close" a transaction by themselves

Watch out for a trap related to Session 12: **DDL** statements (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) perform an **implicit commit** in MySQL. If you run a `TRUNCATE` in the middle of a transaction, all previous changes are committed automatically, and the `ROLLBACK` afterwards has nothing left to undo.

| Statement | Can it be undone with ROLLBACK? | Note |
|---|---|---|
| `INSERT`, `UPDATE`, `DELETE` | Yes | Only if autocommit is off or you are in a transaction |
| `TRUNCATE`, `DROP`, `CREATE`, `ALTER` | No (MySQL) | Implicit commit, including everything before it |
| `COMMIT` | No | It is, by definition, final |
| Disconnect / crash before `COMMIT` | – | The DBMS performs an automatic ROLLBACK |

### 5.4 Concurrency: when two users change the same data

The **I** in ACID, **isolation**, is the most subtle property. What happens when two HR operators edit the same employee at the same time?

![Fig. 8 — The "lost update" problem](/images/sessions/masterclass-qa-manual/qa_s13_en/fig08_lost_update.png)
<span class="image-caption">**Fig. 8** — The "lost update" problem:</span>

- **10:00:** Operator A and operator B open George Tudor's record, whose salary is 8,200.
- **10:01:** A calculates a 10% raise in the application and saves 9,020.
- **10:02:** B, who still sees 8,200 on screen, adds a bonus of 500 and saves 8,700.
- **The result:** A's raise is completely lost. No error, no message.
- **The fixes:** Doing the calculation in SQL (`SET salary = salary + 500`), locking the row (`SELECT ... FOR UPDATE`) or checking the version (*optimistic locking*, with a `version` or `updated_at` column).

DBMSs offer several **isolation levels**, which determine how much simultaneous transactions "see" each other:

| Isolation level | Dirty read (reading uncommitted data) | Non-repeatable read (same read, different result) | Phantom read (new rows appear) |
|---|---|---|---|
| `READ UNCOMMITTED` | Possible | Possible | Possible |
| `READ COMMITTED` (default in PostgreSQL, SQL Server, Oracle) | No | Possible | Possible |
| `REPEATABLE READ` (default in MySQL InnoDB) | No | No | Theoretically possible (InnoDB prevents it in most cases) |
| `SERIALIZABLE` | No | No | No |

```sql
-- Check the current isolation level
SELECT @@transaction_isolation;      -- REPEATABLE-READ (MySQL default)

-- Lock the row for reading and modification (others wait until COMMIT)
START TRANSACTION;
SELECT salary FROM employees WHERE emp_id = 9 FOR UPDATE;
UPDATE employees SET salary = salary + 500 WHERE emp_id = 9;
COMMIT;
```

::: tip 💡 QualiAdept Analogy: "The vault with two keys"
A transaction is like opening a bank vault. The clerk goes in, counts the money, moves a pile from one compartment to another and only at the end closes the door and signs the register (`COMMIT`). If the alarm goes off during the operation, the procedure requires everything to be put back exactly as it was (`ROLLBACK`). And while one clerk is inside, the second waits at the door (row locking): if both went in and counted the same money at the same time, each would come to a different conclusion about the total in the vault.
:::

---

![Photo 3 — A bank vault door](/images/sessions/masterclass-qa-manual/photos/qa_s13_vault.jpg)
<span class="image-caption">**Photo 3** — A bank vault door: a good metaphor for transactions. The door opens, the operations are carried out in isolation, and at the end everything is either confirmed or cancelled. Source: Hallsafe, Wikimedia Commons, licence CC BY-SA 4.0</span>

![Photo 4 — Jim Gray](/images/sessions/masterclass-qa-manual/photos/qa_s13_jim_gray.jpg)
<span class="image-caption">**Photo 4** — Jim Gray (1944–lost at sea in 2007), the researcher who formalised the concept of the transaction. He received the Turing Award in 1998 for his contributions to databases and transaction processing. Source: Microsoft Research, Wikimedia Commons, licence CC BY-SA 3.0 US</span>

::: warning 🕵️ The Tester's Eye: "The two-browser test"
Concurrency defects never appear when you test alone, in a single tab. To provoke them, open the application in **two different browsers** (or a normal window and a private one), logged in as two users. Classic scenarios: two managers simultaneously approve and reject the same leave request, two operators edit the same employee record and click "Save" a few seconds apart, and a user double-clicks "Submit" quickly. After each scenario, check in the database: what final state remained? Are there duplicate rows? Was any change lost without a warning?
:::

---

::: info 🧪 Reflection Exercise
Open two query windows in MySQL Workbench (two separate connections). In the first, start a transaction and change the salary of employee 10, without `COMMIT`. In the second, read the salary of the same employee. What do you see? Then try to change it from the second window as well. What happens, and why? What changes after you `COMMIT` in the first window?
:::

---


<InteractiveChallenge id="qa-s13-2" />

## Chapter 6: Data integrity testing 🔍

::: info 🧠 Perspective
We have learned to write data. Now we reach the main reason a tester learns SQL: **verifying** data. Data integrity testing answers the question: "After all the operations performed by the application, is the data still correct, complete and consistent?". It is the testing that catches defects no screen shows.
:::

### 6.1 The four types of integrity

![Fig. 9 — The four types of data integrity](/images/sessions/masterclass-qa-manual/qa_s13_en/fig09_tipuri_integritate.png)
<span class="image-caption">**Fig. 9** — The four types of data integrity:</span>

- **Entity integrity:** Every row is unique and identifiable (primary key, no logical duplicates).
- **Referential integrity:** Every reference leads to an existing row (foreign keys, no orphans).
- **Domain integrity:** Every value is valid for its column (type, range, allowed list, format).
- **Business integrity:** The data respects the application's specific rules, which often **cannot** be expressed as constraints (for example: "the number of days of a leave matches the date range").

### 6.2 The UI → database verification flow

![Fig. 10 — The verification flow: action in the UI, query in the database, comparison](/images/sessions/masterclass-qa-manual/qa_s13_en/fig10_ui_db_verificare.png)
<span class="image-caption">**Fig. 10** — The verification flow: action in the UI, query in the database, comparison:</span>

- **1. The initial state:** You run the baseline queries ("how many requests does employee 8 have?") and note the results.
- **2. The action:** You perform the test step in the UI or through the API (for example, you create a leave request).
- **3. The verification:** You run the queries again and compare the results with the **expected result** written in the test case.
- **4. Side effects:** You also check the tables that should **not** have changed.
- **The result:** The test passes only if both the UI and the database show the correct state.

### 6.3 The library of integrity queries

Here is a set of checks you can run on `qualiadept_hr` (and, adapted, on any project). Each query should return **0 rows** in a healthy database:

```sql
-- 1. Logical duplicates: the same e-mail written with different upper/lower case
SELECT LOWER(email) AS normalised_email, COUNT(*) AS occurrences
FROM employees
GROUP BY LOWER(email)
HAVING COUNT(*) > 1;

-- 2. Orphans: leave requests of non-existent employees
SELECT l.leave_id, l.emp_id
FROM leave_requests l
LEFT JOIN employees e ON e.emp_id = l.emp_id
WHERE e.emp_id IS NULL;

-- 3. Business rule: an approved request must have an approver
SELECT leave_id, status, approved_by
FROM leave_requests
WHERE status = 'APPROVED' AND approved_by IS NULL;

-- 4. Business rule: nobody approves their own leave
SELECT leave_id, emp_id, approved_by
FROM leave_requests
WHERE approved_by = emp_id;

-- 5. Business rule: an employee's total allocation does not exceed 100%
SELECT emp_id, SUM(allocation_pct) AS total_allocation
FROM employee_projects
GROUP BY emp_id
HAVING SUM(allocation_pct) > 100;

-- 6. Consistency: the number of days cannot exceed the calendar range
SELECT leave_id, start_date, end_date, days,
       DATEDIFF(end_date, start_date) + 1 AS calendar_days
FROM leave_requests
WHERE days > DATEDIFF(end_date, start_date) + 1;

-- 7. Employees who have left but are still allocated to active projects
SELECT e.emp_id, e.first_name, e.last_name, ep.project_id
FROM employees e
JOIN employee_projects ep ON ep.emp_id = e.emp_id
JOIN projects p ON p.project_id = ep.project_id
WHERE e.status = 'TERMINATED'
  AND (p.end_date IS NULL OR p.end_date >= CURDATE());
```

> 💡 **Did you know?** On the `SAMPLE_DB.sql` data, query 5 returns no rows, but if you allocate one more project to employee 8 (Ana Marin already has 50% + 50%), the rule is broken. The database doesn't stop you, because a `CHECK` constraint cannot verify sums across several rows. Such rules must be implemented in the application and, therefore, tested explicitly.

### 6.4 Managing test data: setup, execution, verification, cleanup

![Fig. 11 — The test data life cycle](/images/sessions/masterclass-qa-manual/qa_s13_en/fig11_ciclu_date_test.png)
<span class="image-caption">**Fig. 11** — The test data life cycle:</span>

- **Setup:** A script inserts exactly the data the test needs, clearly tagged (the `@test.qualiadept.eu` domain, the `QA_` name prefix).
- **Execute:** You run the test, manually or automatically.
- **Verify:** The integrity queries compare the final state with the expected one.
- **Teardown:** A script deletes the test data, in the correct order (children first), leaving the environment clean for the next tester.
- **The rule:** Each test creates its own data and does not depend on data left behind by another test.

```sql
-- TEARDOWN: delete everything the tests created, in a safe order
START TRANSACTION;
DELETE lr FROM leave_requests lr
JOIN employees e ON e.emp_id = lr.emp_id
WHERE e.email LIKE '%@test.qualiadept.eu';

DELETE FROM employees WHERE email LIKE '%@test.qualiadept.eu';   -- details and allocations go by cascade
DELETE FROM projects  WHERE name LIKE 'QA\_%';

SELECT COUNT(*) FROM employees WHERE email LIKE '%@test.qualiadept.eu';   -- expected: 0
COMMIT;
```

### 6.5 When entered data becomes code: SQL injection

The last integrity topic is also a security problem. If the application builds SQL statements by **gluing together the text entered by the user**, a specially crafted text can change the meaning of the statement.

![Fig. 12 — SQL injection: user text becomes part of the statement](/images/sessions/masterclass-qa-manual/qa_s13_en/fig12_sql_injection.png)
<span class="image-caption">**Fig. 12** — SQL injection: user text becomes part of the statement:</span>

- **The vulnerable code:** `"SELECT * FROM employees WHERE last_name = '" + input + "'"`.
- **Normal input:** `Marin` → the query looks for the employee Marin.
- **Malicious input:** `' OR '1'='1` → the condition is always true, and the query returns **all** employees.
- **The fix:** Parameterised queries (*prepared statements*): the value is sent separately from the statement and can never be interpreted as SQL.
- **For the tester:** Try characters such as `'`, `"`, `;` and `--` in search fields and forms. A SQL error displayed on the page is already a warning sign.

::: warning 🕵️ The Tester's Eye: "The apostrophe that broke the search"
The simplest security test any manual tester can do: search OrangeHRM for an employee named `O'Brien` (or add one). If the application shows an error, finds nothing even though the employee exists or, worse, displays a message containing fragments of SQL, you have found a defect that must be reported immediately, with high priority and labelled as a security issue. It is exactly the defect behind one of the biggest data thefts in history, which we discuss in the Bonus Chapter.
:::

---

::: info 🧪 Reflection Exercise
Pick a scenario from OrangeHRM's "Leave" module (for example: "an employee cancels an approved leave request"). Write for it: (1) the queries for the initial state, (2) the UI steps, (3) the expected result in each affected table and (4) at least one check for a table that should **not** change.
:::

---

## Chapter 7: The complete lab and the recap 🧪

::: info 🧠 Perspective
Now we put everything together in a complete business scenario: hiring a new tester into the QA team, from creating the record to the first leave request, all inside a transaction verified step by step. It is exactly the kind of scenario you will prepare and verify in the course's final project.
:::

### 7.1 The "Welcome to the team!" scenario

```sql
USE qualiadept_hr;
START TRANSACTION;

-- 1. The employee record
INSERT INTO employees (first_name, last_name, email, phone, hire_date, salary, dept_id, manager_id)
VALUES ('Teodora', 'Mureșan', 'teodora.muresan@test.qualiadept.eu', '0722999001',
        '2026-12-01', 7800.00, 2, 2);
SET @emp = LAST_INSERT_ID();

-- 2. Personal details (the 1:1 relationship)
INSERT INTO employee_details (emp_id, national_id, birth_date, address, emergency_contact)
VALUES (@emp, '2990101400777', '1999-01-01', 'Str. Calității 15, București', 'Dan Mureșan 0733999001');

-- 3. Allocation to a project (the N:N relationship)
INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on)
VALUES (@emp, 1, 'QA Engineer', 100, '2026-12-01');

-- 4. The first leave request (the 1:N relationship)
INSERT INTO leave_requests (emp_id, leave_type, start_date, end_date, days)
VALUES (@emp, 'ANNUAL', '2026-12-28', '2026-12-31', 4);

-- 5. Full verification before COMMIT
SELECT e.emp_id, e.first_name, e.status, d.national_id,
       ep.project_id, ep.allocation_pct, l.status AS leave_status, l.approved_by
FROM employees e
JOIN employee_details  d  ON d.emp_id  = e.emp_id
JOIN employee_projects ep ON ep.emp_id = e.emp_id
JOIN leave_requests    l  ON l.emp_id  = e.emp_id
WHERE e.emp_id = @emp;
-- Expected: status ACTIVE (DEFAULT), leave_status PENDING (DEFAULT), approved_by NULL

COMMIT;   -- or ROLLBACK, if you only ran it as an exercise
```

### 7.2 Differences from PostgreSQL

| Aspect | MySQL 8 | PostgreSQL |
|---|---|---|
| Starting a transaction | `START TRANSACTION` or `BEGIN` | `BEGIN` or `START TRANSACTION` |
| The inserted ID | `LAST_INSERT_ID()` | `INSERT ... RETURNING emp_id` |
| Upsert | `ON DUPLICATE KEY UPDATE` | `ON CONFLICT (col) DO UPDATE` |
| Ignoring duplicates | `INSERT IGNORE` | `ON CONFLICT DO NOTHING` |
| UPDATE with another table | `UPDATE t1 JOIN t2 ON ... SET ...` | `UPDATE t1 SET ... FROM t2 WHERE ...` |
| Default isolation | `REPEATABLE READ` | `READ COMMITTED` |
| `TRUNCATE` in a transaction | Implicit commit | Can be undone with `ROLLBACK` |

### 7.3 Recap

| Statement / concept | What to remember | What to test |
|---|---|---|
| `INSERT` | Explicit column list, parents first | Constraints, default values, boundary data |
| `LAST_INSERT_ID()` | The ID generated in the current session | Correct insertion of dependent rows |
| `UPDATE` | `WHERE` is mandatory, "SELECT first" | Affected rows, side effects |
| `DELETE` | Unseen cascading effects | CASCADE / SET NULL, soft vs. hard delete |
| Transactions | `START`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Atomicity of multi-step scenarios |
| Concurrency | Lost update, isolation levels | The two-browser test, double-click |
| Data integrity | Entity, referential, domain, business | The "0 rows" query library |
| Test data | Setup, execute, verify, teardown | Tagged data, complete cleanup |
| SQL injection | User text is not code | Apostrophe, quotes, `--` in forms |

**🎯 Practical mission for Session 13:**

1. Run the scenario from 7.1 with `ROLLBACK` at the end, and then check that no row with the `@test.qualiadept.eu` e-mail remains.
2. Run the query library from 6.3 on the initial database and note the results. Then deliberately introduce, through DML, one violation for each rule and check whether the query detects it.
3. Reproduce the "lost update" problem from Fig. 8 with two connections in MySQL Workbench, then solve it with `SELECT ... FOR UPDATE`.
4. Write **six test cases** for approving a leave request in OrangeHRM, each with a database check: normal approval, rejection, simultaneous double approval, approving your own request, approving a cancelled request and approval by a user without permissions.

---

## Bonus Chapter: When a single statement changed everything 📜

::: info 🧠 Perspective
The three stories below have one thing in common: a single statement that modified or deleted data. A value entered in the wrong field, a recursive deletion run in the wrong place and a text that became code. Each of them cost millions and changed the way the industry thinks about data safety.
:::

### B.1 Samsung Securities: 2.8 billion "ghost shares" (2018)

On 6 April 2018, an employee of the South Korean brokerage Samsung Securities was supposed to record a dividend payment for shares held by employees through the firm's internal ownership plan: **1,000 won per share**. By mistake, he entered the value in the field that issued **shares**, not money. The system created about **2.8 billion new shares**, more than 30 times the company's total number of issued shares, with a theoretical value of over 100 billion dollars.

Worse, the "ghost" shares could be traded immediately. Within about half an hour, a few dozen employees sold millions of shares on the market, and the share price fell sharply that day. The incident led to resignations, fines and a review of internal controls by the regulators.

**The lesson for QA:** a single `INSERT`/`UPDATE`-type operation, without common-sense validation, can create impossible data. The derived test cases are "plausibility" tests: can an operation create more shares than exist? Can a single employee receive a salary 1,000 times the average? Is there a two-step approval (the "four-eyes" principle) for high-impact operations? And the business integrity queries in Chapter 6 are exactly the tool that would have flagged the anomaly.

### B.2 "Toy Story 2" and the command that deleted the film (1998)

In 1998, during the production of "Toy Story 2", someone at Pixar accidentally ran a recursive delete command (`rm -r -f *`) on the server holding the film's files, in a directory very close to the root. Characters, sets and animated scenes started disappearing before the team's eyes. By the time the server was shut down, according to accounts by members of the team, **about 90%** of the work on the film had been deleted.

The backups should have solved the problem, but the team then discovered that the backup system **had not been working properly for some time**. The film was saved by chance: technical director Galyn Susman was working from home after the birth of her child and had an almost complete copy of the files on her personal computer. The computer was wrapped in blankets and carefully brought to the studio, and the data was restored.

**The lesson for QA:** a backup that has never been **restored** is just a hope. Testing recovery procedures is part of testing a system: how long does the restore take, what data is lost (*RPO, Recovery Point Objective*), how long is the system unavailable (*RTO, Recovery Time Objective*)? And the "SELECT before DELETE" rule has an equivalent in every context: always check **where** you are before you delete.

![Photo 5 — An IBM punched-card archive](/images/sessions/masterclass-qa-manual/photos/qa_s13_card_storage.jpg)
<span class="image-caption">**Photo 5** — An IBM punched-card archive: before disks and tapes, "backup" meant entire shelves of cards, kept in duplicate. Source: NARA, Wikimedia Commons, public domain</span>

### B.3 Heartland Payment Systems and "Little Bobby Tables" (2007–2008)

In 2007, the xkcd comic number 327, "Exploits of a Mom", made famous a mother who named her son `Robert'); DROP TABLE Students;--`. When the school entered the child's name into its database, the text was interpreted as a SQL command and the students table was deleted. The joke became so popular that "Bobby Tables" is still the name used in the industry for SQL injection.

Only a year later, in 2008, reality outdid the joke. Attackers broke into the network of the American company **Heartland Payment Systems**, one of the largest card payment processors in the US, initially using a **SQL injection** vulnerability in a web application. From there, they installed programs that intercepted card data during processing. The incident, made public in January 2009, exposed the data of about **130 million cards** and cost the company hundreds of millions of dollars in compensation and fines.

**The lesson for QA:** every field the user can type into is a "door" to the database. Tests with an apostrophe, quotes, a semicolon and SQL comments (`--`) must be part of the standard test data set for any form, alongside diacritics and emoji. And an error message that exposes fragments of SQL is not "just an ugly message": it is a map handed to an attacker for free.

::: info 🧪 Reflection Exercise
For each of the three stories, write a single test case which, run at the right time, could have flagged the problem before it became an incident. What test data would you use? What check would you do in the database?
:::


<InteractiveChallenge id="qa-s13-3" />
