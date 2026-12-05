# Sesiunea 3: Testarea Statică (Static Testing)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este testarea statică și de ce căutăm defecte înainte să existe cod? 📐

::: info 🧠 Perspectivă
Până acum am vorbit mai ales despre rularea testelor: executăm pași, comparăm rezultatul real cu cel așteptat și raportăm eșecurile. Aceasta este testarea dinamică. În Sesiunea 1.2 am aflat însă că testarea timpurie economisește timp și bani, iar în Sesiunea 2 am analizat deja cerințe ca să derivăm condiții de testare. Era, de fapt, testare statică. Un QA de nivel senior știe că multe dintre cele mai scumpe defecte pot fi eliminate fără ca o singură linie de cod să fie executată. În această sesiune intrăm în lumea testării statice: ce este, ce găsește, cum se organizează un review și cum ne ajută „roboții” care citesc codul.
:::

### 1.1 Testarea statică vs. testarea dinamică

- **Testarea statică (Static testing):** examinarea unui produs de lucru (cerință, user story, design, cod, plan de testare) **fără a executa** software-ul. Se face manual, prin review-uri, sau automat, prin analiză statică cu instrumente.
- **Testarea dinamică (Dynamic testing):** testarea care implică **execuția** software-ului, pe un mediu de test, cu date de test.

Diferența fundamentală, formulată în programa ISTQB: testarea statică găsește **defecte direct** în produsele de lucru, în timp ce testarea dinamică provoacă **eșecuri**, din care apoi deducem defectele, prin analiză și depanare.

![Fig. 1 — Testarea statică și testarea dinamică: două căi spre același scop](/images/sessions/masterclass-qa-manual/qa_s3/fig01_static_vs_dynamic.png)
<span class="image-caption">**Fig. 1** — Testarea statică și testarea dinamică: două căi spre același scop:</span>

- **Calea de sus (statică):** Citim și analizăm produsul de lucru și găsim defectul direct.
- **Calea de jos (dinamică):** Rulăm software-ul, observăm un eșec, apoi depanăm ca să ajungem la defect.
- **Punctul comun:** Ambele elimină defecte; cea statică o face mai devreme și, de obicei, mai ieftin.
- **Complementaritatea:** Unele defecte se văd mai ușor static (o cerință contradictorie), altele doar dinamic (o problemă de performanță).

### 1.2 Ce putem testa static?

Aproape orice produs de lucru care poate fi citit și înțeles poate fi supus testării statice:

- **Cerințe și user story-uri:** inconsecvențe, ambiguități, informații lipsă, criterii de acceptare netestabile.
- **Mockup-uri și prototipuri de design:** fluxuri incomplete, ecrane lipsă, elemente inconsecvente.
- **Arhitectura și diagramele de sistem:** interfețe greșite, dependențe circulare, puncte unice de cădere.
- **Codul sursă:** încălcări ale standardelor, logică greșită, vulnerabilități, cod mort.
- **Testware-ul:** planuri de testare, cazuri de test cu rezultate așteptate greșite, date de test incomplete.
- **Documentația pentru utilizatori, contracte, planuri de proiect, configurații.**

**Limita:** Testarea statică cere ca produsul să aibă o structură care poate fi verificată, de exemplu un model, un cod sau un text cu o sintaxă formală sau cel puțin cu un sens clar. Nu poți face review pe ceva care încă nu există.

![Fig. 2 — Ce putem supune testării statice](/images/sessions/masterclass-qa-manual/qa_s3/fig02_work_products.png)
<span class="image-caption">**Fig. 2** — Ce putem supune testării statice:</span>

- **Centrul:** Produsul de lucru examinat fără execuție.
- **Cele șase sectoare:** Cerințe, design, cod, testware, documentație, configurații.
- **Instrumentul potrivit:** Review-ul uman pentru sens și logică; analiza statică automată pentru reguli și tipare.

### 1.3 De ce este testarea statică o „mină de aur”

Am văzut în Sesiunea 1 curba costului defectelor. Testarea statică ne mută cât mai la stânga pe această curbă:

- **Detectarea timpurie:** O greșeală găsită într-un user story înseamnă un text modificat în Jira: zero ore de programare irosite, zero ore de testare dinamică, zero patch-uri.
- **Defecte pe care testarea dinamică le găsește greu:** cerințe contradictorii, cod care nu se execută niciodată, interfețe nepotrivite, încălcări ale standardelor, vulnerabilități ascunse.
- **Prevenirea defectelor derivate:** O cerință greșită produce un design greșit, cod greșit, teste greșite și documentație greșită. Reparată la sursă, toată această cascadă dispare.
- **Înțelegerea comună:** Review-urile aliniază Product Owner-ul, dezvoltatorii și testerii asupra aceleiași viziuni.
- **Costuri totale mai mici:** Programa ISTQB subliniază că, deși review-urile cer timp, costul lor este de obicei mult mai mic decât cel al defectelor găsite târziu.

![Fig. 3 — Cascada unui defect din cerințe și punctul în care îl oprește testarea statică](/images/sessions/masterclass-qa-manual/qa_s3/fig03_defect_cascade.png)
<span class="image-caption">**Fig. 3** — Cascada unui defect din cerințe și punctul în care îl oprește testarea statică:</span>

- **Cascada roșie:** O singură cerință ambiguă se multiplică în design, cod, teste și documentație.
- **Bariera verde:** Un review al cerinței oprește cascada din primul pas.
- **Costurile relative:** Cresc la fiecare treaptă (modelul didactic din Sesiunea 1).

::: tip 💡 Analogia QualiAdept: „Schița arhitectului”
Vrei să-ți construiești o casă. Testarea statică înseamnă să verifici planul desenat de arhitect: observi că a uitat ușa de la baie sau că a desenat o scară care se oprește într-un zid. Ștergi linia cu guma și o redesenezi. Cost: cinci secunde și zero lei. Testarea dinamică înseamnă să construiești casa, să pui cărămizile, să zugrăvești și, abia când te muți, să încerci să intri în baie și să descoperi că nu are ușă. Spargi zidul, refaci structura, zugrăvești din nou. Cost: mii de euro și săptămâni de muncă.
:::

![Foto 1 — Planuri arhitecturale pe masa de lucru](/images/sessions/masterclass-qa-manual/photos/qa_s3_blueprint.jpg)
<span class="image-caption">**Foto 1** — Un plan arhitectural: locul cel mai ieftin în care poți „muta un perete”. Sursa: Alice Trythall Washburn, Wikimedia Commons, licență domeniu public</span>

::: warning 🕵️ Ochiul de Tester: o cerință de plată, citită static
Product Owner-ul scrie: „Sistemul va procesa plata utilizatorului rapid și va trimite o confirmare pe e-mail dacă totul este OK.” Testerul o citește și notează:

- **„Rapid”** nu este măsurabil. Propunere: „în maximum 3 secunde pentru 95% dintre tranzacții”.
- **„Dacă totul este OK”** nu definește ce înseamnă „OK”: plata autorizată, stocul rezervat, comanda salvată?
- **Lipsește cazul de eroare:** ce se întâmplă dacă plata este refuzată, dacă expiră sesiunea sau dacă serviciul de e-mail nu răspunde?
- **Lipsește conținutul confirmării:** ce date conține e-mailul și în ce limbă?
- **Reformulare propusă:** „După autorizarea plății de către procesatorul de plăți, sistemul salvează comanda cu starea «Plătită», afișează pagina de confirmare în maximum 3 secunde și trimite în maximum 5 minute un e-mail cu numărul comenzii, produsele și totalul. Dacă plata este refuzată, utilizatorul rămâne în coș și vede mesajul «Plata nu a fost aprobată. Încearcă alt card.».”
:::

::: info 🧪 Exercițiu de reflexie
Analizează static cerința: „Angajații pot vedea datele colegilor din aceeași echipă.”

1. Ce este ambiguu?
2. Ce risc de confidențialitate (GDPR) ascunde?
3. Rescrie cerința astfel încât să fie testabilă.
:::

---

## Capitolul 2: Ce defecte găsește testarea statică și cum se completează cu cea dinamică 🔬

::: info 🧠 Perspectivă
Am înțeles ce este testarea statică. Acum vrem să știm, concret, ce tipuri de defecte prinde cel mai bine. Programa ISTQB oferă o listă clară, foarte utilă la examen și și mai utilă în ședințele de rafinare. Vom vedea și de ce testarea statică nu înlocuiește testarea dinamică, ci o completează.
:::

### 2.1 Defectele tipice găsite prin testare statică

Conform CTFL v4.0, testarea statică este deosebit de eficientă la:

- **Defecte în cerințe:** inconsecvențe, ambiguități, contradicții, omisiuni, inexactități, redundanțe.
- **Defecte de design:** structuri de date sau baze de date ineficiente, modularizare slabă.
- **Anumite tipuri de defecte de cod:** variabile cu valori nedefinite, variabile nedeclarate, cod inaccesibil sau duplicat, complexitate excesivă.
- **Abateri de la standarde:** de exemplu nerespectarea convențiilor de denumire din standardele de codare.
- **Specificații de interfață incorecte:** de exemplu un număr, un tip sau o ordine greșită a parametrilor, sau unități de măsură diferite între sisteme.
- **Vulnerabilități de securitate:** de exemplu riscul de depășire a bufferelor (buffer overflow), parole scrise direct în cod.
- **Lacune sau inexactități în acoperirea bazei de testare:** de exemplu teste care lipsesc pentru un criteriu de acceptare.

### 2.2 Diferențele dintre testarea statică și cea dinamică

| Aspect | Testarea statică | Testarea dinamică |
|---|---|---|
| Execuția codului | Nu | Da |
| Ce găsește | Defecte, direct | Eșecuri, din care deducem defecte |
| Când se poate face | Din prima zi, pe documente | Doar când există cod executabil |
| Produse examinate | Cerințe, design, cod, testware, documentație | Software-ul în funcțiune |
| Caracteristici evaluate | Mentenabilitate, conformitate cu standarde, claritate | Performanță, comportament funcțional, uzabilitate la rulare |
| Exemple | Review, inspecție, analiză statică | Execuția cazurilor de test, testare exploratorie |

Două nuanțe importante din programa ISTQB:

- Unele caracteristici de calitate, cum ar fi mentenabilitatea, se evaluează mult mai ușor static.
- Unele defecte sunt găsite mai ușor static (cod mort, cerințe contradictorii), altele dinamic (scurgeri de memorie, probleme de performanță, erori de concurență).

### 2.3 Feedback-ul timpuriu și implicarea stakeholderilor

Testarea statică nu este doar despre documente: este despre conversații. Când utilizatorii, Product Owner-ul, dezvoltatorii și testerii discută din timp aceeași cerință, neînțelegerile ies la suprafață înainte să devină cod. Programa ISTQB insistă pe acest punct: feedback-ul timpuriu și frecvent al stakeholderilor previne neînțelegerile despre cerințe și schimbările costisitoare de mai târziu.

> 💡 **Știai că?** Practica „Three Amigos” din echipele Agile este o formă de testare statică: un reprezentant al business-ului, un dezvoltator și un tester discută împreună un user story înainte de implementare, fiecare din perspectiva lui: „ce vrem”, „cum construim” și „cum s-ar putea strica”.

::: tip 💡 Analogia QualiAdept: „Medicul care citește analizele”
Un medic poate afla foarte multe despre un pacient doar citind analizele de sânge și radiografia, fără să-l pună să alerge pe bandă. Așa găsește direct problemele: un colesterol mare, o fisură. Unele probleme însă apar doar la efort: o aritmie, o respirație grea. Pentru ele, testul de efort este de neînlocuit. Testarea statică este citirea analizelor; testarea dinamică este testul de efort. Un medic bun le folosește pe amândouă.
:::

::: info 🧪 Exercițiu de reflexie
Pentru fiecare defect, spune dacă ar fi găsit mai ușor static, dinamic sau la fel de ușor în ambele feluri:

1. Două cerințe spun lucruri diferite despre numărul maxim de zile de concediu.
2. Aplicația devine foarte lentă după 8 ore de funcționare continuă.
3. O funcție are 40 de condiții `if` imbricate.
4. Un câmp de parolă este trimis necriptat către server.
5. Un caz de test are rezultatul așteptat greșit.
:::

---


<InteractiveChallenge id="qa-s3-1" />

## Capitolul 3: Procesul de review și rolurile din jurul mesei 👥

::: info 🧠 Perspectivă
Știm ce găsește testarea statică. Acum învățăm cum se organizează partea ei umană: review-ul. Un review nu înseamnă „citește și tu pe diagonală documentul ăsta”. Este un proces cu activități, roluri și reguli, descris în standardul ISO/IEC 20246 și preluat de programa ISTQB. Chiar dacă în practică vei face mai des review-uri informale, cunoașterea procesului complet te ajută să faci review-uri mai bune și să treci examenul.
:::

### 3.1 Procesul de review (ISO/IEC 20246, conform CTFL v4.0)

1. **Planificarea (Planning):** se stabilesc scopul review-ului, produsul de lucru, caracteristicile de calitate evaluate, zonele de interes, criteriile de ieșire, informațiile suport (de exemplu standardele, checklist-urile), efortul și termenele.
2. **Inițierea review-ului (Review initiation):** ne asigurăm că totul și toți sunt pregătiți: participanții au acces la produs, își înțeleg rolurile și responsabilitățile și au primit tot ce le trebuie.
3. **Review-ul individual (Individual review):** fiecare reviewer studiază singur produsul, folosind una sau mai multe tehnici de review (de exemplu pe bază de checklist sau de scenarii), și notează anomaliile, recomandările și întrebările.
4. **Comunicarea și analiza (Communication and analysis):** anomaliile identificate sunt analizate și discutate, de obicei într-o ședință de review. Pentru fiecare se decide starea, responsabilul și acțiunile necesare. Se evaluează și se documentează calitatea produsului de lucru.
5. **Remedierea și raportarea (Fixing and reporting):** se creează rapoarte de defect pentru constatările care cer modificări, autorul face corecturile, iar rezultatul este verificat față de criteriile de ieșire și comunicat.

![Fig. 4 — Procesul de review ISO/IEC 20246](/images/sessions/masterclass-qa-manual/qa_s3/fig04_review_process.png)
<span class="image-caption">**Fig. 4** — Procesul de review ISO/IEC 20246:</span>

- **Cele cinci etape:** Planificare → inițiere → review individual → comunicare și analiză → remediere și raportare.
- **Etapa centrală (portocalie):** Review-ul individual, unde se găsesc cele mai multe anomalii.
- **Săgeata de întoarcere:** Dacă criteriile de ieșire nu sunt îndeplinite, produsul revine la autor și poate fi supus unui nou review.

> 💡 **Știai că?** Cercetările clasice despre inspecții, începând cu lucrarea lui Michael Fagan de la IBM din 1976, au arătat că cea mai mare parte a defectelor este găsită în timpul pregătirii individuale, nu în ședința propriu-zisă. Ședința servește mai ales la clarificarea și la decizia asupra fiecărei anomalii. De aceea, să vii nepregătit la o inspecție înseamnă să-i iei echipei cea mai valoroasă parte a muncii.

### 3.2 Rolurile într-un review

Programa CTFL v4.0 descrie următoarele roluri principale:

- **Managerul (Manager):** decide ce trebuie supus review-ului și asigură resursele: oameni și timp.
- **Autorul (Author):** creează produsul de lucru și îl corectează după review.
- **Moderatorul (Moderator / Facilitator):** asigură desfășurarea eficientă a ședințelor: mediază, gestionează timpul, creează un mediu sigur în care oricine poate vorbi deschis.
- **Scribul (Scribe / Recorder):** adună anomaliile de la revieweri și notează informațiile din ședință: decizii, anomalii noi descoperite.
- **Reviewerul (Reviewer):** face review-ul propriu-zis. Poate fi cineva din proiect, un expert în domeniu sau orice alt stakeholder. Aici intervine cel mai des testerul.
- **Liderul review-ului (Review leader):** are responsabilitatea generală pentru review: decide cine participă și organizează când și unde are loc.

În review-urile mai puțin formale, aceeași persoană poate avea mai multe roluri. În inspecții, programa precizează că autorul nu poate fi nici liderul review-ului, nici scribul.

![Fig. 5 — Rolurile dintr-un review formal](/images/sessions/masterclass-qa-manual/qa_s3/fig05_review_roles.png)
<span class="image-caption">**Fig. 5** — Rolurile dintr-un review formal:</span>

- **Masa (centrul):** Produsul de lucru supus review-ului.
- **În jurul mesei:** Autorul, moderatorul, scribul și reviewerii.
- **Deasupra mesei:** Liderul review-ului (organizează) și managerul (decide ce se revizuiește și alocă resursele).
- **Mesajul:** Fiecare rol are o singură responsabilitate principală; amestecarea lor slăbește review-ul.

### 3.3 Factori de succes ai unui review

Programa ISTQB identifică mai mulți factori care decid dacă un review chiar aduce valoare:

- **Obiective clare și criterii de ieșire măsurabile.** Evaluarea participanților nu trebuie să fie niciodată un obiectiv.
- **Tipul de review potrivit** pentru obiective, produs, participanți, nevoile proiectului și context.
- **Review-uri pe bucăți mici,** ca reviewerii să nu-și piardă concentrarea.
- **Feedback pentru autor și stakeholderi,** ca să poată îmbunătăți produsul și activitățile lor.
- **Timp suficient de pregătire** pentru participanți.
- **Sprijinul managementului** pentru procesul de review.
- **Review-urile ca parte a culturii organizației,** pentru a promova învățarea și îmbunătățirea procesului.
- **Instruirea adecvată** a tuturor participanților.
- **Ședințe bine facilitate.**

::: tip 💡 Analogia QualiAdept: „Editura și manuscrisul”
Ai scris un roman. La editură, redactorul-șef (liderul review-ului) decide când și cu cine se lucrează pe manuscris. Directorul editurii (managerul) a decis că romanul merită publicat și a alocat oameni și timp. Corectorul și criticul (reviewerii) citesc fiecare manuscrisul acasă, cu creionul în mână. La ședință, un moderator are grijă ca discuția să rămână la text și nu la talentul autorului, iar o asistentă (scribul) notează fiecare observație. Tu, autorul, asculți, întrebi și apoi corectezi. Nimeni nu te judecă pe tine; toată lumea lucrează pentru carte.
:::

::: warning 🕵️ Ochiul de Tester: cum faci un review individual bun
Primești spre review user story-ul „Aprobarea cererilor de concediu” din OrangeHRM. Iată metoda QualiAdept, în cinci pași:

1. **Citește o dată tot textul, fără să notezi nimic,** ca să înțelegi intenția.
2. **Citește a doua oară cu un checklist:** Are criterii de acceptare? Sunt testabile? Sunt definite rolurile? Sunt tratate erorile? Sunt specificate limitele (numărul maxim de zile, perioadele suprapuse)?
3. **Citește a treia oară din perspectiva unui utilizator concret:** de exemplu un supervizor cu 40 de subordonați care se întoarce din concediu și are 25 de cereri în așteptare (perspective-based reading).
4. **Notează fiecare anomalie separat,** cu locul exact, descrierea și o propunere, nu doar „nu e clar”.
5. **Clasifică:** defect, întrebare sau sugestie. Nu tot ce notezi este un defect.
:::

::: info 🧪 Exercițiu de reflexie
1. De ce este important ca reviewerii să se pregătească individual înainte de ședință?
2. Ce s-ar putea întâmpla dacă managerul autorului participă la o inspecție și ia notițe despre „câte greșeli a făcut” fiecare?
3. Propune trei criterii de ieșire pentru review-ul unui document de cerințe.
:::

---

## Capitolul 4: Tipurile de review – de la o privire rapidă la inspecția formală 🎚️

::: info 🧠 Perspectivă
Am văzut procesul și rolurile unui review complet. În practică însă nu supunem fiecare document unei inspecții formale: ar fi prea scump și prea lent. Ca orice în testare, și alegerea tipului de review depinde de context (principiul 6). Programa ISTQB descrie patru tipuri principale, de la cel mai relaxat la cel mai strict. Să le cunoaștem și, mai ales, să știm când îl folosim pe fiecare.
:::

### 4.1 Cele patru tipuri de review

**A. Review-ul informal (Informal review)**

- **Cum funcționează:** nu urmează un proces definit și nu cere o documentație formală a rezultatelor. „Poți să te uiți repede pe cazul meu de test?”
- **Obiectivul principal:** detectarea anomaliilor, rapid și ieftin.
- **Forme frecvente:** pair programming, pair testing, un coleg care citește un e-mail important înainte să fie trimis.

**B. Walkthrough (parcurgerea)**

- **Cum funcționează:** autorul conduce ședința și prezintă produsul pas cu pas.
- **Obiective:** educarea participanților, construirea consensului, generarea de idei noi, motivarea autorilor să se îmbunătățească, detectarea anomaliilor.
- **Detaliu de examen:** reviewerii pot face un review individual înainte, dar nu este obligatoriu.
- **Exemplu:** Product Owner-ul prezintă echipei noua funcționalitate de recrutare din OrangeHRM.

**C. Review-ul tehnic (Technical review)**

- **Cum funcționează:** este realizat de revieweri cu competențe tehnice și condus de un moderator.
- **Obiective:** obținerea consensului și luarea deciziilor asupra unei probleme tehnice, dar și detectarea anomaliilor, evaluarea calității, creșterea încrederii în produs, generarea de idei noi și motivarea autorilor.
- **Exemplu:** Arhitecții și dezvoltatorii seniori analizează designul noului modul de integrare cu serviciul de salarizare.

**D. Inspecția (Inspection)**

- **Cum funcționează:** cel mai formal tip de review. Urmează procesul generic complet, cu criterii de intrare și de ieșire, roluri clare și colectarea de metrici (de exemplu numărul de defecte pe pagină, timpul de pregătire), folosite pentru îmbunătățirea procesului de dezvoltare, inclusiv a procesului de inspecție.
- **Obiectivul principal:** găsirea numărului maxim de anomalii, dar și evaluarea calității, creșterea încrederii în produs și motivarea autorilor.
- **Detaliu de examen:** autorul nu poate fi nici liderul review-ului, nici scribul.
- **Exemplu:** Specificația algoritmului de calcul al impozitelor pe salariu, care va fi folosită de mii de companii.

![Fig. 6 — Tipurile de review pe scara formalității](/images/sessions/masterclass-qa-manual/qa_s3/fig06_review_types.png)
<span class="image-caption">**Fig. 6** — Tipurile de review pe scara formalității:</span>

- **Axa orizontală:** Formalitatea crește de la stânga la dreapta.
- **Cele patru trepte:** Informal → walkthrough → tehnic → inspecție.
- **Sub fiecare treaptă:** Cine conduce, dacă pregătirea individuală este obligatorie și dacă se colectează metrici.
- **Mesajul:** Mai multă formalitate înseamnă mai multe defecte găsite pe produsele critice, dar și mai mult timp și cost.

| Criteriu | Informal | Walkthrough | Tehnic | Inspecție |
|---|---|---|---|---|
| Proces definit | Nu | Parțial | Da | Da, complet |
| Cine conduce | Nimeni anume | Autorul | Moderatorul | Moderatorul / liderul review-ului |
| Pregătire individuală | Opțională | Opțională | Da, de obicei | Obligatorie |
| Metrici colectate | Nu | Rar | Uneori | Da |
| Obiectiv principal | Anomalii, rapid | Înțelegere comună, educare | Consens și decizii tehnice | Numărul maxim de anomalii |
| Cost | Foarte mic | Mic | Mediu | Mare |

### 4.2 Tehnici de review individual

Programa ISTQB amintește câteva tehnici care cresc eficiența pregătirii individuale:

- **Ad hoc:** fără o metodă anume; depinde total de experiența reviewerului.
- **Pe bază de checklist (Checklist-based):** reviewerul urmează o listă de întrebări derivate din defectele frecvente. Checklist-urile trebuie actualizate periodic (principiul 5, testele se uzează, se aplică și aici).
- **Pe bază de scenarii (Scenario-based):** reviewerul parcurge documentul urmând scenarii concrete de utilizare.
- **Pe bază de perspective (Perspective-based reading):** fiecare reviewer citește din perspectiva unui stakeholder diferit: utilizator final, tester, dezvoltator, operator, auditor de securitate.
- **Pe bază de roluri (Role-based):** similar, dar perspectivele sunt roluri de utilizatori: începător, expert, vârstnic, administrator.

**Un checklist QualiAdept pentru user story-uri:**

| # | Întrebare de verificare |
|---|---|
| 1 | Story-ul are forma „Ca [rol], vreau [acțiune], pentru că [beneficiu]”? |
| 2 | Are criterii de acceptare, iar fiecare este testabil (măsurabil, observabil)? |
| 3 | Sunt definite rolurile și permisiunile? |
| 4 | Sunt descrise cazurile de eroare și mesajele? |
| 5 | Sunt specificate limitele și valorile-limită (minim, maxim, gol)? |
| 6 | Există cuvinte vagi: „rapid”, „ușor”, „etc.”, „de obicei”? |
| 7 | Contrazice alte story-uri sau reguli existente? |
| 8 | Sunt atinse date personale? Sunt respectate regulile GDPR? |
| 9 | Ce se întâmplă pe mobil, cu ecrane mici, cu conexiune slabă? |
| 10 | Știm cum vom testa fiecare criteriu de acceptare? |

> 💡 **Știai că?** Expresia „egoless programming” (programare fără ego) a fost popularizată de Gerald M. Weinberg în cartea „The Psychology of Computer Programming” (1971). Ideea centrală: defectele găsite într-un review aparțin produsului, nu autorului. Într-un review spui „În acest paragraf există o inconsecvență”, nu „Ai greșit aici”. Atacăm problema, nu persoana.

![Foto 2 — Gerald M. Weinberg, autorul conceptului de „egoless programming”](/images/sessions/masterclass-qa-manual/photos/qa_s3_weinberg.jpg)
<span class="image-caption">**Foto 2** — Gerald M. Weinberg, unul dintre pionierii psihologiei dezvoltării software. Sursa: autor necunoscut, Wikimedia Commons, licență domeniu public</span>

::: tip 💡 Analogia QualiAdept: „Patru feluri de a revizui o carte”
Scrii un roman. **Review informal:** îi dai primul capitol partenerului de viață să-l citească repede și să-ți spună dacă îi place acțiunea. **Walkthrough:** îți aduni prietenii în sufragerie și le citești tu capitolul cu voce tare; ei te întrerup: „Stai, personajul ăsta nu murise în capitolul 2?”. **Review tehnic:** trimiți manuscrisul altui scriitor profesionist, care nu judecă povestea, ci tehnica narativă și coerența. **Inspecție:** cartea ajunge la editură, unde redactorul-șef organizează o echipă de corectori care lucrează cu un checklist strict, notează fiecare problemă și măsoară câte greșeli au găsit pe pagină, iar tu primești lista de corecturi înainte de tipar.
:::

![Foto 3 — Corecturi de editor pe un manuscris](/images/sessions/masterclass-qa-manual/photos/qa_s3_proofreading.jpg)
<span class="image-caption">**Foto 3** — Semnele de corectură ale unui redactor: un review formal, pagină cu pagină, înainte de tipar. Sursa: Phoebe, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: info 🧪 Exercițiu de reflexie
Ești QA Lead. Ce tip de review ai organiza în fiecare situație? Justifică.

1. Un dezvoltator junior a schimbat culoarea unui buton și vrea să verifici nuanța.
2. Product Owner-ul a terminat documentul de cerințe al unei aplicații noi și vrea ca toată echipa să-l înțeleagă.
3. Echipa a proiectat logica de procesare a plăților cu cardul pentru un magazin cu milioane de clienți.
4. Arhitectul propune trecerea de la o bază de date relațională la una NoSQL.
:::

---

## Capitolul 5: Analiza statică automată – când roboții citesc codul 🤖

::: info 🧠 Perspectivă
Până acum am privit testarea statică din perspectivă umană: ședințe, discuții, inspecții. Aceasta este doar jumătate din poveste. În companiile moderne, o mare parte din testarea statică se face automat, cu instrumente care „citesc” codul fără să-l ruleze vreodată. Ca tester manual, poate nu vei configura tu aceste instrumente, dar trebuie să știi să le citești rapoartele, ca să știi cât de riscant este codul pe care urmează să-l testezi și unde să cauți mai atent.
:::

### 5.1 Ce sunt analizoarele statice de cod?

Sunt programe care scanează codul sursă (de exemplu SonarQube, ESLint, Checkstyle, PMD sau avertismentele compilatorului), de obicei automat, la fiecare modificare trimisă în sistemul de versionare sau la fiecare build. Ele caută tipare greșite, reguli încălcate și vulnerabilități cunoscute.

### 5.2 Ce găsesc „roboții”

- **Vulnerabilități de securitate:** parole scrise direct în cod (hardcoded), interogări SQL construite prin concatenare (risc de SQL injection, Modulul 4), biblioteci cu vulnerabilități cunoscute.
- **Cod mort sau inaccesibil (Dead / unreachable code):** funcții și variabile care nu sunt folosite niciodată sau instrucțiuni care nu pot fi atinse.
- **Variabile folosite înainte de inițializare** și alte erori de flux de date.
- **Încălcarea standardelor de codare:** denumiri, formatare, structură.
- **Cod duplicat:** aceeași logică copiată în mai multe locuri, deci un defect reparat într-un loc rămâne în celelalte.
- **Complexitate excesivă:** de exemplu o complexitate ciclomatică mare.

### 5.3 Complexitatea ciclomatică pe înțelesul testerului

**Complexitatea ciclomatică**, propusă de Thomas McCabe în 1976, măsoară numărul de căi independente printr-o bucată de cod. Pentru o funcție simplă, o aproximare practică este: **numărul de decizii (if, while, for, case) + 1**. O funcție fără nicio decizie are complexitatea 1; una cu trei `if`-uri independente are complexitatea 4.

![Fig. 7 — Complexitatea ciclomatică: graful de control al unei funcții de calcul al zilelor de concediu](/images/sessions/masterclass-qa-manual/qa_s3/fig07_cyclomatic.png)
<span class="image-caption">**Fig. 7** — Complexitatea ciclomatică: graful de control al unei funcții de calcul al zilelor de concediu:</span>

- **Nodurile:** Instrucțiunile și deciziile funcției.
- **Romburile:** Cele trei decizii (weekend? sărbătoare? jumătate de zi?).
- **Rezultatul:** 3 decizii + 1 = complexitate 4, deci cel puțin 4 căi distincte de testat.
- **Pragul de alertă:** Multe echipe consideră o valoare de peste 10–15 pe funcție un semnal de refactorizare.

**De ce te interesează ca tester:** o complexitate mare înseamnă mai multe căi de testat, mai multe locuri unde se poate greși și, conform principiului grupării defectelor, o probabilitate mai mare de defecte. Vom reveni la grafurile de control și la acoperirea căilor în Sesiunea 6, la testarea white-box.

### 5.4 Porțile de calitate (Quality gates)

Într-un proiect matur, QA-ul sau Test Managerul colaborează cu echipa DevOps ca să definească o **poartă de calitate**: un set de reguli automate pe care codul nou trebuie să le treacă înainte să ajungă pe mediul de test. De exemplu:

- Zero vulnerabilități critice sau majore noi.
- Acoperire cu teste unitare de cel puțin 80% pentru codul nou.
- Maximum 3% cod duplicat în codul nou.
- Nicio funcție nouă cu complexitate ciclomatică peste 15.

Dacă regulile nu sunt respectate, build-ul este respins automat. Codul nu ajunge pe mediul de test, iar testerul nu își pierde timpul cu un build care oricum nu ar fi trebuit livrat.

![Fig. 8 — Analiza statică automată și poarta de calitate în fluxul de livrare](/images/sessions/masterclass-qa-manual/qa_s3/fig08_quality_gate.png)
<span class="image-caption">**Fig. 8** — Analiza statică automată și poarta de calitate în fluxul de livrare:</span>

- **Pasul 1:** Dezvoltatorul trimite codul (commit / pull request).
- **Pasul 2:** Build-ul automat rulează analiza statică și testele unitare.
- **Pasul 3:** Poarta de calitate compară rezultatele cu pragurile stabilite.
- **Ramura roșie:** Pragurile nu sunt atinse, deci codul se întoarce la dezvoltator.
- **Ramura verde:** Pragurile sunt atinse, deci build-ul ajunge pe mediul de test, la QA.

::: tip 💡 Analogia QualiAdept: „Corectorul ortografic”
Când scrii un document în Word, ai două feluri de verificare. Linia roșie ondulată care apare instantaneu sub „progrmare” este analiza statică automată: Word nu ți-a înțeles povestea, dar a comparat textul cu un dicționar și a găsit o greșeală în milisecunde. Colegul care îți citește documentul și îți spune că argumentul din pagina 3 contrazice concluzia este review-ul uman. Corectorul automat nu va observa niciodată că povestea nu are sens, iar colegul tău nu are răbdare să verifice fiecare virgulă din 200 de pagini. Ai nevoie de amândoi.
:::

::: warning 🕵️ Ochiul de Tester: cum citești un raport SonarQube înainte să testezi
Înainte de a începe testarea unui nou build OrangeHRM, te uiți la raportul analizei statice:

- **Modulul Leave:** 3 funcții noi cu complexitate peste 20 și 12% cod duplicat. **Decizie QA:** alocăm mai mult timp, folosim tehnici sistematice (tabele de decizie, Sesiunea 5) și cerem dezvoltatorilor teste unitare suplimentare.
- **Modulul Directory:** fără probleme noi. **Decizie QA:** testare de regresie standard.
- **Modulul Admin:** o vulnerabilitate marcată „critic” (parolă în cod). **Decizie QA:** semnalăm imediat; build-ul nu ar trebui să treacă de poarta de calitate.
:::

::: info 🧪 Exercițiu de reflexie
Calculează complexitatea ciclomatică aproximativă a funcției de mai jos și scrie câte cazuri de test ai nevoie, minimum, ca fiecare decizie să fie evaluată și ca adevărată, și ca falsă.

```
function bonus(salariu, vechime, evaluare) {
    let b = 0;
    if (vechime > 5) { b = b + 500; }
    if (evaluare == "excelent") { b = b + 1000; }
    else if (evaluare == "bun") { b = b + 300; }
    if (salariu > 10000) { b = b / 2; }
    return b;
}
```
:::

---


<InteractiveChallenge id="qa-s3-2" />

## Capitolul 6: Studiu de caz, recapitulare și misiunea practică 🧪

::: info 🧠 Perspectivă
Am ajuns la finalul Sesiunii 3 și al Modulului 1. Am învățat teoria testării statice, procesul de review, rolurile, tipurile de review și analiza automată. Acum punem totul în practică într-o simulare de ședință de rafinare (refinement / walkthrough) dintr-o echipă Agile, apoi recapitulăm și pregătim terenul pentru Modulul 2, în care intrăm în Jira.
:::

### 6.1 Studiu de caz: codul de reducere

Product Owner-ul aduce în fața echipei o funcționalitate nouă pentru un magazin online.

**A. Cerința inițială**

- **User story:** „Ca utilizator, vreau să pot introduce un cod promoțional în coș, ca să plătesc mai puțin.”
- **Criterii de acceptare:**
  1. Utilizatorul introduce codul „REDUCERE20”.
  2. Sistemul scade 20% din totalul comenzii.
  3. Utilizatorul poate finaliza plata.

**B. Intervenția testerului (review static)**

Dacă dezvoltatorul ar implementa direct această cerință, aplicația ar fi plină de goluri. Testerul QualiAdept ridică mâna și pune întrebările:

- **Incompletitudine (cazuri-limită):** Ce se întâmplă dacă utilizatorul introduce codul de două ori? Reducerea devine 40%? Ce se întâmplă cu „reducere20”, scris cu litere mici?
- **Logică de business:** Reducerea se aplică doar produselor sau și transportului? Se cumulează cu produsele deja reduse? Există o valoare minimă a comenzii?
- **Scenarii negative lipsă:** Ce mesaj apare dacă codul a expirat, nu există sau a fost deja folosit de același client?
- **Securitate și abuz:** Se poate încerca la nesfârșit ghicirea codurilor? Există o limită de încercări?
- **Valori-limită:** Ce se întâmplă la o comandă de 0,01 lei? Poate totalul să devină negativ?

**C. Cerința rafinată după review**

1. Reducerea de 20% se aplică doar subtotalului produselor, fără taxa de transport.
2. Codul nu face diferența între majuscule și minuscule.
3. Se poate aplica un singur cod pe comandă. Un al doilea cod îl înlocuiește pe primul, iar utilizatorul este notificat.
4. Dacă codul este invalid sau expirat, apare mesajul „Codul introdus nu este valid”, sub câmp, cu roșu.
5. Codul nu se aplică produselor deja reduse.
6. După 5 coduri greșite în 10 minute, câmpul se blochează 15 minute.

![Fig. 9 — Studiul de caz: user story-ul înainte și după review](/images/sessions/masterclass-qa-manual/qa_s3/fig09_case_study.png)
<span class="image-caption">**Fig. 9** — Studiul de caz: user story-ul înainte și după review:</span>

- **Coloana stângă (roșu):** Cerința inițială, cu trei criterii vagi.
- **Mijlocul:** Întrebările testerului, grupate pe tipuri de defecte statice.
- **Coloana dreaptă (verde):** Cerința rafinată, cu șase criterii clare și testabile.
- **Câștigul:** Câteva minute de discuție înainte de cod, în locul unor zile de reparații după lansare.

**Concluzia studiului de caz:** Prin câteva minute de testare statică, ai prevenit defecte care ar fi permis clienților să obțină produse aproape gratuit prin cumularea codurilor și ai asigurat o experiență clară pentru utilizator. Aceasta este valoarea adăugată a unui QA senior.

### 6.2 Recapitulare

- **Mentalitatea preventivă:** Testarea începe înainte de cod. Cea statică previne, cea dinamică detectează.
- **Economia calității (Shift Left):** Un defect găsit într-un document costă mult mai puțin decât unul găsit în producție.
- **Ce găsește testarea statică:** cerințe ambigue sau contradictorii, defecte de design, cod mort, abateri de la standarde, interfețe greșite, vulnerabilități.
- **Procesul de review:** planificare, inițiere, review individual, comunicare și analiză, remediere și raportare.
- **Rolurile:** manager, autor, moderator, scrib, reviewer, lider al review-ului.
- **Tipurile de review:** informal, walkthrough, tehnic, inspecție, alese după context.
- **Analiza statică automată:** instrumente, complexitate ciclomatică, porți de calitate.
- **Fără ego:** criticăm produsul, niciodată persoana.

### 6.3 Legile testării statice

1. **O cerință vagă este un defect care așteaptă să se întâmple.**
2. **Review-ul atacă problema, nu omul.**
3. **Privește dincolo de Happy Path.** Autorii descriu, de obicei, cum merge totul când totul e perfect. Tu întrebi: „Dar dacă…?”.
4. **Pregătirea individuală este jumătate din review.**
5. **Roboții prind regulile, oamenii prind sensul.**

### 6.4 Tema de casă: „Review-ul QualiAdept”

**Partea A – Review individual.** Fă un review pe user story-ul de mai jos, folosind checklist-ul din Capitolul 4. Notează cel puțin opt anomalii, fiecare clasificată ca defect, întrebare sau sugestie.

> „Ca manager, vreau să pot aproba sau respinge rapid cererile de concediu ale echipei mele, ca să nu rămână cereri neprocesate. Criterii: 1. Managerul vede cererile. 2. Managerul poate aproba. 3. Angajatul primește notificare.”

**Partea B – Rescrierea.** Rescrie user story-ul cu cel puțin șase criterii de acceptare clare și testabile.

**Partea C – Alegerea tipului de review.** Pentru fiecare produs de lucru, alege tipul de review potrivit și justifică: (1) un e-mail către client despre întârzierea unui release; (2) designul noii baze de date pentru salarii; (3) un caz de test scris de un coleg nou; (4) contractul de nivel de serviciu (SLA) cu un client bancar.

**Partea D – Analiza statică.** Calculează complexitatea ciclomatică pentru funcția `bonus` din Capitolul 5 și propune setul minim de cazuri de test.

> 💡 **Știai că?** Cu această sesiune încheiem Modulul 1: Fundamentele și mentalitatea de tester. Ai acum gândirea, vocabularul ISTQB și strategia necesară. În Modulul 2 trecem la instrumentele profesionale: Jira, Zephyr Scale și TestRail, apoi la tehnicile black-box și white-box de proiectare a testelor.

---

## Capitolul Bonus: Trei defecte care ar fi putut fi prinse pe hârtie 🔭

::: info 🧠 Perspectivă
Cele trei povești de mai jos au un fir comun: defectul exista deja într-un produs de lucru care putea fi citit, verificat sau comparat. O linie de cod duplicată, un instrument de măsură montat greșit și o cerință care nu a ajuns până la software. Pentru fiecare, gândește-te ce tip de review sau ce analiză statică l-ar fi putut prinde.
:::

### B.1 Apple „goto fail” (2014): o singură linie în plus

În februarie 2014, Apple a lansat o actualizare de securitate urgentă pentru iOS și macOS. Cauza: în codul care verifica semnătura serverului în timpul unei conexiuni securizate SSL/TLS, o linie `goto fail;` apărea de două ori la rând. A doua linie se executa întotdeauna, indiferent de condiția de deasupra, și sărea peste ultimul pas de verificare. Rezultatul: în anumite condiții, un atacator aflat în aceeași rețea putea să se dea drept un site legitim și să intercepteze traficul.

```
if ((err = SSLHashSHA1.update(&hashCtx, &signedParams)) != 0)
    goto fail;
    goto fail;   /* linia duplicată: se execută întotdeauna */
if ((err = SSLHashSHA1.final(&hashCtx, &hashOut)) != 0)
    goto fail;
```

- **Ce l-ar fi prins static:** un code review atent, o regulă de stil care cere acolade la fiecare `if` sau un analizor static care avertizează asupra codului inaccesibil (instrucțiunile de după al doilea `goto fail;` nu mai puteau fi atinse).
- **Lecția:** Un defect de o singură linie poate anula toată securitatea unui sistem. Regulile simple de codare și instrumentele automate sunt o plasă de siguranță ieftină.

### B.2 Oglinda telescopului Hubble (1990): un instrument de test montat greșit

Telescopul spațial Hubble a fost lansat în aprilie 1990. Primele imagini au fost neclare: oglinda principală fusese șlefuită cu o precizie extraordinară, dar după o formă ușor greșită, cu o abatere de ordinul a doi micrometri la margine. Ancheta oficială a arătat cauza: un instrument optic de referință folosit la verificarea șlefuirii (un „corector nul”) fusese montat cu o lentilă poziționată greșit, la aproximativ 1,3 milimetri distanță. Testele cu alte instrumente arătaseră semne ale problemei, dar rezultatele au fost puse pe seama acestora și nu au fost investigate până la capăt. Corectarea a necesitat o misiune de service cu astronauți în decembrie 1993, care a instalat optică de corecție.

![Foto 4 — Oglinda principală a telescopului Hubble în timpul șlefuirii, 1979](/images/sessions/masterclass-qa-manual/photos/qa_s3_hubble_mirror.jpg)
<span class="image-caption">**Foto 4** — Oglinda principală a telescopului Hubble în fabrică, în timpul procesului de șlefuire. Sursa: NASA Marshall Space Flight Center, Wikimedia Commons, licență domeniu public</span>

![Foto 5 — Astronauți lucrând la Hubble în misiunea de service din decembrie 1993](/images/sessions/masterclass-qa-manual/photos/qa_s3_hubble_repair.jpg)
<span class="image-caption">**Foto 5** — Misiunea de service STS-61 din 1993, care a corectat optica telescopului. Sursa: NASA, Wikimedia Commons, licență domeniu public</span>

- **Ce l-ar fi prins static:** un review independent al montajului și al calibrării instrumentului de test și o analiză formală a rezultatelor contradictorii ale testelor.
- **Lecția pentru tester:** Și testware-ul poate avea defecte. Un instrument de test greșit dă rezultate „corecte” pentru un produs greșit. De aceea facem review și cazurilor de test, și datelor de test, și mediilor de test.

### B.3 Mars Polar Lander (1999): o cerință care nu a ajuns până la cod

Pe 3 decembrie 1999, sonda Mars Polar Lander a NASA a pierdut legătura cu Pământul în timpul coborârii spre Marte. Raportul comisiei de anchetă a identificat cauza cea mai probabilă: la desfacerea picioarelor de aterizare, senzorii de contact puteau genera semnale false, iar software-ul le putea interpreta ca pe o aterizare. Motoarele de frânare s-ar fi oprit astfel prematur, la aproximativ 40 de metri altitudine, iar sonda ar fi căzut. Cerința de sistem care spunea că aceste semnale tranzitorii trebuie ignorate exista, dar nu fusese transpusă complet în cerințele software. În plus, un test care ar fi putut scoate la iveală problema nu fusese repetat după o corectură a cablajului senzorilor.

![Foto 6 — Ilustrație a sondei Mars Polar Lander pe suprafața planetei Marte](/images/sessions/masterclass-qa-manual/photos/qa_s3_mpl.jpg)
<span class="image-caption">**Foto 6** — Reprezentare artistică a sondei Mars Polar Lander (NASA/JPL). Sursa: NASA/JPL, Wikimedia Commons, licență domeniu public</span>

- **Ce l-ar fi prins static:** un review al trasabilității dintre cerințele de sistem și cerințele software (Sesiunea 2, Capitolul 3) ar fi arătat că o cerință critică nu avea corespondent în specificația software.
- **Lecția:** O matrice de trasabilitate nu este birocrație. Este harta care îți arată exact ce cerință a rămas pe drum.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei incidente, completează: (1) produsul de lucru în care se afla defectul; (2) tipul de review sau de analiză statică cel mai potrivit ca să-l prindă; (3) rolul care ar fi trebuit să-l semnaleze.
:::


<InteractiveChallenge id="qa-s3-3" />
