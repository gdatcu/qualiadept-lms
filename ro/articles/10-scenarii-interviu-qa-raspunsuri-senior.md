---
title: "10 scenarii reale de interviu QA (și cum răspunde un senior, nu un manual)"
description: "Nu te întreabă nimeni definiția Smoke Testing. Iată 10 scenarii reale de interviu QA — de la bug-uri doar în producție și plăți duble, la IDOR, SQL și decizii de release — cu diferența dintre răspunsul de manual și gândirea de senior."
ogImage: "/images/articles/qa-interview-scenarios-og-ro.jpg"
---

# 🎯 10 scenarii reale de interviu QA (și cum răspunde un senior, nu un manual)

*(Nu definiția Smoke Testing face diferența la interviu. Ci ce faci când o plată se debitează de două ori sau când un bug apare doar în producție.)*

*Publicat de comunitatea QualiAdept • 7 Decembrie 2026 • ⏱️ 12 min lectură*

![10 scenarii reale de interviu QA – Gândire de diagnostic vs. răspunsuri de manual](/images/articles/qa-interview-scenarios-hero.jpg)
<span class="image-caption">Fig. 1 — Un interviu bun de QA nu verifică ce definiții ai memorat, ci cum investighezi, izolezi și decizi când sistemele cedează în producție</span>

---

La interviurile pentru poziții de QA Mid sau Senior, întrebările clasice — *„Care e diferența dintre Smoke și Sanity Testing?”* — au aproape dispărut. Oricine le poate memora într-o seară.

În locul lor apar **scenarii reale de producție**: un bug care nu se reproduce pe UAT, un API care returnează `200 OK` cu date greșite, doi utilizatori care rezervă același ultim loc în același timp, sau un client care cere release-ul azi, cu două bug-uri critice deschise.

Am adunat **10 dintre cele mai bune scenarii de interviu QA** și, pentru fiecare, am pus față în față **răspunsul de manual (care pică interviul)** și **răspunsul de senior (care îl trece)**. Tot ce ai nevoie ca să exersezi practic aceste zone — [Masterclass-ul QA Manual](/ro/sessions/masterclass-qa-manual/syllabus), [Linux pentru Testare](/ro/sessions/linux-for-testing/syllabus) și [Simulatorul ISTQB](/ro/sessions/masterclass-qa-manual/istqb-simulator) — este **100% gratuit** pe platforma QualiAdept LMS.

![Ce testează cele 10 scenarii: 4 piloni ai gândirii de senior QA](/images/articles/qa-interview-10-domains-ro.svg)
<span class="image-caption">Fig. 2 — Cele 10 întrebări acoperă patru piloni reali: producție și date, concurență și plăți, securitate și stabilitate, strategie și decizie</span>

---

## 🔥 1. Bug doar în producție (nu se reproduce pe Dev sau UAT)

> **Scenariul:** O funcționalitate merge impecabil pe Dev și UAT, dar crapă în producție. Cum investighezi dacă nu o poți reproduce pe mediile tale de test?

**Răspuns de manual:** *„Încerc din nou pe UAT cu pașii din tichet; dacă tot nu se reproduce, închid bug-ul cu Cannot Reproduce.”*

**Cum răspunde un senior:** Nu închizi un bug de producție doar pentru că nu apare pe UAT. Cauți **ce diferă între UAT și producție**:

1. **Colectezi dovezi din producție:** log-uri de server (cu `correlation-id` / `request-id`), stack trace, payload-ul exact, versiunea de browser/OS, rolul utilizatorului și ora exactă.
2. **Compari mediile sistematic:** diferențe de date (volume mari, caractere speciale, câmpuri `NULL`, date istorice migrare), variabile de mediu, **feature flags**, cache/CDN, versiuni de dependențe sau servicii externe (în UAT sunt adesea mock-uite).
3. **Verifici efecte de rețea și concurență:** latență reală, load balancer, sesiuni sticky, rate limiting.
4. **Reproduci controlat:** aduci o copie anonimizată a datelor relevante pe staging (respectând GDPR) sau adaugi telemetrie suplimentară împreună cu dev-ul.

::: tip 💡 Ce vrea să audă interviewerul
Că știi să citești log-uri (ex. `grep` / Kibana / Datadog) și că înțelegi că „nu se reproduce pe UAT” înseamnă de fapt „UAT nu seamănă destul cu producția”. Dacă vrei să exersezi analiza de log-uri direct în terminal, încearcă cursul gratuit [Linux pentru Testare](/ro/sessions/linux-for-testing/syllabus).
:::

---

## 💳 2. Dublu-click pe butonul „Plătește” (idempotență)

> **Scenariul:** Aplicația răspunde lent, iar utilizatorul apasă de două ori pe **Pay**. Cum testezi că sistemul nu îl taxează de două ori?

**Răspuns de manual:** *„Verific că butonul Pay devine disabled după primul click.”*

**Cum răspunde un senior:** Dezactivarea butonului în UI e doar o măsură cosmetică — nu oprește un retry de rețea, un dublu-tap pe mobil sau un request trimis direct la API. Testezi pe **trei straturi**:

1. **UI / Network:** încetinești conexiunea în Chrome DevTools (*Slow 3G*) sau injectezi o latență cu `page.route()` în Playwright și apeși rapid de două ori. Verifici câte request-uri `POST /payments` pleacă.
2. **API (idempotență):** trimiți **același request de două ori simultan** (cu același `Idempotency-Key` sau același `order_id`) din Postman / script concurent. Backend-ul trebuie să proceseze o singură tranzacție și să returneze același rezultat sau un conflict controlat (`409 Conflict`).
3. **Baza de date & webhook-uri:** verifici în DB că există **o singură înregistrare** de plată pentru comanda respectivă (constrângere `UNIQUE` pe `idempotency_key` / `transaction_id`) și verifici ce se întâmplă dacă procesatorul de plăți trimite același webhook de două ori.

---

## 🤥 3. API-ul returnează `HTTP 200 OK`, dar datele sunt greșite

> **Scenariul:** Un endpoint returnează `200 OK`, dar în JSON calculul de business e greșit. Marchezi testul ca PASS sau FAIL? Ce validezi exact?

**Răspuns de manual:** *„API-ul a răspuns 200 OK fără erori, deci testul de API e PASS, iar problema de date o deschid separat.”*

**Cum răspunde un senior:** Testul este **FAIL** fără discuție. Codul HTTP `200` spune doar că transportul a reușit — nu că sistemul a făcut ce trebuia. Un test de API serios validează **cinci lucruri**, nu doar status code-ul:

1. **Status code & headere** (`Content-Type`, cache, securitate).
2. **Contractul / schema JSON** (tipuri de date, câmpuri obligatorii, absența valorilor `null` neașteptate).
3. **Logica de business** (totaluri, taxe, reduceri, statusuri de tranziție — calculate independent, din specificație, nu copiate din cod).
4. **Efectul secundar (persistența):** verifici printr-un `GET` ulterior sau direct în DB că datele chiar s-au salvat corect.
5. **Cazuri negative:** ce returnează endpoint-ul la input invalid (`400`/`422`, nu `200` cu `"error": true` ascuns în body).

---

## 🪑 4. Doi utilizatori rezervă ultimul loc în același timp (race condition)

> **Scenariul:** Mai există un singur loc disponibil. Doi utilizatori apasă „Rezervă” în aceeași milisecundă. Cum testezi că nu reușesc amândoi?

**Răspuns de manual:** *„Deschid două ferestre de browser și dau click pe rând, cât de repede pot.”*

**Cum răspunde un senior:** Cu click manual nu poți prinde o fereastră de câteva milisecunde. Testezi **concurență reală** la nivel de API și verifici protecția din baza de date:

1. **Execuție sincronizată:** folosești un tool care trimite request-urile în același instant — `Promise.all()` în Node/Playwright, un script Python cu `asyncio`, `k6`, JMeter cu *Synchronizing Timer* sau Burp Intruder (*single-packet attack*).
2. **Aserțiunea corectă:** din 10 request-uri simultane pe ultimul loc, **exact 1** trebuie să returneze `200`/`201`, iar celelalte **9** trebuie să primească `409 Conflict` (sau un mesaj clar de „loc indisponibil”).
3. **Verificarea în DB:** interoghezi tabela de rezervări ca să confirmi că există un singur rând pentru acel `seat_id` și întrebi dev-ul ce mecanism de locking există (optimistic locking cu `version`, pessimistic locking `SELECT ... FOR UPDATE`, sau constrângere `UNIQUE` pe `(event_id, seat_id)`).

---

## 🧭 5. O singură linie schimbată în modulul de login (impact analysis)

> **Scenariul:** Un developer modifică o singură linie de cod în modulul de login. Cum decizi ce teste de regresie rulezi?

**Răspuns de manual:** *„Rulez toată suita de regresie cap-coadă, ca să fiu 100% sigur.”*

**Cum răspunde un senior:** „Rulez tot” nu e o strategie — durează prea mult și nu arată că înțelegi sistemul. Faci **analiză de impact bazată pe risc**:

1. **Citești diff-ul (PR-ul)** și vorbești 5 minute cu developerul: ce exact a atins linia? Validarea parolei, generarea token-ului JWT, durata sesiunii, redirect-ul post-login?
2. **Desenezi raza de impact:**
   - **Directă:** login valid/invalid, blocare cont, resetare parolă, „Remember me”, 2FA/SSO, logout.
   - **Dependentă:** orice flow care folosește sesiunea/token-ul — refresh token, permisiuni pe roluri, API-uri autentificate, aplicația mobilă, integrări externe.
3. **Prioritizezi pe straturi:** smoke + teste specifice login + regresie țintită pe ariile dependente, automatizate în CI. Abia dacă linia a atins un middleware global de autentificare extinzi regresia la întregul sistem.

---

## 🎲 6. 500 de teste automate, 20 pică aleatoriu și trec la rerun (flaky tests)

> **Scenariul:** Suita ta de 500 de teste produce 20 de eșecuri aleatorii la fiecare rulare, dar majoritatea trec la rerun. Cum găsești cauza și ai încredere în raport?

**Răspuns de manual:** *„Adaug `retries: 3` în config și, dacă trece la rerun, consider build-ul verde.”*

**Cum răspunde un senior:** **Nu, nu am încredere în acel raport.** O rată de 4% flakiness (20 din 500) înseamnă că echipa a început deja să ignore eșecurile reale („lasă că mai dăm un rerun”). `retries` maschează simptomul, nu rezolvă boala.

1. **Izolezi rapid:** scoți cele 20 de teste într-un grup de carantină (sau le etichetezi `@flaky`) ca pipeline-ul principal să redevină de încredere, dar cu un SLA clar de reparare — nu le uiți acolo.
2. **Cercetezi tiparul (root cause):**
   - **Timing & așteptări:** `waitForTimeout(3000)` hardcodat în loc de web-first assertions, animații, răspunsuri API lente.
   - **Date partajate / ordine:** testul A modifică un user folosit în paralel de testul B (lipsă de izolare a datelor).
   - **Mediu & selectoare:** selectoare CSS/XPath fragile sau resurse insuficiente pe runner-ul CI.
3. **Investighezi cu dovezi:** Trace Viewer (în Playwright), screenshot-uri la eșec, log-uri de rețea și rulare repetată local (`--repeat-each=20`) până reproduci eșecul determinist.

::: info 🎭 Vrei să elimini testele flaky?
În cursul [TypeScript & Playwright Automation](/ro/sessions/premium/typescript-playwright/syllabus) și în [ghidul de selectoare Playwright](/ro/articles/ghid-selectoare-playwright) arătăm exact cum construiești teste izolate, cu locatoare rezistente și Trace Viewer.
:::

---

## 🔐 7. Schimbi `user_id` în request și vezi datele altui utilizator (IDOR)

> **Scenariul:** Un utilizator obișnuit observă că dacă schimbă `userId=101` în `userId=102` într-un request API, vede datele altui client. Ce vulnerabilitate este și cum îi testezi impactul complet?

**Răspuns de manual:** *„E un bug de securitate pe acel endpoint, îl raportez la developer.”*

**Cum răspunde un senior:** Este **IDOR** (*Insecure Direct Object Reference*), parte din **OWASP API1: Broken Object Level Authorization (BOLA)** — una dintre cele mai critice vulnerabilități din aplicațiile web (Severitate: Critical, impact direct GDPR).

Nu te oprești la acel singur endpoint. Testezi **întregul perimetru**:

1. **Toate metodele HTTP** pe acea resursă: dacă `GET /users/102` merge, ce se întâmplă cu `PUT`, `PATCH` și `DELETE`? Poți modifica sau șterge contul altcuiva?
2. **Toate resursele înrudite:** facturi (`/invoices/{id}`), comenzi, documente descărcabile, mesaje, exporturi PDF/CSV.
3. **Escaladare pe roluri (horizontal & vertical):** un user normal poate accesa datele altui user normal (orizontal), dar poate accesa și endpoint-uri de admin (vertical — BFLA)?
4. **Recomandarea de fix:** verificarea autorizării pe **server**, pe baza token-ului autentificat (nu pe baza ID-ului venit din client), plus teste automate negative de securitate în CI ca bug-ul să nu revină.

---

## 🗄️ 8. Aplicația afișează 100 de înregistrări, dar în DB sunt doar 98 (SQL)

> **Scenariul:** UI-ul arată 100 de rezultate, dar interogarea ta în baza de date returnează doar 98. Cum investighezi cauza?

**Răspuns de manual:** *„Deschid un bug că UI-ul afișează greșit 100 în loc de 98.”*

**Cum răspunde un senior:** Înainte să acuzi UI-ul, urmărești datele **din DB până pe ecran**, pas cu pas:

1. **Verifici API-ul în DevTools (Network):** câte înregistrări vin în JSON? Dacă API-ul trimite 100, problema e în backend/SQL. Dacă API-ul trimite 98 și UI-ul arată 100, problema e în frontend (ex. dublare la paginare sau state necurățat).
2. **Verifici query-ul SQL pentru duplicate din `JOIN`:** un `LEFT JOIN` cu o tabelă 1-la-mulți (ex. un client cu 2 adrese sau 2 roluri) multiplică rândurile dacă lipsește `DISTINCT` sau agregarea corectă. Verifici rapid:

```sql
SELECT id, COUNT(*) AS cnt
FROM rezultate_query
GROUP BY id
HAVING COUNT(*) > 1;
```

3. **Compari filtrele și soft-delete:** poate query-ul tău include `WHERE deleted_at IS NULL` sau un filtru de timezone/status pe care backend-ul l-a uitat (sau invers).
4. **Verifici cache-ul și paginarea:** date vechi în Redis sau paginare fără `ORDER BY` stabil (când un rând apare pe pagina 1 și din nou pe pagina 2).

---

## 🧩 9. Cerință vagă: „Utilizatorul nu are voie să trimită date invalide”

> **Scenariul:** Primești o cerință fără reguli de validare și fără criterii de acceptare: *„The user should not be allowed to submit invalid data.”* Cum procedezi?

**Răspuns de manual:** *„Încep să testez cu câteva valori care mi se par mie invalide, apoi deschid bug-uri dacă nu validează.”*

**Cum răspunde un senior:** **Testarea începe înainte să scrii vreun test** (shift-left & testare statică). O cerință vagă este ea însăși un defect de specificație:

1. **Clarifici cu Product Owner-ul și developerul:** pentru fiecare câmp, ce înseamnă „valid”? Tip de date, lungime min/max, caractere permise, câmpuri obligatorii, reguli de domeniu (ex. format CNP, IBAN, email, date în viitor/trecut).
2. **Definești comportamentul la eroare:** validare în UI (inline, mesaj clar, accesibil) **și** pe backend (status `400`/`422`, fără a lăsa date invalide să treacă prin API).
3. **Transformi în criterii de acceptare concrete** și abia apoi aplici tehnici de test design: partiționare în clase de echivalență, valori limită, câmpuri goale/whitespace, unicode/emoji, payload-uri mari și caractere speciale (XSS / SQL injection).

*(Un exemplu complet de cum transformi o specificație reală în reguli clare și cazuri de test găsești în articolul nostru despre [CNP-ul din perspectiva QA](/ro/articles/cnp-din-perspectiva-qa).)*

---

## 🚦 10. Release azi, 95% teste rulate, dar 2 bug-uri critice deschise

> **Scenariul:** Ai rulat 95% din teste, dar ai **2 bug-uri critice** și **5 majore** deschise. Clientul vrea release-ul azi. Ce faci?

**Răspuns de manual:** *„Eu sunt QA, eu blochez release-ul. Nu ieșim în producție cu bug-uri critice.”*

**Cum răspunde un senior:** **QA nu „blochează” unilateral release-uri — QA informează decizia cu date clare despre risc.** Decizia finală de business aparține Product Owner-ului / stakeholderilor, dar responsabilitatea ta este să nu îi lași să decidă în orb:

1. **Analizezi cele 2 bug-uri critice și cele 5% teste nerulate:** afectează un flow critic (plăți, login, corupere de date, securitate) sau au workaround? Ce se ascunde în cele 5% netestate?
2. **Prezinți un raport clar de risc (Go / No-Go):**
   - Ce funcționează și ce e acoperit.
   - Impactul exact al celor 2 bug-uri critice în producție (câți utilizatori, ce pierdere financiară sau de imagine).
   - Ce opțiuni concrete există:
     - **Opțiunea A:** amânare scurtă până la remedierea celor 2 critice.
     - **Opțiunea B:** release azi, dar cu **feature flag dezactivat** pe zona afectată (sau rollback plan pregătit).
     - **Opțiunea C:** release cu risc asumat explicit în scris de stakeholder (caz în care documentezi recomandarea QA de **No-Go**).
3. **Propui monitorizare post-release** (alerte pe log-uri, metrici de erori) și un hotfix planificat imediat.

---

## 🧠 Ce au în comun toate cele 10 răspunsuri de senior

![Diferența dintre răspunsul de manual și gândirea de diagnostic la interviu](/images/articles/qa-junior-vs-senior-mindset-ro.svg)
<span class="image-caption">Fig. 3 — Tiparul pe care îl urmărește orice interviewer: trecerea de la verdicte rapide la diagnostic pe straturi (UI → API → DB → Log-uri → Risc)</span>

Dacă te uiți la toate cele 10 scenarii, vezi același fir roșu. Un QA senior:
- **Gândește pe straturi** (nu se oprește la UI: verifică Network, API, DB, log-uri și infrastructură).
- **Caută cauza-rădăcină**, nu ascunde simptomul cu un rerun sau un „Cannot Reproduce”.
- **Vorbește în termeni de risc și impact de business**, nu în termeni de „eu zic că nu merge”.

Dacă vrei să vezi și cum s-au schimbat interviurile de **QA Automation** odată cu agenții AI, continuă cu articolul: [Nu mai contează dacă știi să scrii testul. Contează dacă vezi de ce testul scris de agent nu verifică nimic](/ro/articles/interviu-qa-automation-era-agentilor-ai).

---

## 🚀 Unde exersezi practic aceste scenarii (100% gratuit pe QualiAdept LMS)

Nu ai nevoie să plătești un curs ca să stăpânești fundamentele din spatele celor 10 întrebări. Pe platforma **QualiAdept LMS** ai acces gratuit la laboratoare interactive direct în browser:

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 24px 0;">
  <a href="/ro/sessions/masterclass-qa-manual/syllabus" style="display: block; text-decoration: none; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #34d399;">🎓 Masterclass QA Manual (Gratuit) →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">15 sesiuni + Proiect Final: Test Design, Jira, Postman API Testing, SQL, risc și pregătire ISTQB.</div>
  </a>
  <a href="/ro/sessions/linux-for-testing/syllabus" style="display: block; text-decoration: none; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #38bdf8;">🐧 Linux pentru Testare (Gratuit) →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Terminal virtual în browser: analiză de log-uri cu grep, permisiuni, Bash și investigarea bug-urilor de producție.</div>
  </a>
  <a href="/ro/sessions/masterclass-qa-manual/istqb-simulator" style="display: block; text-decoration: none; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #c084fc;">🧪 Simulator ISTQB CTFL v4.0 (Gratuit) →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Peste 3.880 de întrebări pe test design, risc, management și analiză de impact, cu simulări cronometrate.</div>
  </a>
</div>

Iar dacă vrei să treci la automatizare E2E & API la nivel avansat (interceptare de rețea, Trace Viewer și eliminarea testelor flaky), poți explora cursul **PRO (cu plată)** [TypeScript & Playwright Automation](/ro/sessions/premium/typescript-playwright/syllabus).

Care dintre cele 10 scenarii ți s-a părut cel mai greu — sau pe care l-ai primit chiar tu la un interviu recent? Scrie-ne în comentarii. 👇

<ArticleInteractions />
