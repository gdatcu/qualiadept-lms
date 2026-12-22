---
title: "Sesiunea 13: Letconul smart FNIRSI HS-02A"
description: "deosebești temperatura de căldură și calculezi energia necesară pentru a încălzi vârful (Q = m · c · ΔT); explici cele trei căi prin care pleacă căldura și"
---

# Sesiunea 13: Letconul smart FNIRSI HS-02A

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-13.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-13-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- deosebești **temperatura** de **căldură** și calculezi energia necesară pentru a încălzi vârful (Q = m · c · ΔT);
- explici cele trei căi prin care pleacă căldura și modelul termic de ordinul 1, cu **constanta de timp termică**;
- explici cum măsoară letconul temperatura cu un **termocuplu** (efectul Seebeck, joncțiunea rece);
- deosebești bucla deschisă de bucla închisă și explici reglajul **pornit/oprit cu histerezis** și regulatorul **PID**;
- calculezi puterea pe încălzitor (**P = U²/R**) și explici reglajul prin PWM;
- explici negocierea **USB-C Power Delivery** (20 V, cablu cu e-marker) și de ce letconul se poate reseta sub sarcină;
- configurezi HS-02A (temperatură, somn, oprire, limită de putere) și îl verifici pe banc.
:::

Un letcon clasic e un rezistor care se încinge. Un letcon „smart” e un **sistem cu buclă închisă**: un încălzitor, un senzor de temperatură, un microcontroler care le leagă și o sursă de alimentare negociată digital. Ca să-l folosești bine trebuie să înțelegi fiecare piesă: de ce se încălzește atât de repede, de ce afișajul poate „minți” despre temperatura reală a vârfului, ce înseamnă „limita de putere 65 %” și de ce se poate reseta în mijlocul unei lipituri.

> **📋 Sursa datelor**
>
> Specificațiile HS-02A (alimentare 9–20 V prin USB-C PD sau QC, putere maximă 100 W, temperatură 100–450 °C, afișaj IPS de 0,96", trei temperaturi presetate, somn, oprire automată, blocare, limită de putere în procente, mod de putere adaptivă, alegerea tensiunii PD între 9, 12, 15 și 20 V, implicit 20 V, vârfurile K, KU, JS, I, C2, B, incompatibile cu cele de la HS-02B) vin din **manualul de utilizare HS-02A / HS-02B** și din **pagina produsului FNIRSI**. Timpul de încălzire, limita implicită de putere de 65 %, resetările sub sarcină, șurubul de împământare și temperatura mânerului vin dintr-o **recenzie tehnică independentă** (chiptron.eu, 2025) și sunt marcate ca atare. Valorile interne (rezistența încălzitorului, masa vârfului, tipul senzorului, algoritmul de reglaj) **nu sunt publicate**; le folosim ca estimări ilustrative, marcate explicit.

**🆕 Concepte noi:** temperatura și căldura · căldura specifică și capacitatea termică · conducție, convecție, radiație · rezistența termică · modelul termic de ordinul 1 și constanta de timp termică · puterea în gol · efectul Seebeck și termocuplul · joncțiunea rece și compensarea ei · bucla deschisă și bucla închisă · consemnul, eroarea, reacția negativă · reglajul pornit/oprit cu histerezis · regulatorul PID · suprareglarea și timpul de stabilizare · perturbația · PWM pe încălzitor · USB Power Delivery, PDO, firul CC, e-marker · QC · căderea pe cablu și resetul sub sarcină

::: details 🔣 Notații noi în Modulul 2 (deschide când întâlnești un simbol nou)

| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| Q | „căldura” | energia termică transferată, în jouli (aici, nu sarcina electrică din Sesiunea 2) |
| m, c | „masa”, „căldura specifică” | masa (kg sau g) și energia pentru a încălzi 1 g cu 1 °C (J/(g·°C)) |
| C_th | „capacitate termică” | C_th = m · c: câți jouli ridică temperatura cu 1 °C (J/K) |
| R_th | „rezistență termică” | câte grade crește temperatura pentru fiecare watt care trece (K/W) |
| τ_th | „tau termic” | constanta de timp termică τ_th = R_th · C_th (s) |
| S | „coeficient Seebeck” | câți microvolți dă un termocuplu pentru fiecare grad de diferență (µV/°C) |
| e(t), K_p, K_i, K_d | „eroarea”, „ka pe”, „ka i”, „ka de” | diferența dintre consemn și măsură; coeficienții regulatorului PID |
| PD, PDO, CC | — | USB Power Delivery; ofertele de tensiune ale sursei; firul de comunicație al cablului USB-C |
| Sn, Pb, Cu | „staniu”, „plumb”, „cupru” | simbolurile chimice; Sn60/Pb40 = 60 % staniu și 40 % plumb, în masă (Sesiunea 14) |
| γ | „gama” | tensiunea superficială sau energia de suprafață, în N/m = J/m² (Sesiunea 14) |
| θ | „teta” | unghiul de contact al aliajului pe suprafață (Sesiunea 14) |
| ρ | „ro” | aici densitatea (kg/m³); în Sesiunea 2, aceeași literă era rezistivitatea (Sesiunea 14) |
| D, E_a | „de”, „E activare” | coeficientul de difuzie și energia de activare din legea lui Arrhenius (Sesiunea 14) |
| Cu₆Sn₅, Cu₃Sn | — | compușii intermetalici dintre cupru și staniu (Sesiunea 14) |
| C_j | „C joint” | capacitatea termică a îmbinării: pin, pad și tot ce e legat termic de ele (Sesiunea 15) |
| R_c | „R contact” | rezistența termică dintre vârf și îmbinare (Sesiunea 15) |
| T_eq | „T echilibru” | temperatura comună după contact, fără putere adăugată (Sesiunea 15) |
| ΔP | „delta P” | presiunea capilară: ΔP = 2γ·cos θ / r, în pascali (Sesiunea 16) |
| T_g | „T g” | temperatura de tranziție vitroasă a rășinii plăcii (Sesiunea 16) |
| FR-4 | — | materialul uzual al plăcilor: fibră de sticlă + rășină epoxidică (Sesiunea 16) |
| p | „presiunea” | forța pe unitatea de suprafață: p = F / A, în Pa (1 MPa = 1 N/mm²) (Sesiunea 17) |
| τ (la șuruburi) | „cuplul” | momentul forței τ = F · r, în N·m; altă mărime decât constanta de timp (Sesiunea 17) |
| G, Q, V | — | debitul de fum produs, debitul de aer proaspăt, volumul camerei (Sesiunea 17) |

:::

> 💡 Știai că? Această sesiune este **Capitolul 2.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Căldura și temperatura**

## Capitolul 1: Temperatura și căldura nu sunt același lucru {#capitolul-1}

- **Temperatura (T)** spune **cât de agitați** sunt atomii unui corp: o mărime de stare, ca tensiunea dintr-un punct ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Se măsoară în °C sau în kelvin (K = °C + 273,15, din [Sesiunea 11](/ro/sessions/embedded-hil/session-11)). O **diferență** de 1 °C e egală cu o diferență de 1 K.
- **Căldura (Q)** e **energia transferată** dintr-un corp mai cald într-unul mai rece, în jouli. Ca la curent, contează ce **trece**, nu ce „este”.

::: tip 💡 Analogia QualiAdept: nivelul apei și cantitatea de apă

Temperatura e **nivelul** apei dintr-un vas; căldura e **cantitatea de apă** turnată. Într-un pahar, o cană de apă urcă nivelul mult; într-o cadă, aproape deloc. La fel, aceeași căldură încălzește mult un vârf mic de letcon și aproape deloc o placă mare de cupru.

:::

::: danger ⚠️ Capcană

În acest modul, **Q înseamnă căldură** (în jouli), nu sarcină electrică (în coulombi, ca în [Sesiunea 2](/ro/sessions/embedded-hil/session-2)). E aceeași literă pentru două mărimi diferite, la fel ca „sarcina” din [Sesiunea 3](/ro/sessions/embedded-hil/session-3). Din context e clar care e.

:::

## Capitolul 2: Câtă energie trebuie ca să încălzești vârful {#capitolul-2}

Energia necesară pentru a crește temperatura unui corp cu ΔT:

```text
Q = m · c · ΔT        [J]
```

| Simbol | Ce e | Valoare tipică |
|---|---|---|
| m | masa corpului | un vârf de letcon: câteva grame (ilustrativ) |
| c | **căldura specifică**: jouli pentru 1 g și 1 °C | cupru ≈ 0,385 J/(g·°C); apă ≈ 4,18 J/(g·°C) |
| ΔT | creșterea de temperatură | de la 25 °C la 330 °C: ~305 °C |

Produsul **C_th = m · c** se numește **capacitate termică** (J/K): câți jouli ridică temperatura corpului cu un grad. E exact rolul capacității electrice C = Q / U din [Sesiunea 6](/ro/sessions/embedded-hil/session-6), cu temperatura în locul tensiunii.

**Estimare (ilustrativă):** un vârf cu încălzitorul integrat are, să zicem, ~5 g de metal predominant cupru, deci C_th ≈ 5 × 0,385 ≈ **2 J/K**. Pentru 300 °C: Q ≈ 2 × 300 = **600 J**. Cu 80 W, dacă toată puterea ar intra în vârf:

```text
t = Q / P = 600 J / 80 W ≈ 7,5 s
```

Recenzia independentă a măsurat **~7 s de la 30 °C la 330 °C** cu puterea limitată la 80 %, în același ordin de mărime. Estimarea Fermi din [Sesiunea 4](/ro/sessions/embedded-hil/session-4), aplicată pe o unealtă reală, nimerește ordinul de mărime fără nicio specificație internă.

## Capitolul 3: Pe unde pleacă căldura {#capitolul-3}

![Fig. 1 — Cele trei căi de transfer al căldurii de pe vârful letconului](/images/sessions/embedded-hil/m2/fig73_transfer.png)
<span class="image-caption">**Fig. 1** — Cele trei căi de transfer al căldurii de pe vârful letconului</span>

- **Conducția** e transferul prin contact: vibrațiile atomilor se transmit vecinilor. E calea **utilă**: vârf → aliaj → pad → pin. Metalele conduc foarte bine (aceiași electroni liberi care conduc curentul, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)); aerul și plasticul, foarte prost.
- **Convecția** e aerul încălzit care urcă și e înlocuit de aer rece. E o **pierdere** continuă de pe vârf, chiar când nu lipești.
- **Radiația** sunt undele infraroșii emise de orice corp cald; crește foarte repede cu temperatura.

### 3.1 Rezistența termică: legea lui Ohm pentru căldură

Cât de greu trece căldura printr-un drum se descrie cu **rezistența termică R_th**, în K/W: câte grade de diferență trebuie ca să treacă 1 W.

```text
ΔT = P · R_th        (analog cu U = I · R)
```

**Exemplu:** dacă vârful pierde în aer cu R_th ≈ 56 K/W (valoare ilustrativă), menținerea lui la 330 °C într-o cameră de 25 °C cere o putere permanentă de P = ΔT / R_th = 305 / 56 ≈ **5,4 W**: **puterea în gol**. Un letcon de 100 W stă, deci, aproape tot timpul la o mică parte din puterea lui.

::: info 🧠 Puterea mare nu înseamnă temperatură mare

Temperatura o stabilește regulatorul, nu puterea. Cei 100 W contează doar în două momente: la **încălzire** (cât de repede ajungi la consemn) și când lipești ceva cu **masă termică mare** (cât de repede refaci temperatura). Un letcon de 20 W reglat la 330 °C are aceeași temperatură în gol ca unul de 100 W; diferența apare când atingi o placă mare de cupru.

:::

## Capitolul 4: Modelul termic de ordinul 1: același RC din Sesiunea 11 {#capitolul-4}

Pune laolaltă capacitatea și rezistența termică. Puterea intrată P fie ridică temperatura (prin C_th), fie pleacă în aer (prin R_th). Bilanțul energiei pe fiecare secundă:

```text
C_th · dT/dt = P − (T − T_amb) / R_th
```

E **exact ecuația condensatorului încărcat prin rezistor** din [Sesiunea 11](/ro/sessions/embedded-hil/session-11), cu T în loc de u. Soluția, la putere constantă, e aceeași exponențială:

```text
T(t) = T_amb + P · R_th · (1 − e^(−t/τ_th))          τ_th = R_th · C_th
```

![Fig. 2 — Stânga: încălzirea vârfului la putere constantă, fără reglaj (model ilustrativ). Dreapta: dicționarul dintre mărimile electrice și cele termice](/images/sessions/embedded-hil/m2/fig72_incalzire_analogie.png)
<span class="image-caption">**Fig. 2** — Stânga: încălzirea vârfului la putere constantă, fără reglaj (model ilustrativ). Dreapta: dicționarul dintre mărimile electrice și cele termice</span>

Cu valorile ilustrative (C_th = 2 J/K, R_th = 56 K/W), **τ_th ≈ 112 s**, iar temperatura finală la 80 W ar fi 25 + 80 × 56 ≈ **4 500 °C**. Vârful ar arde mult înainte. De aceea graficul urcă practic în linie dreaptă în primele secunde: suntem la începutul exponențialei, unde panta e aproape constantă (tangenta de la start din [Sesiunea 11](/ro/sessions/embedded-hil/session-11)). **Fără reglaj, letconul s-ar distruge singur**; partea C explică cum îl oprește regulatorul.

::: tip 💡 Analogia QualiAdept: cada fără preaplin

Robinetul (100 W) curge mult mai repede decât scurgerea (pierderile în aer). Fără cineva care să închidă robinetul la timp, apa dă pe afară. Regulatorul e omul care se uită la nivel și reglează robinetul.

:::

---

**📘 Partea B — Cum își măsoară letconul temperatura**

## Capitolul 5: Efectul Seebeck și termocuplul {#capitolul-5}

Când două metale **diferite** sunt unite la un capăt și capătul acela e mai cald decât celelalte, între capetele libere apare o **tensiune mică**. Fenomenul se numește **efect Seebeck** (fizician german, 1821), iar perechea de fire, **termocuplu**.

![Fig. 3 — Stânga: termocuplul, cu joncțiunea caldă și cea rece. Dreapta: tensiunea unui termocuplu de tip K, aproximată liniar](/images/sessions/embedded-hil/m2/fig74_termocuplu.png)
<span class="image-caption">**Fig. 3** — Stânga: termocuplul, cu joncțiunea caldă și cea rece. Dreapta: tensiunea unui termocuplu de tip K, aproximată liniar</span>

**Fizica, pe scurt:** în fiecare metal, electronii de la capătul cald au mai multă energie și „difuzează” spre capătul rece, până când câmpul electric creat le oprește migrarea (ca la joncțiunea PN din [Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Cât de puternic e efectul depinde de metal. Două metale diferite dau tensiuni diferite, iar **diferența** lor e ce măsori.

```text
U ≈ S · (T_cald − T_rece)
```

Se citește „U egal S ori diferența de temperatură”. **S** e coeficientul Seebeck al perechii. Pentru **tipul K** (cromel–alumel, cel mai răspândit), S ≈ **41 µV/°C**. Exemplu: la 300 °C, cu joncțiunea rece la 25 °C: U ≈ 41 × 10⁻⁶ × 275 ≈ **11,3 mV**.

::: info 🧠 Un termocuplu măsoară o DIFERENȚĂ, ca un voltmetru

Termocuplul nu „știe” temperatura vârfului; știe doar cu cât e vârful mai cald decât **joncțiunea rece** (locul unde firele lui se leagă de cuprul plăcii electronice). E aceeași idee ca tensiunea din [Sesiunea 2](/ro/sessions/embedded-hil/session-2): o diferență față de o referință. Ca să afle temperatura absolută, electronica măsoară separat temperatura joncțiunii reci (cu un alt senzor) și o adună. Procedeul se numește **compensarea joncțiunii reci**. Dacă senzorul de compensare e lângă o placă electronică încălzită, toată citirea se deplasează cu aceeași eroare: o eroare **sistematică** ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)).

:::

### 5.1 Milivolți și zgomot

Câțiva milivolți sunt exact domeniul de 60 mV al UT139C ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)), unde 10 µV de rezoluție înseamnă ~0,24 °C. Letconul are nevoie de un **amplificator** înaintea convertorului său analog-digital, și de aceleași precauții: contactele, brumul și, mai ales, încălzitorul alimentat cu PWM de zeci de wați chiar lângă senzor. Multe letcoane cu vârf integrat **opresc scurt încălzitorul** ca să citească senzorul „în liniște” (practică tipică la vârfurile de acest tip; nu e publicat pentru HS-02A).

::: details 🔬 Ce senzor are HS-02A?

FNIRSI nu publică tipul senzorului din vârfuri. Letcoanele cu vârf integrat (încălzitor și senzor în aceeași piesă) folosesc de obicei un termocuplu sau un rezistor a cărui rezistență variază cu temperatura (de exemplu un termistor). Principiul de reglaj din partea C e același în ambele cazuri. Contează ce urmează: **senzorul e în interiorul vârfului, nu la suprafața lui**, deci între temperatura afișată și cea de la punctul de contact există o diferență.

:::

### 5.2 Termocuplul de la UT139C

Manualul UT139C spune că aparatul măsoară temperatura cu un **termocuplu de tip K**, iar sonda din cutie (tip „punct”) e potrivită **doar sub 230 °C**. Consecința practică: **nu poți măsura vârful la 330 °C** cu sonda din cutie, dar poți face o verificare independentă la o temperatură mai joasă (experimentul 3 din secțiunea 12).

---

**📘 Partea C — Bucla de reglaj**

## Capitolul 6: Bucla deschisă și bucla închisă {#capitolul-6}

- **Bucla deschisă:** aplici o comandă fixă și speri. Un letcon clasic de 30 W fără reglaj: temperatura lui finală depinde de cât de repede pierde căldură, adică de aer, de vârf, de ce atingi.
- **Bucla închisă:** **măsori** rezultatul, îl **compari** cu ce vrei și **corectezi** comanda. Trei termeni:

| Termen | Ce e | La letcon |
|---|---|---|
| **consemnul** (setpoint) | valoarea dorită | temperatura setată, de exemplu 330 °C |
| **măsura** | valoarea citită de senzor | temperatura din interiorul vârfului |
| **eroarea e(t)** | consemn − măsură | pozitivă = prea rece → mai multă putere |

Când comanda **reduce** eroarea (prea rece → încălzești mai tare), reacția se numește **negativă**. Reacția negativă stabilizează: e principiul termostatului, al pilotului automat și al autoscaling-ului dintr-un cluster.

::: tip 💡 Analogia QualiAdept: dușul

Apa e prea rece, rotești robinetul spre cald, apoi aștepți. Dacă te grăbești și rotești prea mult, apa devine prea fierbinte, rotești înapoi, și tot așa. Tu ești regulatorul, pielea e senzorul, iar întârzierea dintre robinet și duș e motivul pentru care oscilezi. Toată teoria reglajului încearcă să evite exact asta.

:::

## Capitolul 7: Reglajul pornit/oprit cu histerezis {#capitolul-7}

Cel mai simplu regulator: **pornește** încălzitorul când temperatura scade sub consemn − 5 °C și îl **oprește** când trece de consemn + 5 °C. Cele două praguri diferite sunt **histerezisul**, aceeași idee ca la comparatorul frecvențmetrului din [Sesiunea 11](/ro/sessions/embedded-hil/session-11): fără el, încălzitorul ar comuta de mii de ori pe secundă în jurul consemnului.

![Fig. 4 — Simulare ilustrativă: reglaj pornit/oprit cu histerezis față de PID, cu aceeași limită de putere și aceeași perturbație la t = 35 s](/images/sessions/embedded-hil/m2/fig75_bucla.png)
<span class="image-caption">**Fig. 4** — Simulare ilustrativă: reglaj pornit/oprit cu histerezis față de PID, cu aceeași limită de putere și aceeași perturbație la t = 35 s</span>

Curba portocalie arată defectul: temperatura **oscilează** în jurul consemnului (aici între ~325 și ~347 °C). Senzorul are o mică întârziere față de vârf, iar încălzitorul încă împinge căldură după ce a fost oprit, deci temperatura trece de prag înainte ca regulatorul să reacționeze.

## Capitolul 8: Regulatorul PID: proporțional, integral, derivativ {#capitolul-8}

Regulatorul **PID** calculează puterea din trei termeni, fiecare folosind o unealtă din [Sesiunea 1](/ro/sessions/embedded-hil/session-1):

```text
P(t) = K_p · e(t) + K_i · ∫ e(t) dt + K_d · de/dt
```

| Termen | Ce face | Întrebarea la care răspunde | Analogia de la duș |
|---|---|---|---|
| **P**roporțional, K_p · e | cu cât eroarea e mai mare, cu atât mai multă putere | „Cât de departe sunt acum?” | rotești mult când apa e foarte rece |
| **I**ntegral, K_i · ∫ e dt | adună eroarea în timp (aria din [Sesiunea 1](/ro/sessions/embedded-hil/session-1)) și împinge până o anulează | „De cât timp sunt sub țintă?” | dacă tot e puțin rece, mai rotești câte puțin |
| **D**erivativ, K_d · de/dt | frânează când eroarea scade repede (panta din [Sesiunea 1](/ro/sessions/embedded-hil/session-1)) | „Cât de repede mă apropii?” | începi să închizi înainte să ajungă fierbinte |

- **Doar P** lasă o **eroare permanentă**: la consemn, eroarea e zero, deci și puterea ar fi zero, dar vârful are nevoie de ~5 W ca să nu se răcească. Se stabilizează puțin sub consemn, acolo unde K_p · e = puterea în gol.
- **I** elimină eroarea permanentă: cât timp mai există o diferență, integrala crește și adaugă putere. Exact cei ~5 W de menținere vin, în regim stabil, din termenul integral.
- **D** reduce **suprareglarea** (trecerea peste consemn la încălzire).

În figură, curba albastră (PID) urcă la limita de putere, frânează înainte de consemn, depășește cu ~3 °C (față de ~17 °C la pornit/oprit) și apoi stă la 330 °C cu ~5 W. La perturbație (lipești pe un pad care „trage” 15 W), PID-ul crește puterea și pierde doar ~4 °C; reglajul pornit/oprit pierde ~9 °C și continuă să oscileze.

| Măsura de performanță | Definiție | Unde o vezi |
|---|---|---|
| **timpul de creștere** | cât durează urcarea spre consemn | încălzirea de la pornire |
| **suprareglarea** (overshoot) | cât trece peste consemn | vârful de după încălzire |
| **timpul de stabilizare** | după cât timp rămâne într-o bandă în jurul consemnului | cât aștepți până lipești |
| **eroarea staționară** | diferența rămasă în regim stabil | ce afișează letconul după un minut în gol |
| **revenirea după perturbație** | cât scade și în cât timp revine | lipirea pe un pad mare |

::: danger ⚠️ Capcană

FNIRSI nu publică algoritmul de reglaj al HS-02A. Simularea folosește un PID generic pe modelul termic ilustrativ din partea A, ca să arate comportamentul tipic. Ce face letconul tău îl observi la banc (secțiunea 12).

:::

::: info 🧠 Afișajul arată măsura, nu vârful

Regulatorul ține la consemn **temperatura senzorului**, care e în interiorul vârfului. Când lipești pe un pad mare, căldura curge din vârf în placă, iar **suprafața** vârfului devine mai rece decât interiorul. Afișajul poate arăta 330 °C în timp ce la contact sunt mult mai puține grade. Diferența crește cu masa termică a ce lipești și cu rezistența termică a contactului (de aici importanța fluxului și a unui strat de aliaj pe vârf, în [Sesiunea 14](/ro/sessions/embedded-hil/session-14) și [Sesiunea 15](/ro/sessions/embedded-hil/session-15)).

:::

## Capitolul 9: Puterea pe încălzitor: P = U²/R și PWM {#capitolul-9}

Încălzitorul e un rezistor ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). La tensiunea de alimentare U, puterea maximă e P = U² / R. Dacă letconul dă 100 W la 20 V, rezistența încălzitorului e de ordinul R = U² / P = 400 / 100 = **4 Ω** (estimare din specificații; valoarea reală nu e publicată).

![Fig. 5 — Stânga: puterea maximă la fiecare tensiune PD, pentru un încălzitor ilustrativ de 4 Ω. Dreapta: limita de putere ca factor de umplere PWM](/images/sessions/embedded-hil/m2/fig76_putere_pwm.png)
<span class="image-caption">**Fig. 5** — Stânga: puterea maximă la fiecare tensiune PD, pentru un încălzitor ilustrativ de 4 Ω. Dreapta: limita de putere ca factor de umplere PWM</span>

- **Tensiunea contează la pătrat.** La 9 V, același încălzitor dă doar 81 / 4 ≈ **20 W**, de cinci ori mai puțin decât la 20 V. Manualul permite alegerea tensiunii PD între 9, 12, 15 și 20 V (implicit 20 V): o tensiune mai mică înseamnă o încălzire mai lentă și o revenire mai slabă după perturbații.
- **Regulatorul nu variază tensiunea; o comută.** Încălzitorul primește U întreagă o fracțiune D din timp: **PWM** ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Puterea medie e P = D · U² / R. **Limita de putere în procente** din meniu (recenzia indică **65 %** ca valoare implicită) e, practic, un plafon pentru D.
- Căldura nu „vede” impulsurile de PWM: vârful are o constantă de timp termică de zeci de secunde, mult mai mare decât perioada PWM, deci face singur media ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)), exact ca pe DCV în [Sesiunea 5](/ro/sessions/embedded-hil/session-5).

---

**📘 Partea D — Alimentarea USB-C Power Delivery**

## Capitolul 10: De ce 20 V și cum se ajunge acolo {#capitolul-10}

Un port USB dă implicit **5 V**. La 5 V, 100 W ar cere 20 A: fire groase și contacte uriașe (pierderile pe cablu cresc cu I², [Sesiunea 2](/ro/sessions/embedded-hil/session-2)). La 20 V, aceeași putere cere doar **5 A**. De aceea letconul cere tensiune mare.

**USB Power Delivery (PD)** e protocolul prin care sursa și consumatorul se pun de acord asupra tensiunii, comunicând digital pe un fir dedicat din cablul USB-C, **firul CC**.

![Fig. 6 — Stânga: negocierea USB Power Delivery, simplificat. Dreapta: căderea de tensiune pe cablu la curent mare](/images/sessions/embedded-hil/m2/fig77_usb_pd.png)
<span class="image-caption">**Fig. 6** — Stânga: negocierea USB Power Delivery, simplificat. Dreapta: căderea de tensiune pe cablu la curent mare</span>

- **Pornirea e mereu la 5 V**: un dispozitiv care nu știe PD nu primește niciodată 20 V din greșeală.
- Sursa trimite lista de oferte (**PDO**, Power Data Objects): tensiunile și curenții pe care îi poate da.
- Consumatorul cere una; sursa acceptă și abia apoi ridică tensiunea.
- **QC** (Quick Charge) e un protocol mai vechi, al altui producător, cu același scop; manualul îl listează ca alternativă.

::: danger ⚠️ Cablul face parte din alimentare

Peste 3 A, standardul USB-C cere un cablu cu un mic cip de identificare, **e-marker**, care îi spune sursei că firele suportă 5 A. Fără el, sursa limitează la 3 A, deci la 20 V × 3 A = **60 W**, chiar cu un încărcător de 100 W. Ai nevoie de **ambele**: un încărcător PD care oferă 20 V / 5 A și un cablu USB-C de 5 A (100 W).

:::

## Capitolul 11: Resetul sub sarcină: brownout-ul din Sesiunea 9, la letcon {#capitolul-11}

Cablul și contactele au rezistență. La 5 A, 0,15 Ω (dus-întors) înseamnă o cădere de 5 × 0,15 = **0,75 V** (figura din dreapta): exact **burden voltage** din [Sesiunea 9](/ro/sessions/embedded-hil/session-9), doar că aici „aparatul” e cablul. În plus, unele încărcătoare își scad singure tensiunea sau se protejează când sunt solicitate la maxim.

Recenzia independentă raportează că HS-02A **se resetează uneori chiar pe un încărcător de 100 W**, pentru că nu are protecție la subtensiune, și că problema dispare când puterea e limitată (de aici limita implicită de 65 %). E același mecanism ca brownout-ul plăcii ESP32 din [Sesiunea 9](/ro/sessions/embedded-hil/session-9): un consum mare scade tensiunea sub pragul la care electronica funcționează sigur.

> **🔧 Ce faci dacă letconul se resetează**
>
> - verifici întâi **lanțul de alimentare**: încărcătorul (oferă 20 V / 5 A?), cablul (5 A cu e-marker?), contactele;
> - păstrezi sau reduci **limita de putere** (65 % e un compromis: încălzire puțin mai lentă, fără resetări);
> - abia apoi suspectezi letconul. Recenzia menționează și o versiune de firmware modificată; nu o recomandăm aici fără documentație oficială.

---

**📘 Partea E — HS-02A în practică**

## Capitolul 12: Setările și vârfurile {#capitolul-12}

| Setare (manual / pagina produsului) | Ce face | Legătura cu teoria |
|---|---|---|
| temperatura de lucru și 3 temperaturi presetate | consemnul regulatorului | secțiunea 6 |
| tensiunea PD: 9 / 12 / 15 / 20 V (implicit 20 V) | ce cere letconul de la încărcător | P = U²/R, secțiunile 9–10 |
| limita de putere (%) | plafon pentru factorul de umplere | PWM; recenzia: 65 % implicit |
| mod de putere adaptivă | letconul își ajustează puterea după sursă (activare la pornire, din manual) | evită suprasolicitarea sursei |
| somn: timp și temperatură | după un timp fără mișcare, coboară la o temperatură de așteptare | oxidarea vârfului încetinește la temperatură mai mică ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) |
| oprire automată | se oprește complet după o perioadă de inactivitate | siguranță |
| blocare (child lock) | blochează butoanele | previne schimbări accidentale |

![Fig. 7 — Familii de forme de vârfuri (schematic) și utilizările tipice](/images/sessions/embedded-hil/m2/fig78_varfuri.png)
<span class="image-caption">**Fig. 7** — Familii de forme de vârfuri (schematic) și utilizările tipice</span>

HS-02A vine cu șase vârfuri: **K, KU, JS, I, C2, B**. Manualul cere **doar vârfuri originale**, iar cele de la HS-02A și HS-02B **nu sunt compatibile** între ele. Regula de alegere, din partea A: **vârful trebuie să aibă masă termică și suprafață de contact potrivite pentru ce lipești**. Un vârf conic fin are puțină căldură stocată și un contact mic, deci pe o bară de pini legată la planul de masă al plăcii se răcește imediat. Pentru barele de pini din [Sesiunea 18](/ro/sessions/embedded-hil/session-18) vei folosi un vârf **teșit sau tip cuțit**, nu cel mai subțire.

::: danger ⚠️ Capcană

Denumirile formelor diferă între producători, iar figura e schematică. Uită-te la fiecare vârf din cutie și potrivește-l cu familia de formă, nu după literă.

:::

::: danger ⚠️ Siguranța (din manual și din Sesiunea 6)

- Vârful ajunge **până la 450 °C**. Nu atingi zonele fierbinți în timpul lucrului sau imediat după.
- Schimbi vârful doar cu letconul **oprit și răcit**; manualul recomandă să-l rotești ușor dacă se blochează la introducere.
- Mânerul se încălzește în sesiuni lungi (recenzia: ~45 °C după 30 de minute la 300 °C): fă pauze.
- Letconul stă în suport sau pe covorul siliconic, niciodată pe cablul lui.

:::

## Capitolul 13: Pe banc și unghiul QA {#capitolul-13}

> **🔧 Pe banc: experimente**
>
> | Experiment | Ce faci | Predicția / ce afli |
> |---|---|---|
> | 1. Lanțul de alimentare | Notează încărcătorul (ce PDO oferă, scris pe el) și cablul (e marcat 5 A / 100 W?). | fără 20 V / 5 A și cablu de 5 A: maximum 60 W |
> | 2. Timpul de încălzire | Cronometrează pornirea până la 330 °C, cu limita de putere la 65 %, apoi la 80 % (letconul răcit între încercări). | ordinul a 7–10 s; la 80 % mai repede (secțiunea 4) |
> | 3. Oracolul independent | Setează 200 °C. Pune pe vârf o picătură de fludor (topit, face contact termic bun) și atinge-o cu sonda K a UT139C (manual: sonda din cutie doar sub 230 °C). | citirea UT139C ușor sub 200 °C: rezistența termică a contactului + toleranțele ambelor instrumente |
> | 4. Vârful și masa | Letconul deconectat și rece: Ω între vârf și GND-ul USB-C (checklist 7.4). | câțiva Ω, OL sau kΩ–MΩ: notează |
> | 5. Somnul | Setează somn după 1 minut, la 150 °C. Lasă letconul nemișcat. | temperatura coboară; la mișcare revine |
> | 6. Revenirea după perturbație | La 330 °C, atinge 3 secunde planul de masă al unei plăci vechi sau o bucată de cupru și urmărește afișajul. | scade câteva grade și revine; cu 9 V în loc de 20 V, scade mai mult |
>
> Experimentul 3 nu calibrează letconul: arată doar dacă afișajul e „în jurul” unei măsurători independente. O diferență de câteva grade e normală; zeci de grade înseamnă un vârf defect, un senzor problematic sau un contact termic prost.

#### 🕵️ Ochiul de Tester

- **Metrica raportată de sistem nu e un oracol independent.** Afișajul letconului e valoarea pe care regulatorul o folosește ca să se corecteze: e „telemetria proprie” a sistemului. Un test bun o confruntă cu o măsurătoare independentă (experimentul 3), exact cum nu validezi un serviciu doar pe baza propriului lui health check.
- **Testarea unui sistem cu buclă închisă se face pe răspunsul la treaptă și la perturbație.** Timpul de creștere, suprareglarea, timpul de stabilizare și revenirea după perturbație sunt criterii măsurabile, ca latența și timpul de recuperare dintr-un SLO. Un letcon „bun” nu e doar cel care ajunge la 330 °C, ci cel care rămâne acolo când lipești.
- **Cauza unui reset intermitent poate fi în lanțul de dependențe.** Letconul care se resetează sub sarcină arată ca un defect al letconului, dar cauza e în încărcător, cablu sau contacte. E aceeași lecție ca brownout-ul din [Sesiunea 9](/ro/sessions/embedded-hil/session-9) și ca un test care pică doar pe un anumit runner de CI.
- **Configurația e parte din mediul de test.** Tensiunea PD, limita de putere, vârful, temperatura de somn și versiunea de firmware schimbă comportamentul. Notează-le în jurnalul de banc împreună cu rezultatele, ca pe versiunile din spatele unui build.

## Capitolul 14: Recapitulare și verificare 🎯 {#capitolul-14}

### 14.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Temperatură vs căldură | stare vs energie transferată | K = °C + 273,15; Q în jouli | [Capitolul 1](#capitolul-1) |
| Capacitatea termică | jouli pentru 1 °C | Q = m·c·ΔT; C_th = m·c | [Capitolul 3](#capitolul-3) |
| Rezistența termică | Ohm pentru căldură | ΔT = P · R_th | [Capitolul 3](#capitolul-3) |
| Modelul termic | aceeași ecuație ca RC | C_th·dT/dt = P − (T − T_amb)/R_th; τ_th = R_th·C_th | [Capitolul 4](#capitolul-4) |
| Puterea în gol | ce pierde vârful în aer | ordinul câtorva W (ilustrativ: 5,4 W) | [Capitolul 9](#capitolul-9) |
| Termocuplul | tensiune din diferența de temperatură | U ≈ S·ΔT; tip K ≈ 41 µV/°C | [Capitolul 5](#capitolul-5) |
| Joncțiunea rece | referința termocuplului | compensată separat; sursă de eroare sistematică | [Capitolul 5](#capitolul-5) |
| Bucla închisă | măsori, compari, corectezi | e = consemn − măsură; reacție negativă | [Capitolul 6](#capitolul-6) |
| Pornit/oprit | simplu, dar oscilează | histerezis ± câteva grade | [Capitolul 7](#capitolul-7) |
| PID | prezent, trecut, tendință | K_p·e + K_i·∫e dt + K_d·de/dt | [Capitolul 8](#capitolul-8) |
| Puterea | U contează la pătrat; regulatorul comută | P = D · U²/R; 9 V ≈ 1/5 din puterea de la 20 V | [Capitolul 9](#capitolul-9) |
| USB-C PD | negociere pe firul CC; pornire la 5 V | 20 V / 5 A cere cablu cu e-marker; altfel 60 W | [Capitolul 10](#capitolul-10) |
| Resetul sub sarcină | căderea pe lanțul de alimentare | ca brownout-ul din [Sesiunea 9](/ro/sessions/embedded-hil/session-9); limita de putere ajută | [Capitolul 11](#capitolul-11) |
| HS-02A | 9–20 V, 100 W, 100–450 °C | vârfuri K, KU, JS, I, C2, B (doar originale) | [Capitolul 5](#capitolul-5) |

### 14.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Care e diferența dintre temperatură și căldură? Dă un exemplu cu letconul. [→ răspuns](#raspuns-1)

2\. Un vârf are C_th = 1,5 J/K. Câtă energie trebuie de la 25 °C la 325 °C și cât durează la 60 W, ignorând pierderile? [→ răspuns](#raspuns-2)

3\. Vârful pierde în aer cu R_th = 60 K/W. Ce putere trebuie ca să-l ții la 345 °C într-o cameră de 25 °C? [→ răspuns](#raspuns-3)

4\. De ce ecuația termică a vârfului are aceeași soluție ca încărcarea unui condensator? [→ răspuns](#raspuns-4)

5\. Un termocuplu de tip K dă 9,0 mV, iar joncțiunea rece e la 30 °C. Ce temperatură are joncțiunea caldă? [→ răspuns](#raspuns-5)

6\. De ce un regulator doar proporțional lasă vârful puțin sub consemn? [→ răspuns](#raspuns-6)

7\. Ce rol are termenul derivativ? Leagă-l de o unealtă din [Sesiunea 1](/ro/sessions/embedded-hil/session-1). [→ răspuns](#raspuns-7)

8\. Letconul dă 100 W la 20 V. Cât dă la 12 V, cu același încălzitor? Dar cu limita de putere la 65 %, la 20 V? [→ răspuns](#raspuns-8)

9\. Ai un încărcător de 100 W și un cablu USB-C obișnuit, fără e-marker. Ce putere maximă poate primi letconul? [→ răspuns](#raspuns-9)

10\. Letconul se resetează când lipești pe un plan de masă mare. Care e cauza probabilă și ce verifici întâi? [→ răspuns](#raspuns-10)

11\. Afișajul arată 330 °C, dar aliajul se topește greu pe un pad mare. Cum explici? [→ răspuns](#raspuns-11)

12\. De ce verificarea cu sonda UT139C se face la 200 °C și nu la 330 °C? [→ răspuns](#raspuns-12)

### 14.3 Ce urmează

În [Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul](/ro/sessions/embedded-hil/session-14) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când regulatorul crede un senzor sau un program 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Letconul tău e un sistem cu buclă închisă: un senzor măsoară, un regulator decide, un încălzitor execută. Bucla e exact atât de bună cât senzorul pe care îl crede. Iar funcțiile de siguranță (somnul, oprirea automată, limita de putere) sunt scrise în software. Cele două incidente de mai jos arată fiecare câte o jumătate din problemă: un senzor de nivel care arăta greșit și o mașină la care protecțiile hardware fuseseră înlocuite cu software.
:::

### B.1 Rafinăria BP Texas City (23 martie 2005)

La pornirea unei instalații de izomerizare din rafinăria BP de la Texas City, o coloană de distilare (raffinate splitter, înaltă de circa 52 m) a fost umplută cu lichid mult peste nivelul normal. Lichidul a ieșit prin supapele de siguranță, a ajuns într-un rezervor de evacuare și apoi în atmosferă. Explozia și incendiul care au urmat au ucis **15 oameni** și au rănit **180**.

Raportul CSB (comisia americană de investigare a accidentelor chimice) arată că, la ora 13:04, nivelul real al lichidului în coloană ajunsese la **158 de picioare (48 m)**, în timp ce sistemul de control le arăta operatorilor **7,9 picioare (2,4 m)**. **Traductorul de nivel** fusese raportat înainte de pornire ca dând citiri inexacte și având nevoie de calibrare, dar nu fusese reparat, pentru că nu mai era timp în programul reviziei. Nici vizorul de sticlă al coloanei nu putea fi folosit: era murdar pe interior.

**Legătura cu sesiunea:** bucla de reglaj (Capitolele 6–8) acționează pe baza a ceea ce arată senzorul, nu a ceea ce se întâmplă de fapt. Afișajul letconului arată temperatura **termocuplului din vârf** (Capitolul 5), nu pe cea a îmbinării.

**Lecția pentru tester:** Un senzor raportat ca „inexact” nu e o problemă cosmetică, ci un oracol stricat. Înainte să te bazezi pe o buclă de reglaj, verifică senzorul cu o măsurare independentă. La letcon, asta e verificarea cu un termometru cu termocuplu sau cu fludorul care trebuie să se topească la temperatura afișată.

*Surse:* [U.S. Chemical Safety and Hazard Investigation Board, „Investigation Report: Refinery Explosion and Fire, BP Texas City” (Report No. 2005-04-I-TX, 2007)](https://www.govinfo.gov/content/pkg/GOVPUB-Y3_C42_2-PURL-LPS100906/pdf/GOVPUB-Y3_C42_2-PURL-LPS100906.pdf)

### B.2 Therac-25 (1985–1987)

Therac-25 era un accelerator liniar pentru radioterapie, controlat de calculator. Au fost instalate 11 aparate, 5 în SUA și 6 în Canada. Între 1985 și 1987 au avut loc **șase accidente** în care pacienți au primit **supradoze masive** de radiație.

Investigația lui N. Leveson și C. Turner arată că modelele anterioare, Therac-6 și Therac-20, aveau **protecții hardware** (interblocări) care opreau fizic aparatul într-o stare periculoasă. La Therac-25, producătorul s-a bazat pe capacitatea calculatorului de a controla și monitoriza hardware-ul și **nu a mai dublat** toate aceste protecții. Defectele software au putut astfel să ajungă direct la pacient.

Aparatul a fost rechemat în 1987 pentru modificări extinse de proiect, inclusiv **protecții hardware împotriva erorilor de software**.

**Legătura cu sesiunea:** somnul, oprirea automată și limita de putere ale HS-02A sunt funcții software (Capitolul 12). Sunt utile, dar nu sunt o protecție de siguranță: letconul cald se pune în suport, iar la final se scoate din priză.

**Lecția pentru tester:** Când o protecție trece din hardware în software, testul ei se schimbă: trebuie să verifici explicit ce se întâmplă când software-ul greșește. O protecție nu e verificată până nu ai provocat condiția pe care trebuie să o oprească.

*Surse:* [N. Leveson, C. S. Turner, „An Investigation of the Therac-25 Accidents”, IEEE Computer 26(7), 1993](https://web.mit.edu/6.033/2004/wwwdocs/papers/Therac_1.html)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Care e diferența dintre temperatură și căldură? Dă un exemplu cu letconul.*

Temperatura e o stare (cât de agitați sunt atomii), căldura e energie transferată. Aceeași căldură ridică mult temperatura unui vârf mic și aproape deloc pe cea a unei plăci mari de cupru.

### A.2 Întrebarea 2 {#raspuns-2}

*Un vârf are C_th = 1,5 J/K. Câtă energie trebuie de la 25 °C la 325 °C și cât durează la 60 W, ignorând pierderile?*

Q = 1,5 × 300 = **450 J**; t = 450 / 60 = **7,5 s**.

### A.3 Întrebarea 3 {#raspuns-3}

*Vârful pierde în aer cu R_th = 60 K/W. Ce putere trebuie ca să-l ții la 345 °C într-o cameră de 25 °C?*

P = ΔT / R_th = 320 / 60 ≈ **5,3 W**.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce ecuația termică a vârfului are aceeași soluție ca încărcarea unui condensator?*

Pentru că are aceeași formă: viteza de schimbare (dT/dt) e proporțională cu diferența rămasă (P·R_th + T_amb − T), cu C_th în rolul lui C și R_th în rolul lui R. Soluția e aceeași exponențială, cu τ_th = R_th · C_th.

### A.5 Întrebarea 5 {#raspuns-5}

*Un termocuplu de tip K dă 9,0 mV, iar joncțiunea rece e la 30 °C. Ce temperatură are joncțiunea caldă?*

ΔT = 9,0 mV / 41 µV/°C ≈ 220 °C, deci T ≈ 30 + 220 = **250 °C**.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce un regulator doar proporțional lasă vârful puțin sub consemn?*

La consemn, eroarea e zero, deci puterea comandată ar fi zero, dar vârful are nevoie de putere în gol ca să nu se răcească. Se stabilizează acolo unde K_p · e = puterea în gol, adică puțin sub consemn. Termenul integral elimină această diferență.

### A.7 Întrebarea 7 {#raspuns-7}

*Ce rol are termenul derivativ? Leagă-l de o unealtă din [Sesiunea 1](/ro/sessions/embedded-hil/session-1).*

Reacționează la viteza de schimbare a erorii, de/dt (derivata, panta din [Sesiunea 1](/ro/sessions/embedded-hil/session-1)): frânează când temperatura se apropie repede de consemn și reduce suprareglarea.

### A.8 Întrebarea 8 {#raspuns-8}

*Letconul dă 100 W la 20 V. Cât dă la 12 V, cu același încălzitor? Dar cu limita de putere la 65 %, la 20 V?*

R = 400/100 = 4 Ω; la 12 V: 144 / 4 = **36 W**. Cu limita la 65 %, la 20 V: 0,65 × 100 = **65 W** (medie, prin PWM).

### A.9 Întrebarea 9 {#raspuns-9}

*Ai un încărcător de 100 W și un cablu USB-C obișnuit, fără e-marker. Ce putere maximă poate primi letconul?*

Fără e-marker, curentul e limitat la 3 A: 20 V × 3 A = **60 W**.

### A.10 Întrebarea 10 {#raspuns-10}

*Letconul se resetează când lipești pe un plan de masă mare. Care e cauza probabilă și ce verifici întâi?*

Consumul maxim coboară tensiunea de alimentare (cădere pe cablu și contacte, limitarea încărcătorului) sub pragul electronicii: un brownout, ca în [Sesiunea 9](/ro/sessions/embedded-hil/session-9). Verifici încărcătorul și cablul, apoi reduci limita de putere.

### A.11 Întrebarea 11 {#raspuns-11}

*Afișajul arată 330 °C, dar aliajul se topește greu pe un pad mare. Cum explici?*

Senzorul e în interiorul vârfului, iar regulatorul ține la 330 °C interiorul. Căldura curge din vârf în padul mare, deci suprafața de contact e mai rece. Ajută un vârf cu masă termică și suprafață mai mare, flux și un strat de aliaj pe vârf ([Sesiunea 14](/ro/sessions/embedded-hil/session-14), [Sesiunea 15](/ro/sessions/embedded-hil/session-15)).

### A.12 Întrebarea 12 {#raspuns-12}

*De ce verificarea cu sonda UT139C se face la 200 °C și nu la 330 °C?*

Manualul UT139C spune că sonda K din cutie e potrivită doar sub 230 °C. La 200 °C ești în interiorul limitei ei, iar fludorul Sn60/Pb40 e deja topit și face contact termic bun.

---

- ⬅️ [Sesiunea 12: Incertitudine, categorii CAT și mentenanță](/ro/sessions/embedded-hil/session-12)
- ➡️ **Sesiunea următoare:** [Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul](/ro/sessions/embedded-hil/session-14)
