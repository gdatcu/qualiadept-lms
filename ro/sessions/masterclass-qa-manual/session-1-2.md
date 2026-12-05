# Sesiunea 1.2: Cele 7 Principii ale Testării (Studiu Individual)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-1-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: De unde vin principiile și primele trei reguli de aur 📜

::: info 🧠 Perspectivă
În Sesiunea 1 am învățat de ce este nevoie de testare, cum se propagă o greșeală de la eroare la eșec și cum gândește un tester. Acest modul de studiu individual adaugă fundația teoretică pe care se sprijină tot restul cursului: cele șapte principii ale testării din programa ISTQB Foundation Level. Nu sunt simple definiții de memorat pentru examen. Sunt lecții plătite scump, în bugete depășite, lansări ratate și uneori chiar vieți omenești, de generațiile de ingineri dinaintea noastră. Ele ne temperează așteptările, ne protejează de promisiuni imposibile și ne ghidează strategia în fiecare proiect.
:::

### 1.1 Cum să studiezi acest modul

Modulul este conceput pentru a fi parcurs singur, în ritmul tău, în aproximativ 3–4 ore. Îți recomandăm:

- **Citește activ:** pentru fiecare principiu, notează un exemplu din viața ta, nu doar din software.
- **Fă exercițiile pe hârtie:** creierul reține mult mai bine ce scrii de mână.
- **Rezolvă testul de la final:** întrebările sunt în stilul examenului ISTQB. Dacă greșești o întrebare, recitește subcapitolul corespunzător.
- **Revino la el înainte de examen:** principiile apar în aproape fiecare examen de certificare, uneori direct, alteori ascunse în scenarii.

![Fig. 1 — Cele 7 principii ale testării (ISTQB CTFL v4.0)](/images/sessions/masterclass-qa-manual/qa_s1_2/fig01_seven_principles.png)
<span class="image-caption">**Fig. 1** — Cele 7 principii ale testării (ISTQB CTFL v4.0):</span>

- **Primele trei (albastru):** ne spun ce poate și ce nu poate face testarea, și când trebuie să înceapă.
- **Următoarele două (portocaliu):** ne spun unde să căutăm și cum să ne păstrăm testele eficiente.
- **Ultimele două (verde):** ne amintesc că testarea servește întotdeauna un context și o nevoie reală.

### 1.2 Principiul 1: Testarea arată prezența defectelor, nu absența lor

**Ce spune:** Testarea poate demonstra că există defecte: atunci când un test pică, avem dovada. Oricât am testa însă, nu putem dovedi că un software nu mai are niciun defect.

**De ce este adevărat:** Fiecare test verifică doar o combinație concretă de date și condiții. Faptul că 5.000 de teste au trecut ne spune doar că în acele 5.000 de situații sistemul s-a comportat corect. Nu ne spune nimic sigur despre situația 5.001.

**Ce înseamnă în practică:**

- Testarea **reduce probabilitatea** ca defecte nedescoperite să rămână în produs, dar nu o aduce la zero.
- Raportul de testare nu spune niciodată „aplicația nu are bug-uri”, ci „în limitele testelor executate, nu am găsit defecte critice deschise”.
- Un tester profesionist nu promite „zero defecte”. Promite transparență: ce a testat, ce nu a testat și ce riscuri rămân.

Ideea are un părinte celebru. Informaticianul olandez Edsger W. Dijkstra a formulat-o la o conferință NATO despre tehnicile de inginerie software din 1969, într-o frază care a devenit unul dintre cele mai citate aforisme ale domeniului: testarea programelor poate fi folosită ca să arate prezența bug-urilor, dar niciodată ca să arate absența lor.

![Foto 1 — Edsger W. Dijkstra, informatician olandez, în 2002](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_dijkstra.jpg)
<span class="image-caption">**Foto 1** — Edsger W. Dijkstra, autorul ideii că testarea arată prezența defectelor, nu absența lor. Sursa: Hamilton Richards, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: tip 💡 Analogia QualiAdept: „Detectorul de metale de pe plajă”
Un căutător cu detector de metale străbate o plajă și găsește trei monede. Asta dovedește că pe plajă există monede. Dacă la a doua tură nu mai găsește nimic, înseamnă că plaja e curată? Nu. Poate a trecut pe lângă ele, poate sunt îngropate prea adânc, poate detectorul lui nu reacționează la aluminiu. Tot ce poate spune cinstit este: „Pe traseul pe care l-am parcurs, cu acest detector, la această adâncime, nu am mai găsit nimic.” Exact așa sună și un raport de testare onest.
:::

### 1.3 Principiul 2: Testarea exhaustivă este imposibilă

**Ce spune:** Să testăm toate combinațiile posibile de date de intrare, precondiții și căi prin aplicație este imposibil, cu excepția cazurilor triviale.

**Un calcul care te convinge:** Să luăm un formular simplu de înregistrare din OrangeHRM:

- Prenume: să zicem doar 50 de valori „interesante” (litere, diacritice, cratimă, apostrof, lungimi diferite).
- Nume: tot 50 de valori.
- Data nașterii: aproximativ 36.500 de zile posibile într-un interval de 100 de ani.
- Țara: aproximativ 195 de opțiuni.
- Tip de angajat: 4 opțiuni.

Numai aceste cinci câmpuri dau 50 × 50 × 36.500 × 195 × 4 ≈ **71 de miliarde** de combinații. Dacă un tester ar executa un test pe secundă, 24 de ore din 24, i-ar trebui peste 2.000 de ani. Și nu am pus la socoteală browserele, dispozitivele, rolurile de utilizator, ordinea în care sunt completate câmpurile sau pierderea conexiunii.

![Fig. 2 — Explozia combinatorie: de ce nu putem testa totul](/images/sessions/masterclass-qa-manual/qa_s1_2/fig02_exhaustive.png)
<span class="image-caption">**Fig. 2** — Explozia combinatorie: de ce nu putem testa totul:</span>

- **Barele:** Numărul de combinații crește multiplicativ cu fiecare câmp adăugat.
- **Scara verticală:** Este logaritmică; fiecare treaptă înseamnă de zece ori mai mult.
- **Linia roșie:** Capacitatea realistă a unei echipe de testare într-un sprint.
- **Concluzia:** Fără tehnici de selecție, diferența dintre „posibil” și „necesar” este de miliarde de ori.

**Soluția QualiAdept:** În loc să încercăm imposibilul, folosim:

- **Analiza riscului și prioritizarea** (Sesiunea 1, Capitolul 4): testăm mai mult acolo unde impactul unui eșec este mai mare.
- **Tehnici de proiectare a testelor** (Sesiunea 5): partiționarea în clase de echivalență și analiza valorilor-limită reduc miliardele de combinații la câteva zeci de teste bine alese, care acoperă inteligent spațiul de intrare.
- **Criterii clare de ieșire** (Sesiunea 2): stabilim dinainte când testarea este „suficientă” pentru contextul nostru.

### 1.4 Principiul 3: Testarea timpurie economisește timp și bani

**Ce spune:** Activitățile de testare, statică și dinamică, trebuie să înceapă cât mai devreme în ciclul de dezvoltare. Defectele eliminate devreme nu mai produc defecte derivate mai târziu.

**De ce funcționează:** Am văzut în Sesiunea 1 curba „1 – 10 – 100 – 1.000+”. O cerință ambiguă descoperită la un review costă câteva minute de discuție. Aceeași ambiguitate descoperită după ce codul a fost scris, testat, documentat și lansat poate costa zile de muncă, patch-uri de urgență și clienți supărați. În plus, un defect din cerințe se „multiplică”: el generează defecte în design, în cod, în cazurile de test și în documentația utilizatorului.

**Ce înseamnă în practică (Shift Left):**

- Testerul participă la discuțiile despre cerințe și user story-uri și pune întrebări incomode din prima zi.
- Cazurile de test sunt scrise în paralel cu dezvoltarea, nu după.
- Se fac review-uri ale cerințelor, designului și codului (testarea statică, Sesiunea 3).
- În echipele Agile, criteriile de acceptare sunt discutate de dezvoltator, tester și Product Owner împreună, înainte de implementare.

::: warning 🕵️ Ochiul de Tester: o întrebare care salvează un sprint
User story-ul spune: „Ca manager HR, vreau să pot exporta lista angajaților.” Testerul întreabă, în ședința de rafinare (refinement), înainte ca cineva să scrie cod:

- În ce format: CSV, Excel, PDF?
- Toți angajații sau doar cei filtrați pe ecran?
- Ce se întâmplă cu angajații inactivi?
- Ce câmpuri conțin date personale care nu ar trebui exportate (CNP, salariu)?
- Câți angajați are cel mai mare client: 50 sau 50.000? Durează exportul 2 secunde sau 20 de minute?

Fiecare dintre aceste întrebări, pusă înainte de implementare, a costat 30 de secunde. Aceeași întrebare pusă după lansare ar fi însemnat o cerință nouă, o reimplementare și, poate, o problemă de conformitate GDPR.
:::

::: info 🧪 Exercițiu de reflexie
1. Calculează câte combinații are un formular cu: gen (3 opțiuni), județ (42 de opțiuni), vârstă (0–120) și accept newsletter (da/nu).
2. Dacă ai timp pentru doar 30 de teste, ce criterii ai folosi ca să le alegi?
3. Gândește-te la ultima ta experiență neplăcută cu o aplicație. În ce fază ar fi putut fi prins defectul cel mai ieftin?
:::

---

## Capitolul 2: Principiile 4–7 – unde căutăm, cum ne păstrăm ascuțiți și pentru cine testăm 🎯

::: info 🧠 Perspectivă
Primele trei principii ne-au spus limitele testării și momentul în care trebuie să înceapă. Următoarele patru sunt mai „tactice”: ne arată unde se ascund de obicei defectele, de ce testele vechi își pierd puterea, de ce nu există o rețetă universală și de ce un produs fără bug-uri poate fi totuși un eșec. Împreună, ele explică de ce testarea este o meserie care cere judecată, nu doar execuție mecanică.
:::

### 2.1 Principiul 4: Defectele se grupează (Defect clustering)

**Ce spune:** Un număr mic de componente ale sistemului conține, de obicei, cea mai mare parte a defectelor descoperite sau a eșecurilor din producție.

**Legătura cu principiul lui Pareto:** Economistul italian Vilfredo Pareto a observat, la sfârșitul secolului al XIX-lea, că aproximativ 80% din pământurile Italiei aparțineau unui procent de circa 20% din populație. Regula „80/20” a fost apoi generalizată, ca observație empirică, în multe domenii. În software, distribuția exactă diferă de la proiect la proiect, dar tendința se confirmă des: câteva module „fierbinți” adună majoritatea defectelor.

![Foto 2 — Vilfredo Pareto, economist și sociolog italian](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_pareto.jpg)
<span class="image-caption">**Foto 2** — Vilfredo Pareto, al cărui nume îl poartă regula 80/20. Sursa: autor necunoscut, Wikimedia Commons, licență domeniu public</span>

**De ce se grupează defectele:**

- **Complexitatea:** Modulele cu logică de business complicată (calcul salarial, taxe, rezervări) au mai multe locuri în care se poate greși.
- **Schimbările frecvente:** Codul modificat des, de mulți oameni, acumulează defecte.
- **Codul moștenit (legacy):** Părți vechi, slab documentate, pe care nimeni nu le mai înțelege pe deplin.
- **Integrările:** Locurile în care sistemul comunică cu alte sisteme (plăți, curierat, API-uri externe).
- **Presiunea și experiența:** Module scrise în grabă sau de membri noi ai echipei.

![Fig. 3 — Gruparea defectelor: diagrama Pareto pentru modulele OrangeHRM (date ilustrative)](/images/sessions/masterclass-qa-manual/qa_s1_2/fig03_pareto.png)
<span class="image-caption">**Fig. 3** — Gruparea defectelor: diagrama Pareto pentru modulele OrangeHRM (date ilustrative):</span>

- **Barele:** Numărul de defecte găsite în fiecare modul, ordonate descrescător.
- **Linia portocalie:** Procentul cumulat al defectelor.
- **Zona marcată:** Primele două module, adică aproximativ 20% din aplicație, adună aproape 70% din defecte.
- **Decizia QA:** Mai mult timp de testare și mai multe teste de regresie pentru modulele „Leave” și „Payroll”.

**Ce înseamnă în practică:** Când găsești un bug într-o zonă, nu pleca imediat de acolo: probabilitatea să mai găsești și altele în apropiere este mare. Folosește istoricul defectelor din Jira ca să decizi unde concentrezi testele de regresie.

### 2.2 Principiul 5: Testele se uzează (Tests wear out) – paradoxul pesticidelor

**Ce spune:** Dacă aceleași teste sunt repetate de foarte multe ori, ele devin tot mai puțin eficiente în a detecta defecte noi. În versiunile mai vechi ale programei, principiul se numea „paradoxul pesticidelor” (Pesticide paradox), expresie folosită de Boris Beizer; în CTFL v4.0 apare ca „testele se uzează”.

**Analogia de la care a pornit numele:** Când un fermier folosește ani la rând același pesticid, insectele care supraviețuiesc dezvoltă rezistență, iar pesticidul își pierde efectul. În software, „insectele” nu devin rezistente, dar defectele pe care testele vechi le puteau prinde au fost deja reparate, iar defectele noi apar exact în locurile pe care testele vechi nu le ating.

![Foto 3 — Avion utilitar care pulverizează pesticide peste un câmp](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_cropduster.jpg)
<span class="image-caption">**Foto 3** — Pulverizarea repetată a aceluiași pesticid: imaginea din spatele „paradoxului pesticidelor”. Sursa: Trajcinema, Wikimedia Commons, licență CC BY 4.0</span>

![Fig. 4 — Testele se uzează: defecte noi găsite pe sprint, cu teste neschimbate vs. teste reîmprospătate](/images/sessions/masterclass-qa-manual/qa_s1_2/fig04_pesticide.png)
<span class="image-caption">**Fig. 4** — Testele se uzează: defecte noi găsite pe sprint, cu teste neschimbate vs. teste reîmprospătate (date ilustrative):</span>

- **Linia gri:** Aceeași suită de teste, rulată sprint de sprint, găsește tot mai puține defecte noi.
- **Linia verde:** Suita revizuită periodic, cu teste noi și date noi, continuă să găsească defecte.
- **Concluzia:** „0 defecte găsite” poate însemna un produs bun, dar poate însemna și teste uzate.

**Soluțiile:**

- Revizuiește periodic cazurile de test și actualizează-le când se schimbă aplicația.
- Adaugă teste noi pentru funcționalități noi și pentru zonele în care s-au găsit recent defecte.
- Variază datele de test și ordinea pașilor.
- Combină testele scrise cu sesiuni de testare exploratorie.
- **Atenție la nuanță:** testele de regresie automate repetate au totuși o valoare enormă. Ele confirmă că nu s-a stricat ce mergea. Problema apare doar când ne bazăm *numai* pe ele ca să găsim defecte noi.

### 2.3 Principiul 6: Testarea depinde de context

**Ce spune:** Nu există o abordare universală a testării. Testarea se face diferit în contexte diferite.

**Ce înseamnă „context”:** domeniul de business, riscurile, legislația, tehnologia, metodologia de lucru (Agile sau secvențială), bugetul, termenele, experiența echipei și așteptările utilizatorilor.

![Fig. 5 — Testarea depinde de context: același principiu, rigoare diferită](/images/sessions/masterclass-qa-manual/qa_s1_2/fig05_context.png)
<span class="image-caption">**Fig. 5** — Testarea depinde de context: același principiu, rigoare diferită:</span>

- **Stânga:** Site-ul de prezentare al unei florării: testare rapidă, centrată pe aspect și formularul de contact.
- **Mijloc:** Magazinul online și aplicația HR: testare funcțională extinsă, performanță, securitate de bază, regresie.
- **Dreapta:** Software bancar, medical sau aeronautic: standarde obligatorii, trasabilitate completă, audit extern, documentație formală.

| Context | Ce contează cel mai mult | Exemplu de rigoare |
|---|---|---|
| Joc pe mobil | Experiența, performanța pe dispozitive diverse | Testare exploratorie, beta publică |
| Magazin online | Coșul, plățile, stocurile, vârfurile de trafic | Teste de regresie, teste de încărcare înainte de Black Friday |
| Aplicație HR (OrangeHRM) | Corectitudinea datelor, permisiunile, confidențialitatea | Teste pe roluri, verificări în baza de date, GDPR |
| Software medical | Siguranța pacientului | Standarde de reglementare, trasabilitate cerință–test, audit |

### 2.4 Principiul 7: Iluzia absenței erorilor (Absence-of-defects fallacy)

**Ce spune:** Este greșit să credem că verificarea software-ului garantează succesul unui sistem. Chiar dacă găsim și reparăm toate defectele cunoscute, sistemul poate fi totuși un eșec: dacă este greu de folosit, dacă nu răspunde nevoii reale a utilizatorilor sau dacă este inferior concurenței.

**Legătura cu Sesiunea 1:** Este diferența dintre verificare (am construit produsul corect?) și validare (am construit produsul potrivit?). Un produs poate trece de verificare, respectând fiecare rând din specificație, și totuși să pice la validare.

::: tip 💡 Analogia QualiAdept: „Cea mai sigură mașină pe care nu o cumpără nimeni”
O fabrică construiește o mașină perfectă din punct de vedere tehnic: fiecare șurub respectă desenul, fiecare test de siguranță este trecut. Dar mașina are o singură ușă, în spate, consumă 25 de litri la sută și costă cât o casă. Nu are niciun „defect” față de specificație, dar nimeni nu o vrea. Calitatea nu înseamnă doar absența bug-urilor tehnice, ci satisfacerea nevoii reale a utilizatorului.

**Cum ne protejăm de această iluzie:**

- Participăm la validarea cerințelor împreună cu utilizatorii reali sau cu reprezentanții lor.
- Facem testare de acceptare cu utilizatori (UAT) și testare de uzabilitate.
- Raportăm nu doar defecte, ci și observații de uzabilitate („funcționează, dar utilizatorul are nevoie de 9 clicuri pentru o operație zilnică”).
:::

::: warning 🕵️ Ochiul de Tester: cele 7 principii într-o singură zi de lucru
Lucrezi pe modulul „Leave” din OrangeHRM:

- **Dimineața**, managerul te întreabă: „Poți garanta că nu mai sunt bug-uri?” Răspunzi cu principiul 1 și prezinți ce ai acoperit și ce riscuri rămân.
- **La planificare**, îți dai seama că nu poți testa toate combinațiile de tipuri de concediu, perioade și roluri (principiul 2), așa că alegi pe bază de risc.
- **La rafinarea unui story nou**, ceri clarificări despre zilele de sărbătoare legală înainte de implementare (principiul 3).
- **Analizând Jira**, vezi că modulul „Leave” are de trei ori mai multe defecte decât restul și îi aloci mai mult timp (principiul 4).
- **Observi** că suita de regresie nu a mai găsit nimic de patru sprinturi și adaugi scenarii pentru anul bisect și schimbarea orei (principiul 5).
- **Știi** că pentru un client din sănătate cerințele de audit sunt mai stricte decât pentru o firmă mică (principiul 6).
- **La demo**, observi că managerii nu găsesc butonul de aprobare și raportezi o problemă de uzabilitate, chiar dacă „funcționează” (principiul 7).
:::

::: info 🧪 Exercițiu de reflexie
Pentru fiecare afirmație, scrie numărul principiului care o contrazice sau o explică:

1. „Am rulat aceeași suită de 400 de teste timp de un an și nu a mai găsit nimic, deci aplicația e perfectă.”
2. „Testăm la fel aplicația de facturare și site-ul de prezentare, ca să economisim timp.”
3. „Lăsăm testerii să intre în proiect după ce e gata codul.”
4. „Am reparat toate cele 2.000 de bug-uri, deci lansarea va fi un succes.”
5. „Vom testa toate combinațiile posibile ca să fim siguri.”
:::

---


<InteractiveChallenge id="qa-s1p2-1" />

## Capitolul 3: QA vs. QC vs. testare – cine ce face în lumea calității 🏭

::: info 🧠 Perspectivă
Pe piața muncii, termenii „QA” și „tester” sunt folosiți aproape ca sinonime. Te angajezi ca „QA Tester” sau „QA Engineer” și, în primele luni, execuți mai ales teste. Tehnic însă, Asigurarea Calității și Controlul Calității sunt lucruri diferite, iar ISTQB face distincția clar. Să o înțelegem, pentru că ea apare la examen, la interviuri și, mai ales, în felul în care îți poți construi cariera de la „execut teste” la „îmbunătățesc procesul”.
:::

### 3.1 Managementul calității: umbrela

**Managementul calității (Quality Management)** cuprinde toate activitățile prin care o organizație își dirijează și își controlează calitatea. Sub această umbrelă stau două familii de activități: asigurarea calității și controlul calității.

![Fig. 6 — Managementul calității, QA, QC și testarea](/images/sessions/masterclass-qa-manual/qa_s1_2/fig06_qm_qa_qc.png)
<span class="image-caption">**Fig. 6** — Managementul calității, QA, QC și testarea:</span>

- **Cercul exterior:** Managementul calității, adică umbrela care cuprinde totul.
- **Stânga (QA):** Orientat pe proces și pe prevenire.
- **Dreapta (QC):** Orientat pe produs și pe corectare.
- **În interiorul QC:** Testarea, cea mai importantă formă de control al calității.
- **Săgeata dintre ele:** Rezultatele testelor alimentează atât QC (repararea defectelor), cât și QA (îmbunătățirea procesului).

### 3.2 Asigurarea calității (QA – Quality Assurance)

- **Orientare:** pe **proces**.
- **Obiectiv:** prevenirea defectelor, adică un proces bun produce un produs bun.
- **Activități tipice:** definirea proceselor și a standardelor (de exemplu standarde de codare, „Definition of Done”), alegerea și configurarea instrumentelor (Jira, TestRail, Zephyr Scale), instruirea echipei, audituri de proces, analiza cauzelor rădăcină și retrospectivele.
- **Natura:** **proactivă și preventivă**.
- **Cine:** toată echipa, nu doar testerii. Calitatea este responsabilitatea tuturor.

### 3.3 Controlul calității (QC – Quality Control)

- **Orientare:** pe **produs**.
- **Obiectiv:** găsirea defectelor într-un produs deja construit (sau într-un produs de lucru, de exemplu o cerință), înainte să ajungă la client.
- **Activități tipice:** testarea (statică și dinamică), review-urile, inspecțiile, simulările, prototipurile.
- **Natura:** **corectivă**.
- **Cine:** în principal testerii, dar și dezvoltatorii (testele unitare, code review-urile).

| Criteriu | QA – Asigurarea calității | QC – Controlul calității |
|---|---|---|
| Orientare | Proces | Produs |
| Scop | Prevenirea defectelor | Detectarea și corectarea defectelor |
| Natura | Proactivă | Reactivă / corectivă |
| Exemple | Standarde, training, audituri de proces, retrospective | Execuția testelor, review-uri, inspecții |
| Întrebarea | „Lucrăm corect?” | „Produsul este corect?” |
| Responsabil | Toată organizația | Testeri și dezvoltatori, pe produse concrete |

::: tip 💡 Analogia QualiAdept: „Fabrica de prăjituri”
Asigurarea calității înseamnă rețeta perfectă, bucătari care poartă mănuși, ingrediente proaspete verificate la recepție și cuptoare calibrate la temperatura corectă: ne asigurăm că procesul va produce o prăjitură bună. Controlul calității înseamnă să guști prăjitura după ce iese din cuptor și să verifici dacă e arsă, dacă e destul de dulce și dacă arată bine, înainte s-o dai clientului. Iar dacă descoperi că prăjiturile ies arse în fiecare vineri, nu te mulțumești să le arunci: afli că vinerea cuptorul nu este calibrat și repari procesul. În acel moment, rezultatele controlului au alimentat asigurarea calității.
:::

### 3.4 Unde se află testarea și ce roluri există

Testarea este o formă de control al calității. Programa CTFL v4.0 descrie două roluri principale:

- **Rolul de management al testării (Test management role):** responsabil de procesul de testare, de echipă și de coordonarea activităților: planificare, monitorizare, control, raportare. În proiectele tradiționale îl are un Test Manager; în echipele Agile, unele dintre aceste sarcini sunt preluate de echipă.
- **Rolul de testare (Testing role):** responsabil de partea inginerească și tehnică: analiza, proiectarea, implementarea și execuția testelor.

Aceeași persoană poate avea ambele roluri, în momente diferite. În cariera ta vei porni probabil cu rolul de testare și, pe măsură ce câștigi experiență, vei prelua tot mai multe sarcini din rolul de management și din zona de asigurare a calității.

::: warning 🕵️ Ochiul de Tester: de la QC la QA în trei pași
În ultimele trei sprinturi, în OrangeHRM s-au raportat 11 defecte legate de formatul datelor calendaristice (zi/lună inversate).

1. **QC:** Raportezi și retestezi fiecare defect. Produsul se repară, dar problema reapare.
2. **Analiza cauzei rădăcină:** Observi că fiecare dezvoltator formatează datele în felul lui; nu există o componentă comună și nici un standard.
3. **QA:** Propui la retrospectivă o regulă de echipă (o singură funcție de formatare a datelor, folosită peste tot), un punct nou în checklist-ul de code review și un set standard de date de test pentru formate de dată. În sprintul următor, numărul acestor defecte scade la zero.
:::

::: info 🧪 Exercițiu de reflexie
Clasifică fiecare activitate ca QA sau QC:

1. Execuția a 50 de cazuri de test pe modulul „Recruitment”.
2. Introducerea unui template obligatoriu pentru rapoartele de bug.
3. Un review al documentului de cerințe pentru modulul „Leave”.
4. Un curs intern despre tehnicile de testare pentru întreaga echipă.
5. O retrospectivă în care echipa decide să scrie criteriile de acceptare înainte de estimare.
:::

---

## Capitolul 4: Independența testării, în profunzime 🔍

::: info 🧠 Perspectivă
În Sesiunea 1 am prezentat pe scurt scara independenței. Aici răspundem la întrebarea „de ce?” și la întrebarea mai grea „cât de multă independență ne trebuie?”. Ambele apar frecvent la examen, adesea sub forma unor scenarii în care trebuie să alegi varianta cea mai potrivită pentru un context dat.
:::

### 4.1 De ce nu e bine ca autorul să fie singurul tester

Răspunsul vine din psihologie: **confirmation bias**. Oamenii caută, aproape automat, dovezi care le confirmă convingerile. Un dezvoltator va rula codul pe „Happy Path”, ca să arate că funcționează. Un tester independent va încerca rute neobișnuite, ca să afle dacă se poate strica. Nu e vorba de competență, ci de unghi: autorul cunoaște intenția, testerul independent vede doar rezultatul.

Programa ISTQB menționează că autorii pot găsi eficient multe defecte în propriul cod, mai ales prin testarea unitară; independența nu înlocuiește familiaritatea, ci o completează.

### 4.2 Treptele independenței, cu exemple

| Nivel | Cine testează | Exemplu în proiectul OrangeHRM | Punct forte | Punct slab |
|---|---|---|---|---|
| 0 | Autorul | Dezvoltatorul își scrie testele unitare | Rapid, cunoaște codul | Confirmation bias |
| 1 | Un coleg din echipă | Un alt dezvoltator face code review și testează story-ul | Ochi proaspeți, același context | Aceeași mentalitate tehnică |
| 2 | Echipa QA din organizație | Echipa QualiAdept face testarea de sistem și de regresie | Mentalitate de tester, cunoaște produsul | Poate apărea „noi vs. ei” |
| 3 | O organizație externă | O firmă de securitate face un test de penetrare | Obiectivitate maximă, expertiză rară | Context de business redus, cost mai mare |

![Fig. 7 — Cât de multă independență? Echilibrul dintre obiectivitate și context](/images/sessions/masterclass-qa-manual/qa_s1_2/fig07_independence_tradeoff.png)
<span class="image-caption">**Fig. 7** — Cât de multă independență? Echilibrul dintre obiectivitate și context:</span>

- **Curba albastră:** Obiectivitatea și capacitatea de a găsi defecte „invizibile” pentru autor cresc cu independența.
- **Curba portocalie:** Cunoașterea contextului și viteza comunicării scad cu independența.
- **Zona verde:** Majoritatea proiectelor obțin cel mai bun rezultat combinând mai multe niveluri, nu alegând unul singur.

### 4.3 Avantaje și dezavantaje (formularea de examen)

**Avantaje ale independenței:**

- Testerii independenți tind să recunoască alte tipuri de eșecuri și defecte decât autorii, pentru că au experiențe, perspective și biasuri diferite.
- Pot verifica, contesta sau infirma ipotezele făcute de stakeholderi în timpul specificării și implementării.

**Dezavantaje ale independenței:**

- Testerii pot fi izolați de echipa de dezvoltare, ceea ce duce la lipsă de colaborare, probleme de comunicare sau o relație adversarială.
- Dezvoltatorii își pot pierde simțul responsabilității pentru calitate („oricum testează QA-ul”).
- Testerii independenți pot fi văzuți ca un „blocaj” (bottleneck) sau pot fi învinovățiți pentru întârzieri.

::: tip 💡 Analogia QualiAdept: „Arbitrul de meci”
Ai încredere ca un meci de fotbal să fie arbitrat de antrenorul uneia dintre echipe? Probabil nu, oricât de cinstit ar fi. Un arbitru din afară are mai puține motive să vadă ce vrea să vadă. Dar un arbitru care n-a văzut niciodată un meci de fotbal, oricât de neutru ar fi, va lua decizii proaste. Testarea are nevoie de același echilibru: suficient de departe ca să fie obiectivă, suficient de aproape ca să înțeleagă jocul.
:::

::: info 🧪 Exercițiu de reflexie
Pentru fiecare situație, alege nivelul de independență potrivit și justifică în una-două propoziții:

1. O funcție internă care calculează inițialele unui angajat din nume și prenume.
2. Modulul de calcul al salariilor, înainte de prima lansare la un client mare.
3. Securitatea portalului de autentificare al unei bănci.
4. Un prototip care va fi arătat clientului mâine dimineață.
:::

---


<InteractiveChallenge id="qa-s1p2-2" />

## Capitolul 5: Recapitulare și test de autoevaluare în stil ISTQB ✅

::: info 🧠 Perspectivă
Ai parcurs cele 7 principii, distincția dintre QA și QC și nivelurile de independență. Acest capitol te ajută să verifici ce ai reținut. Rezolvă testul fără să te uiți înapoi, apoi verifică răspunsurile. Sub 8 răspunsuri corecte din 12? Recitește capitolele indicate în explicații.
:::

### 5.1 Recapitulare într-un tabel

| # | Principiul | Pe scurt | Ce faci concret |
|---|---|---|---|
| 1 | Prezența, nu absența defectelor | Testele arată că există bug-uri, nu că nu există | Raportezi onest acoperirea și riscurile rămase |
| 2 | Testarea exhaustivă este imposibilă | Combinațiile sunt practic infinite | Prioritizezi pe risc și folosești tehnici de proiectare |
| 3 | Testarea timpurie economisește | Defectele găsite devreme sunt ieftine | Participi la cerințe și review-uri |
| 4 | Defectele se grupează | Puține module adună multe defecte | Concentrezi testele pe zonele „fierbinți” |
| 5 | Testele se uzează | Testele repetate găsesc tot mai puțin | Revizuiești și reîmprospătezi suitele |
| 6 | Testarea depinde de context | Nu există rețetă universală | Adaptezi rigoarea la domeniu și risc |
| 7 | Iluzia absenței erorilor | Fără bug-uri nu înseamnă util | Validezi nevoia reală, testezi uzabilitatea |

### 5.2 Test de autoevaluare

1. Un manager îți cere să confirmi în scris că aplicația „nu mai are niciun defect”. Ce principiu face imposibilă această confirmare?
   a) Testarea depinde de context  b) Testarea arată prezența defectelor, nu absența lor  c) Defectele se grupează  d) Testele se uzează
2. O echipă rulează de un an aceeași suită de regresie și nu mai găsește defecte noi, deși clienții raportează probleme. Ce principiu descrie situația?
   a) Testele se uzează  b) Testarea timpurie  c) Iluzia absenței erorilor  d) Testarea exhaustivă este imposibilă
3. Care afirmație descrie cel mai bine asigurarea calității (QA)?
   a) Execuția testelor pe produsul final  b) Activitate orientată pe proces, cu scop preventiv  c) Repararea defectelor raportate  d) Activitate făcută exclusiv de testeri
4. Ce activitate este un exemplu de control al calității (QC)?
   a) Definirea standardelor de codare  b) Instruirea echipei  c) Un review al documentului de cerințe  d) Alegerea instrumentului de management al testelor
5. După analiza rapoartelor, se constată că 3 din 15 module conțin 75% din defecte. Ce principiu se confirmă?
   a) Defectele se grupează  b) Testarea depinde de context  c) Testele se uzează  d) Testarea timpurie economisește
6. Un produs respectă integral specificația, dar utilizatorii îl abandonează pentru că este greu de folosit. Ce principiu ilustrează situația?
   a) Testarea exhaustivă este imposibilă  b) Prezența defectelor  c) Iluzia absenței erorilor  d) Defectele se grupează
7. Care este principalul dezavantaj al unui nivel foarte ridicat de independență?
   a) Testerii găsesc mai puține defecte  b) Testerii pot fi izolați de echipa de dezvoltare  c) Testarea devine mai ieftină  d) Dezvoltatorii devin mai responsabili
8. Care este cel mai scăzut nivel de independență?
   a) Testarea făcută de o firmă externă  b) Testarea făcută de un coleg dezvoltator  c) Testarea făcută de autorul codului  d) Testarea făcută de echipa QA
9. O firmă care face software pentru dispozitive medicale aplică mult mai multă documentație și trasabilitate decât o firmă de jocuri. Ce principiu se aplică?
   a) Testarea depinde de context  b) Testele se uzează  c) Defectele se grupează  d) Testarea timpurie
10. Ce înseamnă „Shift Left”?
    a) Mutarea testerilor în altă echipă  b) Începerea activităților de testare cât mai devreme  c) Testarea doar în producție  d) Reducerea numărului de teste
11. Un formular are 6 câmpuri cu câte 100 de valori posibile fiecare. Cum ar trebui să procedeze echipa?
    a) Să testeze toate cele 10¹² combinații  b) Să folosească analiza riscului și tehnici de proiectare a testelor  c) Să nu testeze formularul  d) Să testeze doar în producție
12. Care afirmație despre rezultatele testelor este corectă?
    a) Sunt folosite doar de QC  b) Sunt folosite doar de QA  c) Sunt folosite atât pentru repararea defectelor (QC), cât și pentru îmbunătățirea procesului (QA)  d) Nu au legătură cu QA

### 5.3 Răspunsuri și explicații

| Întrebare | Răspuns | Explicație |
|---|---|---|
| 1 | b | Testarea nu poate demonstra absența defectelor (Cap. 1.2) |
| 2 | a | Testele repetate își pierd eficiența (Cap. 2.2) |
| 3 | b | QA este orientată pe proces și preventivă (Cap. 3.2) |
| 4 | c | Review-ul este o activitate de testare statică, deci QC (Cap. 3.3) |
| 5 | a | Gruparea defectelor (Cap. 2.1) |
| 6 | c | Iluzia absenței erorilor (Cap. 2.4) |
| 7 | b | Izolarea și comunicarea dificilă (Cap. 4.3) |
| 8 | c | Autorul își testează singur codul: nivelul 0 (Cap. 4.2) |
| 9 | a | Testarea depinde de context (Cap. 2.3) |
| 10 | b | Testarea timpurie (Cap. 1.4) |
| 11 | b | Testarea exhaustivă este imposibilă (Cap. 1.3) |
| 12 | c | Rezultatele testelor alimentează QC și QA (Cap. 3.1) |

> 💡 **Știai că?** La examenul ISTQB Foundation Level, multe întrebări despre principii nu numesc principiul. Descriu un scenariu și te întreabă ce se întâmplă. Antrenează-te să recunoști principiul „ascuns” în poveste, exact ca în testul de mai sus.

---

## Capitolul Bonus: Trei povești în care principiile au fost ignorate 🧯

::: info 🧠 Perspectivă
Principiile pot părea abstracte până când le vezi încălcate în lumea reală. Iată trei incidente celebre, fiecare legat de unul sau mai multe principii: un procesor care greșea la împărțire, o problemă de calendar care a mobilizat lumea întreagă și o eroare de rotunjire cu urmări tragice.
:::

### B.1 Bug-ul Pentium FDIV (1994): câteva celule lipsă dintr-un tabel

În 1994, profesorul de matematică Thomas Nicely a observat că procesorul Intel Pentium dădea rezultate ușor greșite la anumite împărțiri în virgulă mobilă. Cauza: unitatea de împărțire folosea un tabel de valori precalculate, iar câteva intrări din tabel lipseau. Erorile apăreau rar și doar pentru anumite combinații de numere, dar odată ce problema a devenit publică, presiunea clienților a fost uriașă. Intel a oferit în cele din urmă înlocuirea procesoarelor afectate și a înregistrat o pierdere de aproximativ 475 de milioane de dolari.

![Foto 4 — Un procesor Intel Pentium din prima generație](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_pentium.jpg)
<span class="image-caption">**Foto 4** — Procesor Intel Pentium din prima generație, familia afectată de defectul FDIV. Sursa: Konstantin Lanzet, Wikimedia Commons, licență CC BY-SA 3.0</span>

- **Principiul 2:** Nimeni nu poate testa toate împărțirile posibile; combinațiile afectate erau rare.
- **Principiul 1:** Milioane de calcule corecte nu dovedeau absența defectului.
- **Lecția:** Când testarea exhaustivă este imposibilă, analiza riscului și tehnicile sistematice (de exemplu verificarea fiecărei intrări din tabel) sunt singura apărare.

### B.2 Y2K, problema anului 2000 (1999–2000): un defect anunțat cu decenii înainte

Timp de decenii, multe programe au stocat anul doar cu ultimele două cifre („99” pentru 1999), ca să economisească memorie, foarte scumpă pe atunci. La trecerea în 2000, „00” risca să fie interpretat ca 1900: dobânzi calculate pe -99 de ani, sisteme de facturare blocate, echipamente care se opreau. Guvernele și companiile au investit, la nivel global, sume estimate la sute de miliarde de dolari în inventarierea, corectarea și testarea sistemelor. La 1 ianuarie 2000 au existat doar incidente relativ minore, iar unii au concluzionat, greșit, că problema fusese exagerată.

![Foto 5 — Panou electronic care afișează anul 1900 în loc de 2000, la 3 ianuarie 2000](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_y2k.jpg)
<span class="image-caption">**Foto 5** — Un panou electronic de la École centrale de Nantes afișând data de 3 ianuarie 1900: un mic „eșec Y2K” rămas nedescoperit. Sursa: Bug de l'an 2000 (Wikimedia Commons user), Wikimedia Commons, licență CC BY-SA 3.0</span>

- **Principiul 3:** Defectul era cunoscut cu mult timp înainte; organizațiile care au început devreme au cheltuit mai puțin și au dormit mai liniștite.
- **Paradoxul prevenției:** Când testarea și corectarea reușesc, „nu se întâmplă nimic”, iar succesul devine invizibil. Testerii trebuie să-și documenteze munca tocmai ca să nu fie confundată cu inutilitatea.

### B.3 Racheta Patriot de la Dhahran (1991): o eroare de rotunjire de o treime de secundă

Pe 25 februarie 1991, în timpul Războiului din Golf, o baterie de rachete antiaeriene Patriot de lângă Dhahran (Arabia Saudită) nu a interceptat o rachetă Scud care a lovit o cazarmă și a ucis 28 de militari americani. Raportul oficial al GAO din 1992 a arătat cauza: sistemul număra timpul în zecimi de secundă, iar valoarea 1/10 era reprezentată cu o mică eroare de trunchiere într-un registru pe 24 de biți. După aproximativ 100 de ore de funcționare continuă, eroarea acumulată ajunsese la circa 0,34 secunde, suficient ca sistemul să caute ținta în locul greșit. Producătorul pregătise deja o corecție, care a ajuns la baterie a doua zi.

![Foto 6 — Lansator al sistemului de rachete Patriot](/images/sessions/masterclass-qa-manual/photos/qa_s1_2_patriot.jpg)
<span class="image-caption">**Foto 6** — Lansator al sistemului de apărare antiaeriană Patriot. Sursa: U.S. Army, 2nd Lt. Emily Park, Wikimedia Commons, licență domeniu public</span>

- **Principiul 6:** Sistemul fusese gândit pentru utilizări mobile, de câteva ore; contextul real (funcționare continuă zile întregi) era altul.
- **Principiul 7:** Sistemul „funcționa” în testele inițiale, dar nu răspundea nevoii reale din teren.
- **Lecția:** Testele de durată (endurance / soak testing) și testele în condițiile reale de utilizare nu sunt un lux în sistemele critice.

::: info 🧪 Exercițiu de reflexie
Alege unul dintre cele trei incidente și scrie, în 5–6 rânduri, ce ai fi propus tu, ca tester, ca să fie prins înainte: ce teste, în ce fază și cu ce nivel de independență.
:::


<InteractiveChallenge id="qa-s1p2-3" />
