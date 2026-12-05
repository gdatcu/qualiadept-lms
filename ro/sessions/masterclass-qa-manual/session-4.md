# Sesiunea 4: Introducere în Jira & Test Management

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

Bine ai venit în Modulul 2! În primele trei sesiuni am învățat să gândim ca un QA: am înțeles de ce testăm, cum scriem un Plan de Testare și cum găsim defecte încă din documente, prin Testarea Statică. Acum vine întrebarea pe care și-o pune orice junior în prima lui zi de muncă: „Bine, dar unde scriu toate astea?”. Într-o companie cu zeci de echipe și sute de oameni, un plan ținut într-un fișier Word pe desktopul tău este, practic, invizibil. Ai nevoie de un sistem centralizat, în care fiecare cerință, fiecare test și fiecare bug are o adresă, un responsabil și o istorie. Acest sistem, în cele mai multe companii IT din lume, se numește **Jira**.

În această sesiune vom face trecerea de la „ce testăm” la „cum ne organizăm munca”: vom învăța limbajul Agile, ierarhia tichetelor, ciclul de viață al unui bug, ne vom construi propriul laborator Jira gratuit și vom scrie, lega și executa primul nostru caz de test cu ajutorul unui instrument de Test Management (Zephyr Scale), comparându-l cu alternativa clasică, TestRail.

---

## Capitolul 1: Jira și Metodologia Agile (Limbajul Corporațiilor) 🏢

::: info 🧠 Perspectivă
În Sesiunea 2 am învățat că Planul de Testare răspunde la întrebările „ce, cum, cine și când testăm”. Agile schimbă ritmul acestor răspunsuri: în loc de un singur plan uriaș, scris o dată pe an, echipa replanifică la fiecare două săptămâni. Jira este locul în care această replanificare continuă devine vizibilă pentru toată lumea.
:::

### 1.1 Ce este Jira?

Jira este un produs dezvoltat de compania australiană **Atlassian**, lansat în 2002. Numele vine de la „Gojira”, denumirea japoneză a lui Godzilla, o glumă internă: echipa folosea înainte un alt bug tracker, Bugzilla, iar noul instrument trebuia să fie „mai mare și mai puternic”. La început, Jira era exact asta: un sistem de urmărire a bug-urilor (Bug Tracker). Astăzi este un ecosistem complet, în care echipele își planifică munca, își împart sarcinile, urmăresc progresul și raportează calitatea produsului.

Pentru un tester, Jira este trei lucruri în același timp:

- **Sursa de adevăr pentru cerințe**: aici găsești User Story-urile și Criteriile de Acceptare pe care trebuie să le verifici.
- **Locul în care raportezi defectele**: fiecare Bug Report pe care îl scrii devine un tichet urmărit până la rezolvare.
- **Oglinda muncii tale**: prin filtre, dashboard-uri și rapoarte, managementul vede cât s-a testat, ce a picat și ce riscuri au rămas.

![Foto 1 — Mike Cannon-Brookes, cofondator (alături de Scott Farquhar) al companiei australiene Atlassian, care a lansat Jira în 2002](/images/sessions/masterclass-qa-manual/photos/qa_s4_cannonbrookes.jpg)
<span class="image-caption">**Foto 1** — Mike Cannon-Brookes, cofondator (alături de Scott Farquhar) al companiei australiene Atlassian, care a lansat Jira în 2002. Sursa: Atlassian, Wikimedia Commons, CC0 (domeniu public)</span>

> 💡 **Știai că?** Jira nu este singurul instrument de acest tip. Vei întâlni în proiecte și Azure DevOps (Microsoft), YouTrack (JetBrains), Linear, GitLab Issues sau ClickUp. Conceptele din această sesiune (Epic, Story, Bug, workflow, board, sprint) sunt aproape identice peste tot, doar butoanele diferă.

### 1.2 De la Waterfall la Agile

Ca să înțelegi de ce arată Jira așa cum arată, trebuie să înțelegi cum se construia software-ul înainte. În modelul clasic, numit **Waterfall** (cascadă), proiectul curgea în etape strict secvențiale: luni întregi de analiză a cerințelor, apoi proiectare, apoi un an de programare, iar la final, câteva luni de testare. Problema era evidentă: testerul vedea produsul abia la sfârșit, când orice defect descoperit era scump de reparat, iar clientul vedea software-ul abia după un an sau doi, când nevoile lui se schimbaseră deja.

![Fig. 1 — Waterfall vs. Agile](/images/sessions/masterclass-qa-manual/qa_s4/fig01_waterfall_vs_agile.png)
<span class="image-caption">**Fig. 1** — Waterfall vs. Agile: același produs, două ritmuri complet diferite de livrare:</span>

- **Waterfall (sus)**: etapele se succed o singură dată; testarea apare abia spre final, iar valoarea ajunge la client într-o singură livrare mare, târzie.
- **Agile (jos)**: produsul se construiește în cicluri scurte (Sprint-uri); fiecare ciclu conține analiză, dezvoltare și testare și se termină cu o bucată de software funcțional.
- **Mesajul pentru QA**: în Agile, testarea nu este o fază, ci o activitate continuă, prezentă în fiecare Sprint.

În 2001, șaptesprezece practicieni ai dezvoltării software s-au întâlnit într-o stațiune de schi din Utah și au redactat **Manifestul Agile** (Agile Manifesto). Documentul are doar patru valori, dar a schimbat industria:

1. **Indivizii și interacțiunile** mai presus de procese și instrumente.
2. **Software-ul funcțional** mai presus de documentația exhaustivă.
3. **Colaborarea cu clientul** mai presus de negocierea contractelor.
4. **Receptivitatea la schimbare** mai presus de urmarea unui plan.

![Foto 2 — Ward Cunningham, unul dintre cei 17 semnatari ai Manifestului Agile (2001) și inventatorul primului wiki (WikiWikiWeb, 1995)](/images/sessions/masterclass-qa-manual/photos/qa_s4_cunningham.jpg)
<span class="image-caption">**Foto 2** — Ward Cunningham, unul dintre cei 17 semnatari ai Manifestului Agile (2001) și inventatorul primului wiki (WikiWikiWeb, 1995). Sursa: Carrigg Photography for the Wikimedia Foundation, Wikimedia Commons, licență CC BY-SA 3.0</span>

Observă formularea: lucrurile din dreapta (procese, documentație, contracte, planuri) nu sunt eliminate, ci doar puse în plan secund. Este o nuanță importantă pentru un QA: Agile nu înseamnă „fără documentație de test”, ci documentație suficientă, vie și utilă.

### 1.3 Scrum: framework-ul pe care îl vei întâlni cel mai des

Agile este o filozofie. **Scrum** este cel mai popular framework care pune această filozofie în practică. Dacă vei lucra într-o echipă de produs, sunt șanse mari să lucrezi în Scrum sau într-o variantă adaptată a lui.

![Fig. 2 — Ciclul Scrum](/images/sessions/masterclass-qa-manual/qa_s4/fig02_scrum_cycle.png)
<span class="image-caption">**Fig. 2** — Ciclul Scrum, cu rolurile, evenimentele și artefactele sale:</span>

- **Product Backlog**: lista ordonată a tot ce ar putea intra în produs, întreținută de Product Owner.
- **Sprint Planning**: echipa alege din backlog ce poate livra în Sprint și formează Sprint Backlog-ul.
- **Sprint (1–4 săptămâni, de obicei 2)**: timp în care echipa construiește și testează; zilnic are loc Daily Scrum (15 minute).
- **Sprint Review și Retrospective**: echipa arată ce a livrat (Increment) și discută cum își poate îmbunătăți modul de lucru.

Scrum definește trei responsabilități (în ghidul oficial din 2020 se numesc „accountabilities”):

| Rol | Ce face | Cum interacționează cu QA |
|---|---|---|
| **Product Owner (PO)** | Decide ce se construiește și în ce ordine; deține Product Backlog-ul. | Clarifică cerințele și Criteriile de Acceptare; decide prioritatea bug-urilor. |
| **Scrum Master (SM)** | Facilitează procesul, elimină blocajele, protejează echipa. | Te ajută când ești blocat (mediu de test căzut, acces lipsă, cerințe neclare). |
| **Developers** | Toți cei care construiesc Increment-ul: programatori, testeri, designeri, DevOps. | Testerul face parte din echipă, nu este un „departament separat”. |

![Foto 3 — Jeff Sutherland, care a creat Scrum împreună cu Ken Schwaber la începutul anilor '90 și este coautor al Ghidului Scrum](/images/sessions/masterclass-qa-manual/photos/qa_s4_sutherland.jpg)
<span class="image-caption">**Foto 3** — Jeff Sutherland, care a creat Scrum împreună cu Ken Schwaber la începutul anilor '90 și este coautor al Ghidului Scrum. Sursa: Anders Wegge Keller, Wikimedia Commons, licență CC BY-SA 3.0</span>

> 💡 **Știai că?** Ghidul Scrum nu conține cuvântul „tester”. Pentru Scrum, testerul este unul dintre „Developers”, adică un membru cu drepturi depline al echipei care construiește produsul. Este o schimbare de mentalitate față de Waterfall, unde QA era adesea o echipă separată, „la capătul benzii”.

Cele cinci evenimente Scrum, din perspectiva unui tester:

- **Sprint Planning**: estimezi efortul de testare pentru fiecare Story și semnalezi din timp cerințele imposibil de testat.
- **Daily Scrum**: spui scurt ce ai testat ieri, ce testezi azi și ce te blochează (de exemplu, un bug critic care împiedică restul testelor).
- **Backlog Refinement** (activitate continuă, nu eveniment oficial): ajuți la clarificarea Story-urilor viitoare; aici se aplică direct Testarea Statică din Sesiunea 3.
- **Sprint Review**: demonstrezi, alături de echipă, funcționalitățile testate; prezinți starea calității.
- **Sprint Retrospective**: propui îmbunătățiri de proces („bug-urile ajung la noi joi seara, hai să livrăm pe medii de test mai des”).

### 1.4 Definition of Ready și Definition of Done

Două concepte Agile sunt esențiale pentru un QA, pentru că sunt, practic, versiunea Agile a criteriilor de intrare și ieșire pe care le-am discutat în Planul de Testare (Sesiunea 2):

- **Definition of Ready (DoR)**: lista de condiții pe care un Story trebuie să le îndeplinească înainte să intre într-un Sprint. Exemplu: are Criterii de Acceptare clare, are design-ul atașat, dependențele sunt cunoscute, este estimat.
- **Definition of Done (DoD)**: lista de condiții pe care un Story trebuie să le îndeplinească pentru a fi considerat terminat. Exemplu: codul este revizuit (code review), testele unitare trec, cazurile de test sunt scrise și executate, nu există bug-uri critice sau majore deschise, documentația este actualizată.

::: tip 💡 Analogia QualiAdept: „Bucătăria restaurantului”
Gândește-te la o bucătărie profesionistă. Definition of Ready este momentul în care bucătarul-șef verifică dacă are toate ingredientele pe blat înainte să înceapă o comandă: fără roșii, nu începi salata. Definition of Done este verificarea de la ghișeu înainte ca farfuria să plece în sală: e caldă, e aranjată, are garnitura corectă, nu lipsește sosul. Testerul este cel care stă la ghișeu și are dreptul să spună „farfuria asta nu pleacă”. Fără acest drept, DoD devine doar o hârtie lipită pe perete.
:::

### 1.5 Kanban: alternativa fără Sprint-uri

Nu toate echipele lucrează în Sprint-uri. Echipele de suport, de mentenanță sau de operațiuni folosesc adesea **Kanban**, o metodă inspirată din sistemul de producție Toyota. În Kanban nu există iterații fixe: munca curge continuu pe o tablă cu coloane, iar regula de aur este **limitarea muncii în desfășurare** (WIP limit, Work In Progress).

![Fig. 3 — O tablă Kanban tipică într-o echipă software](/images/sessions/masterclass-qa-manual/qa_s4/fig03_kanban_board.png)
<span class="image-caption">**Fig. 3** — O tablă Kanban tipică într-o echipă software:</span>

- **Coloanele** reprezintă statusurile prin care trece munca: To Do, In Progress, Code Review, In QA, Done.
- **Limitele WIP** (cifrele din antet) spun câte tichete pot sta simultan într-o coloană; când coloana „In QA” este plină, developerii nu mai trimit tichete noi la testare, ci îi ajută pe testeri să o golească.
- **Cardurile** sunt tichetele Jira: fiecare are tip, cheie, titlu și responsabil.
- **Blocajul vizibil**: un card marcat cu roșu arată imediat unde s-a oprit fluxul.

![Foto 4 — O tablă Scrum fizică](/images/sessions/masterclass-qa-manual/photos/qa_s4_taskboard.jpg)
<span class="image-caption">**Foto 4** — O tablă de sarcini fizică, cu bilețele adezive, folosită de o echipă Agile înainte de era instrumentelor digitale. Jira este, în esență, versiunea digitală a acestei table. Sursa: Logan Ingalls, Wikimedia Commons, licență CC BY 2.0</span>

::: warning 🕵️ Ochiul de Tester: coloana „In QA”
Pe orice board Jira, coloana „In QA” (sau „Testing”, „Ready for QA”) este zona ta de responsabilitate. Un tester bun o verifică de câteva ori pe zi și urmărește trei semnale de alarmă:

- **Coloana se umple** (de exemplu 7 tichete într-o coloană cu limita 4): testarea a devenit gâtul de sticlă; anunță la Daily și cere ajutor sau o reprioritizare.
- **Un tichet stă de mai multe zile**: probabil este blocat de un mediu de test indisponibil sau de o dependență; marchează-l explicit ca „Blocked” și scrie motivul în comentariu.
- **Tichete care sar peste QA**: dacă vezi un Story trecut direct din „Code Review” în „Done”, întreabă de ce. Uneori e o greșeală de click, alteori este un risc real de calitate.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultimul proiect (nu neapărat IT) la care ai lucrat cu alți oameni: o mutare, organizarea unei nunți, un proiect la facultate. Ar fi funcționat mai bine în stil Waterfall (plan complet de la început) sau Agile (cicluri scurte cu feedback)? Ce ar fi fost „Definition of Done” pentru acel proiect?
:::

---

## Capitolul 2: Ierarhia Jira (Epic, Story, Task, Bug) 🧱

::: info 🧠 Perspectivă
În Sesiunea 2 am derivat condiții de testare din cerințele de business, iar în Sesiunea 3 am învățat să găsim defecte în aceste cerințe înainte de a exista cod. În Jira, cerințele nu mai stau într-un document de specificații de 200 de pagini, ci sunt sparte în tichete (Issues) de dimensiuni diferite, legate între ele într-o ierarhie. Dacă înțelegi ierarhia, înțelegi unde să cauți ce trebuie testat.
:::

### 2.1 Tichetul (Issue): unitatea de bază

Orice element din Jira este un **Issue** (în interfața nouă, uneori numit „work item”). Fiecare issue are o **cheie unică** formată din prefixul proiectului și un număr (de exemplu `OHRM-142`), un **tip** (Epic, Story, Task, Bug, Sub-task), un **status** (To Do, In Progress, Done etc.) și o serie de câmpuri: titlu (Summary), descriere, responsabil (Assignee), raportor (Reporter), prioritate, etichete (Labels), componentă, versiune (Fix Version), Sprint, estimare.

![Fig. 4 — Ierarhia tichetelor în Jira](/images/sessions/masterclass-qa-manual/qa_s4/fig04_jira_hierarchy.png)
<span class="image-caption">**Fig. 4** — Ierarhia tichetelor în Jira, pe exemplul aplicației OrangeHRM:</span>

- **Epic**: o bucată mare de muncă, ce se întinde pe mai multe Sprint-uri (de exemplu „Modulul de Recrutare”).
- **Story / Task / Bug**: nivelul standard, la care se planifică Sprint-ul; toate trei pot fi „copii” ai unui Epic.
- **Sub-task**: pașii mărunți necesari pentru a închide tichetul părinte (de exemplu „Scrierea cazurilor de test pentru upload CV”).
- **Legăturile** (links) dintre tichete, cum ar fi „is blocked by” sau „relates to”, sunt separate de ierarhie și pot uni orice două tichete.

### 2.2 Epic-ul (proiectul mare)

- **Definiție**: o bucată masivă de muncă ce nu poate fi finalizată într-un singur Sprint. Este o colecție de cerințe mai mici cu un obiectiv comun.
- **Exemplu (OrangeHRM)**: `OHRM-1 · EPIC: Modulul de Recrutare (Recruitment)`.
- **Cine îl creează**: de obicei Product Owner-ul sau Project Manager-ul.
- **De ce contează pentru QA**: Epic-ul îți dă imaginea de ansamblu. Când testezi un Story mic, citește și Epic-ul părinte, ca să înțelegi contextul și riscurile de integrare.

### 2.3 User Story-ul (cerința de business)

User Story-ul este unitatea de care te vei lovi cel mai des ca tester. Este o cerință scrisă din perspectiva utilizatorului final, după un format consacrat:

```
Ca [tip de utilizator / rol],
vreau să [acțiune / funcționalitate],
astfel încât să [beneficiu / valoare adăugată].
```

Exemple:

- **OrangeHRM**: Ca Manager de recrutare, vreau să pot încărca CV-ul unui candidat în format PDF, astfel încât toată echipa de interviu să îl poată consulta din aplicație.
- **Magazin online**: Ca un cumpărător frecvent, vreau să pot salva produse într-o listă de favorite, astfel încât să le cumpăr mai rapid data viitoare.
- **Operațiuni**: Ca administrator de sistem, vreau să primesc o alertă prin email când serverul atinge 90% din capacitate, astfel încât să pot preveni blocarea aplicației.

Un Story bun respectă criteriile **INVEST**, un acronim propus de Bill Wake în 2003:

| Literă | Criteriu | Întrebarea pe care o pune testerul |
|---|---|---|
| **I** | Independent | Pot testa acest Story fără să aștept alt Story? |
| **N** | Negotiable (negociabil) | Detaliile se pot discuta cu PO-ul sau sunt bătute în cuie? |
| **V** | Valuable (valoros) | Ce valoare concretă primește utilizatorul? Pe asta o verific. |
| **E** | Estimable (estimabil) | Înțeleg suficient cât să estimez efortul de testare? |
| **S** | Small (mic) | Încape, cu tot cu testare, într-un singur Sprint? |
| **T** | Testable (testabil) | Există criterii clare de Pass/Fail? Dacă nu, nu e gata. |

> 💡 **Știai că?** Litera „T” din INVEST este, practic, mandatul testerului în Backlog Refinement. Un Story care spune „Pagina trebuie să se încarce rapid” nu este testabil. Unul care spune „Pagina de Dashboard se încarcă în cel mult 2 secunde pentru 95% din cereri, cu 100 de utilizatori simultani” este.

### 2.4 Criteriile de Acceptare și formatul Given-When-Then

Un Story fără **Criterii de Acceptare** (Acceptance Criteria, AC) este o dorință, nu o cerință. Criteriile de Acceptare sunt condițiile concrete pe care funcționalitatea trebuie să le îndeplinească pentru ca PO-ul să o accepte. Ele se scriu adesea în formatul **Gherkin**, specific abordării BDD (Behaviour-Driven Development):

![Fig. 5 — Anatomia unui User Story complet](/images/sessions/masterclass-qa-manual/qa_s4/fig05_user_story_anatomy.png)
<span class="image-caption">**Fig. 5** — Anatomia unui User Story complet, așa cum arată în Jira:</span>

- **Titlul (Summary)**: scurt și descriptiv, ușor de găsit prin căutare.
- **Descrierea**: formatul „Ca… vreau… astfel încât…”.
- **Criteriile de Acceptare**: fiecare scenariu Given–When–Then devine, aproape direct, un caz de test.
- **Câmpurile laterale**: Epic părinte, Sprint, Story Points, responsabil, etichete.

Iată un exemplu complet pentru funcționalitatea de autentificare din OrangeHRM:

```
Story: OHRM-142  Autentificare cu credențiale valide

Ca utilizator înregistrat,
vreau să mă pot autentifica cu username și parolă,
astfel încât să am acces la Dashboard-ul meu.

Criterii de acceptare:
Scenariul 1: Autentificare reușită
  Given  utilizatorul se află pe pagina de Login
  When   introduce username-ul "Admin" și parola corectă
  And    apasă butonul "Login"
  Then   este redirecționat către pagina Dashboard
  And    numele său apare în colțul din dreapta-sus

Scenariul 2: Parolă greșită
  Given  utilizatorul se află pe pagina de Login
  When   introduce username-ul "Admin" și o parolă greșită
  Then   rămâne pe pagina de Login
  And    vede mesajul "Invalid credentials"

Scenariul 3: Parola este mascată
  When   utilizatorul tastează în câmpul Password
  Then   caracterele sunt afișate ca puncte
```

::: warning 🕵️ Ochiul de Tester: ce lipsește din Criteriile de Acceptare?
Citește din nou scenariile de mai sus cu ochii unui tester care face Testare Statică (Sesiunea 3). În câteva minute ar trebui să găsești cel puțin cinci întrebări fără răspuns: Ce se întâmplă după 3 sau 5 încercări greșite consecutive (blocare de cont)? Username-ul este case-sensitive (`admin` vs `Admin`)? Ce mesaj apare dacă lași câmpurile goale? Sesiunea expiră după un timp de inactivitate? Ce se întâmplă dacă utilizatorul a fost dezactivat de un administrator? Fiecare întrebare este un potențial bug prevenit înainte de a fi scris. Pune-le într-un comentariu pe Story, cu tag pe Product Owner.
:::

### 2.5 Task-ul (sarcina tehnică)

- **Definiție**: o sarcină de muncă necesară, dar care nu aduce o valoare direct vizibilă utilizatorului final.
- **Exemple**: `OHRM-150 · Task: Actualizarea bazei de date de la versiunea 1.4 la 1.5`; `OHRM-151 · Task: Configurarea noului mediu de test (Staging)`; `OHRM-152 · Task: Documentarea API-ului de candidați`.
- **De ce contează pentru QA**: multe Task-uri tehnice (upgrade-uri de librării, migrări de date, schimbări de configurare) nu au Criterii de Acceptare, dar au risc de regresie. Un QA atent întreabă: „Ce funcționalități ar putea fi afectate de acest upgrade?” și propune o suită de teste de regresie.

### 2.6 Bug-ul (defectul)

- **Definiție**: raportul creat atunci când software-ul nu se comportă conform cerinței (rezultatul real diferă de rezultatul așteptat).
- **Exemplu**: `OHRM-163 · Bug: Eroare 500 la încărcarea unui CV PDF mai mare de 2 MB`.
- **Legătura cu Sesiunea 1**: aici se materializează lanțul Eroare → Defect → Eșec. Tu observi eșecul (Failure) și raportezi defectul (Defect) ca bug; developerul găsește eroarea umană (Error) din cod.

Vom detalia anatomia unui Bug Report și ciclul său de viață în Capitolul 3.

### 2.7 Sub-task-ul (sub-sarcina)

- **Definiție**: „copilul” unui Story, Task sau Bug. Reprezintă pașii mărunți necesari pentru a închide tichetul părinte. Un Sub-task nu poate exista singur.
- **Exemplu**, pentru Story-ul de încărcare a CV-ului:
  - Sub-task 1 (Dev): Implementarea butonului de Upload în interfață.
  - Sub-task 2 (Dev): Validarea pe server a tipului și dimensiunii fișierului.
  - Sub-task 3 (QA): Scrierea cazurilor de test pentru încărcarea CV-ului.
  - Sub-task 4 (QA): Execuția testelor și raportarea rezultatelor.

> 💡 **Știai că?** Multe echipe creează automat un Sub-task de tip „QA” pentru fiecare Story nou, printr-o regulă de Automation în Jira. Astfel, munca de testare devine vizibilă și estimată, nu „ascunsă” în estimarea developerului.

::: tip 💡 Analogia QualiAdept: „Construirea unui cartier rezidențial”
Imaginează-ți Jira ca pe panoul de comandă al unei firme de construcții. Epic-ul este construirea Blocului A: va dura un an și are zeci de lucrări. User Story-ul este apartamentul 12 de la etajul 3: îl construim pentru ca o familie să se poată muta în el, deci are living, baie și bucătărie funcționale. Task-ul este săparea fundației sau aducerea macaralei: locatarul nu le vede, dar fără ele apartamentul nu poate exista. Sub-task-ul este montarea faianței în baia apartamentului 12. Bug-ul este momentul în care inspectorul de calitate (QA) deschide robinetul din apartamentul 12 și constată că țeava curge sub chiuvetă: trebuie reparată înainte ca locatarul să primească cheile.
:::

### 2.8 Legăturile dintre tichete (Issue Links)

Pe lângă ierarhia părinte–copil, Jira permite legături între oricare două tichete. Cele mai folosite de testeri sunt:

| Tip de legătură | Exemplu | Când o folosești |
|---|---|---|
| **blocks / is blocked by** | `OHRM-163` blochează `OHRM-142` | Un bug critic împiedică testarea unui Story. |
| **relates to** | `OHRM-163` relates to `OHRM-170` | Două bug-uri par să aibă aceeași cauză. |
| **duplicates / is duplicated by** | `OHRM-171` duplică `OHRM-163` | Ai descoperit că bug-ul tău a mai fost raportat. |
| **is tested by / tests** | `OHRM-142` is tested by `OHRM-T12` | Legătura dintre cerință și cazul de test (trasabilitate). |
| **clones / is cloned by** | `OHRM-180` clonează `OHRM-163` | Același bug apare și în altă versiune sau pe alt mediu. |

::: info 🧪 Exercițiu de reflexie: „Încadrează tichetul”
Citește următoarele descrieri și decide dacă sunt Epic, Story, Task, Sub-task sau Bug. Apoi justifică fiecare alegere într-o propoziție.

1. Modulul complet de procesare a plăților (card, transfer bancar, crypto).
2. Butonul „Log in” este vizibil, dar când îl apăs nu se întâmplă nimic.
3. Ca utilizator neînregistrat, vreau să pot vedea catalogul de produse, ca să decid ce cumpăr.
4. Instalarea noului server de testare pentru echipa de QA.
5. Scrierea cazurilor de test pentru filtrarea catalogului după preț.
6. Ca angajat, vreau să pot solicita concediu din aplicația mobilă, astfel încât să nu mai completez formulare pe hârtie.

*Răspunsuri: 1 Epic, 2 Bug, 3 Story, 4 Task, 5 Sub-task (al Story-ului de filtrare), 6 Story.*
:::

---


<InteractiveChallenge id="qa-s4-1" />

## Capitolul 3: Workflow-ul și Ciclul de Viață al unui Bug 🐞

::: info 🧠 Perspectivă
În Sesiunea 1 am învățat că rolul testerului nu este să „strice” aplicația, ci să furnizeze informații despre calitatea ei. Bug Report-ul este principalul canal prin care livrezi această informație. Un bug bine scris se repară repede; unul vag rămâne luni întregi în backlog sau este închis cu „Cannot Reproduce”. În acest capitol învățăm cum circulă un bug prin Jira și cum îl scriem astfel încât să nu poată fi ignorat.
:::

### 3.1 Ce este un Workflow?

În Jira, fiecare tip de tichet urmează un **workflow**: un set de statusuri și de tranziții permise între ele. Workflow-ul este configurat de administratorul proiectului și poate diferi de la companie la companie, dar logica de bază este aproape universală. Pentru un Story, un workflow simplu arată astfel: `To Do → In Progress → Code Review → In QA → Done`. Pentru un Bug, workflow-ul este, de obicei, mai bogat, pentru că trebuie să surprindă și situațiile în care bug-ul este respins, amânat sau redeschis.

![Fig. 6 — Ciclul de viață al unui bug](/images/sessions/masterclass-qa-manual/qa_s4/fig06_bug_lifecycle.png)
<span class="image-caption">**Fig. 6** — Ciclul de viață al unui bug (Defect Life Cycle), într-un workflow Jira tipic:</span>

- **New / Open**: testerul a creat bug-ul; urmează triajul (Triage), în care PO-ul și liderul tehnic decid prioritatea.
- **In Progress → Resolved / Fixed**: developerul analizează și repară; bug-ul primește o rezoluție și ajunge înapoi la QA.
- **Retest → Closed** sau **Reopened**: testerul verifică repararea; dacă problema persistă, bug-ul se redeschide și ciclul se reia.
- **Ramurile laterale**: Rejected (nu este bug), Duplicate, Cannot Reproduce, Deferred (amânat pentru o versiune viitoare).

### 3.2 Statusurile pe înțelesul tuturor

| Status | Cine îl setează | Ce înseamnă pentru tine |
|---|---|---|
| **New / Open** | QA | Ai raportat bug-ul; verifică că are toate informațiile necesare. |
| **Triaged / Accepted** | PO / Tech Lead | Bug-ul a fost recunoscut și prioritizat. |
| **In Progress** | Developer | Cineva lucrează efectiv la reparare. |
| **Resolved / Fixed** | Developer | Developerul consideră problema reparată; urmează retestarea. |
| **Retest / In QA** | QA | Rândul tău: verifică repararea pe build-ul indicat. |
| **Reopened** | QA | Repararea nu funcționează; explică exact ce ai observat. |
| **Closed / Done** | QA | Ai confirmat repararea; fă și o scurtă testare de regresie în jur. |
| **Rejected / Won't Fix** | PO / Dev | Comportamentul este intenționat sau nu merită reparat; cere justificarea în scris. |
| **Duplicate** | Oricine | Există deja un bug pentru aceeași problemă; leagă-le. |
| **Cannot Reproduce** | Developer | Developerul nu reușește să reproducă; adaugă pași, date, log-uri, video. |
| **Deferred** | PO | Bug-ul va fi reparat într-o versiune ulterioară. |

> 💡 **Știai că?** Diferența dintre „Resolved” și „Closed” este o sursă clasică de confuzie. În multe workflow-uri Jira, „Resolved” înseamnă că developerul a terminat, iar „Closed” înseamnă că testerul a confirmat. Un bug „Resolved” care nu a fost retestat nu este, de fapt, rezolvat.

### 3.3 Anatomia unui Bug Report profesionist

Un Bug Report bun are o singură misiune: să permită oricui din echipă să **reproducă problema fără să te întrebe nimic**. Iată câmpurile esențiale și cum le completezi.

![Fig. 7 — Anatomia unui Bug Report](/images/sessions/masterclass-qa-manual/qa_s4/fig07_bug_report_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomia unui Bug Report în Jira:</span>

- **Summary**: formula „Ce + Unde + Când” (de exemplu „Eroare 500 la încărcarea unui CV PDF > 2 MB în Recruitment”).
- **Mediu (Environment)**: build/versiune, browser, sistem de operare, mediul de test (QA, Staging).
- **Pași de reproducere**: numerotați, atomici, cu date concrete de test.
- **Rezultat așteptat vs. rezultat real**: inima raportului; trebuie să reiasă clar diferența.
- **Atașamente**: capturi de ecran, video, log-uri din consola browserului sau din server.

Iată un exemplu complet, scris ca într-un proiect real:

| Câmp | Valoare |
|---|---|
| **Cheie / Tip** | `OHRM-163` · Bug |
| **Summary** | Eroare 500 la încărcarea unui CV PDF mai mare de 2 MB (Recruitment > Add Candidate) |
| **Mediu** | QA env, build 5.7.0-rc2, Chrome 131 / Windows 11 |
| **Severitate / Prioritate** | Major / High |
| **Precondiții** | Utilizator Admin autentificat; fișier de test `cv_2_5MB.pdf` (2,5 MB) |
| **Pași** | 1. Mergi la Recruitment > Candidates. 2. Apasă „+ Add”. 3. Completează câmpurile obligatorii. 4. La „Resume” alege `cv_2_5MB.pdf`. 5. Apasă „Save”. |
| **Rezultat așteptat** | Candidatul este salvat, iar CV-ul apare în profil. Dacă există o limită de dimensiune, se afișează un mesaj clar, de exemplu „Fișierul depășește 1 MB”. |
| **Rezultat real** | Apare pagina „500 Internal Server Error”; candidatul nu este salvat; datele introduse se pierd. |
| **Frecvență** | 5/5 încercări; cu un fișier de 900 KB funcționează. |
| **Atașamente** | `screenshot_500.png`, `console_log.txt`, `recording.mp4` |
| **Legături** | is blocked by: – · relates to: `OHRM-142` · tested by: `OHRM-T21` |

::: warning 🕵️ Ochiul de Tester: cele 7 păcate ale unui Bug Report
Iată greșelile pe care le vei vedea (și, la început, le vei face) cel mai des:

- **Summary vag**: „Nu merge upload-ul”. Ce upload? Unde? În ce condiții?
- **Pași lipsă sau comprimați**: „Adaug un candidat și dă eroare”. Developerul nu știe ce fișier ai folosit.
- **Rezultat așteptat absent**: fără el, nu este clar de ce consideri comportamentul greșit.
- **Mai multe bug-uri într-unul singur**: „Upload-ul dă eroare, iar butonul Save e prea mic”. Sunt două tichete, cu priorități diferite.
- **Ton acuzator**: „Iar ați stricat upload-ul!”. Bug-ul descrie produsul, nu persoana (amintește-ți de psihologia testării din Sesiunea 1).
- **Lipsa mediului și a versiunii**: bug-ul nu poate fi reprodus pe build-ul greșit.
- **Fără dovezi**: o captură de ecran sau un video de 20 de secunde economisesc o oră de discuții.
:::

### 3.4 Severitate vs. Prioritate

Două câmpuri din Bug Report sunt adesea confundate, chiar și de oameni cu experiență:

- **Severitatea (Severity)** descrie **impactul tehnic** al defectului asupra sistemului. O setează, de regulă, testerul. Valori uzuale: Blocker / Critical, Major, Minor, Trivial.
- **Prioritatea (Priority)** descrie **urgența de business** a reparării. O decide Product Owner-ul (eventual la propunerea testerului). În Jira, valorile implicite sunt Highest, High, Medium, Low, Lowest.

![Fig. 8 — Matricea Severitate × Prioritate](/images/sessions/masterclass-qa-manual/qa_s4/fig08_severity_priority.png)
<span class="image-caption">**Fig. 8** — Matricea Severitate × Prioritate, cu câte un exemplu în fiecare cadran:</span>

- **Severitate mare, prioritate mare**: aplicația cade la checkout pentru toți utilizatorii; se repară imediat (hotfix).
- **Severitate mare, prioritate mică**: aplicația cade într-un raport anual folosit o dată pe an, de doi oameni; se planifică.
- **Severitate mică, prioritate mare**: numele companiei sau logo-ul sunt scrise greșit pe pagina principală; trivial tehnic, dar jenant pentru brand.
- **Severitate mică, prioritate mică**: un spațiu în plus într-un mesaj de ajutor rar accesat.

> 💡 **Știai că?** ISTQB folosește termenii „severity” (gradul de impact al unui defect asupra unei componente sau a unui sistem) și „priority” (nivelul de importanță de business atribuit unui element, de exemplu unui defect). La examenul CTFL vei întâlni des întrebări care testează exact diferența dintre ele.

### 3.5 Triajul: cine decide ce se repară?

Bug-urile noi nu intră automat în Sprint. Ele trec printr-o ședință scurtă și regulată de **triaj** (Bug Triage), în care, de obicei, participă PO-ul, liderul tehnic și un reprezentant QA. Pentru fiecare bug nou se decid patru lucruri: este cu adevărat un bug? ce prioritate are? cine îl repară? în ce Sprint sau versiune? Rolul tău în triaj este să aperi utilizatorul: să explici clar impactul și să aduci date („afectează 30% din candidații care au CV-uri scanate”).

::: tip 💡 Analogia QualiAdept: „Camera de gardă a spitalului”
Triajul bug-urilor funcționează exact ca triajul dintr-o unitate de primiri urgențe. Pacientul cu infarct (bug Blocker, prioritate Highest) intră imediat, chiar dacă a venit ultimul. Cel cu o entorsă (Major, Medium) așteaptă, dar este tratat azi. Cel care vrea o adeverință medicală (Trivial, Low) este programat altă dată. Asistenta de triaj nu tratează pe nimeni; ea doar evaluează rapid gravitatea. Tu, ca tester, ești asistenta de triaj: dacă descrii bine simptomele, medicul (developerul) ajunge exact unde trebuie.
:::

::: info 🧪 Exercițiu de reflexie
Clasifică următoarele defecte după severitate și prioritate: (a) butonul „Plătește” nu funcționează pe Safari, care reprezintă 18% din trafic; (b) în pagina „Despre noi”, anul fondării companiei este greșit; (c) exportul în Excel al unui raport intern trunchiază ultima coloană; (d) aplicația afișează datele personale ale altui utilizator după logout și login rapid. Pentru care dintre ele ai cere un hotfix în afara Sprint-ului?
:::

---

## Capitolul 4: Ghid Practic – Construiește-ți propriul laborator Jira 🛠️

::: info 🧠 Perspectivă
Teoria din primele trei capitole devine utilă abia când o aplici. În companie vei primi un cont Jira gata configurat, dar pentru portofoliu și pentru exercițiu ai nevoie de propriul tău spațiu de lucru, în care poți greși fără consecințe. Vom construi acum un proiect Scrum numit „OrangeHRM QA”, pe care îl vom folosi și în următoarele sesiuni.
:::

> 💡 **Știai că?** Atlassian oferă un plan gratuit de Jira Cloud pentru echipe de până la 10 utilizatori, fără limită de timp și fără card bancar. Planul gratuit are limite (de exemplu 2 GB de stocare și un număr redus de rulări de automatizări), dar este mai mult decât suficient pentru un laborator personal. Interfața Atlassian se schimbă des, așa că numele butoanelor din acest ghid pot diferi puțin; logica pașilor rămâne aceeași.

### 4.1 Pasul 1: Înregistrarea contului gratuit

1. Accesează `https://www.atlassian.com/software/jira` și apasă butonul **Get it free**.
2. Introdu adresa de email și apasă **Sign up** (sau alege autentificarea cu un cont Google sau Microsoft).
3. Alege numele site-ului tău, de exemplu `portofoliu-numeletau.atlassian.net`. Alege un nume profesional: îl vei putea pune în CV.
4. Așteaptă confirmarea (bifa verde) și apasă **Continue**.

### 4.2 Pasul 2: Asistentul de configurare și primul spațiu de lucru

Atlassian te ghidează printr-un asistent care pune câteva întrebări. Răspunde astfel pentru a obține un board Scrum potrivit pentru QA:

| Întrebarea asistentului | Răspunsul recomandat |
|---|---|
| What kind of work do you do? | Software development |
| How does your team plan to use Jira? | Work in Scrum (bifează și Track bugs) |
| Name your space / project | OrangeHRM QA (cheia proiectului va fi, de exemplu, `OHRM`) |
| What types of work do you need? | Bifează cel puțin Story, Task, Bug (Epic și Sub-task sunt de obicei incluse) |

La final vei ajunge direct în **Backlog**-ul noului proiect. Familiarizează-te cu meniul din stânga: Backlog, Board (Active sprint), Timeline, Reports, Project settings.

### 4.3 Pasul 3: Construiește ierarhia OrangeHRM

Creează următoarele tichete folosind butonul **Create** din bara de sus:

1. **Epic**: `Autentificare și securitate`.
2. **Story** (cu Epic-ul de mai sus ca părinte): „Ca utilizator înregistrat, vreau să mă pot autentifica cu username și parolă, astfel încât să am acces la Dashboard”. În descriere, copiază Criteriile de Acceptare din Capitolul 2.
3. **Story**: „Ca utilizator, vreau să îmi pot reseta parola prin email, astfel încât să îmi recuperez accesul fără ajutorul administratorului”.
4. **Task**: `Configurarea mediului de test QA cu date de test`.
5. **Sub-task** (sub primul Story): `QA – scrierea cazurilor de test pentru autentificare`.

Apoi creează primul tău **Sprint** din Backlog (butonul **Create sprint**), trage cele două Story-uri și Task-ul în el, setează durata la două săptămâni și apasă **Start sprint**. Felicitări: ai propriul tău board Scrum activ.

### 4.4 Pasul 4: Personalizează board-ul pentru QA

Un board implicit are trei coloane: To Do, In Progress, Done. Pentru un tester, asta este prea puțin, pentru că nu vezi ce așteaptă testarea. Mergi în **Board settings → Columns** (sau **Project settings → Workflow** în proiectele team-managed) și adaugă statusurile:

- `Code Review` între In Progress și Done;
- `In QA` imediat după Code Review;
- opțional, `Blocked`, ca status separat sau ca etichetă (flag).

Setează o limită WIP de 3 pentru coloana „In QA”. Vei vedea că, atunci când limita este depășită, coloana își schimbă culoarea, exact ca în Fig. 3.

### 4.5 Pasul 5: Instalează extensia de Test Management

Jira standard știe să mute tichete, dar nu are un loc natural pentru cazuri de test cu pași, execuții și rapoarte de acoperire. Pentru asta instalăm o extensie din **Atlassian Marketplace**. Vom folosi **Zephyr** (cunoscut ani de zile sub numele de Zephyr Scale; în prezent apare în Marketplace ca „Zephyr – Test Management and Automation for Jira”).

1. În meniul din stânga sau în bara de sus, deschide **Apps → Explore more apps**.
2. Caută `Zephyr` și alege aplicația de Test Management a companiei SmartBear.
3. Apasă **Try it free** sau **Get app** și confirmă instalarea.
4. Întoarce-te în proiectul „OrangeHRM QA”; în meniul proiectului ar trebui să apară intrarea **Zephyr**.

> 💡 **Știai că?** Multe aplicații din Atlassian Marketplace sunt gratuite pentru instanțele mici (de regulă până la 10 utilizatori). Condițiile comerciale se schimbă periodic, așa că verifică pagina de prețuri a aplicației înainte să o instalezi.

::: warning 🕵️ Ochiul de Tester: laboratorul tău este și portofoliul tău
Un recrutor sau un Team Lead care îți vede laboratorul Jira (cu permisiune de vizualizare, sau prin capturi de ecran în portofoliu) află în 30 de secunde dacă știi să lucrezi: are Story-urile Criterii de Acceptare clare? sunt bug-urile scrise după structura din Capitolul 3? există trasabilitate între cerințe și teste? Tratează proiectul „OrangeHRM QA” ca pe un proiect real: denumiri consecvente, fără tichete „test123”, cu Sprint-uri închise și rapoarte generate.
:::

---

## Capitolul 5: Test Management – Primul Test Case în Zephyr și TestRail 🧪

::: info 🧠 Perspectivă
În Sesiunea 2 am învățat anatomia unui caz de test: ID, titlu, precondiții, pași, rezultate așteptate. Atunci l-am scris într-un tabel. Într-un proiect real, însă, ai sute sau mii de cazuri de test, executate în fiecare Sprint, pe mai multe medii și versiuni. Un instrument de Test Management transformă aceste tabele într-o bază de date vie: știi oricând ce s-a testat, ce a picat, de cine, pe ce build și ce cerințe au rămas neacoperite.
:::

### 5.1 Ce face un instrument de Test Management?

Indiferent de produs (Zephyr, TestRail, Xray, qTest, Azure Test Plans), un instrument de Test Management îți oferă patru lucruri:

1. **Un depozit de cazuri de test (Test Repository)**, organizat pe foldere sau suite, cu versiuni și istoric.
2. **Planificarea execuției**: grupezi testele în cicluri (Test Cycles) sau rulări (Test Runs) pentru un Sprint, o versiune sau un mediu.
3. **Execuția și înregistrarea rezultatelor**: fiecare pas primește un status (Pass, Fail, Blocked, Not Executed), cu comentarii și dovezi atașate.
4. **Trasabilitatea și raportarea**: legătura cerință ↔ test ↔ execuție ↔ bug, plus rapoarte de acoperire și progres.

![Fig. 9 — Lanțul trasabilității](/images/sessions/masterclass-qa-manual/qa_s4/fig09_traceability_chain.png)
<span class="image-caption">**Fig. 9** — Lanțul trasabilității (Traceability), de la cerință la defect:</span>

- **Story → Test Case**: fiecare cerință este „acoperită” de unul sau mai multe cazuri de test.
- **Test Case → Test Cycle → Execution**: același caz de test poate fi executat de mai multe ori, în cicluri diferite.
- **Execution (Fail) → Bug**: bug-ul creat dintr-o execuție picată se leagă automat de test și, indirect, de cerință.
- **Citirea inversă**: pornind de la orice bug, poți ajunge la cerința afectată; pornind de la orice cerință, vezi ce teste o acoperă și ce bug-uri are deschise.

### 5.2 Zephyr vs. TestRail: două filozofii

Cele două instrumente pe care le vei întâlni cel mai des în anunțurile de angajare sunt **Zephyr** (integrat în Jira) și **TestRail** (aplicație separată, integrată cu Jira). Ambele fac același lucru, dar pornesc din locuri diferite.

| Criteriu | Zephyr (Scale) | TestRail |
|---|---|---|
| **Unde trăiește** | În interiorul Jira, ca aplicație din Marketplace. | Aplicație web separată (cloud sau server), conectată la Jira. |
| **Organizare** | Folders de teste, Test Cycles, Test Plans. | Projects → Test Suites → Sections → Cases; Test Runs și Test Plans. |
| **Avantaj principal** | Totul într-un singur loc; trasabilitate directă cu tichetele Jira. | Interfață dedicată, foarte matură; rapoarte bogate; independent de Jira. |
| **Când îl alegi** | Echipa trăiește deja în Jira și vrea un flux simplu. | Echipe QA mari, mai multe produse, sau organizații care nu folosesc Jira peste tot. |
| **Cost pentru exercițiu** | De obicei gratuit pentru instanțe mici. | Perioadă de probă gratuită (trial), apoi licență plătită. |

> 💡 **Știai că?** Conceptual, un „Test Cycle” din Zephyr și un „Test Run” din TestRail sunt aproape același lucru: o selecție de cazuri de test pregătite pentru execuție într-un anumit context (Sprint, build, mediu). Dacă stăpânești unul, înveți celălalt într-o zi.

### 5.3 Pasul 1: Crearea cazului de test în Zephyr

1. În proiectul „OrangeHRM QA”, deschide **Zephyr** din meniul proiectului.
2. Mergi la secțiunea **Test Cases** (sau **Tests**) și apasă **New Test Case** (sau **Create Test Case**).
3. Completează câmpurile de bază:
   - **Name**: `Autentificare reușită cu credențiale valide de Admin`;
   - **Objective**: verificarea faptului că un utilizator cu rol de administrator poate accesa Dashboard-ul;
   - **Precondition**: există un cont activ `Admin`; utilizatorul se află pe pagina de Login a mediului QA;
   - **Priority**: High; **Labels**: `smoke`, `login`; **Folder**: `Autentificare`.

### 5.4 Pasul 2: Scrierea pașilor (Test Script)

Deschide tab-ul **Test Script** și alege formatul **Step-by-step**. Completează tabelul:

| Pas | Acțiune (Test Step) | Date de test | Rezultat așteptat |
|---|---|---|---|
| 1 | Introdu username-ul în câmpul Username. | `Admin` | Textul apare în câmp. |
| 2 | Introdu parola în câmpul Password. | `admin123` | Caracterele sunt afișate mascat (puncte). |
| 3 | Apasă butonul „Login”. | – | Utilizatorul este redirecționat la Dashboard în cel mult 3 secunde. |
| 4 | Verifică zona de utilizator din dreapta-sus. | – | Este afișat numele utilizatorului autentificat. |

> 💡 **Știai că?** Zephyr permite și formatul **BDD (Gherkin)** pentru scriptul testului. Dacă echipa ta scrie Criteriile de Acceptare în format Given–When–Then, poți păstra aceeași structură și în cazul de test, ceea ce face trasabilitatea aproape evidentă.

### 5.5 Pasul 3: Trasabilitatea, „Sfântul Graal” al QA-ului

Acesta este cel mai important pas pe care îl face un tester manual în Jira: demonstrează **de ce** există acest test.

1. Deschide tab-ul **Traceability** al cazului de test.
2. La secțiunea **Issues**, apasă **Add / Link issues**.
3. Caută Story-ul de autentificare creat în Capitolul 4 și selectează-l.
4. Apasă **Save**.

Acum, dacă cineva deschide Story-ul în Jira, vede în panoul lateral cazul tău de test atașat. Cerința este „acoperită” (covered). Fără acest pas, testul tău există „în aer”: nimeni nu știe ce cerință verifică, iar raportul de acoperire îl va ignora.

### 5.6 Pasul 4: Ciclul de testare și execuția

Developerul anunță: „Am terminat autentificarea, e pe mediul QA”. Tu nu deschizi aplicația și nu testezi la întâmplare, ci pornești o execuție înregistrată:

1. În Zephyr, mergi la **Test Cycles** și apasă **New Test Cycle**. Nume: `Sprint 1 – Regresie Autentificare`; atribuie-l Sprint-ului curent și versiunii (Fix Version).
2. Deschide ciclul, apasă **Add test cases** și selectează testul de autentificare (și altele din folderul `Autentificare`).
3. În dreptul testului vezi statusul **Not Executed**. Apasă butonul de execuție (**Play / Start execution**).
4. Execută fiecare pas pe aplicația reală și setează statusul pasului.

![Fig. 10 — Statusurile de execuție](/images/sessions/masterclass-qa-manual/qa_s4/fig10_execution_status.png)
<span class="image-caption">**Fig. 10** — Statusurile de execuție și cum se agregă la nivel de ciclu:</span>

- **Pass**: pasul s-a comportat exact ca rezultatul așteptat.
- **Fail**: aplicația a făcut altceva; obligatoriu urmează un bug sau legătura cu un bug existent.
- **Blocked**: pasul nu poate fi executat (mediu căzut, date lipsă, alt bug blocant).
- **Not Executed / In Progress**: încă nu ai ajuns la el; graficul ciclului arată în timp real cât mai e de lucru.

### 5.7 Pasul 5: Scenariul de eșec și raportarea bug-ului

Să presupunem că la Pasul 3 aplicația afișează „500 Internal Server Error”:

1. Setează Pasul 3 pe **Fail**. Pasul 4 devine automat irelevant; poți să îl marchezi **Blocked**.
2. În fereastra de execuție apare opțiunea **Create issue / Link issue**. Apasă **Create issue**.
3. Completează bug-ul după structura din Capitolul 3: Summary („Eroare 500 la Login cu credențiale valide de Admin”), mediu, pași, rezultat așteptat vs. real, captură de ecran.
4. Apasă **Create**.

Magia trasabilității: bug-ul se leagă automat de execuție, execuția de cazul de test, iar cazul de test de Story. Product Owner-ul vede direct din Story că există un bug deschis legat de el și știe că funcționalitatea nu poate fi livrată.

::: tip 💡 Analogia QualiAdept: „Polițistul rutier”
User Story-ul este legea: „Mașinile trebuie să oprească la roșu”. Cazul de test este radarul pe care îl instalezi: „Verific dacă mașina X oprește la semaforul din intersecția Y”. Trasabilitatea este mențiunea din dosar: „Am instalat acest radar PENTRU a verifica legea opririi la roșu”. Execuția este momentul în care te uiți efectiv la semafor. Bug-ul este procesul-verbal pe care îl scrii când mașina (aplicația) trece pe roșu. Iar Test Cycle-ul este tura ta de serviciu de azi: lista de intersecții pe care trebuie să le verifici până la final de zi.
:::

### 5.8 Același flux în TestRail

Dacă proiectul tău folosește TestRail, pașii sunt echivalenți:

| Concept | Zephyr | TestRail |
|---|---|---|
| Depozitul de teste | Test Cases (foldere) | Test Suites → Sections → Test Cases |
| Gruparea pentru execuție | Test Cycle | Test Run (mai multe Run-uri pot forma un Test Plan) |
| Statusuri implicite | Pass, Fail, Blocked, Not Executed, In Progress | Passed, Failed, Blocked, Retest, Untested |
| Legătura cu cerința | Traceability → Issues | Câmpul „References” (de exemplu `OHRM-142`) |
| Raportarea bug-ului | Create issue direct din execuție | „Push” defect în Jira din rezultatul testului |

### 5.9 Matricea de trasabilitate

La final de Sprint, PO-ul sau Test Manager-ul te va întreba: „Sunt toate cerințele testate?”. Răspunsul nu se dă din memorie, ci dintr-o **matrice de trasabilitate** (Traceability Matrix), un raport generat de instrumentul de Test Management:

| Cerință | Cazuri de test | Ultima execuție | Bug-uri deschise | Stare |
|---|---|---|---|---|
| `OHRM-142` Autentificare | T-12, T-13, T-14 | 2 Pass, 1 Fail | `OHRM-163` (High) | 🔴 Neacceptat |
| `OHRM-143` Resetare parolă | T-15, T-16 | 2 Pass | – | 🟢 Gata |
| `OHRM-144` Blocare cont | – | – | – | ⚪ Neacoperit |

::: warning 🕵️ Ochiul de Tester: rândul gol din matrice
În matricea de mai sus, cel mai periculos rând nu este cel roșu, ci cel gri. `OHRM-142` are un bug cunoscut; toată lumea știe de el și se va lua o decizie. `OHRM-144` (blocarea contului după încercări eșuate, o cerință de securitate) nu are niciun test. Nimeni nu știe dacă funcționează. Primul lucru pe care îl faci când primești o matrice de trasabilitate este să cauți rândurile fără teste: acolo este riscul tău cel mai mare și acolo trebuie să ceri timp de testare.
:::

---


<InteractiveChallenge id="qa-s4-2" />

## Capitolul 6: Secretele unui QA Senior în Jira (JQL, Dashboards, AI) 🔎

::: info 🧠 Perspectivă
Un tester începător dă click prin meniuri ca să găsească ce caută. Un tester QualiAdept interoghează Jira așa cum, în Modulul 4, vom interoga o bază de date cu SQL. JQL este, de fapt, primul tău contact cu un limbaj de interogare, iar dashboard-urile sunt primul tău contact cu raportarea calității către management.
:::

### 6.1 JQL (Jira Query Language): căutarea ca un profesionist

JQL este limbajul prin care interoghezi tichetele din Jira. Îl folosești din **Filters → Advanced issue search**, comutând căutarea pe modul **JQL**. O interogare JQL are o structură simplă: **câmp – operator – valoare**, iar clauzele se combină cu `AND`, `OR`, `NOT`, eventual urmate de `ORDER BY`.

![Fig. 11 — Anatomia unei interogări JQL](/images/sessions/masterclass-qa-manual/qa_s4/fig11_jql_anatomy.png)
<span class="image-caption">**Fig. 11** — Anatomia unei interogări JQL:</span>

- **Câmpul (field)**: ce atribut al tichetului verifici (`project`, `issuetype`, `status`, `assignee`, `created`, `labels`).
- **Operatorul**: cum compari (`=`, `!=`, `IN`, `NOT IN`, `~` pentru căutare de text, `>=`, `IS EMPTY`).
- **Valoarea sau funcția**: valori fixe (`Bug`, `"In QA"`) sau funcții dinamice (`currentUser()`, `startOfWeek()`, `openSprints()`).
- **Cuvintele cheie**: `AND`, `OR`, `NOT` combină clauzele; `ORDER BY` sortează rezultatul.

Iată interogările pe care un QA le folosește zilnic:

```
-- 1. Ce am de testat azi?
status = "In QA" AND assignee = currentUser() ORDER BY priority DESC

-- 2. Bug-urile raportate de mine săptămâna asta, încă nerezolvate
issuetype = Bug AND reporter = currentUser()
  AND statusCategory != Done AND created >= startOfWeek()

-- 3. Bug-urile critice din Sprint-ul curent
project = OHRM AND issuetype = Bug AND priority in (Highest, High)
  AND sprint in openSprints()

-- 4. Bug-uri redeschise (indicator de calitate a reparărilor)
project = OHRM AND issuetype = Bug AND status changed to Reopened
  AFTER -30d

-- 5. Story-uri terminate fără niciun Sub-task de QA (risc!)
project = OHRM AND issuetype = Story AND status = Done
  AND labels not in (qa-verified)

-- 6. Căutare de text în titlu și descriere
project = OHRM AND text ~ "upload CV" ORDER BY created DESC
```

> 💡 **Știai că?** Odată ce ai scris un JQL bun, îl poți salva ca **Filter** (butonul **Save as**). Filtrul salvat poate fi partajat cu echipa, poate alimenta un gadget de dashboard sau poate trimite periodic un email cu rezultatele (Filter Subscription). Este cel mai simplu mod de a automatiza o verificare zilnică.

### 6.2 Dashboards: calitatea pe o singură pagină

Managerii nu au timp să citească 100 de cazuri de test; ei vor să vadă dintr-o privire starea produsului. Un dashboard Jira se creează din **Dashboards → Create dashboard** și se construiește din **gadget-uri** alimentate, de regulă, de filtrele tale salvate.

![Fig. 12 — Un dashboard de QA](/images/sessions/masterclass-qa-manual/qa_s4/fig12_qa_dashboard.png)
<span class="image-caption">**Fig. 12** — Un dashboard de QA, cu gadget-urile cele mai utile:</span>

- **Pie Chart (bug-uri pe prioritate sau severitate)**: arată imediat proporția defectelor critice.
- **Created vs. Resolved**: compară ritmul în care se raportează bug-uri cu ritmul în care se repară; dacă linia roșie e mereu deasupra, datoria de calitate crește.
- **Rezultatele execuției testelor (gadget Zephyr)**: câte teste au trecut, au picat, sunt blocate sau neexecutate în ciclul curent.
- **Filter Results**: lista concretă a bug-urilor deschise cu prioritate mare.

::: warning 🕵️ Ochiul de Tester: metrici care spun adevărul (și metrici care mint)
Un dashboard poate informa sau poate induce în eroare. „Am găsit 120 de bug-uri în Sprint” nu înseamnă automat o testare bună: poate fi vorba de 100 de defecte cosmetice și zero teste de securitate. Metricile utile pentru un QA arată **tendințe** și **riscuri**: rata de bug-uri redeschise (calitatea reparărilor), bug-uri găsite în producție față de cele găsite în testare (eficiența testării), procentul de cerințe fără teste (golurile de acoperire), vârsta medie a bug-urilor critice deschise. Evită metricile care pot fi „umflate” ușor, cum ar fi numărul de cazuri de test scrise.
:::

### 6.3 Inteligența artificială în Jira

În ecosistemul Atlassian actual, AI-ul este integrat nativ (Atlassian Intelligence și asistentul **Rovo**, în funcție de plan). Iar extensiile de Test Management, inclusiv Zephyr, au început să genereze cazuri de test pornind de la un Story. Un QA modern folosește aceste unelte pentru a câștiga timp:

- **Rezumate**: un Epic cu 80 de comentarii tehnice devine un rezumat de trei paragrafe din care afli rapid contextul.
- **Asistență la redactare**: un Bug Report scris în grabă poate fi reformulat mai clar și mai neutru.
- **Interogări în limbaj natural**: „arată-mi bug-urile critice deschise din Sprint-ul curent” este tradus automat în JQL, pe care apoi îl verifici.
- **Propuneri de cazuri de test**: un punct de plecare util, nu un produs final.

> 💡 **Știai că?** AI-ul nu testează în locul tău. Un model de limbaj propune teste „tipice” pornind de la textul Story-ului, dar nu cunoaște riscurile specifice ale produsului tău, istoricul de bug-uri sau ce s-a stricat luna trecută. Gândirea critică, cazurile-limită și responsabilitatea pentru rezultat rămân ale tale. Tratează sugestiile AI ca pe un coleg junior foarte rapid: îl asculți, dar verifici tot ce spune.

### 6.4 Recapitulare: ce am învățat în Sesiunea 4

- **Limbajul Agile**: Scrum (roluri, evenimente, artefacte), Kanban (flux continuu, limite WIP), Definition of Ready și Definition of Done.
- **Ierarhia Jira**: Epic → Story / Task / Bug → Sub-task, plus legăturile între tichete; criteriile INVEST și formatul Given–When–Then.
- **Ciclul de viață al bug-ului**: workflow, statusuri, anatomia unui Bug Report bun, diferența dintre severitate și prioritate, triajul.
- **Laboratorul propriu**: un proiect Scrum „OrangeHRM QA”, cu board personalizat pentru testare.
- **Test Management**: cazuri de test în Zephyr, trasabilitate, cicluri de execuție, bug-uri create direct din execuții; echivalențele cu TestRail.
- **Unelte de senior**: JQL, filtre salvate, dashboard-uri, AI folosit cu discernământ.

::: info 🧪 Exercițiu de reflexie: „Configurarea centrului de comandă”
Pentru a consolida noțiunile din această sesiune, intră în proiectul tău Jira și execută următoarele sarcini:

1. **Vânătorul de tichete**: scrie o interogare JQL care întoarce doar Story-urile din proiectul tău care nu sunt încă Done. Salveaz-o ca filtru, cu numele `OHRM – Story-uri deschise`.
2. **Managerul de calitate**: creează un dashboard numit `QA Metrics`. Adaugă un gadget Pie Chart alimentat de filtrul de mai sus, grupat după Status, și un gadget Filter Results pentru bug-urile cu prioritate High sau Highest.
3. **Exploratorul Zephyr**: scrie încă trei cazuri de test pentru Story-ul de resetare a parolei, leagă-le de Story, rulează-le într-un ciclu nou și marchează cel puțin un pas ca Fail, cu bug creat din execuție.
4. **Detectivul de goluri**: generează raportul de trasabilitate (Traceability) și identifică cerințele fără niciun caz de test asociat. Scrie, în două propoziții, ce risc reprezintă fiecare.
:::

> 💡 **Știai că?** Cunoașterea platformei Jira te transformă dintr-un simplu executant într-un strateg. Nu doar testezi, ci știi să îți dovedești munca, să arăți riscurile și să influențezi deciziile de livrare. În Sesiunea 5 vom învăța cum să alegem inteligent ce cazuri de test scriem, folosind tehnicile Blackbox.

---

## Capitolul Bonus: Când managementul muncii eșuează – trei povești reale 📚

::: info 🧠 Perspectivă
Am văzut în această sesiune că Jira și instrumentele de Test Management nu sunt doar „software de bifat tichete”, ci sistemul nervos al unei echipe. Cele trei povești de mai jos arată ce se întâmplă când acest sistem cade, când cerințele nu sunt gestionate sau când un produs este lansat fără ca cineva să asculte semnalele de calitate.
:::

### 7.1 Ziua în care Jira a dispărut (Atlassian, aprilie 2022)

Pe 5 aprilie 2022, aproximativ **775 de companii** clienți ai Atlassian s-au trezit că nu mai pot accesa Jira, Confluence și celelalte produse cloud. Pentru unele dintre ele, pana a durat până la **două săptămâni**. Cauza nu a fost un atac cibernetic, ci un script intern de mentenanță: echipa trebuia să dezactiveze o aplicație veche (legacy), dar scriptul a primit o listă de identificatori greșiți (ID-urile site-urilor clienților, în locul ID-urilor aplicației) și a rulat într-un mod care ștergea definitiv datele, nu doar le marca pentru ștergere. Atlassian a trebuit să refacă site-urile unul câte unul, din backup-uri.

- **Lecția pentru QA**: un script de mentenanță este tot cod și are nevoie de testare: dry-run pe un set mic de date, validarea datelor de intrare, verificarea că „șterge” înseamnă cu adevărat ce credem.
- **Lecția pentru organizare**: echipele afectate și-au dat seama cât de dependente sunt de un singur instrument. Multe și-au exportat ulterior periodic cerințele și cazurile de test critice.

> 💡 **Știai că?** În raportul public publicat după incident, Atlassian a explicat în detaliu cauza și a recunoscut că o problemă de comunicare între echipe a fost la originea listei greșite de ID-uri. Este un exemplu bun de analiză post-incident transparentă (post-mortem), o practică pe care o vei întâlni și în echipele de QA mature.

### 7.2 FBI Virtual Case File: 170 de milioane de dolari aruncați (2000–2005)

La începutul anilor 2000, FBI-ul a lansat proiectul **Virtual Case File (VCF)**, un sistem care trebuia să înlocuiască dosarele pe hârtie și aplicațiile învechite cu un sistem digital unic de gestionare a cazurilor. După aproximativ patru ani și circa **170 de milioane de dolari** cheltuiți, proiectul a fost abandonat în 2005. Analizele ulterioare au arătat probleme clasice: cerințe care se schimbau continuu, un document de specificații uriaș și instabil, lipsa unei arhitecturi clare și lipsa unui control al schimbărilor. Developerii construiau funcționalități pe baza unor cerințe care între timp fuseseră modificate.

![Foto 5 — Sediul FBI din Washington (J](/images/sessions/masterclass-qa-manual/photos/qa_s4_fbi.jpg)
<span class="image-caption">**Foto 5** — Sediul FBI din Washington (J. Edgar Hoover Building), unde urma să fie folosit sistemul Virtual Case File. Sursa: ajay_suresh, Wikimedia Commons, licență CC BY 2.0</span>

- **Lecția pentru QA**: exact asta rezolvă un backlog bine gestionat: cerințe mici, clare, cu Criterii de Acceptare, prioritizate și versionate. Fiecare modificare devine vizibilă, iar testele legate de cerință știu că trebuie actualizate.
- **Lecția Agile**: succesorul VCF, sistemul **Sentinel**, a fost finalizat în anii următori folosind o abordare mult mai incrementală, cu livrări frecvente.

### 7.3 Sistemul de salarizare Phoenix (Canada, 2016)

În februarie 2016, guvernul Canadei a lansat **Phoenix**, un sistem centralizat de salarizare pentru angajații federali, bazat pe o soluție comercială personalizată. Scopul era economisirea a zeci de milioane de dolari pe an. În realitate, sistemul a generat probleme de plată pentru o mare parte din funcționarii publici: salarii neplătite, plăți prea mici, plăți prea mari care trebuiau returnate. Rapoartele Auditorului General al Canadei au arătat că sistemul a fost lansat în ciuda unor probleme cunoscute, că o parte din funcționalități nu fuseseră testate complet și că a lipsit un proiect-pilot. Costul estimat pentru remedierea problemelor a ajuns la peste **2 miliarde de dolari canadieni**, iar guvernul a decis ulterior să înlocuiască sistemul.

![Foto 6 — Clădirea Centre Block de pe Parliament Hill, Ottawa](/images/sessions/masterclass-qa-manual/photos/qa_s4_parliament.jpg)
<span class="image-caption">**Foto 6** — Clădirea Centre Block de pe Parliament Hill, Ottawa. Problemele sistemului Phoenix au fost dezbătute ani la rând în Parlamentul Canadei. Sursa: Saffron Blaze, Wikimedia Commons, licență CC BY-SA 3.0</span>

- **Lecția pentru QA**: un raport de testare care spune „sunt riscuri majore” trebuie să ajungă la cei care decid lansarea, în termeni de business, nu doar ca un număr de bug-uri într-un dashboard. Criteriile de ieșire (Sesiunea 2) și Definition of Done au sens doar dacă sunt respectate.
- **Lecția pentru trasabilitate**: fiecare regulă de salarizare (ore suplimentare, sporuri, concedii) este o cerință care trebuie legată de teste. O matrice de trasabilitate cu „rânduri goale” ar fi arătat din timp unde era riscul.

::: info 🧪 Exercițiu de reflexie
Alege una dintre cele trei povești și imaginează-ți că ai fost QA Lead în proiect cu șase luni înainte de dezastru. Scrie trei tichete Jira (un Task, un Story și un Bug sau risc) pe care le-ai fi creat ca să previi problema. Pentru fiecare, scrie titlul, descrierea și Criteriile de Acceptare sau pașii de verificare.
:::


<InteractiveChallenge id="qa-s4-3" />
