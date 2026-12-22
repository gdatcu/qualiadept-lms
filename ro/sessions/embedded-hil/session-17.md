---
title: "Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului"
description: "organizezi bancul pe zone și explici rolul covorului AS12 (antistatic, nu ESD legat la masă); explici penseta și cleștele ca pârghii: când reduc forța și c"
---

# Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-17.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-17-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- organizezi bancul pe **zone** și explici rolul covorului AS12 (antistatic, nu ESD legat la masă);
- explici penseta și cleștele ca **pârghii**: când reduc forța și când o multiplică;
- calculezi **cuplul** (τ = F · r) și alegi profilul corect de șurubelniță ca să eviți ieșirea din cap (cam-out);
- tratezi ventilația ca **bilanț de masă** și calculezi concentrația de regim a fumului;
- explici de ce, la plumb, calea reală de expunere e **ingestia** și aplici regulile de igienă;
- gestionezi deșeurile și aplici rutina de început și de sfârșit de sesiune.
:::

Uneltele mici par banale până când una dintre ele strică o placă: o pensetă metalică care scurtcircuitează doi pini, un clește care aruncă un capăt de pin în ochi, o șurubelniță care rotunjește capul unui șurub. Capitolul tratează fiecare sculă din inventar ca pe un mic sistem fizic: o **pârghie**, un **cuplu**, un **material**. Partea finală e despre ce rămâne pe banc după lipire: plumbul și fumul de flux, cu fizica ventilației.

> **📋 Sursa datelor**
>
> **Covorul Velleman AS12** (550 × 350 mm, model confirmat de tine): fișa produsului dă rezistență la căldură **până la 500 °C**, **5 zone magnetice**, compartimente pentru șuruburi, suprafață antiderapantă și „anti-glue”, mai multe suporturi de scule, greutate **700 g**, material **„silicon antistatic”**. **Setul GOOBAY 42933:** din inventarul tău, **26 de biți**; nu am găsit fișa tehnică publică a codului, deci profilele și dimensiunile exacte le verifici pe cutie. **Cleștele sfic de 120 mm** și **pensetele ESD** nu au fișe în inventar; valorile de forță și de rezistență sunt **ilustrative**. Modelele de ventilație sunt **ilustrative** (tendințe, nu concentrații reale).

**🆕 Concepte noi:** organizarea bancului în zone · materialul antistatic vs disipativ cu împământare · siliconul ca suprafață care nu se umezește · pârghia și raportul brațelor · pârghia care multiplică și pârghia care reduce forța · presiunea pe muchie (forfecarea) · tăierea plată (flush) · duritatea materialelor · cuplul τ = F · r · profilele de cap de șurub și ieșirea din cap (cam-out) · ventilația ca bilanț de masă · numărul de schimburi de aer · concentrația de regim · căile de expunere la plumb · deșeurile periculoase

> 💡 Știai că? Această sesiune este **Capitolul 2.5** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Bancul**

## Capitolul 1: Organizarea în zone {#capitolul-1}

![Fig. 1 — Un exemplu de organizare a mesei de lucru, văzută de sus (pentru o persoană dreaptace)](/images/sessions/embedded-hil/m2/fig97_bancul.png)
<span class="image-caption">**Fig. 1** — Un exemplu de organizare a mesei de lucru, văzută de sus (pentru o persoană dreaptace)</span>

| Zona | Ce stă acolo | De ce |
|---|---|---|
| **lucru** (centru) | covorul, placa, componenta pe care o lipești | aici e căldura și aici e fluxul; nimic altceva |
| **letconul** (partea mâinii dominante) | suportul, lâna de alamă, cablul dus spre margine | nu treci cu mâna peste vârf; cablul nu trece prin zona de lucru ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)) |
| **fumul** (lateral, opus feței) | ventilatorul care trage fumul | secțiunea 9 |
| **consumabile** (partea cealaltă) | fludor, flux, tresă, pensete, clește | la îndemână, fără să treci peste letcon |
| **măsură** | UT139C | departe de antena ESP32 ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)) și de vârful fierbinte |
| **depozitare** (spate) | pungile plăcilor, cutiile de componente | plăcile stau în pungi când nu lucrezi ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)) |
| **în afara mesei** | mâncare, băutură, laptopul | plumbul (secțiunea 10) și stropii de flux |

::: danger ⚠️ Suportul letconului

Inventarul tău nu listează un suport separat. Verifică dacă setul HS-02A are unul. Letconul fierbinte stă **mereu** în suport, nu culcat pe covor: un vârf de 350 °C care se rostogolește atinge cablul, mâna sau o pungă de plastic.

:::

## Capitolul 2: Covorul Velleman AS12 {#capitolul-2}

### 2.1 Ce spune fișa

| Specificație (fișa AS12) | Valoare | Ce înseamnă pe banc |
|---|---|---|
| rezistență la căldură | până la 500 °C | peste temperatura maximă a letconului (450 °C, [Sesiunea 13](/ro/sessions/embedded-hil/session-13)): o picătură de aliaj sau vârful atins din greșeală nu îl ard |
| material | „silicon antistatic” | vezi [Sesiunea 14](/ro/sessions/embedded-hil/session-14): nu e același lucru cu o suprafață ESD legată la masă |
| anti-glue | aliajul și fluxul nu se lipesc | siliconul are energie de suprafață mică, deci aliajul nu-l umezește (unghi de contact mare, [Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| 5 zone magnetice, compartimente | șuruburile stau pe loc | organizarea la demontarea unei carcase |
| dimensiuni, greutate | 550 × 350 mm, 700 g | nu alunecă, dar nu e o suprafață de tăiere |

### 2.2 Corecție: „antistatic” nu înseamnă „ESD cu împământare”

În [Sesiunea 6](/ro/sessions/embedded-hil/session-6) am tratat covorul ca izolator, pe baza descrierii lui ca „covor siliconic de reparații”. Fișa AS12 îl descrie ca fiind din **silicon antistatic**, iar unii vânzători îl numesc chiar „ESD safe”. Diferența contează:

| Termen | Ce înseamnă | Exemplu |
|---|---|---|
| **antistatic** (low-charging) | materialul **generează puțină sarcină** la frecare (efectul triboelectric, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)) | punga roz ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)) |
| **disipativ, legat la masă** | materialul **scurge sarcina** controlat (10⁴–10¹¹ Ω, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)) spre un punct de împământare | covor ESD cu buton de împământare, legat la o bornă |
| **izolator** | materialul ține sarcina pe loc | plastic obișnuit |

Fișa AS12 **nu dă o rezistivitate** și covorul **nu are un punct de împământare**. Un covor antistatic nelegat la masă reduce sarcina generată pe el, dar nu are pe unde s-o scurgă. Concluzia practică rămâne aceeași ca în [Sesiunea 6](/ro/sessions/embedded-hil/session-6): **e o suprafață bună de lucru, nu înlocuiește rutina ESD** (descărcarea pe conectorul USB al plăcii, plăcile ținute de margini, pungile).

> **🔧 Verificare cu UT139C**
>
> Pe Ω, cu vârfurile sondelor apăsate pe covor la 1–2 cm distanță: dacă vezi **OL**, rezistența e peste domeniul aparatului (60 MΩ, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Asta nu deosebește un material disipativ de unul izolator (amândouă pot fi peste 60 MΩ în această geometrie), deci nu dovedește nimic despre ESD. Ce poți observa: că suprafața nu e conductoare, deci nu scurtcircuitează pinii unei plăci puse pe ea.

::: danger ⚠️ Capcană

Covorul nu e o suprafață de tăiere: cleștele sfic și cuțitul îl crestează, iar crestăturile adună resturi de aliaj. Și nu-l curăța cu solvenți agresivi; pentru reziduul de flux ajunge alcoolul izopropilic ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)), cu letconul departe.

:::

---

**📘 Partea B — Pensetele ESD**

## Capitolul 3: Penseta ca pârghie care reduce forța {#capitolul-3}

![Fig. 2 — Stânga: cleștele sfic multiplică forța mâinii. Dreapta: penseta o reduce, în schimbul controlului (valori ilustrative)](/images/sessions/embedded-hil/m2/fig98_parghii.png)
<span class="image-caption">**Fig. 2** — Stânga: cleștele sfic multiplică forța mâinii. Dreapta: penseta o reduce, în schimbul controlului (valori ilustrative)</span>

O **pârghie** e o bară care se rotește în jurul unui punct fix (**articulația**). Echilibrul momentelor (ca la balanța din [Sesiunea 2](/ro/sessions/embedded-hil/session-2), dar cu rotații): forța înmulțită cu distanța până la articulație e aceeași de ambele părți.

```text
F_ieșire · d_ieșire = F_intrare · d_intrare        →        F_ieșire = F_intrare · d_intrare / d_ieșire
```

La pensetă, degetele apasă **mai aproape** de capătul prins decât e vârful (de exemplu 35 mm față de 90 mm). Raportul e subunitar: **la vârf ajunge cam 40 % din forța degetelor**. Pierzi forță, dar câștigi control: o mișcare mare a degetelor devine o mișcare mică și fină a vârfului, deci nu strivești un pin sau o componentă SMD.

## Capitolul 4: Ce face o pensetă „ESD” {#capitolul-4}

Din [Sesiunea 6](/ro/sessions/embedded-hil/session-6): o pensetă **metalică** e conductoare. Dacă atingi cu ea un pin în timp ce tu și placa sunteți la potențiale diferite, descărcarea trece direct prin pensetă și prin pin. O pensetă ESD e fie dintr-un material **disipativ**, fie metalică acoperită cu un strat disipativ, ca sarcina să plece **încet**.

| Situație | Penseta potrivită | De ce |
|---|---|---|
| manipulezi o placă sau componente sensibile | ESD | descărcare controlată ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)) |
| ții un pin sau un fir în timpul lipirii | una cu vârf **metalic** rezistent la căldură | stratul disipativ sau plasticul se pot topi la 350 °C |
| lucrezi lângă pini alimentați | nicio pensetă metalică | risc de scurtcircuit (EOS, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)) |

::: danger ⚠️ Verifică setul de 6 pensete

Seturile „ESD” combină adesea pensete cu acoperire disipativă și pensete din oțel inoxidabil simple. Uită-te la fiecare: vârful e acoperit, mat, colorat (disipativ) sau metal lucios? Testul cu UT139C din [Sesiunea 6](/ro/sessions/embedded-hil/session-6) (Ω între vârfuri: o pensetă metalică arată câțiva ohmi, una disipativă arată OL pe domeniul aparatului) le separă rapid. Marchează-le (o bandă colorată pe mâner) ca să nu le încurci.

:::

---

**📘 Partea C — Cleștele sfic**

## Capitolul 5: Pârghia care multiplică forța {#capitolul-5}

La cleștele sfic, mâna apasă **departe** de articulație (~90 mm), iar tăișul e **aproape** (~12 mm). Raportul e 90 / 12 = **7,5**: o strângere de 20 N devine ~150 N la tăiș (figura de mai sus; valori ilustrative pentru un clește de 120 mm).

### 5.1 De ce taie: presiunea pe muchie

**Presiunea** e forța împărțită la suprafața pe care apasă (unitate: pascal, 1 Pa = 1 N/m²; 1 MPa = 1 N/mm²):

```text
p = F / A
```

Muchia tăișului e foarte subțire, deci suprafața de contact e minusculă. Cu 150 N pe ~0,02 mm², presiunea ajunge la ~7 500 MPa (ilustrativ), mult peste ce suportă cuprul sau alama unui terminal (de ordinul sutelor de MPa). Metalul cedează și se separă: **forfecarea**.

::: tip 💡 Analogia QualiAdept: cuțitul și lingura

Cu aceeași forță, un cuțit taie o roșie, iar o lingură doar o strivește. Diferența nu e forța, ci suprafața pe care se împarte. Muchia cleștelui e „cuțitul”.

:::

### 5.2 Tăierea plată (flush) și duritatea

- **Tăierea plată:** cleștele sfic de electronică are de obicei o față plană și una teșită. Fața plană spre placă lasă capătul terminalului aproape la nivelul lipiturii, fără vârf ascuțit. Fața teșită spre placă lasă un mic vârf.
- **Duritatea:** tăișurile au o duritate mare, dar sunt subțiri. Pe metale moi (cupru, alamă, terminale de componente) rezistă ani. Pe **oțel dur** (sârmă de arc, cuie, corzi de chitară) se ciobesc. Cleștele sfic de electronică nu e pentru oțel.

::: danger ⚠️ Capătul tăiat zboară

Energia elastică acumulată în terminal până la rupere se eliberează brusc, iar capătul zboară cu viteză. **Ochelari** ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) sau, cel puțin, ține degetul pe capătul care cade și îndreaptă cleștele în jos, spre masă. Nu tăia cu placa ridicată în dreptul feței.

:::

> **🔧 Barele de pini nu se taie la lungime cu sficul pe placă**
>
> Pinii barelor de pini pentru ESP32 au lungimea standard și **nu se scurtează** după lipire (intră în breadboard). Cleștele sfic îl folosești pentru terminalele componentelor THT (rezistori, LED-uri) **după** lipire și, dacă e cazul, pentru a tăia o bară mai lungă la numărul de pini dorit, între doi pini, **înainte** de lipire ([Sesiunea 18](/ro/sessions/embedded-hil/session-18)).

---

**📘 Partea D — Șurubelnițele GOOBAY**

## Capitolul 6: Cuplul {#capitolul-6}

![Fig. 3 — Stânga: cuplul ca forță ori braț. Dreapta: profilele uzuale de cap de șurub (schematic)](/images/sessions/embedded-hil/m2/fig99_surubelnita.png)
<span class="image-caption">**Fig. 3** — Stânga: cuplul ca forță ori braț. Dreapta: profilele uzuale de cap de șurub (schematic)</span>

O șurubelniță transformă o forță tangențială a degetelor într-o **rotație**. Mărimea care descrie „cât de tare rotește” e **cuplul** (momentul forței):

```text
τ = F · r        [N·m]
```

Se citește „tau egal F ori r” (τ e aceeași literă ca la constanta de timp din [Sesiunea 6](/ro/sessions/embedded-hil/session-6), altă mărime). **r** e brațul: distanța de la axă la locul unde apeși. Un mâner de precizie are raza mică (~6 mm): cu 20 N obții ~**0,12 N·m**, ordinul de mărime potrivit pentru șuruburile mici din electronică (valoare ilustrativă). Un mâner mare de atelier, cu aceeași forță, dă de câteva ori mai mult și rupe ușor un șurub M2 sau filetul dintr-o carcasă de plastic.

::: info 🧠 Șurubelnița mică e o limită de cuplu

Mânerul subțire al unei șurubelnițe de precizie nu e doar „mai mic”: e o **limitare naturală a cuplului**, ca limita de putere a letconului ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)). Dacă un șurub nu se mișcă, nu pui o șurubelniță mai mare: verifici întâi dacă ai profilul corect și dacă nu există un șurub ascuns (sub o etichetă sau un picior de cauciuc).

:::

## Capitolul 7: Profilul corect: ieșirea din cap (cam-out) {#capitolul-7}

Când bitul nu se potrivește exact cu capul șurubului, contactul se face pe o suprafață mică, iar o parte din forță împinge bitul **afară** din cap, în lungul axei. Fenomenul se numește **ieșire din cap** (cam-out): bitul sare și rotunjește capul.

| Profil | Notare | Ce reții |
|---|---|---|
| drept | SL + lățimea în mm | alunecă ușor; lama cât mai lată care intră |
| Phillips | PH000 … PH2 | proiectat să iasă din cap la cuplu mare |
| Pozidriv | PZ0 … PZ2 | are liniuțe suplimentare pe cap; **PH și PZ nu sunt interschimbabile** (rotunjești capul) |
| Torx | T5 … T20 | transmite cuplul cel mai bine; dimensiunea trebuie să fie exactă |
| hexagon (inbus) | H1,5 … H4 | dimensiunea exactă, altfel rotunjești interiorul |
| Tri-Wing | Y0, Y1 | apare la electronice de consum, ca să descurajeze deschiderea |

**Regulile:** alegi bitul care umple complet capul, apeși axial (în lungul șurubului) în timp ce rotești, iar la primul semn că bitul alunecă te oprești și verifici profilul. Șuruburile scoase merg în compartimentele sau pe zonele magnetice ale covorului, în ordinea în care le-ai scos.

::: danger ⚠️ Capcană

Setul GOOBAY 42933 are, după inventar, 26 de biți. Ce profile și ce dimensiuni conține verifici pe cutie: notează-le în checklist, ca să știi din start dacă îți lipsește un profil (de exemplu Tri-Wing sau Torx foarte mic).

:::

::: danger ⚠️ Nu deschide surse și încărcătoare

Șurubelnițele de precizie îți permit să deschizi aproape orice. Regula din [Sesiunea 6](/ro/sessions/embedded-hil/session-6) rămâne: **nu deschidem încărcătoare, surse sau aparate legate la priză**. Condensatoarele lor pot rămâne încărcate după deconectare.

:::

---

**📘 Partea E — Igiena plumbului și a fumului**

## Capitolul 8: Fumul de flux: ventilația ca bilanț {#capitolul-8}

Fumul vizibil la lipire e **flux evaporat și descompus** ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)), nu plumb. E iritant pentru ochi și căi respiratorii. Cât rămâne în aerul camerei se poate descrie cu un bilanț identic cu cel al condensatorului ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)) și al vârfului ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)): fumul intră cu un debit G, iar ventilația îl scoate proporțional cu cât fum este în cameră.

```text
V · dC/dt = G − Q · C        →        C(t) = (G / Q) · (1 − e^(−t/τ)),   τ = V / Q
```

| Simbol | Ce e |
|---|---|
| C | concentrația de fum în cameră |
| V | volumul camerei (m³) |
| G | cât fum produci pe unitatea de timp |
| Q | debitul de aer proaspăt (m³/oră) |
| Q / V | numărul de **schimburi de aer pe oră** |

![Fig. 4 — Stânga: concentrația medie în cameră pentru trei niveluri de ventilație. Dreapta: concentrația la nivelul feței scade puternic cu distanța și cu un curent de aer lateral (ilustrativ)](/images/sessions/embedded-hil/m2/fig100_ventilatie.png)
<span class="image-caption">**Fig. 4** — Stânga: concentrația medie în cameră pentru trei niveluri de ventilație. Dreapta: concentrația la nivelul feței scade puternic cu distanța și cu un curent de aer lateral (ilustrativ)</span>

**Ce arată modelul:**

- **Concentrația de regim** e G / Q: dacă dublezi ventilația, o înjumătățești. Cu geamul închis (~0,5 schimburi pe oră), concentrația continuă să crească ore întregi.
- Mai important decât media din cameră e **ce ajunge la fața ta**. Fumul urcă în coloană deasupra vârfului; dacă te apleci deasupra lui, respiri direct din coloană. Un ventilator mic care trage fumul **lateral** și distanța de ~20 cm reduc mult ce respiri.

> **🔧 Ventilația pe bancul tău**
>
> - Aerisește camera înainte și după sesiune; în timpul lucrului, un geam întredeschis.
> - Un ventilator mic, așezat lateral, care trage fumul **dinspre tine**, nu care îl suflă spre tine.
> - Nu te apleca deasupra vârfului; dacă ai nevoie să vezi mai bine, îmbunătățește iluminarea sau folosește o lupă, nu apropia fața.
> - Un absorbant de fum cu filtru de cărbune activ (nu e în inventar) ajută la sesiuni lungi.

## Capitolul 9: Plumbul: calea reală e ingestia {#capitolul-9}

![Fig. 5 — Calea principală de expunere la plumb la lipirea manuală și barierele care o întrerup](/images/sessions/embedded-hil/m2/fig101_plumb.png)
<span class="image-caption">**Fig. 5** — Calea principală de expunere la plumb la lipirea manuală și barierele care o întrerup</span>

Plumbul fierbe la peste 1 700 °C; la 300–350 °C presiunea lui de vapori e neglijabilă, deci **nu respiri plumb** la lipirea manuală (ce respiri e fluxul, secțiunea 8). Riscul real e **ingestia**: particule și resturi de aliaj ajung pe degete, apoi pe mâncare, pe cană, pe telefon sau pe față ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)).

| Regulă | Ce întrerupe |
|---|---|
| **spălat pe mâini** cu apă și săpun după fiecare sesiune (și înainte de mâncare) | drumul degete → gură |
| **nimic de mâncat sau de băut pe masa de lucru** | contaminarea alimentelor |
| telefonul și laptopul în afara zonei de lipire | obiectele pe care le atingi des și apoi le duci la față |
| **nu sufli** resturile de pe masă și nu le ștergi cu mâna; le aduni cu un șervețel umed | împrăștierea particulelor |
| copiii și animalele departe de banc și de consumabile | cei mai sensibili la plumb |
| mănuși de unică folosință la curățări mai mari | contactul prelungit |

::: details 🔬 Persoanele cele mai sensibile

Copiii și persoanele însărcinate sunt mai sensibile la expunerea la plumb. În casele unde sunt, consumabilele cu plumb se păstrează închise și sus, iar zona de lucru se curăță după fiecare sesiune. Dacă ai îngrijorări legate de expunere, discută cu un medic; un test de plumbemie e o analiză de sânge obișnuită.

:::

## Capitolul 10: Deșeurile {#capitolul-10}

- **Resturile de aliaj, tresa folosită, șervețelele cu flux și aliaj** conțin plumb: le strângi într-un borcan sau o pungă închisă, separat de gunoiul menajer, și le predai la un punct de colectare a deșeurilor periculoase sau electronice.
- **Plăcile vechi și componentele stricate** merg la colectarea de deșeuri electronice (DEEE).
- **Bateriile** (de exemplu cele AA ale UT139C) merg la punctele de colectare a bateriilor.
- **Alcoolul izopropilic** se păstrează închis, departe de vârful fierbinte și de surse de foc ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)).

## Capitolul 11: Rutina de început și de sfârșit de sesiune {#capitolul-11}

| Moment | Pași |
|---|---|
| **înainte** | aerisești · covorul curat · letconul în suport, cablul la margine · ventilatorul pornit · ochelari · plăcile scoase din pungi doar când lucrezi pe ele · verifici vârful ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) și starea sondelor UT139C ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)) |
| **în timpul lucrului** | nimic de mâncat sau băut pe masă · fața departe de fum · cleștele îndreptat în jos · letconul înapoi în suport după fiecare lipitură |
| **după** | vârful cositorit generos, letconul oprit ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) · resturile de aliaj și tresa în recipientul închis · masa ștearsă cu un șervețel umed · **mâinile spălate** · plăcile înapoi în pungi · notezi sesiunea în jurnal |

## Capitolul 12: Pe banc și unghiul QA {#capitolul-12}

> **🔧 Pe banc: verificări de făcut o singură dată**
>
> | Verificare | Ce faci | Ce notezi |
> |---|---|---|
> | 1. Covorul | Citești eticheta (model, marcaje); încerci o picătură de aliaj pe un colț. | AS12; aliajul nu se lipește (anti-glue, unghi de contact mare) |
> | 2. Pensetele | Cele 6 pensete pe Ω, între vârfuri (letconul oprit, nicio placă alimentată). | care sunt metalice (câțiva Ω) și care disipative (OL); le marchezi |
> | 3. Cleștele | Tai un terminal de rezistor cu fața plană spre „placă” (o bucată de carton), apoi cu cea teșită. | diferența de capăt rămas; ochelari în timpul testului |
> | 4. Biții | Inventariezi biții din setul GOOBAY 42933 (profil + dimensiune). | lista în checklist; ce îți lipsește |
> | 5. Bancul | Aranjezi masa după figura din secțiunea 1 și faci o sesiune de probă de 10 minute. | ce trebuie mutat; unde merge fumul (urmărește-l cu privirea) |

#### 🕵️ Ochiul de Tester

- **Mediul de test e parte din rezultat.** Un banc dezordonat produce defecte care nu țin de circuit: o pensetă metalică care atinge doi pini, un fir care trage de o placă, o sondă pusă pe altă bornă. E echivalentul unui mediu de test partajat și necontrolat, unde un test pică din cauza altui test.
- **Verifică afirmațiile din specificații, nu eticheta comercială.** „ESD safe” în descrierea unui vânzător și „silicon antistatic” în fișa producătorului nu sunt aceeași afirmație, iar niciuna nu e o rezistivitate măsurată. La fel cu un API documentat „thread-safe” fără să spună în ce condiții: te întrebi ce garantează concret și cum ai verifica.
- **Instrumentul potrivit și limita lui naturală.** Șurubelnița mică limitează cuplul, penseta limitează forța, limita de putere a letconului limitează PWM-ul. Uneltele bune au limite care te protejează de propriile greșeli, ca rate limiting-ul sau timeout-urile unui client HTTP.
- **Checklist-ul de început și de sfârșit e un fixture.** Rutina din secțiunea 11 e setup și teardown: fiecare sesiune pornește din aceeași stare și se termină lăsând bancul curat pentru următoarea. Fără teardown, sesiunea următoare moștenește resturile celei de azi (aliaj pe masă, vârf oxidat, o placă scoasă din pungă).

## Capitolul 13: Recapitulare și verificare 🎯 {#capitolul-13}

### 13.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Zonele bancului | lucru, letcon, fum, consumabile, măsură, depozitare | nimic de mâncat pe masă | [Capitolul 7](#capitolul-7) |
| Covorul AS12 | termorezistent, anti-glue, magnetic | 500 °C; 550 × 350 mm; „silicon antistatic” | [Capitolul 2](#capitolul-2) |
| Antistatic vs ESD legat la masă | generează puțină sarcină vs scurge sarcina | AS12 nu are rezistivitate dată, nici împământare | [Capitolul 2](#capitolul-2) |
| Pârghia | momentele se egalează | F_ieșire = F_intrare · d_intrare / d_ieșire | [Capitolul 5](#capitolul-5) |
| Penseta | reduce forța, crește controlul | ~0,4 × forța degetelor (ilustrativ) | [Capitolul 4](#capitolul-4) |
| Penseta ESD | descărcare controlată | metalică ≈ câțiva Ω; disipativă: OL pe UT139C | [Capitolul 4](#capitolul-4) |
| Cleștele sfic | multiplică forța; presiune mare pe muchie | ×7,5 (ilustrativ); p = F/A; nu pe oțel | [Capitolul 5](#capitolul-5) |
| Cuplul | forța ori brațul | τ = F · r; precizie ~0,1 N·m | [Capitolul 6](#capitolul-6) |
| Profilele | bitul trebuie să umple capul | PH ≠ PZ; cam-out = cap rotunjit | [Capitolul 6](#capitolul-6) |
| Ventilația | bilanț ca la RC | C = (G/Q)·(1 − e^(−t·Q/V)); regim G/Q | [Capitolul 8](#capitolul-8) |
| Plumbul | riscul e ingestia, nu vaporii | mâini spălate, nimic de mâncat pe masă | [Capitolul 9](#capitolul-9) |
| Deșeurile | separat, la colectare | aliaj și tresă: periculoase; plăci: DEEE | [Capitolul 10](#capitolul-10) |

### 13.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce letconul stă pe partea mâinii dominante, iar consumabilele pe partea opusă? [→ răspuns](#raspuns-1)

2\. Fișa covorului spune „silicon antistatic”. De ce nu înlocuiește un covor ESD? [→ răspuns](#raspuns-2)

3\. De ce aliajul topit nu se lipește de covorul de silicon? [→ răspuns](#raspuns-3)

4\. Cleștele are mânerul la 80 mm de articulație și tăișul la 10 mm. Ce forță ajunge la tăiș dacă strângi cu 25 N? [→ răspuns](#raspuns-4)

5\. Aceeași forță de 200 N pe o muchie de 0,05 mm². Ce presiune rezultă? [→ răspuns](#raspuns-5)

6\. De ce penseta are degetele mai aproape de articulație decât vârful și de ce e un avantaj? [→ răspuns](#raspuns-6)

7\. Cum deosebești cu UT139C o pensetă metalică de una disipativă? [→ răspuns](#raspuns-7)

8\. Apeși tangențial cu 15 N pe un mâner cu raza de 8 mm. Ce cuplu obții? [→ răspuns](#raspuns-8)

9\. De ce nu folosești un bit PH pe un șurub PZ? [→ răspuns](#raspuns-9)

10\. Dacă dublezi debitul de aer proaspăt, ce se întâmplă cu concentrația de regim a fumului și cu timpul în care se atinge? [→ răspuns](#raspuns-10)

11\. Care e calea principală de expunere la plumb la lipirea manuală și cum o întrerupi? [→ răspuns](#raspuns-11)

12\. Unde ajung tresa folosită și resturile de aliaj? [→ răspuns](#raspuns-12)

### 13.3 Ce urmează

În [Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția](/ro/sessions/embedded-hil/session-18) folosești direct ce ai învățat aici.

## Capitolul Bonus: Unealta greșită și praful dus acasă 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Bancul și sculele par partea cea mai banală a cursului. Totuși, un șurub ales „după ochi” și praful dus acasă pe haine au produs incidente documentate oficial. Primul arată ce se întâmplă când alegi o piesă de schimb fără verificare. Al doilea arată de ce, la plumb, contează mâinile și hainele, nu fumul.
:::

### B.1 British Airways, zborul 5390 (10 iunie 1990)

Un BAC One-Eleven al British Airways urca deasupra localității Didcot, în drum de la Birmingham spre Malaga. La circa 17 300 de picioare (5,3 km), **parbrizul din stânga**, înlocuit chiar înainte de zbor, a fost smuls de presiunea din cabină. Comandantul a fost aspirat pe jumătate afară și a fost ținut de echipajul de cabină, iar copilotul a aterizat în siguranță la Southampton.

Raportul AAIB (biroul britanic de investigații) arată că, din cele **90 de șuruburi** de fixare, **84 aveau diametrul mai mic** decât cel specificat. Înlocuirea, o sarcină critică pentru siguranță, fusese făcută de o singură persoană, care purta și întreaga responsabilitate pentru calitate, iar montajul nu a fost testat până când avionul nu a decolat cu pasageri.

Raportul menționează practici de lucru necorespunzătoare și **echipament nepotrivit**. Printre recomandări: folosirea ochelarilor de corecție, dacă sunt prescriși.

**Legătura cu sesiunea:** profilul și dimensiunea sculei și a șurubului (Capitolele 6–7) și organizarea bancului pe zone, cu piese etichetate (Capitolul 1).

**Lecția pentru tester:** Piesele „care arată la fel” nu sunt neapărat la fel. Verifică codul sau dimensiunea cu un instrument, nu după ochi, iar pentru o sarcină critică cere o a doua verificare, independentă, înainte de folosire.

*Surse:* [AAIB, „Aircraft Accident Report 1/92: BAC One-Eleven, G-BJRT, over Didcot, Oxfordshire on 10 June 1990” — rezumat](https://assets.publishing.service.gov.uk/media/5422fca4ed915d13710008dd/Summary__AAR_1-1992_BAC_One-Eleven__G-BJRT_05-92.pdf)

### B.2 Plumbul adus acasă de la reciclarea electronicelor (Ohio, 2010–2012)

CDC a publicat în 2015 investigația a două cazuri de intoxicație cu plumb la doi copii din aceeași familie din Cincinnati. În iunie 2010, un copil de 1 an și unul de 2 ani au fost depistați la un screening de rutină cu **plumbemii de 18 și 14 µg/dL**.

Tatăl lucra la o firmă de **reciclare a deșeurilor electronice**, unde spărgea tuburi catodice, **fără echipament de protecție**. Familia a spus că în părul lui se vedea des praf și că copiii îl atingeau des pe păr; el se juca cu ei când ajungea acasă. Plumbemia tatălui era de 25 µg/dL. În casă s-a găsit praf cu plumb pe podea, dar nu și vopsea cu plumb.

După ce tatăl a schimbat locul de muncă, plumbemiile copiilor au scăzut în trei luni la 8,7 și 7,9 µg/dL.

**Legătura cu sesiunea:** la fludorul cu plumb, calea reală de expunere e **ingestia**, prin mâini, haine și suprafețe (Capitolul 9), nu fumul. Spălatul pe mâini, bancul curat și faptul că nu mănânci la banc sunt regulile care contează.

**Lecția pentru tester:** Riscul care contează nu e întotdeauna cel care se vede (fumul), ci cel care se transportă pe nevăzute (praful). Un test bun al rutinei de igienă se uită la ce pleacă de la banc odată cu tine.

*Surse:* [N. Newman et al., „Investigation of Childhood Lead Poisoning from Parental Take-Home Exposure from an Electronic Scrap Recycling Facility — Ohio, 2012”, MMWR 64(27), 2015](https://www.cdc.gov/mmwr/preview/mmwrhtml/mm6427a3.htm)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce letconul stă pe partea mâinii dominante, iar consumabilele pe partea opusă?*

Ca să nu treci niciodată cu mâna sau cu mâneca peste vârful fierbinte când iei fludorul, fluxul sau penseta, iar cablul letconului să nu traverseze zona de lucru.

### A.2 Întrebarea 2 {#raspuns-2}

*Fișa covorului spune „silicon antistatic”. De ce nu înlocuiește un covor ESD?*

Antistatic înseamnă că materialul generează puțină sarcină la frecare. Un covor ESD e disipativ și legat la masă, ca să scurgă sarcina. AS12 nu are rezistivitate specificată și nici punct de împământare, deci rutina ESD din [Sesiunea 6](/ro/sessions/embedded-hil/session-6) rămâne necesară.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce aliajul topit nu se lipește de covorul de silicon?*

Siliconul are o energie de suprafață mică: aliajul nu-l umezește, iar unghiul de contact e mare ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)). E proprietatea „anti-glue” din fișă.

### A.4 Întrebarea 4 {#raspuns-4}

*Cleștele are mânerul la 80 mm de articulație și tăișul la 10 mm. Ce forță ajunge la tăiș dacă strângi cu 25 N?*

F = 25 × 80 / 10 = **200 N**.

### A.5 Întrebarea 5 {#raspuns-5}

*Aceeași forță de 200 N pe o muchie de 0,05 mm². Ce presiune rezultă?*

p = 200 N / 0,05 mm² = **4 000 N/mm² = 4 000 MPa**.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce penseta are degetele mai aproape de articulație decât vârful și de ce e un avantaj?*

Raportul brațelor e subunitar, deci forța la vârf e mai mică decât cea a degetelor. Pierzi forță, dar câștigi control fin: nu strivești pinii sau componentele mici.

### A.7 Întrebarea 7 {#raspuns-7}

*Cum deosebești cu UT139C o pensetă metalică de una disipativă?*

Pe Ω, între vârfuri: cea metalică arată câțiva ohmi, cea disipativă arată OL (rezistența e peste domeniul aparatului).

### A.8 Întrebarea 8 {#raspuns-8}

*Apeși tangențial cu 15 N pe un mâner cu raza de 8 mm. Ce cuplu obții?*

τ = 15 × 0,008 = **0,12 N·m**.

### A.9 Întrebarea 9 {#raspuns-9}

*De ce nu folosești un bit PH pe un șurub PZ?*

Profilele diferă (PZ are liniuțe suplimentare și flancuri diferite); bitul nu umple capul, contactul e mic, apare ieșirea din cap (cam-out) și rotunjești capul șurubului.

### A.10 Întrebarea 10 {#raspuns-10}

*Dacă dublezi debitul de aer proaspăt, ce se întâmplă cu concentrația de regim a fumului și cu timpul în care se atinge?*

Concentrația de regim G/Q se **înjumătățește**, iar constanta de timp τ = V/Q se înjumătățește și ea: camera ajunge mai repede la un nivel mai mic.

### A.11 Întrebarea 11 {#raspuns-11}

*Care e calea principală de expunere la plumb la lipirea manuală și cum o întrerupi?*

Ingestia: resturi de aliaj pe degete, apoi pe mâncare sau pe față. O întrerupi spălându-te pe mâini după fiecare sesiune, fără mâncare și băutură pe masă și ținând telefonul în afara zonei de lipire.

### A.12 Întrebarea 12 {#raspuns-12}

*Unde ajung tresa folosită și resturile de aliaj?*

Într-un recipient închis, separat de gunoiul menajer, apoi la un punct de colectare a deșeurilor periculoase sau electronice.

---

- ⬅️ [Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor](/ro/sessions/embedded-hil/session-16)
- ➡️ **Sesiunea următoare:** [Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția](/ro/sessions/embedded-hil/session-18)
