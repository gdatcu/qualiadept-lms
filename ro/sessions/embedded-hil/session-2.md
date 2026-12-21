---
title: "Sesiunea 2: Ce se mișcă de fapt printr-un fir"
description: "Sesiunea 2 din Laboratorul Embedded & HIL (Sarcină, curent, tensiune, rezistență și putere): vei învăța să explici curentul, tensiunea și rezistența cu…"
---

# Sesiunea 2: Ce se mișcă de fapt printr-un fir

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-2-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 0 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici curentul, tensiunea și rezistența cu analogia instalației de apă și știi **unde se strică analogia**;
- calculezi curentul din sarcină și timp (**I = ΔQ/Δt**) și tensiunea din energie (**U = W/Q**);
- calculezi rezistența unui fir din material și geometrie (**R = ρ·L/A**);
- aplici **legea lui Ohm** în toate cele trei forme și verifici unitățile;
- calculezi **puterea** disipată (**P = U·I = I²·R = U²/R**) și alegi un rezistor potrivit;
- rezolvi complet exemplul **LED + rezistor** pe un GPIO al ESP32-S3.
:::

Sarcină, curent, tensiune, rezistență, putere. Fiecare formulă e explicată în aceeași ordine: **cum se citește → ce înseamnă fiecare simbol → ce spune în cuvinte → verificarea unităților → exemplu cu numere**.

> 💡 Știai că? Această sesiune este **Capitolul 0.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Analogia: instalația de apă {#capitolul-1}

| Electric | Apă | Unitate |
|---|---|---|
| Sarcină (Q) | cantitatea de apă | coulomb (C) |
| Curent (I) | debitul: câtă apă trece pe secundă | amper (A) |
| Tensiune (U) | diferența de presiune între două puncte | volt (V) |
| Rezistență (R) | cât de îngustă e țeava | ohm (Ω) |
| Sursă (baterie, USB) | pompa | — |

Presiunea (tensiunea) împinge, țeava îngustă (rezistența) se opune, iar debitul (curentul) e rezultatul celor două.

::: danger ⚠️ Unde se strică analogia

- O țeavă poate fi goală, un fir nu. Firul e **mereu plin** de electroni liberi; sursa doar îi pune în mișcare pe toți deodată.
- Apa curge și fără „țeavă de întoarcere” (iese prin robinet). Curentul are nevoie de un **circuit închis**: tot ce pleacă din sursă trebuie să se întoarcă la ea. De aici vine tot ce vei învăța despre GND.

:::

## Capitolul 2: Sarcina electrică și electronul {#capitolul-2}

Un electron are sarcina **e = 1,602 × 10⁻¹⁹ C**, adică 0,0000000000000000001602 C, un număr extrem de mic. De asta nu numărăm electroni, ci lucrăm cu coulombi.

**Câți electroni are un coulomb?** Împarți 1 C la sarcina unui electron:

```text
1 / (1,602 × 10⁻¹⁹) = (1 / 1,602) × 10¹⁹ = 0,624 × 10¹⁹ = 6,24 × 10¹⁸
```

- Regula folosită: **1 / 10⁻¹⁹ = 10¹⁹** (împărțirea la o putere negativă o face pozitivă).
- 0,624 × 10¹⁹ = 6,24 × 10¹⁸: am mutat virgula o poziție la dreapta și am scăzut puterea cu 1.

Deci **1 C ≈ 6,24 × 10¹⁸ electroni**, aproximativ 6 miliarde de miliarde.

## Capitolul 3: Curentul: I = ΔQ / Δt {#capitolul-3}

```text
I = ΔQ / Δt
```

**Se citește:** „I este egal cu delta Q supra delta t.”

- **I** = **curentul** (intensitatea curentului). Litera vine de la francezul intensité, termenul folosit de Ampère.
- **Q** = **sarcina electrică**, adică „cantitatea de electricitate”, măsurată în **coulombi (C)**.
- **ΔQ** = **câtă sarcină a trecut** printr-o secțiune a firului într-un anumit interval: nu sarcina totală din fir, ci doar cea care **a trecut prin punctul ales**.
- **t** = timpul, în **secunde (s)**. **Δt** = **durata intervalului**: dacă am început la t = 10 s și am terminat la t = 12 s, atunci Δt = 12 − 10 = **2 s**.
- **Linia de fracție** = împărțire.

::: info 🧠 În cuvinte

Curentul arată **câtă sarcină trece printr-un punct al firului în fiecare secundă**. Pe graficul Q(t), curentul este **panta** (vezi [Sesiunea 1](/ro/sessions/embedded-hil/session-1)).

:::

::: tip 💡 Analogia QualiAdept: apometrul

La 10:00 apometrul arată 500 litri, un minut mai târziu 512 litri.

- ΔV = 512 − 500 = **12 litri** (cât a trecut); Δt = **60 s** (cât a durat)
- debitul = 12 / 60 = **0,2 litri pe secundă**

La curent e exact același calcul: în loc de litri numeri coulombi, iar în loc de apometru ai un „contor de sarcină” pus pe fir. Asta face, de fapt, ampermetrul din UT139C.

:::

**Exemplu cu numere.** Prin firul LED-ului trec **0,01 C** în **2 secunde**:

```text
I = ΔQ / Δt = 0,01 C / 2 s = 0,005 C/s = 0,005 A = 5 mA
```

mA = miliamper = a mia parte dintr-un amper. În electroni: 0,01 × 6,24 × 10¹⁸ = **6,24 × 10¹⁶ electroni în 2 secunde**, adică vreo 62 de milioane de miliarde.

### 1 A = 1 C/s: o definiție de unitate

**Se citește:** „un amper este egal cu un coulomb pe secundă.” Nu e o formulă nouă: înlocuiești fiecare mărime cu unitatea ei.

```text
[I] = [Q] / [t]  →  unitatea curentului = coulomb / secundă = C/s
```

„C/s” e lung de spus, așa că unitatea a primit un nume scurt: **amperul**. La fel, „1/s” se numește **hertz**, iar „J/s” se numește **watt**.

::: tip 💡 Analogia QualiAdept: viteza mașinii

Viteza = distanță / timp, deci unitatea e km/h. Dacă „km/h” ar avea un nume propriu, n-ar schimba nimic: tot kilometri pe oră ar fi. **1 A** înseamnă că un coulomb (≈ 6,24 miliarde de miliarde de electroni) trece în fiecare secundă prin punctul ales.

:::

### Legătura cu ceva cunoscut: mAh pe baterii

Rearanjată, formula devine **ΔQ = I · Δt** (sarcina = curent ori timp). O baterie de **2000 mAh** poate da 2000 mA timp de o oră:

```text
2 A × 3600 s = 7200 C
```

Așadar „mAh” e tot o unitate de **sarcină**, doar că e mai practică decât coulombul.

::: details 🔬 Pentru curioși

ΔQ / Δt dă curentul **mediu** pe interval. Dacă intervalul devine din ce în ce mai mic, obții curentul **din acel moment**: I = dQ/dt, adică **derivata** din [Sesiunea 1](/ro/sessions/embedded-hil/session-1).

Detaliu de rigoare: în Sistemul Internațional, amperul e unitatea de bază, iar coulombul e definit pornind de la el: 1 C = 1 A · 1 s. Algebric e aceeași relație citită invers.

:::

### Paradoxul vitezei

La 1 A printr-un fir de cupru de 1 mm², electronii înaintează cu doar **~0,07 mm/s** (viteza de drift), mai încet decât un melc. Cu toate astea, LED-ul se aprinde instantaneu.

::: tip 💡 Analogia QualiAdept: tubul cu bile

Un tub plin cu bile. Împingi o bilă la un capăt și **imediat** iese una la celălalt, deși fiecare bilă s-a deplasat doar un milimetru. Ce călătorește repede e „împingerea”, adică **câmpul electric** (definit în [Sesiunea 1](/ro/sessions/embedded-hil/session-1)), care se propagă cu o fracțiune importantă din viteza luminii.

:::

**Sensul curentului.** Prin convenție, curentul circulă de la **+ la −**, iar electronii se mișcă invers. Convenția e mai veche decât descoperirea electronului (Franklin a ales sensul la întâmplare). Contează doar să fii consecvent.

## Capitolul 4: Tensiunea: U = W / Q {#capitolul-4}

```text
U = W / Q          1 V = 1 J/C
```

**Se citește:** „U este egal cu W supra Q.”

- **U** = **tensiunea**, în **volți (V)**
- **W** = **energia** (de la work, lucru mecanic), în **jouli (J)**. Ca ordin de mărime, 1 J e energia necesară ca să ridici un măr de 100 g la un metru înălțime.
- **Q** = sarcina, în coulombi

**În cuvinte:** tensiunea arată **câtă energie primește (sau cedează) fiecare coulomb** când trece între două puncte. Combinația J / C a primit numele de **volt**.

::: tip 💡 Analogia QualiAdept: căderea apei

Cu cât apa cade de mai sus, cu atât fiecare litru duce mai multă energie la turbină. Tensiunea e „înălțimea” pentru electricitate: **energia pe fiecare coulomb**.

:::

**Exemplu:** de la portul USB (5 V), fiecare coulomb care trece prin circuit cedează **5 J**. De la pinul GPIO (3,3 V), cedează **3,3 J**.

::: info 🧠 Perspectivă

Tensiunea există **doar între două puncte**, la fel ca altitudinea, care are nevoie de un nivel de referință („nivelul mării”). Când spui „pinul are 3,3 V”, de fapt spui „3,3 V **față de GND**”. Tot ce urmează despre măsurare pornește de la ideea asta (detalii în [Sesiunea 3](/ro/sessions/embedded-hil/session-3)).

:::

## Capitolul 5: Rezistența: R = ρ · L / A {#capitolul-5}

Electronii care se mișcă se ciocnesc de atomii rețelei cristaline și cedează energie sub formă de **căldură**. Cât de mult se opune un fir depinde de material și de geometrie:

```text
R = ρ · L / A
```

**Se citește:** „R este egal cu ro ori L supra A.”

- **R** = rezistența, în **ohmi (Ω**, litera grecească omega)
- **ρ** = rezistivitatea materialului, în **Ω·m** („ohm ori metru”): cât de „rău conducător” e materialul în sine. Cuprul are ρ ≈ 1,68 × 10⁻⁸ Ω·m.
- **L** = lungimea firului, în metri; **A** = aria secțiunii firului (cât de „gros” e), în **m²**

**În cuvinte:** firul **mai lung** are rezistență mai mare (L e la numărător); firul **mai gros** are rezistență mai mică (A e la numitor).

::: tip 💡 Analogia QualiAdept: coridorul cu stâlpi

Un coridor lung și îngust, plin de stâlpi (atomii). Cu cât e mai lung, cu atât te lovești de mai mulți stâlpi. Cu cât e mai lat, cu atât pot merge mai mulți oameni în paralel.

:::

**Verificarea unităților** (unitățile se simplifică exact ca numerele):

```text
Ω·m × m / m²  =  Ω · m² / m²  =  Ω  ✔
```

### Exemplu: firul DuPont, pas cu pas

- ρ(cupru) = 1,68 × 10⁻⁸ Ω·m; L = 20 cm = **0,2 m**
- A = 0,08 mm². Conversie: 1 mm = 10⁻³ m, deci 1 mm² = 10⁻³ × 10⁻³ = **10⁻⁶ m²**, iar A = **0,08 × 10⁻⁶ m²**
- numărătorul: 1,68 × 0,2 = 0,336, deci 0,336 × 10⁻⁸
- împărțirea numerelor: 0,336 / 0,08 = 4,2
- împărțirea puterilor: 10⁻⁸ / 10⁻⁶ = 10⁻⁸⁺⁶ = 10⁻² (la împărțire **scazi exponenții**)
- **R = 4,2 × 10⁻² = 0,042 Ω**

::: danger ⚠️ Capcană

mm² nu înseamnă 10⁻³ m², ci **10⁻⁶ m²**: ridici la pătrat și prefixul. E cea mai frecventă greșeală de conversie.

Când ai probleme cu un DuPont, vinovatul e aproape mereu **contactul** (mufa slăbită), nu firul: 0,04 Ω e neglijabil față de rezistorii din circuit.

:::

## Capitolul 6: Legea lui Ohm: U = I · R {#capitolul-6}

```text
U = I · R
```

**Se citește:** „U este egal cu I ori R.” **În cuvinte:** tensiunea pe o rezistență e egală cu curentul care trece prin ea, înmulțit cu valoarea rezistenței. Dacă „împingi” mai tare, curge mai mult curent; dacă „țeava” e mai îngustă, curge mai puțin.

### Cum „scoți” o mărime din formulă

::: tip 💡 Analogia QualiAdept: cântarul cu două talere

O ecuație e un cântar în echilibru. **Ce faci pe o parte, trebuie să faci și pe cealaltă**, altfel se dezechilibrează.

:::

Vrei să afli **I**:

```text
U = I · R           ← I este înmulțit cu R
U / R = I · R / R   ← împart AMBELE părți la R
U / R = I           ← R/R = 1, deci R „dispare” din dreapta
```

La fel obții **R = U / I** (împarți ambele părți la I).

**Truc de memorare, triunghiul:** U sus, I și R jos. Acoperi cu degetul ce cauți și citești ce rămâne: dacă acoperi I, rămâne U/R.

**Unitățile:** V / Ω = A. Dacă la un calcul de curent nu-ți ies amperi, ai greșit ceva.

## Capitolul 7: Puterea: P = U · I = I² · R = U² / R {#capitolul-7}

```text
P = U · I = I² · R = U² / R          [W = J/s]
```

**Se citește:** „P este egal cu U ori I, egal cu I pătrat ori R, egal cu U pătrat supra R.” **P** = **puterea**: **câtă energie se transformă pe secundă**, în **wați (W)**.

### De ce P = U · I? Din unități se vede imediat

```text
U · I  =  (J / C) · (C / s)  =  J / s  =  W  ✔
```

Coulombii se simplifică. **În cuvinte:** fiecare coulomb duce U jouli, iar în fiecare secundă trec I coulombi. Deci în fiecare secundă se descarcă U × I jouli.

### Celelalte două forme, prin înlocuire

```text
P = U · I = (I · R) · I = I² · R        ← pui I · R în locul lui U
P = U · I = U · (U / R) = U² / R        ← pui U / R în locul lui I
```

**Pe care o folosești?** Pe cea care conține **mărimile pe care le cunoști deja**. Dacă știi tensiunea și rezistența, alegi U²/R și nu mai calculezi curentul.

::: info 🧠 Perspectivă

Dacă dublezi curentul, căldura nu se dublează, ci **se împătrește** (2² = 4). De asta firele subțiri se încing atât de repede la curenți mari. Rezistorii obișnuiți din set suportă de regulă **0,25 W**.

:::

## Capitolul 8: Exemplul complet: un LED pe un GPIO al ESP32-S3 {#capitolul-8}

Datele problemei: GPIO-ul dă **3,3 V**, un LED roșu „consumă” din tensiune aproximativ **2,0 V** (tensiunea lui directă, Vf), iar tu vrei un curent de aproximativ **5 mA**.

| Pas | Calcul | Ce ai folosit |
|---|---|---|
| Tensiunea rămasă pe rezistor | 3,3 V − 2,0 V = 1,3 V | tensiunea se „împarte” între LED și rezistor (KVL, în [Sesiunea 3](/ro/sessions/embedded-hil/session-3)) |
| Rezistorul necesar | R = U / I = 1,3 / 0,005 = 260 Ω → standard **270 Ω** | Ohm, rearanjat pentru R |
| Curentul real cu 270 Ω | I = 1,3 / 270 ≈ 0,0048 A = **4,8 mA** | Ohm, rearanjat pentru I |
| Căldura pe rezistor | P = 1,3 × 0,0048 ≈ **6,3 mW** (de ~40 de ori sub 0,25 W) | puterea |
| Sarcina trecută într-un minut | ΔQ = 0,0048 × 60 ≈ **0,29 C** | formula curentului, rearanjată |

> **🔧 Pe banc**
>
> - **Voltmetrul se pune în paralel**: măsoară diferența dintre două puncte, deci îl atingi de cele două puncte.
> - **Ampermetrul se pune în serie**: măsoară ce trece prin fir, deci trebuie să „tai” circuitul și să-l treci prin aparat.
>
> Regula rezultă direct din definiții: tensiunea e **între** două puncte, curentul e **prin** fir. Dacă pui ampermetrul în paralel pe o sursă, faci un scurtcircuit printr-o rezistență de câțiva miliohmi: capcana clasică din UT139C Cap. 3.

#### 🕵️ Ochiul de Tester: calculul devine oracolul testului

Rezultatul așteptat pentru LED: **4,8 mA**. Dar cât de departe de valoarea asta are voie să fie măsurătoarea?

- Rezistorul are o toleranță de ±5%, deci poate avea între 256 și 284 Ω.
- Vf-ul LED-ului variază de la exemplar la exemplar, de obicei între ~1,8 și 2,2 V.

Cazurile extreme: (3,3 − 2,2) / 284 ≈ **3,9 mA** și (3,3 − 1,8) / 256 ≈ **5,9 mA**.

**Criteriul de acceptare** devine „I ∈ [3,9 ; 5,9] mA”, nu „I = 4,8 mA”. Un test fără toleranță calculată e un test care pică aleatoriu, la fel ca un test UI cu un wait fix.

## Capitolul 9: Recapitulare și verificare 🎯 {#capitolul-9}

### 9.1 Recapitulare

| Mărime | Formula | Se citește | Unitate | Unde |
|---|---|---|---|---|
| Curent | I = ΔQ / Δt | I egal delta Q supra delta t | A = C/s | [Capitolul 3](#capitolul-3) |
| Tensiune | U = W / Q | U egal W supra Q | V = J/C | [Capitolul 4](#capitolul-4) |
| Rezistență (fir) | R = ρ · L / A | R egal ro ori L supra A | Ω | [Capitolul 5](#capitolul-5) |
| Legea lui Ohm | U = I · R | U egal I ori R | V = A · Ω | [Capitolul 6](#capitolul-6) |
| Putere | P = U · I = I²R = U²/R | P egal U ori I | W = J/s | [Capitolul 7](#capitolul-7) |

### 9.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Citește cu voce tare: I = ΔQ / Δt. Ce înseamnă Δt? [→ răspuns](#raspuns-1)

2\. Prin fir trec 3 C în 6 s. Ce curent ai, în A și în mA? [→ răspuns](#raspuns-2)

3\. Cât face 10⁻⁸ / 10⁻⁶? [→ răspuns](#raspuns-3)

4\. Un rezistor de 1 kΩ are 5 V la capete. Ce curent trece prin el și ce putere disipă? [→ răspuns](#raspuns-4)

5\. Pui un rezistor de 100 Ω direct pe 3,3 V. Supraviețuiește un rezistor de 0,25 W? [→ răspuns](#raspuns-5)

6\. Din P = U²/R, scoate-l pe R. [→ răspuns](#raspuns-6)

7\. De ce coulombii „dispar” când înmulțești volți cu amperi? [→ răspuns](#raspuns-7)

8\. De ce se aprinde LED-ul instantaneu, deși electronii se mișcă cu ~0,07 mm/s? [→ răspuns](#raspuns-8)

9\. Colegul tău spune: „Pinul ăsta are 3,3 V.” Ce întrebare îi pui? [→ răspuns](#raspuns-9)

### 9.3 Ce urmează

În [Sesiunea 3: Scheme, Kirchhoff și divizorul de tensiune](/ro/sessions/embedded-hil/session-3) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când rezistența ajunge aproape de zero 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Legea lui Ohm spune că, la aceeași tensiune, un drum cu rezistență foarte mică lasă să treacă un curent foarte mare, iar puterea P = I²·R se transformă în căldură. Într-o baterie, un scurtcircuit intern înseamnă exact asta, într-un spațiu închis. Cele două cazuri de mai jos au fost investigate oficial și au schimbat felul în care se testează bateriile.
:::

### B.1 Samsung Galaxy Note 7 (2016)

Telefonul a fost retras de pe piață de două ori, după ce bateriile au luat foc. Investigația publicată în ianuarie 2017, cu laboratoare independente, a găsit **două defecte diferite**, la doi furnizori diferiți.

La bateria A, colțul carcasei era prea strâns: electrodul negativ se îndoia și ajungea în contact cu cel pozitiv, deci **scurtcircuit intern**. La bateria B, punctele de sudură erau prea înalte și aspre, perforau stratul izolator și, la unele bucăți, lipsea banda de izolație. Rezultatul era același: un drum de rezistență foarte mică între electrozi.

**Legătura cu sesiunea:** la R aproape de zero, curentul crește foarte mult, iar căldura P = I²·R se concentrează într-un punct. Un defect mecanic de câteva zecimi de milimetru devine o problemă electrică și termică.

**Lecția pentru tester:** Toleranțele mecanice sunt și cerințe electrice. Testele la limita toleranțelor (cele mai mici dimensiuni, cele mai înalte suduri) prind defecte pe care mostrele „bune” nu le arată niciodată.

*Surse:* [Ars Technica, „Official Galaxy Note 7 investigation blames small battery cases, poor welding” (23 ianuarie 2017)](https://arstechnica.com/gadgets/2017/01/galaxy-note-7-investigation-blames-small-battery-cases-poor-welding/); [Exponent, prezentarea pentru Samsung, „Galaxy Note7 Battery Investigation” (ianuarie 2017)](https://img.kr.news.samsung.com/kr/wp-content/uploads/2017/01/EXPONENT-Galaxy-Note7-Press-Conference_Jan232017.pdf)

### B.2 Bateria unui Boeing 787 la Boston (7 ianuarie 2013)

La un Boeing 787 al Japan Airlines, parcat la poartă pe aeroportul din Boston, personalul de curățenie a observat fum în cabină. Bateria litiu-ion a unității auxiliare de putere (APU) luase foc.

NTSB a stabilit drept **cauză probabilă** un **scurtcircuit intern** într-o celulă, care a dus la ambalare termică (thermal runaway). Căldura s-a propagat la celulele vecine. Raportul arată că proiectarea nu a inclus cerințe care să limiteze efectele unui astfel de scurtcircuit, iar certificarea nu a observat lipsa lor.

**Legătura cu sesiunea:** puterea disipată într-o celulă scurtcircuitată încălzește celula, iar căldura ajunge în vecine. Problema nu e doar defectul, ci **propagarea** lui.

**Lecția pentru tester:** Pe lângă „funcționează piesa?”, testul trebuie să răspundă și la „ce se întâmplă cu restul sistemului când o piesă cedează?”. Injectarea de defecte (fault injection), pe care o faci în Modulul 8, pornește de la această întrebare.

*Surse:* [NTSB, „Auxiliary Power Unit Battery Fire, Japan Airlines Boeing 787-8, Boston” (AIR-14/01, 2014)](https://www.ntsb.gov/investigations/Pages/DCA13IA037.aspx)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Citește cu voce tare: I = ΔQ / Δt. Ce înseamnă Δt?*

„I egal delta Q supra delta t.” Δt e durata intervalului: momentul final minus momentul inițial.

### A.2 Întrebarea 2 {#raspuns-2}

*Prin fir trec 3 C în 6 s. Ce curent ai, în A și în mA?*

I = 3 / 6 = 0,5 C/s = **0,5 A = 500 mA**.

### A.3 Întrebarea 3 {#raspuns-3}

*Cât face 10⁻⁸ / 10⁻⁶?*

La împărțire scazi exponenții: −8 − (−6) = −2, deci **10⁻²** = 0,01.

### A.4 Întrebarea 4 {#raspuns-4}

*Un rezistor de 1 kΩ are 5 V la capete. Ce curent trece prin el și ce putere disipă?*

I = 5 / 1000 = **5 mA**. P = U·I = 5 × 0,005 = **25 mW**. E sigur pentru un rezistor de 0,25 W.

### A.5 Întrebarea 5 {#raspuns-5}

*Pui un rezistor de 100 Ω direct pe 3,3 V. Supraviețuiește un rezistor de 0,25 W?*

P = U²/R = 3,3² / 100 = 10,89 / 100 ≈ **0,109 W**. Da, la aproximativ 44% din limită. Se încălzește ușor la atingere.

### A.6 Întrebarea 6 {#raspuns-6}

*Din P = U²/R, scoate-l pe R.*

Înmulțești ambele părți cu R: P · R = U². Apoi împarți ambele părți la P: **R = U² / P**.

### A.7 Întrebarea 7 {#raspuns-7}

*De ce coulombii „dispar” când înmulțești volți cu amperi?*

Pentru că V = J/C și A = C/s. Coulombul apare o dată la numitor și o dată la numărător, deci se simplifică și rămâne J/s = W.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce se aprinde LED-ul instantaneu, deși electronii se mișcă cu ~0,07 mm/s?*

Firul e deja plin de electroni. Ce se propagă repede e câmpul electric (împingerea), nu electronii: analogia tubului cu bile.

### A.9 Întrebarea 9 {#raspuns-9}

*Colegul tău spune: „Pinul ăsta are 3,3 V.” Ce întrebare îi pui?*

„Față de ce punct?” Tensiunea există doar între două puncte. Aproape întotdeauna răspunsul e GND, dar la plăcile cu mai multe domenii de alimentare întrebarea chiar contează.

---

- ⬅️ [Sesiunea 1: Trusa de matematică](/ro/sessions/embedded-hil/session-1)
- ➡️ **Sesiunea următoare:** [Sesiunea 3: Scheme, Kirchhoff și divizorul de tensiune](/ro/sessions/embedded-hil/session-3)
