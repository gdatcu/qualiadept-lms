---
title: "Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX"
description: "explici creșterea și scăderea exponențială, numărul e și logaritmul natural ln; deduci și folosești ecuația încărcării RC (63 %, 86 %, 95 %, 99 %) și calcu"
---

# Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-11.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-11-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici creșterea și scăderea **exponențială**, numărul **e** și logaritmul natural **ln**;
- deduci și folosești ecuația încărcării **RC** (63 %, 86 %, 95 %, 99 %) și calculezi timpul până la un prag;
- explici cum măsoară aparatul **capacitatea** și de ce folosești REL sub 1 µF;
- explici cum lucrează **frecvențmetrul**: fereastra de numărare, eroarea de ±1 număr, sensibilitatea de intrare;
- citești **factorul de umplere** și știi că UT139C nu îi garantează o precizie;
- folosești corect butoanele **REL**, **HOLD** și **MIN/MAX** și le cunoști capcanele.
:::

Capitolul are trei părți. **Partea A** închide ultima datorie matematică amânată: **exponențiala, numărul e și logaritmul natural**. Cu ele explicăm, în sfârșit, formula lui Q(t) din [Sesiunea 1](/ro/sessions/embedded-hil/session-1), încărcarea unui condensator prin rezistor și formula exactă a diodei din [Sesiunea 10](/ro/sessions/embedded-hil/session-10). **Partea B** aplică totul pe funcțiile aparatului: capacitate, frecvență și factor de umplere. **Partea C** explică butoanele care nu măsoară nimic nou, dar schimbă ce vezi: REL, HOLD și MIN/MAX.

> **📋 Sursa datelor**
>
> Domeniile și precizia la capacitate și frecvență, recomandarea REL sub 1 µF, capacitatea internă afișată fără intrare, cerințele de amplitudine pe funcția Hz, limita de 100 kHz la factorul de umplere, comportamentul butoanelor REL, HOLD și MIN/MAX și dezactivarea opririi automate în MIN/MAX vin din **manualul UT139A/B/C**. Metodele interne (curent constant la capacitate, fereastră de numărare la frecvență) sunt cele **tipice**; UNI-T nu le publică.

**🆕 Concepte noi:** creștere și scădere exponențială · numărul e · funcția exponențială eˣ · logaritmul natural ln · derivata lui eˣ · ecuația încărcării RC · procentele de 63 %, 86 %, 95 %, 99 % · timpul de înjumătățire · timpul până la un prag · ecuația lui Shockley · tensiunea termică U_T, constanta lui Boltzmann, kelvinul · condensatorul cu plăci, permitivitatea · condensatoare ceramice și electrolitice, polaritatea · condensatoare în paralel și în serie · măsurarea capacității cu curent constant · capacitatea parazită a aparatului · frecvențmetrul: comparator, histerezis, fereastră de numărare · eroarea de ±1 număr · sensibilitatea de intrare · factorul de umplere pe aparat · modul relativ REL · HOLD · MIN/MAX și MAX−MIN

> 💡 Știai că? Această sesiune este **Capitolul 1.5** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Exponențiala, e și ln**

## Capitolul 1: Creșterea exponențială: când schimbarea e proporțională cu ce ai deja {#capitolul-1}

Până acum am văzut două feluri de schimbare. **Liniară:** aceeași cantitate adăugată la fiecare pas (apometrul din [Sesiunea 1](/ro/sessions/embedded-hil/session-1): +12 litri pe minut). **Proporțională:** la fiecare pas se adaugă **un procent din ce ai deja**. Al doilea fel se numește **exponențial**.

::: tip 💡 Analogia QualiAdept: dobânda compusă

Depui 1 leu cu dobândă de 100 % pe an. Dacă dobânda se adaugă o dată pe an, ai 2 lei. Dacă se adaugă de două ori (câte 50 %), ai 1,5 × 1,5 = 2,25 lei, pentru că a doua oară primești dobândă și la dobânda de la prima oară. Lunar: (1 + 1/12)¹² ≈ 2,613 lei. Zilnic: ≈ 2,7146 lei. Cu cât se adaugă mai des, cu atât suma crește, dar **nu la infinit**: se apropie de un număr fix.

:::

## Capitolul 2: Numărul e {#capitolul-2}

![Fig. 1 — Stânga: dobânda compusă tot mai des se apropie de e. Mijloc: eˣ și ln x sunt oglindite față de dreapta y = x. Dreapta: scăderea exponențială](/images/sessions/embedded-hil/m1/fig58_exponentiala.png)
<span class="image-caption">**Fig. 1** — Stânga: dobânda compusă tot mai des se apropie de e. Mijloc: eˣ și ln x sunt oglindite față de dreapta y = x. Dreapta: scăderea exponențială</span>

Numărul spre care se apropie suma, când dobânda se adaugă „continuu” (infinit de des), e o constantă a matematicii, ca π:

```text
e = lim (n → ∞) (1 + 1/n)ⁿ ≈ 2,71828…
```

Se citește „e este limita lui unu plus unu supra n, totul la puterea n, când n tinde la infinit” (limita din [Sesiunea 1](/ro/sessions/embedded-hil/session-1)). În Python: `math.e`.

## Capitolul 3: Funcția exponențială eˣ și de ce e specială {#capitolul-3}

**eˣ** („e la x”, în cod `math.exp(x)`) e puterea cu baza e. Toate regulile puterilor din [Sesiunea 4](/ro/sessions/embedded-hil/session-4) rămân valabile: eᵃ · eᵇ = eᵃ⁺ᵇ, e⁰ = 1, e⁻ˣ = 1 / eˣ.

::: info 🧠 Proprietatea care o face unică

**Derivata lui eˣ este tot eˣ** ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)). În cuvinte: în orice punct, **panta curbei e egală cu valoarea ei**. Asta e exact definiția creșterii „proporționale cu ce ai”. De aceea e apare singur peste tot unde viteza de schimbare a unei mărimi depinde de mărimea însăși: încărcarea condensatoarelor, răcirea cafelei, curentul prin diodă, dezintegrarea radioactivă.

:::

**Scăderea exponențială e^(−t/τ)** (panoul din dreapta) e varianta în care **ce scade e proporțional cu ce a mai rămas**. După fiecare interval τ („tau”, constanta de timp din [Sesiunea 6](/ro/sessions/embedded-hil/session-6)), rămâne aceeași fracțiune:

```text
e⁻¹ ≈ 0,368        →        după τ: 36,8 % · după 2τ: 13,5 % · după 3τ: 5,0 % · după 5τ: 0,7 %
```

De aici vine regula „după ~5τ e gata” din [Sesiunea 6](/ro/sessions/embedded-hil/session-6): rămâne sub 1 % din distanța inițială.

## Capitolul 4: Logaritmul natural ln {#capitolul-4}

În [Sesiunea 4](/ro/sessions/embedded-hil/session-4), logaritmul în bază 10 răspundea la întrebarea „la ce putere ridic 10?”. **Logaritmul natural**, notat **ln**, pune aceeași întrebare cu baza e:

```text
ln(x) = y      înseamnă exact același lucru ca      eʸ = x
```

Se citește „logaritm natural din x”. În cod: `math.log(x)` (atenție: în Python, `log` fără bază înseamnă **ln**, iar `log10` e logaritmul zecimal). Graficul din mijloc arată că eˣ și ln x sunt **oglindite** față de dreapta y = x: sunt operații inverse.

| Valoare de reținut | De ce contează |
|---|---|
| ln 1 = 0 | e⁰ = 1 |
| ln e = 1 | e¹ = e |
| ln 2 ≈ 0,693 | timpul de înjumătățire (secțiunea 5) |
| ln 10 ≈ 2,303 | conversia între ln și log: ln x = 2,303 · log x |

Regulile logaritmilor din [Sesiunea 4](/ro/sessions/embedded-hil/session-4) sunt aceleași: ln(a · b) = ln a + ln b, ln(aⁿ) = n · ln a.

## Capitolul 5: Încărcarea RC: de unde vine formula {#capitolul-5}

Un condensator C se încarcă de la o sursă U printr-un rezistor R. Derivarea folosește doar ce știi deja:

- **Curentul prin rezistor** (Ohm, [Sesiunea 2](/ro/sessions/embedded-hil/session-2)), cu u = tensiunea de pe condensator în acest moment: i = (U − u) / R. Pe rezistor cade „ce a mai rămas până la U” (KVL, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)).
- **Curentul prin condensator** ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): i = C · du/dt.
- E același curent (serie), deci: C · du/dt = (U − u) / R, adică **du/dt = (U − u) / (R · C) = (U − u) / τ**.

**În cuvinte:** viteza cu care crește tensiunea e proporțională cu **distanța rămasă până la țintă**. E exact situația „schimbare proporțională cu ce a rămas” din secțiunea 3, iar soluția e o exponențială:

```text
încărcare:  u(t) = U · (1 − e^(−t/τ))          descărcare:  u(t) = U₀ · e^(−t/τ)          τ = R · C
```

![Fig. 2 — Stânga: încărcarea și descărcarea RC, cu procentele la fiecare τ. Dreapta: viteza de creștere e mereu proporțională cu distanța rămasă](/images/sessions/embedded-hil/m1/fig59_rc.png)
<span class="image-caption">**Fig. 2** — Stânga: încărcarea și descărcarea RC, cu procentele la fiecare τ. Dreapta: viteza de creștere e mereu proporțională cu distanța rămasă</span>

| Timp | Încărcare: cât s-a umplut | Descărcare: cât a rămas |
|---|---|---|
| τ | 63,2 % | 36,8 % |
| 2τ | 86,5 % | 13,5 % |
| 3τ | 95,0 % | 5,0 % |
| 5τ | 99,3 % | 0,7 % |

::: tip 💡 Analogia QualiAdept: cafeaua care se răcește

Cafeaua fierbinte se răcește repede la început, apoi tot mai încet: căldura pleacă proporțional cu diferența de temperatură față de cameră. Când e aproape de temperatura camerei, abia se mai schimbă. Condensatorul se încarcă exact așa: repede cât e departe de U, încet când e aproape.

:::

### 5.1 Datoria din Sesiunea 1, plătită

În [Sesiunea 1](/ro/sessions/embedded-hil/session-1) am folosit curba **Q(t) = 10 · (1 − e^(−t/2)) mC** fără s-o explicăm. Acum se citește direct: e încărcarea RC a unui condensator care ajunge la **10 mC**, cu **τ = 2 s**. Verificare: la t = τ = 2 s, Q = 10 × (1 − 0,368) = **6,32 mC** (63,2 %), iar curentul, derivata, e I = 5 · e^(−t/2) mA, adică **1,839 mA** la t = 2 s: exact valoarea calculată atunci cu secantele.

### 5.2 Cât durează până la un prag

Rezolvi ecuația încărcării pentru t (cântarul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2), apoi ln):

```text
u / U = 1 − e^(−t/τ)    →    e^(−t/τ) = (U − u) / U    →    −t/τ = ln((U − u) / U)
t = τ · ln( U / (U − u) )
```

**Exemplu:** un circuit RC cu τ = 10 ms (de exemplu 10 kΩ și 1 µF, valori tipice pentru rețeaua RC de pe pinul EN/reset al multor plăci ESP32; verifici pe schema plăcii tale în Modulul 4), încărcat la 3,3 V. Cât durează până ajunge la 2,5 V?

```text
t = 10 ms · ln(3,3 / 0,8) = 10 ms · 1,417 ≈ 14,2 ms
```

**Timpul de înjumătățire** (până la 50 %): t = τ · ln 2 ≈ **0,693 · τ**.

## Capitolul 6: Formula exactă a diodei (datoria din Sesiunea 10) {#capitolul-6}

În [Sesiunea 10](/ro/sessions/embedded-hil/session-10) am văzut că, pe scală logaritmică, curentul prin diodă crește de 10 ori la fiecare ~60 mV. Formula care descrie asta e **ecuația lui Shockley**:

```text
I = I_S · ( e^(U / (n · U_T)) − 1 )
```

| Simbol | Ce e |
|---|---|
| I_S | curentul de saturație: un curent minuscul (de ordinul fA–nA), caracteristic fiecărei diode |
| n | factorul de idealitate: 1 pentru joncțiunea ideală, de obicei 1–2 la diodele reale |
| U_T | **tensiunea termică**: U_T = k · T / q |
| k | constanta lui Boltzmann, 1,381 × 10⁻²³ J/K: leagă temperatura de energia unei particule |
| T | temperatura absolută, în **kelvin** (K = °C + 273,15) |
| q | sarcina electronului, 1,602 × 10⁻¹⁹ C ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)) |

**U_T la 27 °C (300 K):** 1,381 × 10⁻²³ × 300 / 1,602 × 10⁻¹⁹ ≈ **25,9 mV**.

**De unde vin cei 60 mV:** ca I să crească de 10 ori, exponentul trebuie să crească cu ln 10 (secțiunea 4). Deci tensiunea trebuie să crească cu n · U_T · ln 10 = 1 × 25,9 mV × 2,303 ≈ **59,5 mV** pentru n = 1, exact valoarea din [Sesiunea 10](/ro/sessions/embedded-hil/session-10). Pentru o diodă reală cu n ≈ 1,9, pasul e ≈ 113 mV.

**Exemplu:** dioda din [Sesiunea 10](/ro/sessions/embedded-hil/session-10) (n = 1,9) are 1 mA la 0,62 V. La 0,70 V: I = 1 mA · e^(0,08 / (1,9 × 0,0259)) = 1 mA · e^1,63 ≈ **5,1 mA**. Doar 80 mV în plus și de cinci ori mai mult curent.

::: details 🔬 De ce scade U_F cu temperatura

U_T crește cu temperatura, ceea ce ar crește U_F. Dar I_S crește mult mai repede (se dublează la fiecare câteva grade), iar efectul lui câștigă. Rezultatul net, pentru siliciu: aproximativ −2 mV/°C, valoarea tipică din [Sesiunea 10](/ro/sessions/embedded-hil/session-10).

:::

---

**📘 Partea B — Capacitate, frecvență, factor de umplere**

## Capitolul 7: Condensatorul {#capitolul-7}

Din [Sesiunea 6](/ro/sessions/embedded-hil/session-6): capacitatea e C = Q / U, câtă sarcină „ține” un obiect pentru fiecare volt. Un **condensator** e o componentă făcută special pentru asta: **două plăci conductoare separate de un izolator** (numit dielectric).

![Fig. 3 — Stânga: condensatorul cu plăci și câmpul dintre ele. Dreapta: capacitățile tipice de pe banc acoperă 10 ordine de mărime](/images/sessions/embedded-hil/m1/fig60_condensator.png)
<span class="image-caption">**Fig. 3** — Stânga: condensatorul cu plăci și câmpul dintre ele. Dreapta: capacitățile tipice de pe banc acoperă 10 ordine de mărime</span>

```text
C = ε₀ · ε_r · A / d
```

| Simbol | Ce e | Efect |
|---|---|---|
| A | aria plăcilor (m²) | plăci mai mari → mai multă sarcină la aceeași tensiune |
| d | distanța dintre plăci (m) | plăci mai apropiate → câmp mai mare la aceeași tensiune (E = U/d, [Sesiunea 1](/ro/sessions/embedded-hil/session-1)) → mai multă sarcină |
| ε₀ | permitivitatea vidului, 8,854 × 10⁻¹² F/m | constantă a naturii |
| ε_r | permitivitatea relativă a izolatorului | aer ≈ 1; ceramicile pentru condensatoare: de la zeci la mii |

**Exemplu:** două plăci de 1 cm² (10⁻⁴ m²) la 1 mm (10⁻³ m), în aer: C = 8,854 × 10⁻¹² × 10⁻⁴ / 10⁻³ ≈ **0,89 pF**. De aceea capacitățile „accidentale” (între două fire, între două rânduri de breadboard) sunt de ordinul picofarazilor. Un condensator ceramic de 100 nF are de 100 000 de ori mai mult: zeci de straturi foarte subțiri, cu o ceramică de permitivitate mare.

::: tip 💡 Analogia QualiAdept: găleata (din Sesiunea 6), acum cu formă

Aria plăcilor e lățimea găleții, iar dielectricul e cât de „încăpătoare” e: o ceramică cu ε_r mare e ca o găleată care ține de o mie de ori mai multă apă la același nivel.

:::

### 7.1 Tipurile de pe banc

| Tip | Valori tipice | Polaritate | Ce să știi |
|---|---|---|---|
| ceramic (MLCC) | pF … zeci de µF | nu | cod din 3 cifre, în pF ([Sesiunea 4](/ro/sessions/embedded-hil/session-4): 104 = 100 nF); toleranțe largi; capacitatea poate scădea mult sub tensiune continuă (efect specific ceramicilor de permitivitate mare) |
| electrolitic (aluminiu) | 1 µF … mii de µF | **da**: bandă cu „−” pe catod | montat invers se poate umfla sau deteriora; toleranțe largi (adesea ±20 %) |

### 7.2 Condensatoare în paralel și în serie (invers decât rezistorii)

- **În paralel:** aceeași tensiune U pe toate, iar sarcinile se adună (KCL, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)): Q = Q₁ + Q₂ = (C₁ + C₂) · U. Deci **C_e = C₁ + C₂**. E ca și cum ai mări aria plăcilor.
- **În serie:** aceeași sarcină Q pe toate, iar tensiunile se adună (KVL): U = Q/C₁ + Q/C₂. Deci **1/C_e = 1/C₁ + 1/C₂**, adică „produs supra sumă”, ca la rezistorii în paralel ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)).

> **🔧 De ce contează la măsurare**
>
> Pe o placă, condensatoarele de decuplare dintre 3V3 și GND sunt toate **în paralel**. Măsurate în circuit, apar ca **suma** lor (plus orice altceva legat acolo). Un singur condensator se măsoară corect doar scos din circuit.

## Capitolul 8: Cum măsoară aparatul capacitatea {#capitolul-8}

### 8.1 Metoda tipică: curent constant și cronometru

Din i = C · du/dt ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): dacă împingi un curent **constant** I într-un condensator, tensiunea crește **liniar**, cu panta I / C. Aparatul măsoară cât durează până tensiunea crește cu o valoare cunoscută ΔU:

```text
C = I · Δt / ΔU
```

![Fig. 4 — Stânga: la curent constant, timpul de încărcare e proporțional cu capacitatea. Dreapta: capacitatea internă afișată fără nimic contează la valori mici](/images/sessions/embedded-hil/m1/fig61_masurare_c.png)
<span class="image-caption">**Fig. 4** — Stânga: la curent constant, timpul de încărcare e proporțional cu capacitatea. Dreapta: capacitatea internă afișată fără nimic contează la valori mici</span>

**Consecința:** cu cât capacitatea e mai mare, cu atât măsurarea durează mai mult. Exemplu ilustrativ: cu 10 µA și ΔU = 1 V, un condensator de 100 µF are nevoie de 100 µF × 1 V / 10 µA = **10 s**. Manualul spune exact asta: la condensatoare mari, măsurarea poate dura câteva secunde.

### 8.2 Domeniile și precizia (UT139C)

| Domeniu | Rezoluție | Precizie (manual) |
|---|---|---|
| 9,999 nF | 1 pF | ±(4 % + 10), **în modul REL** |
| 99,99 nF … 999,9 µF | 10 pF … 0,1 µF | ±(4 % + 5) |
| 9,999 mF … 99,99 mF | 1 µF … 10 µF | ±10 % (până la 2 mF) |

Afișajul are aici **9999 count** ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)). Precizia de ±4 % e mult mai slabă decât la tensiune, dar comparabilă cu toleranțele condensatoarelor obișnuite.

### 8.3 Capacitatea internă și modul REL

Manualul spune că **fără nimic la borne, aparatul afișează o valoare fixă**: capacitatea internă a bornelor, sondelor și circuitului de intrare. Ea se adună (în paralel) la condensatorul măsurat. Pentru condensatoare **sub 1 µF**, manualul recomandă **modul REL** (secțiunea 11): aduci valoarea afișată fără condensator la zero, iar aparatul o scade automat. La 1 nF, o capacitate internă de câteva zeci de pF înseamnă o eroare de câteva procente; la 100 nF e neglijabilă.

### 8.4 Siguranța: descarcă înainte

Un condensator poate rămâne încărcat după ce scoți alimentarea. Manualul cere **descărcarea tuturor sarcinilor reziduale înainte de măsurare**. Cât de multă energie are? W = ½ · C · U² ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)): un electrolitic de 100 µF la 5 V ține ½ × 10⁻⁴ × 25 = **1,25 mJ**. Nu e periculos pentru tine la 5 V, dar descărcat direct în bornele aparatului poate produce o citire falsă sau poate solicita protecția PTC.

**Cum îl descarci:** printr-un rezistor (de exemplu 100 Ω), nu prin scurtcircuitarea terminalelor cu o șurubelniță. Cu 100 Ω și 100 µF, τ = 10 ms, deci în ~50 ms e descărcat, iar curentul de vârf e doar 5 V / 100 Ω = 50 mA. Verifici apoi pe DCV că tensiunea e ≈ 0.

::: danger ⚠️ Capcană

Manualul afișează **OL** când condensatorul e în scurtcircuit sau depășește domeniul maxim. Un electrolitic străpuns poate arăta OL pe capacitate și o rezistență mică pe Ω.

:::

## Capitolul 9: Frecvențmetrul {#capitolul-9}

Pe poziția Hz, aparatul nu calculează RMS ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): **numără**.

![Fig. 5 — Principiul frecvențmetrului: comparatorul transformă semnalul în fronturi curate, iar aparatul numără fronturile dintr-o fereastră de timp cunoscută](/images/sessions/embedded-hil/m1/fig62_frecventmetru.png)
<span class="image-caption">**Fig. 5** — Principiul frecvențmetrului: comparatorul transformă semnalul în fronturi curate, iar aparatul numără fronturile dintr-o fereastră de timp cunoscută</span>

- **Comparatorul** transformă semnalul într-un dreptunghi: „sus” când semnalul trece de un prag, „jos” când coboară sub altul. Cele două praguri diferite se numesc **histerezis**: împiedică zgomotul să producă fronturi false când semnalul e aproape de prag.
- **Fereastra de numărare** (gate): aparatul numără fronturile N dintr-un interval T_gate cunoscut, măsurat cu ceasul lui intern:

```text
f = N / T_gate
```

**Eroarea de ±1 număr:** fereastra poate începe și se poate termina oriunde în perioadă, deci N poate ieși cu unu mai mult sau mai puțin. Eroarea relativă e 1 / N: mare la frecvențe mici (puține fronturi în fereastră), mică la frecvențe mari. De aceea specificația are și un termen în digiți.

| Specificație (manual UT139C) | Valoare |
|---|---|
| domeniu | 9,999 Hz … 9,999 MHz (9999 count) |
| precizie | ±(0,1 % + 4) |
| amplitudine minimă, ≤ 100 kHz | 100 mV RMS (maximum 20 V RMS) |
| 100 kHz – 1 MHz / 1–5 MHz / 5–10 MHz | ≥ 200 mV / ≥ 500 mV / ≥ 900 mV RMS |
| condiție | specificat pentru semnal **fără componentă DC** |
| siguranță | nu aplica peste 60 V DC sau 30 V AC |

![Fig. 6 — Stânga: amplitudinea necesară pe funcția Hz, după frecvență. Dreapta: factorul de umplere măsurat pe funcția %](/images/sessions/embedded-hil/m1/fig63_hz_duty.png)
<span class="image-caption">**Fig. 6** — Stânga: amplitudinea necesară pe funcția Hz, după frecvență. Dreapta: factorul de umplere măsurat pe funcția %</span>

**Exemplu:** un PWM de 1 000 Hz de pe un GPIO. Autorange alege domeniul de 9,999 kHz (pas de 1 Hz): incertitudinea = 0,001 × 1 000 + 4 × 1 = **±5 Hz**, adică ±0,5 %.

::: danger ⚠️ Semnalele cu DC de pe banc

Specificațiile de amplitudine sunt date pentru semnale **fără componentă DC**. Un PWM 0/3,3 V are o componentă DC ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Dacă pragurile comparatorului sunt în jurul lui 0 V și intrarea nu e cuplată AC, semnalul poate să nu fie numărat corect. Manualul nu spune cum e cuplată intrarea pe Hz, așa că **verifici**: măsori același PWM pe poziția Hz și pe ACV cu butonul Hz/% (manualul permite citirea frecvenței în timpul unei măsurări ACV). Dacă cele două citiri coincid și sunt stabile, ai încredere în ele.

:::

::: info 🧠 Ce nu poate verifica frecvențmetrul

±0,5 % înseamnă **5 000 ppm** ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)). Cristalul de 40 MHz al ESP32 are o toleranță de ordinul zecilor de ppm, de sute de ori mai fină decât poate vedea aparatul. Multimetrul îți confirmă că PWM-ul e „în jur de 1 kHz”, nu că ceasul plăcii e în specificație. Pentru asta ai nevoie de un instrument cu un ceas de referință mult mai precis (Modulul 7 discută ce poate și ce nu poate analizorul logic).

:::

## Capitolul 10: Factorul de umplere (%) {#capitolul-10}

Pe aceeași poziție, butonul **Hz/%** comută pe **factorul de umplere** D = t_on / T ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Din manual: domeniu **1 % … 99,9 %**, rezoluție **0,1 %**, măsurabil doar **până la 100 kHz**, iar **precizia nu e definită**.

::: danger ⚠️ „Precizie nedefinită” înseamnă: nu e oracol

Fără o specificație de precizie, o citire de 30,2 % nu poate fi folosită ca dovadă că PWM-ul are 30 % ± 1 %: nu știi cât de departe poate fi valoarea adevărată. E util pentru o verificare rapidă („PWM-ul s-a schimbat când am schimbat codul”), nu pentru o decizie de test. Pentru D măsurat cu o precizie cunoscută folosești analizorul logic (Modulul 7), unde precizia derivă din rata de eșantionare.

:::

> **🔧 Verificarea încrucișată cu DCV**
>
> Din [Sesiunea 1](/ro/sessions/embedded-hil/session-1): pe DCV, un PWM 0/3,3 V arată media U · D. Deci D ≈ U_DCV / U_sus, unde U_sus e nivelul înalt real, măsurat pe pin cu PWM la 100 % (sau pinul pus HIGH). Exemplu: 0,99 V / 3,30 V = **30 %**. Calculul are o precizie cunoscută (cea a DCV, [Sesiunea 8](/ro/sessions/embedded-hil/session-8)), deci e o a doua metodă, independentă, pentru aceeași mărime.

---

**📘 Partea C — Butoanele REL, HOLD și MIN/MAX**

![Fig. 7 — Aceeași tensiune care scade lent, văzută prin cele trei moduri: HOLD (înghețat), MAX/MIN (extremele citirilor), REL (diferența față de o referință)](/images/sessions/embedded-hil/m1/fig64_rel_hold_minmax.png)
<span class="image-caption">**Fig. 7** — Aceeași tensiune care scade lent, văzută prin cele trei moduri: HOLD (înghețat), MAX/MIN (extremele citirilor), REL (diferența față de o referință)</span>

## Capitolul 11: REL: măsurarea relativă {#capitolul-11}

Apeși **REL** și valoarea afișată în acel moment devine **referința**. De acum, aparatul afișează **diferența** dintre citire și referință (pe afișaj apare simbolul de măsurare relativă). A doua apăsare iese din mod. Manualul precizează că REL **trece automat pe domeniu manual**.

```text
afișat = citirea actuală − referința
```

| Utilizare | Cum | Legătura |
|---|---|---|
| decalajul de zero la Ω | sondele în scurt → REL → măsori | [Sesiunea 10](/ro/sessions/embedded-hil/session-10): rezistența sondelor |
| capacitatea internă la C mic | fără condensator → REL → îl conectezi | manual: recomandat sub 1 µF |
| sortarea componentelor | REL pe un rezistor de referință, apoi măsori ceilalți | vezi direct abaterea în ohmi |
| deriva unei tensiuni | REL la start, apoi urmărești Δ | figura: −2 mV pe secundă |

::: danger ⚠️ Capcană

Pentru că REL fixează domeniul, o valoare care crește peste domeniul fixat dă **OL**. Și REL nu îmbunătățește precizia: scade o constantă, nu elimină incertitudinea fiecărei citiri ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)).

:::

## Capitolul 12: HOLD: îngheață afișajul {#capitolul-12}

**HOLD** blochează valoarea afișată (apare „H”); a doua apăsare deblochează. E util când nu poți privi aparatul în timp ce ții sondele pe un punct greu accesibil.

::: danger ⚠️ HOLD uitat e o informație veche

Cu HOLD activ, afișajul **nu se mai schimbă**, orice ai măsura. Dacă uiți „H” pe afișaj, poți crede că un punct e la 0 V, deși valoarea e de acum câteva minute. Uită-te după „H” înainte de fiecare citire importantă. E echivalentul unui cache care nu s-a invalidat: datele arată plauzibil și sunt greșite.

:::

## Capitolul 13: MIN/MAX: extremele citirilor {#capitolul-13}

Apăsarea **MAX/MIN** trece aparatul pe domeniu manual și începe înregistrarea: afișează maximul, la apăsări repetate minimul și apoi **MAX − MIN** (manual). Apăsarea lungă (≥ 2 s) iese din mod. Manualul precizează că în acest mod **oprirea automată e dezactivată**, deci poți lăsa aparatul să urmărească o mărime ore întregi.

**Ce prinde și ce nu prinde** (legătura cu [Sesiunea 9](/ro/sessions/embedded-hil/session-9)):

- Prinde **extremele citirilor**, iar o citire e o medie pe câteva sute de milisecunde (2–3 citiri pe secundă). În figură, căderea de 1,5 s de la t ≈ 30 s e prinsă de MIN.
- **Nu prinde** evenimente mai scurte decât o fereastră de citire: un glitch de 1 ms pe alimentare se „topește” în medie (la fel ca vârfurile de Wi-Fi din [Sesiunea 9](/ro/sessions/embedded-hil/session-9)).
- **MAX − MIN** e un fel de „vârf-la-vârf” ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)) al variațiilor lente: deriva unei surse, descărcarea unei baterii, încălzirea unui regulator.

## Capitolul 14: Pe banc și unghiul QA {#capitolul-14}

> **🔧 Pe banc: experimente**
>
> | Experiment | Ce faci | Predicția |
> |---|---|---|
> | 1. Capacitatea internă | Poziția C, nimic la borne (sondele în aer, fixe). Notează valoarea; apasă REL. | câteva zeci de pF (valoarea ta în checklist); după REL, ≈ 0 |
> | 2. Un ceramic 104 | În modul REL, măsoară un condensator 104. | 100 nF în toleranța lui (adesea ±10–20 %), cu ±(4 % + 5) de la aparat |
> | 3. Paralel și serie | Două condensatoare egale, întâi în paralel, apoi în serie, pe breadboard. | paralel: dublu; serie: jumătate (invers față de rezistori) |
> | 4. Constanta RC cu ochii tăi | 100 µF (respectă polaritatea) + 10 kΩ de la 3 V (două baterii AA); măsoară cu DCV tensiunea pe condensator și pornește un cronometru la conectare. | τ = 1 s: ~63 % (≈1,9 V) după 1 s, ~95 % după 3 s; descarcă apoi prin rezistor |
> | 5. HOLD și MIN/MAX | O baterie AA pe DCV cu MIN/MAX, apoi pune 100 Ω pe ea câteva secunde. | MIN prinde căderea sub sarcină (rezistența internă a bateriei) |
> | 6. Frecvență și duty (după Modulul 4) | PWM 1 kHz cu D = 30 % de pe un GPIO: Hz, %, apoi DCV. | 1 000 ± 5 Hz; % în jur de 30 (fără precizie); DCV ≈ 0,99 V |

#### 🕵️ Ochiul de Tester

- **Precizie nedefinită = test invalid ca oracol.** O mărime fără incertitudine specificată poate fi folosită pentru observație sau triaj, nu pentru verdictul unui test. Dacă o cerință spune „D = 30 % ± 1 %”, metoda de verificare trebuie să aibă o incertitudine cunoscută, mult sub 1 %.
- **Două metode independente pentru aceeași mărime.** D din funcția % și D din DCV / U_sus sunt două căi diferite. Când coincid, ai încredere; când nu, ai învățat ceva despre instrument sau despre semnal. E același principiu ca validarea unui rezultat de test prin două surse (de exemplu UI și API).
- **Formula ca oracol.** Experimentul RC are un oracol calculat: u(τ) = 0,632 · U. O abatere mare înseamnă un rezistor sau un condensator în afara toleranței, sau un montaj greșit, nu „noroc”. Același raționament se aplică la timeout-uri în teste asincrone: poți calcula cât ar trebui să dureze un proces exponențial (încărcare, răcire, convergență) și alegi pragul de timp pe calcul, nu pe încercări.
- **Starea instrumentului face parte din rezultat.** REL, HOLD și MIN/MAX schimbă ce înseamnă cifra de pe afișaj. Într-un log de test, „1,25 V” fără să știi că aparatul era în REL e o dată coruptă.

## Capitolul 15: Recapitulare și verificare 🎯 {#capitolul-15}

### 15.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare UT139C | Unde |
|---|---|---|---|
| e | limita dobânzii compuse continuu | e ≈ 2,71828 | [Capitolul 7](#capitolul-7) |
| eˣ | panta = valoarea | d(eˣ)/dt = eˣ | [Capitolul 3](#capitolul-3) |
| ln | inversul lui eˣ | ln 2 ≈ 0,693; ln 10 ≈ 2,303 | [Capitolul 4](#capitolul-4) |
| Încărcarea RC | viteza ∝ distanța rămasă | u = U·(1 − e^(−t/τ)); τ = RC; 63 % la τ | [Capitolul 5](#capitolul-5) |
| Timp până la prag | rezolvi cu ln | t = τ · ln(U / (U − u)) | [Capitolul 5](#capitolul-5) |
| Shockley | curentul diodei, exponențial | I = I_S·(e^(U/(n·U_T)) − 1); U_T ≈ 25,9 mV | [Capitolul 6](#capitolul-6) |
| Condensatorul | plăci + dielectric | C = ε₀ · ε_r · A / d | [Capitolul 7](#capitolul-7) |
| C în paralel / serie | invers față de rezistori | C₁ + C₂  /  produs supra sumă | [Capitolul 7](#capitolul-7) |
| Măsurarea C | curent constant, timp ∝ C | C = I·Δt/ΔU; ±(4 % + 5); REL sub 1 µF | [Capitolul 11](#capitolul-11) |
| Frecvențmetrul | numără fronturi într-o fereastră | f = N/T_gate; ±(0,1 % + 4); ≥ 100 mV RMS | [Capitolul 9](#capitolul-9) |
| Factorul de umplere | doar indicativ | 1–99,9 %; ≤ 100 kHz; precizie nedefinită | [Capitolul 10](#capitolul-10) |
| REL | afișează diferența față de referință | domeniu fixat; nu îmbunătățește precizia | [Capitolul 11](#capitolul-11) |
| HOLD | îngheață afișajul | „H” pe afișaj | [Capitolul 12](#capitolul-12) |
| MIN/MAX | extremele citirilor lente | MAX, MIN, MAX − MIN; fără oprire automată | [Capitolul 13](#capitolul-13) |

### 15.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Ce diferență e între o creștere liniară și una exponențială? Dă câte un exemplu de pe banc. [→ răspuns](#raspuns-1)

2\. Cât face ln(e³)? Dar e^(ln 5)? [→ răspuns](#raspuns-2)

3\. Un condensator de 47 µF se încarcă printr-un rezistor de 10 kΩ. Cât e τ și după cât timp e „practic plin”? [→ răspuns](#raspuns-3)

4\. Același circuit, de la 3,3 V. După cât timp ajunge la 1,65 V? [→ răspuns](#raspuns-4)

5\. De ce încărcarea RC încetinește pe măsură ce se apropie de U? [→ răspuns](#raspuns-5)

6\. Verifică pasul de 59,5 mV pe decadă din formula lui Shockley. [→ răspuns](#raspuns-6)

7\. Ai două condensatoare de 100 nF. Ce capacitate dau în paralel și în serie? [→ răspuns](#raspuns-7)

8\. Fără nimic la borne, aparatul arată 0,032 nF pe poziția C. Măsori apoi un condensator „1 nF” și citești 1,045 nF. Cât e, de fapt? [→ răspuns](#raspuns-8)

9\. De ce durează câteva secunde măsurarea unui condensator de 1 000 µF? [→ răspuns](#raspuns-9)

10\. Măsori un PWM de 2 kHz pe funcția Hz. Ce incertitudine ai și poți verifica astfel toleranța de ±20 ppm a cristalului? [→ răspuns](#raspuns-10)

11\. Funcția % arată 49,7 %. Poți raporta „D = 50 % ± 0,5 %, conform”? [→ răspuns](#raspuns-11)

12\. Ai lăsat aparatul în MIN/MAX peste noapte pe o baterie cu o sarcină. Ce afli dimineața și ce NU afli? [→ răspuns](#raspuns-12)

### 15.3 Ce urmează

În [Sesiunea 12: Incertitudine, categorii CAT și mentenanță](/ro/sessions/embedded-hil/session-12) folosești direct ce ai învățat aici.

## Capitolul Bonus: Valori reținute și numărători care se umplu 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
HOLD îngheață o valoare care, după câteva secunde, nu mai e cea actuală. Frecvențmetrul numără fronturi, iar orice numărător are un număr finit de cifre. Ambele idei par mărunte pe un multimetru de mână. În incidentele de mai jos au decis soarta unui aparat de aterizare și au stat la baza unei directive de siguranță pentru avioane de linie.
:::

### B.1 Modulul Schiaparelli pe Marte (19 octombrie 2016)

Schiaparelli, modulul demonstrativ al misiunii ExoMars, trebuia să testeze aterizarea pe Marte. Parașuta s-a deschis normal, dar umflarea ei a pus modulul într-o rotație mai rapidă decât se aștepta, iar **unitatea de măsură inerțială (IMU)** a ajuns în **saturație**: viteza de rotație a depășit domeniul de măsură.

Raportul comisiei ESA arată că software-ul de navigație a **integrat valoarea de prag a saturației** cât timp a durat indicatorul de saturație. Rezultatul: o eroare mare de orientare, care, combinată cu măsurătorile radarului, a dus la calculul unei altitudini sub nivelul solului.

Modulul a „crezut” că a aterizat: a eliberat parașuta, a pornit motoarele doar 3 secunde în loc de 30 și a activat sistemele de sol. În realitate era în cădere liberă de la circa **3,7 km**, iar viteza estimată la impact a fost de aproximativ **540 km/h**.

**Legătura cu sesiunea:** o valoare saturată sau reținută, tratată ca măsurătoare actuală (HOLD și MIN/MAX, Capitolele 12–13), plus o integrală care adună eroarea (Sesiunea 1).

**Lecția pentru tester:** Când un senzor saturează, valoarea lui nu mai e o măsurătoare, ci o limită. Testează explicit ce face sistemul în saturație și cât timp mai crede o valoare reținută.

*Surse:* [ESA, „ExoMars 2016 — Schiaparelli Anomaly Inquiry” (DG-I/2017/546/TTN, 2017)](https://exploration.esa.int/web/mars/-/59176-exomars-2016-schiaparelli-anomaly-inquiry)

### B.2 Boeing 787 și numărătorul de 248 de zile (directiva FAA, 2015)

În 2015, autoritatea americană de aviație (FAA) a emis o directivă de navigabilitate pentru Boeing 787, după ce Boeing a identificat o problemă în testele de laborator. Un **numărător software** din unitățile de control ale generatoarelor (GCU) **se umple după 248 de zile** de alimentare continuă, iar unitatea trece în modul de siguranță (failsafe).

Dacă cele patru GCU principale fuseseră pornite în același timp, toate patru intrau în failsafe simultan: avionul pierdea **toată alimentarea în curent alternativ**, indiferent de faza de zbor. Directiva a impus o sarcină de mentenanță repetată: oprirea periodică a alimentării electrice a avionului.

Un calcul care se potrivește (dar nu apare în directivă): un numărător cu semn pe 32 de biți ajunge la 2³¹ = 2 147 483 648. Dacă ar număra sutimi de secundă, s-ar umple după 2 147 483 648 / 100 / 86 400 ≈ **248,6 zile**.

**Legătura cu sesiunea:** frecvențmetrul numără fronturi într-o fereastră de timp (Capitolul 9). Orice numărător are o capacitate finită; ai întâlnit-o și la contorul de impulsuri pe 16 biți al ESP32 (Modulul 5).

**Lecția pentru tester:** Numărătoarele au un capăt. Calculează când se umple fiecare (2ⁿ pași × durata unui pas) și testează explicit acel moment, de exemplu pornind numărătorul aproape de limită, în loc să aștepți 248 de zile.

*Surse:* [FAA, Airworthiness Directive 2015-09-07, „The Boeing Company Airplanes” (Federal Register, 2015)](https://public-inspection.federalregister.gov/2015-10066.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Ce diferență e între o creștere liniară și una exponențială? Dă câte un exemplu de pe banc.*

Liniară: se adaugă aceeași cantitate la fiecare pas (tensiunea pe un condensator încărcat cu curent constant). Exponențială: schimbarea e proporțională cu ce există sau cu ce a rămas (încărcarea RC, curentul diodei).

### A.2 Întrebarea 2 {#raspuns-2}

*Cât face ln(e³)? Dar e^(ln 5)?*

ln(e³) = **3** și e^(ln 5) = **5**: sunt operații inverse.

### A.3 Întrebarea 3 {#raspuns-3}

*Un condensator de 47 µF se încarcă printr-un rezistor de 10 kΩ. Cât e τ și după cât timp e „practic plin”?*

τ = 10⁴ × 47 × 10⁻⁶ = **0,47 s**. Practic plin după ~5τ ≈ **2,35 s** (99,3 %).

### A.4 Întrebarea 4 {#raspuns-4}

*Același circuit, de la 3,3 V. După cât timp ajunge la 1,65 V?*

1,65 V e jumătate: t = τ · ln 2 = 0,47 × 0,693 ≈ **0,33 s**.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce încărcarea RC încetinește pe măsură ce se apropie de U?*

Curentul de încărcare e (U − u)/R: pe măsură ce u se apropie de U, pe rezistor rămâne tot mai puțină tensiune, deci curentul și viteza de creștere (du/dt = i/C) scad.

### A.6 Întrebarea 6 {#raspuns-6}

*Verifică pasul de 59,5 mV pe decadă din formula lui Shockley.*

Ca I să crească ×10, exponentul U/(n·U_T) trebuie să crească cu ln 10 = 2,303. Pentru n = 1: ΔU = 2,303 × 25,85 mV ≈ **59,5 mV**.

### A.7 Întrebarea 7 {#raspuns-7}

*Ai două condensatoare de 100 nF. Ce capacitate dau în paralel și în serie?*

Paralel: **200 nF**. Serie: 100 × 100 / 200 = **50 nF**.

### A.8 Întrebarea 8 {#raspuns-8}

*Fără nimic la borne, aparatul arată 0,032 nF pe poziția C. Măsori apoi un condensator „1 nF” și citești 1,045 nF. Cât e, de fapt?*

1,045 − 0,032 = **1,013 nF**. Pentru valori sub 1 µF, manualul recomandă exact această scădere, făcută automat cu REL.

### A.9 Întrebarea 9 {#raspuns-9}

*De ce durează câteva secunde măsurarea unui condensator de 1 000 µF?*

Aparatul îl încarcă cu un curent mic și măsoară timpul; la curent constant, Δt = C · ΔU / I, deci timpul crește proporțional cu C.

### A.10 Întrebarea 10 {#raspuns-10}

*Măsori un PWM de 2 kHz pe funcția Hz. Ce incertitudine ai și poți verifica astfel toleranța de ±20 ppm a cristalului?*

Pe domeniul de 9,999 kHz (pas 1 Hz): ±(0,001 × 2 000 + 4) = **±6 Hz** (±0,3 % = 3 000 ppm). **Nu**: incertitudinea aparatului e de peste 100 de ori mai mare decât toleranța cristalului.

### A.11 Întrebarea 11 {#raspuns-11}

*Funcția % arată 49,7 %. Poți raporta „D = 50 % ± 0,5 %, conform”?*

**Nu**: manualul nu definește precizia factorului de umplere. Poți verifica independent cu DCV (D ≈ U_DCV / U_sus) sau cu analizorul logic.

### A.12 Întrebarea 12 {#raspuns-12}

*Ai lăsat aparatul în MIN/MAX peste noapte pe o baterie cu o sarcină. Ce afli dimineața și ce NU afli?*

Afli cea mai mică și cea mai mare citire (MAX − MIN = variația lentă), iar aparatul nu s-a oprit singur. Nu afli căderile mai scurte decât o fereastră de citire (sub câteva sute de ms) și nici când au avut loc.

---

- ⬅️ [Sesiunea 10: Rezistență, continuitate și diode](/ro/sessions/embedded-hil/session-10)
- ➡️ **Sesiunea următoare:** [Sesiunea 12: Incertitudine, categorii CAT și mentenanță](/ro/sessions/embedded-hil/session-12)
