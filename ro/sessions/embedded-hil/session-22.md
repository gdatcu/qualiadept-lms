---
title: "Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor"
description: "explici de ce un cip consumă în rafale și de ce sursa îndepărtată nu poate servi rafala (V = L · di/dt); calculezi cât scade tensiunea pe un condensator de"
---

# Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-22.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-22-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 3 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce un cip consumă **în rafale** și de ce sursa îndepărtată nu poate servi rafala (V = L · di/dt);
- calculezi cât scade tensiunea pe un condensator de decuplare (**ΔV = I · Δt / C**);
- explici condensatorul real (**ESR**, **ESL**, rezonanța proprie) și unde îl pui;
- tratezi **masa** ca referință și explici deplasarea masei și masa în stea;
- explici **bucla de curent**: aria ei ca inductanță și ca antenă, drumul curentului de întoarcere;
- legi **timpul de urcare** de lățimea de bandă (BW ≈ 0,35 / t_r) și explici oscilațiile și amortizarea.
:::

În [Sesiunea 19](/ro/sessions/embedded-hil/session-19) ai calculat rezistența, capacitatea și inductanța unei legături „în repaus”. Aici vezi ce fac ele când circuitul chiar lucrează. Capitolul are patru idei, fiecare cu analogia ei: (1) un cip nu cere curent constant, ci în **rafale**, iar rafalele trebuie servite de un rezervor de lângă el, **condensatorul de decuplare**; (2) **masa** nu e un punct magic cu 0 V, ci un fir obișnuit, cu rezistență și inductanță; (3) curentul circulă mereu în **bucle**, iar mărimea buclei contează; (4) **viteza frontului**, nu frecvența semnalului, decide cât de mult contează toate acestea.

> **📋 Sursa datelor**
>
> **Confirmat (ghidul Espressif de proiectare hardware pentru ESP32-S3, lista de verificare a schemei):** alimentarea recomandată e de **3,3 V cu cel puțin 500 mA**; domeniul de funcționare al pinilor de alimentare e **3,0–3,6 V**; se recomandă **cel puțin 10 µF** la intrarea alimentării pe placă și **0,1 µF lângă pinii de alimentare** ai cipului; la transmisie, consumul crește brusc și poate prăbuși tensiunea, de aceea se recomandă încă un **10 µF** pe linia de alimentare analogică; linia de reset (CHIP_PU, la plăci „EN”) trebuie să fie **cât mai scurtă**, ca să evite repornirile din interferențe. Vârful de consum la transmisie (283–340 mA) e din fișa ESP32-S3 ([Sesiunea 9](/ro/sessions/embedded-hil/session-9)). **Placa ta de dezvoltare are deja regulatorul și condensatoarele recomandate** (de verificat pe schema plăcii, Modulul 4). **Ilustrativ:** inductanța și rezistența cablajului (din [Sesiunea 19](/ro/sessions/embedded-hil/session-19)), ESR și ESL ale condensatoarelor, capacitatea intrărilor (~10 pF), durata fronturilor (1–50 ns) și toate simulările din figuri. Simulările arată mecanisme și ordine de mărime, nu măsurări pe placa ta. **UT139C nu poate vedea evenimente de nanosecunde sau microsecunde**; testele de la banc rămân la curent continuu și estimări (secțiunea 12).

**🆕 Concepte noi:** consumul în rafale (curent mediu vs vârf) · tensiunea indusă L · di/dt pe alimentare · condensatorul de decuplare ca rezervor local · ΔV = I · Δt / C · leagănul LC format de fir și condensator · impedanța caracteristică √(L/C) · condensatorul real: ESR, ESL, rezonanța proprie · impedanța în funcție de frecvență · condensatorul mare + condensatorul mic (bulk + bypass) · condensatorul electrolitic și polaritatea · masa ca referință · deplasarea masei (I · R + L · di/dt) · masa în stea · bucla de curent și aria ei · drumul curentului de întoarcere la frecvență mare · firele răsucite · timpul de urcare t_r și banda BW ≈ 0,35 / t_r · oscilațiile (ringing) și amortizarea ζ · rezistorul serie de amortizare · lățimea de bandă a instrumentului

> 💡 Știai că? Această sesiune este **Capitolul 3.4** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Rafalele de curent și condensatorul de decuplare**

## Capitolul 1: Un cip nu consumă constant, ci în rafale {#capitolul-1}

Un procesor e făcut din milioane de tranzistori care comută la fiecare bătaie a ceasului. În fiecare bătaie, mii dintre ei își încarcă și descarcă simultan capacitățile minuscule. Curentul nu e o linie dreaptă, ci un șir de **vârfuri foarte scurte**. Peste acestea se adaugă evenimentele mari: când ESP32-S3 începe să transmită prin Wi-Fi, consumul sare de la zeci de miliamperi la **~300 mA**, în mai puțin de o microsecundă (ilustrativ pentru durată).

::: tip 💡 Analogia QualiAdept: pauza de la concert

O sală de concerte consumă puțină apă în medie. Dar în pauză, o mie de oameni merg la toaletă în același minut. Instalația nu trebuie dimensionată după **media** pe zi, ci după **vârful** din pauză. Un cip e la fel: media de consum spune puțin; vârfurile decid dacă alimentarea rezistă.

:::

## Capitolul 2: De ce sursa îndepărtată nu poate servi rafala {#capitolul-2}

Din [Sesiunea 19](/ro/sessions/embedded-hil/session-19): orice fir are inductanță, iar inductanța se opune schimbărilor bruște de curent:

```text
V = L · di/dt
```

Se citește „V egal L ori de i pe de t”: tensiunea pierdută pe fir e inductanța înmulțită cu viteza cu care se schimbă curentul. **Exemplu:** alimentezi placa prin două fire DuPont de 20 cm (dus și întors, ~400 nH, ilustrativ). Consumul sare cu 0,3 A în 100 ns:

```text
V = 400 · 10⁻⁹ H × 0,3 A / 100 · 10⁻⁹ s = 1,2 V
```

Timp de 100 ns, la placă lipsesc 1,2 V: în loc de 3,3 V ajung ~2,0 V, mult sub minimul de 3,0 V. Placa poate reporni (brown-out, [Sesiunea 19](/ro/sessions/embedded-hil/session-19)) exact când începe să transmită. Rezistența firului adaugă o cădere mai mică, dar permanentă: 0,23 Ω × 0,33 A ≈ 0,08 V ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)).

::: tip 💡 Analogia QualiAdept: supermarketul de la marginea orașului

Sursa de alimentare e un supermarket mare, dar departe. Are tot ce-ți trebuie, dar drumul până acolo durează. Dacă ai nevoie de lapte **acum**, pentru o rețetă care se arde, supermarketul nu te ajută, oricât de mare ar fi. Inductanța firului e drumul lung, iar di/dt mare e „acum”.

:::

## Capitolul 3: Condensatorul de decuplare: rezervorul de lângă consumator {#capitolul-3}

Soluția e un **condensator** pus chiar lângă pinii de alimentare ai cipului, între alimentare și masă. Între rafale, se încarcă încet de la sursă. În timpul unei rafale, dă el curentul, pe un drum de câțiva milimetri, cu inductanță neglijabilă. Sursa îndepărtată reface apoi rezerva, fără grabă.

::: tip 💡 Analogia QualiAdept: frigiderul din bucătărie

Frigiderul e un rezervor mic de lângă aragaz. Când rețeta cere lapte acum, îl iei din frigider într-o secundă. Mergi la supermarket o dată pe săptămână, ca să umpli frigiderul la loc. Condensatorul de decuplare e frigiderul, sursa e supermarketul, iar firele lungi sunt drumul.

:::

### 3.1 Cât de mare trebuie să fie: ΔV = I · Δt / C

Din [Sesiunea 6](/ro/sessions/embedded-hil/session-6): un condensator ține sarcina Q = C · U. Dacă dă un curent I timp de Δt, pierde sarcina I · Δt, iar tensiunea lui scade cu:

```text
ΔV = I · Δt / C
```

Se citește „delta V egal I ori delta t, supra C”. Cu cât condensatorul e mai mare, cu atât tensiunea scade mai puțin pentru aceeași rafală.

| Rafala | Din 100 nF | Din 10 µF |
|---|---|---|
| 20 mA timp de 10 ns (o bătaie de ceas, ilustrativ) | 20 · 10⁻³ × 10 · 10⁻⁹ / 100 · 10⁻⁹ = **2 mV** | 0,02 mV |
| 0,3 A timp de 1 µs (pornirea transmisiei) | 0,3 × 10⁻⁶ / 10⁻⁷ = **3 V**: s-ar goli | 0,3 × 10⁻⁶ / 10⁻⁵ = **0,03 V** |

Concluzia din tabel: **condensatorul de 100 nF** e potrivit pentru rafalele foarte scurte și mici (bătăile ceasului), dar nu are destulă rezervă pentru vârful de transmisie. Pentru acesta trebuie unul de ordinul **10 µF**. E exact recomandarea Espressif: 0,1 µF lângă pinii cipului și 10 µF pe linia de alimentare.

### 3.2 Leagănul ascuns: firul și condensatorul oscilează

![Fig. 1 — Simulare: tensiunea la capătul unui cablaj lung, când consumul sare cu 300 mA, fără condensator, doar cu 100 nF și cu 10 µF + 100 nF (ilustrativ)](/images/sessions/embedded-hil/m3/fig125_decuplare_sim.png)
<span class="image-caption">**Fig. 1** — Simulare: tensiunea la capătul unui cablaj lung, când consumul sare cu 300 mA, fără condensator, doar cu 100 nF și cu 10 µF + 100 nF (ilustrativ)</span>

Figura arată ceva surprinzător: cu doar 100 nF, groapa e mai mică decât fără condensator, dar tensiunea **oscilează** mult timp după rafală. Motivul: inductanța firului și condensatorul formează împreună un **circuit LC**, care are o frecvență proprie de oscilație, exact ca un leagăn.

::: tip 💡 Analogia QualiAdept: leagănul

Un leagăn are o frecvență proprie: împins o dată, se balansează singur, cu un ritm care depinde de lungimea lanțurilor. Inductanța e inerția leagănului (masa lui), condensatorul e „arcul” care îl trage înapoi. Rafala de curent e împingerea. Frecarea (rezistența firului) e cea care, încet, oprește balansul.

:::

Cât de adâncă e groapa depinde de o mărime numită **impedanța caracteristică** a leagănului:

```text
Z₀ = √(L / C)
```

Se citește „Z zero egal radical din L supra C”. Are unitatea ohmi și se comportă ca o rezistență internă a sursei, văzută de rafală: groapa e aproximativ ΔV ≈ ΔI · Z₀.

| Varianta | Z₀ = √(L / C) | Groapa ≈ ΔI · Z₀ (ΔI = 0,3 A) |
|---|---|---|
| 400 nH + 100 nF | √(400 / 100) = **2 Ω** | ≈ 0,6 V: placa cade spre 2,7 V |
| 400 nH + 10 µF | √(400 · 10⁻⁹ / 10 · 10⁻⁶) = **0,2 Ω** | ≈ 0,06 V: placa rămâne peste 3,2 V |

Un condensator mare face leagănul „greu de împins”: aceeași rafală îl mișcă de zece ori mai puțin. În plus, rezistența firului îl oprește mai repede (amortizarea, secțiunea 11).

## Capitolul 4: Condensatorul real: ESR, ESL și rezonanța proprie {#capitolul-4}

Un condensator adevărat nu e doar o capacitate. Are și o mică **rezistență în serie (ESR)**, din terminale și din materialul plăcilor, și o mică **inductanță în serie (ESL)**, din terminale și din geometria lui. Pentru un condensator ceramic de 100 nF cu terminale, înfipt în breadboard, ESL e de ordinul a **10 nH** (ilustrativ): aproape toată vine din lungimea terminalelor și a contactelor.

::: tip 💡 Analogia QualiAdept: ușa frigiderului

Frigiderul are o ușă. Dacă ușa e strâmtă, nu scoți multe lucruri deodată (ESR). Dacă ușa e grea și se deschide încet, nu ajungi la lapte instantaneu, oricât de plin ar fi frigiderul (ESL). Un frigider plin, dar cu ușa grea, nu ajută la o urgență de o secundă.

:::

![Fig. 2 — Impedanța (cât de greu dă curent) a cablajului lung, a unui condensator de 100 nF, a unuia de 10 µF și a celor două în paralel, în funcție de frecvență (ilustrativ)](/images/sessions/embedded-hil/m3/fig126_impedanta.png)
<span class="image-caption">**Fig. 2** — Impedanța (cât de greu dă curent) a cablajului lung, a unui condensator de 100 nF, a unuia de 10 µF și a celor două în paralel, în funcție de frecvență (ilustrativ)</span>

Figura se citește așa: pe orizontală, cât de rapidă e variația de curent (frecvența, [Sesiunea 5](/ro/sessions/embedded-hil/session-5)); pe verticală, **impedanța** |Z|, adică „rezistența” piesei la acea frecvență ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Cu cât curba e mai jos, cu atât piesa dă mai ușor curentul.

- **Cablajul lung** (portocaliu) urcă tot timpul: la variații rapide, sursa îndepărtată devine aproape inutilă.
- **Fiecare condensator** coboară întâi (se comportă ca un condensator, X_C = 1 / (2π · f · C), [Sesiunea 19](/ro/sessions/embedded-hil/session-19)), atinge un minim, apoi urcă (se comportă ca o bobină, X_L = 2π · f · ESL).

Minimul se numește **rezonanța proprie** și apare acolo unde partea capacitivă și cea inductivă se anulează:

```text
f_r = 1 / (2π · √(ESL · C))
```

**Exemple:** 100 nF cu 10 nH: f_r = 1 / (2π · √(10 · 10⁻⁹ × 100 · 10⁻⁹)) ≈ **5 MHz**; 10 µF cu 15 nH: ≈ **0,4 MHz**. Peste rezonanța proprie, un condensator **nu mai e condensator**: e o bobină mică. De aceea condensatorul mic e cel care servește variațiile foarte rapide, iar terminalele scurte contează: ESL vine aproape toată din ele.

::: tip 💡 Analogia QualiAdept: cămara și frigiderul mic

Într-o bucătărie bună ai o **cămară** mare (10 µF): multă rezervă, dar la câțiva pași. Și un **frigider mic** chiar sub blat (100 nF): rezervă puțină, dar la îndemână. Pentru o gustare rapidă iei din frigider; pentru o masă mare, din cămară. Supermarketul (sursa) le umple pe amândouă. Fiecare acoperă un alt interval de timp; împreună acoperă tot.

:::

::: info 🧠 E o ierarhie de memorii cache

Dacă vii din software: condensatorul de 100 nF e memoria cache L1 (mică, foarte aproape, foarte rapidă), cel de 10 µF e cache-ul L2 (mai mare, mai lent), iar sursa e memoria principală sau rețeaua. Fiecare nivel servește cererile pe care nivelul următor nu le poate servi la timp. Un singur nivel, oricât de mare, nu e și rapid, și aproape.

:::

::: details 🔬 Pentru curioși: vârful dintre cele două minime

Curba verde punctată (cele două în paralel) are un vârf între cele două minime, numit **antirezonanță**. În acel interval, condensatorul mare se comportă deja ca o bobină, iar cel mic e încă un condensator: formează între ele un alt leagăn LC. În practică, ESR-ul condensatoarelor amortizează vârful. Pe plăci profesionale se folosesc mai multe valori (de exemplu 100 nF, 1 µF, 10 µF) ca să umple golurile.

:::

## Capitolul 5: Unde pui condensatorul și ce fel {#capitolul-5}

| Regula | De ce |
|---|---|
| **100 nF ceramic** la fiecare modul de pe breadboard, între pinii lui VCC și GND, cu terminalele cât mai scurte | servește rafalele rapide; ESL mică doar dacă drumul e scurt |
| **10 µF** acolo unde intră alimentarea pe breadboard (dacă alimentezi module externe) | rezervă pentru rafalele mari și pentru firele lungi de la sursă |
| condensatorul **lângă consumator**, nu lângă sursă | un frigider pus lângă supermarket nu te ajută în bucătărie |
| placa ESP32 alimentată prin **USB**: nu adaugi nimic pentru ESP32 | placa are deja regulatorul și condensatoarele recomandate de Espressif |
| ESP32 alimentat **din exterior, prin pinul 3V3**, cu fire de pe breadboard: adaugi 10 µF + 100 nF chiar la pinii 3V3–GND ai plăcii | firele lungi spre sursă sunt exact cazul din figura de simulare |

::: danger ⚠️ Condensatorul electrolitic are polaritate

Condensatoarele de 10 µF sunt adesea **electrolitice** (cilindrice, cu o dungă pe corp). Au un terminal **minus**, marcat cu dunga și de obicei mai scurt. Montat invers, un electrolitic se încălzește, se poate umfla și se poate deschide brusc. Verifici polaritatea de **două ori** înainte de alimentare. Condensatoarele ceramice (mici, de obicei galbene sau maro) nu au polaritate.

:::

::: details 🔬 Pentru curioși: capacitatea ceramicelor „scade” sub tensiune

Condensatoarele ceramice de valoare mare (de ordinul µF) folosesc materiale (de exemplu X5R, X7R, Y5V) a căror capacitate scade când aplici tensiune continuă și când se schimbă temperatura. Un 10 µF marcat poate avea efectiv mai puțin la 3,3 V. Materialele X7R și X5R sunt mai stabile, Y5V mult mai puțin. E un motiv în plus să nu te bazezi pe valoarea exactă și să lași marjă (procente ilustrative, depind de fișa piesei).

:::

---

**📘 Partea B — Masa nu e un punct magic**

## Capitolul 6: Masa e referința față de care măsori {#capitolul-6}

Din [Sesiunea 2](/ro/sessions/embedded-hil/session-2): tensiunea e întotdeauna o **diferență** între două puncte. Când spui „pinul e la 3,3 V”, înțelegi „cu 3,3 V peste masă”. Masa (GND) e punctul **ales** ca zero. Toate circuitele care comunică între ele trebuie să aibă **aceeași** referință: ESP32, modulele, analizorul logic, laptopul.

::: tip 💡 Analogia QualiAdept: nivelul mării

Altitudinea unui munte se dă „față de nivelul mării”. Dacă doi topografi folosesc niveluri de referință diferite, unul la malul mării, altul la un lac de munte, vor da altitudini diferite pentru același vârf și vor avea amândoi „dreptate”. Două circuite fără masă comună sunt doi topografi cu zero-uri diferite: semnalul „1” al unuia poate fi „0” pentru celălalt.

:::

::: danger ⚠️ Masa se leagă prima și se dezleagă ultima

Când legi un modul sau analizorul logic la placă, legi **întâi masa**, apoi semnalele. La dezlegare, invers: întâi semnalele, la final masa. Altfel, pentru o clipă, un semnal caută drum spre masă prin pinul altui circuit (prin diodele lui de protecție) și îl poate deteriora.

:::

## Capitolul 7: Deplasarea masei: firul de masă e un fir ca oricare altul {#capitolul-7}

Firul de masă are și el rezistență și inductanță ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Când trece curent prin el, apare o tensiune pe lungimea lui. Capătul „îndepărtat” al masei nu mai e la 0 V față de masa plăcii:

```text
ΔV_masă = I · R_fir + L_fir · di/dt
```

| Situație | Calcul | Ce înseamnă |
|---|---|---|
| o sarcină de 100 mA întoarce curentul pe un fir de masă de 0,1 Ω | 100 · 10⁻³ × 0,1 = **10 mV** | pentru ADC (treapta ~0,76 mV, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)): **~13 trepte de eroare** |
| un modul trage 20 mA în 5 ns, pe un fir de masă de 200 nH | 200 · 10⁻⁹ × 20 · 10⁻³ / 5 · 10⁻⁹ = **0,8 V**, pentru câteva nanosecunde | un vârf de „masă” care poate fi citit ca un front fals pe un pin vecin |

Al doilea fenomen are și un nume: **ground bounce** (masa care „sare”). Durează puțin, dar e exact intervalul în care un circuit rapid citește semnale.

::: tip 💡 Analogia QualiAdept: canalizarea comună a blocului

Într-un bloc vechi, toate apartamentele de pe o scară se scurg în aceeași țeavă. Când vecinul de sus trage apa, nivelul din țeavă urcă și la tine. Firul de masă comun e țeava: curentul unei sarcini mari „ridică” masa tuturor celor care folosesc același fir.

:::

## Capitolul 8: Masa în stea {#capitolul-8}

![Fig. 3 — Stânga: sarcina și senzorul împart firul de masă, iar masa senzorului se deplasează. Dreapta: în stea, fiecare are firul lui spre același punct](/images/sessions/embedded-hil/m3/fig128_masa.png)
<span class="image-caption">**Fig. 3** — Stânga: sarcina și senzorul împart firul de masă, iar masa senzorului se deplasează. Dreapta: în stea, fiecare are firul lui spre același punct</span>

Regula: circuitele cu **curent mare** sau care comută repede (LED-uri multe, motoare prin MOSFET, module radio) și circuitele **sensibile** (divizoare pentru ADC, senzori analogici) au **fire de masă separate**, care se întâlnesc într-un singur punct, lângă pinul GND al plăcii: **punctul stea**. Curentul sarcinii nu mai trece prin firul de masă al senzorului, deci acolo căderea e practic zero.

::: tip 💡 Analogia QualiAdept: țevi separate până la canal

În blocurile noi, fiecare apartament are țeava lui până la canalul principal. Vecinul poate trage apa oricât, nivelul din țeava ta nu se schimbă. Punctul stea e canalul principal; firele separate sunt țevile fiecărui apartament.

:::

> **🔧 Pe breadboard**
>
> Șina de GND a breadboard-ului e ea însăși un fir comun, cu contacte ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Pentru montajele cu ADC: duci un fir de masă **direct** de la pinul GND al plăcii ESP32 la divizor, separat de firul de masă al LED-urilor sau al modulelor care consumă. Pentru montajele simple (un buton, un LED), șina comună e suficientă.

---

**📘 Partea C — Bucla de curent**

## Capitolul 9: Curentul circulă mereu în buclă {#capitolul-9}

Din [Sesiunea 3](/ro/sessions/embedded-hil/session-3) (Kirchhoff): curentul nu „se termină” la sarcină. Tot ce pleacă de la sursă prin firul de semnal sau de alimentare **se întoarce** la sursă, prin masă. Firul de masă nu e un „gol” unde curentul dispare, ci jumătatea de întoarcere a drumului.

::: tip 💡 Analogia QualiAdept: lanțul bicicletei

Lanțul bicicletei nu împinge doar pe partea de sus: fiecare za care pleacă de la pinionul din față se întoarce pe partea de jos. Dacă tai partea de jos, nici partea de sus nu mai merge. Semnalul și masa sunt cele două jumătăți ale aceluiași lanț.

:::

## Capitolul 10: Aria buclei: inductanță și antenă {#capitolul-10}

![Fig. 4 — Stânga: dus pe un drum, întors pe altul, bucla e mare. Dreapta: firul de masă alături de firul de semnal, bucla e mică](/images/sessions/embedded-hil/m3/fig127_bucla.png)
<span class="image-caption">**Fig. 4** — Stânga: dus pe un drum, întors pe altul, bucla e mare. Dreapta: firul de masă alături de firul de semnal, bucla e mică</span>

Curentul care parcurge bucla produce un câmp magnetic în interiorul ei. Cu cât **aria** buclei e mai mare, cu atât:

- **inductanța** e mai mare (aproximativ proporțională cu aria): mai mult L · di/dt, deci mai multe gropi și vârfuri;
- bucla **emite** mai mult câmp spre circuitele vecine, ca o antenă de emisie;
- bucla **captează** mai mult din câmpurile din jur (de la rețeaua de 50 Hz, de la Wi-Fi-ul plăcii, de la alte bucle): ca o antenă de recepție.

**Exemplu (ilustrativ):** dacă aduci firul de masă lângă firul de semnal și înjumătățești aria buclei, înjumătățești aproximativ inductanța, deci și vârful L · di/dt.

::: tip 💡 Analogia QualiAdept: plasa de fluturi

O plasă cu deschiderea mare prinde mulți fluturi; una cu deschiderea mică, aproape niciunul. O buclă mare de fire „prinde” zgomotul din jur și, la fel de bine, îl „aruncă” spre vecini. Când firul de semnal și cel de masă merg lipite, deschiderea plasei aproape dispare.

:::

## Capitolul 11: Drumul curentului de întoarcere {#capitolul-11}

Pe ce drum se întoarce curentul, dacă are de ales între mai multe fire de masă? Răspunsul depinde de viteză:

- **la curent continuu și la variații lente**, curentul se împarte după **rezistență** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)): ia mai ales drumul cu rezistența cea mai mică;
- **la variații rapide**, contează **inductanța**: curentul alege drumul cu bucla cea mai mică, adică pe cel **cel mai apropiat de firul de semnal**, chiar dacă are rezistență mai mare.

::: tip 💡 Analogia QualiAdept: dansul în pereche

La un vals lent, partenerii pot face pași depărtați unul de altul și tot rămân sincronizați. La un dans foarte rapid, partenerii trebuie să stea lipiți, altfel nu țin ritmul. Curentul de întoarcere e partenerul semnalului: la viteză mare, vrea să meargă imediat lângă el. Dacă nu-i oferi un drum alăturat, își face unul mai lung, cu buclă mare.

:::

::: details 🔬 Pentru curioși: firele răsucite

Pentru o legătură mai lungă (de exemplu 30–50 cm spre un senzor), răsucești firul de semnal cu firul de masă, ca o împletitură. Bucla se împarte în multe bucle mici, cu orientări alternante: câmpurile exterioare induc în ele tensiuni care se anulează, iar ce emit se anulează și el. Așa sunt făcute cablurile de rețea. Analogia: doi oameni care merg braț la braț pe vânt; o rafală îi împinge pe amândoi la fel, deci distanța dintre ei nu se schimbă.

:::

---

**📘 Partea D — Viteza frontului contează mai mult decât frecvența**

## Capitolul 12: Frontul și timpul de urcare {#capitolul-12}

Un semnal digital nu trece instantaneu de la 0 V la 3,3 V. Trecerea are o durată, numită **timpul de urcare t_r**, măsurată de obicei între 10 % și 90 % din salt. Pinii unui microcontroler modern au fronturi de ordinul **nanosecundelor** (ilustrativ), indiferent dacă semnalul se schimbă o dată pe secundă sau de un milion de ori.

::: tip 💡 Analogia QualiAdept: ușa trântită

O ușă închisă o dată pe oră, dar **trântită**, face un zgomot puternic de fiecare dată. O ușă închisă de o sută de ori pe oră, dar **încet**, abia se aude. Zgomotul nu vine din cât de des închizi ușa (frecvența), ci din cât de brusc o închizi (frontul).

:::

![Fig. 5 — Stânga: același semnal de 1 MHz, cu front lent și cu front rapid. Dreapta: spectrul lor; frontul rapid conține energie la frecvențe mult mai mari](/images/sessions/embedded-hil/m3/fig129_front.png)
<span class="image-caption">**Fig. 5** — Stânga: același semnal de 1 MHz, cu front lent și cu front rapid. Dreapta: spectrul lor; frontul rapid conține energie la frecvențe mult mai mari</span>

Din [Sesiunea 5](/ro/sessions/embedded-hil/session-5) (Fourier): un semnal dreptunghiular e o sumă de sinusuri. Cu cât frontul e mai abrupt, cu atât conține sinusuri de frecvență mai mare. Spectrul scade lent până la o frecvență numită informal „genunchi”, apoi mult mai repede. O regulă practică pentru banda pe care o ocupă un front:

```text
BW ≈ 0,35 / t_r
```

Se citește „banda e aproximativ 0,35 supra timpul de urcare”. **Exemple:** front de 50 ns: BW ≈ 0,35 / 50 · 10⁻⁹ ≈ **7 MHz**; front de 2 ns: ≈ **175 MHz**. Un buton citit o dată pe secundă, dar cu fronturi de 2 ns, are conținut de frecvență de sute de MHz. Pentru parazitii din [Sesiunea 19](/ro/sessions/embedded-hil/session-19), contează aceste sute de MHz, nu „o dată pe secundă”.

::: tip 💡 Analogia QualiAdept: bătaia din palme

O bătaie scurtă din palme e un sunet ascuțit: conține frecvențe înalte, auzi „pocnetul”. Un „hmmm” lung și moale conține doar frecvențe joase. Frontul rapid e bătaia din palme a electronicii.

:::

## Capitolul 13: Oscilațiile (ringing) și amortizarea {#capitolul-13}

![Fig. 6 — Un front de 1 ns trimis pe un fir de 20 cm spre o intrare de 10 pF, cu trei valori ale rezistenței totale în serie (ilustrativ)](/images/sessions/embedded-hil/m3/fig130_oscilatii.png)
<span class="image-caption">**Fig. 6** — Un front de 1 ns trimis pe un fir de 20 cm spre o intrare de 10 pF, cu trei valori ale rezistenței totale în serie (ilustrativ)</span>

Un fir lung (inductanță) care duce la o intrare (capacitate mică) e încă un **leagăn LC**, de data asta pe semnal, nu pe alimentare. Frontul rapid e împingerea. Frecvența proprie și impedanța caracteristică:

```text
f₀ = 1 / (2π · √(L · C))        Z₀ = √(L / C)
```

Pentru 200 nH și 10 pF: f₀ = 1 / (2π · √(200 · 10⁻⁹ × 10 · 10⁻¹²)) ≈ **112 MHz** și Z₀ = √(200 · 10⁻⁹ / 10 · 10⁻¹²) ≈ **141 Ω**. Cât de mult oscilează depinde de rezistența totală din buclă, R, comparată cu Z₀, prin **factorul de amortizare**:

```text
ζ = R / (2 · Z₀)
```

Se citește „zeta egal R supra de două ori Z zero”. **ζ ≪ 1:** oscilează mult (leagăn fără frecare). **ζ ≈ 0,5:** o depășire mică, apoi se liniștește. **ζ = 1:** amortizare critică, fără depășire.

| R în buclă | ζ = R / (2 · 141 Ω) | Ce vezi la capătul firului |
|---|---|---|
| 25 Ω (doar pinul) | ≈ 0,09 | vârf ~5,7 V, oscilații zeci de ns |
| 125 Ω (pin + 100 Ω în serie) | ≈ 0,44 | vârf ~4,0 V, se liniștește repede |
| 283 Ω | 1,0 | fără depășire, front puțin mai lent |

::: tip 💡 Analogia QualiAdept: arcul cu greutate și amortizorul

Un arc cu o greutate, tras brusc în jos, oscilează mult timp. Pune-l într-un borcan cu miere și se oprește aproape imediat, fără să depășească poziția de echilibru. Rezistorul în serie e mierea: transformă energia oscilației în căldură. Prea multă miere însă face mișcarea lentă, adică frontul se înmoaie.

:::

::: danger ⚠️ Depășirea nu e doar cosmetică

Un vârf de 5,7 V pe un pin de 3,3 V e peste limita lui. Pinii au **diode de protecție** spre alimentare, care încep să conducă pe la ~3,6 V (ilustrativ) și „taie” vârful. Repetat de milioane de ori pe secundă, acest curent încălzește și solicită pinul și poate cupla zgomot în alimentarea cipului. Coborârea sub 0 V e la fel de neplăcută.

:::

**Remediile, în ordinea în care le încerci:**

- **fire mai scurte:** L mai mic, f₀ mai mare, oscilații mai mici;
- **un rezistor serie de 33–100 Ω lângă pinul care trimite** (ilustrativ): crește ζ. Cu 10 pF la intrare, încetinește frontul cu doar τ = R · C ≈ 100 Ω × 10 pF = 1 ns, neglijabil pentru semnalele de pe breadboard;
- **putere de comandă mai mică** a pinului ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), setarea „drive strength”): pinul împinge mai încet, deci frontul e mai lent și banda mai mică. E ca și cum ai închide ușa ținând mâna pe ea.

::: details 🔬 Pentru curioși: când firul devine „linie de transmisie”

Semnalul nu ajunge instantaneu la capătul firului: circulă cu ~15–20 cm pe nanosecundă (ilustrativ, o parte din viteza luminii). Pe 20 cm durează ~1 ns, la fel cât frontul rapid. Când frontul e comparabil cu timpul de dus-întors, firul nu mai e un simplu L, ci o **linie de transmisie**: frontul ajunge la capăt, se **reflectă** și se întoarce, ca un val pe o frânghie scuturată, care lovește peretele și revine. Modelul LC din figură e o aproximare a acestui fenomen; rezistorul serie de la sursă e exact soluția clasică pentru reflexii.

:::

## Capitolul 14: Ce semnale „suportă” breadboard-ul {#capitolul-14}

Pentru montajele tale, fire scurte (10–20 cm) pe breadboard, un ghid practic (ilustrativ, ordine de mărime):

| Semnal | Viteză | Pe breadboard |
|---|---|---|
| buton, LED, releu prin MOSFET | om / Hz | fără probleme |
| UART (consola serială) | 115 200 bit/s | fără probleme |
| I²C | 100–400 kHz | bine, cu pull-up-uri corecte ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) și fire scurte |
| SPI | până la câțiva MHz | de obicei bine; peste ~10 MHz apar erori |
| SPI rapid, interfețe de afișaj | zeci de MHz | problematic: fire scurte, masă alăturată, rezistor serie |
| USB, antena Wi-Fi | 12 Mbit/s – 2,4 GHz | **niciodată prin breadboard**: cablul direct în placă, antena liberă |

::: info 🧠 Regula de aur rămâne frontul

Tabelul vorbește despre viteza datelor, dar fizica e despre fronturi. Un I²C de 100 kHz cu fronturi lente (pull-up) e blând. Un semnal de 1 kHz scos de un pin cu putere maximă are fronturi de nanosecunde și poate cupla în vecini la fel de mult ca un SPI rapid. Când un montaj „lent” se comportă ciudat, te uiți întâi la fronturi și la bucle.

:::

---

**📘 Partea E — Bancul și unghiul QA**

## Capitolul 15: Regulile de montaj, într-o singură imagine {#capitolul-15}

![Fig. 7 — Același montaj, făcut prost (stânga) și bine (dreapta): lungimea firelor, mărimea buclelor și poziția condensatorului](/images/sessions/embedded-hil/m3/fig131_breadboard_bun_prost.png)
<span class="image-caption">**Fig. 7** — Același montaj, făcut prost (stânga) și bine (dreapta): lungimea firelor, mărimea buclelor și poziția condensatorului</span>

| Regula | Ce previne | Secțiunea |
|---|---|---|
| fire cât mai scurte, culcate pe placă | inductanță, oscilații, bucle mari | 2, 10, 13 |
| 100 nF la fiecare modul, lipit de pinii lui | gropi de alimentare locale | 3–5 |
| 10 µF unde intră alimentarea pe breadboard | gropi la vârfurile mari | 3 |
| firul de masă lângă firul de semnal | bucle mari, antene | 10, 11 |
| masă separată pentru circuitele sensibile (stea) | deplasarea masei la ADC | 7, 8 |
| masa legată prima, dezlegată ultima | curenți prin diodele de protecție | 6 |
| firul de reset (EN) cât mai scurt, departe de semnale rapide | reporniri din interferențe (Espressif) | 10 |
| rezistor serie de 33–100 Ω pe semnalele rapide lungi | oscilații, depășiri | 13 |
| USB și antena nu trec prin breadboard | tot ce e de mai sus, la GHz | 14 |

> **🔧 Legătura cu bancul HIL (Modulul 8)**
>
> Pe bancul HIL vei comanda resetul plăcii ESP32 din exterior (pinul EN), ca un test să pornească placa dintr-o stare cunoscută. Espressif cere ca linia de reset să fie cât mai scurtă. Un fir lung de la un MOSFET la pinul EN, trecând pe lângă semnale rapide, e o antenă care poate reseta placa din senin. Rezultatul ar fi un test care pică „aleator”: exact tipul de defect din acest capitol.

## Capitolul 16: Pe banc: ce poți măsura fără osciloscop {#capitolul-16}

UT139C măsoară valori **medii**, câteva pe secundă. Nu poate vedea gropi de o microsecundă sau oscilații de nanosecunde. Ce poate vedea sunt **căderile de curent continuu** pe fire, adică partea I · R din formule. Testele de mai jos fac exact asta, plus un test care trebuie să eșueze.

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Montaj | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Căderea pe masă | din 3V3: rezistor 100 Ω (se încălzește, nu-l atinge; [Sesiunea 20](/ro/sessions/embedded-hil/session-20)) spre o coloană din breadboard; de acolo, **un singur** fir DuPont de 20 cm înapoi la GND-ul plăcii. UT139C pe mV între cele două capete ale firului de masă | ~33 mA × (0,04 + 0,07) Ω ≈ **3–5 mV** | căderea; rezistența firului dedusă: R = ΔV / I |
> | 2. Două fire de masă | același montaj, cu un al doilea fir de masă în paralel | căderea scade aproximativ la jumătate | noua cădere; raportul față de testul 1 |
> | 3. Masa partajată | un divizor 10 kΩ / 10 kΩ din 3V3, cu masa pe **același** fir ca rezistorul de 100 Ω; măsori ieșirea divizorului față de GND-ul plăcii, cu și fără rezistorul de 100 Ω montat. Apoi muți masa divizorului pe un fir separat (stea) | diferența dintre citiri ≈ căderea din testul 1; în stea, diferența dispare | cele patru citiri; diferențele |
> | 4. Condensatoarele (dacă le ai) | funcția de capacitate ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)), REL pe sondele în aer; 100 nF ceramic, 10 µF | în toleranța marcată (de exemplu ±10–20 %) | valorile; la electrolitic, unde e dunga de minus |
> | 5. Testul care trebuie să eșueze | UT139C pe DCV cu MIN/MAX pe pinii 3V3–GND ai plăcii, în timp ce placa pornește Wi-Fi-ul (după Modulul 4) sau în timp ce o reconectezi la USB | MIN arată cel mult câțiva mV sub valoarea normală: **groapa de microsecunde nu e văzută** | verdictul: neconcludent, cu motivul (banda aparatului) |

::: danger ⚠️ Capcană

La testul 1: pe domeniul de mV, sondele trebuie să atingă **capetele firului de masă**, nu șina breadboard-ului de lângă ele, altfel măsori și contactele. La testul 5: un MIN care nu arată nimic **nu dovedește** că alimentarea e curată; dovedește doar că aparatul e prea lent ca să vadă. Pentru gropile de microsecunde e nevoie de un osciloscop (nu e în inventar). Analizorul logic (Modulul 7) va vedea consecințele digitale (o repornire, un semnal care lipsește), dar nu tensiunea în sine.

:::

## Capitolul 17: Unghiul QA {#capitolul-17}

#### 🕵️ Ochiul de Tester

- **Defectele care apar doar sub sarcină.** Groapa de alimentare apare doar când placa transmite. În repaus, totul trece. E echivalentul unui sistem care merge la un utilizator și cade la o mie: testul de încărcare (load testing) e singurul care îl prinde. Pe banc, testul trebuie să includă și momentul de vârf (pornirea Wi-Fi-ului), nu doar starea de repaus.
- **Resursa partajată.** Firul de masă comun e o resursă partajată: o sarcină „zgomotoasă” afectează un senzor care nu are nicio legătură logică cu ea. În cloud se numește „noisy neighbor”, în cod „stare globală partajată”. Remediul e același: izolarea (masa în stea, resurse separate).
- **Banda instrumentului e rata de eșantionare a monitorizării.** Un aparat care face câteva citiri pe secundă nu vede o groapă de o microsecundă, la fel cum o metrică agregată la un minut nu vede un vârf de latență de o secundă. Media și chiar MIN/MAX pot arăta „verde” peste un defect real. Te întrebi mereu: ce eveniment cel mai scurt poate vedea instrumentul meu?
- **Controlul negativ.** Testul 5 e un test despre care știi dinainte că nu poate detecta defectul. Rolul lui e să documenteze limita instrumentului, ca să nu fie folosit ulterior drept „dovadă” că alimentarea e bună. În QA, un rezultat „trecut” al unui test care nu poate pica nu are valoare.
- **Defectele intermitente au adesea cauze fizice.** Repornirile „aleatoare”, citirile ADC care sar, butonul care declanșează singur sunt simptomele tipice ale buclelor mari, ale masei partajate și ale lipsei decuplării. Înainte să cauți bugul în firmware, verifici montajul după tabelul din secțiunea 15.
- **Un cache lângă consumator.** Condensatorul de decuplare e un cache local: servește cererile rapide și lasă sursa lentă să refacă stocul. Ierarhia 100 nF + 10 µF + sursă e ierarhia L1 + L2 + memorie principală, cu același compromis între mărime, viteză și distanță.

## Capitolul 18: Recapitulare și verificare 🎯 {#capitolul-18}

### 18.1 Recapitulare

| Concept | Analogia | Formula / Regula | Unde |
|---|---|---|---|
| Consumul în rafale | pauza de la concert | vârful decide, nu media; ~300 mA la transmisie | [Capitolul 1](#capitolul-1) |
| Tensiunea pe fir | supermarketul îndepărtat | V = L · di/dt | [Capitolul 7](#capitolul-7) |
| Decuplarea | frigiderul din bucătărie | ΔV = I · Δt / C | [Capitolul 1](#capitolul-1) |
| Leagănul LC | leagănul împins | Z₀ = √(L / C); groapa ≈ ΔI · Z₀ | [Capitolul 3](#capitolul-3) |
| ESR, ESL | ușa frigiderului | f_r = 1 / (2π · √(ESL · C)); peste f_r e bobină | [Capitolul 4](#capitolul-4) |
| Bulk + bypass | cămara și frigiderul mic; cache L1/L2 | 10 µF + 100 nF (recomandarea Espressif) | [Capitolul 1](#capitolul-1) |
| Electroliticul | — | are polaritate: dunga = minus | [Capitolul 1](#capitolul-1) |
| Masa ca referință | nivelul mării | masa comună; se leagă prima | [Capitolul 6](#capitolul-6) |
| Deplasarea masei | canalizarea comună | ΔV = I · R + L · di/dt | [Capitolul 7](#capitolul-7) |
| Masa în stea | țevi separate până la canal | fir propriu pentru circuitele sensibile | [Capitolul 8](#capitolul-8) |
| Bucla de curent | lanțul bicicletei | tot ce pleacă se întoarce | [Capitolul 9](#capitolul-9) |
| Aria buclei | plasa de fluturi | L ∝ aria; antenă de emisie și recepție | [Capitolul 10](#capitolul-10) |
| Drumul de întoarcere | dansul în pereche | la viteză mare, lângă semnal | [Capitolul 11](#capitolul-11) |
| Frontul | ușa trântită; bătaia din palme | BW ≈ 0,35 / t_r | [Capitolul 12](#capitolul-12) |
| Oscilațiile | arcul în miere | f₀ = 1 / (2π · √(LC)); ζ = R / (2 · Z₀) | [Capitolul 13](#capitolul-13) |
| Remediile | ușa închisă cu mâna pe ea | fire scurte; 33–100 Ω serie; drive strength mai mic | [Capitolul 13](#capitolul-13) |
| Banda instrumentului | metrica agregată la un minut | UT139C nu vede µs și ns | [Capitolul 12](#capitolul-12) |

### 18.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Un cablaj de alimentare are 300 nH. Consumul crește cu 0,2 A în 50 ns. Ce tensiune se pierde pe cablaj în acest timp? [→ răspuns](#raspuns-1)

2\. Un modul cere 0,1 A timp de 2 µs. Cu cât scade tensiunea dacă rafala vine dintr-un condensator de 10 µF? Dar dintr-unul de 100 nF? [→ răspuns](#raspuns-2)

3\. De ce condensatorul de decuplare se pune lângă consumator și nu lângă sursă? [→ răspuns](#raspuns-3)

4\. Calculează impedanța caracteristică pentru un cablaj de 400 nH cu un condensator de 1 µF și groapa aproximativă la un salt de 0,3 A. [→ răspuns](#raspuns-4)

5\. Care e rezonanța proprie a unui condensator de 1 µF cu ESL de 5 nH? Cum se comportă la 20 MHz? [→ răspuns](#raspuns-5)

6\. De ce se folosesc împreună un condensator de 10 µF și unul de 100 nF, în loc de unul singur mare? [→ răspuns](#raspuns-6)

7\. Un modul de 150 mA întoarce curentul pe un fir de masă de 0,15 Ω, comun cu un divizor pentru ADC. Ce eroare apare la ADC, în trepte de ~0,76 mV? [→ răspuns](#raspuns-7)

8\. Un fir de masă de 100 nH duce o variație de 50 mA în 5 ns. Cât „sare” masa? [→ răspuns](#raspuns-8)

9\. De ce firul de masă al unui semnal rapid trebuie dus chiar lângă firul de semnal? [→ răspuns](#raspuns-9)

10\. Un semnal de 1 kHz are fronturi de 3 ns. Ce bandă ocupă fronturile și contează parazitii breadboard-ului? [→ răspuns](#raspuns-10)

11\. Un fir de 100 nH duce spre o intrare de 5 pF. Calculează f₀ și Z₀. [→ răspuns](#raspuns-11)

12\. Pentru Z₀ = 141 Ω și R = 50 Ω în buclă, cât e ζ? Ce vezi la capătul firului? [→ răspuns](#raspuns-12)

13\. De ce un rezistor serie de 100 Ω, la o intrare de 10 pF, nu „strică” un semnal I²C sau UART? [→ răspuns](#raspuns-13)

14\. De ce MIN/MAX pe UT139C nu dovedește că alimentarea plăcii e curată la pornirea Wi-Fi-ului? [→ răspuns](#raspuns-14)

15\. Ce se întâmplă dacă montezi invers un condensator electrolitic de 10 µF? [→ răspuns](#raspuns-15)

### 18.3 Ce urmează

În [Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat](/ro/sessions/embedded-hil/session-23) folosești direct ce ai învățat aici.

## Capitolul Bonus: Energia care intră pe unde nu te aștepți 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Parazitii nu apar în schemă: capacitatea dintre fire, inductanța unei bucle, tensiunea indusă pe un fir de un fir vecin. Pe breadboard îi vezi ca zgomot sau resetări. Cele două incidente de mai jos arată aceeași fizică la scară mare: un fulger care a intrat prin structura unei rachete și o tensiune care a ajuns într-un rezervor de combustibil printr-un cablaj de măsură.
:::

### B.1 Apollo 12, lovit de fulger la lansare (14 noiembrie 1969)

Apollo 12 a decolat de la Kennedy Space Center pe vreme înnorată. La **36,5 secunde** și din nou la **52 de secunde** după lansare, o descărcare electrică majoră provocată de fulger a trecut prin vehicul.

Analiza NASA descrie efectele: întreruperi momentane ale comunicațiilor, perturbații pe măsurători, multe alarme aprinse în cabină, **deconectarea celor trei pile de combustie** de la barele de alimentare, pierderea referinței de orientare a platformei inerțiale și perturbații ale ceasurilor. Efectele permanente s-au limitat la pierderea a nouă senzori neesențiali, iar misiunea a continuat. Toate efectele au fost asociate cu **circuitele semiconductoare**, cele mai sensibile la o descărcare.

Analiza a arătat că vehiculul și jetul de gaze au putut **declanșa** fulgerul într-un câmp electric care altfel nu ar fi produs fulger natural. După Apollo 12 au fost introduse restricții de lansare legate de câmpurile electrice din atmosferă.

**Legătura cu sesiunea:** un tranzitoriu pe alimentare (Capitolele 1–3) și bucla prin care intră energia (Capitolele 9–10). Decuplarea locală și o masă bine făcută țin circuitul în viață pe durata perturbației.

**Lecția pentru tester:** Testează și ce se întâmplă în timpul și imediat după o perturbație pe alimentare: ce se resetează, ce își pierde starea, ce revine singur. Un sistem robust nu e cel care nu vede perturbația, ci cel care își revine din ea.

*Surse:* [NASA, „Analysis of Apollo 12 Lightning Incident” (MSC-01540, 1970)](https://sma.nasa.gov/SignificantIncidents/assets/analysis-of-apollo-12-lightning-incident.pdf)

### B.2 TWA, zborul 800 (17 iulie 1996)

Un Boeing 747 al TWA, care decolase de la New York spre Paris, s-a dezintegrat în zbor deasupra Atlanticului, lângă Long Island. Toți cei **230 de oameni** de la bord au murit.

NTSB a stabilit drept cauză probabilă **explozia rezervorului central de combustibil**, prin aprinderea amestecului inflamabil de vapori și aer. Sursa energiei de aprindere nu a putut fi determinată cu certitudine, dar dintre sursele evaluate, **cea mai probabilă** a fost un **scurtcircuit în afara rezervorului**, care a permis unei **tensiuni excesive** să intre în rezervor prin **cablajul sistemului de măsurare a cantității de combustibil**.

**Legătura cu sesiunea:** un fir de semnal care stă lângă un fir de putere poate primi energie de la el (Capitolul 6 al Sesiunii 19 și buclele din Capitolele 9–11). Pe breadboard, la volți și miliamperi, efectul e doar zgomot; principiul e același.

**Lecția pentru tester:** Un cablaj de măsură „care nu transportă putere” trebuie testat și pentru ce poate primi din vecini. Separă fizic firele de putere de cele de semnal și testează ce apare pe linia de semnal când comuți sarcina din apropiere.

*Surse:* [NTSB, „In-flight Breakup Over the Atlantic Ocean, Trans World Airlines Flight 800”, rezumatul investigației DCA96MA070 (raport NTSB/AAR-00/03, 2000)](https://www.ntsb.gov/investigations/Pages/DCA96MA070.aspx)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Un cablaj de alimentare are 300 nH. Consumul crește cu 0,2 A în 50 ns. Ce tensiune se pierde pe cablaj în acest timp?*

V = L · di/dt = 300 · 10⁻⁹ × 0,2 / 50 · 10⁻⁹ = **1,2 V**.

### A.2 Întrebarea 2 {#raspuns-2}

*Un modul cere 0,1 A timp de 2 µs. Cu cât scade tensiunea dacă rafala vine dintr-un condensator de 10 µF? Dar dintr-unul de 100 nF?*

ΔV = I · Δt / C: din 10 µF, 0,1 × 2 · 10⁻⁶ / 10⁻⁵ = **0,02 V**; din 100 nF, **2 V** (s-ar goli practic).

### A.3 Întrebarea 3 {#raspuns-3}

*De ce condensatorul de decuplare se pune lângă consumator și nu lângă sursă?*

Rolul lui e să dea curentul rafalei pe un drum foarte scurt, cu inductanță mică. Pus lângă sursă, curentul ar trebui să parcurgă tot firul lung, exact problema pe care o rezolvă. E frigiderul pus lângă supermarket.

### A.4 Întrebarea 4 {#raspuns-4}

*Calculează impedanța caracteristică pentru un cablaj de 400 nH cu un condensator de 1 µF și groapa aproximativă la un salt de 0,3 A.*

Z₀ = √(400 · 10⁻⁹ / 10⁻⁶) ≈ **0,63 Ω**; groapa ≈ 0,3 × 0,63 ≈ **0,19 V**.

### A.5 Întrebarea 5 {#raspuns-5}

*Care e rezonanța proprie a unui condensator de 1 µF cu ESL de 5 nH? Cum se comportă la 20 MHz?*

f_r = 1 / (2π · √(5 · 10⁻⁹ × 10⁻⁶)) ≈ **2,25 MHz**. La 20 MHz e peste rezonanță, deci se comportă ca o bobină.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce se folosesc împreună un condensator de 10 µF și unul de 100 nF, în loc de unul singur mare?*

Cel mare are rezervă pentru rafalele lungi, dar ESL-ul lui îl face lent la variațiile foarte rapide. Cel mic are rezervă puțină, dar e rapid. Fiecare acoperă alt interval de frecvență, ca o cămară și un frigider mic.

### A.7 Întrebarea 7 {#raspuns-7}

*Un modul de 150 mA întoarce curentul pe un fir de masă de 0,15 Ω, comun cu un divizor pentru ADC. Ce eroare apare la ADC, în trepte de ~0,76 mV?*

ΔV = 0,15 × 0,15 = 22,5 mV, adică aproximativ **30 de trepte**.

### A.8 Întrebarea 8 {#raspuns-8}

*Un fir de masă de 100 nH duce o variație de 50 mA în 5 ns. Cât „sare” masa?*

V = 100 · 10⁻⁹ × 0,05 / 5 · 10⁻⁹ = **1 V**, pentru câteva nanosecunde (ground bounce).

### A.9 Întrebarea 9 {#raspuns-9}

*De ce firul de masă al unui semnal rapid trebuie dus chiar lângă firul de semnal?*

La viteză mare, curentul de întoarcere caută drumul cu bucla cea mai mică. Un fir de masă alăturat face bucla mică: inductanță mică, emisie și recepție mică de zgomot.

### A.10 Întrebarea 10 {#raspuns-10}

*Un semnal de 1 kHz are fronturi de 3 ns. Ce bandă ocupă fronturile și contează parazitii breadboard-ului?*

BW ≈ 0,35 / 3 · 10⁻⁹ ≈ **117 MHz**. Da, contează: parazitii depind de front, nu de frecvența de repetiție.

### A.11 Întrebarea 11 {#raspuns-11}

*Un fir de 100 nH duce spre o intrare de 5 pF. Calculează f₀ și Z₀.*

f₀ = 1 / (2π · √(100 · 10⁻⁹ × 5 · 10⁻¹²)) ≈ **225 MHz**; Z₀ = √(100 · 10⁻⁹ / 5 · 10⁻¹²) ≈ **141 Ω**.

### A.12 Întrebarea 12 {#raspuns-12}

*Pentru Z₀ = 141 Ω și R = 50 Ω în buclă, cât e ζ? Ce vezi la capătul firului?*

ζ = 50 / (2 × 141) ≈ **0,18**: oscilații clare și o depășire mare după front.

### A.13 Întrebarea 13 {#raspuns-13}

*De ce un rezistor serie de 100 Ω, la o intrare de 10 pF, nu „strică” un semnal I²C sau UART?*

Încetinește frontul cu τ = R · C ≈ 1 ns, mult sub durata unui bit la aceste viteze (microsecunde). În schimb, amortizează oscilațiile.

### A.14 Întrebarea 14 {#raspuns-14}

*De ce MIN/MAX pe UT139C nu dovedește că alimentarea plăcii e curată la pornirea Wi-Fi-ului?*

Aparatul face câteva citiri pe secundă și mediază. O groapă de o microsecundă cade între citiri sau e mediată. Rezultatul e neconcludent: limita e banda instrumentului, nu circuitul.

### A.15 Întrebarea 15 {#raspuns-15}

*Ce se întâmplă dacă montezi invers un condensator electrolitic de 10 µF?*

Conduce curent invers, se încălzește, se poate umfla și se poate deschide brusc. Dunga de pe corp marchează terminalul minus; verifici polaritatea înainte de alimentare.

---

- ⬅️ [Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC](/ro/sessions/embedded-hil/session-21)
- ➡️ **Sesiunea următoare:** [Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat](/ro/sessions/embedded-hil/session-23)
