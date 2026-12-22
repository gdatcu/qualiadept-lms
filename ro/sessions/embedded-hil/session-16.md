---
title: "Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor"
description: "explici de ce aliajul topit curge spre tresă: presiunea capilară și legea Young–Laplace; explici de ce tresa e și o masă termică și cum alegi lățimea ei;"
---

# Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-16.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-16-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce aliajul topit curge spre tresă: **presiunea capilară** și legea **Young–Laplace**;
- explici de ce tresa e și o **masă termică** și cum alegi lățimea ei;
- aplici procedura de dezlipire (flux, capăt scurt de tresă, 2–4 s, ridici împreună) și știi motivul fiecărui pas;
- rezolvi cazurile tipice: punte de aliaj între pini, pin THT, aliaj vechi diluat cu aliaj proaspăt;
- explici structura plăcii (FR-4, cupru, adeziv, mască) și de ce **pad-ul se ridică** la căldură plus forță;
- faci o reparație de bază cu **fir de punte** și o verifici prin continuitate.
:::

A lipi înseamnă să faci aliajul să umezească și să rămână. A dezlipi înseamnă inversul: să-l topești din nou și să-l **muți altundeva**, fără să strici pad-ul pe care stătea. Unealta ta pentru asta e **tresa absorbantă**, iar fizica din spatele ei e aceeași capilaritate din [Sesiunea 14](/ro/sessions/embedded-hil/session-14), folosită în sens invers. A doua jumătate a capitolului e despre ce faci când ceva iese prost: o punte de aliaj între pini, un pad ridicat, o pistă ruptă.

> **📋 Sursa datelor**
>
> Inventarul tău conține **2 role de tresă absorbantă** (fără specificații de lățime sau de flux pe listă) și fluxul gel TermoPasty ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)). Fizica (tensiunea superficială, presiunea capilară, conducția termică) folosește valorile standard din [Sesiunea 14](/ro/sessions/embedded-hil/session-14). Structura plăcilor (FR-4, folie de cupru de ~35 µm, T_g tipic al rășinii 130–180 °C) e cea **tipică**; placa ta concretă nu are aceste date publicate. Pozițiile porilor tresei, capacitatea ei termică și curba de aderență a pad-ului sunt **ilustrative**.

**🆕 Concepte noi:** presiunea capilară (legea Young–Laplace) · raza de curbură · tresa ca rețea de capilare · tresa ca masă termică și radiator · aliajul „vechi” și diluarea cu aliaj proaspăt · puntea de aliaj (scurtcircuitul între pini) · structura plăcii: FR-4, folia de cupru, adezivul, masca de lipire · temperatura de tranziție vitroasă T_g · ridicarea pad-ului · punte cu fir (jumper) · verificarea reparației prin continuitate · pompa de dezlipit (pe scurt)

> 💡 Știai că? Această sesiune este **Capitolul 2.4** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Fizica tresei**

## Capitolul 1: Tresa: sute de capilare împletite {#capitolul-1}

Tresa e o împletitură plată de **fire subțiri de cupru**, de obicei acoperită cu flux. Între fire rămân goluri foarte mici, de ordinul zecilor de micrometri. Fiecare gol e un **capilar**, ca spațiul dintre pin și peretele găurii din [Sesiunea 14](/ro/sessions/embedded-hil/session-14).

![Fig. 1 — Stânga: tresa ca rețea de capilare. Dreapta: presiunea capilară în funcție de rază; porii tresei trag mult mai tare decât picătura de pe pad](/images/sessions/embedded-hil/m2/fig92_tresa_capilar.png)
<span class="image-caption">**Fig. 1** — Stânga: tresa ca rețea de capilare. Dreapta: presiunea capilară în funcție de rază; porii tresei trag mult mai tare decât picătura de pe pad</span>

## Capitolul 2: Presiunea capilară: de ce aliajul curge spre tresă {#capitolul-2}

O suprafață de lichid curbată apasă cu o presiune suplimentară, care depinde de cât de strâns e curbată. Pentru un capilar, presiunea care trage lichidul înăuntru (**legea Young–Laplace**):

```text
ΔP = 2 · γ · cos θ / r
```

Se citește „delta P egal doi ori gama ori cosinus teta, supra r”. E exact aceeași fizică din care am scos înălțimea capilară din [Sesiunea 14](/ro/sessions/embedded-hil/session-14); acolo presiunea era echilibrată de greutatea coloanei.

| Unde e aliajul | Raza (ordin de mărime) | Presiunea capilară (γ = 0,47 N/m, θ mic) |
|---|---|---|
| picătura de pe pad | ~0,5 mm | 2 × 0,47 / 0,0005 ≈ **1 900 Pa** |
| porii tresei | ~0,05 mm | 2 × 0,47 × 0,98 / 0,00005 ≈ **18 400 Pa** |

**În cuvinte:** porii tresei sunt de ~10 ori mai înguști decât curbura picăturii, deci trag cu o presiune de ~10 ori mai mare. Aliajul topit curge **dinspre raza mare spre raza mică**, adică din picătură în tresă.

::: tip 💡 Analogia QualiAdept: prosopul de hârtie

Pui un colț de prosop de hârtie într-o băltoacă de apă și apa urcă singură în el. Porii dintre fibre sunt mult mai fini decât curbura băltoacei. Tresa e prosopul de hârtie al aliajului.

:::

::: info 🧠 Condiția ascunsă: θ mic

Formula conține **cos θ**. Dacă firele tresei sunt oxidate (θ mare, [Sesiunea 14](/ro/sessions/embedded-hil/session-14)), cos θ scade, iar pentru θ > 90° devine negativ: tresa **respinge** aliajul. De aceea tresa vine cu flux, iar tu adaugi flux gel: fără el, tresa e doar o bucată de cupru pusă peste aliaj. Aceeași condiție ca la lipire: **metal curat, cald, cu flux**.

:::

## Capitolul 3: Tresa e și o masă termică {#capitolul-3}

Tresa stă **între** vârf și îmbinare. Căldura trebuie să treacă prin ea, iar ea însăși trebuie încălzită peste 190 °C ca aliajul să intre în ea. În plus, cuprul conduce excelent, deci tresa duce căldura **departe**, de-a lungul rolei.

![Fig. 2 — Simulare ilustrativă: temperatura îmbinării sub tresă, pentru o tresă îngustă, una lată și una lată încă legată de rola întreagă](/images/sessions/embedded-hil/m2/fig93_tresa_termic.png)
<span class="image-caption">**Fig. 2** — Simulare ilustrativă: temperatura îmbinării sub tresă, pentru o tresă îngustă, una lată și una lată încă legată de rola întreagă</span>

- **Tresa îngustă, cu capăt scurt:** îmbinarea trece de 190 °C în ~1,5 s.
- **Tresa lată:** mai multă masă de încălzit, puțin mai lent (~1,8 s), dar absoarbe mai mult aliaj.
- **Tresa legată de rola întreagă:** rola e un radiator mare. În simulare, îmbinarea **nu ajunge** la 190 °C. Exact problema planului de masă din [Sesiunea 15](/ro/sessions/embedded-hil/session-15).

**Regulile care rezultă:**

- Alege o tresă **cam cât de lată e îmbinarea**, nu mai lată.
- Lucrează cu un **capăt scurt** desfăcut din rolă (sau taie o bucată de câțiva centimetri). Nu ține rola întreagă lipită de tresa pe care încălzești.
- Folosește un **vârf lat** (teșit, [Sesiunea 15](/ro/sessions/embedded-hil/session-15)), cu o punte de aliaj pe el: contactul termic vârf–tresă e la fel de important ca cel vârf–îmbinare.

::: danger ⚠️ Tresa te arde

Cuprul conduce căldura și spre degetele tale. Nu ține tresa cu mâna aproape de vârf: ține-o de capătul îndepărtat, de rolă, sau cu penseta. Tresa folosită e fierbinte câteva secunde după ce ridici letconul.

:::

---

**📘 Partea B — Procedura de dezlipire**

## Capitolul 4: Pașii, cu motivul fiecăruia {#capitolul-4}

![Fig. 3 — Dezlipirea cu tresă, în patru pași](/images/sessions/embedded-hil/m2/fig94_procedura.png)
<span class="image-caption">**Fig. 3** — Dezlipirea cu tresă, în patru pași</span>

| Pas | Ce faci | De ce (fizica) |
|---|---|---|
| ① flux | pui flux gel pe îmbinare (și pe tresă, dacă e uscată) | curăță oxidul și face θ mic, condiția presiunii capilare (secțiunea 2) |
| ① aliaj proaspăt (opțional) | dacă aliajul de pe placă e vechi sau e fără plumb, adaugi puțin Sn60/Pb40 | aliajul vechi are oxizi și flux consumat; cel proaspăt aduce flux nou și coboară temperatura de topire a amestecului ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| ② tresa și vârful | tresa curată peste aliaj, vârful lat apăsat **pe tresă** | căldura trece prin tresă în îmbinare; aliajul vede tresa caldă și curge în ea |
| ③ aștepți | 2–4 s, fără să freci; vezi cum tresa se „argintează” | aliajul are nevoie să umezească firele; frecarea zgârie pad-ul și masca de lipire |
| ④ ridici împreună | ridici tresa și vârful **în același timp** | dacă ridici întâi vârful, aliajul se solidifică și lipește tresa de pad: o smulgi împreună cu pad-ul |
| ④ tai | tai capătul plin de aliaj, cu cleștele sfic | tresa plină nu mai absoarbe (porii sunt umpluți) |

::: danger ⚠️ Cele trei greșeli care ridică pad-uri

- **Freci** tresa pe pad ca pe o radieră: forța laterală, plus cuprul înmuiat la cald, decolează pad-ul.
- **Ridici vârful înainte de tresă**: tresa rămâne lipită și o tragi cu forța.
- **Ții prea mult** (zeci de secunde) sau la temperatură prea mare: adezivul de sub pad cedează (secțiunea 7). Dacă după 4–5 s aliajul nu intră în tresă, te oprești, adaugi flux sau aliaj proaspăt și reiei, în loc să insiști.

:::

## Capitolul 5: Cazuri tipice {#capitolul-5}

### 5.1 Puntea de aliaj între doi pini (scurtcircuitul)

O **punte de aliaj** e o bucată de aliaj care leagă doi pini vecini: un scurtcircuit ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Pe barele de pini cu pas de 2,54 mm apare când pui prea mult fludor ([Sesiunea 14](/ro/sessions/embedded-hil/session-14), figura defectelor).

- **Întâi doar flux și căldură.** Cu flux gel pus pe punte, treci vârful curat de-a lungul pinilor, dinspre placă spre exterior. Tensiunea superficială ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) „vrea” să împartă aliajul pe cele două îmbinări, unde îl țin pad-urile umezite; fluxul o lasă să lucreze.
- **Dacă nu merge, tresa:** absorbi excesul, apoi refaci cele două lipituri cu puțin aliaj.
- **Verificarea:** continuitate între cei doi pini ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Atenție: dacă pinii sunt legați electric pe placă (de exemplu doi pini de GND), bipul nu înseamnă punte. Decide schema plăcii, nu bipul.

### 5.2 Prea mult aliaj pe o îmbinare

Tresa absoarbe excesul; pe pad rămâne un strat subțire, iar îmbinarea se poate reface cu o cantitate corectă. Nu e nevoie să cureți pad-ul până la cupru.

### 5.3 Scoaterea unei componente THT (prin găuri)

- Cu tresa, de pe **ambele fețe** ale plăcii, golești fiecare gaură pe rând. Aliajul din gaură urcă greu în tresă: căldura trebuie să încălzească tot cilindrul de cupru al găurii (masă termică, [Sesiunea 15](/ro/sessions/embedded-hil/session-15)).
- La componentele cu **doi pini**, poți și încălzi alternativ cei doi pini, mișcând componenta treptat afară.
- La o **bară de pini lipită greșit** (de exemplu strâmb), cel mai blând mod pentru placă e să tai mai întâi plasticul barei, apoi să scoți **pinii unul câte unul** (fiecare cu căldură și pensetă) și să golești găurile cu tresă. Încercarea de a scoate toată bara deodată cere încălzirea simultană a tuturor pinilor, adică exact supraîncălzirea care ridică pad-uri. Revenim la asta în [Sesiunea 18](/ro/sessions/embedded-hil/session-18).

::: details 🔬 Pompa de dezlipit (nu e în inventar)

O **pompă de dezlipit** e un piston cu arc: îl armezi, topești aliajul și declanșezi pompa, care aspiră aliajul printr-un vârf de teflon. Lucrează cu **diferența de presiune a aerului**, nu cu capilaritatea. E mai rapidă decât tresa la găuri pline, dar lasă de obicei un strat subțire pe care îl termini tot cu tresa. Dacă vei dezlipi des componente THT, merită procurată.

:::

---

**📘 Partea C — Pad-ul și reparația lui**

## Capitolul 6: Ce ține pad-ul pe placă {#capitolul-6}

![Fig. 4 — Stânga: structura tipică a unei plăci: FR-4, adeziv, folia de cupru și masca de lipire. Dreapta: aderența pad-ului scade mult la cald (ilustrativ)](/images/sessions/embedded-hil/m2/fig95_pad.png)
<span class="image-caption">**Fig. 4** — Stânga: structura tipică a unei plăci: FR-4, adeziv, folia de cupru și masca de lipire. Dreapta: aderența pad-ului scade mult la cald (ilustrativ)</span>

| Strat | Ce e (tipic) | Ce face |
|---|---|---|
| **FR-4** | țesătură de fibră de sticlă îmbibată în rășină epoxidică | suportul rigid, izolator |
| **adezivul / rășina** | leagă folia de cupru de FR-4 | cel mai slab punct la cald |
| **folia de cupru** | ~35 µm (1 oz) pe plăcile uzuale | pistele și pad-urile |
| **masca de lipire** | stratul verde (sau de altă culoare) peste piste | izolează pistele; aliajul nu o umezește |

**De ce se ridică pad-ul.** Rășina epoxidică are o **temperatură de tranziție vitroasă T_g** (tipic 130–180 °C pentru FR-4 obișnuit): peste ea, rășina trece din starea rigidă într-una mai moale, „cauciucată”. La temperatura de lipire (300–350 °C) ești mult peste T_g, deci adezivul de sub pad ține mult mai slab decât la rece (curba ilustrativă din dreapta). Lipirea normală durează câteva secunde, iar adezivul își revine la răcire. Ce strică pad-ul e combinația: **căldură prelungită + forță mecanică** (frecare, tragere) **+ încălziri repetate** pe același pad.

::: tip 💡 Analogia QualiAdept: autocolantul încălzit

Un autocolant încălzit cu uscătorul de păr se dezlipește ușor; la rece ține bine. Pad-ul e un „autocolant” de cupru: cât e fierbinte, orice tragere îl poate lua cu tine.

:::

## Capitolul 7: Cum recunoști un pad sau o pistă deteriorată {#capitolul-7}

| Ce vezi | Ce înseamnă | Cum verifici |
|---|---|---|
| pad-ul se mișcă sau e ridicat la o margine | adezivul a cedat; poate pista e încă legată | continuitate între pad și următorul punct al aceleiași piste ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) |
| pad-ul a dispărut, gaura a rămas | pad-ul s-a rupt; dacă gaura e metalizată, cilindrul de cupru poate fi încă bun | continuitate între fețele plăcii, prin gaură |
| pistă cu o fisură sau ruptă | circuit întrerupt | continuitate cap la cap; OL = întreruptă |
| zonă decolorată, maronie | supraîncălzire: rășina degradată | doar vizual; tratezi zona cu grijă |

## Capitolul 8: Reparațiile de bază {#capitolul-8}

![Fig. 5 — Trei reparații de bază cu fir (schematic): punte peste o pistă ruptă, fir de la pin la pistă, fir prin gaura fără pad](/images/sessions/embedded-hil/m2/fig96_reparatii.png)
<span class="image-caption">**Fig. 5** — Trei reparații de bază cu fir (schematic): punte peste o pistă ruptă, fir de la pin la pistă, fir prin gaura fără pad</span>

Principiul tuturor reparațiilor: **refaci nodul electric** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)), nu neapărat pad-ul. Un nod e un set de puncte care trebuie să fie la același potențial; schema plăcii îți spune care sunt.

- **Pistă ruptă:** răzuiești ușor masca de lipire de pe pistă de o parte și de alta a fisurii (cu vârful unei șurubelnițe mici sau cu un cuțit, nu adânc), cositorești cuprul descoperit și lipești peste fisură un fir subțire (de exemplu o liță dintr-un fir DuPont).
- **Pad pierdut, pistă intactă:** firul pleacă direct de la pinul componentei la pista răzuită, cât mai aproape de pad-ul pierdut.
- **Pad pierdut la o gaură metalizată:** firul trece prin gaură și ajunge la cea mai apropiată parte a aceleiași piste (sau la alt punct al aceluiași nod).
- **Fixarea mecanică:** firul de reparație trebuie să nu se miște. În practica profesională se fixează cu adeziv epoxidic sau cu mască UV; nu sunt în inventar. Pentru bancul tău, ajunge un fir scurt, bine lipit, fără tensiune mecanică pe el.
- **Verificarea:** continuitate pe tot drumul, de la pinul componentei la capătul îndepărtat al pistei, plus lipsa scurtcircuitului către pinii vecini.

::: info 🧠 Reparația e o schimbare de design, nu doar o lipitură

Un fir de reparație adaugă un drum nou: o altă rezistență, o altă capacitate parazită, o altă antenă pentru zgomot. Pentru semnalele lente de pe bancul nostru (GPIO, alimentare) nu contează. Pentru semnale rapide (USB, ceasuri de zeci de MHz) poate conta. Notează reparația pe placă și în jurnal: o placă reparată nu mai e identică cu una nouă.

:::

::: danger ⚠️ Plăcile ESP32-S3 sunt dense

Pe placa de dezvoltare, zonele din jurul modulului, al conectorului USB-C și al regulatorului au componente SMD foarte mici și piste fine. Reparațiile de acolo cer experiență și unelte pe care nu le ai încă. Pentru pad-urile barelor de pini (singurele pe care le lipești în acest modul), reparațiile de mai sus sunt suficiente. Pentru orice altceva, o placă înlocuită e mai ieftină decât o zi pierdută.

:::

## Capitolul 9: Pe banc și unghiul QA {#capitolul-9}

> **🔧 Pe banc: exersează pe o placă veche, nu pe ESP32**
>
> Ai nevoie de o placă electronică veche (orice aparat stricat), tresa, fluxul gel și cleștele sfic. Ochelari, aerisire, covorul siliconic.
>
> | Experiment | Ce faci | Predicția / ce afli |
> |---|---|---|
> | 1. Cu și fără flux | Pe două îmbinări identice: tresă fără flux suplimentar, apoi cu flux gel. | fără flux: tresa absoarbe greu sau deloc; cu flux: se „argintează” în 2–3 s |
> | 2. Capătul scurt vs rola | Aceeași îmbinare: o dată cu tresa legată de rolă, o dată cu un capăt tăiat de 5 cm. | cu rola: durează vizibil mai mult (radiatorul din secțiunea 3) |
> | 3. Aliajul vechi | Pe o lipitură veche (fără plumb, probabil), încerci tresa direct; apoi adaugi întâi puțin Sn60/Pb40 și flux. | cu aliaj proaspăt: absorbție mult mai ușoară |
> | 4. Puntea de aliaj | Pe o bară de pini de pe placa veche, faci intenționat o punte între doi pini; o desfaci doar cu flux și vârf, apoi cu tresă. | adesea flux + vârf ajung; verifici cu continuitatea |
> | 5. Limita pad-ului | Pe un pad neimportant al plăcii vechi: încălzești 20–30 s și împingi ușor cu penseta. | vezi cât de ușor se mișcă pad-ul fierbinte: de aceea limitezi timpul și forța |
> | 6. O reparație | Tai cu grijă o pistă pe placa veche, apoi o repari cu un fir; verifici continuitatea cap la cap. | OL înainte de reparație; continuitate după |

#### 🕵️ Ochiul de Tester

- **Rollback-ul trebuie să fie ieftin și sigur.** Dezlipirea e „rollback-ul” lipirii. O tehnică bună de dezlipire (flux, capăt scurt de tresă, timp limitat) înseamnă că o greșeală de lipire costă un minut, nu o placă. La fel în software: un deploy e sigur doar dacă rollback-ul e exersat.
- **Testul confirmă intenția, nu doar lipsa erorii.** După desfacerea unei punți, „nu mai bipăie între pini” e verificarea corectă doar dacă schema spune că pinii trebuie să fie separați. Oracolul vine din specificație (schema), nu din instrument.
- **Reparația se documentează ca o schimbare.** O placă cu un fir de reparație e o configurație nouă: o etichetezi și o notezi în jurnal. Altfel, un rezultat diferit pe ea față de placa „golden” devine un mister, nu o explicație.
- **Limitele de timp protejează sistemul de propria intervenție.** Regula „dacă după 4–5 s nu curge, oprește-te și schimbă abordarea” e echivalentul unui circuit breaker: insistența cu aceeași metodă transformă o problemă mică (o lipitură proastă) într-una mare (un pad pierdut).

## Capitolul 10: Recapitulare și verificare 🎯 {#capitolul-10}

### 10.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Tresa | împletitură de cupru cu flux: sute de capilare | pori de ordinul a zeci de µm | [Capitolul 3](#capitolul-3) |
| Presiunea capilară | raza mică trage mai tare | ΔP = 2γ·cos θ / r; porul ~10× picătura | [Capitolul 2](#capitolul-2) |
| Condiția de umezire | fără flux tresa nu absoarbe | cos θ < 0 pentru θ > 90° | [Capitolul 2](#capitolul-2) |
| Tresa ca masă termică | trebuie încălzită și ea; rola e radiator | capăt scurt, lățime cât îmbinarea, vârf lat | [Capitolul 3](#capitolul-3) |
| Aliajul proaspăt | aduce flux și coboară topirea amestecului | util pe lipituri vechi sau fără plumb | [Capitolul 2](#capitolul-2) |
| Procedura | flux → tresă + vârf → aștepți → ridici împreună → tai | 2–4 s, fără frecare | [Capitolul 1](#capitolul-1) |
| Puntea de aliaj | scurtcircuit între pini | întâi flux + vârf, apoi tresă | [Capitolul 4](#capitolul-4) |
| Bara de pini greșită | pin cu pin, nu toată deodată | tai plasticul, scoți pinii, golești găurile | [Capitolul 5](#capitolul-5) |
| Structura plăcii | FR-4 + adeziv + cupru + mască | cupru ~35 µm; T_g tipic 130–180 °C | [Capitolul 5](#capitolul-5) |
| Pad ridicat | căldură prelungită + forță + repetare | aderența scade mult la cald | [Capitolul 6](#capitolul-6) |
| Reparația | refaci nodul electric | fir de reparație + verificare prin continuitate | [Capitolul 8](#capitolul-8) |

### 10.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce curge aliajul din picătură în tresă și nu invers? [→ răspuns](#raspuns-1)

2\. Calculează presiunea capilară pentru un por de 0,03 mm, cu θ = 10° (γ = 0,47 N/m). [→ răspuns](#raspuns-2)

3\. Tresa nu absoarbe aliajul, deși e fierbinte. Care e cauza probabilă și ce faci? [→ răspuns](#raspuns-3)

4\. De ce nu lucrezi cu tresa legată de rola întreagă? [→ răspuns](#raspuns-4)

5\. De ce ridici tresa și vârful în același timp? [→ răspuns](#raspuns-5)

6\. De ce ajută să adaugi aliaj proaspăt înainte să dezlipești o lipitură veche? [→ răspuns](#raspuns-6)

7\. Cum desfaci o punte de aliaj între doi pini și cum verifici? [→ răspuns](#raspuns-7)

8\. De ce e mai sigur să scoți o bară de pini greșită pin cu pin? [→ răspuns](#raspuns-8)

9\. Ce e T_g și de ce contează la dezlipire? [→ răspuns](#raspuns-9)

10\. Ai rupt pad-ul unui pin, dar pista care pleacă de la el e intactă. Cum repari și cum verifici? [→ răspuns](#raspuns-10)

11\. De ce o placă reparată trebuie notată în jurnal? [→ răspuns](#raspuns-11)

### 10.3 Ce urmează

În [Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului](/ro/sessions/embedded-hil/session-17) folosești direct ce ai învățat aici.

## Capitolul Bonus: O reparație care nu urmează procedura 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Dezlipirea și reparația unui pad sunt intervenții pe o structură care a fost deja deteriorată. O reparație poate arăta corect și poate funcționa ani de zile, dar dacă nu respectă procedura, păstrează un punct slab care cedează mai târziu. Ambele incidente de mai jos au pornit de la reparații ale aceluiași tip de avion, după aceeași problemă (o lovitură a cozii de pistă), făcute cu ani înainte de accident.
:::

### B.1 Japan Airlines, zborul 123 (12 august 1985)

La circa 12 minute după decolarea de pe aeroportul Haneda (Tokio), un Boeing 747 al Japan Airlines a suferit o decompresie explozivă: **peretele de presiune din spate** s-a rupt. Avionul a rămas în aer circa 30 de minute, apoi s-a prăbușit în munți, în prefectura Gunma. Din cei 524 de oameni de la bord, **520 au murit**; patru au supraviețuit.

Pe 2 iunie 1978, același avion lovise pista cu coada la aterizarea la Osaka. La reparația peretelui de presiune s-a decis montarea unei **plăci de îmbinare** care să lege cele două jumătăți. Placa trebuia să fie dintr-o singură bucată, ca sarcina să treacă prin **două rânduri de nituri**. Reparația efectivă s-a abătut de la instrucțiune: sarcina trecea printr-un **singur rând** de nituri.

De-a lungul acelui rând s-au format, în timp, fisuri de oboseală, care nu au fost găsite la inspecțiile ulterioare. În 1985, peretele a cedat.

**Legătura cu sesiunea:** la un pad reparat (Capitolul 8), firul de punte și lipitura trebuie să preia singure efortul pe care îl purta structura originală. O reparație mai slabă decât originalul mută defectul în viitor.

**Lecția pentru tester:** O reparație trebuie verificată față de instrucțiunea de reparație, nu doar față de „funcționează”. Funcționarea imediată nu spune nimic despre cum se comportă reparația după mii de cicluri.

*Surse:* [FAA, „Lessons Learned: Japan Airlines Flight 123, JA8119”](https://www.faa.gov/lessons_learned/transport_airplane/accidents/JA8119)

### B.2 China Airlines, zborul CI611 (25 mai 2002)

Un Boeing 747-200 al China Airlines, cu 225 de oameni la bord (206 pasageri și 19 membri ai echipajului), s-a dezintegrat în zbor deasupra strâmtorii Taiwan, chiar înainte de a ajunge la altitudinea de croazieră.

Pe 7 februarie 1980, avionul lovise pista cu coada la Hong Kong. Reparația permanentă, încheiată în mai 1980, **nu a respectat manualul de reparații structurale** al producătorului: zgârieturile din tablă **nu au fost îndepărtate** înainte de montarea plăcii de întărire. Reparația a fost clasificată la acea vreme drept minoră, deci documentația și aprobările au fost minime.

Timp de 22 de ani, din zgârieturile rămase sub și lângă placă au crescut fisuri multiple, până la ruperea structurii.

**Legătura cu sesiunea:** înainte să repari un pad sau o pistă (Capitolele 6–8), îndepărtezi materialul deteriorat; altfel, reparația acoperă defectul, nu îl elimină.

**Lecția pentru tester:** O reparație „minoră”, cu documentație minimă, e greu de verificat mai târziu. Notează ce ai reparat, cum și cu ce: e singurul fel în care un alt tester poate controla reparația peste un an.

*Surse:* [FAA, „Lessons Learned: China Airlines Flight CI611, B-18255”](https://www.faa.gov/lessons_learned/transport_airplane/accidents/B-18255)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce curge aliajul din picătură în tresă și nu invers?*

Presiunea capilară e ΔP = 2γ·cos θ / r. Porii tresei au o rază de ~10 ori mai mică decât curbura picăturii, deci trag cu o presiune de ~10 ori mai mare: aliajul curge spre raza mică.

### A.2 Întrebarea 2 {#raspuns-2}

*Calculează presiunea capilară pentru un por de 0,03 mm, cu θ = 10° (γ = 0,47 N/m).*

ΔP = 2 × 0,47 × 0,985 / 0,00003 ≈ **30 900 Pa**.

### A.3 Întrebarea 3 {#raspuns-3}

*Tresa nu absoarbe aliajul, deși e fierbinte. Care e cauza probabilă și ce faci?*

Firele sau aliajul sunt oxidate (θ mare, cos θ mic sau negativ). Adaugi flux gel pe îmbinare și pe tresă; dacă aliajul e vechi, adaugi întâi puțin aliaj proaspăt.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce nu lucrezi cu tresa legată de rola întreagă?*

Rola de cupru e un radiator: duce căldura departe, iar tresa de sub vârf poate să nu ajungă peste 190 °C. Lucrezi cu un capăt scurt sau o bucată tăiată.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce ridici tresa și vârful în același timp?*

Dacă ridici întâi vârful, aliajul din tresă se solidifică și o lipește de pad. Trăgând tresa, poți smulge pad-ul.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce ajută să adaugi aliaj proaspăt înainte să dezlipești o lipitură veche?*

Aliajul proaspăt aduce flux nou (curăță oxidul) și, amestecat cu aliajul vechi (de exemplu fără plumb), coboară temperatura de topire a amestecului. Totul curge mai ușor în tresă.

### A.7 Întrebarea 7 {#raspuns-7}

*Cum desfaci o punte de aliaj între doi pini și cum verifici?*

Întâi cu flux gel și vârful curat, tras de-a lungul pinilor; dacă nu ajunge, cu tresă, apoi refaci lipiturile. Verifici cu continuitatea între pini, dar doar dacă schema spune că pinii nu sunt legați pe placă.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce e mai sigur să scoți o bară de pini greșită pin cu pin?*

Ca s-o scoți întreagă ar trebui să încălzești toți pinii simultan și mult timp: exact supraîncălzirea care slăbește adezivul și ridică pad-uri. Pin cu pin, fiecare pad e încălzit puțin.

### A.9 Întrebarea 9 {#raspuns-9}

*Ce e T_g și de ce contează la dezlipire?*

Temperatura de tranziție vitroasă a rășinii epoxidice (tipic 130–180 °C): peste ea, rășina se înmoaie, iar adezivul de sub pad ține mult mai slab. La lipire ești mult peste T_g, deci căldura prelungită și forța mecanică pot ridica pad-ul.

### A.10 Întrebarea 10 {#raspuns-10}

*Ai rupt pad-ul unui pin, dar pista care pleacă de la el e intactă. Cum repari și cum verifici?*

Răzuiești masca de pe pistă lângă pad, o cositorești și lipești un fir scurt de la pinul componentei la pistă. Verifici continuitatea de la pin la capătul îndepărtat al pistei și lipsa scurtcircuitului cu pinii vecini.

### A.11 Întrebarea 11 {#raspuns-11}

*De ce o placă reparată trebuie notată în jurnal?*

E o configurație diferită de placa originală (un drum nou, alte caracteristici electrice). Fără notă, o diferență de comportament față de placa golden pare un mister, nu o consecință explicabilă.

---

- ⬅️ [Sesiunea 15: Vârfuri, temperatură și masă termică](/ro/sessions/embedded-hil/session-15)
- ➡️ **Sesiunea următoare:** [Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului](/ro/sessions/embedded-hil/session-17)
