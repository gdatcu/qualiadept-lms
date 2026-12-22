---
title: "Sesiunea 15: Vârfuri, temperatură și masă termică"
description: "explici ce trebuie încălzit de fapt într-o îmbinare: masa termică a pinului, a pad-ului și a planului de masă; calculezi cât scade temperatura vârfului la "
---

# Sesiunea 15: Vârfuri, temperatură și masă termică

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-15.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-15-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce trebuie încălzit de fapt într-o îmbinare: **masa termică** a pinului, a pad-ului și a planului de masă;
- calculezi cât scade temperatura vârfului la contact (**bilanțul de energie**, temperatura de echilibru);
- explici **rezistența termică de contact** și de ce puntea de aliaj contează mai mult decât temperatura;
- alegi temperatura și vârful după **fereastra de proces** (300–350 °C pentru Sn60/Pb40);
- explici din ce e făcut un vârf, cum **se oxidează** și de ce trebuie **cositorit**;
- alegi între burete umed și lână de alamă și aplici rutina de îngrijire a vârfului.
:::

În [Sesiunea 13](/ro/sessions/embedded-hil/session-13) am văzut că letconul ține la consemn **interiorul vârfului**. În [Sesiunea 14](/ro/sessions/embedded-hil/session-14), că aliajul umezește doar suprafețe **curate** și **peste 190 °C**. Capitolul acesta leagă cele două: cum ajunge căldura din vârf în îmbinare, de ce aceeași temperatură setată merge perfect pe un pin și deloc pe altul, cum alegi temperatura și vârful și cum îți păstrezi vârful în viață. Ideea centrală: **la lipire, contactul termic contează mai mult decât temperatura**.

> **📋 Sursa datelor**
>
> Funcțiile HS-02A (somn cu timp și temperatură, oprire automată, vârfuri originale K, KU, JS, I, C2, B) vin din **manualul HS-02A / HS-02B**, ca în [Sesiunea 13](/ro/sessions/embedded-hil/session-13). Construcția vârfurilor (miez de cupru, placare cu fier, crom sau nichel pe corp) e cea **tipică** a vârfurilor de letcon; FNIRSI nu publică secțiunea vârfurilor sale. Capacitățile termice, rezistențele de contact, durata de viață a fluxului, energia de activare a oxidării și cantitatea de apă evaporată din burete sunt **valori ilustrative**, alese să arate ordinele de mărime; ce se întâmplă pe bancul tău verifici cu experimentele din secțiunea 10. Căldura latentă de vaporizare a apei (~2 260 J/g) e o constantă de manual.

**🆕 Concepte noi:** masa termică a îmbinării · bilanțul de energie la contact (temperatura de echilibru) · planul de masă ca radiator · rețeaua termică cu două noduri · rezistența termică de contact · puntea de aliaj · aria de contact · fereastra de proces · alegerea vârfului după masa termică · construcția vârfului: cupru, fier, crom · dizolvarea fierului (eroziunea) · oxidarea vârfului și vârful „mort” · cositorirea vârfului · curățarea umedă și uscată, șocul termic · căldura latentă de vaporizare · rutina de îngrijire a vârfului

> 💡 Știai că? Această sesiune este **Capitolul 2.3** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Masa termică a îmbinării**

## Capitolul 1: Ce trebuie încălzit, de fapt {#capitolul-1}

Când atingi o îmbinare, vârful nu încălzește doar pinul. Încălzește tot ce e legat termic de el: pinul, pad-ul, pista și, dacă pad-ul e legat la **planul de masă** (o suprafață mare de cupru, de obicei GND), tot planul. Capacitatea termică totală a acestor piese, din [Sesiunea 13](/ro/sessions/embedded-hil/session-13) (C_th = m · c), o notăm **C_j** (j de la joint, „îmbinare”).

![Fig. 1 — Stânga: capacitatea termică a câtorva îmbinări, față de cea a vârfului (ilustrativ). Dreapta: simulare cu PID: un pin de bară trece de 190 °C în 0,6 s, unul legat la planul de masă în 7 s](/images/sessions/embedded-hil/m2/fig87_masa_termica.png)
<span class="image-caption">**Fig. 1** — Stânga: capacitatea termică a câtorva îmbinări, față de cea a vârfului (ilustrativ). Dreapta: simulare cu PID: un pin de bară trece de 190 °C în 0,6 s, unul legat la planul de masă în 7 s</span>

::: tip 💡 Analogia QualiAdept: cana și cada

Torni o cană de apă fierbinte într-un pahar și apa rămâne fierbinte. Torni aceeași cană într-o cadă și apa abia se încălzește. Vârful e cana; un pad mic e paharul; un pin legat la planul de masă e cada.

:::

## Capitolul 2: Bilanțul de energie: cât scade vârful la contact {#capitolul-2}

Imaginează-ți întâi că letconul **nu** mai dă putere în momentul contactului. Energia se conservă ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)): căldura pierdută de vârf e câștigată de îmbinare, până când ajung la aceeași temperatură T_eq:

```text
C_vârf · (T_vârf − T_eq) = C_j · (T_eq − T_j)        →        T_eq = (C_vârf · T_vârf + C_j · T_j) / (C_vârf + C_j)
```

Se citește „T echilibru egal media temperaturilor, ponderată cu capacitățile termice”. E media ponderată din [Sesiunea 9](/ro/sessions/embedded-hil/session-9) (curentul mediu ponderat cu timpul), cu altă pondere.

| Îmbinarea (vârf de 2 J/K la 330 °C, piesa la 25 °C) | C_j | T_eq fără putere |
|---|---|---|
| pad SMD mic | 0,005 J/K | ≈ 329 °C: vârful aproape nu simte |
| pin de bară + pad | 0,1 J/K | ≈ 315 °C |
| pin legat la planul de masă | 0,6 J/K | ≈ 260 °C: vârful se prăbușește |

**Cu letconul real**, regulatorul PID ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)) observă scăderea și crește puterea. Figura din dreapta arată simularea: liniile punctate (vârful, adică ce vede senzorul) abia coboară cu câteva grade, deci **afișajul pare liniștit**. Liniile pline (îmbinarea) spun altă poveste: pinul de bară trece de 190 °C în **0,6 s**, cel legat la planul de masă abia în **7 s** și rămâne în jur de **205 °C**, la limita umezirii.

::: info 🧠 Planul de masă e un radiator, nu doar o capacitate

Planul de masă nu doar „înghite” căldură la început: o și **răspândește** continuu pe toată placa, ca un radiator. În simulare asta apare ca o rezistență termică mică spre mediu (R_loss mic). Rezultatul: îmbinarea ajunge la o temperatură de echilibru între vârf și placă, ca la un divizor ([Sesiunea 3](/ro/sessions/embedded-hil/session-3), cu temperaturi în loc de tensiuni). Dacă acel echilibru e sub 190 °C, poți ține vârful cât vrei: aliajul nu va umezi niciodată.

:::

> **🔧 Pe placa ESP32-S3**
>
> Pinii **GND** (și uneori 3V3) ai barelor de pini sunt legați la planuri de cupru; ceilalți GPIO au doar o pistă subțire. La lipirea barelor ([Sesiunea 18](/ro/sessions/embedded-hil/session-18)) vei simți diferența: pinii de GND cer mai mult timp, mai mult flux sau o temperatură puțin mai mare. Ce pini sunt de GND verifici pe schema plăcii (Modulul 4).

---

**📘 Partea B — Cum trece căldura în îmbinare**

## Capitolul 3: Rezistența termică de contact {#capitolul-3}

Între vârf și îmbinare, căldura trece printr-o **rezistență termică de contact R_c**, la fel cum curentul trece prin rezistența contactelor unui fir DuPont ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Avem deci un circuit termic cu trei elemente: vârful (o „sursă” ținută la consemn de PID), R_c și capacitatea C_j a îmbinării.

![Fig. 2 — Stânga: circuitul termic al unei lipituri. Dreapta: timpul până la 190 °C în funcție de rezistența de contact, pentru trei temperaturi ale vârfului (ilustrativ)](/images/sessions/embedded-hil/m2/fig88_contact.png)
<span class="image-caption">**Fig. 2** — Stânga: circuitul termic al unei lipituri. Dreapta: timpul până la 190 °C în funcție de rezistența de contact, pentru trei temperaturi ale vârfului (ilustrativ)</span>

Îmbinarea se încălzește exact ca un condensator printr-un rezistor ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)), cu τ = R_c · C_j. Timpul până la 190 °C, din formula „timp până la prag” din [Sesiunea 11](/ro/sessions/embedded-hil/session-11):

```text
t = R_c · C_j · ln( (T_vârf − T₀) / (T_vârf − 190) )
```

**Ce scade R_c** (din R = ρ · L / A, [Sesiunea 2](/ro/sessions/embedded-hil/session-2), aplicat la căldură):

- **Aria de contact mare.** Un vârf teșit care se sprijină pe lungime pe pin și pad atinge o suprafață de câteva ori mai mare decât vârful unui con fin.
- **Puntea de aliaj.** Un contact metal pe metal „uscat” se atinge doar în câteva puncte microscopice, iar în rest e aer, un izolator. O picătură mică de aliaj topit pusă **între vârf și îmbinare** umple golurile cu metal lichid: R_c scade de zeci de ori.
- **Fluxul și un vârf cositorit.** Oxidul de pe vârf sau de pe pin e și el un izolator termic ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)).

### 3.1 Comparația care contează

|  | Vârf la 330 °C | Vârf la 370 °C |
|---|---|---|
| contact uscat, vârf fin (R_c ≈ 200 K/W) | 15,6 s | 13,0 s |
| punte de aliaj, vârf teșit (R_c ≈ 10 K/W) | 0,8 s | 0,7 s |

::: info 🧠 Lecția capitolului

Să urci vârful cu 40 °C scurtează timpul cu ~17 %. Să faci un contact bun scurtează timpul de **20 de ori**. Când o îmbinare „nu se prinde”, primul reflex corect nu e să dai temperatura mai mare, ci să **îmbunătățești contactul**: vârf mai lat, punte de aliaj, flux. Temperatura mare doar arde fluxul mai repede și oxidează vârful (secțiunile 4 și 6).

:::

::: tip 💡 Analogia QualiAdept: pâlnia

Să torni apă printr-o pâlnie îngustă e lent oricât de plină ar fi găleata. Să ridici găleata mai sus (temperatura) ajută puțin; să lărgești pâlnia (contactul) ajută enorm.

:::

---

**📘 Partea C — Alegerea temperaturii și a vârfului**

## Capitolul 4: Fereastra de proces {#capitolul-4}

Temperatura vârfului e un compromis între două limite:

- **jos:** îmbinarea trebuie să treacă de 190 °C **repede**, înainte ca fluxul să se consume ([Sesiunea 14](/ro/sessions/embedded-hil/session-14));
- **sus:** fluxul se consumă tot mai repede, vârful se oxidează exponențial (secțiunea 6), stratul intermetalic se îngroașă ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)), iar adezivul de sub pad poate ceda.

![Fig. 3 — Fereastra de proces ilustrativă pentru un pin de bară: zona în care îmbinarea umezește înainte ca fluxul să se consume](/images/sessions/embedded-hil/m2/fig89_fereastra.png)
<span class="image-caption">**Fig. 3** — Fereastra de proces ilustrativă pentru un pin de bară: zona în care îmbinarea umezește înainte ca fluxul să se consume</span>

Intervalul dintre cele două limite se numește **fereastra de proces**. În modelul ilustrativ, pentru un pin de bară cu punte de aliaj, iese **~280–370 °C**, în acord cu practica uzuală pentru Sn60/Pb40 (de obicei 300–350 °C). Pentru o îmbinare cu masă termică mai mare, fereastra se mută spre dreapta și se îngustează.

## Capitolul 5: Reguli practice de alegere {#capitolul-5}

| Ce lipești | Vârful (familia de formă, [Sesiunea 13](/ro/sessions/embedded-hil/session-13)) | Temperatura orientativă (Sn60/Pb40) | Observație |
|---|---|---|---|
| componente SMD mici, pad-uri fine | conic fin sau conic rotunjit | ~300–330 °C | contact mic, masă mică |
| pinii barelor de pini, componente THT | **teșit / cuțit** | ~320–350 °C | vârful lat face puntea de aliaj ușor |
| pini legați la planul de masă | teșit lat | ~350–370 °C | mai mult flux, contact mai lung |
| dezlipire cu tresă ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)) | teșit lat sau cuțit | ~330–370 °C | tresa e și ea o masă termică |

- **Vârful mare la temperatură moderată bate vârful mic la temperatură mare.** Un vârf mai masiv are mai multă căldură stocată (C_vârf mare, secțiunea 2) și un contact mai bun (R_c mic).
- **Alege cel mai mare vârf care încape** pe îmbinare fără să atingă pinii vecini.
- **Ținta practică:** aliajul curge pe îmbinare în **1–3 s** de la contact; toată lipitura durează **2–5 s**. Dacă durează mult mai mult, schimbă contactul sau vârful, nu doar temperatura.

::: danger ⚠️ Capcană

Valorile din tabel sunt **orientative**. Temperatura afișată e cea a senzorului ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)), iar experimentul de topire din [Sesiunea 14](/ro/sessions/embedded-hil/session-14) îți spune cât diferă afișajul de vârf pe letconul tău. Pornește de la limita de jos și urcă doar dacă îmbinarea nu se umezește în câteva secunde **cu contact bun**.

:::

---

**📘 Partea D — Vârful: construcție, oxidare, cositorire**

## Capitolul 6: Din ce e făcut un vârf {#capitolul-6}

![Fig. 4 — Stânga: secțiunea tipică printr-un vârf de letcon (schematic). Dreapta: viteza de oxidare relativă față de 330 °C, după un model Arrhenius ilustrativ](/images/sessions/embedded-hil/m2/fig90_varf_oxidare.png)
<span class="image-caption">**Fig. 4** — Stânga: secțiunea tipică printr-un vârf de letcon (schematic). Dreapta: viteza de oxidare relativă față de 330 °C, după un model Arrhenius ilustrativ</span>

| Strat | Material (tipic) | De ce e acolo |
|---|---|---|
| miezul | **cupru** | conduce căldura excelent de la încălzitor la vârf |
| placarea zonei de lucru | **fier** | staniul topit **dizolvă cuprul** repede; fierul se dizolvă mult mai încet și protejează miezul |
| corpul (dincolo de zona de lucru) | **crom sau nichel** | aliajul nu-l umezește, deci nu urcă pe vârf |
| zona de lucru | **strat de aliaj** (cositorită) | protejează fierul de aer și face contactul termic bun |

::: danger ⚠️ Nu pili și nu șlefui vârful

Stratul de fier are doar câteva zeci de micrometri (ordin de mărime). Dacă îl îndepărtezi cu pila, glaspapirul sau un burete abraziv, staniul ajunge la cupru și **mănâncă vârful** în câteva ore de lucru: apare un crater și vârful se aruncă. Și placarea cu fier se erodează în timp (dizolvarea fierului în staniu, accelerată de temperatură, după legea Arrhenius din [Sesiunea 14](/ro/sessions/embedded-hil/session-14)); un vârf e un consumabil.

:::

## Capitolul 7: Oxidarea vârfului {#capitolul-7}

Fierul fierbinte, neacoperit, se oxidează în aer. Oxidul de fier are aceleași defecte ca oxidul de pe pad ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)): aliajul nu-l umezește și conduce căldura prost. Viteza de oxidare urmează aceeași lege **Arrhenius** ca difuzia din [Sesiunea 14](/ro/sessions/embedded-hil/session-14): crește **exponențial** cu temperatura.

| Vârful stă neacoperit la | Viteza de oxidare față de 330 °C (model ilustrativ) |
|---|---|
| 150 °C (somn) | ×0,0014: practic oprită |
| 200 °C (somn) | ×0,015 |
| 400 °C | ×5 |
| 450 °C | ×13 |

**Consecința practică:** un letcon lăsat la 400 °C pe suport, între lipituri, își oxidează vârful de câteva ori mai repede decât la 330 °C. De aici vin două funcții din manualul HS-02A: **somnul** (după un timp fără mișcare, coboară la o temperatură de așteptare) și **oprirea automată**.

### 7.1 Vârful „mort”

Un vârf oxidat arată **negru sau gri-mat**, iar aliajul **nu se prinde** de el: se strânge în bile și cade. Contactul termic e prost (R_c mare), deci lipiturile devin reci. Tentația e să crești temperatura, ceea ce accelerează oxidarea: un cerc vicios.

> **🔧 Recuperarea unui vârf oxidat (în ordine)**
>
> - Letconul la temperatura de lucru (nu mai mare).
> - Șterge vârful pe **lâna de alamă**.
> - Pune imediat **flux gel** și **fludor** cu miez pe zona de lucru; lasă-l câteva secunde să „muște” oxidul.
> - Repetă de câteva ori. Dacă aliajul începe să se întindă în peliculă, vârful s-a recuperat.
> - Există și produse dedicate (**tip tinner / activator**, un amestec de aliaj și flux mai activ), care nu sunt în inventar; le folosești doar pe vârfuri care nu răspund la flux și fludor.
> - Dacă nici așa nu se umezește sau dacă vezi un crater: vârful e consumat; îl înlocuiești cu unul original (manualul HS-02A).

## Capitolul 8: Cositorirea vârfului {#capitolul-8}

**Cositorirea** înseamnă să ții zona de lucru acoperită cu un strat subțire de aliaj topit. Stratul face două lucruri: **izolează fierul de aer** (oxidarea se oprește) și face **puntea de aliaj** gata pregătită pentru următoarea lipitură (contact termic bun).

- **La prima încălzire a unui vârf nou:** imediat ce ajunge la temperatura de topire a aliajului, pune fludor pe zona de lucru, înainte să apuce să se oxideze.
- **În timpul lucrului:** ștergi vârful înainte de lipitură (aliajul vechi are flux consumat și impurități), apoi pui un strop de fludor proaspăt.
- **Înainte de pauză, somn sau oprire:** lași pe vârf un **strat generos** de aliaj, fără să-l ștergi. Se solidifică pe vârf și îl protejează până data viitoare. Îl ștergi abia când reîncepi lucrul.

::: tip 💡 Analogia QualiAdept: tigaia de fontă

O tigaie de fontă se păstrează unsă cu un strat subțire de ulei, ca să nu ruginească. O freci cu abraziv și o lași uscată, iar a doua zi e ruginie. Vârful e tigaia, aliajul e uleiul.

:::

---

**📘 Partea E — Curățarea: burete sau lână metalică**

## Capitolul 9: Două metode, două fizici {#capitolul-9}

![Fig. 5 — Temperatura medie a vârfului la ștergerea pe burete umed și pe lână de alamă (simulare ilustrativă)](/images/sessions/embedded-hil/m2/fig91_curatare.png)
<span class="image-caption">**Fig. 5** — Temperatura medie a vârfului la ștergerea pe burete umed și pe lână de alamă (simulare ilustrativă)</span>

### 9.1 Buretele umed: șocul termic

Când vârful atinge buretele umed, apa de pe suprafață se **evaporă**. Evaporarea cere energie: căldura latentă de vaporizare a apei, ~**2 260 J/g** (cea din [Sesiunea 14](/ro/sessions/embedded-hil/session-14), pentru trecerea lichid → gaz). Dacă se evaporă doar 0,02 g de apă (o picătură mică):

```text
Q = 0,02 g × 2 260 J/g ≈ 45 J
ΔT_mediu ≈ Q / C_vârf = 45 / 2 ≈ 22 °C
```

Energia e smulsă în fracțiuni de secundă, **de la suprafață**, deci suprafața se răcește mult mai mult decât media (simularea arată doar media, cu PID-ul care compensează). Răcirea bruscă și repetată produce **tensiuni mecanice** în placare (straturi care se dilată diferit), care în timp pot crăpa stratul de fier.

- Buretele se folosește **doar umed, nu ud**: îl storci bine; mai puțină apă înseamnă un șoc mai mic.
- Se folosește un burete **de letcon** (celuloză, rezistent la temperatură), nu unul de bucătărie, care se topește.
- Mulți practicieni folosesc apă distilată, ca să nu rămână pe vârf depuneri de calcar (recomandare uzuală).

### 9.2 Lâna de alamă: curățare uscată

Lâna de **alamă** (un aliaj de cupru și zinc, de culoare aurie) curăță mecanic, prin înfigerea vârfului în fire: nu răcește vârful (diferența în simulare: ~1 °C față de ~14 °C la burete) și e mai moale decât stratul de fier, deci nu îl zgârie. Reziduurile de aliaj și flux rămân în lână.

::: danger ⚠️ Alamă, nu oțel

Inventarul tău conține „burete / lână metalică”. Verifică ce fel de lână e: **alama** e aurie și moale, potrivită pentru vârfuri. **Lâna de oțel** (gri, de bucătărie sau de șlefuit) e prea dură: zgârie placarea cu fier și scurtează viața vârfului. Dacă ai doar oțel, folosește buretele umed până procuri lână de alamă.

:::

|  | Burete umed | Lână de alamă |
|---|---|---|
| cum curăță | aburul și frecarea ușoară desprind oxidul și fluxul ars | firele desprind mecanic aliajul vechi și reziduurile |
| răcirea vârfului | mare, bruscă (șoc termic) | neglijabilă |
| uzura vârfului | tensiuni termice în timp | mică, dacă e alamă |
| când îl preferi | oxid ușor, vârf foarte murdar de flux ars | curățarea de rutină între lipituri |

### 9.3 Rutina de îngrijire

| Moment | Ce faci |
|---|---|
| pornire | vârf nou: cositorire imediată; vârf folosit: lâna, apoi fludor proaspăt |
| înainte de fiecare lipitură | ștergi pe lână (sau, rar, pe burete umed) și pui un strop de fludor |
| pauză scurtă | vârful rămâne acoperit de aliaj; somnul HS-02A coboară temperatura |
| sfârșit de sesiune | strat generos de aliaj, fără ștergere; oprești letconul; îl lași să se răcească în suport |
| schimbarea vârfului | doar cu letconul oprit și răcit (manual HS-02A); vârful scos îl păstrezi cositorit |

## Capitolul 10: Pe banc și unghiul QA {#capitolul-10}

> **🔧 Pe banc: experimente (pe o placă veche sau pe terminale de componente)**
>
> | Experiment | Ce faci | Predicția / ce afli |
> |---|---|---|
> | 1. Masa termică | La 330 °C, cu același vârf: lipești un terminal de rezistor în aer, apoi un pin legat la o suprafață mare de cupru (placă veche). Cronometrezi până curge aliajul. | terminalul: sub o secundă; pinul pe cupru: de câteva ori mai mult, deși afișajul abia se mișcă |
> | 2. Contactul uscat vs puntea de aliaj | Același pin pe cupru: o dată atingi cu vârful curat și uscat, o dată cu un strop de fludor pe vârf. | cu punte: mult mai repede (secțiunea 3) |
> | 3. Vârful fin vs teșit | Aceeași îmbinare, la aceeași temperatură, cu vârful conic fin și apoi cu cel teșit. | teșitul umezește mult mai repede: aria de contact |
> | 4. Temperatura nu e soluția | Cu vârful fin și contact uscat, crești temperatura cu 40 °C. | câștigi puțin (secțiunea 3.1); fluxul fumegă și se consumă mai repede |
> | 5. Curățarea | Urmărești afișajul la ștergerea pe burete umed și apoi pe lâna de alamă. | pe burete: scădere vizibilă și revenire; pe lână: aproape nimic |
> | 6. Starea vârfului | La final de sesiune: strat generos de aliaj, oprire. Data viitoare notezi aspectul vârfului înainte de ștergere. | vârful rămâne lucios sub aliaj; notezi în jurnal |

#### 🕵️ Ochiul de Tester

- **Nu compensa o unealtă degradată cu parametri extremi.** Să urci temperatura ca să „meargă” un vârf oxidat e echivalentul hardware al creșterii timeout-urilor ca să treacă un test instabil: simptomul dispare, cauza rămâne și se agravează. Repari cauza (contactul, vârful), apoi revii la parametrii normali.
- **Telemetria liniștită nu înseamnă sistem sănătos.** Afișajul letconului abia se mișcă în timp ce îmbinarea de pe planul de masă nu ajunge la 190 °C. Metrica măsurată (vârful) nu e mărimea care contează (îmbinarea), la fel cum un CPU scăzut nu garantează că utilizatorul primește răspuns la timp.
- **Fereastra de proces e un „operating envelope”.** Un proces robust lucrează **la mijlocul** ferestrei, nu la margine, ca să tolereze variațiile (vârf mai murdar, pin mai mare). E aceeași idee ca marja de capacitate dintr-un sistem: nu rulezi constant la 95 % din limită.
- **Mentenanța preventivă a uneltelor intră în procesul de test.** Starea vârfului, ca starea sondelor UT139C ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)), se notează în jurnal. O degradare urmărită în timp (vârful se umezește tot mai greu) e un semnal de înlocuire înainte să producă lipituri reci.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Masa termică a îmbinării | ce trebuie încălzit: pin, pad, plan | C_j; pin de bară ~0,1 J/K, pe plan ~0,6 J/K (ilustrativ) | [Capitolul 3](#capitolul-3) |
| Bilanțul de energie | vârful și îmbinarea se egalizează | T_eq = (C_v·T_v + C_j·T_j)/(C_v + C_j) | [Capitolul 2](#capitolul-2) |
| Planul de masă | capacitate plus radiator | echilibru poate rămâne sub 190 °C | [Capitolul 2](#capitolul-2) |
| Rezistența de contact | drumul căldurii vârf → îmbinare | t = R_c·C_j·ln((T_v − T₀)/(T_v − 190)) | [Capitolul 3](#capitolul-3) |
| Puntea de aliaj | metal lichid în locul aerului | R_c de zeci de ori mai mic | [Capitolul 8](#capitolul-8) |
| Lecția capitolului | contactul bate temperatura | +40 °C ≈ −17 % timp; contact bun ≈ ×20 mai repede | [Capitolul 3](#capitolul-3) |
| Fereastra de proces | destul de cald, nu prea cald | Sn60/Pb40 uzual ~300–350 °C | [Capitolul 4](#capitolul-4) |
| Alegerea vârfului | cel mai mare care încape | teșit pentru barele de pini | [Capitolul 7](#capitolul-7) |
| Construcția vârfului | cupru + fier + crom/nichel | nu pili, nu șlefui | [Capitolul 7](#capitolul-7) |
| Oxidarea | Arrhenius: exponențial cu T | 400 °C ≈ ×5 față de 330 °C (ilustrativ); somnul o oprește | [Capitolul 7](#capitolul-7) |
| Cositorirea | aliajul protejează și face contactul | strat generos la oprire | [Capitolul 8](#capitolul-8) |
| Burete umed | curăță cu abur, șoc termic | 0,02 g apă ≈ 45 J ≈ 22 °C pe vârf | [Capitolul 9](#capitolul-9) |
| Lână de alamă | curățare uscată, blândă | alamă, nu oțel | [Capitolul 9](#capitolul-9) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Vârful (2 J/K) e la 340 °C și atinge o îmbinare de 0,3 J/K aflată la 25 °C. Ce temperatură comună ar atinge fără putere de la letcon? [→ răspuns](#raspuns-1)

2\. De ce afișajul letconului abia se mișcă, deși pinul legat la planul de masă nu se topește? [→ răspuns](#raspuns-2)

3\. Cu R_c = 20 K/W și C_j = 0,1 J/K, cât durează până la 190 °C cu vârful la 330 °C (îmbinarea pornește de la 25 °C)? [→ răspuns](#raspuns-3)

4\. De ce o punte de aliaj scade rezistența termică de contact? [→ răspuns](#raspuns-4)

5\. O îmbinare nu se umezește la 330 °C. Ce schimbi întâi și ce schimbi ultimul? [→ răspuns](#raspuns-5)

6\. Ce două limite definesc fereastra de proces? [→ răspuns](#raspuns-6)

7\. De ce vârful are un strat de fier peste cupru? [→ răspuns](#raspuns-7)

8\. De ce nu pilești un vârf oxidat? [→ răspuns](#raspuns-8)

9\. Cu modelul Arrhenius al capitolului, de câte ori se oxidează mai încet un vârf în somn la 200 °C față de 330 °C? [→ răspuns](#raspuns-9)

10\. Ce faci cu vârful la sfârșitul sesiunii și de ce? [→ răspuns](#raspuns-10)

11\. De ce ștergerea pe un burete prea ud răcește vârful atât de mult? [→ răspuns](#raspuns-11)

12\. Ai în inventar „lână metalică” gri. O folosești pe vârf? [→ răspuns](#raspuns-12)

### 11.3 Ce urmează

În [Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor](/ro/sessions/embedded-hil/session-16) folosești direct ce ai învățat aici.

## Capitolul Bonus: Căldura, dilatarea și lipitura care obosește 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
O lipitură nu se strică doar în momentul în care o faci. Fiecare încălzire și răcire dilată și contractă materialele din jur, iar dacă ele se dilată diferit, lipitura preia efortul. Repetat de mii de ori, efortul o face să crape. Ambele incidente de mai jos pornesc de la căldură și de la materialele din jurul îmbinării, nu de la aliajul în sine.
:::

### B.1 Sondele Magellan și Galileo (noiembrie 1988)

În jurul datei de 10 noiembrie 1988, la testele de integrare de la Kennedy Space Center, inginerii au găsit o **lipitură crăpată, cu circuit deschis**, într-un circuit integrat din unitatea digitală a radarului sondei Magellan, care urma să fie lansată spre Venus.

Raportul JPL arată că problema nu era aliajul și nici felul în care se lipise. Cauza era un material de răcire și acoperire (Solithane cu alumină), cu **coeficient mare de dilatare termică**, pus în spațiul de circa 1,4 mm dintre capsula circuitului și placă, ca să îmbunătățească evacuarea căldurii. La fiecare ciclu de temperatură, materialul se dilata mai mult decât restul și **împingea** de pini, până când lipiturile cedau.

Investigația a dus la repararea multor echipamente afectate, atât pe Magellan, cât și pe Galileo, înainte de lansare.

**Legătura cu sesiunea:** masa termică și planul de masă ca radiator (Capitolele 1–2) sunt doar jumătate din poveste: ce pui lângă îmbinare ca să-i schimbi temperatura îi schimbă și eforturile mecanice.

**Lecția pentru tester:** O lipitură bună la inspecția vizuală poate ceda după cicluri de temperatură. Testul de ciclare termică (cald–rece, repetat) e cel care scoate la iveală astfel de defecte; inspecția din prima zi nu le poate vedea.

*Surse:* [R. G. Ross Jr., „Magellan/Galileo Solder Joint Failure Analysis and Recommendations”, JPL Publication 89-35 (1989)](https://ntrs.nasa.gov/citations/19900007841)

### B.2 Procesoarele grafice NVIDIA pentru laptopuri (iulie 2008)

Pe 2 iulie 2008, NVIDIA a anunțat oficial (formularul 8-K depus la autoritatea americană de supraveghere a pieței, SEC) că își asumă o cheltuială de **150–200 de milioane de dolari** pentru garanții, reparații și înlocuiri ale unor procesoare grafice și chipseturi din generația anterioară, folosite în laptopuri.

Compania a scris că anumite configurații de laptop „cedează în teren cu o rată mai mare decât normal” și că, deși nu identificase cauza principală, testele sugerau ca factori o **combinație slabă de materiale între cip și capsulă**, **designul termic al sistemului** și **modul de folosire** de către clienți.

Ca măsură imediată, NVIDIA a pus la dispoziție un driver care pornea ventilatorul de la alimentarea sistemului, ca să reducă **stresul termic** asupra cipurilor, și a recomandat producătorilor să schimbe managementul termic.

**Legătura cu sesiunea:** temperatura și variațiile ei sunt un factor de solicitare, nu doar o condiție de lucru. Fereastra de proces (Capitolul 4) și răcirea controlată contează și după ce lipitura e gata.

**Lecția pentru tester:** Defectele dependente de temperatură se văd doar când reproduci profilul real de folosire: pornire la rece, încălzire, răcire, repetat. Un test la temperatura camerei, de câteva minute, nu le poate găsi.

*Surse:* [NVIDIA Corporation, Form 8-K (SEC), 2 iulie 2008](https://sec.gov/Archives/edgar/data/1045810/000119312508145974/d8k.htm)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Vârful (2 J/K) e la 340 °C și atinge o îmbinare de 0,3 J/K aflată la 25 °C. Ce temperatură comună ar atinge fără putere de la letcon?*

T_eq = (2 × 340 + 0,3 × 25) / 2,3 = (680 + 7,5) / 2,3 ≈ **299 °C**.

### A.2 Întrebarea 2 {#raspuns-2}

*De ce afișajul letconului abia se mișcă, deși pinul legat la planul de masă nu se topește?*

Senzorul măsoară interiorul vârfului, pe care PID-ul îl ține aproape de consemn cu putere în plus. Problema e la îmbinare: căldura trece greu (R_c) și se împrăștie în plan, deci îmbinarea rămâne sub 190 °C.

### A.3 Întrebarea 3 {#raspuns-3}

*Cu R_c = 20 K/W și C_j = 0,1 J/K, cât durează până la 190 °C cu vârful la 330 °C (îmbinarea pornește de la 25 °C)?*

t = 20 × 0,1 × ln(305 / 140) = 2 × 0,779 ≈ **1,6 s**.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce o punte de aliaj scade rezistența termică de contact?*

Un contact uscat se face doar în câteva puncte, iar în rest e aer, un izolator termic. Aliajul topit umple golurile cu metal, care conduce căldura foarte bine: aria efectivă de contact crește enorm.

### A.5 Întrebarea 5 {#raspuns-5}

*O îmbinare nu se umezește la 330 °C. Ce schimbi întâi și ce schimbi ultimul?*

Întâi contactul: vârf mai lat, punte de aliaj, flux, vârf curat și cositorit. Ultimul: temperatura, și doar puțin, pentru că arde fluxul și oxidează vârful.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce două limite definesc fereastra de proces?*

Jos: îmbinarea trebuie să treacă de 190 °C înainte să se consume fluxul. Sus: fluxul se consumă prea repede, vârful se oxidează, intermetalicul se îngroașă și pad-ul se poate decola.

### A.7 Întrebarea 7 {#raspuns-7}

*De ce vârful are un strat de fier peste cupru?*

Staniul topit dizolvă cuprul repede. Fierul se dizolvă mult mai încet și protejează miezul de cupru, care conduce căldura.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce nu pilești un vârf oxidat?*

Pila îndepărtează stratul subțire de fier; staniul ajunge la cupru și îl dizolvă, iar vârful se distruge în câteva ore de lucru.

### A.9 Întrebarea 9 {#raspuns-9}

*Cu modelul Arrhenius al capitolului, de câte ori se oxidează mai încet un vârf în somn la 200 °C față de 330 °C?*

Viteza relativă e ×0,015, adică de aproximativ **65–70 de ori mai încet**.

### A.10 Întrebarea 10 {#raspuns-10}

*Ce faci cu vârful la sfârșitul sesiunii și de ce?*

Lași pe el un strat generos de aliaj, fără să-l ștergi, și oprești letconul. Aliajul solidificat izolează fierul de aer până la următoarea folosire.

### A.11 Întrebarea 11 {#raspuns-11}

*De ce ștergerea pe un burete prea ud răcește vârful atât de mult?*

Apa se evaporă și consumă căldura latentă de vaporizare (~2 260 J/g). Câteva sutimi de gram înseamnă zeci de jouli, adică zeci de grade pentru un vârf de ~2 J/K, smulse brusc de la suprafață.

### A.12 Întrebarea 12 {#raspuns-12}

*Ai în inventar „lână metalică” gri. O folosești pe vârf?*

Dacă e lână de oțel, nu: e prea dură și zgârie placarea cu fier. Pentru vârfuri se folosește lână de alamă (aurie, moale). Până o procuri, folosești buretele umed (stors).

---

- ⬅️ [Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul](/ro/sessions/embedded-hil/session-14)
- ➡️ **Sesiunea următoare:** [Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor](/ro/sessions/embedded-hil/session-16)
