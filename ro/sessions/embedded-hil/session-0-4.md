---
title: "Capitolul 0.4: Semnale: sinus, frecvență, fază, RMS și factorul de creastă"
description: "În 0.0 am văzut că pe DCV multimetrul îți arată media unui semnal. Aici răspundem la întrebarea care urmează: ce arată aparatul pe ACV și de ce scrie…"
---

# **Capitolul 0.4: Semnale: sinus, frecvență, fază, RMS și factorul de creastă**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 0 complet (Word, 3 MB)</a>
</div>

*Laboratorul Embedded & HIL · Modulul 0: Fundamente · ediție beta, în validare pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta))*

În 0.0 am văzut că pe DCV multimetrul îți arată **media** unui semnal. Aici răspundem la întrebarea care urmează: **ce arată aparatul pe ACV și de ce scrie „True RMS” pe UT139C?** Ca să ajungem acolo, definim pe rând cercul, unghiul în radiani, sinusul, frecvența, faza, rădăcina pătrată și apoi **RMS**, construit pas cu pas.

**🆕 Concepte noi:** cerc, rază, circumferință, numărul π · unghi, grad, radian · sinus și cosinus · teorema lui Pitagora · semnal periodic · amplitudine, vârf, vârf-la-vârf · perioadă și frecvență · frecvență unghiulară ω · fază · formula sinusoidei · factor de umplere (D) · rădăcina pătrată · RMS · componenta DC și componenta AC · factorul de creastă · factorul de formă · aparat average-responding vs True RMS · armonici și seria Fourier

## 1. Cercul și numărul π

- **Cercul** = toate punctele aflate la **aceeași distanță** de un centru.
- **Raza (r)** = acea distanță. **Diametrul** = 2r. **Circumferința** = lungimea marginii cercului.

Pentru **orice** cerc, oricât de mare sau de mic, raportul dintre circumferință și diametru e același număr:

```text
π = circumferința / diametrul ≈ 3,14159…        →        circumferința = 2 · π · r
```

**π** („pi”) e o constantă a naturii, ca sarcina electronului: un număr fix, nu o convenție.

::: tip 💡 Analogia: sfoara

Înfășori o sfoară în jurul unei farfurii, apoi o întinzi lângă diametrul farfuriei. Sfoara e de puțin peste **3 ori** mai lungă. Cu o roată de bicicletă iese la fel, și cu o monedă la fel.

:::

## 2. Unghiul: grade și radiani

**Unghiul (θ, „teta”)** măsoară **cât de mult te-ai rotit**. **Gradele (°)** împart convențional tura completă în **360** de bucăți (convenție babiloniană).

**Radianii (rad)** sunt unitatea „naturală”, definită de cercul însuși:

```text
unghiul în radiani = lungimea arcului / raza
```

**În cuvinte:** dacă mergi pe marginea cercului o distanță **egală cu raza**, te-ai rotit **1 radian**.

::: tip 💡 Analogia: pași pe pistă

Stai în centrul unei piste circulare. Un prieten pleacă pe margine și face un drum lung cât raza. Unghiul dintre poziția lui de start și cea de acum e 1 radian, cam **57,3°**.

:::

**Conversia:** o tură completă înseamnă un drum de 2πr pe margine, deci 2πr / r = **2π radiani**.

```text
360° = 2π rad        180° = π rad        90° = π/2 rad        1 rad = 180°/π ≈ 57,3°
```

Factorul de conversie (metoda din 0.3) e **π rad / 180°**, care valorează 1. Exemplu: 45° × (π / 180°) = **π/4 ≈ 0,785 rad**.

**De ce radiani?** În formulele de fizică (frecvență, condensator, filtre) radianul apare fără constante în plus. Cu grade, ai avea un 180/π ascuns în fiecare formulă.

## 3. Sinusul: înălțimea unui punct care se rotește

![Figura 20 — Un punct care se rotește pe cercul cu raza 1; înălțimea lui, desfășurată în timp, e sinusoida](/images/sessions/embedded-hil/m0/fig20_cerc_sinus.png)

*Figura 20 — Un punct care se rotește pe cercul cu raza 1; înălțimea lui, desfășurată în timp, e sinusoida*

Iei un cerc cu **raza 1** și un punct pe marginea lui, care se rotește în sens invers acelor de ceasornic (sensul trigonometric), pornind din dreapta.

- **sin θ** („sinus de teta”) = **înălțimea** punctului, când s-a rotit cu unghiul θ.
- **cos θ** („cosinus de teta”) = **poziția orizontală** a punctului.

Notația **sin θ** se citește ca o funcție (vezi 0.0): îi dai unghiul θ și primești o înălțime.

| θ | Unde e punctul | sin θ | cos θ |
|---|---|---|---|
| 0° (0) | dreapta | 0 | 1 |
| 90° (π/2) | sus | **1** (maximul) | 0 |
| 180° (π) | stânga | 0 | −1 |
| 270° (3π/2) | jos | **−1** (minimul) | 0 |
| 360° (2π) | înapoi la start | 0 | 1 |

**Graficul din dreapta:** pui unghiul pe axa orizontală și înălțimea pe cea verticală, apoi lași punctul să se rotească. Curba obținută e **sinusoida**; rotirea continuă, deci curba se repetă la nesfârșit.

::: tip 💡 Analogia: roata morii

Pe marginea roții e o găleată. Privită din lateral, găleata doar **urcă și coboară**, lin și repetat. Graficul înălțimii ei în timp e o sinusoidă.

:::

::: info 🧠 Perspectivă

Sinusoida e forma oricărei mișcări care **se rotește uniform**. Generatoarele din centrale sunt bobine care se rotesc într-un câmp magnetic; de acolo vine tensiunea sinusoidală din priză.

:::

### Teorema lui Pitagora și identitatea folosită la RMS

Într-un **triunghi dreptunghic** (cu un unghi de 90°), cu laturile scurte a și b și latura lungă c:

```text
a² + b² = c²
```

Pe cercul cu raza 1, cos θ și sin θ sunt cele două laturi scurte, iar raza (1) e latura lungă. Rezultă:

```text
sin²θ + cos²θ = 1        pentru orice unghi θ
```

Se citește „sinus pătrat de teta plus cosinus pătrat de teta egal unu”. **sin²θ** înseamnă (sin θ)². Identitatea ne explică în secțiunea 8 de unde vine 0,707.

## 4. Semnalul periodic: amplitudine, perioadă, frecvență

![Figura 21 — Anatomia sinusoidei: amplitudine, vârf-la-vârf, perioadă și frecvență](/images/sessions/embedded-hil/m0/fig21_anatomie.png)

*Figura 21 — Anatomia sinusoidei: amplitudine, vârf-la-vârf, perioadă și frecvență*

Un **semnal** e o mărime electrică (de obicei tensiune) care **se schimbă în timp**, deci o funcție u(t). Semnalul e **periodic** când **se repetă identic** la intervale egale.

| Mărime | Simbol | Definiție | În figură |
|---|---|---|---|
| **Amplitudinea (vârful)** | U_p (p = peak) | cea mai mare depărtare de zero | 2 V |
| **Vârf-la-vârf** | U_pp | distanța dintre maxim și minim; la sinus, U_pp = 2 · U_p | 4 V |
| **Perioada** | T | durata unei repetări complete | 20 ms |
| **Frecvența** | f | câte repetări au loc într-o secundă; f = 1/T (din 0.3) | 50 Hz |

### Frecvența unghiulară ω

Într-o perioadă, punctul de pe cerc face **o tură completă = 2π radiani**. Viteza lui de rotație, în radiani pe secundă:

```text
ω = 2π · f        [rad/s]
```

Se citește „omega egal doi pi ori f”. Exemplu: la rețeaua de 50 Hz, ω = 2π × 50 ≈ **314 rad/s**.

### Formula sinusoidei, citită bucată cu bucată

```text
u(t) = U_p · sin(2π · f · t + φ)
```

| Bucată | Ce face |
|---|---|
| **2π · f · t** | transformă timpul în **unghi**: după t secunde, punctul s-a rotit cu ω·t radiani |
| **sin( … )** | ia înălțimea punctului, care e mereu între −1 și +1 |
| **U_p ·** | o întinde pe verticală la amplitudinea dorită (de exemplu ±2 V) |
| **+ φ** | **faza**: de unde pornește punctul pe cerc (secțiunea 5) |

**Verificare cu numere:** u(t) = 2 · sin(2π · 50 · t), la t = 5 ms:

```text
2π · 50 · 0,005 = 0,5π = π/2  →  sin(π/2) = 1  →  u = 2 · 1 = 2 V   (vârful, la un sfert de perioadă)
```

## 5. Faza: același semnal, pornit mai devreme sau mai târziu

![Figura 22 — Două sinusoide cu aceeași frecvență, decalate cu 90°](/images/sessions/embedded-hil/m0/fig22_faza.png)

*Figura 22 — Două sinusoide cu aceeași frecvență, decalate cu 90°*

**Faza (φ, „fi”)** e **unghiul de pornire** al punctului de pe cerc. Două semnale cu aceeași frecvență, dar faze diferite, au aceeași formă, doar **decalată în timp**.

::: tip 💡 Analogia: doi alergători

Doi alergători pe aceeași pistă circulară, cu aceeași viteză. Unul a plecat cu un sfert de tură înaintea celuilalt; vor rămâne mereu la un sfert de tură distanță, adică 90°.

:::

**Defazajul în timp:** o tură (360°) durează o perioadă T, deci:

```text
Δt = (φ / 360°) · T
```

Exemplu: la 1 kHz (T = 1 ms), un defazaj de 90° înseamnă Δt = (90/360) × 1 ms = **0,25 ms**.

**Unde contează faza:**

- La un **condensator**, curentul **o ia înainte** tensiunii cu 90°. Explicația vine din 0.0: i = C · du/dt, iar derivata lui sin e cos, adică sinusul decalat cu 90°. O demonstrăm la capitolul RC.
- La semnalele I2C și SPI (ceas față de date) și la sincronizarea a două ESP32 în HIL.

## 6. Factorul de umplere și PWM

Am folosit PWM în 0.0; aici îl definim riguros. **PWM** (Pulse Width Modulation, modulație în lățime a impulsurilor) e un semnal dreptunghiular care stă **t_on** la nivel înalt (de exemplu 3,3 V) și restul perioadei la 0 V.

```text
D = t_on / T        (factorul de umplere; între 0 și 1, sau 0–100%)
```

**Exemplu:** T = 1 ms și t_on = 0,25 ms dau **D = 0,25 = 25%**.

## 7. Rădăcina pătrată

**Rădăcina pătrată a lui x** („radical din x”, **√x**) e **numărul pozitiv care, înmulțit cu el însuși, dă x**:

```text
√9 = 3   pentru că 3 · 3 = 9        √2 ≈ 1,414   pentru că 1,414 · 1,414 ≈ 2
```

- E **operația inversă** ridicării la pătrat, la fel cum logaritmul e inversul puterii (0.3).
- În 0.3 am văzut că 10^0,5 ≈ 3,162: asta e chiar **√10**. Rădăcina pătrată e puterea **½**.
- Număr de reținut: **1/√2 ≈ 0,707**, același 0,707 de la punctul de −3 dB din 0.3. Secțiunea 8 arată de ce nu e o coincidență.
- În Python: `math.sqrt(2)` sau `2 ** 0.5`.

::: tip 💡 Analogia: pătratul de gresie

O suprafață pătrată de 9 m² are latura de √9 = 3 m. Rădăcina pătrată îți dă **latura** unui pătrat când îi știi **aria**.

:::

## 8. RMS: valoarea care încălzește la fel

### Problema

Media unui sinus pe o perioadă întreagă e **zero**: jumătatea pozitivă și cea negativă se anulează (panoul ① din Figura următoare). Dar un rezistor alimentat de la un sinus **se încălzește**. Căldura nu ține cont de sensul curentului.

::: tip 💡 Analogia: fierăstrăul

Lama merge înainte și înapoi, iar poziția ei medie e chiar punctul de pornire, deci „media” mișcării e zero. Totuși, fierăstrăul taie lemnul: **efectul nu depinde de sens**. Avem nevoie de o „medie” care să măsoare efectul, nu poziția.

:::

### Definiția: echivalentul DC care încălzește la fel

**RMS** al unei tensiuni alternative e **tensiunea continuă (DC) care ar produce aceeași căldură** în același rezistor. Derivarea, cu ce știi deja:

- Puterea **în fiecare moment** (din 0.1): p(t) = u(t)² / R.
- Puterea **medie** (media din 0.0): P = media lui u² / R.
- Pentru o tensiune DC U, puterea e P = U² / R.
- Condiția de egalitate: U² / R = media lui u² / R, deci U² = media lui u².
- Extragi radicalul din ambele părți:

```text
U_rms = √( media lui u² )  =  √( (1/T) · ∫ de la 0 la T din u(t)² dt )
```

Se citește „U RMS egal radical din media lui u pătrat”. **RMS** = **R**oot **M**ean **S**quare, adică „rădăcina mediei pătratului”. Operațiile se fac **de la dreapta la stânga**:

![Figura 23 — RMS pas cu pas: semnalul (media zero), pătratul lui (mereu pozitiv), rădăcina mediei](/images/sessions/embedded-hil/m0/fig23_rms_pasi.png)

*Figura 23 — RMS pas cu pas: semnalul (media zero), pătratul lui (mereu pozitiv), rădăcina mediei*

| Pas | Ce faci | De ce | În figură (U_p = 2 V) |
|---|---|---|---|
| ③ **S**quare | ridici fiecare valoare la pătrat | scapi de semn: (−2)² = 4; în plus, puterea ∝ U² | panoul ② |
| ② **M**ean | faci media (aria / durata, din 0.0) | „nivelezi nisipul” | media lui u² = **2 V²** |
| ① **R**oot | extragi radicalul | revii din V² în V | √2 = **1,414 V** |

### De unde vine 0,707 pentru sinus

Pe o perioadă, **sin²** și **cos²** sunt **aceeași curbă, decalată** cu 90° (secțiunea 5), deci au **aceeași medie**. Suma lor e mereu 1 (Pitagora, secțiunea 3), deci media sumei e 1. Două medii egale care adunate dau 1 valorează fiecare **½**:

```text
media lui sin² = ½   →   media lui (U_p · sin)² = U_p² / 2   →   U_rms = U_p / √2 ≈ 0,707 · U_p
```

Exemplu: U_p = 2 V → U_rms = 2 × 0,707 = **1,414 V**, la fel ca în figură.

::: info 🧠 Legătura cu −3 dB

Tensiunea × 0,707 înseamnă puterea × 0,5, adică **jumătate de putere**. RMS-ul sinusului și punctul de −3 dB din 0.3 vin din același ½.

:::

::: danger ⚡ Rețeaua de 230 V (doar ca înțelegere, nu ca experiment)

Cei **230 V** sunt valoarea **RMS**. Vârful e 230 × √2 ≈ **325 V**, iar vârf-la-vârf ≈ **650 V**. În acest curs lucrăm exclusiv la ≤ 5 V; rețeaua o discutăm doar teoretic, la categoriile CAT din UT139C Cap. 6.

:::

### RMS-ul semnalului PWM

Când pinul e la U, u² = U²; când e la 0 V, u² = 0. Pinul stă la U o fracțiune D din timp, deci:

```text
media lui u² = U² · D        →        U_rms = U · √D
```

Media simplă, pentru comparație: **U_mediu = U · D**.

Exemplu: PWM la 3,3 V cu D = 25% → U_rms = 3,3 × √0,25 = 3,3 × 0,5 = **1,65 V**, iar media = 3,3 × 0,25 = **0,825 V**.

::: info 🧠 Perspectivă

Pentru același semnal, **media** și **RMS** sunt numere **diferite**. LED-ul comandat prin PWM „simte” media (cantitatea de lumină); un rezistor de încălzire „simte” RMS-ul. Valoarea relevantă depinde de **efectul** care te interesează.

:::

## 9. Componenta DC și componenta AC

Orice semnal se poate scrie ca **media lui (componenta DC)** plus **ce oscilează în jurul mediei (componenta AC)**:

```text
u(t) = U_DC + u_AC(t)        unde U_DC = media lui u
```

Puterile celor două componente se adună, ca laturile din teorema lui Pitagora:

```text
U_rms_total = √( U_DC² + U_AC_rms² )
```

**Exemplu, PWM 3,3 V cu D = 50%:** U_DC = 1,65 V și U_AC_rms = 1,65 V, deci totalul = √(1,65² + 1,65²) = **2,333 V**. Verificare cu formula PWM: 3,3 × √0,5 = 2,333 V.

> **🔧 De ce contează pentru UT139C**
>
> Multe multimetre măsoară pe ACV **doar componenta AC**: sunt „AC-coupled”, cu un condensator la intrare care blochează DC-ul. Dacă așa se comportă și UT139C, pe un PWM cu D = 50% vei citi pe **DCV ≈ 1,65 V** și pe **ACV ≈ 1,65 V**, nu 2,33 V. **Manualul UT139C nu precizează cuplajul pe ACV**, așa că îl afli printr-un test simplu (în checklist-ul de recepție): pui pe ACV o tensiune DC curată, de exemplu pinul 3V3. Dacă afișajul arată ≈ 0, aparatul e AC-coupled; dacă arată ≈ 3,3 V, măsoară AC+DC.

## 10. Factorul de creastă și formele de undă

![Figura 24 — Vârf, medie și RMS pentru patru forme de undă de 3,3 V](/images/sessions/embedded-hil/m0/fig24_forme_unda.png)

*Figura 24 — Vârf, medie și RMS pentru patru forme de undă de 3,3 V*

**Factorul de creastă** (crest factor, CF) arată **cât de „ascuțit” e un semnal**: de câte ori e vârful mai mare decât RMS-ul.

```text
CF = U_p / U_rms
```

| Forma de undă (3,3 V) | Vârf | Medie | RMS | Factor de creastă |
|---|---|---|---|---|
| Sinus ±3,3 V | 3,3 V | 0 | 2,333 V (U_p/√2) | **1,41** (√2) |
| Dreptunghi simetric ±3,3 V | 3,3 V | 0 | 3,300 V | **1,00** |
| Triunghi ±3,3 V | 3,3 V | 0 | 1,905 V (U_p/√3) | **1,73** (√3) |
| PWM 0/3,3 V, D = 25% | 3,3 V | 0,825 V | 1,650 V | **2,00** (1/√D) |
| PWM 0/3,3 V, D = 10% | 3,3 V | 0,330 V | 1,044 V | **3,16** |

::: tip 💡 Analogia: traficul

Un drum cu trafic constant are CF ≈ 1. Un drum gol toată ziua, dar blocat 10 minute la ora de vârf, are CF mare. Media și RMS-ul spun puțin despre ce se întâmplă în acele 10 minute.

:::

**De ce contează la un aparat:** un instrument True RMS are o **limită de factor de creastă** în specificații (de exemplu, CF ≤ 3). Peste ea, vârfurile depășesc ce poate procesa circuitul de intrare și citirea devine imprecisă. **Manualul UT139C dă CF ≤ 3,0** la capăt de scală; pe domeniul de 600 V limita scade la **1,5**. Un **PWM cu D = 10% are CF ≈ 3,16**, adică deja peste limită: citirea ACV pentru el nu mai e garantată.

## 11. Aparat „average-responding” vs „True RMS”

![Figura 25 — Aceeași componentă AC, citită de un aparat True RMS și de unul average-responding](/images/sessions/embedded-hil/m0/fig25_true_rms.png)

*Figura 25 — Aceeași componentă AC, citită de un aparat True RMS și de unul average-responding*

Calculul radicalului din media pătratelor era scump cu circuite simple, așa că aparatele ieftine au folosit un truc:

- **redresează** semnalul (întorc partea negativă în sus) și fac **media valorii absolute**;
- înmulțesc rezultatul cu **1,111**, valoare aleasă astfel încât **la sinus** să iasă exact RMS-ul.

**De unde 1,111?** Media valorii absolute a unui sinus e (2/π) · U_p ≈ 0,637 · U_p, iar RMS-ul e 0,707 · U_p:

```text
factorul de formă (sinus) = U_rms / media|u| = 0,707 / 0,637 ≈ 1,111
```

Pentru sinus, trucul dă rezultatul corect. **Pentru orice altă formă de undă greșește**, pentru că factorul de formă e altul:

| Semnal (componenta AC) | True RMS | Average-responding | Eroare |
|---|---|---|---|
| Sinus | 2,333 V | 2,333 V | **0,0%** |
| Triunghi | 1,905 V | 1,833 V | **−3,8%** |
| Dreptunghi 50% | 1,650 V | 1,833 V | **+11,1%** |
| PWM 25% | 1,429 V | 1,375 V | **−3,8%** |
| PWM 10% | 0,990 V | 0,660 V | **−33,4%** |

::: info 🧠 Ce înseamnă „True RMS” pe UT139C

Aparatul calculează efectiv √(media lui u²), indiferent de forma semnalului, în limitele de **bandă de frecvență** și de **factor de creastă** din specificații. Pe bancul tău, unde aproape toate semnalele sunt dreptunghiulare (PWM, UART, I2C), diferența e una practică, nu academică.

:::

**Banda de frecvență:** un multimetru calculează corect RMS-ul doar într-un anumit interval de frecvențe. **Manualul UT139C dă, pentru UT139B/C, 45 Hz – 1 kHz pe ACV** (45–400 Hz pe funcția VFC). Un PWM la 20 kHz e mult în afara benzii, la fel unul sub 45 Hz. La experimente folosește PWM la **100–200 Hz**, în interiorul benzii.

::: danger ⚠️ Capcană

Cifra de **10 Hz – 10 MHz** din fișa UT139C e domeniul **frecvențmetrului** (funcția Hz), nu banda True RMS pe ACV. Aparatul poate **număra** frecvența unui semnal de 1 MHz, dar nu-i poate calcula corect RMS-ul.

:::

### Pentru curioși: de ce un dreptunghi „conține” frecvențe mari

![Figura 26 — Seria Fourier: suma armonicilor impare se apropie de un dreptunghi](/images/sessions/embedded-hil/m0/fig26_fourier.png)

*Figura 26 — Seria Fourier: suma armonicilor impare se apropie de un dreptunghi*

::: details 🔬 Pentru curioși

Fourier a arătat că **orice semnal periodic e o sumă de sinusuri**: unul la frecvența de bază f, plus **armonici** la 2f, 3f, 4f… Un dreptunghi simetric conține doar armonicile **impare** (f, 3f, 5f…), cu amplitudini 4/(nπ). Cu cât adaugi mai multe, cu atât fronturile devin mai **abrupte**; oscilațiile mici de lângă fronturi se numesc **fenomenul Gibbs**.

**Consecința practică:** fronturile abrupte înseamnă frecvențe mari. Un instrument cu bandă îngustă „rotunjește” fronturile și citește greșit un PWM rapid. Ideea revine la lățimea de bandă a analizorului logic (Modulul 7) și la viteza convertorului de nivel (Modulul 5).

:::

## 12. Pe banc și unghiul QA

> **🔧 Pe banc: predicții pentru PWM (de verificat după Modulul 4)**
>
> Configurezi un GPIO al ESP32-S3 cu PWM (perifericul **LEDC** din ESP-IDF) la **~100 Hz**, între pinul respectiv și GND. Prezice înainte să măsori:
>
> | D | DCV (media = 3,3·D) | ACV True RMS, dacă e AC-coupled | RMS total (3,3·√D) |
> |---|---|---|---|
> | 10% | 0,330 V | 0,990 V | 1,044 V |
> | 25% | 0,825 V | 1,429 V | 1,650 V |
> | 50% | 1,650 V | 1,650 V | 2,333 V |
> | 75% | 2,475 V | 1,429 V | 2,858 V |
>
> Rândul D = 10% are CF ≈ 3,16, peste limita de 3,0 a UT139C: dacă citirea ACV diferă de predicție, asta e explicația. Coloana 3 dă același rezultat la 25% și la 75%: componenta AC e simetrică față de D = 50%, o predicție ușor de verificat. Toate valorile presupun exact 3,3 V pe pin; **măsoară întâi nivelul real** (lecția din 0.2) și recalculează.

::: warning 🧪 Unghiul QA

- **Media ascunde vârfurile, ca în testele de performanță.** O latență medie de 50 ms poate ascunde un p99 de 2 s. Factorul de creastă e echivalentul hardware al raportului p99 / medie. Un raport de test bun dă **vârf + medie + RMS**, nu doar media.
- **Oracolul depinde de metoda de măsurare.** „Tensiunea AC trebuie să fie 1,65 V” nu e un criteriu complet: trebuie precizat dacă e **True RMS sau average-responding**, **AC-coupled sau AC+DC** și **în ce bandă de frecvență**. Altfel, același DUT „trece” cu un aparat și „pică” cu altul.
- **RMS din eșantioane, în cod** (exact ce face un instrument digital):

```python
import numpy as np
u = np.array(samples)                      # tensiuni eșantionate
u_dc   = u.mean()                          # componenta DC (media)
u_rms  = np.sqrt(np.mean(u**2))            # Root-Mean-Square, de la dreapta la stânga
u_ac   = np.sqrt(np.mean((u - u_dc)**2))   # componenta AC (= u.std())
cf     = np.max(np.abs(u)) / u_rms         # factorul de creastă
```

Fereastra de eșantionare trebuie să cuprindă un **număr întreg de perioade**, altfel bucata de perioadă rămasă strică media. `u.std()` dă chiar componenta AC; abaterea standard revine la capitolul despre incertitudine.

:::

## Recapitulare

| Concept | Ideea în 1 rând | Formula |
|---|---|---|
| π | circumferința / diametrul, pentru orice cerc | ≈ 3,14159 |
| Radian | arcul lung cât raza | 360° = 2π rad; 1 rad ≈ 57,3° |
| Sinus | înălțimea unui punct pe cercul cu raza 1 | sin 90° = 1 |
| Pitagora | laturile triunghiului dreptunghic | sin²θ + cos²θ = 1 |
| Frecvență, perioadă | repetări pe secundă; durata unei repetări | f = 1/T |
| Frecvență unghiulară | viteza de rotație pe cerc | ω = 2πf |
| Sinusoida | amplitudine · sin(unghi) | u = U_p · sin(2πft + φ) |
| Fază | unghiul de pornire; decalaj în timp | Δt = (φ/360°) · T |
| Factor de umplere | cât din perioadă e „sus” | D = t_on / T |
| Rădăcina pătrată | inversul ridicării la pătrat | √2 ≈ 1,414; 1/√2 ≈ 0,707 |
| RMS | DC-ul care încălzește la fel | √(media lui u²) |
| RMS sinus / PWM |  | U_p/√2 · U·√D (media PWM = U·D) |
| DC + AC | puterile se adună | U_rms² = U_DC² + U_AC_rms² |
| Factor de creastă | cât de „ascuțit” e semnalul | CF = U_p / U_rms |
| Factor de formă | trucul aparatelor ieftine | sinus: 1,111 |

## ✅ Verifică-te

Încearcă întâi singur, pe hârtie. Deschide răspunsul abia după ce ai scris varianta ta.

**1.** Cât înseamnă 3π/2 rad în grade? Și 45° în radiani?

::: details Răspuns

3π/2 × (180°/π) = **270°**. 45° × (π/180°) = **π/4 ≈ 0,785 rad**.

:::

**2.** Un semnal are perioada de 2 ms. Ce frecvență are și ce frecvență unghiulară?

::: details Răspuns

f = 1 / 0,002 s = **500 Hz**. ω = 2π × 500 ≈ **3 142 rad/s**.

:::

**3.** Un sinus are 6 V vârf-la-vârf. Cât e vârful și cât e RMS-ul?

::: details Răspuns

U_p = 6 / 2 = **3 V**. U_rms = 3 × 0,707 ≈ **2,12 V**.

:::

**4.** PWM la 3,3 V cu D = 75%. Calculează media, RMS-ul total și factorul de creastă.

::: details Răspuns

Media = 3,3 × 0,75 = **2,475 V**. RMS = 3,3 × √0,75 ≈ 3,3 × 0,866 = **2,858 V**. CF = 3,3 / 2,858 ≈ **1,15**.

:::

**5.** Media unui sinus e zero. De ce se încălzește totuși un rezistor alimentat de la el?

::: details Răspuns

Puterea depinde de **u²**, iar u² e mereu pozitiv: căldura nu ține cont de sensul curentului. Media lui u² nu e zero, ci U_p²/2 (analogia fierăstrăului).

:::

**6.** Un aparat average-responding măsoară un dreptunghi simetric de ±1 V. Ce afișează și care e valoarea corectă?

::: details Răspuns

Media valorii absolute = 1 V; × 1,111 = **1,111 V** afișat. Valoarea corectă (True RMS) = **1 V**. Eroarea e de **+11%**.

:::

**7.** Două semnale de 1 kHz sunt defazate cu 45°. Ce decalaj în timp au?

::: details Răspuns

Δt = (45/360) × 1 ms = **0,125 ms = 125 µs**.

:::

**8.** Un semnal are componenta DC de 1,65 V și componenta AC de 1,65 V RMS. Cât e RMS-ul total?

::: details Răspuns

√(1,65² + 1,65²) = 1,65 × √2 ≈ **2,333 V**: chiar PWM-ul cu D = 50% la 3,3 V.

:::

**9.** Rețeaua are 230 V. Ce înseamnă cifra asta și cât e vârful?

::: details Răspuns

230 V e valoarea **RMS**. Vârful = 230 × √2 ≈ **325 V**, iar vârf-la-vârf ≈ 650 V.

:::

**10.** De ce un instrument cu bandă de frecvență îngustă citește greșit un PWM rapid?

::: details Răspuns

Un dreptunghi e suma unor sinusuri la f, 3f, 5f… (Fourier). Fronturile abrupte vin din armonicile mari; dacă instrumentul nu „vede” acele frecvențe, le pierde, iar RMS-ul calculat iese prea mic.

:::

---

- ⬅️ [Capitolul 0.3: Unități, prefixe, ordine de mărime, logaritmi și decibeli](/ro/sessions/embedded-hil/session-0-3)
- ➡️ **Următorul capitol:** [Capitolul 0.5: ESD și siguranța la banc](/ro/sessions/embedded-hil/session-0-5)
