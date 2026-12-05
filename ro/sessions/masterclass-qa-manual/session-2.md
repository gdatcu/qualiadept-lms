# Sesiunea 2: Planificarea Testării (Test Plan)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este un Plan de Testare și de ce este vital? 🗺️

::: info 🧠 Perspectivă
În Sesiunea 1 am învățat să gândim ca detectivii: curioși, sceptici, atenți la detalii. În Sesiunea 1.2 am aflat că nu putem testa totul și că riscul trebuie să ne ghideze alegerile. Acum facem pasul firesc: învățăm să fim „șefi de operațiuni”. Un detectiv bun fără un plan de anchetă aleargă după fiecare zvon; o echipă de testare fără plan testează de trei ori pagina de login și uită complet de plăți. Planul de Testare nu este o formalitate birocratică, ci harta care ne împiedică să ne pierdem în complexitatea software-ului și să depășim bugetele sau termenele.
:::

### 1.1 Definiția Planului de Testare

**Definiție (ISTQB):** Un Plan de Testare (Test Plan) este documentația care descrie obiectivele testării și mijloacele și programul prin care acestea vor fi atinse, organizate pentru a coordona activitățile de testare.

Mai simplu: planul răspunde la întrebările **ce** testăm, **de ce**, **cum**, **cine**, **cu ce**, **când** și **când ne oprim**.

- **Rolul documentului:** Funcționează ca un „contract” între echipa de testare și restul proiectului: dezvoltatori, manageri, Product Owner, client.
- **Cine îl scrie:** De obicei Test Managerul, Test Lead-ul sau un QA senior, dar toată echipa contribuie cu detalii tehnice, estimări și riscuri.
- **Când se scrie:** În faza de planificare, imediat ce cerințele de business sunt suficient de clare. În echipele Agile, planul este actualizat la fiecare release sau sprint.
- **Cine îl aprobă:** Stakeholderii-cheie, de exemplu managerul de proiect și Product Owner-ul, iar în proiectele cu client extern, chiar clientul.

### 1.2 De ce avem nevoie de un plan?

Fără plan, testarea devine subiectivă și ineficientă. Iată ce câștigăm cu un plan bun:

- **Claritatea scopului (Scope):** Știm exact ce testăm și, la fel de important, ce **nu** testăm. De exemplu, testăm versiunea web, dar nu și aplicația de mobil.
- **Resursele:** Știm de câți oameni avem nevoie, ce dispozitive și licențe trebuie obținute, ce acces la baze de date și ce conturi de test ne trebuie.
- **Riscurile:** Anticipăm problemele („Dacă mediul de test cade, cum recuperăm timpul?”) și decidem unde concentrăm efortul.
- **Controlul timpului:** Stabilim jaloane (milestones) clare: când începem, când terminăm designul testelor, când dăm verdictul final.
- **Comunicarea și transparența:** Oricine din proiect poate deschide planul și înțelege abordarea, stadiul și criteriile de succes.
- **Protecția echipei:** Un plan aprobat arată că limitările au fost discutate și acceptate din timp.

### 1.3 Planul în procesul de testare ISTQB

Planul nu stă izolat. Programa CTFL v4.0 descrie procesul de testare ca un set de grupuri de activități, care în practică se suprapun și se repetă:

- **Planificarea testării (Test planning):** definirea obiectivelor și a abordării.
- **Monitorizarea și controlul (Test monitoring and control):** compararea progresului cu planul și luarea de măsuri corective.
- **Analiza testării (Test analysis):** „ce testăm?”: analizăm baza de testare și identificăm condițiile de testare.
- **Proiectarea testelor (Test design):** „cum testăm?”: transformăm condițiile în cazuri de test și identificăm datele necesare.
- **Implementarea testelor (Test implementation):** pregătim mediul, datele, scripturile și suitele de execuție.
- **Execuția testelor (Test execution):** rulăm testele, comparăm rezultatele și raportăm defectele.
- **Încheierea testării (Test completion):** arhivăm, tragem concluzii, organizăm lecțiile învățate.

![Fig. 1 — Procesul de testare ISTQB: planificarea ca punct de plecare](/images/sessions/masterclass-qa-manual/qa_s2/fig01_test_process.png)
<span class="image-caption">**Fig. 1** — Procesul de testare ISTQB: planificarea ca punct de plecare:</span>

- **Prima casetă (albastru închis):** Planificarea stabilește regulile jocului.
- **Banda de deasupra:** Monitorizarea și controlul se desfășoară pe toată durata procesului.
- **Fluxul central:** Analiză → proiectare → implementare → execuție → încheiere.
- **Săgeata de întoarcere:** Ce aflăm la execuție poate modifica planul; planul este un document viu.

### 1.4 Strategia de testare vs. Planul de testare

Aceasta este o întrebare-capcană clasică la interviuri:

| Criteriu | Strategia / Politica de testare | Planul de testare |
|---|---|---|
| Nivel | Organizație sau program | Proiect, release, nivel de testare sau sprint |
| Întrebarea | „Cum testăm, în general, în compania noastră?” | „Cum testăm OrangeHRM în acest release?” |
| Exemplu | „Toate proiectele folosesc Jira, iar codul nou are minimum 80% acoperire cu teste unitare.” | „Testăm modulele PIM și Leave pe Chrome și Firefox, în perioada 3–14 martie.” |
| Durata de viață | Stabilă, revizuită rar | Dinamică, actualizată pe parcurs |

> 💡 **Știai că?** Planul de testare este un „document viu”. Dacă pe parcursul proiectului apare o funcționalitate nouă care nu era în planul inițial, documentul trebuie actualizat. Un plan neactualizat devine o hârtie inutilă care descrie un proiect care nu mai există.

::: tip 💡 Analogia QualiAdept: „Expediția pe Everest”
Vrei să urci pe Everest. Abordarea haotică: îți iei rucsacul și pleci. Poate uiți oxigenul, poate nu ai destui oameni pentru corturi, poate te prinde furtuna fără un adăpost. Abordarea cu plan: scopul este să ajungi pe vârf și să te întorci în siguranță; resursele sunt cinci șerpași, douăzeci de butelii de oxigen și mâncare pentru treizeci de zile; riscurile sunt avalanșele și degerăturile, cu planul de rezervă „dacă vremea se strică, așteptăm în Tabăra 2”; criteriul de intrare spune că nu începem urcarea până nu avem o prognoză favorabilă, iar criteriul de ieșire spune că la ora 14:00 ne întoarcem, indiferent cât de aproape suntem de vârf. Planul nu urcă muntele în locul tău, dar se asigură că, odată ajuns acolo, ai tot ce-ți trebuie ca să nu eșuezi.
:::

![Foto 1 — Vârful Everest văzut dinspre Kala Patthar](/images/sessions/masterclass-qa-manual/photos/qa_s2_everest.jpg)
<span class="image-caption">**Foto 1** — Vârful Everest: nicio expediție serioasă nu pornește fără un plan detaliat de resurse, riscuri și criterii de întoarcere. Sursa: Pavel Novak, Wikimedia Commons, licență CC BY-SA 2.5</span>

::: warning 🕵️ Ochiul de Tester: proiectul fără hartă și „ce NU testăm”
- **Scenariul A – Fără plan:** O echipă de cinci testeri primește o aplicație nouă. Managerul spune: „Găsiți bug-uri, nu pierdeți timpul cu documente.” După două săptămâni, trei testeri au verificat aceeași pagină de login, nimeni nu a testat plățile, iar mediul de test a fost șters de un dezvoltator care nu știa că QA-ul îl folosește. Un plan ar fi împărțit zonele între testeri și ar fi „rezervat” mediul de test.
- **Scenariul B – Out-of-scope salvator:** În plan scrie clar: „Testarea de securitate (penetration testing) nu face parte din scopul acestui proiect; va fi contractată separat.” La final, clientul întreabă de ce nu s-au făcut teste de hacking. Planul semnat arată că limitarea a fost discutată și acceptată, iar echipa nu este pusă în situația de a fi învinovățită pentru ceva ce nu i s-a cerut.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la modulul „Leave” (concedii) din OrangeHRM:

1. Care este cel mai mare risc de produs pe care îl vezi?
2. Ce resurse tehnice îți trebuie? (Indiciu: conturi cu roluri diferite, acces la baza de date, date de test pentru solduri.)
3. Ce ai pune explicit în afara scopului, ca să protejezi echipa?
:::

---

## Capitolul 2: Anatomia unui Plan de Testare – secțiune cu secțiune 🧬

::: info 🧠 Perspectivă
Am stabilit de ce avem nevoie de un plan. Acum îl desfacem în „organele” lui. Un plan profesionist urmează o structură logică, inspirată istoric din standardul IEEE 829 și, astăzi, din ISO/IEC/IEEE 29119-3, care descrie documentația de testare. Nu trebuie să copiezi un standard rând cu rând; trebuie să înțelegi ce problemă rezolvă fiecare secțiune, ca să poți scrie planul potrivit pentru proiectul tău.
:::

![Fig. 2 — Anatomia unui Plan de Testare](/images/sessions/masterclass-qa-manual/qa_s2/fig02_test_plan_anatomy.png)
<span class="image-caption">**Fig. 2** — Anatomia unui Plan de Testare:</span>

- **Blocul „Context” (albastru):** Introducerea, scopul și ce nu testăm.
- **Blocul „Abordare” (verde):** Strategia, nivelurile și tipurile de testare, tehnicile.
- **Blocul „Organizare” (portocaliu):** Rolurile, programul, mediul, instrumentele.
- **Blocul „Control” (roșu):** Criteriile de intrare, ieșire, suspendare și reluare, riscurile.
- **Blocul „Rezultate” (mov):** Livrabilele și aprobările.

### 2.1 Identificarea și contextul

- **ID și versiune:** de exemplu „TP-OHRM-2.0, versiunea 1.3, 12 martie”. Planul are istoric de versiuni, ca orice document viu.
- **Introducere și obiective:** ce aplicație, ce release, ce obiective de calitate. De exemplu: „Verificarea funcțională a modulelor PIM și Leave din OrangeHRM 5.x înainte de lansarea la clientul ACME.”
- **Referințe și baza de testare (Test basis):** documentele din care derivăm testele: user story-uri, specificații, mockup-uri, standarde.

### 2.2 Domeniul de aplicare (Scope)

Aceasta este granița proiectului tău. Fără un scope bine definit, echipa riscă să testeze prea mult sau prea puțin.

- **În scop (In scope):** funcționalitățile, platformele și tipurile de testare incluse.
  - Exemplu OrangeHRM: „Modulul Admin – gestionarea utilizatorilor; modulul PIM – adăugarea și editarea angajaților; modulul Leave – cererea, aprobarea și soldurile; autentificarea și resetarea parolei.”
- **În afara scopului (Out of scope):** ce nu testăm, cu motivul.
  - Exemplu OrangeHRM: „Testarea de performanță peste 1.000 de utilizatori simultan (planificată în release-ul următor); browserele care nu mai sunt suportate de producător; modulul Recruitment (nelivrat încă).”

### 2.3 Abordarea testării (Test approach)

Aici descrii **cum** testezi: nivelurile de testare (sistem, integrare de sistem, acceptare), tipurile de testare (funcțională, de regresie, de uzabilitate), tehnicile (clase de echivalență, valori-limită, tabele de decizie, testare exploratorie), proporția dintre testarea manuală și cea automată și modul de gestionare a datelor de test.

### 2.4 Roluri și responsabilități

Claritatea rolurilor previne situațiile de tipul „am crezut că se ocupă colegul”.

| Rol | Responsabilități în proiectul OrangeHRM |
|---|---|
| Test Manager / Test Lead | Scrie și actualizează planul, monitorizează progresul și riscurile, raportează stakeholderilor, semnează raportul final |
| QA Engineer (Tester) | Analizează cerințele, scrie și execută cazurile de test, raportează și retestează defectele |
| Dezvoltator | Repară defectele, scrie teste unitare, livrează build-uri cu note de versiune |
| Product Owner | Clarifică cerințele, prioritizează defectele, participă la testarea de acceptare |
| DevOps / Administrator | Pregătește și întreține mediile de test, face deploy-urile |

### 2.5 Programul și jaloanele (Schedule & milestones)

Testarea nu poate dura la infinit. Planul conține date clare și dependențe.

![Fig. 3 — Exemplu de program de testare pentru un release OrangeHRM (diagramă Gantt)](/images/sessions/masterclass-qa-manual/qa_s2/fig03_gantt.png)
<span class="image-caption">**Fig. 3** — Exemplu de program de testare pentru un release OrangeHRM (diagramă Gantt):</span>

- **Barele albastre:** Activitățile de pregătire: planul, analiza, designul testelor.
- **Barele portocalii:** Execuția în două cicluri și regresia.
- **Romburile verzi:** Jaloanele (M1–M4): plan aprobat, teste gata, execuție încheiată, raport final.
- **Linia punctată:** Dependența dintre livrarea build-ului de către dezvoltatori și începerea execuției.

Diagrama Gantt poartă numele inginerului american Henry Gantt, care a popularizat-o la începutul secolului XX pentru planificarea producției. Peste o sută de ani mai târziu, o vei vedea în aproape orice instrument de management de proiect.

![Foto 2 — Henry Laurence Gantt, inginer și consultant în management](/images/sessions/masterclass-qa-manual/photos/qa_s2_gantt.jpg)
<span class="image-caption">**Foto 2** — Henry L. Gantt, al cărui nume îl poartă diagramele de planificare folosite și astăzi în proiectele software. Sursa: John R. Dunlap (ed.), Wikimedia Commons, licență domeniu public</span>

### 2.6 Mediul de testare și instrumentele

- **Mediul (Test environment):** serverele, URL-urile, bazele de date, versiunile de browser și sistem de operare, dispozitivele mobile.
- **Datele de test:** conturi pentru fiecare rol (Admin, ESS – angajat, Supervisor), angajați fictivi cu solduri cunoscute, date anonimizate. Niciodată date personale reale ale clienților.
- **Instrumentele:** Jira pentru defecte, TestRail sau Zephyr Scale pentru cazuri de test (Sesiunea 4), Postman pentru API (Modulul 3), un client SQL pentru verificări în baza de date (Modulul 4).

### 2.7 Criteriile de intrare și de ieșire

Acestea sunt „vămile” procesului de testare. În terminologia Agile, criteriile de intrare se apropie de **Definition of Ready**, iar cele de ieșire de **Definition of Done**.

- **Criterii de intrare (Entry criteria):** ce trebuie să fie gata ca să începem.
  - Planul de testare aprobat.
  - Mediul de test disponibil și verificat printr-un smoke test.
  - Build-ul livrat, instalat și însoțit de note de versiune.
  - Datele și conturile de test pregătite.
- **Criterii de ieșire (Exit criteria):** când considerăm că am terminat.
  - 100% din testele planificate executate.
  - Minimum 95% din teste trecute; restul analizate, cu decizie documentată.
  - Zero defecte critice sau majore deschise.
  - Defectele minore deschise acceptate explicit de Product Owner.
  - Toate cerințele din scop acoperite de cel puțin un test (trasabilitate 100%).

![Fig. 4 — Criteriile de intrare și de ieșire: vămile procesului de testare](/images/sessions/masterclass-qa-manual/qa_s2/fig04_entry_exit.png)
<span class="image-caption">**Fig. 4** — Criteriile de intrare și de ieșire: vămile procesului de testare:</span>

- **Poarta din stânga:** Nu intrăm în execuție până nu sunt bifate condițiile de intrare.
- **Zona centrală:** Execuția, cu posibilitatea de suspendare și reluare.
- **Poarta din dreapta:** Nu declarăm testarea încheiată până nu sunt îndeplinite condițiile de ieșire.
- **Ieșirea de jos:** Dacă un criteriu de ieșire nu este îndeplinit, decizia de lansare devine o decizie de management, documentată, cu riscurile asumate explicit.

### 2.8 Criteriile de suspendare și reluare

Ce facem dacă „se rupe filmul”?

- **Suspendare (Suspension criteria):** oprim testarea când un blocaj major face inutilă continuarea. De exemplu: aplicația se prăbușește imediat după autentificare; peste 30% din testele de smoke eșuează; mediul de test este indisponibil mai mult de 4 ore.
- **Reluare (Resumption criteria):** repornim când dezvoltatorii livrează o corecție documentată pentru problema care a cauzat suspendarea, iar smoke testul trece din nou.

### 2.9 Riscurile, livrabilele și aprobările

- **Riscurile:** lista riscurilor de produs și de proiect din Sesiunea 1, cu nivelul estimat și măsurile de atenuare.
- **Livrabilele testării (Test deliverables):** planul, cazurile de test, rapoartele de progres, rapoartele de defecte, raportul final de testare (Test completion report).
- **Aprobările (Sign-off):** cine aprobă planul și cine semnează raportul final.

> 💡 **Știai că?** În proiectele Agile, planul este de obicei mult mai scurt și se poate concentra pe un release sau pe un sprint. Nu mai scriem documente de 50 de pagini, ci planuri „lean” de 2–5 pagini, adesea direct în Confluence sau în descrierea unui Epic din Jira. Structura logică rămâne însă aceeași.

::: tip 💡 Analogia QualiAdept: „Organizarea unei nunți”
Ești organizatorul unei nunți (QA Lead), iar planul tău de testare este desfășurătorul evenimentului. În scop sunt ceremonia, masa și muzica; transportul invitaților de la aeroport este în afara scopului, pentru că se ocupă altcineva. Bucătarii (dezvoltatorii) gătesc, ospătarii (testerii) gustă și verifică dacă mâncarea e caldă, iar mirele (Product Owner) decide ordinea melodiilor. Criteriul de intrare: nu începem masa până nu au ajuns invitații și mâncarea de la furnizor. Criteriul de suspendare: dacă se ia curentul, petrecerea se oprește până vine electricianul. Criteriul de ieșire: nunta se încheie când s-a tăiat tortul și invitații au primit mărturiile. Fără desfășurător, felul doi ar putea ajunge înaintea aperitivului.
:::

::: warning 🕵️ Ochiul de Tester: bug-ul „neplanificat” și presiunea lansării
- **Scenariul A:** Un tester investighează patru ore lentoarea unei pagini. Managerul îl întreabă de ce. În plan, testarea de performanță este out of scope. Corect ar fi fost: o notă scurtă în Jira cu observația, semnalarea riscului către Test Lead și revenirea la prioritățile planificate. Planul nu îți interzice să observi, ci te ajută să rămâi concentrat.
- **Scenariul B:** Clientul vrea lansarea vineri. Sunt 10 defecte deschise, dintre care 2 critice. Criteriile de ieșire spun clar: zero defecte critice deschise. Testerul nu spune „nu vreau eu să lansăm”, ci „nu sunt îndeplinite criteriile de ieșire convenite; iată riscurile concrete”. Decizia aparține managementului, dar acum se ia în cunoștință de cauză.
:::

::: info 🧪 Exercițiu de reflexie
Definește criteriile de ieșire pentru testarea modulului Recruitment din OrangeHRM:

1. Ce procent minim de teste trecute accepți? De ce nu 100%?
2. Ce faci cu defectele cosmetice (de exemplu greșeli de scriere)? Blochează lansarea sau nu?
3. Ce condiție de trasabilitate pui?
4. Scrie un criteriu de suspendare realist pentru acest modul.
:::

---


<InteractiveChallenge id="qa-s2-1" />

## Capitolul 3: Analiza cerințelor, condițiile de testare și trasabilitatea 🔎

::: info 🧠 Perspectivă
Un tester de elită nu așteaptă aplicația ca să înceapă lucrul. Începe din momentul în care primește documentația. Am văzut în Sesiunea 1.2 că testarea timpurie economisește bani; acum învățăm tehnica concretă. Analiza cerințelor este o formă de testare statică (pe care o aprofundăm în Sesiunea 3), în care „vânăm” defecte logice înainte ca ele să fie programate. Dacă cerința e ambiguă, codul va fi greșit, iar testul tău va fi confuz.
:::

### 3.1 Baza de testare: de unde vin cerințele

Baza de testare (Test basis) este tot ce folosim ca sursă pentru analiza și proiectarea testelor:

- **User story-uri (în Agile):** „Ca angajat, vreau să pot cere concediu din aplicație, ca să nu mai completez formulare pe hârtie.” Împreună cu **criteriile de acceptare**.
- **Specificații de cerințe software (SRS):** documente detaliate, cu reguli, diagrame și cazuri de utilizare.
- **Mockup-uri și wireframe-uri:** designul vizual al ecranelor.
- **Reglementări și standarde:** de exemplu GDPR pentru datele personale ale angajaților.
- **Sistemul existent:** când înlocuim o aplicație veche, comportamentul ei este și el o sursă de cerințe.

### 3.2 Ce căutăm într-o cerință

O cerință proastă este rădăcina multor defecte din producție. Căutăm:

- **Ambiguitatea:** cuvinte precum „rapid”, „ușor”, „uneori”, „aproximativ”, „etc.”. „Pagina trebuie să se încarce rapid” – rapid înseamnă 1 secundă sau 10?
- **Incompletitudinea:** lipsește comportamentul la eroare. Cerința spune cum te autentifici, dar nu spune ce se întâmplă după cinci parole greșite.
- **Inconsecvența:** două cerințe care se contrazic. Ecranul A spune că angajații inactivi apar în listă, ecranul B spune că nu.
- **Netestabilitatea:** cerințe care nu pot fi verificate obiectiv. „Utilizatorii trebuie să fie mulțumiți” nu este testabilă; „90% dintre utilizatorii de test finalizează cererea de concediu în sub 2 minute” este.
- **Lipsa regulilor de business:** cine aprobă, ce limite există, ce se întâmplă cu valorile-limită.

### 3.3 Condițiile de testare: răspunsul la „CE testăm?”

**Condiția de testare (Test condition)** este un aspect testabil al unei componente sau al unui sistem, identificat ca bază pentru testare.

- **Cerința:** „Utilizatorul trebuie să se poată autentifica în OrangeHRM cu un username și o parolă valide.”
- **Condițiile de testare derivate:**
  - Autentificarea cu date valide.
  - Comportamentul la un username inexistent.
  - Comportamentul la o parolă greșită.
  - Sensibilitatea la majuscule și minuscule (case sensitivity) pentru username și parolă.
  - Comportamentul cu câmpuri goale.
  - Blocarea contului după un număr de încercări eșuate (dacă cerința există; dacă nu, devine o întrebare pentru Product Owner).
  - Mesajele de eroare nu dezvăluie dacă username-ul există (aspect de securitate).

![Fig. 5 — De la baza de testare la cazurile de test](/images/sessions/masterclass-qa-manual/qa_s2/fig05_basis_to_cases.png)
<span class="image-caption">**Fig. 5** — De la baza de testare la cazurile de test:</span>

- **Nivelul 1 (Baza de testare):** user story-uri, specificații, mockup-uri.
- **Nivelul 2 (Condiții de testare):** „ce testăm”, rezultatul analizei.
- **Nivelul 3 (Cazuri de test):** „cum testăm”, rezultatul proiectării.
- **Nivelul 4 (Proceduri și suite):** ordinea de execuție, rezultatul implementării.
- **Săgețile duble:** trasabilitatea funcționează în ambele direcții.

### 3.4 Trasabilitatea (Traceability)

Fiecare condiție de testare și fiecare caz de test trebuie legate de o cerință, iar fiecare cerință trebuie acoperită de cel puțin un test.

- **Un test fără cerință:** poate fi inutil sau poate semnala o cerință nedocumentată.
- **O cerință fără test:** este o funcționalitate netestată, deci un risc.
- **Valoarea practică:** când o cerință se schimbă, știi imediat ce teste trebuie actualizate; când un test pică, știi ce cerință este afectată.

| Cerință | Descriere | Cazuri de test | Stare |
|---|---|---|---|
| REQ-AUTH-01 | Autentificare cu date valide | OHRM_LOGIN_001 | Trecut |
| REQ-AUTH-02 | Mesaj la date invalide | OHRM_LOGIN_002, 003, 004 | 1 eșuat |
| REQ-AUTH-03 | Resetarea parolei pe e-mail | OHRM_AUTH_005, 006 | Neexecutat |
| REQ-LEAVE-01 | Cerere de concediu de către angajat | OHRM_LEAVE_001–008 | În curs |
| REQ-LEAVE-02 | Aprobarea de către supervizor | – | **Neacoperit: risc!** |

::: tip 💡 Analogia QualiAdept: „Supa bună și caldă”
Un client îi cere bucătarului: „Vreau o supă bună și caldă.” Dacă bucătarul primește cerința așa cum e, poate face o supă de pește la 40 de grade, deși clientul urăște peștele și o voia fierbinte. Testerul, ca un critic culinar care ajunge primul la client, întreabă: ce înseamnă „bună”, de pui sau de legume, picantă sau nu? Ce înseamnă „caldă”, ce temperatură exactă? Există alergii? Abia după ce cerința devine „supă de pui cu tăiței, servită la 75 de grade, fără pătrunjel”, bucătarul poate găti, iar testerul poate verifica obiectiv rezultatul.
:::

::: warning 🕵️ Ochiul de Tester: cerința „leneșă” din modulul Leave
Cerința: „Modulul Leave trebuie să permită angajaților să ceară zile libere.” Pentru un tester, este o cerință aproape imposibil de testat. Întrebările pe care le duci la ședința de rafinare:

- Ce tipuri de concediu există: odihnă, medical, fără plată, studii?
- Cine aprobă cererea: supervizorul direct, HR-ul sau ambii?
- Se pot cere fracțiuni de zi (ore, jumătăți de zi)?
- Ce se întâmplă dacă angajatul nu mai are zile disponibile?
- Se pot suprapune două cereri pe aceeași perioadă?
- Cum se tratează weekendurile și sărbătorile legale?
- Poate un angajat anula o cerere deja aprobată?

Fiecare răspuns devine o regulă de business, iar fiecare regulă devine una sau mai multe condiții de testare.
:::

::: info 🧪 Exercițiu de reflexie
Analizează user story-ul: „Ca administrator, vreau să pot șterge utilizatori din sistem printr-un simplu click, pentru a curăța baza de date.”

1. Identifică cel puțin trei ambiguități sau informații lipsă.
2. Formulează trei întrebări pentru Product Owner.
3. Scrie cinci condiții de testare care rezultă după ce primești răspunsuri rezonabile.
:::

---

## Capitolul 4: Proiectarea cazurilor de test – anatomia unui test bun ✍️

::: info 🧠 Perspectivă
Dacă planul de testare este strategia de campanie, cazul de test este ordinul concret de misiune. În Capitolul 3 am răspuns la „ce testăm?” prin condițiile de testare. Acum răspundem la „cum testăm?”: transformăm fiecare condiție într-o secvență de pași reproductibili, cu date precise și un rezultat așteptat clar. În modelul QualiAdept, un caz de test bun este atomic, independent, reproductibil și trasabil.
:::

### 4.1 Ce este un caz de test?

**Definiție (ISTQB):** Un caz de test (Test case) este un set de precondiții, intrări, acțiuni (unde este cazul), rezultate așteptate și postcondiții, dezvoltat pe baza condițiilor de testare.

**Regula de aur QualiAdept:** Un caz de test trebuie să poată fi executat de oricine din echipă, fără să-l întrebe nimic pe autor.

### 4.2 Anatomia unui caz de test

![Fig. 6 — Anatomia unui caz de test](/images/sessions/masterclass-qa-manual/qa_s2/fig06_test_case_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomia unui caz de test:</span>

- **Antetul:** ID, titlu, prioritate, legătura cu cerința.
- **Pregătirea:** precondițiile și datele de test.
- **Corpul:** pașii numerotați, fiecare cu rezultatul lui așteptat.
- **Încheierea:** postcondițiile, rezultatul real și starea (Passed / Failed / Blocked).

**A. ID-ul (Test case ID).** Un cod unic pentru trasabilitate. Format recomandat: `[Proiect]_[Modul]_[Număr]`, de exemplu `OHRM_LOGIN_001`.

**B. Titlul (Title / Summary).** Scurt, clar, cu „ce” și „în ce condiții”.

- Greșit: „Test de login”.
- Corect: „Autentificare reușită cu credențiale valide de Administrator”.

**C. Precondițiile (Preconditions).** Starea sistemului înainte de primul pas: „Aplicația este deschisă pe pagina de login”, „Utilizatorul «Admin» există și este activ”.

**D. Datele de test (Test data).** Valorile exacte: Username `Admin`, Password `admin123` (credențialele publice ale demo-ului OrangeHRM; în proiectele reale, datele sensibile nu se scriu în clar în cazurile de test).

**E. Pașii (Test steps).** Instrucțiuni scurte, la imperativ: Introdu, Apasă, Selectează, Navighează.

**F. Rezultatul așteptat (Expected result).** Cel mai important câmp: comportamentul corect conform cerinței, descris observabil și verificabil.

**G. Rezultatul real (Actual result).** Se completează la execuție. Dacă diferă de cel așteptat, avem un eșec de investigat și, probabil, un defect de raportat.

**H. Postcondițiile (Postconditions).** Starea după test sau acțiunile de curățenie: „Utilizatorul se deconectează”, „Angajatul de test creat este șters”.

**Câmpuri utile suplimentare:** prioritatea, tipul testului (pozitiv / negativ), cerința acoperită, autorul, data ultimei actualizări.

### 4.3 Un caz de test complet, în stil QualiAdept

| Câmp | Valoare |
|---|---|
| ID | OHRM_LOGIN_001 |
| Titlu | Autentificare reușită cu credențiale valide de Administrator |
| Cerință | REQ-AUTH-01 |
| Prioritate | Înaltă |
| Precondiții | Pagina de login OrangeHRM este deschisă; utilizatorul Admin există și este activ |
| Date de test | Username: Admin; Password: admin123 |
| Pasul 1 | Introdu „Admin” în câmpul Username → textul apare în câmp |
| Pasul 2 | Introdu „admin123” în câmpul Password → caracterele sunt mascate |
| Pasul 3 | Apasă butonul „Login” → se deschide pagina Dashboard; în meniul utilizatorului apare numele contului |
| Postcondiții | Deconectare din meniul utilizatorului |
| Rezultat real / Stare | Se completează la execuție |

### 4.4 Proprietățile unui caz de test de calitate

- **Atomic:** verifică un singur lucru. Nu combina autentificarea cu schimbarea parolei: dacă testul pică, nu vei ști care parte e de vină.
- **Independent:** nu depinde de rezultatul altui test. Dacă are nevoie de un angajat existent, îl creează în precondiții sau folosește date pregătite.
- **Reproductibil:** oricine îl rulează, pe orice mediu valid, obține același rezultat.
- **Trasabil:** este legat de o cerință sau de un user story.
- **Ușor de întreținut:** pași concisi, fără detalii care se schimbă des (de exemplu „butonul mare portocaliu”).
- **Cu rezultat așteptat observabil:** „Sistemul funcționează corect” nu este un rezultat așteptat; „Apare mesajul «Invalid credentials» sub formular” este.

::: tip 💡 Analogia QualiAdept: „Manualul de asamblare a mobilei”
Un caz de test seamănă cu o pagină dintr-un manual de asamblare a mobilei. Precondițiile spun că ai scos toate piesele din cutie și ai o șurubelniță. Pașii sunt desene clare care arată exact ce șurub intră în ce gaură. Datele de test sunt șurubul de 5 mm, nu cel de 10 mm. Rezultatul așteptat este: cele două plăci sunt prinse la un unghi de 90 de grade. Dacă manualul ar spune doar „pune scândurile împreună”, dulapul ar ieși strâmb. Un tester profesionist scrie manuale de asamblare perfecte, ca software-ul să nu se dărâme la prima utilizare.
:::

::: warning 🕵️ Ochiul de Tester: testul „leneș” și testul „proză”
- **Testul leneș:** „1. Loghează-te. 2. Verifică Dashboard-ul.” Ce username? Ce înseamnă „verifică”? Ce ar trebui să vezi? Trei testeri îl vor interpreta în trei feluri.
- **Testul proză:** „Te duci pe site, te uiți unde scrie username și scrii acolo admin, apoi pui parola pe care ai primit-o și apeși pe butonul mare și portocaliu.” Prea mult text, detalii fragile, nicio verificare clară.
- **Supra-detalierea (step overkill):** „1. Deschide browserul. 2. Scrie adresa. 3. Apasă Enter. 4. Așteaptă încărcarea.” Acești pași țin de precondiții; testul ar trebui să înceapă acolo unde începe funcționalitatea testată.
:::

::: info 🧪 Exercițiu de reflexie
Cerința: „Sistemul trebuie să permită resetarea parolei prin trimiterea unui link pe e-mail.” Completează cazul de test:

- **ID:** OHRM_AUTH_005
- **Titlu:** Primirea e-mailului de resetare a parolei pentru un utilizator existent
- **Precondiții:** ____________________
- **Date de test:** ____________________
- **Pași și rezultate așteptate:** ____________________
- **Bonus:** Scrie și cazul negativ OHRM_AUTH_006, pentru o adresă de e-mail care nu există în sistem. Ce mesaj ar trebui să vadă utilizatorul, din motive de securitate?
:::

---

## Capitolul 5: Niveluri, tipuri de testare și Piramida Testării 🔺

::: info 🧠 Perspectivă
Testarea nu este o activitate uniformă. Ca să fim eficienți, verificăm aplicația la mai multe „altitudini”: de la cea mai mică bucată de cod până la sistemul complet, folosit de clientul real. În acest capitol vedem nivelurile de testare, principalele tipuri de testare, conceptul strategic al Piramidei Testării și distincția care apare la aproape orice interviu: testarea de confirmare față de testarea de regresie.
:::

### 5.1 Nivelurile de testare

Programa CTFL v4.0 descrie cinci niveluri de testare:

- **Testarea de componentă (Component / Unit testing):** cele mai mici părți testabile (funcții, clase), izolat. De obicei o fac dezvoltatorii, adesea automat.
- **Testarea de integrare a componentelor (Component integration testing):** interfețele și interacțiunile dintre componente.
- **Testarea de sistem (System testing):** comportamentul sistemului complet, inclusiv cerințele non-funcționale. Aici lucrează cel mai des testerii QA, inclusiv cu scenarii end-to-end.
- **Testarea de integrare a sistemelor (System integration testing):** interfețele cu alte sisteme și servicii externe (de exemplu un serviciu de salarizare sau de e-mail).
- **Testarea de acceptare (Acceptance testing):** validarea și disponibilitatea pentru lansare, de exemplu testarea de acceptare de către utilizatori (UAT), operațională, contractuală sau alfa/beta.

![Fig. 7 — Nivelurile de testare în modelul V](/images/sessions/masterclass-qa-manual/qa_s2/fig07_v_model.png)
<span class="image-caption">**Fig. 7** — Nivelurile de testare în modelul V:</span>

- **Brațul stâng:** Activitățile de specificare, de la cerințele de business la design și cod.
- **Brațul drept:** Nivelurile de testare corespunzătoare, de la componentă la acceptare.
- **Liniile orizontale:** Fiecare document de pe stânga este baza de testare pentru nivelul din dreapta lui.
- **Mesajul:** Testele pentru fiecare nivel pot fi proiectate de îndată ce documentul corespunzător există, nu doar la final.

### 5.2 Tipuri de testare

Nivelurile spun **unde** testăm; tipurile spun **ce caracteristică** verificăm:

- **Testarea funcțională:** ce face sistemul (calculele, fluxurile, regulile de business).
- **Testarea non-funcțională:** cât de bine o face (performanță, uzabilitate, securitate, compatibilitate, fiabilitate), după modelul de calitate ISO/IEC 25010.
- **Testarea black-box:** bazată pe specificații, fără să ne uităm în cod (Sesiunea 5).
- **Testarea white-box:** bazată pe structura internă, de exemplu acoperirea instrucțiunilor și deciziilor (Sesiunea 6).

### 5.3 Piramida Testării

Piramida Testării, popularizată de Mike Cohn în cartea „Succeeding with Agile” (2009), ne arată cum să distribuim efortul de testare pentru cel mai bun raport între cost și beneficiu:

- **Baza – testele unitare:** foarte multe, rapide, ieftine, automate. Dau feedback în câteva secunde.
- **Mijlocul – testele de serviciu, API și integrare:** verifică logica de business fără interfața grafică. Mai lente decât cele unitare, mult mai rapide decât cele prin UI (Modulul 3, Postman).
- **Vârful – testele prin interfața grafică și cele end-to-end:** puține, lente, scumpe de întreținut, dar esențiale pentru experiența utilizatorului. Aici intră și o mare parte din testarea manuală.

![Fig. 8 — Piramida Testării și anti-modelul „conul de înghețată”](/images/sessions/masterclass-qa-manual/qa_s2/fig08_pyramid.png)
<span class="image-caption">**Fig. 8** — Piramida Testării și anti-modelul „conul de înghețată”:</span>

- **Stânga (piramida sănătoasă):** Multe teste unitare, mai puține teste API, puține teste UI.
- **Dreapta (conul de înghețată):** Multe teste manuale și UI la final, foarte puține teste unitare.
- **Săgețile laterale:** Spre vârf cresc costul, durata și fragilitatea testelor.
- **Lecția:** Inversarea piramidei duce la feedback lent, costuri mari și lansări întârziate.

### 5.4 Testarea de confirmare vs. testarea de regresie

| Caracteristică | Testarea de confirmare (Re-testing) | Testarea de regresie (Regression testing) |
|---|---|---|
| Definiție | Verifică dacă un defect raportat a fost reparat | Verifică dacă o modificare nu a introdus defecte noi în zonele care funcționau |
| Scop | Confirmarea reparației | Protejarea integrității sistemului |
| Ce rulăm | Pașii exacți care declanșau eșecul (și eventual variații) | O suită selectată de teste din zonele afectate sau din tot sistemul |
| Când | Imediat după ce defectul este marcat „Fixed” | După orice modificare: reparații, funcționalități noi, actualizări de mediu |
| Automatizare | Rar automatizată (este punctuală) | Candidat ideal pentru automatizare (repetitivă) |

![Fig. 9 — Confirmare vs. regresie: unde privim după o reparație](/images/sessions/masterclass-qa-manual/qa_s2/fig09_retest_regression.png)
<span class="image-caption">**Fig. 9** — Confirmare vs. regresie: unde privim după o reparație:</span>

- **Ținta portocalie:** Testarea de confirmare se uită exact la defectul reparat.
- **Cercul albastru:** Testarea de regresie se uită la modulele vecine și la fluxurile care trec prin zona modificată.
- **Exemplul:** Reparația butonului „Save” din PIM poate afecta sesiunea utilizatorului, deci verificăm și autentificarea și deconectarea.

**Smoke și sanity, pe scurt.** În practică vei auzi și doi termeni înrudiți. **Smoke testing** este un set scurt de verificări ale funcțiilor vitale, rulat la fiecare build nou ca să decidem dacă merită testat mai departe („pornește aplicația, merge autentificarea, se deschid modulele principale?”). **Sanity testing** este o verificare rapidă și țintită, după o modificare punctuală, că zona afectată se comportă rezonabil. Definițiile variază de la o companie la alta; important este să le stabilești în planul de testare.

::: tip 💡 Analogia QualiAdept: „Fabrica de telefoane”
Ești șeful calității într-o fabrică de telefoane. La testarea de componentă, inginerii verifică fiecare piesă: se aprinde ecranul, scoate sunet difuzorul, se încarcă bateria pe banc? La integrare, legi ecranul de placa de bază: merg împreună sau placa „arde” ecranul? La testarea de sistem, telefonul e asamblat complet: poți suna, merge Wi-Fi-ul, face camera poze clare? La acceptare, un grup de utilizatori obișnuiți spune „e frumos, dar e prea greu”. Dacă ai sărit peste testarea bateriei și afli abia la sistem că se supraîncălzește, ai pierdut carcase și ecrane. Testarea pe niveluri înseamnă economie și siguranță.
:::

::: warning 🕵️ Ochiul de Tester: nivelurile de testare în OrangeHRM
- **Componentă:** Un dezvoltator verifică funcția care calculează soldul de concediu: 21 de zile alocate minus 5 folosite dau 16.
- **Integrare de componente:** Aprobarea unei cereri în modulul Leave actualizează widget-ul de pe Dashboard.
- **Sistem:** Testerul parcurge un flux complet: adaugă un angajat în PIM → îi alocă zile de concediu → angajatul cere concediu → supervizorul aprobă → soldul se actualizează.
- **Integrare de sisteme:** La aprobare, serviciul de e-mail trimite notificarea către angajat.
- **Acceptare:** Managerii HR ai clientului folosesc aplicația o săptămână, cu scenarii din munca lor reală.
:::

::: info 🧪 Exercițiu de reflexie
S-a modificat doar logo-ul companiei din antetul paginilor OrangeHRM.

1. Ce faci ca testare de confirmare?
2. Ce verifici la regresie? (Indiciu: apare antetul pe toate paginile? Acoperă meniul pe ecrane mici? Se încarcă la fel de repede pagina de login?)
3. Ar fi potrivit aici un smoke test complet? De ce?
:::

---


<InteractiveChallenge id="qa-s2-2" />

## Capitolul 6: Testarea scriptată și testarea exploratorie 🧭

::: info 🧠 Perspectivă
Până acum am învățat să planificăm totul și să scriem cazuri de test detaliate. Totuși, multe dintre cele mai spectaculoase defecte sunt găsite în afara documentelor. În acest capitol explorăm cele două fețe ale testării: testarea scriptată, procesul formal, și testarea exploratorie, arta descoperirii. Un QA matur le folosește pe amândouă, în proporția potrivită contextului (principiul 6 din Sesiunea 1.2).
:::

### 6.1 Testarea scriptată (Scripted testing)

Este ceea ce am exersat până acum: cazuri de test scrise dinainte, pe baza cerințelor, cu pași și rezultate așteptate.

- **Avantaje:** demonstrează clar acoperirea cerințelor (trasabilitate), este ușor de delegat și de raportat, este baza pentru automatizare și pentru regresie.
- **Dezavantaje:** efectul de „tunel”: testerul urmează pașii și poate rata un defect evident aflat la un centimetru de click; cere timp de documentare și întreținere.

### 6.2 Testarea exploratorie (Exploratory testing)

**Definiție:** Un stil de testare în care învățarea, proiectarea testelor și execuția au loc simultan. Testerul nu are pași scriși, ci o **cartă (charter)**: un obiectiv clar și limitat în timp.

- **Avantaje:** găsește defecte pe care nicio cerință nu le-a prevăzut; nu cere documentație prealabilă; folosește la maximum experiența și intuiția; este foarte utilă când cerințele sunt incomplete sau timpul este scurt.
- **Dezavantaje:** depinde mult de experiența testerului; acoperirea este mai greu de demonstrat dacă nu este documentată disciplinat.

**Testarea exploratorie pe sesiuni (Session-Based Test Management – SBTM).** Varianta profesionistă: alegi o cartă, setezi un interval (de exemplu 60–90 de minute), explorezi, notezi tot ce faci și ce observi, iar la final faci un scurt debriefing cu Test Lead-ul.

| Element al cartei | Exemplu OrangeHRM |
|---|---|
| Misiunea | Explorează încărcarea pozei de profil în PIM, ca să descoperi probleme de validare a fișierelor |
| Resurse | Contul ESS de test, fișiere de 1 KB până la 20 MB, formate JPG, PNG, GIF, PDF, un EXE redenumit |
| Durata | 60 de minute |
| Note | Pașii făcuți, observațiile, întrebările deschise |
| Rezultate | 2 defecte raportate în Jira, 1 întrebare pentru Product Owner, 3 idei de teste noi |

![Fig. 10 — Spectrul dintre testarea scriptată și cea exploratorie](/images/sessions/masterclass-qa-manual/qa_s2/fig10_scripted_exploratory.png)
<span class="image-caption">**Fig. 10** — Spectrul dintre testarea scriptată și cea exploratorie:</span>

- **Capătul stâng:** Testarea complet scriptată: pași exacți, rezultate predefinite.
- **Capătul drept:** Testarea exploratorie liberă: doar intuiția testerului.
- **Zona din mijloc:** Testarea exploratorie pe sesiuni, cu carte și raportare, cea mai folosită în practică.
- **Recomandarea:** Combină suitele scriptate pentru regresie cu sesiuni exploratorii pentru funcționalitățile noi și pentru zonele cu risc mare.

| Situație | Testare scriptată | Testare exploratorie |
|---|---|---|
| Obiectiv | Verificarea conformității („merge conform cerinței?”) | Descoperirea necunoscutului („unde se poate rupe?”) |
| Documentație | Cazuri de test detaliate | Carte, notițe, capturi, înregistrări |
| Moment potrivit | Regresie, testare de sistem formală, audit | Funcționalități noi, cerințe incomplete, după ce testele scriptate au trecut |
| Abilități | Rigoare, atenție la detalii | Intuiție, experiență, gândire laterală |

::: tip 💡 Analogia QualiAdept: „Turistul și exploratorul”
Vizitezi un oraș nou. Turistul are un ghid și o listă: turnul, muzeul, catedrala. Vede exact ce scrie în carte și, la final, poate spune: „Am vizitat orașul conform planului.” Exploratorul vede și el obiectivele principale, dar apoi o ia pe o străduță lăturalnică pentru că i-a atras atenția ceva și descoperă o brutărie ascunsă pe care niciun ghid nu o menționează. Ca QA, trebuie să fii amândoi: turistul se asigură că am văzut „vedetele” aplicației (cerințele), iar exploratorul găsește problemele ascunse acolo unde nimeni nu s-a gândit să se uite.
:::

![Foto 3 — Rue de l'Abreuvoir, o străduță lăturalnică din Montmartre, Paris, fotografiată în 1932](/images/sessions/masterclass-qa-manual/photos/qa_s2_paris_street.jpg)
<span class="image-caption">**Foto 3** — Străduțele pe care ghidurile turistice nu le menționează: locul preferat al exploratorului. Sursa: R. Auvillain (Paris Musées), Wikimedia Commons, licență CC0</span>

::: warning 🕵️ Ochiul de Tester: scriptat vs. exploratoriu în modulul PIM
- **Scriptat:** „Introdu numele «Popescu», apasă Save, verifică salvarea.” Testul trece.
- **Exploratoriu:** Testerul se întreabă: ce se întâmplă dacă pun un emoji în nume, un nume de 255 de caractere, un apostrof („O'Brien”) sau dacă apăs Save de cinci ori rapid? Descoperă că apostroful produce o eroare internă a serverului (Internal Server Error), iar dublul click creează doi angajați identici.
- **Concluzia QualiAdept:** Testul scriptat a confirmat că funcționalitatea merge. Testul exploratoriu a arătat cum se strică.
:::

::: info 🧪 Exercițiu de reflexie
Ai un caz de test scriptat: „Încărcarea pozei de profil: 1. Click Browse. 2. Selectează photo.jpg. 3. Click Upload.” Scrie o cartă de testare exploratorie de 30 de minute pentru această funcționalitate și listează cel puțin opt „străduțe lăturalnice” pe care le-ai explora (de exemplu un fișier foarte mare, un fișier EXE redenumit în JPG, zece apăsări consecutive pe Upload).
:::

---

## Capitolul 7: Recapitulare, concluzii și proiectul OrangeHRM 🚀

::: info 🧠 Perspectivă
Dacă Sesiunea 1 ți-a arătat de ce testăm, Sesiunea 2 ți-a arătat cum ne organizăm ca să fim eficienți. Un tester fără plan este ca un călător fără busolă: poate ajunge la destinație, dar risipește mult timp și energie pe drum. Acest capitol strânge totul și lansează primul livrabil al proiectului tău de portofoliu.
:::

### 7.1 Recapitulare

- **Planul de testare:** harta strategică a proiectului: scope, abordare, roluri, program, mediu, criterii de intrare/ieșire, suspendare/reluare, riscuri, livrabile.
- **Analiza cerințelor:** vânăm ambiguitățile, incompletitudinile și inconsecvențele și transformăm cerințele vagi în condiții de testare clare.
- **Trasabilitatea:** fiecare cerință are teste, fiecare test are o cerință.
- **Proiectarea cazurilor de test:** ID, titlu, precondiții, date, pași, rezultat așteptat, postcondiții; teste atomice, independente, reproductibile.
- **Nivelurile și Piramida Testării:** de la componentă la acceptare; multe teste rapide la bază, puține teste UI la vârf.
- **Confirmare vs. regresie:** confirmarea verifică reparația, regresia verifică că nu s-a stricat altceva.
- **Scriptat vs. exploratoriu:** rigoarea pașilor scriși plus intuiția descoperirii disciplinate.

### 7.2 Legile strategului QA

1. **Scope-ul este protecția ta.** Ce nu este scris în plan nu poate fi presupus.
2. **Cerințele ambigue nasc defecte sigure.** Clarifică înainte să se scrie prima linie de cod.
3. **Un caz de test fără rezultat așteptat este doar o sugestie.**
4. **Regresia nu este opțională.** Software-ul este un organism interconectat.
5. **Cel mai bun plan nu este cel mai lung, ci cel mai util.**

### 7.3 Șablon de plan de testare „lean” (pentru proiectul tău)

| Secțiune | Ce completezi |
|---|---|
| 1. Identificare | ID plan, versiune, autor, dată |
| 2. Obiective | Ce aplicație, ce release, ce vrem să demonstrăm |
| 3. Scope | În scop / în afara scopului, cu motive |
| 4. Abordare | Niveluri, tipuri, tehnici, manual vs. automat, date de test |
| 5. Roluri | Cine face ce |
| 6. Program | Activități, jaloane, dependențe |
| 7. Mediu și instrumente | URL, browsere, conturi, Jira, TestRail/Zephyr |
| 8. Criterii | Intrare, ieșire, suspendare, reluare |
| 9. Riscuri | Produs și proiect, nivel, atenuare |
| 10. Livrabile și aprobare | Ce documente rezultă și cine semnează |

### 7.4 Tema de casă: „Proiectul OrangeHRM – faza de planificare și design”

Folosește aplicația demo publică OrangeHRM sau o instalare locală.

**Task 1 – Fragment de plan pentru modulul PIM.**

- În scop: cel puțin trei funcționalități.
- În afara scopului: cel puțin două elemente, cu motivul fiecăruia.
- Criterii de ieșire: cel puțin trei condiții măsurabile.
- Un criteriu de suspendare și unul de reluare.

**Task 2 – Analiza cerinței „Adăugare angajat”.** Cerința clientului: „Sistemul trebuie să permită adăugarea unui angajat nou prin completarea numelui și a unui ID unic.”

- Identifică cel puțin două ambiguități.
- Formulează cel puțin două întrebări pentru Product Owner.
- Scrie cel puțin cinci condiții de testare.

**Task 3 – Cazuri de test pentru autentificare.** Scrie trei cazuri de test complete (ID, titlu, precondiții, date, pași, rezultat așteptat, postcondiții):

1. Happy path: autentificare reușită.
2. Negativ: parolă greșită.
3. Validare: câmpuri goale.

**Task 4 – Strategie de regresie.** S-a modificat doar culoarea butonului „Login”. Ce faci la confirmare? Alege un alt modul pe care l-ai include în regresie și justifică alegerea.

**Task 5 – Sesiune exploratorie.** Scrie o cartă de 30 de minute pentru modulul „Directory” și execut-o. Notează observațiile și cel puțin o idee de test nou.

> 💡 **Știai că?** Nu încerca să scrii cel mai lung plan de testare. Scrie-l pe cel mai util. Ne vedem în Sesiunea 3, unde învățăm să găsim defecte fără să rulăm aplicația: testarea statică, review-urile și inspecțiile.

---

## Capitolul Bonus: Trei proiecte care au plătit scump lipsa unui plan realist 🧯

::: info 🧠 Perspectivă
Toate cele trei povești de mai jos au ceva în comun: nu le-a lipsit tehnologia, ci planificarea realistă a testării: timp suficient, criterii de ieșire respectate și curajul de a amâna o lansare. Pentru fiecare, gândește-te ce secțiune a planului de testare ar fi schimbat deznodământul.
:::

### B.1 HealthCare.gov (2013): lansarea care nu a rezistat primei zile

Pe 1 octombrie 2013, guvernul american a lansat HealthCare.gov, portalul prin care milioane de oameni urmau să-și cumpere asigurări de sănătate. Site-ul a cedat aproape imediat: pagini blocate, conturi care nu puteau fi create, erori în datele transmise asigurătorilor. Documentele publicate ulterior au arătat că, în prima zi, doar o mână de oameni au reușit să se înscrie complet. Investigațiile au scos la iveală că testarea end-to-end a sistemului integrat s-a făcut abia cu foarte puțin timp înainte de lansare, că cerințele s-au schimbat până în ultimele săptămâni și că avertismentele despre riscuri nu au dus la amânarea lansării. Repararea a mobilizat o echipă de urgență timp de luni de zile, iar costurile totale ale proiectului au depășit, conform rapoartelor oficiale ulterioare, un miliard de dolari.

![Foto 4 — Președintele Barack Obama vorbind despre problemele HealthCare.gov, 21 octombrie 2013](/images/sessions/masterclass-qa-manual/photos/qa_s2_hcgov.jpg)
<span class="image-caption">**Foto 4** — Discursul din Grădina Trandafirilor, la trei săptămâni după lansare, în care președintele a recunoscut public problemele site-ului. Sursa: The White House (Pete Souza), Wikimedia Commons, licență domeniu public</span>

- **Secțiunea din plan care a lipsit:** programul realist și criteriile de ieșire. Testarea de integrare și de performanță nu a avut timp, iar criteriile de ieșire nu au fost respectate.
- **Lecția:** Data lansării nu este un criteriu de ieșire.

### B.2 Migrarea IT a băncii TSB (2018): un weekend care a durat luni de zile

În aprilie 2018, banca britanică TSB și-a mutat datele a aproximativ cinci milioane de clienți de pe platforma vechii bănci-mamă pe o platformă nouă. După weekendul de migrare, aproape două milioane de clienți au avut probleme serioase: nu își puteau accesa conturile, vedeau soldurile altor clienți sau nu puteau face plăți. Problemele au continuat săptămâni la rând. Raportul independent din 2019 a concluzionat că platforma nu era pregătită pentru lansare și că testarea, inclusiv cea de performanță pe mediul real de producție, fusese insuficientă. Costurile totale au fost estimate la sute de milioane de lire sterline, directorul general a demisionat, iar autoritățile de reglementare au amendat ulterior banca.

![Foto 5 — O sucursală TSB din Marea Britanie](/images/sessions/masterclass-qa-manual/photos/qa_s2_tsb.jpg)
<span class="image-caption">**Foto 5** — O sucursală a băncii TSB. Sursa: Gnesener1900, Wikimedia Commons, licență CC BY-SA 3.0</span>

- **Secțiunea din plan care a lipsit:** riscurile de produs (volumul real, datele reale) și criteriile de ieșire pentru testele de performanță și reziliență.
- **Lecția:** La o migrare, mediul de test trebuie să semene cât mai mult cu producția, iar un plan de revenire (rollback) testat este obligatoriu.

### B.3 Sistemul de bagaje al aeroportului Denver (1995): o automatizare prea ambițioasă

Noul aeroport internațional din Denver (SUA) urma să aibă cel mai avansat sistem automat de bagaje din lume: mii de cărucioare telecomandate pe zeci de kilometri de șine. La testele publice din 1994, sistemul a strivit valize, a împrăștiat haine și a trimis bagaje la porțile greșite. Deschiderea aeroportului a fost amânată cu aproximativ 16 luni, iar costurile suplimentare au fost estimate la sute de milioane de dolari. Sistemul a funcționat ulterior doar parțial și a fost abandonat definitiv în 2005, în favoarea benzilor clasice.

![Foto 6 — Terminalul aeroportului internațional din Denver](/images/sessions/masterclass-qa-manual/photos/qa_s2_denver.jpg)
<span class="image-caption">**Foto 6** — Terminalul aeroportului internațional din Denver, cu acoperișul său inspirat de Munții Stâncoși. Sursa: imtn, Wikimedia Commons, licență CC BY-SA 2.5</span>

- **Secțiunea din plan care a lipsit:** un program realist și o abordare incrementală. Complexitatea a fost subestimată, iar timpul pentru integrare și testare a fost comprimat de o dată de deschidere fixă.
- **Lecția:** Cu cât sistemul este mai complex, cu atât planul trebuie să prevadă mai mult timp pentru integrare, testare și remedierea defectelor.

::: info 🧪 Exercițiu de reflexie
Alege unul dintre cele trei proiecte. Scrie trei criterii de ieșire și două riscuri (unul de produs, unul de proiect) care, dacă ar fi fost incluse și respectate în planul de testare, ar fi putut preveni sau reduce dezastrul.
:::


<InteractiveChallenge id="qa-s2-3" />
