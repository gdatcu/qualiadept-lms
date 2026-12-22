---
title: "Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția"
description: "pregătești precondițiile lipirii și folosești breadboard-ul ca dispozitiv de fixare (jig); lipești barele de pini în ordinea corectă: colțuri întâi, apoi a"
---

# Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-18.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-18-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- pregătești precondițiile lipirii și folosești breadboard-ul ca **dispozitiv de fixare** (jig);
- lipești barele de pini în ordinea corectă: **colțuri întâi**, apoi alternând capetele;
- respecți bugetul de timp și de aliaj pe pin (2–3 s, ~2,7 mm de fir);
- aplici **șase oracole** de inspecție, de la cel mai ieftin la cel mai riscant (vizual, punți, 3V3–GND, semnătura de diodă, mecanic, prima alimentare);
- aplici o **regulă de decizie** clară: acceptat, refăcut sau respins;
- scrii procedura ca document (SOP) și verifici că o a doua execuție dă același rezultat.
:::

Tot ce ai învățat în modulele 0–2 converge aici, pe o singură operație: lipirea barelor de pini pe cele două plăci ESP32-S3 N16R8. Capitolul e scris ca o **procedură de test**: precondiții, pași cu criterii, inspecție cu oracole independente și o regulă de decizie scrisă înainte. Prima placă o lipești cu procedura completă; a doua devine verificarea că procedura e reproductibilă.

> **📋 Sursa datelor**
>
> Numărul de pini, pinii de GND, 3V3 și 5V și ce pini sunt legați între ei **pe placă** depind de modelul exact al plăcii tale (multe plăci N16R8 compatibile ESP32-S3-DevKitC-1 au 2 × 22 de pini, altele 2 × 20). Le citești de pe **serigrafia plăcii** și din **schema ei** (Modulul 4); figurile folosesc un exemplu de 2 × 22. Volumele de aliaj, timpii și pragul de înmuiere a plasticului sunt **ilustrative**. Restul trimite la capitolele anterioare.

**🆕 Concepte noi:** dispozitivul de fixare (jig) · prinderea în colțuri (tacking) · ordinea de lipire și distribuția căldurii · bugetul de timp și de aliaj pe pin · criteriile vizuale de acceptare · testul de punți între vecini, față de schemă · prima alimentare ca smoke test · procedura ca document (SOP) · reproductibilitatea între două execuții

> 💡 Știai că? Această sesiune este **Capitolul 2.6** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Precondiții (setup) {#capitolul-1}

| Precondiție | Verificare | Capitolul |
|---|---|---|
| bancul pregătit | rutina de început de sesiune: aerisire, ventilator lateral, ochelari, nimic de mâncat pe masă | [Sesiunea 17](/ro/sessions/embedded-hil/session-17) |
| letconul | vârf **teșit**, curat și cositorit; temperatura ~320–350 °C (după experimentul de topire) | [Sesiunea 13](/ro/sessions/embedded-hil/session-13), [Sesiunea 15](/ro/sessions/embedded-hil/session-15) |
| lanțul de alimentare al letconului | încărcător și cablu care nu produc resetări | [Sesiunea 13](/ro/sessions/embedded-hil/session-13) |
| consumabile | fludor Sn60/Pb40 0,7 mm, flux gel, tresă (pentru corecții), clește sfic | [Sesiunea 14](/ro/sessions/embedded-hil/session-14), [Sesiunea 16](/ro/sessions/embedded-hil/session-16) |
| exersat înainte | **minimum 10–20 de lipituri pe o placă veche** ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)); fără exercițiu, nu începi pe ESP32 | [Sesiunea 16](/ro/sessions/embedded-hil/session-16) |
| placa | nealimentată, scoasă din pungă doar acum, ținută de margini, după descărcarea pe conectorul USB | [Sesiunea 6](/ro/sessions/embedded-hil/session-6) |
| barele de pini | numărul corect de pini pe fiecare parte; dacă bara e mai lungă, o tai **între doi pini** cu sficul, înainte de lipire | [Sesiunea 17](/ro/sessions/embedded-hil/session-17) |
| referința | poți vedea serigrafia pinilor; știi care sunt GND, 3V3, 5V | Modulul 4 |

::: danger ⚠️ Capcană

Verifică **înainte** dacă barele de pini nu sunt deja lipite din fabrică (unele plăci vin așa). Dacă sunt, sari direct la inspecție (secțiunea 5), ca test de recepție.

:::

## Capitolul 2: Montajul: breadboard-ul ca dispozitiv de fixare {#capitolul-2}

![Fig. 1 — Montajul: barele de pini înfipte în breadboard țin pinii paraleli; placa stă deasupra, iar lipirea se face pe fața de sus](/images/sessions/embedded-hil/m2/fig102_montaj.png)
<span class="image-caption">**Fig. 1** — Montajul: barele de pini înfipte în breadboard țin pinii paraleli; placa stă deasupra, iar lipirea se face pe fața de sus</span>

Problema clasică a barelor de pini e **alinierea**: lipite „din mână”, ies înclinate și placa nu mai intră în breadboard. Soluția e un **dispozitiv de fixare** (jig) pe care îl ai deja: **breadboard-ul**. Distanța dintre găurile lui e exact pasul pinilor (2,54 mm), deci ține barele perfect paralele.

- Înfige cele două bare în breadboard, cu **partea lungă a pinilor în jos**, la distanța dintre rândurile de pini ale plăcii.
- Așază placa peste ele, cu **componentele în sus**; pinii scurți trec prin găurile plăcii.
- Verifică că placa stă plat și că toți pinii au ieșit prin găuri.

::: danger ⚠️ Breadboard-ul e din plastic

Plasticul lui e la câțiva milimetri sub lipitură, iar pinul de metal duce căldura direct spre el. Cu contact scurt (2–3 s pe pin) și pauze, nu se întâmplă nimic. Cu zeci de secunde pe același pin, contactele breadboard-ului se pot deforma. Dacă vrei să-l protejezi complet, folosește în locul lui două bare de pini de rezervă, înfipte în breadboard sub capetele plăcii, ca distanțiere.

:::

## Capitolul 3: Ordinea de lipire {#capitolul-3}

![Fig. 2 — Ordinea de lipire: întâi cei patru pini din colțuri, apoi restul, alternând rândurile](/images/sessions/embedded-hil/m2/fig103_ordine.png)
<span class="image-caption">**Fig. 2** — Ordinea de lipire: întâi cei patru pini din colțuri, apoi restul, alternând rândurile</span>

### 3.1 Prinderea în colțuri (tacking)

Lipești întâi **câte un pin de la fiecare capăt al fiecărei bare** (pașii 1–4). Apoi verifici: placa e plată, barele sunt perpendiculare, nimic nu s-a mișcat. Dacă ceva e strâmb, încălzești **doar** pinul din colț și corectezi, cât timp e un singur pin de dezlipit, nu 44.

::: tip 💡 Analogia QualiAdept: tapetul

Tapetul se fixează întâi în colțuri, apoi se verifică dacă e drept, și abia apoi se lipește pe toată suprafața. Să corectezi după ce ai lipit tot înseamnă să dezlipești tot.

:::

### 3.2 Restul, alternând rândurile

Lipești pinii rămași alternând rândul de sus cu cel de jos (sau sărind din doi în doi pe același rând). Motivul vine din [Sesiunea 13](/ro/sessions/embedded-hil/session-13) și [Sesiunea 15](/ro/sessions/embedded-hil/session-15): fiecare lipitură încălzește local placa și bara; dacă lipești 20 de pini la rând pe aceeași bară, plasticul barei se încălzește progresiv și pinii se pot înclina. Alternând, fiecare zonă are timp să se răcească (τ_th, [Sesiunea 13](/ro/sessions/embedded-hil/session-13)).

> **🔧 Pinii de GND**
>
> Pinii legați la planul de masă (GND, de obicei și 3V3 / 5V) au o masă termică mai mare ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)): cer cu 1–2 s mai mult, un strop de flux în plus sau temperatura spre limita de sus a ferestrei. Îi recunoști de pe serigrafie. Nu crește temperatura pentru toți pinii: doar contactul (puntea de aliaj) și, la nevoie, puțin timp în plus pe pinii de GND.

## Capitolul 4: Lipirea unui pin, pas cu pas {#capitolul-4}

![Fig. 3 — Stânga: câți milimetri de fir de 0,7 mm corespund volumului unei îmbinări. Dreapta: bugetul de timp pe pin (ilustrativ)](/images/sessions/embedded-hil/m2/fig104_fludor_timp.png)
<span class="image-caption">**Fig. 3** — Stânga: câți milimetri de fir de 0,7 mm corespund volumului unei îmbinări. Dreapta: bugetul de timp pe pin (ilustrativ)</span>

| Pas | Ce faci | Fizica (capitolul) |
|---|---|---|
| 1 | ștergi vârful pe lâna de alamă și pui un strop de fludor pe el | vârf curat + punte de aliaj gata făcută ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) |
| 2 | pui vârful teșit **simultan pe pad și pe pin** | încălzești ambele părți ale îmbinării ([Sesiunea 14](/ro/sessions/embedded-hil/session-14): aliajul urmează căldura) |
| 3 | după ~1 s, atingi **firul de îmbinare** (pe partea opusă vârfului), nu pe vârf | fluxul din fir curăță exact unde trebuie ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| 4 | alimentezi ~2–3 mm de fir; aliajul curge în jurul pinului și în gaură | capilaritatea ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)); estimare de volum mai jos |
| 5 | retragi **întâi firul**, apoi vârful, după încă ~0,5 s | aliajul se distribuie; fluxul rămas acoperă îmbinarea |
| 6 | nu miști nimic 2–3 s | intervalul păstos 183–190 °C ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| 7 | treci la următorul pin din ordine | distribuția căldurii (secțiunea 3) |

**Cât fludor?** Un fir de 0,7 mm are aria secțiunii π · (0,35 mm)² ≈ 0,385 mm², din care 97,5 % e aliaj (2,5 % e fluxul din miez). O îmbinare de bară de ~1 mm³ (ilustrativ) cere:

```text
L = V / (π · r² · 0,975) = 1 / (0,385 × 0,975) ≈ 2,7 mm de fir
```

Pentru 44 de pini: ~12 cm de fir pe placă (ordin de mărime). Mai mult nu ajută: aliajul în plus formează o bilă convexă ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) sau o punte cu vecinul.

**Cât timp?** Ținta: aliajul curge în ~1 s de la contact (dacă nu, contactul termic e prost, nu temperatura mică, [Sesiunea 15](/ro/sessions/embedded-hil/session-15)) și **2–3 s per pin** în total. Peste ~5 s pe același pin, plasticul barei începe să se înmoaie (ilustrativ) și pinul se poate deplasa.

::: danger ⚠️ Dacă un pin nu „se prinde”

Nu insista. Ridici letconul, lași pinul să se răcească, cureți vârful, adaugi flux gel și reiei. Regula de circuit breaker din [Sesiunea 16](/ro/sessions/embedded-hil/session-16): aceeași metodă repetată mai mult timp transformă o lipitură proastă într-un pad pierdut.

:::

## Capitolul 5: Inspecția: șase oracole, de la ieftin la riscant {#capitolul-5}

![Fig. 4 — Fluxul de inspecție: șase verificări independente; alimentarea vine ultima](/images/sessions/embedded-hil/m2/fig107_inspectie.png)
<span class="image-caption">**Fig. 4** — Fluxul de inspecție: șase verificări independente; alimentarea vine ultima</span>

Din [Sesiunea 14](/ro/sessions/embedded-hil/session-14): o lipitură rece trece testul de continuitate. Niciun oracol singur nu e suficient. Le folosești pe toate, în ordinea în care costul unei greșeli e cel mai mic.

### 5.1 Vizual

![Fig. 5 — O lipitură de bară bună și defectele tipice, în secțiune (schematic)](/images/sessions/embedded-hil/m2/fig105_defecte_bare.png)
<span class="image-caption">**Fig. 5** — O lipitură de bară bună și defectele tipice, în secțiune (schematic)</span>

Cu o lupă și o lumină venită din lateral (luciul și umbrele arată forma conului):

| Criteriu de acceptare | Defect dacă | Cauza (capitolul) |
|---|---|---|
| con **concav**, care se pierde lin în pad și urcă pe pin | bilă convexă sau bilă care stă pe pad | prea mult aliaj / lipitură rece ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| **pad complet acoperit**, conturul pinului vizibil | pad parțial gol | prea puțin aliaj sau neumezire ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| suprafață **lucioasă și netedă** (la Sn60/Pb40) | mată, granulată, fisuri | lipitură rece sau perturbată ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| **fără punți** între pini | aliaj care leagă doi vecini | prea mult aliaj ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)) |
| pin **perpendicular**, la aceeași înălțime cu vecinii | pin înclinat sau ridicat | încălzire prea lungă, mișcare (secțiunea 4) |
| pad și placă nedecolorate | pad ridicat, zonă maronie | supraîncălzire ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)) |

::: details 🔬 Pentru curioși: standardul industrial

În industrie, criteriile vizuale de acceptare pentru lipituri sunt definite în standarde de tipul **IPC-A-610** (clase de produs, cu imagini de referință pentru „acceptabil” și „defect”). Tabelul de mai sus e o versiune simplificată, potrivită pentru bancul tău; nu e o reproducere a standardului.

:::

### 5.2 Testul de punți, față de schemă

![Fig. 6 — Testul de punți: continuitatea între fiecare pereche de pini vecini, comparată cu ce spune schema (exemplu ilustrativ cu o punte)](/images/sessions/embedded-hil/m2/fig106_punti.png)
<span class="image-caption">**Fig. 6** — Testul de punți: continuitatea între fiecare pereche de pini vecini, comparată cu ce spune schema (exemplu ilustrativ cu o punte)</span>

Placa **nealimentată**, UT139C pe continuitate ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Pentru fiecare pereche de pini **vecini** de pe aceeași bară: atingi pin cu pin. Rezultatul îl compari cu **ce spune schema**:

- **bip unde schema spune că pinii sunt legați** (de exemplu doi pini de 3V3 sau doi de GND alăturați): așteptat;
- **bip unde schema spune că nu sunt legați:** punte, defect (o repari, [Sesiunea 16](/ro/sessions/embedded-hil/session-16));
- **liniște:** conform.

::: danger ⚠️ Capcană

Bipul scurt de la condensatoare ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) poate apărea între 3V3 și GND sau între pini legați prin condensatoare la masă. Un **bip continuu** e scurt; unul de o fracțiune de secundă care se oprește e un condensator care se încarcă. În caz de dubiu, treci pe Ω și așteaptă stabilizarea.

:::

### 5.3 3V3–GND și 5V–GND: regula de aur

Pe Ω, între **3V3 și GND** și între **5V și GND**: nu trebuie să fie scurtcircuit (citirea crește spre kΩ sau mai mult pe măsură ce condensatoarele se încarcă). Un scurt aici, la prima alimentare, ar însemna un curent mare prin regulatorul plăcii și prin portul USB: EOS ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)).

### 5.4 Semnătura de diodă (Sesiunea 10)

Roșu pe GND, negru pe fiecare GPIO obișnuit: valorile trebuie să fie **asemănătoare** între pini de același tip. Le notezi în tabelul din checklist: prima placă devine referința **golden**, iar a doua se compară cu ea. Un pin care diferă mult (≈ 0 sau OL) e un candidat pentru o lipitură proastă sau un pin deteriorat.

### 5.5 Testul mecanic

Cu placa **rece**, împingi ușor lateral fiecare pin (cu penseta sau cu degetul): pinul nu trebuie să se miște față de placă și nu trebuie să se audă un trosnet. O lipitură rece sau fisurată se trădează adesea aici, nu la multimetru. Forța e mică: verifici legătura, nu încerci s-o rupi.

### 5.6 Prima alimentare: smoke test

Doar după ce pașii 1–5 sunt conformi:

- conectezi placa prin USB, cu ochii pe ea și cu mâna pe cablu (dacă vezi fum, simți miros sau o componentă se încălzește brusc, deconectezi imediat);
- măsori pe DCV, între **3V3 și GND**, o valoare în jurul a 3,3 V ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)), cu precizia aparatului;
- verifici că LED-ul de alimentare se aprinde (dacă placa are unul) și, la primul contact cu laptopul, că placa apare ca port serial (detalii în Modulul 4);
- deconectezi, notezi rezultatul.

## Capitolul 6: Regula de decizie {#capitolul-6}

Ca în [Sesiunea 12](/ro/sessions/embedded-hil/session-12), regula se scrie **înainte** de inspecție, nu după:

| Rezultat | Condiție | Acțiune |
|---|---|---|
| **CONFORM** | toate cele 6 verificări conforme pe toți pinii | placa intră în stocul de lucru; o etichetezi (de exemplu „S3-A, lipită 18.12, golden”) |
| **NECONFORM** | orice defect clar: punte, scurt 3V3–GND, pin mobil, defect vizual evident | repari ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)) doar pinii afectați, apoi **reiei inspecția de la pasul 1** pentru ei și pentru vecinii lor |
| **NECONCLUDENT** | un rezultat de interpretat (o valoare de diodă diferită, un aspect la limită) | compari cu placa golden și cu schema; dacă rămâne neclar, refaci lipitura cu flux și reiei inspecția |

::: info 🧠 De ce reiei inspecția și la vecini

Reparația unui pin încălzește și pinii de lângă el ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) și poate împinge aliaj spre ei. O regresie apărută de la o reparație se prinde doar dacă reverifici și ce era deja „verde”, exact ca un set de teste de regresie rulat după un hotfix.

:::

## Capitolul 7: Procedura ca document și a doua placă {#capitolul-7}

Tot ce e în acest capitol se poate scrie pe o pagină: precondiții, pași, criterii, regulă de decizie. Un astfel de document se numește **procedură operațională standard** (SOP). Valoarea lui se vede la **a doua placă**: dacă urmezi aceeași pagină și obții un rezultat comparabil (aceeași calitate vizuală, aceeași semnătură de diodă, același timp pe pin), procedura e **reproductibilă**.

Pentru jurnal, un mic script Python transformă măsurătorile notate de mână într-o comparație automată cu placa golden (copiabil):

```python
import csv
# semnatura.csv: pin,placa_A_V,placa_B_V   (valorile citite pe funcția de diodă, 1.4)
TOL = 0.05   # ±50 mV față de placa golden: prag ales ÎNAINTE de măsurare
with open("semnatura.csv", newline="") as f:
    for r in csv.DictReader(f):
        a, b = float(r["placa_A_V"]), float(r["placa_B_V"])
        verdict = "CONFORM" if abs(a - b) <= TOL else "DE ANALIZAT"
        print(f"{r['pin']:>6}: A={a:.3f} V  B={b:.3f} V  Δ={b - a:+.3f} V  {verdict}")
```

::: danger ⚠️ Capcană

Pragul de ±50 mV din script e **ilustrativ**: îl alegi după ce vezi împrăștierea valorilor pe prima placă (de exemplu de câteva ori abaterea standard dintre pini de același tip, [Sesiunea 12](/ro/sessions/embedded-hil/session-12)). Un pin „DE ANALIZAT” nu e automat defect: e un rezultat neconcludent, care cere o verificare în plus.

:::

## Capitolul 8: Unghiul QA {#capitolul-8}

#### 🕵️ Ochiul de Tester

- **Lipirea barelor e un test cu setup, execuție, oracole și teardown.** Precondițiile sunt setup-ul, pașii sunt execuția, cele șase verificări sunt aserțiunile, iar rutina de sfârșit de sesiune ([Sesiunea 17](/ro/sessions/embedded-hil/session-17)) e teardown-ul. Fără precondiții (vârf oxidat, fără exercițiu), rezultatul nu spune nimic despre procedură.
- **Oracole independente, ordonate după costul eșecului.** Vizualul și continuitatea sunt ieftine și sigure; alimentarea e scumpă dacă găsește un defect. E aceeași ordine ca într-un pipeline CI: lint și unit tests înainte de testele E2E și de deploy.
- **Placa golden e baseline-ul.** Prima placă bună, cu semnătura de diodă notată, devine referința pentru a doua placă și pentru orice placă suspectă de mai târziu (ESD, EOS). E snapshot testing aplicat pe hardware.
- **Reproductibilitatea se dovedește prin a doua execuție.** O procedură care a mers o dată e o întâmplare; una care dă același rezultat a doua oară, urmată din document, e un proces. Același criteriu se aplică unui test automat: un test care trece o dată nu e încă un test stabil.
- **Lab Note QualiAdept.** Fotografiile înainte și după, tabelul de semnătură, timpul pe pin și rezultatul inspecției formează un studiu de caz complet: o procedură hardware descrisă cu instrumentele și limbajul unui tester.

## Capitolul 9: Recapitulare și verificare 🎯 {#capitolul-9}

### 9.1 Recapitulare

| Concept | Ideea în 1 rând | Valoare / Regulă | Unde |
|---|---|---|---|
| Precondițiile | banc, vârf, consumabile, exercițiu | minimum 10–20 de lipituri pe o placă veche | [Capitolul 1](#capitolul-1) |
| Dispozitivul de fixare | breadboard-ul ține pinii paraleli | pas 2,54 mm; contact scurt | [Capitolul 2](#capitolul-2) |
| Prinderea în colțuri | patru pini, apoi verifici alinierea | corectezi cât e un singur pin | [Capitolul 3](#capitolul-3) |
| Ordinea | alternezi rândurile | căldura are timp să se disipe | [Capitolul 3](#capitolul-3) |
| Pinul | vârf pe pad + pin, firul pe îmbinare | ~2,7 mm de fir, 2–3 s | [Capitolul 4](#capitolul-4) |
| Vizual | con concav, lucios, pad acoperit, fără punți | lupă + lumină laterală | [Capitolul 5](#capitolul-5) |
| Punți | vecini față de schemă | bip neprevăzut = defect | [Capitolul 5](#capitolul-5) |
| 3V3–GND | regula de aur | fără scurt înainte de alimentare | [Capitolul 5](#capitolul-5) |
| Semnătura de diodă | comparată cu placa golden | tabel în checklist | [Capitolul 7](#capitolul-7) |
| Mecanic | pinul nu se mișcă | forță mică, placa rece | [Capitolul 5](#capitolul-5) |
| Smoke test | alimentarea, ultima | DCV 3V3 ≈ 3,3 V | [Capitolul 5](#capitolul-5) |
| Decizia | conform / neconform / neconcludent | scrisă înainte; după reparație reiei și la vecini | [Capitolul 1](#capitolul-1) |

### 9.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce folosești breadboard-ul ca dispozitiv de fixare și ce risc are? [→ răspuns](#raspuns-1)

2\. De ce lipești întâi doar pinii din colțuri? [→ răspuns](#raspuns-2)

3\. De ce alternezi rândurile în loc să lipești toți pinii unei bare la rând? [→ răspuns](#raspuns-3)

4\. Câți milimetri de fir de 0,7 mm (2,5 % flux) corespund unei îmbinări de 1,5 mm³? [→ răspuns](#raspuns-4)

5\. Aliajul nu curge pe un pin de GND după 2 s. Ce faci, în ordine? [→ răspuns](#raspuns-5)

6\. De ce firul se atinge de îmbinare pe partea opusă vârfului? [→ răspuns](#raspuns-6)

7\. Între doi pini vecini, ambii marcați GND, auzi bip continuu. E o punte? [→ răspuns](#raspuns-7)

8\. De ce alimentarea e ultimul pas al inspecției? [→ răspuns](#raspuns-8)

9\. Ai reparat o punte între doi pini. Ce reverifici? [→ răspuns](#raspuns-9)

10\. Pe placa B, un GPIO arată 0,92 V pe funcția de diodă, iar pe placa golden același pin arată 0,55 V. Ce decizie iei? [→ răspuns](#raspuns-10)

11\. Ce dovedește lipirea celei de-a doua plăci cu aceeași procedură? [→ răspuns](#raspuns-11)

### 9.3 Ce urmează

Cu această sesiune se încheie Modulul 2. Tabelul de mai jos strânge tot modulul pe o pagină:

| Capitol | Ideea esențială | De ținut minte la banc |
|---|---|---|
| **[Sesiunea 13](/ro/sessions/embedded-hil/session-13)** Letconul | un sistem cu buclă închisă: încălzitor, senzor, PID, USB-C PD | afișajul arată interiorul vârfului; 20 V / 5 A cere cablu cu e-marker; resetul sub sarcină = lanțul de alimentare |
| **[Sesiunea 14](/ro/sessions/embedded-hil/session-14)** Fizica lipiturii | aliajul topit umezește metal curat și cald; fluxul curăță | Sn60/Pb40: 183/190 °C; nu miști în intervalul păstos; firul pe îmbinare |
| **[Sesiunea 15](/ro/sessions/embedded-hil/session-15)** Vârfuri și masă termică | contactul termic bate temperatura | vârf teșit + punte de aliaj; 300–350 °C; somn; lână de alamă; vârful cositorit la oprire |
| **[Sesiunea 16](/ro/sessions/embedded-hil/session-16)** Dezlipirea | capilaritatea în sens invers | flux, capăt scurt de tresă, 2–4 s, ridici împreună; pad-ul cedează la căldură + forță |
| **[Sesiunea 17](/ro/sessions/embedded-hil/session-17)** Banc și scule | pârghii, cupluri, materiale; igiena | AS12 antistatic ≠ ESD legat la masă; plumbul: ingestia; fumul: ventilator lateral |
| **[Sesiunea 18](/ro/sessions/embedded-hil/session-18)** Practic | procedura ca test: precondiții, pași, oracole, decizie | colțuri întâi; 2–3 s pe pin; alimentarea ultima; placa golden |

Cu barele de pini lipite și inspectate, plăcile pot intra în breadboard. **Modulul 3 — Prototipare și pasive** pornește de acolo: interiorul breadboard-ului, rezistorii și rolurile lor (pull-up, pull-down, limitare, divizor) și cablurile DuPont, cu tot ce știi deja despre contacte, rezistență și capacitate parazită.

Urmează Modulul 3, prototiparea și pasivele: în [Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil](/ro/sessions/embedded-hil/session-19) deschidem breadboard-ul și vedem ce e un contact.

## Capitolul Bonus: Inspecția care nu a văzut și verificarea care a lipsit 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Ultima sesiune a modulului transformă lipirea într-o procedură cu inspecție și regulă de decizie. Ambele incidente de mai jos sunt despre partea de după lucru: o inspecție care nu a găsit fisurile și o verificare finală care nu a comparat rezultatul cu specificația.
:::

### B.1 Aloha Airlines, zborul 243 (28 aprilie 1988)

Un Boeing 737-200 al Aloha Airlines zbura între Hilo și Honolulu când o secțiune de circa **5,5 m (18 picioare)** din partea de sus a fuzelajului s-a desprins. O însoțitoare de bord a fost aruncată afară din avion și a murit; opt oameni au fost răniți grav. Comandantul a aterizat de urgență pe insula Maui. La bord erau 95 de oameni.

NTSB a stabilit drept cauză probabilă **eșecul programului de mentenanță** al companiei de a detecta dezlipirea și oboseala îmbinărilor tablei fuzelajului. Inspecțiile cu curenți turbionari, cerute de o directivă de navigabilitate, ar fi putut detecta fisurile, dar nu se știe dacă au fost făcute ineficient sau deloc: documentația lipsea. Instruirea pentru inspecția nedistructivă era minimă.

După accident, o pasageră a spus că, la îmbarcare, văzuse o **fisură în fuzelaj**, dar nu a spus nimănui.

**Legătura cu sesiunea:** inspecția vizuală (Capitolul 5) e primul oracol, nu singurul. Un defect mic, văzut și neraportat, e la fel de grav ca unul nevăzut.

**Lecția pentru tester:** O inspecție fără documentație nu poate fi verificată, iar un defect observat și nenotat e pierdut. Scrie ce ai inspectat, cu ce metodă și ce ai găsit, chiar dacă n-ai găsit nimic.

*Surse:* [FAA, „Lessons Learned: Aloha Airlines Flight 243, N73711”](https://www.faa.gov/lessons_learned/transport_airplane/accidents/N73711)

### B.2 Air Midwest, zborul 5481 (8 ianuarie 2003)

Un Beechcraft 1900D al Air Midwest s-a prăbușit imediat după decolarea de pe aeroportul din Charlotte (Carolina de Nord). Cei 2 piloți și cei 19 pasageri au murit.

Cu două zile înainte, la o verificare de mentenanță, un mecanic ajustase tensiunea cablurilor profundorului. Raportul NTSB arată că el **a sărit peste mai mulți pași** din procedura de reglare a sistemului, cu acordul inspectorului de calitate. Rezultatul: profundorul se mai putea mișca în jos doar până la circa **7°**, față de **14–15°** cât prevede specificația.

NTSB a stabilit drept cauză pierderea controlului în tangaj, din cauza reglajului greșit, agravată de centrul de greutate al avionului, mult în spatele limitei certificate. Printre factorii contributivi: **inspectorul de calitate nu a detectat** reglajul greșit.

**Legătura cu sesiunea:** procedura ca document (Capitolul 7) și regula de decizie (Capitolul 6). Un pas sărit „pentru că nu e nevoie” scoate din procedură exact verificarea care ar fi prins defectul.

**Lecția pentru tester:** Verificarea finală trebuie să compare rezultatul cu specificația (aici, cursa măsurată cu un șablon), nu cu impresia că „se mișcă normal”. Iar inspectorul care aprobă scurtarea procedurii nu mai e un oracol independent.

*Surse:* [NTSB, „Loss of Pitch Control During Takeoff, Air Midwest Flight 5481”, Aircraft Accident Report NTSB/AAR-04/01 (2004)](https://www.ntsb.gov/investigations/accidentreports/reports/AAR0401.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce folosești breadboard-ul ca dispozitiv de fixare și ce risc are?*

Găurile lui au exact pasul pinilor (2,54 mm) și țin barele paralele. Riscul: plasticul de sub lipitură se poate înmuia dacă ții mult timp vârful pe un pin; de aceea contactul e scurt (2–3 s).

### A.2 Întrebarea 2 {#raspuns-2}

*De ce lipești întâi doar pinii din colțuri?*

Ca să verifici alinierea cât timp o corecție înseamnă reîncălzirea unui singur pin, nu dezlipirea tuturor.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce alternezi rândurile în loc să lipești toți pinii unei bare la rând?*

Ca să nu acumulezi căldură în aceeași zonă: plasticul barei se încălzește progresiv și pinii se pot înclina. Alternând, fiecare zonă are timp să se răcească.

### A.4 Întrebarea 4 {#raspuns-4}

*Câți milimetri de fir de 0,7 mm (2,5 % flux) corespund unei îmbinări de 1,5 mm³?*

L = 1,5 / (0,385 × 0,975) ≈ **4,0 mm**.

### A.5 Întrebarea 5 {#raspuns-5}

*Aliajul nu curge pe un pin de GND după 2 s. Ce faci, în ordine?*

Nu insiști: ridici letconul, cureți vârful și refaci puntea de aliaj, adaugi flux gel, reiei cu contact bun; la nevoie, puțin mai mult timp sau temperatura spre limita de sus a ferestrei, doar pentru pinii de GND.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce firul se atinge de îmbinare pe partea opusă vârfului?*

Ca aliajul să se topească pe suprafața încălzită (pin și pad), nu pe vârf, iar fluxul din fir să curețe exact îmbinarea. Aliajul curge apoi spre vârf, adică spre căldură, acoperind tot conul.

### A.7 Întrebarea 7 {#raspuns-7}

*Între doi pini vecini, ambii marcați GND, auzi bip continuu. E o punte?*

Nu neapărat: dacă schema spune că sunt legați pe placă, bipul e așteptat. Oracolul vine din schemă, nu din bip.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce alimentarea e ultimul pas al inspecției?*

Pentru că e singura verificare la care un defect (de exemplu un scurt 3V3–GND) poate distruge placa. Toate defectele găsibile fără alimentare se găsesc întâi, ieftin.

### A.9 Întrebarea 9 {#raspuns-9}

*Ai reparat o punte între doi pini. Ce reverifici?*

Inspecția completă pentru pinii reparați și pentru vecinii lor: reparația îi încălzește și poate muta aliaj spre ei (regresie).

### A.10 Întrebarea 10 {#raspuns-10}

*Pe placa B, un GPIO arată 0,92 V pe funcția de diodă, iar pe placa golden același pin arată 0,55 V. Ce decizie iei?*

Neconcludent, de analizat: verifici lipitura pinului (vizual, mecanic), schema (ce mai e legat la el) și abia apoi decizi. O diferență mare față de golden nu e automat un pin defect.

### A.11 Întrebarea 11 {#raspuns-11}

*Ce dovedește lipirea celei de-a doua plăci cu aceeași procedură?*

Reproductibilitatea procedurii: dacă documentul dă același rezultat la a doua execuție, e un proces, nu o întâmplare.

---

- ⬅️ [Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului](/ro/sessions/embedded-hil/session-17)
- ➡️ **Sesiunea următoare:** [Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil](/ro/sessions/embedded-hil/session-19)
