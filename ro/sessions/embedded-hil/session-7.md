---
title: "Sesiunea 7: Arhitectura internă, bornele și siguranța"
description: "urmărești drumul semnalului prin multimetru, de la bornă la afișaj, pe schema-bloc; explici cum lucrează convertorul cu dublă pantă și de ce rezultatul nu "
---

# Sesiunea 7: Arhitectura internă, bornele și siguranța

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-7-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- urmărești drumul semnalului prin multimetru, de la bornă la afișaj, pe **schema-bloc**;
- explici cum lucrează **convertorul cu dublă pantă** și de ce rezultatul nu depinde de valoarea condensatorului;
- calculezi **rezoluția** din count și domeniu și știi ce înseamnă **OL** pe afișaj;
- alegi borna corectă (**V/Ω, COM, mA, 10A**) și explici de ce fiecare are alt drum intern;
- explici rolul **siguranțelor fuzibile** (FF 0,6 A și F 10 A), al capacității de rupere și al protecției **PTC**;
- citești marcajul **CAT III 600 V** și verifici dacă sondele au aceeași categorie;
- aplici obiceiurile de siguranță de la fiecare pornire: autotest, baterii, poziția comutatorului.
:::

Un multimetru nu „vede” tensiunea, curentul sau rezistența. Are un singur „ochi”: un **convertor analog-digital** care știe să transforme **o tensiune mică** într-un număr. Restul aparatului e un set de circuite care traduc orice mărime în acea tensiune mică. În capitolul ăsta deschidem cutia (doar pe hârtie), vedem ce se află în spatele fiecărei borne și de ce aparatul are siguranțe, o categorie CAT și reguli de folosire.

> **📋 Sursa datelor**
>
> Valorile specifice UT139C din acest capitol (siguranțe, count, protecții, categoria CAT, baterie, oprire automată) vin din **manualul de utilizare UT139A/B/C** și din **fișa seriei UT139**. Acolo unde manualul nu spune nimic (de exemplu schema internă sau tipul de convertor), descriem arhitectura **tipică** a multimetrelor de mână și o marcăm explicit ca atare.

**🆕 Concepte noi:** instrument de măsură ca traductor · schema-bloc · convertor analog-digital (ADC) · integrator · ADC cu dublă pantă · rejecția brumului · count, cifre, rezoluție · domeniu (scală), autorange, OL · șunt · siguranță fuzibilă · I²t · siguranțe F/FF/T · capacitate de rupere · termistor PTC · categorii de măsurare CAT · impuls tranzitoriu · dublă izolație · grad de poluare · autotest la pornire

::: details 🔣 Notații noi în Modulul 1 (deschide când întâlnești un simbol nou)

| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| ADC | „a-de-ce” | Analog-to-Digital Converter: convertorul care transformă o tensiune într-un număr |
| N | „N” | numărul de pași (count) afișat de ADC |
| T₁, T₂ | „T unu”, „T doi” | cele două intervale de timp ale convertorului cu dublă pantă |
| U_ref | „U referință” | tensiunea de referință internă, foarte stabilă |
| Z | „impedanța” | opoziția față de curent la o frecvență dată; în DC, egală cu rezistența (Sesiunea 8) |
| U_Th, R_Th | „U Thévenin”, „R Thévenin” | sursa și rezistorul echivalente ale unui circuit văzut din două puncte (Sesiunea 8) |
| R_in | „R intrare” | impedanța de intrare a aparatului: ≈ 10 MΩ la UT139C (Sesiunea 8) |
| R_șunt | „R șunt” | rezistorul mic, cunoscut, prin care trece curentul măsurat (Sesiunea 9) |
| R_burden, U_burden | „R burden”, „U burden” | rezistența totală a aparatului pe bornele de curent și căderea de tensiune pe ea (Sesiunea 9) |
| mV/mA | „milivolți pe miliamper” | specificația de burden; numeric egală cu R_burden în ohmi (Sesiunea 9) |
| R_ref, R_x | „R referință”, „R x” | rezistorul intern cunoscut și rezistorul măsurat de ohmmetru (Sesiunea 10) |
| eV | „electronvolt” | energia unui electron trecut prin 1 V = 1,602 × 10⁻¹⁹ J (Sesiunea 10) |
| A, K | „anod”, „catod” | terminalele diodei: P (anod) și N (catod, marcat cu bandă) (Sesiunea 10) |
| U_F | „U forward” | tensiunea directă a unei diode, la un curent dat (Sesiunea 10) |
| λ | „lambda” | lungimea de undă a luminii, în nm (Sesiunea 10) |
| e, eˣ | „e”, „e la x” | e ≈ 2,71828; funcția exponențială, în cod math.exp(x) (Sesiunea 11) |
| ln | „logaritm natural” | inversul lui eˣ; în Python math.log(x) (Sesiunea 11) |
| τ | „tau” | constanta de timp τ = R · C, în secunde (Sesiunea 11; definită în Modulul 0, Sesiunea 6) |
| U_T, k, K | „U termic”, „Boltzmann”, „kelvin” | U_T = k·T/q ≈ 25,9 mV la 27 °C; k = 1,381 × 10⁻²³ J/K; K = °C + 273,15 (Sesiunea 11) |
| ε₀, ε_r | „epsilon zero”, „epsilon r” | permitivitatea vidului (8,854 × 10⁻¹² F/m) și a izolatorului (Sesiunea 11) |
| T_gate, N | „T gate”, „N” | fereastra de numărare a frecvențmetrului și numărul de fronturi (Sesiunea 11) |
| x̄, s | „x barat”, „s” | media și abaterea standard a citirilor (Sesiunea 12) |
| μ, σ | „miu”, „sigma” | media și abaterea standard adevărate ale unei distribuții (Sesiunea 12) |
| u, u_c, U, k | „u”, „u combinat”, „U mare”, „k” | incertitudine standard, combinată, extinsă; factor de acoperire (Sesiunea 12) |
| RSS | „rădăcina sumei pătratelor” | combinarea surselor independente: √(u₁² + u₂² + …) (Sesiunea 12) |
| TUR | — | Test Uncertainty Ratio: toleranța / incertitudinea instrumentului (Sesiunea 12) |
| OL | „o-le” | overload: valoarea depășește domeniul ales |
| I²t | „i pătrat te” | integrala lui I² în timp: „energia de topire” a unei siguranțe (A²·s) |
| F, FF, T | — | siguranță rapidă, foarte rapidă, temporizată (lentă) |
| H | — | siguranță cu capacitate mare de rupere (high breaking capacity) |
| PTC | — | termistor cu coeficient pozitiv de temperatură: rezistența crește când se încălzește |
| CAT II / III / IV | „categoria doi / trei / patru” | categoria de măsurare (IEC 61010): cât de mari sunt supratensiunile pe care le suportă aparatul |
| ▣ | „pătrat în pătrat” | simbolul dublei izolații |

:::

> 💡 Știai că? Această sesiune este **Capitolul 1.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Ce face, de fapt, un instrument de măsură {#capitolul-1}

Un **instrument de măsură** e un **traductor**: transformă o mărime fizică într-o altă mărime, mai ușor de citit. Termometrul cu mercur transformă temperatura în lungimea unei coloane; multimetrul transformă tensiunea, curentul sau rezistența într-un **număr** afișat.

::: tip 💡 Analogia QualiAdept: traducătorul de la ONU

La o conferință, fiecare delegat vorbește altă limbă, dar toți ajung la aceeași cască, în aceeași limbă. În multimetru, „limbile” sunt tensiunea, curentul și rezistența, iar „limba comună” e o **tensiune DC de câteva sute de milivolți**, singura pe care o înțelege convertorul.

:::

Consecința practică: **orice citire e rezultatul unui lanț de transformări**, iar fiecare verigă poate introduce o eroare. Ca tester, întrebarea corectă nu e „ce arată aparatul?”, ci „ce verigi au lucrat ca să ajungă la cifra asta și ce poate greși fiecare?”.

## Capitolul 2: Schema-bloc: drumul semnalului prin aparat {#capitolul-2}

![Fig. 1 — Schema-bloc tipică a unui multimetru digital: orice măsurătoare devine o tensiune mică, apoi un număr](/images/sessions/embedded-hil/m1/fig33_schema_bloc.png)
<span class="image-caption">**Fig. 1** — Schema-bloc tipică a unui multimetru digital: orice măsurătoare devine o tensiune mică, apoi un număr</span>

O **schemă-bloc** e o schemă simplificată în care fiecare dreptunghi e o **funcție** (ce face), nu o piesă. E la fel ca o diagramă de arhitectură software: arată componentele și fluxul de date, nu codul.

| Bloc | Ce face | Legătura cu Modulul 0 |
|---|---|---|
| **Borne** | punctele unde intră semnalul; fiecare duce pe alt drum intern | — |
| **Protecții** | siguranțe pe bornele de curent, PTC pe borna V/Ω (secțiunile 6–7) | [Sesiunea 2](/ro/sessions/embedded-hil/session-2): P = I²R |
| **Comutatorul rotativ** | alege drumul: divizor, șunt sau sursă de curent | — |
| **Divizorul rezistiv** | coboară tensiunile mari la nivelul convertorului; rezistența lui totală (~10 MΩ) e impedanța de intrare | [Sesiunea 3](/ro/sessions/embedded-hil/session-3): divizorul, loading effect |
| **Șuntul** | un rezistor mic, cunoscut: curentul care trece prin el produce o tensiune U = I·R | [Sesiunea 2](/ro/sessions/embedded-hil/session-2): legea lui Ohm |
| **Sursa de curent** | la Ω, aparatul împinge un curent cunoscut prin rezistor și măsoară tensiunea | [Sesiunea 2](/ro/sessions/embedded-hil/session-2): R = U / I |
| **Convertorul True RMS** | pe AC, calculează √(media lui u²) și dă o tensiune DC echivalentă | [Sesiunea 5](/ro/sessions/embedded-hil/session-5): RMS |
| **ADC** | transformă tensiunea DC finală într-un număr (secțiunea 3) | [Sesiunea 1](/ro/sessions/embedded-hil/session-1): integrala |
| **Logică, EEPROM, LCD** | scalează numărul, pune virgula și unitatea, salvează calibrarea | [Sesiunea 4](/ro/sessions/embedded-hil/session-4): prefixe |

::: info 🧠 Perspectivă

Toate cele trei mărimi principale ajung la convertor prin **legea lui Ohm** sau prin **divizorul de tensiune**. Practic, Modulul 1 e Modulul 0 aplicat: dacă înțelegi U = I·R și divizorul, înțelegi 80% din interiorul unui multimetru.

:::

::: danger ⚠️ Capcană

UNI-T nu publică schema internă a UT139C. Blocurile de mai sus sunt arhitectura **tipică** a multimetrelor de mână; manualul confirmă doar piesele vizibile utilizatorului: bornele, siguranțele, protecția PTC, bateria și EEPROM-ul (aparatul afișează „ErrE” la o eroare a EEPROM-ului).

:::

## Capitolul 3: Convertorul analog-digital: cum devine o tensiune un număr {#capitolul-3}

Un **ADC** (Analog-to-Digital Converter) primește o tensiune, o mărime **continuă**, care poate avea orice valoare, și dă un **număr întreg**. Multimetrele de mână folosesc de obicei un tip special, convertorul **cu dublă pantă** (dual-slope). Îl explicăm pentru că e o aplicație directă a integralei din [Sesiunea 1](/ro/sessions/embedded-hil/session-1) și a constantei RC din [Sesiunea 6](/ro/sessions/embedded-hil/session-6). Tipul exact de convertor din UT139C nu e publicat; principiul de mai jos e cel tipic.

![Fig. 2 — Stânga: convertorul cu dublă pantă transformă tensiunea într-un interval de timp. Dreapta: integrarea pe perioade întregi anulează brumul de 50 Hz](/images/sessions/embedded-hil/m1/fig34_adc_dubla_panta.png)
<span class="image-caption">**Fig. 2** — Stânga: convertorul cu dublă pantă transformă tensiunea într-un interval de timp. Dreapta: integrarea pe perioade întregi anulează brumul de 50 Hz</span>

### 3.1 Integratorul

Piesa centrală e un **integrator**: un circuit cu un condensator a cărui tensiune de ieșire e **integrala tensiunii de intrare** în timp. Fizic, un curent proporțional cu U_in încarcă un condensator; tensiunea pe condensator e sarcina adunată, adică aria de sub curent ([Sesiunea 1](/ro/sessions/embedded-hil/session-1) și [Sesiunea 6](/ro/sessions/embedded-hil/session-6)):

```text
u_ieșire(t) = (1 / RC) · ∫ de la 0 la t din U_in dt
```

Se citește „u ieșire egal unu supra R C ori integrala din U in”. Dacă U_in e constantă, integrala e un dreptunghi (aria = U_in · t), deci ieșirea crește **liniar**, cu panta U_in / RC.

### 3.2 Cei doi pași

**Pasul ① — urcarea, timp fix.** Aparatul integrează U_in un timp **fix** T₁ (de exemplu 100 ms). La final, ieșirea a ajuns la:

```text
u₁ = U_in · T₁ / RC
```

Cu cât U_in e mai mare, cu atât urcarea e mai abruptă și vârful mai înalt (cele trei culori din figură).

**Pasul ② — coborârea, pantă fixă.** Aparatul comută intrarea pe o **tensiune de referință** U_ref, foarte stabilă și de semn opus, și **numără impulsuri de ceas** până când ieșirea revine la zero. Panta coborârii e mereu aceeași (U_ref / RC); se schimbă doar **cât durează**, T₂:

```text
u₁ = U_ref · T₂ / RC
```

### 3.3 Rezultatul: RC se simplifică

Cele două expresii pentru u₁ sunt egale (vârful e același punct). Egalezi și înmulțești ambele părți cu RC (cântarul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2)):

```text
U_in · T₁ / RC = U_ref · T₂ / RC
U_in · T₁       = U_ref · T₂          ← RC dispare din ambele părți
T₂ = T₁ · U_in / U_ref
```

**În cuvinte:** durata coborârii e **proporțională** cu tensiunea măsurată. Numărul de impulsuri de ceas numărate în T₂ e chiar numărul afișat. **Exemplu din figură:** T₁ = 100 ms, U_ref = 1 V, U_in = 0,3 V → T₂ = 100 × 0,3 / 1 = **30 ms**.

::: info 🧠 De ce e un design genial

**R și C se simplifică.** Rezistorul și condensatorul își schimbă valoarea cu temperatura și cu vârsta, dar asta nu contează, pentru că apar la fel în ambii pași. Precizia depinde doar de **U_ref** și de **ceas**, două lucruri care se pot face foarte stabile. E ca un test diferențial: compari două măsurători făcute cu același instrument, iar erorile comune se anulează.

:::

### 3.4 Bonus: rejecția brumului de 50 Hz

Firele de pe banc culeg din aer un mic semnal de 50 Hz de la instalația electrică a casei (se numește **brum**). Dacă T₁ e un **multiplu întreg al perioadei de 20 ms** (aici 100 ms = 5 perioade), integrala brumului pe T₁ e **zero**: jumătățile pozitive și negative ale sinusului se anulează, exact ca media unui sinus din [Sesiunea 5](/ro/sessions/embedded-hil/session-5). Graficul din dreapta arată 0,5 V DC plus brum: media pe 100 ms e exact 0,500 V.

> **🔧 Ce vezi pe aparat**
>
> Manualul UT139C dă o **reîmprospătare de 2–3 citiri pe secundă**. Asta se potrivește cu un convertor care integrează sute de milisecunde pe citire. Consecința: multimetrul e excelent pentru valori **stabile** și lent pentru evenimente rapide. Un glitch de 1 ms pe un pin nu-l vezi pe afișaj; pentru asta există analizorul logic (Modulul 7).

## Capitolul 4: Count, cifre și rezoluție {#capitolul-4}

![Fig. 3 — Același număr de pași (6000) întins pe domenii diferite; aceeași tensiune de 3,3 V afișată pe fiecare domeniu](/images/sessions/embedded-hil/m1/fig35_count_rezolutie.png)
<span class="image-caption">**Fig. 3** — Același număr de pași (6000) întins pe domenii diferite; aceeași tensiune de 3,3 V afișată pe fiecare domeniu</span>

### 4.1 Count: câți pași are afișajul

Convertorul dă un număr întreg între 0 și o valoare maximă. **Count** e numărul de valori distincte pe care le poate afișa. Manualul dă pentru **UT139C: 6000 count** (0 … 5999) pentru tensiune, curent și rezistență, și **9999 count** pentru capacitate și frecvență.

**„3 5/6 cifre”**, cum scrie în specificații, e un alt mod de a spune același lucru: trei cifre complete (0–9) plus o cifră din față care poate merge doar de la 0 la 5. Un aparat „3½ cifre” are prima cifră doar 0 sau 1, adică 1999 count (cazul UT139A).

### 4.2 Domeniul și rezoluția

Un **domeniu** (scală, range) e valoarea maximă pe care o poate afișa aparatul într-o poziție. Cei 6000 de pași sunt „întinși” pe domeniul ales, deci un pas valorează:

```text
rezoluția = domeniul / numărul de pași
```

Se citește „rezoluția egal domeniul supra numărul de pași”. **Rezoluția** e cea mai mică schimbare pe care o poate arăta afișajul.

| Domeniul DCV (UT139C) | Afișaj maxim | Rezoluție | 3,3 V afișat ca |
|---|---|---|---|
| 600,0 mV | 599,9 mV | 0,1 mV | OL (peste domeniu) |
| 6,000 V | 5,999 V | **1 mV** | **3,300 V** |
| 60,00 V | 59,99 V | 10 mV | 3,30 V |
| 600,0 V | 599,9 V | 0,1 V | 3,3 V |

**Calcul:** pe domeniul de 6 V, rezoluția = 6 V / 6000 = 0,001 V = **1 mV** (conversia din [Sesiunea 4](/ro/sessions/embedded-hil/session-4)).

::: danger ⚠️ Rezoluție ≠ precizie

Rezoluția spune **câte zecimale vezi**, nu **cât de corecte sunt**. Un afișaj „3,300 V” nu garantează că tensiunea e 3,300 V cu o precizie de 1 mV. Precizia e dată separat, ca **±(% din citire + un număr de digiți)**, și o tratăm în [Sesiunea 12](/ro/sessions/embedded-hil/session-12). Exemplu de capcană: un ceas cu secundar e „rezolut” la secundă, dar poate fi cu 5 minute în urmă.

:::

### 4.3 Autorange și OL

- **Autorange:** aparatul alege singur **cel mai mic domeniu în care valoarea încape**, ca să-ți dea cele mai multe zecimale. Pentru 3,3 V alege 6 V. Butonul **RANGE** trece pe domeniu manual (manualul UT139C descrie apăsarea lungă pentru revenirea la automat).
- **OL** (overload) apare când valoarea **depășește domeniul**. OL nu e un număr, ci un **mesaj de eroare**: „nu pot măsura asta pe scala asta”.

::: tip 💡 Analogia QualiAdept: zoom-ul camerei

Autorange e zoom-ul automat: se apropie cât de mult poate fără să taie subiectul din cadru. OL e subiectul care iese din cadru.

:::

## Capitolul 5: Bornele: patru intrări, patru drumuri {#capitolul-5}

![Fig. 4 — Cele patru borne ale UT139C și protecțiile din spatele lor (după manualul UT139A/B/C)](/images/sessions/embedded-hil/m1/fig36_borne.png)
<span class="image-caption">**Fig. 4** — Cele patru borne ale UT139C și protecțiile din spatele lor (după manualul UT139A/B/C)</span>

| Borna | Pentru ce | Cum se leagă | Protecție (manual) |
|---|---|---|---|
| **COM** | referința (sonda neagră), la orice măsurătoare | — | — |
| **V/Ω** | tensiune, rezistență, continuitate, diode, capacitate, Hz, temperatură | **în paralel** (tensiune) sau pe componenta scoasă din circuit (Ω) | PTC 600 V pe funcțiile Ω, diodă, capacitate, Hz, temperatură |
| **mA/µA** | curenți mici, până la 600 mA | **în serie** | siguranță **FF 0,6 A H 600 V**, Φ6 × 32 mm |
| **10A** | curenți mari, până la 10 A | **în serie** | siguranță **F 10 A H 600 V**, Φ6 × 25 mm |

### De ce sunt bornele de curent separate

Pe borna V/Ω, aparatul are o rezistență internă **foarte mare** (~10 MΩ): aproape niciun curent nu intră. Pe bornele de curent are o rezistență **foarte mică** (șuntul), pentru că trebuie să lase tot curentul să treacă prin el fără să-l încurce. Sunt două lucruri opuse; de aceea au intrări fizic diferite.

::: danger ⚠️ Capcana nr. 1 a oricărui multimetru

Sonda roșie rămasă în **mA/µA** după o măsurare de curent. La următoarea „măsurare de tensiune”, atingi 3V3 și GND: de fapt ai pus un **șunt de rezistență mică direct pe sursă**, adică un scurtcircuit. Dacă rezistența totală pe drum (șunt, siguranță, fire) e de câțiva ohmi, curentul cerut e de ordinul 5 V / 2 Ω = **2,5 A**, mult peste cei 0,6 A ai siguranței. Siguranța se arde (asta e treaba ei), iar portul USB își poate activa protecția. Manualul interzice explicit conectarea sondelor în paralel cu un circuit, mai ales cu o sursă, cât timp ești pe bornele de curent.

**Regula:** după orice măsurare de curent, **sonda roșie se mută imediat înapoi în V/Ω**.

:::

## Capitolul 6: Siguranțele fuzibile: un punct slab, construit intenționat {#capitolul-6}

O **siguranță fuzibilă** e un fir calibrat care se **topește** dacă prin el trece prea mult curent, întrerupând circuitul înainte să se strice altceva (șuntul, pistele, tu).

::: tip 💡 Analogia QualiAdept: zona de deformare a mașinii

Partea din față a unei mașini e construită să se strivească la impact, ca să protejeze habitaclul. Siguranța e „zona de deformare” a aparatului: o piesă ieftină, făcută să cedeze prima.

:::

### 6.1 Fizica: căldura se adună (Sesiunea 2 + Sesiunea 1)

Prin firul siguranței, cu rezistența R, se disipă puterea P = I² · R ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Energia transformată în căldură e **integrala puterii în timp** ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)):

```text
W = ∫ I² · R dt = R · ∫ I² dt
```

Firul se topește când căldura adunată ajunge la un prag. Pentru o siguranță dată, R e fix, deci contează doar **∫ I² dt**, notată **I²t** („i pătrat te”), în A²·s. E „energia de topire” a siguranței.

![Fig. 5 — Stânga: curba timp-curent (ilustrativă). Dreapta: topirea ca integrală a lui I² care atinge pragul](/images/sessions/embedded-hil/m1/fig37_siguranta.png)
<span class="image-caption">**Fig. 5** — Stânga: curba timp-curent (ilustrativă). Dreapta: topirea ca integrală a lui I² care atinge pragul</span>

**Cele două consecințe din figură:**

- La **curentul nominal** (0,6 A pentru borna mA), siguranța **nu** se arde: căldura produsă apucă să plece în mediu.
- Peste nominal, timpul de topire **scade foarte repede**: din cauza lui **I²**, un curent dublu adună căldura de **4 ori** mai repede. Un scurtcircuit de zeci de amperi topește firul în fracțiuni de milisecundă.

Curbele din figură sunt **ilustrative**; curba reală a siguranței o publică producătorul ei.

### 6.2 Ce înseamnă marcajul „FF 0,6 A H 600 V”

| Marcaj | Ce înseamnă |
|---|---|
| **FF** | foarte rapidă (fast-fast). Mai există **F** (rapidă) și **T** (temporizată, lentă, pentru sarcini cu vârfuri la pornire) |
| **0,6 A** | curentul nominal |
| **H** | capacitate mare de rupere (high breaking capacity): poate întrerupe în siguranță un curent de scurtcircuit foarte mare |
| **600 V** | tensiunea maximă la care poate **stinge arcul electric** care apare când se topește |
| **Φ6 × 32 mm** | dimensiunile fizice: diametru 6 mm, lungime 32 mm |

::: info 🧠 De ce contează H și 600 V

Când firul se topește, curentul nu se oprește instantaneu: între capetele lui apare un **arc electric**, adică aer ionizat care conduce. O siguranță obișnuită de sticlă, de 250 V, poate să nu stingă arcul la o tensiune mare sau chiar să explodeze. Siguranțele de multimetru sunt umplute cu nisip (care stinge arcul) și testate să întrerupă curenți mari. **O siguranță de înlocuire trebuie să aibă exact aceleași valori**: tip, curent, H, tensiune, dimensiuni.

:::

> **🔧 Verificarea siguranțelor fără să deschizi aparatul**
>
> Manualul UT139C precizează că siguranțele se pot verifica folosind funcția de rezistență (Figura 4b din manual). Metoda uzuală la multimetrele de acest tip: comutatorul pe Ω, sonda roșie în V/Ω, iar vârful ei atinge **interiorul bornei mA/µA**, apoi al bornei 10A. O valoare mică înseamnă siguranță bună, iar **OL** înseamnă siguranță arsă. **Urmează desenul din manualul tău** înainte să o faci.

## Capitolul 7: Protecția PTC pe borna V/Ω {#capitolul-7}

Pe funcțiile Ω, diodă, capacitate, Hz și temperatură, aparatul trimite el însuși un curent mic prin componentă. Dacă din greșeală pui sondele pe un circuit **alimentat**, tensiunea externă ar putea împinge un curent mare înapoi în circuitul de măsură. Manualul indică pentru aceste funcții o protecție **600 V-PTC**.

Un **PTC** (Positive Temperature Coefficient) e un **termistor**, un rezistor a cărui rezistență **crește brusc** când se încălzește:

- curent mic → PTC rece → rezistență mică → aparatul măsoară normal;
- curent mare → PTC se încălzește (I²R, din nou) → rezistența sare cu ordine de mărime → curentul scade singur;
- după ce cauza dispare și PTC-ul se răcește, își revine. E o siguranță **reversibilă**.

::: tip 💡 Analogia QualiAdept: termostatul care se ceartă cu el însuși

Cu cât încerci să împingi mai mult curent, cu atât PTC-ul „strânge robinetul” mai tare. E un sistem care se autoreglează: o buclă de reacție negativă, ca un rate limiter care încetinește clientul care trimite prea multe cereri.

:::

::: danger ⚠️ Capcană

PTC-ul te protejează de o **greșeală ocazională**, nu e o invitație să măsori Ω pe circuite alimentate. Rezistența și continuitatea se măsoară **mereu cu circuitul nealimentat** și cu condensatoarele descărcate. Manualul cere asta explicit pentru continuitate.

:::

## Capitolul 8: Categoriile de măsurare (CAT) {#capitolul-8}

Pe carcasa aparatului scrie o categorie și o tensiune, de exemplu **CAT III 600 V**. Cifra „600 V” spune ce tensiune de lucru suportă aparatul; **categoria** spune ce **supratensiuni tranzitorii** suportă.

Un **impuls tranzitoriu** e o creștere foarte scurtă (microsecunde) și foarte mare a tensiunii, produsă de un trăsnet în rețea sau de pornirea și oprirea unor motoare mari. Cu cât ești mai aproape de originea instalației, cu atât impulsurile sunt mai mari, pentru că nu le-a „amortizat” încă nimic pe drum.

![Fig. 6 — Categoriile de măsurare și impulsul tranzitoriu pe care trebuie să-l suporte izolația, la 600 V](/images/sessions/embedded-hil/m1/fig38_cat.png)
<span class="image-caption">**Fig. 6** — Categoriile de măsurare și impulsul tranzitoriu pe care trebuie să-l suporte izolația, la 600 V</span>

| Categoria | Unde | Impuls de test la 600 V |
|---|---|---|
| CAT IV | originea instalației: branșament, contor, linii aeriene | 8 000 V |
| CAT III | instalația fixă: tabloul electric, prizele fixe, motoarele | 6 000 V |
| CAT II | aparatele băgate în priză: electrocasnice, unelte portabile | 4 000 V |
| fără categorie („CAT O” în ediția actuală a standardului; „CAT I” în cea veche) | circuite **nelegate la rețea**: baterii, USB, plăcile ESP32 | — |

**Bancul nostru** (USB de 5 V, baterii, ESP32) e în ultima linie: circuite care nu au legătură cu rețeaua. Categoriile nu ne limitează experimentele, dar obiceiurile de siguranță rămân aceleași, pentru că același aparat poate ajunge la o priză.

### Ce scrie despre UT139C (și o neconcordanță de verificat)

| Ce | Ce spune manualul UT139A/B/C |
|---|---|
| Aparatul | **CAT III 600 V**, dublă izolație, IEC/EN 61010-1, grad de poluare II (secțiunea de siguranță) |
| Sondele din cutie | listate ca **CAT II 600 V** (lista de accesorii) |
| Secțiunea de specificații | apare „CAT I 600 V; pollution grade I”, care contrazice secțiunea de siguranță (probabil o greșeală de traducere) |

::: info 🧠 Regula verigii celei mai slabe

Categoria **sistemului** de măsură e **cea mai mică** dintre categoria aparatului și cea a sondelor. Un aparat CAT III 600 V cu sonde CAT II 600 V e, ca ansamblu, **CAT II 600 V**. E exact ca într-un lanț de dependențe software: securitatea întregului e dată de componenta cea mai slabă. Marcajul de pe carcasă și cel de pe sonde sunt cele care contează; notează-le în checklist-ul de recepție.

:::

**Dubla izolație** (simbolul pătrat în pătrat) înseamnă că părțile sub tensiune sunt separate de tine prin **două straturi** independente de izolație, deci aparatul nu are nevoie de împământare. **Gradul de poluare II** descrie mediul pentru care e proiectat: o încăpere normală, cu praf neconductor și condens ocazional.

## Capitolul 9: Alimentarea, autotestul și obiceiurile de folosire {#capitolul-9}

### 9.1 Ce face aparatul singur

| Funcție | Ce face (manual) | De ce contează |
|---|---|---|
| **Autotest la pornire** | afișează toate segmentele ~2 s, apoi intră în măsurare; „ErrE” la eroare EEPROM | verifici că niciun segment nu lipsește: un „8” cu un segment mort se citește „0” |
| **Baterie 2 × AA (3 V)** | pictograma de baterie descărcată apare pe afișaj | manualul cere înlocuirea la timp: cu bateria slabă, precizia nu mai e garantată |
| **Oprire automată** | după ~15 minute fără acțiune pe comutator; se trezește la apăsarea unui buton | la o măsurare lungă, aparatul se poate opri; în MAX/MIN, oprirea automată e dezactivată |
| **Avertizare sonoră** | bip la depășirea anumitor praguri (de exemplu tensiuni peste ~600 V) | semnal că ai ieșit din zona sigură |
| **HOLD** | îngheață valoarea afișată (pe afișaj apare „H”) | util când nu poți privi aparatul în timp ce ții sondele |

### 9.2 Regulile de folosire (rezumate din manual)

- **Nu folosi aparatul cu capacul din spate scos.** Capacul face parte din izolație.
- **Verifică izolația sondelor** înainte de folosire: fără tăieturi, fără fire rupte.
- **Alege funcția și borna corectă înainte să atingi circuitul.** Pentru o valoare necunoscută, începe cu **domeniul cel mai mare**.
- **Nu roti comutatorul cât timp sondele sunt pe circuit.** Comutatorul trece prin alte funcții pe drum, inclusiv prin cele de curent.
- **După măsurare, scoate sondele de pe circuit**; după o măsurare de curent, mută sonda roșie înapoi în V/Ω.
- **Înainte să deschizi capacul** (baterie, siguranțe): aparatul oprit și sondele scoase din borne.

## Capitolul 10: Pe banc și unghiul QA {#capitolul-10}

> **🔧 Pe banc: primele experimente (fără nicio placă)**
>
> | Experiment | Ce faci | Rezultatul așteptat |
> |---|---|---|
> | 1. Marcajele | Citește categoria CAT de pe carcasă și de pe sonde. Notează-le în checklist. | aparat CAT III 600 V; sonde de verificat |
> | 2. Autotestul | Pornește aparatul și privește cele ~2 s de afișaj complet. | toate segmentele aprinse, fără „ErrE” |
> | 3. Sondele în scurt | Pe Ω, atinge vârfurile sondelor între ele. | sub 0,5 Ω; manualul cere verificarea sondelor dacă e ≥ 0,5 Ω |
> | 4. Continuitatea | Pe funcția de continuitate: sonde în scurt, apoi depărtate. | bip la ≤ 10 Ω; liniște la > 150 Ω (praguri din manual) |
> | 5. Autorange | Măsoară o baterie AA pe DCV; apoi apasă RANGE și treci prin domenii. | ~1,5xx V pe 6 V; zecimale mai puține pe 60 V și 600 V; OL pe 600 mV |
> | 6. Siguranțele | Verifică borna mA/µA și borna 10A cu metoda din Figura 4b a manualului. | valoare mică = bună; OL = arsă |
>
> Testul de cuplaj ACV (din checklist) îl facem la începutul lui [Sesiunea 8](/ro/sessions/embedded-hil/session-8), unde îi explicăm rezultatul.

#### 🕵️ Ochiul de Tester

- **Autotestul la pornire e un smoke test.** E echivalentul POST-ului unui calculator sau al unui health check: înainte să ai încredere în instrument, verifici că instrumentul însuși e funcțional. La fel, sondele în scurt sub 0,5 Ω sunt o verificare a „fixture-ului” de test.
- **Configurația instrumentului face parte din rezultat.** Funcția, borna, domeniul și starea bateriei se notează în log la fel ca versiunea build-ului și mediul de test. „3,30 V” pe domeniul de 60 V și „3,300 V” pe domeniul de 6 V sunt rezultate cu informație diferită.
- **Regula lui 10 (rezoluție față de toleranță).** Rezoluția instrumentului trebuie să fie de aproximativ **10 ori mai fină** decât toleranța pe care o verifici. Un criteriu de ±5 mV nu se poate verifica pe domeniul de 60 V (pas de 10 mV); pe 6 V (pas de 1 mV) raportul e doar 5:1, deci contează și precizia ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)).
- **OL e o excepție, nu o valoare.** Dacă vreodată citești automat valorile, „OL” trebuie tratat ca eroare (test invalid), nu convertit în 0 sau ignorat. E aceeași greșeală ca un parser care transformă un răspuns HTTP 500 într-o listă goală.
- **Siguranța arsă e un defect silențios.** Cu siguranța de mA arsă, aparatul arată 0 la orice curent, adică un rezultat plauzibil și greșit. Verificarea siguranțelor intră în rutina de început a oricărei sesiuni de măsurat curent.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare UT139C | Unde |
|---|---|---|---|
| Traductor | orice mărime devine o tensiune mică, apoi un număr | — | [Capitolul 1](#capitolul-1) |
| Integrator | ieșirea = integrala intrării | u = (1/RC)·∫ U_in dt | [Capitolul 3](#capitolul-3) |
| ADC cu dublă pantă | tensiunea devine timp; RC se simplifică | T₂ = T₁ · U_in / U_ref | [Capitolul 3](#capitolul-3) |
| Rejecția brumului | integrare pe perioade întregi de 50 Hz | T₁ = multiplu de 20 ms | [Capitolul 3](#capitolul-3) |
| Count | câte valori distincte afișează | 6000 (9999 la C și Hz) | [Capitolul 4](#capitolul-4) |
| Rezoluția | cel mai mic pas afișat | domeniu / count; 6 V → 1 mV | [Capitolul 4](#capitolul-4) |
| OL | peste domeniu: eroare, nu valoare | — | [Capitolul 4](#capitolul-4) |
| Borne | V/Ω sus impedanță; mA și 10A jos impedanță, în serie | ~10 MΩ pe V | [Capitolul 5](#capitolul-5) |
| Siguranțe | se topesc când ∫ I² dt atinge pragul | FF 0,6 A H 600 V · F 10 A H 600 V | [Capitolul 6](#capitolul-6) |
| PTC | rezistența crește la încălzire; protecție reversibilă | 600 V-PTC pe Ω/diodă/C/Hz | [Capitolul 7](#capitolul-7) |
| CAT | supratensiunile tranzitorii suportate | aparat CAT III 600 V; sistemul = minimul cu sondele | [Capitolul 8](#capitolul-8) |
| Autotest, baterie, oprire | segmente complete; 2 × AA; ~15 min | „ErrE” = eroare EEPROM | [Capitolul 9](#capitolul-9) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce spunem că un multimetru are un singur „ochi”? Care e acela? [→ răspuns](#raspuns-1)

2\. Un ADC cu dublă pantă are T₁ = 100 ms și U_ref = 1 V. Coborârea durează T₂ = 45 ms. Cât e U_in? [→ răspuns](#raspuns-2)

3\. De ce precizia unui ADC cu dublă pantă nu depinde de R și C? [→ răspuns](#raspuns-3)

4\. De ce un timp de integrare de 100 ms anulează brumul de 50 Hz? [→ răspuns](#raspuns-4)

5\. Ce rezoluție are UT139C pe domeniul de 60 V? Cum afișează 1,2345 V acolo și pe domeniul de 6 V? [→ răspuns](#raspuns-5)

6\. Care e cea mai mare valoare afișabilă pe domeniul de 6 V și ce apare dacă măsori 6,2 V cu domeniul fixat manual? [→ răspuns](#raspuns-6)

7\. Ai sonda roșie în mA/µA și atingi pinii 3V3 și GND ai plăcii. Ce se întâmplă și de ce? [→ răspuns](#raspuns-7)

8\. De ce nu poți înlocui siguranța de 0,6 A cu una de sticlă de 0,6 A / 250 V? [→ răspuns](#raspuns-8)

9\. Aparatul e CAT III 600 V, sondele CAT II 600 V. Ce categorie are ansamblul? [→ răspuns](#raspuns-9)

10\. Ce face protecția PTC dacă măsori Ω din greșeală pe un circuit alimentat? [→ răspuns](#raspuns-10)

11\. Vrei să verifici o cerință de ±5 mV. Pe ce domeniu și ce problemă rămâne? [→ răspuns](#raspuns-11)

### 11.3 Ce urmează

În [Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC](/ro/sessions/embedded-hil/session-8) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când valoarea iese din domeniu 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Când tensiunea depășește domeniul, multimetrul afișează **OL**. Nu inventează un număr și nu se blochează: îți spune că nu poate reprezenta valoarea. Domeniul de măsură și marcajul de tensiune de pe carcasă sunt limite reale, chiar dacă par detalii de catalog. Primul incident arată ce se întâmplă când un convertor nu are un „OL” al lui. Al doilea arată ce se întâmplă când un aparat de 600 V ajunge pe un circuit mult mai mare.
:::

### B.1 Ariane 5, zborul 501 (4 iunie 1996)

Zborul inaugural al rachetei Ariane 5 s-a încheiat la circa 40 de secunde după pornirea secvenței de zbor: racheta a deviat brusc de la traiectorie, s-a rupt și a explodat. Racheta nu avea echipaj.

Comisia de investigație a găsit cauza în software-ul sistemului de referință inerțială (SRI). O valoare internă numită **BH** (horizontal bias), legată de viteza orizontală, era convertită dintr-un număr în virgulă mobilă pe **64 de biți** într-un întreg cu semn pe **16 biți**. Pe traiectoria Ariane 5, valoarea a fost mai mare decât poate reprezenta un întreg pe 16 biți (maximum 32 767). Conversia nu era protejată, a apărut o eroare de operand și calculatorul SRI s-a oprit. SRI-ul de rezervă, cu același software, se oprise cu o clipă înainte.

Modulul cu pricina era moștenit de la Ariane 4, unde traiectoria ținea valoarea în domeniu. Raportul notează că nu toate conversiile erau protejate, pentru că se stabilise o țintă de încărcare maximă de 80 % pentru calculator.

**Legătura cu sesiunea:** un convertor are un **domeniu**. Multimetrul tău are 6000 count: dacă intrarea cere mai mult, afișează OL (Capitolul 4). Conversia din Ariane nu avea un echivalent al lui OL, iar depășirea a oprit tot sistemul.

**Lecția pentru tester:** Testează explicit valorile peste domeniu și verifică ce face sistemul: afișează o eroare clară, saturează controlat sau se oprește? Un modul preluat dintr-un sistem vechi aduce cu el presupunerile vechiului sistem despre domeniul datelor.

*Surse:* [J. L. Lions et al., „ARIANE 5 Flight 501 Failure — Report by the Inquiry Board” (ESA, 1996)](https://www-users.cse.umn.edu/~arnold/disasters/ariane5rep.html)

### B.2 Un multimetru de 600 V pe un circuit de 14 400 V (Colorado, raportul FACE 92CO039)

Un electrician de mentenanță de 38 de ani a fost rugat să afle de ce un motor electric de 85 CP nu funcționa. Ca să verifice alimentarea, a folosit un multimetru cu tensiunea nominală de **600 V**. Circuitul motorului era legat într-o cutie metalică de distribuție de **14 400 V, 600 A**.

Când a încercat să verifice siguranța circuitului, un arc electric a ionizat aerul din cutie și a urmat o flacără. Electricianul a suferit arsuri pe 50 % din corp și a murit după 18 zile.

Investigația a constatat că tensiunea cutiei nu era marcată clar și că angajatul nu era autorizat să lucreze pe tensiuni de peste 440 V. Recomandările: circuitele de înaltă tensiune marcate clar, doar personal calificat pe ele, identificarea periodică a pericolelor.

**Legătura cu sesiunea:** marcajul de tensiune și categoria CAT de pe aparat (Capitolul 8) sunt o **limită**: peste ea, nici aparatul, nici sondele nu mai sunt construite să te protejeze. Un aparat de 600 V nu are ce căuta pe 14 400 V, oricât de bine ar fi ales domeniul.

**Lecția pentru tester:** Înainte de orice măsurare, află ce tensiune poate exista în punctul acela și compar-o cu marcajul aparatului și al sondelor. Pe bancul nostru, cu 5 V și 3,3 V, acest risc nu există; devine real în momentul în care aparatul ajunge lângă rețea sau lângă instalații industriale.

*Surse:* [Colorado Department of Health / NIOSH FACE, „Maintenance electrician dies from burns received when electrical panel is shorted” (FACE 92CO039)](https://stacks.cdc.gov/view/cdc/166540)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce spunem că un multimetru are un singur „ochi”? Care e acela?*

Convertorul analog-digital, care înțelege doar o tensiune DC mică. Tensiunea, curentul și rezistența sunt traduse în acea tensiune prin divizor, șunt sau sursă de curent (Ohm și divizorul din Modulul 0).

### A.2 Întrebarea 2 {#raspuns-2}

*Un ADC cu dublă pantă are T₁ = 100 ms și U_ref = 1 V. Coborârea durează T₂ = 45 ms. Cât e U_in?*

Din T₂ = T₁ · U_in / U_ref: U_in = U_ref · T₂ / T₁ = 1 × 45 / 100 = **0,45 V**.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce precizia unui ADC cu dublă pantă nu depinde de R și C?*

Pentru că R și C apar identic în urcare și în coborâre și se simplifică. Rezultatul depinde doar de U_ref și de ceas, care pot fi făcute foarte stabile.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce un timp de integrare de 100 ms anulează brumul de 50 Hz?*

100 ms înseamnă exact 5 perioade de 20 ms. Media (integrala) unui sinus pe un număr întreg de perioade e zero ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)), deci brumul nu contribuie la rezultat.

### A.5 Întrebarea 5 {#raspuns-5}

*Ce rezoluție are UT139C pe domeniul de 60 V? Cum afișează 1,2345 V acolo și pe domeniul de 6 V?*

Rezoluția = 60 V / 6000 = **10 mV**. Pe 60 V afișează **1,23 V**; pe 6 V afișează **1,234 V** sau **1,235 V** (pas de 1 mV).

### A.6 Întrebarea 6 {#raspuns-6}

*Care e cea mai mare valoare afișabilă pe domeniul de 6 V și ce apare dacă măsori 6,2 V cu domeniul fixat manual?*

**5,999 V** (6000 count înseamnă 0…5999). La 6,2 V apare **OL**; pe autorange, aparatul ar trece singur pe 60 V.

### A.7 Întrebarea 7 {#raspuns-7}

*Ai sonda roșie în mA/µA și atingi pinii 3V3 și GND ai plăcii. Ce se întâmplă și de ce?*

Ai pus șuntul, de rezistență foarte mică, direct pe sursă: un scurtcircuit. Curentul cerut e de ordinul amperilor, peste cei 0,6 A ai siguranței FF, care se arde (iar portul USB își poate activa protecția). E un EOS, din [Sesiunea 6](/ro/sessions/embedded-hil/session-6).

### A.8 Întrebarea 8 {#raspuns-8}

*De ce nu poți înlocui siguranța de 0,6 A cu una de sticlă de 0,6 A / 250 V?*

Pentru că la topire apare un arc electric. Siguranța originală (H, 600 V, cu nisip) e făcută să stingă arcul în siguranță la tensiuni și curenți mari; una de 250 V fără capacitate mare de rupere poate să nu-l stingă sau chiar să explodeze.

### A.9 Întrebarea 9 {#raspuns-9}

*Aparatul e CAT III 600 V, sondele CAT II 600 V. Ce categorie are ansamblul?*

**CAT II 600 V**: categoria sistemului e minimul dintre aparat și sonde (veriga cea mai slabă).

### A.10 Întrebarea 10 {#raspuns-10}

*Ce face protecția PTC dacă măsori Ω din greșeală pe un circuit alimentat?*

Curentul mare încălzește PTC-ul (I²R), rezistența lui crește brusc și limitează curentul. După răcire își revine. E o protecție pentru greșeli ocazionale, nu o permisiune.

### A.11 Întrebarea 11 {#raspuns-11}

*Vrei să verifici o cerință de ±5 mV. Pe ce domeniu și ce problemă rămâne?*

Pe 60 V nu (pas de 10 mV). Pe 6 V pasul e 1 mV, adică raport 5:1, sub regula lui 10, deci trebuie verificată și precizia ±(% + digiți) din [Sesiunea 12](/ro/sessions/embedded-hil/session-12) înainte să ai încredere în rezultat.

---

- ⬅️ [Sesiunea 6: ESD și siguranța la banc](/ro/sessions/embedded-hil/session-6)
- ➡️ **Sesiunea următoare:** [Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC](/ro/sessions/embedded-hil/session-8)
