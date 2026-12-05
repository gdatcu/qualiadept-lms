# Sesiunea 5: Tehnici Blackbox (Design-ul Testelor)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

În Sesiunea 4 am învățat unde scriem cazurile de test și cum le legăm de cerințe în Jira și Zephyr. Dar am lăsat deoparte o întrebare esențială: **ce** teste scriem? Pentru un simplu câmp „Vârstă” poți introduce, teoretic, miliarde de valori. Pentru un formular cu zece câmpuri, combinațiile devin astronomice. Un tester începător scrie teste „după inspirație” și speră că a prins ce contează. Un tester profesionist folosește **tehnici de design al testelor**: metode sistematice prin care alegi un număr mic de teste care au, totuși, cea mai mare șansă să găsească defecte.

În această sesiune învățăm cele patru tehnici Blackbox din programa ISTQB Foundation Level: **Equivalence Partitioning** (partiționarea în clase de echivalență), **Boundary Value Analysis** (analiza valorilor-limită), **Decision Tables** (tabelele de decizie) și **State Transition Testing** (testarea tranzițiilor de stare). Le vom aplica pe exemple din OrangeHRM și, la final, într-o poveste completă: cum testăm un bancomat.

---

## Capitolul 1: De ce avem nevoie de tehnici de design al testelor? 🎯

::: info 🧠 Perspectivă
În Sesiunea 1.2 am întâlnit principiul „Testarea exhaustivă este imposibilă”. Tehnicile de design al testelor sunt răspunsul practic la acest principiu: dacă nu putem testa tot, trebuie să alegem inteligent. Iar alegerea nu trebuie să depindă de intuiția zilei, ci de reguli pe care le poate repeta și verifica oricine din echipă.
:::

### 1.1 Explozia combinatorie

Să luăm formularul „Add Employee” din OrangeHRM, simplificat: prenume (text), nume (text), ID angajat (număr de 4–10 cifre), dată de naștere, departament (listă cu 12 valori), tip contract (3 valori) și un checkbox „Creează cont de login”. Chiar dacă am testa doar 10 valori diferite pentru fiecare câmp text sau numeric, numărul de combinații ar fi de ordinul zecilor de milioane. La un ritm de un test pe minut, ți-ar trebui zeci de ani.

![Fig. 1 — Explozia combinatorie](/images/sessions/masterclass-qa-manual/qa_s5/fig01_combinatorial.png)
<span class="image-caption">**Fig. 1** — Explozia combinatorie într-un formular aparent simplu:</span>

- **Fiecare câmp** adaugă un factor la numărul total de combinații posibile.
- **Înmulțirea** factorilor produce rapid un număr imposibil de testat manual (și chiar automat).
- **Tehnicile de design** reduc acest număr la câteva zeci de teste bine alese, fără a pierde zonele cu risc mare.

### 1.2 Cele trei familii de tehnici

Programa ISTQB CTFL v4.0 grupează tehnicile de testare în trei mari categorii:

![Fig. 2 — Familiile de tehnici de testare](/images/sessions/masterclass-qa-manual/qa_s5/fig02_techniques_taxonomy.png)
<span class="image-caption">**Fig. 2** — Familiile de tehnici de testare din programa ISTQB CTFL v4.0:</span>

- **Tehnici Blackbox (bazate pe specificații)**: pornesc de la ce **trebuie** să facă sistemul (cerințe, User Story-uri, reguli de business), fără să privim codul. Subiectul acestei sesiuni.
- **Tehnici Whitebox (bazate pe structură)**: pornesc de la **cum** este construit sistemul (codul, fluxul de control). Subiectul Sesiunii 6.
- **Tehnici bazate pe experiență**: ghicirea erorilor (Error Guessing), testarea exploratorie și testarea bazată pe liste de verificare (Checklist-based).
- **Abordări colaborative** (noutate în v4.0): scrierea colaborativă a User Story-urilor, Criteriile de Acceptare, ATDD (Acceptance Test-Driven Development).

### 1.3 Vocabularul de bază

Înainte de a începe, fixăm câțiva termeni pe care îi vom folosi constant:

| Termen | Definiție pe scurt | Exemplu |
|---|---|---|
| **Baza de test (Test Basis)** | Documentația din care derivăm testele. | User Story-ul de adăugare angajat. |
| **Condiție de test (Test Condition)** | Un aspect testabil al sistemului. | „ID-ul angajatului are între 4 și 10 cifre.” |
| **Element de acoperire (Coverage Item)** | Unitatea pe care o tehnică o „bifează”. | O partiție, o valoare-limită, o regulă, o tranziție. |
| **Acoperire (Coverage)** | Procentul elementelor de acoperire exercitate de teste. | 6 din 8 valori-limită = 75%. |
| **Caz de test (Test Case)** | Precondiții, date de intrare, pași și rezultate așteptate. | Introdu ID „123” → mesaj de eroare. |

> 💡 **Știai că?** Fiecare tehnică are propriul ei „element de acoperire”. La Equivalence Partitioning acestea sunt partițiile, la Boundary Value Analysis valorile-limită, la Decision Tables coloanele (regulile) fezabile, iar la State Transition tranzițiile sau stările. Când un manager te întreabă „cât ai acoperit?”, răspunsul corect este întotdeauna relativ la o tehnică.

::: tip 💡 Analogia QualiAdept: „Degustătorul de vin”
Un degustător profesionist nu bea tot butoiul ca să afle dacă vinul e bun. Ia o probă de sus, una de la mijloc și una de la fund, pentru că știe unde se pot ascunde problemele: sedimentul se depune jos, oxidarea apare la suprafață. Tehnicile de design al testelor sunt regulile după care testerul își ia „probele”: nu la întâmplare, ci exact acolo unde defectele au cea mai mare probabilitate să apară.
:::

---

## Capitolul 2: Equivalence Partitioning – Partiționarea în Clase de Echivalență 🧮

::: info 🧠 Perspectivă
Prima tehnică pornește de la o observație simplă: sistemul tratează multe valori în exact același mod. Dacă aplicația acceptă vârsta 30, cel mai probabil o acceptă și pe 31, 42 sau 57, pentru că toate trec prin aceeași ramură de cod. Nu are rost să le testăm pe toate; ajunge un reprezentant din fiecare „familie” de valori.
:::

### 2.1 Ideea de bază

**Equivalence Partitioning (EP)** împarte datele (de intrare, de ieșire, de configurare sau chiar timpul) în **partiții** (clase de echivalență) despre care presupunem că vor fi procesate la fel de sistem. Dacă o valoare dintr-o partiție scoate la iveală un defect, presupunem că și celelalte valori din aceeași partiție l-ar scoate. Dacă o valoare trece, presupunem că trec și celelalte.

Există două tipuri de partiții:

- **Partiții valide**: valori pe care sistemul trebuie să le accepte și să le proceseze normal.
- **Partiții invalide**: valori pe care sistemul trebuie să le respingă sau să le trateze ca eroare.

### 2.2 Exemplu numeric: vârsta angajatului

Să presupunem regula de business: *„În OrangeHRM se pot înregistra doar angajați cu vârsta între 18 și 65 de ani (inclusiv), calculată la data angajării.”*

![Fig. 3 — Partițiile de echivalență pentru vârstă](/images/sessions/masterclass-qa-manual/qa_s5/fig03_ep_age.png)
<span class="image-caption">**Fig. 3** — Partițiile de echivalență pentru câmpul „Vârstă” (18–65):</span>

- **Partiția invalidă „prea mic”**: orice vârstă sub 18 (de exemplu 10); sistemul trebuie să afișeze un mesaj de eroare.
- **Partiția validă**: vârstele de la 18 la 65 (de exemplu 35); angajatul este salvat.
- **Partiția invalidă „prea mare”**: orice vârstă peste 65 (de exemplu 80).
- **Partițiile ascunse**: valori non-numerice („abc”), negative, zecimale (30,5) sau câmp gol; fiecare este o partiție invalidă separată.

Din această analiză rezultă un set minim de teste:

| ID | Partiție | Valoare de test | Rezultat așteptat |
|---|---|---|---|
| EP-1 | Validă (18–65) | 35 | Angajatul este salvat. |
| EP-2 | Invalidă (< 18) | 10 | Mesaj: „Vârsta minimă este 18 ani”. |
| EP-3 | Invalidă (> 65) | 80 | Mesaj: „Vârsta maximă este 65 de ani”. |
| EP-4 | Invalidă (non-numeric) | abc | Câmpul nu acceptă litere / mesaj de format. |
| EP-5 | Invalidă (gol) | (nimic) | Mesaj: „Câmp obligatoriu”. |

### 2.3 Regula de aur: o singură partiție invalidă per test

Când combini mai multe câmpuri într-un test, poți pune **mai multe partiții valide** în același test, dar **o singură partiție invalidă**. Motivul este **mascarea defectelor** (defect masking): dacă introduci simultan o vârstă invalidă și un ID invalid, iar sistemul afișează o singură eroare, nu știi dacă cealaltă validare funcționează. Poate că sistemul se oprește la prima eroare și a doua validare nici nu există.

> 💡 **Știai că?** ISTQB definește acoperirea EP ca numărul de partiții exercitate de cel puțin un test, împărțit la numărul total de partiții identificate. Pentru a obține 100% acoperire EP este suficient ca fiecare partiție să fie atinsă o dată. Prin urmare, în exemplul de mai sus, cinci teste dau 100% acoperire, nu cincizeci.

### 2.4 Partiții non-numerice

EP nu se aplică doar numerelor. Orice set de valori pe care sistemul îl tratează în grupuri poate fi partiționat. Să luăm funcționalitatea de încărcare a CV-ului din Sesiunea 4, cu regula: *„Se acceptă fișiere PDF, DOC sau DOCX, de maximum 1 MB.”*

![Fig. 4 — Partiții pentru încărcarea CV-ului](/images/sessions/masterclass-qa-manual/qa_s5/fig04_ep_upload.png)
<span class="image-caption">**Fig. 4** — Partiții de echivalență pentru încărcarea unui CV:</span>

- **Tipul fișierului**: partiția validă {PDF, DOC, DOCX} și partiții invalide precum imagini (JPG, PNG), executabile (EXE) sau fișiere fără extensie.
- **Dimensiunea**: partiția validă (0 < dimensiune ≤ 1 MB) și partițiile invalide (fișier gol de 0 octeți, fișier peste 1 MB).
- **Cazul special**: un fișier redenumit (de exemplu `virus.exe` redenumit `cv.pdf`) este o partiție invalidă pe care un QA atent nu o uită.

::: warning 🕵️ Ochiul de Tester: partițiile pe care nu le scrie nimeni în cerință
Cerințele descriu de obicei doar partițiile „evidente”. Partițiile cu cele mai multe bug-uri sunt cele nespuse: câmpul gol, spațiile la început și la final („ 35 ”), valorile cu zero în față („035”), caracterele speciale și diacriticele în nume („Ștefănescu-Ţăranu”), emoji-urile, textul extrem de lung, valorile copiate cu un caracter invizibil la final. Pentru fiecare câmp, întreabă-te: „ce ar introduce un utilizator grăbit, unul neatent și unul rău intenționat?”. Fiecare răspuns este o partiție.
:::

### 2.5 Partiții de ieșire și partiții de timp

Partițiile se pot defini și pe **rezultate** (ieșiri), nu doar pe intrări. Exemplu: aplicația calculează zilele de concediu rămase și afișează un mesaj diferit în funcție de rezultat: „Mai ai X zile” (rezultat pozitiv), „Ai epuizat concediul” (zero) sau „Ai depășit cu X zile, contactează HR” (negativ). Fiecare mesaj corespunde unei partiții de ieșire, iar tu trebuie să construiești date de intrare care să producă fiecare dintre ele.

La fel, timpul poate fi partiționat: o cerere de concediu depusă în zilele lucrătoare, în weekend, într-o zi de sărbătoare legală sau după ora-limită de procesare poate urma reguli diferite.

::: info 🧪 Exercițiu de reflexie
Câmpul „Salariu lunar brut” din OrangeHRM acceptă valori între 2.500 și 100.000 de lei, cu cel mult două zecimale. Identifică toate partițiile (valide și invalide) la care te gândești și scrie câte o valoare reprezentativă pentru fiecare. Câte teste îți trebuie pentru 100% acoperire EP?
:::

---


<InteractiveChallenge id="qa-s5-1" />

## Capitolul 3: Boundary Value Analysis – Analiza Valorilor-Limită 📏

::: info 🧠 Perspectivă
Equivalence Partitioning ne spune ce familii de valori există. Boundary Value Analysis ne spune unde, în interiorul acestor familii, se ascund cele mai multe bug-uri: la margini. Programatorii greșesc rar „la mijloc” (cine scrie greșit că 35 nu e între 18 și 65?), dar greșesc des la granițe, unde un singur caracter (`<` în loc de `<=`) schimbă comportamentul.
:::

### 3.1 De ce marginile?

Gândește-te la codul care implementează regula de vârstă:

```
if (varsta >= 18 && varsta <= 65) {
    salveazaAngajat();
} else {
    afiseazaEroare("Vârsta trebuie să fie între 18 și 65 de ani");
}
```

Acum imaginează-ți că developerul a scris `varsta > 18` în loc de `varsta >= 18`. Valoarea 35 trece în ambele variante, deci un test cu 35 nu găsește bug-ul. Valoarea 18 însă este acceptată de codul corect și respinsă de cel greșit. Doar testul pe margine prinde defectul. Aceasta este esența **Boundary Value Analysis (BVA)**: testăm valorile aflate exact la granița dintre partiții și imediat lângă ea.

> 💡 **Știai că?** Acest tip de greșeală are un nume celebru: **off-by-one error** (eroare de unu). Apare când o buclă se execută cu o dată mai mult sau mai puțin decât trebuie, sau când o comparație include ori exclude greșit capătul unui interval. Este una dintre cele mai frecvente erori de programare din istorie.

### 3.2 BVA cu 2 valori și BVA cu 3 valori

Programa ISTQB CTFL v4.0 descrie două variante de BVA:

![Fig. 5 — BVA cu 2 valori vs. BVA cu 3 valori](/images/sessions/masterclass-qa-manual/qa_s5/fig05_bva_2v_3v.png)
<span class="image-caption">**Fig. 5** — BVA cu 2 valori vs. BVA cu 3 valori, pe intervalul 18–65:</span>

- **BVA cu 2 valori**: pentru fiecare graniță testăm valoarea-limită și vecinul ei cel mai apropiat din partiția alăturată: 17, 18, 65, 66 (4 teste).
- **BVA cu 3 valori**: pentru fiecare graniță testăm valoarea-limită și ambii vecini: 17, 18, 19 și 64, 65, 66 (6 teste).
- **Când alegi 3 valori**: când riscul este mare sau când suspectezi greșeli de tip `==` în loc de `>=`, pe care BVA cu 2 valori le poate rata.

| ID | Tehnică | Valoare | Partiție | Rezultat așteptat |
|---|---|---|---|---|
| BV-1 | 2 și 3 valori | 17 | Invalidă | Eroare „vârsta minimă 18” |
| BV-2 | 2 și 3 valori | 18 | Validă | Salvat |
| BV-3 | doar 3 valori | 19 | Validă | Salvat |
| BV-4 | doar 3 valori | 64 | Validă | Salvat |
| BV-5 | 2 și 3 valori | 65 | Validă | Salvat |
| BV-6 | 2 și 3 valori | 66 | Invalidă | Eroare „vârsta maximă 65” |

### 3.3 BVA pe bancomat: suma de retragere

Să trecem la povestea acestei sesiuni: **bancomatul**. Regula de business pentru retragere spune: *„Clientul poate retrage între 10 și 2.000 de lei per tranzacție, doar în multipli de 10 lei.”*

![Fig. 6 — Valorile-limită pentru suma retrasă la bancomat](/images/sessions/masterclass-qa-manual/qa_s5/fig06_atm_amount.png)
<span class="image-caption">**Fig. 6** — Valorile-limită pentru suma retrasă la bancomat:</span>

- **Granița de jos**: 0 / 9 (invalid) și 10 (valid); cu BVA pe pași de 10 lei, vecinul relevant este 0 sau 9, în funcție de cum validează sistemul.
- **Granița de sus**: 2.000 (valid) și 2.010 (invalid, primul multiplu de 10 peste limită).
- **A doua dimensiune**: regula „multiplu de 10” creează propriile partiții (15, 1.995 sunt invalide chiar dacă sunt în interval).
- **Limitele ascunse**: soldul contului și limita zilnică pot fi mai mici decât 2.000 și devin, la rândul lor, granițe dinamice.

Din această analiză obținem un set compact de teste: 9, 10, 20, 1.990, 2.000, 2.010, plus 15 și 1.995 pentru regula de multiplu. Opt teste acoperă exact zonele în care un programator ar fi putut greși.

::: tip 💡 Analogia QualiAdept: „Linia de offside”
La fotbal, arbitrul video nu se uită la jucătorii aflați la 20 de metri de linia de offside: e evident dacă sunt sau nu în ofsaid. Toată tehnologia (camere, linii trasate, milimetri) este concentrată exact pe linia de demarcație, acolo unde o decizie greșită schimbă rezultatul meciului. BVA este arbitrul video al testerului: nu ne mai pierdem timpul cu valorile evidente din mijlocul intervalului și ne concentrăm toată atenția pe linia de graniță.
:::

### 3.4 Granițe care nu arată ca niște numere

Marginile apar peste tot, nu doar în câmpuri numerice:

- **Lungimea textului**: o parolă de 8–64 de caractere se testează cu 7, 8, 64 și 65 de caractere.
- **Datele calendaristice**: 28/29 februarie, 30/31 ale lunii, 31 decembrie / 1 ianuarie, trecerea la ora de vară, anii bisecți (2024 este bisect, 2100 nu va fi).
- **Listele și paginarea**: 0 elemente, 1 element, exact o pagină plină (de exemplu 50), 51 de elemente.
- **Limitele tehnice**: dimensiunea maximă a unui fișier, numărul maxim de caractere dintr-un câmp al bazei de date, valoarea maximă a unui număr întreg pe 16 sau 32 de biți (32.767, 2.147.483.647).

::: warning 🕵️ Ochiul de Tester: granițele tehnice ale calculatorului
Ultima categorie merită atenție specială. Calculatoarele stochează numerele pe un număr fix de biți. Un contor pe 16 biți cu semn se oprește la 32.767; unul pe 32 de biți cu semn, la 2.147.483.647. Când o cerință nu spune nimic despre o limită superioară, întreabă: „ce tip de date folosește câmpul în baza de date?” și testează exact valoarea maximă și pe cea imediat următoare. În Capitolul Bonus vom vedea trei sisteme reale (o companie aeriană, YouTube și un avion Boeing) care au căzut exact la o astfel de graniță.
:::

::: info 🧪 Exercițiu de reflexie
Câmpul „Număr de zile de concediu solicitate” acceptă valori întregi între 1 și 21. Scrie valorile de test pentru BVA cu 2 valori și pentru BVA cu 3 valori. Ce partiții invalide suplimentare (în afara celor două de la margini) ai testa cu EP?
:::

---

## Capitolul 4: Tabelele de Decizie – Poveste Aplicată: Bancomatul 🏧

::: info 🧠 Perspectivă
EP și BVA lucrează cel mai bine cu câmpuri luate unul câte unul. Dar regulile de business reale combină condiții: „dacă cardul este valid ȘI PIN-ul este corect ȘI soldul este suficient, atunci…”. Când rezultatul depinde de o combinație de condiții, avem nevoie de o tehnică ce le ia în calcul pe toate deodată: tabelul de decizie.
:::

### 4.1 Puțină istorie: primul bancomat

Pe 27 iunie 1967, în fața unei sucursale Barclays din Enfield, un cartier din nordul Londrei, a fost inaugurat primul bancomat (cash machine) din lume, inventat de echipa condusă de John Shepherd-Barron. Aparatul nu folosea carduri de plastic, ci cecuri speciale impregnate cu o substanță ușor radioactivă (carbon-14), iar clientul introducea un cod numeric de verificare: strămoșul PIN-ului de azi. Suma maximă era de 10 lire sterline per retragere.

![Foto 1 — Placa memorială de la primul bancomat](/images/sessions/masterclass-qa-manual/photos/qa_s5_atmplaque.jpg)
<span class="image-caption">**Foto 1** — Placa albastră de pe sucursala Barclays din Enfield, care marchează instalarea primului bancomat din lume, pe 27 iunie 1967. Sursa: Smerus, Wikimedia Commons, licență CC BY-SA 3.0</span>

![Foto 2 — Sucursala Barclays din Enfield](/images/sessions/masterclass-qa-manual/photos/qa_s5_barclays.jpg)
<span class="image-caption">**Foto 2** — Clădirea sucursalei Barclays din Enfield Town, Londra, unde a funcționat primul bancomat. Sursa: Spudgun67, Wikimedia Commons, licență CC BY-SA 4.0</span>

Astăzi un bancomat ia, în câteva secunde, decizii care combină zeci de condiții: validitatea cardului, PIN-ul, soldul, limita zilnică, numerarul disponibil în casete, starea rețelei. Este exemplul perfect pentru tabelele de decizie.

### 4.2 Anatomia unui tabel de decizie

Un **tabel de decizie** are patru zone:

![Fig. 7 — Anatomia unui tabel de decizie](/images/sessions/masterclass-qa-manual/qa_s5/fig07_decision_table_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomia unui tabel de decizie:</span>

- **Condițiile** (stânga-sus): factorii care influențează decizia, de obicei cu valori Adevărat/Fals (A/F sau T/F).
- **Acțiunile** (stânga-jos): ce face sistemul (afișează un mesaj, eliberează numerar, reține cardul).
- **Regulile** (coloanele): fiecare coloană este o combinație unică de valori ale condițiilor și acțiunile rezultate; fiecare regulă devine un caz de test.
- **Valorile**: „A”/„F” pentru condiții, „X” pentru acțiunile care se execută, „–” (indiferent) pentru condiții care nu mai contează.

### 4.3 Construirea tabelului pentru retragerea de numerar

Pornim de la regulile de business simplificate ale retragerii:

1. Dacă **cardul nu este valid** (expirat, blocat), cardul este respins și se afișează un mesaj.
2. Dacă cardul este valid, dar **PIN-ul este greșit**, se afișează „PIN incorect”.
3. Dacă PIN-ul este corect, dar **soldul este insuficient**, se afișează „Fonduri insuficiente”.
4. Dacă soldul este suficient, dar suma **depășește limita zilnică**, se afișează „Limită zilnică depășită”.
5. Doar dacă toate condițiile sunt îndeplinite, se eliberează numerarul și se tipărește chitanța (opțional).

Avem patru condiții binare, deci tabelul complet are 2⁴ = **16 reguli**:

![Fig. 8 — Tabelul de decizie complet și cel restrâns](/images/sessions/masterclass-qa-manual/qa_s5/fig08_atm_decision_table.png)
<span class="image-caption">**Fig. 8** — Tabelul de decizie pentru retragerea de numerar, complet (16 reguli) și restrâns (5 reguli):</span>

- **Tabelul complet** (sus): toate cele 16 combinații de A/F pentru cele patru condiții.
- **Observația cheie**: dacă cardul este invalid, nimic altceva nu mai contează; cele 8 coloane cu „Card valid = F” au aceeași acțiune.
- **Tabelul restrâns** (jos): coloanele cu acțiuni identice sunt unite folosind „–” (indiferent), rezultând doar 5 reguli.
- **Fiecare regulă restrânsă** devine un caz de test; 5 teste acoperă toată logica.

Tabelul restrâns, în formă textuală:

| Condiții / Acțiuni | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| C1: Card valid | F | A | A | A | A |
| C2: PIN corect | – | F | A | A | A |
| C3: Sold suficient | – | – | F | A | A |
| C4: În limita zilnică | – | – | – | F | A |
| A1: Respinge cardul | X | | | | |
| A2: Mesaj „PIN incorect” | | X | | | |
| A3: Mesaj „Fonduri insuficiente” | | | X | | |
| A4: Mesaj „Limită zilnică depășită” | | | | X | |
| A5: Eliberează numerar | | | | | X |

> 💡 **Știai că?** În CTFL v4.0, elementele de acoperire pentru tabelele de decizie sunt coloanele care conțin combinații **fezabile** de condiții. O combinație imposibilă (de exemplu „vârsta < 18” și „vârsta > 65” simultan) nu se testează și nu intră în calculul acoperirii.

### 4.4 Din tabel în cazuri de test

Fiecare regulă devine un caz de test concret, cu date de intrare reale:

| ID | Regulă | Date de test | Rezultat așteptat |
|---|---|---|---|
| DT-1 | R1 | Card expirat 03/2024 | Card respins, mesaj „Card invalid”, cardul este returnat. |
| DT-2 | R2 | Card valid, PIN 1111 (corect: 4321) | Mesaj „PIN incorect”, se cere reintroducerea. |
| DT-3 | R3 | Card valid, PIN corect, sold 150 lei, cerere 200 lei | Mesaj „Fonduri insuficiente”. |
| DT-4 | R4 | Sold 10.000 lei, retras azi 4.500, limită 5.000, cerere 800 | Mesaj „Limită zilnică depășită”. |
| DT-5 | R5 | Sold 10.000 lei, retras azi 0, cerere 500 | Se eliberează 500 lei, soldul devine 9.500 lei. |

Observă cum tehnicile se combină: în DT-3 și DT-4 putem aplica și BVA pe granițele „sold = cerere” și „retras + cerere = limită”. Un tester QualiAdept ar adăuga teste precum sold 200 / cerere 200 (exact la limită) și retras 4.500 / cerere 500 (exact limita zilnică).

![Foto 3 — Un bancomat modern](/images/sessions/masterclass-qa-manual/photos/qa_s5_atm.jpg)
<span class="image-caption">**Foto 3** — Un bancomat modern. În spatele interfeței simple se află zeci de reguli de business, numeroase combinații de condiții și un automat cu stări: un candidat perfect pentru tehnicile Blackbox. Sursa: Artaxerxes, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: warning 🕵️ Ochiul de Tester: condițiile pe care le uită toată lumea
Tabelul de mai sus are patru condiții, dar un bancomat real are mai multe. Ce se întâmplă dacă bancomatul **nu are suficient numerar** în casete pentru suma cerută? Dar dacă poate da 500 de lei doar în bancnote de 100, iar clientul cere 550? Dacă **conexiunea la bancă** se pierde după ce s-a debitat contul, dar înainte de eliberarea banilor? Dacă clientul **nu își ia banii** din fantă în 30 de secunde? Fiecare dintre aceste întrebări adaugă o condiție nouă în tabel. Exact aici, la Testarea Statică a cerințelor (Sesiunea 3), testerul are cel mai mare impact.
:::

### 4.5 Când folosim tabelele de decizie?

- **Reguli de business complexe**: calculul primelor de asigurare, eligibilitatea pentru un credit, reduceri și promoții, drepturi de acces pe roluri.
- **Formulare cu câmpuri dependente**: „dacă bifezi «Persoană juridică», devin obligatorii CUI-ul și numărul de înregistrare”.
- **Logică în care ordinea nu contează**, ci doar combinația de condiții.

Limita principală este creșterea exponențială: cu 10 condiții binare, tabelul complet are 1.024 de coloane. În practică, restrângem tabelul, îl împărțim în mai multe tabele mai mici sau folosim tehnici combinatorii (de exemplu pairwise testing), pe care le vei întâlni la nivelurile avansate ISTQB.

::: info 🧪 Exercițiu de reflexie
O aplicație de HR acordă o primă de Crăciun după trei condiții: angajatul are peste 1 an vechime, nu a avut sancțiuni disciplinare în ultimul an și evaluarea anuală este cel puțin „Bine”. Dacă toate trei sunt adevărate, primește prima întreagă; dacă doar vechimea lipsește, primește jumătate de primă; în orice alt caz nu primește primă. Construiește tabelul complet (câte reguli are?), apoi restrânge-l și scrie cazurile de test.
:::

---

## Capitolul 5: State Transition Testing – Testarea Tranzițiilor de Stare 🚦

::: info 🧠 Perspectivă
Tabelele de decizie presupun că rezultatul depinde doar de condițiile de acum. Multe sisteme însă au **memorie**: același eveniment produce rezultate diferite în funcție de ce s-a întâmplat înainte. Dacă greșești PIN-ul prima oară, bancomatul îți cere să încerci din nou; dacă îl greșești a treia oară, îți reține cardul. Evenimentul este identic („PIN greșit”), dar reacția diferă pentru că sistemul se află într-o altă **stare**.
:::

### 5.1 Concepte de bază

Un model de tranziții de stare (state transition model) are patru ingrediente:

- **Starea (State)**: o situație stabilă în care se află sistemul, de exemplu „Așteaptă card”, „Așteaptă PIN – încercarea 1”, „Card reținut”.
- **Evenimentul (Event)**: ceva ce se întâmplă și poate declanșa o schimbare: „Card introdus”, „PIN corect”, „PIN greșit”, „Anulare”.
- **Tranziția (Transition)**: trecerea dintr-o stare în alta, ca urmare a unui eveniment.
- **Acțiunea (Action)** și, opțional, **condiția de gardă (Guard)**: ce face sistemul în timpul tranziției (afișează un mesaj, reține cardul) și condiția suplimentară care trebuie să fie adevărată pentru ca tranziția să aibă loc.

Exemple din viața de zi cu zi: semaforul (Verde → Galben → Roșu), automatul de cafea (Așteaptă monede → Credit suficient → Pregătește băutura), contul unui utilizator OrangeHRM (Activ → Blocat după 5 încercări → Deblocat de administrator), sau chiar un tichet Jira, al cărui workflow din Sesiunea 4 este exact o diagramă de stări.

![Foto 4 — Semaforul, un automat cu stări clasic](/images/sessions/masterclass-qa-manual/photos/qa_s5_traffic.jpg)
<span class="image-caption">**Foto 4** — Semaforul este cel mai cunoscut exemplu de automat cu stări finite: fiecare culoare este o stare, iar trecerea timpului sau apăsarea butonului de pietoni sunt evenimentele care declanșează tranzițiile. Sursa: Dietmar Rabich, Wikimedia Commons, licență CC BY-SA 4.0</span>

### 5.2 Diagrama de stări pentru PIN-ul bancomatului

Să modelăm partea de autentificare a bancomatului. Regula: clientul are **3 încercări** de introducere a PIN-ului. La a treia greșeală, cardul este reținut. Clientul poate anula oricând înainte de autentificare, iar cardul îi este returnat.

![Fig. 9 — Diagrama de stări pentru autentificarea la bancomat](/images/sessions/masterclass-qa-manual/qa_s5/fig09_atm_state_diagram.png)
<span class="image-caption">**Fig. 9** — Diagrama de stări pentru autentificarea cu PIN la bancomat:</span>

- **S0 – Așteaptă card**: starea inițială; evenimentul „Card introdus” duce la S1.
- **S1, S2, S3 – Așteaptă PIN (încercarea 1, 2, 3)**: „PIN corect” duce oricând la S4; „PIN greșit” avansează la următoarea încercare.
- **S4 – Autentificat**: clientul poate alege operațiuni (retragere, sold).
- **S5 – Card reținut**: starea finală după a treia greșeală; „Anulare” din S1–S3 returnează cardul și duce înapoi la S0.

### 5.3 Tabelul de stări: cum găsim tranzițiile invalide

Diagrama arată doar tranzițiile **valide**. Pentru a vedea și ce **nu** ar trebui să se întâmple, construim un **tabel de stări** (state table): pe rânduri stările, pe coloane evenimentele, iar în celule starea următoare. Celulele goale sunt **tranziții invalide**, adică evenimente care, în acea stare, nu ar trebui să producă nicio schimbare (sau ar trebui să fie ignorate în siguranță).

![Fig. 10 — Tabelul de stări al bancomatului](/images/sessions/masterclass-qa-manual/qa_s5/fig10_state_table.png)
<span class="image-caption">**Fig. 10** — Tabelul de stări al bancomatului, cu tranzițiile valide și invalide:</span>

- **Celulele colorate**: tranziții valide, fiecare cu starea următoare (de exemplu S1 + „PIN greșit” → S2).
- **Celulele gri („—”)**: tranziții invalide; de exemplu evenimentul „PIN corect” în starea S0 (nu există niciun card introdus) sau „Card introdus” în starea S4.
- **Valoarea pentru tester**: tranzițiile invalide sunt surse clasice de bug-uri; ce se întâmplă dacă cineva apasă tastele numerice înainte de a introduce cardul?

### 5.4 Criteriile de acoperire

Programa ISTQB CTFL v4.0 descrie trei niveluri de acoperire pentru tranzițiile de stare:

| Criteriu | Ce acoperim | Exemplul bancomatului |
|---|---|---|
| **Toate stările (All states)** | Fiecare stare este vizitată cel puțin o dată. | 6 stări: S0–S5. Un test S0→S1→S2→S3→S5 și unul S0→S1→S4 le acoperă pe toate. |
| **Tranziții valide (Valid transitions / 0-switch)** | Fiecare tranziție validă este exercitată cel puțin o dată. | 10 tranziții valide; avem nevoie de mai multe teste, inclusiv „Anulare” din fiecare stare de PIN. |
| **Toate tranzițiile (All transitions)** | Toate tranzițiile valide plus încercarea fiecărei tranziții invalide. | Cele 10 valide plus fiecare celulă „—” din tabel. Cel mai riguros criteriu. |

> 💡 **Știai că?** Acoperirea tranzițiilor valide este cel mai des folosit criteriu în practică și apare frecvent în întrebările de examen. Atenție însă la capcană: 100% acoperire a stărilor **nu** garantează 100% acoperire a tranzițiilor. Poți vizita toate stările fără să exerciți, de exemplu, tranziția „Anulare” din S2.

### 5.5 Cazurile de test

| ID | Secvență de evenimente | Stări parcurse | Rezultat așteptat |
|---|---|---|---|
| ST-1 | Card, PIN corect | S0 → S1 → S4 | Meniul de operațiuni este afișat. |
| ST-2 | Card, PIN greșit, PIN corect | S0 → S1 → S2 → S4 | Mesaj „PIN incorect, mai aveți 2 încercări”, apoi meniul. |
| ST-3 | Card, PIN greșit ×2, PIN corect | S0 → S1 → S2 → S3 → S4 | Autentificare reușită la ultima încercare. |
| ST-4 | Card, PIN greșit ×3 | S0 → S1 → S2 → S3 → S5 | Card reținut, mesaj „Contactați banca”. |
| ST-5 | Card, Anulare | S0 → S1 → S0 | Cardul este returnat. |
| ST-6 | Card, PIN greșit, Anulare | S0 → S1 → S2 → S0 | Cardul este returnat. |
| ST-7 | Card, PIN greșit ×2, Anulare | S0 → S1 → S2 → S3 → S0 | Cardul este returnat. |
| ST-8 (invalid) | PIN tastat fără card | S0 → S0 | Tastatura este ignorată; nicio tranziție. |

Primele șapte teste ating 100% acoperire a tranzițiilor valide. ST-8 este un exemplu de test pentru o tranziție invalidă.

![Foto 5 — Un automat de băuturi clasic](/images/sessions/masterclass-qa-manual/photos/qa_s5_vending.jpg)
<span class="image-caption">**Foto 5** — Un automat Coca-Cola de epocă. Chiar și cele mai simple automate mecanice implementau o mașină cu stări: așteaptă moneda, eliberează sticla, revine în starea inițială. Sursa: Myotus, Wikimedia Commons, licență CC BY-SA 4.0</span>

::: tip 💡 Analogia QualiAdept: „Automatul de cafea”
Un automat de cafea este un sistem cu stări pe care îl folosești zilnic: „Așteaptă bani”, „Credit parțial”, „Credit suficient”, „Prepară”, „Dă rest”. Același buton „Cappuccino” are efecte complet diferite în funcție de stare: fără bani, nu se întâmplă nimic; cu credit insuficient, afișează „Mai introduceți 1,50 lei”; cu credit suficient, începe prepararea. Testerul care verifică doar „apăs Cappuccino și primesc cafea” a testat o singură tranziție. Testerul QualiAdept întreabă: ce se întâmplă dacă apăs „Anulare” în timpul preparării? dacă introduc o monedă în timp ce aparatul dă rest? dacă se ia curentul în starea „Prepară”?
:::

::: warning 🕵️ Ochiul de Tester: unde se ascund bug-urile de stare
Bug-urile de stare au un tipar recognoscibil: totul merge pe „drumul fericit”, dar sistemul se comportă ciudat după o secvență neobișnuită. Câteva întrebări de pus în orice aplicație web: Ce se întâmplă dacă apăs butonul **Back** al browserului după ce am trimis un formular? Dacă deschid aceeași comandă în **două tab-uri** și o modific în ambele? Dacă sesiunea **expiră** în timp ce completez un formular lung? Dacă dau **dublu-click** pe butonul „Plătește”? Fiecare dintre aceste scenarii este o tranziție neprevăzută într-o diagramă de stări pe care, de cele mai multe ori, nimeni nu a desenat-o.
:::

::: info 🧪 Exercițiu de reflexie
Un cont de utilizator OrangeHRM are următoarele reguli: după 5 încercări consecutive de login eșuate, contul devine „Blocat”; un cont blocat se deblochează automat după 30 de minute sau manual de către un administrator; un administrator poate „Dezactiva” orice cont, iar un cont dezactivat nu poate fi deblocat automat. Desenează diagrama de stări, construiește tabelul de stări și scrie testele necesare pentru 100% acoperire a tranzițiilor valide.
:::

---


<InteractiveChallenge id="qa-s5-2" />

## Capitolul 6: Alegerea Tehnicii Potrivite și Recapitulare 🧭

::: info 🧠 Perspectivă
Am învățat patru tehnici, dar în proiectele reale nu primești o cerință cu eticheta „aplică BVA”. Arta testerului este să recunoască tiparul din cerință și să aleagă tehnica (sau combinația de tehnici) potrivită. În acest capitol punem totul cap la cap.
:::

### 6.1 Ghidul de alegere

![Fig. 11 — Cum alegi tehnica Blackbox potrivită](/images/sessions/masterclass-qa-manual/qa_s5/fig11_technique_selection.png)
<span class="image-caption">**Fig. 11** — Cum alegi tehnica Blackbox potrivită, pornind de la cerință:</span>

- **Cerința descrie intervale sau grupuri de valori** („între 18 și 65”, „fișiere PDF sau DOCX”): începe cu EP, apoi adaugă BVA pe margini.
- **Cerința combină mai multe condiții** („dacă… și… atunci…”): folosește un tabel de decizie.
- **Cerința descrie un comportament care depinde de istoric** („după 3 încercări”, „după aprobare”, „dacă este în statusul…”): construiește o diagramă de stări.
- **În practică**: aproape orice funcționalitate reală cere o combinație; tehnicile nu se exclud, ci se completează.

| Tehnică | Semnalul din cerință | Element de acoperire | Bug-uri tipice găsite |
|---|---|---|---|
| **Equivalence Partitioning** | intervale, liste, tipuri, categorii | partițiile | validări lipsă, partiții tratate greșit |
| **Boundary Value Analysis** | „minim”, „maxim”, „cel mult”, „între” | valorile-limită | off-by-one, `<` vs `<=`, overflow |
| **Decision Tables** | „dacă… și… atunci…”, reguli combinate | regulile (coloanele) fezabile | combinații uitate, priorități greșite între reguli |
| **State Transition** | „după”, „când este în starea…”, workflow-uri | stările / tranzițiile | secvențe neașteptate, tranziții invalide permise |

### 6.2 Studiu de caz complet: cererea de concediu în OrangeHRM

Să aplicăm toate tehnicile pe o singură funcționalitate, cu următoarele reguli:

1. Un angajat poate solicita între 1 și 21 de zile lucrătoare de concediu de odihnă per cerere.
2. Cererea poate fi aprobată automat dacă are cel mult 3 zile **și** angajatul are suficiente zile disponibile **și** nu se suprapune cu o perioadă blocată de companie; altfel, merge la manager.
3. O cerere trece prin stările: Ciornă → Trimisă → Aprobată / Respinsă; o cerere Trimisă poate fi Anulată de angajat; o cerere Aprobată poate fi Anulată doar înainte de data de început.

| Tehnică | Aplicare | Exemple de teste |
|---|---|---|
| **EP** | Număr de zile: partiții < 1, 1–21, > 21, non-numeric, gol. | 0, 5, 30, „abc”, gol |
| **BVA (2 valori)** | Granițele 1 și 21; granița de aprobare automată 3/4. | 0, 1, 21, 22; 3 și 4 zile |
| **Decision Table** | Condiții: ≤ 3 zile, zile disponibile, fără perioadă blocată → aprobare automată / manager. | 8 reguli complete, restrânse la 4 |
| **State Transition** | Ciornă → Trimisă → Aprobată → Anulată; tranziții invalide (Anulare după data de început). | Toate tranzițiile valide + 3 invalide |

::: warning 🕵️ Ochiul de Tester: combinarea tehnicilor în Zephyr
În Zephyr (Sesiunea 4), organizează cazurile de test pe care le obții prin tehnici folosind **etichete** (`EP`, `BVA`, `DT`, `ST`) și pune în câmpul „Objective” elementul de acoperire exercitat („BVA – limita superioară 21”). Astfel, la final de Sprint poți arăta nu doar câte teste ai rulat, ci și **ce acoperire** ai obținut pentru fiecare tehnică. Este exact tipul de dovadă care convinge un Test Manager că testarea a fost sistematică, nu întâmplătoare.
:::

### 6.3 Verifică-te: 6 întrebări în stilul examenului ISTQB

Întrebările de mai jos sunt originale, dar urmează tiparul celor de la examenul CTFL. Încearcă să răspunzi înainte de a citi soluțiile.

1. Un câmp acceptă numere întregi între 1 și 99. Care set de valori asigură 100% acoperire BVA cu 2 valori? **(a)** 1, 50, 99 · **(b)** 0, 1, 99, 100 · **(c)** 0, 1, 2, 98, 99, 100 · **(d)** 1, 99
2. Pentru același câmp, câte partiții de echivalență **numerice** există, dacă luăm în calcul doar valorile întregi? **(a)** 1 · **(b)** 2 · **(c)** 3 · **(d)** 4
3. Un tabel de decizie are 3 condiții binare. Câte reguli are tabelul complet, înainte de restrângere? **(a)** 3 · **(b)** 6 · **(c)** 8 · **(d)** 9
4. Ce afirmație despre acoperirea tranzițiilor de stare este adevărată? **(a)** 100% acoperire a stărilor garantează 100% acoperire a tranzițiilor valide · **(b)** 100% acoperire a tranzițiilor valide garantează 100% acoperire a stărilor (accesibile) · **(c)** tranzițiile invalide nu se testează niciodată · **(d)** fiecare stare trebuie vizitată de exact două ori
5. De ce un test nu ar trebui să combine două partiții invalide? **(a)** pentru că testul ar dura prea mult · **(b)** pentru că o eroare poate o masca pe cealaltă · **(c)** pentru că ISTQB interzice testele cu mai multe câmpuri · **(d)** pentru că partițiile invalide nu au valori-limită
6. Cerința spune: „După a treia cerere de concediu respinsă într-un an, angajatul nu mai poate depune cereri până la aprobarea HR”. Ce tehnică este cea mai potrivită? **(a)** Equivalence Partitioning · **(b)** Boundary Value Analysis · **(c)** State Transition Testing · **(d)** Statement Testing

*Răspunsuri: 1 (b) · 2 (c) – sub 1, între 1 și 99, peste 99 · 3 (c) – 2³ = 8 · 4 (b) · 5 (b) – mascarea defectelor · 6 (c) – comportamentul depinde de istoric; BVA pe „a treia cerere” este un bun complement.*

### 6.4 Recapitulare: ce am învățat în Sesiunea 5

- **De ce tehnici**: testarea exhaustivă este imposibilă; tehnicile reduc numărul de teste păstrând capacitatea de a găsi defecte.
- **Equivalence Partitioning**: împărțim valorile în partiții valide și invalide; un reprezentant per partiție; o singură partiție invalidă per test.
- **Boundary Value Analysis**: testăm marginile partițiilor; BVA cu 2 valori (limita și vecinul din afară) și cu 3 valori (limita și ambii vecini).
- **Tabelele de decizie**: modelăm combinațiile de condiții și acțiunile rezultate; restrângem tabelul cu „–”; fiecare regulă fezabilă devine un test.
- **State Transition**: modelăm sistemele cu memorie prin stări, evenimente și tranziții; acoperim stările, tranzițiile valide și, ideal, pe cele invalide.
- **Bancomatul**: o singură aplicație reală le folosește pe toate: BVA pentru sume, tabel de decizie pentru retragere, diagramă de stări pentru PIN.

::: info 🧪 Exercițiu de reflexie: „Bancomatul tău”
Alege un sistem cu care interacționezi des (aplicația bancară de pe telefon, un automat de bilete, o aplicație de livrare de mâncare). Identifică în el câte un exemplu pentru fiecare dintre cele patru tehnici și scrie, pentru fiecare, cel puțin trei cazuri de test. Care dintre ele crezi că ar găsi cele mai multe bug-uri? De ce?
:::

---

## Capitolul Bonus: Când granițele cedează – trei povești reale 📚

::: info 🧠 Perspectivă
Toată sesiunea am vorbit despre margini. Poveștile de mai jos arată că granițele nu sunt doar o temă de examen: trei sisteme foarte diferite (o companie aeriană, cea mai mare platformă video din lume și unul dintre cele mai moderne avioane de pasageri) au cedat exact la o valoare-limită pe care nimeni nu o testase.
:::

### 7.1 Comair și Crăciunul fără zboruri (decembrie 2004)

În ajunul Crăciunului din 2004, compania aeriană regională americană **Comair**, o filială a Delta Air Lines, și-a oprit practic toate operațiunile. În seara de 24 decembrie, sistemul informatic de planificare a echipajelor a încetat brusc să funcționeze, iar în zilele următoare aproximativ 3.900 de zboruri au fost anulate sau întârziate, afectând aproape 200.000 de pasageri, în plină perioadă a sărbătorilor. Cauza nu a fost vremea (deși o furtună de zăpadă a declanșat totul), ci software-ul de planificare a echipajelor: sistemul avea o limită de aproximativ **32.000 de modificări pe lună** (o valoare tipică pentru un contor pe 16 biți, a cărui limită este 32.767). Furtuna a provocat un număr uriaș de reprogramări, limita a fost depășită, iar sistemul s-a oprit.

- **Lecția BVA**: o limită tehnică ascunsă (tipul de date al unui contor) a devenit o limită de business. Un test la 32.767 și 32.768 de modificări ar fi scos-o la iveală.
- **Lecția de risc**: limita nu se atingea niciodată în condiții normale. Testele de tip „ce se întâmplă în cea mai proastă zi a anului?” sunt la fel de importante ca testele pentru o zi obișnuită.

### 7.2 „Gangnam Style” sparge contorul YouTube (decembrie 2014)

În decembrie 2014, videoclipul „Gangnam Style” al artistului sud-coreean **PSY** a devenit primul clip care a depășit 2.147.483.647 de vizualizări pe YouTube. Numărul nu este întâmplător: este valoarea maximă a unui număr întreg cu semn pe 32 de biți (2³¹ − 1). Contorul de vizualizări al YouTube fusese conceput pe 32 de biți, pentru că nimeni nu își imaginase că un videoclip va ajunge vreodată atât de departe. Inginerii YouTube au observat apropierea de limită și au trecut contorul pe 64 de biți înainte să apară probleme vizibile, iar compania a anunțat schimbarea cu umor, inclusiv printr-o mică animație ascunsă pe pagina clipului.

![Foto 6 — PSY în 2012](/images/sessions/masterclass-qa-manual/photos/qa_s5_psy.jpg)
<span class="image-caption">**Foto 6** — Artistul sud-coreean PSY, în 2012, anul lansării „Gangnam Style”. Popularitatea clipului a dus contorul de vizualizări al YouTube până la limita unui număr întreg pe 32 de biți. Sursa: Eva Rinaldi, Wikimedia Commons, licență CC BY-SA 2.0</span>

- **Lecția BVA**: granițele tehnice (2¹⁵ − 1, 2³¹ − 1, 2⁶³ − 1) trebuie cunoscute de orice tester; când un câmp numeric nu are o limită documentată, limita lui reală este tipul de date.
- **Lecția pozitivă**: YouTube a monitorizat valoarea și a acționat înainte de eșec. Monitorizarea în producție este o formă de testare continuă.

### 7.3 Boeing 787 și cele 248 de zile (2015)

În 2015, autoritatea americană a aviației civile (FAA) a emis o directivă de navigabilitate pentru **Boeing 787 Dreamliner**: dacă cele patru unități de control al generatoarelor electrice (GCU) erau lăsate pornite continuu timp de **248 de zile**, ele puteau intra simultan în modul de siguranță și opri alimentarea cu curent alternativ a avionului, chiar în zbor. Cauza probabilă: un contor software intern care număra sutimi de secundă într-un întreg cu semn pe 32 de biți. 2³¹ sutimi de secundă înseamnă aproximativ 248,55 zile, iar după această valoare contorul se „răsturna” (overflow). Soluția temporară impusă companiilor aeriene a fost simplă: repornirea periodică a sistemelor electrice ale avionului, până la livrarea unei actualizări software.

![Foto 7 — Un Boeing 787 Dreamliner](/images/sessions/masterclass-qa-manual/photos/qa_s5_787.jpg)
<span class="image-caption">**Foto 7** — Un Boeing 787-8 Dreamliner. Problema contorului de 248 de zile a fost descoperită prin testare de laborator și corectată prin directivă și actualizare software, fără să producă un incident în zbor. Sursa: Julian Herzog (Website), Wikimedia Commons, licență CC BY 4.0</span>

- **Lecția BVA**: „timpul de funcționare” este și el o valoare cu granițe. Testele de durată (soak / endurance testing) caută exact astfel de limite.
- **Lecția de calitate**: problema a fost găsită prin testare în laborator, nu printr-un accident. Testarea a funcționat; tocmai de aceea povestea are un final fericit.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei povești, scrie valoarea-limită exactă și cele două valori de test (BVA cu 2 valori) care ar fi descoperit problema. Apoi gândește-te la o aplicație pe care o testezi sau o folosești: ce contoare ascunse ar putea avea (numărul de comenzi, de mesaje, de zile de funcționare) și ce s-ar întâmpla la limita lor?
:::


<InteractiveChallenge id="qa-s5-3" />
