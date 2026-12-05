# Session 12: DDL Practice – Building the Database Structure

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-12-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Download SQL Database (SAMPLE_DB.sql)</a>
</div>

In Session 11 we learned to **read** a relational database: tables, keys, relationships, normalisation. Today we move to the other side of the table and become, for a few hours, the **architects** of the database. We will write **DDL** (*Data Definition Language*) statements that create, modify and delete the structure: databases, tables, columns, constraints and indexes.

You may be wondering: "Why would a manual tester need to create tables? That's the developers' job!". The answer has three parts. First, as a tester you will often need **your own test data and tables**, for example to prepare a scenario or reset an environment. Second, every application release often comes with **schema changes** (a new column, a new constraint), and these must be tested like any other feature. Finally, whoever understands how a table is built also understands **where boundary values hide**: the maximum length of a field, the range of a number, the format of a date. And boundary values, as you know from Session 5, are the bugs' favourite place.

---

## Chapter 1: DDL – the architect's language 🏗️

::: info 🧠 Perspective
In Session 2 we wrote a Test Plan: a document that defines the structure of the whole testing activity before execution. DDL plays the same role for data: it defines the "skeleton" the data will live in. If the skeleton is wrong (a field that is too short, a missing constraint, an unsuitable data type), no amount of well-written code will save the quality of the data.
:::

### 1.1 What DDL does and what it doesn't

DDL statements work on the **objects** of the database, not on the data inside them. The four main statements are:

| Statement | What it does | Example | Reversible? |
|---|---|---|---|
| `CREATE` | Creates a new object (database, table, index, view) | `CREATE TABLE departments (...)` | Yes, with `DROP` |
| `ALTER` | Changes the structure of an existing object | `ALTER TABLE employees ADD COLUMN ...` | Sometimes, with another `ALTER` |
| `DROP` | Deletes an object completely, with all its data | `DROP TABLE projects` | No (only from a backup) |
| `TRUNCATE` | Empties a table, keeping the structure | `TRUNCATE TABLE leave_requests` | No, in MySQL |

![Fig. 1 — The life cycle of a table through DDL statements](/images/sessions/masterclass-qa-manual/qa_s12_en/fig01_ciclul_ddl.png)
<span class="image-caption">**Fig. 1** — The life cycle of a table through DDL statements:</span>

- **CREATE:** The table is born, with columns, data types and constraints.
- **ALTER:** The table evolves with the application: new columns, new rules, new indexes.
- **TRUNCATE:** The table is emptied of data, but the structure remains.
- **DROP:** The table disappears completely. The data can only be recovered from a backup.
- **The red zone:** `DROP` and `TRUNCATE` are the riskiest operations. In MySQL they cannot be undone with `ROLLBACK`.

An important technical detail in MySQL: **every DDL statement automatically performs an implicit `COMMIT`**. This means a DDL statement cannot be "undone" within a transaction, unlike the DML statements we will study in Session 13. PostgreSQL is a pleasant exception: there, many DDL statements are transactional and can be rolled back.

### 1.2 Where and how DDL statements are run

In real projects, DDL statements reach the database in three ways:

1. **Manually, from a graphical client** (MySQL Workbench, DBeaver): useful for learning, for local environments and for quick tests.
2. **From SQL scripts** (`.sql` files, such as `SAMPLE_DB.sql`): a set of statements run together, for example to create a test environment from scratch.
3. **Through migration tools** (*database migrations*): **Flyway**, **Liquibase** or the mechanisms built into frameworks (Django, Rails, Entity Framework). Each schema change is a versioned file, for example `V7__add_phone_to_employees.sql`, applied automatically to each environment, in order.

![Fig. 2 — Schema migrations: the same structure, in the same order, in every environment](/images/sessions/masterclass-qa-manual/qa_s12_en/fig02_migratii.png)
<span class="image-caption">**Fig. 2** — Schema migrations: the same structure, in the same order, in every environment:</span>

- **The V1…V4 files:** Each schema change is a numbered step, kept in Git alongside the code.
- **The DEV → TEST → STAGING → PROD environments:** The same migrations are applied in the same order.
- **The history table:** The tool remembers which version has already been applied (Flyway uses the `flyway_schema_history` table).
- **The risk marked in red:** An environment that has "fallen behind" (for example, TEST at V3 while the code needs V4) produces errors that are hard to understand.

::: tip 💡 QualiAdept Analogy: "The architect and the house plans"
An architect doesn't build the house with their own hands. They draw the **plans**: how many rooms, what size, where the doors are, how thick the load-bearing walls are. The builders (the application) then fill the house with furniture and people (the data). **DDL is the house plan.** `CREATE` is the initial plan, `ALTER` is the renovation (you add a room, you move a wall), `TRUNCATE` means taking all the furniture out, and `DROP` means demolishing the house. A building inspector (the tester) checks the plans before people move in: if the door is too narrow for the sofa, it is much cheaper to find out on paper.
:::

---

![Photo 1 — An original architectural blueprint](/images/sessions/masterclass-qa-manual/photos/qa_s12_blueprint.jpg)
<span class="image-caption">**Photo 1** — The original blueprint of the US National Agricultural Library building: a DDL schema "on paper", defining the structure before any content exists. Source: Warner, Burns, Toan, and Lunde, Wikimedia Commons, public domain</span>

### 1.3 Naming conventions: a form of quality

The names of database objects are read by dozens of people, for years. The conventions used in our database, and in many professional teams, are:

- **`snake_case`, lower case:** `employee_details`, `hire_date`. Avoid spaces, diacritics and capital letters: on Linux, MySQL distinguishes between `Employees` and `employees` in table names.
- **Plural tables** (`employees`), **singular columns** (`email`). What you choose matters less than being **consistent**.
- **Keys:** `<singular_table>_id` for the primary key (`emp_id`, `dept_id`), and the same name for the foreign key that references it.
- **Prefixed constraints:** `pk_` (primary key), `fk_` (foreign key), `uq_` (unique), `chk_` (check), `idx_` (index). An error message saying `uq_employees_email` tells you instantly which rule was broken.

::: warning 🕵️ The Tester's Eye: "Read the migrations before the release"
In many teams, schema migrations are reviewed only by developers. A tester who reads the list of migrations in a release quickly finds test cases they would never have suspected from the requirements: "`V12__alter_employees_email_varchar_150.sql`, so the e-mail field now accepts 150 characters; has the UI been updated?", "`V13__add_not_null_to_phone.sql`, so what happens to the 2,000 existing employees without a phone?". Ask the team for access to the migrations folder. It is one of the most valuable sources of static testing (Session 3).
:::

---

## Chapter 2: CREATE – the birth of the database and its tables 🧱

::: info 🧠 Perspective
In Session 11 we saw the ER diagram of the qualiadept_hr database. Now we will turn it, step by step, from a drawing into reality. You will write by hand the statements that are in the `SAMPLE_DB.sql` file, so that you understand every word in them. By the end you will be able to read any DDL script you receive from a development team.
:::

### 2.1 CREATE DATABASE: the house the tables live in

The first statement creates the database itself. For today's exercises we will use a separate database, `qa_lab`, so that we don't damage the reference database `qualiadept_hr`.

```sql
-- Create a new database for the lab
CREATE DATABASE IF NOT EXISTS qa_lab
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- Tell the server that from now on we work in this database
USE qa_lab;

-- Check which databases exist on the server
SHOW DATABASES;
```

Two details are worth explaining, because they are frequent sources of bugs:

- **`CHARACTER SET utf8mb4`** sets the **character set**, i.e. which characters can be stored. `utf8mb4` accepts any Unicode character: Romanian diacritics (ă, â, î, ș, ț), the Cyrillic and Greek alphabets, Chinese ideograms and emoji. We will see in the Bonus Chapter why plain "utf8" in MySQL is **not** enough.
- **`COLLATE utf8mb4_0900_ai_ci`** sets the **comparison and sorting rule** (*collation*). The suffix `ai` means *accent-insensitive* (ă = a when searching), and `ci` means *case-insensitive* (A = a). So a search for "stefan" will also find "Ștefan". This behaviour may be exactly what the business wants, or it may be a bug, depending on the requirements.

> 💡 **Did you know?** The collation also affects the `UNIQUE` constraint. With a `_ci` collation, the addresses `Ana.Marin@qualiadept.eu` and `ana.marin@qualiadept.eu` are considered **identical**, so the second one will be rejected as a duplicate. With a `_bin` (binary) collation they would be considered different, and the application could create two users for the same person.

### 2.2 Anatomy of the CREATE TABLE statement

The `CREATE TABLE` statement has a fixed structure, which you will recognise in any DBMS:

![Fig. 3 — Anatomy of the CREATE TABLE statement](/images/sessions/masterclass-qa-manual/qa_s12_en/fig03_anatomia_create_table.png)
<span class="image-caption">**Fig. 3** — Anatomy of the CREATE TABLE statement:</span>

- **The table name:** `departments`, followed by parentheses containing all the definitions.
- **The column definitions:** Each has a **name**, a **data type** and, optionally, **attributes** (`NOT NULL`, `DEFAULT`, `AUTO_INCREMENT`).
- **The table constraints:** Declared after the columns, with an explicit name (`CONSTRAINT pk_departments PRIMARY KEY (dept_id)`).
- **The table options:** After the parentheses, for example `ENGINE = InnoDB`, the storage engine that supports transactions and foreign keys.
- **The commas:** They separate the items. An extra comma before the closing parenthesis is the most common syntax error beginners make.

### 2.3 The first table, step by step: departments

Let's build the `departments` table exactly as in the reference database:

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

Read "in plain English", the script says: *"Create the departments table with four columns. `dept_id` is a mandatory, auto-generated integer. `name` is mandatory, unique text of at most 60 characters. `location` is mandatory and, if not specified, automatically gets the value 'București'. `created_at` automatically gets the date and time of insertion."*

### 2.4 Inspecting the structure: DESCRIBE and SHOW CREATE TABLE

Once you have created a table, several statements let you "inspect" it. They are extremely useful to testers, because they let you check the structure **against the specification**:

```sql
SHOW TABLES;                      -- which tables exist in the current database
DESCRIBE departments;             -- columns, types, NULL, keys, defaults
SHOW CREATE TABLE departments;    -- the full statement that would recreate the table
SHOW INDEX FROM departments;      -- the indexes (including those created by PK and UNIQUE)
```

The result of `DESCRIBE departments` looks like this:

| Field | Type | Null | Key | Default | Extra |
|---|---|---|---|---|---|
| dept_id | int | NO | PRI | NULL | auto_increment |
| name | varchar(60) | NO | UNI | NULL | |
| location | varchar(60) | NO | | București | |
| created_at | datetime | NO | | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

::: warning 🕵️ The Tester's Eye: "The specification says 100, the database says 60"
The business requirement for the "Organization → Structure" module says: *"A department name can have at most 100 characters."* The UI has a field with `maxlength="100"`. You run `DESCRIBE departments` and see `varchar(60)`. You have found a defect **without running a single functional test**: a name of 61–100 characters will pass the UI but will be rejected by the database (MySQL error `1406 Data too long for column 'name'`). Or, worse, in a permissively configured database, it will be **silently truncated** to 60 characters. Checking the structure against the requirements is an excellent form of static testing.
:::

---

::: info 🧪 Reflection Exercise
Write the `CREATE TABLE` statement for a `training_courses` table with: an auto-generated ID, a mandatory and unique title (at most 120 characters), a duration in hours (mandatory), a level (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`, default `BEGINNER`) and the creation date (filled in automatically). Then check the result with `DESCRIBE`.
:::

---


<InteractiveChallenge id="qa-s12-1" />

## Chapter 3: Data types in detail – where boundary values hide 🔢

::: info 🧠 Perspective
In Session 5 we learned that bugs gather at the edges: at 17 and 18 years old, at 0 and 1, on the last day of the month. Every data type in SQL has its own edges, defined precisely in the DBMS documentation. A tester who knows them can instantly derive the values for Boundary Value Analysis, without guessing.
:::

### 3.1 Integers: choose the size of the box

| MySQL type | Storage | Signed range (SIGNED) | Unsigned range (UNSIGNED) | Used in qualiadept_hr |
|---|---|---|---|---|
| `TINYINT` | 1 byte | −128 … 127 | 0 … 255 | `allocation_pct` |
| `SMALLINT` | 2 bytes | −32,768 … 32,767 | 0 … 65,535 | `days` |
| `MEDIUMINT` | 3 bytes | −8,388,608 … 8,388,607 | 0 … 16,777,215 | – |
| `INT` | 4 bytes | −2,147,483,648 … 2,147,483,647 | 0 … 4,294,967,295 | `emp_id`, `dept_id` |
| `BIGINT` | 8 bytes | approx. −9.2 × 10^18 … 9.2 × 10^18 | 0 … approx. 1.8 × 10^19 | Very large IDs |

![Fig. 4 — Integer type ranges and the boundary values to test](/images/sessions/masterclass-qa-manual/qa_s12_en/fig04_tipuri_intregi.png)
<span class="image-caption">**Fig. 4** — Integer type ranges and the boundary values to test:</span>

- **The bars:** Each type covers a much larger range than the previous one (the scale is logarithmic).
- **The orange dots:** The classic boundary values for BVA: the minimum, the maximum and the maximum + 1.
- **The example on the right:** The `allocation_pct TINYINT` column technically accepts up to 127, but the `CHECK (allocation_pct BETWEEN 1 AND 100)` constraint narrows the business range. You test **both** limits: 0, 1, 100, 101, but also 127, 128.
- **Overflow:** Above the maximum, MySQL in strict mode returns error `1264 Out of range value`.

What happens when an ID exceeds the limit? This is not a theoretical problem. A table receiving 100 rows per second reaches the limit of a `SIGNED INT` (2.1 billion) in about 8 months. In the Bonus Chapter we will see how a famous social network "hit" this limit.

### 3.2 Decimal numbers: DECIMAL vs. FLOAT

For money, salaries, prices and any value that must be **exact**, always use `DECIMAL(p, s)`, where `p` is the total number of digits (precision) and `s` the number of decimals (scale). `salary DECIMAL(10,2)` can store values up to 99,999,999.99.

The `FLOAT` and `DOUBLE` types store numbers in an approximate binary format (the IEEE 754 standard). They are fast and suitable for scientific measurements, but they **cannot represent exactly** many ordinary decimal values, such as 0.1.

![Fig. 5 — DECIMAL vs. FLOAT: why money is never stored in FLOAT](/images/sessions/masterclass-qa-manual/qa_s12_en/fig05_decimal_vs_float.png)
<span class="image-caption">**Fig. 5** — DECIMAL vs. FLOAT: why money is never stored in FLOAT:</span>

- **Left (`DECIMAL`):** 0.10 + 0.20 = 0.30, exactly, because the value is stored as decimal digits.
- **Right (`FLOAT`/`DOUBLE`):** 0.1 + 0.2 = 0.30000000000000004, because 0.1 has no finite binary representation.
- **The cumulative effect:** Adding up a million transactions of 0.10, the error becomes visible in reports.
- **For the tester:** An invoice total that differs by one cent from the sum of its lines is a classic symptom of the wrong type.

```sql
-- Experiment to run in the lab
CREATE TABLE money_test (
    as_decimal DECIMAL(10,2),
    as_double  DOUBLE
);
INSERT INTO money_test VALUES (0.10, 0.10), (0.20, 0.20);

SELECT SUM(as_decimal) AS total_decimal,     -- 0.30
       SUM(as_double)  AS total_double,      -- 0.30000000000000004
       SUM(as_double) = 0.3 AS double_equal  -- 0 (FALSE!)
FROM money_test;
```

> 💡 **Did you know?** The same thing happens in JavaScript, the language in which you wrote your Postman tests in Session 9: the expression `0.1 + 0.2 === 0.3` returns `false`. When you compare amounts in a `pm.test`, round explicitly (`toFixed(2)`) or compare with a tolerance.

### 3.3 Text: CHAR, VARCHAR and TEXT

| Type | Length | How it stores data | When to use it |
|---|---|---|---|
| `CHAR(n)` | Fixed, exactly `n` characters (max. 255) | Pads with spaces on the right | Fixed-length codes: national ID (`CHAR(13)`), country code (`CHAR(2)`) |
| `VARCHAR(n)` | Variable, up to `n` characters | Only what is needed, plus 1–2 bytes for the length | Names, e-mails, addresses: most texts |
| `TEXT` | Up to approx. 64 KB | Stored separately from the row, with indexing limitations | Long descriptions, comments |
| `MEDIUMTEXT` / `LONGTEXT` | Up to 16 MB / 4 GB | Like `TEXT` | Large documents, bulky JSON |

![Fig. 6 — CHAR vs. VARCHAR: how the same text takes up space](/images/sessions/masterclass-qa-manual/qa_s12_en/fig06_char_varchar.png)
<span class="image-caption">**Fig. 6** — CHAR vs. VARCHAR: how the same text takes up space:</span>

- **`CHAR(10)`:** The text "Ana" always occupies 10 positions, and the rest are padded with spaces (removed when read).
- **`VARCHAR(10)`:** The text "Ana" occupies 3 characters plus one byte that stores the length.
- **The limit:** Both refuse the 11th character. This is the boundary value to test.
- **Watch out for `n`:** In MySQL, `n` means **characters**, not bytes. With `utf8mb4`, one character can take up to 4 bytes (an emoji takes 4).

### 3.4 Dates and times

| Type | Format | MySQL range | Peculiarity |
|---|---|---|---|
| `DATE` | `YYYY-MM-DD` | 1000-01-01 … 9999-12-31 | No time |
| `TIME` | `HH:MM:SS` | −838:59:59 … 838:59:59 | Can represent durations |
| `DATETIME` | `YYYY-MM-DD HH:MM:SS` | 1000-01-01 00:00:00 … 9999-12-31 23:59:59 | Stores exactly what it receives, no time zone |
| `TIMESTAMP` | `YYYY-MM-DD HH:MM:SS` | 1970-01-01 00:00:01 UTC … 2038-01-19 03:14:07 UTC | Converted to UTC when saved and back when read |
| `YEAR` | `YYYY` | 1901 … 2155 | Rarely used |

![Fig. 7 — DATETIME vs. TIMESTAMP and the "year 2038 problem"](/images/sessions/masterclass-qa-manual/qa_s12_en/fig07_date_time.png)
<span class="image-caption">**Fig. 7** — DATETIME vs. TIMESTAMP and the "year 2038 problem":</span>

- **`DATETIME`:** It is like a photo of the clock on the wall. If you save "14:00", you read "14:00", wherever you are.
- **`TIMESTAMP`:** It is converted automatically to UTC when saved and back to the session time zone when read. A user in Bucharest and one in London see different times for the same moment.
- **The 2038 limit:** `TIMESTAMP` is stored internally as a 32-bit number of seconds. It cannot go beyond 19 January 2038, 03:14:07 UTC.
- **For the tester:** Test expiry dates and schedules after 2038, especially for 15–20-year contracts and mortgages.

::: warning 🕵️ The Tester's Eye: "The leave that starts one day early"
A classic bug in the "Leave" module: the employee requests leave starting **1 August**, and the database shows **31 July**. The typical cause: the front-end sends the date as a UTC moment (`2025-07-31T21:00:00Z`, i.e. midnight Romanian time), and the back-end saves it into a `DATE` column, cutting off the time. Test cases that catch this defect: requests starting on the 1st of the month, requests on the days when clocks change for summer or winter time, and a direct check in the database of the value in `leave_requests.start_date`.
:::

---

### 3.5 ENUM and BOOLEAN: closed lists and true/false

`ENUM` restricts values to a fixed list, for example `status ENUM('ACTIVE','ON_LEAVE','TERMINATED')`. It is convenient, but it has traps a tester should know about:

- Adding a new value to the list requires an `ALTER TABLE`, i.e. a migration.
- The sort order of an `ENUM` follows **the order in the definition**, not alphabetical order.
- In non-strict mode, MySQL saves an invalid value as an empty string `''`, without an error.
- Many teams prefer a separate table of values (for example `employee_statuses`), linked through a foreign key, or a `VARCHAR` with `CHECK`.

MySQL has no real `BOOLEAN` type: `BOOLEAN` is just an alias for `TINYINT(1)`, where 0 means false and any other value means true. So the column can technically contain the value 7. What does the UI display for a "boolean" equal to 7? Worth testing.

::: tip 💡 QualiAdept Analogy: "Moving boxes"
When you move house, you don't put a teaspoon in a fridge box, nor the fridge in a shoe box. Data types are **boxes of different sizes and shapes**: `TINYINT` is a matchbox, `BIGINT` is a shipping container, `CHAR(13)` is an envelope that fits a national ID number exactly, and `TEXT` is a bottomless sack. If you pick a box that is too small, the object doesn't fit (error) or, worse, it gets cut to fit (truncation). If you pick one that is too big, you waste space in the truck. The tester checks one thing: **do all the real objects fit into the chosen boxes?**
:::

---

::: info 🧪 Reflection Exercise
For each of the following fields of a banking application, choose the right data type and write three boundary values to test: an account balance, the IBAN code, the customer's date of birth, the number of transactions in a day, the exact time of an international payment, the status of a card (active, blocked, expired).
:::

---

## Chapter 4: Constraints in practice – rules that cannot be bypassed 🛡️

::: info 🧠 Perspective
In Session 11 we defined constraints in theory. Now we will write them and, above all, **break them on purpose**, to see how the database reacts. For a tester, the database error message is valuable information: it tells you exactly which rule was broken, and comparing that message with what the UI displays is often a test case in itself.
:::

### 4.1 Building the employees table, with all its constraints

The `employees` table in our database uses almost every kind of constraint. Let's recreate it in `qa_lab`, commented line by line:

```sql
CREATE TABLE employees (
    emp_id      INT            NOT NULL AUTO_INCREMENT,      -- auto-generated identifier
    first_name  VARCHAR(50)    NOT NULL,                     -- mandatory
    last_name   VARCHAR(50)    NOT NULL,
    email       VARCHAR(100)   NOT NULL,
    phone       VARCHAR(20)    NULL,                         -- optional
    hire_date   DATE           NOT NULL,
    salary      DECIMAL(10,2)  NOT NULL,
    dept_id     INT            NULL,                         -- an employee may have no department
    manager_id  INT            NULL,
    status      ENUM('ACTIVE','ON_LEAVE','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT pk_employees        PRIMARY KEY (emp_id),
    CONSTRAINT uq_employees_email  UNIQUE (email),
    CONSTRAINT chk_employees_salary CHECK (salary > 0),
    CONSTRAINT fk_employees_dept   FOREIGN KEY (dept_id)
        REFERENCES departments (dept_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id)
        REFERENCES employees (emp_id)                        -- recursive relationship
        ON DELETE SET NULL
) ENGINE = InnoDB;
```

Note the **order** in which tables are created: `departments` must exist **before** `employees`, because the foreign key `fk_employees_dept` refers to it. A script that creates the tables in the wrong order fails with error `1824 Failed to open the referenced table`. When deleting, the order is reversed: children first, then parents.

### 4.2 Constraints as layers of defence

![Fig. 8 — Validation on three layers: UI, API and database](/images/sessions/masterclass-qa-manual/qa_s12_en/fig08_straturi_validare.png)
<span class="image-caption">**Fig. 8** — Validation on three layers: UI, API and database:</span>

- **Layer 1 (UI):** Validates for the user's convenience: mandatory fields marked in red, `maxlength`, formats. It can easily be bypassed (DevTools, Session 7).
- **Layer 2 (API):** Validates the business rules, wherever the request comes from. It can be bypassed by a script that writes directly to the database.
- **Layer 3 (database):** The `NOT NULL`, `UNIQUE`, `CHECK` and `FOREIGN KEY` constraints are **the last line of defence**. No application can bypass them.
- **The red arrow:** A CSV import or a migration script writes directly to the database, without going through the UI or the API. Here only the constraints count.

### 4.3 Breaking the rules on purpose: the catalogue of MySQL errors

Run each statement below in `qa_lab`, one at a time, after creating `departments` and `employees` and inserting a valid department and employee. Each statement breaks a different constraint. Write down the error message.

```sql
-- Setup: valid data
INSERT INTO departments (name) VALUES ('Quality Assurance');           -- gets dept_id = 1
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Ana', 'Marin', 'ana.marin@qualiadept.eu', '2022-01-03', 9800.00, 1);

-- 1. NOT NULL violated
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES (NULL, 'Test', 'null.test@qualiadept.eu', '2025-01-01', 5000);
-- Error 1048: Column 'first_name' cannot be null

-- 2. UNIQUE violated (same e-mail)
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES ('Ana', 'Duplicate', 'ana.marin@qualiadept.eu', '2025-01-01', 5000);
-- Error 1062: Duplicate entry 'ana.marin@qualiadept.eu' for key 'employees.uq_employees_email'

-- 3. CHECK violated (negative salary)
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES ('Ion', 'Minus', 'ion.minus@qualiadept.eu', '2025-01-01', -100);
-- Error 3819: Check constraint 'chk_employees_salary' is violated.

-- 4. FOREIGN KEY violated (non-existent department)
INSERT INTO employees (first_name, last_name, email, hire_date, salary, dept_id)
VALUES ('Dan', 'Orphan', 'dan.orphan@qualiadept.eu', '2025-01-01', 5000, 99);
-- Error 1452: Cannot add or update a child row: a foreign key constraint fails (...)

-- 5. Text too long (VARCHAR(50))
INSERT INTO employees (first_name, last_name, email, hire_date, salary)
VALUES (REPEAT('A', 51), 'Long', 'long@qualiadept.eu', '2025-01-01', 5000);
-- Error 1406: Data too long for column 'first_name' at row 1

-- 6. Disallowed ENUM value
INSERT INTO employees (first_name, last_name, email, hire_date, salary, status)
VALUES ('Eva', 'Enum', 'eva.enum@qualiadept.eu', '2025-01-01', 5000, 'RETIRED');
-- Error 1265: Data truncated for column 'status' at row 1
```

| MySQL code | Message (shortened) | Constraint | What the user should see in the UI |
|---|---|---|---|
| 1048 | Column cannot be null | `NOT NULL` | "Field X is required" |
| 1062 | Duplicate entry | `UNIQUE` / `PRIMARY KEY` | "An employee with this e-mail already exists" |
| 3819 | Check constraint is violated | `CHECK` | "The salary must be greater than 0" |
| 1452 | A foreign key constraint fails (child) | `FOREIGN KEY` | "The selected department no longer exists" |
| 1451 | Cannot delete or update a parent row | `FOREIGN KEY` (RESTRICT) | "The department has employees and cannot be deleted" |
| 1406 | Data too long for column | Type length | "Maximum 50 characters" |
| 1264 | Out of range value | Numeric type range | "The value is too large" |

::: warning 🕵️ The Tester's Eye: "A 500 error is a bug, even if the data is protected"
You test the "Add Employee" form through the API, in Postman, and send an e-mail that already exists. The database correctly refuses the insert (error 1062), so **the data is protected**. But the API responds with `500 Internal Server Error` and a message containing the raw text of the SQL error, including the table name. This is a double bug: (1) the correct response code would be `409 Conflict` or `400 Bad Request`, with a friendly message, and (2) exposing internal database details is a **security vulnerability**, because it gives information to an attacker. Report it in Jira with both aspects, attaching the request, the response and the SQL error from the log.
:::

---

### 4.4 How to find the constraints of an existing table

When you receive an unfamiliar database, you can find all its constraints in **`information_schema`**, a set of special tables in which the DBMS describes its own structure (a kind of "table of contents" of the database):

```sql
-- All constraints of the employees table in qualiadept_hr
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'qualiadept_hr'
  AND table_name   = 'employees';

-- All foreign keys in the database, with the referenced table and column
SELECT table_name, column_name, constraint_name,
       referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'qualiadept_hr'
  AND referenced_table_name IS NOT NULL;

-- All CHECK conditions
SELECT constraint_name, check_clause
FROM information_schema.check_constraints
WHERE constraint_schema = 'qualiadept_hr';
```

![Fig. 9 — information_schema: the database that describes the database](/images/sessions/masterclass-qa-manual/qa_s12_en/fig09_information_schema.png)
<span class="image-caption">**Fig. 9** — information_schema: the database that describes the database:</span>

- **`tables`:** The list of all tables, with the estimated number of rows.
- **`columns`:** Every column, with its type, maximum length, whether it accepts NULL and its default value.
- **`table_constraints` and `key_column_usage`:** Primary keys, unique keys and foreign keys.
- **`check_constraints`:** The `CHECK` conditions (available since MySQL 8.0.16).
- **For the tester:** You can automatically generate a list of boundary values for every text field with a single query on `information_schema.columns`.

::: info 🧪 Reflection Exercise
Write a query on `information_schema.columns` that shows, for all `varchar` columns in `qualiadept_hr`, the table name, the column name and the maximum length (`character_maximum_length`). Then use the result to write the maximum-length test cases for the "Add Employee" form.
:::

---

## Chapter 5: ALTER TABLE – evolving without losing data 🔧

::: info 🧠 Perspective
An application is never "finished". Requirements change, and with them the structure of the database. `ALTER TABLE` is the renovation tool: you add, modify or remove columns and rules **in a table that already contains real data**. It is precisely this "already" that makes every `ALTER` a risk the tester must understand.
:::

### 5.1 The ALTER TABLE operations

![Fig. 10 — The most common ALTER TABLE operations and their risk](/images/sessions/masterclass-qa-manual/qa_s12_en/fig10_alter_operatii.png)
<span class="image-caption">**Fig. 10** — The most common ALTER TABLE operations and their risk:</span>

- **Green (low risk):** Adding an optional column or an index.
- **Yellow (medium risk):** Renaming a column (the code that uses it must be updated) or increasing the length of a field.
- **Red (high risk):** Shrinking a field, changing its type, adding `NOT NULL` to existing data, or dropping a column.
- **The golden rule:** Every operation in the red zone needs a backup and a test on a copy of the production data.

```sql
USE qa_lab;

-- 1. Add a new (optional) column
ALTER TABLE employees ADD COLUMN middle_name VARCHAR(50) NULL AFTER first_name;

-- 2. Increase the length of a column (safe)
ALTER TABLE employees MODIFY COLUMN email VARCHAR(150) NOT NULL;

-- 3. Rename a column
ALTER TABLE employees RENAME COLUMN phone TO phone_number;

-- 4. Add a default value
ALTER TABLE departments ALTER COLUMN location SET DEFAULT 'Cluj-Napoca';

-- 5. Add a new constraint
ALTER TABLE employees ADD CONSTRAINT chk_employees_hire_date
    CHECK (hire_date >= '2000-01-01');

-- 6. Remove a constraint (foreign keys are removed with DROP FOREIGN KEY)
ALTER TABLE employees DROP CHECK chk_employees_hire_date;
ALTER TABLE employees DROP FOREIGN KEY fk_employees_manager;

-- 7. Drop a column (ITS DATA IS LOST!)
ALTER TABLE employees DROP COLUMN middle_name;

-- 8. Rename the table
RENAME TABLE employees TO staff;
RENAME TABLE staff TO employees;
```

### 5.2 The traps of ALTER on existing data

Let's see what happens in the risky situations. Assume `employees` in `qa_lab` already contains employees:

```sql
-- Trap 1: shrinking a field below the length of existing data
ALTER TABLE employees MODIFY COLUMN last_name VARCHAR(5) NOT NULL;
-- In strict mode: Error 1265: Data truncated for column 'last_name' at row 1
-- In non-strict mode: "Constantin" becomes "Const" (data loss, with only a warning!)

-- Trap 2: making a column mandatory when it already has NULL values
ALTER TABLE employees MODIFY COLUMN phone_number VARCHAR(20) NOT NULL;
-- In strict mode: Error 1138: Invalid use of NULL value

-- Checking the current mode:
SELECT @@sql_mode;
-- It should contain STRICT_TRANS_TABLES (the default in MySQL 8)
```

The conclusion for testing: **a migration that passes on an empty database can fail (or, worse, destroy data) on a database with real data**. That is why migrations must be tested on a realistic copy of the data, with volumes and edge cases similar to production: NULL values, very long texts, special characters.

::: tip 💡 QualiAdept Analogy: "Renovating with the tenants inside"
Building a new house is easy: the plot is empty. Renovating an occupied block of flats is a different story. If you want to make the flats smaller (shrinking a `VARCHAR`), what do you do with the furniture that no longer fits? If you want every flat to have a mailbox (`NOT NULL`), what do you do with the flats that don't have one? `ALTER TABLE` is a renovation **with the tenants inside**. The builder must have a plan for every tenant, and the inspector (the tester) checks after the renovation that nobody has been left out on the street.
:::

---

### 5.3 Indexes: the book's index

An **index** is an auxiliary structure that lets rows be found quickly, without reading the whole table. Primary keys and `UNIQUE` constraints create indexes automatically. For other frequently searched columns, you create them explicitly:

```sql
CREATE INDEX idx_employees_last_name ON employees (last_name);
CREATE INDEX idx_leave_status        ON leave_requests (status);

-- Which index does a query use? EXPLAIN shows the execution plan
EXPLAIN SELECT * FROM employees WHERE last_name = 'Marin';

DROP INDEX idx_employees_last_name ON employees;
```

![Fig. 11 — Searching without an index vs. with an index](/images/sessions/masterclass-qa-manual/qa_s12_en/fig11_index.png)
<span class="image-caption">**Fig. 11** — Searching without an index vs. with an index:</span>

- **Without an index (*full table scan*):** The DBMS reads all the rows, one by one. With a million rows, that means a million reads.
- **With an index (B+ tree):** The DBMS descends a sorted tree, and with a million rows it reaches the result in a few steps.
- **The cost:** Each index takes up space and slightly slows down `INSERT`, `UPDATE` and `DELETE`, because it must be updated too.
- **For the tester:** Indexes do not change the **result** of a query, only the **speed**. A report that takes 40 seconds on a large data volume may be a performance defect caused by a missing index.

> 💡 **Did you know?** A database index works exactly like the index at the back of a technical book: instead of reading all 600 pages to find the word "normalisation", you look in the index and find that it appears on pages 112 and 340. The card catalogue in Session 11 was, in fact, a physical index.

::: warning 🕵️ The Tester's Eye: "The checklist for a migration"
When a release contains schema changes, add the following checks to the test plan (Session 2):

1. The migration runs without errors on a **copy of the production data** (not just on an empty database).
2. The number of rows in each affected table is **the same** before and after the migration.
3. The values in the modified columns have not been **truncated** (compare the maximum length before and after).
4. The new constraints are **active** (try to break them on purpose).
5. The application works with both the old and the new data (for example, employees created before a new column was introduced).
6. There is a tested **rollback plan**: the script that brings the schema back to the previous version.
:::

---


<InteractiveChallenge id="qa-s12-2" />

## Chapter 6: DROP, TRUNCATE and DELETE – three ways to "delete" 🧨

::: info 🧠 Perspective
In everyday language, "to delete" means one thing. In SQL there are three different operations, with completely different effects. Confusing them has caused some of the most dramatic incidents in IT history. A tester who works with databases, even just in test environments, must tell them apart without hesitation.
:::

![Fig. 12 — DROP vs. TRUNCATE vs. DELETE](/images/sessions/masterclass-qa-manual/qa_s12_en/fig12_drop_truncate_delete.png)
<span class="image-caption">**Fig. 12** — DROP vs. TRUNCATE vs. DELETE:</span>

- **`DELETE` (DML):** Removes rows, all of them or only those matching a `WHERE`. The structure remains. It can be undone with `ROLLBACK` within a transaction.
- **`TRUNCATE` (DDL):** Empties the whole table, very quickly, and resets the `AUTO_INCREMENT` counter. The structure remains. In MySQL it cannot be undone.
- **`DROP` (DDL):** Deletes the table entirely: structure, data, indexes, constraints. It cannot be undone.
- **The analogy:** `DELETE` takes a few chairs out of the house, `TRUNCATE` takes out all the furniture, and `DROP` demolishes the house.

| Criterion | `DELETE` | `TRUNCATE` | `DROP` |
|---|---|---|---|
| SQL family | DML | DDL | DDL |
| What it removes | Rows (all or filtered with `WHERE`) | All rows | The whole table |
| Does the structure remain? | Yes | Yes | No |
| Accepts `WHERE`? | Yes | No | No |
| Can it be undone (MySQL)? | Yes, in a transaction | No (implicit commit) | No (implicit commit) |
| Resets `AUTO_INCREMENT`? | No | Yes | Not applicable |
| Speed on large tables | Slow (row by row) | Very fast | Very fast |
| Respects foreign keys? | Yes (CASCADE, RESTRICT…) | Refuses if the table is referenced by an FK | Refuses if the table is referenced by an FK |
| Fires `DELETE` triggers? | Yes | No | No |

The statements, in their safe forms:

```sql
-- DELETE: only the test rows, with WHERE (more in Session 13)
DELETE FROM employees WHERE email LIKE '%@test.qualiadept.eu';

-- TRUNCATE: completely empties the leave requests table in qa_lab
TRUNCATE TABLE leave_requests;

-- DROP: deletes the table, only if it exists (avoids an error if it doesn't)
DROP TABLE IF EXISTS money_test;

-- DROP DATABASE: deletes the WHOLE database. Use it only in the lab!
DROP DATABASE IF EXISTS qa_lab;
```

A detail that surprises many beginners: in MySQL, `TRUNCATE TABLE departments` **fails** if another table (`employees`) has a foreign key to `departments`, **even if** the child table is empty. The error is `1701 Cannot truncate a table referenced in a foreign key constraint`. Test environment reset scripts sometimes get around this rule with `SET FOREIGN_KEY_CHECKS = 0;`, a practice acceptable only in the lab, never in production.

::: tip 💡 QualiAdept Analogy: "Three ways to clean the house"
`DELETE ... WHERE` means taking **the broken chairs** out of the house: you choose exactly what goes, and if you change your mind before they reach the dump (before `COMMIT`), you can bring them back. `TRUNCATE` means calling a removal company that takes out **all the furniture** in an hour: fast, efficient, but the van has already left and won't come back. `DROP` is **the bulldozer**: neither the furniture, nor the walls, nor the address exist any more. And `DROP DATABASE` knocks down the whole neighbourhood.
:::

---

::: warning 🕵️ The Tester's Eye: "The test environment reset script"
Many teams have a script that brings the test database back to a known state before each regression run (for example, from the CI/CD pipeline discussed in Session 10). When you review such a script, check three things: (1) that it connects **explicitly** to the test database (a `USE qualiadept_hr_test;` line at the start, not "the current database"), (2) that it uses `IF EXISTS` so it doesn't fail on the first run, and (3) that it re-enables foreign key checks at the end (`SET FOREIGN_KEY_CHECKS = 1;`). A reset script accidentally run against the production database is one of the most expensive accidents possible.
:::

---

![Photo 2 — A server room](/images/sessions/masterclass-qa-manual/photos/qa_s12_server_room.jpg)
<span class="image-caption">**Photo 2** — A server room: this is where production databases run. A `DROP` or `TRUNCATE` statement accidentally sent to one of these servers immediately affects every user of the application. Source: Esquilo, Wikimedia Commons, licence CC BY-SA 3.0</span>

::: info 🧪 Reflection Exercise
You need to empty the `leave_requests` table in the test environment, but you want the next inserted request to get `leave_id = 1` again. Which statement do you use, and why? What would happen if you used `DELETE FROM leave_requests;` instead? Check your answer in the lab, with `SELECT MAX(leave_id)` and a new insert.
:::

---

## Chapter 7: The complete lab and the recap 🧪

::: info 🧠 Perspective
We have gone through each DDL statement separately. Now we put them together in a complete lab, which rebuilds a version of the qualiadept_hr database from scratch and verifies it automatically. This is exactly the kind of script you will meet, read and test in real projects.
:::

### 7.1 The complete lab script

```sql
-- ============================================
-- Lab S12: rebuilding the structure, step by step
-- ============================================
DROP DATABASE IF EXISTS qa_lab;
CREATE DATABASE qa_lab CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE qa_lab;

-- 1) The parent tables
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

-- 2) employees (see Chapter 4.1 for the full definition)
-- 3) The N:N junction table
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

-- 4) Automatic verification of the structure
SELECT table_name, COUNT(*) AS column_count
FROM information_schema.columns
WHERE table_schema = 'qa_lab'
GROUP BY table_name
ORDER BY table_name;

SELECT table_name, constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'qa_lab'
ORDER BY table_name, constraint_type;
```

### 7.2 Differences from PostgreSQL

If your project uses PostgreSQL, most of today's statements work identically. The main differences are:

| Aspect | MySQL 8 | PostgreSQL |
|---|---|---|
| Auto-generated ID | `INT AUTO_INCREMENT` | `INT GENERATED ALWAYS AS IDENTITY` (or `SERIAL`) |
| Fixed lists | `ENUM('A','B')` in the column | `CREATE TYPE ... AS ENUM` or `VARCHAR` + `CHECK` |
| Small integer | `TINYINT` | `SMALLINT` (there is no `TINYINT`) |
| Date and time | `DATETIME` | `TIMESTAMP` (`TIMESTAMPTZ` with time zone) |
| Storage engine | `ENGINE = InnoDB` | No such option |
| DDL in transactions | Implicit commit, cannot be undone | Most DDL can be undone with `ROLLBACK` |
| Renaming a column | `ALTER TABLE t RENAME COLUMN a TO b` | Identical |
| Inspecting the structure | `DESCRIBE t`, `SHOW CREATE TABLE t` | `\d t` in psql, or `information_schema` |

### 7.3 Recap

| Statement / concept | What to remember | What to test |
|---|---|---|
| `CREATE DATABASE` | The `utf8mb4` character set and the collation | Diacritics, emoji, case/accent-insensitive searches |
| `CREATE TABLE` | Columns + types + named constraints | The structure against the specification (`DESCRIBE`) |
| Numeric types | `INT`, `DECIMAL` for money, fixed ranges | Boundary values, rounding |
| Text types | `VARCHAR(n)`: `n` characters | Maximum length, truncation |
| Date types | `DATE`, `DATETIME`, `TIMESTAMP` (2038!) | Time zones, leap years, future dates |
| Constraints | `NOT NULL`, `UNIQUE`, `CHECK`, `FK` | Deliberate violations, UI/API messages |
| `ALTER TABLE` | Renovation on existing data | Migrations on realistic data copies |
| Indexes | Speed, not result | Report performance on large volumes |
| `DROP` / `TRUNCATE` / `DELETE` | Demolish / empty / remove selectively | Reset scripts, the right environment |

**🎯 Practical mission for Session 12:**

1. Run the lab script from 7.1, completed with the `employees` table from 4.1 and with the `leave_requests` table (written by you, based on `SAMPLE_DB.sql`).
2. Run the six constraint-breaking statements from 4.3 and fill in a table with the error code you get for each one.
3. Add a `linkedin_url VARCHAR(200) NULL` column to `employees`, then try to make it `NOT NULL`. Explain what happens and why.
4. For the "Add Employee" form in OrangeHRM, write **eight test cases** derived directly from the structure of the `employees` table (lengths, types, uniqueness, default values).

---

## Bonus Chapter: When the structure didn't keep up with reality 📜

::: info 🧠 Perspective
All three stories below have the same culprit: a DDL decision that seemed reasonable on the day it was taken. A field "big enough", a number "long enough", a character set "complete enough". Reality proved, every time, that "enough" has an expiry date.
:::

### B.1 "Twitpocalypse": when IDs passed 2,147,483,647 (2009)

In 2009, Twitter was growing explosively. Every tweet received a unique numeric ID, and the IDs were approaching **2,147,483,647**, the maximum value of a 32-bit signed integer (`INT` in MySQL). The problem was not necessarily at Twitter itself, but in the **third-party applications** that used the Twitter API and stored the IDs in `INT` variables or columns. Once an ID passed the limit, these applications would "see" negative numbers or stop working.

The community named the moment the "Twitpocalypse". Twitter announced the problem in advance, and in June 2009 it even forced the threshold to be crossed earlier than it would naturally have been, so that developers would discover it at a controlled moment. Several popular applications displayed errors or missing tweets until they were updated to use 64-bit integers (`BIGINT`).

**The lesson for QA:** every numeric column has an upper limit, and a limit that seems impossible to reach today may be reached in a year. In the test plan, include the question: "How fast does this counter grow, and when does it reach the limit of its data type?". For boundary value tests, deliberately insert rows with IDs close to the maximum (`2147483646`, `2147483647`) and check what happens on the next insert.

![Photo 3 — IBM 2311 disk drive](/images/sessions/masterclass-qa-manual/photos/qa_s12_ibm2311.jpg)
<span class="image-caption">**Photo 3** — The IBM 2311 disk drive (1964), with a capacity of about 7 MB. In its day, every byte saved in a field definition mattered. Many "the field has at most N characters" limits have survived in systems ever since. Source: Arnold Reinhold, Wikimedia Commons, licence CC BY-SA 3.0</span>

### B.2 The name that didn't fit on a driving licence (Hawaii, 2013)

A Hawaii resident, Janice "Lokelani" Keihanaikukauakahihulihe'ekahaunaele, had a surname of **36 characters** (including the ʻokina mark specific to the Hawaiian language). The system that issued the state's driving licences and ID cards, however, accepted at most **35 characters**. On her documents, the name appeared truncated, with the last letter cut off. The situation caused her real problems, for example at police checks, where officers asked why the name on her ID didn't match.

After the story appeared in the local press in 2013, the Hawaii authorities promised to update the system, and the limit was later increased so that the name could be printed in full.

**The lesson for QA:** the length of a `VARCHAR(n)` field is a **business decision**, not just a technical one. Always test with "extreme" real data: long names (Hawaiian, Portuguese, Spanish with several first names), very short names ("Li", "O"), names with an apostrophe (O'Brien), a hyphen (Popescu-Tăriceanu) or multiple diacritics. And if the application silently truncates, you have found a bug more serious than a visible error.

### B.3 MySQL "utf8" that wasn't full UTF-8 (2010–today)

For many years, the character set called `utf8` in MySQL was actually a limited variant, today officially called **`utf8mb3`**: it stores at most **3 bytes** per character. Real UTF-8 uses up to **4 bytes**, needed for emoji (😀), for some rare Chinese ideograms and for many mathematical symbols. The complete variant, **`utf8mb4`**, was introduced in MySQL 5.5.3 (2010) and became the default only in MySQL 8.0 (2018).

The consequence: a great many applications created in the 2000s and early 2010s with `CHARACTER SET utf8` cannot store emoji. In strict mode, an insert containing an emoji fails with error `1366 Incorrect string value`. In non-strict mode, the text is **silently truncated** exactly where the first emoji appears: the comment "Great course 😀 recommended!" becomes "Great course ".

**The lesson for QA:** in every form that accepts free text (names, comments, descriptions, messages), include in your test data set: Romanian diacritics, Cyrillic and Greek characters, ideograms and **at least one emoji**. Then check **in the database**, not just in the UI, that the text was saved completely. And for an existing database, a simple query on `information_schema.columns` (the `character_set_name` column) shows how many columns still use the old `utf8mb3`.

![Photo 4 — The MySQL founders](/images/sessions/masterclass-qa-manual/photos/qa_s12_mysql_founders.jpg)
<span class="image-caption">**Photo 4** — Michael "Monty" Widenius and David Axmark, two of the founders of MySQL AB, in 2003, at a time when the "utf8" character set (3 bytes) was still the default. Source: Werner Popken, Wikimedia Commons, licence CC BY-SA 2.5</span>

![Photo 5 — Michael "Monty" Widenius](/images/sessions/masterclass-qa-manual/photos/qa_s12_widenius.jpg)
<span class="image-caption">**Photo 5** — Michael "Monty" Widenius, co-founder of MySQL and creator of MariaDB, at a conference in 2019. MySQL is named after his daughter My, and MariaDB after his second daughter, Maria. Source: SofiaEk, Wikimedia Commons, licence CC BY-SA 4.0</span>

![Photo 6 — Michael Stonebraker](/images/sessions/masterclass-qa-manual/photos/qa_s12_stonebraker.jpg)
<span class="image-caption">**Photo 6** — Michael Stonebraker, creator of the Ingres and Postgres systems (the ancestor of PostgreSQL), winner of the Turing Award in 2014. Source: Dcoetzee, Wikimedia Commons, licence CC0</span>

::: info 🧪 Reflection Exercise
Put together a set of 10 "awkward" test values for the "Last Name" field of a registration form, thinking about the three stories above. For each value, write down what should happen in the UI and what you should find in the database.
:::


<InteractiveChallenge id="qa-s12-3" />
