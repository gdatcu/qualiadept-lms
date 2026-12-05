# Session 11: Relational Database Theory

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-11-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Download SQL Database (SAMPLE_DB.sql)</a>
</div>

Welcome to **Module 4: Database Testing – SQL**! So far we have looked at the application from the front, through the graphical interface (Session 7), and from the middle, through APIs tested with Postman and Newman (Sessions 8–10). In this module we go down to the last floor of the building: **the place where data stays after the user closes the browser**. A tester who can read a database no longer has to "take it on trust" when a green "Saved successfully!" message appears. They can check for themselves whether the data arrived where it should, in the right form, without breaking anything around it.

This is a **theory** session, but it is theory you will use every single day. We will learn the common language of relational databases: tables, rows, columns, primary and foreign keys, relationships and normalisation. In Sessions 12, 13 and 14 we will turn this theory into practice by writing real SQL statements against the same practice database, **qualiadept_hr**, inspired by the OrangeHRM application you already tested in Session 2.

---

## Chapter 1: Why does a tester need databases? 🗄️

::: info 🧠 Perspective
In Session 8 we learned that a modern application is split into layers: the interface sends requests, the API processes them and, at the end, the data is written somewhere. That "somewhere" is almost always a database. If the API is the "waiter" taking the order, the database is the restaurant's "pantry": if the ingredients are put on the wrong shelf, no waiter, however polite, will be able to serve the right dish the next day.
:::

### 1.1 Where data lives: the three-tier architecture

Most web applications you will work with as a QA follow a three-tier architecture. Each tier has its own responsibility and, very importantly for us, each tier can hide different defects.

![Fig. 1 — The three-tier architecture and the tester's checkpoints](/images/sessions/masterclass-qa-manual/qa_s11_en/fig01_arhitectura_3tier.png)
<span class="image-caption">**Fig. 1** — The three-tier architecture and the tester's checkpoints:</span>

- **Presentation tier (UI):** What the user sees in the browser or the mobile app. This is where we do GUI testing (Session 7).
- **Logic tier (API / back-end):** Business rules, validations and calculations. This is where we test with Postman and Newman (Sessions 8–10).
- **Data tier (database):** Where information is stored permanently. This is where we verify with SQL (Sessions 11–14).
- **The orange arrows:** They show that a complete tester checks every tier. A defect can be invisible in the UI and very visible in the database.

Think of a simple OrangeHRM scenario: an administrator adds a new employee. The interface displays "Successfully Saved". As a beginner tester you might mark the test as "Passed". As an advanced tester you ask yourself: *was the name with diacritics saved correctly? was the hire date stored correctly, or was it shifted by one day because of the time zone? was a row also created in the personal details table? or was the employee perhaps saved twice, because I clicked the button twice?* The database answers all of these questions.

### 1.2 What is a database and what is a DBMS?

A **database** is an organised collection of data, structured so that it can be stored, searched, modified and protected efficiently. The keyword is **organised**: a folder full of Excel files thrown randomly onto a disk is not a database, even though it contains data.

The software that manages this collection is called a **Database Management System – DBMS**. When the data is organised according to the relational model, we talk about an **RDBMS** (*Relational DBMS*). Examples you will meet in projects: **MySQL**, **PostgreSQL**, **Microsoft SQL Server**, **Oracle Database**, **SQLite** and **MariaDB**.

A DBMS is not just a "warehouse". It does many more things, and each of them is a potential testing area:

- **Fast storage and retrieval** of data, even with millions of rows (through indexes).
- **Enforcing integrity rules**: you cannot have two employees with the same e-mail, and you cannot assign an employee to a department that does not exist.
- **Concurrency control**: two HR operators editing the same record at the same time must not ruin each other's work.
- **Transactions**: a money transfer is either completed fully or not at all (more in Session 13).
- **Security**: who is allowed to read salaries and who is not.
- **Disaster recovery**: logs, backups and restore.

> 💡 **Did you know?** The term "database" appeared in US military documents in the early 1960s, in connection with command-and-control systems. The first commercial DBMSs, such as IBM IMS (created for the Apollo programme), were not relational but hierarchical: data was organised like a family tree.

### 1.3 From index cards to the relational model

To understand why the relational model won, it is worth taking a short look back. The history of databases is really the history of trying to find a piece of information quickly in a sea of information.

![Fig. 2 — A short history of data storage](/images/sessions/masterclass-qa-manual/qa_s11_en/fig02_istoria_bd.png)
<span class="image-caption">**Fig. 2** — A short history of data storage:</span>

- **Index cards and punched cards (until the 1950s):** Libraries used card catalogues, and censuses used punched cards read by Herman Hollerith's machines.
- **Flat files (1950s–1960s):** Programs read magnetic tapes sequentially. To find a customer, you read the tape from the beginning.
- **The hierarchical and network models (1960s–1970s):** IBM IMS and the CODASYL standard. Fast but rigid: the programmer had to know the exact "path" through the structure.
- **The relational model (1970):** Edgar F. Codd proposes organising data in simple tables, linked by values rather than physical pointers.
- **SQL and commercial RDBMSs (1970s–1980s):** System R (IBM), Oracle, DB2, then Microsoft SQL Server, MySQL and PostgreSQL.
- **NoSQL and the cloud (2000s–today):** MongoDB, Cassandra, Redis, plus managed databases in the cloud. The relational model, however, remains the backbone of most business applications.

The decisive moment came in 1970, when the British mathematician **Edgar Frank "Ted" Codd**, a researcher at IBM, published the paper *"A Relational Model of Data for Large Shared Data Banks"*. His revolutionary idea was **data independence**: the user says **what** data they want, not **how** to find it physically on disk. The DBMS takes care of the "path". The SQL language you are about to learn is built on this idea.

![Photo 1 — Herman Hollerith's tabulating machine](/images/sessions/masterclass-qa-manual/photos/qa_s11_hollerith.jpg)
<span class="image-caption">**Photo 1** — Herman Hollerith's electric tabulating machine, used for the 1890 US census: the first large-scale "data processing system". Through mergers, Hollerith's company later became IBM. Source: Tomwsulcer, Wikimedia Commons, licence CC0</span>

![Photo 2 — A library card catalogue](/images/sessions/masterclass-qa-manual/photos/qa_s11_card_catalog.jpg)
<span class="image-caption">**Photo 2** — A library card catalogue: the physical ancestor of the table and the index. Each drawer is sorted by a key (author or title). Source: MarkBuckawicki, Wikimedia Commons, licence CC0</span>

::: tip 💡 QualiAdept Analogy: "The library and the librarian"
Imagine a huge library. The books are the **data**. The shelves, the labels and their order are the **structure (schema)**. The card catalogue is the **index**, which helps you find a book without searching shelf by shelf. The librarian is the **DBMS**: you say "I want all of Mircea Eliade's books published after 1950", and they know where to look. You don't need to know the aisle and the shelf. That is exactly Codd's idea: **you say what you want, not how to get there**. And the tester? The tester is the inspector who checks that the card in the catalogue really matches the book on the shelf.
:::

---

::: warning 🕵️ The Tester's Eye: "The green message is not proof"
In OrangeHRM you add the employee *Ștefan Țurcanu* and get the message "Successfully Saved". A complete test does not stop there. Once you have learned SQL (Session 14), you will run a verification query like this one:

```sql
-- What was really saved?
SELECT emp_id, first_name, last_name, hire_date, status
FROM employees
WHERE email = 'stefan.turcanu@qualiadept.eu';
```

Real defect scenarios that only the database reveals: the name saved as "Stefan Turcanu" (diacritics lost because of the encoding), the hire date saved one day earlier (a time-zone problem), an empty status instead of "ACTIVE", or **two identical rows**, because the "Save" button was not disabled after the first click.
:::

---

::: info 🧪 Reflection Exercise
Pick an application you use every day (a banking app, an online shop, a course platform). Write down three pieces of information the application **must** remember after you close it. For each one, think: what would happen if it were saved incorrectly, but the screen showed everything correctly?
:::

---

## Chapter 2: Anatomy of a table 📋

::: info 🧠 Perspective
In Session 9 we worked with JSON responses: objects with keys and values, sometimes nested inside one another. Relational databases choose a simpler, more disciplined form: everything is a **table** with rows and columns. This simplicity is also their great strength, because any piece of information, however complex, can be broken down into simple tables linked together.
:::

### 2.1 Table, row, column, cell

In the relational model, the basic unit is the **relation**, which we usually call a **table**. Watch out for a vocabulary trap: in Codd's theory, "relation" means *table*, not *a link between tables*. We will call the links "relationships between tables" or "associations".

![Fig. 3 — Anatomy of a relational table: the employees table](/images/sessions/masterclass-qa-manual/qa_s11_en/fig03_anatomia_tabel.png)
<span class="image-caption">**Fig. 3** — Anatomy of a relational table: the employees table:</span>

- **The table (relation):** A collection of data about **a single entity type**, here the employees.
- **The column (attribute, field):** A property of the entity, such as `email` or `hire_date`. Each column has a unique name within the table and a **data type**.
- **The row (tuple, record):** A concrete instance of the entity, i.e. one particular employee.
- **The cell (value):** The intersection of a row and a column. In the pure relational model, each cell contains **a single atomic value**.
- **The primary key (PK):** The `emp_id` column, which uniquely identifies each row (detailed in Chapter 3).
- **The NULL value:** The empty cell in the `phone` column, meaning "unknown or missing value".

To speak the same language as developers and database administrators (DBAs), remember the equivalences in the table below:

| Theory (Codd) | SQL language | Everyday language | Example in qualiadept_hr |
|---|---|---|---|
| Relation | Table | Table | `employees` |
| Tuple | Row | Row / Record | The employee with `emp_id = 8` (Ana Marin) |
| Attribute | Column | Column / Field | `last_name` |
| Domain | Data type + constraints | Allowed values | `DECIMAL(10,2)` with `salary > 0` |
| Cardinality (of a relation) | Row count | Number of rows | 15 employees |
| Degree (of a relation) | Column count | Number of columns | 10 columns |

A few fundamental rules of a relational table are worth knowing, because breaking them produces bugs:

1. **Every column has a unique name** within the table.
2. **All values in a column have the same type** (you cannot have text in a date column).
3. **Every row is unique**: there are no two completely identical rows (guaranteed by the primary key).
4. **Row order has no meaning**: a table is not an ordered list. If you want a particular order, you ask for it explicitly with `ORDER BY`.
5. **Column order has no logical meaning**: you access columns by name, not by position.

> 💡 **Did you know?** Rule number 4 produces a classic automation bug: a test that checks "the first employee in the list" can pass for years and then suddenly fail after a database server upgrade. The order in which the DBMS returns rows without `ORDER BY` is not guaranteed and can change at any time.

### 2.2 Data types: what kind of values a column accepts

Every column has a **data type** that defines which values are allowed. In Session 12 we will create tables and choose the types carefully. For now, a general map is enough:

| Category | Common types (MySQL) | Example in qualiadept_hr | What we test |
|---|---|---|---|
| Integers | `INT`, `SMALLINT`, `TINYINT`, `BIGINT` | `emp_id`, `days` | Boundary values, overflow |
| Exact decimals | `DECIMAL(p,s)` | `salary DECIMAL(10,2)` | Rounding, number of decimals |
| Text | `CHAR(n)`, `VARCHAR(n)`, `TEXT` | `email VARCHAR(100)` | Maximum length, diacritics, emoji |
| Date and time | `DATE`, `DATETIME`, `TIMESTAMP` | `hire_date DATE` | Formats, time zones, leap years |
| Fixed lists | `ENUM(...)` | `status ENUM('ACTIVE', ...)` | Disallowed values, upper/lower case |
| Logical | `BOOLEAN` (in MySQL an alias for `TINYINT(1)`) | – | 0/1 vs. true/false |

Look at the "What we test" column: each data type comes with its own boundary values. The *Boundary Value Analysis* technique from Session 5 applies perfectly here. A `VARCHAR(50)` field has a clear limit: 50 characters. What happens in the UI when you enter 51?

### 2.3 NULL: the value that is not a value

`NULL` is probably the most misunderstood concept in the world of databases and an endless source of bugs. `NULL` does **not** mean zero, does **not** mean an empty string and does **not** mean the word "NULL". It means **"unknown or not applicable value"**.

![Fig. 4 — NULL vs. zero vs. empty string and three-valued logic](/images/sessions/masterclass-qa-manual/qa_s11_en/fig04_null_logica.png)
<span class="image-caption">**Fig. 4** — NULL vs. zero vs. empty string and three-valued logic:</span>

- **The three different "blanks":** `0` is a known number, `''` is a known text with no characters, and `NULL` is the absence of any value.
- **Three-valued logic:** In SQL, a comparison can be `TRUE`, `FALSE` or **`UNKNOWN`**. Any comparison with `NULL` gives `UNKNOWN`.
- **The practical consequence:** `phone = NULL` finds no rows. The correct form is `phone IS NULL`.
- **Aggregations:** Functions such as `AVG()` ignore `NULL` values, which can change the result of a report.

An example from our database: employee Vlad Munteanu (`emp_id = 7`) has no phone, so the `phone` column is `NULL`. Here is the difference, which we will practise in Session 14:

```sql
-- WRONG: returns 0 rows, because NULL = NULL gives UNKNOWN
SELECT first_name, last_name FROM employees WHERE phone = NULL;

-- CORRECT: returns employee 7, Vlad Munteanu
SELECT first_name, last_name FROM employees WHERE phone IS NULL;
```

::: tip 💡 QualiAdept Analogy: "The doctor's form"
A medical form has a field "Number of children". If you write **0**, the doctor knows for sure that you have no children. If you leave the field **blank**, the doctor knows nothing: maybe you forgot, maybe you did not want to answer. That is the difference between `0` and `NULL`. And if someone literally writes the word "NULL" in the "Name" field, that is not a blank, it is text, and poorly written systems confuse it with a missing value (remember the story of the "NULL" licence plate in the Bonus Chapter of Session 9).
:::

---

::: warning 🕵️ The Tester's Eye: "Three kinds of blank in the same form"
In OrangeHRM, the "Other Id" field is optional. Test three scenarios and then check in the database what was saved: (1) you leave the field untouched, (2) you type something and then delete it, (3) you enter only spaces. Ideally, the application should treat all three cases consistently (for example, save `NULL` every time). In practice you will often find mixtures of `NULL`, `''` and `'   '`. These create later bugs: the search "employees without an Other Id" will find only some of them.
:::

---

### 2.4 Schema vs. instance: structure and content

We need one more important distinction:

- The **schema** is the **structure**: which tables exist, which columns they have, which data types and which rules. The schema changes rarely and in a controlled way, through **DDL** statements (Session 12).
- The **instance** (or **state**) of the database is the **data** in the tables at a given moment. It changes all the time, through **DML** statements (Session 13).

A simple analogy: the schema is the **printed form** (the fields), and the instance is the **pile of completed forms**. As a tester you will test both: a schema change (for example, a new column added in a release) can break the application as easily as wrong data.

> 💡 **Did you know?** In MySQL the words "schema" and "database" are synonyms: `CREATE SCHEMA` and `CREATE DATABASE` do the same thing. In PostgreSQL and SQL Server, a database can contain several schemas, which work like "folders" of tables.

::: info 🧪 Reflection Exercise
Look at the "PIM → Employee List" page in OrangeHRM. Try to draw on paper the table that could be behind it: which columns it would have, what data type each one would have and which columns can be `NULL`. Which column could uniquely identify an employee?
:::

---


<InteractiveChallenge id="qa-s11-1" />

## Chapter 3: Keys – the identity of data 🔑

::: info 🧠 Perspective
In Session 9, to modify or delete an order in the Simple Books API, you needed an identifier: `PATCH /orders/{orderId}`. Without that ID, the server would not have known which order you meant. Databases work the same way: every row needs an "identity card". This identity card is called a **key**, and the way keys link tables together is the secret of the whole relational model.
:::

### 3.1 The primary key

The **primary key** (**PK**) is the column or combination of columns that **uniquely identifies** each row in a table. Every primary key follows three rules:

1. **Uniqueness:** No two rows can have the same primary key value.
2. **Mandatory:** A primary key cannot be `NULL`. An employee without an identity cannot exist in the table.
3. **Stability:** The value should not change over time. If it does, all the links pointing to that row must be updated.

A table has **only one** primary key, even though it may consist of several columns. In our database, `departments` has the primary key `dept_id`, and `employees` has the primary key `emp_id`.

### 3.2 Natural keys, surrogate keys, candidate keys and composite keys

Not every unique column is a good choice for the primary key. Here is the full vocabulary:

| Key type | Definition | Example in qualiadept_hr |
|---|---|---|
| Candidate key | Any column (or combination) that could uniquely identify a row | `emp_id`, `email`, `national_id` |
| Primary key | The candidate officially chosen as the main identifier | `employees.emp_id` |
| Alternate key | A candidate that was not chosen, but is protected with `UNIQUE` | `employees.email` |
| Natural key | A value with real-world meaning | The personal ID number (`national_id`), a book's ISBN |
| Surrogate key | An artificial number with no meaning outside the system | `emp_id` generated with `AUTO_INCREMENT` |
| Composite key | A key made of two or more columns | `employee_projects (emp_id, project_id)` |

Why do most systems prefer **surrogate keys**? Because the real world is messier than it looks. An e-mail can change when an employee changes her name after marriage. A national ID number looks perfect, but there are foreign citizens without one, and some numbers have been issued by mistake. A system-generated number never changes and has no "exceptions". In the Bonus Chapter we will see a famous case in which a supposedly unique "natural" key was used by tens of thousands of people.

The **composite key** deserves special attention. In the `employee_projects` table, neither `emp_id` nor `project_id` is unique on its own: the same employee works on several projects, and the same project has several employees. Their **combination**, however, is unique: an employee appears only once on a given project.

::: tip 💡 QualiAdept Analogy: "The national ID number and the queue ticket"
When you go to a bank, you get a queue ticket with the number **147**. That number is a **surrogate key**: it says nothing about you, but it identifies you uniquely in today's queue and nobody else has it. Your **national ID number** is a **natural key**: it has meaning (date of birth, sex, county) and identifies you in the real world. The bank uses both: the ID number to recognise you, the ticket to know whose turn it is. Databases do the same: the surrogate key (`emp_id`) for internal links, and the natural key (`national_id`) protected with `UNIQUE` to prevent duplicates.
:::

---

### 3.3 The foreign key and referential integrity

If the primary key is a row's identity card, the **foreign key** (**FK**) is a **reference** to the identity card of a row in another table (or in the same table). Through foreign keys, tables become a coherent system.

![Fig. 5 — Primary key and foreign key: how departments and employees are linked](/images/sessions/masterclass-qa-manual/qa_s11_en/fig05_pk_fk.png)
<span class="image-caption">**Fig. 5** — Primary key and foreign key: how departments and employees are linked:</span>

- **On the left:** The "parent" table `departments`, with the primary key `dept_id`.
- **On the right:** The "child" table `employees`, where the `dept_id` column is a **foreign key** pointing to a department.
- **The arrows:** Every value in `employees.dept_id` must exist in `departments.dept_id` (or be `NULL`, if the rule allows it).
- **The row marked in red:** An employee with `dept_id = 9` would be an **orphan record**, because department 9 does not exist. The foreign key prevents this.

The rule enforced by foreign keys is called **referential integrity**: a reference must always lead to something that exists. In our schema, the constraint looks like this (we will write it ourselves in Session 12):

```sql
CONSTRAINT fk_employees_dept FOREIGN KEY (dept_id)
    REFERENCES departments (dept_id)
    ON UPDATE CASCADE ON DELETE SET NULL
```

### 3.4 What happens to the "children" when you delete the "parent"?

Suppose the company closes the "Sales" department. What happens to the three employees in `employees` who have `dept_id = 4`? The database designer chooses the behaviour through **referential actions**:

![Fig. 6 — The ON DELETE referential actions: CASCADE, SET NULL, RESTRICT](/images/sessions/masterclass-qa-manual/qa_s11_en/fig06_on_delete.png)
<span class="image-caption">**Fig. 6** — The ON DELETE referential actions: CASCADE, SET NULL, RESTRICT:</span>

- **CASCADE:** Deleting the parent automatically deletes the children too. In our database, deleting an employee automatically deletes their leave requests (`leave_requests`) and their row in `employee_details`.
- **SET NULL:** The children remain, but their link becomes `NULL`. Deleting a department leaves its employees "without a department".
- **RESTRICT / NO ACTION:** Deleting the parent is **refused** as long as it has children. This is the default behaviour in MySQL.
- **The tester's attention:** Each option is correct only if the requirements say so. A `CASCADE` set by mistake can delete thousands of records with a single click.

| Action | What it does | When it makes sense | Typical risk |
|---|---|---|---|
| `CASCADE` | Automatically deletes/updates the children | Data that makes no sense without the parent (an employee's personal details) | Unintended mass deletions |
| `SET NULL` | Sets `NULL` in the children's FK column | Optional links (an employee's department) | "Logically orphaned" data, incomplete reports |
| `RESTRICT` / `NO ACTION` | Refuses the operation | Valuable data that must not be lost | The user gets cryptic errors in the UI |
| `SET DEFAULT` | Sets the default value | Rarely used (not supported by InnoDB in MySQL) | Different behaviour across DBMSs |

::: warning 🕵️ The Tester's Eye: "Hunting for orphans"
Not all real databases have foreign keys defined. Some teams leave them out "for performance", others inherit old databases migrated several times. In these cases the application has to maintain integrity on its own, and that is where bugs appear. The query below (which you will fully understand in Session 14) looks for employees pointing to departments that do not exist:

```sql
-- "Orphan" employees: dept_id is filled in, but the department does not exist
SELECT e.emp_id, e.first_name, e.last_name, e.dept_id
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
WHERE e.dept_id IS NOT NULL
  AND d.dept_id IS NULL;
```

On our database, the expected result is **0 rows**, because the foreign key protects us. If you find rows in a real project, you have discovered a data integrity defect, usually caused by a deletion made "behind the application's back" or by a migration script.
:::

---

### 3.5 The other constraints: NOT NULL, UNIQUE, CHECK, DEFAULT

Keys are only part of the **integrity constraints**, the rules the DBMS enforces automatically, regardless of which application writes the data:

| Constraint | What it guarantees | Example in qualiadept_hr |
|---|---|---|
| `PRIMARY KEY` | Unique identification, no NULL | `pk_employees (emp_id)` |
| `FOREIGN KEY` | The reference leads to an existing row | `fk_employees_dept` |
| `NOT NULL` | The column must be filled in | `first_name NOT NULL` |
| `UNIQUE` | No two identical values | `uq_employees_email` |
| `CHECK` | The value satisfies a condition | `chk_employees_salary CHECK (salary > 0)` |
| `DEFAULT` | A default value if none is given | `status DEFAULT 'ACTIVE'` |

A key idea for testing: **validations must exist at several levels**. The UI validates for the user's convenience (immediate message, red field). The API validates because it can be called directly, bypassing the UI (as we did in Postman). The database validates as the **last line of defence**. A good tester checks every level: enter a negative salary in the UI, then send the same value directly through the API, to see whether the database rejects it or whether the application saves it without complaint.

> 💡 **Did you know?** Until version 8.0.16 (2019), MySQL accepted the `CHECK` syntax but **ignored it completely**: the constraint was not enforced. Many databases created before that version have "rules" that never worked. When you test an old system, do not assume that a constraint written in the script is actually active.

::: info 🧪 Reflection Exercise
For the `projects` table in our database, identify: the primary key, an alternate key and two `CHECK` constraints. Then think of three negative tests you would perform in the UI of a project management application to verify these rules. (Hint: look at `end_date` and `budget` in the SAMPLE_DB.sql file.)
:::

---

## Chapter 4: Relationships between tables and ER diagrams 🔗

::: info 🧠 Perspective
We have seen that a foreign key links two tables. But not all links are the same: an employee has **one single** set of personal details, a department has **many** employees, and an employee can work on **several** projects, while each project has **several** employees. These kinds of links are called **cardinalities**, and recognising them quickly is a skill that helps you write better tests and correct queries.
:::

### 4.1 One-to-one (1:1)

In a **1:1** relationship, a row in table A corresponds to at most one row in table B, and vice versa. In our database, each employee has at most one row in `employee_details`, which holds sensitive data: national ID number, date of birth, address.

Why don't we put these columns directly into `employees`? Common reasons: **security** (sensitive data can have separate access rights, as required by GDPR), **performance** (the main table stays small and fast) and **optionality** (not all employees have filled in these details yet). Technically, a 1:1 relationship is implemented by making the child table's primary key also a foreign key: `employee_details.emp_id` is both PK and FK.

### 4.2 One-to-many (1:N)

The **1:N** relationship is the most common: one row in the parent table corresponds to several rows in the child table. A department has several employees, but an employee belongs to one department. An employee has several leave requests, but a request belongs to one employee.

The implementation rule is simple and worth memorising: **the foreign key always sits on the "many" side**. The `dept_id` column is in `employees`, not the other way round. We could not put a list of employees into a single cell in `departments`, because it would break the atomic values rule.

### 4.3 Many-to-many (N:N)

In an **N:N** relationship, a row in A corresponds to several rows in B, **and vice versa**. An employee works on several projects, and a project has several employees. Relational databases cannot represent this relationship directly. The solution is a **junction table** (also called an *associative* or *bridge table*), which turns the N:N relationship into two 1:N relationships.

In our database, the junction table is `employee_projects`. Each row says: "employee X works on project Y, with role Z and allocation W%". Note that the junction table can have **its own attributes**: the role and the allocation percentage belong neither to the employee nor to the project, but to the **link** between them.

### 4.4 The recursive (self-referencing) relationship

A special case appears when a table links to itself. In `employees`, the `manager_id` column is a foreign key that also points to a row in `employees`. Andrei Popescu (`emp_id = 1`) is the manager of Cristian, Maria and Vlad. This is how hierarchies are modelled: org charts, product categories and subcategories, comments and replies to comments.

![Fig. 7 — The three relationship types in the qualiadept_hr database](/images/sessions/masterclass-qa-manual/qa_s11_en/fig07_tipuri_relatii.png)
<span class="image-caption">**Fig. 7** — The three relationship types in the qualiadept_hr database:</span>

- **1:1 (top):** An employee has at most one personal details row. Employee 14, Simona Pavel, has no details filled in yet.
- **1:N (middle):** A department has several employees. The "Research" department has no employees, and Radu Stan has no department.
- **N:N (bottom):** Employees and projects are linked through the `employee_projects` table. The "Legacy Migration" project has no members yet.
- **The edge cases:** They are intentional. We will use them in Session 14 to understand the difference between `INNER JOIN` and `LEFT JOIN`.

::: tip 💡 QualiAdept Analogy: "The family life of data"
Relationships between tables are like relationships between people. **1:1** is like the relationship between a person and their valid passport: a person has at most one valid passport, and a passport belongs to one person. **1:N** is like the relationship between a mother and her children: a mother can have several children, but each child has one biological mother. **N:N** is like the relationship between students and courses: a student takes several courses, and a course has several students. And the "register" that says who is enrolled in which course, and with what grade, is exactly the **junction table**.
:::

---

### 4.5 Cardinality and optionality: Crow's Foot notation

To draw relationships, teams use **entity-relationship diagrams** (*ER diagrams* or *ERDs*). The most popular notation in the industry is **Crow's Foot**, named after the symbol at the "many" end, which looks like a bird's foot.

Each end of a line carries **two pieces of information**: the **maximum cardinality** (one or many) and the **optionality**, i.e. the minimum cardinality (zero or one, meaning optional or mandatory).

![Fig. 8 — The Crow's Foot notation legend](/images/sessions/masterclass-qa-manual/qa_s11_en/fig08_crows_foot.png)
<span class="image-caption">**Fig. 8** — The Crow's Foot notation legend:</span>

- **The vertical bar (|):** Means "one".
- **The circle (○):** Means "zero", so the relationship is optional.
- **The crow's foot (<):** Means "many".
- **The combinations:** "||" = exactly one, "○|" = zero or one, "|<" = one or many, "○<" = zero or many.
- **How to read it:** The symbol next to an entity describes **how many rows of that entity** correspond to one row of the entity at the other end.

With this notation we can now draw the whole practice database, which we will use until the end of the course:

![Fig. 9 — ER diagram of the qualiadept_hr database](/images/sessions/masterclass-qa-manual/qa_s11_en/fig09_er_qualiadept_hr.png)
<span class="image-caption">**Fig. 9** — ER diagram of the qualiadept_hr database:</span>

- **Six tables:** `departments`, `employees`, `employee_details`, `projects`, `employee_projects` and `leave_requests`.
- **PK and FK:** Primary keys are marked with ► (PK), foreign keys with FK.
- **The recursive relationship:** The loop on `employees` represents the manager–subordinate link.
- **Two links between the same tables:** `leave_requests` has two foreign keys to `employees`: who **requests** the leave (`emp_id`) and who **approves** it (`approved_by`).

> 💡 **Did you know?** ER diagrams were proposed in 1976 by the Taiwanese-American computer scientist **Peter Chen**, in the paper *"The Entity-Relationship Model – Toward a Unified View of Data"*. His original notation used diamonds for relationships. The more compact Crow's Foot notation was later popularised by Gordon Everest and by the CASE tools of the 1980s.

::: warning 🕵️ The Tester's Eye: "The ER diagram as a source of test cases"
An ER diagram is a gold mine for test design, because each symbol translates directly into a test case. Examples for the relationship between `employees` and `leave_requests`:

- **The "○<" end (zero or more requests):** Test an employee **without** any leave request. The "My Leave" page should display "No Records Found", not an error.
- **The "||" end (exactly one employee):** A request cannot exist without an employee. Try to create, through the API, a request for `emp_id = 999`. You expect a `400` or `404` response, not `500 Internal Server Error`.
- **The `approved_by` relationship (optional):** A `PENDING` request has `approved_by = NULL`. What does the UI show in the "Approved by" column? A blank, a "—" or, wrongly, the text "null"?
- **Cascading deletion:** Delete a test employee and check in the database that their leave requests have also disappeared, as `ON DELETE CASCADE` requires.
:::

---

::: info 🧪 Reflection Exercise
Draw the ER diagram (in Crow's Foot notation) for a library application with the entities `Reader`, `Book`, `Author` and `Loan`. Questions that help: can a book have several authors? Can a reader have several active loans? Can a loan contain several books? Where do you need a junction table?
:::

---

## Chapter 5: Normalisation – the order that prevents chaos 🧹

::: info 🧠 Perspective
In Session 3 we learned that static testing finds defects **before** they reach the code. Normalisation is the equivalent of static testing for data structures: a set of rules which, applied when designing tables, prevent a whole family of bugs before the first line of code is written. A tester who recognises an unnormalised schema can anticipate where contradictory data will appear.
:::

### 5.1 The problem: the "Excel" table that knows everything

Suppose a developer in a hurry created a single table for the whole projects module, exactly as an Excel sheet would look:

| emp_id | employee | department | dept_location | projects |
|---|---|---|---|---|
| 5 | Cristian Stoica | Engineering | București | HR Portal Revamp, E-commerce Checkout |
| 6 | Maria Constantin | Engineering | București | HR Portal Revamp, Mobile Banking QA |
| 8 | Ana Marin | Quality Assurance | București | HR Portal Revamp, Mobile Banking QA |
| 11 | Alexandru Nistor | Human Resources | Cluj-Napoca | – |

It looks convenient: all the information is in one place. In reality, this structure produces three types of **anomalies**, which are really bugs scheduled to appear:

![Fig. 10 — The three anomalies of an unnormalised table](/images/sessions/masterclass-qa-manual/qa_s11_en/fig10_anomalii.png)
<span class="image-caption">**Fig. 10** — The three anomalies of an unnormalised table:</span>

- **The update anomaly:** The location of the "Engineering" department appears several times. If the department moves to Brașov and we update only one row, the database will contain two contradictory truths.
- **The insert anomaly:** We cannot add the new "Research" department without inventing a fake employee, because each row must describe an employee.
- **The delete anomaly:** If Alexandru Nistor leaves the company and we delete his row, we completely lose the information that the "Human Resources" department is in Cluj-Napoca.
- **The multi-valued cell:** The `projects` column contains a list, which makes a simple question such as "how many people work on Mobile Banking QA?" impossible to answer.

**Normalisation** is the process of reorganising tables to remove redundancy and these anomalies. It was also formalised by Codd, through the so-called **normal forms**. In practice, most business databases aim for the **third normal form (3NF)**.

### 5.2 First normal form (1NF): atomic values

**The rule:** Each cell contains **a single value**, with no lists and no repeating groups (for example, the columns `project1`, `project2`, `project3`). Each row is unique.

**Applying it:** The `projects` column is "unpacked": instead of one row with "HR Portal Revamp, E-commerce Checkout", we have two rows for Cristian Stoica, one per project. The key becomes the combination `(emp_id, project)`.

### 5.3 Second normal form (2NF): everything depends on the whole key

**The rule:** The table is in 1NF and **every non-key column depends on the whole key**, not just on part of it. The rule matters only for tables with composite keys.

**Applying it:** In the table obtained after 1NF, with the key `(emp_id, project)`, the `employee` column (the name) depends only on `emp_id`, not on the project. This is a **partial dependency**. The solution: the employee's name goes into a separate table, `employees`, and the junction table keeps only the keys and the attributes of the link (role, allocation). That is exactly what our `employee_projects` table looks like.

### 5.4 Third normal form (3NF): no dependency "through a middleman"

**The rule:** The table is in 2NF and **no non-key column depends on another non-key column**. This kind of dependency is called a **transitive dependency**.

**Applying it:** In `employees`, if we kept the `dept_location` column, it would depend on `department`, not directly on `emp_id`. The chain is `emp_id → department → dept_location`. The solution: the location goes into the `departments` table, and the employee keeps only `dept_id`.

![Fig. 11 — From the "Excel" table to 3NF, step by step](/images/sessions/masterclass-qa-manual/qa_s11_en/fig11_normalizare.png)
<span class="image-caption">**Fig. 11** — From the "Excel" table to 3NF, step by step:</span>

- **0NF (unnormalised):** A single table, with lists in cells and repeated data.
- **1NF:** The lists are unpacked into separate rows, and each cell holds a single value.
- **2NF:** The employee data is moved into its own table. The junction table keeps only what belongs to the link.
- **3NF:** The department data is moved into the `departments` table, and each piece of information is stored **only once**.
- **The result:** Exactly the structure of the qualiadept_hr database.

A famous phrase, attributed to the computer scientist Bill Kent, sums up the first three normal forms in a single sentence: every column must depend on **the key** (1NF), **the whole key** (2NF) and **nothing but the key** (3NF).

::: tip 💡 QualiAdept Analogy: "The family phone book"
Imagine that every family member writes grandma's address in their own address book. When grandma moves, mum updates her book, but dad forgets. At Christmas, half the family ends up at the old address. That is an **update anomaly**. The normalised solution: grandma's address is written **in one place only** (the shared address book on the fridge), and each personal book just says "see the book on the fridge". That is what a foreign key does: instead of copying the information, you keep **a reference** to it.
:::

---

### 5.5 Denormalisation: breaking the rules on purpose

Normalisation is not a religion. Sometimes teams **denormalise** on purpose: they copy certain data to make reads faster. Typical examples are reports, data warehouses and caches. For instance, an online shop may store in the `orders` table **the product price at the time of the order**, even though the price already exists in the `products` table. This is not a mistake: the price may change tomorrow, and yesterday's invoice must remain correct.

For the tester, the golden rule is: **wherever there is copied data, there is a risk that it no longer matches**. Every copy is a test case: you change the source and check whether (and when) the copy is updated, or check that, intentionally, it is **not** updated.

::: warning 🕵️ The Tester's Eye: "Same name, two versions"
A real and very common bug in HR applications: in OrangeHRM you rename the "Quality Assurance" department to "QA & Testing". The admin page shows the new name, but the PDF report generated overnight, the time-tracking list and the automatic e-mails still use the old name. The cause: somewhere, the department name was **copied** as text instead of being referenced through `dept_id`. The test case you derive: "After renaming a department, all screens, reports and notifications display the new name". And the database check would be a query looking for the old text in all the tables where it might appear.
:::

---

::: info 🧪 Reflection Exercise
You have received an `orders` table with the columns: `order_id`, `date`, `customer_name`, `customer_phone`, `customer_city`, `products` (for example "Laptop x1, Mouse x2"), `total`. Identify at least one anomaly of each type (update, insert, delete). Then propose a 3NF structure with the tables `customers`, `orders`, `products` and `order_items`. Which columns would each have, and where would the foreign keys go?
:::

---


<InteractiveChallenge id="qa-s11-2" />

## Chapter 6: DBMSs, the SQL language and your lab 🛠️

::: info 🧠 Perspective
So far we have built the vocabulary and the mental model. Before writing the first statements in Session 12, you need three things: to know which database systems you will meet in projects, to understand how the SQL language is organised, and to have your own working lab, with the qualiadept_hr database installed on your computer.
:::

### 6.1 The most popular relational DBMSs

| DBMS | Licence type | Where you meet it | Useful detail for testers |
|---|---|---|---|
| MySQL | Open source (GPL) + Oracle commercial editions | Web apps, OrangeHRM, WordPress | Permissive behaviour in some SQL modes (check `sql_mode`) |
| PostgreSQL | Open source (PostgreSQL licence) | Start-ups, complex apps, GIS | Very strict about data types, close to the SQL standard |
| Microsoft SQL Server | Commercial (+ free Express edition) | Corporations, .NET apps, banks | The SSMS tool, the T-SQL dialect (`TOP` instead of `LIMIT`) |
| Oracle Database | Commercial | Banks, telecoms, public sector | The PL/SQL dialect, `ROWNUM`/`FETCH FIRST` |
| SQLite | Public domain | Mobile apps, browsers, automated tests | A single file, no server; flexible typing |
| MariaDB | Open source (GPL) | Linux distributions, MySQL alternative | MySQL fork, highly compatible |

The good news: **the core of SQL is standardised** (ISO/IEC 9075), so 80–90% of what you learn works the same everywhere. Differences appear in the details: data types, date functions, limiting the number of rows or auto-generating IDs. In this course we use **MySQL 8**, and where PostgreSQL differs significantly, we will add a note.

### 6.2 The five "sub-languages" of SQL

**SQL** (*Structured Query Language*), pronounced "es-cue-el" or "sequel", is the language we use to talk to any relational DBMS. Its statements fall into five families, and the structure of Module 4 follows exactly this division:

![Fig. 12 — The five families of SQL statements and the sessions in which we study them](/images/sessions/masterclass-qa-manual/qa_s11_en/fig12_sql_sublimbaje.png)
<span class="image-caption">**Fig. 12** — The five families of SQL statements and the sessions in which we study them:</span>

- **DDL (*Data Definition Language*):** Defines the structure: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`. Session 12.
- **DML (*Data Manipulation Language*):** Changes the data: `INSERT`, `UPDATE`, `DELETE`. Session 13.
- **DQL (*Data Query Language*):** Reads the data: `SELECT` with all its clauses. Session 14, the one testers use most.
- **TCL (*Transaction Control Language*):** Controls transactions: `COMMIT`, `ROLLBACK`, `SAVEPOINT`. Session 13.
- **DCL (*Data Control Language*):** Manages permissions: `GRANT`, `REVOKE`. We will touch on it briefly.
- **Frequency of use:** For a manual tester, `SELECT` accounts for by far the majority of daily statements.

> 💡 **Did you know?** The language was created at IBM in 1974 by **Donald Chamberlin** and **Raymond Boyce**, under the name **SEQUEL** (*Structured English Query Language*). The name was shortened to SQL because of a trademark already registered by a British aircraft company. That is also why many people still pronounce it "sequel".

![Photo 3 — Donald Chamberlin](/images/sessions/masterclass-qa-manual/photos/qa_s11_chamberlin.jpg)
<span class="image-caption">**Photo 3** — Donald D. Chamberlin, co-creator of the SQL language (SEQUEL) at IBM, together with Raymond Boyce. Source: Dicklyon, Wikimedia Commons, licence CC BY-SA 4.0</span>

### 6.3 What a relational database guarantees: ACID in brief

A serious relational database offers four guarantees, known by the acronym **ACID**. We will test them in detail in Session 13, but it is good to know them now:

| Property | What it means | Real-life example |
|---|---|---|
| **A**tomicity | A transaction runs completely or not at all | Bank transfer: money does not vanish "on the way" |
| **C**onsistency | After the transaction, all rules are respected | You cannot end up with a negative balance if the rule forbids it |
| **I**solation | Simultaneous transactions do not interfere with each other | Two people book the last seat on a plane: only one gets it |
| **D**urability | What has been confirmed stays saved, even after a power cut | A confirmed payment does not disappear after a server restart |

### 6.4 Your lab: installing the qualiadept_hr database

For Sessions 12–14 you need a MySQL server and a graphical client. The QualiAdept recommendation:

1. **Install MySQL Community Server 8.x** from the official website (on Windows, use the *MySQL Installer*). Write down the password of the `root` user.
2. **Install a graphical client:** *MySQL Workbench* (official, free) or *DBeaver Community* (free, works with almost any DBMS, including PostgreSQL).
3. **Connect** to the local server: host `localhost`, port `3306`, user `root`.
4. **Open the `SAMPLE_DB.sql` file**, provided with the course materials, and run it in full (in Workbench: *File → Open SQL Script*, then the lightning button ⚡).
5. **Verify the installation** with the queries below. The results must match exactly.

```sql
USE qualiadept_hr;

SELECT 'departments'       AS table_name, COUNT(*) AS row_count FROM departments
UNION ALL SELECT 'employees',         COUNT(*) FROM employees
UNION ALL SELECT 'employee_details',  COUNT(*) FROM employee_details
UNION ALL SELECT 'projects',          COUNT(*) FROM projects
UNION ALL SELECT 'employee_projects', COUNT(*) FROM employee_projects
UNION ALL SELECT 'leave_requests',    COUNT(*) FROM leave_requests;
-- Expected result: 5, 15, 14, 4, 17, 12
```

If the numbers match, congratulations: you have your own database testing environment. If not, don't panic. This is a testing situation too: read the error message, identify the line of the script that failed and look for the cause (most often: a MySQL version older than 8.0.16, or a script run twice without `DROP DATABASE`).

### 6.5 What about NoSQL? A quick look

You will also hear a lot about **NoSQL** databases (*Not only SQL*): MongoDB (JSON documents), Redis (key–value, in memory), Cassandra (distributed columns) or Neo4j (graphs). They give up part of the rigour of the relational model in exchange for flexibility or scaling across hundreds of servers.

![Fig. 13 — Relational vs. NoSQL: the same information, two models](/images/sessions/masterclass-qa-manual/qa_s11_en/fig13_relational_vs_nosql.png)
<span class="image-caption">**Fig. 13** — Relational vs. NoSQL: the same information, two models:</span>

- **On the left (relational):** The employee and the department are in separate tables, linked by a foreign key. Each piece of information is written once.
- **On the right (document, e.g. MongoDB):** Everything is in a single JSON document, with the department "embedded". Reading is fast, but the department name is copied into every document.
- **For the tester:** In NoSQL, many integrity rules (foreign keys, `CHECK`) **do not exist at database level** and must be verified in the application, and therefore in your tests.

For most business applications (HR, banking, online shops, ERP), critical data stays in relational databases. And the concepts learned today (identity, relationships, integrity, redundancy) also apply in the NoSQL world, except that the responsibility moves from the database into the code.

### 6.6 Recap and practical mission

| Concept | Short definition | Where you use it as a tester |
|---|---|---|
| Table / row / column | Entity / instance / property | Reading query results |
| NULL | Unknown or missing value | Testing optional fields, `IS NULL` |
| Primary key | Unique, mandatory, stable identifier | Finding exactly the record under test |
| Foreign key | Reference to an existing row | Integrity tests, "hunting for orphans" |
| 1:1, 1:N, N:N | The relationship types | Test cases for zero / one / many |
| ER diagram | The map of the database | Test design, understanding the system |
| Normalisation (3NF) | Each fact in one place only | Spotting the risk of contradictory data |
| SQL: DDL, DML, DQL, TCL, DCL | The families of statements | Sessions 12, 13 and 14 |

**🎯 Practical mission for Session 11:**

1. Install MySQL 8 and a graphical client, then run `SAMPLE_DB.sql` and check the number of rows in each table.
2. In MySQL Workbench, use *Database → Reverse Engineer* to generate the ER diagram of the `qualiadept_hr` database automatically. Compare it with Fig. 9 and note the differences in notation.
3. Answer, just by looking at the data in the tables (with a simple `SELECT * FROM table_name;`): Who is Diana Barbu's manager? How many projects does Ana Marin have? Which department has no employees?
4. Write **five test cases** for the "Leave" module of OrangeHRM, derived from the constraints of the `leave_requests` table (hint: `chk_leave_dates`, `chk_leave_days`, the `ENUM` values, `approved_by`).

---

## Bonus Chapter: True stories from the world of data 📜

::: info 🧠 Perspective
Every concept in this session has a real story behind it. Some are success stories that changed the industry, others are expensive warnings about what happens when the identity or integrity of data is treated lightly.
:::

### B.1 The paper IBM didn't believe in and the company that read it (1970–1979)

In 1970, Edgar F. Codd published the relational model. Paradoxically, his employer, IBM, was in no hurry to turn it into a product. The company already had a huge commercial success with **IMS**, its hierarchical database, and did not want to compete with its own product. Only in 1974 did the **System R** research project start, at the San Jose laboratory, to show that the relational model could also perform well. The SEQUEL language, the future SQL, was born there too.

IBM researchers published their results openly in scientific journals. A young entrepreneur from California, **Larry Ellison**, together with Bob Miner and Ed Oates, read these papers and understood their potential. Their company, Software Development Laboratories, launched **Oracle V2** in 1979, considered the first commercial relational DBMS based on SQL. There never was an "Oracle V1": the number 2 was chosen to inspire customer confidence. IBM launched its own SQL products only in 1981 (SQL/DS) and 1983 (DB2).

**The lesson for QA:** a well-written public specification (the System R papers) allowed several independent implementations to speak "the same language". This is where the need for **conformance testing** came from: verifying that a product complies with a standard. When you test a migration from Oracle to PostgreSQL, you are testing precisely the differences between two "dialects" of the same idea.

![Photo 4 — Larry Ellison](/images/sessions/masterclass-qa-manual/photos/qa_s11_ellison.jpg)
<span class="image-caption">**Photo 4** — Larry Ellison, co-founder of Oracle, the company that launched the first commercial SQL-based relational DBMS in 1979. Source: Oracle Corporate Communications, Wikimedia Commons, licence CC BY 2.0</span>

![Photo 5 — IBM 3380 disk module](/images/sessions/masterclass-qa-manual/photos/qa_s11_ibm_disk.jpg)
<span class="image-caption">**Photo 5** — IBM 3380 disk module (1980s), the generation of hardware on which the first commercial versions of DB2 and Oracle ran. Source: Arnold Reinhold, Wikimedia Commons, licence CC BY 2.5</span>

### B.2 The social security number used by 40,000 people (1938)

In 1938, the American company E. H. Ferree, a wallet manufacturer from Lockport, New York, had a marketing idea: to put a sample social security card in every wallet, to show how it fitted into the dedicated pocket. For realism, the company's vice-president used the **real** number of his secretary, Hilda Schrader Whitcher: **078-05-1120**.

The wallets were sold all over the country through Woolworth stores. Thousands of buyers believed the printed number was theirs and started using it in official declarations. In the following years, the US Social Security Administration recorded tens of thousands of people reporting the same number. The agency voided it and gave Hilda a new number, but the "ghost" number kept appearing in documents for decades.

**The lesson for QA:** a **natural key** that is "surely unique" (an official number, a national ID, an e-mail) may not be unique in the real world. A system that uses such a value as a primary key, without a `UNIQUE` constraint and without duplicate handling, will mix up the histories of thousands of people. Derived test cases: what happens when two users enter the same national ID number? And the same e-mail with different upper and lower case (`Ana.Marin@...` vs. `ana.marin@...`)?

### B.3 The "London Whale" and the 6-billion-dollar spreadsheet (2012)

In 2012, the investment division of JPMorgan Chase lost about **6.2 billion dollars** on credit derivatives trades, in an episode the press called the "London Whale" (after the nickname of the main trader). The internal report published by the bank in January 2013 revealed an embarrassing technical detail: the new risk model (*Value at Risk*) ran through a series of **Excel spreadsheets**, in which data was copied manually from one sheet to another. In one of the formulas, a value was divided by the **sum** of two rates instead of their **average**, which artificially reduced the reported risk, roughly by half.

**The lesson for QA:** critical data kept in manually copied files benefits from none of the guarantees discussed today: there are no keys, no constraints, no single source of truth and no history of changes. Every manual copy-paste step is a defect point. Whenever a business process moves data between systems (export, import, migration), test the **reconciliation**: the number of rows and the totals at the source must match those at the destination.

![Photo 6 — A filing cabinet with drawers](/images/sessions/masterclass-qa-manual/photos/qa_s11_filing_cabinets.jpg)
<span class="image-caption">**Photo 6** — A 36-drawer document cabinet (19th century): before databases, "normalisation" meant knowing which drawer to put a card in, and not copying it into three drawers. Source: Higinbotham (signed), Wikimedia Commons, public domain</span>

::: info 🧪 Reflection Exercise
Think of the last project (or the last application) you worked with. Where was data copied manually from one place to another (an Excel export, a report, a list sent by e-mail)? What reconciliation test could you propose to the team to make sure no information is lost or changed along the way?
:::


<InteractiveChallenge id="qa-s11-3" />
