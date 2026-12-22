---
title: "Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC"
description: "tratezi pinul GPIO ca pe o sursă cu rezistență internă și respecți limita de curent; calculezi rezistorul de limitare pentru un LED (R = (V − V_F) / I) și "
---

# Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-21.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-21-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 3 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- tratezi pinul GPIO ca pe o **sursă cu rezistență internă** și respecți limita de curent;
- calculezi **rezistorul de limitare** pentru un LED (R = (V − V_F) / I) și găsești punctul de funcționare pe **dreapta de sarcină**;
- deosebești **sursa** de **absorbție** (source / sink) și pragurile logice ale unei intrări;
- explici de ce o intrare **flotantă** citește la întâmplare și cum o fixează un **pull-up** sau **pull-down**;
- alegi valoarea pull-up-ului din **fereastra** permisă și ții cont de pull-up-ul intern al ESP32-S3 (~45 kΩ);
- proiectezi un **divizor pentru ADC**, inclusiv efectul impedanței de intrare și calibrarea în două puncte.
:::

În [Sesiunea 20](/ro/sessions/embedded-hil/session-20) ai învățat rezistorul ca piesă. Aici îl pui la lucru în cele trei roluri pe care le vei folosi cel mai des lângă ESP32-S3: **frâna** care limitează curentul printr-un LED, **arcul** care ține o intrare într-o stare cunoscută și **scara** care coboară o tensiune prea mare până la nivelul pe care îl poate citi convertorul analog-numeric (ADC). Fiecare concept nou are o analogie, o formulă citită pas cu pas, un exemplu numeric și o verificare la banc.

> **📋 Sursa datelor**
>
> **ESP32-S3, confirmat:** rezistențele de pull-up / pull-down interne sunt de **~45 kΩ** (documentația esptool Espressif). Puterea de comandă implicită a pinilor e **20 mA** pentru majoritatea GPIO-urilor (10 mA pentru GPIO17/18). La pornire, GPIO1–14 produc un **impuls scurt de nivel jos, de ~60 µs**. Pinii de configurare sunt GPIO0 (pull-up slab), GPIO45 și GPIO46 (pull-down slab) și GPIO3 (fără pull intern). ADC1 are canalele pe **GPIO1–GPIO10**, ADC2 pe GPIO11–GPIO20, iar ADC2 e folosit și de Wi-Fi. Toate acestea sunt din fișa tehnică ESP32-S3, așa cum e transcrisă într-un rezumat public. **ADC:** 12 biți (0–4095), referința internă variază între cipuri (1 000–1 200 mV, nominal 1 100 mV), iar Espressif recomandă un condensator de **100 nF** la pinul ADC împotriva zgomotului (ghidul ESP-IDF). Domeniul cu atenuarea maximă apare ca **0–3 100 mV** în ghidul ESP-IDF v4.4 și ca **0–2 900 mV, cu eroare totală ±50 mV după calibrare**, în tabelul din fișa tehnică. Proiectăm conservator pentru **2,9 V**. **De verificat în tabelul DC al fișei:** pragurile logice (folosim valorile tipice 0,75 · VDD și 0,25 · VDD), curentul de scurgere și rezistența internă a ieșirii; valorile din exemple sunt **ilustrative**. **LED-ul** (V_F ≈ 2,0 V la 10 mA, roșu) e **ilustrativ**. Inventarul tău nu listează LED-uri, butoane sau condensatoare de 100 nF: secțiunea 10 arată cum faci testele fără ele.

![Fig. 1 — Cele trei roluri ale capitolului: A. limitarea curentului unui LED, B. pull-up pentru un buton, C. divizorul pentru ADC](/images/sessions/embedded-hil/m3/fig118_scheme.png)
<span class="image-caption">**Fig. 1** — Cele trei roluri ale capitolului: A. limitarea curentului unui LED, B. pull-up pentru un buton, C. divizorul pentru ADC</span>

**🆕 Concepte noi:** pinul GPIO ca sursă cu rezistență internă · puterea de comandă (drive strength) · LED-ul ca prag și tensiunea directă V_F · rezistorul de limitare · dreapta de sarcină și punctul de funcționare · sursă vs absorbție (source / sink) · intrarea digitală cu impedanță mare · pragurile logice și zona nedefinită · intrarea flotantă · pull-up și pull-down · pull-up tare vs slab · curentul de scurgere · timpul de urcare RC · pinii de configurare la pornire (strapping) · divizorul de tensiune ca raport · încărcarea divizorului și rezistența Thévenin · ADC-ul: rezoluție vs precizie, atenuarea · condensatorul de la intrarea ADC și filtrul trece-jos · toleranța în raport: cel mai rău caz și simularea Monte Carlo · calibrarea în două puncte

> 💡 Știai că? Această sesiune este **Capitolul 3.3** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Rezistorul ca frână: limitarea curentului**

## Capitolul 1: Pinul GPIO ca sursă de tensiune {#capitolul-1}

Când programezi un pin ca **ieșire** și îi dai valoarea „1”, pinul se leagă intern la 3,3 V printr-un tranzistor. Când îi dai „0”, se leagă la masă. Dar tranzistorul nu e un fir perfect: are o mică **rezistență internă** (de ordinul zecilor de ohmi, ilustrativ). Cu cât ceri mai mult curent, cu atât tensiunea de la pin scade mai mult sub 3,3 V.

```text
V_pin = V_OH − I · R_out
```

| Simbol | Ce e | Exemplu |
|---|---|---|
| V_OH | tensiunea de ieșire pentru „1”, fără sarcină | ≈ 3,3 V |
| I | curentul pe care îl cere sarcina | 5 mA |
| R_out | rezistența internă a ieșirii (ilustrativ) | 25 Ω |
| V_pin | tensiunea care rămâne la pin | 3,3 − 0,005 × 25 ≈ 3,17 V |

::: tip 💡 Analogia QualiAdept: robinetul cu țeavă subțire

Pinul e un robinet legat la rezervor printr-o țeavă subțire. Cu robinetul puțin deschis (curent mic), presiunea la robinet e aproape cea din rezervor. Cu robinetul deschis complet (curent mare), țeava subțire nu ține pasul și presiunea scade. Tensiunea e presiunea, curentul e debitul, iar țeava subțire e R_out.

:::

**Puterea de comandă (drive strength)** e o setare a pinului care alege cât de „groasă” e țeava: la ESP32-S3, implicit **20 mA** pentru majoritatea pinilor. Nu e o siguranță: dacă ceri mai mult, pinul nu se oprește, doar tensiunea scade și cipul se încălzește. Regula de banc: un pin GPIO alimentează direct doar sarcini mici (LED-uri de câțiva mA, intrări ale altor circuite). Motoarele, releele și benzile de LED-uri merg prin tranzistor (Modulul 6).

## Capitolul 2: LED-ul ca prag {#capitolul-2}

Un LED e o diodă ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) care emite lumină. Ca orice diodă, aproape nu conduce sub o anumită tensiune, iar peste ea curentul crește **exponențial** ([Sesiunea 11](/ro/sessions/embedded-hil/session-11): e^x crește foarte repede). Tensiunea la care LED-ul conduce curentul lui obișnuit se numește **tensiunea directă V_F**: ~1,8–2,2 V la un LED roșu, ~2,8–3,3 V la unul albastru sau alb (ilustrativ, din fișa LED-ului).

::: tip 💡 Analogia QualiAdept: barajul

Apa (curentul) stă în spatele unui baraj de înălțime V_F. Cât timp nivelul e sub buza barajului, nu trece aproape nimic. Imediat ce nivelul depășește buza, fiecare centimetru în plus face să curgă mult mai multă apă. LED-ul pus direct pe o tensiune mai mare decât V_F e un baraj depășit cu un metru: inundație.

:::

## Capitolul 3: De ce trebuie un rezistor {#capitolul-3}

Dacă pui LED-ul direct pe pinul de 3,3 V, nimic nu limitează curentul în afară de rezistențele interne mici ale pinului și LED-ului. Curentul ajunge la zeci de miliamperi, peste ce e sănătos pentru LED și pentru pin. **Rezistorul în serie** „consumă” diferența de tensiune și fixează curentul.

### 3.1 Calculul

Pe rezistor rămâne tot ce nu ia LED-ul: U_R = V_pin − V_F. Din legea lui Ohm ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)):

```text
R = (V_pin − V_F) / I
```

Se citește „R egal V pin minus V F, totul supra I”. **Exemplu:** vrei 5 mA printr-un LED roșu cu V_F ≈ 2,0 V, de pe un pin de 3,3 V:

```text
R = (3,3 − 2,0) / 0,005 = 260 Ω   →   din seria E12 (Sesiunea 20): 270 Ω
```

Puterea pe rezistor: P = I² · R = 0,005² × 270 ≈ 7 mW, adică foarte departe de ¼ W.

::: tip 💡 Analogia QualiAdept: frâna de pe o pantă

Ai de coborât 3,3 m (volți). Barajul LED-ului ia o treaptă fixă de 2,0 m. Restul de 1,3 m trebuie coborât cumva. Rezistorul e frâna: cu frâna potrivită (270 Ω), cobori restul pantei cu viteza dorită (5 mA). Fără frână, cobori 1,3 m în cădere liberă.

:::

### 3.2 Punctul de funcționare: unde se întâlnesc LED-ul și rezistorul

![Fig. 2 — Stânga: caracteristica unui LED și dreapta rezistorului; intersecția e punctul de funcționare. Dreapta: cu rezistor, o abatere a lui V_F schimbă puțin curentul; fără rezistor, îl schimbă exponențial (LED ilustrativ)](/images/sessions/embedded-hil/m3/fig119_led.png)
<span class="image-caption">**Fig. 2** — Stânga: caracteristica unui LED și dreapta rezistorului; intersecția e punctul de funcționare. Dreapta: cu rezistor, o abatere a lui V_F schimbă puțin curentul; fără rezistor, îl schimbă exponențial (LED ilustrativ)</span>

Calculul de mai sus a presupus V_F = 2,0 V fix. În realitate, V_F depinde puțin de curent. Răspunsul exact iese grafic. Desenezi două curbe pe același grafic:

- **curba LED-ului:** ce curent trece pentru fiecare tensiune pe LED (exponențiala);
- **dreapta rezistorului (dreapta de sarcină):** I = (V_pin − V) / R. Dacă pe LED sunt V volți, pe rezistor rămân V_pin − V, deci curentul e acesta. E o linie dreaptă, care coboară.

Același curent trece prin ambele (sunt în serie, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)), deci soluția e **punctul unde se intersectează**. În figură, cu 270 Ω plus 25 Ω rezistența internă a pinului: ~1,96 V pe LED și ~4,5 mA.

::: tip 💡 Analogia QualiAdept: cererea și oferta

La piață, vânzătorul are o curbă („la ce preț vând câte bucăți”), cumpărătorul alta („la ce preț cumpăr câte bucăți”). Prețul real e acolo unde se întâlnesc. LED-ul și rezistorul „negociază” la fel: tensiunea și curentul reale sunt la intersecția celor două curbe.

:::

::: info 🧠 Rezistorul face circuitul robust

Două LED-uri din aceeași pungă pot avea V_F diferit cu 0,1 V. Cu rezistor, curentul se schimbă cu 0,1 V / 295 Ω ≈ 0,34 mA (~7 %): nu vezi diferența. Pe tensiune fixă, fără rezistor, aceeași diferență schimbă curentul de câteva ori (graficul din dreapta). Rezistorul transformă o mărime **sensibilă** (exponențiala) într-una **liniară** și previzibilă. E primul exemplu de proiectare care tolerează împrăștierea pieselor.

:::

### 3.3 Sursă sau absorbție (source / sink)

LED-ul se poate lega în două feluri:

| Varianta | Legătura | LED aprins când pinul e | Analogia |
|---|---|---|---|
| **sursă (source)** | GPIO → rezistor → LED → GND | „1” (pinul împinge curent) | umpli un pahar de la robinet |
| **absorbție (sink)** | 3V3 → rezistor → LED → GPIO | „0” (pinul trage curent la masă) | golești chiuveta prin scurgere |

Electric, ambele merg. Diferența e de logică: în varianta „sink”, „0” înseamnă aprins (**logică inversată**). În firmware o notezi explicit, altfel testul „LED aprins după comanda ON” pică din motive de convenție, nu de hardware.

::: danger ⚠️ Impulsul de la pornire

GPIO1–14 dau la pornire un impuls de nivel jos de ~60 µs. Pe un LED nu se vede. Pe poarta unui MOSFET care comandă un motor sau un releu (Modulul 6), același impuls poate porni sarcina pentru o clipă. Pentru astfel de ieșiri, un pull-up sau un pull-down extern ține starea sigură înainte ca firmware-ul să preia pinul (Partea B).

:::

::: details 🔬 Pentru curioși: luminozitatea și ochiul

Ochiul percepe luminozitatea aproximativ logaritmic ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)): de la 1 mA la 2 mA, LED-ul pare mult mai luminos; de la 10 mA la 11 mA, aproape deloc. De aceea un LED indicator la 2–5 mA e de obicei suficient, iar dublarea curentului nu „dublează” lumina percepută. E aceeași idee ca la o lumânare aprinsă într-o cameră întunecată față de una aprinsă la soare.

:::

---

**📘 Partea B — Rezistorul ca arc: pull-up și pull-down**

## Capitolul 4: Intrarea digitală: un observator care nu consumă {#capitolul-4}

Un pin programat ca **intrare** doar „se uită” la tensiune și decide dacă e „0” sau „1”. Are o **impedanță de intrare foarte mare**: consumă un curent minuscul, de ordinul nanoamperilor (ilustrativ). E un avantaj, pentru că nu încarcă circuitul pe care îl citește (ca multimetrul de 10 MΩ din [Sesiunea 8](/ro/sessions/embedded-hil/session-8)). E și o problemă, cum vei vedea imediat.

### 4.1 Pragurile logice și zona nedefinită

Intrarea nu are un singur prag, ci două. Pentru un cip alimentat la 3,3 V, valorile tipice sunt:

| Tensiunea la pin | Ce citește pinul |
|---|---|
| peste V_IH ≈ 0,75 · 3,3 ≈ 2,5 V | „1” garantat |
| sub V_IL ≈ 0,25 · 3,3 ≈ 0,8 V | „0” garantat |
| între 0,8 V și 2,5 V | **nedefinit**: poate citi oricare, se poate schimba de la o citire la alta |

::: tip 💡 Analogia QualiAdept: semaforul

Verdele înseamnă „treci”, roșul „stai”. Galbenul nu e o comandă clară: unii trec, alții frânează. Zona dintre 0,8 V și 2,5 V e galbenul intrării: rezultatul nu e garantat. Un circuit bun nu lasă niciodată pinul „pe galben” mai mult decât durează o tranziție.

:::

## Capitolul 5: Intrarea flotantă {#capitolul-5}

![Fig. 3 — Sus: o intrare lăsată nelegată rătăcește prin toate zonele. Jos: cu un pull-up de 10 kΩ, starea e stabilă, iar butonul o duce curat la „0” (ilustrativ)](/images/sessions/embedded-hil/m3/fig120_flotant.png)
<span class="image-caption">**Fig. 3** — Sus: o intrare lăsată nelegată rătăcește prin toate zonele. Jos: cu un pull-up de 10 kΩ, starea e stabilă, iar butonul o duce curat la „0” (ilustrativ)</span>

Ce se întâmplă cu un buton legat între pin și GND, fără nimic altceva? Când e apăsat, pinul e la 0 V: „0”, corect. Când e eliberat, pinul nu mai e legat **la nimic**. Nu e la 3,3 V, nu e la 0 V: e **flotant**. Fiind un observator care nu consumă aproape nimic, tensiunea lui e dictată de orice câmp din jur: capacitatea parazită cu firele vecine ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)), mâna ta care se apropie, rețeaua de 50 Hz din pereți. Citirile devin aleatoare. Ghidul ESP-IDF o spune explicit și pentru ADC: un pin nelegat dă citiri aleatoare.

::: tip 💡 Analogia QualiAdept: ușa neîncuiată în vânt

Butonul apăsat e o mână care ține ușa închisă. Când iei mâna, ușa nu mai e ținută de nimic: vântul o bate încolo și încoace. Nu poți spune dacă ușa e „deschisă” sau „închisă”, pentru că se schimbă de la o clipă la alta.

:::

## Capitolul 6: Pull-up și pull-down: arcul care ține starea {#capitolul-6}

Soluția: un rezistor care leagă pinul la o stare cunoscută atunci când nimic altceva nu-l comandă.

- **Pull-up:** rezistor între pin și 3,3 V. Butonul eliberat: pinul e tras la 3,3 V („1”). Butonul apăsat: pinul e legat direct la masă („0”); curentul trece prin rezistor spre masă, iar rezistorul „pierde lupta”.
- **Pull-down:** rezistor între pin și GND, butonul spre 3,3 V. Logica se inversează: eliberat „0”, apăsat „1”.

::: tip 💡 Analogia QualiAdept: arcul de la ușă

Pull-up-ul e arcul care închide singur ușa. Fără nimeni la ușă, ea stă închisă (stare cunoscută). Când împingi (butonul), deschizi ușa fără efort mare, pentru că arcul e moale față de mâna ta. Când dai drumul, arcul o închide la loc.

:::

Calculul e divizorul din [Sesiunea 3](/ro/sessions/embedded-hil/session-3). Cu butonul eliberat, pinul vede 3,3 V minus căderea pe rezistor produsă de curentul minuscul al intrării. Cu butonul apăsat, pinul e la 0 V, iar prin rezistor trece:

```text
I_apăsat = 3,3 V / R_pu        P = 3,3² / R_pu
```

Cu R_pu = 10 kΩ: I = 0,33 mA, P ≈ 1,1 mW. Cu R_pu = 1 kΩ: 3,3 mA și 11 mW, risipiți cât timp ții butonul apăsat.

## Capitolul 7: Cât de mare poate fi pull-up-ul: fereastra {#capitolul-7}

![Fig. 4 — Fereastra unui pull-up: curentul risipit scade cu R, dar timpul de urcare și căderea din curentul de scurgere cresc cu R](/images/sessions/embedded-hil/m3/fig121_fereastra.png)
<span class="image-caption">**Fig. 4** — Fereastra unui pull-up: curentul risipit scade cu R, dar timpul de urcare și căderea din curentul de scurgere cresc cu R</span>

Valoarea nu e arbitrară. E prinsă între o limită de jos și una de sus, la fel ca toleranța unei piese ([Sesiunea 20](/ro/sessions/embedded-hil/session-20)).

### 7.1 Limita de jos: curentul risipit

Un pull-up mic (de exemplu 100 Ω) e un arc foarte tare: ușa stă închisă chiar și în furtună, dar fiecare apăsare cere efort mare. La 100 Ω, butonul apăsat consumă 33 mA, mai mult decât pinul GPIO întreg. La un dispozitiv pe baterie, curentul acesta golește bateria.

### 7.2 Limita de sus (1): curentul de scurgere

Intrarea nu e perfect izolată: are un **curent de scurgere** minuscul (ilustrativ 50 nA), ca un robinet care picură. Picătura trece prin pull-up și produce o cădere U = I_scurgere · R_pu. Cu 100 kΩ: 5 mV, neglijabil. Cu 10 MΩ: 0,5 V, deci pinul stă la ~2,8 V, foarte aproape de pragul de 2,5 V.

### 7.3 Limita de sus (2): timpul de urcare

![Fig. 5 — Tensiunea nodului după eliberarea butonului, pentru trei valori de pull-up (capacitatea nodului ~10 pF, ilustrativ)](/images/sessions/embedded-hil/m3/fig122_urcare.png)
<span class="image-caption">**Fig. 5** — Tensiunea nodului după eliberarea butonului, pentru trei valori de pull-up (capacitatea nodului ~10 pF, ilustrativ)</span>

Nodul are o capacitate mică (pinul, rândul din breadboard, firul: ~10 pF, ilustrativ, din [Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Când eliberezi butonul, pull-up-ul încarcă această capacitate exact ca în circuitul RC din [Sesiunea 6](/ro/sessions/embedded-hil/session-6):

```text
V(t) = 3,3 · (1 − e^(−t / (R · C)))
```

Timpul până la pragul de „1” (75 % din 3,3 V) iese din ecuație: 1 − e^(−t/RC) = 0,75, deci e^(−t/RC) = 0,25 și t = RC · ln 4:

```text
t_urcare ≈ 1,39 · R · C
```

| R_pu | τ = R · C (cu 10 pF) | t până la „1” | Pentru un buton |
|---|---|---|---|
| 10 kΩ | 0,1 µs | 0,14 µs | instant |
| 45 kΩ (intern) | 0,45 µs | 0,62 µs | instant |
| 1 MΩ | 10 µs | 14 µs | tot rapid pentru un om, dar nodul e „moale” |

::: tip 💡 Analogia QualiAdept: găleata și furtunul

Capacitatea nodului e o găleată mică, iar pull-up-ul e furtunul care o umple. Cu furtun gros (R mic), găleata se umple instant. Cu furtun subțire (R mare), se umple încet. Atât timp cât găleata nu e plină, nivelul e „pe galben”.

:::

### 7.4 Limita de sus (3): imunitatea la zgomot

Un nod cu pull-up mare e un nod **moale**: orice cuplaj parazit îl împinge ușor. Din [Sesiunea 19](/ro/sessions/embedded-hil/session-19): un front de pe un fir vecin injectează un impuls care se descarcă prin pull-up cu τ = R · C. La 10 kΩ, impulsul dispare în ~0,1 µs. La 1 MΩ, durează ~10 µs, timp suficient ca pinul să-l citească drept o apăsare falsă.

::: info 🧠 Arcul tare vs arcul moale

Arcul tare (R mic) ține ușa închisă și pe vânt, dar fiecare deschidere costă efort (curent). Arcul moale (R mare) nu cere efort, dar ușa se mișcă în vânt (zgomot) și se închide încet (timp de urcare). Pentru un buton pe breadboard, fereastra uzuală e de ~4,7–100 kΩ, iar **10 kΩ** e alegerea clasică.

:::

## Capitolul 8: Pull-up-ul intern al ESP32-S3 {#capitolul-8}

Fiecare GPIO are un pull-up și un pull-down intern, activabile din firmware, de **~45 kΩ**. E un arc moale, dar suficient pentru un buton cu fire scurte. Folosești un rezistor extern (de obicei 10 kΩ) când:

- firele sunt lungi sau trec pe lângă semnale rapide (nod mai tare la zgomot);
- vrei o stare sigură **înainte** ca firmware-ul să pornească (pull-urile interne sunt active doar după ce le configurează programul);
- linia e o magistrală cu mai mulți participanți (I²C, mai jos).

### 8.1 Pinii de configurare la pornire (strapping)

Patru pini sunt citiți de cip **o singură dată, la pornire**, ca să decidă cum pornește: GPIO0 (pull-up slab intern), GPIO46 și GPIO45 (pull-down slab intern) și GPIO3 (fără pull intern). Un pull-up sau un pull-down extern pus pe ei poate schimba modul de pornire. GPIO0 ținut la „0” la pornire intră în modul de descărcare a firmware-ului (butonul BOOT), iar GPIO45 ținut la „1” la pornire schimbă tensiunea memoriei flash. Rezultatul: placa „pare moartă”, deși e perfect funcțională.

::: tip 💡 Analogia QualiAdept: alegerea limbii la prima pornire

Un telefon nou te întreabă limba o singură dată, la prima pornire. Dacă un copil apasă din greșeală „chineză”, telefonul funcționează perfect, dar nu-l mai înțelegi. Pinii de configurare sunt întrebarea de la pornire: ce e legat la ei în acea clipă decide comportamentul plăcii.

:::

> **🔧 Regula de montaj**
>
> Pentru butoane, LED-uri și divizoare **nu folosi GPIO0, GPIO3, GPIO45 și GPIO46**. Dacă trebuie, citește întâi schema plăcii (Modulul 4) și verifică ce stare au la pornire.

::: details 🔬 Pentru curioși: pull-up-ul pe magistrala I²C

Pe I²C, liniile SDA și SCL sunt de tip **open-drain**: fiecare participant poate doar să tragă linia la masă, iar pull-up-ul o readuce sus. Aici fereastra devine strictă. Specificația I²C cere, în modul de 400 kHz, un timp de urcare de cel mult 300 ns (măsurat între 30 % și 70 %, adică 0,847 · R · C). Cu o capacitate a magistralei de 100 pF: R ≤ 300 ns / (0,847 × 100 pF) ≈ 3,5 kΩ. Limita de jos vine din curentul pe care îl poate absorbi un participant (3 mA): R ≥ (3,3 − 0,4) / 0,003 ≈ 1 kΩ. Fereastra e 1–3,5 kΩ, de aceea pe plăcile I²C vezi des 2,2 kΩ sau 4,7 kΩ (acesta din urmă pentru 100 kHz). Pull-up-ul intern de 45 kΩ e prea moale pentru I²C rapid.

:::

---

**📘 Partea C — Rezistorul ca scară: divizorul pentru ADC**

## Capitolul 9: De ce un divizor {#capitolul-9}

Convertorul analog-numeric (**ADC**) transformă o tensiune într-un număr: la ESP32-S3, un număr de **12 biți**, de la 0 la 4 095 ([Sesiunea 4](/ro/sessions/embedded-hil/session-4): 2¹² = 4 096 de trepte). Problema: pinul suportă cel mult tensiunea de alimentare, iar domeniul util al ADC-ului e și mai mic, ~0–2,9 V cu atenuarea maximă (Sursa datelor). Dacă vrei să măsori **5 V de la USB** sau o baterie, trebuie să cobori întâi tensiunea, într-un raport cunoscut.

### 9.1 Divizorul ca raport (din Sesiunea 3)

```text
V_out = V_in · k,     k = R2 / (R1 + R2)
```

Se citește „V out egal V in ori k, unde k e R2 supra suma lor”. **k** e un număr între 0 și 1: fracțiunea din tensiune care ajunge la pin. Cu R1 = R2 = 100 kΩ: k = 0,5, deci 5 V devine 2,5 V. În firmware faci operația inversă: V_in = V_out / k.

::: tip 💡 Analogia QualiAdept: scara cu două trepte

Tensiunea de intrare e înălțimea unei scări. Două rezistoare în serie împart scara în două trepte, proporțional cu valorile lor. Pinul ADC stă pe palierul dintre ele și vede doar înălțimea treptei de jos. Dacă treptele sunt egale, vede jumătate. Contează **raportul** treptelor, nu înălțimea fiecăreia.

:::

::: danger ⚠️ Proiectezi pentru maximul de intrare, nu pentru valoarea nominală

USB-ul dă nominal 5 V, dar poate ajunge la ~5,25–5,5 V. Cu k = 0,5, 5,5 V devine 2,75 V: încă sub 2,9 V, dar aproape. Mai trebuie adăugată toleranța rezistorilor (secțiunea 9.5). Pinul ADC nu are voie niciodată să vadă mai mult decât tensiunea de alimentare a cipului.

:::

### 9.2 Încărcarea divizorului: cât de „tare” e sursa

![Fig. 6 — Stânga: eroarea ieșirii unui divizor cu R1 = R2 când e încărcat de multimetru (10 MΩ) sau de o sarcină de 1 MΩ. Dreapta: împrăștierea raportului k pentru rezistori de ±1 % și ±5 % (simulare)](/images/sessions/embedded-hil/m3/fig123_divizor.png)
<span class="image-caption">**Fig. 6** — Stânga: eroarea ieșirii unui divizor cu R1 = R2 când e încărcat de multimetru (10 MΩ) sau de o sarcină de 1 MΩ. Dreapta: împrăștierea raportului k pentru rezistori de ±1 % și ±5 % (simulare)</span>

Văzut dinspre pinul ADC, divizorul e o sursă de tensiune cu o rezistență internă: **echivalentul Thévenin** din [Sesiunea 8](/ro/sessions/embedded-hil/session-8). Tensiunea e V_in · k, iar rezistența internă e cele două rezistoare în paralel:

```text
R_Th = R1 · R2 / (R1 + R2)        (pentru R1 = R2 = 100 kΩ:  R_Th = 50 kΩ)
```

Orice lucru legat la ieșire (pinul ADC, multimetrul) formează cu R_Th un nou divizor și trage tensiunea în jos ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)):

```text
V_citit = V_Th · R_sarcină / (R_Th + R_sarcină)
```

**Exemplu, multimetrul tău pe ieșire:** cu R_Th = 50 kΩ și R_sarcină = 10 MΩ, V_citit = 2,5 × 10 / 10,05 ≈ 2,488 V, adică −0,5 %. Cu R1 = R2 = 1 MΩ (R_Th = 500 kΩ), aceeași măsurare dă 2,5 × 10 / 10,5 ≈ 2,38 V, adică **−4,8 %**. Aceeași tensiune reală, două citiri diferite, doar pentru că divizorul e mai „moale”.

::: tip 💡 Analogia QualiAdept: furtunul subțire și hidrantul

Un divizor cu rezistoare mari e un furtun subțire: presiunea e bună cât timp nu iei apă din el. Dacă deschizi un robinet lateral (sarcina), presiunea scade mult. Un divizor cu rezistoare mici e un hidrant: deschizi robinetul și presiunea abia se mișcă. R_Th măsoară cât de subțire e furtunul.

:::

Alegerea e un compromis între două limite, ca la pull-up:

| R1 + R2 | Curentul consumat la 5 V | R_Th | Pe scurt |
|---|---|---|---|
| 20 kΩ | 250 µA | 5 kΩ | sursă tare, dar consumă mult pe baterie |
| 200 kΩ | 25 µA | 50 kΩ | compromisul uzual |
| 2 MΩ | 2,5 µA | 500 kΩ | consum minim, dar sursa e moale și sensibilă la zgomot |

### 9.3 Condensatorul de la intrarea ADC

Când ADC-ul face o citire, conectează pentru o clipă la pin un **condensator intern mic** (condensatorul de eșantionare) și îl încarcă la tensiunea pinului. Încărcarea cere o mică cantitate de sarcină, iar printr-o sursă moale (R_Th mare) sarcina nu ajunge la timp: citirea iese puțin mai mică. Soluția recomandată de Espressif e un condensator ceramic de **100 nF** între pin și GND.

::: tip 💡 Analogia QualiAdept: găleata de lângă robinet

ADC-ul e un om care, la fiecare citire, bea o gură de apă dintr-un furtun subțire: presiunea scade exact când bea. Condensatorul de 100 nF e o găleată plină pusă lângă el: gura de apă o ia din găleată, instant, iar furtunul subțire are timp să umple găleata la loc până la următoarea înghițitură.

:::

Condensatorul are și un efect secundar util: împreună cu R_Th formează un **filtru trece-jos** ([Sesiunea 6](/ro/sessions/embedded-hil/session-6), [Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Lasă să treacă variațiile lente și le netezește pe cele rapide (zgomotul). Frecvența de la care începe să taie:

```text
f_c = 1 / (2π · R_Th · C) = 1 / (2π × 50 000 × 100 · 10⁻⁹) ≈ 32 Hz
```

Pentru o tensiune de baterie sau de USB, care se schimbă în secunde, e perfect. Pentru un semnal care se schimbă de sute de ori pe secundă, ar fi prea lent. E același compromis: cu cât filtrul netezește mai mult, cu atât reacționează mai încet.

::: tip 💡 Analogia QualiAdept: amortizorul mașinii

Amortizorul nu lasă gropile mici ale drumului (zgomotul) să ajungă în caroserie, dar urmează fără probleme dealurile (variațiile lente). Un amortizor prea tare ar face mașina să reacționeze greu și la dealuri.

:::

### 9.4 Rezoluția nu e precizie

Cu 4 096 de trepte pe ~3,1 V, o treaptă (**LSB**, cel mai mic bit) înseamnă ~0,76 mV la pin, deci ~1,5 mV la intrarea divizorului cu k = 0,5. Tabelul din fișă dă însă o **eroare totală de ±50 mV** la atenuarea maximă, după calibrare: de 65 de ori mai mare decât treapta. Referința internă variază de la cip la cip (1 000–1 200 mV), de aceea fiecare placă trebuie calibrată.

::: tip 💡 Analogia QualiAdept: rigla fină, dar strâmbă

O riglă cu gradații la fiecare zecime de milimetru, dar îndoită, îți dă citiri cu multe zecimale, toate greșite cu un milimetru. Numărul de cifre (rezoluția) nu spune nimic despre cât de aproape ești de adevăr (precizia). E aceeași diferență ca între afișajul de 6 000 de puncte al UT139C și precizia lui ([Sesiunea 7](/ro/sessions/embedded-hil/session-7), [Sesiunea 12](/ro/sessions/embedded-hil/session-12)).

:::

::: details 🔬 Pentru curioși: atenuarea și ADC2

**Atenuarea** e un divizor intern, selectabil din firmware: fără atenuare, ADC-ul măsoară doar până la ~0,95 V, dar cu erori mici. Cu atenuare maximă măsoară până la ~3 V, cu erori mai mari. E ca zoom-ul unei camere: vezi mai mult din peisaj, cu mai puține detalii. **ADC2** (GPIO11–20) e folosit și de Wi-Fi: cu Wi-Fi pornit, citirile pe ADC2 pot eșua. Ca o bandă de autostradă comună: când trece ambulanța (Wi-Fi), ADC2 trage pe dreapta. Pentru măsurări, folosești **ADC1, pe GPIO1–GPIO10**.

:::

### 9.5 Toleranța se vede în raport

Din [Sesiunea 20](/ro/sessions/embedded-hil/session-20): fiecare rezistor are o toleranță. Pentru divizor contează **raportul**, iar cel mai rău caz apare când un rezistor e la limita de sus și celălalt la cea de jos. Pentru R1 = R2 cu toleranța t: k_max = (1 + t) / ((1 − t) + (1 + t)) = (1 + t) / 2. Cu ±1 %: k_max = 0,505, adică **+1 %**. Cu ±5 %: **+5 %**. În general, pentru toleranțe mici:

```text
Δk / k ≈ (1 − k) · (t₁ + t₂)
```

Se citește „eroarea relativă a lui k e aproximativ unu minus k, ori suma toleranțelor”. Cu k = 0,5 și două toleranțe de 1 %: 0,5 × 2 % = 1 %.

::: tip 💡 Analogia QualiAdept: rețeta cu două căni

O rețetă cere „o cană de făină la o cană de apă”. Dacă ambele căni sunt cu 5 % mai mari, proporția rămâne perfectă. Proporția se strică doar când o cană e mai mare și cealaltă mai mică. Cel mai rău caz al divizorului e exact acesta: cănile greșite în sensuri opuse.

:::

**Cel mai rău caz vs Monte Carlo.** Calculul de mai sus dă limita absolută. Graficul din dreapta arată altceva: ce se întâmplă **de obicei**. Am „construit” 20 000 de divizoare pe calculator, cu rezistori aleși la întâmplare în toleranță, și am numărat rezultatele. Metoda se numește **simulare Monte Carlo**, după cazinoul unde norocul decide. Cele mai multe divizoare ies mult mai aproape de centru decât cel mai rău caz.

::: tip 💡 Analogia QualiAdept: zarurile

Ca să afli ce sumă iese cel mai des la două zaruri, fie calculezi toate combinațiile, fie arunci de 20 000 de ori și numeri. Monte Carlo înseamnă să arunci de multe ori. Cel mai rău caz e „ambele zaruri dau 6”: posibil, dar rar.

:::

### 9.6 Proiectarea cu un script

Scriptul de mai jos (copiabil) caută în seria E12 perechea R1, R2 care respectă trei condiții: curent mic (R1 + R2 ≥ 100 kΩ), sursă nu prea moale (R1 + R2 ≤ 220 kΩ) și, în cel mai rău caz de toleranță, tensiunea la pin cu 10 % sub 2,9 V. Dintre variantele bune o alege pe cea cu k maxim, adică cea mai bună rezoluție. Partea a doua face calibrarea din secțiunea 9.7.

```text
E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]
```

`

```python
def valori_E12(decada_min=3, decada_max=6):
    """Valorile E12 intre 1 kOhm si 820 kOhm (decadele 10^3 ... 10^5)."""
    return [round(v * 10 ** d) for d in range(decada_min, decada_max) for v in E12]
```

`

```python
def proiecteaza_divizor(v_max, v_adc_max=2.9, marja=0.9, r_total_min=100e3, r_total_max=220e3, t=0.01):
    """R1 + R2 intre r_total_min si r_total_max; in cel mai rau caz de toleranta,
    v_max * k sub marja * v_adc_max. Alege k maxim (cea mai buna rezolutie)."""
    best = None
    for r1 in valori_E12():
        for r2 in valori_E12():
            if not (r_total_min <= r1 + r2 <= r_total_max):
                continue
            k = r2 / (r1 + r2)
            k_max = r2 * (1 + t) / (r1 * (1 - t) + r2 * (1 + t))
            if v_max * k_max > v_adc_max * marja:
                continue
            if best is None or k > best[2]:
                best = (r1, r2, k, k_max)
    return best
```

`

```python
r1, r2, k, k_max = proiecteaza_divizor(v_max=5.5)
print(f"R1 = {r1} ohm, R2 = {r2} ohm, k = {k:.4f}, k_max = {k_max:.4f}")
print(f"curent la 5 V: {5 / (r1 + r2) * 1e6:.1f} uA, R_Thevenin = {r1 * r2 / (r1 + r2) / 1e3:.1f} kohm")
print(f"la 5,5 V, in cel mai rau caz, pinul vede {5.5 * k_max:.3f} V")
```

`

```python
def calibrare(citire_a, v_a, citire_b, v_b):
    """Dreapta V = panta * citire + offset, din doua puncte masurate cu UT139C."""
    panta = (v_b - v_a) / (citire_b - citire_a)
    return panta, v_a - panta * citire_a
```

`

```python
panta, offset = calibrare(2100, 3.30, 3190, 5.02)
print(f"panta = {panta * 1000:.3f} mV/unitate, offset = {offset * 1000:.0f} mV")
print(f"o citire de 2800 inseamna {panta * 2800 + offset:.2f} V")
```

*Rezultatul rulării: R1 = 56 kΩ, R2 = 47 kΩ, k = 0,4563, k_max = 0,4613; curent 48,5 µA la 5 V; R_Th = 25,6 kΩ; în cel mai rău caz, la 5,5 V pinul vede 2,537 V. Divizorul simplu 100 kΩ / 100 kΩ (2,75 V la 5,5 V) nu trece de marja de 10 %, de aceea scriptul a ales altă pereche. Calibrarea: panta 1,578 mV pe unitate, offset −14 mV; o citire de 2 800 înseamnă 4,40 V.*

### 9.7 Calibrarea în două puncte

![Fig. 7 — Calibrarea în două puncte: două tensiuni cunoscute, măsurate cu UT139C, fixează dreapta dintre citirea ADC și tensiunea reală (valori ilustrative)](/images/sessions/embedded-hil/m3/fig124_calibrare.png)
<span class="image-caption">**Fig. 7** — Calibrarea în două puncte: două tensiuni cunoscute, măsurate cu UT139C, fixează dreapta dintre citirea ADC și tensiunea reală (valori ilustrative)</span>

Erorile divizorului (toleranța) și ale ADC-ului (referința internă) sunt în mare parte **fixe** pentru o placă dată. Erorile fixe se pot măsura și scădea. Pentru o relație liniară sunt suficiente **două puncte**: aplici două tensiuni pe care le cunoști (măsurate cu UT139C), notezi citirile ADC și tragi dreapta prin ele:

```text
panta = (V_B − V_A) / (citire_B − citire_A)        offset = V_A − panta · citire_A
V_in = panta · citire + offset
```

Pe placa ta ai două tensiuni gata făcute: pinul **3V3** și pinul **5V** (USB). Le măsori cu UT139C, apoi legi intrarea divizorului pe rând la fiecare și notezi citirea ADC. Citirile le vei obține din firmware, în Modulul 4; aici pregătești montajul și calculul.

::: tip 💡 Analogia QualiAdept: termometrul calibrat cu gheață și apă fiartă

Un termometru nou fără scară se calibrează în două puncte: îl pui în apă cu gheață și marchezi 0 °C, apoi în apă care fierbe și marchezi 100 °C. Între ele împarți scara în părți egale. Cele două tensiuni cunoscute (3,3 V și 5 V) sunt gheața și apa fiartă ale ADC-ului.

:::

::: danger ⚠️ Capcană

Calibrarea e la fel de bună ca referința: dacă UT139C are ±(0,5 % + 2 digiți) pe DCV ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)), calibrarea moștenește această incertitudine. Iar calibrarea corectează doar erorile **fixe**. Zgomotul (îl reduci prin mediere, [Sesiunea 12](/ro/sessions/embedded-hil/session-12)) și variația cu temperatura (TCR, [Sesiunea 20](/ro/sessions/embedded-hil/session-20)) rămân.

:::

## Capitolul 10: Pe banc: cele trei roluri, cu predicții {#capitolul-10}

Toate testele de mai jos se fac **fără firmware**: placa ESP32-S3 e doar sursa de 3,3 V și 5 V, alimentată prin USB, iar UT139C face măsurările. Înainte de a alimenta, verifici montajul după schemă și faci testul 3V3–GND fără scurtcircuit ([Sesiunea 18](/ro/sessions/embedded-hil/session-18), pasul 3).

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Montaj | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Limitarea | 3V3 → 270 Ω → LED → GND. **Fără LED:** 3V3 → 1 kΩ → GND. UT139C pe mA, în serie ([Sesiunea 9](/ro/sessions/embedded-hil/session-9)) | cu LED: ~4,8 mA și V_F ≈ 2 V; fără LED: 3,3 mA | curentul, tensiunea pe LED și pe rezistor; suma lor față de 3,3 V (Kirchhoff, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)) |
> | 2. Pull-up | 3V3 → 10 kΩ → nod. „Butonul” e un fir DuPont pe care îl atingi de GND. UT139C pe DCV, pe nod | eliberat: ~3,3 V; „apăsat”: ~0 V | ambele tensiuni; apoi, pe mA în serie cu firul: ~0,33 mA |
> | 3. Observatorul | un fir DuPont lung, cu un capăt în aer, iar UT139C pe DCV între celălalt capăt și GND | aparatul arată aproape 0 V, nu fluctuații | de ce: cei 10 MΩ ai aparatului sunt chiar ei un pull-down |
> | 4. Încărcarea | divizor 100 kΩ / 100 kΩ din pinul 5V; apoi 1 MΩ / 1 MΩ (dacă ai). Măsori întâi 5V, apoi ieșirea | 100 kΩ: −0,5 % față de V_5V / 2; 1 MΩ: ~−4,8 % | ambele ieșiri; R_Th dedusă din diferență |
> | 5. Toleranța | măsori pe covor R1 și R2 reali, calculezi k, apoi compari cu raportul măsurat V_out / V_in | k calculat și k măsurat diferă cu sub 1 % la 100 kΩ | ambele valori și diferența |

::: danger ⚠️ Capcană

La testul 1: pe mA, UT139C e un fir cu o rezistență mică (rezistența șuntului, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)) și **niciodată nu se pune în paralel** pe o sursă. La testul 4: pinul 5V vine direct de la USB. Divizorul consumă doar zeci de µA, dar un fir pus greșit între 5V și GND e un scurtcircuit pe portul USB al laptopului.

:::

::: info 🧠 Testul 3 e cel mai important din capitol

Ai vrut să „vezi” o intrare flotantă și nu ai putut: instrumentul a schimbat exact lucrul pe care îl măsurai. Multimetrul de 10 MΩ e el însuși un pull-down de 10 MΩ. O intrare flotantă se poate observa doar cu un observator care nu o încarcă: citirile pinului din firmware sau analizorul logic (Modulul 7).

:::

## Capitolul 11: Unghiul QA {#capitolul-11}

#### 🕵️ Ochiul de Tester

- **Starea implicită trebuie definită.** O intrare flotantă e o variabilă neinițializată: uneori „merge”, alteori nu, după cum bate vântul. Pull-up-ul e valoarea implicită explicită, ca un default sigur într-o configurație (fail-safe). Un test care trece doar pentru că memoria „întâmplător” avea zero e un test fals.
- **Observatorul schimbă sistemul.** Multimetrul pe un nod flotant, sau pe un divizor moale, schimbă ce măsoară. În software, același efect apare când adaugi loguri și o eroare de sincronizare dispare (un „Heisenbug”) sau când un breakpoint schimbă ordinea evenimentelor. Te întrebi mereu cât încarcă instrumentul tău sistemul observat.
- **Ferestrele au două margini.** Pull-up-ul are o limită de jos (curent) și una de sus (viteză, zgomot, scurgere). Divizorul are o limită de jos (consum) și una de sus (sursă moale). Testele de margine verifică ambele capete, nu doar valoarea tipică.
- **Cel mai rău caz vs distribuția.** Analiza de cel mai rău caz e testarea valorilor de margine. Simularea Monte Carlo seamănă cu testarea pe date aleatoare (property-based testing): îți arată ce se întâmplă de obicei și cât de des ajungi aproape de margine.
- **Proiectarea care tolerează variația.** Rezistorul de LED face circuitul insensibil la împrăștierea lui V_F. E echivalentul unui test robust: nu depinde de o valoare exactă care variază de la rulare la rulare (un timestamp, o ordine nesortată), ci de o proprietate stabilă.
- **Calibrarea e un oracol de referință.** Cele două puncte măsurate cu UT139C sunt valorile de referință față de care judeci ADC-ul. Fără ele, ai doar formula „din carte”, cu o referință internă care poate varia cu ±10 %.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Ideea în 1 rând (analogia) | Formula / Valoare | Unde |
|---|---|---|---|
| Pinul GPIO | robinet cu țeavă subțire | V_pin = V_OH − I · R_out; implicit 20 mA | [Capitolul 1](#capitolul-1) |
| LED-ul | baraj: sub V_F nu curge, peste curge exponențial | V_F ≈ 2 V roșu (ilustrativ) | [Capitolul 2](#capitolul-2) |
| Rezistorul de limitare | frâna pe restul pantei | R = (V_pin − V_F) / I → 270 Ω la 5 mA | [Capitolul 3](#capitolul-3) |
| Punctul de funcționare | cererea și oferta | intersecția LED-ului cu dreapta de sarcină | [Capitolul 3](#capitolul-3) |
| Source / sink | umpli paharul / golești chiuveta | sink = logică inversată | [Capitolul 3](#capitolul-3) |
| Pragurile logice | semaforul cu galben | „1” > ~2,5 V; „0” < ~0,8 V | [Capitolul 4](#capitolul-4) |
| Intrarea flotantă | ușa care se bate în vânt | citiri aleatoare | [Capitolul 5](#capitolul-5) |
| Pull-up / pull-down | arcul care închide ușa | I = 3,3 V / R; 10 kΩ clasic; intern ~45 kΩ | [Capitolul 8](#capitolul-8) |
| Timpul de urcare | găleata umplută cu furtunul | t ≈ 1,39 · R · C | [Capitolul 7](#capitolul-7) |
| Strapping | alegerea limbii la prima pornire | evită GPIO0, 3, 45, 46 | [Capitolul 8](#capitolul-8) |
| Divizorul | scara cu două trepte | k = R2 / (R1 + R2) | [Capitolul 9](#capitolul-9) |
| Încărcarea | furtunul subțire vs hidrantul | R_Th = R1 ∥ R2; V = V_Th · R_s / (R_Th + R_s) | [Capitolul 9](#capitolul-9) |
| Condensatorul ADC | găleata de lângă robinet; amortizorul | 100 nF; f_c = 1 / (2π · R_Th · C) | [Capitolul 9](#capitolul-9) |
| Rezoluție vs precizie | rigla fină, dar strâmbă | LSB ≈ 0,76 mV; eroare ±50 mV | [Capitolul 9](#capitolul-9) |
| Toleranța în raport | rețeta cu două căni | Δk/k ≈ (1 − k) · (t₁ + t₂) | [Capitolul 9](#capitolul-9) |
| Monte Carlo | aruncatul zarurilor | distribuția, nu doar cel mai rău caz | [Capitolul 9](#capitolul-9) |
| Calibrarea | termometrul cu gheață și apă fiartă | două puncte → panta și offset | [Capitolul 9](#capitolul-9) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Un pin cu V_OH = 3,3 V și R_out = 30 Ω alimentează o sarcină de 10 mA. Ce tensiune rămâne la pin? [→ răspuns](#raspuns-1)

2\. Calculează rezistorul pentru un LED albastru cu V_F ≈ 3,0 V la 2 mA, de pe un pin de 3,3 V. Ce valoare E12 alegi? [→ răspuns](#raspuns-2)

3\. De ce un LED nu se leagă direct pe un pin de 3,3 V, fără rezistor? [→ răspuns](#raspuns-3)

4\. Ce reprezintă punctul în care se intersectează curba LED-ului cu dreapta rezistorului? [→ răspuns](#raspuns-4)

5\. LED-ul e legat 3V3 → rezistor → LED → GPIO. Ce valoare trebuie să scrie firmware-ul în pin ca LED-ul să se aprindă? [→ răspuns](#raspuns-5)

6\. Un buton e legat între GPIO și GND, fără niciun rezistor. Ce citește pinul când butonul e eliberat? [→ răspuns](#raspuns-6)

7\. Cât curent consumă un pull-up de 4,7 kΩ la 3,3 V cât timp butonul e apăsat? [→ răspuns](#raspuns-7)

8\. Un nod are 20 pF și un pull-up de 100 kΩ. În cât timp ajunge la pragul de „1” după eliberarea butonului? [→ răspuns](#raspuns-8)

9\. De ce un pull-up de 10 MΩ e o alegere proastă, chiar dacă nu consumă aproape nimic? [→ răspuns](#raspuns-9)

10\. De ce nu pui un pull-down extern pe GPIO0 al plăcii ESP32-S3? [→ răspuns](#raspuns-10)

11\. Un divizor are R1 = 68 kΩ și R2 = 33 kΩ. Ce tensiune ajunge la pin pentru 5 V la intrare și cât e R_Th? [→ răspuns](#raspuns-11)

12\. Măsori cu UT139C (10 MΩ) ieșirea unui divizor cu R_Th = 200 kΩ și V_Th = 2,5 V. Ce citești? [→ răspuns](#raspuns-12)

13\. Cu R_Th = 25 kΩ și 100 nF la pinul ADC, de la ce frecvență începe filtrul să taie? [→ răspuns](#raspuns-13)

14\. ADC-ul are 4 096 de trepte pe 3,1 V, dar eroarea totală e ±50 mV. Ce înseamnă pentru o citire de „1 652 mV”? [→ răspuns](#raspuns-14)

15\. Un divizor are R1 = R2 cu toleranța ±2 %. Care e eroarea maximă a lui k? [→ răspuns](#raspuns-15)

16\. La 3,30 V citești 2 050, la 5,00 V citești 3 110. Calculează panta și offset-ul calibrării. [→ răspuns](#raspuns-16)

17\. De ce nu poți observa o intrare flotantă cu UT139C pe DCV? [→ răspuns](#raspuns-17)

### 12.3 Ce urmează

În [Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor](/ro/sessions/embedded-hil/session-22) folosești direct ce ai învățat aici.

## Capitolul Bonus: Firul legat invers și alarma care tăcea 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Rezistorii din această sesiune fixează stări: un LED aprins sau stins, o intrare în 0 sau 1, o tensiune adusă în domeniul ADC-ului. Două defecte de stare sunt mai periculoase decât unul zgomotos: o bobină legată invers, care pare corectă la inspecție, și un sistem care nu mai raportează nimic, astfel încât liniștea pare normală.
:::

### B.1 Prevenitorul de erupție de pe Deepwater Horizon (20 aprilie 2010)

Explozia și incendiul de pe platforma Deepwater Horizon, în Golful Mexic, au ucis **11 oameni** și au rănit 17. Prevenitorul de erupție (BOP) al sondei Macondo, ultima barieră, nu a sigilat sonda.

Volumul 2 al raportului CSB (2014) arată că, în **capsula galbenă** de control, o electrovalvă critică (Y103) era **legată greșit**: firele erau inversate pe pini, așa că, atunci când ambele bobine erau alimentate, **câmpurile magnetice se anulau** și valva rămânea închisă. În **capsula albastră**, mai multe fire erau lipsă, rupte, deconectate sau legate greșit, iar această legare greșită descărcase **bateria de 27 V**.

Raportul notează că o a doua electrovalvă din capsula galbenă era legată greșit în același fel, deși nu fuseseră raportate probleme în exploatarea normală.

**Legătura cu sesiunea:** polaritatea și sensul curentului (LED-ul, sursa și absorbția, Capitolele 2–3) și sursa de alimentare care se descarcă fără să anunțe.

**Lecția pentru tester:** O componentă legată invers poate trece de inspecția vizuală și de exploatarea obișnuită și să cedeze exact în modul rar folosit. Testează explicit fiecare mod de funcționare, inclusiv cele de urgență, și verifică legăturile față de schemă, nu față de „arată bine”.

*Surse:* [U.S. Chemical Safety and Hazard Investigation Board, „Investigation Report Volume 2: Explosion and Fire at the Macondo Well” (Report No. 2010-10-I-OS, 2014)](https://dco.uscg.mil/Portals/9/OCSNCOE/Casualty-Information/DWH-Macondo/CSB/CSB-Macondo-Report-Vol-2.pdf)

### B.2 Pana de curent din nord-estul SUA și Canada (14 august 2003)

Pe 14 august 2003, o pană de curent în cascadă a afectat o mare parte din nord-estul SUA și provincia Ontario. Raportul comisiei americano-canadiene descrie lanțul de evenimente care a început în nordul statului Ohio.

Puțin după ora **14:14**, sistemul de **alarme și jurnalizare** din camera de control a operatorului FirstEnergy s-a oprit și nu a mai fost repornit până după pană. Raportul subliniază problema principală: operatorii **nu știau că lucrează fără alarme**, deci nu au realizat că starea sistemului se schimba. Când liniile au început să cadă, liniștea a fost interpretată ca „totul e în regulă”.

**Legătura cu sesiunea:** o intrare flotantă (Capitolul 5) nu dă eroare: dă o valoare care pare plauzibilă. Pull-up-ul (Capitolul 6) există ca să facă starea „nimic legat” vizibilă și previzibilă.

**Lecția pentru tester:** Lipsa unei alarme nu e o dovadă că totul e bine. Un sistem de monitorizare trebuie testat și când tace: verifică periodic că alarma chiar poate suna (un semnal de test cunoscut), nu doar că nu sună.

*Surse:* [U.S.-Canada Power System Outage Task Force, „Final Report on the August 14, 2003 Blackout in the United States and Canada”, cap. 5 (2004)](https://www.ferc.gov/sites/default/files/2020-05/ch5_0.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Un pin cu V_OH = 3,3 V și R_out = 30 Ω alimentează o sarcină de 10 mA. Ce tensiune rămâne la pin?*

V_pin = 3,3 − 0,01 × 30 = **3,0 V**.

### A.2 Întrebarea 2 {#raspuns-2}

*Calculează rezistorul pentru un LED albastru cu V_F ≈ 3,0 V la 2 mA, de pe un pin de 3,3 V. Ce valoare E12 alegi?*

R = (3,3 − 3,0) / 0,002 = 150 Ω; **150 Ω** există în E12. Observă: cu doar 0,3 V rămași, curentul e foarte sensibil la V_F și la căderea pe pin.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce un LED nu se leagă direct pe un pin de 3,3 V, fără rezistor?*

Curentul unui LED crește exponențial peste V_F. Fără rezistor, nimic nu-l limitează în afară de rezistențele interne mici, iar curentul ajunge la zeci de mA, periculos pentru LED și pentru pin.

### A.4 Întrebarea 4 {#raspuns-4}

*Ce reprezintă punctul în care se intersectează curba LED-ului cu dreapta rezistorului?*

Singura pereche tensiune–curent care satisface ambele componente simultan, adică tensiunea reală pe LED și curentul real din circuit.

### A.5 Întrebarea 5 {#raspuns-5}

*LED-ul e legat 3V3 → rezistor → LED → GPIO. Ce valoare trebuie să scrie firmware-ul în pin ca LED-ul să se aprindă?*

**„0”**: pinul absoarbe curentul spre masă (sink), deci logica e inversată.

### A.6 Întrebarea 6 {#raspuns-6}

*Un buton e legat între GPIO și GND, fără niciun rezistor. Ce citește pinul când butonul e eliberat?*

Nimic sigur: pinul e flotant, iar citirile sunt aleatoare. Trebuie un pull-up (extern sau intern).

### A.7 Întrebarea 7 {#raspuns-7}

*Cât curent consumă un pull-up de 4,7 kΩ la 3,3 V cât timp butonul e apăsat?*

I = 3,3 / 4 700 ≈ **0,7 mA**.

### A.8 Întrebarea 8 {#raspuns-8}

*Un nod are 20 pF și un pull-up de 100 kΩ. În cât timp ajunge la pragul de „1” după eliberarea butonului?*

t ≈ 1,39 × 100 000 × 20 · 10⁻¹² ≈ **2,8 µs**.

### A.9 Întrebarea 9 {#raspuns-9}

*De ce un pull-up de 10 MΩ e o alegere proastă, chiar dacă nu consumă aproape nimic?*

Curentul de scurgere produce o cădere mare pe el (de exemplu 50 nA × 10 MΩ = 0,5 V, aproape de prag), timpul de urcare e lung, iar nodul e moale: orice cuplaj parazit îl poate împinge într-o citire falsă.

### A.10 Întrebarea 10 {#raspuns-10}

*De ce nu pui un pull-down extern pe GPIO0 al plăcii ESP32-S3?*

GPIO0 e pin de configurare: dacă e „0” la pornire, placa intră în modul de descărcare a firmware-ului în loc să ruleze programul.

### A.11 Întrebarea 11 {#raspuns-11}

*Un divizor are R1 = 68 kΩ și R2 = 33 kΩ. Ce tensiune ajunge la pin pentru 5 V la intrare și cât e R_Th?*

k = 33 / 101 ≈ 0,327; V_out ≈ **1,63 V**; R_Th = 68 × 33 / 101 ≈ **22,2 kΩ**.

### A.12 Întrebarea 12 {#raspuns-12}

*Măsori cu UT139C (10 MΩ) ieșirea unui divizor cu R_Th = 200 kΩ și V_Th = 2,5 V. Ce citești?*

V = 2,5 × 10 / 10,2 ≈ **2,45 V** (−2 %).

### A.13 Întrebarea 13 {#raspuns-13}

*Cu R_Th = 25 kΩ și 100 nF la pinul ADC, de la ce frecvență începe filtrul să taie?*

f_c = 1 / (2π × 25 000 × 100 · 10⁻⁹) ≈ **64 Hz**.

### A.14 Întrebarea 14 {#raspuns-14}

*ADC-ul are 4 096 de trepte pe 3,1 V, dar eroarea totală e ±50 mV. Ce înseamnă pentru o citire de „1 652 mV”?*

Afișajul are rezoluție de ~0,76 mV, dar tensiunea reală poate fi oriunde între ~1 602 și 1 702 mV. Rezoluția nu e precizie; calibrarea reduce eroarea fixă.

### A.15 Întrebarea 15 {#raspuns-15}

*Un divizor are R1 = R2 cu toleranța ±2 %. Care e eroarea maximă a lui k?*

Δk/k ≈ (1 − 0,5) × (2 % + 2 %) = **2 %**.

### A.16 Întrebarea 16 {#raspuns-16}

*La 3,30 V citești 2 050, la 5,00 V citești 3 110. Calculează panta și offset-ul calibrării.*

panta = 1,70 / 1 060 ≈ **1,604 mV/unitate**; offset = 3,30 − 0,001604 × 2 050 ≈ 3,30 − 3,288 ≈ **+12 mV**.

### A.17 Întrebarea 17 {#raspuns-17}

*De ce nu poți observa o intrare flotantă cu UT139C pe DCV?*

Cei 10 MΩ ai aparatului devin un pull-down: nodul e tras spre 0 V chiar de instrument. Observatorul schimbă sistemul.

---

- ⬅️ [Sesiunea 20: Rezistorul ca piesă](/ro/sessions/embedded-hil/session-20)
- ➡️ **Sesiunea următoare:** [Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor](/ro/sessions/embedded-hil/session-22)
