---
title: "Capitolul 0.1: Ce se mișcă de fapt printr-un fir"
description: "Sarcină, curent, tensiune, rezistență, putere. Fiecare formulă e explicată în aceeași ordine: cum se citește → ce înseamnă fiecare simbol → ce spune în…"
---

# **Capitolul 0.1: Ce se mișcă de fapt printr-un fir**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 0 complet (Word, 3 MB)</a>
</div>

*Laboratorul Embedded & HIL · Modulul 0: Fundamente · ediție beta, în validare pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta))*

Sarcină, curent, tensiune, rezistență, putere. Fiecare formulă e explicată în aceeași ordine: **cum se citește → ce înseamnă fiecare simbol → ce spune în cuvinte → verificarea unităților → exemplu cu numere**.

## 1. Analogia: instalația de apă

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

## 2. Sarcina electrică și electronul

Un electron are sarcina **e = 1,602 × 10⁻¹⁹ C**, adică 0,0000000000000000001602 C, un număr extrem de mic. De asta nu numărăm electroni, ci lucrăm cu coulombi.

**Câți electroni are un coulomb?** Împarți 1 C la sarcina unui electron:

```text
1 / (1,602 × 10⁻¹⁹) = (1 / 1,602) × 10¹⁹ = 0,624 × 10¹⁹ = 6,24 × 10¹⁸
```

- Regula folosită: **1 / 10⁻¹⁹ = 10¹⁹** (împărțirea la o putere negativă o face pozitivă).
- 0,624 × 10¹⁹ = 6,24 × 10¹⁸: am mutat virgula o poziție la dreapta și am scăzut puterea cu 1.

Deci **1 C ≈ 6,24 × 10¹⁸ electroni**, aproximativ 6 miliarde de miliarde.

## 3. Curentul: I = ΔQ / Δt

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

Curentul arată **câtă sarcină trece printr-un punct al firului în fiecare secundă**. Pe graficul Q(t), curentul este **panta** (vezi 0.0).

:::

::: tip 💡 Analogia: apometrul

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

::: tip 💡 Analogia: viteza mașinii

Viteza = distanță / timp, deci unitatea e km/h. Dacă „km/h” ar avea un nume propriu, n-ar schimba nimic: tot kilometri pe oră ar fi. **1 A** înseamnă că un coulomb (≈ 6,24 miliarde de miliarde de electroni) trece în fiecare secundă prin punctul ales.

:::

### Legătura cu ceva cunoscut: mAh pe baterii

Rearanjată, formula devine **ΔQ = I · Δt** (sarcina = curent ori timp). O baterie de **2000 mAh** poate da 2000 mA timp de o oră:

```text
2 A × 3600 s = 7200 C
```

Așadar „mAh” e tot o unitate de **sarcină**, doar că e mai practică decât coulombul.

::: details 🔬 Pentru curioși

ΔQ / Δt dă curentul **mediu** pe interval. Dacă intervalul devine din ce în ce mai mic, obții curentul **din acel moment**: I = dQ/dt, adică **derivata** din 0.0.

Detaliu de rigoare: în Sistemul Internațional, amperul e unitatea de bază, iar coulombul e definit pornind de la el: 1 C = 1 A · 1 s. Algebric e aceeași relație citită invers.

:::

### Paradoxul vitezei

La 1 A printr-un fir de cupru de 1 mm², electronii înaintează cu doar **~0,07 mm/s** (viteza de drift), mai încet decât un melc. Cu toate astea, LED-ul se aprinde instantaneu.

::: tip 💡 Analogia: tubul cu bile

Un tub plin cu bile. Împingi o bilă la un capăt și **imediat** iese una la celălalt, deși fiecare bilă s-a deplasat doar un milimetru. Ce călătorește repede e „împingerea”, adică **câmpul electric** (definit în 0.0), care se propagă cu o fracțiune importantă din viteza luminii.

:::

**Sensul curentului.** Prin convenție, curentul circulă de la **+ la −**, iar electronii se mișcă invers. Convenția e mai veche decât descoperirea electronului (Franklin a ales sensul la întâmplare). Contează doar să fii consecvent.

## 4. Tensiunea: U = W / Q

```text
U = W / Q          1 V = 1 J/C
```

**Se citește:** „U este egal cu W supra Q.”

- **U** = **tensiunea**, în **volți (V)**
- **W** = **energia** (de la work, lucru mecanic), în **jouli (J)**. Ca ordin de mărime, 1 J e energia necesară ca să ridici un măr de 100 g la un metru înălțime.
- **Q** = sarcina, în coulombi

**În cuvinte:** tensiunea arată **câtă energie primește (sau cedează) fiecare coulomb** când trece între două puncte. Combinația J / C a primit numele de **volt**.

::: tip 💡 Analogia: căderea apei

Cu cât apa cade de mai sus, cu atât fiecare litru duce mai multă energie la turbină. Tensiunea e „înălțimea” pentru electricitate: **energia pe fiecare coulomb**.

:::

**Exemplu:** de la portul USB (5 V), fiecare coulomb care trece prin circuit cedează **5 J**. De la pinul GPIO (3,3 V), cedează **3,3 J**.

::: info 🧠 Perspectivă

Tensiunea există **doar între două puncte**, la fel ca altitudinea, care are nevoie de un nivel de referință („nivelul mării”). Când spui „pinul are 3,3 V”, de fapt spui „3,3 V **față de GND**”. Tot ce urmează despre măsurare pornește de la ideea asta (detalii în 0.2).

:::

## 5. Rezistența: R = ρ · L / A

Electronii care se mișcă se ciocnesc de atomii rețelei cristaline și cedează energie sub formă de **căldură**. Cât de mult se opune un fir depinde de material și de geometrie:

```text
R = ρ · L / A
```

**Se citește:** „R este egal cu ro ori L supra A.”

- **R** = rezistența, în **ohmi (Ω**, litera grecească omega)
- **ρ** = rezistivitatea materialului, în **Ω·m** („ohm ori metru”): cât de „rău conducător” e materialul în sine. Cuprul are ρ ≈ 1,68 × 10⁻⁸ Ω·m.
- **L** = lungimea firului, în metri; **A** = aria secțiunii firului (cât de „gros” e), în **m²**

**În cuvinte:** firul **mai lung** are rezistență mai mare (L e la numărător); firul **mai gros** are rezistență mai mică (A e la numitor).

::: tip 💡 Analogia: coridorul cu stâlpi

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

## 6. Legea lui Ohm: U = I · R

```text
U = I · R
```

**Se citește:** „U este egal cu I ori R.” **În cuvinte:** tensiunea pe o rezistență e egală cu curentul care trece prin ea, înmulțit cu valoarea rezistenței. Dacă „împingi” mai tare, curge mai mult curent; dacă „țeava” e mai îngustă, curge mai puțin.

### Cum „scoți” o mărime din formulă

::: tip 💡 Analogia: cântarul cu două talere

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

## 7. Puterea: P = U · I = I² · R = U² / R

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

## 8. Exemplul complet: un LED pe un GPIO al ESP32-S3

Datele problemei: GPIO-ul dă **3,3 V**, un LED roșu „consumă” din tensiune aproximativ **2,0 V** (tensiunea lui directă, Vf), iar tu vrei un curent de aproximativ **5 mA**.

| Pas | Calcul | Ce ai folosit |
|---|---|---|
| Tensiunea rămasă pe rezistor | 3,3 V − 2,0 V = 1,3 V | tensiunea se „împarte” între LED și rezistor (KVL, în 0.2) |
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

::: warning 🧪 Unghiul QA: calculul devine oracolul testului

Rezultatul așteptat pentru LED: **4,8 mA**. Dar cât de departe de valoarea asta are voie să fie măsurătoarea?

- Rezistorul are o toleranță de ±5%, deci poate avea între 256 și 284 Ω.
- Vf-ul LED-ului variază de la exemplar la exemplar, de obicei între ~1,8 și 2,2 V.

Cazurile extreme: (3,3 − 2,2) / 284 ≈ **3,9 mA** și (3,3 − 1,8) / 256 ≈ **5,9 mA**.

**Criteriul de acceptare** devine „I ∈ [3,9 ; 5,9] mA”, nu „I = 4,8 mA”. Un test fără toleranță calculată e un test care pică aleatoriu, la fel ca un test UI cu un wait fix.

:::

## Recapitulare

| Mărime | Formula | Se citește | Unitate |
|---|---|---|---|
| Curent | I = ΔQ / Δt | I egal delta Q supra delta t | A = C/s |
| Tensiune | U = W / Q | U egal W supra Q | V = J/C |
| Rezistență (fir) | R = ρ · L / A | R egal ro ori L supra A | Ω |
| Legea lui Ohm | U = I · R | U egal I ori R | V = A · Ω |
| Putere | P = U · I = I²R = U²/R | P egal U ori I | W = J/s |

## ✅ Verifică-te

Încearcă întâi singur, pe hârtie. Deschide răspunsul abia după ce ai scris varianta ta.

**1.** Citește cu voce tare: I = ΔQ / Δt. Ce înseamnă Δt?

::: details Răspuns

„I egal delta Q supra delta t.” Δt e durata intervalului: momentul final minus momentul inițial.

:::

**2.** Prin fir trec 3 C în 6 s. Ce curent ai, în A și în mA?

::: details Răspuns

I = 3 / 6 = 0,5 C/s = **0,5 A = 500 mA**.

:::

**3.** Cât face 10⁻⁸ / 10⁻⁶?

::: details Răspuns

La împărțire scazi exponenții: −8 − (−6) = −2, deci **10⁻²** = 0,01.

:::

**4.** Un rezistor de 1 kΩ are 5 V la capete. Ce curent trece prin el și ce putere disipă?

::: details Răspuns

I = 5 / 1000 = **5 mA**. P = U·I = 5 × 0,005 = **25 mW**. E sigur pentru un rezistor de 0,25 W.

:::

**5.** Pui un rezistor de 100 Ω direct pe 3,3 V. Supraviețuiește un rezistor de 0,25 W?

::: details Răspuns

P = U²/R = 3,3² / 100 = 10,89 / 100 ≈ **0,109 W**. Da, la aproximativ 44% din limită. Se încălzește ușor la atingere.

:::

**6.** Din P = U²/R, scoate-l pe R.

::: details Răspuns

Înmulțești ambele părți cu R: P · R = U². Apoi împarți ambele părți la P: **R = U² / P**.

:::

**7.** De ce coulombii „dispar” când înmulțești volți cu amperi?

::: details Răspuns

Pentru că V = J/C și A = C/s. Coulombul apare o dată la numitor și o dată la numărător, deci se simplifică și rămâne J/s = W.

:::

**8.** De ce se aprinde LED-ul instantaneu, deși electronii se mișcă cu ~0,07 mm/s?

::: details Răspuns

Firul e deja plin de electroni. Ce se propagă repede e câmpul electric (împingerea), nu electronii: analogia tubului cu bile.

:::

**9.** Colegul tău spune: „Pinul ăsta are 3,3 V.” Ce întrebare îi pui?

::: details Răspuns

„Față de ce punct?” Tensiunea există doar între două puncte. Aproape întotdeauna răspunsul e GND, dar la plăcile cu mai multe domenii de alimentare întrebarea chiar contează.

:::

---

- ⬅️ [Capitolul 0.0: Trusa de matematică](/ro/sessions/embedded-hil/session-0-0)
- ➡️ **Următorul capitol:** [Capitolul 0.2: Scheme, Kirchhoff și divizorul de tensiune](/ro/sessions/embedded-hil/session-0-2)
