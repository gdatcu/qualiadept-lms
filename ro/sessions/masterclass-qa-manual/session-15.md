# Sesiunea 15: Pregătire ISTQB Foundation Level (CTFL v4.0)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-15.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

Am ajuns la ultima sesiune a cursului. În 14 sesiuni ai învățat să gândești ca un tester, să planifici, să faci review-uri, să gestionezi testele în Jira, să proiectezi cazuri de test cu tehnici black-box și white-box, să testezi interfețe, API-uri și baze de date. Acum este momentul să transformi această experiență într-o certificare recunoscută internațional: **ISTQB® Certified Tester Foundation Level (CTFL)**, versiunea 4.0 a programei.

Această sesiune nu înlocuiește programa oficială (*syllabus*) și nici glosarul ISTQB, pe care trebuie să le citești integral. Ea îți oferă trei lucruri pe care nu le găsești în documentele oficiale: o **hartă** care leagă fiecare capitol al programei de sesiunile cursului nostru, o **strategie** de citire a întrebărilor (unde se ascund capcanele și cum le eviți) și un **examen de simulare** cu 40 de întrebări originale, scrise de QualiAdept după structura reală a examenului, cu explicații detaliate pentru fiecare răspuns.

> 💡 **Știai că?** Regulile de examen (număr de întrebări, durată, prag de promovare, timp suplimentar) sunt stabilite de ISTQB și aplicate de furnizorii de examen. Informațiile din această sesiune corespund programei CTFL v4.0 la data redactării. Înainte de înscriere, verifică întotdeauna regulile actuale pe site-ul oficial istqb.org și la furnizorul ales.

---

## Capitolul 1: Ce este ISTQB și de ce contează 🎓

::: info 🧠 Perspectivă
În Sesiunea 1.2 am studiat cele 7 principii ale testării și am spus că ele sunt „baza teoretică pentru certificarea ISTQB Foundation Level”. Atunci era o promisiune; acum o îndeplinim. Tot ce ai învățat în curs are un corespondent în programa oficială, de la lanțul eroare–defect–eșec (S1) la tehnicile de design al testelor (S5–S6). Certificarea nu îți va da experiența pe care ai acumulat-o la laborator, dar îți dă un **vocabular comun** cu orice tester din lume.
:::

### 1.1 ISTQB pe scurt

**ISTQB®** (International Software Testing Qualifications Board) este o organizație non-profit care definește un program internațional de certificare pentru testeri. Rădăcinile ei sunt în programul de calificare în testare lansat în Marea Britanie la sfârșitul anilor '90, iar organizația a fost înființată oficial în 2002 și este înregistrată în Belgia. ISTQB nu organizează direct examenele. El elaborează programele (*syllabi*), glosarul și regulile de examinare, iar examenele sunt administrate de **consilii naționale** (*Member Boards*) și de **furnizori de examen** (*Exam Providers*) acreditați.

Ce înseamnă asta pentru tine, practic:

- **Programa este publică și gratuită.** Poți descărca de pe istqb.org programa CTFL v4.0, glosarul și seturi oficiale de întrebări de probă (*sample exams*).
- **Cursul nu este obligatoriu.** Poți susține examenul și fără un curs acreditat; cursul nostru te pregătește practic, dar pentru examen contează programa oficială.
- **Certificatul Foundation nu expiră.** Odată obținut, rămâne valabil. Versiunile programei se actualizează, dar certificatul tău rămâne.

### 1.2 Unde se află Foundation Level în schema ISTQB

Foundation Level este punctul de intrare. Fără el nu poți susține niciun examen de nivel avansat. Schema ISTQB este organizată pe mai multe direcții (fluxuri): un nucleu de bază (*Core*), module dedicate metodelor Agile și numeroase module de specialitate (testare de performanță, securitate, automatizare, AI, testare mobilă și altele). Denumirile exacte și structura se schimbă în timp, de aceea verifică portofoliul actual pe site-ul oficial.

![Fig. 1 — Schema simplificată a certificărilor ISTQB](/images/sessions/masterclass-qa-manual/qa_s15/fig01_scheme.png)
<span class="image-caption">**Fig. 1** — Schema simplificată a certificărilor ISTQB:</span>

- **Baza (Foundation Level – CTFL):** obligatorie pentru toate celelalte niveluri. Este examenul pentru care ne pregătim în această sesiune.
- **Nivelul avansat (Advanced Level):** rolurile Test Analyst, Technical Test Analyst și Test Management.
- **Modulele de specialitate:** de exemplu automatizare, performanță, securitate, testarea sistemelor AI, testare mobilă, testare Agile.
- **Nivelul expert:** pentru profesioniștii cu experiență îndelungată în testare.
- **Notă:** schema este simplificată didactic; portofoliul exact se actualizează periodic de către ISTQB.

### 1.3 De ce merită certificarea

Certificarea nu te transformă peste noapte într-un tester senior, dar are trei beneficii concrete:

1. **Filtrul de recrutare.** Multe anunțuri de angajare pentru poziții de QA menționează ISTQB Foundation ca cerință sau avantaj. Pentru cineva care face o reconversie profesională, certificatul compensează lipsa unei diplome în IT.
2. **Limbajul comun.** Când un coleg din Germania spune „decision table testing” sau „exit criteria”, știi exact la ce se referă. Programa standardizează termenii.
3. **Structura gândirii.** Pregătirea te obligă să organizezi tot ce știi într-un model coerent, cu activități, roluri, tehnici și riscuri, pe care îl poți explica la un interviu.

::: tip 💡 Analogia QualiAdept: „Permisul de conducere”
Certificarea ISTQB Foundation seamănă cu permisul de conducere. Nu te face pilot de Formula 1 și nici nu garantează că nu vei avea niciodată un accident. Dar dovedește că știi regulile de circulație, semnele și manevrele de bază, și că un examinator independent a verificat asta. Experiența reală se acumulează după, pe drum. Iar un șofer cu permis și cu 10.000 de kilometri la volan este întotdeauna mai valoros decât unul care are doar permisul. Cursul nostru ți-a dat kilometrii; acum luăm permisul.
:::

![Foto 1 — Studenți învățând în biblioteca unei universități. Pregătirea pentru certificare cere, ca orice examen, timp dedicat și constanță.](/images/sessions/masterclass-qa-manual/photos/qa_s15_library.jpg)
<span class="image-caption">**Foto 1** — Studenți învățând în biblioteca unei universități. Pregătirea pentru certificare cere, ca orice examen, timp dedicat și constanță. Sursa: Gary Todd, Wikimedia Commons, CC0 (domeniu public)</span>

::: info 🧪 Exercițiu de reflexie
Caută trei anunțuri de angajare pentru poziții de QA (Junior sau Mid) din orașul tău sau remote. De câte ori apare ISTQB? Ca cerință obligatorie sau ca avantaj? Ce alte competențe din cursul nostru (SQL, Postman, Jira) apar în aceleași anunțuri?
:::

---

## Capitolul 2: Structura examenului și regulile de înscriere 📋

::: info 🧠 Perspectivă
În Sesiunea 2 am scris un plan de testare pentru OrangeHRM: am definit obiectivele, criteriile de intrare și de ieșire, resursele și calendarul. Examenul ISTQB merită exact același tratament. Îl abordăm ca pe un proiect de testare: cunoaștem „specificația” (structura examenului), definim criteriul de ieșire (26 din 40), estimăm efortul și gestionăm riscurile (timp, emoții, capcane).
:::

### 2.1 Datele examenului CTFL v4.0

| Element | Valoare | Comentariu |
|---|---|---|
| Număr de întrebări | 40 | toate cu alegere multiplă |
| Punctaj | 1 punct / întrebare | nu există depunctare pentru răspuns greșit |
| Prag de promovare | 26 de puncte (65%) | adică poți greși cel mult 14 întrebări |
| Durată | 60 de minute | standard, în limba maternă |
| Timp suplimentar | de regulă +25% (75 de minute) | pentru candidații care dau examenul în altă limbă decât limba maternă |
| Tip de examen | „closed book” | fără materiale, fără acces la internet |
| Condiții de înscriere | niciuna | nu este obligatoriu un curs acreditat |
| Valabilitatea certificatului | nelimitată | certificatul Foundation nu expiră |

**Atenție la răspunsurile multiple.** Majoritatea întrebărilor au un singur răspuns corect din patru variante (a, b, c, d). Unele întrebări cer **două** răspunsuri corecte din cinci variante, iar enunțul spune explicit acest lucru („Selectați DOUĂ variante”). Pentru punctaj trebuie să le alegi corect pe amândouă; nu există punctaj parțial.

![Foto 2 — Studenți ai Universității Oxford în drum spre examene. Examenul ISTQB se poate susține la un centru de examen sau online, cu supraveghere la distanță.](/images/sessions/masterclass-qa-manual/photos/qa_s15_exam.jpg)
<span class="image-caption">**Foto 2** — Studenți ai Universității Oxford în drum spre examene. Examenul ISTQB se poate susține la un centru de examen sau online, cu supraveghere la distanță. Sursa: Philip Halling (geograph.org.uk), Wikimedia Commons, licență CC BY-SA 2.0</span>

### 2.2 Distribuția întrebărilor pe capitole

Examenul acoperă cele șase capitole ale programei CTFL v4.0, cu un număr fix de întrebări pe capitol:

| Capitol al programei | Întrebări | Sesiuni din cursul nostru |
|---|---|---|
| 1. Fundamentele testării | 8 | S1, S1.2 |
| 2. Testarea pe parcursul ciclului de viață al dezvoltării software | 6 | S2, S4, S7–S10 |
| 3. Testarea statică | 4 | S3 |
| 4. Analiza și designul testelor | 11 | S5, S6 |
| 5. Gestionarea activităților de testare | 9 | S2, S4 |
| 6. Instrumente de testare | 2 | S4, S8–S10 |

![Fig. 2 — Distribuția celor 40 de întrebări pe capitolele programei](/images/sessions/masterclass-qa-manual/qa_s15/fig02_chapters.png)
<span class="image-caption">**Fig. 2** — Distribuția celor 40 de întrebări pe capitolele programei:</span>

- **Capitolul 4 (11 întrebări):** cel mai greu cântărit. Conține și majoritatea întrebărilor de aplicare (K3), cu tehnicile EP, BVA, tabele de decizie și tranziții de stare.
- **Capitolele 5 și 1 (9 și 8 întrebări):** împreună cu capitolul 4 adună 28 de întrebări, adică peste două treimi din examen.
- **Capitolul 6 (2 întrebări):** cel mai mic, dar două puncte pot face diferența dintre 25 și 27.
- **Strategia QualiAdept:** studiază proporțional cu greutatea, dar nu sări niciun capitol.

### 2.3 Nivelurile cognitive K1, K2 și K3

Fiecare obiectiv de învățare din programă are un **nivel cognitiv** (*K-level*), care îți spune ce tip de întrebare să te aștepți:

| Nivel | Verb-cheie | Ce cere întrebarea | Întrebări (din 40) |
|---|---|---|---|
| K1 – a-ți aminti | „identifică”, „amintește” | recunoașterea unui termen sau a unei definiții | 8 |
| K2 – a înțelege | „explică”, „compară”, „clasifică”, „dă exemple” | alegerea motivului, a diferenței, a exemplului potrivit | 24 |
| K3 – a aplica | „aplică”, „calculează”, „pregătește” | rezolvarea unui scenariu concret (calcul, tabel, stări) | 8 |

![Fig. 3 — Nivelurile cognitive și ponderea lor în examen](/images/sessions/masterclass-qa-manual/qa_s15/fig03_klevels.png)
<span class="image-caption">**Fig. 3** — Nivelurile cognitive și ponderea lor în examen:</span>

- **K1 (8 întrebări):** glosarul este suficient. Dacă știi definiția exactă, răspunzi în 30 de secunde.
- **K2 (24 de întrebări):** majoritatea examenului. Cere înțelegere, nu memorare: de ce, prin ce diferă, care este un exemplu.
- **K3 (8 întrebări):** probleme practice. Îți iau cel mai mult timp, dar sunt și cele mai sigure puncte dacă ai exersat tehnicile.
- **Consecință practică:** a memora definiții nu ajunge. Peste 80% din întrebări cer înțelegere sau aplicare.

### 2.4 Cum te înscrii la examen

Procesul de înscriere este, în linii mari, același la toți furnizorii acreditați:

1. **Alegi furnizorul de examen.** Pe istqb.org găsești consiliile naționale și furnizorii de examen recunoscuți pentru România. Unii furnizori internaționali (de exemplu iSQI, GASQ sau alții acreditați) oferă examene online, cu supraveghere la distanță. Verifică întotdeauna pe site-ul oficial că furnizorul este acreditat.
2. **Alegi limba și formatul.** Examen online (acasă, cu cameră web și supraveghere la distanță) sau la un centru de examen. Verifică limbile disponibile și, dacă nu dai examenul în limba maternă, cere timpul suplimentar la înscriere.
3. **Îți creezi contul și plătești taxa.** Costul diferă în funcție de furnizor și de țară; verifică prețul actual înainte de a planifica bugetul.
4. **Programezi data.** Lasă-ți cel puțin 4 săptămâni de pregătire după ultima sesiune a cursului (planul din Capitolul 3).
5. **Pregătești ziua examenului.** La examenul online: act de identitate valabil, cameră și microfon funcționale, birou complet liber, cameră în care nu intră nimeni. Furnizorul îți face de obicei o verificare tehnică înainte.
6. **Primești rezultatul.** La examenele pe calculator, rezultatul preliminar apare de obicei imediat după finalizare; certificatul vine ulterior, în format electronic.

![Fig. 4 — Drumul de la înscriere la certificat](/images/sessions/masterclass-qa-manual/qa_s15/fig04_registration.png)
<span class="image-caption">**Fig. 4** — Drumul de la înscriere la certificat:</span>

- **Pașii 1–3 (administrativ):** furnizor, limbă și format, cont și plată. Fă-i cu cel puțin două săptămâni înainte de data dorită.
- **Pasul 4 (programarea):** creează un termen-limită real, care îți disciplinează studiul.
- **Pasul 5 (ziua examenului):** verificarea tehnică și a identității durează; conectează-te cu 30 de minute mai devreme.
- **Pasul 6 (rezultatul):** dacă nu promovezi, te poți reînscrie. Analizează raportul pe capitole, dacă furnizorul ți-l oferă.

::: warning 🕵️ Ochiul de Tester: examenul online este și el un sistem de testat
Un tester cu experiență tratează platforma de examen online ca pe orice aplicație: citește cerințele tehnice (browser, sistem de operare, viteză minimă a conexiunii), rulează testul de compatibilitate oferit de furnizor cu câteva zile înainte, pe **același** calculator și în **aceeași** rețea în care va da examenul, și pregătește un „plan B” (laptop încărcat, hotspot pe telefon). Defectele de mediu nu țin de cunoștințele tale, dar te pot costa examenul. Gestionează-le ca pe niște riscuri de proiect.
:::

::: info 🧪 Exercițiu de reflexie
Scrie un mini-plan de testare pentru propriul tău examen: obiectiv, criteriu de ieșire (scorul-țintă la simulări înainte de examen), riscuri (de produs: capitolele slabe; de proiect: timpul, conexiunea, emoțiile) și măsuri de reducere pentru fiecare risc.
:::

---


<InteractiveChallenge id="qa-s15-1" />

## Capitolul 3: Harta programei și planul de studiu 🗺️

::: info 🧠 Perspectivă
În Sesiunea 4 am învățat să spargem un obiectiv mare (un Epic) în bucăți livrabile (Story-uri și Task-uri). Pregătirea pentru examen funcționează la fel: „Vreau să iau ISTQB” este un Epic. Fiecare capitol al programei este un Story, iar fiecare obiectiv de învățare este un Task pe care îl poți bifa. În acest capitol construim harta completă și un plan de patru săptămâni.
:::

### 3.1 Ce conține fiecare capitol al programei

Tabelul de mai jos rezumă conceptele-cheie din fiecare capitol al programei CTFL v4.0 și le leagă de sesiunile cursului. Folosește-l ca listă de verificare: pentru fiecare rând, întreabă-te dacă poți explica conceptul cu propriile cuvinte și dacă poți da un exemplu din laborator.

| Capitol | Concepte-cheie | Unde le-am lucrat |
|---|---|---|
| 1. Fundamente | obiectivele testării; testare vs. depanare; eroare, defect, eșec, cauză-rădăcină; cele 7 principii; activitățile și artefactele testării (testware); trasabilitatea; rolurile; abordarea „whole team”; independența testării | S1, S1.2 |
| 2. Ciclul de viață | testarea în modele secvențiale, iterative și Agile; bune practici; TDD, ATDD, BDD; DevOps; shift-left; retrospective; nivelurile de test (component, integrare de componente, sistem, integrare de sisteme, acceptare); tipurile de test (funcțional, nefuncțional, black-box, white-box); testarea de confirmare și de regresie; testarea de mentenanță | S2, S4, S7–S10 |
| 3. Testarea statică | produse de lucru examinabile; valoarea testării statice; diferența față de testarea dinamică; feedback timpuriu; procesul de review; rolurile; tipurile de review (informal, walkthrough, review tehnic, inspecție); factorii de succes | S3 |
| 4. Analiza și designul | EP, BVA (2 și 3 valori), tabele de decizie, tranziții de stare; testarea instrucțiunilor și a ramurilor (statement, branch); error guessing, testare exploratorie, testare pe bază de checklist; criterii de acceptare, ATDD, colaborarea pentru scrierea user story-urilor | S5, S6 |
| 5. Management | planul de testare; contribuția testerului la planificarea iterațiilor și a release-urilor; criteriile de intrare și de ieșire; estimarea (inclusiv în trei puncte); prioritizarea; piramida testelor; cadranele testării; riscurile de produs și de proiect; analiza și controlul riscurilor; monitorizare, control, metrici, rapoarte; managementul configurației; managementul defectelor | S2, S4 |
| 6. Instrumente | categorii de instrumente de testare; beneficiile și riscurile automatizării | S4, S8–S10 |

![Fig. 5 — Harta: capitolele programei și sesiunile cursului](/images/sessions/masterclass-qa-manual/qa_s15/fig05_map.png)
<span class="image-caption">**Fig. 5** — Harta: capitolele programei și sesiunile cursului:</span>

- **Stânga:** cele șase capitole ale programei CTFL v4.0, cu numărul de întrebări din examen.
- **Dreapta:** sesiunile cursului QualiAdept, grupate pe module.
- **Legăturile:** arată unde ai lucrat practic fiecare capitol. Un capitol cu multe legături (de exemplu capitolul 2) este acoperit din mai multe unghiuri.
- **Utilizare:** dacă un capitol îți iese slab la simulare, recitește programa oficială **și** reia exercițiile din sesiunea corespunzătoare.

> 💡 **Știai că?** În programa v4.0, mai mulți termeni s-au schimbat față de versiunea 3.1. De exemplu, *decision coverage* a fost înlocuit de *branch coverage* (acoperirea ramurilor), iar principiul „paradoxul pesticidelor” a devenit „testele se uzează” (*tests wear out*). La examen se folosește terminologia programei v4.0. Dacă studiezi din materiale mai vechi, verifică termenii în glosarul actual.

### 3.2 Planul QualiAdept de patru săptămâni

Planul presupune aproximativ 6–8 ore de studiu pe săptămână, după ce ai terminat cursul. Dacă ai mai puțin timp, întinde-l pe 6 săptămâni; nu sări etapele.

| Săptămâna | Obiectiv | Activități | Livrabil |
|---|---|---|---|
| 1 | Citirea completă a programei | capitolele 1–3 din programă, glosarul pentru termenii din ele, fișe proprii | o fișă de 1 pagină pentru fiecare capitol |
| 2 | Capitolul 4, cel mai important | capitolul 4; câte 10 exerciții pentru fiecare tehnică (EP, BVA, tabele de decizie, stări); reluarea laboratoarelor S5–S6 | un caiet de exerciții rezolvate |
| 3 | Capitolele 5–6 + prima simulare | capitolele 5–6; estimare în trei puncte și prioritizare; simularea QualiAdept din Capitolul 5 | scorul la prima simulare și lista greșelilor |
| 4 | Recapitulare țintită | reluarea capitolelor cu cele mai multe greșeli; seturile oficiale de întrebări de probă ISTQB; a doua și a treia simulare, cronometrate | scor constant ≥ 32/40 la simulări |

![Fig. 6 — Planul de studiu de patru săptămâni](/images/sessions/masterclass-qa-manual/qa_s15/fig06_study_plan.png)
<span class="image-caption">**Fig. 6** — Planul de studiu de patru săptămâni:</span>

- **Săptămâna 1:** fundamentele, ciclul de viață și testarea statică (18 întrebări posibile).
- **Săptămâna 2:** designul testelor (11 întrebări, majoritatea de aplicare). Este săptămâna cu cel mai mult exercițiu practic.
- **Săptămâna 3:** managementul și instrumentele (11 întrebări), plus prima simulare completă.
- **Săptămâna 4:** recapitulare pe baza greșelilor, nu pe baza preferințelor. Criteriul de ieșire este un scor constant de cel puțin 32 din 40 (80%).
- **De ce 32 și nu 26?** Emoțiile și oboseala din ziua examenului costă de obicei câteva puncte. Marja de siguranță te protejează.

::: tip 💡 Analogia QualiAdept: „Antrenamentul pentru maraton”
Nimeni nu aleargă un maraton fără să fi alergat înainte distanțe lungi, cronometrat, în condiții reale. Simulările de examen sunt alergările tale lungi: îți arată unde „te lasă picioarele” (capitolele slabe), cum îți gestionezi ritmul (timpul pe întrebare) și cum reacționezi la oboseală (ultimele 10 întrebări). Un alergător care s-a antrenat doar citind despre alergare nu termină cursa. Un candidat care doar a citit programa, fără simulări cronometrate, riscă la fel.
:::

![Foto 3 — O clepsidră. La examen ai, în medie, 90 de secunde pe întrebare, așa că gestionarea timpului face parte din pregătire.](/images/sessions/masterclass-qa-manual/photos/qa_s15_hourglass.jpg)
<span class="image-caption">**Foto 3** — O clepsidră. La examen ai, în medie, 90 de secunde pe întrebare, așa că gestionarea timpului face parte din pregătire. Sursa: John Morgan, Wikimedia Commons, licență CC BY 2.0</span>

::: info 🧪 Exercițiu de reflexie
Notează-ți, pe o scară de la 1 la 5, cât de sigur te simți pe fiecare dintre cele șase capitole. Înmulțește fiecare notă cu numărul de întrebări din capitol. Unde obții cel mai mic produs? Acolo începe săptămâna ta de recapitulare țintită.
:::

---

## Capitolul 4: Cum citești o întrebare ISTQB: capcane și strategii 🧩

::: info 🧠 Perspectivă
În Sesiunea 3 am învățat să facem review la cerințe: să căutăm ambiguități, cuvinte absolute, presupuneri ascunse și contradicții. O întrebare de examen este o cerință foarte scurtă, scrisă cu grijă, cu un singur răspuns „conform programei”. Tehnicile de review din Sesiunea 3 sunt exact cele care te ajută să citești printre rânduri.
:::

### 4.1 Anatomia unei întrebări

Orice întrebare are trei părți: **enunțul** (*stem*), care descrie situația și cere ceva precis, **răspunsul corect** (*key*) și **distractorii**, adică variantele greșite construite să pară plauzibile. Distractorii bine scriși nu sunt absurzi. Ei sunt fie adevărați, dar nu răspund la întrebare, fie aproape corecți, cu un singur cuvânt greșit.

![Fig. 7 — Anatomia unei întrebări de examen](/images/sessions/masterclass-qa-manual/qa_s15/fig07_question_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomia unei întrebări de examen:</span>

- **Contextul:** descrierea situației (un proiect, o echipă, o problemă). Conține de obicei indiciul principal.
- **Cerința propriu-zisă:** „Care dintre următoarele este CEL MAI probabil...”, „Care NU este...”, „Selectați DOUĂ...”. Cuvintele scrise cu majuscule sunt cele mai importante.
- **Răspunsul corect:** cel care corespunde programei, nu neapărat practicii din compania ta.
- **Distractorii:** variante adevărate în alt context, termeni apropiați (confirmare vs. regresie) sau formulări absolute („întotdeauna”, „garantează”).

### 4.2 Cele 10 capcane clasice

| # | Capcana | Cum arată | Cum o eviți |
|---|---|---|---|
| 1 | Cuvinte absolute | „garantează”, „dovedește”, „întotdeauna”, „niciodată”, „toate” | Testarea rar garantează ceva; variantele absolute sunt de obicei greșite |
| 2 | Negația ascunsă | „Care NU este...”, „cu EXCEPȚIA” | Subliniază negația; marchează fiecare variantă cu A (adevărat) / F (fals) și alege intrusul |
| 3 | Superlativul | „CEL MAI bun”, „CEL MAI probabil”, „PRIMUL pas” | Pot fi mai multe variante corecte; alege-o pe cea mai bună pentru contextul dat |
| 4 | Termeni-gemeni | eroare / defect / eșec; confirmare / regresie; verificare / validare | Învață perechile ca opoziții, cu câte un exemplu pentru fiecare |
| 5 | Practica vs. programa | „La noi în firmă facem altfel” | Examenul cere răspunsul conform programei ISTQB |
| 6 | Adevărat, dar irelevant | o variantă corectă ca afirmație, dar care nu răspunde la cerință | Recitește cerința înainte de a bifa |
| 7 | Limitele „off-by-one” | BVA cu 99/100 vs. 100/101; interval deschis vs. închis | Desenează axa, ca în Sesiunea 5 |
| 8 | Numărarea partițiilor | uitarea partițiilor invalide sau a celor „pe sus” | Scrie explicit toate partițiile înainte de a număra |
| 9 | Două răspunsuri | „Selectați DOUĂ variante” | Fără punctaj parțial; caută două afirmații independente corecte |
| 10 | Nivelul de test greșit | integrare de componente vs. integrare de sisteme | Întreabă-te: interfața este în interiorul sistemului sau cu exteriorul? |

![Fig. 8 — Cuvintele-semnal dintr-o întrebare](/images/sessions/masterclass-qa-manual/qa_s15/fig08_trap_words.png)
<span class="image-caption">**Fig. 8** — Cuvintele-semnal dintr-o întrebare:</span>

- **Roșu (suspecte):** cuvinte absolute, precum „garantează”, „dovedește”, „100%”, „complet”, „elimină”. O variantă care le conține este rareori corectă.
- **Portocaliu (atenție maximă):** negații și superlative, precum „NU”, „EXCEPȚIE”, „CEL MAI”, „PRIMUL”. Ele schimbă complet sensul cerinței.
- **Verde (de obicei sigure):** formulări moderate, precum „reduce riscul”, „poate ajuta”, „crește încrederea”, „contribuie la”. Corespund modului în care programa descrie testarea.

### 4.3 Exemple comentate

**Exemplul 1: cuvântul absolut.**
*„Care este principalul beneficiu al testării? a) Garantează că software-ul nu are defecte. b) Reduce riscul apariției eșecurilor în operare. c) Dovedește că cerințele sunt complete. d) Elimină nevoia de depanare.”*

Variantele a, c și d conțin cuvinte absolute („garantează”, „dovedește”, „elimină”) și contrazic primul principiu: testarea arată prezența defectelor, nu absența lor. Răspunsul corect este **b**.

**Exemplul 2: termenii-gemeni.**
*„După repararea unui defect, testerul rulează din nou testul care a eșuat, ca să verifice reparația. Cum se numește această activitate?”*

Capcana este confuzia dintre **testarea de confirmare** (re-rularea testului care a eșuat, ca să confirmi reparația) și **testarea de regresie** (rularea altor teste, ca să verifici că reparația nu a stricat altceva). Răspunsul corect este testarea de confirmare.

**Exemplul 3: practica vs. programa.**
*„Cine este responsabil, de regulă, pentru testarea componentelor (component testing)?”* Poate în echipa ta testerii scriu și testele unitare. Programa spune însă că testarea componentelor este realizată de obicei de dezvoltatori, în mediul lor de dezvoltare. Răspunzi conform programei.

::: warning 🕵️ Ochiul de Tester: tehnica „A/F pe fiecare variantă”
Pentru întrebările lungi sau cu negații, nu căuta direct răspunsul. Ia fiecare variantă separat și scrie lângă ea A (adevărat conform programei) sau F (fals). La o întrebare normală, alegi singurul A. La o întrebare cu „NU”, alegi singurul F. La „Selectați DOUĂ”, alegi cei doi de A. Este exact tehnica din review-urile Sesiunii 3: evaluezi fiecare cerință independent, înainte de a trage o concluzie despre document.
:::

### 4.4 Gestionarea timpului în examen

Ai 60 de minute (sau 75, cu timpul suplimentar) pentru 40 de întrebări, adică 1,5 minute (respectiv aproape 1,9 minute) pe întrebare, în medie. Dar întrebările nu sunt egale: un K1 durează 30 de secunde, un K3 poate dura 3–4 minute.

![Fig. 9 — Strategia de timp în trei treceri](/images/sessions/masterclass-qa-manual/qa_s15/fig09_time_strategy.png)
<span class="image-caption">**Fig. 9** — Strategia de timp în trei treceri:</span>

- **Prima trecere (aproximativ 30 de minute):** răspunzi la toate întrebările pe care le știi sigur. Pe cele lungi sau nesigure le marchezi pentru revenire. Nu zăbovi mai mult de 2 minute pe nicio întrebare.
- **A doua trecere (aproximativ 20 de minute):** rezolvi întrebările marcate, inclusiv problemele K3. Desenează axe, tabele și diagrame de stări pe ciorna permisă.
- **A treia trecere (ultimele 10 minute):** verifici că nu ai lăsat nicio întrebare fără răspuns. Nu există depunctare, deci un răspuns ghicit este mereu mai bun decât niciunul.
- **Regula de aur:** nu schimba un răspuns la verificare decât dacă ai găsit un motiv concret (ai recitit cerința și ai observat un „NU”, de exemplu).

::: info 🧪 Exercițiu de reflexie
Ia trei întrebări din simularea din capitolul următor, la alegere, și analizează-le înainte de a răspunde: subliniază cuvintele-semnal, identifică nivelul K și marchează fiecare variantă cu A/F. Abia apoi alege răspunsul și verifică-l în cheia din Capitolul 6.
:::

---

## Capitolul 5: Examenul de simulare QualiAdept (40 de întrebări) 📝

::: info 🧠 Perspectivă
Acesta este momentul în care toate sesiunile cursului se întâlnesc. Întrebările de mai jos sunt **originale**, scrise de QualiAdept după structura reală a examenului CTFL v4.0: 40 de întrebări, cu distribuția pe capitole 8 / 6 / 4 / 11 / 9 / 2 și cu 8 întrebări K1, 24 K2 și 8 K3. Multe dintre ele folosesc scenarii din laboratoarele noastre (OrangeHRM, Simple Books API, baza qualiadept_hr), ca să vezi cum se traduce experiența practică în limbajul examenului. Nu sunt întrebări din examenele oficiale. Pentru întrebările oficiale de probă, descarcă seturile publicate pe istqb.org.
:::

### 5.1 Instrucțiuni

- Cronometrează-te: **60 de minute** (sau 75, dacă vei da examenul într-o limbă care nu este limba ta maternă).
- Lucrează fără notițe, ca la examenul real. Ai voie cu o foaie de ciornă.
- Fiecare întrebare are un singur răspuns corect, cu excepția celor marcate „Selectați DOUĂ”.
- Notează-ți răspunsurile pe o foaie separată, apoi verifică-le în Capitolul 6.
- Pragul de promovare este **26 din 40**. Ținta QualiAdept înainte de examenul real este **32 din 40**.

![Foto 4 — Foaie de răspuns pentru teste cu alegere multiplă. Examenul ISTQB Foundation are 40 de întrebări de acest tip.](/images/sessions/masterclass-qa-manual/photos/qa_s15_answersheet.jpg)
<span class="image-caption">**Foto 4** — Foaie de răspuns pentru teste cu alegere multiplă. Examenul ISTQB Foundation are 40 de întrebări de acest tip. Sursa: Lexilovescaffeine, Wikimedia Commons, CC0 (domeniu public)</span>

### 5.2 Capitolul 1 al programei: Fundamentele testării

**Întrebarea 1** *(Capitolul 1 · K1)*. Care dintre următoarele este un obiectiv tipic al testării?

- a) Să demonstreze că software-ul nu conține defecte.
- b) Să evalueze produsele de lucru și să declanșeze eșecuri, pentru a găsi defecte și a reduce riscul.
- c) Să identifice și să corecteze cauza defectelor din cod.
- d) Să garanteze o acoperire de 100% a tuturor combinațiilor de date de intrare.

**Întrebarea 2** *(Capitolul 1 · K2)*. Un dezvoltator înțelege greșit regula de calcul a zilelor de concediu și scrie în cod o formulă care nu exclude sărbătorile legale. În producție, un angajat vede în OrangeHRM un sold de concediu mai mic decât cel real. Care afirmație descrie corect situația?

- a) Neînțelegerea regulii este un eșec, formula greșită este un defect, soldul greșit este o eroare.
- b) Toate trei sunt defecte, pentru că fiecare produce un rezultat greșit.
- c) Neînțelegerea regulii este un defect, formula greșită este o eroare, soldul greșit este un eșec.
- d) Neînțelegerea regulii este o eroare, formula greșită este un defect, soldul greșit afișat este un eșec.

**Întrebarea 3** *(Capitolul 1 · K2)*. Care dintre următoarele descrie cel mai bine **depanarea** (*debugging*), spre deosebire de testare?

- a) Executarea cazurilor de test pentru a declanșa eșecuri.
- b) Re-rularea testelor după o modificare, pentru a verifica efectele secundare.
- c) Găsirea, analizarea și eliminarea cauzelor unui eșec.
- d) Examinarea cerințelor pentru a găsi ambiguități.

**Întrebarea 4** *(Capitolul 1 · K2)*. O echipă rulează aceeași suită de regresie de opt luni, fără nicio modificare. În ultimele trei luni, suita nu a mai găsit niciun defect, deși utilizatorii raportează probleme noi. Ce principiu al testării ilustrează această situație?

- a) Testele se uzează (*tests wear out*).
- b) Defectele se grupează.
- c) Testarea arată prezența defectelor, nu absența lor.
- d) Testarea depinde de context.

**Întrebarea 5** *(Capitolul 1 · K1)*. Ce consecință practică are principiul „testarea exhaustivă este imposibilă”?

- a) Automatizarea permite, în final, testarea tuturor combinațiilor.
- b) Testarea trebuie oprită imediat ce se găsește primul defect critic.
- c) Efortul de testare trebuie concentrat folosind tehnici de testare, prioritizare și testare bazată pe risc.
- d) Testarea trebuie făcută doar de testeri independenți.

**Întrebarea 6** *(Capitolul 1 · K2)*. În timpul cărei activități de testare se analizează baza de testare pentru a identifica și prioritiza **condițiile de test**?

- a) Finalizarea testelor.
- b) Analiza testelor.
- c) Implementarea testelor.
- d) Planificarea testelor.

**Întrebarea 7** *(Capitolul 1 · K2)*. Care este un beneficiu al testării realizate de testeri independenți?

- a) Testarea independentă elimină nevoia testării de componente făcute de dezvoltatori.
- b) Testerii independenți pot recunoaște alte tipuri de eșecuri decât autorii, pentru că au perspective și prejudecăți diferite.
- c) Testerii independenți nu au nevoie de documentația proiectului.
- d) Testerii independenți sunt întotdeauna mai rapizi decât dezvoltatorii.

**Întrebarea 8** *(Capitolul 1 · K1)*. Care dintre următoarele **NU** este, de regulă, un artefact de testare (*testware*)?

- a) Codul sursă al aplicației testate.
- b) Datele de test.
- c) Rapoartele de defecte.
- d) Planul de testare.

### 5.3 Capitolul 2 al programei: Testarea pe parcursul ciclului de viață

**Întrebarea 9** *(Capitolul 2 · K2)*. Care dintre următoarele este o bună practică de testare, valabilă indiferent de modelul ciclului de viață ales?

- a) Testarea începe doar după ce codul este complet.
- b) Testarea de acceptare se face înaintea testării de sistem.
- c) Fiecare nivel de test este realizat de aceeași persoană, pentru consecvență.
- d) Pentru fiecare activitate de dezvoltare există o activitate de testare corespunzătoare.

**Întrebarea 10** *(Capitolul 2 · K2)*. Care dintre următoarele este un exemplu de abordare **shift-left**?

- a) Rularea testelor de performanță în producție, după lansare.
- b) Monitorizarea erorilor raportate de utilizatori după lansare.
- c) Scrierea testelor de acceptare și review-ul user story-urilor înainte de implementare.
- d) Amânarea testelor de regresie până la sfârșitul release-ului.

**Întrebarea 11** *(Capitolul 2 · K2)*. Echipa testează interfața dintre OrangeHRM și un sistem extern de salarizare, administrat de un alt furnizor. Ce nivel de test este acesta?

- a) Testarea componentelor.
- b) Testarea de acceptare de către utilizator.
- c) Testarea integrării componentelor.
- d) Testarea integrării sistemelor.

**Întrebarea 12** *(Capitolul 2 · K2)*. Un tester verifică dacă endpoint-ul `GET /books` al Simple Books API răspunde în sub 500 ms atunci când 200 de utilizatori trimit simultan request-uri. Ce tip de testare este acesta?

- a) Testare white-box.
- b) Testare funcțională.
- c) Testare nefuncțională.
- d) Testare de confirmare.

**Întrebarea 13** *(Capitolul 2 · K2)*. După ce un defect din formularul de login a fost reparat, testerul (1) rulează din nou testul care eșuase și (2) rulează suita automată de login și profil, ca să se asigure că reparația nu a afectat altceva. Cum se numesc corect cele două activități?

- a) Ambele sunt testare de confirmare.
- b) (1) testare de regresie, (2) testare de confirmare.
- c) (1) testare de confirmare, (2) testare de regresie.
- d) (1) testare de mentenanță, (2) testare de sistem.

**Întrebarea 14** *(Capitolul 2 · K2)*. Baza de date a aplicației este migrată de pe MySQL 5.7 pe MySQL 8.0, fără modificări funcționale. Ce testare este cea mai potrivită?

- a) Doar testare de acceptare operațională, fără regresie.
- b) Testare de mentenanță, declanșată de migrare, inclusiv teste de regresie și verificarea datelor migrate.
- c) Nu este nevoie de testare, pentru că funcționalitatea nu s-a schimbat.
- d) Doar testarea componentelor noi.

### 5.4 Capitolul 3 al programei: Testarea statică

**Întrebarea 15** *(Capitolul 3 · K1)*. Care dintre următoarele poate fi examinat prin testare statică?

- a) Consumul de memorie la rulare.
- b) Specificația cerințelor și user story-urile.
- c) Timpul de răspuns al aplicației sub încărcare.
- d) Comportamentul aplicației la o pană de curent.

**Întrebarea 16** *(Capitolul 3 · K2)*. Care este principalul beneficiu al feedback-ului timpuriu obținut prin testarea statică?

- a) Defectele sunt găsite mai devreme, când sunt de obicei mai ieftin de corectat.
- b) Garantează că specificațiile sunt complete.
- c) Elimină complet nevoia testării dinamice.
- d) Permite măsurarea acoperirii codului.

**Întrebarea 17** *(Capitolul 3 · K2)*. Ce tip de review are cel mai formal proces, roluri definite, colectarea de metrici și un moderator instruit?

- a) Inspecția.
- b) Review-ul informal.
- c) Walkthrough-ul.
- d) Review-ul tehnic.

**Întrebarea 18** *(Capitolul 3 · K1)*. În timpul unei ședințe de review, cine are rolul de a consemna anomaliile găsite și deciziile luate?

- a) Scribul (consemnatorul).
- b) Managerul.
- c) Moderatorul (facilitatorul).
- d) Autorul.

### 5.5 Capitolul 4 al programei: Analiza și designul testelor

**Întrebarea 19** *(Capitolul 4 · K3)*. Un câmp „Vârstă” acceptă numere întregi de la 18 la 65 inclusiv. Valorile sub 18 sunt respinse cu mesajul „Prea tânăr”, iar cele peste 65 cu mesajul „Vârstă peste limită”. Folosind partiționarea în clase de echivalență și considerând doar numere întregi, care este numărul minim de valori de test pentru acoperirea 100% a partițiilor?

- a) 2
- b) 3
- c) 4
- d) 6

**Întrebarea 20** *(Capitolul 4 · K3)*. Un magazin online oferă reducere pentru comenzile cu valoarea între 100 și 500 de lei inclusiv (valori întregi). Care set de valori asigură acoperirea completă cu **BVA cu două valori** a limitelor acestei partiții?

- a) 100, 500
- b) 99, 100, 500, 501
- c) 99, 100, 101, 499, 500, 501
- d) 0, 100, 500, 1000

**Întrebarea 21** *(Capitolul 4 · K3)*. Regulile unui bancomat sunt descrise în tabelul de decizie de mai jos (forma restrânsă; „–” înseamnă „indiferent”):

| Condiție / Acțiune | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Card valid | N | D | D | D |
| PIN corect | – | N | D | D |
| Fonduri suficiente | – | – | N | D |
| Acțiune | reține cardul | respinge PIN-ul | mesaj „fonduri insuficiente” | eliberează banii |

Care este numărul minim de cazuri de test necesar pentru a acoperi toate regulile din acest tabel?

- a) 3
- b) 4
- c) 6
- d) 8

**Întrebarea 22** *(Capitolul 4 · K3)*. Ecranul de autentificare are stările: *Start*, *Încercarea 1*, *Încercarea 2*, *Blocat* și *Acces*. Din *Start*, un PIN greșit duce în *Încercarea 1*, iar un PIN corect în *Acces*. Din *Încercarea 1*, un PIN greșit duce în *Încercarea 2*, iar unul corect în *Acces*. Din *Încercarea 2*, un PIN greșit duce în *Blocat*, iar unul corect în *Acces*. Câte tranziții valide trebuie acoperite pentru acoperirea 100% a tranzițiilor valide?

- a) 3
- b) 4
- c) 5
- d) 6

**Întrebarea 23** *(Capitolul 4 · K2)*. Fie următorul pseudocod din schema de loialitate a unui supermarket:

```
discount = 0
IF puncte > 1000 THEN
    discount = 10
ENDIF
IF membru_premium = TRUE THEN
    discount = discount + 5
ENDIF
```

Care este numărul minim de teste pentru 100% acoperire a instrucțiunilor (*statement coverage*) și, respectiv, pentru 100% acoperire a ramurilor (*branch coverage*)?

- a) 1 și 2
- b) 2 și 2
- c) 1 și 4
- d) 2 și 4

**Întrebarea 24** *(Capitolul 4 · K2)*. Care afirmație despre acoperirea instrucțiunilor și a ramurilor este corectă?

- a) 100% acoperire a ramurilor garantează 100% acoperire a instrucțiunilor.
- b) 100% acoperire a instrucțiunilor garantează 100% acoperire a ramurilor.
- c) Cele două acoperiri sunt independente una de cealaltă.
- d) 100% acoperire a ramurilor garantează că nu există defecte în cod.

**Întrebarea 25** *(Capitolul 4 · K2)*. Care dintre următoarele descrie **error guessing** (ghicirea erorilor)?

- a) Proiectarea testelor pe baza unei liste de verificare standard, aprobate de echipă.
- b) Derivarea testelor din tabelele de decizie.
- c) Generarea aleatorie a datelor de intrare.
- d) Anticiparea erorilor, defectelor și eșecurilor pe baza cunoștințelor testerului despre greșeli frecvente, eșecuri anterioare și modul în care funcționează aplicația.

**Întrebarea 26** *(Capitolul 4 · K2)*. În ce situație este testarea exploratorie cea mai utilă?

- a) Când specificațiile sunt detaliate și testele sunt complet automatizate.
- b) Doar la testarea componentelor.
- c) Doar după lansarea în producție.
- d) Când specificațiile sunt puține sau inadecvate, există presiune de timp, ori ca o completare a altor tehnici.

**Întrebarea 27** *(Capitolul 4 · K2)*. Care afirmație despre testarea bazată pe checklist este corectă?

- a) Elementele din checklist sunt formulate de obicei ca întrebări sau condiții de verificat, bazate pe experiență și pe ce este important pentru utilizator.
- b) Testarea pe bază de checklist este o tehnică white-box.
- c) Checklist-urile nu se actualizează niciodată, pentru a asigura consecvența.
- d) Checklist-urile trebuie să conțină pași detaliați, ca un caz de test.

**Întrebarea 28** *(Capitolul 4 · K1)*. Ce format este folosit frecvent pentru scrierea criteriilor de acceptare sub formă de scenarii, în abordările ATDD/BDD?

- a) Plan / Do / Check / Act.
- b) Arrange / Assert / Report.
- c) Setup / Exercise / Verify / Teardown.
- d) Given / When / Then.

**Întrebarea 29** *(Capitolul 4 · K3)*. Parola unui cont trebuie să aibă între 8 și 16 caractere inclusiv. Folosind **BVA cu trei valori**, ce lungimi trebuie testate pentru limita inferioară?

- a) 8
- b) 7 și 8
- c) 7, 8 și 9
- d) 8, 9 și 10

### 5.6 Capitolul 5 al programei: Gestionarea activităților de testare

**Întrebarea 30** *(Capitolul 5 · K2)*. Care dintre următoarele face parte, de regulă, din conținutul unui plan de testare?

- a) Rezultatele execuției fiecărui caz de test.
- b) Lista completă a defectelor găsite în producție.
- c) Contextul și obiectivele testării, domeniul, abordarea, criteriile de intrare și de ieșire, riscurile.
- d) Codul sursă al scripturilor de automatizare.

**Întrebarea 31** *(Capitolul 5 · K3)*. Pentru testarea modulului de concedii, echipa estimează: optimist 6 zile, cel mai probabil 9 zile, pesimist 18 zile. Folosind estimarea în trei puncte (formula beta-PERT), care este estimarea finală?

- a) 9 zile
- b) 10 zile
- c) 11 zile
- d) 12 zile

**Întrebarea 32** *(Capitolul 5 · K3)*. Ai patru cazuri de test: TC1 (prioritate mare, necesită ca TC3 să fi fost executat), TC2 (prioritate medie), TC3 (prioritate mică), TC4 (prioritate medie, necesită ca TC2 să fi fost executat). Ce ordine de execuție respectă atât prioritățile, cât și dependențele?

- a) TC3, TC1, TC2, TC4
- b) TC2, TC4, TC3, TC1
- c) TC1, TC3, TC4, TC2
- d) TC1, TC2, TC3, TC4

**Întrebarea 33** *(Capitolul 5 · K2)*. Ce afirmație despre piramida testelor este corectă?

- a) Straturile superioare conțin cele mai multe teste, pentru că sunt cele mai apropiate de utilizator.
- b) Piramida se aplică doar testării manuale.
- c) Piramida interzice testele de interfață grafică.
- d) Testele din straturile inferioare sunt de obicei mai mici, mai izolate și mai rapide, iar numărul lor este mai mare.

**Întrebarea 34** *(Capitolul 5 · K2)*. În modelul cadranelor testării (*testing quadrants*), în ce cadran se încadrează testarea exploratorie și testarea de utilizabilitate?

- a) Q1 – orientate pe tehnologie, care sprijină echipa.
- b) Q2 – orientate pe business, care sprijină echipa.
- c) Q3 – orientate pe business, care critică produsul.
- d) Q4 – orientate pe tehnologie, care critică produsul.

**Întrebarea 35** *(Capitolul 5 · K2)*. Care dintre următoarele este un **risc de proiect**, nu un risc de produs?

- a) Aplicația poate fi lentă la generarea rapoartelor lunare.
- b) Datele personale pot fi expuse printr-un endpoint fără autentificare.
- c) Singurul tester cu experiență în API poate pleca din echipă în timpul release-ului.
- d) Calculul salariului net poate fi greșit pentru angajații cu normă parțială.

**Întrebarea 36** *(Capitolul 5 · K1)*. Reprioritizarea testelor atunci când un risc identificat se materializează este un exemplu de:

- a) Finalizare a testării.
- b) Analiză a testelor.
- c) Monitorizare a testării.
- d) Control al testării.

**Întrebarea 37** *(Capitolul 5 · K2)*. Care este rolul managementului configurației în testare?

- a) Să estimeze efortul de testare.
- b) Să identifice, să versioneze și să urmărească modificările elementelor de test și ale artefactelor de testare, astfel încât să se știe exact ce a fost testat.
- c) Să stabilească prioritatea defectelor.
- d) Să decidă când se oprește testarea.

**Întrebarea 38** *(Capitolul 5 · K3)*. Un tester a scris următorul raport de defect: *Titlu: „Butonul Save din formularul Add Employee nu funcționează”. Mediu: Chrome 120, staging, build 2.14.3. Pași: 1. Deschide PIM → Add Employee. 2. Completează numele „Ion Test”. 3. Apasă Save. Rezultat așteptat: angajatul este salvat și apare în listă. Severitate: Major.* Ce informație importantă lipsește cel mai evident?

- a) Numele testerului care a găsit defectul.
- b) Estimarea timpului de reparare.
- c) Data la care a fost scris codul.
- d) Rezultatul actual (ce s-a întâmplat de fapt după apăsarea butonului).

### 5.7 Capitolul 6 al programei: Instrumente de testare

**Întrebarea 39** *(Capitolul 6 · K1)*. Care dintre următoarele este un beneficiu potențial al automatizării testelor?

- a) Nu necesită mentenanță după ce scripturile sunt scrise.
- b) Elimină complet nevoia testării manuale.
- c) Reduce munca manuală repetitivă și oferă o execuție mai consecventă a testelor.
- d) Garantează găsirea tuturor defectelor de regresie.

**Întrebarea 40** *(Capitolul 6 · K2)*. Care dintre următoarele este un risc tipic al automatizării testelor?

- a) Așteptări nerealiste privind funcționalitatea și ușurința de utilizare a instrumentului.
- b) Posibilitatea de a rula testele noaptea.
- c) Execuția mai rapidă a testelor de regresie.
- d) Raportarea automată a rezultatelor.

---


<InteractiveChallenge id="qa-s15-2" />

## Capitolul 6: Cheia răspunsurilor și analiza fiecărei întrebări 🔑

::: info 🧠 Perspectivă
În Sesiunea 4 am învățat că un bug report bun nu spune doar „nu merge”, ci explică ce era așteptat, ce s-a întâmplat și de ce contează. Analiza răspunsurilor la simulare funcționează la fel: nu te interesează doar câte puncte ai obținut, ci **de ce** ai greșit fiecare întrebare. O greșeală din neatenție (ai ratat un „NU”) se corectează altfel decât o greșeală de înțelegere (nu știi diferența dintre confirmare și regresie).
:::

### 6.1 Cheia răspunsurilor

| Întrebare | Răspuns | Capitol | Nivel | Întrebare | Răspuns | Capitol | Nivel |
|---|---|---|---|---|---|---|---|
| 1 | **b** | 1 | K1 | 21 | **b** | 4 | K3 |
| 2 | **d** | 1 | K2 | 22 | **d** | 4 | K3 |
| 3 | **c** | 1 | K2 | 23 | **a** | 4 | K2 |
| 4 | **a** | 1 | K2 | 24 | **a** | 4 | K2 |
| 5 | **c** | 1 | K1 | 25 | **d** | 4 | K2 |
| 6 | **b** | 1 | K2 | 26 | **d** | 4 | K2 |
| 7 | **b** | 1 | K2 | 27 | **a** | 4 | K2 |
| 8 | **a** | 1 | K1 | 28 | **d** | 4 | K1 |
| 9 | **d** | 2 | K2 | 29 | **c** | 4 | K3 |
| 10 | **c** | 2 | K2 | 30 | **c** | 5 | K2 |
| 11 | **d** | 2 | K2 | 31 | **b** | 5 | K3 |
| 12 | **c** | 2 | K2 | 32 | **a** | 5 | K3 |
| 13 | **c** | 2 | K2 | 33 | **d** | 5 | K2 |
| 14 | **b** | 2 | K2 | 34 | **c** | 5 | K2 |
| 15 | **b** | 3 | K1 | 35 | **c** | 5 | K2 |
| 16 | **a** | 3 | K2 | 36 | **d** | 5 | K1 |
| 17 | **a** | 3 | K2 | 37 | **b** | 5 | K2 |
| 18 | **a** | 3 | K1 | 38 | **d** | 5 | K3 |
| 19 | **b** | 4 | K3 | 39 | **c** | 6 | K1 |
| 20 | **b** | 4 | K3 | 40 | **a** | 6 | K2 |

În total: 8 întrebări K1, 24 K2 și 8 K3; pe capitole, 8 / 6 / 4 / 11 / 9 / 2, exact ca la examenul real.

### 6.2 Explicațiile pentru fiecare întrebare

**Întrebarea 1: răspunsul corect este b)** „Să evalueze produsele de lucru și să declanșeze eșecuri, pentru a găsi defecte și a reduce riscul”. Programa definește obiectivele testării ca evaluarea produselor de lucru, declanșarea eșecurilor și găsirea defectelor, pentru a reduce riscul și a crește încrederea. Testarea nu poate demonstra absența defectelor (principiul 1), corectarea cauzei este depanare, iar acoperirea tuturor combinațiilor este imposibilă (principiul 2).

**Întrebarea 2: răspunsul corect este d)** „Neînțelegerea regulii este o eroare, formula greșită este un defect, soldul greșit afișat este un eșec”. Lanțul din Sesiunea 1: omul face o **eroare** (neînțelegerea regulii), eroarea produce un **defect** în produsul de lucru (formula greșită din cod), iar defectul, când este executat, provoacă un **eșec** vizibil (soldul greșit afișat). Capcana este inversarea termenilor-gemeni.

**Întrebarea 3: răspunsul corect este c)** „Găsirea, analizarea și eliminarea cauzelor unui eșec”. Depanarea este o activitate de dezvoltare: găsirea, analizarea și eliminarea cauzei unui eșec. Testarea declanșează eșecul sau găsește defectul; depanarea îl repară. Re-rularea după modificare este testare de confirmare sau de regresie, iar examinarea cerințelor este testare statică.

**Întrebarea 4: răspunsul corect este a)** „Testele se uzează (*tests wear out*)”. Când aceleași teste sunt repetate fără schimbare, ele găsesc tot mai puține defecte noi. În programa v4.0 principiul se numește „testele se uzează” (fost „paradoxul pesticidelor”). Remediul este actualizarea periodică a testelor și a datelor de test.

**Întrebarea 5: răspunsul corect este c)** „Efortul de testare trebuie concentrat folosind tehnici de testare, prioritizare și testare bazată pe risc”. Pentru că nu putem testa toate combinațiile, concentrăm efortul prin tehnici de testare, prioritizare a cazurilor de test și testare bazată pe risc. Automatizarea crește viteza, dar nu face testarea exhaustivă posibilă (capcana absolutului „toate combinațiile”).

**Întrebarea 6: răspunsul corect este b)** „Analiza testelor”. În analiza testelor se analizează baza de testare pentru a identifica trăsăturile testabile și pentru a defini și prioritiza condițiile de test („ce testăm”). Designul transformă condițiile în cazuri de test („cum testăm”), iar implementarea pregătește procedurile, suitele și mediul.

**Întrebarea 7: răspunsul corect este b)** „Testerii independenți pot recunoaște alte tipuri de eșecuri decât autorii, pentru că au perspective și prejudecăți diferite”. Programa spune că testerii independenți pot recunoaște alte tipuri de eșecuri și defecte, datorită perspectivelor, cunoștințelor și prejudecăților diferite față de autori. Variantele cu „întotdeauna” sau „elimină nevoia” conțin capcane absolute.

**Întrebarea 8: răspunsul corect este a)** „Codul sursă al aplicației testate”. Artefactele de testare (testware) sunt produsele activităților de testare: planuri, condiții, cazuri și proceduri de test, date de test, rapoarte de defecte, rapoarte de progres. Codul sursă al aplicației este obiectul testării (test object), nu un artefact de testare.

**Întrebarea 9: răspunsul corect este d)** „Pentru fiecare activitate de dezvoltare există o activitate de testare corespunzătoare”. Una dintre bunele practici valabile pentru orice model de ciclu de viață este că fiecărei activități de dezvoltare îi corespunde o activitate de testare. Celelalte variante contrazic principiul testării timpurii sau ordinea nivelurilor de test.

**Întrebarea 10: răspunsul corect este c)** „Scrierea testelor de acceptare și review-ul user story-urilor înainte de implementare”. Shift-left înseamnă mutarea testării cât mai devreme în ciclul de viață: review-ul cerințelor și al user story-urilor, scrierea testelor înaintea codului (TDD, ATDD), analiză statică. Monitorizarea în producție este, din contră, „shift-right”.

**Întrebarea 11: răspunsul corect este d)** „Testarea integrării sistemelor”. Interfața este cu un sistem extern, administrat de alt furnizor, deci este testare de integrare a sistemelor. Integrarea componentelor privește interfețele dintre componentele aceluiași sistem.

**Întrebarea 12: răspunsul corect este c)** „Testare nefuncțională”. Timpul de răspuns sub încărcare este o caracteristică de calitate nefuncțională (eficiența performanței). Testul nu verifică ce face funcția, ci cât de bine o face. Faptul că testul folosește un API nu îl face white-box.

**Întrebarea 13: răspunsul corect este c)** „(1) testare de confirmare, (2) testare de regresie”. Re-rularea testului care a eșuat, după reparație, este **testare de confirmare**. Rularea altor teste, ca să verifici că modificarea nu a afectat negativ alte părți, este **testare de regresie**. Este perechea de termeni-gemeni cea mai des încercată la examen.

**Întrebarea 14: răspunsul corect este b)** „Testare de mentenanță, declanșată de migrare, inclusiv teste de regresie și verificarea datelor migrate”. Migrarea pe o altă platformă este un declanșator clasic al testării de mentenanță. Chiar fără modificări funcționale, sunt necesare teste de regresie și verificarea datelor migrate (aici poți folosi interogările de reconciliere din Sesiunea 14).

**Întrebarea 15: răspunsul corect este b)** „Specificația cerințelor și user story-urile”. Testarea statică poate examina orice produs de lucru care poate fi citit și înțeles: cerințe, user story-uri, cod, planuri de testare, cazuri de test. Timpul de răspuns, consumul de memorie și comportamentul la o pană necesită execuție, deci testare dinamică.

**Întrebarea 16: răspunsul corect este a)** „Defectele sunt găsite mai devreme, când sunt de obicei mai ieftin de corectat”. Feedback-ul timpuriu permite găsirea defectelor în etape în care corectarea este de obicei mult mai ieftină. Testarea statică nu elimină testarea dinamică (se completează), nu garantează completitudinea și nu măsoară acoperirea codului.

**Întrebarea 17: răspunsul corect este a)** „Inspecția”. Inspecția este cel mai formal tip de review: proces documentat, roluri definite, criterii de intrare și de ieșire, colectarea de metrici, moderator instruit. Walkthrough-ul este condus de obicei de autor, iar review-ul informal nu are un proces definit.

**Întrebarea 18: răspunsul corect este a)** „Scribul (consemnatorul)”. Scribul (consemnatorul) colectează anomaliile găsite și consemnează informațiile din review, inclusiv deciziile. Moderatorul (facilitatorul) asigură desfășurarea eficientă a ședinței, iar autorul este cel care a creat produsul de lucru.

**Întrebarea 19: răspunsul corect este b)** „3”. Există trei partiții: sub 18 (invalidă), 18–65 (validă), peste 65 (invalidă). O valoare din fiecare partiție ajunge pentru acoperirea 100% a partițiilor, deci 3 valori. Capcana este uitarea uneia dintre partițiile invalide.

**Întrebarea 20: răspunsul corect este b)** „99, 100, 500, 501”. La BVA cu două valori, pentru fiecare limită testezi limita și cea mai apropiată valoare din partiția vecină: 99 și 100 pentru limita inferioară, 500 și 501 pentru limita superioară. Setul cu șase valori corespunde BVA cu trei valori.

**Întrebarea 21: răspunsul corect este b)** „4”. Tabelul restrâns are patru reguli (coloane), deci minimum patru cazuri de test, câte unul pentru fiecare regulă. Valoarea 8 corespunde tabelului complet (2³ combinații), care nu este cerut aici.

**Întrebarea 22: răspunsul corect este d)** „6”. Tranzițiile valide sunt: Start→Încercarea 1 (PIN greșit), Start→Acces, Încercarea 1→Încercarea 2, Încercarea 1→Acces, Încercarea 2→Blocat, Încercarea 2→Acces. În total, 6 tranziții. Capcana este numărarea stărilor (5) în loc de tranziții.

**Întrebarea 23: răspunsul corect este a)** „1 și 2”. Un singur test cu puncte > 1000 și client premium execută toate instrucțiunile. Pentru ramuri, fiecare decizie trebuie să ia și valoarea adevărat, și valoarea fals: două teste ajung (adevărat/adevărat și fals/fals). Nu sunt necesare toate cele patru combinații.

**Întrebarea 24: răspunsul corect este a)** „100% acoperire a ramurilor garantează 100% acoperire a instrucțiunilor”. Acoperirea 100% a ramurilor implică acoperirea 100% a instrucțiunilor, dar nu și invers: un IF fără ELSE poate avea toate instrucțiunile executate fără ca ramura „fals” să fi fost parcursă. Nicio acoperire nu garantează absența defectelor.

**Întrebarea 25: răspunsul corect este d)** „Anticiparea erorilor, defectelor și eșecurilor pe baza cunoștințelor testerului despre greșeli frecvente, eșecuri anterioare și modul în care funcționează aplicația”. Error guessing înseamnă anticiparea erorilor, defectelor și eșecurilor pe baza cunoștințelor testerului: cum a funcționat aplicația în trecut, ce greșeli fac frecvent dezvoltatorii, ce eșecuri au mai apărut în aplicații similare. O listă de verificare standard descrie testarea pe bază de checklist.

**Întrebarea 26: răspunsul corect este d)** „Când specificațiile sunt puține sau inadecvate, există presiune de timp, ori ca o completare a altor tehnici”. Testarea exploratorie este utilă mai ales când specificațiile sunt puține sau inadecvate, când există presiune de timp, sau ca o completare a tehnicilor mai formale. Ea nu este legată de un anumit nivel de test.

**Întrebarea 27: răspunsul corect este a)** „Elementele din checklist sunt formulate de obicei ca întrebări sau condiții de verificat, bazate pe experiență și pe ce este important pentru utilizator”. Elementele unui checklist sunt formulate de obicei ca întrebări sau condiții de verificat, nu ca pași detaliați. Ele se bazează pe experiență și pe ce este important pentru utilizator, iar checklist-urile trebuie actualizate periodic. Este o tehnică bazată pe experiență, nu white-box.

**Întrebarea 28: răspunsul corect este d)** „Given / When / Then”. Formatul Given/When/Then (Dat fiind / Când / Atunci) este folosit frecvent pentru criteriile de acceptare orientate pe scenarii, în ATDD și BDD. Celelalte variante sunt structuri ale testelor automate sau cicluri de îmbunătățire a proceselor.

**Întrebarea 29: răspunsul corect este c)** „7, 8 și 9”. La BVA cu trei valori, pentru fiecare limită testezi limita și ambii vecini: 7, 8 și 9 pentru limita inferioară (iar 15, 16, 17 pentru cea superioară).

**Întrebarea 30: răspunsul corect este c)** „Contextul și obiectivele testării, domeniul, abordarea, criteriile de intrare și de ieșire, riscurile”. Planul de testare descrie contextul, obiectivele, domeniul, abordarea, resursele, calendarul, criteriile de intrare și de ieșire și riscurile. Rezultatele execuției apar în rapoartele de progres și de finalizare, nu în plan.

**Întrebarea 31: răspunsul corect este b)** „10 zile”. Formula beta-PERT: E = (optimist + 4 × cel mai probabil + pesimist) / 6 = (6 + 36 + 18) / 6 = 60 / 6 = 10 zile. Abaterea standard este (pesimist − optimist) / 6 = 2 zile.

**Întrebarea 32: răspunsul corect este a)** „TC3, TC1, TC2, TC4”. TC1 are cea mai mare prioritate, dar depinde de TC3, deci TC3 trebuie executat întâi, urmat imediat de TC1. Apoi urmează cele două teste cu prioritate medie, iar TC4 depinde de TC2. Ordinea corectă este TC3, TC1, TC2, TC4.

**Întrebarea 33: răspunsul corect este d)** „Testele din straturile inferioare sunt de obicei mai mici, mai izolate și mai rapide, iar numărul lor este mai mare”. În piramida testelor, straturile de jos conțin teste mici, izolate și rapide, în număr mare, iar straturile de sus conțin teste complexe, de tip end-to-end, mai lente și mai puține. Piramida nu interzice testele de interfață; doar le limitează numărul.

**Întrebarea 34: răspunsul corect este c)** „Q3 – orientate pe business, care critică produsul”. Cadranul Q3 conține testele orientate pe business, care critică produsul: testarea exploratorie, testarea de utilizabilitate și testarea de acceptare de către utilizator. Q4 conține testele nefuncționale orientate pe tehnologie (de exemplu performanța și securitatea).

**Întrebarea 35: răspunsul corect este c)** „Singurul tester cu experiență în API poate pleca din echipă în timpul release-ului”. Plecarea unui membru-cheie al echipei afectează capacitatea proiectului de a-și atinge obiectivele, deci este un risc de proiect. Celelalte trei variante descriu posibile probleme ale produsului (calcul greșit, performanță, securitate), deci sunt riscuri de produs.

**Întrebarea 36: răspunsul corect este d)** „Control al testării”. Controlul testării înseamnă luarea de măsuri corective pe baza informațiilor din monitorizare: de exemplu, reprioritizarea testelor când un risc se materializează sau schimbarea planului de execuție. Monitorizarea doar colectează și compară informațiile.

**Întrebarea 37: răspunsul corect este b)** „Să identifice, să versioneze și să urmărească modificările elementelor de test și ale artefactelor de testare, astfel încât să se știe exact ce a fost testat”. Managementul configurației identifică, versionează și urmărește elementele de test și artefactele de testare, astfel încât să știi exact ce versiune a fost testată, cu ce teste și cu ce date. Fără el, un raport de test nu poate fi reprodus.

**Întrebarea 38: răspunsul corect este d)** „Rezultatul actual (ce s-a întâmplat de fapt după apăsarea butonului)”. Raportul are titlu, mediu, pași, rezultat așteptat și severitate, dar nu spune ce s-a întâmplat de fapt (de exemplu: „pagina rămâne neschimbată, în consolă apare eroarea 500”). Fără rezultatul actual, dezvoltatorul nu poate confirma eșecul.

**Întrebarea 39: răspunsul corect este c)** „Reduce munca manuală repetitivă și oferă o execuție mai consecventă a testelor”. Automatizarea poate reduce munca manuală repetitivă și oferă o execuție mai consecventă și mai repetabilă. Variantele cu „elimină complet”, „nu necesită mentenanță” și „garantează” sunt capcane absolute.

**Întrebarea 40: răspunsul corect este a)** „Așteptări nerealiste privind funcționalitatea și ușurința de utilizare a instrumentului”. Programa enumeră printre riscurile automatizării așteptările nerealiste privind instrumentul, subestimarea efortului de introducere și de mentenanță, și dependența excesivă de instrument. Celelalte variante sunt beneficii, nu riscuri.

### 6.3 Cum îți interpretezi scorul

| Scor | Interpretare | Ce faci mai departe |
|---|---|---|
| 36–40 | Excelent: ești pregătit | Programează examenul; fă încă un set oficial de probă, cronometrat |
| 32–35 | Foarte bine: ținta QualiAdept atinsă | Recitește explicațiile la întrebările greșite; o ultimă simulare |
| 26–31 | Ai trece, dar fără marjă de siguranță | O săptămână de recapitulare țintită pe capitolele cu greșeli |
| 20–25 | Aproape | Reia programa oficială la capitolele slabe și exercițiile din curs |
| sub 20 | Încă nu | Reia planul de patru săptămâni de la început, fără grabă |

![Fig. 10 — Jurnalul scorurilor la simulări](/images/sessions/masterclass-qa-manual/qa_s15/fig10_score_tracker.png)
<span class="image-caption">**Fig. 10** — Jurnalul scorurilor la simulări:</span>

- **Axa orizontală:** simulările succesive (QualiAdept, seturile oficiale de probă, alte simulări).
- **Linia roșie (26):** pragul de promovare.
- **Zona verde (32 sau mai mult):** ținta QualiAdept înainte de examenul real.
- **Ce urmărești:** nu doar scorul, ci și **stabilitatea** lui. Trei simulări consecutive în zona verde sunt un criteriu de ieșire mult mai sigur decât un singur scor mare.

### 6.4 Clasifică-ți greșelile

Pentru fiecare întrebare greșită, notează tipul greșelii. Tiparul greșelilor îți spune ce să repari:

| Tip de greșeală | Exemplu | Remediu |
|---|---|---|
| Neatenție | ai ratat un „NU” sau un „DOUĂ” | tehnica A/F, subliniază cuvintele-semnal |
| Terminologie | confuzie între confirmare și regresie | fișe cu perechi de termeni, glosarul oficial |
| Înțelegere | nu știi de ce o review informală diferă de o inspecție | recitește secțiunea din programă și explic-o cu voce tare |
| Aplicare (K3) | ai numărat greșit partițiile sau tranzițiile | 10 exerciții suplimentare din tehnica respectivă |
| Timp | ai ghicit ultimele 5 întrebări | simulări cronometrate, strategia în trei treceri |

::: info 🧪 Exercițiu de reflexie
După prima simulare, completează tabelul de mai sus cu numărul real de greșeli pe fiecare tip. Dacă majoritatea sunt de neatenție, nu ai nevoie de mai multă teorie, ci de mai multă disciplină la citire. Dacă majoritatea sunt de aplicare, prioritatea este exercițiul practic, nu recitirea.
:::

---

## Capitolul 7: Ziua examenului și sfaturile QualiAdept 🏁

::: info 🧠 Perspectivă
În Sesiunea 10 am rulat colecții cu Newman într-un pipeline CI/CD: totul era pregătit dinainte, iar rularea în sine era doar confirmarea muncii de până atunci. Ziua examenului ar trebui să arate la fel: o rulare liniștită a unui proces pe care l-ai exersat de mai multe ori.
:::

### 7.1 Lista de verificare pentru ziua examenului

| Moment | Ce faci |
|---|---|
| Cu o săptămână înainte | verificarea tehnică oferită de furnizor (examen online); confirmarea datei și a orei, cu fusul orar corect |
| Cu o zi înainte | doar recapitulare ușoară: fișele, glosarul, cele 7 principii; nicio simulare nouă; somn suficient |
| Cu o oră înainte | camera liberă, biroul gol, telefonul pe silențios și departe, actul de identitate la îndemână, apă |
| Cu 30 de minute înainte | conectarea la platformă (online) sau sosirea la centru; verificarea identității și a camerei |
| În timpul examenului | strategia în trei treceri; tehnica A/F; fără răspunsuri lăsate goale |
| După examen | notează-ți capitolele care ți s-au părut grele, indiferent de rezultat; îți vor folosi la nivelul avansat |

### 7.2 Sfaturile QualiAdept: cum citești printre rânduri

1. **Răspunzi programei, nu firmei tale.** Când practica ta diferă de programă, la examen alegi varianta din programă.
2. **Testarea „reduce”, „ajută”, „crește încrederea”.** Rareori „garantează”, „dovedește” sau „elimină”.
3. **Desenezi orice problemă K3.** O axă pentru BVA, un tabel pentru decizii, cercuri și săgeți pentru stări. Ciorna este instrumentul tău de testare.
4. **Numeri tranziții, nu stări; partiții, nu valori.** Recitește ce se numără înainte de a răspunde.
5. **Cauți perechea de termeni.** Dacă variantele conțin doi termeni-gemeni, răspunsul este aproape sigur unul dintre ei; decide pe baza definiției exacte.
6. **Nu lași nimic necompletat.** Nu există depunctare.
7. **Nu schimbi un răspuns fără motiv.** Prima intuiție, dacă se bazează pe studiu, este de obicei corectă.
8. **Îți gestionezi energia.** Dacă te blochezi, marchează întrebarea și mergi mai departe. Un punct pierdut pe o întrebare grea nu trebuie să te coste trei puncte pe întrebările ușoare de după.

::: tip 💡 Analogia QualiAdept: „Pilotul și lista de verificare”
Piloții de linie cu mii de ore de zbor parcurg, înaintea fiecărui decolaj, aceeași listă de verificare, punct cu punct. Nu pentru că nu ar ști ce au de făcut, ci pentru că stresul și rutina sunt exact momentele în care oamenii experimentați fac greșeli simple. Tehnica A/F, sublinierea cuvintelor-semnal și strategia în trei treceri sunt lista ta de verificare. Le aplici la fiecare întrebare, chiar și la cele care „par evidente”.
:::

### 7.3 Ce urmează după certificare

- **Adaugă certificatul în CV și pe LinkedIn**, cu numele exact („ISTQB® Certified Tester Foundation Level”) și cu ID-ul certificatului, dacă furnizorul îl oferă pentru verificare.
- **Termină Proiectul Final al cursului.** El este portofoliul tău: plan de testare, bug-uri, teste API, interogări SQL. La interviu, un proiect concret cântărește cel puțin cât certificatul.
- **Alege următorul pas:** un modul de specialitate (de exemplu automatizarea testelor sau testarea Agile) sau, după experiență practică, nivelul avansat Test Analyst.

::: info 🧪 Exercițiu de reflexie
Scrie-ți „criteriul de ieșire” pentru acest curs: ce trebuie să ai în portofoliu, ce certificare și ce competențe practice, ca să te consideri pregătit pentru primul interviu de QA? Pune-ți o dată-țintă pentru fiecare.
:::

---

## Capitolul Bonus: Oamenii și ideile din spatele testării moderne 🕰️

::: info 🧠 Perspectivă
Fiecare principiu din programa ISTQB are o istorie. În acest capitol bonus ne uităm la trei momente care au modelat felul în care gândim astăzi testarea: o frază a unui informatician olandez, o carte publicată la sfârșitul anilor '70 și nașterea programului internațional de certificare pentru care tocmai te-ai pregătit.
:::

### B.1 Dijkstra: „Testarea arată prezența defectelor, nu absența lor” (1969–1970)

Edsger W. Dijkstra (1930–2002) a fost unul dintre cei mai influenți informaticieni ai secolului XX: algoritmul celui mai scurt drum care îi poartă numele, programarea structurată, celebrul eseu împotriva instrucțiunii `goto`. În 1972 a primit Premiul Turing. La conferințele NATO despre ingineria software de la sfârșitul anilor '60 și în textele sale de la începutul anilor '70, Dijkstra a formulat ideea care avea să devină primul principiu al testării: testarea programelor poate fi un mod foarte eficient de a arăta prezența bug-urilor, dar este fără speranță de inadecvată pentru a arăta absența lor.

Pentru Dijkstra, fraza era un argument în favoarea demonstrațiilor matematice de corectitudine. Pentru testeri, ea a devenit o lecție de modestie și de comunicare: un raport de testare nu spune niciodată „aplicația nu are defecte”, ci „cu aceste teste, pe aceste date, în acest mediu, nu am găsit defecte de severitate X”.

**Lecția pentru examen și pentru carieră:** orice variantă de răspuns care promite că testarea „dovedește corectitudinea” sau „garantează absența defectelor” contrazice acest principiu.

![Foto 5 — Edsger W. Dijkstra (1930–2002), laureat al Premiului Turing (1972), autorul ideii că testarea arată prezența defectelor, nu absența lor.](/images/sessions/masterclass-qa-manual/photos/qa_s15_dijkstra.jpg)
<span class="image-caption">**Foto 5** — Edsger W. Dijkstra (1930–2002), laureat al Premiului Turing (1972), autorul ideii că testarea arată prezența defectelor, nu absența lor. Sursa: Hamilton Richards, Wikimedia Commons, licență CC BY-SA 3.0</span>

### B.2 Glenford Myers și „The Art of Software Testing” (1979)

În 1979, Glenford J. Myers a publicat *„The Art of Software Testing”*, considerată de mulți prima carte dedicată în întregime testării software. Myers a propus o definiție care a schimbat mentalitatea industriei: testarea este procesul de executare a unui program **cu intenția de a găsi erori**. Nu de a demonstra că programul funcționează, ci de a-l face să eșueze.

Diferența pare filozofică, dar are consecințe practice. Dacă scopul tău este să arăți că totul merge, vei alege, conștient sau nu, teste care trec. Dacă scopul tău este să găsești defecte, vei căuta valorile-limită, combinațiile neobișnuite și scenariile pe care nimeni nu le-a anticipat. Cartea a popularizat tehnici pe care le-ai învățat în Sesiunea 5, precum partiționarea în clase de echivalență și analiza valorilor-limită, și a discutat psihologia testării pe care am studiat-o în Sesiunea 1: de ce autorii au dificultăți în a-și testa propriul cod.

**Lecția:** mentalitatea „distructivă, dar constructivă” a testerului, pe care am numit-o încă din Sesiunea 1 „detectivul”, are o tradiție de peste patru decenii.

### B.3 De la ISEB la ISTQB: nașterea unui limbaj comun (1998–2002)

La sfârșitul anilor '90, în Marea Britanie, organismul de examinare ISEB (Information Systems Examinations Board, parte a British Computer Society) oferea deja o calificare de bază în testarea software. Pe măsură ce proiectele deveneau internaționale, iar echipele distribuite în mai multe țări, a devenit evidentă nevoia unei scheme comune, recunoscute peste granițe.

În 2002 a fost înființat oficial ISTQB, la care au aderat, de-a lungul anilor, consilii naționale din zeci de țări. Astăzi, programele ISTQB sunt traduse în numeroase limbi, iar numărul certificatelor emise la nivel mondial se măsoară, potrivit organizației, în sute de mii. Efectul cel mai important nu este însă numărul de certificate, ci **vocabularul comun**: un „test condition” sau un „exit criterion” înseamnă același lucru la București, la Berlin și la Bangalore.

**Lecția:** când folosești termenii programei în bug report-uri, planuri de testare și discuții cu echipa, faci exact ce și-au propus fondatorii ISTQB: reduci ambiguitatea, adică exact lucrul împotriva căruia luptăm în fiecare review.

> 💡 **Știai că?** Programa CTFL este actualizată periodic, pentru a reflecta practicile actuale. Versiunea 4.0, lansată în 2023, a pus un accent mai mare pe Agile, DevOps, abordarea „whole team” și colaborarea pentru scrierea criteriilor de acceptare, adică exact practicile pe care le-ai exersat în laboratoarele cursului.

::: info 🧪 Exercițiu de reflexie
Alege una dintre cele trei povești și explică, în cinci fraze, cum s-ar aplica ideea ei la proiectul OrangeHRM din cursul nostru. De exemplu: cum ai formula concluzia unui raport de testare respectând principiul lui Dijkstra?
:::

---

**Felicitări!** Ai ajuns la finalul ultimei sesiuni a Masterclass-ului QA Manual. Ai acum tot ce îți trebuie: mentalitatea de detectiv, tehnicile de design al testelor, instrumentele (Jira, Postman, Newman, SQL) și o strategie clară pentru examenul ISTQB. Ultimul pas este **Proiectul Final**, în care pui totul cap la cap pe o aplicație reală. Mult succes la examen!


<InteractiveChallenge id="qa-s15-3" />
