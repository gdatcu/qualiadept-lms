# Proiectul Final: Testarea cap-la-cap a unei aplicații reale

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/final-project.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/sql/masterclass-qa-manual/SAMPLE_DB.sql" download="SAMPLE_DB.sql" class="download-btn"><svg viewBox="0 0 24 24"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.59 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.5 6 2s-2.13 2-6 2-6-1.5-6-2 2.13-2 6-2zm6 12c0 .5-2.13 2-6 2s-6-1.5-6-2v-2.23c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V17zm0-5c0 .5-2.13 2-6 2s-6-1.5-6-2V9.77c1.61.78 3.72 1.23 6 1.23s4.39-.45 6-1.23V12z"/></svg>Descarcă baza de date SQL (SAMPLE_DB.sql)</a>
</div>

Felicitări, ai ajuns la ultimul pas al Masterclass-ului QA Manual! În 15 sesiuni ai învățat, separat, fiecare unealtă din trusa unui tester: planificarea, review-ul, designul testelor, Jira, testarea interfeței, Postman, Newman și SQL. În Proiectul Final le folosești **pe toate, împreună**, exact cum se întâmplă într-un proiect real. Nu mai există un capitol care îți spune „acum facem BVA”. Tu decizi ce tehnică se potrivește, ce riscuri contează și ce dovezi aduci.

Proiectul este și **portofoliul tău**. La un interviu pentru o poziție de QA, un plan de testare scris de tine, bug-uri bine documentate, o colecție Postman care rulează în CI și interogări SQL care dovedesc integritatea datelor spun mai mult decât orice CV. De aceea, documentul de față este scris ca un **caiet de sarcini** (*project brief*): îți spune ce trebuie livrat, cum este evaluat și îți dă șabloane și exemple pentru fiecare etapă.

---

## Capitolul 1: Misiunea, sistemele testate și regulile proiectului 🎯

::: info 🧠 Perspectivă
În Sesiunea 1 am spus că testerul este un detectiv. În Proiectul Final ești detectivul principal al unui caz complet: primești o aplicație, o documentație incompletă și un termen-limită. La final trebuie să prezinți un dosar cu dovezi, adică planul, cazurile de test, bug-urile, testele automate de API și interogările SQL, și o concluzie argumentată: este aplicația gata de lansare sau nu?
:::

### 1.1 Misiunea

Ești testerul unei echipe care pregătește lansarea unui portal de resurse umane (bazat pe **OrangeHRM**) și a unui serviciu de comenzi de cărți (**Simple Books API**), care vor fi folosite de aceeași companie. Managerul de proiect îți cere, în trei săptămâni:

1. Un **plan de testare** aprobat, cu domeniu, abordare, riscuri și criterii de ieșire.
2. **Cazuri de test** proiectate cu tehnicile din curs, trasate până la cerințe.
3. **Execuția** testelor și **raportarea defectelor** în Jira.
4. O **colecție Postman** cu teste automate, rulată cu **Newman**, inclusiv într-un pipeline CI.
5. Un set de **verificări SQL** pe stratul de date (baza de exercițiu qualiadept_hr).
6. Un **raport final de testare** și o **prezentare** de 10 minute, cu recomandarea de lansare.

![Fig. 1 — Imaginea de ansamblu a Proiectului Final](/images/sessions/masterclass-qa-manual/qa_final/fig01_overview.png)
<span class="image-caption">**Fig. 1** — Imaginea de ansamblu a Proiectului Final:</span>

- **Cele trei sisteme:** interfața web OrangeHRM (stratul de prezentare), Simple Books API (stratul de comunicare) și baza de date qualiadept_hr (stratul de date, ca oglindă de laborator a modulelor PIM și Leave).
- **Cele șase livrabile:** plan, cazuri de test, bug-uri, colecție Postman/Newman, verificări SQL, raport final.
- **Firul roșu:** fiecare livrabil se leagă de celelalte. Un risc din plan duce la cazuri de test, cazurile găsesc bug-uri, bug-urile au dovezi (capturi, request-uri, interogări), iar raportul final le sintetizează pe toate.

### 1.2 Sistemele testate

| Sistem | Unde îl găsești | Ce testezi | Sesiuni de referință |
|---|---|---|---|
| OrangeHRM (demo public) | `https://opensource-demo.orangehrmlive.com` (utilizatorul și parola de test sunt afișate pe pagina de login) | modulele Login, PIM (angajați), Leave (concedii), Admin (utilizatori) – funcțional și GUI | S2, S5, S7 |
| Simple Books API | `https://simple-books-api.click` | endpoint-urile `/status`, `/books`, `/books/:bookId`, `/api-clients`, `/orders`, `/orders/:orderId` | S8, S9, S10 |
| qualiadept_hr | scriptul de laborator `SAMPLE_DB.sql` (MySQL 8) | verificări de integritate și de reguli de business pe date | S11–S14 |

**De ce o bază de date separată?** Aplicațiile demo publice nu îți dau acces la baza lor de date. În proiectele reale, testerul primește de obicei un utilizator read-only pe baza de date a mediului de test. În proiectul nostru, qualiadept_hr joacă acest rol: este o oglindă simplificată a modulelor PIM și Leave. Pentru fiecare scenariu din UI, vei scrie interogarea care **ar verifica** efectul în baza de date și o vei rula pe qualiadept_hr, după ce ai simulat efectul cu un `INSERT` sau `UPDATE` (Sesiunea 13).

### 1.3 Regulile proiectului

- **Format:** individual sau în echipe de câte doi. În echipă, fiecare membru trebuie să aibă contribuții vizibile în toate livrabilele (de exemplu, autorul fiecărui bug și al fiecărui test este trecut explicit).
- **Durată:** trei săptămâni, cu trei puncte de control (vezi Capitolul 8).
- **Instrumente:** Jira (cont gratuit), Postman, Node.js + Newman, un client MySQL (Workbench sau DBeaver), un depozit Git (GitHub sau GitLab, gratuit).
- **Etică pe mediile publice:** OrangeHRM demo și Simple Books API sunt folosite de mii de cursanți. **Nu** rulezi teste de încărcare sau de performanță cu sute de request-uri, **nu** încerci atacuri de securitate, **nu** introduci date personale reale și **nu** ștergi datele altora. Datele demo se resetează periodic, deci nu te baza pe faptul că datele tale vor exista a doua zi.
- **Originalitate:** șabloanele din acest document sunt puncte de plecare. Conținutul (riscuri, cazuri de test, bug-uri) trebuie să fie al tău.

::: tip 💡 Analogia QualiAdept: „Examenul practic al pilotului”
Un pilot nu primește licența doar pentru că a trecut testul teoretic. La final urmează un zbor complet, cu un examinator în dreapta lui: pregătirea zborului, verificările de dinainte, decolarea, navigația, situațiile neprevăzute, aterizarea și raportul de după zbor. Examinatorul nu urmărește doar dacă avionul a aterizat, ci **cum** a luat pilotul deciziile. La fel, la Proiectul Final nu contează doar câte bug-uri ai găsit, ci cât de bine ți-ai argumentat alegerile: de ce ai testat asta și nu altceva, de ce ai dat acea severitate, de ce recomanzi (sau nu) lansarea.
:::

![Foto 1 — Tablă albă dintr-o retrospectivă de proiect (echipa Media Viewer, Wikimedia, 2014). Planificarea, riscurile și lecțiile învățate se discută vizual, cu toată echipa.](/images/sessions/masterclass-qa-manual/photos/qa_final_whiteboard.jpg)
<span class="image-caption">**Foto 1** — Tablă albă dintr-o retrospectivă de proiect (echipa Media Viewer, Wikimedia, 2014). Planificarea, riscurile și lecțiile învățate se discută vizual, cu toată echipa. Sursa: Fabrice Florin, Aaron Arcos, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: info 🧪 Exercițiu de reflexie
Înainte de a începe, notează în trei fraze ce crezi că este cel mai mare risc al acestui proiect: tehnic (de exemplu, mediul demo nu este stabil), de timp sau de cunoștințe. Vei compara această notă cu retrospectiva de la final.
:::

---

## Capitolul 2: Etapa 1 – Planul de testare 📋

::: info 🧠 Perspectivă
În Sesiunea 2 am construit pas cu pas un plan de testare pentru OrangeHRM. Acum îl scrii singur, de la zero, pentru un proiect cu două sisteme și un strat de date. Planul nu este o formalitate: este contractul dintre tine și echipă despre ce testezi, ce nu testezi și când spui „gata”.
:::

### 2.1 Structura obligatorie a planului

Planul tău trebuie să conțină cel puțin secțiunile de mai jos (structura este inspirată din ISO/IEC/IEEE 29119-3 și din programa ISTQB, simplificată pentru proiect):

| # | Secțiune | Ce scrii | Exemplu pentru proiectul nostru |
|---|---|---|---|
| 1 | Context și obiective | de ce testăm, ce decizie va susține testarea | recomandarea Go/No-Go pentru lansarea portalului HR și a serviciului de comenzi |
| 2 | Domeniu (in scope) | funcționalitățile testate | Login, PIM (adăugare, căutare, editare angajat), Leave (cerere, aprobare, respingere), API Books & Orders |
| 3 | În afara domeniului | ce nu testezi și de ce | performanță și securitate avansată (mediu public), modulele Recruitment și Performance |
| 4 | Baza de testare | documentele din care derivi testele | cerințele din Anexa A a acestui document, documentația API, comportamentul observat |
| 5 | Abordare | niveluri, tipuri, tehnici, proporția manual/automat | testare de sistem; funcțional + GUI; EP, BVA, tabele de decizie, tranziții de stare, exploratoriu; API automatizat cu Postman |
| 6 | Mediu și date de test | browsere, conturi, date | Chrome și Firefox, ultimele versiuni; cont admin demo; client API propriu; qualiadept_hr local |
| 7 | Roluri și responsabilități | cine face ce | Tester: design, execuție, raportare; „Product Owner” (trainerul): clarificări, prioritizare |
| 8 | Riscuri | de produs și de proiect, cu nivel și măsuri | vezi matricea din secțiunea 2.2 |
| 9 | Criterii de intrare | când poți începe execuția | mediul accesibil, cazurile de test revizuite, conturile funcționale |
| 10 | Criterii de ieșire | când spui „gata” | 100% cazuri de prioritate mare executate; 0 defecte critice deschise; ≥ 90% teste API trecute |
| 11 | Calendar și livrabile | ce predai și când | vezi Capitolul 8 |
| 12 | Metrici și raportare | ce măsori | cazuri executate / trecute / eșuate, defecte pe severitate, acoperirea cerințelor |

### 2.2 Analiza riscurilor

Riscul se evaluează ca **probabilitate × impact** (Sesiunea 1). Identifică cel puțin **6 riscuri de produs** și **3 riscuri de proiect**, plasează-le în matrice și leagă fiecare risc de produs de cazurile de test care îl acoperă.

![Fig. 2 — Matricea riscurilor pentru proiectul final (exemplu)](/images/sessions/masterclass-qa-manual/qa_final/fig02_risk_matrix.png)
<span class="image-caption">**Fig. 2** — Matricea riscurilor pentru proiectul final (exemplu):</span>

- **Zona roșie (probabilitate și impact mari):** de exemplu „calculul greșit al zilelor de concediu” sau „comanda API creată fără autentificare”. Acestea primesc cele mai multe teste și se testează primele.
- **Zona galbenă:** de exemplu „căutarea în PIM nu găsește angajați după nume parțial”. Primesc teste de prioritate medie.
- **Zona verde:** de exemplu „alinierea etichetelor pe ecranul de profil”. Se acoperă prin checklist-ul GUI și prin testarea exploratorie.
- **Riscurile de proiect** (de exemplu „mediul demo este indisponibil sau resetat”) nu se testează. Se gestionează cu măsuri: capturi de ecran ca dovezi, rulări repetate, date de test recreate prin scripturi.

| ID | Risc | Tip | Prob. (1–3) | Impact (1–3) | Nivel | Măsură |
|---|---|---|---|---|---|---|
| R1 | Zilele de concediu calculate greșit (weekend, sărbători) | produs | 2 | 3 | 6 | BVA pe intervale, tabel de decizie, verificare SQL |
| R2 | Comandă creată fără token valid | produs | 2 | 3 | 6 | teste API negative (401) |
| R3 | Angajat salvat de două ori la dublu-click pe Save | produs | 2 | 2 | 4 | test de UI + interogare de duplicate |
| R4 | Cerere de concediu aprobată de un utilizator fără drept | produs | 1 | 3 | 3 | tabel de decizie pe roluri |
| R5 | Mesaje de eroare neclare la validări | produs | 3 | 1 | 3 | checklist GUI, EP pe câmpuri |
| R6 | Mediul demo resetat în timpul execuției | proiect | 3 | 2 | 6 | dovezi imediate, date recreate, execuție în blocuri scurte |

::: warning 🕵️ Ochiul de Tester: criteriile de ieșire măsurabile
„Testăm până când aplicația merge bine” nu este un criteriu de ieșire. Un criteriu bun este **măsurabil** și **verificabil de altcineva**: „toate cazurile de test de prioritate P1 executate; zero defecte deschise de severitate Critical; cel mult două defecte Major deschise, fiecare cu soluție de ocolire documentată; rata de trecere a colecției Newman de cel puțin 90% pe trei rulări consecutive”. La final, raportul tău va spune explicit, pentru fiecare criteriu, dacă a fost îndeplinit sau nu.
:::

::: info 🧪 Exercițiu de reflexie
Alege riscul R1 și scrie trei cazuri de test care îl acoperă, folosind trei tehnici diferite. Ce tehnică găsește cel mai probabil un defect de tip „sărbătoarea legală numărată ca zi de concediu”?
:::

---

## Capitolul 3: Etapa 2 – Condiții de test, cazuri de test și trasabilitate 🧠

::: info 🧠 Perspectivă
În Sesiunile 5 și 6 am exersat tehnicile de design pe exemple izolate: un câmp de vârstă, un bancomat, schema de loialitate a unui supermarket. Acum le aplici pe aceeași aplicație și le combini. Diferența dintre un tester junior și unul cu experiență nu este că al doilea știe mai multe tehnici, ci că știe **care** tehnică se potrivește fiecărei cerințe.
:::

### 3.1 Cerințe minime pentru design

Setul tău de teste trebuie să conțină **cel puțin 30 de cazuri de test** pentru UI și să folosească **obligatoriu** următoarele tehnici, fiecare cel puțin o dată, pe cerințele din Anexa A:

| Tehnică | Unde o aplici (sugestie) | Minimum |
|---|---|---|
| Partiționarea în clase de echivalență (EP) | câmpurile formularului Add Employee (nume, ID angajat) | 6 cazuri |
| Analiza valorilor-limită (BVA) | durata unei cereri de concediu; lungimea numelui | 6 cazuri |
| Tabel de decizie | regulile de aprobare a unei cereri de concediu (rol, sold, suprapunere) | 1 tabel + cazurile derivate |
| Tranziții de stare | ciclul de viață al unei cereri de concediu | 1 diagramă + acoperirea tuturor tranzițiilor valide |
| Testare exploratorie | 2 sesiuni de câte 45 de minute, cu charter și notițe | 2 rapoarte de sesiune |
| Checklist GUI | ecranele Login, Employee List, Add Employee, Leave List | 1 checklist de minimum 15 puncte |

### 3.2 Exemplu: ciclul de viață al unei cereri de concediu

În OrangeHRM, o cerere de concediu trece prin mai multe stări. Pentru proiect, folosim modelul simplificat de mai jos, care corespunde și coloanei `leave_requests.status` din baza qualiadept_hr.

![Fig. 3 — Diagrama de tranziții de stare pentru o cerere de concediu](/images/sessions/masterclass-qa-manual/qa_final/fig03_leave_states.png)
<span class="image-caption">**Fig. 3** — Diagrama de tranziții de stare pentru o cerere de concediu:</span>

- **PENDING (în așteptare):** starea inițială, după ce angajatul trimite cererea.
- **APPROVED / REJECTED:** stări finale, după decizia supervizorului sau a administratorului.
- **CANCELLED:** cererea este anulată de angajat (din PENDING) sau de administrator (din APPROVED, înainte de data de început).
- **Tranzițiile valide:** 5 (trimitere, aprobare, respingere, anulare din PENDING, anulare din APPROVED). Fiecare trebuie acoperită de cel puțin un caz de test.
- **Tranzițiile invalide de testat:** de exemplu aprobarea unei cereri deja respinse sau anularea unei cereri deja finalizate. Aplicația trebuie să le blocheze.

### 3.3 Exemplu: tabelul de decizie pentru aprobarea unei cereri

Cerința A-07 (Anexa A) spune: *„O cerere de concediu de odihnă poate fi aprobată doar de supervizorul angajatului sau de un administrator, doar dacă soldul disponibil acoperă numărul de zile cerute și doar dacă nu se suprapune cu o altă cerere aprobată a aceluiași angajat.”*

| Condiție / Acțiune | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Aprobatorul este supervizor sau admin | N | D | D | D | D |
| Soldul acoperă zilele cerute | – | N | D | D | N |
| Se suprapune cu o cerere aprobată | – | – | D | N | D |
| Rezultat | aprobare interzisă | eroare „sold insuficient” | eroare „suprapunere” | cerere aprobată | eroare „sold insuficient” |

Observă regula R5: când soldul este insuficient **și** există suprapunere, ce mesaj se afișează? Cerința nu spune. Este exact tipul de întrebare pe care un tester o ridică în review (Sesiunea 3) **înainte** de execuție. Notează-o în plan ca întrebare deschisă și cere clarificare „Product Owner”-ului.

### 3.4 Șablonul unui caz de test

| Câmp | Exemplu |
|---|---|
| ID | TC-LV-012 |
| Titlu | Cererea de concediu de 1 zi (limita inferioară) este acceptată |
| Cerință / risc | A-05 / R1 |
| Tehnică | BVA (2 valori) |
| Prioritate | P1 |
| Precondiții | Utilizator ESS autentificat; sold de concediu de odihnă ≥ 1 zi |
| Date de test | Leave Type: Annual; From: 2026-03-02 (luni); To: 2026-03-02 |
| Pași | 1. Leave → Apply. 2. Completează datele. 3. Apasă Apply. |
| Rezultat așteptat | Cererea apare în My Leave cu statusul „Pending Approval” și durata de 1 zi; soldul disponibil scade cu 1. |
| Verificare în date | `SELECT status, days FROM leave_requests WHERE emp_id = ? ORDER BY created_at DESC LIMIT 1;` → PENDING, 1 |

### 3.5 Matricea de trasabilitate

Matricea leagă fiecare cerință de cazurile de test care o acoperă și de defectele găsite. Ea răspunde, la final, la întrebarea managerului: *„Ce cerințe am testat și cu ce rezultat?”*

![Fig. 4 — Matricea de trasabilitate cerințe → teste → defecte](/images/sessions/masterclass-qa-manual/qa_final/fig04_traceability.png)
<span class="image-caption">**Fig. 4** — Matricea de trasabilitate cerințe → teste → defecte:</span>

- **Rândurile:** cerințele din Anexa A (A-01 … A-12) și riscurile din plan.
- **Coloanele:** cazurile de test, grupate pe module.
- **Celulele:** marchează ce caz acoperă ce cerință; culoarea arată rezultatul (trecut, eșuat, blocat).
- **Coloana de defecte:** legătura către tichetele Jira. O cerință fără niciun caz de test este o **gaură de acoperire** și trebuie justificată în raport.

::: warning 🕵️ Ochiul de Tester: testarea exploratorie cu charter
O sesiune exploratorie nu înseamnă „dau click la întâmplare”. Ea are un **charter** (misiune), o durată fixă și notițe. Exemplu: *„Explorează formularul Add Employee cu date-limită și caractere neobișnuite (diacritice, emoji, apostrof, nume foarte lungi), ca să descoperi probleme de validare și de afișare. Durată: 45 de minute.”* În notițe treci ce ai încercat, ce ai observat, întrebările apărute și bug-urile găsite. Cele mai interesante bug-uri ale proiectelor finale vin, de obicei, din aceste sesiuni.
:::

::: info 🧪 Exercițiu de reflexie
Pentru cerința „numele angajatului are între 1 și 30 de caractere”, scrie partițiile (EP) și valorile-limită (BVA cu două valori). Câte cazuri de test obții? Ce alte valori ai adăuga din experiență (error guessing), de exemplu un nume format doar din spații?
:::

---


<InteractiveChallenge id="qa-fp-1" />

## Capitolul 4: Etapa 3 – Execuția și raportarea defectelor în Jira 🐞

::: info 🧠 Perspectivă
În Sesiunea 4 ai construit un laborator Jira și ai scris primul bug. Acum Jira devine centrul proiectului tău: fiecare defect, fiecare întrebare deschisă și fiecare decizie trebuie să lase o urmă acolo. Un evaluator care deschide proiectul tău Jira trebuie să înțeleagă, fără să te întrebe nimic, ce ai testat, ce ai găsit și ce a rămas deschis.
:::

### 4.1 Configurarea proiectului Jira

- **Proiect:** tip Scrum sau Kanban, cheia `QAF` (QualiAdept Final).
- **Tipuri de tichete:** Epic (câte unul pe modul: Login, PIM, Leave, API, Data), Story (cerințele din Anexa A), Bug, Task (activități de test).
- **Câmpuri obligatorii pentru Bug:** Summary, Environment, Steps to Reproduce, Expected Result, Actual Result, Severity, Priority, Attachments, Linked Story.
- **Etichete (labels):** `ui`, `api`, `data`, `gui`, `exploratory`, ca să poți filtra la raportare.
- **Dashboard:** un widget cu defectele pe severitate, unul cu defectele pe modul și unul cu tichetele create în ultima săptămână (JQL din Sesiunea 4).

![Fig. 5 — Ciclul de viață al unui defect în proiectul Jira](/images/sessions/masterclass-qa-manual/qa_final/fig05_bug_lifecycle.png)
<span class="image-caption">**Fig. 5** — Ciclul de viață al unui defect în proiectul Jira:</span>

- **New → Open:** defectul este raportat și acceptat pentru analiză.
- **Open → In Progress → Resolved:** dezvoltatorul îl repară. În proiectul nostru, rolul de dezvoltator este simulat: marchezi „Won't Fix” sau „Known Issue” pentru aplicațiile demo pe care nu le poți repara.
- **Resolved → Verified / Reopened:** testerul face testarea de confirmare și, dacă reparația nu este bună, redeschide defectul.
- **Stări alternative:** Rejected (nu este defect), Duplicate, Deferred (amânat pentru alt release).

### 4.2 Severitate vs. prioritate

**Severitatea** descrie impactul tehnic asupra sistemului. **Prioritatea** descrie cât de repede trebuie reparat defectul, din punctul de vedere al business-ului. Cele două nu coincid întotdeauna.

![Fig. 6 — Severitate vs. prioritate, cu exemple din proiect](/images/sessions/masterclass-qa-manual/qa_final/fig06_severity_priority.png)
<span class="image-caption">**Fig. 6** — Severitate vs. prioritate, cu exemple din proiect:</span>

- **Severitate mare, prioritate mare:** API-ul permite crearea unei comenzi fără token. Se repară imediat.
- **Severitate mare, prioritate mică:** aplicația se blochează când exporți un raport cu peste 10.000 de rânduri, o funcție folosită o dată pe an. Se planifică.
- **Severitate mică, prioritate mare:** numele companiei este scris greșit pe pagina de login. Nu afectează funcționarea, dar afectează imaginea, deci se repară repede.
- **Severitate mică, prioritate mică:** o etichetă nealiniată cu 2 pixeli pe un ecran rar folosit.

### 4.3 Șablonul unui bug report

| Câmp | Exemplu |
|---|---|
| Summary | [Leave] Durata cererii include sărbătoarea legală 1 ianuarie |
| Environment | OrangeHRM demo, Chrome 131, Windows 11, 2026-01-12 |
| Linked Story / Risk | A-05 / R1 |
| Preconditions | Utilizator Admin autentificat; calendarul de sărbători conține 01.01.2026 |
| Steps to Reproduce | 1. Leave → Assign Leave. 2. Angajat: un angajat de test; tip: Annual. 3. From 2025-12-29, To 2026-01-02. 4. Observă câmpul Duration. |
| Expected Result | Durata = 3 zile (29, 30, 31 decembrie; 1 și 2 ianuarie sunt zile libere) |
| Actual Result | Durata = 4 zile |
| Severity / Priority | Major / P2 |
| Attachments | captură de ecran a formularului; interogarea SQL de verificare pe qualiadept_hr |
| Notes | Comportamentul trebuie confirmat cu configurația de sărbători a mediului demo |

> 💡 **Știai că?** Exemplul de mai sus este construit intenționat pe același caz pe care l-ai găsit în Sesiunea 14 în datele de laborator (cererea 12 a Anei Marin). În proiectele reale, o anomalie găsită în date duce foarte des la un bug de interfață, și invers. Testerul care leagă cele două straturi oferă dezvoltatorului jumătate din diagnostic.

### 4.4 Cerințele minime pentru raportare

- Cel puțin **8 tichete de tip Bug** (sau observații documentate, dacă aplicația demo funcționează corect într-un anumit punct), dintre care cel puțin 2 din testarea exploratorie și cel puțin 2 din API.
- Fiecare bug are **dovezi**: captură de ecran sau înregistrare video pentru UI, request și răspuns pentru API, interogare și rezultat pentru date.
- Fiecare bug este **legat** de o cerință sau de un risc.
- Un **raport de execuție** (export sau captură din Zephyr Scale, TestRail sau un tabel), cu statusul fiecărui caz de test: Passed, Failed, Blocked, Not Run.

::: warning 🕵️ Ochiul de Tester: bug, observație sau întrebare?
Nu orice comportament neașteptat este un bug. Dacă aplicația face ceva diferit de ce te așteptai, dar cerința nu spune nimic despre acel caz, ai o **întrebare** (sau un defect de cerință), nu un defect de cod. Dacă aplicația demo publică are o limitare cunoscută (de exemplu, datele se resetează noaptea), ai o **observație de mediu**. Clasificarea corectă arată maturitate: un raport cu 8 bug-uri reale și 3 întrebări bine formulate valorează mai mult decât unul cu 20 de „bug-uri” dintre care jumătate sunt neînțelegeri.
:::

::: info 🧪 Exercițiu de reflexie
Ia primul bug pe care l-ai găsit în proiect și citește-l ca și cum ai fi dezvoltatorul care îl primește luni dimineața, fără context. Poți să-l reproduci doar din ce scrie? Ce informație ți-ar lipsi?
:::

---

## Capitolul 5: Etapa 4 – Teste API automate cu Postman și Newman 🔌

::: info 🧠 Perspectivă
În Sesiunile 8, 9 și 10 ai construit pas cu pas o colecție pentru Simple Books API: request-uri manuale, apoi teste `pm.test`, variabile și înlănțuire, apoi rulare din terminal cu Newman și integrare în CI. În proiect, colecția devine un livrabil de sine stătător: trebuie să ruleze curat, de la zero, pe calculatorul evaluatorului.
:::

### 5.1 Structura obligatorie a colecției

Colecția `QAF-Simple-Books` trebuie organizată pe foldere, în ordinea de execuție:

| Folder | Request-uri | Ce verifici (minimum) |
|---|---|---|
| 01 Health | `GET /status` | 200, `status` = „OK”, timp de răspuns sub un prag rezonabil |
| 02 Books | `GET /books`, `GET /books?type=fiction`, `GET /books?limit=…`, `GET /books/:bookId` | 200, structura JSON, filtrarea după tip, limitele parametrului `limit` (1 și 20 valide; 0 și 21 invalide), 404 pentru o carte inexistentă |
| 03 Auth | `POST /api-clients` | 201 și token; 409 pentru un email deja înregistrat; 400 pentru date lipsă |
| 04 Orders – CRUD | `POST /orders`, `GET /orders`, `GET /orders/:orderId`, `PATCH /orders/:orderId`, `DELETE /orders/:orderId` | 201 la creare, ID salvat în variabilă; 200 la citire; 204 la modificare și ștergere; 404 după ștergere |
| 05 Negative | request-uri fără token, cu token invalid, cu `bookId` inexistent, cu body invalid | 401, 400 sau 404, după caz; mesajul de eroare are sens |

Cerințe tehnice:

- **Cel puțin 25 de teste** (`pm.test`) în total, inclusiv verificări de schemă sau de structură pe răspunsurile principale.
- **Fără valori fixe în request-uri:** URL-ul de bază, tokenul și ID-urile vin din variabile de mediu sau de colecție.
- **Date unice la fiecare rulare:** emailul clientului API se generează dinamic (de exemplu cu `{{$randomEmail}}` sau cu un timestamp), ca să nu primești 409 la a doua rulare.
- **Curățenie:** comenzile create sunt șterse la finalul colecției.

```javascript
// Tests – POST /orders
pm.test("201 Created", () => pm.response.to.have.status(201));

const body = pm.response.json();
pm.test("Răspunsul conține created = true și un orderId", () => {
    pm.expect(body.created).to.eql(true);
    pm.expect(body.orderId).to.be.a("string").and.not.empty;
});

// salvăm ID-ul pentru request-urile următoare (GET, PATCH, DELETE)
pm.collectionVariables.set("orderId", body.orderId);
```

```javascript
// Pre-request Script – POST /api-clients: email unic la fiecare rulare
const stamp = Date.now();
pm.collectionVariables.set("clientEmail", `qaf.${stamp}@example.com`);
```

### 5.2 Rularea cu Newman și raportul HTML

Exportă colecția și mediul în folderul `api/` al depozitului tău și rulează:

```bash
npm install -g newman newman-reporter-htmlextra

newman run api/QAF-Simple-Books.postman_collection.json \
  -e api/QAF-test.postman_environment.json \
  -r cli,htmlextra \
  --reporter-htmlextra-export reports/qaf-api-report.html
```

Raportul HTML generat se predă împreună cu proiectul. Rulează colecția de **trei ori consecutiv** și notează rata de trecere la fiecare rulare: dacă un test trece doar uneori, ai un test instabil (*flaky*), care trebuie investigat și explicat în raport.

### 5.3 Integrarea în CI (opțional, cu punctaj bonus)

Un workflow GitHub Actions minim, care rulează colecția la fiecare `push` și păstrează raportul ca artefact:

```yaml
name: QAF API tests
on: [push, workflow_dispatch]
jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install -g newman newman-reporter-htmlextra
      - run: >
          newman run api/QAF-Simple-Books.postman_collection.json
          -e api/QAF-test.postman_environment.json
          -r cli,htmlextra --reporter-htmlextra-export reports/qaf-api-report.html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: qaf-api-report
          path: reports/
```

![Fig. 7 — Fluxul colecției API și al pipeline-ului CI](/images/sessions/masterclass-qa-manual/qa_final/fig07_api_pipeline.png)
<span class="image-caption">**Fig. 7** — Fluxul colecției API și al pipeline-ului CI:</span>

- **Sus:** ordinea folderelor din colecție. Health → Books → Auth → Orders CRUD → Negative, cu variabilele (`accessToken`, `orderId`) transmise de la un request la altul.
- **Jos:** pipeline-ul CI. Un `push` în depozit pornește workflow-ul, Newman rulează colecția, iar raportul HTML este salvat ca artefact, chiar dacă unele teste eșuează (`if: always()`).
- **Semnificația pentru proiect:** evaluatorul vede, fără să instaleze nimic, ultima rulare și rezultatul ei.

::: warning 🕵️ Ochiul de Tester: tokenul în depozitul public
Cea mai frecventă greșeală din proiectele finale este un token de acces salvat în fișierul de mediu exportat și urcat într-un depozit **public**. Chiar dacă tokenul pentru Simple Books API nu protejează date reale, obiceiul este periculos: în proiectele reale, un token scăpat pe GitHub poate fi folosit de oricine în câteva minute. Înainte de export, golește valorile secrete (`accessToken`) din mediu și lasă colecția să le genereze la rulare. În CI, secretele reale se păstrează în *GitHub Secrets*, nu în cod.
:::

::: info 🧪 Exercițiu de reflexie
Rulează colecția de două ori la rând, fără nicio modificare. Trec toate testele și a doua oară? Dacă nu, care este cauza (date fixe, ordinea request-urilor, starea serverului)? Cum ai face colecția **idempotentă**, adică să producă același rezultat la fiecare rulare?
:::

---

## Capitolul 6: Etapa 5 – Verificări SQL pe stratul de date 🗄️

::: info 🧠 Perspectivă
În Sesiunea 14 ai construit o bibliotecă de verificări QA: duplicate, orfani, reguli de business, reconciliere. În proiect, o folosești pe datele de laborator ca să demonstrezi că știi să cobori de la un scenariu din UI până la rândurile din tabel. Evaluatorul nu caută interogări complicate, ci **legătura corectă** dintre scenariu, interogare și concluzie.
:::

### 6.1 Cum legi un scenariu UI de o verificare SQL

Pentru fiecare scenariu important din UI scrii o pereche: **efectul simulat** (ce ar fi făcut aplicația în baza de date, scris ca `INSERT` sau `UPDATE` într-o tranzacție) și **verificarea** (interogarea care dovedește că efectul este corect și complet). La final faci `ROLLBACK`, ca datele de laborator să rămână curate pentru verificarea următoare (Sesiunea 13).

![Fig. 8 — Trasarea unui scenariu: UI → API → DB](/images/sessions/masterclass-qa-manual/qa_final/fig08_trace.png)
<span class="image-caption">**Fig. 8** — Trasarea unui scenariu: UI → API → DB:</span>

- **Pasul 1 (UI):** acțiunea utilizatorului, de exemplu aprobarea cererii de concediu 5 de către Elena Ionescu.
- **Pasul 2 (API / back-end):** request-ul care ar trebui trimis, de exemplu un `PATCH` cu noul status.
- **Pasul 3 (DB):** efectul așteptat în `leave_requests`: `status = 'APPROVED'`, `approved_by = 2`.
- **Pasul 4 (verificare):** interogarea care confirmă efectul **și** lipsa efectelor secundare (niciun alt rând modificat, nicio cerere suprapusă aprobată).

```sql
START TRANSACTION;

-- efectul simulat: supervizorul Elena Ionescu (emp_id 2) aprobă cererea 5 a lui George Tudor
UPDATE leave_requests
SET status = 'APPROVED', approved_by = 2
WHERE leave_id = 5 AND status = 'PENDING';

-- verificarea 1: rândul a fost modificat corect
SELECT leave_id, emp_id, status, approved_by
FROM leave_requests
WHERE leave_id = 5;                               -- APPROVED, 2

-- verificarea 2: aprobatorul este chiar managerul angajatului
SELECT l.leave_id, e.manager_id, l.approved_by,
       (e.manager_id = l.approved_by) AS aprobator_corect
FROM leave_requests l
JOIN employees e ON e.emp_id = l.emp_id
WHERE l.leave_id = 5;                             -- aprobator_corect = 1

-- verificarea 3: nicio altă cerere a aceluiași angajat nu s-a schimbat
SELECT COUNT(*) AS cereri_aprobate_george
FROM leave_requests
WHERE emp_id = 9 AND status = 'APPROVED';         -- 1 (doar cererea 5)

ROLLBACK;                                         -- datele de laborator rămân neschimbate
```

### 6.2 Cele 10 verificări obligatorii

Fișierul `05_sql/qaf_data_checks.sql` trebuie să conțină cel puțin următoarele verificări, fiecare cu un comentariu care explică regula, rezultatul așteptat și rezultatul obținut pe qualiadept_hr:

| # | Verificare | Regula testată | Rezultat de referință pe qualiadept_hr |
|---|---|---|---|
| 1 | Numărul de rânduri pe tabel | mediul de test este cel așteptat | 5 / 15 / 14 / 4 / 17 / 12 |
| 2 | Angajat nou: inserare + unicitate | un email apare o singură dată | după `INSERT`: 1 apariție; al doilea `INSERT` cu același email este respins (eroarea 1062) |
| 3 | Aprobarea unei cereri (scenariul de mai sus) | status, aprobator, fără efecte secundare | APPROVED, aprobator = manager |
| 4 | Angajați fără departament | integritate de business | Radu Stan |
| 5 | Relația 1:1 incompletă | fiecare angajat are detalii | Simona Pavel |
| 6 | Alocare totală > 100% | regulă pe mai multe rânduri | Cristian Stoica, 120% |
| 7 | Status vs. aprobator | cererile aprobate sau respinse au aprobator | 0 rânduri |
| 8 | Zile vs. interval | zilele nu depășesc intervalul calendaristic | 0 rânduri; cererea 12 marcată ca întrebare de business |
| 9 | Reconciliere cu dashboard-ul | „Cereri în așteptare” = numărul din DB | 3 |
| 10 | Proiecte încheiate cu membri activi | regulă lipsă sau defect de date | Mobile Banking QA, E-commerce Checkout |

### 6.3 Raportul de calitate a datelor

Ca ultim pas, combină verificările care întorc probleme într-un singur raport, cu `UNION ALL`. Un astfel de raport poate fi rulat zilnic pe un mediu de test și poate fi pus chiar într-un pipeline CI.

```sql
SELECT 'angajat_fara_departament' AS verificare, 'employees' AS entitate, e.emp_id AS id,
       CONCAT(e.first_name, ' ', e.last_name) AS detalii
FROM employees e
WHERE e.dept_id IS NULL
UNION ALL
SELECT 'departament_gol', 'departments', d.dept_id, d.name
FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id)
UNION ALL
SELECT 'detalii_lipsa', 'employees', e.emp_id, CONCAT(e.first_name, ' ', e.last_name)
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employee_details ed WHERE ed.emp_id = e.emp_id)
UNION ALL
SELECT 'alocare_peste_100', 'employees', ep.emp_id, CONCAT(SUM(ep.allocation_pct), '%')
FROM employee_projects ep
GROUP BY ep.emp_id
HAVING SUM(ep.allocation_pct) > 100
UNION ALL
SELECT 'proiect_incheiat_cu_membri', 'projects', p.project_id, p.name
FROM projects p
WHERE p.end_date < '2026-01-01'
  AND EXISTS (SELECT 1 FROM employee_projects ep WHERE ep.project_id = p.project_id)
ORDER BY verificare, id;
-- rezultat de referință: 6 rânduri (Radu Stan, Research, Simona Pavel,
-- Cristian Stoica 120%, Mobile Banking QA, E-commerce Checkout)
```

::: warning 🕵️ Ochiul de Tester: concluzia, nu doar interogarea
O interogare fără concluzie este doar un exercițiu de sintaxă. Pentru fiecare rând din raportul de calitate, scrie în livrabil **ce înseamnă** pentru business și **ce recomanzi**: „Radu Stan nu are departament: dacă este un angajat nou, aplicația ar trebui să ceară departamentul la salvare (cerință lipsă); dacă este o eroare de migrare, datele trebuie corectate înainte de lansare.” Aceasta este diferența dintre un tester care rulează SQL și un tester care îl **folosește**.
:::

::: info 🧪 Exercițiu de reflexie
Alege o regulă de business din Anexa A care **nu** poate fi verificată doar din interfață (de exemplu, că o cerere ștearsă nu lasă rânduri orfane). Scrie interogarea care o verifică. Ce efect secundar al unei acțiuni din UI ai descoperi doar așa?
:::

---

## Capitolul 7: Etapa 6 – Raportul final de testare și prezentarea 🎤

::: info 🧠 Perspectivă
În Sesiunea 2 am spus că planul de testare se termină cu criterii de ieșire. Raportul final este răspunsul la acele criterii: ce ai promis, ce ai făcut, ce ai găsit și ce recomanzi. Este documentul pe care managerul îl citește cu adevărat, uneori doar prima pagină. De aceea, prima pagină trebuie să conțină concluzia.
:::

### 7.1 Structura raportului final (Test Summary Report)

| # | Secțiune | Conținut |
|---|---|---|
| 1 | Rezumat executiv | 5–7 rânduri: ce s-a testat, rezultatul global, recomandarea (Go / No-Go / Go cu condiții) |
| 2 | Domeniul acoperit | ce module și cerințe au fost testate; ce a rămas netestat și de ce |
| 3 | Metrici de execuție | cazuri planificate / executate / trecute / eșuate / blocate; teste API trecute pe fiecare rulare |
| 4 | Defecte | număr pe severitate și pe modul; top 5 defecte, cu impact și stare |
| 5 | Criterii de ieșire | fiecare criteriu din plan: îndeplinit sau nu, cu dovada |
| 6 | Riscuri reziduale | riscurile din plan care rămân deschise și măsurile propuse |
| 7 | Calitatea datelor | rezultatul raportului SQL și interpretarea lui |
| 8 | Lecții învățate | ce ai face altfel; ce a funcționat bine |

| Metrică (exemplu) | Valoare |
|---|---|
| Cazuri de test UI planificate / executate | 34 / 32 |
| Trecute / eșuate / blocate | 25 / 7 / 2 |
| Teste API (pm.test) trecute, pe trei rulări | 27/28 · 27/28 · 28/28 |
| Defecte raportate (Critical / Major / Minor / Trivial) | 0 / 3 / 5 / 2 |
| Cerințe acoperite de cel puțin un test | 12 / 12 |
| Recomandare | Go cu condiții: repararea celor 3 defecte Major înainte de lansare |

### 7.2 Prezentarea (10 minute)

1. **Minutul 1–2:** contextul și concluzia. Începi cu recomandarea, nu cu povestea.
2. **Minutul 3–5:** cele mai importante 2–3 defecte, demonstrate live sau cu înregistrare, și impactul lor.
3. **Minutul 6–7:** rularea colecției Newman (live sau în CI) și raportul HTML.
4. **Minutul 8:** raportul de calitate a datelor și ce înseamnă el.
5. **Minutul 9–10:** riscurile reziduale, lecțiile învățate, întrebări.

::: tip 💡 Analogia QualiAdept: „Medicul care îți dă rezultatele analizelor”
Un medic bun nu îți înmânează un teanc de foi cu cifre. Îți spune întâi concluzia („sunteți sănătos, dar trebuie să urmăriți colesterolul”), apoi îți arată cele două-trei valori care contează și îți spune ce ai de făcut. Restul analizelor sunt anexă, pentru cine vrea detalii. Raportul tău final funcționează la fel: concluzia și recomandarea pe prima pagină, dovezile în anexe.
:::

::: info 🧪 Exercițiu de reflexie
Scrie rezumatul executiv al raportului tău în cel mult 7 rânduri. Dă-l unei persoane care nu este din IT. Înțelege dacă aplicația este gata de lansare și de ce?
:::

---


<InteractiveChallenge id="qa-fp-2" />

## Capitolul 8: Grila de evaluare, calendarul și lista de predare ✅

::: info 🧠 Perspectivă
În Sesiunea 15 am spus că examenul ISTQB se abordează ca un proiect de testare, cu criterii de ieșire clare. Proiectul Final are și el criterii de ieșire: grila de mai jos. O primești de la început, ca să știi exact după ce vei fi evaluat. Este, de fapt, specificația livrabilului tău.
:::

### 8.1 Grila de evaluare (100 de puncte + 5 bonus)

| Livrabil | Puncte | Ce urmărește evaluatorul |
|---|---|---|
| Planul de testare | 15 | toate cele 12 secțiuni; riscuri relevante, cu nivel și măsuri; criterii de ieșire măsurabile |
| Designul testelor | 20 | minimum 30 de cazuri; toate tehnicile obligatorii, aplicate corect; trasabilitate completă; 2 sesiuni exploratorii documentate |
| Execuție și Jira | 20 | minimum 8 bug-uri reproductibile, cu dovezi; severitate și prioritate justificate; proiect Jira ordonat, cu dashboard |
| Colecția Postman și Newman | 20 | structură pe foldere; minimum 25 de teste; variabile, înlănțuire, date dinamice; raport htmlextra; trei rulări documentate |
| Verificări SQL | 10 | cele 10 verificări, cu rezultat și concluzie; raportul de calitate a datelor |
| Raport final și prezentare | 15 | concluzie clară pe prima pagină; metrici corecte; criteriile de ieșire evaluate; prezentare în timp |
| **Bonus:** pipeline CI funcțional | +5 | workflow care rulează colecția la `push` și păstrează raportul ca artefact |

**Praguri:** promovat de la 60 de puncte, cu distincție de la 85 de puncte.

![Fig. 9 — Ponderea livrabilelor în nota finală](/images/sessions/masterclass-qa-manual/qa_final/fig09_rubric.png)
<span class="image-caption">**Fig. 9** — Ponderea livrabilelor în nota finală:</span>

- **Designul, execuția și API-ul (60 de puncte):** inima proiectului, adică activitățile practice de testare.
- **Planul și raportul (30 de puncte):** gândirea de ansamblu: ce testezi, de ce și ce concluzie tragi.
- **SQL (10 puncte):** dovada că poți verifica stratul de date.
- **Bonusul CI (+5):** pentru cei care vor să arate și competențe de automatizare a rulării.

### 8.2 Calendarul de trei săptămâni

![Fig. 10 — Calendarul proiectului și punctele de control](/images/sessions/masterclass-qa-manual/qa_final/fig10_timeline.png)
<span class="image-caption">**Fig. 10** — Calendarul proiectului și punctele de control:</span>

- **Săptămâna 1:** planul de testare, analiza riscurilor și designul testelor. **Punctul de control 1** (sfârșitul săptămânii): planul și primele 15 cazuri de test, trimise pentru feedback.
- **Săptămâna 2:** execuția testelor UI, sesiunile exploratorii, raportarea bug-urilor în Jira și construirea colecției Postman. **Punctul de control 2:** proiectul Jira și colecția într-o primă versiune.
- **Săptămâna 3:** verificările SQL, rulările Newman (și CI, opțional), raportul final și prezentarea. **Predarea finală** la sfârșitul săptămânii.

![Foto 2 — Un panou Kanban simplu, cu coloanele To Do, In Progress și Done. Proiectul tău din Jira urmează aceeași logică, în format digital.](/images/sessions/masterclass-qa-manual/photos/qa_final_kanban.jpg)
<span class="image-caption">**Foto 2** — Un panou Kanban simplu, cu coloanele To Do, In Progress și Done. Proiectul tău din Jira urmează aceeași logică, în format digital. Sursa: Jeff.lasovski, Wikimedia Commons, licență CC BY-SA 3.0</span>

### 8.3 Structura depozitului de predare

```
qaf-<nume-prenume>/
├── README.md                     ← cum se rulează totul, link Jira, rezumat
├── 01_plan/Test_Plan.pdf
├── 02_design/
│   ├── test_cases.xlsx           ← sau export Zephyr / TestRail
│   ├── traceability_matrix.xlsx
│   ├── leave_state_diagram.png
│   └── exploratory_sessions.md
├── 03_execution/
│   ├── execution_report.pdf
│   └── evidence/                 ← capturi de ecran, înregistrări
├── 04_api/
│   ├── QAF-Simple-Books.postman_collection.json
│   ├── QAF-test.postman_environment.json   ← fără tokenuri salvate!
│   └── reports/qaf-api-report.html
├── 05_sql/
│   ├── qaf_data_checks.sql
│   └── results.md
├── 06_report/
│   ├── Test_Summary_Report.pdf
│   └── slides.pdf
└── .github/workflows/api-tests.yml       ← bonus
```

### 8.4 Lista de verificare înainte de predare

| Verificare | Bifat |
|---|---|
| README-ul explică, pas cu pas, cum rulează evaluatorul colecția și interogările | ☐ |
| Planul conține criterii de ieșire măsurabile, iar raportul le evaluează pe fiecare | ☐ |
| Fiecare caz de test are ID, cerință, tehnică, pași și rezultat așteptat | ☐ |
| Fiecare bug are pași reproductibili, rezultat așteptat și actual, dovezi și severitate justificată | ☐ |
| Colecția rulează de la zero, de trei ori la rând, fără modificări manuale | ☐ |
| Fișierul de mediu exportat nu conține tokenuri sau parole | ☐ |
| Interogările SQL rulează pe o bază curată creată cu `SAMPLE_DB.sql` | ☐ |
| Nu există date personale reale nicăieri în proiect | ☐ |
| Prezentarea se încadrează în 10 minute (cronometrată) | ☐ |

### 8.5 Întrebări frecvente

- **Aplicația demo nu funcționează exact ca în cerințele din Anexa A. Ce fac?** Exact ce ar face un tester într-un proiect real: documentezi diferența. Unele cerințe din Anexa A sunt formulate de QualiAdept pentru proiect și pot diferi de comportamentul aplicației demo. Diferența este fie un defect, fie o întrebare către Product Owner. Ambele sunt valoroase, dacă sunt bine argumentate.
- **Datele mele au dispărut din OrangeHRM demo.** Mediul se resetează periodic. Ia dovezi imediat după fiecare test și construiește-ți datele de test astfel încât să le poți recrea rapid.
- **Simple Books API răspunde cu 429 sau este lent.** Este un mediu public, partajat. Reia rularea mai târziu și documentează observația; nu crește numărul de request-uri ca să „forțezi” rezultatul.
- **Trebuie să găsesc neapărat 8 bug-uri reale?** Trebuie să documentezi cel puțin 8 constatări: bug-uri, defecte de cerință sau observații. Calitatea și argumentarea contează mai mult decât numărul.

---

## Anexa A: Cerințele de business (baza de testare)

Cerințele de mai jos sunt baza de testare a proiectului. Unele descriu comportamentul aplicației demo, altele sunt **reguli de business stabilite de QualiAdept pentru proiect**. Ele pot diferi de comportamentul real al aplicației, iar diferențele trebuie raportate.

| ID | Modul | Cerință |
|---|---|---|
| A-01 | Login | Un utilizator cu credențiale valide ajunge pe Dashboard; credențialele invalide afișează „Invalid credentials”, fără să indice care câmp este greșit. |
| A-02 | Login | Câmpurile Username și Password sunt obligatorii; un câmp gol afișează mesajul „Required” sub câmp. |
| A-03 | PIM | La adăugarea unui angajat, First Name și Last Name sunt obligatorii și au cel mult 30 de caractere fiecare. |
| A-04 | PIM | Employee Id este unic; sistemul propune automat un ID, iar un ID deja existent este respins cu un mesaj de eroare. |
| A-05 | Leave | Durata unei cereri se calculează în zile lucrătoare, excluzând weekendurile și sărbătorile configurate. |
| A-06 | Leave | (Regulă de proiect) O cerere de concediu de odihnă are între 1 și 30 de zile lucrătoare. |
| A-07 | Leave | O cerere poate fi aprobată doar de supervizorul angajatului sau de un administrator, doar dacă soldul acoperă zilele cerute și doar dacă nu se suprapune cu o cerere aprobată. |
| A-08 | Leave | Stările unei cereri sunt: Pending, Approved, Rejected, Cancelled; tranzițiile permise sunt cele din Fig. 3. |
| A-09 | PIM | Căutarea angajaților după nume funcționează și pentru nume parțiale, fără să țină cont de majuscule. |
| A-10 | API | Operațiile pe comenzi (`/orders`) necesită un token Bearer valid; fără token, răspunsul este 401. |
| A-11 | API | Parametrul `limit` de la `GET /books` acceptă valori între 1 și 20; `type` acceptă `fiction` sau `non-fiction`. |
| A-12 | API | O comandă poate fi creată, citită, modificată (numele clientului) și ștearsă; după ștergere, citirea ei întoarce 404. |

---

## Capitolul Bonus: Lansări care au eșuat la testul realității 🕰️

::: info 🧠 Perspectivă
Proiectul Final simulează ultimul pas înainte de lansare: decizia Go / No-Go. Cele trei povești de mai jos arată ce se întâmplă când această decizie este luată fără dovezi suficiente: un sistem de salarizare lansat prea devreme, un upgrade de infrastructură netestat cum trebuia și o zi de vânzări record pentru care capacitatea nu a fost validată.
:::

### B.1 Queensland Health: sistemul de salarizare care nu a plătit corect (2010)

În martie 2010, departamentul de sănătate al statului australian Queensland a lansat un nou sistem de salarizare pentru aproximativ 78.000 de angajați, implementat de IBM pe baza unor produse SAP. În săptămânile următoare, zeci de mii de angajați au fost plătiți greșit: unii mai puțin, alții deloc, alții prea mult. Regulile de salarizare erau extrem de complexe (zeci de mii de combinații de ture, sporuri și contracte), iar sistemul a fost lansat deși testarea nu demonstrase că le tratează corect.

O comisie de anchetă guvernamentală din 2013 a descris proiectul drept una dintre cele mai mari eșecuri ale administrației publice din Australia. Costul total al sistemului și al remedierii a fost estimat la peste un miliard de dolari australieni, iar guvernul statului a interzis temporar companiei IBM să participe la noi contracte publice. IBM a contestat o parte din concluzii.

**Lecția pentru Proiectul Final:** criteriile de ieșire există pentru a fi respectate. Dacă testele nu au demonstrat că regulile complexe (în cazul tău, calculul zilelor de concediu sau regulile de aprobare) funcționează, recomandarea corectă este „No-Go” sau „Go cu condiții clare”, chiar dacă termenul-limită apasă.

### B.2 RBS și NatWest: upgrade-ul care a blocat milioane de conturi (iunie 2012)

În iunie 2012, un upgrade al software-ului CA-7, care programa procesările nocturne (*batch*) ale grupului Royal Bank of Scotland, a eșuat. Încercarea de a reveni la versiunea anterioară a stricat ordinea proceselor, iar plățile și soldurile nu au mai fost actualizate. Aproximativ 6,5 milioane de clienți ai RBS, NatWest și Ulster Bank au fost afectați: salarii neîncasate, plăți blocate, solduri greșite. Pentru clienții Ulster Bank, problemele au durat săptămâni.

În 2014, autoritățile britanice de reglementare (FCA și PRA) au amendat grupul cu un total de 56 de milioane de lire sterline, iar anchetele au subliniat lipsa unor teste și a unor proceduri de revenire (*rollback*) suficient de robuste.

**Lecția pentru Proiectul Final:** testarea de mentenanță (Sesiunea 15, întrebarea 14) nu este opțională doar pentru că „nu se schimbă funcționalitatea”. Un upgrade de infrastructură are nevoie de teste de regresie și de o procedură de revenire **testată**, nu doar scrisă.

![Foto 3 — Sediul central al Royal Bank of Scotland de la Gogarburn, lângă Edinburgh. În iunie 2012, un upgrade eșuat al sistemului de procesare nocturnă a afectat milioane de clienți ai grupului.](/images/sessions/masterclass-qa-manual/photos/qa_final_rbs.jpg)
<span class="image-caption">**Foto 3** — Sediul central al Royal Bank of Scotland de la Gogarburn, lângă Edinburgh. În iunie 2012, un upgrade eșuat al sistemului de procesare nocturnă a afectat milioane de clienți ai grupului. Sursa: Graeme Yuill (geograph.org.uk), Wikimedia Commons, licență CC BY-SA 2.0</span>

### B.3 Amazon Prime Day: pagina principală căzută la start (iulie 2018)

Pe 16 iulie 2018, la începutul evenimentului anual de reduceri Prime Day, mulți utilizatori ai site-ului Amazon au văzut în loc de oferte pagini de eroare, cu celebrele imagini cu câini. Potrivit unor documente interne citate ulterior de presă, sistemele nu au reușit să își mărească automat capacitatea la timp, iar inginerii au trebuit să adauge manual servere și să dezactiveze temporar o parte din trafic. Problema a fost rezolvată în câteva ore, dar estimările din presă privind vânzările pierdute au mers până la zeci de milioane de dolari.

**Lecția pentru Proiectul Final:** există riscuri pe care nu le poți testa pe un mediu public (în proiectul nostru, testele de încărcare sunt interzise), dar pe care trebuie să le **numești** în plan și în raportul final, ca riscuri reziduale. Un tester bun nu spune doar ce a testat, ci și ce nu a putut testa și ce ar trebui făcut înainte de o zi cu trafic record.

![Foto 4 — Un centru de distribuție Amazon din Troutdale, Oregon. În spatele zilelor de vânzări record se află nu doar depozite, ci și o infrastructură IT care trebuie să-și mărească rapid capacitatea.](/images/sessions/masterclass-qa-manual/photos/qa_final_amazon.jpg)
<span class="image-caption">**Foto 4** — Un centru de distribuție Amazon din Troutdale, Oregon. În spatele zilelor de vânzări record se află nu doar depozite, ci și o infrastructură IT care trebuie să-și mărească rapid capacitatea. Sursa: Tedder, Wikimedia Commons, licență CC BY-SA 4.0</span>

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei povești, formulează criteriul de ieșire care, dacă ar fi fost respectat, ar fi oprit sau amânat lansarea. Apoi verifică: are planul tău de testare un criteriu asemănător?
:::

---

**Succes la Proiectul Final!** Ai acum tot ce îți trebuie ca să-l duci la capăt: mentalitatea, tehnicile, instrumentele și o grilă clară de evaluare. Iar când îl termini, ai mai mult decât un proiect predat. Ai prima piesă din portofoliul tău de tester profesionist.


<InteractiveChallenge id="qa-fp-3" />
