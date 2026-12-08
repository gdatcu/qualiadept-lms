/**
 * Applied Security Testing for QA Engineers (OWASP Top 10)
 * 24 Original Bilingual Interactive Challenges (3 per session, 4 Modules, RO & EN)
 * Modes: 'choice' | 'multi' | 'spot' | 'input' | 'order'
 */
export const SECURITY_TESTING_CHALLENGES = {
  // ================= SESSION 1: THREAT MODELING & ATTACK SURFACE =================
  'sec-s1-1': {
    mode: 'choice',
    tag: 'STRIDE · Threat Modeling',
    answer: 2,
    ro: {
      title: 'Identificarea unei Granițe de Încredere (Trust Boundary)',
      prompt: 'În arhitectura unui portal SaaS (Browser → API Gateway → Microserviciu → Bază de Date), unde apare cea mai critică graniță de încredere pe care un QA trebuie să o testeze?',
      options: [
        'Între două componente CSS din același fișier stylesheet.',
        'Între monitorul utilizatorului și placa video.',
        'La intrarea datelor din client (Browser / aplicație mobilă / API extern) către serverul backend, unde datele sunt necontrolate.',
        'Între numele a două variabile locale dintr-o funcție pură.'
      ],
      hint: 'Orice vine din exteriorul serverului (browser, Postman, mobile, webhook extern) nu poate fi considerat de încredere.',
      explanation: 'O graniță de încredere (Trust Boundary) separă zone cu niveluri diferite de încredere. Tot ce traversează din client spre API Gateway/Backend trebuie autentificat, autorizat și validat strict pe server.'
    },
    en: {
      title: 'Identifying a Trust Boundary',
      prompt: 'In a SaaS portal architecture (Browser → API Gateway → Microservice → Database), where is the most critical trust boundary a QA engineer must test?',
      options: [
        'Between two CSS classes in the same stylesheet.',
        'Between the user’s monitor and graphics card.',
        'Where untrusted client input (Browser / mobile app / external API) crosses into the backend server.',
        'Between two local variables inside a pure helper function.'
      ],
      hint: 'Anything arriving from outside your server (browser, Postman, mobile, external webhook) is untrusted.',
      explanation: 'A trust boundary separates zones of different trust levels. Every payload crossing from a client into your API Gateway/Backend must be authenticated, authorized, and validated server-side.'
    }
  },
  'sec-s1-2': {
    mode: 'multi',
    tag: 'Attack Surface · QA',
    answer: [0, 1, 3],
    ro: {
      title: 'Elemente ale Suprafeței de Atac (Attack Surface)',
      prompt: 'Selectează TOATE punctele de intrare pe care un QA trebuie să le includă în matricea suprafeței de atac pentru un modul nou:',
      options: [
        'Parametrii din URL, query strings, header-e HTTP custom și corpuri JSON/GraphQL.',
        'Funcționalitățile de upload fișiere, import CSV și webhook-uri externe.',
        'Comentariile interne din documentația de sprint din Confluence.',
        'Endpoint-urile administrative, rutele de export PDF/rapoarte și fluxurile de autentificare.'
      ],
      hint: 'Suprafața de atac include orice canal prin care un actor extern poate trimite date sau declanșa execuție în aplicație.',
      explanation: 'Toate intrările HTTP/JSON, upload-urile, webhook-urile și rutele privilegiate fac parte din suprafața de atac și necesită scenarii de abuz dedicate.'
    },
    en: {
      title: 'Mapping the Attack Surface',
      prompt: 'Select ALL entry points a QA engineer should include in an Attack Surface Matrix for a new feature:',
      options: [
        'URL path parameters, query strings, custom HTTP headers, and JSON/GraphQL request bodies.',
        'File uploads, CSV importers, and incoming webhook endpoints.',
        'Internal sprint notes inside Confluence.',
        'Admin endpoints, PDF/report export routes, and authentication flows.'
      ],
      hint: 'The attack surface includes every channel through which an external actor can feed data or trigger server behavior.',
      explanation: 'HTTP/JSON inputs, file uploads, webhooks, and privileged routes all expand the attack surface and require explicit abuse-case coverage.'
    }
  },
  'sec-s1-3': {
    mode: 'order',
    tag: 'Metodologie · QA Security',
    ro: {
      title: 'Fluxul STRIDE-Lite în Sprint-ul QA',
      prompt: 'Ordonează etapele integrării security testing-ului într-un sprint Agile obișnuit:',
      steps: [
        'Analizează arhitectura feature-ului și marchează punctele de intrare & rolurile',
        'Derivǎ scenarii de abuz (Abuse Cases) folosind STRIDE & OWASP Top 10',
        'Execută verificări sigure în mediul de staging/local (DevTools, Postman, curl)',
        'Documentează vulnerabilitățile reproductibil, verifică fix-ul pe server și adaugă teste automate de regresie'
      ],
      hint: 'Pornești de la înțelegerea arhitecturii, proiectezi abuse cases, execuți pe staging și închizi bucla prin automatizare.',
      explanation: 'Integrarea continuă a securității în QA urmează exact ciclul: Cartografiere → Abuse Cases → Execuție sigură → Raportare & Regresie automată.'
    },
    en: {
      title: 'STRIDE-Lite Workflow in an Agile QA Sprint',
      prompt: 'Order the steps for integrating security testing into a normal Agile sprint:',
      steps: [
        'Review the feature architecture and map entry points & user roles',
        'Derive Abuse Cases using STRIDE & OWASP Top 10',
        'Execute safe verification checks in staging/local (DevTools, Postman, curl)',
        'Report reproducible findings, verify the server-side fix, and add automated regression checks'
      ],
      hint: 'Start with architecture mapping, design abuse cases, run safe checks in staging, and close the loop with automation.',
      explanation: 'Continuous QA security follows a disciplined cycle: Map → Abuse Cases → Safe Execution → Reporting & Automated Regression.'
    }
  },

  // ================= SESSION 2: HTTP FORENSICS & HARDENING =================
  'sec-s2-1': {
    mode: 'spot',
    tag: 'A05 · HTTP Forensics',
    answer: 2,
    ro: {
      title: 'Depistează scurgerea de informații din răspunsul de eroare',
      prompt: 'Ai trimis un payload malformat către un endpoint din staging. Dă click pe linia din răspuns care expune detalii interne periculoase (OWASP A05):',
      lines: [
        'HTTP/1.1 500 Internal Server Error',
        'Content-Type: application/json; charset=utf-8',
        '"trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"',
        '"correlationId": "corr-79a2c1"'
      ],
      hint: 'Un API securizat nu expune niciodată căi de fișiere, versiuni de DB sau hostname-uri interne către client.',
      explanation: 'Linia 3 expune stack trace-ul complet, calea pe server, versiunea de PostgreSQL și hostname-ul intern. Clientul trebuie să primească doar un mesaj generic + `correlationId`.'
    },
    en: {
      title: 'Spot the Information Disclosure in an API Error Response',
      prompt: 'You sent a malformed payload to a staging endpoint. Click the response line that leaks dangerous internal metadata (OWASP A05):',
      lines: [
        'HTTP/1.1 500 Internal Server Error',
        'Content-Type: application/json; charset=utf-8',
        '"trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"',
        '"correlationId": "corr-79a2c1"'
      ],
      hint: 'A hardened API never exposes file paths, DB versions, or internal hostnames to external clients.',
      explanation: 'Line 3 leaks a stack trace, server path, PostgreSQL version, and internal hostname. Clients should only receive a generic error message and a `correlationId`.'
    }
  },
  'sec-s2-2': {
    mode: 'multi',
    tag: 'A05 · Security Headers',
    answer: [0, 1, 2],
    ro: {
      title: 'Auditul Header-elor HTTP de Securitate',
      prompt: 'Inspectezi răspunsul paginii principale în DevTools → Network. Selectează TOATE header-ele care întăresc securitatea browserului:',
      options: [
        '`Strict-Transport-Security` (forțează conexiuni exclusiv HTTPS)',
        '`X-Content-Type-Options: nosniff` (blochează MIME-type sniffing)',
        '`Content-Security-Policy` (restricționează sursele permise de scripturi și frame-uri)',
        '`X-Powered-By: Express 4.17.1` (anunță versiunea exactă a framework-ului)'
      ],
      hint: 'Trei header-e protejează utilizatorul; al patrulea ajută atacatorii la fingerprinting.',
      explanation: 'HSTS, `nosniff` și CSP protejează activ clientul. În schimb, `X-Powered-By` sau `Server` cu versiune exactă ar trebui eliminate pentru a reduce fingerprinting-ul.'
    },
    en: {
      title: 'Auditing HTTP Security Headers',
      prompt: 'Inspecting the main document response in DevTools → Network, select ALL headers that harden browser security:',
      options: [
        '`Strict-Transport-Security` (enforces HTTPS-only connections)',
        '`X-Content-Type-Options: nosniff` (blocks MIME-type sniffing)',
        '`Content-Security-Policy` (restricts allowed script and frame origins)',
        '`X-Powered-By: Express 4.17.1` (advertises the exact framework version)'
      ],
      hint: 'Three headers actively defend the browser; the fourth aids attacker fingerprinting.',
      explanation: 'HSTS, `nosniff`, and CSP harden browser behavior. `X-Powered-By` and verbose `Server` headers leak version info and should be stripped.'
    }
  },
  'sec-s2-3': {
    mode: 'choice',
    tag: 'A05 · Configurație CORS',
    answer: 1,
    ro: {
      title: 'Când devine periculoasă o politică CORS?',
      prompt: 'Un API autentificat cu cookie-uri de sesiune reflectă orice header `Origin` primit în `Access-Control-Allow-Origin` și trimite `Access-Control-Allow-Credentials: true`. Ce risc introduce?',
      options: [
        'Niciun risc — CORS afectează doar fonturile CSS.',
        'Orice site malițios vizitat de utilizator poate face cereri autentificate către API și citi datele private ale victimei.',
        'Serverul va refuza toate cererile venite din browser.',
        'Cookie-urile devin automat criptate AES-256.'
      ],
      hint: 'CORS controlează ce origini externe au voie să citească răspunsurile API-ului tău în browser.',
      explanation: 'Reflectarea oricărui `Origin` împreună cu `Access-Control-Allow-Credentials: true` anulează protecția Same-Origin Policy și permite site-urilor terțe să citească datele autentificate ale utilizatorilor.'
    },
    en: {
      title: 'When Does a CORS Policy Become Dangerous?',
      prompt: 'A cookie-authenticated API reflects any incoming `Origin` header into `Access-Control-Allow-Origin` alongside `Access-Control-Allow-Credentials: true`. What risk does this create?',
      options: [
        'No risk — CORS only applies to web fonts.',
        'Any malicious website visited by a logged-in user can make authenticated requests to your API and read private responses.',
        'Browsers will block all requests to your API.',
        'Cookies automatically upgrade to AES-256 encryption.'
      ],
      hint: 'CORS governs which external origins are allowed to read your API’s responses in a user’s browser.',
      explanation: 'Reflecting arbitrary origins with `Allow-Credentials: true` breaks the Same-Origin Policy, letting third-party sites exfiltrate authenticated user data.'
    }
  },

  // ================= SESSION 3: AUTHENTICATION, SESSIONS & JWT =================
  'sec-s3-1': {
    mode: 'order',
    tag: 'A07 · Revocare Sesiune',
    ro: {
      title: 'Testarea Revocării Reale a Sesiunii pe Server',
      prompt: 'Ordonează pașii pentru a valida că mecanismul de deconectare (Sign Out) invalidează sesiunea pe backend, nu doar în browser:',
      steps: [
        'Autentifică-te pe staging și capturează header-ul `Authorization` sau cookie-ul de sesiune din DevTools',
        'Execută Sign Out din aplicație și confirmă redirecționarea la ecranul de login',
        'Retrimite o cerere protejată (`GET /api/v1/workspace`) din Postman/curl folosind credențialul capturat',
        'Verifică faptul că serverul respinge cererea cu `401 Unauthorized` (orice `200 OK` este bug de securitate)'
      ],
      hint: 'Capturezi credențialul înainte de Sign Out și îl retestezi după Sign Out.',
      explanation: 'Ștergerea token-ului din `localStorage` nu revocă accesul dacă backend-ul continuă să accepte token-ul capturat anterior.'
    },
    en: {
      title: 'Verifying True Server-Side Session Revocation',
      prompt: 'Order the steps to verify that Sign Out revokes the session on the backend, not just in the browser UI:',
      steps: [
        'Sign in on staging and capture the `Authorization` header or session cookie from DevTools',
        'Trigger Sign Out in the UI and confirm redirect to the login screen',
        'Replay a protected endpoint (`GET /api/v1/workspace`) in Postman/curl with the captured credential',
        'Confirm the server rejects it with `401 Unauthorized` (any `200 OK` is a security defect)'
      ],
      hint: 'Capture the credential before Sign Out, then replay it immediately afterward.',
      explanation: 'Clearing `localStorage` in the browser does not revoke access if the backend still honors the previously issued token.'
    }
  },
  'sec-s3-2': {
    mode: 'multi',
    tag: 'A07 · Cookie Hardening',
    answer: [0, 1, 2],
    ro: {
      title: 'Verificarea Flag-urilor pe Cookie-ul de Sesiune',
      prompt: 'Selectează TOATE atributele obligatorii pentru un cookie de sesiune în producție:',
      options: [
        '`HttpOnly` — împiedică citirea cookie-ului din JavaScript (`document.cookie`)',
        '`Secure` — permite transmiterea cookie-ului doar peste HTTPS',
        '`SameSite=Lax` sau `Strict` — limitează trimiterea cross-site (apărare CSRF)',
        '`Max-Age=315360000` — valabilitate de 10 ani fără re-autentificare'
      ],
      hint: 'Trei atribute oferă protecție standard; o sesiune de 10 ani amplifică riscul de compromitere.',
      explanation: 'Combinația `HttpOnly`, `Secure` și `SameSite` + o durată de viață controlată reprezintă standardul de bază pentru cookie-uri de sesiune.'
    },
    en: {
      title: 'Auditing Session Cookie Flags',
      prompt: 'Select ALL required security attributes for a production session cookie:',
      options: [
        '`HttpOnly` — prevents JavaScript (`document.cookie`) from reading the cookie',
        '`Secure` — restricts transmission to HTTPS connections only',
        '`SameSite=Lax` or `Strict` — mitigates cross-site request forgery (CSRF)',
        '`Max-Age=315360000` — 10-year lifetime without re-authentication'
      ],
      hint: 'Three attributes are standard defenses; a 10-year session window dramatically widens hijack risk.',
      explanation: 'Combining `HttpOnly`, `Secure`, and `SameSite` with a bounded session lifetime is the baseline for secure session cookies.'
    }
  },
  'sec-s3-3': {
    mode: 'input',
    tag: 'A07 · Rate Limiting',
    accepted: ['429', '429 too many requests'],
    ro: {
      title: 'Codul HTTP standard pentru Rate Limiting (Anti Brute-Force)',
      prompt: 'Trimiți 25 de încercări consecutive de login cu parole greșite în 10 secunde pe `POST /api/v1/auth/login`. Ce cod HTTP standard ar trebui să returneze un server protejat împotriva brute-force? (scrie codul numeric)',
      placeholder: 'Ex: 429',
      hint: 'Codul HTTP din familia 4xx pentru „Too Many Requests”.',
      explanation: '`429 Too Many Requests` (ideal însoțit de header-ul `Retry-After`) confirmă că endpoint-ul de autentificare aplică rate limiting împotriva atacurilor brute-force și credential stuffing.'
    },
    en: {
      title: 'Standard HTTP Status for Rate Limiting (Anti Brute-Force)',
      prompt: 'You send 25 failed login attempts in 10 seconds to `POST /api/v1/auth/login`. What standard HTTP status code should a rate-limited server return? (enter the status number)',
      placeholder: 'e.g. 429',
      hint: 'The 4xx HTTP status code for "Too Many Requests".',
      explanation: '`429 Too Many Requests` (ideally with a `Retry-After` header) confirms the authentication endpoint throttles brute-force and credential-stuffing attacks.'
    }
  },

  // ================= SESSION 4: MULTI-TENANT RBAC, BOLA & BFLA =================
  'sec-s4-1': {
    mode: 'spot',
    tag: 'A01 · Multi-Tenant BOLA',
    answer: 1,
    ro: {
      title: 'Identifică breșa de izolare Multi-Tenant (BOLA / IDOR)',
      prompt: 'Ești autentificat în `Tenant A` (`org_alpha`, rol `analyst`). Dă click pe cererea care dovedește o breșă critică de izolare între clienți:',
      lines: [
        'GET /api/v1/reports/rep-a-01  [Bearer token_org_alpha]  → 200 OK (tenant: org_alpha)',
        'GET /api/v1/reports/rep-b-09  [Bearer token_org_alpha]  → 200 OK (tenant: org_beta, revenue: 1.4M EUR)',
        'GET /api/v1/reports/rep-b-10  [Bearer token_org_alpha]  → 403 Forbidden',
        'GET /api/v1/health            [No Auth]                 → 200 OK (status: healthy)'
      ],
      hint: 'Caută cererea în care token-ul unui tenant primește datele altui tenant cu status 200 OK.',
      explanation: 'Linia 2 demonstrează un BOLA/IDOR cross-tenant: `org_alpha` a citit raportul financiar al `org_beta`. Serverul trebuie să filtreze mereu după `tenantId` derivat din token.'
    },
    en: {
      title: 'Spot the Multi-Tenant Isolation Breach (BOLA / IDOR)',
      prompt: 'You are authenticated in `Tenant A` (`org_alpha`, role `analyst`). Click the request that proves a critical cross-tenant data leak:',
      lines: [
        'GET /api/v1/reports/rep-a-01  [Bearer token_org_alpha]  → 200 OK (tenant: org_alpha)',
        'GET /api/v1/reports/rep-b-09  [Bearer token_org_alpha]  → 200 OK (tenant: org_beta, revenue: 1.4M EUR)',
        'GET /api/v1/reports/rep-b-10  [Bearer token_org_alpha]  → 403 Forbidden',
        'GET /api/v1/health            [No Auth]                 → 200 OK (status: healthy)'
      ],
      hint: 'Look for the request where one tenant’s token retrieves another tenant’s private data with 200 OK.',
      explanation: 'Line 2 proves a cross-tenant BOLA/IDOR leak: `org_alpha` read `org_beta`’s financial report. Queries must always scope by the server-verified `tenantId`.'
    }
  },
  'sec-s4-2': {
    mode: 'choice',
    tag: 'A01 · Mass Assignment',
    answer: 0,
    ro: {
      title: 'Testarea Mass Assignment pe `PATCH /api/v1/profile`',
      prompt: 'Formularul de profil trimite `{"displayName": "Ana"}`. Ca QA, interceptezi cererea și adaugi câmpuri extra: `{"displayName": "Ana", "role": "admin", "tenantId": "org_beta"}`. Care este comportamentul securizat?',
      options: [
        'Serverul folosește un allowlist strict de câmpuri editabile (acceptă doar `displayName`) și ignoră sau respinge (`400`/`403`) `role` și `tenantId`.',
        'Serverul salvează toate câmpurile primite în JSON direct în tabela `users`.',
        'Frontend-ul ascunde câmpul `role` cu `display: none`.',
        'Serverul acceptă `role: "admin"` dar afișează un avertisment în console.log.'
      ],
      hint: 'Backend-ul trebuie să accepte doar câmpurile explicit permise (DTO / allowlist), niciodată întregul `req.body`.',
      explanation: 'Mass Assignment apare când backend-ul pasează `req.body` direct la ORM (`User.update(req.body)`). Remedierea reală este un DTO / allowlist strict pe server.'
    },
    en: {
      title: 'Testing Mass Assignment on `PATCH /api/v1/profile`',
      prompt: 'The profile form sends `{"displayName": "Ana"}`. As QA, you tamper the payload to `{"displayName": "Ana", "role": "admin", "tenantId": "org_beta"}`. What is the secure behavior?',
      options: [
        'The server enforces a strict allowlist of editable fields (only `displayName`) and ignores or rejects (`400`/`403`) `role` and `tenantId`.',
        'The server persists all incoming JSON fields directly into the `users` table.',
        'The frontend hides the `role` input with `display: none`.',
        'The server updates `role` to `admin` and logs a warning.'
      ],
      hint: 'The backend must bind only explicitly allowed fields (DTO / allowlist), never raw `req.body`.',
      explanation: 'Mass Assignment occurs when backends pass `req.body` straight to an ORM (`User.update(req.body)`). A strict server-side DTO/allowlist prevents privilege escalation.'
    }
  },
  'sec-s4-3': {
    mode: 'choice',
    tag: 'A01 · Verificare BFLA',
    answer: 2,
    ro: {
      title: 'Cum confirmi remedierea unei vulnerabilități BFLA (Admin Endpoint)?',
      prompt: 'Un bug BFLA permitea unui utilizator cu rol `viewer` să apeleze `POST /api/v1/admin/export-all-users`. Developerul a mutat butonul într-un meniu vizibil doar pentru `admin`. Este bug-ul rezolvat?',
      options: [
        'Da, dacă butonul nu mai apare în DOM pentru `viewer`.',
        'Da, dacă pagina de admin redirecționează prin Vue Router.',
        'Nu — trebuie să retrimiți `POST /api/v1/admin/export-all-users` direct din Postman/curl cu token-ul de `viewer` și să obții `403 Forbidden` de la server.',
        'Da, atâta timp cât endpoint-ul folosește `POST` în loc de `GET`.'
      ],
      hint: 'Restricțiile din UI/Router pot fi ocolite instant prin apel direct HTTP.',
      explanation: 'Autorizarea pe funcții (BFLA) trebuie verificată exclusiv pe server prin middleware de rol/permisiuni. QA retestează mereu apelul direct la API.'
    },
    en: {
      title: 'Confirming a BFLA (Admin Endpoint) Fix',
      prompt: 'A BFLA bug allowed a `viewer` to call `POST /api/v1/admin/export-all-users`. The developer hid the button inside an admin-only UI menu. Is the bug fixed?',
      options: [
        'Yes, as long as the button is no longer rendered in the DOM for `viewer`.',
        'Yes, if the frontend router redirects non-admins away.',
        'No — replay `POST /api/v1/admin/export-all-users` directly via Postman/curl with the `viewer` token and verify the server returns `403 Forbidden`.',
        'Yes, because `POST` endpoints cannot be called from the address bar.'
      ],
      hint: 'UI and client-router guards are trivially bypassed with a direct HTTP call.',
      explanation: 'Function-level authorization (BFLA) must be enforced by server-side role middleware. QA must always verify the fix directly against the API.'
    }
  },

  // ================= SESSION 5: SERVER-SIDE INJECTION =================
  'sec-s5-1': {
    mode: 'spot',
    tag: 'A03 · SQL Injection',
    answer: 2,
    ro: {
      title: 'Găsește linia vulnerabilă la SQL Injection în API-ul de filtrare',
      prompt: 'Inspectezi un handler Node.js pentru filtrarea tranzacțiilor. Dă click pe linia care permite SQL Injection:',
      lines: [
        'const statusFilter = req.query.status || "ACTIVE";',
        'const tenantId = req.user.tenantId;',
        'const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = \'${statusFilter}\'`;',
        'const result = await pool.query(query);'
      ],
      hint: 'Caută interpolarea directă a parametrului `statusFilter` în șirul SQL.',
      explanation: 'Linia 3 interpolează `${statusFilter}` direct în SQL. Remedierea corectă este o interogare parametrizată: `pool.query("SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2", [tenantId, statusFilter])`.'
    },
    en: {
      title: 'Spot the SQL Injection in a Ledger Filter API',
      prompt: 'Inspect this Node.js route handler for filtering ledger records. Click the line that introduces SQL Injection:',
      lines: [
        'const statusFilter = req.query.status || "ACTIVE";',
        'const tenantId = req.user.tenantId;',
        'const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = \'${statusFilter}\'`;',
        'const result = await pool.query(query);'
      ],
      hint: 'Look for direct template-literal interpolation of `statusFilter` into the SQL string.',
      explanation: 'Line 3 interpolates `${statusFilter}` straight into SQL. The secure fix is a parameterized query: `pool.query("SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2", [tenantId, statusFilter])`.'
    }
  },
  'sec-s5-2': {
    mode: 'choice',
    tag: 'A03 · NoSQL & Command Injection',
    answer: 1,
    ro: {
      title: 'Cum testezi NoSQL Injection pe un API MongoDB?',
      prompt: 'Un endpoint `POST /api/v1/login` primește JSON și îl pasează direct într-un query MongoDB `db.users.findOne({ email: req.body.email, password: req.body.password })`. Ce payload testează NoSQL Operator Injection?',
      options: [
        'Trimiterea unui câmp `email` cu litere mari.',
        'Trimiterea unui obiect operator JSON: `{"email": "admin@corp.ro", "password": {"$ne": null}}`.',
        'Trimiterea unui header `Accept-Language: ro`.',
        'Trimiterea aceluiași email de două ori.'
      ],
      hint: 'În MongoDB, operatorul `$ne` înseamnă „not equal” (diferit de).',
      explanation: 'Dacă backend-ul nu validează că `password` este strict `string`, obiectul `{"$ne": null}` este interpretat ca operator MongoDB („orice parolă care nu e null”), ocolind autentificarea.'
    },
    en: {
      title: 'Testing NoSQL Injection Against a MongoDB API',
      prompt: 'A `POST /api/v1/login` endpoint passes JSON straight into `db.users.findOne({ email: req.body.email, password: req.body.password })`. Which payload tests for NoSQL Operator Injection?',
      options: [
        'Sending an uppercase `email` string.',
        'Sending a JSON operator object: `{"email": "admin@corp.com", "password": {"$ne": null}}`.',
        'Sending an `Accept-Language: en` header.',
        'Submitting the same email twice.'
      ],
      hint: 'In MongoDB, `$ne` is the "not equal" query operator.',
      explanation: 'If the backend fails to enforce that `password` is strictly a `string`, `{"$ne": null}` is executed as a MongoDB operator ("any non-null password"), bypassing login.'
    }
  },
  'sec-s5-3': {
    mode: 'choice',
    tag: 'A03 · Dinamic ORDER BY',
    answer: 3,
    ro: {
      title: 'Securizarea parametrilor dinamici de sortare (`?sort=amount`)',
      prompt: 'Știm că placeholders (`?` / `$1`) nu pot fi folosiți pentru nume de coloane în `ORDER BY`. Cum se previne SQL Injection pe un parametru `?sort=`?',
      options: [
        'Prin eliminarea spațiilor cu `.trim()`.',
        'Prin ascunderea parametrului `sort` în cookie.',
        'Prin validare doar în dropdown-ul HTML din frontend.',
        'Printr-un allowlist strict pe server (ex: `const ALLOWED_SORTS = { amount: "amount", date: "created_at" }`) care respinge orice altă valoare.'
      ],
      hint: 'Pentru identificatori SQL (nume de coloane/direcție), folosește o mapare fixă (allowlist) pe backend.',
      explanation: 'Deoarece `ORDER BY ?` nu leagă nume de coloane, serverul trebuie să mapeze input-ul printr-un allowlist fix (`ALLOWED_SORTS[req.query.sort]`) și să respingă orice valoare necunoscută.'
    },
    en: {
      title: 'Securing Dynamic Sort Parameters (`?sort=amount`)',
      prompt: 'SQL placeholders (`?` / `$1`) cannot bind column names in an `ORDER BY` clause. How should the backend prevent SQL Injection on `?sort=`?',
      options: [
        'By calling `.trim()` on the input.',
        'By moving the `sort` parameter into a cookie.',
        'By relying on the frontend HTML `<select>` dropdown.',
        'By enforcing a strict server-side allowlist map (e.g., `ALLOWED_SORTS = { amount: "amount", date: "created_at" }`) and rejecting unknown values.'
      ],
      hint: 'For SQL identifiers (column names / ASC-DESC), map user input through a fixed backend allowlist.',
      explanation: 'Because placeholders only bind data values, dynamic `ORDER BY` columns must be mapped through a strict server-side allowlist, rejecting all other values.'
    }
  },

  // ================= SESSION 6: CLIENT-SIDE SECURITY & FILE UPLOADS =================
  'sec-s6-1': {
    mode: 'spot',
    tag: 'A03 · DOM XSS Sink',
    answer: 2,
    ro: {
      title: 'Identifică DOM sink-ul vulnerabil la XSS într-o notificare',
      prompt: 'Analizează acest cod care afișează titlul unui tichet de suport în browser. Dă click pe linia vulnerabilă la XSS:',
      lines: [
        'const ticketTitle = ticketData.title;',
        'const badge = document.createElement("span");',
        'bannerEl.insertAdjacentHTML("beforeend", "<strong>" + ticketTitle + "</strong>");',
        'badge.textContent = ticketData.priority;'
      ],
      hint: 'Compară metodele care parsează șiruri ca HTML față de cele care inserează text literal.',
      explanation: 'Linia 3 folosește `insertAdjacentHTML()` cu input ne-sanitizat, permițând execuția payload-urilor de tip `<img src=x onerror=...>`. `.textContent` (linia 4) sau sanitizarea cu DOMPurify elimină riscul.'
    },
    en: {
      title: 'Spot the Vulnerable XSS DOM Sink in a Notification Banner',
      prompt: 'Inspect this frontend snippet rendering a support ticket title. Click the line vulnerable to XSS:',
      lines: [
        'const ticketTitle = ticketData.title;',
        'const badge = document.createElement("span");',
        'bannerEl.insertAdjacentHTML("beforeend", "<strong>" + ticketTitle + "</strong>");',
        'badge.textContent = ticketData.priority;'
      ],
      hint: 'Compare APIs that parse strings as HTML vs. APIs that insert literal text.',
      explanation: 'Line 3 passes untrusted input into `insertAdjacentHTML()`, enabling `<img src=x onerror=...>` execution. `.textContent` (line 4) or DOMPurify sanitization prevents XSS.'
    }
  },
  'sec-s6-2': {
    mode: 'choice',
    tag: 'Client-Side · CSRF',
    answer: 1,
    ro: {
      title: 'Ce este Cross-Site Request Forgery (CSRF) și cum îl testează QA?',
      prompt: 'Un utilizator este logat în portalul bancar. Vizitează un alt tab malițios care trimite automat un formular `POST /api/v1/transfer` în fundal, iar browserul atașează automat cookie-ul de sesiune. Ce lipsește din aplicație?',
      options: [
        'Un font mai mare pe butonul de transfer.',
        'Protecție anti-CSRF: un token CSRF validat pe server (sau header custom + cookie `SameSite=Lax`/`Strict`).',
        'Compresie GZIP pe răspunsul JSON.',
        'Un fișier `robots.txt`.'
      ],
      hint: 'Serverul trebuie să distingă cererile inițiate intenționat din propria interfață față de cele forțate dintr-un alt site.',
      explanation: 'CSRF exploatează atașarea automată a cookie-urilor de către browser. Un token CSRF imprevizibil verificat pe server + `SameSite=Lax/Strict` blochează atacul.'
    },
    en: {
      title: 'What Is CSRF and How Does QA Test It?',
      prompt: 'A user is logged into a portal. They visit another tab that auto-submits a hidden `POST /api/v1/transfer` form, and the browser automatically attaches their session cookie. What defense is missing?',
      options: [
        'A larger font size on the transfer button.',
        'Anti-CSRF protection: a server-validated CSRF token (or custom header + `SameSite=Lax`/`Strict` cookie).',
        'GZIP compression on JSON responses.',
        'A `robots.txt` file.'
      ],
      hint: 'The server must distinguish intentional same-site requests from forged cross-site submissions.',
      explanation: 'CSRF abuses automatic cookie attachment. An unpredictable server-verified CSRF token combined with `SameSite=Lax/Strict` stops forged requests.'
    }
  },
  'sec-s6-3': {
    mode: 'multi',
    tag: 'File Upload · QA Abuse Cases',
    answer: [0, 1, 3],
    ro: {
      title: 'Scenarii de abuz pentru un câmp de Upload Avatar / Document',
      prompt: 'Selectează TOATE testele de securitate pe care un QA trebuie să le execute pe un endpoint `POST /api/v1/upload`:',
      options: [
        'Încărcarea unui fișier `.svg` care conține `<script>` sau `onload=` (Stored XSS prin SVG).',
        'Redenumirea unui script în `payload.png` și verificarea dacă serverul validează magic bytes (conținutul real), nu doar extensia.',
        'Încărcarea unei fotografii de 50 KB și verificarea dacă se vede bine pe ecran.',
        'Trimiterea unui nume de fișier cu Path Traversal (`../../etc/cron.d/test` sau `..\\..\\shell.jsp`) pentru a verifica sanitizarea numelui.'
      ],
      hint: 'Trei opțiuni sunt scenarii de abuz de securitate; una este un test pur funcțional.',
      explanation: 'Testarea upload-urilor trebuie să acopere SVG XSS, spoofing de extensie/Content-Type (validare magic bytes), limite de mărime și Path Traversal în numele fișierului.'
    },
    en: {
      title: 'Security Abuse Cases for a File Upload Endpoint',
      prompt: 'Select ALL security tests a QA engineer should execute against `POST /api/v1/upload`:',
      options: [
        'Uploading an `.svg` file containing `<script>` or `onload=` (Stored XSS via SVG).',
        'Renaming a script to `payload.png` to verify the server validates magic bytes, not just the file extension.',
        'Uploading a normal 50 KB photo and checking its visual alignment.',
        'Submitting a filename containing Path Traversal (`../../etc/cron.d/test`) to verify filename sanitization.'
      ],
      hint: 'Three options are security abuse cases; one is a standard functional check.',
      explanation: 'Secure upload testing covers SVG XSS, MIME/extension spoofing (magic-byte checks), size limits, and filename Path Traversal.'
    }
  },

  // ================= SESSION 7: CRYPTOGRAPHY, PII & BUSINESS LOGIC =================
  'sec-s7-1': {
    mode: 'choice',
    tag: 'A02 · Stocare Parole',
    answer: 2,
    ro: {
      title: 'Auditul stocării parolelor în baza de date de staging',
      prompt: 'Creezi două conturi de test cu aceeași parolă și verifici tabela `users`. Care rezultat confirmă o implementare criptografică sigură (OWASP A02)?',
      options: [
        'Parola apare în clar sau codată Base64.',
        'Ambele conturi au exact același hash SHA-1 sau MD5.',
        'Fiecare cont are un hash diferit generat cu un algoritm adaptiv + salt unic (ex: `$argon2id$...` sau `$2b$12$...`).',
        'Parola este salvată într-un cookie `localStorage`.'
      ],
      hint: 'Un salt unic per utilizator face ca două parole identice să producă hash-uri complet diferite.',
      explanation: '`Argon2id` și `bcrypt` folosesc salt unic și cost computațional ridicat, protejând parolele chiar și în cazul unei breșe de bază de date.'
    },
    en: {
      title: 'Auditing Password Storage in Staging DB',
      prompt: 'You register two test accounts with the exact same password and inspect the `users` table. Which result confirms secure cryptographic storage (OWASP A02)?',
      options: [
        'The password is stored in plaintext or Base64.',
        'Both accounts share the exact same MD5 or SHA-1 hash.',
        'Each account has a DIFFERENT hash produced by a salted adaptive algorithm (e.g., `$argon2id$...` or `$2b$12$...`).',
        'The password is saved in browser `localStorage`.'
      ],
      hint: 'A unique random salt per user guarantees identical passwords yield completely different hashes.',
      explanation: '`Argon2id` and `bcrypt` combine per-user random salts with intentional slowness to resist offline cracking even after a DB breach.'
    }
  },
  'sec-s7-2': {
    mode: 'choice',
    tag: 'A04 · Business Logic & Race Condition',
    answer: 0,
    ro: {
      title: 'Testarea Race Conditions (Double-Spend) pe un Voucher / Transfer',
      prompt: 'Un utilizator are sold 100 EUR și trimite simultan 5 cereri paralele `POST /api/v1/withdraw {"amount": 100}` într-o milisecundă. Dacă 3 cereri reușesc și soldul ajunge la -200 EUR, ce clasă de vulnerabilitate ai găsit?',
      options: [
        'OWASP A04 Insecure Design — Race Condition (TOCTOU: Time-of-Check to Time-of-Use) cauzată de lipsa tranzacțiilor atomice/lock-urilor pe server.',
        'Cross-Site Scripting (Reflected XSS).',
        'Lipsa certificatului SSL/TLS.',
        'Un bug de cache CSS.'
      ],
      hint: 'Mai multe cereri citesc același sold „100 EUR” înainte ca prima să îl actualizeze la 0.',
      explanation: 'Race conditions (TOCTOU) sunt defecte critice de business logic (A04). Serverul trebuie să folosească tranzacții atomice / row-level locks (`SELECT ... FOR UPDATE`) sau chei de idempotență.'
    },
    en: {
      title: 'Testing Race Conditions (Double-Spend) on Transfers / Vouchers',
      prompt: 'A user has a 100 EUR balance and fires 5 concurrent `POST /api/v1/withdraw {"amount": 100}` requests in parallel. Three succeed and the balance drops to -200 EUR. What vulnerability class is this?',
      options: [
        'OWASP A04 Insecure Design — Race Condition (TOCTOU: Time-of-Check to Time-of-Use) due to missing atomic DB transactions/locks.',
        'Cross-Site Scripting (Reflected XSS).',
        'Missing SSL/TLS certificate.',
        'A CSS caching issue.'
      ],
      hint: 'Multiple concurrent requests read "100 EUR" before the first request debits it to 0.',
      explanation: 'TOCTOU race conditions are critical business-logic flaws (A04). Backends must enforce atomic transactions, row-level locks (`SELECT ... FOR UPDATE`), or idempotency keys.'
    }
  },
  'sec-s7-3': {
    mode: 'spot',
    tag: 'A10 · SSRF Target',
    answer: 1,
    ro: {
      title: 'Identifică payload-ul de testare SSRF (Server-Side Request Forgery)',
      prompt: 'Aplicația are un endpoint `POST /api/v1/webhooks/test {"url": "..."}` care trimite o cerere HTTP de pe server către URL-ul dat. Dă click pe payload-ul pe care QA îl testează pentru a verifica dacă serverul blochează accesul la rețeaua internă / metadata cloud (A10):',
      lines: [
        '{"url": "https://webhook.site/qa-staging-check"}',
        '{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}',
        '{"url": "https://api.github.com/zen"}',
        '{"url": "https://example.com/health"}'
      ],
      hint: 'Adresa `169.254.169.254` este endpoint-ul intern de metadata cloud (AWS/GCP/Azure) care nu trebuie niciodată accesibil din input de utilizator!',
      explanation: 'Linia 2 testează SSRF către serviciul intern de metadata cloud (`169.254.169.254`). Un server sigur trebuie să blocheze `localhost`, `127.0.0.1`, rețelele private (`10.x`, `192.168.x`) și `169.254.169.254`.'
    },
    en: {
      title: 'Spot the SSRF (Server-Side Request Forgery) Test Payload',
      prompt: 'Your app has `POST /api/v1/webhooks/test {"url": "..."}` that fetches a URL from the server. Click the QA test payload that checks whether the server blocks internal/cloud metadata access (A10):',
      lines: [
        '{"url": "https://webhook.site/qa-staging-check"}',
        '{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}',
        '{"url": "https://api.github.com/zen"}',
        '{"url": "https://example.com/health"}'
      ],
      hint: '`169.254.169.254` is the internal cloud instance metadata IP (AWS/GCP/Azure) that user-supplied URLs must NEVER reach!',
      explanation: 'Line 2 tests for SSRF against the cloud metadata endpoint (`169.254.169.254`). Secure backends must block `localhost`, `127.0.0.1`, private RFC1918 ranges, and link-local metadata IPs.'
    }
  },

  // ================= SESSION 8: AUTOMATED SECURITY IN CI/CD & PLAYBOOK =================
  'sec-s8-1': {
    mode: 'input',
    tag: 'A06 · SCA în CI/CD',
    accepted: ['npm audit', 'npm audit --audit-level=high', 'npm audit --omit=dev'],
    ro: {
      title: 'Comanda nativă SCA pentru proiecte Node.js',
      prompt: 'Ce comandă nativă `npm` poți adăuga într-un pipeline GitHub Actions pentru a detecta dependențe cu CVE-uri cunoscute (OWASP A06)?',
      placeholder: 'Ex: npm ...',
      hint: 'Două cuvinte: `npm` urmat de comanda de audit.',
      explanation: '`npm audit` verifică `package-lock.json` față de baza GitHub Advisory și poate opri pipeline-ul CI când apar vulnerabilități High/Critical.'
    },
    en: {
      title: 'Built-In SCA Command for Node.js Projects',
      prompt: 'Which built-in `npm` command can you add to a GitHub Actions pipeline to detect dependencies with known CVEs (OWASP A06)?',
      placeholder: 'e.g. npm ...',
      hint: 'Two words: `npm` followed by the audit subcommand.',
      explanation: '`npm audit` checks `package-lock.json` against the GitHub Advisory Database and can fail CI builds when High/Critical vulnerabilities are detected.'
    }
  },
  'sec-s8-2': {
    mode: 'multi',
    tag: 'Playwright · Security Gates',
    answer: [0, 1, 2],
    ro: {
      title: 'Ce verificări de securitate pot fi automatizate direct în Playwright / API CI?',
      prompt: 'Selectează TOATE aserțiunile de securitate pe care un QA Automation le poate rula automat la fiecare Pull Request:',
      options: [
        'Verificarea prezenței header-elor de securitate (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`) pe răspunsurile HTTP.',
        'Teste API RBAC/BOLA cu 2 token-uri care confirmă `403 Forbidden` pe resursele altui tenant și `401 Unauthorized` după logout.',
        'Teste de sanitizare XSS care trimit un payload canary și verifică faptul că nu se execută niciun dialog/script.',
        'Înlocuirea completă a tuturor firewall-urilor și review-urilor de arhitectură cu un singur test UI.'
      ],
      hint: 'Trei tipuri de verificări se automatizează excelent în Playwright/Vitest/Postman CI.',
      explanation: 'Automatizarea header-elor, a matricei 401/403 și a verificărilor de sanitizare XSS previne regresiile de securitate la fiecare commit, fără efort manual repetitiv.'
    },
    en: {
      title: 'Which Security Checks Can Be Automated in Playwright / API CI?',
      prompt: 'Select ALL security assertions a QA Automation engineer can run automatically on every Pull Request:',
      options: [
        'Asserting required HTTP security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`) on responses.',
        'Multi-token RBAC/BOLA API tests asserting `403 Forbidden` across tenants and `401 Unauthorized` after logout.',
        'XSS sanitization tests submitting a canary payload and asserting no script/dialog executes.',
        'Completely replacing all firewalls and architecture reviews with a single UI test.'
      ],
      hint: 'Three of these checks integrate cleanly into Playwright/Vitest/Postman CI suites.',
      explanation: 'Automating header assertions, 401/403 authorization matrices, and XSS sanitization checks catches security regressions on every commit.'
    }
  },
  'sec-s8-3': {
    mode: 'order',
    tag: 'Standard QA · Raportare',
    ro: {
      title: 'Standardul QualiAdept pentru Raportarea unui Bug de Securitate',
      prompt: 'Ordonează secțiunile unui raport de vulnerabilitate clar, prioritizabil și gata de remediere:',
      steps: [
        'Titlu + Categorie OWASP + Severitate (ex: [A01 BOLA] Critical — Tenant A citește rapoartele Tenant B)',
        'Mediu de testare și precondiții (Staging URL, rolurile și conturile de test implicate)',
        'Pași exacți de reproducere + cererea `curl`/HTTP și dovada răspunsului vulnerabil',
        'Impact de business, comportament securizat așteptat și criteriu de retestare'
      ],
      hint: 'Începe cu clasificarea și severitatea, apoi mediul, reproducerea tehnică și încheie cu impactul + criteriul de acceptanță.',
      explanation: 'Un raport structurat elimină ambiguitatea, justifică prioritatea în fața Product Management-ului și definește exact ce va retesta QA.'
    },
    en: {
      title: 'QualiAdept Standard for Security Bug Reporting',
      prompt: 'Order the sections of a clear, actionable, and easy-to-prioritize security bug report:',
      steps: [
        'Title + OWASP Category + Severity (e.g., [A01 BOLA] Critical — Tenant A reads Tenant B’s reports)',
        'Test environment & preconditions (Staging URL, involved test accounts and roles)',
        'Exact reproduction steps + `curl`/HTTP request and actual vulnerable response evidence',
        'Business impact, expected secure behavior, and retest acceptance criteria'
      ],
      hint: 'Start with classification/severity, then environment, technical repro, and finish with impact + acceptance criteria.',
      explanation: 'A structured security report removes guesswork for developers, clarifies risk for Product, and locks in objective retest criteria.'
    }
  }
}
