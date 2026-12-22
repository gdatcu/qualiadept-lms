---
title: "Sesiunea 1: Trusa de matematică"
description: "Sesiunea 1 din Laboratorul Embedded & HIL (Trusa de matematică): vei învăța să citești o funcție și graficul ei și explici ce înseamnă o notație ca V(t)."
---

# Sesiunea 1: Trusa de matematică

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-1-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 0 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- citești o funcție și graficul ei și explici ce înseamnă o notație ca **V(t)**;
- calculezi **panta** unei drepte și o interpretezi ca viteză de schimbare;
- explici **derivata** ca pantă „la zoom mare” și o legi de curent: **I = dQ/dt**;
- calculezi **aria de sub grafic** și o legi de integrală: **Q = ∫ I dt**;
- folosești relația inversă dintre derivată și integrală;
- calculezi **valoarea medie** a unui semnal și explici de ce multimetrul pe DCV afișează o medie;
- descrii **forța** și **câmpul electric**, baza pentru tensiune (Sesiunea 2) și ESD (Sesiunea 6).
:::

Funcție, grafic, pantă, derivată, integrală, medie. Pe ideile din acest capitol se sprijină tot restul cursului: curentul este o derivată, sarcina adunată este o integrală, iar ce afișează multimetrul pe DCV este o medie.

> 💡 Știai că? Această sesiune este **Capitolul 0.0** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Variabilă și funcție {#capitolul-1}

**Variabila** e o mărime care se poate schimba: timpul **t**, volumul **V**, curentul **I**.

**Funcția** e **o regulă care primește o valoare și dă înapoi exact o valoare**.

::: tip 💡 Analogia QualiAdept: automatul de cafea

Apeși butonul „2” și primești mereu un espresso. Butonul e **intrarea**, cafeaua e **ieșirea**, iar mecanismul dinăuntru e **funcția**. Același buton dă mereu aceeași cafea.

:::

**Notația V(t)** se citește **„V de t”** și înseamnă „volumul **în funcție de** timp”: îi dai momentul t și îți spune cât volum este atunci.

::: danger ⚠️ Capcană

V(t) **nu** înseamnă „V ori t”. Parantezele arată de ce depinde mărimea, nu o înmulțire. V(2) înseamnă „volumul la momentul t = 2”.

:::

## Capitolul 2: Graficul {#capitolul-2}

Graficul e **poza funcției**. Fiecare pereche (intrare ; ieșire) devine un punct.

![Fig. 1 — Același lucru, în tabel și în grafic: citirile unui apometru](/images/sessions/embedded-hil/m0/fig01_functie_grafic.png)
<span class="image-caption">**Fig. 1** — Același lucru, în tabel și în grafic: citirile unui apometru</span>

- **Axa orizontală** (de la stânga la dreapta) e mărimea pe care **o alegi tu**, de obicei timpul.
- **Axa verticală** (de jos în sus) e mărimea pe care **o primești**, adică rezultatul.
- **Punctul (2 ; 24)** se citește „la t = 2, V = 24”. Mergi 2 unități spre dreapta, urci 24 și acolo pui punctul.

::: tip 💡 Analogia QualiAdept: harta

Coordonatele îți spun unde e punctul. Tabelul și graficul conțin **aceeași informație**, dar pe grafic **vezi forma** dintr-o privire. PulseView, osciloscoapele și graficele din rapoartele de test sunt toate grafice de felul ăsta.

:::

## Capitolul 3: Panta: cât de repede se schimbă {#capitolul-3}

![Fig. 2 — Panta = urcare / pas; cu cât e linia mai înclinată, cu atât mărimea se schimbă mai repede](/images/sessions/embedded-hil/m0/fig02_panta.png)
<span class="image-caption">**Fig. 2** — Panta = urcare / pas; cu cât e linia mai înclinată, cu atât mărimea se schimbă mai repede</span>

**Panta** spune **cu cât crește ieșirea când intrarea crește cu o unitate**.

```text
panta = urcarea / pasul = ΔV / Δt
```

Se citește „panta este delta V supra delta t”. Pe grafic, din punctul t = 1 până la t = 3:

- pasul: Δt = 3 − 1 = **2 min**
- urcarea: ΔV = 36 − 12 = **24 L**
- panta = 24 / 2 = **12 L/min**, adică exact **debitul**

::: tip 💡 Analogia QualiAdept: dealul

O pantă mare e un deal abrupt (urci mult la fiecare pas). O pantă zero e un drum plat. O pantă negativă e o coborâre.

:::

**Legătura cu [Sesiunea 2](/ro/sessions/embedded-hil/session-2):** formula curentului, **I = ΔQ / Δt**, este **panta graficului Q(t)**. Curentul arată cât de abrupt crește sarcina acumulată.

| Cum arată linia Q(t) | Ce înseamnă pentru curent |
|---|---|
| abruptă | curent mare |
| aproape plată | curent mic |
| orizontală | curent zero |
| coboară | curentul curge invers (de exemplu, un condensator care se descarcă) |

## Capitolul 4: Medie și instantaneu {#capitolul-4}

Pe o linie dreaptă panta e aceeași peste tot. Majoritatea graficelor reale sunt însă **curbe**.

::: tip 💡 Analogia QualiAdept: drumul cu mașina

Faci 120 km în 2 ore, deci viteza **medie** e 60 km/h. Pe drum ai mers însă și cu 130, și cu 0 la semafor. **Vitezometrul** arată altceva: viteza **din acest moment**, adică viteza **instantanee**.

:::

Întrebarea care dă naștere derivatei: **cum aflu panta într-un singur punct al unei curbe?**

## Capitolul 5: Derivata {#capitolul-5}

Pentru exemplu folosim o curbă reală: sarcina care se adună într-un condensator care se încarcă. Formula ei, Q(t) = 10 · (1 − e^(−t/2)) mC, o explicăm la capitolul despre condensator, unde definim exponențiala. Deocamdată contează doar **forma** curbei: urcă repede la început, apoi tot mai încet.

![Fig. 3 — Stânga: secantele se rotesc spre tangentă când Δt scade. Dreapta: la zoom mare, curba devine aproape dreaptă](/images/sessions/embedded-hil/m0/fig03_derivata_zoom.png)
<span class="image-caption">**Fig. 3** — Stânga: secantele se rotesc spre tangentă când Δt scade. Dreapta: la zoom mare, curba devine aproape dreaptă</span>

### Ideea, în 3 pași

**Pasul 1, secanta.** Alegi punctul P (t = 2 s) și încă un punct pe curbă, puțin mai încolo. Linia dreaptă care le unește se numește **secantă**. Panta ei e o **medie** pe acel interval.

**Pasul 2, micșorezi intervalul.** Muți al doilea punct tot mai aproape de P. În graficul din stânga, secantele (gri) se rotesc și se apropie de linia roșie.

**Pasul 3, lupa.** În graficul din dreapta am mărit foarte mult zona din jurul lui P: **la zoom mare, orice curbă netedă arată ca o linie dreaptă**. Panta acelei „drepte de la zoom” este **derivata** în P. Linia roșie se numește **tangentă**: dreapta care „atinge” curba în P și are exact înclinarea curbei în acel punct.

### Cu numere (pantele calculate efectiv)

| Δt (cât de departe e al doilea punct) | Panta secantei = ΔQ / Δt |
|---|---|
| 4 s | 0,80 mA |
| 2 s | 1,16 mA |
| 1 s | 1,447 mA |
| 0,1 s | 1,794 mA |
| 0,01 s | 1,835 mA |
| 0,001 s | 1,839 mA |
| **→ tinde la** | **1,839 mA** = curentul exact la t = 2 s |

Numerele **se stabilizează** pe măsură ce Δt scade. Valoarea spre care se apropie este derivata.

### Limita

```text
I = lim (Δt → 0) ΔQ / Δt
```

Se citește **„limita lui delta Q supra delta t, când delta t tinde la zero”**.

- **lim** = limita, adică **valoarea de care rezultatul se apropie** când micșorezi Δt la nesfârșit.
- **Δt → 0** = „Δt devine tot mai mic, dar **nu ajunge niciodată exact la 0**”.
- **De ce nu chiar 0?** Atunci ai avea 0 / 0: pe un interval de durată zero nu trece nicio sarcină, iar împărțirea la zero n-are sens. Limita ocolește problema: nu te întreabă cât face 0/0, ci **spre ce valoare se îndreaptă** rezultatul când te apropii de 0.

::: tip 💡 Analogia QualiAdept: peretele

Te apropii de un perete cu pași din ce în ce mai mici, înjumătățiți de fiecare dată. Nu-l atingi niciodată, dar știi exact unde e.

:::

### Notația derivatei

```text
I = dQ / dt
```

Se citește **„I este egal cu de Q pe de t”**.

- **d** e un **Δ infinit de mic**. Nu e un număr care înmulțește Q: „dQ” e un singur simbol și înseamnă „schimbarea infinit de mică a lui Q”.
- **dQ/dt** înseamnă „derivata lui Q în raport cu timpul”, adică **cât de repede se schimbă Q chiar acum**.

::: info 🧠 Definiția finală

Derivata e **panta unei funcții într-un punct**, adică viteza ei de schimbare **instantanee**. Vitezometrul mașinii arată derivata distanței parcurse.

:::

### Derivata e și ea o funcție

![Fig. 4 — Sus: Q(t) cu panta desenată în trei momente. Jos: I(t), unde înălțimea fiecărui punct e panta de deasupra](/images/sessions/embedded-hil/m0/fig04_derivata_functie.png)
<span class="image-caption">**Fig. 4** — Sus: Q(t) cu panta desenată în trei momente. Jos: I(t), unde înălțimea fiecărui punct e panta de deasupra</span>

Calculezi panta lui Q **în fiecare moment** și o desenezi dedesubt. Obții graficul I(t):

- la t = 0,5 s, Q urcă abrupt, deci I e mare (3,89 mA)
- la t = 2 s, Q urcă moderat, deci I = 1,84 mA
- la t = 6 s, Q e aproape plat, deci I e aproape zero (0,25 mA): condensatorul e aproape plin

### Unde dai de derivată în laborator

| Formula | Ce spune | Unde o întâlnești |
|---|---|---|
| I = dQ/dt | curentul e viteza de schimbare a sarcinii | tot cursul |
| i = C · du/dt | un condensator „cere” curent doar când tensiunea pe el **se schimbă** | condensatoarele de decuplare de lângă ESP32 |
| u = L · di/dt | o bobină „protestează” cu tensiune când curentul **se schimbă brusc** | de ce un MOSFET care comandă un motor sau un releu are nevoie de diodă flyback |
| slew rate (du/dt) | cât de abrupte sunt fronturile unui semnal | analizorul logic și convertorul de nivel |

## Capitolul 6: Aria de sub grafic {#capitolul-6}

Acum întrebarea inversă: **știu curentul, câtă sarcină s-a adunat?**

**Cazul simplu, curent constant** (panoul a din Figura 5): LED-ul consumă 5 mA timp de 60 s.

```text
Q = I · t = 5 mA · 60 s = 300 mC
```

Pe grafic, I(t) e o linie orizontală la înălțimea 5. Zona de sub ea e un **dreptunghi** cu înălțimea 5 mA, lățimea 60 s și **aria** (suprafața) = înălțime × lățime = **300 mA·s = 300 mC**.

::: info 🧠 Perspectivă

**Aria de sub graficul curentului este sarcina adunată.** Și unitățile se potrivesc: mA × s = mC, pentru că amperul e coulomb pe secundă, iar secundele se simplifică.

:::

::: tip 💡 Analogia QualiAdept: apometrul

Debitul × timpul = litri. Apometrul **adună** tot ce a curs.

:::

## Capitolul 7: Integrala {#capitolul-7}

**Problema:** când curentul variază, zona de sub curbă nu mai e un dreptunghi.

**Soluția:** o tai în **felii verticale subțiri**. Fiecare felie e aproape un dreptunghi: îi calculezi aria (înălțime × lățime) și aduni toate feliile.

![Fig. 5 — Integrala ca sumă de felii: cu cât feliile sunt mai subțiri, cu atât suma se apropie de aria exactă](/images/sessions/embedded-hil/m0/fig05_integrala.png)
<span class="image-caption">**Fig. 5** — Integrala ca sumă de felii: cu cât feliile sunt mai subțiri, cu atât suma se apropie de aria exactă</span>

| Câte felii (Δt) | Suma ariilor |
|---|---|
| 4 felii (1,5 s) | 13,51 mC |
| 12 felii (0,5 s) | 10,74 mC |
| 60 felii (0,1 s) | 9,74 mC |
| 600 felii (0,01 s) | 9,53 mC |
| 6000 felii (0,001 s) | 9,505 mC |
| **infinit de subțiri** | **9,502 mC** = integrala exactă |

**De ce la început iese prea mult?** Am luat înălțimea fiecărei felii din marginea ei **stângă**. Curba coboară, deci fiecare dreptunghi „iese” puțin deasupra curbei (portocaliul care depășește roșul, în panoul b). Cu felii mai subțiri, surplusul se micșorează. Și aici avem **o limită**.

### Notația sumei: Σ

```text
Q ≈ Σ I(tₖ) · Δt
```

- **Σ** („sigma”, litera grecească S) = **sumă**: „adună toți termenii de felul ăsta”.
- **k** = **numărul feliei** (1, 2, 3, …), ca un contor de buclă `for k in range(n)`.
- **I(tₖ)** = înălțimea feliei k (curentul la momentul ei de început).
- **Δt** = lățimea feliei.
- **≈** pentru că încă e o aproximare.

În Python ar arăta așa:

```python
Q = sum(I(t_k) * dt for t_k in momente)
```

**Exact asta face un instrument digital**: eșantionează și adună.

### Notația integralei

```text
Q = ∫ de la 0 la T din I(t) dt
```

În manuale apare cu 0 scris jos și T scris sus, lângă semnul ∫. Se citește **„Q este integrala de la 0 la T din I de t, de t”**.

| Bucată | Ce înseamnă |
|---|---|
| ∫ | un **S alungit** (de la summa, ales de Leibniz): „adună felii infinit de subțiri” |
| 0 și T (limitele integralei) | de unde până unde aduni: de la momentul 0 până la momentul T |
| I(t) | înălțimea fiecărei felii |
| dt | lățimea fiecărei felii, infinit de mică |
| I(t) dt | aria unei felii (înălțime × lățime) |

::: info 🧠 Definiția finală

Integrala e **aria de sub graficul unei funcții**, între două limite. Fizic, e **totalul acumulat** dintr-o mărime care curge.

:::

::: tip 💡 Analogia QualiAdept: kilometrajul

Kilometrajul adună viteza din fiecare clipă, înmulțită cu durata clipei, și îți dă **distanța totală**. Kilometrajul face integrala vitezei.

:::

**Unde o întâlnești:** **mAh** pe o baterie (integrala curentului), energia consumată (integrala puterii), sarcina dintr-un condensator, „jouli pe test” în bugetul energetic al unui dispozitiv pe baterie.

## Capitolul 8: Derivata și integrala sunt operații inverse {#capitolul-8}

![Fig. 6 — Aria de sus (0–3 s) devine înălțimea de jos la t = 3 s; panta de jos devine înălțimea de sus](/images/sessions/embedded-hil/m0/fig06_derivata_vs_integrala.png)
<span class="image-caption">**Fig. 6** — Aria de sus (0–3 s) devine înălțimea de jos la t = 3 s; panta de jos devine înălțimea de sus</span>

- **Sus:** aria de sub I(t), de la 0 la 3 s, este 7,77 mC.
- **Jos:** Q(3) = **7,77 mC**, aceeași valoare.

```text
derivata:   I = dQ/dt     (din Q afli I: panta)
integrala:  Q = ∫ I dt    (din I afli Q: aria)
```

::: tip 💡 Analogia QualiAdept: vitezometrul și kilometrajul

Dacă ai doar kilometrajul, poți calcula viteza (cât de repede crește kilometrajul, adică derivata). Dacă ai doar vitezometrul, poți calcula kilometrajul (aduni viteza în timp, adică integrala). Sunt **două fețe ale aceleiași informații**, ca zip și unzip. Rezultatul se numește **teorema fundamentală a analizei matematice**.

:::

## Capitolul 9: Valoarea medie {#capitolul-9}

![Fig. 7 — Stânga: media ca „nisip nivelat”. Dreapta: PWM cu factor de umplere 50% pe un GPIO de 3,3 V](/images/sessions/embedded-hil/m0/fig07_medie_pwm.png)
<span class="image-caption">**Fig. 7** — Stânga: media ca „nisip nivelat”. Dreapta: PWM cu factor de umplere 50% pe un GPIO de 3,3 V</span>

**Valoarea medie** e **înălțimea dreptunghiului care are aceeași arie** ca zona de sub curbă, pe aceeași durată.

```text
I_mediu = (1/T) · ∫ de la 0 la T din I(t) dt  =  aria / durata
```

Se citește „I mediu este unu supra T, ori integrala de la 0 la T din I de t, de t”. Adică **aria împărțită la durată**.

::: tip 💡 Analogia QualiAdept: nisipul

Ai un morman de nisip cu forma curbei. Îl **nivelezi** cu grebla până devine plat. Înălțimea la care rămâne e media. Cantitatea de nisip (aria) nu s-a schimbat.

:::

**Stânga:** aria = 9,502 mC pe T = 6 s, deci I_mediu = 9,502 / 6 = **1,584 mA**.

**Dreapta, cu legătura directă la UT139C:** un GPIO face **PWM**: stă 50% din timp la 3,3 V și 50% din timp la 0 V, de sute sau mii de ori pe secundă.

```text
U_mediu = 3,3 V × 0,5 = 1,65 V
```

::: info 🧠 Perspectivă

Pus pe **DCV**, multimetrul tău va arăta **≈ 1,65 V**, deși pe pin **nu există niciodată** 1,65 V: există doar 0 și 3,3. Multimetrul afișează **media**. E prima „minciună cinstită” a instrumentului; o desfacem complet în Capitolul 2 al UT139C, împreună cu ACV și True RMS.

:::

## Capitolul 10: Forța și câmpul electric {#capitolul-10}

În [Sesiunea 2](/ro/sessions/embedded-hil/session-2) spunem că „împingerea” se propagă prin **câmpul electric**. Îl definim aici.

**Forța (F)** e ceea ce împinge sau trage un obiect, măsurată în **newtoni (N)**. Ca ordin de mărime, **1 N ≈ greutatea unui măr de 100 g** ținut în palmă.

**Câmpul electric (E)** e **forța pe care ar simți-o fiecare coulomb de sarcină într-un punct**:

```text
E = F / q          [N/C]
```

Se citește „E este F supra q”. Câmpul e o „hartă a împingerilor” în spațiu: în fiecare punct, cât de tare și în ce direcție ar fi împinsă o sarcină pusă acolo.

::: tip 💡 Analogia QualiAdept: panta terenului

Tensiunea e **altitudinea** terenului (vezi [Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Câmpul electric e **cât de abrupt e terenul**, adică **panta tensiunii** în spațiu:

```text
E = ΔU / Δd          [V/m]   (d = distanța)
```

O bilă pe un deal abrupt e împinsă tare. Un electron într-un câmp puternic, la fel. N/C și V/m sunt **aceeași unitate**, scrisă în două feluri.

:::

**Exemplu pe breadboard:** între două rânduri vecine (2,54 mm = 0,00254 m) pui 5 V:

```text
E = 5 / 0,00254 ≈ 1 970 V/m
```

Aerul începe să conducă (apare scânteia) pe la **~3 000 000 V/m**. De asta, ca să vezi scânteia ESD de la clanță, corpul tău trebuie să fie încărcat la **mii de volți**. Revenim la asta în [Sesiunea 6](/ro/sessions/embedded-hil/session-6) (ESD și siguranța la banc).

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ce este | Analogie | Notație | Unde |
|---|---|---|---|---|
| Funcție | regulă: intrare → o singură ieșire | automatul de cafea | Q(t), „Q de t” | [Capitolul 1](#capitolul-1) |
| Grafic | poza funcției | harta | puncte (t ; Q) | [Capitolul 2](#capitolul-2) |
| Pantă | urcare / pas | dealul | ΔQ / Δt | [Capitolul 3](#capitolul-3) |
| Limită | valoarea spre care te apropii | pașii spre perete | lim (Δt → 0) | [Capitolul 5](#capitolul-5) |
| **Derivată** | panta într-un punct, viteza de schimbare de acum | **vitezometrul** | dQ/dt | [Capitolul 5](#capitolul-5) |
| Sumă | adunarea termenilor | bucla for | Σ | [Capitolul 7](#capitolul-7) |
| **Integrală** | aria de sub curbă, totalul acumulat | **kilometrajul** | ∫ I dt | [Capitolul 7](#capitolul-7) |
| Medie | aria / durata | nisipul nivelat | (1/T)·∫ … dt | [Capitolul 9](#capitolul-9) |
| Câmp electric | forța pe sarcină, panta tensiunii | cât de abrupt e dealul | E = F/q = ΔU/Δd | [Capitolul 10](#capitolul-10) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Ce înseamnă Q(3)? Și de ce nu e „Q ori 3”? [→ răspuns](#raspuns-1)

2\. Pe graficul Q(t), linia devine perfect orizontală. Cât e curentul? [→ răspuns](#raspuns-2)

3\. De ce nu putem calcula derivata punând direct Δt = 0? [→ răspuns](#raspuns-3)

4\. Un senzor consumă 2 mA timp de 10 s, apoi 0 mA timp de 30 s. Ce sarcină a consumat și ce curent mediu are pe cele 40 s? [→ răspuns](#raspuns-4)

5\. PWM la 3,3 V, factor de umplere 25%. Ce arată multimetrul pe DCV? [→ răspuns](#raspuns-5)

6\. Ce operație îți dă kilometrajul din vitezometru? Și invers? [→ răspuns](#raspuns-6)

### 11.3 Ce urmează

În [Sesiunea 2: Ce se mișcă de fapt printr-un fir](/ro/sessions/embedded-hil/session-2) folosești direct ce ai învățat aici.

## Capitolul Bonus: Două erori care s-au adunat în timp 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Derivata și integrala par abstracte până când vezi ce fac într-un sistem real. O eroare minusculă, adunată (integrată) timp de 100 de ore, a costat vieți. Un semnal de o clipă, tratat ca stare permanentă, a pierdut o sondă pe Marte. Ambele sunt, în fond, întrebări de tester: ce se întâmplă după mult timp și ce se întâmplă cu un impuls scurt?
:::

### B.1 Rachetele Patriot de la Dhahran (25 februarie 1991)

În timpul Războiului din Golf, o baterie de rachete Patriot din Dhahran (Arabia Saudită) nu a interceptat o rachetă Scud. Racheta a lovit o cazarmă americană: **28 de soldați au murit** și în jur de 100 au fost răniți.

Sistemul număra timpul în **zecimi de secundă**. Numărul 0,1 nu are o reprezentare exactă în binar, iar registrul de 24 de biți îl trunchia: fiecare „tic” avea o eroare de circa **0,000000095 s**. Bateria funcționa fără repornire de aproximativ **100 de ore**, iar eroarea adunată ajunsese la circa **0,34 s**. O rachetă Scud parcurge peste o jumătate de kilometru în acest timp, așa că ținta a ieșit din fereastra în care o căuta radarul.

**Legătura cu sesiunea:** eroarea totală este o **integrală**: o eroare mică pe fiecare pas, adunată pe un număr uriaș de pași. Dacă eroarea pe pas e constantă, totalul crește **liniar cu timpul**, exact ca aria unui dreptunghi din Capitolul 6.

**Lecția pentru tester:** Un test care rulează 10 minute nu vede erorile care cresc cu timpul de funcționare. Pentru sistemele care stau pornite zile întregi, testul de anduranță (soak test) și **timpul de la pornire** sunt parametri de test, nu detalii.

*Surse:* [GAO, „Patriot Missile Defense: Software Problem Led to System Failure at Dhahran” (IMTEC-92-26, 1992)](https://www.gao.gov/assets/220/215614.pdf); [D. N. Arnold, „The Patriot Missile Failure”, University of Minnesota](https://www-users.cse.umn.edu/~arnold/disasters/patriot.html)

### B.2 Mars Polar Lander (3 decembrie 1999)

Sonda Mars Polar Lander a pierdut legătura cu Pământul în timpul coborârii și nu a mai fost găsită. Comisia de investigație a JPL a identificat drept **cauză probabilă** oprirea prematură a motoarelor de frânare.

Picioarele sondei aveau senzori care anunțau atingerea solului. La desfacerea picioarelor, încă sus în atmosferă, senzorii puteau da un **semnal fals de scurtă durată**. Software-ul reținea acel semnal. Când verificarea atingerii solului a fost activată, la circa **40 m** altitudine, software-ul a citit semnalul reținut, a „crezut” că sonda a aterizat și a oprit motoarele.

**Legătura cu sesiunea:** diferența dintre valoarea **instantanee** și o valoare **medie** sau confirmată în timp (Capitolul 4). Un impuls de o clipă a fost tratat ca stare permanentă.

**Lecția pentru tester:** Un oracol care citește o singură dată poate fi păcălit de un impuls. Testează explicit cu impulsuri false injectate (glitch-uri) și verifică dacă sistemul cere confirmarea stării în timp. Vei face exact asta la butonul cu vibrația contactelor, în Modulul 4.

*Surse:* [JPL Special Review Board, „Report on the Loss of the Mars Polar Lander and Deep Space 2 Missions” (JPL D-18709, 2000)](https://smd-cms.nasa.gov/wp-content/uploads/2023/07/3338_mpl_report_1.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Ce înseamnă Q(3)? Și de ce nu e „Q ori 3”?*

„Sarcina la momentul t = 3 s.” Parantezele arată de ce depinde mărimea; nu e o înmulțire.

### A.2 Întrebarea 2 {#raspuns-2}

*Pe graficul Q(t), linia devine perfect orizontală. Cât e curentul?*

Zero. Panta e zero, deci sarcina nu se mai schimbă și nu mai trece nimic prin fir.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce nu putem calcula derivata punând direct Δt = 0?*

Ar ieși 0/0, care nu are sens. Limita nu calculează valoarea în 0, ci valoarea spre care se îndreaptă rezultatul când Δt se apropie de 0.

### A.4 Întrebarea 4 {#raspuns-4}

*Un senzor consumă 2 mA timp de 10 s, apoi 0 mA timp de 30 s. Ce sarcină a consumat și ce curent mediu are pe cele 40 s?*

Aria = 2 mA × 10 s = **20 mC** (aria celui de-al doilea segment e 0). Media = 20 mC / 40 s = **0,5 mA**. Așa se calculează consumul mediu al unui ESP32 care „doarme” cea mai mare parte din timp.

### A.5 Întrebarea 5 {#raspuns-5}

*PWM la 3,3 V, factor de umplere 25%. Ce arată multimetrul pe DCV?*

3,3 × 0,25 = **0,825 V**, adică media.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce operație îți dă kilometrajul din vitezometru? Și invers?*

Din vitezometru la kilometraj: integrala (aduni). Din kilometraj la vitezometru: derivata (panta).

---

- ➡️ **Sesiunea următoare:** [Sesiunea 2: Ce se mișcă de fapt printr-un fir](/ro/sessions/embedded-hil/session-2)
