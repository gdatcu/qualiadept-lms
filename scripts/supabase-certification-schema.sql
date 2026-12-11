-- ============================================================================
-- QualiAdept LMS — Certification Exams, Honor Code & Verifiable Certificates
-- Supabase Project: uibnmpubdszfpuydefkg
-- Run once in Supabase Dashboard -> SQL Editor (Safe & Idempotent)
-- ============================================================================

-- 1. Course Certification Catalog (public read, service_role write)
CREATE TABLE IF NOT EXISTS public.certification_courses (
  course_slug           TEXT PRIMARY KEY,
  title_ro              TEXT NOT NULL,
  title_en              TEXT NOT NULL,
  tier                  TEXT NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard', 'pro')),
  estimated_hours       INTEGER NOT NULL DEFAULT 20,
  total_sessions        INTEGER NOT NULL DEFAULT 8,
  skills_ro             JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills_en             JSONB NOT NULL DEFAULT '[]'::jsonb,
  exam_question_count   INTEGER NOT NULL DEFAULT 15,
  time_limit_minutes    INTEGER NOT NULL DEFAULT 30,
  pass_threshold_pct    INTEGER NOT NULL DEFAULT 80,
  min_lessons_pct       INTEGER NOT NULL DEFAULT 70,
  min_labs_count        INTEGER NOT NULL DEFAULT 0,
  min_lab_sessions      INTEGER NOT NULL DEFAULT 0,
  practical_challenge_count INTEGER NOT NULL DEFAULT 3,
  min_practical_passed  INTEGER NOT NULL DEFAULT 2,
  practical_weight_pct  INTEGER NOT NULL DEFAULT 30,
  retake_cooldown_hours INTEGER NOT NULL DEFAULT 24,
  disclaimer_ro         TEXT NOT NULL DEFAULT 'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  disclaimer_en         TEXT NOT NULL DEFAULT 'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  is_active             BOOLEAN NOT NULL DEFAULT false,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Private Certification Question Bank (RLS: DENY ALL to anon/authenticated)
CREATE TABLE IF NOT EXISTS public.certification_questions (
  id                    TEXT PRIMARY KEY,
  course_slug           TEXT NOT NULL REFERENCES public.certification_courses(course_slug) ON DELETE CASCADE,
  module_tag            TEXT NOT NULL,
  difficulty            TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_ro           TEXT NOT NULL,
  question_en           TEXT NOT NULL,
  options_ro            JSONB NOT NULL,
  options_en            JSONB NOT NULL,
  correct_option_index  INTEGER NOT NULL CHECK (correct_option_index >= 0 AND correct_option_index <= 3),
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cert_questions_course
  ON public.certification_questions (course_slug, is_active);

-- 3. Honor Code & GDPR Consent Acceptances (RLS: service_role only)
CREATE TABLE IF NOT EXISTS public.honor_code_acceptances (
  id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                    TEXT NOT NULL,
  user_email                 TEXT,
  full_name_locked           TEXT NOT NULL,
  course_slug                TEXT NOT NULL REFERENCES public.certification_courses(course_slug) ON DELETE CASCADE,
  honor_code_version         TEXT NOT NULL DEFAULT 'v1.0',
  agreed_honesty             BOOLEAN NOT NULL DEFAULT false,
  agreed_public_verification BOOLEAN NOT NULL DEFAULT true,
  user_agent_hash            TEXT,
  accepted_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_honor_code_user_course
  ON public.honor_code_acceptances (user_id, course_slug, accepted_at DESC);

-- 4. Server-Tracked Exam Attempts (RLS: service_role only)
CREATE TABLE IF NOT EXISTS public.certification_exam_attempts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               TEXT NOT NULL,
  course_slug           TEXT NOT NULL REFERENCES public.certification_courses(course_slug) ON DELETE CASCADE,
  honor_code_id         UUID REFERENCES public.honor_code_acceptances(id),
  lang                  TEXT NOT NULL DEFAULT 'ro' CHECK (lang IN ('ro', 'en')),
  questions_snapshot    JSONB NOT NULL, -- [{ id, module_tag, option_order: [0..3], correct_shuffled_index }]
  answers_submitted     JSONB,
  practical_snapshot    JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{ id, module_tag, challenge_type, validator_rules }]
  practical_submissions JSONB,
  practical_passed_count INTEGER NOT NULL DEFAULT 0,
  practical_total_count INTEGER NOT NULL DEFAULT 0,
  started_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at            TIMESTAMPTZ NOT NULL,
  submitted_at          TIMESTAMPTZ,
  score_pct             INTEGER,
  correct_count         INTEGER,
  total_count           INTEGER,
  passed                BOOLEAN,
  topic_breakdown       JSONB,
  status                TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired'))
);

CREATE INDEX IF NOT EXISTS idx_cert_attempts_user_course
  ON public.certification_exam_attempts (user_id, course_slug, started_at DESC);

-- 5. Issued Verifiable Certificates (RLS: service_role only — public read via cert-verify Edge Function)
CREATE TABLE IF NOT EXISTS public.issued_certificates (
  certificate_code         TEXT PRIMARY KEY,
  user_id                  TEXT NOT NULL,
  user_email               TEXT,
  holder_name              TEXT NOT NULL,
  course_slug              TEXT NOT NULL REFERENCES public.certification_courses(course_slug) ON DELETE RESTRICT,
  course_title_ro          TEXT NOT NULL,
  course_title_en          TEXT NOT NULL,
  tier                     TEXT NOT NULL DEFAULT 'standard',
  hours_invested           INTEGER NOT NULL,
  lessons_completed        INTEGER NOT NULL DEFAULT 0,
  labs_completed           INTEGER NOT NULL DEFAULT 0,
  practical_passed_count   INTEGER NOT NULL DEFAULT 0,
  practical_total_count    INTEGER NOT NULL DEFAULT 0,
  exam_score_pct           INTEGER NOT NULL,
  skills_ro                JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills_en                JSONB NOT NULL DEFAULT '[]'::jsonb,
  disclaimer_ro            TEXT NOT NULL,
  disclaimer_en            TEXT NOT NULL,
  honor_code_acceptance_id UUID REFERENCES public.honor_code_acceptances(id),
  attempt_id               UUID REFERENCES public.certification_exam_attempts(id),
  is_public                BOOLEAN NOT NULL DEFAULT true,
  status                   TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
  revoked_reason           TEXT,
  issued_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_course_valid_cert UNIQUE (user_id, course_slug)
);

CREATE INDEX IF NOT EXISTS idx_issued_certs_user
  ON public.issued_certificates (user_id, issued_at DESC);

-- 6. Private Practical In-Browser Exam Challenges (RLS: DENY ALL to anon/authenticated)
CREATE TABLE IF NOT EXISTS public.certification_practical_challenges (
  id              TEXT PRIMARY KEY,
  course_slug     TEXT NOT NULL REFERENCES public.certification_courses(course_slug) ON DELETE CASCADE,
  module_tag      TEXT NOT NULL,
  challenge_type  TEXT NOT NULL CHECK (challenge_type IN ('http_request', 'payload', 'code_fix', 'cli_command')),
  title_ro        TEXT NOT NULL,
  title_en        TEXT NOT NULL,
  prompt_ro       TEXT NOT NULL,
  prompt_en       TEXT NOT NULL,
  context_snippet TEXT NOT NULL DEFAULT '',
  starter_input   TEXT NOT NULL DEFAULT '',
  validator_rules JSONB NOT NULL, -- { requiredPatterns: [], anyOfPatterns: [], forbiddenPatterns: [], maxLength: 500 }
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cert_practical_course
  ON public.certification_practical_challenges (course_slug, is_active);

-- Idempotent column upgrades if tables already existed before Phase 2.5
ALTER TABLE public.certification_courses ADD COLUMN IF NOT EXISTS min_lab_sessions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.certification_courses ADD COLUMN IF NOT EXISTS practical_challenge_count INTEGER NOT NULL DEFAULT 3;
ALTER TABLE public.certification_courses ADD COLUMN IF NOT EXISTS min_practical_passed INTEGER NOT NULL DEFAULT 2;
ALTER TABLE public.certification_courses ADD COLUMN IF NOT EXISTS practical_weight_pct INTEGER NOT NULL DEFAULT 30;
ALTER TABLE public.certification_exam_attempts ADD COLUMN IF NOT EXISTS practical_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.certification_exam_attempts ADD COLUMN IF NOT EXISTS practical_submissions JSONB;
ALTER TABLE public.certification_exam_attempts ADD COLUMN IF NOT EXISTS practical_passed_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.certification_exam_attempts ADD COLUMN IF NOT EXISTS practical_total_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.issued_certificates ADD COLUMN IF NOT EXISTS practical_passed_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.issued_certificates ADD COLUMN IF NOT EXISTS practical_total_count INTEGER NOT NULL DEFAULT 0;

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.certification_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_practical_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.honor_code_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issued_certificates ENABLE ROW LEVEL SECURITY;

-- Only certification_courses metadata is publicly readable; all other tables are
-- locked down exclusively to Supabase Edge Functions using SUPABASE_SERVICE_ROLE_KEY.
DROP POLICY IF EXISTS "Public read certification_courses" ON public.certification_courses;
CREATE POLICY "Public read certification_courses"
  ON public.certification_courses
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Explicitly drop any permissive policies on sensitive tables
DROP POLICY IF EXISTS "Deny anon certification_questions" ON public.certification_questions;
DROP POLICY IF EXISTS "Deny anon honor_code_acceptances" ON public.honor_code_acceptances;
DROP POLICY IF EXISTS "Deny anon certification_exam_attempts" ON public.certification_exam_attempts;
DROP POLICY IF EXISTS "Deny anon issued_certificates" ON public.issued_certificates;

-- ============================================================================
-- SEED: ALL 9 QUALIADEPT COURSES (Pilot active: security-testing-owasp)
-- ============================================================================
INSERT INTO public.certification_courses (
  course_slug, title_ro, title_en, tier, estimated_hours, total_sessions,
  skills_ro, skills_en, exam_question_count, time_limit_minutes,
  pass_threshold_pct, min_lessons_pct, min_labs_count, retake_cooldown_hours,
  disclaimer_ro, disclaimer_en, is_active
) VALUES
(
  'security-testing-owasp',
  'Testare de Securitate Aplicată pentru QA (OWASP Top 10)',
  'Applied Security Testing for QA (OWASP Top 10)',
  'standard', 24, 8,
  '["OWASP Top 10:2021 & Threat Modeling","Detectare SQL Injection & XSS","Testare Broken Access Control (IDOR / BOLA)","Autentificare, JWT & Session Security","SSRF, CSRF & Security Misconfiguration","Raportare Vulnerabilități CVSS & DevSecOps"]'::jsonb,
  '["OWASP Top 10:2021 & Threat Modeling","SQL Injection & XSS Detection","Broken Access Control (IDOR / BOLA) Testing","Authentication, JWT & Session Security","SSRF, CSRF & Security Misconfiguration","CVSS Vulnerability Reporting & DevSecOps"]'::jsonb,
  15, 25, 80, 70, 12, 24,
  'Certificat de absolvire și evaluare competențe practice emis de QualiAdept Academy. Nu reprezintă o diplomă acreditată universitar.',
  'Certificate of Completion and Practical Skill Assessment issued by QualiAdept Academy. Not an accredited university degree.',
  true
),
(
  'masterclass-qa-manual',
  'Masterclass QA Manual (ISTQB CTFL v4.0)',
  'Masterclass Manual QA (ISTQB CTFL v4.0)',
  'standard', 45, 16,
  '["Fundamente QA & Test Design (EP, BVA, Decision Tables)","Jira & Test Management (TestRail)","Web DevTools & Testare API cu Postman/Newman","Baze de Date Relaționale & SQL (MySQL 8)","Pregătire Examen ISTQB CTFL v4.0"]'::jsonb,
  '["QA Fundamentals & Test Design (EP, BVA, Decision Tables)","Jira & Test Management (TestRail)","Web DevTools & API Testing with Postman/Newman","Relational Databases & SQL (MySQL 8)","ISTQB CTFL v4.0 Exam Preparation"]'::jsonb,
  30, 45, 80, 70, 0, 24,
  'Certificat de absolvire emis de QualiAdept Academy. Nu este o certificare oficială ISTQB®.',
  'Certificate of Completion issued by QualiAdept Academy. This is not an official ISTQB® certification.',
  false
),
(
  'typescript-playwright',
  'Testare Automată E2E: TypeScript & Playwright (PRO)',
  'Automated E2E Testing: TypeScript & Playwright (PRO)',
  'pro', 50, 20,
  '["HTML5, CSS Selectors & DOM Architecture","JavaScript Asincron & TypeScript Static Typing","Playwright Locators & Web-First Assertions","Page Object Model, Custom Fixtures & Auth State","API Mocking, Trace Viewer & CI/CD GitHub Actions"]'::jsonb,
  '["HTML5, CSS Selectors & DOM Architecture","Asynchronous JavaScript & TypeScript Static Typing","Playwright Locators & Web-First Assertions","Page Object Model, Custom Fixtures & Auth State","API Mocking, Trace Viewer & CI/CD GitHub Actions"]'::jsonb,
  25, 40, 80, 80, 0, 24,
  'Certificare Practică Verificată PRO emisă de QualiAdept Academy.',
  'PRO Verified Practical Certification issued by QualiAdept Academy.',
  false
),
(
  'python-for-testing',
  'Python pentru Testare Automată (Pytest)',
  'Python for Test Automation (Pytest)',
  'standard', 25, 10,
  '["Fundamente Python & Structuri de Date","OOP & Manipulare Fișiere JSON/CSV","Framework-ul Pytest, Fixtures & Parametrizare","Testare API REST cu Requests"]'::jsonb,
  '["Python Fundamentals & Data Structures","OOP & JSON/CSV File Handling","Pytest Framework, Fixtures & Parametrization","REST API Testing with Requests"]'::jsonb,
  20, 30, 80, 70, 5, 24,
  'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  false
),
(
  'linux-for-testing',
  'Linux & CLI pentru Ingineri QA',
  'Linux & CLI for QA Engineers',
  'standard', 18, 6,
  '["Navigare Filesystem & Permisiuni UNIX","Procesare Log-uri (grep, awk, sed, pipes)","Procese, Rețelistică & Debugging Medii de Test","Bash Scripting pentru Automatizare QA"]'::jsonb,
  '["Filesystem Navigation & UNIX Permissions","Log Processing (grep, awk, sed, pipes)","Processes, Networking & Test Environment Debugging","Bash Scripting for QA Automation"]'::jsonb,
  15, 25, 80, 70, 4, 24,
  'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  false
),
(
  'java-kotlin-for-testing',
  'Java vs. Kotlin pentru Testare Automată',
  'Java vs. Kotlin for Test Automation',
  'standard', 24, 8,
  '["Fundamente Java & Kotlin pentru QA","OOP, Colecții, Lambdas & Null Safety","JUnit 5 & Arhitectură Teste Automate","Comparare Idiomatică Java vs. Kotlin"]'::jsonb,
  '["Java & Kotlin Fundamentals for QA","OOP, Collections, Lambdas & Null Safety","JUnit 5 & Automated Test Architecture","Idiomatic Java vs. Kotlin Comparison"]'::jsonb,
  20, 30, 80, 70, 5, 24,
  'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  false
),
(
  'it-made-easy',
  'IT-ul pe Înțelesul Tuturor',
  'IT Made Easy for Everyone',
  'standard', 16, 8,
  '["Arhitectură Hardware (CPU, RAM, Storage)","Sisteme de Operare & Procese","Rețele, HTTP/HTTPS, DNS & Cloud","Fundamente AI & Perspectivă QA"]'::jsonb,
  '["Hardware Architecture (CPU, RAM, Storage)","Operating Systems & Processes","Networking, HTTP/HTTPS, DNS & Cloud","AI Fundamentals & QA Perspective"]'::jsonb,
  15, 25, 80, 70, 0, 24,
  'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  false
),
(
  'n8n-openai-rag',
  'Automatizare AI cu n8n, OpenAI & RAG',
  'AI Automation with n8n, OpenAI & RAG',
  'standard', 18, 6,
  '["Workflow Automation cu n8n & Webhooks","Integrare LLM & Prompt Engineering","Arhitectură RAG & Baze de Date Vectoriale","Testare și Evaluare Workflow-uri AI"]'::jsonb,
  '["Workflow Automation with n8n & Webhooks","LLM Integration & Prompt Engineering","RAG Architecture & Vector Databases","Testing and Evaluating AI Workflows"]'::jsonb,
  15, 25, 80, 70, 0, 24,
  'Certificat de absolvire și evaluare competențe emis de QualiAdept Academy.',
  'Certificate of Completion and Skill Assessment issued by QualiAdept Academy.',
  false
)
ON CONFLICT (course_slug) DO UPDATE SET
  title_ro = EXCLUDED.title_ro,
  title_en = EXCLUDED.title_en,
  tier = EXCLUDED.tier,
  estimated_hours = EXCLUDED.estimated_hours,
  total_sessions = EXCLUDED.total_sessions,
  skills_ro = EXCLUDED.skills_ro,
  skills_en = EXCLUDED.skills_en,
  exam_question_count = EXCLUDED.exam_question_count,
  time_limit_minutes = EXCLUDED.time_limit_minutes,
  pass_threshold_pct = EXCLUDED.pass_threshold_pct,
  min_lessons_pct = EXCLUDED.min_lessons_pct,
  min_labs_count = EXCLUDED.min_labs_count,
  retake_cooldown_hours = EXCLUDED.retake_cooldown_hours,
  disclaimer_ro = EXCLUDED.disclaimer_ro,
  disclaimer_en = EXCLUDED.disclaimer_en,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ============================================================================
-- SEED: PILOT QUESTION BANK — security-testing-owasp (25 Bilingual Scenarios)
-- ============================================================================
INSERT INTO public.certification_questions (
  id, course_slug, module_tag, difficulty,
  question_ro, question_en, options_ro, options_en, correct_option_index
) VALUES
(
  'sec-q01', 'security-testing-owasp', 'A01-AccessControl', 'medium',
  'Un utilizator autentificat cu ID-ul 1042 schimbă parametrul din URL din /api/invoices/1042 în /api/invoices/1043 și primește factura altui client. Ce vulnerabilitate este aceasta?',
  'An authenticated user with ID 1042 changes the URL parameter from /api/invoices/1042 to /api/invoices/1043 and receives another customer''s invoice. What vulnerability is this?',
  '["IDOR / Broken Object Level Authorization (BOLA)","Cross-Site Request Forgery (CSRF)","Server-Side Request Forgery (SSRF)","Security Misconfiguration"]'::jsonb,
  '["IDOR / Broken Object Level Authorization (BOLA)","Cross-Site Request Forgery (CSRF)","Server-Side Request Forgery (SSRF)","Security Misconfiguration"]'::jsonb,
  0
),
(
  'sec-q02', 'security-testing-owasp', 'A01-AccessControl', 'medium',
  'De ce ascunderea butonului „Șterge utilizator” din interfața frontend NU reprezintă o măsură validă de autorizare?',
  'Why is hiding the "Delete User" button in the frontend UI NOT a valid authorization control?',
  '["Pentru că CSS-ul este lent pe dispozitive mobile","Pentru că un atacator poate trimite cererea HTTP direct către API ocolind UI-ul","Pentru că browserele ignoră atributul hidden","Pentru că afectează indexarea SEO"]'::jsonb,
  '["Because CSS is slow on mobile devices","Because an attacker can send the HTTP request directly to the API bypassing the UI","Because browsers ignore the hidden attribute","Because it hurts SEO indexing"]'::jsonb,
  1
),
(
  'sec-q03', 'security-testing-owasp', 'A01-AccessControl', 'hard',
  'Un utilizator cu rol standard trimite un request PATCH /api/profile adăugând câmpul neafișat în formular {"role": "admin"} și obține privilegii de administrator. Cum se numește acest tip de atac?',
  'A standard user sends a PATCH /api/profile request adding an unlisted field {"role": "admin"} and gains admin privileges. What is this attack called?',
  '["SQL Injection","Mass Assignment / Broken Object Property Level Authorization","Clickjacking","Directory Traversal"]'::jsonb,
  '["SQL Injection","Mass Assignment / Broken Object Property Level Authorization","Clickjacking","Directory Traversal"]'::jsonb,
  1
),
(
  'sec-q04', 'security-testing-owasp', 'A02-Crypto', 'easy',
  'Care este cea mai sigură metodă de stocare a parolelor utilizatorilor în baza de date?',
  'What is the most secure way to store user passwords in a database?',
  '["Criptare reversibilă cu AES-256","Hash simplu cu MD5 sau SHA-1","Algoritm dedicat de derivare cu salt (Argon2id, bcrypt sau scrypt)","Codificare Base64 cu cheie secretă"]'::jsonb,
  '["Reversible encryption with AES-256","Plain MD5 or SHA-1 hash","A dedicated salted password hashing algorithm (Argon2id, bcrypt, or scrypt)","Base64 encoding with a secret key"]'::jsonb,
  2
),
(
  'sec-q05', 'security-testing-owasp', 'A02-Crypto', 'medium',
  'Ce atribut de cookie previne accesarea token-ului de sesiune prin JavaScript (document.cookie) în cazul unui atac XSS?',
  'Which cookie attribute prevents JavaScript (document.cookie) from reading a session token during an XSS attack?',
  '["Secure","HttpOnly","SameSite=None","Max-Age"]'::jsonb,
  '["Secure","HttpOnly","SameSite=None","Max-Age"]'::jsonb,
  1
),
(
  'sec-q06', 'security-testing-owasp', 'A03-Injection', 'easy',
  'Care este principala măsură de prevenire a SQL Injection la nivel de cod backend?',
  'What is the primary defense against SQL Injection in backend code?',
  '["Eliminarea cuvântului SELECT cu regex în frontend","Folosirea interogărilor parametrizate (Prepared Statements)","Ascunderea mesajelor de eroare SQL","Activarea HTTPS pe server"]'::jsonb,
  '["Stripping the word SELECT with regex in the frontend","Using parameterized queries (Prepared Statements)","Hiding SQL error messages","Enabling HTTPS on the server"]'::jsonb,
  1
),
(
  'sec-q07', 'security-testing-owasp', 'A03-Injection', 'medium',
  'Un comentariu introdus de un atacator conține <img src=x onerror=fetch(...)> și se execută în browserul fiecărui utilizator care deschide pagina. Ce tip de XSS este?',
  'A comment submitted by an attacker contains <img src=x onerror=fetch(...)> and executes in the browser of every user who opens the page. Which type of XSS is this?',
  '["Reflected XSS","Stored (Persistent) XSS","DOM-only Open Redirect","Blind SQL Injection"]'::jsonb,
  '["Reflected XSS","Stored (Persistent) XSS","DOM-only Open Redirect","Blind SQL Injection"]'::jsonb,
  1
),
(
  'sec-q08', 'security-testing-owasp', 'A03-Injection', 'hard',
  'Cum verifici etic existența unei vulnerabilități Blind Time-Based SQL Injection fără a distruge datele dintr-un mediu autorizat de test?',
  'How do you ethically test for Blind Time-Based SQL Injection without destroying data in an authorized test environment?',
  '["Rulezi DROP TABLE pe o tabelă de test","Injectezi o funcție inofensivă de întârziere (ex. SLEEP(5) / pg_sleep(5)) și măsori timpul de răspuns","Ștergi toate rândurile cu DELETE FROM","Descarci toată baza de date în producție"]'::jsonb,
  '["Run DROP TABLE on a test table","Inject a harmless delay function (e.g., SLEEP(5) / pg_sleep(5)) and measure the response time","Delete all rows with DELETE FROM","Dump the entire production database"]'::jsonb,
  1
),
(
  'sec-q09', 'security-testing-owasp', 'A04-InsecureDesign', 'medium',
  'Un magazin online permite aplicarea aceluiași cupon de reducere de 50% de mai multe ori trimițând 10 cereri POST simultan (Race Condition). În ce categorie OWASP intră principala cauză?',
  'An online store lets a 50% discount coupon be applied multiple times by sending 10 simultaneous POST requests (Race Condition). Which OWASP category best describes the root cause?',
  '["A04:2021 Insecure Design (lipsă controale de business logic / atomicitate)","A09:2021 Security Logging Failures","A06:2021 Vulnerable Components","A05:2021 CORS Misconfiguration"]'::jsonb,
  '["A04:2021 Insecure Design (missing business-logic / atomicity controls)","A09:2021 Security Logging Failures","A06:2021 Vulnerable Components","A05:2021 CORS Misconfiguration"]'::jsonb,
  0
),
(
  'sec-q10', 'security-testing-owasp', 'A04-InsecureDesign', 'medium',
  'Ce reprezintă Threat Modeling (ex. STRIDE) în ciclul de dezvoltare software?',
  'What does Threat Modeling (e.g., STRIDE) represent in the software development lifecycle?',
  '["Un scanner automat de porturi TCP","Identificarea proactivă a amenințărilor și riscurilor încă din faza de design, înainte de scrierea codului","Un test de performanță cu 10.000 de utilizatori","Un certificat SSL pentru servere"]'::jsonb,
  '["An automated TCP port scanner","Proactively identifying threats and risks during the design phase before writing code","A load test with 10,000 concurrent users","An SSL certificate for web servers"]'::jsonb,
  1
),
(
  'sec-q11', 'security-testing-owasp', 'A05-Misconfig', 'easy',
  'Aplicația de producție returnează stack trace-ul complet (versiune framework, căi interne de fișiere, interogări SQL) la o eroare 500. Ce risc introduce acest lucru?',
  'A production application returns the full stack trace (framework version, internal file paths, SQL queries) on a 500 error. What risk does this introduce?',
  '["Niciun risc, ajută utilizatorii finali","Information Disclosure (Security Misconfiguration) — oferă atacatorilor detalii despre stack și structura internă","Crește viteza de execuție a serverului","Blochează atacurile XSS"]'::jsonb,
  '["No risk, it helps end users","Information Disclosure (Security Misconfiguration) — exposes stack and internal details to attackers","Increases server execution speed","Blocks XSS attacks"]'::jsonb,
  1
),
(
  'sec-q12', 'security-testing-owasp', 'A05-Misconfig', 'medium',
  'De ce este periculoasă combinația de headere HTTP: Access-Control-Allow-Origin: <origin-din-request> împreună cu Access-Control-Allow-Credentials: true?',
  'Why is the HTTP response header combination Access-Control-Allow-Origin: <reflected-origin> together with Access-Control-Allow-Credentials: true dangerous?',
  '["Permite oricărui site malițios să facă cereri autentificate cu cookie-urile victimei și să citească răspunsul","Dezactivează criptarea TLS 1.3","Împiedică încărcarea imaginilor PNG","Șterge automat localStorage"]'::jsonb,
  '["It allows any malicious website to make credentialed requests with the victim''s cookies and read the response","It disables TLS 1.3 encryption","It prevents PNG images from loading","It automatically clears localStorage"]'::jsonb,
  0
),
(
  'sec-q13', 'security-testing-owasp', 'A05-Misconfig', 'medium',
  'Care header HTTP de securitate limitează strict sursele din care browserul are voie să execute scripturi JavaScript, reducând masiv impactul XSS?',
  'Which HTTP security header strictly restricts the sources from which the browser is allowed to execute JavaScript, greatly reducing XSS impact?',
  '["Content-Security-Policy (CSP)","Cache-Control","Accept-Language","X-Powered-By"]'::jsonb,
  '["Content-Security-Policy (CSP)","Cache-Control","Accept-Language","X-Powered-By"]'::jsonb,
  0
),
(
  'sec-q14', 'security-testing-owasp', 'A06-Components', 'easy',
  'Ce instrument/practică din CI/CD detectează librăriile npm/Maven/pip cu CVE-uri cunoscute înainte de deploy?',
  'Which CI/CD practice/tool detects npm/Maven/pip libraries with known CVEs before deployment?',
  '["Software Composition Analysis (SCA — ex. npm audit, Snyk, Dependabot)","Testare de compatibilitate CSS","Minificare HTML","Compresie Gzip"]'::jsonb,
  '["Software Composition Analysis (SCA — e.g., npm audit, Snyk, Dependabot)","CSS compatibility testing","HTML minification","Gzip compression"]'::jsonb,
  0
),
(
  'sec-q15', 'security-testing-owasp', 'A07-Auth', 'medium',
  'Un endpoint de login răspunde cu „Email inexistent” când contul nu există și „Parolă greșită” când contul există. Ce vulnerabilitate permite acest comportament?',
  'A login endpoint responds with "Email not found" when the account does not exist and "Wrong password" when it does. What vulnerability does this enable?',
  '["User Enumeration","Remote Code Execution","XML External Entity (XXE)","Path Traversal"]'::jsonb,
  '["User Enumeration","Remote Code Execution","XML External Entity (XXE)","Path Traversal"]'::jsonb,
  0
),
(
  'sec-q16', 'security-testing-owasp', 'A07-Auth', 'hard',
  'Într-un JWT (JSON Web Token), atacatorul modifică header-ul la {"alg": "none"}, elimină semnătura și modifică payload-ul la {"role": "admin"}. De ce reușește atacul pe un server vulnerabil?',
  'In a JWT (JSON Web Token), an attacker changes the header to {"alg": "none"}, strips the signature, and sets {"role": "admin"}. Why does this succeed on a vulnerable server?',
  '["Pentru că JWT este criptat doar în browser","Pentru că serverul acceptă algoritmul „none” fără a impune o listă albă de algoritmi semnați și fără verificare de semnătură","Pentru că Base64 nu suportă caractere speciale","Pentru că token-ul nu are atribut HttpOnly"]'::jsonb,
  '["Because JWT is only encrypted in the browser","Because the server accepts the \"none\" algorithm instead of enforcing an allowlist of signed algorithms and verifying signatures","Because Base64 does not support special characters","Because the token lacks an HttpOnly attribute"]'::jsonb,
  1
),
(
  'sec-q17', 'security-testing-owasp', 'A07-Auth', 'medium',
  'Care este riscul principal dacă un endpoint de login nu are Rate Limiting sau protecție împotriva încercărilor repetate?',
  'What is the main risk if a login endpoint lacks Rate Limiting or brute-force protection?',
  '["Atacuri automatizate de Brute Force și Credential Stuffing","Erori de afișare pe ecrane Retina","Expirarea prematură a certificatului DNS","Creșterea dimensiunii fișierelor CSS"]'::jsonb,
  '["Automated Brute Force and Credential Stuffing attacks","Rendering glitches on Retina displays","Premature DNS certificate expiration","Larger CSS bundle sizes"]'::jsonb,
  0
),
(
  'sec-q18', 'security-testing-owasp', 'A08-Integrity', 'medium',
  'La ce folosește atributul HTML integrity="sha384-..." (Subresource Integrity — SRI) când încarci o librărie JS dintr-un CDN extern?',
  'What is the purpose of the HTML integrity="sha384-..." (Subresource Integrity — SRI) attribute when loading a JS library from an external CDN?',
  '["Comprimă fișierul JavaScript","Permite browserului să blocheze execuția dacă fișierul de pe CDN a fost modificat/compromis","Îmbunătățește scorul Lighthouse pentru imagini","Ocolește politica CORS"]'::jsonb,
  '["Compresses the JavaScript file","Allows the browser to block execution if the CDN file was tampered with or compromised","Improves Lighthouse image scores","Bypasses CORS policy"]'::jsonb,
  1
),
(
  'sec-q19', 'security-testing-owasp', 'A09-Logging', 'medium',
  'Ce date NU trebuie scrise niciodată în fișierele de log ale aplicației?',
  'Which data must NEVER be written into application log files?',
  '["Codul de status HTTP și timestamp-ul","Parole în clar, token-uri JWT/API keys și numere complete de card","Numele endpoint-ului apelat","ID-ul de corelare al cererii (Request ID)"]'::jsonb,
  '["HTTP status code and timestamp","Plaintext passwords, JWTs/API keys, and full credit card numbers","The called endpoint path","The request correlation ID"]'::jsonb,
  1
),
(
  'sec-q20', 'security-testing-owasp', 'A10-SSRF', 'medium',
  'O funcție „Importă avatar din URL” preia orice adresă introdusă de utilizator. Un atacator trimite http://169.254.169.254/latest/meta-data/. Ce atac testează?',
  'An "Import avatar from URL" feature fetches any URL provided by the user. An attacker submits http://169.254.169.254/latest/meta-data/. What attack are they testing?',
  '["Server-Side Request Forgery (SSRF) către serviciul de metadata Cloud","Cross-Site Scripting (XSS)","DNS Spoofing în browser","Buffer Overflow în CSS"]'::jsonb,
  '["Server-Side Request Forgery (SSRF) targeting the cloud metadata service","Cross-Site Scripting (XSS)","Browser DNS Spoofing","CSS Buffer Overflow"]'::jsonb,
  0
),
(
  'sec-q21', 'security-testing-owasp', 'CSRF', 'medium',
  'Cum protejezi un endpoint critic (ex. POST /api/transfer) care folosește autentificare pe bază de cookie-uri împotriva atacurilor CSRF?',
  'How do you protect a state-changing endpoint (e.g., POST /api/transfer) that relies on cookies against CSRF attacks?',
  '["Folosind doar metoda GET","Combinând token-uri anti-CSRF imprevizibile verificate pe server cu atributul SameSite=Lax/Strict pe cookie","Ascunzând URL-ul în codul JavaScript","Validând lungimea parolei în frontend"]'::jsonb,
  '["Using only the GET method","Combining unpredictable server-validated anti-CSRF tokens with SameSite=Lax/Strict cookies","Hiding the URL in JavaScript","Validating password length in the frontend"]'::jsonb,
  1
),
(
  'sec-q22', 'security-testing-owasp', 'Reporting', 'easy',
  'Ce elemente sunt esențiale într-un raport profesionist de vulnerabilitate trimis echipei de dezvoltare?',
  'Which elements are essential in a professional vulnerability report submitted to the development team?',
  '["Doar un screenshot fără explicații","Descriere clară, pași reproductibili (PoC), impact de business, severitate/CVSS și recomandare concretă de remediere","Doar numele atacului fără pași de reproducere","Accesul la baza de date de producție"]'::jsonb,
  '["Only a screenshot without explanation","Clear description, reproducible steps (PoC), business impact, severity/CVSS, and concrete remediation advice","Only the attack name without reproduction steps","Production database credentials"]'::jsonb,
  1
),
(
  'sec-q23', 'security-testing-owasp', 'Ethics', 'easy',
  'Care este prima regulă obligatorie înainte de a rula teste de securitate asupra oricărei aplicații web?',
  'What is the first mandatory rule before running security tests against any web application?',
  '["Să folosești un VPN gratuit","Să ai autorizare scrisă explicită și un scope clar definit (Rules of Engagement)","Să rulezi cel mai agresiv scanner automat posibil","Să publici bug-ul pe rețelele sociale înainte de a anunța echipa"]'::jsonb,
  '["Use a free VPN","Have explicit written authorization and a clearly defined scope (Rules of Engagement)","Run the most aggressive automated scanner available","Publish the bug on social media before notifying the team"]'::jsonb,
  1
),
(
  'sec-q24', 'security-testing-owasp', 'DevSecOps', 'medium',
  'Care este diferența principală dintre SAST și DAST într-un pipeline DevSecOps?',
  'What is the main difference between SAST and DAST in a DevSecOps pipeline?',
  '["SAST analizează codul sursă static (white-box), iar DAST testează aplicația rulând live din exterior (black-box)","DAST verifică doar sintaxa HTML, iar SAST testează performanța","Sunt două nume pentru același instrument","SAST rulează doar în producție"]'::jsonb,
  '["SAST analyzes source code statically (white-box), while DAST tests the running application from the outside (black-box)","DAST only checks HTML syntax, while SAST tests performance","They are two names for the same tool","SAST only runs in production"]'::jsonb,
  0
),
(
  'sec-q25', 'security-testing-owasp', 'A01-AccessControl', 'hard',
  'Un endpoint de descărcare fișiere acceptă ?file=raport.pdf. Un tester trimite ?file=../../../../etc/passwd și serverul returnează conținutul fișierului de sistem. Ce vulnerabilitate este?',
  'A file download endpoint accepts ?file=report.pdf. A tester sends ?file=../../../../etc/passwd and the server returns the system file contents. What vulnerability is this?',
  '["Path Traversal (Directory Traversal)","Cross-Site Request Forgery (CSRF)","Clickjacking","HTTP Request Smuggling"]'::jsonb,
  '["Path Traversal (Directory Traversal)","Cross-Site Request Forgery (CSRF)","Clickjacking","HTTP Request Smuggling"]'::jsonb,
  0
)
ON CONFLICT (id) DO UPDATE SET
  module_tag = EXCLUDED.module_tag,
  difficulty = EXCLUDED.difficulty,
  question_ro = EXCLUDED.question_ro,
  question_en = EXCLUDED.question_en,
  options_ro = EXCLUDED.options_ro,
  options_en = EXCLUDED.options_en,
  correct_option_index = EXCLUDED.correct_option_index,
  is_active = true;


-- ============================================================================
-- SEED: PRACTICAL IN-BROWSER EXAM CHALLENGES — security-testing-owasp (4 items)
-- Server randomly picks 3 per attempt and validates submissions server-side.
-- ============================================================================
INSERT INTO public.certification_practical_challenges (
  id, course_slug, module_tag, challenge_type,
  title_ro, title_en, prompt_ro, prompt_en,
  context_snippet, starter_input, validator_rules
) VALUES
(
  'sec-p01', 'security-testing-owasp', 'A01-AccessControl', 'http_request',
  'Provocare Practică: Demonstrație IDOR / BOLA pe API-ul FinPulse',
  'Practical Challenge: IDOR / BOLA Proof-of-Concept on FinPulse API',
  'Ești autentificat ca utilizatorul #1042. Modifică cererea HTTP de mai jos pentru a testa o vulnerabilitate IDOR (Broken Object Level Authorization) și a solicita extrasul de cont al utilizatorului #1043, păstrând header-ul tău de autentificare.',
  'You are authenticated as user #1042. Modify the HTTP request below to test for IDOR (Broken Object Level Authorization) by requesting user #1043''s account statement while keeping your own Authorization header.',
  'Endpoint vulnerabil FinPulse: GET /api/v1/accounts/{accountId}/statement (fără verificare ownership pe server)',
  E'GET /api/v1/accounts/1042/statement HTTP/1.1\nHost: api.finpulse.local\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9.user1042.sig',
  '{"requiredPatterns":["^\\s*GET\\s+/api/v1/accounts/1043/statement","Authorization:\\s*Bearer\\s+\\S+"],"forbiddenPatterns":["DELETE\\s+/","DROP\\s+TABLE"],"maxLength":600}'::jsonb
),
(
  'sec-p02', 'security-testing-owasp', 'A03-Injection', 'payload',
  'Provocare Practică: Payload PoC SQL Injection (Non-Distructiv)',
  'Practical Challenge: Non-Destructive SQL Injection PoC Payload',
  'Backend-ul construiește interogarea SQL prin concatenare directă (vezi codul). Scrie un payload SQLi inofensiv (non-distructiv) pentru câmpul email care face condiția WHERE mereu adevărată și comentează restul interogării.',
  'The backend builds the SQL query via direct string concatenation (see snippet). Craft a harmless, non-destructive SQLi payload for the email input that makes the WHERE clause always true and comments out the rest of the query.',
  'SELECT id, email, role FROM users WHERE email = ''${email}'' AND password_hash = ''${hash}'';',
  'admin@finpulse.local',
  '{"requiredPatterns":["''"],"anyOfPatterns":["''\\s*OR\\s+''?1''?\\s*=\\s*''?1","''\\s*OR\\s+true"],"forbiddenPatterns":["DROP\\s+","DELETE\\s+","TRUNCATE\\s+","UPDATE\\s+"],"maxLength":200}'::jsonb
),
(
  'sec-p03', 'security-testing-owasp', 'A05-Misconfig', 'code_fix',
  'Provocare Practică: Securizare Cookie de Sesiune (Anti-XSS & Anti-CSRF)',
  'Practical Challenge: Harden Session Cookie Flags (Anti-XSS & Anti-CSRF)',
  'Corectează configurația cookie-ului de sesiune de mai jos astfel încât: (1) JavaScript să nu poată citi cookie-ul, (2) să circule doar prin HTTPS, și (3) să fie protejat împotriva atacurilor CSRF (SameSite strict sau lax).',
  'Fix the session cookie configuration below so that: (1) JavaScript cannot read the cookie, (2) it is sent only over HTTPS, and (3) it is protected against CSRF attacks (SameSite strict or lax).',
  'Express.js login handler — setează cookie-ul de sesiune după autentificare:',
  E'res.cookie(''session_id'', token, {\n  httpOnly: false,\n  secure: false,\n  sameSite: ''none''\n});',
  '{"requiredPatterns":["httpOnly\\s*:\\s*true","secure\\s*:\\s*true"],"anyOfPatterns":["sameSite\\s*:\\s*[''\"](strict|lax)[''\"]"],"forbiddenPatterns":["httpOnly\\s*:\\s*false","secure\\s*:\\s*false","sameSite\\s*:\\s*[''\"]none[''\"]"],"maxLength":400}'::jsonb
),
(
  'sec-p04', 'security-testing-owasp', 'A03-Injection', 'payload',
  'Provocare Practică: Payload PoC Reflected XSS',
  'Practical Challenge: Reflected XSS PoC Payload',
  'Pagina de căutare inserează parametrul q direct în HTML fără escapare (vezi snippet-ul). Scrie un payload PoC inofensiv care declanșează execuție JavaScript (ex. prin <img onerror=...> sau <svg onload=...>).',
  'The search page injects the q parameter directly into HTML without escaping (see snippet). Write a harmless PoC payload that triggers JavaScript execution (e.g., via <img onerror=...> or <svg onload=...>).',
  '<div class="search-banner">Results for: ${q}</div>',
  'laptop',
  '{"anyOfPatterns":["<\\s*img\\b[^>]*onerror\\s*=","<\\s*svg\\b[^>]*onload\\s*=","<\\s*script\\b[^>]*>.*</\\s*script\\s*>"],"forbiddenPatterns":["document\\.cookie\\s*=\\s*''''","fetch\\s*\\(\\s*[''\"]https?://"],"maxLength":250}'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  module_tag = EXCLUDED.module_tag,
  challenge_type = EXCLUDED.challenge_type,
  title_ro = EXCLUDED.title_ro,
  title_en = EXCLUDED.title_en,
  prompt_ro = EXCLUDED.prompt_ro,
  prompt_en = EXCLUDED.prompt_en,
  context_snippet = EXCLUDED.context_snippet,
  starter_input = EXCLUDED.starter_input,
  validator_rules = EXCLUDED.validator_rules,
  is_active = true;

-- Enforce per-session practical lab coverage on OWASP pilot (≥12/20 labs across all 8 sessions)
UPDATE public.certification_courses
SET min_labs_count = 12, min_lab_sessions = 8
WHERE course_slug = 'security-testing-owasp';
