-- =====================================================================
--  QualiAdept – Masterclass QA Manual – Baza de date de exercițiu
--  "qualiadept_hr"  (model inspirat din OrangeHRM, simplificat)
--  Folosită în Sesiunile 11 (teorie), 12 (DDL), 13 (DML), 14 (DQL)
--  Sintaxă: MySQL 8.0+   (diferențe PostgreSQL la final)
-- =====================================================================
--  Tabele:
--    departments        (1) ──< employees            1:N
--    employees          (1) ──< employees (manager)  1:N recursiv
--    employees          (1) ──  employee_details     1:1
--    employees          (N) >─< projects             N:N prin employee_projects
--    employees          (1) ──< leave_requests       1:N (+ approved_by)
-- ---------------------------------------------------------------------
--  Cazuri-limită intenționate (pentru JOIN-uri în S14):
--    * departamentul "Research" (5) nu are angajați
--    * angajatul 15 (Radu Stan) nu are departament (dept_id NULL)
--    * proiectul "Legacy Migration" (4) nu are membri
--    * angajatul 14 nu are rând în employee_details
-- =====================================================================

DROP DATABASE IF EXISTS qualiadept_hr;
CREATE DATABASE qualiadept_hr CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE qualiadept_hr;

-- ---------------------------------------------------------------------
-- 1. DEPARTMENTS
-- ---------------------------------------------------------------------
CREATE TABLE departments (
    dept_id     INT          NOT NULL AUTO_INCREMENT,
    name        VARCHAR(60)  NOT NULL,
    location    VARCHAR(60)  NOT NULL DEFAULT 'București',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_departments PRIMARY KEY (dept_id),
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 2. EMPLOYEES
-- ---------------------------------------------------------------------
CREATE TABLE employees (
    emp_id      INT            NOT NULL AUTO_INCREMENT,
    first_name  VARCHAR(50)    NOT NULL,
    last_name   VARCHAR(50)    NOT NULL,
    email       VARCHAR(100)   NOT NULL,
    phone       VARCHAR(20)    NULL,
    hire_date   DATE           NOT NULL,
    salary      DECIMAL(10,2)  NOT NULL,
    dept_id     INT            NULL,
    manager_id  INT            NULL,
    status      ENUM('ACTIVE','ON_LEAVE','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT pk_employees PRIMARY KEY (emp_id),
    CONSTRAINT uq_employees_email UNIQUE (email),
    CONSTRAINT chk_employees_salary CHECK (salary > 0),
    CONSTRAINT fk_employees_dept FOREIGN KEY (dept_id)
        REFERENCES departments (dept_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id)
        REFERENCES employees (emp_id)
        ON DELETE SET NULL
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 3. EMPLOYEE_DETAILS  (relație 1:1 cu employees)
-- ---------------------------------------------------------------------
CREATE TABLE employee_details (
    emp_id             INT          NOT NULL,
    national_id        CHAR(13)     NOT NULL,
    birth_date         DATE         NOT NULL,
    address            VARCHAR(200) NULL,
    emergency_contact  VARCHAR(100) NULL,
    CONSTRAINT pk_employee_details PRIMARY KEY (emp_id),
    CONSTRAINT uq_employee_details_nid UNIQUE (national_id),
    CONSTRAINT fk_employee_details_emp FOREIGN KEY (emp_id)
        REFERENCES employees (emp_id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 4. PROJECTS
-- ---------------------------------------------------------------------
CREATE TABLE projects (
    project_id  INT            NOT NULL AUTO_INCREMENT,
    name        VARCHAR(80)    NOT NULL,
    client      VARCHAR(80)    NOT NULL,
    start_date  DATE           NOT NULL,
    end_date    DATE           NULL,
    budget      DECIMAL(12,2)  NOT NULL DEFAULT 0,
    CONSTRAINT pk_projects PRIMARY KEY (project_id),
    CONSTRAINT uq_projects_name UNIQUE (name),
    CONSTRAINT chk_projects_dates CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_projects_budget CHECK (budget >= 0)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 5. EMPLOYEE_PROJECTS  (tabel de legătură – relația N:N)
-- ---------------------------------------------------------------------
CREATE TABLE employee_projects (
    emp_id          INT          NOT NULL,
    project_id      INT          NOT NULL,
    role            VARCHAR(40)  NOT NULL,
    allocation_pct  TINYINT      NOT NULL DEFAULT 100,
    assigned_on     DATE         NOT NULL,
    CONSTRAINT pk_employee_projects PRIMARY KEY (emp_id, project_id),
    CONSTRAINT chk_ep_allocation CHECK (allocation_pct BETWEEN 1 AND 100),
    CONSTRAINT fk_ep_emp FOREIGN KEY (emp_id)
        REFERENCES employees (emp_id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_project FOREIGN KEY (project_id)
        REFERENCES projects (project_id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 6. LEAVE_REQUESTS  (cereri de concediu – modulul "Leave" din OrangeHRM)
-- ---------------------------------------------------------------------
CREATE TABLE leave_requests (
    leave_id     INT       NOT NULL AUTO_INCREMENT,
    emp_id       INT       NOT NULL,
    leave_type   ENUM('ANNUAL','SICK','UNPAID','MATERNITY') NOT NULL,
    start_date   DATE      NOT NULL,
    end_date     DATE      NOT NULL,
    days         SMALLINT  NOT NULL,
    status       ENUM('PENDING','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    approved_by  INT       NULL,
    created_at   DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_leave_requests PRIMARY KEY (leave_id),
    CONSTRAINT chk_leave_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_leave_days CHECK (days > 0),
    CONSTRAINT fk_leave_emp FOREIGN KEY (emp_id)
        REFERENCES employees (emp_id) ON DELETE CASCADE,
    CONSTRAINT fk_leave_approver FOREIGN KEY (approved_by)
        REFERENCES employees (emp_id) ON DELETE SET NULL
) ENGINE = InnoDB;

CREATE INDEX idx_employees_last_name ON employees (last_name);
CREATE INDEX idx_leave_status ON leave_requests (status);

-- =====================================================================
-- DATE DE TEST
-- =====================================================================
INSERT INTO departments (dept_id, name, location) VALUES
 (1, 'Engineering',     'București'),
 (2, 'Quality Assurance','București'),
 (3, 'Human Resources', 'Cluj-Napoca'),
 (4, 'Sales',           'Iași'),
 (5, 'Research',        'Timișoara');      -- fără angajați

-- managerii întâi (manager_id NULL), apoi subordonații
INSERT INTO employees (emp_id, first_name, last_name, email, phone, hire_date, salary, dept_id, manager_id, status) VALUES
 ( 1, 'Andrei',   'Popescu',   'andrei.popescu@qualiadept.eu',   '0722000001', '2018-03-01', 18500.00, 1, NULL, 'ACTIVE'),
 ( 2, 'Elena',    'Ionescu',   'elena.ionescu@qualiadept.eu',    '0722000002', '2019-06-15', 16000.00, 2, NULL, 'ACTIVE'),
 ( 3, 'Mihai',    'Georgescu', 'mihai.georgescu@qualiadept.eu',  '0722000003', '2017-01-10', 14000.00, 3, NULL, 'ACTIVE'),
 ( 4, 'Ioana',    'Dumitrescu','ioana.dumitrescu@qualiadept.eu', '0722000004', '2020-09-01', 15500.00, 4, NULL, 'ACTIVE'),
 ( 5, 'Cristian', 'Stoica',    'cristian.stoica@qualiadept.eu',  '0722000005', '2021-02-01', 12500.00, 1, 1,    'ACTIVE'),
 ( 6, 'Maria',    'Constantin','maria.constantin@qualiadept.eu', '0722000006', '2021-04-12', 11800.00, 1, 1,    'ACTIVE'),
 ( 7, 'Vlad',     'Munteanu',  'vlad.munteanu@qualiadept.eu',    NULL,         '2022-07-18',  9500.00, 1, 1,    'ON_LEAVE'),
 ( 8, 'Ana',      'Marin',     'ana.marin@qualiadept.eu',        '0722000008', '2022-01-03',  9800.00, 2, 2,    'ACTIVE'),
 ( 9, 'George',   'Tudor',     'george.tudor@qualiadept.eu',     '0722000009', '2023-03-20',  8200.00, 2, 2,    'ACTIVE'),
 (10, 'Diana',    'Barbu',     'diana.barbu@qualiadept.eu',      '0722000010', '2023-10-02',  7600.00, 2, 2,    'ACTIVE'),
 (11, 'Alexandru','Nistor',    'alexandru.nistor@qualiadept.eu', '0722000011', '2020-05-11',  8900.00, 3, 3,    'ACTIVE'),
 (12, 'Raluca',   'Enache',    'raluca.enache@qualiadept.eu',    '0722000012', '2019-11-25', 10200.00, 4, 4,    'ACTIVE'),
 (13, 'Bogdan',   'Lungu',     'bogdan.lungu@qualiadept.eu',     '0722000013', '2021-08-30',  9900.00, 4, 4,    'TERMINATED'),
 (14, 'Simona',   'Pavel',     'simona.pavel@qualiadept.eu',     '0722000014', '2024-02-05',  7200.00, 2, 2,    'ACTIVE'),
 (15, 'Radu',     'Stan',      'radu.stan@qualiadept.eu',        '0722000015', '2024-06-17',  6900.00, NULL, NULL,'ACTIVE');  -- fără departament

INSERT INTO employee_details (emp_id, national_id, birth_date, address, emergency_contact) VALUES
 ( 1, '1850312400011', '1985-03-12', 'Str. Lalelelor 10, București', 'Irina Popescu 0733000001'),
 ( 2, '2880721400022', '1988-07-21', 'Bd. Unirii 5, București',      'Paul Ionescu 0733000002'),
 ( 3, '1800105120033', '1980-01-05', 'Str. Memorandumului 3, Cluj',  NULL),
 ( 4, '2900918220044', '1990-09-18', 'Str. Lăpușneanu 7, Iași',      'Dan Dumitrescu 0733000004'),
 ( 5, '1920430400055', '1992-04-30', 'Str. Viitorului 22, București',NULL),
 ( 6, '2940214400066', '1994-02-14', 'Str. Florilor 1, București',   'Ion Constantin 0733000006'),
 ( 7, '1960808400077', '1996-08-08', NULL,                           NULL),
 ( 8, '2970611400088', '1997-06-11', 'Str. Teilor 9, București',     'Carmen Marin 0733000008'),
 ( 9, '1981127400099', '1998-11-27', 'Str. Morii 4, București',      NULL),
 (10, '2990303400101', '1999-03-03', 'Str. Plopilor 18, București',  NULL),
 (11, '1910716120112', '1991-07-16', 'Str. Horea 12, Cluj',          NULL),
 (12, '2890529220123', '1989-05-29', 'Str. Copou 2, Iași',           NULL),
 (13, '1930922220134', '1993-09-22', 'Str. Sărărie 40, Iași',        NULL),
 (15, '1000101400156', '2000-01-01', 'Str. Nouă 1, București',       NULL);   -- emp 14 lipsește intenționat

INSERT INTO projects (project_id, name, client, start_date, end_date, budget) VALUES
 (1, 'HR Portal Revamp',     'Intern',          '2025-01-15', NULL,         250000.00),
 (2, 'Mobile Banking QA',    'BancaVerde SA',   '2025-03-01', '2025-12-31', 480000.00),
 (3, 'E-commerce Checkout',  'ShopRapid SRL',   '2024-09-01', '2025-06-30', 320000.00),
 (4, 'Legacy Migration',     'Intern',          '2026-01-10', NULL,         150000.00);  -- fără membri

INSERT INTO employee_projects (emp_id, project_id, role, allocation_pct, assigned_on) VALUES
 ( 1, 1, 'Tech Lead',        50, '2025-01-15'),
 ( 5, 1, 'Developer',       100, '2025-01-20'),
 ( 6, 1, 'Developer',        60, '2025-01-20'),
 ( 8, 1, 'QA Engineer',      50, '2025-02-01'),
 (14, 1, 'QA Engineer',     100, '2025-02-10'),
 ( 1, 2, 'Architect',        50, '2025-03-01'),
 ( 6, 2, 'Developer',        40, '2025-03-05'),
 ( 7, 2, 'Developer',       100, '2025-03-05'),
 ( 2, 2, 'QA Lead',          60, '2025-03-01'),
 ( 9, 2, 'QA Engineer',     100, '2025-03-10'),
 ( 8, 2, 'QA Engineer',      50, '2025-03-10'),
 (12, 2, 'Account Manager',  30, '2025-03-01'),
 ( 2, 3, 'QA Lead',          40, '2024-09-01'),
 (10, 3, 'QA Engineer',     100, '2024-09-15'),
 ( 5, 3, 'Developer',        20, '2024-09-15'),
 (12, 3, 'Account Manager',  20, '2024-09-01'),
 ( 4, 3, 'Sponsor',          10, '2024-09-01');

INSERT INTO leave_requests (leave_id, emp_id, leave_type, start_date, end_date, days, status, approved_by, created_at) VALUES
 ( 1,  5, 'ANNUAL',    '2025-07-07', '2025-07-18', 10, 'APPROVED',  1, '2025-06-01 09:15:00'),
 ( 2,  6, 'SICK',      '2025-02-10', '2025-02-12',  3, 'APPROVED',  1, '2025-02-10 08:02:00'),
 ( 3,  7, 'MATERNITY', '2026-09-01', '2027-08-31',200, 'APPROVED',  1, '2026-07-15 10:00:00'),
 ( 4,  8, 'ANNUAL',    '2025-08-04', '2025-08-08',  5, 'APPROVED',  2, '2025-07-01 14:30:00'),
 ( 5,  9, 'ANNUAL',    '2025-12-22', '2025-12-31',  6, 'PENDING',   NULL, '2025-11-20 11:11:00'),
 ( 6, 10, 'UNPAID',    '2025-05-05', '2025-05-09',  5, 'REJECTED',  2, '2025-04-15 16:45:00'),
 ( 7, 11, 'ANNUAL',    '2025-06-16', '2025-06-27', 10, 'APPROVED',  3, '2025-05-02 09:00:00'),
 ( 8, 12, 'SICK',      '2025-03-03', '2025-03-04',  2, 'APPROVED',  4, '2025-03-03 07:50:00'),
 ( 9, 14, 'ANNUAL',    '2026-01-05', '2026-01-09',  5, 'PENDING',   NULL, '2025-12-01 12:00:00'),
 (10, 15, 'ANNUAL',    '2025-10-13', '2025-10-14',  2, 'CANCELLED', NULL, '2025-09-30 15:20:00'),
 (11,  5, 'SICK',      '2025-11-03', '2025-11-05',  3, 'APPROVED',  1, '2025-11-03 08:10:00'),
 (12,  8, 'ANNUAL',    '2025-12-29', '2026-01-02',  4, 'PENDING',   NULL, '2025-12-02 10:30:00');

-- Verificare rapidă (rezultate așteptate)
--   SELECT COUNT(*) FROM departments;        -- 5
--   SELECT COUNT(*) FROM employees;          -- 15
--   SELECT COUNT(*) FROM employee_details;   -- 14
--   SELECT COUNT(*) FROM projects;           -- 4
--   SELECT COUNT(*) FROM employee_projects;  -- 17
--   SELECT COUNT(*) FROM leave_requests;     -- 12

-- =====================================================================
-- DIFERENȚE POSTGRESQL (15+)
-- =====================================================================
--  * AUTO_INCREMENT      -> INT GENERATED ALWAYS AS IDENTITY  (sau SERIAL)
--                           (la INSERT cu id explicit: OVERRIDING SYSTEM VALUE,
--                            apoi SELECT setval(...) pentru secvență)
--  * ENUM('A','B')       -> VARCHAR(20) CHECK (col IN ('A','B'))
--                           sau CREATE TYPE status_t AS ENUM (...)
--  * TINYINT             -> SMALLINT
--  * DATETIME            -> TIMESTAMP
--  * ENGINE = InnoDB, CHARACTER SET/COLLATE la CREATE DATABASE -> se omit
--  * USE qualiadept_hr   -> \c qualiadept_hr  (în psql)
--  * DROP DATABASE IF EXISTS funcționează, dar nu din interiorul bazei curente
--  * Ghilimele pentru identificatori: `col` (MySQL) vs "col" (PostgreSQL)
--  * CHECK: aplicat în MySQL doar din 8.0.16 (înainte era ignorat!)
-- =====================================================================
