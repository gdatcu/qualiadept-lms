---
title: "Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32"
description: "explici de ce ampermetrul se leagă în serie și ce se întâmplă dacă îl pui în paralel; explici cum un șunt transformă curentul în tensiune (U = I · R_șunt);"
---

# Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-9.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-9-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce ampermetrul se leagă **în serie** și ce se întâmplă dacă îl pui în paralel;
- explici cum un **șunt** transformă curentul în tensiune (U = I · R_șunt);
- calculezi **burden voltage** și efectul lui asupra circuitului, inclusiv resetările prin **brownout**;
- alegi borna și domeniul (mA sau 10A) și respecți limita de timp la curenți mari;
- citești consumul ESP32-S3 pe moduri (de la deep sleep, câțiva µA, la TX, sute de mA) și explici diferența dintre **cip** și **placă**;
- calculezi **curentul mediu** și autonomia pe baterie;
- folosești un **șunt extern** ca să măsori curentul ca tensiune.
:::

Tensiunea o măsori atingând două puncte. Curentul e altfel: ca să-l măsori, **tot curentul trebuie să treacă prin aparat**. De aici vin toate diferențele: altă bornă, alt circuit intern, alt efect asupra circuitului și singurul mod în care poți arde o siguranță dintr-o greșeală de o secundă. La final aplicăm totul pe consumul plăcii ESP32-S3, cu valorile din datasheet.

> **📋 Sursa datelor**
>
> Domeniile, rezoluțiile, precizia, siguranțele, regula de timp la curenți mari și avertizarea sonoră vin din **manualul UT139A/B/C**. Consumul ESP32-S3 pe moduri vine din **ESP32-S3 Series Datasheet v1.6** (Espressif), secțiunea 4.6 Current Consumption. **Burden voltage nu e specificat** de UNI-T pentru UT139C; valorile din figuri sunt ilustrative, iar valoarea reală a aparatului tău o măsori în secțiunea 10.

**🆕 Concepte noi:** inserția în serie · șuntul și tensiunea maximă a ADC-ului · dualitatea voltmetru–ampermetru · burden voltage și rezistența de burden · eroarea de burden · cădere de tensiune pe linia de alimentare · brownout · coeficientul de temperatură al șuntului · limita de timp la curenți mari · consumul pe moduri de funcționare (deep sleep, light sleep, modem sleep, activ, TX/RX) · consumul plăcii vs al cipului · medie pe fereastră vs vârf · curentul mediu și autonomia · șuntul extern

> 💡 Știai că? Această sesiune este **Capitolul 1.3** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: De ce în serie: curentul e „prin”, nu „între” {#capitolul-1}

Din [Sesiunea 2](/ro/sessions/embedded-hil/session-2): tensiunea e **între** două puncte, curentul e **prin** fir. Ca să numeri câtă sarcină trece pe secundă (I = ΔQ / Δt), contorul trebuie să stea **pe drumul sarcinii**. Asta înseamnă să **deschizi bucla** și s-o închizi prin aparat.

![Fig. 1 — Ampermetrul intră în circuit: deschizi bucla (cu alimentarea oprită) și o închizi prin aparat](/images/sessions/embedded-hil/m1/fig45_serie.png)
<span class="image-caption">**Fig. 1** — Ampermetrul intră în circuit: deschizi bucla (cu alimentarea oprită) și o închizi prin aparat</span>

::: tip 💡 Analogia QualiAdept: apometrul se montează pe țeavă

Un manometru (presiunea) îl poți înșuruba pe o derivație, fără să oprești apa din casă: e voltmetrul. Un apometru (debitul) trebuie montat **pe țeavă**: tai țeava, montezi apometrul, iar apa trece prin el. Asta e ampermetrul. Și, ca la apometru, montajul se face cu apa oprită: manualul UT139C cere **oprirea alimentării înainte să legi aparatul în serie**.

:::

## Capitolul 2: Șuntul: cum devine curentul o tensiune {#capitolul-2}

În [Sesiunea 7](/ro/sessions/embedded-hil/session-7) am stabilit că aparatul are un singur „ochi”, convertorul, care înțelege doar tensiune. Pentru curent, aparatul pune pe drumul curentului un rezistor mic și cunoscut, **șuntul**, și măsoară tensiunea de pe el (legea lui Ohm, [Sesiunea 2](/ro/sessions/embedded-hil/session-2)):

```text
U_șunt = I · R_șunt        →        I = U_șunt / R_șunt
```

![Fig. 2 — Stânga: șuntul transformă curentul într-o tensiune mică. Dreapta: voltmetrul și ampermetrul au idealuri opuse](/images/sessions/embedded-hil/m1/fig46_sunt_dualitate.png)
<span class="image-caption">**Fig. 2** — Stânga: șuntul transformă curentul într-o tensiune mică. Dreapta: voltmetrul și ampermetrul au idealuri opuse</span>

**De ce trei poziții (µA, mA, 10A)?** Convertorul lucrează cu tensiuni de ordinul a câteva sute de milivolți la capăt de scală. Ca 6 mA și 10 A să producă tensiuni comparabile, șuntul trebuie să fie de mii de ori mai mic la curenți mari. Exemplu **ilustrativ**, presupunând ~600 mV la capăt de scală:

| Poziția / domeniu | Curent la capăt de scală | Șunt care dă ~600 mV | Observație |
|---|---|---|---|
| µA (6000 µA) | 6 mA | 100 Ω | șunt mare: semnal bun la curenți mici |
| mA (600 mA) | 0,6 A | 1 Ω | plus siguranța FF 0,6 A în serie |
| 10A (10 A) | 10 A | 0,01 Ω (10 mΩ) | de obicei ~100 mV la 10 A, nu 600 mV |

::: danger ⚠️ Capcană

Valorile reale ale șunturilor din UT139C **nu sunt publicate**. Tabelul arată ordinele de mărime tipice și logica: cu cât curentul de măsurat e mai mare, cu atât șuntul e mai mic.

:::

### 2.1 Domeniile UT139C (manual)

| Poziția comutatorului | Domenii | Rezoluție | Precizie DC (manual) | Bornă |
|---|---|---|---|---|
| µA | 600,0 µA · 6000 µA | 0,1 µA · 1 µA | ±(0,7 % + 2) | mA/µA |
| mA | 60,00 mA · 600,0 mA | 10 µA · 0,1 mA | ±(0,7 % + 2) | mA/µA |
| 10A | 6,000 A · 10,00 A | 1 mA · 10 mA | ±(1,0 % + 3) | 10A |

::: danger ⚠️ Precizia: din nou două valori

Fișa seriei dă pentru UT139C pe curent DC o precizie „best accuracy” de **±(0,8 % + 2)**, iar tabelul din manualul scanat dă **±(0,7 % + 2)** pe µA și mA. E aceeași situație ca la tensiune ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): până verifici manualul tipărit, în teste folosește valoarea mai conservatoare, **±(0,8 % + 2)** pe µA/mA și ±(1,0 % + 3) pe 10A.

:::

### 2.2 Dualitatea voltmetru–ampermetru

::: info 🧠 Două idealuri opuse

Voltmetrul ideal are **R = ∞**: nu ia niciun curent, deci nu schimbă tensiunea pe care o măsoară. Ampermetrul ideal are **R = 0**: nu ia nicio tensiune, deci nu schimbă curentul pe care îl măsoară. Aparatele reale ratează idealul în direcții opuse: voltmetrul are 10 MΩ în loc de infinit (**loading**, [Sesiunea 8](/ro/sessions/embedded-hil/session-8)), ampermetrul are câțiva ohmi în loc de zero (**burden**, secțiunea 3). Și tot de aici vine greșeala fatală: un voltmetru pus în serie doar întrerupe circuitul (inofensiv), dar un **ampermetru pus în paralel e un scurtcircuit** ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)).

:::

## Capitolul 3: Burden voltage: ampermetrul „fură” tensiune {#capitolul-3}

Tot ce e între borna mA/µA și COM (șuntul, siguranța, firele interne, contactele) are o rezistență totală pe care o notăm **R_burden**. Curentul care trece prin aparat produce pe ea o cădere de tensiune numită **burden voltage** (în română, „căderea de tensiune pe aparat”):

```text
U_burden = I · R_burden
```

**Specificația tipică** a unui multimetru e în mV/mA (sau mV/A): cu cât crește căderea pe aparat pentru fiecare miliamper. De exemplu, 2 mV/mA înseamnă R_burden = 2 Ω. **UT139C nu are această specificație în manual**, de aceea o măsurăm (secțiunea 10).

### 3.1 Eroarea de burden, cu aceeași matematică ca la loading

Folosim din nou Thévenin ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): circuitul, văzut din punctul unde ai deschis bucla, e o sursă U_Th în serie cu R_Th (aici, R_circuit = toată rezistența buclei fără aparat). Fără aparat și cu aparat:

```text
fără aparat:  I_real   = U_Th / R_circuit
cu aparat:    I_citit  = U_Th / (R_circuit + R_burden)
eroarea:      (I_citit − I_real) / I_real = − R_burden / (R_circuit + R_burden)
```

Pasul algebric e identic cu cel din [Sesiunea 8](/ro/sessions/embedded-hil/session-8): I_citit / I_real = R_circuit / (R_circuit + R_burden), apoi scazi 1. **Formula e aceeași ca la loading, cu rolurile inversate**: acolo conta R_Th / R_in, aici contează R_burden / R_circuit.

![Fig. 3 — Eroarea de burden în funcție de rezistența circuitului, pentru trei valori ilustrative ale rezistenței aparatului](/images/sessions/embedded-hil/m1/fig47_burden.png)
<span class="image-caption">**Fig. 3** — Eroarea de burden în funcție de rezistența circuitului, pentru trei valori ilustrative ale rezistenței aparatului</span>

| Circuit | R_circuit | Curent real | Cu R_burden = 2 Ω (ilustrativ) | Eroare |
|---|---|---|---|---|
| LED pe 3,3 V, cu 270 Ω ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)) | 270 Ω (pe rezistor cad 1,3 V) | 4,815 mA | 1,3 / 272 = 4,779 mA | −0,7 % |
| baterie AA 1,5 V + 100 Ω | 100 Ω | 15,00 mA | 1,5 / 102 = 14,71 mA | −2,0 % |
| baterie AA 1,5 V + 10 Ω | 10 Ω | 150 mA | 1,5 / 12 = 125 mA | −17 % |
| 1,5 V + 100 kΩ, pe µA (R_burden ≈ 100 Ω) | 100 kΩ | 15,00 µA | 1,5 / 100,1 k = 14,99 µA | −0,1 % |

::: info 🧠 Circuitele de tensiune mică sunt cele mai sensibile

La LED, conta doar tensiunea de pe rezistor (1,3 V), nu cei 3,3 V ai sursei, pentru că LED-ul își „ia” partea lui fixă. Regula: burden-ul se compară cu **tensiunea disponibilă pentru a împinge curentul**. La 1,5 V sau la 1,3 V, câțiva zeci de milivolți pe aparat contează; la 12 V aproape deloc.

:::

### 3.2 Unde doare cel mai tare: pe linia de alimentare

Dacă pui ampermetrul **pe firul de alimentare al unei plăci**, căderea de pe aparat se scade din tensiunea care ajunge la placă:

```text
U_placă = U_sursă − I · R_burden
```

![Fig. 4 — Tensiunea care ajunge la placă, cu ampermetrul pe linia de 3,3 V, pentru diferite rezistențe de burden (ilustrativ)](/images/sessions/embedded-hil/m1/fig48_brownout.png)
<span class="image-caption">**Fig. 4** — Tensiunea care ajunge la placă, cu ampermetrul pe linia de 3,3 V, pentru diferite rezistențe de burden (ilustrativ)</span>

**Exemplu:** pe linia de 3,3 V, cu R_burden = 1,5 Ω, la un vârf de Wi-Fi de 340 mA (datasheet): U_placă = 3,3 − 0,34 × 1,5 = **2,79 V**.

Microcontrolerele au un **detector de brownout** (scădere de tensiune): dacă alimentarea coboară sub un prag, cipul se resetează singur, ca să nu execute cod cu o tensiune la care nu mai funcționează sigur. Pragul ESP32-S3 e configurabil în ESP-IDF; îl citim în Modulul 4. Consecința practică: **aparatul pus ca să măsori consumul poate provoca el însuși resetări** în exact momentele de consum maxim. E încă un efect al observatorului ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)).

> **🔧 Unde pui ampermetrul pe o placă**
>
> Pe linia de **5 V** (înainte de regulatorul de 3,3 V de pe placă), aceeași cădere de câteva sute de milivolți contează mult mai puțin: regulatorul primește 4,5–4,7 V și tot scoate 3,3 V. Pe linia de **3,3 V** (după regulator), căderea ajunge direct la cip. Când ai de ales, măsoară pe partea cu tensiune mai mare, înainte de regulator.

## Capitolul 4: Alegerea poziției: rezoluție contra burden {#capitolul-4}

Poziția µA are rezoluția cea mai bună (0,1 µA), dar și șuntul cel mai mare, deci burden-ul cel mai mare. Poziția 10A are burden mic, dar rezoluție de 1 mA. Alegerea e un compromis:

| Ce măsori | Poziția potrivită | De ce |
|---|---|---|
| curent necunoscut | **10A**, apoi cobori | manualul: „începe cu domeniul cel mai mare”; nu riști siguranța de 0,6 A |
| sub ~6 mA (deep sleep, scurgeri, senzori) | **µA** | rezoluție de 0,1–1 µA; burden mare, dar curenții mici produc căderi mici |
| 6 mA – 600 mA (LED-uri, placă activă) | **mA** | rezoluție de 10 µA – 0,1 mA |
| peste 600 mA | **10A** | singura bornă cu siguranță de 10 A |

::: danger ⚠️ Curenții care se schimbă și autorange-ul

Pe o sarcină care trece de la microamperi la sute de miliamperi (o placă care se trezește din somn), aparatul pe autorange schimbă domeniul. La multe multimetre, schimbarea domeniului de curent înseamnă comutarea altui șunt, iar asta poate produce un salt de burden sau chiar o întrerupere scurtă. Pentru sarcini dinamice, fixează domeniul manual cu RANGE (dacă aparatul permite pe funcția respectivă) și **verifică pe UT139C** cum se comportă. Mai mult: placa poate să nici nu pornească pe poziția µA, pentru că la pornire cere zeci de mA prin 100 Ω de burden.

:::

> **🔧 Avertizarea sonoră (manual)**
>
> Pe poziția mA, UT139C bipăie la curenți peste aproximativ **590 mA**, adică aproape de limita de 600 mA a siguranței FF 0,6 A. Pe poziția 10A bipăie continuu **peste 10 A**. Bipul e semnalul să întrerupi imediat măsurarea.

## Capitolul 5: Siguranțele în practică și limita de timp la curenți mari {#capitolul-5}

Siguranțele le-am explicat în [Sesiunea 7](/ro/sessions/embedded-hil/session-7) (topire când ∫ I² dt atinge pragul). Două lucruri în plus, specifice măsurării de curent:

- **Siguranța face parte din burden.** O siguranță de 0,6 A are o rezistență proprie de ordinul zecimilor de ohm (ordin de mărime; depinde de producător), în serie cu șuntul. De aceea poziția mA poate avea un burden mai mare decât ar sugera șuntul singur.
- **Siguranța se încălzește și ea.** La curent aproape de nominal, rezistența firului crește puțin cu temperatura, deci și burden-ul.

### 5.1 Regula 10 secunde / 15 minute

Manualul cere ca la **curenți mai mari de 5 A** fiecare măsurare să dureze **sub 10 secunde**, cu **cel puțin 15 minute** pauză între măsurări. Motivul e tot I²R ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)): pe un șunt ilustrativ de 10 mΩ, la 10 A,

```text
P = I² · R = 10² × 0,01 = 1 W
```

Un watt într-un rezistor de câțiva milimetri cubi, închis într-o carcasă de plastic, îl încălzește repede. Încălzirea are două efecte: deteriorează piesele și **schimbă valoarea șuntului**. Orice rezistor își modifică rezistența cu temperatura; mărimea care descrie asta se numește **coeficient de temperatură** (de obicei în ppm/°C, unitate din [Sesiunea 4](/ro/sessions/embedded-hil/session-4)). Un șunt cald măsoară greșit, iar pauza de 15 minute îl lasă să se răcească.

**Pe bancul nostru** nu ajungem la amperi: placa ESP32 consumă vârfuri de câteva sute de mA. Regula contează doar dacă ajungi să măsori, de exemplu, un motor comandat prin modulul MOSFET (Modulul 6).

## Capitolul 6: Curentul AC (pe scurt) {#capitolul-6}

Pe pozițiile de curent, UT139C măsoară și curent alternativ, cu aceleași condiții ca la ACV ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): **True RMS**, banda **45 Hz – 1 kHz**, factor de creastă până la 3, zonă garantată 5–100 % din domeniu și o citire reziduală de sub 2 digiți cu bornele în scurt. Precizia din manual: **±(1,0 % + 3)** pe µA și mA, **±(1,2 % + 3)** pe 10A. Pe banc folosim aproape doar DC; AC-ul de curent apare la sarcini alimentate din rețea, în afara cursului.

## Capitolul 7: Consumul ESP32-S3: ce spune datasheet-ul {#capitolul-7}

Consumul unui microcontroler depinde enorm de ce face. Datasheet-ul ESP32-S3 dă valori pe **moduri de funcționare**, măsurate la 3,3 V și 25 °C, pe cip:

| Mod (datasheet ESP32-S3 v1.6) | Ce e pornit | Consum tipic |
|---|---|---|
| **Deep-sleep** | doar memoria RTC (și opțional perifericele RTC) | **7–8 µA** |
| **Light-sleep** | CPU oprit, Wi-Fi oprit, GPIO în înaltă impedanță | **240 µA** (+ ~140–200 µA pentru PSRAM-ul de 8 MB) |
| **Modem-sleep** | CPU pornit, radio oprit (între transmisii) | **~13–90 mA**, după frecvență (40–240 MHz) și sarcină |
| **Activ, RX Wi-Fi** | radio în recepție | **88–91 mA** |
| **Activ, TX Wi-Fi** | radio în emisie | **283–340 mA** (vârf; 340 mA la 802.11b, 21 dBm) |

::: danger ⚠️ Cipul nu e placa

Valorile sunt pentru **cip**. Placa ta N16R8 mai are un regulator de tensiune (care consumă și el, inclusiv în somn), LED-ul de alimentare, eventual un convertor USB-UART și PSRAM-ul octal de 8 MB (datasheet-ul notează explicit că variantele cu PSRAM pot consuma mai mult). În deep sleep, **placa** poate consuma de zeci sau sute de ori mai mult decât cei 8 µA ai cipului. Cât anume, măsurăm în Modulul 4; nu presupune că placa atinge cifra din datasheet.

:::

### 7.1 Ce vede multimetrul dintr-un consum care pulsează

![Fig. 5 — Sus: profil de consum ilustrativ, cu nivelurile din datasheet. Jos: ce afișează multimetrul, o medie pe fiecare fereastră de ~0,4 s](/images/sessions/embedded-hil/m1/fig49_profil_esp32.png)
<span class="image-caption">**Fig. 5** — Sus: profil de consum ilustrativ, cu nivelurile din datasheet. Jos: ce afișează multimetrul, o medie pe fiecare fereastră de ~0,4 s</span>

Wi-Fi-ul nu emite continuu: trimite pachete scurte (milisecunde), cu vârfuri de sute de mA, despărțite de pauze. Convertorul aparatului ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) **integrează** pe sute de milisecunde, iar afișajul se reîmprospătează de 2–3 ori pe secundă (manual). Rezultatul:

- **Afișajul arată media** pe fiecare fereastră, adică integrala curentului împărțită la durată ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)). Vârfurile de 340 mA nu apar niciodată ca atare.
- **MAX/MIN reține maximul citirilor**, adică al **mediilor**, nu vârful real. În figură, MAX = 89 mA, deși vârful e de 340 mA.
- **Media e exact ce trebuie pentru autonomie.** Bateria se descarcă după sarcina totală, Q = ∫ I dt ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)), nu după vârfuri.

::: info 🧠 Două întrebări, două instrumente

„Cât ține bateria?” e o întrebare despre **medie**: multimetrul e instrumentul potrivit (dacă media e luată pe o fereastră suficient de lungă). „Rezistă alimentarea la vârfurile de Wi-Fi?” e o întrebare despre **vârf**: îți trebuie un instrument care eșantionează rapid (un osciloscop sau un circuit de măsură dedicat cu ADC rapid). Media nu-ți spune nimic despre vârfuri, la fel cum nu-ți spunea nimic despre factorul de creastă în [Sesiunea 5](/ro/sessions/embedded-hil/session-5).

:::

### 7.2 Curentul mediu și autonomia

Pentru un dispozitiv care se trezește periodic, curentul mediu e media ponderată cu timpul (integrala pe o perioadă, împărțită la perioadă):

```text
I_mediu = (I_activ · t_activ + I_somn · t_somn) / (t_activ + t_somn)
```

**Exemplu ilustrativ:** placa se trezește o dată pe minut, stă 2 s activă cu Wi-Fi la o medie de ~120 mA, apoi doarme 58 s la 8 µA (valoarea cipului, cel mai bun caz):

```text
I_mediu = (120 mA × 2 s + 0,008 mA × 58 s) / 60 s = (240 + 0,46) / 60 ≈ 4,0 mA
autonomie cu 2000 mAh:  2000 mAh / 4,0 mA ≈ 500 h ≈ 21 de zile
```

Observă că somnul contribuie cu 0,46 din 240,46: **faza activă domină complet**. Estimarea din [Sesiunea 4](/ro/sessions/embedded-hil/session-4) (ani de autonomie în deep sleep) era corectă doar pentru o placă care **nu se trezește niciodată**. Ca să lungești autonomia, scurtezi timpul activ, nu micșorezi curentul de somn. Și, din caseta de mai sus, curentul de somn real al **plăcii** poate schimba complet calculul.

### 7.3 Cum măsori consumul plăcii (amânat pentru Modulul 4)

Placa se alimentează prin USB. Ca să bagi ampermetrul în serie, trebuie să deschizi linia de alimentare. Opțiunile, pe care le detaliem în Modulul 4, cu schema exactă a plăcii tale:

- **un tester USB** (USB power meter), pus între cablu și placă: cea mai simplă variantă, dar nu e în inventar;
- **alimentare prin pinul 5V**, cu USB-ul deconectat și ampermetrul în serie; trebuie verificat pe schema plăcii cum e legat pinul 5V de VBUS (unele plăci au o diodă pe drum);
- **șunt extern** pe linie și măsurare de mV (secțiunea 8).

::: danger ⚠️ Capcană

Nu tăia un cablu USB și nu improviza alimentări până nu ajungem la Modulul 4. Greșelile de alimentare (polaritate, 5 V pe 3V3) sunt exact EOS-ul din [Sesiunea 6](/ro/sessions/embedded-hil/session-6).

:::

## Capitolul 8: Șuntul extern: curent măsurat ca tensiune {#capitolul-8}

Poți face singur ce face aparatul înăuntru: pui în bucla de alimentare un rezistor mic, cunoscut, și măsori tensiunea de pe el cu **DCV pe domeniul de mV** ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)). Apoi I = U / R.

![Fig. 6 — Stânga: șunt extern cu voltmetrul în paralel pe el. Dreapta: tensiunea și puterea pe șunt la 100 mA, pentru câteva valori](/images/sessions/embedded-hil/m1/fig50_sunt_extern.png)
<span class="image-caption">**Fig. 6** — Stânga: șunt extern cu voltmetrul în paralel pe el. Dreapta: tensiunea și puterea pe șunt la 100 mA, pentru câteva valori</span>

**Avantaje:** șuntul rămâne montat permanent, deci nu mai deschizi bucla la fiecare măsurare; aparatul stă pe borna V/Ω, deci nu riști siguranța; iar R_burden îl alegi tu.

**Compromisul** (figura din dreapta): un șunt mare dă o tensiune ușor de citit, dar fură mai multă tensiune de la placă și se încălzește (P = I² · R). Un șunt de **1 Ω** la 100 mA dă 100 mV (zecimi de mV pe domeniul de 600 mV) și disipă doar 10 mW. E o alegere bună pentru curenți de zeci–sute de mA.

::: danger ⚠️ Capcană

Precizia rezultatului depinde de **toleranța șuntului**. Un rezistor de 1 Ω ± 5 % dă direct o incertitudine de ±5 % pe curent. Măsoară întâi rezistența reală a șuntului (cu atenție: la 1 Ω, rezistența sondelor de 0,1–0,2 Ω, din manual, contează; o tratăm în [Sesiunea 10](/ro/sessions/embedded-hil/session-10)).

:::

## Capitolul 9: Procedura corectă de măsurare a curentului {#capitolul-9}

- **Oprește alimentarea circuitului** (manual).
- **Estimează curentul înainte** cu legea lui Ohm. Dacă nu poți estima, pornește de la **borna 10A** (manual: „începe cu domeniul cel mai mare”).
- **Sonda roșie în mA/µA sau 10A**, neagra în COM; comutatorul pe poziția corespunzătoare.
- **Deschide bucla** și leagă aparatul **în serie**, cu crocodili, ca să nu ții sondele cu mâna.
- **Pornește alimentarea**, citește, apoi **oprește alimentarea** înainte să desfaci legăturile.
- **Mută imediat sonda roșie înapoi în V/Ω** (capcana din [Sesiunea 7](/ro/sessions/embedded-hil/session-7)).

## Capitolul 10: Pe banc și unghiul QA {#capitolul-10}

> **🔧 Pe banc: experimente cu baterii (fără placă)**
>
> Ai nevoie de o baterie AA nouă, câțiva rezistori din set și cabluri crocodil. Fă întâi verificarea siguranțelor din [Sesiunea 7](/ro/sessions/embedded-hil/session-7).
>
> | Experiment | Ce faci | Predicția / ce afli |
> |---|---|---|
> | 1. Curent cunoscut | Măsoară U_bat pe DCV și R (100 Ω) pe Ω. Apoi bucla baterie → R → aparat (mA) → baterie. | I ≈ U_bat / R ≈ 15 mA, ușor sub (burden) |
> | 2. Rezistența buclei | Același montaj cu R = 10 Ω, câteva secunde (bateria se descarcă). Calculezi R_total = U_bat / I_citit. | R_buclă = R_total − R_măsurat: burden-ul poziției mA plus rezistența internă a bateriei și a firelor |
> | 3. Poziția µA | R = 100 kΩ în buclă, aparatul pe µA. | I ≈ 15 µA; burden-ul de ~100 Ω contează doar 0,1 % |
> | 4. Comparația pozițiilor | Bucla cu 100 Ω măsurată pe mA, apoi pe 10A (mută sonda și comutatorul, cu bucla deschisă). | pe 10A: aproape același curent, dar cu 1 mA rezoluție (0,015 A) |
> | 5. LED-ul din [Sesiunea 2](/ro/sessions/embedded-hil/session-2) | 2 baterii AA în serie (3 V) + 270 Ω + LED + aparat pe mA. | I ≈ (3 − 2) / 270 ≈ 3,7 mA, în intervalul calculat cu toleranțe |
>
> Rezultatul experimentului 2 e cea mai utilă cifră a capitolului: rezistența reală a poziției mA a aparatului tău. Treci-o în checklist. Cu ea poți corecta orice măsurătoare de curent, exact ca la loading ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)).

#### 🕵️ Ochiul de Tester

- **Testul de consum e un test de performanță.** O cerință de tipul „consumul în deep sleep ≤ 50 µA” sau „autonomie ≥ 30 de zile” se verifică la fel ca un SLA de latență: cu condiții fixe (tensiune, firmware, fereastră de mediere), cu instrumentul notat și cu un buget de toleranță calculat.
- **Metoda dă rezultatul.** Media pe 0,4 s și vârful pe 4 ms sunt mărimi diferite, la fel ca latența medie și p99. Un raport care spune „consum 89 mA” fără să spună cum a fost măsurat nu poate fi comparat cu altul.
- **Instrumentul poate provoca defectul pe care îl cauți.** O placă care se resetează doar când ampermetrul e pe linia de 3,3 V nu are un bug de firmware: are un brownout produs de burden. Înainte să raportezi un defect intermitent, verifică dacă apare și fără instrumentul de măsură (același principiu ca la debugger-ul care schimbă timing-ul).
- **Calificarea instrumentului.** Experimentul 2 e o „calibrare de lucru”: afli caracteristica reală a instrumentului (R_burden) înainte să-l folosești la decizii. În testare, asta se numește calificarea uneltei de test.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare UT139C | Unde |
|---|---|---|---|
| În serie | tot curentul trece prin aparat | alimentarea oprită când legi aparatul | [Capitolul 1](#capitolul-1) |
| Șuntul | curentul devine tensiune | I = U_șunt / R_șunt | [Capitolul 2](#capitolul-2) |
| Domeniile | µA, mA, 10A | 600 µA … 10 A; ±(0,8 % + 2) conservator | [Capitolul 2](#capitolul-2) |
| Dualitatea | voltmetru R = ∞, ampermetru R = 0 | ampermetrul în paralel = scurt | [Capitolul 2](#capitolul-2) |
| Burden voltage | căderea pe aparat | U_b = I · R_burden | [Capitolul 3](#capitolul-3) |
| Eroarea de burden | ca la loading, inversat | −R_burden / (R_circuit + R_burden) | [Capitolul 3](#capitolul-3) |
| Pe alimentare | aparatul scade tensiunea plăcii | U_placă = U − I · R_burden → brownout | [Capitolul 3](#capitolul-3) |
| Alegerea poziției | rezoluție contra burden | necunoscut: începi cu 10A | [Capitolul 4](#capitolul-4) |
| Curenți mari | I²R încălzește șuntul | > 5 A: max. 10 s, pauză 15 min | [Capitolul 5](#capitolul-5) |
| ESP32-S3 (cip) | consumul depinde de mod | 7–8 µA · 240 µA · 13–90 mA · ~90 mA RX · 283–340 mA TX | [Capitolul 7](#capitolul-7) |
| Medie vs vârf | multimetrul dă media pe fereastră | MAX = maximul mediilor | [Capitolul 7](#capitolul-7) |
| Autonomia | media ponderată cu timpul | I_mediu = Σ I·t / T; ore = mAh / mA | [Capitolul 7](#capitolul-7) |
| Șunt extern | curent măsurat pe DCV/mV | compromis: semnal vs cădere vs încălzire | [Capitolul 8](#capitolul-8) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce un voltmetru pus din greșeală în serie e inofensiv, dar un ampermetru pus în paralel e periculos? [→ răspuns](#raspuns-1)

2\. Pe un șunt de 1 Ω măsori 47,3 mV. Ce curent trece? [→ răspuns](#raspuns-2)

3\. Un aparat are burden de 5 mV/mA. Cât e R_burden? [→ răspuns](#raspuns-3)

4\. Baterie de 1,5 V, rezistor de 100 Ω, aparat cu R_burden = 2 Ω. Ce curent real și ce curent citit? [→ răspuns](#raspuns-4)

5\. De ce burden-ul contează mai mult la circuitele de tensiune mică? [→ răspuns](#raspuns-5)

6\. Ampermetrul (R_burden = 1,5 Ω) e pe linia de 3,3 V a unei plăci care trage vârfuri de 340 mA. Ce tensiune ajunge la placă și ce risc apare? [→ răspuns](#raspuns-6)

7\. Vrei să măsori un curent necunoscut. Cu ce bornă începi și de ce? [→ răspuns](#raspuns-7)

8\. De ce cere manualul maximum 10 s de măsurare la peste 5 A? [→ răspuns](#raspuns-8)

9\. Multimetrul arată 35 mA pe o placă cu Wi-Fi, iar MAX arată 89 mA. Ai voie să scrii „vârful e 89 mA”? [→ răspuns](#raspuns-9)

10\. O placă doarme 299 s la 0,5 mA și e activă 1 s la 150 mA. Ce curent mediu are și cât ține o baterie de 2000 mAh? [→ răspuns](#raspuns-10)

11\. Alegi un șunt extern pentru 200 mA. De ce nu 4,7 Ω și de ce nu 0,01 Ω? [→ răspuns](#raspuns-11)

### 11.3 Ce urmează

În [Sesiunea 10: Rezistență, continuitate și diode](/ro/sessions/embedded-hil/session-10) folosești direct ce ai învățat aici.

## Capitolul Bonus: Energia care se scurge când nu te uiți 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Pentru un dispozitiv pe baterie, minutele în care lucrează contează mai puțin decât orele în care ar trebui să doarmă. Dacă „somnul” nu e somn sau dacă energia se pierde pe un drum neprevăzut, bateria se golește. Ambele incidente de mai jos s-au petrecut pe Marte: o sondă care nu mai voia să se oprească și una care și-a încălzit bateria la soare.
:::

### B.1 Roverul Spirit, sol 18 (21 ianuarie 2004)

La 18 zile marțiene după aterizare, roverul Spirit a încetat să mai trimită date. Echipajul de la sol a primit doar semnale simple, de tip „bip”, la comandă.

Cauza, descrisă de echipa JPL: un parametru de configurare al bibliotecii pentru sistemul de fișiere din memoria flash nu era setat corect, așa că biblioteca își putea mări fără limită zona de memorie. Când memoria s-a epuizat, software-ul a intrat într-un ciclu de resetări repetate.

Prioritatea echipei a devenit **oprirea roverului**, ca să-și poată încărca bateriile. Echipa a trimis comanda de oprire, iar 50 de minute mai târziu a cerut un bip care trebuia să **nu** vină dacă oprirea reușise. Bipul a venit: roverul nu se oprise. Problema a fost rezolvată prin reformatarea memoriei flash, iar Spirit a funcționat apoi ani de zile.

**Legătura cu sesiunea:** consumul în somn (Capitolul 7). Un dispozitiv care ar trebui să doarmă, dar rămâne activ, consumă de sute sau mii de ori mai mult decât a fost prevăzut.

**Lecția pentru tester:** „Intră în somn” nu se verifică din log-ul software-ului, ci din **curentul măsurat**. Un dispozitiv care raportează că doarme, dar consumă miliamperi, are un defect. Exact asta măsori cu ampermetrul pe domeniul de µA sau mA.

*Surse:* [G. Reeves, T. Neilson, „The Mars Rover Spirit FLASH Anomaly”, IEEE Aerospace Conference (2005)](https://www.cs.princeton.edu/courses/archive/fall12/cos109/mars.rover.pdf)

### B.2 Mars Global Surveyor (2 noiembrie 2006)

Mars Global Surveyor, lansat în 1996, a studiat Marte de patru ori mai mult decât prevedea misiunea principală. Pe 2 noiembrie 2006, după o comandă de rutină pentru reglarea panourilor solare, sonda a raportat o serie de alarme, apoi a anunțat că s-a stabilizat. A fost ultima transmisie.

Comisia NASA a concluzionat că sonda s-a reorientat într-o poziție în care una dintre cele două baterii era expusă direct la soare. Bateria s-a supraîncălzit, iar în final ambele baterii s-au descărcat, probabil în circa **11 ore**. Antena era îndreptată greșit, deci sonda nu și-a putut raporta starea, iar modul de siguranță programat nu verifica dacă orientarea e sigură termic.

Lanțul de evenimente pornise de la o eroare de memorie introdusă cu cinci luni înainte, la o actualizare de date trimisă de la sol.

**Legătura cu sesiunea:** bugetul de energie al unui dispozitiv pe baterie (Capitolul 7) include și situațiile anormale: modul de siguranță consumă și el, iar căldura schimbă comportamentul bateriei.

**Lecția pentru tester:** Modul de siguranță trebuie testat la fel ca funcționarea normală: ce consumă, ce încălzește, cât rezistă bateria în el. Iar orice modificare de date încărcată în dispozitiv (parametri, calibrări) merită verificată la fel de atent ca un cod nou.

*Surse:* [NASA, „Report Reveals Likely Causes of Mars Spacecraft Loss” (comunicat 07-88, 2007)](https://www3.nasa.gov/home/hqnews/2007/apr/HQ_07088_MGS.html)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce un voltmetru pus din greșeală în serie e inofensiv, dar un ampermetru pus în paralel e periculos?*

Voltmetrul are ~10 MΩ: în serie doar întrerupe practic circuitul (curent infim). Ampermetrul are câțiva ohmi: în paralel pe o sursă e un scurtcircuit, care arde siguranța (EOS).

### A.2 Întrebarea 2 {#raspuns-2}

*Pe un șunt de 1 Ω măsori 47,3 mV. Ce curent trece?*

I = U / R = 0,0473 V / 1 Ω = **47,3 mA**.

### A.3 Întrebarea 3 {#raspuns-3}

*Un aparat are burden de 5 mV/mA. Cât e R_burden?*

5 mV / 1 mA = **5 Ω**.

### A.4 Întrebarea 4 {#raspuns-4}

*Baterie de 1,5 V, rezistor de 100 Ω, aparat cu R_burden = 2 Ω. Ce curent real și ce curent citit?*

Real: 1,5 / 100 = **15,00 mA**. Citit: 1,5 / 102 ≈ **14,71 mA**, adică −2 %.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce burden-ul contează mai mult la circuitele de tensiune mică?*

Eroarea e −R_burden / (R_circuit + R_burden). La aceeași valoare a curentului, o tensiune mică înseamnă o R_circuit mică, deci raportul crește. Altfel spus, căderea de pe aparat se compară cu tensiunea disponibilă pentru a împinge curentul.

### A.6 Întrebarea 6 {#raspuns-6}

*Ampermetrul (R_burden = 1,5 Ω) e pe linia de 3,3 V a unei plăci care trage vârfuri de 340 mA. Ce tensiune ajunge la placă și ce risc apare?*

U = 3,3 − 0,34 × 1,5 = **2,79 V**. Poate coborî sub pragul de brownout, iar placa se resetează exact la vârfurile de consum.

### A.7 Întrebarea 7 {#raspuns-7}

*Vrei să măsori un curent necunoscut. Cu ce bornă începi și de ce?*

Cu **10A**: are siguranță de 10 A și burden mic. Dacă citirea e mică, cobori pe mA sau µA (cu alimentarea oprită când muți legăturile).

### A.8 Întrebarea 8 {#raspuns-8}

*De ce cere manualul maximum 10 s de măsurare la peste 5 A?*

Pe șunt se disipă P = I²·R (de exemplu 1 W pe 10 mΩ la 10 A). Șuntul se încălzește, își schimbă valoarea (coeficientul de temperatură) și se poate deteriora; pauza de 15 minute îl lasă să se răcească.

### A.9 Întrebarea 9 {#raspuns-9}

*Multimetrul arată 35 mA pe o placă cu Wi-Fi, iar MAX arată 89 mA. Ai voie să scrii „vârful e 89 mA”?*

**Nu.** Afișajul și MAX sunt medii pe ferestre de sute de ms. Vârfurile reale de TX pot ajunge la ~340 mA (datasheet). Pentru vârfuri îți trebuie un instrument care eșantionează rapid.

### A.10 Întrebarea 10 {#raspuns-10}

*O placă doarme 299 s la 0,5 mA și e activă 1 s la 150 mA. Ce curent mediu are și cât ține o baterie de 2000 mAh?*

I_mediu = (150 × 1 + 0,5 × 299) / 300 = (150 + 149,5) / 300 ≈ **1,0 mA**. Autonomie ≈ 2000 / 1,0 ≈ **2000 h ≈ 83 de zile**. Aici somnul contează cât faza activă, pentru că placa doarme la 0,5 mA, nu la 8 µA.

### A.11 Întrebarea 11 {#raspuns-11}

*Alegi un șunt extern pentru 200 mA. De ce nu 4,7 Ω și de ce nu 0,01 Ω?*

4,7 Ω: cădere de 0,94 V și 188 mW (prea mult pentru placă și aproape de limita rezistorului). 0,01 Ω: doar 2 mV; pe domeniul de 60 mV ai rezoluția necesară, dar la câțiva milivolți tensiunile de contact și brumul ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)) devin comparabile cu semnalul. O valoare de ~0,47–1 Ω dă 94–200 mV, cu pierderi mici.

---

- ⬅️ [Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC](/ro/sessions/embedded-hil/session-8)
- ➡️ **Sesiunea următoare:** [Sesiunea 10: Rezistență, continuitate și diode](/ro/sessions/embedded-hil/session-10)
