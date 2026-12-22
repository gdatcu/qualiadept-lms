---
title: "Sesiunea 12: Incertitudine, categorii CAT și mentenanță"
description: "deosebești eroarea sistematică de cea aleatorie și exactitatea de precizie; calculezi media, abaterea standard și eroarea standard a mediei;"
---

# Sesiunea 12: Incertitudine, categorii CAT și mentenanță

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-12.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-12-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- deosebești eroarea **sistematică** de cea **aleatorie** și exactitatea de precizie;
- calculezi **media**, **abaterea standard** și eroarea standard a mediei;
- transformi o specificație **±(% + digiți)** în incertitudine standard (a/√3) și combini surse independente în cuadratură (**RSS**);
- construiești un **buget de incertitudine** și aplici o **regulă de decizie** cu bandă de gardă și raport **TUR**;
- folosești un **etalon de control** și o fișă de control între calibrări;
- explici ce testează categoriile **CAT** (impulsul 1,2/50 µs) și rutina de mentenanță a aparatului.
:::

Ultimul capitol al Modulului 1 răspunde la întrebarea pe care am amânat-o de la [Sesiunea 7](/ro/sessions/embedded-hil/session-7): **cât de mult te poți baza pe cifra de pe afișaj?** Începem cu ultimele concepte amânate din Modulul 0: media, abaterea standard și distribuțiile. Cu ele construim **bugetul de incertitudine** și **regula de decizie** a unui test. Apoi încheiem partea de siguranță cu categoriile CAT în detaliu și ne ocupăm de aparat: condiții de lucru, verificări periodice și mentenanță.

> **📋 Sursa datelor**
>
> Formatul preciziei ±(a % din citire + b digiți), garanția de un an, condițiile de referință (23 °C ± 5 °C, umiditate sub 75 %), domeniul de funcționare (0–40 °C), limitele de umiditate, influența unui câmp RF de 1 V/m, altitudinea, pragurile bateriei, regulile de curățare și de înlocuire a bateriei și siguranțelor vin din **manualul UT139A/B/C**. Metodele statistice sunt cele din ghidul internațional de exprimare a incertitudinii (GUM). Valorile de impuls CAT și impedanțele sursei de test sunt cele folosite uzual pentru IEC 61010-1; nu sunt date în manualul UT139C.

**🆕 Concepte noi:** valoare adevărată și eroare · eroare sistematică și aleatorie · exactitate (trueness) și precizie · media · abaterea standard (cu n − 1) · eroarea standard a mediei s/√n · distribuția normală și regula 68–95–99,7 · distribuția uniformă și a/√3 · incertitudinea de tip A și de tip B · incertitudinea standard și extinsă, factorul de acoperire k · combinarea în cuadratură (RSS) · propagarea pentru produse și rapoarte · bugetul de incertitudine · regula de decizie, banda de gardă, raportul TUR · etalon de control și fișa de control · calibrare, verificare, trasabilitate · condițiile de referință · influența câmpurilor RF · impulsul 1,2/50 µs și impedanța sursei · arcul electric · mentenanța aparatului

> 💡 Știai că? Această sesiune este **Capitolul 1.6** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Statistica de care ai nevoie**

## Capitolul 1: Eroarea: sistematică și aleatorie {#capitolul-1}

Orice măsurătoare are o **valoare adevărată** (pe care n-o cunoaștem niciodată exact) și o **valoare citită**. Diferența e **eroarea**. Ea are două componente, cu comportamente foarte diferite:

|  | Eroare sistematică | Eroare aleatorie |
|---|---|---|
| ce face | deplasează **toate** citirile în aceeași direcție | împrăștie citirile **în jurul** unei valori |
| exemple din curs | loading ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)), burden ([Sesiunea 9](/ro/sessions/embedded-hil/session-9)), rezistența sondelor ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)), un R_ref ieșit din toleranță | brumul cules de sonde, zgomotul convertorului, contactele care „joacă” |
| dispare dacă faci media? | **nu** | **da**, parțial (secțiunea 3) |
| cum o reduci | corecție, REL, alt instrument, calibrare | mai multe citiri, mediere |

![Fig. 1 — Exactitate și precizie, ca la aruncarea la țintă: centrul e valoarea adevărată, ✕ e media aruncărilor](/images/sessions/embedded-hil/m1/fig65_tinte.png)
<span class="image-caption">**Fig. 1** — Exactitate și precizie, ca la aruncarea la țintă: centrul e valoarea adevărată, ✕ e media aruncărilor</span>

::: tip 💡 Analogia QualiAdept: aruncarea la țintă

**Exactitatea** (trueness) spune cât de aproape e **media** aruncărilor de centru: o eroare sistematică o strică. **Precizia** spune cât de **strânse** sunt aruncările între ele: o eroare aleatorie o strică. Țintașul din a doua imagine e foarte precis, dar are luneta strâmbă: oricât ar arunca, media rămâne în afara centrului. În limbaj curent, „precizie” se folosește pentru ambele, dar în metrologie sunt lucruri separate.

:::

::: danger ⚠️ Capcană

Specificația „precizie ±(0,7 % + 3)” din manual e, în terminologia corectă, **exactitatea garantată** a aparatului (accuracy): limita erorii totale, sistematică plus aleatorie. Păstrăm cuvântul din manual, dar acum știi ce înseamnă.

:::

## Capitolul 2: Media și abaterea standard {#capitolul-2}

Măsori de **n** ori aceeași mărime și obții valorile x₁, x₂, …, xₙ.

### 2.1 Media

```text
x̄ = (x₁ + x₂ + … + xₙ) / n = (1/n) · Σ xᵢ
```

Se citește „x barat”. E media din [Sesiunea 1](/ro/sessions/embedded-hil/session-1), aplicată pe valori separate în loc de o curbă: suma împărțită la număr.

### 2.2 Abaterea standard

Media nu spune cât de împrăștiate sunt valorile. Pentru asta, calculezi cât se abate fiecare valoare de la medie, ridici la pătrat (ca să nu se anuleze plusurile cu minusurile, exact ca la RMS din [Sesiunea 5](/ro/sessions/embedded-hil/session-5)), faci media pătratelor și extragi radicalul:

```text
s = √( Σ (xᵢ − x̄)² / (n − 1) )
```

Se citește „s egal radical din suma pătratelor abaterilor, supra n minus unu”. **s** e chiar **RMS-ul abaterilor față de medie**, adică exact componenta AC din [Sesiunea 5](/ro/sessions/embedded-hil/session-5) (`u.std()` din codul de acolo).

::: details 🔬 De ce n − 1 și nu n

Abaterile sunt calculate față de x̄, care e calculat **din aceleași date**: media „se apropie” singură de valori, deci abaterile ies puțin mai mici decât față de valoarea adevărată. Împărțirea la n − 1 în loc de n compensează exact această subestimare (corecția lui Bessel). În numpy: `np.std(x, ddof=1)`; în modulul statistics din Python: `statistics.stdev(x)`.

:::

![Fig. 2 — Stânga: 20 de citiri ale aceleiași tensiuni, cu media și ±s. Dreapta: distribuția normală și procentele din jurul mediei](/images/sessions/embedded-hil/m1/fig66_normala.png)
<span class="image-caption">**Fig. 2** — Stânga: 20 de citiri ale aceleiași tensiuni, cu media și ±s. Dreapta: distribuția normală și procentele din jurul mediei</span>

**Exemplul din figură:** 20 de citiri ale unei tensiuni de ~3,3 V dau x̄ = **3,2986 V** și s = **1,05 mV** (date ilustrative, cu rezoluția de 1 mV a domeniului de 6 V).

### 2.3 Distribuția normală

Când o eroare aleatorie e suma multor efecte mici și independente (zgomot termic, brum, contacte), valorile se distribuie după o curbă în formă de clopot: **distribuția normală** (gaussiană). Pentru ea, cu μ („miu”) = media adevărată și σ („sigma” mic) = abaterea standard adevărată:

| Interval | Ce fracțiune din valori cade în el |
|---|---|
| μ ± 1σ | 68,3 % |
| μ ± 2σ | 95,4 % |
| μ ± 3σ | 99,7 % |

x̄ și s sunt **estimările** lui μ și σ calculate din datele tale; cu mai multe citiri, estimările sunt mai bune.

## Capitolul 3: Eroarea standard a mediei: de ce ajută să repeți măsurarea {#capitolul-3}

Dacă faci media a n citiri, media însăși e mult mai stabilă decât o citire individuală. Cât de stabilă:

```text
s_x̄ = s / √n
```

Se citește „eroarea standard a mediei egal s supra radical din n”. Exemplu: s = 1,05 mV, n = 20 → s_x̄ = 1,05 / 4,47 ≈ **0,23 mV**.

::: info 🧠 Media reduce doar ce e aleatoriu

Cu 4 citiri, eroarea aleatorie a mediei se înjumătățește; cu 100, scade de 10 ori (√100 = 10). Dar **eroarea sistematică rămâne exact aceeași**: oricât de multe citiri faci pe un divizor de 1 MΩ, media rămâne cu 4,8 % sub valoarea adevărată ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)). La fel în testare: dacă rulezi de 100 de ori un test cu un oracol greșit, obții de 100 de ori același rezultat greșit, doar cu mai multă încredere.

:::

---

**📘 Partea B — Incertitudinea unei măsurători**

## Capitolul 4: Ce e incertitudinea {#capitolul-4}

**Incertitudinea** e un interval în jurul valorii citite în care ne așteptăm, cu o anumită probabilitate, să fie valoarea adevărată. Rezultatul complet al unei măsurători are mereu trei părți: **valoarea**, **incertitudinea** și **probabilitatea** asociată, de exemplu „3,299 V ± 0,026 V, nivel de încredere ~95 %”.

Ghidul internațional (GUM) împarte sursele de incertitudine după **cum le evaluezi**:

| Tip | Cum o evaluezi | Exemple |
|---|---|---|
| **A** | statistic, din citirile tale repetate | s / √n: împrăștierea citirilor |
| **B** | din alte informații: specificații, certificate, cunoștințe | precizia din manual, rezoluția afișajului, toleranța unui rezistor |

### 4.1 Specificația ca distribuție uniformă

Manualul spune doar că eroarea aparatului e **cuprinsă în ±a** (de exemplu ±26,1 mV la 3,3 V). Nu spune că valorile mici sunt mai probabile. Cea mai cinstită presupunere e că **orice valoare din interval e la fel de probabilă**: o **distribuție uniformă** (dreptunghiulară).

![Fig. 3 — Stânga: o specificație ±a tratată ca distribuție uniformă, cu abaterea standard a/√3. Dreapta: combinarea incertitudinilor pentru R = U / I](/images/sessions/embedded-hil/m1/fig67_uniforma_buget.png)
<span class="image-caption">**Fig. 3** — Stânga: o specificație ±a tratată ca distribuție uniformă, cu abaterea standard a/√3. Dreapta: combinarea incertitudinilor pentru R = U / I</span>

Abaterea standard a unei distribuții uniforme de lățime ±a (rezultat de calcul integral, ca în [Sesiunea 1](/ro/sessions/embedded-hil/session-1)):

```text
u = a / √3 ≈ 0,577 · a
```

Același raționament se aplică **rezoluției**: o cifră afișată rotunjește valoarea reală la jumătate de digit în sus sau în jos, deci contribuie cu (rezoluția / 2) / √3. La UT139C, termenul „+ digiți” din specificație o acoperă deja.

### 4.2 Incertitudinea standard și cea extinsă

- **Incertitudinea standard u** e o abatere standard (tip A sau tip B): echivalentul lui 1σ.
- **Incertitudinea extinsă U = k · u** e intervalul pe care îl raportezi. **k** e factorul de acoperire; **k = 2** corespunde la aproximativ **95 %** pentru o distribuție normală.

## Capitolul 5: Combinarea incertitudinilor: în cuadratură {#capitolul-5}

Când un rezultat depinde de mai multe surse **independente** de incertitudine, nu le aduni pur și simplu. Le combini **în cuadratură** (rădăcina sumei pătratelor, RSS, root sum of squares):

```text
u_c = √( u₁² + u₂² + u₃² + … )
```

::: tip 💡 Analogia QualiAdept: Pitagora (Sesiunea 5)

Două erori independente sunt ca două deplasări perpendiculare: una de 3 pași spre est, una de 4 spre nord. Distanța totală nu e 3 + 4 = 7, ci √(3² + 4²) = 5. Erorile independente se compensează parțial: e puțin probabil ca ambele să fie, în același timp, la valoarea lor maximă și în aceeași direcție. La fel s-au adunat puterile componentelor DC și AC în [Sesiunea 5](/ro/sessions/embedded-hil/session-5).

:::

### 5.1 Pentru produse și rapoarte: incertitudinile relative

Pentru un rezultat de forma R = U / I sau P = U · I, se combină **incertitudinile relative** (în procente):

```text
(u_R / R)² = (u_U / U)² + (u_I / I)²
```

**Exemplu (figura din dreapta):** afli rezistența de pe LED-ul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2) măsurând tensiunea pe ea și curentul prin ea.

```text
U = 1,300 V pe 6 V, ±(0,7 % + 3):  0,0091 + 0,003 = ±0,0121 V  →  ±0,93 %
I = 4,80 mA pe 60 mA, ±(0,8 % + 2): 0,0384 + 0,02 = ±0,0584 mA → ±1,22 %
R = 1,300 / 0,00480 = 270,8 Ω
cel mai rău caz (suma):    0,93 + 1,22 = ±2,15 %   →  ±5,8 Ω
în cuadratură (RSS):       √(0,93² + 1,22²) = ±1,53 %  →  ±4,1 Ω
```

::: danger ⚠️ Când NU poți combina în cuadratură

RSS presupune surse **independente**. Dacă două erori au aceeași cauză (de exemplu aceeași referință internă a aparatului folosită la ambele măsurări), sunt **corelate** și nu se compensează. În caz de dubiu, folosește suma (cel mai rău caz): e mai conservatoare. Invers, la măsurările **raportometrice** (ohmmetrul din [Sesiunea 10](/ro/sessions/embedded-hil/session-10), REL din [Sesiunea 11](/ro/sessions/embedded-hil/session-11)), erorile corelate se **anulează**, de aceea sunt atât de precise.

:::

## Capitolul 6: Bugetul de incertitudine {#capitolul-6}

Un **buget de incertitudine** e tabelul tuturor surselor, fiecare adusă la incertitudine standard, apoi combinate. Exemplu pentru citirea de 3,300 V pe divizorul 10 k + 15 k (R_Th = 6 kΩ, din [Sesiunea 8](/ro/sessions/embedded-hil/session-8)), cu 20 de citiri:

| Sursa | Tip | Valoarea de pornire | Distribuție | u (mV) |
|---|---|---|---|---|
| specificația aparatului | B | ±(0,7 % + 3) = ±26,1 mV | uniformă, a/√3 | 15,1 |
| repetabilitatea | A | s = 1,05 mV, n = 20 | s / √n | 0,23 |
| loading (R_Th = 6 kΩ) | — | −0,06 % = −2,0 mV | sistematică: **se corectează**, nu se adaugă | — |
| **combinat u_c** |  |  | √(15,1² + 0,23²) | **15,1** |
| **extinsă U (k = 2)** |  |  |  | **30,2** |

**Ce arată bugetul:** contribuția aparatului domină complet, iar repetabilitatea e neglijabilă. Asta e tipic pentru un multimetru de mână pe un punct „tare”.

::: info 🧠 Regula practică pentru bancul tău

Când **o singură sursă de tip B dreptunghiulară domină** (cum e aici specificația aparatului), U = 2 · a/√3 = 1,15 · a ajunge să fie **mai mare** decât limita specificației însăși, pentru că factorul k = 2 e gândit pentru o distribuție normală. Practica uzuală, și cea folosită în curs: **dacă specificația domină, folosești direct limita ei, ±a, ca interval de decizie**. Bugetul complet îl faci atunci când mai multe surse au contribuții comparabile (de exemplu cu un șunt extern și toleranța lui, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)).

:::

## Capitolul 7: Termenul în digiți: de ce contează unde ești pe domeniu {#capitolul-7}

![Fig. 4 — Incertitudinea relativă în funcție de valoarea citită, pe domeniile de 6 V și 60 V](/images/sessions/embedded-hil/m1/fig68_relativa.png)
<span class="image-caption">**Fig. 4** — Incertitudinea relativă în funcție de valoarea citită, pe domeniile de 6 V și 60 V</span>

Incertitudinea relativă e (a % · citire + b · rezoluție) / citire = a % + b · rezoluție / citire. Primul termen e fix; **al doilea crește când citirea e mică față de domeniu**. Aceeași tensiune de 3,3 V are ±0,79 % pe domeniul de 6 V și ±1,61 % pe domeniul de 60 V. De aceea autorange ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) alege cel mai mic domeniu în care încape valoarea, iar regula manualului de la ACV (5–100 % din domeniu, [Sesiunea 8](/ro/sessions/embedded-hil/session-8)) are același motiv.

## Capitolul 8: Regula de decizie: banda de gardă și TUR {#capitolul-8}

În [Sesiunea 8](/ro/sessions/embedded-hil/session-8) am introdus ideea: un test „trece” sigur doar dacă **tot intervalul** citire ± incertitudine e în toleranță. Formalizăm.

![Fig. 5 — Patru citiri față de cerința 3,300 V ± 50 mV, cu incertitudinea de ±26,1 mV: zona de acceptare sigură e toleranța micșorată cu incertitudinea](/images/sessions/embedded-hil/m1/fig69_decizie.png)
<span class="image-caption">**Fig. 5** — Patru citiri față de cerința 3,300 V ± 50 mV, cu incertitudinea de ±26,1 mV: zona de acceptare sigură e toleranța micșorată cu incertitudinea</span>

- **Limitele de acceptare** = limitele toleranței **micșorate** cu incertitudinea U. Diferența dintre ele se numește **bandă de gardă** (guard band).

```text
limita de acceptare = nominal ± (T − U)        exemplu: 3,300 ± (50 − 26,1) mV = [3,2761 ; 3,3239] V
```

- Citire în zona de acceptare → **conform**. Citire cu tot intervalul în afara toleranței → **neconform**. Între ele → **neconcludent**: nu poți decide cu instrumentul ăsta.

### 8.1 TUR: cât de bun trebuie să fie instrumentul

Raportul dintre toleranța verificată și incertitudinea instrumentului se numește **TUR** (Test Uncertainty Ratio):

```text
TUR = T / U = 50 mV / 26,1 mV ≈ 1,9 : 1
```

În metrologia industrială, o regulă practică frecvent folosită e **TUR ≥ 4 : 1**. Sub ea, banda de gardă „mănâncă” o parte mare din toleranță, iar multe citiri ies neconcludente. Aici, aproape jumătate din toleranță e pierdută. „Regula lui 10” din [Sesiunea 7](/ro/sessions/embedded-hil/session-7) (pentru rezoluție) e varianta mai strictă a aceleiași idei.

#### 🕵️ Ochiul de Tester: 🧪 Riscul de decizie, în termeni de testare

Fără bandă de gardă, o citire de 3,335 V ar fi declarată „trece”, deși valoarea adevărată poate fi 3,361 V, în afara cerinței: un **false accept** (un fals negativ, în termenii unui test care caută defecte). O bandă de gardă prea largă respinge piese bune: un **false reject** (un fals pozitiv). Alegerea benzii de gardă e un compromis între cele două riscuri, exact ca alegerea pragului unei alerte de monitorizare.

## Capitolul 9: Calibrare, verificare și etalonul de control {#capitolul-9}

- **Calibrarea** compară aparatul cu un etalon mai precis, cu **trasabilitate**: un lanț neîntrerupt de comparații până la etaloanele naționale, fiecare cu incertitudinea ei documentată. Se face într-un laborator acreditat și produce un certificat.
- **Verificarea** (pe banc) confirmă doar că aparatul e „în parametri” față de o referință cunoscută, fără certificat.

Manualul UT139C garantează precizia **un an**. Pentru bancul nostru, o calibrare acreditată nu e necesară; ce e util și ieftin e un **etalon de control**: o componentă stabilă, cu valoare cunoscută precis, pe care o măsori la începutul fiecărei sesiuni. Exemple: un rezistor de **1 kΩ ± 0,1 %** și unul de **10 kΩ ± 0,1 %** (nu sunt în inventar; costă puțin și merită adăugați).

![Fig. 6 — Fișa de control: același rezistor de referință măsurat la fiecare sesiune; deriva se vede înainte să depășească specificația](/images/sessions/embedded-hil/m1/fig70_fisa_control.png)
<span class="image-caption">**Fig. 6** — Fișa de control: același rezistor de referință măsurat la fiecare sesiune; deriva se vede înainte să depășească specificația</span>

**Fișa de control** (control chart) e graficul acestor citiri în timp, cu media și limitele ±3s calculate din primele sesiuni. Puncte care ies din ±3s sau o tendință constantă într-o direcție arată că s-a schimbat ceva (sondele, bateria, aparatul, temperatura), **mult înainte** ca eroarea să atingă limita din specificație.

## Capitolul 10: Condițiile de lucru (manual UT139C) {#capitolul-10}

| Condiție | Valoare (manual) | Ce înseamnă pe banc |
|---|---|---|
| condiții de referință pentru precizie | 23 °C ± 5 °C, umiditate < 75 % | în afara lor, precizia din tabele nu mai e garantată |
| funcționare | 0–40 °C; umiditate ≤ 75 % până la 30 °C, ≤ 50 % între 30 și 40 °C | nu lăsa aparatul lângă letcon sau la soare |
| câmp RF de 1 V/m | precizia = cea specificată **+ 5 % din domeniu**; peste 1 V/m: nespecificat | vezi caseta de mai jos |
| altitudine | 0–2 000 m | — |
| bateria (VDD intern) | sub 2,4 V: simbol de baterie descărcată; sub 2,2 V: aparatul nu mai măsoară; la ~2,6 V iluminarea slăbește | schimbi bateriile la apariția simbolului ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) |

::: danger ⚠️ Antena Wi-Fi de lângă aparat

Un ESP32 care emite are vârfuri de putere de ordinul a 20 dBm (100 mW, din [Sesiunea 4](/ro/sessions/embedded-hil/session-4) și datasheet). La câțiva centimetri de antenă, câmpul poate depăși ușor 1 V/m. Manualul spune că atunci precizia **nu mai e specificată** (iar la exact 1 V/m se adaugă 5 % din domeniu, adică 0,3 V pe domeniul de 6 V). Regula: ține aparatul și firele sondelor **departe de antena plăcii** și, când poți, măsoară cu radioul oprit. Dacă o citire se schimbă când pornește Wi-Fi-ul, întâi bănuiești interferența, apoi circuitul.

:::

---

**📘 Partea C — Categoriile CAT, în detaliu**

## Capitolul 11: Ce testează de fapt o categorie {#capitolul-11}

În [Sesiunea 7](/ro/sessions/embedded-hil/session-7) am văzut că un aparat CAT III 600 V trebuie să reziste la un impuls tranzitoriu de 6 kV. Două detalii completează imaginea: **forma impulsului** și **câtă energie poate livra sursa** lui.

![Fig. 7 — Stânga: impulsul standard 1,2/50 µs la cele trei categorii. Dreapta: curentul de vârf pe care îl poate livra sursa de test într-un scurtcircuit](/images/sessions/embedded-hil/m1/fig71_cat_impuls.png)
<span class="image-caption">**Fig. 7** — Stânga: impulsul standard 1,2/50 µs la cele trei categorii. Dreapta: curentul de vârf pe care îl poate livra sursa de test într-un scurtcircuit</span>

- **Forma 1,2/50 µs:** tensiunea urcă până la vârf în ~1,2 µs și scade la jumătate în ~50 µs. E o aproximare standard a unei supratensiuni produse de trăsnet sau de comutarea unor sarcini mari. Matematic, e diferența a două exponențiale ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)).
- **Impedanța sursei:** testul nu folosește doar o tensiune, ci și o rezistență internă a sursei (Thévenin, [Sesiunea 8](/ro/sessions/embedded-hil/session-8)). Valorile uzuale: **12 Ω** la CAT II și **2 Ω** la CAT III și IV. Curentul maxim într-un scurtcircuit e U / Z: 4 000 / 12 ≈ **333 A** la CAT II, 6 000 / 2 = **3 000 A** la CAT III.

::: info 🧠 De ce categoria contează mai mult decât tensiunea

Mai aproape de originea instalației, sursa e mai „tare” (R_Th mai mic, ca la [Sesiunea 8](/ro/sessions/embedded-hil/session-8)): poate livra mai mult curent. Un aparat CAT II 1 000 V poate fi mai puțin protejat la un tablou electric decât unul CAT III 600 V, pentru că a fost testat cu o sursă mai „moale”. Când alegi un aparat pentru rețea, citești întâi categoria, apoi tensiunea.

:::

## Capitolul 12: Arcul electric și de ce aparatul trebuie să-l suporte {#capitolul-12}

Dacă un impuls străpunge izolația dintre borne (sau ampermetrul e pus în paralel pe o sursă puternică, [Sesiunea 7](/ro/sessions/embedded-hil/session-7)), aerul ionizat poate forma un **arc electric**: un canal de plasmă care conduce, foarte fierbinte. Pe o sursă tare, arcul se poate auto-întreține, iar energia degajată poate topi componente și produce arsuri. Siguranțele H cu nisip ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)), distanțele de izolație din interior și categoria CAT există ca să **oprească** acest lanț înainte să înceapă.

::: danger ⚠️ Granița cursului, reluată

Pe bancul nostru (USB 5 V, baterii, ESP32), nimic din această parte nu se aplică direct: sursele sunt „moi” și tensiunile mici. Partea C e aici ca să știi **de ce** există regulile și de ce un aparat de banc nu trebuie folosit la rețea fără sonde și categorie potrivite. **Nu măsurăm rețeaua în acest curs.**

:::

---

**📘 Partea D — Mentenanța aparatului**

## Capitolul 13: Rutina de îngrijire (din manual) {#capitolul-13}

| Ce | Cum (manual UT139A/B/C) | De ce |
|---|---|---|
| **Curățarea** | cârpă umedă și detergent slab; fără abrazive și fără solvenți | solvenții pot ataca plasticul și marcajele de siguranță |
| **Înainte să deschizi capacul** | aparatul pe OFF, sondele scoase din borne | capacul face parte din izolație ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) |
| **Bateria** | 2 × AA 1,5 V; se schimbă la apariția simbolului; capacul se prinde cu un șurub | cu bateria slabă, precizia nu mai e garantată |
| **Siguranțele** | doar de același tip: F1 = FF 0,6 A H 600 V, Φ6 × 32 mm; F2 = F 10 A H 600 V, Φ6 × 25 mm | o siguranță diferită anulează protecția ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) |
| **Inspecția și reparațiile** | manualul recomandă personal calificat sau service autorizat | nu modifici și nu repari interiorul |

## Capitolul 14: Obiceiuri de păstrare (recomandări generale) {#capitolul-14}

- **Sondele:** verifici izolația înainte de fiecare sesiune ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)); le înlocuiești dacă au tăieturi sau dacă, în scurt, arată ≥ 0,5 Ω ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)).
- **Bateriile în depozitare lungă:** dacă nu folosești aparatul luni de zile, scoate bateriile; bateriile alcaline vechi se pot scurge și pot coroda contactele (recomandare generală, nu din manual).
- **Temperatura:** aparatul nu stă pe covorul de lipit lângă letcon și nici la soare; păstrează-l în intervalul de funcționare.
- **Jurnalul aparatului:** data schimbării bateriilor, a siguranțelor și fișa de control (secțiunea 9), într-un singur loc: checklist-ul de recepție.

## Capitolul 15: Pe banc și unghiul QA {#capitolul-15}

> **🔧 Pe banc: experimente**
>
> | Experiment | Ce faci | Ce afli |
> |---|---|---|
> | 1. Repetabilitatea | Măsori aceeași baterie AA de 20 de ori, ridicând și punând sondele de fiecare dată. Calculezi x̄ și s (cod mai jos). | s = împrăștierea dată de contacte și zgomot; s / √20 = cât de stabilă e media |
> | 2. Bugetul | Pentru media de la experimentul 1, calculezi ±(0,7 % + 3) și o compari cu s / √n. | ce sursă domină (de obicei specificația) |
> | 3. Propagarea | Măsori U și I pe LED-ul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2) (cu 2 baterii AA) și calculezi R = U/I cu incertitudinea RSS. | R ± câțiva ohmi; comparația cu valoarea măsurată direct pe Ω (cu LED-ul scos) |
> | 4. Etalonul de control | Dacă îți procuri un rezistor de 1 kΩ ± 0,1 %: îl măsori la începutul fiecărei sesiuni și notezi valoarea. | primele puncte ale fișei de control |
> | 5. Antena (după Modulul 4) | Citești o tensiune stabilă cu aparatul lângă antena ESP32, cu Wi-Fi activ și apoi oprit. | dacă citirea se schimbă, ai văzut interferența RF |
>
> Codul pentru experimentul 1 (modulul statistics e inclus în Python):
>
> ```python
> import statistics as st, math
> x = [1.571, 1.572, 1.571, 1.570, 1.572]   # citirile tale (V), adaugă toate cele 20
> m, s = st.mean(x), st.stdev(x)           # media și abaterea standard (n − 1)
> sem = s / math.sqrt(len(x))              # eroarea standard a mediei
> spec = 0.007 * m + 3 * 0.001             # ±(0,7 % + 3 digiți) pe domeniul de 6 V
> print(f"{m:.4f} V, s = {s*1e3:.2f} mV, s/√n = {sem*1e3:.2f} mV, spec = ±{spec*1e3:.1f} mV")
> ```

#### 🕵️ Ochiul de Tester

- **Un rezultat fără incertitudine nu e un rezultat.** „U = 3,30 V” nu poate fi comparat cu o cerință; „U = 3,30 V ± 0,03 V (k ≈ 2), UT139C, domeniul 6 V, 23 °C” poate. În rapoartele Lab Notes, fiecare valoare măsurată primește incertitudinea și condițiile ei, la fel cum un raport de performanță dă percentila și mediul de test.
- **Regula de decizie se scrie înainte de măsurare.** Limitele de acceptare (toleranța minus banda de gardă) și ce faci cu un rezultat neconcludent (repeți, schimbi instrumentul, escaladezi) fac parte din planul de test, nu se aleg după ce vezi cifra.
- **Flakiness vs eroare sistematică.** Un test care pică intermitent are o componentă aleatorie mare (s mare): îl stabilizezi prin mediere sau eliminând sursa de zgomot. Un test care pică mereu cu aceeași valoare are o eroare sistematică (sau un defect real): repetările nu ajută.
- **Fișa de control e monitorizare a infrastructurii de test.** Exact cum monitorizezi timpii unui pipeline CI ca să vezi când se degradează runner-ul, fișa de control a etalonului îți arată când s-a degradat instrumentul, înainte să producă rezultate greșite.
- **TUR e o cerință pentru unealta de test.** Dacă TUR e sub 4 : 1, fie relaxezi cerința (dacă e posibil), fie folosești un instrument mai bun, fie accepți explicit o rată mai mare de rezultate neconcludente. Toate trei sunt decizii documentate, nu accidente.

## Capitolul 16: Recapitulare și verificare 🎯 {#capitolul-16}

### 16.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Sistematică vs aleatorie | deplasează vs împrăștie | media reduce doar aleatoria | [Capitolul 1](#capitolul-1) |
| Exactitate vs precizie | media față de centru vs strângerea citirilor | ținta cu săgeți | [Capitolul 1](#capitolul-1) |
| Media | suma / număr | x̄ = Σ xᵢ / n | [Capitolul 2](#capitolul-2) |
| Abaterea standard | RMS-ul abaterilor față de medie | s = √(Σ(xᵢ − x̄)² / (n − 1)) | [Capitolul 2](#capitolul-2) |
| Eroarea standard | cât de stabilă e media | s / √n | [Capitolul 3](#capitolul-3) |
| Normală | clopotul | 68,3 / 95,4 / 99,7 % la 1 / 2 / 3σ | [Capitolul 2](#capitolul-2) |
| Uniformă | specificația ±a | u = a / √3 | [Capitolul 4](#capitolul-4) |
| Tip A / tip B | statistic vs din specificații | GUM | [Capitolul 4](#capitolul-4) |
| Extinsă | intervalul raportat | U = k · u; k = 2 ≈ 95 % | [Capitolul 4](#capitolul-4) |
| RSS | surse independente | u_c = √(Σ uᵢ²); relativ pentru produse și rapoarte | [Capitolul 5](#capitolul-5) |
| Banda de gardă | toleranța minus incertitudinea | acceptare: nominal ± (T − U) | [Capitolul 8](#capitolul-8) |
| TUR | toleranță / incertitudine | țintă uzuală ≥ 4 : 1 | [Capitolul 8](#capitolul-8) |
| Etalon de control | aceeași referință la fiecare sesiune | fișa de control cu ±3s | [Capitolul 9](#capitolul-9) |
| Condiții UT139C | precizie garantată 1 an | 23 °C ± 5 °C, < 75 %; RF 1 V/m: + 5 % din domeniu | [Capitolul 10](#capitolul-10) |
| CAT | impuls 1,2/50 µs + impedanța sursei | CAT II 4 kV / 12 Ω · CAT III 6 kV / 2 Ω | [Capitolul 11](#capitolul-11) |
| Mentenanță | curățare, baterii, siguranțe identice | F1 FF 0,6 A H · F2 F 10 A H | [Capitolul 1](#capitolul-1) |

### 16.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Dă un exemplu de eroare sistematică și unul de eroare aleatorie din capitolele anterioare. Care dintre ele scade dacă faci media mai multor citiri? [→ răspuns](#raspuns-1)

2\. Cinci citiri: 1,571; 1,572; 1,571; 1,570; 1,572 V. Calculează media și abaterea standard. [→ răspuns](#raspuns-2)

3\. De câte ori trebuie să crești numărul de citiri ca eroarea standard a mediei să scadă la jumătate? [→ răspuns](#raspuns-3)

4\. Specificația dă ±26,1 mV. Cât e incertitudinea standard de tip B corespunzătoare și de ce? [→ răspuns](#raspuns-4)

5\. Două surse independente au u₁ = 3 mV și u₂ = 4 mV. Cât e u_c? Și dacă ar fi complet corelate? [→ răspuns](#raspuns-5)

6\. Calculezi P = U · I, cu U ± 1 % și I ± 2 % (independente). Ce incertitudine relativă are P? [→ răspuns](#raspuns-6)

7\. De ce aceeași tensiune de 0,5 V are o incertitudine relativă mai mare pe domeniul de 6 V decât pe 600 mV? [→ răspuns](#raspuns-7)

8\. Cerința: 5,00 V ± 0,25 V. Aparatul are ±(0,7 % + 3) pe domeniul de 6 V. Calculează U la 5 V, TUR și limitele de acceptare. [→ răspuns](#raspuns-8)

9\. Pe fișa de control, ultimele 4 puncte sunt toate peste medie și cresc, dar încă sub +3s. E ceva de semnalat? [→ răspuns](#raspuns-9)

10\. Măsori 3,3 V pe domeniul de 6 V lângă antena ESP32 care emite, într-un câmp de exact 1 V/m. Cât devine incertitudinea, după manual? [→ răspuns](#raspuns-10)

11\. De ce o sursă de test CAT III are impedanța de 2 Ω, iar una CAT II de 12 Ω? [→ răspuns](#raspuns-11)

12\. Ai ars siguranța mA. Ce caracteristici trebuie să aibă cea nouă? [→ răspuns](#raspuns-12)

### 16.3 Ce urmează

Cu această sesiune se încheie Modulul 1. Tabelul de mai jos strânge tot modulul pe o pagină:

| Capitol | Ideea esențială | De ținut minte la banc |
|---|---|---|
| **[Sesiunea 7](/ro/sessions/embedded-hil/session-7)** Arhitectura | orice mărime devine o tensiune mică, apoi un număr (ADC cu dublă pantă) | 6000 count; OL = eroare; siguranțe FF 0,6 A și F 10 A; CAT III 600 V (sondele: verifică) |
| **[Sesiunea 8](/ro/sessions/embedded-hil/session-8)** Tensiunea | impedanța de intrare ~10 MΩ e un rezistor în paralel; Thévenin | R_Th ≤ 100 kΩ pentru < 1 %; ACV True RMS 45 Hz–1 kHz, CF ≤ 3; cuplajul îl afli cu o baterie |
| **[Sesiunea 9](/ro/sessions/embedded-hil/session-9)** Curentul | șuntul în serie; burden = loading inversat | începi cu 10A; burden-ul poate reseta placa; multimetrul dă media, nu vârful |
| **[Sesiunea 10](/ro/sessions/embedded-hil/session-10)** Rezistență, diode | aparatul devine sursa; joncțiunea PN | circuit nealimentat; scazi sondele; bip ≤ 10 Ω; semnătura pinilor față de placa golden |
| **[Sesiunea 11](/ro/sessions/embedded-hil/session-11)** C, Hz, butoane | exponențiala și RC; numărare de fronturi | REL sub 1 µF; Hz ±(0,1 % + 4); % fără precizie; HOLD uitat = date vechi |
| **[Sesiunea 12](/ro/sessions/embedded-hil/session-12)** Incertitudine | citirea e un interval; decizia se ia pe margini | banda de gardă; TUR ≥ 4 : 1; etalon de control; aparatul departe de antena Wi-Fi |

Cu Modulul 0 (matematica și fizica) și Modulul 1 (instrumentul de măsură) ai baza pentru tot ce urmează. **Modulul 2 — Lipirea** pornește de la ce știi deja: căldura ca I²R și ca integrală ([Sesiunea 1](/ro/sessions/embedded-hil/session-1), [Sesiunea 2](/ro/sessions/embedded-hil/session-2)), constanta de timp termică ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)), ESD-ul ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)) și continuitatea ca test de calitate a lipiturii ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)).

Urmează Modulul 2, lipirea: în [Sesiunea 13: Letconul smart FNIRSI HS-02A](/ro/sessions/embedded-hil/session-13) vezi letconul ca pe un sistem cu buclă închisă.

## Capitolul Bonus: Etalonul care avea dreptate și decizia luată în afara datelor 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Incertitudinea și regula de decizie par birocrație până când costă ceva. Mai jos sunt două decizii mari luate cu date disponibile. În primul caz, două verificări independente au arătat eroarea și au fost ignorate. În al doilea, decizia s-a luat în afara domeniului în care existau date de încredere.
:::

### B.1 Oglinda telescopului Hubble (1990)

La scurt timp după lansarea din aprilie 1990, imaginile telescopului spațial Hubble s-au dovedit neclare. Comisia de investigație NASA a stabilit că oglinda primară fusese șlefuită cu o formă greșită: o eroare a frontului de undă de 0,4 lungimi de undă (rms, la 632,8 nm), suficientă ca să strice imaginea.

Șablonul optic după care fusese verificată forma, **corectorul nul reflectiv**, avea o lentilă poziționată greșit cu **1,3 mm**. Calculele comisiei au arătat că această deplasare explică în detaliu neclaritatea observată. Producătorul nu verificase dimensiunile corectorului după asamblare.

Raportul notează că existau **indicii clare** din teste auxiliare: un corector nul inversat, folosit la aliniere, și un al doilea corector nul, folosit la măsurarea razei oglinzii, au arătat amândouă eroarea. Ambele semnale au fost considerate, la acel moment, defecte ale instrumentelor auxiliare.

**Legătura cu sesiunea:** exactitate vs precizie (Capitolul 1) și etalonul de control (Capitolul 9). O eroare sistematică a instrumentului de referință trece de orice repetare a măsurării; o prinde doar o verificare independentă.

**Lecția pentru tester:** Când etalonul de control și instrumentul principal nu se potrivesc, nu presupune că etalonul greșește. Etalonul există exact pentru acel moment: oprești, cauți cauza și abia apoi continui.

*Surse:* [NASA, „The Hubble Space Telescope Optical Systems Failure Report” (L. Allen et al., 1990)](https://ntrs.nasa.gov/citations/19910003124)

### B.2 Naveta Challenger (28 ianuarie 1986)

Naveta Challenger s-a dezintegrat la 73 de secunde după lansare; cei șapte astronauți au murit. Comisia prezidențială (Comisia Rogers) a stabilit că garnitura de etanșare (O-ring) dintr-o îmbinare a propulsorului cu combustibil solid din dreapta a cedat.

Temperatura ambiantă la lansare a fost de **36 °F (circa 2 °C)**, cu 15 °F (circa 8 °C) mai mică decât la cea mai rece lansare anterioară. În seara dinaintea lansării, inginerii firmei Thiokol au recomandat să **nu se lanseze sub 53 °F (circa 12 °C)**, pe baza eroziunii garniturilor observate la zborul din ianuarie 1985. Conducerea firmei și-a schimbat ulterior poziția, iar cei care au luat decizia finală la NASA nu știau de recomandarea inițială.

**Legătura cu sesiunea:** regula de decizie și banda de gardă (Capitolul 8). O decizie „acceptat” se poate lua doar acolo unde incertitudinea e cunoscută. În afara domeniului testat, incertitudinea nu e mică, ci necunoscută.

**Lecția pentru tester:** Regula de decizie se scrie înainte de măsurare și nu se renegociază după. Iar când condițiile ies din domeniul în care ai date, rezultatul corect al testului e „netestat” sau „nedeterminat”, nu „acceptat”.

*Surse:* [Presidential Commission on the Space Shuttle Challenger Accident, „Report”, vol. I, cap. IV (1986)](https://www.nasa.gov/history/rogersrep/v1ch4.htm); [Idem, cap. V, „The Contributing Cause of the Accident”](https://www.nasa.gov/history/rogersrep/v1ch5.htm)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Dă un exemplu de eroare sistematică și unul de eroare aleatorie din capitolele anterioare. Care dintre ele scade dacă faci media mai multor citiri?*

Sistematică: loading-ul pe un divizor de 1 MΩ ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)) sau rezistența sondelor ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Aleatorie: brumul cules de sonde. Doar cea aleatorie scade prin mediere.

### A.2 Întrebarea 2 {#raspuns-2}

*Cinci citiri: 1,571; 1,572; 1,571; 1,570; 1,572 V. Calculează media și abaterea standard.*

x̄ = 7,856 / 5 = **1,5712 V**. Abaterile: −0,2; +0,8; −0,2; −1,2; +0,8 mV; pătratele însumate = 0,04 + 0,64 + 0,04 + 1,44 + 0,64 = 2,8 mV². s = √(2,8 / 4) ≈ **0,84 mV**.

### A.3 Întrebarea 3 {#raspuns-3}

*De câte ori trebuie să crești numărul de citiri ca eroarea standard a mediei să scadă la jumătate?*

De **4 ori**, pentru că s_x̄ = s / √n, iar √4 = 2.

### A.4 Întrebarea 4 {#raspuns-4}

*Specificația dă ±26,1 mV. Cât e incertitudinea standard de tip B corespunzătoare și de ce?*

u = 26,1 / √3 ≈ **15,1 mV**: specificația dă doar limitele, deci presupunem o distribuție uniformă, cu abaterea standard a/√3.

### A.5 Întrebarea 5 {#raspuns-5}

*Două surse independente au u₁ = 3 mV și u₂ = 4 mV. Cât e u_c? Și dacă ar fi complet corelate?*

Independente: √(9 + 16) = **5 mV**. Complet corelate (aceeași cauză): se adună, **7 mV**.

### A.6 Întrebarea 6 {#raspuns-6}

*Calculezi P = U · I, cu U ± 1 % și I ± 2 % (independente). Ce incertitudine relativă are P?*

√(1² + 2²) = √5 ≈ **2,2 %** (în cel mai rău caz, 3 %).

### A.7 Întrebarea 7 {#raspuns-7}

*De ce aceeași tensiune de 0,5 V are o incertitudine relativă mai mare pe domeniul de 6 V decât pe 600 mV?*

Termenul în digiți e b × rezoluție: pe 6 V, 3 × 1 mV = 3 mV, adică 0,6 % din 0,5 V; pe 600 mV, 3 × 0,1 mV = 0,3 mV, adică 0,06 %. Termenul în % e același.

### A.8 Întrebarea 8 {#raspuns-8}

*Cerința: 5,00 V ± 0,25 V. Aparatul are ±(0,7 % + 3) pe domeniul de 6 V. Calculează U la 5 V, TUR și limitele de acceptare.*

U = 0,035 + 0,003 = **±0,038 V**. TUR = 0,25 / 0,038 ≈ **6,6 : 1** (peste 4 : 1). Limite de acceptare: 5,00 ± (0,25 − 0,038) = **[4,788 ; 5,212] V**.

### A.9 Întrebarea 9 {#raspuns-9}

*Pe fișa de control, ultimele 4 puncte sunt toate peste medie și cresc, dar încă sub +3s. E ceva de semnalat?*

**Da**: o tendință constantă într-o direcție e un semn de derivă, chiar înainte de depășirea limitei ±3s. Verifici sondele, bateria, temperatura și repeți cu etalonul.

### A.10 Întrebarea 10 {#raspuns-10}

*Măsori 3,3 V pe domeniul de 6 V lângă antena ESP32 care emite, într-un câmp de exact 1 V/m. Cât devine incertitudinea, după manual?*

Specificația + 5 % din domeniu: 26,1 mV + 0,05 × 6 V = 26,1 + 300 ≈ **±326 mV**, adică de peste 12 ori mai mare. Peste 1 V/m nu mai e specificată deloc.

### A.11 Întrebarea 11 {#raspuns-11}

*De ce o sursă de test CAT III are impedanța de 2 Ω, iar una CAT II de 12 Ω?*

Mai aproape de originea instalației, rețeaua e o sursă mai „tare” (R_Th mai mic), care poate livra curenți mult mai mari în caz de defect: 6 kV / 2 Ω = 3 000 A față de 4 kV / 12 Ω ≈ 333 A.

### A.12 Întrebarea 12 {#raspuns-12}

*Ai ars siguranța mA. Ce caracteristici trebuie să aibă cea nouă?*

Exact ca originalul: **FF** (foarte rapidă), **0,6 A**, **H** (capacitate mare de rupere), **600 V**, **Φ6 × 32 mm**. Aparatul oprit și sondele scoase înainte să deschizi capacul.

---

- ⬅️ [Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX](/ro/sessions/embedded-hil/session-11)
- ➡️ **Sesiunea următoare:** [Sesiunea 13: Letconul smart FNIRSI HS-02A](/ro/sessions/embedded-hil/session-13)
