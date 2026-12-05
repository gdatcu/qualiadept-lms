# Sesiunea 6: Introducere în Whitebox Testing

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

În Sesiunea 5 am privit aplicația ca pe o cutie neagră: știam ce intră și ce trebuie să iasă, dar nu ne interesa ce se întâmplă înăuntru. Tehnicile Blackbox sunt puternice, dar au o limită fundamentală: nu pot garanta că am exercitat **tot** codul. Pot exista ramuri de cod pe care nicio cerință nu le descrie, condiții uitate, cod „mort” care se trezește la viață într-o zi nefericită. Pentru a le vedea, trebuie să deschidem cutia.

În această sesiune învățăm bazele **testării Whitebox** (testarea bazată pe structură): cum citim un fragment de cod ca testeri, cum îl transformăm într-un **graf al fluxului de control**, ce înseamnă **Statement Coverage** și **Decision (Branch) Coverage**, de ce a doua este mai puternică decât prima și cum calculăm, pas cu pas, testele necesare pentru **schema de loialitate a unui supermarket**. Nu trebuie să fii programator ca să parcurgi această sesiune: avem nevoie doar de logică și de puțină răbdare.

---

## Capitolul 1: Ce este Testarea Whitebox? 🔍

::: info 🧠 Perspectivă
În Sesiunea 5 am văzut că tehnicile Blackbox au elemente de acoperire precum partițiile sau regulile unui tabel de decizie. Tehnicile Whitebox au și ele elemente de acoperire, dar acestea nu vin din cerințe, ci din cod: instrucțiunile și deciziile. Cele două familii nu concurează, ci se completează: Blackbox ne spune dacă am testat ce trebuie, Whitebox ne spune dacă am testat tot ce există.
:::

### 1.1 Cutia neagră și cutia albă (sau transparentă)

![Fig. 1 — Blackbox vs. Whitebox](/images/sessions/masterclass-qa-manual/qa_s6/fig01_black_vs_white.png)
<span class="image-caption">**Fig. 1** — Blackbox vs. Whitebox: aceeași funcționalitate, două puncte de vedere:</span>

- **Blackbox (stânga)**: testerul vede doar intrările și ieșirile; testele se derivă din specificații (EP, BVA, tabele de decizie, tranziții de stare).
- **Whitebox (dreapta)**: testerul vede structura internă (instrucțiuni, decizii, bucle); testele se derivă din cod.
- **Întrebarea fiecăreia**: Blackbox întreabă „face sistemul ce trebuie?”, Whitebox întreabă „am exercitat fiecare bucată de cod?”.

### 1.2 Cine face testare Whitebox?

În practică, testarea Whitebox este făcută cel mai des de **developeri**, prin teste unitare (unit tests) scrise în același limbaj ca aplicația și rulate automat la fiecare modificare. Instrumentele de măsurare a acoperirii (coverage tools) le arată ce linii și ce ramuri de cod au fost executate. Asta nu înseamnă că un tester manual poate ignora subiectul, din trei motive:

1. **Programa ISTQB CTFL** include Statement Testing și Branch Testing, iar întrebările de calcul al acoperirii apar frecvent la examen.
2. **Citirea rapoartelor de acoperire**: un QA trebuie să înțeleagă ce înseamnă „acoperire de 78%” când o vede într-un dashboard sau într-un pipeline CI/CD (Sesiunea 10).
3. **Review-ul de cod și design-ul testelor**: în multe echipe Agile, testerul participă la code review (Testare Statică, Sesiunea 3) și poate propune teste pentru ramurile neacoperite.

> 💡 **Știai că?** Programa ISTQB CTFL v4.0 descrie două tehnici Whitebox: **Statement Testing** (acoperirea instrucțiunilor) și **Branch Testing** (acoperirea ramurilor). Termenul „Decision Coverage”, folosit în versiunile anterioare și în multe echipe, este foarte apropiat de Branch Coverage; în această sesiune îi vom folosi pe amândoi, cu precizările necesare.

### 1.3 O scurtă istorie: de la diagrame de flux la programare structurată

În anii '50 și '60, programatorii își desenau algoritmii pe hârtie cu ajutorul unor **șabloane de diagrame de flux** (flowchart templates): plăcuțe de plastic cu forme decupate pentru instrucțiuni, decizii și conectori. Aceste diagrame sunt strămoșii grafurilor de flux de control pe care le vom folosi în această sesiune.

![Foto 1 — Un șablon IBM pentru diagrame de flux](/images/sessions/masterclass-qa-manual/photos/qa_s6_flowtemplate.jpg)
<span class="image-caption">**Foto 1** — Un șablon IBM pentru desenarea diagramelor de flux, folosit de programatori în a doua jumătate a secolului XX. Dreptunghiurile reprezentau instrucțiuni, iar romburile, decizii. Sursa: Bubba73 (Jud McCranie), Wikimedia Commons, domeniu public</span>

În 1968, informaticianul olandez **Edsger W. Dijkstra** a publicat celebra scrisoare „Go To Statement Considered Harmful”, în care argumenta că salturile necontrolate (`goto`) fac programele imposibil de urmărit și de verificat. Ideea a stat la baza **programării structurate**: orice program poate fi construit din doar trei tipuri de blocuri (secvență, decizie, buclă), exact cele pe care le vom desena în grafurile noastre.

![Foto 2 — Edsger W. Dijkstra](/images/sessions/masterclass-qa-manual/photos/qa_s6_dijkstra.jpg)
<span class="image-caption">**Foto 2** — Edsger W. Dijkstra (1930–2002), pionier al programării structurate și laureat al Premiului Turing (1972). Lui îi aparține și una dintre cele mai citate fraze din testare: testarea poate arăta prezența defectelor, dar niciodată absența lor. Sursa: Hamilton Richards, Wikimedia Commons, licență CC BY-SA 3.0</span>

::: tip 💡 Analogia QualiAdept: „Șoferul și mecanicul”
Un șofer de test (Blackbox) verifică mașina din exterior: pornește, accelerează, frânează, virează, aprinde farurile. Dacă totul se comportă conform manualului, mașina „trece”. Un mecanic (Whitebox) ridică mașina pe elevator și se uită la fiecare furtun, fiecare cablu, fiecare garnitură. Poate descoperi un furtun crăpat care nu a produs încă nicio problemă la volan, dar o va produce peste 2.000 de kilometri. Ai nevoie de amândoi: șoferul îți spune dacă mașina face ce trebuie, mecanicul îți spune dacă ai verificat tot ce există sub capotă.
:::

---

## Capitolul 2: Graful Fluxului de Control 🔀

::: info 🧠 Perspectivă
Ca să măsurăm cât din cod am testat, avem nevoie de o „hartă” a codului. Programatorii citesc codul linie cu linie; testerii îl privesc ca pe o rețea de drumuri, cu intersecții (decizii) și sensuri giratorii (bucle). Această hartă se numește graf al fluxului de control și este instrumentul de bază pentru toate calculele din această sesiune.
:::

### 2.1 Cum citește un tester codul

Pentru exemplele din această sesiune vom folosi **pseudocod**, un limbaj simplificat, apropiat de limba română, pe care îl poate citi oricine. Trei tipuri de construcții sunt suficiente:

- **Instrucțiunea (statement)**: o acțiune simplă, de exemplu `pret = 100` sau `afiseaza(pret)`.
- **Decizia (decision)**: un punct în care programul alege între două drumuri, în funcție de o condiție: `DACA varsta < 18 ATUNCI … ALTFEL …`.
- **Bucla (loop)**: un bloc care se repetă cât timp o condiție este adevărată: `CAT TIMP zile > 365 EXECUTA …`.

### 2.2 Blocurile de construcție ale grafului

Un **graf al fluxului de control** (Control Flow Graph, CFG) este format din **noduri** (instrucțiuni sau grupuri de instrucțiuni executate împreună) și **muchii** (săgeți care arată drumurile posibile de execuție). Un nod de decizie are două muchii de ieșire: una pentru „Adevărat” și una pentru „Fals”.

![Fig. 2 — Blocurile de construcție ale grafului fluxului de control](/images/sessions/masterclass-qa-manual/qa_s6/fig02_cfg_blocks.png)
<span class="image-caption">**Fig. 2** — Blocurile de construcție ale grafului fluxului de control:</span>

- **Secvența**: noduri legate în linie dreaptă; o singură cale.
- **Decizia simplă (DACA fără ALTFEL)**: o ramură „Adevărat” care execută un bloc și o ramură „Fals” care îl ocolește.
- **Decizia completă (DACA … ALTFEL)**: două ramuri alternative care se reunesc într-un nod comun.
- **Bucla (CAT TIMP)**: o decizie la începutul blocului, cu o muchie care se întoarce înapoi.

### 2.3 Din cod în graf: exemplul reducerii

Să luăm o funcție simplă care calculează prețul unui bilet, cu reducere pentru copii:

```
1  FUNCTIE pretBilet(varsta)
2      DACA varsta < 18 ATUNCI
3          reducere = 0.5
4      SFARSIT DACA
5      pret = 100 * (1 - reducere)
6      RETURNEAZA pret
```

![Fig. 3 — Din cod în graful fluxului de control](/images/sessions/masterclass-qa-manual/qa_s6/fig03_code_to_cfg.png)
<span class="image-caption">**Fig. 3** — Funcția `pretBilet` și graful ei de flux de control:</span>

- **Nodul de decizie** (linia 2) are două ieșiri: „A” spre linia 3 și „F” direct spre linia 5.
- **Instrucțiunile** de pe liniile 3, 5 și 6 sunt nodurile de acțiune.
- **Observația importantă**: pe ramura „F” variabila `reducere` nu primește nicio valoare înainte de a fi folosită pe linia 5. Este un defect real, pe care îl vom „vâna” în capitolele următoare.

### 2.4 Complexitatea ciclomatică

În 1976, inginerul american **Thomas J. McCabe** a propus o măsură a complexității unui program, numită **complexitate ciclomatică**, notată V(G). Ea indică numărul de căi independente prin graf și se calculează în două moduri echivalente (pentru un graf cu un singur punct de intrare și unul de ieșire):

```
V(G) = E − N + 2          (E = numărul de muchii, N = numărul de noduri)
V(G) = D + 1              (D = numărul de decizii binare)
```

Pentru funcția `pretBilet`: avem o singură decizie, deci V(G) = 1 + 1 = **2**. Există două căi independente: cea cu reducere și cea fără.

![Fig. 4 — Scara complexității ciclomatice](/images/sessions/masterclass-qa-manual/qa_s6/fig04_cyclomatic_scale.png)
<span class="image-caption">**Fig. 4** — Cum se interpretează, de regulă, complexitatea ciclomatică a unei funcții:</span>

- **1–10**: cod simplu, ușor de înțeles și de testat.
- **11–20**: complexitate moderată; merită atenție la review.
- **21–50**: cod complex, cu risc ridicat de defecte; candidat pentru refactorizare.
- **Peste 50**: practic netestabil în mod riguros; un semnal de alarmă pentru orice echipă de calitate (vom vedea un exemplu real în Capitolul Bonus).

> 💡 **Știai că?** Pragul de 10 propus de McCabe nu este o lege, ci o recomandare. Multe instrumente de analiză statică a codului (de exemplu SonarQube) semnalează automat funcțiile care îl depășesc. Pentru un tester, complexitatea ciclomatică este și o estimare utilă: indică numărul minim de teste necesare pentru a parcurge toate căile independente ale unei funcții.

### 2.5 Buclele: câte iterații testăm?

Buclele merită o atenție specială, pentru că o buclă poate fi parcursă de zero ori, o dată sau de foarte multe ori, iar fiecare situație poate ascunde alte defecte. O regulă practică, folosită de mulți testeri (și care seamănă mult cu BVA din Sesiunea 5), este să testezi bucla cu:

- **0 iterații**: condiția este falsă de la început (de exemplu un coș de cumpărături gol);
- **1 iterație**: un singur element;
- **2 iterații**: verifică trecerea de la o iterație la următoarea (inițializări care nu se refac, acumulări greșite);
- **un număr tipic** de iterații (de exemplu 10 produse în coș);
- **numărul maxim** permis și **maximul + 1**, dacă bucla are o limită (de exemplu cel mult 50 de produse pe bon).

> 💡 **Știai că?** Programa CTFL nu cere un criteriu separat pentru bucle, dar Decision Coverage obligă deja la cel puțin două situații: bucla executată cel puțin o dată (condiția Adevărat) și ieșirea din buclă (condiția Fals). În Capitolul Bonus vom vedea o buclă celebră care nu mai ieșea niciodată.

::: warning 🕵️ Ochiul de Tester: cere să vezi graful, nu doar codul
Nu trebuie să știi să programezi ca să pui întrebări bune despre cod. La un code review sau la o discuție cu developerul, cere-i să îți arate deciziile importante ale funcției: „câte DACA-uri are? ce se întâmplă pe ramura ALTFEL? există o ramură care nu face nimic?”. Fiecare ramură care „nu face nimic” este un loc clasic pentru o variabilă neinițializată, un mesaj lipsă sau un caz uitat, exact ca în exemplul `pretBilet`.
:::

::: info 🧪 Exercițiu de reflexie
Desenează graful fluxului de control pentru următorul pseudocod și calculează complexitatea ciclomatică în ambele moduri: `DACA nota >= 5 ATUNCI rezultat = "Promovat" ALTFEL rezultat = "Respins" SFARSIT DACA; DACA nota == 10 ATUNCI adauga diploma SFARSIT DACA; afiseaza rezultat`.
:::

---


<InteractiveChallenge id="qa-s6-1" />

## Capitolul 3: Statement Coverage – Acoperirea Instrucțiunilor 📝

::: info 🧠 Perspectivă
Cea mai simplă întrebare Whitebox este: „Am executat fiecare linie de cod cel puțin o dată?”. Pare un obiectiv modest, dar în practică multe aplicații au porțiuni întregi de cod pe care niciun test nu le-a atins vreodată. Statement Coverage măsoară exact acest lucru.
:::

### 3.1 Definiția și formula

**Statement Testing** este tehnica în care elementele de acoperire sunt **instrucțiunile executabile** din cod. Acoperirea se calculează astfel:

```
Statement Coverage = (instrucțiuni executate de teste / total instrucțiuni executabile) × 100%
```

O instrucțiune este considerată „acoperită” dacă cel puțin un test a executat-o. Liniile care nu sunt executabile (comentariile, `SFARSIT DACA`, declarațiile de funcție) nu intră în calcul.

### 3.2 Exemplul pretBilet, revizitat

Funcția are patru instrucțiuni executabile: decizia de pe linia 2, atribuirea de pe linia 3, calculul de pe linia 5 și returnarea de pe linia 6.

| Test | Intrare | Linii executate | Rezultat obținut | Statement Coverage cumulat |
|---|---|---|---|---|
| T1 | varsta = 10 | 2, 3, 5, 6 | pret = 50 ✓ | 4/4 = **100%** |

Cu un singur test am atins **100% Statement Coverage**. Testul trece, iar raportul de acoperire este „verde”. Și totuși funcția are un defect grav: pentru un adult (de exemplu varsta = 30), variabila `reducere` nu are valoare, iar programul fie se oprește cu eroare, fie calculează un preț aleatoriu, în funcție de limbaj.

![Fig. 5 — 100% Statement Coverage cu un singur test](/images/sessions/masterclass-qa-manual/qa_s6/fig05_statement_coverage.png)
<span class="image-caption">**Fig. 5** — 100% Statement Coverage cu un singur test, dar o ramură niciodată parcursă:</span>

- **Nodurile verzi**: toate instrucțiunile au fost executate de testul T1 (varsta = 10).
- **Muchia roșie punctată**: ramura „Fals” a deciziei (varsta ≥ 18) nu a fost parcursă niciodată.
- **Concluzia**: Statement Coverage nu „vede” ramurile goale; un raport de 100% poate ascunde exact cazul cel mai frecvent (adulții).

### 3.3 Ce garantează și ce nu garantează Statement Coverage

- **Garantează**: că nu există cod care nu a fost executat niciodată (cod mort sau cod neatins de teste). Dacă Statement Coverage este 70%, știi sigur că 30% din instrucțiuni nu au fost testate deloc.
- **Nu garantează**: că fiecare decizie a fost luată în ambele sensuri; că s-au testat valorile-limită; că logica este corectă pentru toate datele de intrare; că lipsesc bucăți de cod (cerințe neimplementate).

> 💡 **Știai că?** Ultimul punct este cel mai subtil: nicio formă de acoperire Whitebox nu poate găsi codul care **lipsește**. Dacă developerul a uitat complet să implementeze reducerea pentru pensionari, nu există nicio instrucțiune de acoperit. Aici intervin tehnicile Blackbox: cerința spune „pensionarii au reducere”, deci scriem un test pentru un pensionar, indiferent de cod.

---

## Capitolul 4: Decision (Branch) Coverage – Acoperirea Deciziilor ⚖️

::: info 🧠 Perspectivă
Exemplul `pretBilet` ne-a arătat limita Statement Coverage: o decizie poate avea o ramură complet netestată. Decision Coverage repară exact această slăbiciune, cerând ca fiecare decizie să fie evaluată atât ca Adevărat, cât și ca Fals.
:::

### 4.1 Definiția și formula

**Branch Testing** (în multe echipe, **Decision Testing**) este tehnica în care elementele de acoperire sunt **ramurile** (muchiile) care ies din nodurile de decizie ale grafului. Pentru o decizie binară, asta înseamnă două rezultate: „Adevărat” și „Fals”.

```
Decision Coverage = (rezultate ale deciziilor exercitate / total rezultate posibile) × 100%
Branch Coverage   = (ramuri exercitate / total ramuri din graf) × 100%
```

> 💡 **Știai că?** În CTFL v4.0, Branch Coverage numără **toate** muchiile grafului (inclusiv cele necondiționate), în timp ce Decision Coverage clasic numără doar rezultatele deciziilor. În practică și în majoritatea întrebărilor de examen, ambele duc la aceeași concluzie: fiecare decizie trebuie să fie testată cu rezultatul Adevărat și cu rezultatul Fals.

### 4.2 pretBilet cu Decision Coverage

| Test | Intrare | Decizia „varsta < 18” | Rezultat obținut | Decision Coverage cumulat |
|---|---|---|---|---|
| T1 | varsta = 10 | Adevărat | pret = 50 ✓ | 1/2 = 50% |
| T2 | varsta = 30 | Fals | **eroare: `reducere` nedefinită** ✗ | 2/2 = **100%** |

Al doilea test, cerut de Decision Coverage, găsește defectul. Statement Coverage era deja 100% după T1, deci o echipă care urmărea doar acest indicator ar fi livrat bug-ul în producție.

![Fig. 6 — Decision Coverage: ambele ramuri parcurse](/images/sessions/masterclass-qa-manual/qa_s6/fig06_decision_coverage.png)
<span class="image-caption">**Fig. 6** — Decision Coverage: ambele ramuri ale deciziei sunt parcurse:</span>

- **T1 (albastru)**: varsta = 10, ramura „Adevărat”, prin linia 3.
- **T2 (portocaliu)**: varsta = 30, ramura „Fals”, ocolind linia 3; aici apare eroarea.
- **Rezultatul**: 100% Decision Coverage și, implicit, 100% Statement Coverage.

### 4.3 Ierarhia acoperirilor (subsumarea)

Cele două criterii nu sunt independente. Între ele există o relație de **subsumare** (includere): orice set de teste care atinge 100% Decision (Branch) Coverage atinge automat și 100% Statement Coverage. Reciproca **nu** este adevărată, așa cum a demonstrat exemplul `pretBilet`.

![Fig. 7 — Ierarhia criteriilor de acoperire Whitebox](/images/sessions/masterclass-qa-manual/qa_s6/fig07_coverage_hierarchy.png)
<span class="image-caption">**Fig. 7** — Ierarhia criteriilor de acoperire Whitebox:</span>

- **Statement Coverage** (baza): cel mai slab criteriu; necesită cele mai puține teste.
- **Decision / Branch Coverage**: include Statement Coverage; cerut des ca minim în proiectele profesionale.
- **Criteriile avansate** (Condition, MC/DC, Path Coverage): mai riguroase, folosite în domenii critice (aviație, medical, auto); nu fac parte din nivelul Foundation.
- **Regula de reținut**: 100% Branch ⇒ 100% Statement, dar 100% Statement ⇏ 100% Branch.

> 💡 **Știai că?** În aviație, standardul DO-178C cere pentru software-ul de nivelul cel mai critic (nivelul A, unde o defecțiune poate produce o catastrofă) criteriul **MC/DC** (Modified Condition/Decision Coverage), una dintre cele mai stricte forme de acoperire folosite în industrie.

::: tip 💡 Analogia QualiAdept: „Inspectorul de clădiri”
Statement Coverage este inspectorul care confirmă că a intrat în fiecare cameră a clădirii. Decision Coverage este inspectorul care a deschis fiecare ușă în ambele sensuri: a intrat în cameră, dar a verificat și că ușa se poate deschide din interior, în caz de incendiu. O clădire în care ai vizitat toate camerele, dar n-ai încercat niciodată să ieși pe ușa de urgență, este o clădire „inspectată” doar pe hârtie.
:::

::: info 🧪 Exercițiu de reflexie
Pentru pseudocodul din exercițiul Capitolului 2 (nota, promovat/respins, diplomă), care este numărul minim de teste pentru 100% Statement Coverage? Dar pentru 100% Decision Coverage? Scrie valorile concrete ale notei pentru fiecare test.
:::

---

## Capitolul 5: Exercițiu Aplicat – Schema de Loialitate a unui Supermarket 🏪

::: info 🧠 Perspectivă
Am învățat definițiile pe exemple de câteva linii. Acum aplicăm totul pe un algoritm realist, de tipul celor pe care îi vei întâlni în aplicațiile de retail: calculul punctelor de loialitate la casa de marcat. Vom parcurge întregul proces, exact cum l-ai face într-un proiect sau la examen: cod, graf, căi, teste, calculul acoperirii.
:::

![Foto 3 — O casă de marcat într-un supermarket](/images/sessions/masterclass-qa-manual/photos/qa_s6_checkout.jpg)
<span class="image-caption">**Foto 3** — Casa de marcat a unui supermarket. La fiecare scanare a cardului de fidelitate, în spate rulează un algoritm de calcul al punctelor, cu mai multe decizii. Sursa: Triplec85, Wikimedia Commons, licență CC BY-SA 4.0</span>

### 5.1 Regulile de business

Lanțul de supermarketuri „QualiMarket” are următoarea schemă de loialitate:

1. Clienții **cu card de fidelitate** primesc 1 punct pentru fiecare 10 lei cheltuiți.
2. Clienții cu card **GOLD** primesc puncte duble.
3. În **zilele bonus** (de exemplu în fiecare marți), orice client cu card primește încă 50 de puncte.
4. Orice client (cu sau fără card) care cumpără **peste 500 de lei** primește un voucher de 20 de lei pentru următoarea cumpărătură.

![Foto 4 — Carduri de fidelitate](/images/sessions/masterclass-qa-manual/photos/qa_s6_loyalty.jpg)
<span class="image-caption">**Foto 4** — Carduri de fidelitate ale diferitor companii. În spatele fiecăruia se află reguli de calcul care combină tipul cardului, valoarea cumpărăturilor și promoțiile active. Sursa: User:Mattes, Wikimedia Commons, domeniu public</span>

### 5.2 Codul (pseudocod)

```
1   FUNCTIE calculeazaPuncte(suma, areCard, tipCard, esteZiBonus)
2       puncte = 0
3       DACA areCard ATUNCI                          // D1
4           puncte = suma / 10
5           DACA tipCard == "GOLD" ATUNCI            // D2
6               puncte = puncte * 2
7           SFARSIT DACA
8           DACA esteZiBonus ATUNCI                  // D3
9               puncte = puncte + 50
10          SFARSIT DACA
11      SFARSIT DACA
12      DACA suma > 500 ATUNCI                       // D4
13          afiseaza("Felicitări! Ai primit un voucher de 20 de lei")
14      SFARSIT DACA
15      RETURNEAZA puncte
```

Instrucțiunile executabile sunt pe liniile 2, 3, 4, 5, 6, 8, 9, 12, 13 și 15: în total **10 instrucțiuni**. Avem **4 decizii** (D1–D4), deci **8 rezultate de decizie** posibile, iar complexitatea ciclomatică este V(G) = 4 + 1 = **5**.

### 5.3 Graful fluxului de control

![Fig. 8 — Graful fluxului de control pentru calculul punctelor](/images/sessions/masterclass-qa-manual/qa_s6/fig08_loyalty_cfg.png)
<span class="image-caption">**Fig. 8** — Graful fluxului de control pentru funcția `calculeazaPuncte`:</span>

- **Nodurile de decizie D1–D4** (romburi) au câte două ieșiri, A și F.
- **D2 și D3 sunt imbricate** în ramura „A” a lui D1: ele sunt evaluate doar pentru clienții cu card.
- **D4 este independentă**: este evaluată pentru toți clienții, după blocul de card.
- **Complexitatea ciclomatică 5** înseamnă 5 căi independente prin graf.

### 5.4 Pasul 1: teste pentru 100% Statement Coverage

Căutăm cel mai mic număr de teste care execută toate cele 10 instrucțiuni. Observăm că un singur drum poate trece prin toate: client cu card, GOLD, în zi bonus, cu suma peste 500.

| Test | Date de intrare | Instrucțiuni executate | Rezultat așteptat |
|---|---|---|---|
| TA | 600 lei, card GOLD, zi bonus | toate 10 | puncte = 60 × 2 + 50 = **170**, voucher afișat |

Un singur test oferă **10/10 = 100% Statement Coverage**. Dar câte rezultate de decizie am acoperit? Doar cele „Adevărat”: 4 din 8, adică **50% Decision Coverage**.

### 5.5 Pasul 2: teste pentru 100% Decision Coverage

Mai avem nevoie de ramurile „Fals” ale tuturor deciziilor. Aici apare capcana clasică: ramurile F ale lui D2 și D3 pot fi atinse **doar** dacă D1 este Adevărat (clientul are card). Ramura F a lui D1 cere însă un client **fără** card. Nu le putem obține pe toate dintr-un singur test.

| Test | Date de intrare | D1 | D2 | D3 | D4 | Rezultat așteptat |
|---|---|---|---|---|---|---|
| TA | 600 lei, card GOLD, zi bonus | A | A | A | A | 170 puncte, voucher |
| TB | 100 lei, card STANDARD, zi obișnuită | A | F | F | F | 10 puncte, fără voucher |
| TC | 50 lei, fără card | F | – | – | F | 0 puncte, fără voucher |

![Fig. 9 — Cele trei teste pe graf și progresul acoperirii](/images/sessions/masterclass-qa-manual/qa_s6/fig09_loyalty_paths.png)
<span class="image-caption">**Fig. 9** — Cele trei teste desenate pe graf și progresul acoperirii după fiecare test:</span>

- **TA**: parcurge toate ramurile „Adevărat”; Statement 100%, Decision 50%.
- **TB**: adaugă ramurile F ale lui D2, D3 și D4; Decision ajunge la 7/8 = 87,5%.
- **TC**: adaugă ramura F a lui D1; Decision ajunge la **8/8 = 100%**.
- **Numărul minim**: 3 teste pentru 100% Decision Coverage (față de 1 test pentru 100% Statement Coverage).

### 5.6 Ce bug-uri ar putea găsi aceste teste?

Testele de mai sus nu sunt doar un exercițiu de calcul. Fiecare ramură nouă exercitată este o șansă de a găsi un defect real:

- **TB** verifică dacă un client STANDARD **nu** primește puncte duble; un developer care a scris `tipCard != "STANDARD"` în loc de `tipCard == "GOLD"` ar oferi puncte duble și cardurilor PLATINUM sau celor cu tip necompletat.
- **TC** verifică dacă un client **fără card** nu primește puncte; dacă `puncte` nu ar fi fost inițializat cu 0 pe linia 2, aici ar apărea o valoare aleatorie (exact defectul din `pretBilet`).
- **Combinația cu BVA (Sesiunea 5)**: decizia D4 (`suma > 500`) cere și teste pe limită: 500 (fără voucher) și 500,01 sau 501 (cu voucher). Cerința spune „peste 500”, deci un `>=` greșit în cod ar fi prins doar de testul cu exact 500.

### 5.7 Bonus: cele 5 căi independente

Complexitatea ciclomatică V(G) = 5 ne spune că există 5 **căi independente** prin graf, adică 5 drumuri din care pot fi construite toate celelalte. Testarea tuturor acestor căi (numită uneori basis path testing) este mai riguroasă decât Decision Coverage și nu face parte din nivelul Foundation, dar este un exercițiu excelent de gândire:

| Cale | Drum prin decizii | Exemplu de date | Ce verifică în plus |
|---|---|---|---|
| P1 | D1 F → D4 F | 50 lei, fără card | clientul fără card, sub prag |
| P2 | D1 F → D4 A | 600 lei, fără card | voucherul pentru clientul fără card |
| P3 | D1 A → D2 F → D3 F → D4 F | 100 lei, STANDARD, zi obișnuită | calculul de bază al punctelor |
| P4 | D1 A → D2 A → D3 F → D4 F | 100 lei, GOLD, zi obișnuită | dublarea punctelor, izolat |
| P5 | D1 A → D2 F → D3 A → D4 F | 100 lei, STANDARD, zi bonus | bonusul de 50, izolat |

Observă că P4 și P5 verifică separat dublarea și bonusul. Testul TA le combina pe amândouă (GOLD și zi bonus), așa că o greșeală de ordine a operațiilor (de exemplu dublarea aplicată **după** adăugarea bonusului, care ar da (60 + 50) × 2 = 220 în loc de 170) ar fi fost prinsă doar dacă rezultatul așteptat al lui TA era calculat corect. Căile independente fac astfel de defecte mai ușor de localizat.

::: warning 🕵️ Ochiul de Tester: întrebările pe care codul nu le pune
Chiar și cu 100% Decision Coverage, rămân întrebări pe care doar cerințele (sau bunul simț al testerului) le pot ridica: Ce se întâmplă cu sumele care nu sunt multiplu de 10 (de exemplu 99 de lei: 9 puncte sau 9,9?)? Se cumulează voucherul cu punctele în zilele bonus? Ce se întâmplă la un retur de marfă: se scad punctele? Ce primește un client GOLD într-o zi bonus la o cumpărătură de 0 lei? Whitebox îți arată ce face codul; Blackbox și experiența îți arată ce **ar trebui** să facă.
:::

::: info 🧪 Exercițiu de reflexie
QualiMarket adaugă o regulă nouă: „Clienții care au peste 1.000 de puncte acumulate primesc automat statutul GOLD la următoarea cumpărătură”. Adaugă decizia în pseudocod (unde o pui?), redesenează graful, recalculează complexitatea ciclomatică și găsește numărul minim de teste pentru 100% Decision Coverage.
:::

---


<InteractiveChallenge id="qa-s6-2" />

## Capitolul 6: Whitebox în Practică și Recapitulare 🧰

::: info 🧠 Perspectivă
În proiectele reale nimeni nu numără instrucțiunile cu creionul. Acoperirea se măsoară automat, de instrumente care rulează testele și colorează codul în verde și roșu. Rolul testerului este să citească aceste rapoarte cu ochi critic: să înțeleagă ce spun, dar mai ales ce **nu** spun.
:::

### 6.1 Instrumentele de măsurare a acoperirii

Fiecare ecosistem de programare are instrumentele lui de code coverage. Câteva exemple pe care le vei întâlni în proiecte:

| Limbaj / platformă | Instrument | Unde apare raportul |
|---|---|---|
| Java | JaCoCo | raport HTML, plugin în IntelliJ, SonarQube |
| JavaScript / TypeScript | Istanbul (nyc), integrat în Jest și Vitest | raport HTML, terminal, CI |
| Python | coverage.py, pytest-cov | raport HTML, terminal |
| C# / .NET | Coverlet, instrumentele Visual Studio | raport în IDE, Azure DevOps |
| Agregare multi-proiect | SonarQube, Codecov | dashboard web, comentarii automate pe Pull Request |

![Fig. 10 — Un raport de acoperire tipic](/images/sessions/masterclass-qa-manual/qa_s6/fig10_coverage_report.png)
<span class="image-caption">**Fig. 10** — Un raport de acoperire tipic, pentru funcția `calculeazaPuncte` după testele TA și TB:</span>

- **Liniile verzi**: instrucțiuni executate de cel puțin un test.
- **Marcajele galbene**: decizii parțial acoperite (doar una dintre ramuri a fost parcursă), de exemplu D1, executată doar cu „Adevărat”.
- **Rezumatul din antet**: procentul de linii (Statement) și de ramuri (Branch) acoperite; aici 100% linii, dar doar 87,5% ramuri.
- **Lecția**: un raport cu „100% lines” și ramuri galbene spune exact povestea din Capitolul 3.

### 6.2 Capcanele acoperirii

Acoperirea de cod este un indicator util, dar ușor de folosit greșit. Iată cele mai frecvente capcane:

- **Acoperire mare ≠ teste bune**: un test care execută codul, dar nu verifică nimic (fără aserțiuni), crește acoperirea fără să găsească vreun bug.
- **Acoperire ca țintă obligatorie**: când echipa e obligată să atingă 90%, apar teste scrise doar „pentru procent”. Legea lui Goodhart spune că atunci când o măsură devine țintă, încetează să mai fie o măsură bună.
- **Codul lipsă**: cum am văzut, Whitebox nu poate găsi cerințele neimplementate.
- **Datele și combinațiile**: 100% Decision Coverage nu înseamnă că s-au testat valorile-limită sau combinațiile de condiții; tehnicile Blackbox rămân necesare.

> 💡 **Știai că?** Pentru a verifica dacă testele chiar „prind” bug-uri, unele echipe folosesc **mutation testing**: un instrument modifică automat codul (de exemplu transformă `>` în `>=`) și verifică dacă măcar un test pică. Dacă toate testele trec în continuare, înseamnă că testele sunt prea slabe, chiar dacă acoperirea era de 100%. Instrumente cunoscute: PIT (Java), Stryker (JavaScript, C#), mutmut (Python).

::: warning 🕵️ Ochiul de Tester: întrebările de pus când vezi un procent de acoperire
Când un developer sau un dashboard îți spune „avem 85% acoperire”, întreabă: Este acoperire de linii sau de ramuri? Ce module au cea mai mică acoperire și sunt acestea cele mai riscante? Ce cod a fost **exclus** din măsurare? Testele au aserțiuni reale? Cum a evoluat procentul în ultimele Sprint-uri? Un 70% stabil pe codul critic poate fi mai valoros decât un 95% obținut prin teste fără aserțiuni pe codul trivial.
:::

### 6.3 Verifică-te: 6 întrebări în stilul examenului ISTQB

1. Un set de teste atinge 100% Branch Coverage. Ce putem afirma? **(a)** acoperirea instrucțiunilor este 100% · **(b)** toate căile posibile au fost testate · **(c)** nu mai există defecte · **(d)** toate valorile-limită au fost testate
2. O funcție conține o singură decizie `DACA x > 0 ATUNCI y = 1 SFARSIT DACA`, fără ALTFEL. Câte teste sunt necesare, minim, pentru 100% Statement Coverage și, respectiv, 100% Decision Coverage? **(a)** 1 și 1 · **(b)** 1 și 2 · **(c)** 2 și 2 · **(d)** 2 și 3
3. Un program are 3 decizii binare independente, una după alta. Care este complexitatea ciclomatică? **(a)** 3 · **(b)** 4 · **(c)** 6 · **(d)** 8
4. Ce nu poate detecta testarea Whitebox? **(a)** cod neexecutat · **(b)** ramuri netestate · **(c)** funcționalități cerute, dar neimplementate · **(d)** decizii evaluate într-un singur sens
5. Testele unei funcții au atins 6 din cele 8 rezultate posibile ale deciziilor. Care este Decision Coverage? **(a)** 6% · **(b)** 60% · **(c)** 75% · **(d)** 80%
6. Care afirmație despre relația dintre criterii este corectă? **(a)** 100% Statement ⇒ 100% Branch · **(b)** 100% Branch ⇒ 100% Statement · **(c)** cele două sunt echivalente · **(d)** nu există nicio relație între ele

*Răspunsuri: 1 (a) · 2 (b) – un test cu x > 0 execută toate instrucțiunile, al doilea (x ≤ 0) acoperă ramura Fals · 3 (b) – V(G) = 3 + 1 · 4 (c) – codul lipsă nu poate fi acoperit · 5 (c) – 6/8 · 6 (b).*

### 6.4 Recapitulare: ce am învățat în Sesiunea 6

- **Whitebox vs. Blackbox**: tehnicile Whitebox derivă testele din structura codului; completează, nu înlocuiesc, tehnicile Blackbox.
- **Graful fluxului de control**: noduri (instrucțiuni, decizii) și muchii (drumuri de execuție); blocurile de bază sunt secvența, decizia și bucla.
- **Complexitatea ciclomatică**: V(G) = E − N + 2 = D + 1; indică numărul de căi independente și riscul de defecte.
- **Statement Coverage**: procentul de instrucțiuni executate; cel mai slab criteriu, care poate ascunde ramuri netestate.
- **Decision / Branch Coverage**: fiecare decizie testată cu Adevărat și Fals; 100% Branch implică 100% Statement, nu invers.
- **Supermarketul**: 1 test pentru 100% Statement, 3 teste pentru 100% Decision, din cauza deciziilor imbricate.
- **În practică**: instrumente automate (JaCoCo, Istanbul, coverage.py), rapoarte citite critic, mutation testing pentru a verifica forța testelor.

::: info 🧪 Exercițiu de reflexie
Cere unui developer din echipa ta (sau găsește un proiect open-source pe GitHub) un raport de acoperire. Identifică modulul cu cea mai mică acoperire de ramuri și întreabă-te: este și cel mai riscant pentru utilizatori? Dacă da, scrie trei cazuri de test Blackbox care ar exercita ramurile neacoperite.
:::

---

## Capitolul Bonus: Cod care a ascuns dezastre – trei povești reale 📚

::: info 🧠 Perspectivă
Fiecare dintre poveștile de mai jos are în centru o bucată de cod pe care testele nu au exercitat-o corect: o ramură dintr-o buclă, un modul vechi „uitat” în aplicație și un sistem atât de complex încât nimeni nu îl mai putea testa riguros. Sunt argumentele cele mai convingătoare pentru care un QA trebuie să înțeleagă structura codului.
:::

### 7.1 Microsoft Zune și ziua de 31 decembrie (2008)

Pe 31 decembrie 2008, mii de posesori ai playerului muzical **Microsoft Zune 30** din întreaga lume au constatat că dispozitivele lor s-au blocat la pornire. Cauza a fost identificată rapid de comunitate în codul driverului de ceas, care transforma numărul de zile scurse din 1980 în an calendaristic. Simplificat, codul arăta astfel:

```
an = 1980
CAT TIMP zile > 365 EXECUTA
    DACA esteAnBisect(an) ATUNCI
        DACA zile > 366 ATUNCI
            zile = zile - 366
            an = an + 1
        SFARSIT DACA
    ALTFEL
        zile = zile - 365
        an = an + 1
    SFARSIT DACA
SFARSIT CAT TIMP
```

În ultima zi a anului bisect 2008, variabila `zile` avea valoarea exactă 366. Bucla continua (366 > 365), anul era bisect, dar condiția `zile > 366` era falsă, așa că nimic nu se schimba: bucla se repeta la infinit. Soluția oficială a Microsoft a fost, practic, să aștepți: după miezul nopții de 1 ianuarie 2009, dispozitivele au repornit normal.

![Foto 5 — Un Microsoft Zune 30](/images/sessions/masterclass-qa-manual/photos/qa_s6_zune.jpg)
<span class="image-caption">**Foto 5** — Un player Microsoft Zune 30, modelul afectat de blocarea din 31 decembrie 2008. Sursa: Travis Hornung, Wikimedia Commons, licență CC BY 2.0</span>

- **Lecția Whitebox**: 100% Statement Coverage se putea obține fără să testezi vreodată ramura „Fals” a deciziei `zile > 366` în interiorul unui an bisect. Decision Coverage ar fi cerut exact acel test, iar bucla infinită ar fi apărut imediat.
- **Lecția BVA (Sesiunea 5)**: 366 este o valoare-limită clasică pentru un an bisect. Cele două tehnici, combinate, ar fi prins defectul de două ori.

### 7.2 Knight Capital: 440 de milioane de dolari în 45 de minute (2012)

Pe 1 august 2012, **Knight Capital Group**, una dintre cele mai mari firme de tranzacționare de pe bursele americane, a pierdut aproximativ **440 de milioane de dolari** în circa 45 de minute. Compania pregătise o versiune nouă a sistemului de tranzacționare automată pentru un program nou al Bursei din New York. La instalare, codul nou a ajuns pe șapte dintre cele opt servere, dar nu și pe al optulea. În plus, noua versiune refolosea un indicator (flag) care, în versiunile vechi, activa o funcționalitate abandonată de ani de zile („Power Peg”), al cărei cod nu fusese niciodată șters. Pe serverul neactualizat, flag-ul a trezit la viață codul mort, care a început să trimită milioane de ordine nedorite pe piață.

![Foto 6 — Sala de tranzacționare a Bursei din New York](/images/sessions/masterclass-qa-manual/photos/qa_s6_nyse.jpg)
<span class="image-caption">**Foto 6** — Sala de tranzacționare a Bursei din New York (NYSE). Ordinele generate de sistemul defect al Knight Capital au afectat prețurile a aproximativ 150 de acțiuni listate aici, într-o singură dimineață. Sursa: Carol M. Highsmith, Wikimedia Commons, domeniu public</span>

- **Lecția Whitebox**: un raport de acoperire arată codul pe care niciun test nu l-a executat. Codul mort (dead code) apare mereu „roșu”; dacă nu este folosit, trebuie șters, nu păstrat „pentru orice eventualitate”.
- **Lecția de proces**: lipsa unui proces automat și verificat de instalare (deployment) și lipsa unei proceduri de oprire rapidă au transformat un defect într-o catastrofă financiară. Compania a fost preluată de un concurent câteva luni mai târziu.

### 7.3 Toyota și codul „spaghetti” (procesul Bookout, 2013)

Între 2009 și 2011, Toyota a rechemat în service milioane de autovehicule în urma unor acuzații de **accelerare involuntară**. Investigațiile oficiale au găsit cauze mecanice (preșuri care blocau pedala, pedale care se întorceau greu), dar au rămas întrebări despre software-ul sistemului electronic de control al accelerației. În 2013, în procesul Bookout din Oklahoma, privind un accident cu un Toyota Camry din 2005, experții în software angajați de reclamanți au analizat codul sursă și au descris, în mărturiile lor, un cod foarte greu de întreținut: funcții cu complexitate ciclomatică foarte mare (peste 100 în unele cazuri), un număr foarte mare de variabile globale și practici care încălcau standardele de programare sigură din industria auto. Juriul a dat câștig de cauză reclamanților, iar Toyota a ajuns ulterior la înțelegeri în numeroase cazuri similare.

![Foto 7 — Un Toyota Camry din 2005](/images/sessions/masterclass-qa-manual/photos/qa_s6_camry.jpg)
<span class="image-caption">**Foto 7** — Un Toyota Camry din 2005, modelul implicat în procesul Bookout. Analiza codului sistemului de control al accelerației a devenit un caz de studiu despre complexitatea software-ului din automobile. Sursa: Brad E. Williams at English Wikipedia, Wikimedia Commons, domeniu public</span>

- **Lecția Whitebox**: o funcție cu complexitate ciclomatică peste 100 are peste 100 de căi independente; testarea ei riguroasă devine practic imposibilă. Complexitatea este ea însăși un risc de calitate, care trebuie măsurat și redus.
- **Lecția de nuanță**: cazul Toyota rămâne controversat, iar concluziile juriului nu echivalează cu o cauză tehnică dovedită pentru toate incidentele. Tocmai de aceea este o lecție bună: un cod netestabil face imposibil chiar și răspunsul la întrebarea „a fost sau nu software-ul?”.

::: info 🧪 Exercițiu de reflexie
Reia codul Zune din secțiunea 7.1. Desenează graful fluxului de control, calculează complexitatea ciclomatică și scrie setul minim de teste (valori pentru `zile` și `an`) care atinge 100% Decision Coverage. Care dintre teste ar fi provocat bucla infinită? Cum ai corecta codul?
:::


<InteractiveChallenge id="qa-s6-3" />
