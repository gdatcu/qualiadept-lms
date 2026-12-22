---
title: "Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC"
description: "măsori tensiunea DC și AC cu procedura corectă: domeniu, borne, polaritate; explici impedanța de intrare (~10 MΩ) ca pe un rezistor pus în paralel cu circu"
---

# Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-8-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- măsori tensiunea DC și AC cu procedura corectă: domeniu, borne, polaritate;
- explici **impedanța de intrare** (~10 MΩ) ca pe un rezistor pus în paralel cu circuitul măsurat;
- reduci orice circuit la **echivalentul Thévenin** (U_Th, R_Th) și calculezi eroarea de **loading**;
- explici de ce o intrare **flotantă** arată „tensiuni fantomă”;
- folosești domeniul de **mV** pentru căderi mici de tensiune;
- explici ce face ACV True RMS (45 Hz–1 kHz, CF ≤ 3) și ce înseamnă **cuplajul AC**;
- citești pe scurt o linie de precizie **±(% + digiți)**.
:::

În Modulul 0 am construit toate uneltele: media ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)), divizorul și loading effect ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)), prefixele ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)), RMS-ul și factorul de creastă ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Aici le aplicăm pe funcția cea mai folosită a aparatului: **măsurarea tensiunii**. La final știi ce face aparatul cu semnalul pe fiecare poziție, când poți avea încredere în cifră și cum o transformi într-un criteriu de test.

> **📋 Sursa datelor**
>
> Domeniile, rezoluțiile, impedanța de intrare, banda, factorul de creastă și condițiile de precizie vin din **manualul UT139A/B/C** (secțiunea Technical Index) și din **fișa seriei UT139**. Unde cele două diferă sau unde manualul tace, spunem explicit.

**🆕 Concepte noi:** polaritatea citirii · divizorul de intrare · impedanța · echivalentul Thévenin (U_Th, R_Th) · tensiunea în gol și curentul de scurtcircuit · corecția erorii de loading · intrarea flotantă și cuplajul capacitiv · tensiunea „fantomă” și LoZ · domeniul de mV · condensatorul de cuplaj (i = C · du/dt) · AC-only vs AC+DC · zona garantată a domeniului · citirea liniei de precizie ±(% + digiți) · guard band

> 💡 Știai că? Această sesiune este **Capitolul 1.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Ce înseamnă „a măsura tensiune” {#capitolul-1}

Din [Sesiunea 2](/ro/sessions/embedded-hil/session-2) și [Sesiunea 3](/ro/sessions/embedded-hil/session-3): tensiunea e **diferența de potențial dintre două puncte**. Aparatul măsoară exact asta: **V(sonda roșie) − V(sonda neagră)**, adică potențialul bornei V/Ω față de COM.

```text
U_afișat = V_roșu − V_negru
```

- **Voltmetrul se pune în paralel** ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)): atingi cele două puncte, fără să desfaci circuitul.
- **Sonda neagră e referința.** De obicei o pui pe GND, ca citirile să fie potențiale față de GND ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)).
- **Semnul minus** pe afișaj (manualul: simbolul de citire negativă) înseamnă că sonda roșie e la potențial **mai mic** decât cea neagră. Nu e o eroare: ai inversat sondele sau punctul chiar e negativ față de referință.

::: tip 💡 Analogia QualiAdept: altimetrul cu două capete

Aparatul e un altimetru care îți spune doar **cu cât e mai sus** vârful roșu față de cel negru. Dacă pui roșul mai jos, primești o diferență negativă. Pe DCV, semnul e informație; pe ACV, valoarea RMS e mereu pozitivă (pătratul din [Sesiunea 5](/ro/sessions/embedded-hil/session-5) a șters semnul).

:::

## Capitolul 2: Domeniile UT139C și divizorul de intrare {#capitolul-2}

| Funcție | Domenii UT139C (manual) | Rezoluție | Note |
|---|---|---|---|
| **DCV** | 60,00 mV · 600,0 mV · 6,000 V · 60,00 V · 600,0 V (+ 600 V) | 10 µV · 0,1 mV · 1 mV · 10 mV · 0,1 V | max. ±600 V la intrare |
| **ACV** | 60,00 mV · 600,0 mV · 6,000 V · 60,00 V · 600,0 V | aceleași | True RMS, max. 600 V RMS |
| **V.F.C** | 200,0 V – 600 V | 0,1 / 1 V | mod special pentru variatoare de turație; nu îl folosim |

![Fig. 1 — Lanțul de rezistori de la intrare (raporturi ilustrative): fiecare domeniu ia semnalul de pe altă „priză” a divizorului](/images/sessions/embedded-hil/m1/fig39_divizor_intrare.png)
<span class="image-caption">**Fig. 1** — Lanțul de rezistori de la intrare (raporturi ilustrative): fiecare domeniu ia semnalul de pe altă „priză” a divizorului</span>

Convertorul din [Sesiunea 7](/ro/sessions/embedded-hil/session-7) înțelege doar câteva sute de milivolți. Pentru tensiuni mai mari, aparatul folosește **un divizor de tensiune** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)) cu mai multe „prize”: pe domeniul de 6 V ia semnalul de pe priza care împarte la 10, pe 60 V de pe cea care împarte la 100 și așa mai departe. **Autorange** ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) înseamnă, fizic, **alegerea prizei**.

Rezistența **totală** a lanțului, de la borna V/Ω la COM, e cea pe care o „vede” circuitul tău: **~10 MΩ**. Ea e **impedanța de intrare**.

::: danger ⚠️ Capcană

Valorile rezistorilor din figură sunt **ilustrative**, alese să dea rapoarte rotunde. UNI-T nu publică schema; manualul confirmă doar totalul de aproximativ 10 MΩ.

:::

## Capitolul 3: Impedanța de intrare {#capitolul-3}

**Impedanța (Z)** e generalizarea rezistenței pentru semnale care variază: cât de mult se opune un circuit curentului **la o anumită frecvență**. În DC, impedanța e chiar rezistența. În AC, contează și efectele capacitive (un condensator lasă să treacă mai ușor semnalele rapide; vezi secțiunea 9).

Pentru UT139C, manualul dă pe tensiune o **impedanță de intrare de aproximativ 10 MΩ**, atât pe DCV cât și pe ACV. Asta înseamnă că, oriunde atingi cu sondele, pui **un rezistor de 10 MΩ în paralel** cu ce măsori. Curentul pe care îl ia aparatul de la o sursă de 3,3 V:

```text
I = U / R_in = 3,3 V / 10 MΩ = 0,33 µA
```

E foarte puțin, dar nu zero. Dacă e neglijabil sau nu depinde de circuitul din spatele punctului măsurat. Ca să răspundem precis, avem nevoie de un concept nou.

::: details 🔬 Pentru curioși: capacitatea de intrare

Pe lângă cei 10 MΩ, orice aparat are între borne și o mică **capacitate** (sondele, firele, circuitul de intrare), de obicei zeci sau sute de pF. UT139C nu o specifică. La frecvențe mari, această capacitate „scurtcircuitează” semnalul: e unul dintre motivele pentru care banda ACV se oprește la 1 kHz.

:::

## Capitolul 4: Echivalentul Thévenin: orice circuit, văzut din două puncte {#capitolul-4}

Din punctul de vedere al aparatului, **nu contează cât de complicat e circuitul**. Pentru orice circuit liniar (surse, rezistori), văzut din două borne A și B, există un echivalent foarte simplu: **o sursă ideală U_Th în serie cu un rezistor R_Th**. Rezultatul se numește **teorema lui Thévenin** (inginer francez, 1883).

![Fig. 2 — Divizorul din Sesiunea 3, văzut din bornele A–B, se comportă exact ca o sursă de 3 V în serie cu 6 kΩ](/images/sessions/embedded-hil/m1/fig40_thevenin.png)
<span class="image-caption">**Fig. 2** — Divizorul din Sesiunea 3, văzut din bornele A–B, se comportă exact ca o sursă de 3 V în serie cu 6 kΩ</span>

::: tip 💡 Analogia QualiAdept: API-ul unui serviciu

Clientul unui serviciu web nu vede baza de date, cache-ul sau microserviciile din spate. Vede doar **interfața**: ce răspunde și cât de repede se degradează sub sarcină. Echivalentul Thévenin e „interfața” unui circuit: **U_Th** spune ce tensiune dă când nu-i ceri nimic, iar **R_Th** spune cât de repede îi scade tensiunea când îi ceri curent.

:::

### 4.1 Cum afli cele două mărimi

- **U_Th = tensiunea în gol**: tensiunea dintre A și B când **nu e nimic legat** acolo. Pentru divizor: U_Th = 5 · 15 / 25 = **3 V** (formula divizorului, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)).
- **R_Th = rezistența văzută din A–B cu sursele „stinse”**: înlocuiești fiecare sursă de tensiune cu un fir și calculezi rezistența dintre A și B. Pentru divizor, cu sursa înlocuită de un fir, R₁ și R₂ ajung **în paralel** între A și B: R_Th = 10 k ‖ 15 k = 10·15/25 = **6 kΩ** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)).

O a doua definiție, măsurabilă, a lui R_Th: **tensiunea în gol împărțită la curentul de scurtcircuit** (curentul care ar trece dacă ai lega A direct de B):

```text
R_Th = U_gol / I_scurt
```

Verificare pe divizor: scurtcircuitezi A–B, deci R₂ e ocolit și curentul e 5 V / 10 kΩ = 0,5 mA. R_Th = 3 V / 0,5 mA = **6 kΩ**. Același rezultat.

::: info 🧠 R_Th = cât de „tare” e punctul măsurat

Un R_Th **mic** (miliohmi, ohmi) înseamnă un punct „tare”: tensiunea abia se mișcă oricât curent îi ceri. Ieșirea unui regulator (pinul 3V3, USB 5V) e un astfel de punct. Un R_Th **mare** (sute de kΩ, MΩ) înseamnă un punct „moale”: orice sarcină îl trage în jos. Divizoarele cu rezistori mari, ieșirile de senzori și pinii flotanți sunt puncte moi.

:::

## Capitolul 5: Loading effect, în forma generală {#capitolul-5}

Cu Thévenin, orice măsurătoare de tensiune devine **un singur divizor**: R_Th (al circuitului) în serie cu R_in (al aparatului), iar aparatul citește tensiunea de pe R_in:

```text
U_citit = U_Th · R_in / (R_Th + R_in)
```

**Eroarea relativă** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)):

```text
eroare = (U_citit − U_Th) / U_Th = − R_Th / (R_Th + R_in)
```

Pasul algebric: U_citit / U_Th − 1 = R_in/(R_Th+R_in) − (R_Th+R_in)/(R_Th+R_in) = −R_Th/(R_Th+R_in). Semnul minus arată că aparatul citește **mereu mai puțin** decât tensiunea reală.

![Fig. 3 — Eroarea de loading a UT139C în funcție de R_Th al punctului măsurat (axe logaritmice)](/images/sessions/embedded-hil/m1/fig41_loading_rth.png)
<span class="image-caption">**Fig. 3** — Eroarea de loading a UT139C în funcție de R_Th al punctului măsurat (axe logaritmice)</span>

| Punctul măsurat | R_Th | Eroarea cu 10 MΩ | Concluzie |
|---|---|---|---|
| pinul 3V3 / USB 5V (ieșire de regulator) | ordinul a 0,05 Ω | ≈ 0 | citire de încredere |
| divizor 10 k + 15 k | 6 kΩ | −0,06 % | neglijabil |
| orice punct cu R_Th ≤ 10 kΩ | ≤ 10 kΩ | ≤ 0,1 % | exact ce spune manualul |
| divizor 1 M + 1 M | 500 kΩ | −4,8 % | cifra „minte” vizibil |
| R_Th = 10 MΩ | 10 MΩ | −50 % | citești jumătate |

Regula practică din [Sesiunea 3](/ro/sessions/embedded-hil/session-3), acum cu un număr precis: **R_Th ≤ R_in / 100 = 100 kΩ** dă o eroare sub 1%. Manualul UT139C spune același lucru în varianta lui: sub ~10 kΩ, eroarea e de ordinul a 0,1% sau mai mică.

### 5.1 Corecția: dacă știi R_Th, poți recupera valoarea reală

Rearanjezi formula (cântarul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2)): înmulțești ambele părți cu (R_Th + R_in) și împarți la R_in:

```text
U_Th = U_citit · (R_Th + R_in) / R_in
```

**Exemplu:** pe divizorul 1 M + 1 M din [Sesiunea 3](/ro/sessions/embedded-hil/session-3) ai citit 1,571 V. R_Th = 500 kΩ, deci U_Th = 1,571 × 10,5 / 10 = **1,650 V**, exact valoarea adevărată.

::: danger ⚠️ Capcană

Corecția e doar atât de bună cât valorile pe care le pui în ea. R_in e „aproximativ 10 MΩ” (fără toleranță în manual), iar rezistorii au și ei toleranță. Pentru puncte moi, soluția robustă e să schimbi circuitul (rezistori mai mici) sau instrumentul, nu să corectezi la nesfârșit.

:::

## Capitolul 6: Intrarea flotantă: de ce aparatul „vede” tensiuni unde nu e nimic {#capitolul-6}

Manualul avertizează că pe domeniile de mV afișajul e **instabil cu intrarea în gol**, și se stabilizează (la cel mult 1 digit) după ce conectezi o sarcină. Explicația vine din secțiunea 4: o intrare de 10 MΩ în gol e un punct **extrem de moale**.

- Sondele și firele sunt mici antene. Prin **cuplaj capacitiv** (capacitatea dintre ele și instalația electrică din pereți sau corpul tău), culeg brum de 50 Hz și sarcini statice ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)).
- Cu R_Th uriaș, orice curent infim cules astfel produce o tensiune vizibilă pe cei 10 MΩ. Cifrele „plutesc”.
- Odată ce atingi un circuit real, R_Th scade la ohmi sau kΩ, iar tensiunea culeasă devine neglijabilă.

> **🔧 Același fenomen, pe un GPIO**
>
> Un pin al ESP32 configurat ca intrare **fără pull-up și fără pull-down** e și el flotant: are o impedanță foarte mare, deci citește 0 sau 1 la întâmplare, în funcție de ce culege din jur. Dacă îl măsori cu multimetrul, vezi o valoare care se plimbă. Pull-up-urile și pull-down-urile (Modulul 3) există exact ca să dea pinului un R_Th mic și o stare definită.

::: details 🔬 Tensiunea „fantomă” și LoZ

Într-o instalație electrică, un fir deconectat care trece pe lângă unul sub tensiune poate „arăta” zeci de volți pe un aparat de 10 MΩ, deși nu poate furniza niciun curent. Unele modele (în seria UT139, variantele **UT139E/S**, după fișa seriei) au un mod **LoZ** (low impedance) care pune intenționat o rezistență mică la intrare, ca tensiunile fantomă să dispară. **UT139C nu are LoZ.** Pe bancul nostru de 3,3–5 V nu ne trebuie, dar e bine să știi de ce există.

:::

## Capitolul 7: Domeniul de mV: când măsori căderi mici {#capitolul-7}

UT139C are pe DCV un domeniu de **60,00 mV**, cu o rezoluție de **10 µV** (manual). E făcut pentru tensiuni mici, pe care domeniul de 6 V nu le-ar „vedea” (pasul lui e 1 mV).

**La ce îl folosești pe banc:**

- **Căderea pe un contact sau pe un fir.** În [Sesiunea 2](/ro/sessions/embedded-hil/session-2) am spus că problemele unui fir DuPont vin aproape mereu din contact. Prin legea lui Ohm, 100 mA printr-un contact de 0,1 Ω produc 100 mA × 0,1 Ω = **10 mV**. Pe 6 V vezi 0,010 V; pe 60 mV vezi 10,00 mV, cu trei cifre utile.
- **Căderea pe un șunt** (rezistor mic folosit pentru a măsura curent indirect, prin U = I·R). Asta e chiar metoda de măsurare a curentului fără să desfaci circuitul; o folosim în [Sesiunea 9](/ro/sessions/embedded-hil/session-9).

::: danger ⚠️ Capcană

La câțiva milivolți, orice contact dintre metale diferite (vârful sondei, crocodilul, pinul) poate genera el însuși microvolți, iar sondele culeg brum. Ține sondele fix, verifică întâi citirea cu sondele în scurt (ar trebui să fie aproape de 0) și scade acea valoare dacă e cazul.

:::

## Capitolul 8: ACV: ce adaugă aparatul față de Sesiunea 5 {#capitolul-8}

Pe ACV, semnalul trece prin divizor și apoi prin **convertorul True RMS** ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)), care dă √(media lui u²) ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Manualul precizează patru condiții, toate esențiale pentru o citire corectă:

| Condiție (manual UT139A/B/C) | Valoare pentru UT139C | Ce înseamnă pe banc |
|---|---|---|
| **Banda de frecvență** | 45 Hz – 1 kHz (V.F.C: 45–400 Hz) | semnale mai lente sau mai rapide nu sunt garantate |
| **Factorul de creastă** | până la 3,0 la capăt de scală; 1,5 pe 600 V | PWM cu D < ~11 % depășește limita (CF = 1/√D) |
| **Zona garantată** | 5 % … 100 % din domeniu | pe 6 V, sub 0,3 V citirea nu e garantată: treci pe 600 mV |
| **Citirea reziduală** | sub 10 digiți cu sondele în scurt | pe ACV, aparatul nu arată exact 0 nici fără semnal |

![Fig. 4 — Semnalele de pe banc față de banda ACV a UT139C; frecvențmetrul are un domeniu mult mai larg, dar doar numără](/images/sessions/embedded-hil/m1/fig43_banda.png)
<span class="image-caption">**Fig. 4** — Semnalele de pe banc față de banda ACV a UT139C; frecvențmetrul are un domeniu mult mai larg, dar doar numără</span>

**Calculul pentru limita de factor de creastă:** CF = 1/√D ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Condiția CF ≤ 3 înseamnă √D ≥ 1/3, adică D ≥ 1/9 ≈ **11 %**. Un PWM cu D = 10 % e chiar sub limită, de aceea în [Sesiunea 5](/ro/sessions/embedded-hil/session-5) am marcat rândul lui.

**De ce 5 % din domeniu?** La valori foarte mici, convertorul True RMS e dominat de zgomot și de citirea reziduală. Pe domeniul de 6 V, 5 % înseamnă 0,3 V; o tensiune AC de 0,2 V o măsori pe 600 mV.

## Capitolul 9: Cuplajul AC: condensatorul care blochează DC-ul {#capitolul-9}

Multe multimetre au pe ACV un **condensator în serie** cu intrarea. Efectul: aparatul măsoară **doar componenta AC** a semnalului ([Sesiunea 5](/ro/sessions/embedded-hil/session-5), secțiunea DC + AC). De ce blochează un condensator DC-ul? Răspunsul vine dintr-o formulă pe care am văzut-o în [Sesiunea 1](/ro/sessions/embedded-hil/session-1):

```text
i = C · du/dt
```

Se citește „i egal C ori de u pe de t”: curentul printr-un condensator e proporțional cu **viteza de schimbare** a tensiunii pe el (derivata, [Sesiunea 1](/ro/sessions/embedded-hil/session-1)).

- Pentru o tensiune **constantă** (DC), du/dt = 0, deci **i = 0**. Odată încărcat, condensatorul nu mai lasă să treacă niciun curent: DC-ul e blocat.
- Pentru o tensiune care **variază** (AC), du/dt ≠ 0, deci trece curent. Variațiile trec mai departe, iar media (DC-ul) rămâne „prinsă” pe condensator.

::: tip 💡 Analogia QualiAdept: membrana din țeavă

O membrană elastică întinsă de-a curmezișul unei țevi. Apa care curge constant într-o direcție (DC) o împinge o dată, membrana se întinde și apoi nu mai trece nimic. Apa care se mișcă înainte și înapoi (AC) împinge membrana încolo și încoace, iar mișcarea se transmite pe partea cealaltă.

:::

![Fig. 5 — PWM-ul de pe pin, același semnal după condensatorul de cuplaj și ce citește fiecare tip de aparat pe ACV](/images/sessions/embedded-hil/m1/fig42_cuplaj.png)
<span class="image-caption">**Fig. 5** — PWM-ul de pe pin, același semnal după condensatorul de cuplaj și ce citește fiecare tip de aparat pe ACV</span>

Cele două tipuri de aparat dau rezultate diferite pe același semnal:

```text
AC-only:  U_afișat = √( U_rms_total² − U_DC² )          AC+DC:  U_afișat = U_rms_total
```

Prima formulă e relația „puterile se adună” din [Sesiunea 5](/ro/sessions/embedded-hil/session-5), rezolvată pentru componenta AC. Pentru PWM 3,3 V cu D = 50 %: U_rms_total = 2,333 V, U_DC = 1,65 V, deci AC-only = √(5,444 − 2,722) = **1,650 V**.

### 9.1 Testul de cuplaj pentru UT139C

Manualul UT139C **nu spune** ce cuplaj are ACV. Îl afli cu un test simplu, cu o sursă DC curată. Cea mai sigură este o **baterie AA**, pentru că nu ai nevoie de nicio placă:

- **Pasul 1:** pe **DCV**, sonda roșie pe + și cea neagră pe −. Notezi citirea (de exemplu 1,57 V).
- **Pasul 2:** treci comutatorul pe **ACV** (cu sondele ridicate de pe baterie când rotești, regula din [Sesiunea 7](/ro/sessions/embedded-hil/session-7)), apoi le pui la loc.
- **Pasul 3, interpretarea:** dacă afișajul arată **aproape 0** (câțiva digiți, adică citirea reziduală de sub 10 digiți), aparatul e **AC-only**. Dacă arată **aproximativ aceeași valoare ca pe DCV**, e **AC+DC**.

Rezultatul îl treci în checklist (secțiunea 7.1). De el depinde predicția pentru toate măsurătorile ACV pe PWM din cursul acesta.

## Capitolul 10: Citirea liniei de precizie (pe scurt; detaliile în Sesiunea 12) {#capitolul-10}

Manualul dă precizia ca **±(a % din citire + b digiți)**, garantată un an, la **23 °C ± 5 °C** și umiditate **sub 75 %**. Un **digit** e o unitate a ultimei cifre afișate, adică exact rezoluția domeniului ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)): pe 6 V, 1 digit = 1 mV.

```text
incertitudinea = a % · citirea + b · rezoluția
```

![Fig. 6 — Aceeași citire de 3,300 V, cu cele două valori de precizie din documentație: rezultatul real e un interval](/images/sessions/embedded-hil/m1/fig44_precizie.png)
<span class="image-caption">**Fig. 6** — Aceeași citire de 3,300 V, cu cele două valori de precizie din documentație: rezultatul real e un interval</span>

**Exemplu, 3,300 V pe domeniul de 6 V:**

```text
±(0,5 % + 2):  0,005 × 3,300 + 2 × 0,001 = ±0,0185 V
               →  [3,2815 ; 3,3185] V
±(0,7 % + 3):  0,007 × 3,300 + 3 × 0,001 = ±0,0261 V
               →  [3,2739 ; 3,3261] V
```

::: danger ⚠️ Care valoare e cea corectă?

Fișa seriei dă pentru UT139C pe DCV o precizie **„best accuracy” de ±(0,5 % + 2)**, adică cea mai bună valoare dintre domenii. Tabelul pe domenii din manualul pe care l-am citit (extras dintr-un PDF scanat) pare să dea **±(0,7 % + 3)** pentru domeniile de volți. Până verifici tabelul din manualul tipărit al aparatului tău, folosește în teste valoarea **mai conservatoare**, ±(0,7 % + 3). Pe ACV, domeniile de 6–60 V au ±(0,8 % + 3), iar domeniul de 600 V ±(1,0 % + 3).

:::

## Capitolul 11: Procedura corectă de măsurare a tensiunii {#capitolul-11}

- **Sonda neagră în COM, sonda roșie în V/Ω.** Verifică de două ori, mai ales după o măsurare de curent (capcana din [Sesiunea 7](/ro/sessions/embedded-hil/session-7)).
- **Alege DCV sau ACV** în funcție de ce aștepți. Pentru o valoare necunoscută, pornește de la domeniul cel mai mare sau lasă autorange.
- **Pune întâi sonda neagră pe referință** (de obicei GND), apoi sonda roșie pe punctul măsurat.
- **Citește unitatea înainte de cifre** (mV sau V) și observă semnul.
- **Gândește-te la R_Th** al punctului: e un punct tare (regulator) sau moale (divizor mare, senzor, pin flotant)?
- **Pe ACV:** verifică frecvența (45 Hz – 1 kHz), factorul de creastă și dacă valoarea e peste 5 % din domeniu.
- **Ridică sondele** înainte să schimbi funcția.

## Capitolul 12: Pe banc și unghiul QA {#capitolul-12}

> **🔧 Pe banc: experimente cu predicții**
>
> Primele trei se fac doar cu baterii. Pentru cele cu placa ESP32: dacă barele de pini nu sunt încă lipite (Modulul 2), amână-le, nu improviza cu sondele în găurile plăcii alimentate.
>
> | Experiment | Ce faci | Predicția |
> |---|---|---|
> | 1. Polaritatea | Baterie AA pe DCV, apoi cu sondele inversate. | ≈ +1,5x V, apoi aceeași valoare cu semnul minus |
> | 2. Cuplajul ACV | Testul din secțiunea 9.1, pe aceeași baterie. | ≈ 0 (AC-only) sau ≈ 1,5x V (AC+DC): notează în checklist |
> | 3. Intrarea în gol | DCV pe 60 mV, sondele în aer, apoi în scurt. | cifre care plutesc; în scurt, aproape de 0 |
> | 4. Divizor tare | 10 kΩ + 15 kΩ între 3V3 și GND; măsoară U_out și pinul 3V3. | U_out = U_3V3 · 0,6 (R_Th = 6 kΩ, eroare 0,06 %) |
> | 5. Divizor moale | 1 MΩ + 1 MΩ (dacă ai valoarea în set), din același 3V3. | ≈ 4,8 % sub U_3V3/2; aplică corecția din 5.1 |
> | 6. Pinul flotant (după Modulul 4) | Un GPIO configurat ca intrare fără pull, măsurat față de GND. | valoare instabilă; cu pull-down activat, ≈ 0 V |

#### 🕵️ Ochiul de Tester

- **R_Th face parte din condițiile de test.** Un criteriu „U_out = 1,98 V” e incomplet fără punctul de măsurare și impedanța lui. Dacă R_Th e mare, rezultatul depinde de instrument, deci testul **nu e reproductibil** între aparate. E echivalentul hardware al unui test care trece doar pe mașina ta.
- **Guard band: acceptă doar dacă tot intervalul e în toleranță.** Dacă cerința e 3,3 V ± 50 mV și citirea e 3,300 V ± 26,1 mV, intervalul [3,274 ; 3,326] e complet în [3,25 ; 3,35], deci decizia „trece” e sigură. O citire de 3,335 V ar da intervalul [3,309 ; 3,361], care iese din toleranță: rezultatul e **neconcludent**, nu „trece”. În cod, asta înseamnă să compari marginile intervalului, nu valoarea afișată.
- **Metoda de măsurare intră în oracol.** Pentru ACV: True RMS, cuplajul (AC-only / AC+DC), domeniul și frecvența. Același semnal PWM dă 1,650 V sau 2,333 V în funcție de cuplaj, deci criteriul de test trebuie să spună ce aparat și ce cuplaj presupune.
- **Intrările flotante sunt o sursă clasică de flaky tests.** Un pin fără pull din firmware citește aleatoriu și produce eșecuri intermitente. Când un test HIL pe o intrare digitală „pică uneori”, primul lucru de verificat e dacă pinul are o stare definită.

## Capitolul 13: Recapitulare și verificare 🎯 {#capitolul-13}

### 13.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare UT139C | Unde |
|---|---|---|---|
| Citirea de tensiune | potențialul roșului față de negru | U = V_roșu − V_negru; minus = inversat | [Capitolul 1](#capitolul-1) |
| Divizorul de intrare | autorange = alegerea prizei | total ≈ 10 MΩ | [Capitolul 2](#capitolul-2) |
| Impedanța de intrare | rezistorul pus în paralel cu ce măsori | ≈ 10 MΩ pe DCV și ACV | [Capitolul 3](#capitolul-3) |
| Thévenin | orice circuit din A–B = sursă + rezistor | U_Th = U_gol; R_Th = U_gol / I_scurt | [Capitolul 4](#capitolul-4) |
| Loading | un divizor R_Th–R_in | eroare = −R_Th / (R_Th + R_in) | [Capitolul 5](#capitolul-5) |
| Corecția | recuperezi U_Th dacă știi R_Th | U_Th = U_citit · (R_Th + R_in) / R_in | [Capitolul 5](#capitolul-5) |
| Intrarea flotantă | R_Th uriaș + cuplaj capacitiv = cifre care plutesc | manual: instabil pe mV în gol | [Capitolul 6](#capitolul-6) |
| Domeniul de mV | căderi mici pe contacte, fire, șunturi | 60 mV, rezoluție 10 µV | [Capitolul 7](#capitolul-7) |
| ACV | True RMS, cu condiții | 45 Hz–1 kHz · CF ≤ 3 · 5–100 % din domeniu | [Capitolul 8](#capitolul-8) |
| Cuplajul AC | condensatorul blochează DC: i = C·du/dt | AC-only = √(U_rms² − U_DC²) | [Capitolul 9](#capitolul-9) |
| Precizia | citirea e un interval | ±(a % · citire + b · rezoluție) | [Capitolul 10](#capitolul-10) |
| Guard band | decizi pe marginile intervalului | interval în toleranță = trece sigur | [Capitolul 8](#capitolul-8) |

### 13.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Măsori o baterie AA cu sondele inversate și vezi „−1,55 V”. Ce s-a întâmplat și e o problemă? [→ răspuns](#raspuns-1)

2\. Un divizor 20 kΩ + 20 kΩ e alimentat de la 3,3 V. Care e echivalentul Thévenin la ieșire și ce citește UT139C? [→ răspuns](#raspuns-2)

3\. Același lucru pentru un divizor 4,7 MΩ + 4,7 MΩ. Te poți baza pe citire? [→ răspuns](#raspuns-3)

4\. Pe divizorul 1 M + 1 M ai citit 1,571 V. Calculează tensiunea reală. [→ răspuns](#raspuns-4)

5\. Verifică R_Th al divizorului 10 k + 15 k (de la 5 V) cu metoda U_gol / I_scurt. [→ răspuns](#raspuns-5)

6\. De ce afișajul „plutește” când sondele sunt în aer pe domeniul de 60 mV? [→ răspuns](#raspuns-6)

7\. Pui o baterie AA pe ACV și vezi 0,004 V. Ce cuplaj are aparatul? [→ răspuns](#raspuns-7)

8\. PWM 3,3 V, D = 50 %, 150 Hz. Ce arată un aparat AC-only pe ACV? Dar unul AC+DC? [→ răspuns](#raspuns-8)

9\. Poți verifica pe ACV un PWM de 5 kHz? Dar unul cu D = 5 % la 150 Hz? [→ răspuns](#raspuns-9)

10\. Vrei să măsori o tensiune AC de 0,2 V. Ce domeniu alegi și de ce? [→ răspuns](#raspuns-10)

11\. Cerința e 3,3 V ± 50 mV. Afișajul arată 3,300 V pe domeniul de 6 V, cu ±(0,7 % + 3). Trece? Dar dacă ar fi arătat 3,335 V? [→ răspuns](#raspuns-11)

### 13.3 Ce urmează

În [Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32](/ro/sessions/embedded-hil/session-9) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când citirea nu mai descrie realitatea 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Voltmetrul îți arată ce ajunge la bornele lui. De cele mai multe ori, asta e și tensiunea din circuit. Uneori nu e: intrarea e flotantă, aparatul încarcă circuitul sau sonda are un decalaj. Cele două accidente de mai jos au aceeași structură: un senzor a dat o valoare care nu mai descria realitatea, iar sistemul (și oamenii) au acționat pe baza ei.
:::

### B.1 Air France 447 (1 iunie 2009)

Un Airbus A330 care zbura de la Rio de Janeiro la Paris s-a prăbușit în Oceanul Atlantic. La bord erau 228 de oameni (3 piloți, 9 însoțitori de bord și 216 pasageri); niciunul nu a supraviețuit.

Raportul final al BEA (biroul francez de investigații) descrie începutul: la ora 2:10:05, cel mai probabil după ce **sondele Pitot** (senzorii de viteză) au fost obstrucționate de cristale de gheață, indicațiile de viteză au devenit incorecte și unele sisteme automate, inclusiv pilotul automat, s-au decuplat. Echipajul nu a mai controlat traiectoria, iar avionul a ajuns în angajare (stall) și a lovit apa la 2:14:28.

Problema indicațiilor de viteză inconsistente la mare altitudine era cunoscută: raportul menționează o întâlnire Air France–Airbus din noiembrie 2008 pe acest subiect.

**Legătura cu sesiunea:** intrarea flotantă (Capitolul 6) produce exact acest tip de citire: aparatul afișează o cifră, dar sursa ei nu mai e circuitul. Valoarea pare normală; doar comparația cu altă sursă o dă de gol.

**Lecția pentru tester:** Când două măsurători independente nu se potrivesc, întrebarea nu e „care cifră e corectă?”, ci „care lanț de măsurare e defect?”. Un test bun are și un oracol de plauzibilitate, nu doar o valoare așteptată.

*Surse:* [BEA, „Final Report on the accident on 1st June 2009 to the Airbus A330-203 registered F-GZCP operated by Air France, flight AF 447” (2012)](https://bea.aero/docspa/2009/f-cp090601.en/pdf/f-cp090601.en.pdf)

### B.2 Lion Air 610 (29 octombrie 2018)

Un Boeing 737 MAX 8 s-a prăbușit în mare la scurt timp după decolarea din Jakarta. Toți cei 189 de oameni de la bord au murit.

Cu o zi înainte, la Denpasar, senzorul de **unghi de atac (AOA)** din stânga fusese înlocuit cu unul reparat. Raportul KNKT (autoritatea indoneziană de investigații) arată că senzorul instalat avea o eroare constantă (**bias**) de circa **21°**, care **nu a fost detectată la testul de instalare**. Înregistrările zborului Denpasar–Jakarta și ale zborului accidentului arată o diferență de aproximativ 21° între senzorul din stânga și cel din dreapta.

Pe baza valorii AOA, sistemul MCAS comanda automat stabilizatorul în sensul coborârii botului avionului și repeta comanda cât timp valoarea rămânea ridicată. În investigație, KNKT a refăcut testul de instalare cu un senzor cu eroare cunoscută.

**Legătura cu sesiunea:** o eroare **sistematică** (un decalaj constant) nu se vede din împrăștierea citirilor, ci doar prin comparație cu o referință. De aceea procedura corectă (Capitolul 11) începe cu verificarea aparatului pe o sursă cunoscută, iar corecția de loading (Capitolul 5) e tot o eroare sistematică, calculată și scăzută.

**Lecția pentru tester:** Un instrument montat corect mecanic poate măsura greșit. Testul de instalare trebuie să compare senzorul cu o referință cunoscută (și, unde există, cu senzorul geamăn), nu doar să confirme că „dă semnal”.

*Surse:* [KNKT, „Aircraft Accident Investigation Report: PT. Lion Mentari Airlines, Boeing 737-8 (MAX), PK-LQP” (2019)](https://downloads.regulations.gov/FAA-2024-0159-0002/attachment_11.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Măsori o baterie AA cu sondele inversate și vezi „−1,55 V”. Ce s-a întâmplat și e o problemă?*

Aparatul afișează V_roșu − V_negru. Cu roșul pe − și negrul pe +, diferența e negativă. Nu e o problemă: valoarea absolută e corectă, semnul arată doar ordinea sondelor.

### A.2 Întrebarea 2 {#raspuns-2}

*Un divizor 20 kΩ + 20 kΩ e alimentat de la 3,3 V. Care e echivalentul Thévenin la ieșire și ce citește UT139C?*

U_Th = 3,3 · 20/40 = **1,65 V**; R_Th = 20 k ‖ 20 k = **10 kΩ**. U_citit = 1,65 · 10 M / 10,01 M ≈ **1,648 V**, adică o eroare de aproximativ −0,1 %.

### A.3 Întrebarea 3 {#raspuns-3}

*Același lucru pentru un divizor 4,7 MΩ + 4,7 MΩ. Te poți baza pe citire?*

U_Th = 1,65 V; R_Th = 2,35 MΩ. U_citit = 1,65 · 10 / 12,35 ≈ **1,336 V**, adică −19 %. **Nu**: R_Th e mult peste 100 kΩ.

### A.4 Întrebarea 4 {#raspuns-4}

*Pe divizorul 1 M + 1 M ai citit 1,571 V. Calculează tensiunea reală.*

R_Th = 500 kΩ. U_Th = 1,571 · (0,5 + 10) / 10 = 1,571 · 1,05 ≈ **1,650 V**.

### A.5 Întrebarea 5 {#raspuns-5}

*Verifică R_Th al divizorului 10 k + 15 k (de la 5 V) cu metoda U_gol / I_scurt.*

U_gol = 3 V. Cu A–B în scurt, R₂ e ocolit: I_scurt = 5 / 10 k = 0,5 mA. R_Th = 3 / 0,0005 = **6 kΩ**.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce afișajul „plutește” când sondele sunt în aer pe domeniul de 60 mV?*

Intrarea are aproximativ 10 MΩ, deci un R_Th uriaș. Sondele culeg prin cuplaj capacitiv brum și sarcini statice, iar orice curent infim produce o tensiune vizibilă. Conectat la un circuit real, R_Th scade și citirea se stabilizează.

### A.7 Întrebarea 7 {#raspuns-7}

*Pui o baterie AA pe ACV și vezi 0,004 V. Ce cuplaj are aparatul?*

**AC-only**: condensatorul de cuplaj blochează DC-ul (i = C·du/dt = 0 pentru o tensiune constantă). Cei câțiva digiți sunt citirea reziduală (manualul: sub 10 digiți).

### A.8 Întrebarea 8 {#raspuns-8}

*PWM 3,3 V, D = 50 %, 150 Hz. Ce arată un aparat AC-only pe ACV? Dar unul AC+DC?*

AC-only: √(2,333² − 1,65²) = **1,650 V**. AC+DC: **2,333 V** (U · √D).

### A.9 Întrebarea 9 {#raspuns-9}

*Poți verifica pe ACV un PWM de 5 kHz? Dar unul cu D = 5 % la 150 Hz?*

5 kHz: **nu**, e în afara benzii de 45 Hz – 1 kHz. D = 5 % la 150 Hz: frecvența e în bandă, dar CF = 1/√0,05 ≈ 4,5, peste limita de 3, deci citirea **nu e garantată**.

### A.10 Întrebarea 10 {#raspuns-10}

*Vrei să măsori o tensiune AC de 0,2 V. Ce domeniu alegi și de ce?*

Pe 6 V, 0,2 V e sub 5 % din domeniu (0,3 V), deci în afara zonei garantate. Alegi **600 mV**, unde 0,2 V e la 33 % din domeniu.

### A.11 Întrebarea 11 {#raspuns-11}

*Cerința e 3,3 V ± 50 mV. Afișajul arată 3,300 V pe domeniul de 6 V, cu ±(0,7 % + 3). Trece? Dar dacă ar fi arătat 3,335 V?*

Incertitudinea la 3,300 V e ±26,1 mV: intervalul [3,274 ; 3,326] e complet în [3,25 ; 3,35], deci **trece sigur**. La 3,335 V: ±(23,3 + 3) mV = ±26,3 mV, intervalul [3,309 ; 3,361] iese din toleranță, deci rezultatul e **neconcludent**.

---

- ⬅️ [Sesiunea 7: Arhitectura internă, bornele și siguranța](/ro/sessions/embedded-hil/session-7)
- ➡️ **Sesiunea următoare:** [Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32](/ro/sessions/embedded-hil/session-9)
