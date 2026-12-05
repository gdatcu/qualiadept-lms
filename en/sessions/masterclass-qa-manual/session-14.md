# Session 14: DQL in Practice – Querying Data with SELECT

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-14-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Download SQL Database (SAMPLE_DB.sql)</a>
</div>

Welcome to the last hands-on session of Module 4! In Session 11 we learned the theory of relational databases, in Session 12 we built the structure with DDL, and in Session 13 we populated and modified it with DML. Now we reach the command you will use more than any other in your life as a tester: **SELECT**. If DDL is "the architecture of the house" and DML is "moving the furniture in", DQL (Data Query Language) is the moment you walk into the house with a flashlight and check that everything is exactly where it should be.

In this session we do not learn SQL as programmers, but as **data detectives**. Every query we write answers a test question: "What did the application actually save?", "Are there orphan records?", "Does the dashboard total match the reality in the tables?". We will work on the **qualiadept_hr** practice database, inspired by OrangeHRM, which you created in the previous sessions. Every result in this material has been verified against the data in the lab script, so you can compare what you get row by row.

---

## Chapter 1: DQL and the "Data Detective" Mindset 🔎

::: info 🧠 Perspective
In Session 1 we said that the tester is a detective and the developer an architect. So far, our detective has questioned the visible witnesses: the graphical interface (Session 7) and the API (Sessions 8–10). But the witness that never lies is the database. The interface can display "Saved successfully!" even if the row never reached the table, and the API can answer `201 Created` with a missing field. SELECT is the final interrogation: we ask the database to show us the evidence.
:::

### 1.1 What DQL is and where it fits

SQL (Structured Query Language) is divided, for teaching purposes, into several sub-languages. In Session 11 we saw all of them on a single map: **DDL** (CREATE, ALTER, DROP, TRUNCATE) defines the structure, **DML** (INSERT, UPDATE, DELETE) changes the data, **DCL** (GRANT, REVOKE) manages permissions, and **TCL** (COMMIT, ROLLBACK) controls transactions. **DQL** has a single star command, **SELECT**, but that command is so rich that it could fill an entire course on its own.

One important detail for testers: **SELECT does not change anything**. It is a read operation. For this reason, in most companies testers receive a database user with read-only rights, precisely so they can investigate without the risk of damaging other people's data. Some textbooks include SELECT in DML (the SQL standard treats it as part of data manipulation), others separate it as DQL. You will meet both classifications in interviews, and the mature answer is to know both.

### 1.2 Why does a manual tester need SELECT?

Let us imagine a typical scenario in OrangeHRM. An HR user adds a new employee, fills in the department and salary, then clicks **Save**. A green message appears on the screen. The classic black-box test stops here. A tester who knows SQL goes further and checks three layers:

1. **The presentation layer (UI):** the success message appears and the employee is visible in the list.
2. **The communication layer (API):** the `POST` request sent the fields correctly and the response contains the new ID.
3. **The data layer (DB):** the `employees` table contains exactly one new row, with the correct values, the correct department and no duplicates.

![Fig. 1 — The three layers a complete tester verifies](/images/sessions/masterclass-qa-manual/qa_s14_en/fig01_layers.png)
<span class="image-caption">**Fig. 1** — The three layers a complete tester verifies:</span>

- **UI:** what the user sees. It can be "cosmetic", for example a success message shown before the save is confirmed.
- **API:** the contract between front end and back end. We verify it with Postman and Newman.
- **Database:** the source of truth. Only here can we see side effects: duplicate rows, unexpected NULL values, data saved in another time zone, orphan records.
- **The verification arrow:** the tester starts from the UI action and goes down to the data, comparing at each level what was promised with what was delivered.

There are three types of defects that only SELECT can find quickly:

- **"Invisible" defects:** the data is saved incorrectly, but the interface displays it correctly because it re-formats it (for example, a phone number saved with spaces but shown without them).
- **Integrity defects:** orphan rows, duplicates, broken relationships. The interface does not show them because it has no screen dedicated to them.
- **Aggregation defects:** the totals in reports and dashboards do not match the real sum of the rows.

::: tip 💡 QualiAdept Analogy: "The basement archive"
Imagine a large city hall. At the front desk (UI), the clerk tells you with a smile: "Your application has been registered!". On the phone (API), her colleague confirms the registration number. But the truth is downstairs, in the basement archive: that is where the physical file is. An experienced detective is not satisfied with the smile at the front desk and goes down to the archive with a precise list of questions. SELECT is exactly that list: "Show me file number X", "Show me all files submitted today", "How many files are missing the manager's signature?". The archivist (the database engine) does not answer vague questions; you have to be precise. The better the question is phrased, the more useful the answer.
:::

### 1.3 Preparing the lab

For this session you need the **qualiadept_hr** database, created with the lab script from Session 12 (the file `SAMPLE_DB.sql`). If you modified the data in the DML exercises from Session 13, run the script again: it starts with `DROP DATABASE IF EXISTS`, so it rebuilds everything from scratch. The results in this material assume the original data.

As a tool you can use **MySQL Workbench**, **DBeaver** (free, works with almost any database) or the `mysql` command-line client. For a quick check that everything is in order, run:

```sql
USE qualiadept_hr;

SELECT 'departments' AS table_name, COUNT(*) AS row_count FROM departments
UNION ALL SELECT 'employees',         COUNT(*) FROM employees
UNION ALL SELECT 'employee_details',  COUNT(*) FROM employee_details
UNION ALL SELECT 'projects',          COUNT(*) FROM projects
UNION ALL SELECT 'employee_projects', COUNT(*) FROM employee_projects
UNION ALL SELECT 'leave_requests',    COUNT(*) FROM leave_requests;
```

The correct result is: 5 departments, 15 employees, 14 detail rows, 4 projects, 17 project assignments and 12 leave requests. If you see other numbers, do not go further: in testing, **an uncontrolled test environment produces false conclusions**.

![Fig. 2 — The qualiadept_hr database schema](/images/sessions/masterclass-qa-manual/qa_s14_en/fig02_schema.png)
<span class="image-caption">**Fig. 2** — The qualiadept_hr database schema:</span>

- **departments → employees (1:N):** a department has several employees; the column `employees.dept_id` is the foreign key.
- **employees → employees (recursive 1:N):** the `manager_id` column points to another employee in the same table. We will use this relationship for the SELF JOIN.
- **employees — employee_details (1:1):** sensitive personal data is kept separately.
- **employees >─< projects (N:N):** the relationship is resolved through the junction table `employee_projects`.
- **employees → leave_requests (1:N):** leave requests, with the approver in the `approved_by` column.
- **Intentional edge cases:** the *Research* department has no employees, the employee *Radu Stan* has no department, the *Legacy Migration* project has no members, and the employee *Simona Pavel* has no row in `employee_details`. These "holes" are there on purpose, so we can see the difference between the types of JOIN.

::: warning 🕵️ The Tester's Eye: verifying a new employee
You tested the **PIM → Add Employee** form in OrangeHRM and added the employee "Ion Test" with the email `ion.test@qualiadept.eu`. The interface says "Successfully Saved". The database verification asks three questions:

```sql
-- 1. Does the row exist, and only once?
SELECT COUNT(*) AS occurrences
FROM employees
WHERE email = 'ion.test@qualiadept.eu';          -- expected: 1

-- 2. Are the values the ones entered in the form?
SELECT emp_id, first_name, last_name, hire_date, salary, dept_id, status
FROM employees
WHERE email = 'ion.test@qualiadept.eu';

-- 3. Were the dependent rows created (e.g. personal details)?
SELECT e.emp_id, d.national_id
FROM employees e
LEFT JOIN employee_details d ON d.emp_id = e.emp_id
WHERE e.email = 'ion.test@qualiadept.eu';        -- national_id NULL = defect?
```

If the first query returns 2, you have found a double-save defect (for example, clicking **Save** twice sends two requests). If the second shows `status = 'TERMINATED'` for a new employee, the default value is wrong. All of this goes unnoticed if you only look at the screen.
:::

::: info 🧪 Reflection Exercise
Think of the last application you tested (or an online shop you use). Write down three actions from the interface and, for each one, the rows you would expect to appear, change or disappear in the database. Which of these effects are not visible in the interface at all?
:::

---

## Chapter 2: The Anatomy of a SELECT Query 🧱

::: info 🧠 Perspective
In Session 8 we broke an HTTP request into its parts: method, URL, headers, body. A SELECT query also has a fixed anatomy, with "organs" that each have a precise role. The difference is that, unlike the HTTP request, the order in which you **write** the clauses is not the order in which the engine **executes** them. Understanding this difference is the secret that lets a tester read a wrong query and see immediately why it returns strange results.
:::

### 2.1 The general form

Here is the complete form of a SELECT query, with all the clauses we will learn in this session:

```sql
SELECT   columns, expressions, aggregates      -- 5. what I display
FROM     table1                                -- 1. where I read from
JOIN     table2 ON join_condition              -- 1. what I link
WHERE    row_filter                            -- 2. which rows I keep
GROUP BY grouping_columns                      -- 3. how I group
HAVING   group_filter                          -- 4. which groups I keep
ORDER BY sort_columns                          -- 6. in what order
LIMIT    n OFFSET m;                           -- 7. how many rows
```

The only mandatory clauses are `SELECT` and (almost always) `FROM`. The rest are added as needed, but **always in this written order**. If you put `WHERE` after `GROUP BY`, you get a syntax error.

![Fig. 3 — The anatomy of a SELECT query](/images/sessions/masterclass-qa-manual/qa_s14_en/fig03_anatomy.png)
<span class="image-caption">**Fig. 3** — The anatomy of a SELECT query:</span>

- **The projection part (SELECT):** chooses the columns, that is, "what you want to see". It is the equivalent of a vertical selection.
- **The source part (FROM / JOIN):** sets the tables and how they are linked.
- **The filtering part (WHERE / HAVING):** removes rows and groups, respectively. It is a horizontal selection.
- **The presentation part (ORDER BY / LIMIT):** sorts and trims the final result.

### 2.2 The first SELECT: columns, aliases and expressions

The simplest query asks for all the columns of a table:

```sql
SELECT * FROM departments;
```

The asterisk (`*`) is useful for exploration, but it is a bad habit in queries you save or put into a bug report. The reason: if someone adds a new column to the table, your result changes without you having changed anything. It is better to name the columns explicitly:

```sql
SELECT first_name, last_name, salary
FROM employees;
```

You can rename the columns in the result with **aliases** (`AS`) and you can compute expressions directly in SELECT:

```sql
SELECT CONCAT(first_name, ' ', last_name)   AS employee,
       salary                               AS monthly_salary,
       salary * 12                          AS annual_salary,
       ROUND(salary * 0.10, 2)              AS bonus_10_percent
FROM employees;
```

The alias does not change anything in the table. It is only the label of the column in the result, just as a report can display "Monthly salary" for the `salary` column.

#### DISTINCT: removes duplicates from the result

```sql
SELECT DISTINCT location FROM departments;
```

The result has 4 rows (București, Cluj-Napoca, Iași, Timișoara), even though the table has 5 departments, because two departments are in București. `DISTINCT` applies to the **combination** of all the columns in the SELECT: `SELECT DISTINCT location, name` would again return 5 rows, because each pair is unique.

### 2.3 The logical order of execution

This is probably the most important idea of the whole session. The database engine does not read the query from top to bottom. It processes it in this logical order:

1. **FROM / JOIN:** gathers the rows from the tables and links them.
2. **WHERE:** keeps only the rows that meet the condition.
3. **GROUP BY:** splits the remaining rows into groups.
4. **HAVING:** keeps only the groups that meet the condition.
5. **SELECT:** computes the displayed columns and aliases.
6. **ORDER BY:** sorts the result.
7. **LIMIT / OFFSET:** trims the result to the requested number of rows.

![Fig. 4 — Written order vs. logical execution order](/images/sessions/masterclass-qa-manual/qa_s14_en/fig04_logical_order.png)
<span class="image-caption">**Fig. 4** — Written order vs. logical execution order:</span>

- **The left column:** the order in which you write the clauses, imposed by the syntax.
- **The right column:** the order in which the engine evaluates them (the logical order; the optimizer may physically change the steps, but the result must be the same).
- **Consequence 1:** in `WHERE` you cannot use an alias defined in `SELECT`, because at the time of `WHERE` the alias does not exist yet.
- **Consequence 2:** in `WHERE` you cannot use aggregate functions (`COUNT`, `SUM`), because the groups have not been formed yet. That is what `HAVING` is for.
- **Consequence 3:** in `ORDER BY` you can use aliases, because sorting comes after `SELECT`.

Here is the classic error you will see in beginner colleagues:

```sql
-- WRONG: the alias annual_salary does not exist yet in WHERE
SELECT first_name, salary * 12 AS annual_salary
FROM employees
WHERE annual_salary > 150000;

-- CORRECT: repeat the expression (or use a subquery / CTE)
SELECT first_name, salary * 12 AS annual_salary
FROM employees
WHERE salary * 12 > 150000
ORDER BY annual_salary DESC;     -- here the alias is allowed
```

> 💡 **Did you know?** The SQL language was created at IBM in the early 1970s by Donald D. Chamberlin and Raymond F. Boyce, building on Edgar F. Codd's relational model. Its original name was SEQUEL (Structured English Query Language), later changed to SQL because of an existing trademark. That is why many people still pronounce it "sequel" today.

![Photo 1 — Donald D. Chamberlin, who created the SEQUEL language at IBM together with Raymond F. Boyce; it later became SQL.](/images/sessions/masterclass-qa-manual/photos/qa_s14_chamberlin.jpg)
<span class="image-caption">**Photo 1** — Donald D. Chamberlin, who created the SEQUEL language at IBM together with Raymond F. Boyce; it later became SQL. Source: Dicklyon, Wikimedia Commons, license CC BY-SA 4.0</span>

![Photo 2 — IBM Almaden Research Center in San Jose, California. The IBM San Jose Research Laboratory, where System R and SQL were developed, moved here in 1986.](/images/sessions/masterclass-qa-manual/photos/qa_s14_almaden.jpg)
<span class="image-caption">**Photo 2** — IBM Almaden Research Center in San Jose, California. The IBM San Jose Research Laboratory, where System R and SQL were developed, moved here in 1986. Source: Dicklyon, Wikimedia Commons, license CC BY-SA 4.0</span>

### 2.4 Sorting with ORDER BY and paging with LIMIT

`ORDER BY` sorts in ascending order (`ASC`, the default) or descending order (`DESC`). You can sort by several columns; the second column only decides in case of a tie on the first:

```sql
SELECT dept_id, last_name, first_name, salary
FROM employees
ORDER BY dept_id ASC, salary DESC;
```

**Careful, tester!** Without `ORDER BY`, the order of the rows is **not guaranteed**. The fact that today the rows come back in ID order is a coincidence of the implementation, not a promise. If an automated test compares the result of a query without `ORDER BY` with a fixed list, the test will become unstable (*flaky*) sooner or later.

Where do `NULL` values end up when sorting? In MySQL, `NULL` is considered smaller than any value, so it appears first with `ASC` and last with `DESC`. In PostgreSQL the default is the opposite (it appears last with `ASC`), and there you can control it explicitly with `NULLS FIRST` / `NULLS LAST`. This difference is a classic source of bugs when migrating between engines.

`LIMIT` trims the result, and `OFFSET` skips a number of rows. Together they implement **pagination**, exactly the mechanism behind the "Page 1, 2, 3..." lists in OrangeHRM or the `?page=2&limit=10` parameters of an API:

```sql
-- page 2, 5 employees per page, ordered by name
SELECT emp_id, last_name, first_name
FROM employees
ORDER BY last_name, first_name
LIMIT 5 OFFSET 5;
```

::: warning 🕵️ The Tester's Eye: the pagination that "loses" an employee
The employee list in the application is sorted by name, 5 per page. The tester notices that one employee appears both on page 2 and on page 3, while another does not appear anywhere. The cause: sorting only by `last_name`, where two employees share the same last name. Without a unique tie-breaker (for example `emp_id`), the database can return the ties in a different order on every request. The correct query adds the primary key at the end: `ORDER BY last_name, first_name, emp_id`. The defect reproduces rarely and looks random, so it is exactly the kind of bug that only a tester who knows SQL will find.
:::

### 2.5 Useful functions in SELECT

A few scalar functions (which work on each row individually) come up constantly in QA checks:

| Function (MySQL) | What it does | Verification example |
|---|---|---|
| `CONCAT(a, b)` | joins texts | full name shown in the UI |
| `UPPER()`, `LOWER()`, `TRIM()` | normalizes text | emails saved with capitals or spaces |
| `LENGTH()`, `CHAR_LENGTH()` | length in bytes / characters | truncated fields, diacritics (Ș = 2 bytes) |
| `COALESCE(a, b)` | the first non-NULL value | showing "N/A" instead of blank |
| `DATE_FORMAT(d, '%d.%m.%Y')` | formats the date | comparing with the UI format |
| `TIMESTAMPDIFF(YEAR, d1, d2)` | difference between dates | seniority, age |
| `DATEDIFF(d2, d1)` | difference in days | length of a leave |
| `CASE WHEN ... THEN ... END` | conditional logic | classifying salaries into bands |

An example that combines several of them:

```sql
SELECT CONCAT(first_name, ' ', last_name)            AS employee,
       COALESCE(phone, 'no phone')                    AS phone,
       TIMESTAMPDIFF(YEAR, hire_date, '2026-01-01')   AS years_of_service,
       CASE
         WHEN salary >= 15000 THEN 'Senior'
         WHEN salary >= 10000 THEN 'Mid'
         ELSE 'Junior'
       END                                            AS band
FROM employees
ORDER BY years_of_service DESC;
```

> 💡 **Did you know?** `LENGTH('Ștefan')` returns 7 in MySQL with utf8mb4, because the letter "Ș" takes 2 bytes, while `CHAR_LENGTH('Ștefan')` returns 6. If a column is limited in bytes, a name with diacritics may be rejected even though it "looks" short enough. It is an excellent boundary-value test for Romanian applications.

::: info 🧪 Reflection Exercise
Write a query that displays, for each employee, the full name, the annual salary and the band ("Senior" / "Mid" / "Junior"), sorted in descending order of annual salary. Then ask yourself: if the application displays the band computed in the UI, and the business rule changes (for example "Senior" from 16,000), how many places in the system would have to change? What test would you write to catch a mismatch between the UI and the rule?
:::

---


<InteractiveChallenge id="qa-s14-1" />

## Chapter 3: Filtering Rows with WHERE 🎯

::: info 🧠 Perspective
In Session 5 we learned equivalence partitioning (EP) and boundary value analysis (BVA). We drew number lines, marked boundaries and asked what happens exactly on the "border". The WHERE clause is where these concepts become code: every condition in WHERE defines a partition, and every operator (`>`, `>=`, `BETWEEN`) has its own boundaries. A tester who understands WHERE can read the query behind a UI filter and immediately guess where the defect is hiding.
:::

### 3.1 Comparison and logical operators

WHERE takes a condition that, for each row, evaluates to true, false or unknown. Only the rows for which the condition is **true** go further.

| Operator | Meaning | Example |
|---|---|---|
| `=` , `<>` (or `!=`) | equal, different | `status = 'ACTIVE'` |
| `>` , `>=` , `<` , `<=` | comparisons | `salary >= 10000` |
| `BETWEEN a AND b` | **closed** interval [a, b] | `salary BETWEEN 9000 AND 12000` |
| `IN (...)` | membership in a list | `status IN ('ON_LEAVE','TERMINATED')` |
| `LIKE` | pattern match | `last_name LIKE '%escu'` |
| `IS NULL` , `IS NOT NULL` | testing for a missing value | `phone IS NULL` |
| `AND` , `OR` , `NOT` | combining conditions | `dept_id = 2 AND salary > 8000` |

First example: all employees in the QA department (dept_id = 2), from the best paid to the least paid.

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE dept_id = 2
ORDER BY salary DESC;
```

Result: Elena Ionescu (16,000), Ana Marin (9,800), George Tudor (8,200), Diana Barbu (7,600), Simona Pavel (7,200), that is, 5 rows.

### 3.2 BETWEEN, IN and LIKE

**BETWEEN** includes both ends. The query below returns 5 employees, from Vlad Munteanu (9,500) to Maria Constantin (11,800). An employee with a salary of exactly 9,000 or exactly 12,000 would have been included.

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE salary BETWEEN 9000 AND 12000
ORDER BY salary;
```

**IN** replaces a chain of `OR`s and makes the query much more readable:

```sql
SELECT first_name, last_name, status
FROM employees
WHERE status IN ('ON_LEAVE', 'TERMINATED');   -- Vlad Munteanu, Bogdan Lungu
```

**LIKE** searches for text patterns, using two special characters: `%` means "any string of characters, including none", and `_` means "exactly one character".

```sql
SELECT first_name, last_name
FROM employees
WHERE last_name LIKE '%escu'       -- ends in "escu"
ORDER BY last_name;                -- Dumitrescu, Georgescu, Ionescu, Popescu

SELECT email FROM employees WHERE email LIKE '_n%';   -- second letter is "n"
```

> 💡 **Did you know?** In MySQL, text comparisons depend on the *collation* (the comparison rule). With our database's default collation `utf8mb4_0900_ai_ci`, the suffix `_ci` means *case-insensitive*, and `_ai` means *accent-insensitive*. So `WHERE location = 'bucuresti'` also finds "București". In PostgreSQL, the same comparison is case-sensitive by default. A search filter that "works on MySQL" may break after a migration.

### 3.3 Operator precedence: the AND/OR trap

`AND` has higher precedence than `OR`, just as multiplication has precedence over addition. Suppose the business requirement is: *"Show the employees in Engineering or QA who earn more than 12,000"*. A developer in a hurry writes:

```sql
-- WRONG: AND is evaluated before OR
SELECT first_name, last_name, salary
FROM employees
WHERE dept_id = 1 OR dept_id = 2 AND salary > 12000;
```

The engine reads `dept_id = 1 OR (dept_id = 2 AND salary > 12000)` and returns **5 rows**: all 4 employees in Engineering, regardless of salary (including Vlad Munteanu with 9,500 and Maria Constantin with 11,800), plus Elena Ionescu from QA. The correct version uses parentheses:

```sql
SELECT first_name, last_name, salary
FROM employees
WHERE (dept_id = 1 OR dept_id = 2) AND salary > 12000;   -- 3 rows
```

The correct result has 3 rows: Andrei Popescu, Elena Ionescu and Cristian Stoica. The difference of two rows is exactly the kind of defect that passes review if nobody counts the results.

![Fig. 5 — AND/OR precedence: same condition, two readings](/images/sessions/masterclass-qa-manual/qa_s14_en/fig05_precedence.png)
<span class="image-caption">**Fig. 5** — AND/OR precedence: same condition, two readings:</span>

- **Left:** without parentheses, `AND` "glues" only the last two conditions. Every Engineering employee passes, whatever they earn.
- **Right:** with parentheses, the salary filter applies to both departments.
- **The lesson for the tester:** when you read a requirement with "and" and "or" in the same sentence, ask for written clarification. The ambiguity of natural language very often becomes a precedence bug in the code.

::: warning 🕵️ The Tester's Eye: the combined filter in OrangeHRM
In the **PIM → Employee List** module, the application lets you filter by *Employment Status* and *Sub Unit*. A good test combines the filters and counts the results in the UI, then runs the equivalent query in the DB. If the UI shows 5 rows and the correct query with parentheses returns 3, you have a precedence bug in the back end. In the bug report, include **both** queries: the correct one (the expected result) and, if you can get it from the logs, the one generated by the application (the actual result).
:::

### 3.4 NULL: the value that is not a value

`NULL` means "unknown" or "missing". It is not zero, it is not an empty string and, most importantly, **it is not equal to anything, not even to itself**. For this reason, SQL uses **three-valued logic**: a condition can be `TRUE`, `FALSE` or `UNKNOWN`. And WHERE keeps only the rows with `TRUE`.

```sql
-- WRONG: never returns anything
SELECT * FROM employees WHERE phone = NULL;

-- CORRECT
SELECT emp_id, first_name, last_name FROM employees WHERE phone IS NULL;   -- Vlad Munteanu
```

Now the subtle trap. How many employees have a phone number other than `0722000001` (Andrei Popescu's)? Intuitively: 15 − 1 = 14. The reality:

```sql
SELECT COUNT(*) FROM employees WHERE phone <> '0722000001';    -- 13, not 14!
```

Vlad Munteanu has `phone = NULL`, and the comparison `NULL <> '0722000001'` yields `UNKNOWN`, not `TRUE`. His row disappears from the result. If you want to include it, you have to say so explicitly:

```sql
SELECT COUNT(*) FROM employees
WHERE phone <> '0722000001' OR phone IS NULL;                  -- 14
```

![Fig. 6 — Three-valued logic in SQL](/images/sessions/masterclass-qa-manual/qa_s14_en/fig06_null_logic.png)
<span class="image-caption">**Fig. 6** — Three-valued logic in SQL:</span>

- **The AND table:** `FALSE AND UNKNOWN` yields `FALSE` (a single false is enough), but `TRUE AND UNKNOWN` yields `UNKNOWN`.
- **The OR table:** `TRUE OR UNKNOWN` yields `TRUE` (a single true is enough), but `FALSE OR UNKNOWN` yields `UNKNOWN`.
- **NOT UNKNOWN** stays `UNKNOWN`: negation does not "fix" the unknown.
- **The golden rule:** any comparison with `NULL` (`=`, `<>`, `>`, `<`) yields `UNKNOWN`. For `NULL`, use only `IS NULL` / `IS NOT NULL` or the `COALESCE` function.

> 💡 **Did you know?** The same effect appears with `NOT IN`. If the list in `NOT IN (...)` contains a single `NULL`, the query returns zero rows, however much data there is in the table. It is one of the best-known "phantom bugs" in SQL reports. The safe alternative is `NOT EXISTS`, which we will see in Chapter 6.

### 3.5 WHERE and boundary values: EP + BVA applied in SQL

Suppose the business rule in the HR application says: *"An employee is eligible for the mentoring program if they have at least 2 and at most 5 years of service (inclusive)"*. The back-end query could be:

```sql
SELECT emp_id, first_name, last_name, hire_date
FROM employees
WHERE TIMESTAMPDIFF(YEAR, hire_date, CURDATE()) BETWEEN 2 AND 5;
```

As testers, we immediately apply BVA from Session 5: the boundaries are 2 and 5, so we test employees with exactly 1 year and 364 days, 2 years, 5 years, and 5 years and one day of service. We also ask questions that only SQL raises:

- `TIMESTAMPDIFF(YEAR, ...)` counts **completed whole years**. An employee with 5 years and 11 months still has "5", so they are included. Is that what the business wanted?
- What happens to an employee hired on 29 February?
- The query uses `CURDATE()`, so the result depends on the day you run the test. For reproducible tests, use a fixed date (`'2026-01-01'`) or test data generated relative to the current day.

![Fig. 7 — The boundary values of a WHERE filter with BETWEEN](/images/sessions/masterclass-qa-manual/qa_s14_en/fig07_where_bva.png)
<span class="image-caption">**Fig. 7** — The boundary values of a WHERE filter with BETWEEN:</span>

- **The valid partition:** 2 to 5 years of service, with both ends included, because `BETWEEN` is a closed interval.
- **The invalid partitions:** under 2 years and over 5 years.
- **The BVA points:** 1, 2, 5 and 6 years (two-value BVA), plus 3 and 4 for three-value BVA.
- **The "> vs >=" trap:** if the developer writes `> 2 AND < 5` instead of `BETWEEN 2 AND 5`, the employees with exactly 2 and exactly 5 years disappear. It is the most frequent boundary defect in SQL.

::: info 🧪 Reflection Exercise
Write the query that finds the employees hired in 2021 (including 1 January and 31 December). You have two options: `YEAR(hire_date) = 2021` and `hire_date >= '2021-01-01' AND hire_date < '2022-01-01'`. Both return the same rows (Cristian Stoica, Maria Constantin, Bogdan Lungu, if you do not filter by status). Which option is safer if `hire_date` were of type `DATETIME`? Which one can use an index? Also think about the wrong option `hire_date BETWEEN '2021-01-01' AND '2021-12-31'` on a `DATETIME` column: what happens to an employee registered on 31 December at 14:00?
:::

---

## Chapter 4: Aggregation – COUNT, SUM, AVG, GROUP BY and HAVING 📊

::: info 🧠 Perspective
In Session 4 we built dashboards in Jira: how many bugs are open, how many have high priority, how many per component. Every widget in a dashboard is, behind the scenes, an aggregation query. When the manager asks "How many active employees do we have in each department?", the answer is not a list of rows but a **summary**. Aggregate functions and GROUP BY turn thousands of rows into a short table of figures. For a tester, these figures are the ones that must match the reports shown in the application perfectly.
:::

### 4.1 Aggregate functions

Aggregate functions take **several rows** and return **a single value**:

| Function | What it computes | How it treats NULL |
|---|---|---|
| `COUNT(*)` | the number of rows | counts every row |
| `COUNT(col)` | the number of non-NULL values | ignores NULL |
| `COUNT(DISTINCT col)` | the number of distinct values | ignores NULL |
| `SUM(col)` | the sum | ignores NULL |
| `AVG(col)` | the average | ignores NULL (in both numerator and denominator) |
| `MIN(col)` , `MAX(col)` | the minimum, the maximum | ignores NULL |

The difference between the three forms of COUNT is visible immediately on our data:

```sql
SELECT COUNT(*)                AS total_employees,      -- 15
       COUNT(phone)            AS with_phone,           -- 14 (Vlad has none)
       COUNT(dept_id)          AS with_department,      -- 14 (Radu has none)
       COUNT(DISTINCT dept_id) AS departments_in_use    -- 4  (Research has nobody)
FROM employees;
```

This single query already tells a data-quality story: one employee without a phone, one without a department and an empty department. Without having looked at a single individual row, you have found three potential issues to investigate.

**The average-with-NULL trap.** `AVG` ignores NULL values. If a `bonus` column has the values 1000, 2000 and NULL, `AVG(bonus)` gives 1500, not 1000. Sometimes this is correct (the bonus is not known), sometimes it is a defect (a missing bonus actually means 0). To treat missing as zero, you write `AVG(COALESCE(bonus, 0))`. As a tester, always ask: *what does NULL mean in this field, from the business point of view?*

### 4.2 GROUP BY: splitting into groups

`GROUP BY` splits the rows into "buckets" according to the value of one or more columns, and the aggregate function is computed separately for each bucket.

```sql
SELECT dept_id,
       COUNT(*)              AS employees,
       ROUND(AVG(salary), 2) AS avg_salary,
       MIN(salary)           AS minimum,
       MAX(salary)           AS maximum
FROM employees
GROUP BY dept_id
ORDER BY dept_id;
```

| dept_id | employees | avg_salary | minimum | maximum |
|---|---|---|---|---|
| NULL | 1 | 6900.00 | 6900.00 | 6900.00 |
| 1 | 4 | 13075.00 | 9500.00 | 18500.00 |
| 2 | 5 | 9760.00 | 7200.00 | 16000.00 |
| 3 | 2 | 11450.00 | 8900.00 | 14000.00 |
| 4 | 3 | 11866.67 | 9900.00 | 15500.00 |

Notice the row with `dept_id = NULL`: in GROUP BY, all NULL values end up **in the same group**. It is the only place in SQL where NULLs are treated as "equal". In MySQL, the NULL row comes first in ascending order.

![Fig. 8 — How GROUP BY works](/images/sessions/masterclass-qa-manual/qa_s14_en/fig08_group_by.png)
<span class="image-caption">**Fig. 8** — How GROUP BY works:</span>

- **Step 1 (left):** the rows of the `employees` table, each with `dept_id` and salary.
- **Step 2 (middle):** the rows are sorted into buckets by `dept_id`. Radu Stan, who has no department, has his own NULL bucket.
- **Step 3 (right):** each bucket becomes **a single row** in the result, with `COUNT` and `AVG` computed only on its own rows.
- **The rule:** every column in SELECT that is not in GROUP BY must be inside an aggregate function. Otherwise the engine does not know which value to pick from the bucket.

This last rule is enforced in MySQL 8 by the `ONLY_FULL_GROUP_BY` mode (active by default). The query below raises an error, because a department has several employees and it is not clear whose `first_name` should be displayed:

```sql
-- ERROR in MySQL 8 (ONLY_FULL_GROUP_BY)
SELECT dept_id, first_name, COUNT(*)
FROM employees
GROUP BY dept_id;
```

In older MySQL versions, or with this mode disabled, the query "worked" and returned some arbitrary name from the group. Reports built on such queries displayed non-deterministic data that could change from one run to the next.

### 4.3 HAVING: filtering the groups

`WHERE` filters the **rows before** grouping. `HAVING` filters the **groups after** grouping. The requirement: *"The departments that have at least 3 active employees, with their average salary"*:

```sql
SELECT dept_id,
       COUNT(*)              AS active_employees,
       ROUND(AVG(salary), 2) AS avg_salary
FROM employees
WHERE status = 'ACTIVE'           -- 1. remove inactive rows
GROUP BY dept_id                  -- 2. group
HAVING COUNT(*) >= 3              -- 3. remove small groups
ORDER BY active_employees DESC;
```

The result has 2 rows: QA (dept_id 2) with 5 active employees and an average of 9,760, then Engineering (dept_id 1) with 3 active employees and an average of 14,266.67. Engineering had 4 employees in total, but Vlad Munteanu is on leave (`ON_LEAVE`) and was removed by WHERE **before** counting. Sales has 3 employees, but one is `TERMINATED`, so 2 remain and the group is removed by HAVING.

![Fig. 9 — WHERE vs. HAVING](/images/sessions/masterclass-qa-manual/qa_s14_en/fig09_where_having.png)
<span class="image-caption">**Fig. 9** — WHERE vs. HAVING:</span>

- **WHERE (the input filter):** works on individual rows and cannot use aggregate functions.
- **GROUP BY (the sorter):** forms the groups from the rows that passed WHERE.
- **HAVING (the output filter):** works on groups and can use aggregate functions (`COUNT(*) >= 3`).
- **The practical rule:** if a condition can go in WHERE, put it there. Early filtering reduces the number of rows processed and makes the query faster and easier to read.

::: tip 💡 QualiAdept Analogy: "Customs triage"
Imagine a customs checkpoint where parcels arrive from all over the world. The first customs officer (**WHERE**) checks each parcel individually and puts aside everything that is forbidden. The accepted parcels reach a sorter (**GROUP BY**), who puts them into containers according to the destination country. At the end, a supervisor (**HAVING**) looks at the containers, not at the parcels: "Containers with fewer than three parcels do not leave today." The supervisor cannot open individual parcels, and the first officer does not yet know which containers will exist. Each one has the information available at their moment in the flow, exactly as in the logical order of execution.
:::

### 4.4 Grouping by several columns

You can group by several columns at the same time. Each unique combination becomes a group:

```sql
SELECT leave_type, status, COUNT(*) AS requests, SUM(days) AS days
FROM leave_requests
GROUP BY leave_type, status
ORDER BY leave_type, status;
```

| leave_type | status | requests | days |
|---|---|---|---|
| ANNUAL | APPROVED | 3 | 25 |
| ANNUAL | CANCELLED | 1 | 2 |
| ANNUAL | PENDING | 3 | 15 |
| MATERNITY | APPROVED | 1 | 200 |
| SICK | APPROVED | 3 | 8 |
| UNPAID | REJECTED | 1 | 5 |

This table is exactly the data source for a "matrix" widget in an HR dashboard. The reconciliation test is simple: the sum of the `requests` column must be 12 (the total in `leave_requests`), and any figure shown in the dashboard must be found in this table.

::: warning 🕵️ The Tester's Eye: the dashboard that "loses" an employee
The application dashboard shows "Employees per department": Engineering 4, QA 5, HR 2, Sales 3. Total: 14. But `SELECT COUNT(*) FROM employees` returns 15. Where is the 15th employee? The grouping query behind the widget probably does an `INNER JOIN` with `departments`, and Radu Stan, who has no department, disappears. It is not necessarily a bug, but it is an **undocumented business decision**: should the dashboard show a "No department" group? You report the observation as a question (or as a requirements defect) and attach both queries. In the next chapter we will see exactly why this row disappears.
:::

::: info 🧪 Reflection Exercise
Write a query that displays, for each leave type, the number of approved requests and the total of approved days, but only for the types with more than 10 approved days. In which clause do you put the condition "approved", and in which clause the condition "more than 10 days"? The expected result has 2 rows: ANNUAL (3 requests, 25 days) and MATERNITY (1 request, 200 days).
:::

---

## Chapter 5: JOINs – Linking Tables 🔗

::: info 🧠 Perspective
In Session 11 we learned why data is "split" into several tables: normalization eliminates redundancy and protects integrity. The department name is not repeated in every employee row; instead we only have `dept_id`. The price of this elegance is that, when you want to see "the employee and the name of their department" on the same row, you have to **reconstruct** the information. The JOIN is the reconstruction operation. And for the tester, the type of JOIN chosen decides which rows appear and, above all, which rows disappear without any warning.
:::

### 5.1 INNER JOIN: only the matching pairs

`INNER JOIN` (or simply `JOIN`) keeps only the rows that have a match in **both** tables:

```sql
SELECT e.first_name, e.last_name, d.name AS department
FROM employees e
INNER JOIN departments d ON d.dept_id = e.dept_id
ORDER BY d.name, e.last_name;
```

The letters `e` and `d` are **table aliases**: they shorten the writing and remove ambiguity when two tables have columns with the same name (both have `dept_id`, and `departments.name` could be confused with other `name` columns, for example `projects.name`). The condition in `ON` says how the rows are linked: the foreign key `e.dept_id` must equal the primary key `d.dept_id`.

The result has **14 rows**, not 15. Radu Stan has `dept_id = NULL`, and `NULL = anything` yields `UNKNOWN`, so there is no match for him. Likewise, the *Research* department does not appear at all, because no employee points to it. The INNER JOIN has silently "swallowed" two pieces of information. This is the mechanism behind the 14-employee dashboard from the previous chapter.

![Fig. 10 — The types of JOIN as set diagrams](/images/sessions/masterclass-qa-manual/qa_s14_en/fig10_join_venn.png)
<span class="image-caption">**Fig. 10** — The types of JOIN as set diagrams:</span>

- **INNER JOIN:** only the intersection, that is, the employees who have an existing department.
- **LEFT JOIN:** the whole left table, plus the matches on the right. Where there is no match, the right-hand columns are NULL.
- **RIGHT JOIN:** the mirror image of LEFT JOIN, that is, the whole right table.
- **FULL OUTER JOIN:** everything from both sides. MySQL does not have it natively; we emulate it with `UNION`.
- **LEFT JOIN + `WHERE right IS NULL` (anti-join):** only the left rows without a match. It is the tester's favourite query for finding "orphans".
- **Note:** set diagrams are a useful simplification. A JOIN can also **multiply** rows (see section 5.6), something a circle cannot show.

### 5.2 LEFT JOIN: keep everything on the left

```sql
SELECT d.name AS department, e.first_name, e.last_name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
ORDER BY d.name;
```

Now *Research* appears, with `first_name` and `last_name` NULL. The result has 15 rows: 14 pairs plus the empty department. The order of the tables matters: with LEFT JOIN, the table written first (on the left) is the one kept in full.

By adding an `IS NULL` filter on the key from the right, we get an **anti-join**: the elements on the left that have no match.

```sql
-- Departments with no employees
SELECT d.dept_id, d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;                    -- Research

-- Employees with no department
SELECT e.emp_id, e.first_name, e.last_name
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
WHERE d.dept_id IS NULL;                   -- Radu Stan

-- Employees with no row in employee_details (incomplete 1:1 relationship)
SELECT e.emp_id, e.first_name, e.last_name
FROM employees e
LEFT JOIN employee_details ed ON ed.emp_id = e.emp_id
WHERE ed.emp_id IS NULL;                   -- Simona Pavel
```

These three queries are, in themselves, three data-integrity tests. An empty result means "PASS". Every row returned must be explained: is it a legitimate business situation or a defect?

![Fig. 11 — INNER vs. LEFT JOIN on the real data](/images/sessions/masterclass-qa-manual/qa_s14_en/fig11_join_example.png)
<span class="image-caption">**Fig. 11** — INNER vs. LEFT JOIN on the real data:</span>

- **Left:** the `departments` table, with Research (5) marked as "no staff".
- **Right:** an extract from `employees`, with Radu Stan (`dept_id = NULL`) marked.
- **The INNER JOIN result:** only the green lines, the ones with a match. Research and Radu disappear.
- **The LEFT JOIN result (departments on the left):** Research appears with NULL in the employee columns. Radu still does not appear, because he would be in the right-hand table, without a match.

::: tip 💡 QualiAdept Analogy: "The wedding guest list"
You have two lists: the guest list (left) and the seating plan (right). **INNER JOIN** shows you only the guests who have also been given a table. **LEFT JOIN** shows you all the guests; those without a table appear with "table: ?", exactly the people you need to call urgently. **RIGHT JOIN** shows you all the seats at the tables; the chairs without a name are empty seats. An experienced wedding planner never looks only at the INNER JOIN, because the problems are precisely in what is missing.
:::

### 5.3 RIGHT JOIN and FULL OUTER JOIN

`RIGHT JOIN` is the symmetric counterpart of LEFT JOIN. Any RIGHT JOIN can be rewritten as a LEFT JOIN by swapping the order of the tables, and most teams prefer to use only LEFT JOIN, for readability:

```sql
-- equivalent
SELECT e.first_name, d.name FROM employees e RIGHT JOIN departments d ON d.dept_id = e.dept_id;
SELECT e.first_name, d.name FROM departments d LEFT JOIN employees e ON e.dept_id = d.dept_id;
```

`FULL OUTER JOIN` keeps everything from both sides. PostgreSQL, SQL Server and Oracle support it directly. MySQL does not, so we emulate it with the union of a LEFT and a RIGHT JOIN:

```sql
SELECT e.first_name, e.last_name, d.name AS department
FROM employees e LEFT JOIN departments d ON d.dept_id = e.dept_id
UNION
SELECT e.first_name, e.last_name, d.name
FROM employees e RIGHT JOIN departments d ON d.dept_id = e.dept_id;
```

The result has **16 rows**: the 14 pairs, plus Radu Stan without a department, plus Research without employees. `UNION` removes the duplicates (the pairs that appear in both halves), while `UNION ALL` would keep them all.

### 5.4 SELF JOIN: a table linked to itself

The `manager_id` column in `employees` points to another row in the **same** table. To display "employee – manager", we use the table twice, with two different aliases:

```sql
SELECT CONCAT(e.first_name, ' ', e.last_name) AS employee,
       CONCAT(m.first_name, ' ', m.last_name) AS manager
FROM employees e
LEFT JOIN employees m ON m.emp_id = e.manager_id
ORDER BY e.emp_id;
```

With LEFT JOIN all 15 employees appear; the 4 department managers and Radu Stan have a NULL manager. How many direct reports does each manager have?

```sql
SELECT CONCAT(m.first_name, ' ', m.last_name) AS manager,
       COUNT(*)                               AS direct_reports
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
GROUP BY m.emp_id, m.first_name, m.last_name
ORDER BY direct_reports DESC;
-- Elena Ionescu 4, Andrei Popescu 3, Ioana Dumitrescu 2, Mihai Georgescu 1
```

> 💡 **Did you know?** In OrangeHRM, the "Supervisor / Subordinate" relationship in the PIM module is exactly this kind of recursive relationship. An interesting test is the "cycle": can an employee become the manager of their own manager? The query `SELECT * FROM employees e JOIN employees m ON m.emp_id = e.manager_id WHERE m.manager_id = e.emp_id` finds cycles of length 2. On our data it returns zero rows, so the test passes.

### 5.5 Multiple JOINs: the N:N relationship

The relationship between employees and projects goes through the junction table `employee_projects`. To see a project's team we need three tables:

```sql
SELECT CONCAT(e.first_name, ' ', e.last_name) AS member,
       ep.role                                AS role,
       ep.allocation_pct                      AS allocation
FROM projects p
JOIN employee_projects ep ON ep.project_id = p.project_id
JOIN employees e          ON e.emp_id      = ep.emp_id
WHERE p.name = 'Mobile Banking QA'
ORDER BY ep.allocation_pct DESC, e.last_name;
```

The result has 7 members: Vlad Munteanu (Developer, 100%), George Tudor (QA Engineer, 100%), Elena Ionescu (QA Lead, 60%), Ana Marin and Andrei Popescu (50%), Maria Constantin (40%) and Raluca Enache (Account Manager, 30%). With LEFT JOIN and GROUP BY we can also check projects without a team:

```sql
SELECT p.name, COUNT(ep.emp_id) AS members
FROM projects p
LEFT JOIN employee_projects ep ON ep.project_id = p.project_id
GROUP BY p.project_id, p.name
ORDER BY members DESC;
-- Mobile Banking QA 7, HR Portal Revamp 5, E-commerce Checkout 5, Legacy Migration 0
```

Notice `COUNT(ep.emp_id)` instead of `COUNT(*)`. For *Legacy Migration*, the LEFT JOIN produces a row with NULL right-hand columns. `COUNT(*)` would count it and display 1 member (false!), while `COUNT(ep.emp_id)` ignores the NULL and correctly displays 0. It is one of the most frequent mistakes in reports.

### 5.6 The "row explosion" trap (fan-out)

A JOIN does not only filter rows; it can also **multiply** them. If an employee works on 3 projects, after the JOIN with `employee_projects` their row appears 3 times. Any `SUM` on the employee's columns will then be 3 times larger.

The requirement: *"Total salaries per department"*. The correct version:

```sql
SELECT d.name, SUM(e.salary) AS payroll
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.name
ORDER BY d.name;
-- Engineering 52,300 · Human Resources 22,900 · Quality Assurance 48,800 · Sales 35,600
```

Now a colleague "improves" the report by adding a JOIN with the projects, so that it can later be filtered by project:

```sql
-- WRONG: each salary is added once for EVERY project of the employee
SELECT d.name, SUM(e.salary) AS payroll
FROM departments d
JOIN employees e          ON e.dept_id = d.dept_id
JOIN employee_projects ep ON ep.emp_id = e.emp_id
GROUP BY d.name
ORDER BY d.name;
-- Engineering 95,100 · Quality Assurance 74,600 · Sales 35,900  (Human Resources has disappeared!)
```

Two defects in a single query: Engineering shows 95,100 instead of 52,300 (Andrei Popescu, Cristian Stoica and Maria Constantin are each on 2 projects, so their salaries are added twice), and Human Resources disappears completely, because no HR employee is on any project (the INNER JOIN removed them).

![Fig. 12 — Row explosion after a 1:N JOIN](/images/sessions/masterclass-qa-manual/qa_s14_en/fig12_fanout.png)
<span class="image-caption">**Fig. 12** — Row explosion after a 1:N JOIN:</span>

- **Before the JOIN:** each employee appears once, with their salary.
- **After the JOIN with employee_projects:** Andrei appears twice (HR Portal, Mobile Banking), so his salary enters the SUM twice.
- **The symptom:** "inflated" totals in a report, without any syntax error.
- **The detection test:** compare `COUNT(*)` before and after the JOIN. If the number of rows grows, any aggregation on the "parent" table is suspect.

::: warning 🕵️ The Tester's Eye: the financial report that grows by itself
A "Monthly cost per department" report in the application shows values that grow every time an employee is assigned to one more project, even though no salary has changed. You already have the hypothesis: fan-out. Investigation steps:

1. Run `SELECT COUNT(*) FROM employees` (15) and `SELECT COUNT(*) FROM employees e JOIN employee_projects ep ON ep.emp_id = e.emp_id` (17). The number of rows grows, so the JOIN multiplies.
2. Compute the correct total without the JOIN with projects and compare it with the one in the report.
3. In the bug report, under "Steps to reproduce", include assigning an employee to a new project. Under "Actual result" put the total before and after; under "Expected result" put the unchanged total.
:::

### 5.7 CROSS JOIN: the Cartesian product

`CROSS JOIN` combines every row on the left with every row on the right, without any condition. `employees CROSS JOIN departments` produces 15 × 5 = **75 rows**. It looks useless, but it has a practical use in testing: generating combinations for test data (for example, all combinations of leave type × status, to check that each combination is handled in the application). Most often, however, a CROSS JOIN appears **by mistake**, when someone forgets the `ON` condition. If a report suddenly returns a number of rows equal to the product of two tables, you have found the cause.

::: info 🧪 Reflection Exercise
Write the query that displays, for each employee, the number of projects they work on, including employees with 0 projects. The result has 15 rows; four employees have 0 projects (Mihai Georgescu, Alexandru Nistor, Bogdan Lungu and Radu Stan). Which JOIN do you use? On which column do you apply COUNT? What would happen if you wrote `COUNT(*)`?
:::

---


<InteractiveChallenge id="qa-s14-2" />

## Chapter 6: Subqueries, CTEs and the QA Check Library 🧪

::: info 🧠 Perspective
In Session 9 we learned to chain requests in Postman: the result of one request (for example, a token or an ID) becomes the input of the next. Subqueries do the same thing in SQL: the result of one query becomes the input of another. And CTEs (Common Table Expressions) are the equivalent of variables in Postman: you give a name to an intermediate result and reuse it. In this chapter we bring together everything we have learned into a **library of verification queries** that you can take with you into any project.
:::

### 6.1 Scalar subqueries and subqueries in WHERE

A **scalar subquery** returns a single value and can be used anywhere you would use a constant:

```sql
-- Employees with a salary above the company average (average = 11,100)
SELECT first_name, last_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
-- Andrei Popescu, Elena Ionescu, Ioana Dumitrescu, Mihai Georgescu, Cristian Stoica, Maria Constantin
```

A subquery that returns **a list** is used with `IN`:

```sql
-- Employees who work on at least one project of the client "Intern"
SELECT first_name, last_name
FROM employees
WHERE emp_id IN (SELECT ep.emp_id
                 FROM employee_projects ep
                 JOIN projects p ON p.project_id = ep.project_id
                 WHERE p.client = 'Intern');
```

### 6.2 EXISTS and NOT EXISTS

`EXISTS` only asks whether the subquery returns **at least one row**. It is the clearest and safest form for "has / does not have" checks:

```sql
-- Employees who are not assigned to any project
SELECT e.first_name, e.last_name
FROM employees e
WHERE NOT EXISTS (SELECT 1
                  FROM employee_projects ep
                  WHERE ep.emp_id = e.emp_id)
ORDER BY e.emp_id;
-- Mihai Georgescu, Alexandru Nistor, Bogdan Lungu, Radu Stan
```

This is a **correlated subquery**: the inner condition (`ep.emp_id = e.emp_id`) refers to the current row of the outer query. Unlike `NOT IN`, `NOT EXISTS` is not affected by NULL values (see the note in Chapter 3), which is why it is the recommended option.

### 6.3 Subqueries in FROM (derived tables)

A subquery can play the role of a temporary table. The requirement: *"Employees who earn more than the average of their own department"*:

```sql
SELECT e.first_name, e.last_name, e.salary, ROUND(x.dept_avg, 2) AS dept_avg
FROM employees e
JOIN (SELECT dept_id, AVG(salary) AS dept_avg
      FROM employees
      GROUP BY dept_id) AS x
  ON x.dept_id = e.dept_id
WHERE e.salary > x.dept_avg
ORDER BY e.salary DESC;
```

The result has 5 rows: the four heads of department and Ana Marin (9,800, above the QA average of 9,760). Radu Stan does not appear: his group has `dept_id = NULL`, and the condition `x.dept_id = e.dept_id` is never true for NULL.

### 6.4 CTEs: queries that read like a story

Since MySQL 8.0, you can use the `WITH` clause to give names to intermediate results. The same query as above, but much more readable:

```sql
WITH averages AS (
    SELECT dept_id, AVG(salary) AS dept_avg
    FROM employees
    GROUP BY dept_id
)
SELECT e.first_name, e.last_name, e.salary, ROUND(a.dept_avg, 2) AS dept_avg
FROM employees e
JOIN averages a ON a.dept_id = e.dept_id
WHERE e.salary > a.dept_avg
ORDER BY e.salary DESC;
```

CTEs are very useful in complex checks, because you can build step by step: one CTE with "what it should be", one with "what it is", and a final query that compares them. Here is also an example with a **window function**, also available since MySQL 8, which ranks the employees inside each department without collapsing their rows:

```sql
SELECT d.name AS department, e.first_name, e.salary,
       RANK() OVER (PARTITION BY d.dept_id ORDER BY e.salary DESC) AS rank_in_dept
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
ORDER BY d.name, rank_in_dept;
```

> 💡 **Did you know?** Window functions (RANK, ROW_NUMBER, LAG, LEAD, SUM OVER) were added to the SQL standard in 2003, but MySQL only got them in version 8.0 (2018). If your project still runs on MySQL 5.7, the queries in this section will raise a syntax error. Always check the version with `SELECT VERSION();` before reporting a "syntax" bug.

### 6.5 The QA check library

We have reached the most practical part of the session. The queries below are **test templates**: each one corresponds to an integrity or business rule. Run after a test scenario (or periodically, on a staging environment), they find defects that no interface test sees.

![Fig. 13 — A tester's map of data checks](/images/sessions/masterclass-qa-manual/qa_s14_en/fig13_qa_checks.png)
<span class="image-caption">**Fig. 13** — A tester's map of data checks:</span>

- **Existence and uniqueness:** was the row saved only once? Are there duplicates in columns that should be unique?
- **Referential integrity:** are there orphans, that is, rows pointing to non-existent parents, or parents without mandatory children?
- **Business rules:** are the rules that cannot be expressed as simple constraints respected (total allocation ≤ 100%, a mandatory approver for approved requests)?
- **Cross-field consistency:** do the computed fields match the fields they come from (leave days vs. interval)?
- **Reconciliation:** do the totals in the reports match the sums in the tables?

**Check 1: duplicates in a column that should be unique.**

```sql
SELECT email, COUNT(*) AS occurrences
FROM employees
GROUP BY email
HAVING COUNT(*) > 1;              -- expected: 0 rows
```

On our data, the result is empty (and the `UNIQUE` constraint guarantees it). The test becomes valuable, however, on columns without a constraint, for example the combination `first_name + last_name + birth_date`, which may indicate the same person entered twice with different emails.

**Check 2: business rules on allocations.** An employee should not be allocated more than 100% of their time:

```sql
SELECT e.emp_id, e.first_name, e.last_name, SUM(ep.allocation_pct) AS total_allocation
FROM employees e
JOIN employee_projects ep ON ep.emp_id = e.emp_id
GROUP BY e.emp_id, e.first_name, e.last_name
HAVING SUM(ep.allocation_pct) > 100;
-- Cristian Stoica: 120% (100% on HR Portal Revamp + 20% on E-commerce Checkout)
```

You have found a real defect in the lab data. The constraint `CHECK (allocation_pct BETWEEN 1 AND 100)` protects each row individually, but it cannot check the **sum** across several rows. This is where the tester steps in.

**Check 3: consistency of the status with the approver.**

```sql
SELECT leave_id, status, approved_by
FROM leave_requests
WHERE (status IN ('APPROVED','REJECTED') AND approved_by IS NULL)
   OR (status IN ('PENDING','CANCELLED') AND approved_by IS NOT NULL);
-- expected: 0 rows (on our data: PASS)
```

**Check 4: leave days vs. the date interval.**

```sql
SELECT leave_id, emp_id, start_date, end_date, days,
       DATEDIFF(end_date, start_date) + 1 AS calendar_days
FROM leave_requests
WHERE days > DATEDIFF(end_date, start_date) + 1;     -- impossible: more days than the interval
```

The query returns zero rows, so no request has more days than its interval. But a finer analysis raises a question: request 12 (Ana Marin, 29.12.2025 – 02.01.2026) has `days = 4`. The interval has 5 working days from Monday to Friday, but 1 and 2 January are public holidays in Romania, so only 3 working days remain. The value 4 does not match any of the plausible rules. To test rigorously, you need a calendar table with the public holidays, and the exact rule must be confirmed with the business. Without a specification you cannot declare the bug with certainty, but you can (and must) raise the question.

**Check 5: reconciliation with the report.** The dashboard shows "Pending requests: 3". You check:

```sql
SELECT l.leave_id, CONCAT(e.first_name, ' ', e.last_name) AS employee, l.created_at
FROM leave_requests l
JOIN employees e ON e.emp_id = l.emp_id
WHERE l.status = 'PENDING'
ORDER BY l.created_at;
-- 5 George Tudor · 9 Simona Pavel · 12 Ana Marin  → 3 rows: PASS
```

| Check | Query (idea) | Result on qualiadept_hr | Verdict |
|---|---|---|---|
| Duplicate email | GROUP BY email HAVING COUNT(*) > 1 | 0 rows | PASS |
| Employee without department | LEFT JOIN departments … IS NULL | Radu Stan | To clarify |
| Empty department | LEFT JOIN employees … IS NULL | Research | To clarify |
| Missing 1:1 details | LEFT JOIN employee_details … IS NULL | Simona Pavel | Probable defect |
| Allocation > 100% | SUM(allocation_pct) > 100 | Cristian Stoica, 120% | Defect |
| Status vs. approver | combined condition | 0 rows | PASS |
| Days vs. interval | days vs. DATEDIFF + calendar | request 12 | Business question |

### 6.6 Good practice: a tester's responsible SQL

- **Work with a read-only user.** If you have write access, never run `UPDATE` or `DELETE` on a shared environment without `WHERE` and without a transaction (Session 13).
- **Add `LIMIT` when exploring.** A `SELECT *` on a 50-million-row table in a production environment can slow the application down for every user.
- **Name the columns and sort explicitly.** The queries in a bug report must produce the same result for anyone who runs them.
- **Attach the query to the bug.** A bug report with the reproduction query and its result is ten times easier for the developer to analyze.
- **Respect personal data.** Columns such as `national_id` (the Romanian CNP) are personal data protected by GDPR. Do not copy them into Jira tickets, screenshots or chats. Use `emp_id` as the identifier.
- **Note the engine version.** The differences between MySQL / PostgreSQL / SQL Server explain many "bugs" that are actually dialect differences.

Here is a bug report template that uses SQL as evidence:

| Field | Content |
|---|---|
| Title | [DB] An employee can be allocated more than 100% across projects |
| Environment | Staging, MySQL 8.0, build 2.14.3 |
| Steps to reproduce | 1. Assign employee 5 to HR Portal Revamp at 100%. 2. Assign the same employee to E-commerce Checkout at 20%. 3. Save. |
| Expected result | The application rejects the second assignment (the total would exceed 100%). |
| Actual result | The assignment is saved; the employee's total is 120%. |
| SQL evidence | `SELECT emp_id, SUM(allocation_pct) FROM employee_projects WHERE emp_id = 5 GROUP BY emp_id;` → 120 |
| Severity / Priority | Major / P2 (affects project planning and costs) |

::: info 🧪 Reflection Exercise
Write a CTE that computes the monthly cost of each project as the sum of `salary × allocation_pct / 100` for its members, then compare it with the project's budget. Reference result: Mobile Banking QA 49,230, HR Portal Revamp 40,930, E-commerce Checkout 20,090. How many months of budget does each project cover at this rate? Which project is missing from the result if you use INNER JOIN, and why?
:::

---

## Chapter 7: Recap, Conclusions and the Practical Mission 🎓

::: info 🧠 Perspective
With this session we close Module 4. In four sessions you have followed the complete journey of data: you understood the relational model (S11), built the structure (S12), populated and modified the data (S13), and now you can query it precisely (S14). In the Final Project you will use exactly these queries to prove that the application under test saves correctly what the interface promises. In Session 15 you will find ISTQB questions about data-driven testing and test design techniques, which you can now apply directly in SQL.
:::

### 7.1 What we have learned

| Concept | Key idea | Trap to remember |
|---|---|---|
| SELECT / FROM | projection: you choose the columns | `SELECT *` in saved tests |
| Logical order | FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT | SELECT alias used in WHERE |
| ORDER BY | the only guarantee of order | sorting without a unique tie-breaker in pagination |
| WHERE | filter on rows | AND/OR precedence without parentheses |
| NULL | unknown; three-valued logic | `= NULL`, `<>` hiding NULL, `NOT IN` with NULL |
| Aggregates | COUNT, SUM, AVG, MIN, MAX | `COUNT(*)` vs `COUNT(col)`; AVG ignores NULL |
| GROUP BY / HAVING | summary per group; filter on groups | ungrouped column (ONLY_FULL_GROUP_BY) |
| INNER JOIN | only the pairs | rows that silently disappear |
| LEFT JOIN + IS NULL | finding orphans | condition on the right table placed in WHERE |
| Fan-out | a 1:N JOIN multiplies rows | inflated SUM in reports |
| Subqueries / CTEs | a result used as input | `NOT IN` vs `NOT EXISTS` |
| QA checks | duplicates, orphans, rules, reconciliation | queries without `ORDER BY` and without evidence in the bug report |

One last trap deserves to be highlighted separately, because it comes up very often: **a condition on the right table of a LEFT JOIN, placed in WHERE, turns the LEFT JOIN back into an INNER JOIN.**

```sql
-- We want all departments, with the number of ACTIVE employees (including 0)
-- WRONG: WHERE removes the rows where e.status is NULL, so Research disappears
SELECT d.name, COUNT(e.emp_id) AS active
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.status = 'ACTIVE'
GROUP BY d.name;

-- CORRECT: the condition on the right table goes in ON
SELECT d.name, COUNT(e.emp_id) AS active
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id AND e.status = 'ACTIVE'
GROUP BY d.name;
-- Engineering 3 · Human Resources 2 · Quality Assurance 5 · Research 0 · Sales 2
```

### 7.2 The tester's pocket cheat sheet

```sql
-- EXISTS?             SELECT COUNT(*) FROM t WHERE key = 'x';
-- DUPLICATES?         SELECT col, COUNT(*) FROM t GROUP BY col HAVING COUNT(*) > 1;
-- ORPHANS (children)? SELECT c.* FROM child c LEFT JOIN parent p ON p.id = c.parent_id
--                     WHERE c.parent_id IS NOT NULL AND p.id IS NULL;
-- PARENTS W/O KIDS?   SELECT p.* FROM parent p
--                     WHERE NOT EXISTS (SELECT 1 FROM child c WHERE c.parent_id = p.id);
-- MISSING VALUES?     SELECT COUNT(*) - COUNT(col) AS missing FROM t;
-- RECONCILIATION?     SELECT grp, COUNT(*), SUM(value) FROM t GROUP BY grp;  -- vs report
-- FAN-OUT?            compare COUNT(*) before and after the JOIN
-- LATEST RECORDS?     SELECT * FROM t ORDER BY created_at DESC, id DESC LIMIT 10;
```

![Fig. 14 — Decision tree: which JOIN do I pick?](/images/sessions/masterclass-qa-manual/qa_s14_en/fig14_join_decision.png)
<span class="image-caption">**Fig. 14** — Decision tree: which JOIN do I pick?:</span>

- **Question 1:** do I need only the rows that have a match? If yes, I use INNER JOIN.
- **Question 2:** must I keep all the rows of a main table? If yes, I use LEFT JOIN, with the main table on the left.
- **Question 3:** am I looking only for rows **without** a match? I use LEFT JOIN + `IS NULL` or `NOT EXISTS`.
- **Question 4:** do I need all the rows from both sides? I use FULL OUTER JOIN (in MySQL, a `UNION` of LEFT and RIGHT).
- **The final check:** has the number of rows grown compared with the main table? If yes, I check for fan-out before any SUM.

### 7.3 The Practical Mission

Run the lab script on a clean database and solve the exercises below. For each exercise you have the reference result, so you can assess yourself. Write the queries in a file `S14_mission.sql`, with a comment above each one (the exercise number and the requirement).

1. Display the employees in the departments located in Cluj-Napoca. **Reference:** Mihai Georgescu, Alexandru Nistor.
2. Count the hires per year, in chronological order. **Reference:** 8 years, from 2017 (1) to 2024 (2); 2021 has the most hires (3).
3. Display the top 3 employees by salary. **Reference:** Andrei Popescu 18,500, Elena Ionescu 16,000, Ioana Dumitrescu 15,500.
4. For each location, display the number of employees and the average salary, including locations without employees. **Reference:** Iași 3 / 11,866.67; Cluj-Napoca 2 / 11,450; București 9 / 11,233.33; Timișoara 0 / NULL.
5. Total **approved** leave days in 2025, per employee, in descending order. **Reference:** Cristian Stoica 13, Alexandru Nistor 10, Ana Marin 5, Maria Constantin 3, Raluca Enache 2.
6. Which managers have direct reports with pending leave requests? **Reference:** only Elena Ionescu.
7. How many members with a QA role (the role starts with "QA") does each project have? **Reference:** Mobile Banking QA 3, HR Portal Revamp 2, E-commerce Checkout 2.
8. Display the employees who work on more than one project. **Reference:** 6 employees, each with 2 projects.
9. Display the departments with an average salary above the company average (11,100). **Reference:** Engineering 13,075, Sales 11,866.67, Human Resources 11,450.
10. Find the leave requests that include 1 January 2026. **Reference:** request 12 (Ana Marin).
11. For each department, display the active employees and the total number of employees. **Reference:** Engineering 3/4, HR 2/2, QA 5/5, Sales 2/3.
12. Find the projects whose end date has passed (before 2026-01-01) and that still have members assigned. **Reference:** Mobile Banking QA, E-commerce Checkout. Is this a data defect or a missing rule?
13. **Challenge:** write a single data-quality report (one CTE for each check in section 6.5, combined with `UNION ALL`) that returns one row for each problem found, with the columns `check_name`, `entity`, `id`, `details`.

::: info 🧪 Reflection Exercise
Choose three queries from the mission and write, for each one, a complete **test case** (ID, preconditions, steps, expected result), as in Session 2. Where does the step "run the query" go: before the UI action, after it, or at both moments? Why is comparing the state of the database **before** and **after** often stronger than a single final check?
:::

---

## Bonus Chapter: When Data Lies (or When Nobody Checks It) 🕰️

::: info 🧠 Perspective
All three stories below have the same main character: an **aggregation** or a **report** that people trusted without checking the rows behind the figure. None of them is about a syntax error. All of them are about the question a tester asks by reflex: *"Which rows was this total calculated on?"*
:::

### B.1 Reinhart and Rogoff: an average computed over an incomplete range (2010–2013)

In 2010, the Harvard economists Carmen Reinhart and Kenneth Rogoff published the study *"Growth in a Time of Debt"*. Its main conclusion became famous in political debates: countries with public debt above 90% of GDP would have a slightly negative average economic growth. The study was cited heavily in the years of austerity after the financial crisis.

In 2013, Thomas Herndon, a doctoral student at the University of Massachusetts Amherst, received the original Excel spreadsheet from the authors as an assignment for a course. He discovered that an average formula covered an incomplete range of cells: five countries (Australia, Austria, Belgium, Canada and Denmark) had been left out of the calculation. Together with other debatable methodological choices (the exclusion of some years, the way the countries were weighted), the correction published by Herndon, Ash and Pollin changed the average growth for the "above 90%" group from about −0.1% to about +2.2%. The authors acknowledged the spreadsheet error but argued that, overall, their conclusions still stood. The economic debate continued.

**The lesson for the tester:** an `AVERAGE(L30:L44)` formula instead of `AVERAGE(L30:L49)` is the exact equivalent of a WHERE that is too restrictive, or of an INNER JOIN that silently removes rows. The check that would have caught it is trivial: `COUNT(*)` on the aggregated group. How many countries should have entered the average? How many actually did?

![Photo 3 — Kenneth Rogoff, Harvard professor and former IMF chief economist, co-author of the study "Growth in a Time of Debt" (2010).](/images/sessions/masterclass-qa-manual/photos/qa_s14_rogoff.jpg)
<span class="image-caption">**Photo 3** — Kenneth Rogoff, Harvard professor and former IMF chief economist, co-author of the study "Growth in a Time of Debt" (2010). Source: International Monetary Fund, Wikimedia Commons, public domain</span>

![Photo 4 — Carmen M. Reinhart, co-author of the study, at the World Economic Forum 2011. She later served as Chief Economist of the World Bank.](/images/sessions/masterclass-qa-manual/photos/qa_s14_reinhart.jpg)
<span class="image-caption">**Photo 4** — Carmen M. Reinhart, co-author of the study, at the World Economic Forum 2011. She later served as Chief Economist of the World Bank. Source: World Economic Forum, Wikimedia Commons, license CC BY-SA 2.0</span>

### B.2 Facebook and the "average viewing time" metric (2016)

In September 2016, Facebook told its advertising partners that an important metric in their statistics panel, the **average duration of video viewed**, had been overestimated for about two years. The company estimated that the value had been inflated by 60–80%. The cause: the total viewing time was divided only by views of **at least 3 seconds**, not by all views. The very short views, which would have lowered the average, were missing from the denominator. Later, in a lawsuit filed by advertisers, the plaintiffs claimed that the overestimation had been even larger, and the case ended with a settlement in 2019.

**The lesson for the tester:** this is the trap from section 4.1, on an industrial scale. An average depends on what goes into the numerator **and** into the denominator. When you test a metric, ask for its exact definition (which rows are counted, which filters apply) and compute it independently, from the raw data. If the number of rows in the denominator differs from the total number of events, the filter must be documented and approved by the business.

![Photo 5 — The sign at the entrance of the Meta (formerly Facebook) headquarters in Menlo Park, California.](/images/sessions/masterclass-qa-manual/photos/qa_s14_facebook.jpg)
<span class="image-caption">**Photo 5** — The sign at the entrance of the Meta (formerly Facebook) headquarters in Menlo Park, California. Source: Nokia621, Wikimedia Commons, license CC BY-SA 4.0</span>

### B.3 Post Office Horizon: blind trust in the data (1999–2024)

From 1999, post offices in the United Kingdom used the **Horizon** accounting system, developed by Fujitsu. In the years that followed, the system reported cash shortfalls in the tills of many *subpostmasters* (independent operators of post office branches). Post Office Ltd. treated the figures in the system as unquestionable truth: operators were made to cover the shortfalls from their own money, many lost their contracts, and between 1999 and 2015 more than 900 were convicted of theft, false accounting or fraud on the basis of Horizon data.

In 2019, the group litigation *Bates and Others v Post Office Ltd* established in the High Court that Horizon contained errors, defects and bugs capable of causing the reported shortfalls. What followed was the quashing of dozens of convictions by the Court of Appeal (2021), a public inquiry and, in 2024, after a TV drama brought the case back to public attention, a special law that quashed the Horizon convictions en masse. The case is considered one of the most serious miscarriages of justice in British history.

**The lesson for the tester:** data in a system is not true just because it is "in the system". Reconciliation between independent sources (the physical cash vs. the report in the application), investigating discrepancies and reporting them without fear are exactly the tester's job. An ignored reconciliation query, or a "known" bug that nobody communicated, can have consequences for the lives of real people.

![Photo 6 — A village store and a mobile Post Office branch van in Beadnell, England. The British Post Office network used the Horizon accounting system from 1999.](/images/sessions/masterclass-qa-manual/photos/qa_s14_postoffice.jpg)
<span class="image-caption">**Photo 6** — A village store and a mobile Post Office branch van in Beadnell, England. The British Post Office network used the Horizon accounting system from 1999. Source: Martin Dawes (geograph.org.uk), Wikimedia Commons, license CC BY-SA 2.0</span>

> 💡 **Did you know?** In English law there was a presumption that a computer "was working properly" unless proven otherwise. The Horizon case reopened the debate about this presumption. For us testers, the question is an everyday one: who proves that the system calculates correctly? The answer should be: our tests, before the system reaches its users.

::: info 🧪 Reflection Exercise
For each of the three stories, write the SQL query (or the check) that would have flagged the problem the earliest. Hint: in the first case, a `COUNT`; in the second, comparing two denominators; in the third, a reconciliation between two sources. What do the three checks have in common?
:::

---

**Congratulations!** You have finished Module 4. You can now go down from the screen all the way to the data and prove, with precise queries, what an application really does. In Session 15 we prepare for the ISTQB Foundation Level exam, and in the Final Project you will bring together everything you have learned: a test plan, bugs in Jira, API tests in Postman and SQL checks.


<InteractiveChallenge id="qa-s14-3" />
