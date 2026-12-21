---
title: "Capitolul 0.5: ESD și siguranța la banc"
description: "Aici închidem promisiunea din 0.0: cum se încarcă corpul la mii de volți și de ce o descărcare pe care nici n-o simți poate strica un ESP32. Pe drum…"
---

# **Capitolul 0.5: ESD și siguranța la banc**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 0 complet (Word, 3 MB)</a>
</div>

*Laboratorul Embedded & HIL · Modulul 0: Fundamente · ediție beta, în validare pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta))*

Aici închidem promisiunea din 0.0: cum se încarcă corpul la mii de volți și de ce o descărcare pe care **nici n-o simți** poate strica un ESP32. Pe drum definim capacitatea și energia unui condensator (cu integrala din 0.0) și constanta de timp RC. Ultima parte e despre siguranța ta, nu a plăcii: letcon, plumb, fum de flux, scurtcircuite.

**🆕 Concepte noi:** sarcină electrostatică · efectul triboelectric · conductor, disipativ, izolator · capacitate (farad) · energia unui condensator · modelul corpului uman (HBM) · constanta de timp τ = RC · putere instantanee · inducție electrostatică · CDM · străpungerea oxidului · daune latente · echipotențialitate · brățara antistatică și rezistorul de 1 MΩ · pungi disipative și ecranate · ESD vs EOS · pragurile curentului prin corp

## 1. De unde vine sarcina: efectul triboelectric

În 0.1 am stabilit că electronii nu se creează și nu se distrug. Electricitatea statică nu „produce” sarcină: **o mută** de pe un material pe altul.

Când două materiale se ating și apoi se despart, unele **cedează** electroni mai ușor decât altele. Cel care pierde electroni rămâne **pozitiv**, cel care îi primește devine **negativ**. Fenomenul se numește **efect triboelectric** (din grecescul tribos, „frecare”). Frecarea doar mărește suprafața de contact; contează contactul și separarea.

![Figura 27 — Seria triboelectrică: cu cât două materiale sunt mai departe pe bandă, cu atât se încarcă mai puternic la contact](/images/sessions/embedded-hil/m0/fig27_triboelectric.png)

*Figura 27 — Seria triboelectrică: cu cât două materiale sunt mai departe pe bandă, cu atât se încarcă mai puternic la contact*

**Cum citești seria:** cu cât două materiale sunt **mai departe** unul de altul pe bandă, cu atât se încarcă mai puternic la contact. Exemplu: tălpi de cauciuc pe o mochetă de nailon sau lână.

::: tip 💡 Analogia: schimbul de autocolante

Doi copii își ating albumele, iar unul „lipește” autocolante mai ușor decât celălalt. La final, totalul de autocolante e același (conservarea), dar unul are în plus și celălalt în minus.

:::

### De ce rămâne sarcina pe tine: izolatorii

Pe un **conductor** (metal) sarcina se împrăștie și pleacă imediat pe orice drum spre pământ. Pe un **izolator** (plastic, cauciuc, aer uscat) **rămâne pe loc**, pentru că nu are pe unde să curgă. Tu ești un conductor destul de bun, dar stai pe tălpi izolatoare, așa că sarcina se adună pe tine până atingi ceva metalic.

## 2. Cât de tare te încarci: umiditatea contează enorm

![Figura 28 — Tensiunea la care se încarcă corpul, pentru aceeași activitate, la umiditate mică și mare (valori orientative)](/images/sessions/embedded-hil/m0/fig28_umiditate.png)

*Figura 28 — Tensiunea la care se încarcă corpul, pentru aceeași activitate, la umiditate mică și mare (valori orientative)*

Axa e **logaritmică** (din 0.3): fiecare linie înseamnă ×10.

**De ce umiditatea scade tensiunea:** apa din aer formează un strat microscopic pe suprafețe, care e ușor conductor. Sarcina se scurge pe el în loc să se adune. **Iarna, în casele încălzite, umiditatea relativă scade adesea sub 30%**, exact în perioada în care lucrezi la banc.

**Praguri orientative:** simți descărcarea pe la **~3 kV**, o auzi pe la **~5 kV**, vezi scânteia pe la **~8 kV**.

::: info 🧠 Ideea centrală a capitolului

**Un cip se poate strica sub pragul la care simți ceva.** Dacă ai simțit „curentul” atingând placa, descărcarea a fost de cel puțin ~3 kV. Dar și cele de 500 V, pe care nu le simți deloc, contează pentru componentele sensibile.

:::

### Distanța scânteii (promisiunea din 0.0)

Aerul se străpunge pe la **E ≈ 3 × 10⁶ V/m**. Din E = U / d:

```text
d = U / E = 3 000 V / (3 × 10⁶ V/m) = 10⁻³ m = 1 mm
```

La 3 kV, scânteia sare de la aproximativ **1 mm** de obiect, chiar înainte să-l atingi. E un ordin de mărime: pentru distanțe foarte mici, fizica străpungerii e mai complicată.

## 3. Capacitatea: câtă sarcină „ține” un obiect la o anumită tensiune

Corpul tău stochează sarcină ca un **condensator**: un obiect care acumulează sarcină și, odată cu ea, tensiune față de mediu. Condensatorul îl detaliem mai târziu; acum ne trebuie o singură mărime:

```text
C = Q / U        [F = C/V]   (farad = coulomb pe volt)
```

**Se citește:** „C egal Q supra U”. **În cuvinte:** capacitatea arată **câtă sarcină trebuie să pui pe un obiect ca tensiunea lui să crească cu 1 V**.

::: tip 💡 Analogia: lățimea găleții

Tensiunea e **înălțimea** apei, iar sarcina e **cantitatea**. O găleată lată (capacitate mare) are nevoie de multă apă ca nivelul să urce cu un centimetru. Una îngustă (capacitate mică) se umple repede la un nivel înalt.

:::

**Corpul uman are cam 100–200 pF.** E o capacitate **mică**, așa că o cantitate infimă de sarcină îl duce la tensiuni uriașe. Calcul la 3 kV, cu C = 100 pF (rearanjat: Q = C · U):

```text
Q = 100 × 10⁻¹² F × 3 000 V = 3 × 10⁻⁷ C = 0,3 µC
```

În electroni: 0,3 × 10⁻⁶ × 6,24 × 10¹⁸ ≈ **1,9 × 10¹²**. Sună mult, dar e o fracțiune infimă din electronii din corpul tău. **Verificarea unităților:** F × V = (C/V) × V = C.

## 4. Energia stocată: aria unui triunghi (integrala din 0.0)

![Figura 29 — Stânga: energia ca arie sub dreapta u(Q). Dreapta: energia crește cu pătratul tensiunii](/images/sessions/embedded-hil/m0/fig30_energie.png)

*Figura 29 — Stânga: energia ca arie sub dreapta u(Q). Dreapta: energia crește cu pătratul tensiunii*

**Întrebarea:** câtă energie ai „pompat” în corp când l-ai încărcat la U? Din 0.1, energia = tensiunea × sarcina (W = U · Q). Problema e că **tensiunea nu e constantă**: la început e 0, apoi crește pe măsură ce adaugi sarcină (u = Q/C).

**Soluția vine direct din 0.0:**

- Aduci câte o **felie** de sarcină dQ. Energia pentru felia aceea e **dW = u · dQ**, la tensiunea din acel moment.
- Aduni toate feliile: o **integrală**, adică **aria de sub graficul u(Q)**.
- Graficul e o dreaptă care pleacă din zero, deci aria e un **triunghi**: ½ · bază · înălțime.

```text
W = ½ · Q · U = ½ · C · U²        (pentru că Q = C · U)
```

**Se citește:** „W egal o doime ori C ori U pătrat”. **Exemplul din figură:** W = ½ × 100 pF × (3 000 V)² = ½ × 10⁻¹⁰ × 9 × 10⁶ = **0,45 mJ**.

**De ce ½?** Dacă tensiunea ar fi fost de la început 3 kV, ai fi avut un dreptunghi, cu aria Q · U. Pentru că a crescut liniar de la zero, aria e jumătate din dreptunghi. E același raționament ca la valoarea medie din 0.0: tensiunea **medie** din timpul încărcării e U/2.

::: info 🧠 De ce strică, dacă energia e atât de mică?

0,45 mJ e de vreo **20 de milioane de ori mai puțin** decât energia dintr-o baterie AA (≈ 9 kJ). Contează însă:

- **cât de repede** se eliberează energia: în mai puțin de o microsecundă (secțiunea 5);
- **pe ce suprafață:** câțiva micrometri pătrați de siliciu.

E diferența dintre un glonț și o minge de tenis care au aceeași energie.

:::

## 5. Descărcarea: modelul corpului uman (HBM) și constanta de timp

![Figura 30 — Human Body Model: condensator de 100 pF descărcat prin 1,5 kΩ, și curentul rezultat la 2 kV](/images/sessions/embedded-hil/m0/fig29_hbm.png)

*Figura 30 — Human Body Model: condensator de 100 pF descărcat prin 1,5 kΩ, și curentul rezultat la 2 kV*

Ca să testeze componentele **la fel peste tot**, industria a standardizat corpul uman ca un circuit simplu, **Human Body Model** (HBM):

- un condensator de **100 pF** (corpul tău), încărcat la tensiunea de test;
- descărcat printr-un rezistor de **1,5 kΩ** (pielea și brațul) în pinul componentei.

### Curentul de vârf (Ohm, din 0.1)

În primul moment, toată tensiunea e pe rezistor:

```text
I_vârf = U / R = 2 000 V / 1 500 Ω ≈ 1,33 A
```

**Peste un amper** printr-un pin dimensionat pentru câțiva miliamperi, adică de câteva sute de ori mai mult decât poate duce în regim normal. Puterea instantanee în acel moment e P = U · I = 2 000 × 1,33 ≈ **2,7 kW**, dar durează extrem de puțin.

### Constanta de timp τ = R · C

Curentul nu rămâne la vârf: scade pe măsură ce condensatorul se golește, după o curbă **exponențială** (formula exactă o definim la capitolul RC). Deocamdată ne trebuie doar **scala de timp** a descărcării:

```text
τ = R · C        [s]
```

**Se citește:** „tau egal R ori C”. **Verificarea unităților:** Ω × F = (V/A) × (C/V) = C/A = C / (C/s) = **s**. Rezistența înmulțită cu capacitatea dă chiar un timp.

**Pentru HBM:** τ = 1 500 Ω × 100 × 10⁻¹² F = **150 ns**. **Regula practică:** după **~5τ** (aici 750 ns), descărcarea e practic încheiată.

::: tip 💡 Analogia: cada care se golește

Cada are volumul C, iar scurgerea are îngustimea R. O cadă mare cu o scurgere îngustă se golește încet (τ mare). La început apa curge cu presiune mare, apoi tot mai încet, pe măsură ce nivelul scade. Exact așa arată curba din dreapta.

:::

### Încă un mod de a strica un cip: CDM

În modelul HBM, sarcina e pe tine. Există și cazul în care **componenta însăși** se încarcă: placa alunecă pe covor sau scoți modulul dintr-o pungă de plastic. Apoi atinge un obiect metalic legat la masă și se descarcă **singură**, în mai puțin de o nanosecundă. Cazul se numește **Charged Device Model (CDM)**: rezistența drumului e foarte mică, deci vârful de curent e foarte mare.

**Inducția:** un obiect încărcat (o pungă de plastic, un pulover sintetic) **adus aproape** de placă poate împinge sarcinile din ea fără s-o atingă. Câmpul electric din 0.0 acționează la distanță; placa se descarcă apoi la primul contact cu un obiect metalic.

## 6. Ce se strică de fapt în cip: câmpul electric pe câțiva nanometri

![Figura 31 — Câmpuri electrice de la breadboard la oxidul unui tranzistor (ordine de mărime orientative)](/images/sessions/embedded-hil/m0/fig32_campuri.png)

*Figura 31 — Câmpuri electrice de la breadboard la oxidul unui tranzistor (ordine de mărime orientative)*

Tranzistorii dintr-un microcontroler sunt comandați printr-o **poartă** separată de siliciu printr-un strat de **oxid** (izolator), gros doar de **câțiva nanometri**. Tranzistorul MOSFET îl detaliem în Modulul 6. Din 0.0, E = U / d. Un strat de 5 nm cu 1 V pe el are:

```text
E = 1 V / (5 × 10⁻⁹ m) = 2 × 10⁸ V/m
```

Câmpul ăsta e deja de aproape **100 000 de ori** mai mare decât pragul de scânteie în aer, și e funcționarea **normală**. Oxidul de siliciu se străpunge pe la ~**10⁹ V/m** (ordin de mărime). Pe 5 nm, asta înseamnă doar **5 V**. O descărcare de sute de volți ajunsă direct pe poartă ar găuri izolația instantaneu.

**De ce cipul nu moare de la orice atingere:** fiecare pin are **structuri de protecție**, diode care conduc sarcina în exces spre alimentare sau spre GND înainte să ajungă la porți (diodele vin la Modulul 1, Cap. 4). Protecțiile au însă o limită. Pentru majoritatea microcontrolerelor moderne, rezistența tipică e de ordinul **±2 kV HBM**. **Confirmat pentru ESP32-S3:** fișa cipului dă **±2000 V HBM** și **±1000 V CDM**, iar fișa modulului **ESP32-S3-WROOM-1** (cel montat de regulă pe plăcile N16R8; verifică inscripția de pe capacul metalic) dă **±2000 V HBM** și **±500 V CDM**. Ca reper, JEDEC consideră că 500 V HBM și 250 V CDM ajung pentru manipulare cu un control ESD standard. Figura din secțiunea 2 arată că te poți încărca ușor la peste 10 kV.

::: danger ⚠️ Daunele latente: cel mai urât tip de defect

O descărcare nu distruge mereu cipul. Uneori îl **slăbește**: oxidul se fisurează parțial, curentul de scurgere crește, iar un pin începe să „mintă” doar uneori sau doar la cald. Placa trece de testele de azi și cedează peste o săptămână. În engleză se numește walking wounded („rănitul care încă merge”).

:::

## 7. Cum te protejezi: un singur principiu, echipotențialitatea

**Curentul curge doar dacă există o diferență de potențial** (KVL, din 0.2). Dacă tu, placa și sculele sunteți **la același potențial**, nu are de ce să sară nimic, oricâtă sarcină ați avea fiecare.

::: tip 💡 Analogia: două rezervoare legate printr-o țeavă

Dacă au apa la același nivel, nu curge nimic prin țeavă, chiar dacă amândouă sunt pline. Toate regulile ESD urmăresc același lucru: să egalizeze **încet** nivelurile, înainte de contact.

:::

**Cuvântul-cheie e „încet”.** Dacă atingi o bucată de metal legată la pământ, te descarci brusc (și o simți), dar măcar nu prin placă. Varianta corectă e descărcarea **controlată**, printr-o rezistență mare.

### Spectrul materialelor

![Figura 32 — Clasificarea materialelor după cât de ușor lasă sarcina să plece (scală logaritmică)](/images/sessions/embedded-hil/m0/fig31_materiale.png)

*Figura 32 — Clasificarea materialelor după cât de ușor lasă sarcina să plece (scală logaritmică)*

| Clasă | Rezistența | Ce face cu sarcina | Exemple |
|---|---|---|---|
| **Conductiv** | < 10⁴ Ω | o lasă să plece **instant**: la o diferență de potențial apare scânteia | metal, pensete obișnuite |
| **Disipativ** | 10⁴ … 10¹¹ Ω | o scurge **controlat**, fără scânteie | pensete ESD, pungi roz, covoare ESD |
| **Izolator** | ≥ 10¹¹ Ω | o **ține** pe loc | plastic, cauciuc, majoritatea covoarelor de silicon |

### Brățara antistatică: de ce are un rezistor de 1 MΩ

Brățara se leagă de un punct de împământare și are în fir un **rezistor de 1 MΩ**. Două calcule, cu unelte pe care le ai deja:

**1. Încă scurge sarcina destul de repede:**

```text
τ = R · C = 10⁶ Ω × 150 × 10⁻¹² F = 1,5 × 10⁻⁴ s = 150 µs     → practic descărcat după ~5τ ≈ 0,75 ms
```

**2. Te protejează pe tine:** dacă atingi din greșeală un conductor sub tensiune, curentul prin tine e limitat de rezistor. Exemplu teoretic cu rețeaua:

```text
I = U / R = 230 V / 10⁶ Ω = 0,23 mA        (sub pragul la care îl simți, ~1 mA)
```

Fără rezistor, brățara ar fi un fir care te leagă direct la pământ, adică exact ce nu vrei lângă o sursă de tensiune.

::: danger ⚠️ Capcană

**Nu improviza** legând firul unei brățări direct la o priză. Brățara se conectează la un punct de împământare făcut pentru asta (o bornă de împământare sau un adaptor dedicat).

:::

### Pungile

| Pungă | Cum o recunoști | Ce face |
|---|---|---|
| **Roz** (disipativă) | plastic roz, semi-transparent | nu se încarcă ea însăși prin frecare, dar **nu ecranează** de câmpuri |
| **Argintie** (ecranată, metalizată) | gri-argintie, semi-transparentă | un strat metalic face din ea o **cușcă Faraday**: câmpurile din afară nu ajung la conținut |
| **Plastic obișnuit** | transparentă, foșnitoare | **generează** sarcină: e exact obiectul din bara „ridici o pungă de plastic” |

::: danger ⚠️ Capcană

**Nu așeza o placă alimentată pe o pungă argintie.** Suprafața ei exterioară e conductoare și poate scurtcircuita pinii.

:::

### Inventarul tău, privit prin ESD

| Obiect | Ce știm | Ce faci |
|---|---|---|
| **Set 6 pensete ESD** | sunt gândite să fie disipative | folosește-le pe acestea, nu pensete metalice obișnuite, la pinii plăcilor |
| **Covor siliconic Velleman** | model **AS12**: fișa îl dă din „silicon antistatic” (generează puțină sarcină), termorezistent până la 500 °C, dar **fără rezistivitate specificată și fără punct de împământare** | nu înlocuiește un covor ESD legat la masă: rutina de mai jos rămâne obligatorie (detalii în Modulul 2, Cap. 2.5) |
| **Pungile ESP32-urilor** | fără marcaj ESD imprimat (simbol ESD, static shielding, anti-static) sunt doar **ambalaj de transport** | păstrează plăcile în ele, dar nu le considera depozitare ESD garantată |
| **Letconul FNIRSI HS-02A** | nu presupui din cutie dacă vârful e legat la masă | **măsori** cu UT139C: letcon deconectat și răcit, Ω între vârf și GND-ul USB-C (Modulul 2) |
| **Brățară antistatică** | nu e în inventar | recomandată; până atunci, folosește rutina de mai jos |

*\* Specificația exactă o verifici pe ambalaj, în fișa produsului sau prin măsurare.*

> **🔧 Rutina de banc fără echipament ESD dedicat**
>
> - **Lucrează cu placa nealimentată** când o muți, îi conectezi fire sau o înfigi în breadboard.
> - **Înainte să atingi placa,** atinge **conectorul USB metalic** (carcasa lui e legată la GND-ul plăcii) sau pinul GND. Așa egalizezi potențialul tău cu al plăcii.
> - **Prinde plăcile de margini,** nu de pini sau de cip.
> - **Nu purta lână sau polar sintetic** la banc; pungile de plastic, foliile și polistirenul ține-le departe de zona de lucru.
> - **Nu târî placa pe masă:** o ridici și o pui (CDM-ul din secțiunea 5).
> - **Ține plăcile în pungile lor** când nu le folosești.

## 8. ESD vs EOS: celălalt mod de a strica o placă

Nu tot ce arde o placă e electricitate statică. **EOS** (Electrical Overstress) înseamnă suprasolicitarea cu tensiuni sau curenți de funcționare **prea mari sau aplicați prea mult timp**. În laboratorul tău, EOS e mult mai probabil decât ESD.

|  | ESD | EOS |
|---|---|---|
| Tensiune | mii de volți | volți sau zeci de volți |
| Durată | nanosecunde – microsecunde | milisecunde – continuu |
| Cauză tipică | atingerea cu corpul încărcat | greșeli de conectare |
| Urme | adesea **invizibile** | adesea cip fierbinte, miros, uneori pată arsă |

**Greșelile EOS clasice pe bancul tău:**

- **5 V pe un GPIO de 3,3 V.** Pinii ESP32-S3 **nu sunt toleranți la 5 V**: folosești convertorul de nivel (Modulul 5) sau un divizor (0.2).
- **Ampermetrul pus în paralel** pe o sursă (din 0.1): un scurtcircuit printr-un șunt de câțiva miliohmi.
- **Crocodili care se ating** sau un fir DuPont căzut între pini alimentați.
- **Polaritatea inversată** la alimentare.
- **Cabluri mutate cu placa alimentată.**

::: info 🧠 Regula de aur

**Orice modificare de cablaj se face cu alimentarea deconectată.** După modificare, verifici cu multimetrul pe continuitate (Modulul 1, Cap. 4) că nu ai un scurt între 3V3 și GND, și abia apoi alimentezi.

:::

## 9. Siguranța ta la banc

### 9.1 Electricitatea: de ce 5 V nu te pune în pericol

Ce îți face rău e **curentul prin corp**, iar curentul depinde de tensiune și de rezistența corpului (Ohm). Rezistența pielii uscate, de la mână la mână, e de ordinul zecilor sau sutelor de kΩ; pielea udă sau rănită o scade mult.

```text
5 V, piele uscată (~100 kΩ):   I = 5 / 100 000 = 50 µA
5 V, cel mai rău caz (~1 kΩ):  I = 5 / 1 000   = 5 mA
```

**Praguri orientative** pentru curent alternativ de 50 Hz (la curent continuu sunt mai mari):

| Curent | Efect |
|---|---|
| ~1 mA | îl simți |
| ~10 mA | mușchii se pot contracta și s-ar putea să nu poți da drumul |
| peste ~50 mA | risc grav pentru inimă |

Concluzia: **la 3,3–5 V de la USB, curentul prin corp rămâne mult sub pragurile periculoase.** Pe banc, la tensiunile astea, riscul real e pentru plăci (EOS), nu pentru tine.

::: danger ⚠️ Granița cursului

**Nu deschidem încărcătoare, surse de alimentare sau aparate legate la priză.** Condensatoarele din interiorul lor pot rămâne încărcate și după deconectare. Rețeaua o discutăm doar teoretic (UT139C Cap. 6, categoriile CAT).

:::

### 9.2 Letconul

- Vârful ajunge la **~300–400 °C** (valoarea exactă o reglăm în Modulul 2). Îl pui **mereu în suport**, niciodată culcat pe masă.
- Cablul îl ții departe de vârf.
- **Arsură:** ții zona sub apă rece de la robinet aproximativ 20 de minute, nu pui gheață sau unguente, iar la arsuri mari mergi la medic.

### 9.3 Plumbul din fludor (Sn60/Pb40)

Fludorul tău conține **40% plumb**, un metal toxic dacă ajunge în corp. La temperaturile de lipire nu se evaporă semnificativ; riscul real e **ingestia**: de pe degete pe mâncare, pe țigară sau pe față.

- **Spală-te pe mâini** după fiecare sesiune.
- **Nu mânca și nu bea** la banc.
- Resturile de fludor și tresa folosită nu le arunci cu mâncarea.

### 9.4 Fumul de flux

Fumul care se ridică la lipire **nu e plumb**, ci flux evaporat, iritant pentru căi respiratorii și ochi. Lucrează într-o cameră **aerisită**, **nu te apleca** deasupra fumului, iar un mic ventilator care trage fumul lateral ajută.

### 9.5 Ochii

Când tai pinii cu **cleștele sfic**, capetele zboară cu viteză. **Ochelari de protecție**, sau măcar ține degetul peste bucata tăiată și îndreaptă cleștele în jos.

## 10. Pe banc și unghiul QA

> **🔧 Pe banc: verificări de făcut acum (fără placă alimentată)**
>
> | Experiment | Ce faci | Ce aplici |
> |---|---|---|
> | 1. Pungile | Caută pe pungile ESP32-urilor un marcaj ESD (simbol ESD, static shielding, anti-static). Fără marcaj: ambalaj de transport. | secțiunea 7 |
> | 2. Covorul | Covorul Velleman AS12 e din silicon antistatic, dar nelegat la masă: nu „descarcă” plăcile puse pe el; rutina ESD rămâne. | spectrul materialelor |
> | 3. Pensetele | Mai târziu, cu multimetrul pe Ω: între vârfurile pensetei ESD, apoi la o pensetă metalică. Multimetrul măsoară doar până la zeci de MΩ, deci un „OL” la penseta ESD e normal pentru un material disipativ. | conductiv vs disipativ |
> | 4. Umiditatea | Dacă ai un higrometru sau o stație meteo de cameră, notează umiditatea relativă din camera de lucru. | figura din secțiunea 2 |

::: warning 🧪 Unghiul QA

- **ESD e o cauză clasică de „flaky” hardware.** Un pin slăbit de o descărcare latentă dă eșecuri **intermitente**, ca un test instabil. Regula din software se aplică și aici: un eșec intermitent nu se ignoră cu un re-run. Placa **o etichetezi** (de exemplu „S3-B, suspectă după 18.12”), **o pui în carantină** și **o compari cu o placă „golden”**, manipulată corect și verificată.
- **Pregătirea bancului e un „setup fixture”.** Rutina din secțiunea 7 poate fi o listă de verificare la începutul fiecărei sesiuni: pungi, umiditate, alimentare deconectată, verificare 3V3–GND. O bifezi ca pe niște precondiții de test; o sesiune fără ea invalidează rezultatele.
- **Componentă vs sistem.** HBM și CDM descriu cât rezistă **cipul la manipulare în fabrică**. Un **produs** finit e testat la ESD cu alt standard, **IEC 61000-4-2**: pistolul ESD pe carcasă și pe conectori, cu niveluri de până la **8 kV la contact** și **15 kV prin aer**. „Cipul are ±2 kV HBM” **nu** înseamnă „produsul trece testul de 8 kV”; diferența o acoperă designul plăcii. Pentru un tester HIL, ESD poate fi chiar o **condiție de test** (injectare de defecte, Modulul 8).
- **Jurnalul de manipulare.** În rapoartele Lab Notes, notează **umiditatea** și **ce s-a schimbat la cablaj** între două rulări. Când un rezultat ciudat apare doar uneori, ai datele cu care să-l explici.

:::

## Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare |
|---|---|---|
| Efect triboelectric | contactul și separarea mută electroni | seria triboelectrică |
| Izolator / disipativ / conductor | cât de ușor pleacă sarcina | ≥10¹¹ / 10⁴–10¹¹ / <10⁴ Ω |
| Capacitate | câtă sarcină pentru 1 V | C = Q / U; corpul ≈ 100–200 pF |
| Energia stocată | aria triunghiului u(Q) | W = ½ · C · U² |
| HBM | corpul standardizat | 100 pF + 1,5 kΩ |
| Curent de vârf | Ohm la t = 0 | I = U/R; 2 kV → 1,33 A |
| Constanta de timp | scala de timp a descărcării | τ = R · C; HBM: 150 ns; ~5τ = gata |
| Distanța scânteii | E = U / d | 3 kV → ~1 mm |
| Străpungerea oxidului | câmp uriaș pe nanometri | ~10⁹ V/m → 5 V pe 5 nm |
| Echipotențialitate | fără diferență de potențial, fără curent | totul la același potențial, egalizat lent |
| Brățara | scurge lent, te protejează | 1 MΩ: τ ≈ 150 µs; 230 V → 0,23 mA |
| ESD vs EOS | static (kV, ns) vs greșeli de conectare (V, ms+) | EOS e mai probabil la banc |

## ✅ Verifică-te

Încearcă întâi singur, pe hârtie. Deschide răspunsul abia după ce ai scris varianta ta.

**1.** De ce te încarci mai tare iarna, în casă, decât vara?

::: details Răspuns

Umiditatea relativă e mică (aerul încălzit e uscat). Fără stratul microscopic de apă de pe suprafețe, sarcina nu are pe unde să se scurgă și se adună pe tine.

:::

**2.** Corpul (100 pF) e încărcat la 2 kV. Ce sarcină are și câtă energie?

::: details Răspuns

Q = C · U = 100 × 10⁻¹² × 2 000 = **0,2 µC**. W = ½ · C · U² = ½ × 10⁻¹⁰ × 4 × 10⁶ = **0,2 mJ**.

:::

**3.** Dacă dublezi tensiunea de la 2 kV la 4 kV, de câte ori crește energia? De ce?

::: details Răspuns

De **4 ori**, pentru că energia depinde de **U²** (2² = 4). E același motiv pentru care la rezistor căldura depinde de I² (0.1).

:::

**4.** De ce în formula energiei apare ½?

::: details Răspuns

Tensiunea a crescut **liniar de la 0 la U** în timpul încărcării. Aria de sub dreapta u(Q) e un triunghi, adică jumătate din dreptunghiul Q · U; altfel spus, tensiunea medie a fost U/2.

:::

**5.** Verifică din unități că R · C dă secunde.

::: details Răspuns

Ω · F = (V/A) · (C/V) = C/A. Cum A = C/s, rezultă C / (C/s) = **s**.

:::

**6.** Ai simțit o scânteie când ai atins placa. Ce știi despre tensiunea descărcării?

::: details Răspuns

A fost de cel puțin **~3 kV**, pragul de la care simți descărcarea. E peste rezistența ESP32-S3 (±2000 V HBM, din datasheet), deci placa merită verificată și marcată ca suspectă.

:::

**7.** De ce brățara antistatică are un rezistor de 1 MΩ, nu un fir simplu?

::: details Răspuns

Ca să scurgă sarcina **controlat** (τ ≈ 150 µs, tot foarte repede) și să limiteze curentul prin tine dacă atingi ceva sub tensiune: 230 V / 1 MΩ = 0,23 mA, sub pragul de percepție.

:::

**8.** Pot așeza un ESP32 alimentat pe punga argintie în care a venit? Dar pe covorul de silicon?

::: details Răspuns

Pe punga argintie **nu**: exteriorul ei e conductor și poate scurtcircuita pinii. Pe covorul de silicon nu riști un scurt, dar e (probabil) un izolator, deci **nu e o suprafață ESD** și nu te protejează de descărcări.

:::

**9.** Un oxid de 3 nm se străpunge la ~10⁹ V/m. La ce tensiune?

::: details Răspuns

U = E · d = 10⁹ × 3 × 10⁻⁹ = **3 V**.

:::

**10.** ESD sau EOS? (a) Ai legat ieșirea de 5 V a unui senzor la un GPIO. (b) Ai venit de pe mochetă și ai atins pinii.

::: details Răspuns

(a) **EOS**: tensiune de funcționare prea mare, aplicată continuu. (b) **ESD**: descărcare de kilovolți, de scurtă durată.

:::

---

- ⬅️ [Capitolul 0.4: Semnale: sinus, frecvență, fază, RMS și factorul de creastă](/ro/sessions/embedded-hil/session-0-4)
- ➡️ **Urmează:** Modulul 1, Multimetrul UNI-T UT139C (în curând). Până atunci, [programa cursului](/ro/sessions/embedded-hil/syllabus) arată ce vine.
