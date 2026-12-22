---
title: "Sesiunea 3: Scheme, Kirchhoff și divizorul de tensiune"
description: "Sesiunea 3 din Laboratorul Embedded & HIL (Scheme, Kirchhoff și divizorul de tensiune): vei învăța să citești o schemă electrică și recunoști simbolurile…"
---

# Sesiunea 3: Scheme, Kirchhoff și divizorul de tensiune

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-3-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 0 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- citești o **schemă electrică** și recunoști simbolurile de bază;
- deosebești **potențialul** de **tensiune** și alegi corect punctul de referință (masa);
- aplici **legea I a lui Kirchhoff** (curenții dintr-un nod) și **legea a II-a** (tensiunile dintr-o buclă);
- calculezi rezistența echivalentă pentru rezistori **în serie** și **în paralel**;
- proiectezi și calculezi un **divizor de tensiune**;
- estimezi **efectul de încărcare** (loading) al aparatului de măsură și eroarea pe care o introduce.
:::

În [Sesiunea 2](/ro/sessions/embedded-hil/session-2) am folosit fraza „tensiunea se împarte între LED și rezistor”. Aici o explicăm complet. Tot aici e matematica din spatele **loading effect**, adică motivul pentru care un multimetru poate afișa o valoare greșită chiar dacă e perfect funcțional.

**🆕 Concepte noi:** schemă electrică · simboluri · indice · potențial vs tensiune · nod, ramură, buclă · conservare · KCL · KVL · serie · paralel · rezistență echivalentă · inversul unui număr · conductanță · adunarea fracțiilor · raport, proporție, procent · divizor de tensiune · infinit · rezistență internă · loading effect · eroare relativă

> 💡 Știai că? Această sesiune este **Capitolul 0.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Schema electrică: harta circuitului {#capitolul-1}

O **schemă** e un desen care arată **ce e legat de ce**, nu cum arată fizic piesele sau unde stau ele.

::: tip 💡 Analogia QualiAdept: harta metroului

Harta metroului nu respectă distanțele reale și nici forma tunelurilor. Îți arată doar **ce stații sunt legate între ele**. Schema face la fel: un fir de 1 cm și unul de 1 m se desenează identic.

:::

![Fig. 1 — Alfabetul schemelor electrice: simbolurile folosite în curs](/images/sessions/embedded-hil/m0/fig08_simboluri.png)
<span class="image-caption">**Fig. 1** — Alfabetul schemelor electrice: simbolurile folosite în curs</span>

Trei detalii care produc cele mai multe greșeli de citire:

- **Punctul plin = conexiune.** Două fire care se încrucișează **fără punct** trec unul peste altul ca două poduri și nu se ating.
- **Bateria:** **linia lungă e +**, linia scurtă și groasă e −.
- **Rezistorul** are două simboluri: dreptunghiul (standardul european IEC, folosit în curs) și zigzagul (standardul american ANSI, frecvent în datasheet-uri). Înseamnă exact același lucru.

### Notația cu indice: R₁, R₂, U_in, U_out

- **R₁** se citește „R unu”. **Indicele** (cifra mică de jos) e doar o **etichetă**, ca numărul de pe tricoul unui jucător.
- Nu e o putere (R² = R·R) și nici o înmulțire: R₁ și R₂ sunt „primul rezistor” și „al doilea rezistor”.
- **U_in** = tensiunea de **intrare** (input), **U_out** = tensiunea de **ieșire** (output).

## Capitolul 2: Potențial și tensiune: altitudine și diferență de altitudine {#capitolul-2}

| Noțiune | Ce este | Analogia |
|---|---|---|
| **Potențialul** unui punct (V_A) | tensiunea dintre acel punct și **GND**, referința aleasă ca 0 | **altitudinea** unui loc față de nivelul mării |
| **Tensiunea** între două puncte (U_AB) | **diferența** dintre potențialele lor | **diferența de altitudine** dintre două locuri |

```text
U_AB = V_A − V_B
```

Se citește: „tensiunea între A și B este potențialul lui A minus potențialul lui B”. **Exemplu:** V_A = 3,3 V și V_B = 2,0 V, deci U_AB = 3,3 − 2,0 = **1,3 V**.

::: info 🧠 Perspectivă

**GND e o alegere**, la fel cum „nivelul mării” e o convenție. Când pui firul **negru** (COM) al multimetrului pe GND, toate citirile tale devin **potențiale** față de GND. Când îl muți pe alt punct, citești **tensiuni** față de acel punct. Aparatul face mereu același lucru: o diferență. Tu alegi referința.

:::

## Capitolul 3: Vocabularul circuitului: nod, ramură, buclă {#capitolul-3}

| Termen | Definiție | Analogia |
|---|---|---|
| **Nod** | un punct unde se întâlnesc **3 sau mai multe** fire | o intersecție |
| **Ramură** | drumul dintre două noduri, pe care curentul nu are de ales | o stradă între două intersecții |
| **Buclă** („ochi” în manualele românești) | orice drum închis care se întoarce de unde a plecat | o tură în jurul cartierului |

## Capitolul 4: Conservarea: ideea din spatele ambelor legi {#capitolul-4}

**Conservare** înseamnă că o mărime **nu apare din nimic și nu dispare în nimic**. Se poate muta sau transforma, dar totalul rămâne același.

::: tip 💡 Analogia QualiAdept: transferul bancar

Muți 100 de lei din contul A în contul B. Totalul nu se schimbă: A scade cu 100, B crește cu 100.

:::

- **Conservarea sarcinii:** electronii nu se creează și nu se distrug. De aici vine **KCL**.
- **Conservarea energiei:** energia nu apare din nimic; în rezistor se transformă în căldură, în LED în lumină. De aici vine **KVL**.

Kirchhoff (fizician german, 1845) n-a inventat legi noi: a aplicat cele două conservări la circuite. E tot ce trebuie ca să analizezi aproape orice circuit de pe banc.

## Capitolul 5: Legea I a lui Kirchhoff (KCL): curentul dintr-un nod {#capitolul-5}

![Fig. 2 — Ce intră într-un nod iese din nod: ramificația în T a țevii și nodul electric](/images/sessions/embedded-hil/m0/fig09_kcl.png)
<span class="image-caption">**Fig. 2** — Ce intră într-un nod iese din nod: ramificația în T a țevii și nodul electric</span>

```text
Σ I_intră = Σ I_ies
```

Se citește: „suma curenților care intră într-un nod este egală cu suma curenților care ies”. KCL vine de la Kirchhoff’s Current Law.

**De ce e adevărat:** un nod e doar un punct de cupru și **nu are unde să depoziteze sarcină**. Dacă ar intra mai mult decât iese, sarcina s-ar acumula acolo fără limită, ceea ce nu se întâmplă.

**Exemplu:** în nod intră 5 mA și pe o ramură ies 3 mA. Cât iese pe cealaltă?

```text
5 = 3 + I₃   →   I₃ = 5 − 3 = 2 mA
```

Am scăzut 3 din **ambele** părți, ca la cântarul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2). **Forma cu semne** din manuale: intrările pozitive, ieșirile negative; suma tuturor curenților dintr-un nod e **zero**: +5 − 3 − 2 = 0.

> **🔧 Pe banc**
>
> Curentul total tras de la USB e suma curenților tuturor consumatorilor de pe placă: ESP32 + LED + senzor. Așa estimezi dacă sursa face față.

## Capitolul 6: Legea a II-a a lui Kirchhoff (KVL): tura muntelui {#capitolul-6}

![Fig. 3 — Circuitul LED din Sesiunea 2 și „altitudinea” electrică de-a lungul buclei A → B → C → D → A](/images/sessions/embedded-hil/m0/fig10_kvl.png)
<span class="image-caption">**Fig. 3** — Circuitul LED din Sesiunea 2 și „altitudinea” electrică de-a lungul buclei A → B → C → D → A</span>

```text
Σ U pe o buclă = 0      (urcările cu +, coborârile cu −)
```

Se citește: „suma tensiunilor de-a lungul oricărei bucle închise este zero”. KVL vine de la Kirchhoff’s Voltage Law.

::: tip 💡 Analogia QualiAdept: drumeția în buclă

Pleci de la mașină, urci, cobori, mai urci puțin și te întorci **la mașină**. Indiferent de traseu, **suma urcărilor minus suma coborârilor este zero**, pentru că ai ajuns la altitudinea de la care ai plecat.

:::

**De ce e adevărat:** un punct are **un singur potențial**, așa cum un loc are o singură altitudine. Dacă pleci din A și te întorci în A, diferența totală e zero. Altfel ai câștiga energie gratuit la fiecare tură, adică un perpetuum mobile, pe care conservarea energiei îl interzice.

| Segment | Ce se întâmplă | Variația de potențial |
|---|---|---|
| A → B (prin sursă) | sursa **ridică** fiecare coulomb cu 3,3 J | **+3,3 V** |
| B → rezistor (fir) | fir ideal, fără pierderi | 0 V |
| prin rezistor | se pierde energie sub formă de căldură | **−1,3 V** |
| C → D (prin LED) | se pierde energie sub formă de lumină și căldură | **−2,0 V** |
| D → A (fir de masă) | fir ideal | 0 V |
| **Total** |  | **+3,3 − 1,3 − 2,0 = 0** |

Asta e explicația frazei din 0.1, „tensiunea rămasă pe rezistor = 3,3 − 2,0”: KVL rezolvat pentru o necunoscută.

```text
+3,3 − U_R − 2,0 = 0   →   U_R = 3,3 − 2,0 = 1,3 V
```

::: info 🧠 Perspectivă

Pe fire, linia din grafic e **plată**: un fir ideal nu „consumă altitudine”. De aceea poți măsura potențialul lui A în orice punct al firului de masă și obții același rezultat. **Toate punctele unui fir ideal au același potențial.**

:::

## Capitolul 7: Serie și paralel {#capitolul-7}

![Fig. 4 — Rezistori în serie (un singur drum) și în paralel (mai multe drumuri), cu rezistența echivalentă](/images/sessions/embedded-hil/m0/fig11_serie_paralel.png)
<span class="image-caption">**Fig. 4** — Rezistori în serie (un singur drum) și în paralel (mai multe drumuri), cu rezistența echivalentă</span>

**Rezistența echivalentă (R_e)** e un **singur rezistor imaginar** care, pus în locul unui grup de rezistori, se comportă exact la fel văzut din exterior, între bornele X și Y. E ca o funcție care încapsulează mai multe linii de cod: din exterior contează doar ce intră și ce iese.

### 7.1 Serie: unul după altul, un singur drum

**Definiție:** rezistorii sunt în serie când **tot curentul** trece prin fiecare dintre ei, pe rând.

```text
R_e = R₁ + R₂ + R₃ + …
```

**De ce se adună (din KVL):** prin ambii trece același curent I, iar căderile de tensiune se adună:

```text
U = U₁ + U₂ = I·R₁ + I·R₂ = I·(R₁ + R₂)
```

Ultimul pas e **scoaterea factorului comun**: I apare în ambii termeni, așa că îl scrii o singură dată, în fața parantezei. Verificare: I·(R₁+R₂) = I·R₁ + I·R₂. Rezultatul are forma U = I · (ceva), deci acel „ceva” e rezistența echivalentă.

**Exemplu:** 1 kΩ + 2 kΩ = **3 kΩ**. Două porțiuni înguste de țeavă puse una după alta: apa trece prin amândouă, deci rezistențele se adună.

### 7.2 Paralel: unul lângă altul, mai multe drumuri

**Definiție:** rezistorii sunt în paralel când sunt legați **între aceleași două noduri**, deci au **aceeași tensiune** la capete. Pentru formulă ai nevoie de două unelte de matematică noi.

> **🧮 Unealta 1: inversul unui număr (1/x)**
>
> **Inversul lui x** e **1 / x**, adică numărul care, înmulțit cu x, dă 1: inversul lui 2 e 0,5 (2 × 0,5 = 1), inversul lui 4 e 0,25. **Cu cât x e mai mare, cu atât 1/x e mai mic.**
>
> Pentru rezistență, inversul se numește **conductanță**:
>
> ```text
> G = 1 / R          unitatea: siemens (S) = 1/Ω
> ```
>
> Rezistența spune **cât de greu** trece curentul; conductanța spune **cât de ușor** trece.

> **🧮 Unealta 2: adunarea fracțiilor**
>
> O **fracție** a/b înseamnă „**a bucăți de mărimea 1/b**”. Sus e **numărătorul** (câte bucăți ai), jos **numitorul** (în câte bucăți s-a tăiat întregul).
>
> **Analogia pizzei:** 1/2 + 1/3 nu face 2/5, pentru că jumătățile și treimile sunt felii de **mărimi diferite**. Le tai pe toate în sesimi: 1/2 = 3/6, 1/3 = 2/6, iar 3/6 + 2/6 = **5/6**.
>
> Numitorul comun se obține cel mai simplu **înmulțind numitorii între ei** (2 × 3 = 6).

**Ideea:** în paralel, **ușurințele de trecere se adună**, ca benzile unei autostrăzi:

```text
G_e = G₁ + G₂     adică     1/R_e = 1/R₁ + 1/R₂
```

**Dovada din KCL:** ambii rezistori au aceeași tensiune U, iar curentul total e suma curenților:

```text
I = I₁ + I₂ = U/R₁ + U/R₂ = U · (1/R₁ + 1/R₂)
```

Cum I = U / R_e, rezultă 1/R_e = 1/R₁ + 1/R₂. **Forma practică pentru doi rezistori („produs supra sumă”):**

```text
1/R_e = R₂/(R₁·R₂) + R₁/(R₁·R₂)     ← numitor comun: R₁·R₂
      = (R₁ + R₂) / (R₁·R₂)
R_e   = R₁·R₂ / (R₁ + R₂)           ← „răstorni” ambele părți
```

Ultimul pas: dacă două numere sunt egale, și inversele lor sunt egale. **Notația scurtă:** R₁ ‖ R₂ se citește „R₁ în paralel cu R₂”.

- 1 kΩ ‖ 1 kΩ = (1·1)/(1+1) = **0,5 kΩ**: doi rezistori egali în paralel dau **jumătate**.
- 1 kΩ ‖ 2 kΩ = (1·2)/(1+2) = 2/3 ≈ **0,667 kΩ = 667 Ω**

::: info 🧠 Regula de verificare

În paralel, rezultatul e **întotdeauna mai mic decât cel mai mic rezistor**. Ai adăugat încă un drum, deci curentul trece mai ușor. Dacă îți iese mai mare, ai greșit undeva.

:::

**Cum se împarte curentul** (1 kΩ ‖ 2 kΩ pe 3,3 V): I₁ = 3,3 V / 1 kΩ = **3,3 mA**, I₂ = 3,3 V / 2 kΩ = **1,65 mA**, total 4,95 mA. Verificare: 3,3 V / 0,667 kΩ = **4,95 mA** (KCL e respectată).

|  | Serie | Paralel |
|---|---|---|
| Ce au în comun | **același curent** | **aceeași tensiune** |
| Ce se împarte | tensiunea | curentul |
| Ce se adună | rezistențele (R) | conductanțele (1/R) |
| Rezultatul | mai mare decât oricare | mai mic decât oricare |

## Capitolul 8: Raport, proporție și procent {#capitolul-8}

- **Raportul** a / b arată **de câte ori** încape b în a, sau ce parte din b reprezintă a. Exemplu: 15 / 25 = 0,6.
- **Procentul (%)** înseamnă „**la sută**”: 0,6 = 60/100 = **60%**. Ca să transformi un raport în procent, îl înmulțești cu 100.
- **Proporționalitatea:** „U_out e proporțional cu U_in” înseamnă că dacă dublezi U_in, se dublează și U_out, iar raportul rămâne același.

## Capitolul 9: Divizorul de tensiune {#capitolul-9}

![Fig. 5 — Divizorul de tensiune și dependența lui U_out de R₂ (cu R₁ = 10 kΩ)](/images/sessions/embedded-hil/m0/fig12_divizor.png)
<span class="image-caption">**Fig. 5** — Divizorul de tensiune și dependența lui U_out de R₂ (cu R₁ = 10 kΩ)</span>

**Definiție:** doi rezistori în serie, între o tensiune și GND. Ieșirea se ia din **punctul dintre ei** și e o **fracțiune fixă** din tensiunea de intrare.

::: tip 💡 Analogia QualiAdept: scara

Urci o scară de 5 m cu 25 de trepte egale. După primele 15 trepte numărate **de jos** te afli la 15/25 din înălțime, adică 3 m. Rezistorii sunt treptele, iar tensiunea e înălțimea.

:::

### Formula, construită pas cu pas

**Pasul 1, curentul** (serie, apoi legea lui Ohm):

```text
I = U_in / (R₁ + R₂)
```

**Pasul 2, tensiunea pe R₂** (Ohm aplicat lui R₂; R₂ e legat la GND, deci tensiunea pe el e chiar U_out):

```text
U_out = I · R₂ = U_in · R₂ / (R₁ + R₂)
```

**În cuvinte:** U_out e tensiunea de intrare înmulțită cu **ce parte din rezistența totală reprezintă R₂**.

### Exemplu: cum aduci 5 V (USB) sub limita de 3,3 V a unui pin ESP32-S3

Cu R₁ = 10 kΩ și R₂ = 15 kΩ:

- I = 5 V / 25 kΩ = **0,2 mA**
- U_out = 0,2 mA × 15 kΩ = **3,0 V**, sub 3,3 V
- Verificare cu KVL: pe R₁ cad 0,2 mA × 10 kΩ = 2,0 V, iar 2,0 + 3,0 = **5,0 V**
- Raportul: 15/25 = **0,6**, adică ieșirea e **60%** din intrare, indiferent cât e intrarea

**Ce arată graficul:** R₂ = R₁ dă exact **jumătate**; R₂ foarte mare duce U_out spre U_in, dar **nu-l depășește niciodată** (un divizor din rezistori doar coboară tensiunea); R₂ = 0 dă U_out = 0.

::: danger ⚠️ Capcană de limbaj: „sarcină”

În română, „sarcină” are **două sensuri**:

- **sarcina electrică** (Q, în coulombi), din [Sesiunea 2](/ro/sessions/embedded-hil/session-2)
- **sarcina** = consumatorul, ce „atârnă” de ieșirea unui circuit (în engleză, load). De aici vine **R_L** (L = load).

În electronică, „sarcină” înseamnă aproape mereu al doilea sens. Din context îți dai seama care e.

:::

## Capitolul 10: Loading effect: aparatul devine parte din circuit {#capitolul-10}

![Fig. 6 — Loading effect: ce afișează aparatul, în funcție de rezistența lui internă R_L](/images/sessions/embedded-hil/m0/fig13_loading.png)
<span class="image-caption">**Fig. 6** — Loading effect: ce afișează aparatul, în funcție de rezistența lui internă R_L</span>

**Problema:** un voltmetru ideal n-ar lua **niciun curent** din circuit. Unul real ia un curent foarte mic, adică se comportă ca un **rezistor intern R_L** pus **în paralel** cu ce măsori.

**Rezistența internă** e rezistența „ascunsă” dintre bornele unui aparat. La multimetrele digitale pe DCV e de obicei în jur de **10 MΩ**. **Manualul UT139C confirmă:** impedanța de intrare e **în jur de 10 MΩ**, iar manualul avertizează chiar el că apar erori în circuitele cu impedanță mare; sub ~10 kΩ, eroarea e de ordinul a 0,1% sau mai mică.

**Infinitul (∞)** e o mărime **mai mare decât orice număr**. Voltmetrul ideal are R_L = ∞, deci trage un curent I = U/∞ → **0**.

### Ce se întâmplă matematic

Când atingi ieșirea cu sondele, în locul lui R₂ ai de fapt **R₂ ‖ R_L**, care e **mai mic** decât R₂. Ieșirea scade chiar din cauza faptului că măsori:

```text
U_citit = U_in · (R₂ ‖ R_L) / (R₁ + R₂ ‖ R_L)
```

**Cazul A**, divizor 10 kΩ + 10 kΩ pe 3,3 V, măsurat cu R_L = 10 MΩ:

- R₂ ‖ R_L = 10 k × 10 000 k / 10 010 k ≈ **9,990 kΩ**
- U_citit = 3,3 × 9,990 / 19,990 ≈ **1,649 V** față de 1,650 V adevărat: practic perfect

**Cazul B**, divizor 1 MΩ + 1 MΩ, același multimetru:

- R₂ ‖ R_L = 1 × 10 / 11 ≈ **0,909 MΩ**
- U_citit = 3,3 × 0,909 / 1,909 ≈ **1,571 V** față de 1,650 V: aparatul „minte” cu aproape 80 mV

### Eroarea relativă

```text
eroare relativă = (citit − adevărat) / adevărat × 100%
```

**În cuvinte:** cu ce **procent** din valoarea reală greșește citirea. Cazul A: (1,649 − 1,650) / 1,650 × 100% ≈ **−0,05%**. Cazul B: (1,571 − 1,650) / 1,650 × 100% ≈ **−4,8%**. Semnul minus arată că citirea e **mai mică** decât valoarea adevărată.

::: info 🧠 Perspectivă

Nu contează valoarea absolută a lui R_L, ci **raportul** dintre R_L și rezistențele din jurul punctului măsurat. Barele de 1,100 V din grafic: divizorul de 10 kΩ măsurat cu R_L = 10 kΩ și divizorul de 1 MΩ măsurat cu R_L = 1 MΩ dau **exact aceeași eroare**.

**Regula practică:** aparatul trebuie să aibă R_L **de cel puțin ~100 de ori mai mare** decât rezistențele din circuit în punctul măsurat. Așa eroarea rămâne sub ~1%.

:::

## Capitolul 11: Pe banc și unghiul QA {#capitolul-11}

> **🔧 Pe banc: predicții de verificat după lipirea barelor de pini (Modulul 2)**
>
> Alimentezi divizorul de la pinul **3V3** al plăcii ESP32-S3 și conectezi GND-ul plăcii la GND-ul divizorului.
>
> | Experiment | Predicția (calculată) | Ce verifici |
> |---|---|---|
> | 1. U pe pinul 3V3 | ~3,3 V | **măsoară-l**: valoarea reală devine U_in în calculele de mai jos |
> | 2. Divizor 10 kΩ + 15 kΩ, U_out | 3,3 × 15/25 = **1,98 V** | formula divizorului |
> | 3. U pe R₁ + U pe R₂ | trebuie să dea U_in | **KVL** |
> | 4. Divizor 1 MΩ + 1 MΩ (dacă ai valoarea în set) | ~1,57 V în loc de 1,65 V | **loading effect**, văzut cu ochii tăi |

#### 🕵️ Ochiul de Tester

- **Oracolul se calculează din intrarea măsurată, nu din cea nominală.** Dacă pinul 3V3 dă 3,28 V, rezultatul corect e 3,28 × 0,6 = 1,968 V, nu 1,98 V. E aceeași logică cu verificarea datelor de test înainte să tragi concluzii dintr-un test picat.
- **Efectul observatorului.** Instrumentul schimbă sistemul pe care îl măsoară. În software: logging-ul schimbă timing-ul și ascunde race condition-ul (un „Heisenbug”), iar debugger-ul oprește watchdog-ul. În HIL, înainte să declari defect un DUT, **întreabă-te dacă nu cumva sonda ta e cauza**.
- **Testele bazate pe raport sunt mai robuste.** „U_out / U_in = 0,60 ± 2%” e un test mai bun decât „U_out = 1,98 V”, pentru că rămâne valabil chiar dacă sursa variază.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Ideea în 1 rând | Formula | Unde |
|---|---|---|---|
| Potențial | „altitudinea” unui punct față de GND | V_A | [Capitolul 2](#capitolul-2) |
| Tensiune | diferența de altitudine | U_AB = V_A − V_B | [Capitolul 2](#capitolul-2) |
| KCL | ce intră în nod iese din nod (conservarea sarcinii) | Σ I_intră = Σ I_ies | [Capitolul 5](#capitolul-5) |
| KVL | tura muntelui dă zero (conservarea energiei) | Σ U pe buclă = 0 | [Capitolul 6](#capitolul-6) |
| Serie | același curent; rezistențele se adună | R_e = R₁ + R₂ | [Capitolul 7](#capitolul-7) |
| Paralel | aceeași tensiune; conductanțele se adună | R_e = R₁·R₂/(R₁+R₂) | [Capitolul 7](#capitolul-7) |
| Divizor | ieșirea e o fracțiune fixă din intrare | U_out = U_in · R₂/(R₁+R₂) | [Capitolul 9](#capitolul-9) |
| Loading | aparatul e un R_L pus în paralel | R₂ devine R₂ ‖ R_L | [Capitolul 10](#capitolul-10) |
| Eroare relativă | cât greșești, în procente | (citit − adevărat)/adevărat × 100% | [Capitolul 10](#capitolul-10) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. V_A = 5 V, V_B = 3,3 V. Cât e U_AB? Dar U_BA? [→ răspuns](#raspuns-1)

2\. Într-un nod intră 12 mA și 3 mA. Pe o ramură ies 10 mA. Cât iese pe a doua? [→ răspuns](#raspuns-2)

3\. Cât face 1/4 + 1/6? [→ răspuns](#raspuns-3)

4\. 10 kΩ ‖ 10 kΩ ‖ 10 kΩ = ? [→ răspuns](#raspuns-4)

5\. Vrei 2,5 V dintr-un 5 V. Ce rezistori alegi și cât curent consumă divizorul dacă folosești 10 kΩ? [→ răspuns](#raspuns-5)

6\. Ai un divizor 470 kΩ + 470 kΩ și îl măsori cu un aparat de 10 MΩ. Te poți baza pe citire? [→ răspuns](#raspuns-6)

### 12.3 Ce urmează

În [Sesiunea 4: Unități, prefixe, ordine de mărime, logaritmi și decibeli](/ro/sessions/embedded-hil/session-4) folosești direct ce ai învățat aici.

## Capitolul Bonus: Ce măsori, de fapt, și cu ce alimentezi 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
O schemă spune nu doar ce piese există, ci și în ce punct măsori și ce tensiune primește fiecare piesă. Primul caz arată ce se întâmplă când aceeași piesă e alimentată la o tensiune pentru care nu a fost proiectată. Al doilea arată ce se întâmplă când indicatorul măsoară comanda, nu rezultatul.
:::

### B.1 Apollo 13 (aprilie 1970)

În drum spre Lună, un rezervor de oxigen al modulului de serviciu a explodat. Echipajul a supraviețuit folosind modulul lunar ca „barcă de salvare”.

În interiorul rezervorului, încălzitoarele aveau întrerupătoare termostatice care trebuiau să se deschidă la peste 80 °F (circa 27 °C). Întrerupătoarele erau proiectate pentru **28 V c.c.**, tensiunea navei. La testele de la sol, la Kennedy Space Center, încălzitoarele au fost alimentate de echipamentul de sol la **65 V c.c.** La această tensiune, întrerupătoarele nu s-au mai deschis corect, iar încălzitoarele au rămas pornite mult mai mult decât trebuia. Izolația firelor s-a deteriorat, iar în zbor, la pornirea ventilatoarelor din rezervor, a apărut scurtcircuitul.

**Legătura cu sesiunea:** aceeași piesă, în alt circuit (altă sursă), se comportă altfel. Valoarea nominală a unei piese face parte din schemă.

**Lecția pentru tester:** Când se schimbă sursa de alimentare a unui sistem (de la cea de test la cea reală, sau invers), fiecare piesă trebuie verificată pentru noua valoare. Raportul arată că procedurile de calificare nu testaseră niciodată întrerupătoarele la 65 V.

*Surse:* [NASA, „A Case Study of the Failure on Apollo 13” (pe baza raportului Apollo 13 Review Board, TMX-65270)](https://ntrs.nasa.gov/api/citations/20110015690/downloads/20110015690.pdf)

### B.2 Three Mile Island (28 martie 1979)

În centrala nucleară Three Mile Island (Pennsylvania), o supapă de siguranță din circuitul primar s-a deschis pentru a reduce presiunea și apoi a rămas **blocată în poziția deschis**. Instrumentele din camera de comandă indicau însă că supapa era **închisă**.

Investigațiile ulterioare au arătat că indicatorul arăta dacă **supapa primise comanda de închidere**, nu dacă se închisese efectiv. Operatorii nu au știut că apa de răcire ieșea, sub formă de abur, prin supapa deschisă și au luat decizii care au dus la topirea parțială a miezului reactorului.

**Legătura cu sesiunea:** contează **în ce punct al schemei** măsori. Un semnal de comandă și starea reală sunt două noduri diferite.

**Lecția pentru tester:** Este forma extremă a oracolului „auto-raportat”: sistemul îți spune ce a cerut, nu ce s-a întâmplat. În Modulul 7 folosești analizorul logic ca oracol independent tocmai ca să măsori rezultatul, nu comanda.

*Surse:* [U.S. NRC, „Backgrounder on the Three Mile Island Accident”](https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/3mile-isle.html)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*V_A = 5 V, V_B = 3,3 V. Cât e U_AB? Dar U_BA?*

U_AB = 5 − 3,3 = **1,7 V**. U_BA = 3,3 − 5 = **−1,7 V**. Dacă schimbi ordinea punctelor, se schimbă semnul; același lucru îl vezi pe multimetru când inversezi sondele.

### A.2 Întrebarea 2 {#raspuns-2}

*Într-un nod intră 12 mA și 3 mA. Pe o ramură ies 10 mA. Cât iese pe a doua?*

12 + 3 = 10 + I, deci I = **5 mA** (KCL).

### A.3 Întrebarea 3 {#raspuns-3}

*Cât face 1/4 + 1/6?*

Numitor comun 12: 3/12 + 2/12 = **5/12**.

### A.4 Întrebarea 4 {#raspuns-4}

*10 kΩ ‖ 10 kΩ ‖ 10 kΩ = ?*

Conductanțele se adună: 3 × (1/10) = 3/10, deci R_e = 10/3 ≈ **3,33 kΩ**. Regula generală: n rezistori egali în paralel dau R/n.

### A.5 Întrebarea 5 {#raspuns-5}

*Vrei 2,5 V dintr-un 5 V. Ce rezistori alegi și cât curent consumă divizorul dacă folosești 10 kΩ?*

Doi rezistori **egali** (R₂ = R₁). Cu 10 kΩ + 10 kΩ: I = 5 / 20 k = **0,25 mA**.

### A.6 Întrebarea 6 {#raspuns-6}

*Ai un divizor 470 kΩ + 470 kΩ și îl măsori cu un aparat de 10 MΩ. Te poți baza pe citire?*

Raportul e 10 MΩ / 470 kΩ ≈ 21, sub pragul de ~100×. **Nu e de încredere**: R₂ ‖ R_L ≈ 449 kΩ, deci citești cu ~2,3% mai puțin decât valoarea reală. Soluția: rezistențe mai mici sau un instrument cu impedanță de intrare mai mare.

---

- ⬅️ [Sesiunea 2: Ce se mișcă de fapt printr-un fir](/ro/sessions/embedded-hil/session-2)
- ➡️ **Sesiunea următoare:** [Sesiunea 4: Unități, prefixe, ordine de mărime, logaritmi și decibeli](/ro/sessions/embedded-hil/session-4)
